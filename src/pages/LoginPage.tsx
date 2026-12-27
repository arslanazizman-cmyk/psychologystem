import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { GraduationCap, HeartHandshake, ShieldCheck, UserCheck } from 'lucide-react';
import type { AuthUser, PageRoute, UserRole } from '../types';
import { auth, googleProvider } from '../lib/firebase';

interface LoginPageProps {
  adminSetupAvailable: boolean;
  onAuthenticated: (token: string, user: AuthUser) => void;
  onNavigate: (route: PageRoute) => void;
}

const ROLE_CARDS: {
  role: Exclude<UserRole, 'admin'>;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}[] = [
  {
    role: 'student',
    title: 'Login as Student',
    subtitle: 'Courses, webinars, SPSS tools, notes, and certificates.',
    icon: <GraduationCap className="w-6 h-6 text-[#123D2D]" />,
  },
  {
    role: 'client',
    title: 'Login as Patient or Client',
    subtitle: 'Book consultations, message psychologists, and view receipts.',
    icon: <HeartHandshake className="w-6 h-6 text-[#123D2D]" />,
  },
  {
    role: 'psychologist',
    title: 'Login as Psychologist',
    subtitle: 'Manage appointments, availability, earnings, and private sessions.',
    icon: <UserCheck className="w-6 h-6 text-[#123D2D]" />,
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({
  adminSetupAvailable,
  onAuthenticated,
  onNavigate,
}) => {
  const [forms, setForms] = useState({
    student: { email: '', password: '', remember: false },
    client: { email: '', password: '', remember: false },
    psychologist: { email: '', password: '', remember: false },
  });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busyRole, setBusyRole] = useState<string | null>(null);

  // First-run admin claim form
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const handleLogin = async (role: Exclude<UserRole, 'admin'>, e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const creds = forms[role];
    setBusyRole(role);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: creds.email,
          password: creds.password,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not log in.');
      } else {
        onAuthenticated(data.token, data.user);
      }
    } catch {
      setError('Network error while logging in.');
    } finally {
      setBusyRole(null);
    }
  };

  const handleGoogleSignIn = async (role: Exclude<UserRole, 'admin'>) => {
    setError('');
    setInfo('');
    setBusyRole(`google-${role}`);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      const res = await fetch('/api/auth/google-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: u.uid,
          email: u.email,
          displayName: u.displayName || u.email?.split('@')[0] || 'User',
          role,
          emailVerified: u.emailVerified,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Google sign-in sync failed.');
      } else {
        onAuthenticated(data.token, data.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.');
    } finally {
      setBusyRole(null);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusyRole('admin-claim');
    try {
      const res = await fetch('/api/auth/claim-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: adminName,
          email: adminEmail,
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not initialize administrator account.');
      } else {
        onAuthenticated(data.token, data.user);
      }
    } catch {
      setError('Network error initializing administrator account.');
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <div className="bg-[#F5F7F5] min-h-screen py-14 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-4xl font-semibold text-[#123D2D] tracking-tight">
            Log In to The Psychology Stem
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#252B27]/80">
            Select your portal below to access your role-specific dashboard.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-6 max-w-2xl mx-auto rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 text-center"
          >
            {error}
          </p>
        )}
        {info && (
          <p
            role="status"
            className="mt-6 max-w-2xl mx-auto rounded-lg bg-[#EAF2ED] border border-[#123D2D]/20 px-4 py-3 text-sm text-[#123D2D] text-center"
          >
            {info}
          </p>
        )}

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {ROLE_CARDS.map((card) => {
            const state = forms[card.role];
            return (
              <section
                key={card.role}
                className="bg-white rounded-2xl border border-[#123D2D]/14 p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#EAF2ED]">
                    {card.icon}
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold text-[#123D2D]">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#252B27]/75">{card.subtitle}</p>

                  <form
                    onSubmit={(e) => handleLogin(card.role, e)}
                    className="mt-6 space-y-4"
                  >
                    <div>
                      <label
                        htmlFor={`login-email-${card.role}`}
                        className="block text-xs font-medium text-[#123D2D] mb-1"
                      >
                        Email Address
                      </label>
                      <input
                        id={`login-email-${card.role}`}
                        type="email"
                        required
                        value={state.email}
                        onChange={(e) =>
                          setForms((prev) => ({
                            ...prev,
                            [card.role]: { ...prev[card.role], email: e.target.value },
                          }))
                        }
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`login-pw-${card.role}`}
                        className="block text-xs font-medium text-[#123D2D] mb-1"
                      >
                        Password
                      </label>
                      <input
                        id={`login-pw-${card.role}`}
                        type="password"
                        required
                        value={state.password}
                        onChange={(e) =>
                          setForms((prev) => ({
                            ...prev,
                            [card.role]: { ...prev[card.role], password: e.target.value },
                          }))
                        }
                        placeholder="Enter password"
                        className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <label className="inline-flex items-center gap-2 text-[#252B27]/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={state.remember}
                          onChange={(e) =>
                            setForms((prev) => ({
                              ...prev,
                              [card.role]: { ...prev[card.role], remember: e.target.checked },
                            }))
                          }
                          className="accent-[#123D2D]"
                        />
                        Remember me
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setInfo(
                            'Password reset emails require an outbound mail provider. Contact the platform administrator if you need assistance.',
                          )
                        }
                        className="text-[#123D2D] font-medium hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={busyRole === card.role}
                      className="w-full py-2.5 px-4 rounded-lg bg-[#123D2D] text-white text-sm font-semibold hover:bg-[#245B43] transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {busyRole === card.role ? 'Signing In...' : 'Log In'}
                    </button>
                  </form>

                  <div className="mt-4 pt-4 border-t border-[#123D2D]/10">
                    <button
                      type="button"
                      disabled={busyRole === `google-${card.role}`}
                      onClick={() => handleGoogleSignIn(card.role)}
                      className="w-full py-2.5 px-4 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-semibold hover:bg-[#EAF2ED] transition-colors cursor-pointer"
                    >
                      Continue with Google
                    </button>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-10 text-center space-y-4">
          <p className="text-sm text-[#252B27]/80">
            New to The Psychology Stem?{' '}
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="font-semibold text-[#123D2D] underline underline-offset-4 cursor-pointer"
            >
              Create an account
            </button>
          </p>

          {adminSetupAvailable && (
            <div className="max-w-lg mx-auto rounded-xl bg-white border border-[#123D2D]/15 p-5 text-left">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[#123D2D]">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-sm font-semibold">First-Run Administrator Setup</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdminSetup((v) => !v)}
                  className="text-xs font-semibold text-[#123D2D] underline cursor-pointer"
                >
                  {showAdminSetup ? 'Hide' : 'Initialize Admin'}
                </button>
              </div>
              {showAdminSetup && (
                <form onSubmit={handleClaimAdmin} className="mt-4 space-y-3">
                  <p className="text-xs text-[#252B27]/75">
                    Claim the single server administrator login for this instance. This setup form
                    locks automatically once initialized.
                  </p>
                  <input
                    required
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Administrator Full Name"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                  />
                  <input
                    required
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="Admin Email"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                  />
                  <input
                    required
                    minLength={10}
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Password (10+ characters)"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busyRole === 'admin-claim'}
                    className="px-5 py-2 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                  >
                    Create Admin Account
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
