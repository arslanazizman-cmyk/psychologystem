import React from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Globe2,
  Heart,
  MapPin,
  Share2,
  Star,
} from 'lucide-react';
import type { AuthUser, PsychologistProfile, ReviewItem } from '../types';
import { AvatarOrMonogram } from '../components/AvatarOrMonogram';
import { formatCurrency } from '../utils/validation';

interface PsychologistProfilePageProps {
  psychologist: PsychologistProfile;
  reviews: ReviewItem[];
  isFavourite: boolean;
  user: AuthUser | null;
  onBack: () => void;
  onBook: (id: string) => void;
  onToggleFavourite: (id: string) => void;
  onRequireLogin: () => void;
}

export const PsychologistProfilePage: React.FC<PsychologistProfilePageProps> = ({
  psychologist,
  reviews,
  isFavourite,
  user,
  onBack,
  onBook,
  onToggleFavourite,
  onRequireLogin,
}) => {
  const handleShare = async () => {
    const url = `${window.location.origin}/?psychologist=${encodeURIComponent(psychologist.id)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: psychologist.fullName, url });
      } catch {
        // cancelled
      }
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="bg-white py-10 lg:py-14">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#123D2D] hover:text-[#245B43] cursor-pointer mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Directory
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Portrait & Summary */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-xl overflow-hidden border border-[#123D2D]/12">
              <AvatarOrMonogram
                src={psychologist.photoUrl}
                name={psychologist.fullName}
                className="w-full aspect-[3/4]"
              />
            </div>

            <div className="rounded-xl bg-[#F5F7F5] p-6 space-y-3">
              <p className="text-xs font-medium text-[#252B27]/65">Consultation Fee</p>
              <p className="font-display text-2xl font-semibold text-[#123D2D] tabular-nums">
                {formatCurrency(psychologist.consultationFeePkr, 'PKR')}
              </p>
              <p className="text-xs font-mono text-[#252B27]/75 tabular-nums">
                International: {formatCurrency(psychologist.consultationFeeUsd, 'USD')}
              </p>
              <button
                type="button"
                onClick={() => onBook(psychologist.id)}
                className="mt-3 w-full py-3 px-4 rounded-lg bg-[#123D2D] text-white text-sm font-semibold hover:bg-[#245B43] transition-colors cursor-pointer"
              >
                Book an Appointment
              </button>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      onRequireLogin();
                      return;
                    }
                    onToggleFavourite(psychologist.id);
                  }}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    isFavourite
                      ? 'bg-[#EAF2ED] border-[#123D2D] text-[#123D2D]'
                      : 'bg-white border-[#123D2D]/15 text-[#252B27]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavourite ? 'fill-[#123D2D]' : ''}`} />
                  {isFavourite ? 'Saved' : 'Favourite'}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="py-2 px-3 rounded-lg bg-white border border-[#123D2D]/15 text-[#252B27] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share
                </button>
              </div>
            </div>
          </div>

          {/* Right Detailed Profile */}
          <div className="lg:col-span-8 space-y-8">
            <div className="border-b border-[#123D2D]/10 pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#245B43] font-medium">
                <span>{psychologist.specialization}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#123D2D]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {psychologist.isSampleProfile
                    ? 'Sample Verified Profile (Preview)'
                    : 'Administrator Verified'}
                </span>
              </div>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#123D2D]">
                {psychologist.fullName}
              </h1>
              <p className="mt-1 text-lg text-[#252B27]/85">{psychologist.title}</p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#252B27]/80">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#123D2D]" />
                  {psychologist.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="w-4 h-4 text-[#123D2D]" />
                  {psychologist.languages.join(', ')}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-4 h-4 text-[#123D2D]" />
                  {psychologist.experienceYears} years experience
                </span>
              </div>
            </div>

            <section>
              <h2 className="font-display text-xl font-semibold text-[#123D2D]">
                Professional Biography
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
                {psychologist.bio}
              </p>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-xl bg-[#F5F7F5] p-5">
                <h3 className="text-sm font-semibold text-[#123D2D]">
                  Academic Qualifications
                </h3>
                <p className="mt-2 text-sm text-[#252B27]/85">{psychologist.qualifications}</p>
              </div>
              <div className="rounded-xl bg-[#F5F7F5] p-5">
                <h3 className="text-sm font-semibold text-[#123D2D]">
                  Registration &amp; Credentials
                </h3>
                <p className="mt-2 text-sm text-[#252B27]/85">{psychologist.registrationNumber}</p>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                  Specializations
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#252B27]/85">
                  <li>{psychologist.specialization}</li>
                  {psychologist.secondarySpecializations.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                  Therapeutic Approaches
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#252B27]/85">
                  {psychologist.therapeuticApproaches.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-xl border border-[#123D2D]/12 p-6">
              <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                Consultation Formats &amp; Typical Schedule
              </h3>
              <p className="mt-2 text-sm text-[#252B27]/80">
                Formats:{' '}
                <strong>
                  {psychologist.consultationTypes
                    .map((t) => (t === 'online' ? 'Online Video/Voice/Chat' : 'In-Person Session'))
                    .join(' · ')}
                </strong>
              </p>
              <p className="mt-1.5 text-sm text-[#252B27]/80">
                Days: <strong>{psychologist.availableDays.join(', ')}</strong>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {psychologist.availabilitySlots.map((slot) => (
                  <span
                    key={slot}
                    className="font-mono text-xs bg-[#EAF2ED] text-[#123D2D] px-3 py-1.5 rounded-md tabular-nums"
                  >
                    {slot}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <h3 className="font-display text-xl font-semibold text-[#123D2D]">
                Client Reviews ({reviews.length})
              </h3>
              <p className="mt-1 text-xs text-[#252B27]/65">
                Only verified clients with completed appointments can submit live reviews.
              </p>
              {reviews.length === 0 ? (
                <p className="mt-4 text-sm text-[#252B27]/70 rounded-xl bg-[#F5F7F5] p-5">
                  No verified client reviews have been posted yet.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-xl bg-[#F5F7F5] p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#123D2D]">
                          {rev.authorLabel}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[#123D2D] text-xs font-mono tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-[#123D2D]" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="text-sm text-[#252B27]/85 leading-relaxed">{rev.comment}</p>
                      <p className="text-xs text-[#252B27]/60">{rev.createdAt}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
