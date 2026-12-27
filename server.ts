import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { z } from 'zod';
import {
  ARTICLES_DATA,
  COURSES_DATA,
  NOTES_DATA,
  RESEARCH_DATA,
  SAMPLE_PSYCHOLOGISTS,
  SAMPLE_REVIEWS,
  WEBINARS_DATA,
} from './src/data/seedData.ts';
import type {
  AppointmentRecord,
  AppointmentStatus,
  ArticleItem,
  ChatMessage,
  ContactSubmission,
  CourseItem,
  NoteItem,
  PaymentMethodId,
  PsychologistProfile,
  ResearchItem,
  ReviewItem,
  SiteSettings,
  UserRole,
  WebinarItem,
} from './src/types.ts';
import { isSlotAlreadyBooked, isValidSafeUrl } from './src/utils/validation.ts';

interface StoredUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  authProvider: 'local' | 'firebase_google';
  passwordHash?: string;
  passwordSalt?: string;
  suspended?: boolean;
  institution?: string;
  degreeProgramme?: string;
  currentSemester?: string;
  country?: string;
  phone?: string;
  psychologistId?: string;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  uid: string;
  expiresAt: number;
}

interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorName: string;
  action: string;
  target: string;
  createdAt: string;
}

// ---------- In-memory runtime store (no secrets or password hashes persisted to disk) ----------
const users = new Map<string, StoredUser>();
const sessions = new Map<string, SessionRecord>();
const psychologists: PsychologistProfile[] = [...SAMPLE_PSYCHOLOGISTS];
const appointments: AppointmentRecord[] = [];
const favourites = new Map<string, Set<string>>();
const enrolments = new Map<string, { courseId: string; progressPercent: number; completed: boolean }[]>();
const webinarRegistrations = new Map<string, Set<string>>();
const bookmarks = new Map<string, Set<string>>();
const reviews: ReviewItem[] = [...SAMPLE_REVIEWS];
const contactMessages: ContactSubmission[] = [];
const messagesByAppointment = new Map<string, ChatMessage[]>();
const courses: CourseItem[] = [...COURSES_DATA];
const webinars: WebinarItem[] = [...WEBINARS_DATA];
const notes: NoteItem[] = [...NOTES_DATA];
const articles: ArticleItem[] = [...ARTICLES_DATA];
const researchItems: ResearchItem[] = [...RESEARCH_DATA];
const auditLogs: AuditLogEntry[] = [];
let adminClaimed = false;

const siteSettings: SiteSettings = {
  contactEmail: process.env.CONTACT_EMAIL || 'contact@thepsychologystem.example',
  whatsappNumber: process.env.CONTACT_WHATSAPP || '',
  businessAddress: process.env.BUSINESS_MAPS_ADDRESS || '',
  mapsConfigured: Boolean(process.env.BUSINESS_MAPS_ADDRESS?.trim()),
  socialLinks: {
    youtube: '#',
    tiktok: '#',
    facebook: '#',
    x: '#',
    instagram: '#',
  },
  gatewayStatus: {
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
    jazzcashConfigured: Boolean(
      process.env.JAZZCASH_MERCHANT_ID?.trim() && process.env.JAZZCASH_INTEGRITY_SALT?.trim(),
    ),
    easypaisaConfigured: Boolean(
      process.env.EASYPAISA_STORE_ID?.trim() && process.env.EASYPAISA_HASH_KEY?.trim(),
    ),
  },
};

// Rate limiter map: key -> { count, resetAt }
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const candidate = crypto.scryptSync(password, storedSalt, 64).toString('hex');
  const a = Buffer.from(candidate, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function publicUserView(u: StoredUser) {
  const psy = u.psychologistId ? psychologists.find((p) => p.id === u.psychologistId) : undefined;
  return {
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    role: u.role,
    authProvider: u.authProvider,
    institution: u.institution,
    degreeProgramme: u.degreeProgramme,
    currentSemester: u.currentSemester,
    country: u.country,
    phone: u.phone,
    psychologistId: u.psychologistId,
    verificationStatus: psy?.verificationStatus,
    emailVerified: true,
  };
}

function issueSession(uid: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { token, uid, expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7 });
  return token;
}

function addAudit(actor: StoredUser, action: string, target: string) {
  auditLogs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorUid: actor.uid,
    actorName: actor.displayName,
    action,
    target,
    createdAt: new Date().toISOString(),
  });
  if (auditLogs.length > 200) auditLogs.pop();
}

interface AuthedRequest extends Request {
  user?: StoredUser;
}

function getUserFromToken(rawHeader?: string | string[]): StoredUser | undefined {
  const header = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  const token = header.slice(7).trim();
  const sess = sessions.get(token);
  if (!sess || sess.expiresAt < Date.now()) {
    if (sess) sessions.delete(token);
    return undefined;
  }
  const user = users.get(sess.uid);
  if (!user || user.suspended) return undefined;
  return user;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please log in to continue.' });
    return;
  }
  req.user = user;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required.' });
      return;
    }
    next();
  });
}

function isGatewayConfigured(method: PaymentMethodId): boolean {
  if (method === 'stripe_international' || method === 'visa_mastercard') {
    return siteSettings.gatewayStatus.stripeConfigured;
  }
  if (method === 'jazzcash') return siteSettings.gatewayStatus.jazzcashConfigured;
  if (method === 'easypaisa') return siteSettings.gatewayStatus.easypaisaConfigured;
  return false;
}

// ---------- Validation Schemas ----------
const registerSchema = z.object({
  role: z.enum(['student', 'client', 'psychologist']),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  phone: z.string().trim().max(32).optional(),
  institution: z.string().trim().max(160).optional(),
  degreeProgramme: z.string().trim().max(120).optional(),
  currentSemester: z.string().trim().max(40).optional(),
  country: z.string().trim().max(80).optional(),
  professionalTitle: z.string().trim().max(120).optional(),
  qualifications: z.string().trim().max(240).optional(),
  specialization: z
    .enum([
      'Clinical Psychologist',
      'Counselling Psychologist',
      'Educational Psychologist',
      'Child Psychologist',
      'Addiction Specialist',
      'Marriage and Family Therapist',
      'Neuropsychologist',
    ])
    .optional(),
  experienceYears: z.number().min(0).max(60).optional(),
  registrationNumber: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
  role: z.enum(['student', 'client', 'psychologist', 'admin']).optional(),
});

const appointmentSchema = z.object({
  psychologistId: z.string().min(2).max(128),
  consultationType: z.enum(['online', 'in_person']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.string().trim().min(3).max(24),
  reason: z.string().trim().max(500).optional(),
  currency: z.enum(['PKR', 'USD']),
  paymentMethod: z.enum([
    'jazzcash',
    'easypaisa',
    'bank_transfer',
    'pk_card',
    'stripe_international',
    'visa_mastercard',
  ]),
});

const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(200).optional(), // honeypot spam check
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Basic security headers (avoid X-Frame-Options because preview runs in iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & public config
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/settings/public', (_req, res) => {
    res.json({
      settings: siteSettings,
      adminSetupAvailable: !adminClaimed,
    });
  });

  // ---------- Authentication ----------
  app.post('/api/auth/register', (req, res) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(`reg:${ip}`, 20, 60_000)) {
      res.status(429).json({ error: 'Too many registration attempts. Please try again shortly.' });
      return;
    }
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
      return;
    }
    const data = parsed.data;
    const normalizedEmail = data.email.toLowerCase();
    for (const u of users.values()) {
      if (u.email === normalizedEmail) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }
    }

    const uid = `usr-${crypto.randomUUID().slice(0, 12)}`;
    const { hash, salt } = hashPassword(data.password);
    let psychologistId: string | undefined;

    if (data.role === 'psychologist') {
      psychologistId = `psy-${crypto.randomUUID().slice(0, 10)}`;
      const location = data.location || 'Islamabad, Pakistan';
      const [cityPart, ...countryParts] = location.split(',').map((s) => s.trim());
      psychologists.push({
        id: psychologistId,
        ownerUid: uid,
        fullName: data.fullName,
        title: data.professionalTitle || 'Psychologist',
        qualifications: data.qualifications || 'Credentials submitted for verification',
        registrationNumber: data.registrationNumber || 'Pending Verification',
        specialization: data.specialization || 'Clinical Psychologist',
        secondarySpecializations: [],
        therapeuticApproaches: ['Evidence-Based Practice'],
        experienceYears: data.experienceYears ?? 0,
        languages: ['English', 'Urdu'],
        location,
        city: cityPart || location,
        country: countryParts.join(', ') || 'Pakistan',
        consultationTypes: ['online'],
        consultationFeePkr: 4000,
        consultationFeeUsd: 35,
        availabilitySlots: ['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM'],
        availableDays: ['Mon', 'Wed', 'Fri'],
        photoUrl: '',
        bio: `${data.fullName} registered as a ${data.specialization || 'Clinical Psychologist'} and is currently awaiting administrator credential verification.`,
        verificationStatus: 'pending',
      });
    }

    const newUser: StoredUser = {
      uid,
      email: normalizedEmail,
      displayName: data.fullName,
      role: data.role,
      authProvider: 'local',
      passwordHash: hash,
      passwordSalt: salt,
      institution: data.institution,
      degreeProgramme: data.degreeProgramme,
      currentSemester: data.currentSemester,
      country: data.country,
      phone: data.phone,
      psychologistId,
      createdAt: new Date().toISOString(),
    };

    users.set(uid, newUser);
    const token = issueSession(uid);
    res.status(201).json({ token, user: publicUserView(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(`login:${ip}`, 30, 60_000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
      return;
    }
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email and password.' });
      return;
    }
    const { email, password, role } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    let matched: StoredUser | undefined;
    for (const u of users.values()) {
      if (u.email === normalizedEmail) {
        matched = u;
        break;
      }
    }
    if (!matched || !matched.passwordHash || !matched.passwordSalt) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (matched.suspended) {
      res.status(403).json({ error: 'This account has been suspended by an administrator.' });
      return;
    }
    if (!verifyPassword(password, matched.passwordHash, matched.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (role && matched.role !== role && matched.role !== 'admin') {
      res.status(403).json({
        error: `This email is registered as a ${matched.role}. Please use the matching login card.`,
      });
      return;
    }

    const token = issueSession(matched.uid);
    res.json({ token, user: publicUserView(matched) });
  });

  // One-time admin bootstrap claim (locks immediately once claimed)
  app.post('/api/auth/claim-admin', (req, res) => {
    if (adminClaimed) {
      res.status(403).json({ error: 'Administrator account has already been configured.' });
      return;
    }
    const schema = z.object({
      fullName: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(160),
      password: z.string().min(10).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Admin password must be at least 10 characters with a valid email.' });
      return;
    }
    const uid = `adm-${crypto.randomUUID().slice(0, 10)}`;
    const { hash, salt } = hashPassword(parsed.data.password);
    const adminUser: StoredUser = {
      uid,
      email: parsed.data.email.toLowerCase(),
      displayName: parsed.data.fullName,
      role: 'admin',
      authProvider: 'local',
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };
    users.set(uid, adminUser);
    adminClaimed = true;
    addAudit(adminUser, 'ADMIN_ACCOUNT_INITIALIZED', adminUser.email);
    const token = issueSession(uid);
    res.status(201).json({ token, user: publicUserView(adminUser) });
  });

  // Sync Firebase Google Login session into server RBAC store (verified email check performed on client/rules)
  app.post('/api/auth/google-sync', (req, res) => {
    const schema = z.object({
      uid: z.string().min(4).max(128),
      email: z.string().email().max(160),
      displayName: z.string().min(2).max(120),
      role: z.enum(['student', 'client', 'psychologist']).optional(),
      emailVerified: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid Google sign-in profile data.' });
      return;
    }
    const { uid, email, displayName, role, emailVerified } = parsed.data;
    let existing = users.get(uid);
    const isAdminEmail =
      emailVerified === true && email.toLowerCase() === 'arslanazizman@gmail.com';
    if (!existing) {
      let psychologistId: string | undefined;
      const assignedRole: UserRole = isAdminEmail ? 'admin' : role || 'client';
      if (assignedRole === 'psychologist') {
        psychologistId = `psy-${crypto.randomUUID().slice(0, 10)}`;
        psychologists.push({
          id: psychologistId,
          ownerUid: uid,
          fullName: displayName,
          title: 'Psychologist',
          qualifications: 'Pending credential review',
          registrationNumber: 'Pending Verification',
          specialization: 'Counselling Psychologist',
          secondarySpecializations: [],
          therapeuticApproaches: [],
          experienceYears: 0,
          languages: ['English'],
          location: 'Online',
          city: 'Online',
          country: 'International',
          consultationTypes: ['online'],
          consultationFeePkr: 4000,
          consultationFeeUsd: 35,
          availabilitySlots: ['10:00 AM', '02:00 PM', '05:00 PM'],
          availableDays: ['Mon', 'Wed', 'Fri'],
          photoUrl: '',
          bio: 'Profile awaiting administrator verification.',
          verificationStatus: 'pending',
        });
      }
      existing = {
        uid,
        email: email.toLowerCase(),
        displayName,
        role: assignedRole,
        authProvider: 'firebase_google',
        psychologistId,
        createdAt: new Date().toISOString(),
      };
      users.set(uid, existing);
    }
    const token = issueSession(existing.uid);
    res.json({ token, user: publicUserView(existing) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: publicUserView(req.user!) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      sessions.delete(header.slice(7).trim());
    }
    res.json({ ok: true });
  });

  app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    const schema = z.object({
      displayName: z.string().trim().min(2).max(120).optional(),
      phone: z.string().trim().max(32).optional(),
      institution: z.string().trim().max(160).optional(),
      degreeProgramme: z.string().trim().max(120).optional(),
      currentSemester: z.string().trim().max(40).optional(),
      country: z.string().trim().max(80).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update payload.' });
      return;
    }
    Object.assign(req.user!, parsed.data);
    res.json({ user: publicUserView(req.user!) });
  });

  // ---------- Psychologists Directory ----------
  app.get('/api/psychologists', (req, res) => {
    const search = String(req.query.q || '').trim().toLowerCase();
    const spec = String(req.query.specialization || 'All');
    const mode = String(req.query.mode || 'all');
    const language = String(req.query.language || 'All');
    const minExp = Number(req.query.minExperience || 0);

    const list = psychologists.filter((p) => {
      if (p.verificationStatus !== 'verified') return false;
      if (spec !== 'All' && p.specialization !== spec) return false;
      if (mode === 'online' && !p.consultationTypes.includes('online')) return false;
      if (mode === 'in_person' && !p.consultationTypes.includes('in_person')) return false;
      if (language !== 'All' && !p.languages.includes(language)) return false;
      if (Number.isFinite(minExp) && p.experienceYears < minExp) return false;
      if (search) {
        const hay = [
          p.fullName,
          p.title,
          p.specialization,
          p.qualifications,
          p.city,
          p.country,
          p.location,
          ...p.secondarySpecializations,
          ...p.languages,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });
    res.json({ psychologists: list });
  });

  app.get('/api/psychologists/:id', (req, res) => {
    const psy = psychologists.find((p) => p.id === req.params.id);
    if (!psy) {
      res.status(404).json({ error: 'Psychologist profile not found.' });
      return;
    }
    const requester = getUserFromToken(req.headers.authorization);
    if (
      psy.verificationStatus !== 'verified' &&
      requester?.role !== 'admin' &&
      requester?.uid !== psy.ownerUid
    ) {
      res.status(403).json({ error: 'This profile is currently awaiting administrator verification.' });
      return;
    }
    const psyReviews = reviews.filter((r) => r.psychologistId === psy.id);
    res.json({ psychologist: psy, reviews: psyReviews });
  });

  app.patch('/api/psychologists/:id', requireAuth, (req: AuthedRequest, res) => {
    const psy = psychologists.find((p) => p.id === req.params.id);
    if (!psy) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    if (req.user!.role !== 'admin' && psy.ownerUid !== req.user!.uid) {
      res.status(403).json({ error: 'You are not authorized to update this profile.' });
      return;
    }
    const schema = z.object({
      title: z.string().trim().min(2).max(120).optional(),
      qualifications: z.string().trim().max(240).optional(),
      bio: z.string().trim().max(1500).optional(),
      location: z.string().trim().max(120).optional(),
      consultationFeePkr: z.number().min(0).max(500000).optional(),
      consultationFeeUsd: z.number().min(0).max(5000).optional(),
      availabilitySlots: z.array(z.string().max(24)).max(20).optional(),
      availableDays: z.array(z.string().max(12)).max(7).optional(),
      consultationTypes: z.array(z.enum(['online', 'in_person'])).min(1).max(2).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile fields.' });
      return;
    }
    Object.assign(psy, parsed.data);
    res.json({ psychologist: psy });
  });

  // ---------- Favourites ----------
  app.get('/api/favourites', requireAuth, (req: AuthedRequest, res) => {
    const ids = Array.from(favourites.get(req.user!.uid) || []);
    res.json({ favouriteIds: ids });
  });

  app.post('/api/favourites/:psychologistId', requireAuth, (req: AuthedRequest, res) => {
    const id = req.params.psychologistId;
    if (!psychologists.some((p) => p.id === id)) {
      res.status(404).json({ error: 'Psychologist not found.' });
      return;
    }
    const set = favourites.get(req.user!.uid) || new Set<string>();
    if (set.has(id)) {
      set.delete(id);
    } else {
      set.add(id);
    }
    favourites.set(req.user!.uid, set);
    res.json({ favouriteIds: Array.from(set), isFavourite: set.has(id) });
  });

  // ---------- Appointments & Payments ----------
  app.get('/api/appointments/booked-slots/:psychologistId', (req, res) => {
    const date = String(req.query.date || '');
    const booked = appointments
      .filter(
        (a) =>
          a.psychologistId === req.params.psychologistId &&
          (!date || a.date === date) &&
          a.status !== 'cancelled',
      )
      .map((a) => ({ date: a.date, timeSlot: a.timeSlot }));
    res.json({ bookedSlots: booked });
  });

  app.get('/api/appointments', requireAuth, (req: AuthedRequest, res) => {
    const u = req.user!;
    let list: AppointmentRecord[];
    if (u.role === 'admin') {
      list = appointments;
    } else if (u.role === 'psychologist') {
      list = appointments.filter(
        (a) => a.psychologistUid === u.uid || a.psychologistId === u.psychologistId,
      );
    } else {
      list = appointments.filter((a) => a.clientUid === u.uid);
    }
    res.json({ appointments: list });
  });

  app.post('/api/appointments', requireAuth, (req: AuthedRequest, res) => {
    const parsed = appointmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking details.' });
      return;
    }
    const data = parsed.data;
    const psy = psychologists.find((p) => p.id === data.psychologistId);
    if (!psy || psy.verificationStatus !== 'verified') {
      res.status(404).json({ error: 'Selected psychologist is unavailable for bookings.' });
      return;
    }
    if (!psy.consultationTypes.includes(data.consultationType)) {
      res.status(400).json({ error: 'Selected consultation type is not offered by this psychologist.' });
      return;
    }
    if (
      isSlotAlreadyBooked({
        psychologistId: psy.id,
        date: data.date,
        timeSlot: data.timeSlot,
        existingBookings: appointments,
      })
    ) {
      res.status(409).json({
        error: 'This time slot has already been booked. Please choose another available slot.',
      });
      return;
    }

    const feeAmount = data.currency === 'PKR' ? psy.consultationFeePkr : psy.consultationFeeUsd;
    const gatewayConfigured = isGatewayConfigured(data.paymentMethod);
    const now = new Date().toISOString();
    const record: AppointmentRecord = {
      id: `apt-${crypto.randomUUID().slice(0, 10)}`,
      clientUid: req.user!.uid,
      clientName: req.user!.displayName,
      psychologistId: psy.id,
      psychologistUid: psy.ownerUid,
      psychologistName: psy.fullName,
      consultationType: data.consultationType,
      date: data.date,
      timeSlot: data.timeSlot,
      reason: data.reason || '',
      status: 'pending',
      paymentStatus: gatewayConfigured ? 'pending_verification' : 'awaiting_gateway',
      paymentMethod: data.paymentMethod,
      paymentReference: `TPS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      feeAmount,
      currency: data.currency,
      gatewayMode: gatewayConfigured ? 'live_verified' : 'sandbox_awaiting_keys',
      createdAt: now,
      updatedAt: now,
    };
    appointments.unshift(record);
    res.status(201).json({
      appointment: record,
      paymentNotice: gatewayConfigured
        ? 'Payment request initiated. Final confirmation waits for verified gateway callback.'
        : 'Payment gateway credentials are not yet configured on the server. Receipt recorded as Awaiting Gateway Callback — no charge has been processed.',
    });
  });

  app.patch('/api/appointments/:id/status', requireAuth, (req: AuthedRequest, res) => {
    const schema = z.object({
      status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid appointment status.' });
      return;
    }
    const apt = appointments.find((a) => a.id === req.params.id);
    if (!apt) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    const u = req.user!;
    const isAssignedClient = apt.clientUid === u.uid;
    const isAssignedPsy = apt.psychologistUid === u.uid || apt.psychologistId === u.psychologistId;
    if (u.role !== 'admin' && !isAssignedClient && !isAssignedPsy) {
      res.status(403).json({ error: 'Not authorized to modify this appointment.' });
      return;
    }
    if (u.role !== 'admin' && (apt.status === 'completed' || apt.status === 'cancelled')) {
      res.status(409).json({ error: 'Completed or cancelled appointments cannot be modified.' });
      return;
    }
    const nextStatus: AppointmentStatus = parsed.data.status;
    if (isAssignedClient && u.role !== 'admin' && nextStatus !== 'cancelled') {
      res.status(403).json({ error: 'Clients can only cancel upcoming appointments.' });
      return;
    }
    apt.status = nextStatus;
    apt.updatedAt = new Date().toISOString();
    if (u.role === 'admin') {
      addAudit(u, `APPOINTMENT_${nextStatus.toUpperCase()}`, apt.id);
    }
    res.json({ appointment: apt });
  });

  // ---------- Private Messages (History + Send) ----------
  app.get('/api/appointments/:id/messages', requireAuth, (req: AuthedRequest, res) => {
    const apt = appointments.find((a) => a.id === req.params.id);
    if (!apt) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    const u = req.user!;
    const allowed =
      u.role === 'admin' ||
      apt.clientUid === u.uid ||
      apt.psychologistUid === u.uid ||
      apt.psychologistId === u.psychologistId;
    if (!allowed) {
      res.status(403).json({ error: 'Private conversation access denied.' });
      return;
    }
    res.json({ messages: messagesByAppointment.get(apt.id) || [] });
  });

  // ---------- Reviews (Verified Completed Appointments Only) ----------
  app.post('/api/reviews', requireAuth, (req: AuthedRequest, res) => {
    const schema = z.object({
      appointmentId: z.string().min(2).max(128),
      rating: z.number().int().min(1).max(5),
      comment: z.string().trim().min(5).max(1000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please supply a rating (1–5) and a brief review.' });
      return;
    }
    const apt = appointments.find((a) => a.id === parsed.data.appointmentId);
    if (!apt || apt.clientUid !== req.user!.uid || apt.status !== 'completed') {
      res.status(403).json({
        error: 'Only verified clients with a completed appointment can submit a review.',
      });
      return;
    }
    if (reviews.some((r) => r.appointmentId === apt.id)) {
      res.status(409).json({ error: 'A review has already been submitted for this appointment.' });
      return;
    }
    const review: ReviewItem = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      appointmentId: apt.id,
      psychologistId: apt.psychologistId,
      clientUid: req.user!.uid,
      authorLabel: req.user!.displayName,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    reviews.unshift(review);
    res.status(201).json({ review });
  });

  // ---------- Learning Portal Content ----------
  app.get('/api/learn/catalog', (_req, res) => {
    res.json({ courses, webinars, notes, articles, researchItems });
  });

  app.get('/api/learn/my-state', requireAuth, (req: AuthedRequest, res) => {
    res.json({
      enrolments: enrolments.get(req.user!.uid) || [],
      webinarIds: Array.from(webinarRegistrations.get(req.user!.uid) || []),
      bookmarkedIds: Array.from(bookmarks.get(req.user!.uid) || []),
    });
  });

  app.post('/api/learn/enrol/:courseId', requireAuth, (req: AuthedRequest, res) => {
    const course = courses.find((c) => c.id === req.params.courseId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const list = enrolments.get(req.user!.uid) || [];
    if (!list.some((e) => e.courseId === course.id)) {
      list.push({ courseId: course.id, progressPercent: 0, completed: false });
      enrolments.set(req.user!.uid, list);
    }
    res.json({ enrolments: list });
  });

  app.patch('/api/learn/enrol/:courseId', requireAuth, (req: AuthedRequest, res) => {
    const schema = z.object({
      progressPercent: z.number().min(0).max(100),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Progress must be between 0 and 100.' });
      return;
    }
    const list = enrolments.get(req.user!.uid) || [];
    const target = list.find((e) => e.courseId === req.params.courseId);
    if (!target) {
      res.status(404).json({ error: 'Enrolment not found.' });
      return;
    }
    target.progressPercent = Math.round(parsed.data.progressPercent);
    target.completed = target.progressPercent >= 100;
    res.json({ enrolments: list });
  });

  app.post('/api/learn/webinars/:webinarId/register', requireAuth, (req: AuthedRequest, res) => {
    if (!webinars.some((w) => w.id === req.params.webinarId)) {
      res.status(404).json({ error: 'Webinar not found.' });
      return;
    }
    const set = webinarRegistrations.get(req.user!.uid) || new Set<string>();
    set.add(req.params.webinarId);
    webinarRegistrations.set(req.user!.uid, set);
    res.json({ webinarIds: Array.from(set) });
  });

  app.post('/api/learn/bookmarks/:itemId', requireAuth, (req: AuthedRequest, res) => {
    const set = bookmarks.get(req.user!.uid) || new Set<string>();
    if (set.has(req.params.itemId)) set.delete(req.params.itemId);
    else set.add(req.params.itemId);
    bookmarks.set(req.user!.uid, set);
    res.json({ bookmarkedIds: Array.from(set) });
  });

  app.post('/api/learn/research', requireAuth, (req: AuthedRequest, res) => {
    const schema = z.object({
      title: z.string().trim().min(5).max(180),
      authors: z.string().trim().min(2).max(160),
      type: z.enum([
        'Research Article',
        'Research Project',
        'Research Proposal',
        'Methodology Guide',
        'Literature Review',
        'APA Referencing',
      ]),
      abstract: z.string().trim().min(20).max(1200),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required research fields.' });
      return;
    }
    const item: ResearchItem = {
      id: `res-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      year: String(new Date().getFullYear()),
      status: req.user!.role === 'admin' ? 'published' : 'under_review',
      submittedByUid: req.user!.uid,
    };
    researchItems.unshift(item);
    res.status(201).json({ researchItem: item });
  });

  // ---------- Contact Us ----------
  app.post('/api/contact', (req, res) => {
    const ip = req.ip || 'local';
    if (!checkRateLimit(`contact:${ip}`, 10, 60_000)) {
      res.status(429).json({ error: 'Too many messages sent. Please wait before submitting again.' });
      return;
    }
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete every field.' });
      return;
    }
    // Honeypot triggered silently
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(201).json({ ok: true, message: 'Thank you for reaching out.' });
      return;
    }
    const entry: ContactSubmission = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      createdAt: new Date().toISOString(),
    };
    contactMessages.unshift(entry);
    res.status(201).json({
      ok: true,
      message: 'Your inquiry has been received securely. Our team will respond via email.',
    });
  });

  // ---------- Admin Routes (Strict RBAC) ----------
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      users: Array.from(users.values()).map((u) => ({ ...publicUserView(u), suspended: Boolean(u.suspended), createdAt: u.createdAt })),
      psychologists,
      appointments,
      contactMessages,
      courses,
      webinars,
      reviews,
      researchItems,
      auditLogs,
      settings: siteSettings,
    });
  });

  app.patch('/api/admin/psychologists/:id/verify', requireAdmin, (req: AuthedRequest, res) => {
    const schema = z.object({
      status: z.enum(['pending', 'verified', 'rejected']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid verification status.' });
      return;
    }
    const psy = psychologists.find((p) => p.id === req.params.id);
    if (!psy) {
      res.status(404).json({ error: 'Psychologist not found.' });
      return;
    }
    psy.verificationStatus = parsed.data.status;
    addAudit(req.user!, `PSYCHOLOGIST_${parsed.data.status.toUpperCase()}`, psy.fullName);
    res.json({ psychologist: psy });
  });

  app.patch('/api/admin/users/:uid/suspend', requireAdmin, (req: AuthedRequest, res) => {
    const target = users.get(req.params.uid);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.role === 'admin') {
      res.status(400).json({ error: 'Administrator accounts cannot be suspended here.' });
      return;
    }
    target.suspended = !target.suspended;
    addAudit(req.user!, target.suspended ? 'USER_SUSPENDED' : 'USER_RESTORED', target.email);
    res.json({ uid: target.uid, suspended: target.suspended });
  });

  app.post('/api/admin/courses', requireAdmin, (req: AuthedRequest, res) => {
    const schema = z.object({
      title: z.string().trim().min(4).max(160),
      category: z.string().trim().min(2).max(80),
      instructor: z.string().trim().min(2).max(120),
      duration: z.string().trim().min(2).max(60),
      level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
      feePkr: z.number().min(0).max(500000),
      summary: z.string().trim().min(10).max(600),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required course fields.' });
      return;
    }
    const item: CourseItem = {
      id: `course-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      feeLabel: parsed.data.feePkr === 0 ? 'Free' : `PKR ${parsed.data.feePkr.toLocaleString('en-PK')}`,
      modules: ['Module 1: Core Concepts', 'Module 2: Applied Practice', 'Module 3: Assessment'],
      accentTheme: 'forest',
    };
    courses.unshift(item);
    addAudit(req.user!, 'COURSE_PUBLISHED', item.title);
    res.status(201).json({ course: item });
  });

  app.delete('/api/admin/courses/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = courses.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const [removed] = courses.splice(idx, 1);
    addAudit(req.user!, 'COURSE_REMOVED', removed.title);
    res.json({ ok: true });
  });

  app.post('/api/admin/webinars', requireAdmin, (req: AuthedRequest, res) => {
    const schema = z.object({
      title: z.string().trim().min(4).max(160),
      speaker: z.string().trim().min(2).max(120),
      topic: z.string().trim().min(2).max(80),
      date: z.string().trim().min(4).max(40),
      time: z.string().trim().min(3).max(40),
      duration: z.string().trim().min(2).max(30),
      description: z.string().trim().min(10).max(600),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required webinar fields.' });
      return;
    }
    const item: WebinarItem = {
      id: `web-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      speakerRole: 'Invited Specialist',
      speakerPhoto: '',
      status: 'upcoming',
    };
    webinars.unshift(item);
    addAudit(req.user!, 'WEBINAR_PUBLISHED', item.title);
    res.status(201).json({ webinar: item });
  });

  app.patch('/api/admin/settings', requireAdmin, (req: AuthedRequest, res) => {
    const schema = z.object({
      contactEmail: z.string().email().max(160).optional(),
      whatsappNumber: z.string().max(40).optional(),
      businessAddress: z.string().max(240).optional(),
      socialLinks: z
        .object({
          youtube: z.string().max(240).optional(),
          tiktok: z.string().max(240).optional(),
          facebook: z.string().max(240).optional(),
          x: z.string().max(240).optional(),
          instagram: z.string().max(240).optional(),
        })
        .optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings update.' });
      return;
    }
    if (parsed.data.contactEmail) siteSettings.contactEmail = parsed.data.contactEmail;
    if (parsed.data.whatsappNumber !== undefined) siteSettings.whatsappNumber = parsed.data.whatsappNumber;
    if (parsed.data.businessAddress !== undefined) {
      siteSettings.businessAddress = parsed.data.businessAddress;
      siteSettings.mapsConfigured = Boolean(parsed.data.businessAddress.trim());
    }
    if (parsed.data.socialLinks) {
      for (const [k, v] of Object.entries(parsed.data.socialLinks)) {
        if (typeof v === 'string' && isValidSafeUrl(v)) {
          siteSettings.socialLinks[k as keyof typeof siteSettings.socialLinks] = v || '#';
        }
      }
    }
    addAudit(req.user!, 'SETTINGS_UPDATED', 'Website settings');
    res.json({ settings: siteSettings });
  });

  // ---------- HTTP + WebSocket Server for Real-Time Consultation & WebRTC Signaling ----------
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  interface RoomClient {
    ws: WebSocket;
    user: StoredUser;
    appointmentId: string;
  }

  const rooms = new Map<string, Set<RoomClient>>();

  function broadcastToRoom(appointmentId: string, payload: unknown, exclude?: WebSocket) {
    const clients = rooms.get(appointmentId);
    if (!clients) return;
    const raw = JSON.stringify(payload);
    for (const c of clients) {
      if (c.ws !== exclude && c.ws.readyState === WebSocket.OPEN) {
        c.ws.send(raw);
      }
    }
  }

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const token = url.searchParams.get('token') || '';
    const appointmentId = url.searchParams.get('appointmentId') || '';

    const user = getUserFromToken(`Bearer ${token}`);
    if (!user) {
      ws.close(4401, 'Unauthorized');
      return;
    }
    const apt = appointments.find((a) => a.id === appointmentId);
    if (!apt) {
      ws.close(4404, 'Appointment not found');
      return;
    }
    const isAuthorized =
      user.role === 'admin' ||
      apt.clientUid === user.uid ||
      apt.psychologistUid === user.uid ||
      apt.psychologistId === user.psychologistId;
    if (!isAuthorized) {
      ws.close(4403, 'Forbidden');
      return;
    }

    const entry: RoomClient = { ws, user, appointmentId };
    const room = rooms.get(appointmentId) || new Set<RoomClient>();
    room.add(entry);
    rooms.set(appointmentId, room);

    ws.send(
      JSON.stringify({
        type: 'room:init',
        messages: messagesByAppointment.get(appointmentId) || [],
        participants: Array.from(room).map((c) => ({
          uid: c.user.uid,
          name: c.user.displayName,
          role: c.user.role,
        })),
      }),
    );

    broadcastToRoom(
      appointmentId,
      {
        type: 'presence:joined',
        uid: user.uid,
        name: user.displayName,
        role: user.role,
      },
      ws,
    );

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(String(data));
        if (msg.type === 'chat:send' && typeof msg.body === 'string') {
          const clean = msg.body.trim().slice(0, 1500);
          if (!clean) return;
          const chat: ChatMessage = {
            id: `cmsg-${crypto.randomUUID().slice(0, 8)}`,
            appointmentId,
            senderUid: user.uid,
            senderName: user.displayName,
            senderRole: user.role,
            body: clean,
            createdAt: new Date().toISOString(),
          };
          const list = messagesByAppointment.get(appointmentId) || [];
          list.push(chat);
          messagesByAppointment.set(appointmentId, list);
          broadcastToRoom(appointmentId, { type: 'chat:message', message: chat });
        } else if (
          [
            'call:invite',
            'call:accept',
            'call:reject',
            'call:end',
            'webrtc:offer',
            'webrtc:answer',
            'webrtc:ice-candidate',
          ].includes(msg.type)
        ) {
          broadcastToRoom(
            appointmentId,
            {
              ...msg,
              fromUid: user.uid,
              fromName: user.displayName,
            },
            ws,
          );
        }
      } catch {
        // ignore malformed packets
      }
    });

    ws.on('close', () => {
      const current = rooms.get(appointmentId);
      if (current) {
        current.delete(entry);
        if (current.size === 0) rooms.delete(appointmentId);
      }
      broadcastToRoom(appointmentId, {
        type: 'presence:left',
        uid: user.uid,
        name: user.displayName,
      });
    });
  });

  // ---------- Vite Middleware (Dev) or Static Dist (Prod) ----------
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api|\/ws).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT || 3000);
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`The Psychology Stem server listening on http://localhost:${PORT}`);
  });
}

startServer();
