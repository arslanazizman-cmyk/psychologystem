import React, { useState } from 'react';
import { GraduationCap, HeartHandshake, ShieldCheck, UserCheck } from 'lucide-react';
import type { AuthUser, PageRoute } from '../types';

interface SignUpPageProps {
  onAuthenticated: (token: string, user: AuthUser) => void;
  onNavigate: (route: PageRoute) => void;
}

type SignupRole = 'student' | 'client' | 'psychologist';

export const SignUpPage: React.FC<SignUpPageProps> = ({ onAuthenticated, onNavigate }) => {
  const [role, setRole] = useState<SignupRole>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Student fields
  const [institution, setInstitution] = useState('');
  const [degreeProgramme, setDegreeProgramme] = useState('');
  const [currentSemester, setCurrentSemester] = useState('');

  // Client fields
  const [country, setCountry] = useState('Pakistan');

  // Psychologist fields
  const [professionalTitle, setProfessionalTitle] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [specialization, setSpecialization] = useState('Clinical Psychologist');
  const [experienceYears, setExperienceYears] = useState(0);
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [location, setLocation] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          fullName,
          email,
          password,
          phone: phone || undefined,
          institution: role === 'student' ? institution : undefined,
          degreeProgramme: role === 'student' ? degreeProgramme : undefined,
          currentSemester: role === 'student' ? currentSemester : undefined,
          country: role === 'client' ? country : undefined,
          professionalTitle: role === 'psychologist' ? professionalTitle : undefined,
          qualifications: role === 'psychologist' ? qualifications : undefined,
          specialization: role === 'psychologist' ? specialization : undefined,
          experienceYears: role === 'psychologist' ? Number(experienceYears) : undefined,
          registrationNumber: role === 'psychologist' ? registrationNumber : undefined,
          location: role === 'psychologist' ? location : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
      } else {
        onAuthenticated(data.token, data.user);
      }
    } catch {
      setError('Network error during registration. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F7F5] min-h-screen py-14 lg:py-20">
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="font-display text-4xl font-semibold text-[#123D2D] tracking-tight">
            Create Your Account
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#252B27]/80">
            Choose the account category that fits how you use The Psychology Stem.
          </p>
        </div>

        {/* Role Selector */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(
            [
              ['student', 'Student', GraduationCap],
              ['client', 'Patient / Client', HeartHandshake],
              ['psychologist', 'Psychologist', UserCheck],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setRole(key);
                setError('');
              }}
              className={`p-4 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                role === key
                  ? 'bg-[#123D2D] text-white border-[#123D2D]'
                  : 'bg-white text-[#252B27] border-[#123D2D]/15 hover:bg-[#EAF2ED]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-sm font-semibold">{label}</span>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl bg-white border border-[#123D2D]/14 p-6 sm:p-8 space-y-5"
        >
          {role === 'psychologist' && (
            <div className="rounded-xl bg-[#EAF2ED] p-4 flex items-start gap-2.5 text-xs text-[#123D2D]">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Psychologist registrations require administrator credential verification before your
                profile becomes publicly visible or accepts client bookings.
              </span>
            </div>
          )}

          {role === 'client' && (
            <div className="rounded-xl bg-[#EAF2ED]/70 p-4 text-xs text-[#123D2D]">
              For your privacy, we do not collect sensitive medical or mental health history during
              basic account registration.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="su-name" className="block text-xs font-medium text-[#123D2D] mb-1">
                Full Name
              </label>
              <input
                id="su-name"
                required
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="su-email" className="block text-xs font-medium text-[#123D2D] mb-1">
                Email Address
              </label>
              <input
                id="su-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {(role === 'client' || role === 'psychologist') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="su-phone" className="block text-xs font-medium text-[#123D2D] mb-1">
                  Phone Number
                </label>
                <input
                  id="su-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                />
              </div>
              {role === 'client' && (
                <div>
                  <label htmlFor="su-country" className="block text-xs font-medium text-[#123D2D] mb-1">
                    Country
                  </label>
                  <input
                    id="su-country"
                    required
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}
              {role === 'psychologist' && (
                <div>
                  <label htmlFor="su-location" className="block text-xs font-medium text-[#123D2D] mb-1">
                    Consultation Location (City, Country)
                  </label>
                  <input
                    id="su-location"
                    required
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Lahore, Pakistan"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}
            </div>
          )}

          {role === 'student' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="su-inst" className="block text-xs font-medium text-[#123D2D] mb-1">
                  University / Institution
                </label>
                <input
                  id="su-inst"
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="su-deg" className="block text-xs font-medium text-[#123D2D] mb-1">
                  Degree Programme
                </label>
                <input
                  id="su-deg"
                  type="text"
                  value={degreeProgramme}
                  onChange={(e) => setDegreeProgramme(e.target.value)}
                  placeholder="e.g., BS Psychology"
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="su-sem" className="block text-xs font-medium text-[#123D2D] mb-1">
                  Current Semester
                </label>
                <input
                  id="su-sem"
                  type="text"
                  value={currentSemester}
                  onChange={(e) => setCurrentSemester(e.target.value)}
                  placeholder="e.g., 6th Semester"
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {role === 'psychologist' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="su-title" className="block text-xs font-medium text-[#123D2D] mb-1">
                    Professional Title
                  </label>
                  <input
                    id="su-title"
                    required
                    type="text"
                    value={professionalTitle}
                    onChange={(e) => setProfessionalTitle(e.target.value)}
                    placeholder="e.g., Clinical Psychologist"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="su-spec" className="block text-xs font-medium text-[#123D2D] mb-1">
                    Primary Specialization
                  </label>
                  <select
                    id="su-spec"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option>Clinical Psychologist</option>
                    <option>Counselling Psychologist</option>
                    <option>Educational Psychologist</option>
                    <option>Child Psychologist</option>
                    <option>Addiction Specialist</option>
                    <option>Marriage and Family Therapist</option>
                    <option>Neuropsychologist</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="su-qual" className="block text-xs font-medium text-[#123D2D] mb-1">
                    Academic Qualifications
                  </label>
                  <input
                    id="su-qual"
                    required
                    type="text"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="e.g., MS Clinical Psychology, PhD"
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="su-exp" className="block text-xs font-medium text-[#123D2D] mb-1">
                    Years Experience
                  </label>
                  <input
                    id="su-exp"
                    type="number"
                    min={0}
                    max={60}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="su-reg" className="block text-xs font-medium text-[#123D2D] mb-1">
                  Professional Registration Details
                </label>
                <input
                  id="su-reg"
                  required
                  type="text"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="Licensing board & registration number"
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="su-pw" className="block text-xs font-medium text-[#123D2D] mb-1">
                Password (8+ characters)
              </label>
              <input
                id="su-pw"
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="su-cpw" className="block text-xs font-medium text-[#123D2D] mb-1">
                Confirm Password
              </label>
              <input
                id="su-cpw"
                required
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg bg-[#123D2D] text-white text-sm font-semibold hover:bg-[#245B43] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>

          <p className="text-center text-xs text-[#252B27]/75">
            Already registered?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-semibold text-[#123D2D] underline cursor-pointer"
            >
              Log in here
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};
