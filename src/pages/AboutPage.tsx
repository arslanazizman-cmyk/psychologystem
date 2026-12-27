import React from 'react';
import { BookOpen, Compass, HeartHandshake, ShieldCheck, Target, Users } from 'lucide-react';
import type { PageRoute } from '../types';
import { CHILD_PSYCHOLOGY_IMAGE, LEARNING_SPSS_IMAGE } from '../data/seedData';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white">
      <section className="bg-[#F5F7F5] border-b border-[#123D2D]/10 py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123D2D] tracking-tight [text-wrap:balance]">
              About The Psychology Stem
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#252B27]/85 leading-relaxed">
              The Psychology Stem is a unified psychology education and mental health platform
              designed to bridge the gap between psychological theory and practical application. We
              serve three communities side by side: psychology students, individuals seeking care,
              and qualified mental health professionals.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden aspect-[4/3] bg-[#EAF2ED]">
              <img
                src={LEARNING_SPSS_IMAGE}
                alt="Psychology textbooks and research notes on a sunlit desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-xl border border-[#123D2D]/12 p-8 bg-white">
            <Compass className="w-6 h-6 text-[#123D2D]" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#123D2D]">Our Vision</h2>
            <p className="mt-3 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
              To become a trusted international portal where high-quality psychology education,
              empirical research literacy, and compassionate clinical services strengthen communities
              and reduce stigma surrounding mental health care.
            </p>
          </div>

          <div className="rounded-xl border border-[#123D2D]/12 p-8 bg-white">
            <Target className="w-6 h-6 text-[#123D2D]" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#123D2D]">Our Mission</h2>
            <p className="mt-3 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
              To make structured psychology courses, SPSS training, research mentorship, and
              confidential online psychological consultations accessible through one thoughtfully
              engineered, privacy-focused platform.
            </p>
          </div>
        </div>

        {/* Objectives */}
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#123D2D]">Our Objectives</h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              'Translate textbook theory into structured clinical, counselling, and research competencies.',
              'Provide transparent discovery tools helping clients locate psychologists matched to language and specialty.',
              'Support rigorous quantitative and qualitative research training, including SPSS analysis and APA 7th reporting.',
              'Require administrator credential verification before psychologist profiles become publicly visible.',
              'Offer private, role-restricted communication rooms for confirmed online consultations.',
              'Foster lifelong professional development through seminars, webinars, and collaborative literature reviews.',
            ].map((obj, idx) => (
              <div key={obj} className="rounded-xl bg-[#F5F7F5] p-6">
                <span className="font-mono text-xs text-[#245B43] tabular-nums">0{idx + 1}</span>
                <p className="mt-2 text-sm text-[#252B27] leading-relaxed">{obj}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What Makes Us Different */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#EAF2ED]/60 rounded-2xl p-8 sm:p-10">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-semibold text-[#123D2D]">
              What Makes Us Different?
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
              Most websites treat mental health directories and psychology education as separate
              worlds. The Psychology Stem unites both ecosystems: students study real formulation
              skills, research methodology, and SPSS analytics in the same environment where ethical
              clinical practice and transparent appointment scheduling take place.
            </p>
            <p className="mt-3 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
              We also avoid inflated claims: payment states wait for verified gateway confirmation,
              psychologist profiles require administrative review prior to publication, and sample
              preview content is labelled honestly.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden aspect-[4/3]">
              <img
                src={CHILD_PSYCHOLOGY_IMAGE}
                alt="Psychologist engaging warmly with a child learner"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* Three Commitments */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-[#123D2D]/12 rounded-xl p-7">
            <HeartHandshake className="w-6 h-6 text-[#123D2D]" />
            <h3 className="mt-4 font-display text-xl font-semibold text-[#123D2D]">
              Our Commitment to Mental Health
            </h3>
            <p className="mt-2.5 text-sm text-[#252B27]/80 leading-relaxed">
              We champion dignity, confidentiality, informed consent, and accessible care paths
              across online and in-person psychological consultations.
            </p>
          </div>
          <div className="border border-[#123D2D]/12 rounded-xl p-7">
            <BookOpen className="w-6 h-6 text-[#123D2D]" />
            <h3 className="mt-4 font-display text-xl font-semibold text-[#123D2D]">
              Our Commitment to Psychology Students
            </h3>
            <p className="mt-2.5 text-sm text-[#252B27]/80 leading-relaxed">
              We equip learners with clear notes, DSM-5-TR literacy, practical SPSS tools, webinars,
              and research templates that prepare them for graduate work and practice.
            </p>
          </div>
          <div className="border border-[#123D2D]/12 rounded-xl p-7">
            <Users className="w-6 h-6 text-[#123D2D]" />
            <h3 className="mt-4 font-display text-xl font-semibold text-[#123D2D]">
              Our Commitment to Professional Psychologists
            </h3>
            <p className="mt-2.5 text-sm text-[#252B27]/80 leading-relaxed">
              We provide structured profile verification, schedule and fee controls, appointment
              management, and protected consultation channels tailored to clinical ethics.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#123D2D] text-white p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-[#EAF2ED]">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm font-medium">Ready to begin?</span>
            </div>
            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
              Explore our learning portal or find a qualified psychologist.
            </h3>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="px-5 py-2.5 rounded-lg bg-white text-[#123D2D] text-sm font-semibold hover:bg-[#EAF2ED] cursor-pointer"
            >
              Learn Psychology
            </button>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="px-5 py-2.5 rounded-lg border border-white/60 text-white text-sm font-semibold hover:bg-white/10 cursor-pointer"
            >
              Find a Psychologist
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
