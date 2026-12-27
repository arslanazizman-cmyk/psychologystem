import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  MapPin,
  Search,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import type { AuthUser, PsychologistProfile, SpecializationFilter } from '../types';
import { AvatarOrMonogram } from '../components/AvatarOrMonogram';
import { formatCurrency } from '../utils/validation';

interface DirectoryPageProps {
  psychologists: PsychologistProfile[];
  favouriteIds: string[];
  user: AuthUser | null;
  onViewProfile: (id: string) => void;
  onBook: (id: string) => void;
  onToggleFavourite: (id: string) => void;
  onRequireLogin: () => void;
}

const SPECIALIZATIONS: SpecializationFilter[] = [
  'All',
  'Clinical Psychologist',
  'Counselling Psychologist',
  'Educational Psychologist',
  'Child Psychologist',
  'Addiction Specialist',
  'Marriage and Family Therapist',
  'Neuropsychologist',
];

export const DirectoryPage: React.FC<DirectoryPageProps> = ({
  psychologists,
  favouriteIds,
  user,
  onViewProfile,
  onBook,
  onToggleFavourite,
  onRequireLogin,
}) => {
  const [queryText, setQueryText] = useState('');
  const [specialization, setSpecialization] = useState<SpecializationFilter>('All');
  const [mode, setMode] = useState<'all' | 'online' | 'in_person'>('all');
  const [language, setLanguage] = useState('All');
  const [minExperience, setMinExperience] = useState(0);
  const [locationFilter, setLocationFilter] = useState('All');
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const languages = useMemo(() => {
    const set = new Set<string>();
    psychologists.forEach((p) => p.languages.forEach((l) => set.add(l)));
    return ['All', ...Array.from(set).sort()];
  }, [psychologists]);

  const locations = useMemo(() => {
    const set = new Set<string>();
    psychologists.forEach((p) => set.add(p.city));
    return ['All', ...Array.from(set).sort()];
  }, [psychologists]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return psychologists.filter((p) => {
      if (p.verificationStatus !== 'verified') return false;
      if (specialization !== 'All' && p.specialization !== specialization) return false;
      if (mode === 'online' && !p.consultationTypes.includes('online')) return false;
      if (mode === 'in_person' && !p.consultationTypes.includes('in_person')) return false;
      if (language !== 'All' && !p.languages.includes(language)) return false;
      if (locationFilter !== 'All' && p.city !== locationFilter) return false;
      if (p.experienceYears < minExperience) return false;
      if (q) {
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
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [psychologists, queryText, specialization, mode, language, locationFilter, minExperience]);

  const handleShare = async (psy: PsychologistProfile) => {
    const shareUrl = `${window.location.origin}/?psychologist=${encodeURIComponent(psy.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${psy.fullName} — The Psychology Stem`,
          text: `${psy.title} · ${psy.specialization}`,
          url: shareUrl,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback(`Profile link copied for ${psy.fullName}.`);
        setTimeout(() => setShareFeedback(null), 3000);
      } else {
        setShareFeedback(shareUrl);
        setTimeout(() => setShareFeedback(null), 4000);
      }
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <div className="bg-white min-h-screen py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123D2D] tracking-tight">
            Find Your Psychologist
          </h1>
          <p className="mt-3 text-base text-[#252B27]/80">
            Search psychologists by specialty, city, language, consultation format, and experience.
            Only administrator-approved profiles appear publicly.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mt-8 rounded-2xl bg-[#F5F7F5] border border-[#123D2D]/10 p-5 sm:p-6 space-y-5">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="w-5 h-5 text-[#123D2D]/60 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <label htmlFor="directory-search" className="sr-only">
              Search psychologists
            </label>
            <input
              id="directory-search"
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search psychologists by name, specialty or location..."
              className="w-full rounded-xl bg-white border border-[#123D2D]/20 pl-12 pr-4 py-3.5 text-sm sm:text-base text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
            />
          </div>

          {/* Specialization Interactive Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            {SPECIALIZATIONS.map((spec) => {
              const active = specialization === spec;
              return (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSpecialization(spec)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#123D2D] text-white'
                      : 'bg-white border border-[#123D2D]/15 text-[#252B27] hover:bg-[#EAF2ED]'
                  }`}
                >
                  {spec}
                </button>
              );
            })}
          </div>

          {/* Additional Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#123D2D]/10">
            <div>
              <label htmlFor="filter-mode" className="block text-xs font-medium text-[#252B27]/75 mb-1">
                Consultation Type
              </label>
              <select
                id="filter-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'all' | 'online' | 'in_person')}
                className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-3 py-2 text-sm text-[#252B27]"
              >
                <option value="all">All formats</option>
                <option value="online">Online consultation</option>
                <option value="in_person">In-person consultation</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-lang" className="block text-xs font-medium text-[#252B27]/75 mb-1">
                Language
              </label>
              <select
                id="filter-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-3 py-2 text-sm text-[#252B27]"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === 'All' ? 'All languages' : lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-location" className="block text-xs font-medium text-[#252B27]/75 mb-1">
                Location
              </label>
              <select
                id="filter-location"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-3 py-2 text-sm text-[#252B27]"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'All' ? 'All cities' : loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-exp" className="block text-xs font-medium text-[#252B27]/75 mb-1">
                Experience
              </label>
              <select
                id="filter-exp"
                value={minExperience}
                onChange={(e) => setMinExperience(Number(e.target.value))}
                className="w-full rounded-lg bg-white border border-[#123D2D]/20 px-3 py-2 text-sm text-[#252B27]"
              >
                <option value={0}>Any experience</option>
                <option value={5}>5+ years</option>
                <option value={8}>8+ years</option>
                <option value={10}>10+ years</option>
              </select>
            </div>
          </div>
        </div>

        {/* Status feedback */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#252B27]/75 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#123D2D]" />
            <span>
              Showing <strong className="text-[#123D2D] tabular-nums">{filtered.length}</strong>{' '}
              {filtered.length === 1 ? 'psychologist' : 'psychologists'}
            </span>
          </p>
          {shareFeedback && (
            <p role="status" className="text-xs font-medium text-[#123D2D] bg-[#EAF2ED] px-3 py-1.5 rounded-lg">
              {shareFeedback}
            </p>
          )}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl bg-[#F5F7F5] border border-[#123D2D]/10 p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
              No matching psychologists found
            </h2>
            <p className="mt-2 text-sm text-[#252B27]/75">
              Try clearing one of the filters or searching a broader specialization or city.
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setSpecialization('All');
                setMode('all');
                setLanguage('All');
                setLocationFilter('All');
                setMinExperience(0);
              }}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((psy) => {
              const isFav = favouriteIds.includes(psy.id);
              return (
                <article
                  key={psy.id}
                  className="bg-white rounded-xl border border-[#123D2D]/14 overflow-hidden flex flex-col hover:border-[#123D2D]/35 transition-colors"
                >
                  <AvatarOrMonogram
                    src={psy.photoUrl}
                    name={psy.fullName}
                    className="w-full aspect-[4/3]"
                  />
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#245B43] font-medium">{psy.specialization}</span>
                        <span className="inline-flex items-center gap-1 text-[#123D2D] font-medium shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {psy.isSampleProfile ? 'Sample Verified' : 'Verified'}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-xl font-semibold text-[#123D2D]">
                        {psy.fullName}
                      </h2>
                      <p className="text-sm text-[#252B27]/85">{psy.title}</p>
                      <p className="mt-1.5 text-xs text-[#252B27]/70">{psy.qualifications}</p>

                      <dl className="mt-4 pt-4 border-t border-[#123D2D]/10 space-y-1.5 text-xs text-[#252B27]/80">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#252B27]/60">Experience</dt>
                          <dd className="tabular-nums font-medium">{psy.experienceYears} years</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#252B27]/60">Languages</dt>
                          <dd className="text-right">{psy.languages.join(', ')}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#252B27]/60 flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> Location
                          </dt>
                          <dd className="text-right">{psy.location}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#252B27]/60">Consultation</dt>
                          <dd className="text-right">
                            {psy.consultationTypes
                              .map((t) => (t === 'online' ? 'Online' : 'In-person'))
                              .join(' / ')}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#252B27]/60">Fee</dt>
                          <dd className="font-mono tabular-nums text-[#123D2D] font-medium">
                            {formatCurrency(psy.consultationFeePkr, 'PKR')} /{' '}
                            {formatCurrency(psy.consultationFeeUsd, 'USD')}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#252B27]/60">Availability</dt>
                          <dd className="text-right">{psy.availableDays.join(', ')}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-6 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onViewProfile(psy.id)}
                          className="py-2.5 px-3 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-semibold hover:bg-[#EAF2ED] transition-colors cursor-pointer"
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => onBook(psy.id)}
                          className="py-2.5 px-3 rounded-lg bg-[#123D2D] text-white text-xs font-semibold hover:bg-[#245B43] transition-colors cursor-pointer"
                        >
                          Book Appointment
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!user) {
                              onRequireLogin();
                              return;
                            }
                            onToggleFavourite(psy.id);
                          }}
                          className={`py-2 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            isFav
                              ? 'border-[#123D2D] bg-[#EAF2ED] text-[#123D2D]'
                              : 'border-[#123D2D]/15 text-[#252B27]/80 hover:bg-[#F5F7F5]'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#123D2D]' : ''}`} />
                          {isFav ? 'Saved' : 'Add to Favourite'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(psy)}
                          className="py-2 px-3 rounded-lg border border-[#123D2D]/15 text-[#252B27]/80 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F5F7F5] transition-colors cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          Share Profile
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
