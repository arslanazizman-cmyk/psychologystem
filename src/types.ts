export type UserRole = 'student' | 'client' | 'psychologist' | 'admin';

export type PageRoute =
  | 'home'
  | 'about'
  | 'contact'
  | 'directory'
  | 'psychologist-profile'
  | 'learn'
  | 'privacy'
  | 'login'
  | 'signup'
  | 'dashboard';

export type LearnTab =
  | 'courses'
  | 'webinars'
  | 'notes'
  | 'articles'
  | 'research'
  | 'spss';

export type SpecializationFilter =
  | 'All'
  | 'Clinical Psychologist'
  | 'Counselling Psychologist'
  | 'Educational Psychologist'
  | 'Child Psychologist'
  | 'Addiction Specialist'
  | 'Marriage and Family Therapist'
  | 'Neuropsychologist';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  authProvider: 'local' | 'firebase_google';
  institution?: string;
  degreeProgramme?: string;
  currentSemester?: string;
  country?: string;
  phone?: string;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  psychologistId?: string;
  emailVerified?: boolean;
}

export interface PsychologistProfile {
  id: string;
  ownerUid: string;
  fullName: string;
  title: string;
  qualifications: string;
  registrationNumber: string;
  specialization: Exclude<SpecializationFilter, 'All'>;
  secondarySpecializations: string[];
  therapeuticApproaches: string[];
  experienceYears: number;
  languages: string[];
  location: string;
  city: string;
  country: string;
  consultationTypes: ('online' | 'in_person')[];
  consultationFeePkr: number;
  consultationFeeUsd: number;
  availabilitySlots: string[];
  availableDays: string[];
  photoUrl: string;
  bio: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  isSampleProfile?: boolean;
}

export interface ReviewItem {
  id: string;
  appointmentId: string;
  psychologistId: string;
  clientUid: string;
  authorLabel: string;
  rating: number;
  comment: string;
  createdAt: string;
  isSample?: boolean;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentStatus =
  | 'awaiting_gateway'
  | 'pending_verification'
  | 'verified'
  | 'refunded';

export type PaymentMethodId =
  | 'jazzcash'
  | 'easypaisa'
  | 'bank_transfer'
  | 'pk_card'
  | 'stripe_international'
  | 'visa_mastercard';

export interface AppointmentRecord {
  id: string;
  clientUid: string;
  clientName: string;
  psychologistId: string;
  psychologistUid: string;
  psychologistName: string;
  consultationType: 'online' | 'in_person';
  date: string;
  timeSlot: string;
  reason: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethodId;
  paymentReference: string;
  feeAmount: number;
  currency: 'PKR' | 'USD';
  gatewayMode: 'sandbox_awaiting_keys' | 'live_verified';
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  appointmentId: string;
  senderUid: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface CourseItem {
  id: string;
  title: string;
  category: string;
  instructor: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  feeLabel: string;
  feePkr: number;
  summary: string;
  modules: string[];
  accentTheme: 'forest' | 'sage' | 'charcoal' | 'moss';
}

export interface WebinarItem {
  id: string;
  title: string;
  speaker: string;
  speakerRole: string;
  speakerPhoto: string;
  topic: string;
  date: string;
  time: string;
  duration: string;
  status: 'upcoming' | 'previous' | 'recorded';
  description: string;
}

export interface NoteItem {
  id: string;
  title: string;
  category: string;
  pages: number;
  summary: string;
  keyTakeaways: string[];
  contentPreview: string;
  updatedDate: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  author: string;
  date: string;
  category: string;
  summary: string;
  readTime: string;
  body: string[];
  featured: boolean;
}

export interface ResearchItem {
  id: string;
  title: string;
  authors: string;
  type:
    | 'Research Article'
    | 'Research Project'
    | 'Research Proposal'
    | 'Methodology Guide'
    | 'Literature Review'
    | 'APA Referencing';
  year: string;
  abstract: string;
  status: 'published' | 'under_review';
  submittedByUid?: string;
}

export interface SpssTopic {
  id: string;
  title: string;
  group: 'Foundations' | 'Descriptive' | 'Inferential' | 'Scale & Structure';
  summary: string;
  steps: string[];
  outputInterpretation: string;
  sampleSyntax: string;
}

export interface ContactSubmission {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface SiteSettings {
  contactEmail: string;
  whatsappNumber: string;
  businessAddress: string;
  mapsConfigured: boolean;
  socialLinks: {
    youtube: string;
    tiktok: string;
    facebook: string;
    x: string;
    instagram: string;
  };
  gatewayStatus: {
    stripeConfigured: boolean;
    jazzcashConfigured: boolean;
    easypaisaConfigured: boolean;
  };
}
