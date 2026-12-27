import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Phone,
  Settings,
  ShieldCheck,
  Star,
  User,
  Users,
  Video,
} from 'lucide-react';
import type {
  AppointmentRecord,
  ArticleItem,
  AuthUser,
  ContactSubmission,
  CourseItem,
  LearnTab,
  NoteItem,
  PageRoute,
  PsychologistProfile,
  ResearchItem,
  ReviewItem,
  SiteSettings,
  WebinarItem,
} from '../types';
import {
  formatCurrency,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
} from '../utils/validation';
import { ConsultationRoom } from '../components/ConsultationRoom';

interface DashboardPageProps {
  user: AuthUser;
  token: string;
  psychologists: PsychologistProfile[];
  courses: CourseItem[];
  webinars: WebinarItem[];
  notes: NoteItem[];
  articles: ArticleItem[];
  researchItems: ResearchItem[];
  favouriteIds: string[];
  enrolments: { courseId: string; progressPercent: number; completed: boolean }[];
  registeredWebinarIds: string[];
  bookmarkedIds: string[];
  settings: SiteSettings;
  onLogout: () => void;
  onNavigate: (route: PageRoute) => void;
  onOpenLearnTab: (tab: LearnTab) => void;
  onUserUpdated: (user: AuthUser) => void;
  onUpdateCourseProgress: (courseId: string, percent: number) => void;
  onSettingsUpdated: (settings: SiteSettings) => void;
  onCatalogRefresh: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  user,
  token,
  psychologists,
  courses,
  webinars,
  notes,
  articles,
  favouriteIds,
  enrolments,
  registeredWebinarIds,
  bookmarkedIds,
  settings,
  onLogout,
  onNavigate,
  onOpenLearnTab,
  onUserUpdated,
  onUpdateCourseProgress,
  onSettingsUpdated,
  onCatalogRefresh,
}) => {
  const [section, setSection] = useState('overview');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [activeRoom, setActiveRoom] = useState<{
    appointment: AppointmentRecord;
    mode: 'chat' | 'audio' | 'video';
  } | null>(null);
  const [toast, setToast] = useState('');

  // Profile editor state
  const [profileName, setProfileName] = useState(user.displayName);
  const [profilePhone, setProfilePhone] = useState(user.phone || '');
  const [profileCountry, setProfileCountry] = useState(user.country || '');
  const [profileInst, setProfileInst] = useState(user.institution || '');
  const [profileDeg, setProfileDeg] = useState(user.degreeProgramme || '');
  const [profileSem, setProfileSem] = useState(user.currentSemester || '');

  // Review state
  const [reviewAptId, setReviewAptId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Psychologist profile settings
  const ownPsy = psychologists.find((p) => p.id === user.psychologistId || p.ownerUid === user.uid);
  const [psyBio, setPsyBio] = useState(ownPsy?.bio || '');
  const [psyFeePkr, setPsyFeePkr] = useState(ownPsy?.consultationFeePkr || 4000);
  const [psyFeeUsd, setPsyFeeUsd] = useState(ownPsy?.consultationFeeUsd || 35);

  // Admin state
  const [adminData, setAdminData] = useState<{
    users: (AuthUser & { suspended?: boolean; createdAt?: string })[];
    psychologists: PsychologistProfile[];
    appointments: AppointmentRecord[];
    contactMessages: ContactSubmission[];
    reviews: ReviewItem[];
    auditLogs: { id: string; actorName: string; action: string; target: string; createdAt: string }[];
  } | null>(null);

  const [newCourse, setNewCourse] = useState({
    title: '',
    category: 'Clinical Psychology',
    instructor: '',
    duration: '4 Weeks · 12 Lessons',
    level: 'Intermediate',
    feePkr: 0,
    summary: '',
  });
  const [newWebinar, setNewWebinar] = useState({
    title: '',
    speaker: '',
    topic: 'Clinical Psychology',
    date: 'February 10, 2027',
    time: '06:00 PM PKT',
    duration: '60 min',
    description: '',
  });
  const [editSettings, setEditSettings] = useState<SiteSettings>(settings);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAppointments = () => {
    fetch('/api/appointments', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => {
        if (d.appointments) setAppointments(d.appointments);
      })
      .catch(() => {});
  };

  const loadAdminOverview = () => {
    if (user.role !== 'admin') return;
    fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => {
        if (d.users) setAdminData(d);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadAppointments();
    loadAdminOverview();
  }, [token, user.role]);

  const handleStatusChange = async (aptId: string, status: AppointmentRecord['status']) => {
    const res = await fetch(`/api/appointments/${aptId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Appointment marked as ${status}.`);
      loadAppointments();
      loadAdminOverview();
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        displayName: profileName,
        phone: profilePhone,
        country: profileCountry,
        institution: profileInst,
        degreeProgramme: profileDeg,
        currentSemester: profileSem,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      onUserUpdated(data.user);
      notify('Profile updated.');
    }
  };

  const handleSavePsyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownPsy) return;
    const res = await fetch(`/api/psychologists/${ownPsy.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        bio: psyBio,
        consultationFeePkr: Number(psyFeePkr),
        consultationFeeUsd: Number(psyFeeUsd),
      }),
    });
    if (res.ok) {
      notify('Psychologist practice details saved.');
      onCatalogRefresh();
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        appointmentId: reviewAptId,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      notify('Verified review submitted.');
      setReviewComment('');
      setReviewAptId('');
    } else {
      notify(data.error || 'Could not submit review.');
    }
  };

  const handleVerifyPsychologist = async (id: string, status: 'verified' | 'rejected') => {
    const res = await fetch(`/api/admin/psychologists/${id}/verify`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Psychologist profile ${status}.`);
      loadAdminOverview();
      onCatalogRefresh();
    }
  };

  const handleToggleSuspend = async (uid: string) => {
    const res = await fetch(`/api/admin/users/${uid}/suspend`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      notify('Account status updated.');
      loadAdminOverview();
    }
  };

  const handlePublishCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...newCourse, feePkr: Number(newCourse.feePkr) }),
    });
    if (res.ok) {
      notify('Course published.');
      setNewCourse({
        title: '',
        category: 'Clinical Psychology',
        instructor: '',
        duration: '4 Weeks · 12 Lessons',
        level: 'Intermediate',
        feePkr: 0,
        summary: '',
      });
      onCatalogRefresh();
    }
  };

  const handlePublishWebinar = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/webinars', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newWebinar),
    });
    if (res.ok) {
      notify('Webinar published.');
      setNewWebinar({
        title: '',
        speaker: '',
        topic: 'Clinical Psychology',
        date: 'February 10, 2027',
        time: '06:00 PM PKT',
        duration: '60 min',
        description: '',
      });
      onCatalogRefresh();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        contactEmail: editSettings.contactEmail,
        whatsappNumber: editSettings.whatsappNumber,
        businessAddress: editSettings.businessAddress,
        socialLinks: editSettings.socialLinks,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      onSettingsUpdated(data.settings);
      notify('Website settings and social links updated.');
    }
  };

  const sidebarItems: { id: string; label: string; icon: React.ReactNode }[] =
    user.role === 'student'
      ? [
          { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'courses', label: 'My Courses', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'webinars', label: 'My Webinars', icon: <Calendar className="w-4 h-4" /> },
          { id: 'saved', label: 'Saved Resources', icon: <Heart className="w-4 h-4" /> },
          { id: 'certificates', label: 'Certificates', icon: <Award className="w-4 h-4" /> },
          { id: 'profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
        ]
      : user.role === 'psychologist'
        ? [
            { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
            { id: 'appointments', label: 'Appointments', icon: <Calendar className="w-4 h-4" /> },
            { id: 'earnings', label: 'Earnings & Payments', icon: <CreditCard className="w-4 h-4" /> },
            { id: 'profile', label: 'Practice Profile', icon: <Settings className="w-4 h-4" /> },
          ]
        : user.role === 'admin'
          ? [
              { id: 'overview', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
              { id: 'verification', label: 'Psychologist Verification', icon: <ShieldCheck className="w-4 h-4" /> },
              { id: 'users', label: 'Users & Roles', icon: <Users className="w-4 h-4" /> },
              { id: 'appointments', label: 'Appointments', icon: <Calendar className="w-4 h-4" /> },
              { id: 'content', label: 'Courses & Webinars', icon: <BookOpen className="w-4 h-4" /> },
              { id: 'messages', label: 'Contact Messages', icon: <MessageSquare className="w-4 h-4" /> },
              { id: 'settings', label: 'Settings & Social', icon: <Settings className="w-4 h-4" /> },
            ]
          : [
              { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
              { id: 'appointments', label: 'My Appointments', icon: <Calendar className="w-4 h-4" /> },
              { id: 'favourites', label: 'Favourite Psychologists', icon: <Heart className="w-4 h-4" /> },
              { id: 'payments', label: 'Payment Receipts', icon: <CreditCard className="w-4 h-4" /> },
              { id: 'reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
              { id: 'profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
            ];

  const completedApts = appointments.filter((a) => a.status === 'completed');
  const roleLabel =
    user.role === 'student'
      ? 'Student Dashboard'
      : user.role === 'psychologist'
        ? 'Psychologist Dashboard'
        : user.role === 'admin'
          ? 'Administrator Dashboard'
          : 'Client Dashboard';

  return (
    <div className="bg-[#F5F7F5] min-h-screen py-8 lg:py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#123D2D]/12 p-4 space-y-1">
          <div className="px-3 py-3 border-b border-[#123D2D]/10 mb-2">
            <p className="text-xs font-medium text-[#245B43]">{roleLabel}</p>
            <p className="mt-0.5 font-display text-lg font-semibold text-[#123D2D] truncate">
              {user.displayName}
            </p>
            <p className="text-xs text-[#252B27]/65 truncate">{user.email}</p>
          </div>
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                section === item.id
                  ? 'bg-[#123D2D] text-white'
                  : 'text-[#252B27] hover:bg-[#EAF2ED]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          {user.role === 'student' && (
            <button
              type="button"
              onClick={() => onOpenLearnTab('spss')}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#252B27] hover:bg-[#EAF2ED] cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
              SPSS Learning
            </button>
          )}
          <div className="pt-2 mt-2 border-t border-[#123D2D]/10">
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9 space-y-6">
          {toast && (
            <div
              role="status"
              className="rounded-xl bg-[#123D2D] text-white px-5 py-3 text-sm flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {toast}
            </div>
          )}

          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {user.role === 'student' && (
                  <>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Enrolled Courses</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {enrolments.length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Completed Courses</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {enrolments.filter((e) => e.completed).length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Webinars</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {registeredWebinarIds.length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Saved Items</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {bookmarkedIds.length}
                      </p>
                    </div>
                  </>
                )}
                {(user.role === 'client' || user.role === 'psychologist') && (
                  <>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Total Appointments</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {appointments.length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Pending Requests</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {appointments.filter((a) => a.status === 'pending').length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Confirmed</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {appointments.filter((a) => a.status === 'confirmed').length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Completed</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {completedApts.length}
                      </p>
                    </div>
                  </>
                )}
                {user.role === 'admin' && adminData && (
                  <>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Registered Users</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {adminData.users.length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Pending Verifications</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {adminData.psychologists.filter((p) => p.verificationStatus === 'pending').length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Appointments</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {adminData.appointments.length}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-[#123D2D]/12 p-5">
                      <p className="text-xs text-[#252B27]/65">Contact Messages</p>
                      <p className="mt-1 font-display text-3xl font-semibold text-[#123D2D] tabular-nums">
                        {adminData.contactMessages.length}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 sm:p-8 space-y-3">
                <h1 className="font-display text-2xl font-semibold text-[#123D2D]">
                  Welcome back, {user.displayName}
                </h1>
                <p className="text-sm text-[#252B27]/80">
                  {user.role === 'psychologist' && user.verificationStatus === 'pending'
                    ? 'Your psychologist profile is awaiting administrator verification. Once approved, it will appear in the public directory.'
                    : 'Use the navigation sidebar to manage your sessions, learning materials, and account details.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('directory')}
                    className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                  >
                    Browse Psychologists
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLearnTab('courses')}
                    className="px-4 py-2 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-semibold cursor-pointer"
                  >
                    Open Learn Psychology
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STUDENT: COURSES */}
          {section === 'courses' && user.role === 'student' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">My Courses</h2>
              {enrolments.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">
                  You have not enrolled in any courses yet. Visit Learn Psychology to get started.
                </p>
              ) : (
                enrolments.map((enr) => {
                  const course = courses.find((c) => c.id === enr.courseId);
                  if (!course) return null;
                  return (
                    <div
                      key={enr.courseId}
                      className="rounded-xl border border-[#123D2D]/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex-1">
                        <p className="text-xs text-[#245B43]">{course.category}</p>
                        <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                          {course.title}
                        </h3>
                        <div className="mt-2 h-2 rounded-full bg-[#EAF2ED] overflow-hidden max-w-sm">
                          <div
                            className="h-full bg-[#123D2D] transition-all"
                            style={{ width: `${enr.progressPercent}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs font-mono text-[#252B27]/70 tabular-nums">
                          Progress: {enr.progressPercent}% {enr.completed ? '· Completed' : ''}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCourseProgress(
                              course.id,
                              Math.min(100, enr.progressPercent + 25),
                            )
                          }
                          className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                        >
                          {enr.completed ? 'Completed' : '+25% Lesson Progress'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* STUDENT: WEBINARS */}
          {section === 'webinars' && user.role === 'student' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">My Webinars</h2>
              {registeredWebinarIds.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">No webinar registrations yet.</p>
              ) : (
                webinars
                  .filter((w) => registeredWebinarIds.includes(w.id))
                  .map((w) => (
                    <div key={w.id} className="rounded-xl bg-[#F5F7F5] p-4">
                      <h3 className="font-semibold text-[#123D2D]">{w.title}</h3>
                      <p className="text-xs text-[#252B27]/75 mt-1">
                        {w.speaker} · {w.date} · {w.time}
                      </p>
                    </div>
                  ))
              )}
            </div>
          )}

          {/* STUDENT: SAVED */}
          {section === 'saved' && user.role === 'student' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Saved Notes &amp; Articles
              </h2>
              {bookmarkedIds.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">No saved resources yet.</p>
              ) : (
                <div className="space-y-3">
                  {notes
                    .filter((n) => bookmarkedIds.includes(n.id))
                    .map((n) => (
                      <div key={n.id} className="rounded-xl bg-[#F5F7F5] p-4">
                        <p className="text-xs text-[#245B43]">Note · {n.category}</p>
                        <p className="font-semibold text-[#123D2D]">{n.title}</p>
                      </div>
                    ))}
                  {articles
                    .filter((a) => bookmarkedIds.includes(a.id))
                    .map((a) => (
                      <div key={a.id} className="rounded-xl bg-[#F5F7F5] p-4">
                        <p className="text-xs text-[#245B43]">Article · {a.category}</p>
                        <p className="font-semibold text-[#123D2D]">{a.title}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* STUDENT: CERTIFICATES */}
          {section === 'certificates' && user.role === 'student' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">Certificates</h2>
              {enrolments.filter((e) => e.completed).length === 0 ? (
                <p className="text-sm text-[#252B27]/75">
                  Complete 100% of an enrolled course to unlock your completion record.
                </p>
              ) : (
                enrolments
                  .filter((e) => e.completed)
                  .map((e) => {
                    const c = courses.find((x) => x.id === e.courseId);
                    return (
                      <div key={e.courseId} className="rounded-xl bg-[#EAF2ED] p-5 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-[#245B43]">Certificate of Completion</p>
                          <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                            {c?.title}
                          </h3>
                          <p className="text-xs text-[#252B27]/75">Awarded to {user.displayName}</p>
                        </div>
                        <Award className="w-8 h-8 text-[#123D2D]" />
                      </div>
                    );
                  })
              )}
            </div>
          )}

          {/* APPOINTMENTS (CLIENT / PSYCHOLOGIST / ADMIN) */}
          {section === 'appointments' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Appointments &amp; Private Consultations
              </h2>
              {appointments.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">No appointments scheduled yet.</p>
              ) : (
                appointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-xl border border-[#123D2D]/12 p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#245B43] capitalize">
                          {apt.status} · {apt.consultationType === 'online' ? 'Online' : 'In-Person'}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                          {user.role === 'psychologist' ? apt.clientName : apt.psychologistName}
                        </h3>
                        <p className="text-xs font-mono text-[#252B27]/75 tabular-nums">
                          {apt.date} · {apt.timeSlot} · Ref: {apt.paymentReference}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-mono font-semibold text-[#123D2D] tabular-nums">
                          {formatCurrency(apt.feeAmount, apt.currency)}
                        </p>
                        <p className="text-[#245B43]">{getPaymentStatusLabel(apt.paymentStatus)}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#123D2D]/10">
                      <button
                        type="button"
                        onClick={() => setActiveRoom({ appointment: apt, mode: 'chat' })}
                        className="px-3 py-1.5 rounded-lg bg-[#123D2D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Messages
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRoom({ appointment: apt, mode: 'audio' })}
                        className="px-3 py-1.5 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Phone className="w-3.5 h-3.5" /> Voice Call
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRoom({ appointment: apt, mode: 'video' })}
                        className="px-3 py-1.5 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5" /> Video Call
                      </button>

                      {(user.role === 'psychologist' || user.role === 'admin') &&
                        apt.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(apt.id, 'confirmed')}
                            className="px-3 py-1.5 rounded-lg bg-[#EAF2ED] text-[#123D2D] text-xs font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                        )}
                      {(user.role === 'psychologist' || user.role === 'admin') &&
                        apt.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(apt.id, 'completed')}
                            className="px-3 py-1.5 rounded-lg bg-[#EAF2ED] text-[#123D2D] text-xs font-semibold cursor-pointer"
                          >
                            Mark Completed
                          </button>
                        )}
                      {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(apt.id, 'cancelled')}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* CLIENT: FAVOURITES */}
          {section === 'favourites' && user.role === 'client' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Favourite Psychologists
              </h2>
              {favouriteIds.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">
                  Save psychologists from the directory to compare and book quickly.
                </p>
              ) : (
                psychologists
                  .filter((p) => favouriteIds.includes(p.id))
                  .map((p) => (
                    <div key={p.id} className="rounded-xl bg-[#F5F7F5] p-4 flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-[#123D2D]">{p.fullName}</p>
                        <p className="text-xs text-[#252B27]/75">
                          {p.specialization} · {p.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('directory')}
                        className="text-xs font-semibold text-[#123D2D] underline cursor-pointer"
                      >
                        View in Directory
                      </button>
                    </div>
                  ))
              )}
            </div>
          )}

          {/* PAYMENTS & RECEIPTS */}
          {(section === 'payments' || section === 'earnings') && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                {section === 'earnings' ? 'Earnings & Payment History' : 'Payment History & Receipts'}
              </h2>
              {appointments.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">No payment transactions recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-[#123D2D]/15 text-xs text-[#252B27]/65">
                        <th className="py-2 pr-4">Reference</th>
                        <th className="py-2 pr-4">Date</th>
                        <th className="py-2 pr-4">Method</th>
                        <th className="py-2 pr-4">Amount</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#123D2D]/10 font-mono text-xs tabular-nums">
                      {appointments.map((apt) => (
                        <tr key={apt.id}>
                          <td className="py-3 pr-4 font-semibold text-[#123D2D]">
                            {apt.paymentReference}
                          </td>
                          <td className="py-3 pr-4">{apt.date}</td>
                          <td className="py-3 pr-4 font-sans">
                            {getPaymentMethodLabel(apt.paymentMethod)}
                          </td>
                          <td className="py-3 pr-4">{formatCurrency(apt.feeAmount, apt.currency)}</td>
                          <td className="py-3 font-sans text-[#245B43]">
                            {getPaymentStatusLabel(apt.paymentStatus)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* CLIENT REVIEWS */}
          {section === 'reviews' && user.role === 'client' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Submit Verified Review
              </h2>
              {completedApts.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">
                  Reviews unlock only after an appointment is marked completed by your psychologist.
                </p>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4 max-w-lg">
                  <select
                    required
                    value={reviewAptId}
                    onChange={(e) => setReviewAptId(e.target.value)}
                    aria-label="Select completed appointment"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="">Select completed appointment...</option>
                    {completedApts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.psychologistName} ({a.date})
                      </option>
                    ))}
                  </select>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    aria-label="Star rating"
                    className="rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your feedback..."
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          )}

          {/* PROFILE */}
          {section === 'profile' && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">My Profile</h2>
              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-medium text-[#123D2D] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#123D2D] mb-1">Phone</label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                {user.role === 'student' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={profileInst}
                      onChange={(e) => setProfileInst(e.target.value)}
                      placeholder="Institution"
                      className="rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={profileDeg}
                      onChange={(e) => setProfileDeg(e.target.value)}
                      placeholder="Degree"
                      className="rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={profileSem}
                      onChange={(e) => setProfileSem(e.target.value)}
                      placeholder="Semester"
                      className="rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                    />
                  </div>
                )}
                {user.role === 'client' && (
                  <input
                    type="text"
                    value={profileCountry}
                    onChange={(e) => setProfileCountry(e.target.value)}
                    placeholder="Country"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                  />
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Profile
                </button>
              </form>

              {user.role === 'psychologist' && ownPsy && (
                <form
                  onSubmit={handleSavePsyProfile}
                  className="pt-6 border-t border-[#123D2D]/10 space-y-4 max-w-xl"
                >
                  <h3 className="font-display text-xl font-semibold text-[#123D2D]">
                    Consultation Fees &amp; Biography
                  </h3>
                  <textarea
                    rows={3}
                    value={psyBio}
                    onChange={(e) => setPsyBio(e.target.value)}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#123D2D] mb-1">
                        Fee (PKR)
                      </label>
                      <input
                        type="number"
                        value={psyFeePkr}
                        onChange={(e) => setPsyFeePkr(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#123D2D] mb-1">
                        Fee (USD)
                      </label>
                      <input
                        type="number"
                        value={psyFeeUsd}
                        onChange={(e) => setPsyFeeUsd(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer"
                  >
                    Update Practice Profile
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ADMIN: VERIFICATION */}
          {section === 'verification' && user.role === 'admin' && adminData && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Psychologist Verification Queue
              </h2>
              {adminData.psychologists.map((psy) => (
                <div
                  key={psy.id}
                  className="rounded-xl border border-[#123D2D]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-[#123D2D]">{psy.fullName}</p>
                    <p className="text-xs text-[#252B27]/75">
                      {psy.specialization} · {psy.qualifications} · Status:{' '}
                      <strong className="capitalize">{psy.verificationStatus}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerifyPsychologist(psy.id, 'verified')}
                      className="px-3.5 py-1.5 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerifyPsychologist(psy.id, 'rejected')}
                      className="px-3.5 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ADMIN: USERS */}
          {section === 'users' && user.role === 'admin' && adminData && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Users &amp; Roles
              </h2>
              {adminData.users.map((u) => (
                <div
                  key={u.uid}
                  className="rounded-xl bg-[#F5F7F5] p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#123D2D]">
                      {u.displayName} ({u.role})
                    </p>
                    <p className="text-xs text-[#252B27]/70">
                      {u.email} {u.suspended ? '· Suspended' : ''}
                    </p>
                  </div>
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleToggleSuspend(u.uid)}
                      className="px-3 py-1.5 rounded-lg border border-[#123D2D]/20 text-xs font-medium cursor-pointer bg-white"
                    >
                      {u.suspended ? 'Restore' : 'Suspend'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ADMIN: CONTENT */}
          {section === 'content' && user.role === 'admin' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <form
                onSubmit={handlePublishCourse}
                className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-3"
              >
                <h2 className="font-display text-xl font-semibold text-[#123D2D]">
                  Publish New Course
                </h2>
                <input
                  required
                  type="text"
                  placeholder="Course title"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="text"
                  placeholder="Instructor name"
                  value={newCourse.instructor}
                  onChange={(e) => setNewCourse((p) => ({ ...p, instructor: e.target.value }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Fee in PKR (0 for free)"
                  value={newCourse.feePkr}
                  onChange={(e) => setNewCourse((p) => ({ ...p, feePkr: Number(e.target.value) }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Short course summary..."
                  value={newCourse.summary}
                  onChange={(e) => setNewCourse((p) => ({ ...p, summary: e.target.value }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                >
                  Publish Course
                </button>
              </form>

              <form
                onSubmit={handlePublishWebinar}
                className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-3"
              >
                <h2 className="font-display text-xl font-semibold text-[#123D2D]">
                  Publish New Webinar
                </h2>
                <input
                  required
                  type="text"
                  placeholder="Webinar title"
                  value={newWebinar.title}
                  onChange={(e) => setNewWebinar((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="text"
                  placeholder="Speaker name"
                  value={newWebinar.speaker}
                  onChange={(e) => setNewWebinar((p) => ({ ...p, speaker: e.target.value }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="text"
                  placeholder="Date (e.g., February 10, 2027)"
                  value={newWebinar.date}
                  onChange={(e) => setNewWebinar((p) => ({ ...p, date: e.target.value }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Webinar description..."
                  value={newWebinar.description}
                  onChange={(e) => setNewWebinar((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                >
                  Publish Webinar
                </button>
              </form>
            </div>
          )}

          {/* ADMIN: CONTACT MESSAGES */}
          {section === 'messages' && user.role === 'admin' && adminData && (
            <div className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Contact Messages
              </h2>
              {adminData.contactMessages.length === 0 ? (
                <p className="text-sm text-[#252B27]/75">No inquiries received yet.</p>
              ) : (
                adminData.contactMessages.map((m) => (
                  <article key={m.id} className="rounded-xl bg-[#F5F7F5] p-4 space-y-1">
                    <p className="text-sm font-semibold text-[#123D2D]">{m.subject}</p>
                    <p className="text-xs text-[#252B27]/70">
                      {m.fullName} · {m.email}
                    </p>
                    <p className="text-sm text-[#252B27]/85 mt-1">{m.message}</p>
                  </article>
                ))
              )}
            </div>
          )}

          {/* ADMIN: SETTINGS */}
          {section === 'settings' && user.role === 'admin' && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-2xl border border-[#123D2D]/12 p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Website Settings &amp; Social Links
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  value={editSettings.contactEmail}
                  onChange={(e) =>
                    setEditSettings((p) => ({ ...p, contactEmail: e.target.value }))
                  }
                  placeholder="Contact Email"
                  className="rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editSettings.whatsappNumber}
                  onChange={(e) =>
                    setEditSettings((p) => ({ ...p, whatsappNumber: e.target.value }))
                  }
                  placeholder="WhatsApp Number"
                  className="rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={editSettings.businessAddress}
                onChange={(e) =>
                  setEditSettings((p) => ({ ...p, businessAddress: e.target.value }))
                }
                placeholder="Business Address (optional — enables location section)"
                className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(['youtube', 'tiktok', 'facebook', 'x', 'instagram'] as const).map((key) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-[#123D2D] capitalize mb-1">
                      {key} URL
                    </label>
                    <input
                      type="text"
                      value={editSettings.socialLinks[key]}
                      onChange={(e) =>
                        setEditSettings((p) => ({
                          ...p,
                          socialLinks: { ...p.socialLinks, [key]: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#123D2D]/20 px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer"
              >
                Save Website Settings
              </button>
            </form>
          )}
        </section>
      </div>

      {activeRoom && (
        <ConsultationRoom
          appointment={activeRoom.appointment}
          user={user}
          token={token}
          initialMode={activeRoom.mode}
          onClose={() => setActiveRoom(null)}
        />
      )}
    </div>
  );
};
