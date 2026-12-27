import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type {
  ArticleItem,
  AuthUser,
  CourseItem,
  LearnTab,
  NoteItem,
  PageRoute,
  PsychologistProfile,
  ResearchItem,
  ReviewItem,
  SiteSettings,
  WebinarItem,
} from './types';
import {
  ARTICLES_DATA,
  COURSES_DATA,
  NOTES_DATA,
  RESEARCH_DATA,
  SAMPLE_PSYCHOLOGISTS,
  SAMPLE_REVIEWS,
  WEBINARS_DATA,
} from './data/seedData';
import { auth } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { DirectoryPage } from './pages/DirectoryPage';
import { PsychologistProfilePage } from './pages/PsychologistProfilePage';
import { LearnPage } from './pages/LearnPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { DashboardPage } from './pages/DashboardPage';

const DEFAULT_SETTINGS: SiteSettings = {
  contactEmail: 'contact@thepsychologystem.example',
  whatsappNumber: '',
  businessAddress: '',
  mapsConfigured: false,
  socialLinks: {
    youtube: '#',
    tiktok: '#',
    facebook: '#',
    x: '#',
    instagram: '#',
  },
  gatewayStatus: {
    stripeConfigured: false,
    jazzcashConfigured: false,
    easypaisaConfigured: false,
  },
};

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [learnTab, setLearnTab] = useState<LearnTab>('courses');
  const [selectedPsychologistId, setSelectedPsychologistId] = useState<string | null>(null);
  const [selectedPsychologistReviews, setSelectedPsychologistReviews] =
    useState<ReviewItem[]>(SAMPLE_REVIEWS);
  const [bookingPsyId, setBookingPsyId] = useState<string | null>(null);

  // Auth held strictly in JS memory (never stored in localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [adminSetupAvailable, setAdminSetupAvailable] = useState(true);

  // Catalog & settings state
  const [psychologists, setPsychologists] = useState<PsychologistProfile[]>(SAMPLE_PSYCHOLOGISTS);
  const [courses, setCourses] = useState<CourseItem[]>(COURSES_DATA);
  const [webinars, setWebinars] = useState<WebinarItem[]>(WEBINARS_DATA);
  const [notes, setNotes] = useState<NoteItem[]>(NOTES_DATA);
  const [articles, setArticles] = useState<ArticleItem[]>(ARTICLES_DATA);
  const [researchItems, setResearchItems] = useState<ResearchItem[]>(RESEARCH_DATA);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  // User-scoped state
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [enrolments, setEnrolments] = useState<
    { courseId: string; progressPercent: number; completed: boolean }[]
  >([]);
  const [registeredWebinarIds, setRegisteredWebinarIds] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  const loadPublicData = useCallback(() => {
    const fetchJsonSafe = (url: string) =>
      fetch(url).then((r) => {
        const ct = r.headers.get('content-type') ?? '';
        if (!r.ok || !ct.includes('application/json')) return null;
        return r.json();
      });

    fetchJsonSafe('/api/settings/public')
      .then((d) => {
        if (!d) return;
        if (d.settings) setSettings(d.settings);
        if (typeof d.adminSetupAvailable === 'boolean') {
          setAdminSetupAvailable(d.adminSetupAvailable);
        }
      })
      .catch(() => {});

    fetchJsonSafe('/api/psychologists')
      .then((d) => {
        if (d && Array.isArray(d.psychologists)) setPsychologists(d.psychologists);
      })
      .catch(() => {});

    fetchJsonSafe('/api/learn/catalog')
      .then((d) => {
        if (!d) return;
        if (Array.isArray(d.courses)) setCourses(d.courses);
        if (Array.isArray(d.webinars)) setWebinars(d.webinars);
        if (Array.isArray(d.notes)) setNotes(d.notes);
        if (Array.isArray(d.articles)) setArticles(d.articles);
        if (Array.isArray(d.researchItems)) setResearchItems(d.researchItems);
      })
      .catch(() => {});
  }, []);

  const loadUserState = useCallback((authToken: string) => {
    fetch('/api/favourites', { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.favouriteIds)) setFavouriteIds(d.favouriteIds);
      })
      .catch(() => {});

    fetch('/api/learn/my-state', { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.enrolments)) setEnrolments(d.enrolments);
        if (Array.isArray(d.webinarIds)) setRegisteredWebinarIds(d.webinarIds);
        if (Array.isArray(d.bookmarkedIds)) setBookmarkedIds(d.bookmarkedIds);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadPublicData();
    const params = new URLSearchParams(window.location.search);
    const sharedPsyId = params.get('psychologist');
    if (sharedPsyId) {
      setSelectedPsychologistId(sharedPsyId);
      setRoute('psychologist-profile');
    }
  }, [loadPublicData]);

  // Keep Firebase Auth observer active (readiness gate)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, () => {
      // Google sign-in flows sync explicitly via /api/auth/google-sync
    });
    return unsub;
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLearnTab = (tab: LearnTab) => {
    setLearnTab(tab);
    navigate('learn');
  };

  const handleViewPsychologist = (id: string) => {
    setSelectedPsychologistId(id);
    navigate('psychologist-profile');
    fetch(`/api/psychologists/${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.reviews)) setSelectedPsychologistReviews(d.reviews);
      })
      .catch(() => {
        setSelectedPsychologistReviews(SAMPLE_REVIEWS.filter((r) => r.psychologistId === id));
      });
  };

  const handleAuthenticated = (newToken: string, newUser: AuthUser) => {
    setToken(newToken);
    setUser(newUser);
    loadUserState(newToken);
    loadPublicData();
    navigate('dashboard');
  };

  const handleLogout = async () => {
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    if (auth.currentUser) {
      signOut(auth).catch(() => {});
    }
    setToken(null);
    setUser(null);
    setFavouriteIds([]);
    setEnrolments([]);
    setRegisteredWebinarIds([]);
    setBookmarkedIds([]);
    navigate('home');
  };

  const handleToggleFavourite = async (psyId: string) => {
    if (!token) {
      navigate('login');
      return;
    }
    const res = await fetch(`/api/favourites/${encodeURIComponent(psyId)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setFavouriteIds(data.favouriteIds || []);
    }
  };

  const handleEnrol = async (courseId: string) => {
    if (!token) {
      navigate('login');
      return;
    }
    const res = await fetch(`/api/learn/enrol/${encodeURIComponent(courseId)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setEnrolments(data.enrolments || []);
    }
  };

  const handleUpdateCourseProgress = async (courseId: string, progressPercent: number) => {
    if (!token) return;
    const res = await fetch(`/api/learn/enrol/${encodeURIComponent(courseId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ progressPercent }),
    });
    if (res.ok) {
      const data = await res.json();
      setEnrolments(data.enrolments || []);
    }
  };

  const handleRegisterWebinar = async (webinarId: string) => {
    if (!token) {
      navigate('login');
      return;
    }
    const res = await fetch(`/api/learn/webinars/${encodeURIComponent(webinarId)}/register`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setRegisteredWebinarIds(data.webinarIds || []);
    }
  };

  const handleToggleBookmark = async (itemId: string) => {
    if (!token) {
      navigate('login');
      return;
    }
    const res = await fetch(`/api/learn/bookmarks/${encodeURIComponent(itemId)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setBookmarkedIds(data.bookmarkedIds || []);
    }
  };

  const selectedPsychologist = psychologists.find((p) => p.id === selectedPsychologistId);
  const bookingPsychologist = psychologists.find((p) => p.id === bookingPsyId);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#252B27]">
        <Header
          activeRoute={route}
          onNavigate={navigate}
          user={user}
          onLogout={handleLogout}
        />

        <main className="flex-1">
          {route === 'home' && (
            <HomePage
              psychologists={psychologists}
              courses={courses}
              articles={articles}
              notes={notes}
              webinars={webinars}
              settings={settings}
              onNavigate={navigate}
              onOpenLearnTab={openLearnTab}
              onViewPsychologist={handleViewPsychologist}
              onBookPsychologist={(id) => setBookingPsyId(id)}
            />
          )}

          {route === 'about' && <AboutPage onNavigate={navigate} />}

          {route === 'contact' && <ContactPage settings={settings} />}

          {route === 'privacy' && <PrivacyPage settings={settings} />}

          {route === 'directory' && (
            <DirectoryPage
              psychologists={psychologists}
              favouriteIds={favouriteIds}
              user={user}
              onViewProfile={handleViewPsychologist}
              onBook={(id) => setBookingPsyId(id)}
              onToggleFavourite={handleToggleFavourite}
              onRequireLogin={() => navigate('login')}
            />
          )}

          {route === 'psychologist-profile' && selectedPsychologist && (
            <PsychologistProfilePage
              psychologist={selectedPsychologist}
              reviews={selectedPsychologistReviews}
              isFavourite={favouriteIds.includes(selectedPsychologist.id)}
              user={user}
              onBack={() => navigate('directory')}
              onBook={(id) => setBookingPsyId(id)}
              onToggleFavourite={handleToggleFavourite}
              onRequireLogin={() => navigate('login')}
            />
          )}

          {route === 'learn' && (
            <LearnPage
              activeTab={learnTab}
              onTabChange={setLearnTab}
              courses={courses}
              webinars={webinars}
              notes={notes}
              articles={articles}
              researchItems={researchItems}
              enrolments={enrolments}
              registeredWebinarIds={registeredWebinarIds}
              bookmarkedIds={bookmarkedIds}
              user={user}
              token={token}
              onRequireLogin={() => navigate('login')}
              onEnrol={handleEnrol}
              onRegisterWebinar={handleRegisterWebinar}
              onToggleBookmark={handleToggleBookmark}
              onResearchSubmitted={(item) => setResearchItems((prev) => [item, ...prev])}
            />
          )}

          {route === 'login' && (
            <LoginPage
              adminSetupAvailable={adminSetupAvailable}
              onAuthenticated={handleAuthenticated}
              onNavigate={navigate}
            />
          )}

          {route === 'signup' && (
            <SignUpPage onAuthenticated={handleAuthenticated} onNavigate={navigate} />
          )}

          {route === 'dashboard' && user && token && (
            <DashboardPage
              user={user}
              token={token}
              psychologists={psychologists}
              courses={courses}
              webinars={webinars}
              notes={notes}
              articles={articles}
              researchItems={researchItems}
              favouriteIds={favouriteIds}
              enrolments={enrolments}
              registeredWebinarIds={registeredWebinarIds}
              bookmarkedIds={bookmarkedIds}
              settings={settings}
              onLogout={handleLogout}
              onNavigate={navigate}
              onOpenLearnTab={openLearnTab}
              onUserUpdated={setUser}
              onUpdateCourseProgress={handleUpdateCourseProgress}
              onSettingsUpdated={setSettings}
              onCatalogRefresh={loadPublicData}
            />
          )}

          {route === 'dashboard' && (!user || !token) && (
            <LoginPage
              adminSetupAvailable={adminSetupAvailable}
              onAuthenticated={handleAuthenticated}
              onNavigate={navigate}
            />
          )}
        </main>

        <Footer onNavigate={navigate} settings={settings} />

        {bookingPsychologist && (
          <BookingModal
            psychologist={bookingPsychologist}
            user={user}
            token={token}
            settings={settings}
            onClose={() => setBookingPsyId(null)}
            onRequireLogin={() => {
              setBookingPsyId(null);
              navigate('login');
            }}
            onBooked={() => {
              loadPublicData();
            }}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
