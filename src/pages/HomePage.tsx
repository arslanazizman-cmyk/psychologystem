import React from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarCheck,
  Compass,
  FileText,
  GraduationCap,
  HeartHandshake,
  MessageSquareText,
  Microscope,
  ShieldCheck,
  UserCheck,
  Video,
} from 'lucide-react';
import type {
  ArticleItem,
  CourseItem,
  LearnTab,
  NoteItem,
  PageRoute,
  PsychologistProfile,
  SiteSettings,
  WebinarItem,
} from '../types';
import {
  CHILD_PSYCHOLOGY_IMAGE,
  HERO_SANCTUARY_IMAGE,
  LEARNING_SPSS_IMAGE,
  SAMPLE_TESTIMONIALS,
} from '../data/seedData';
import { AvatarOrMonogram } from '../components/AvatarOrMonogram';
import { SocialIcons } from '../components/SocialIcons';
import { formatCurrency } from '../utils/validation';

interface HomePageProps {
  psychologists: PsychologistProfile[];
  courses: CourseItem[];
  articles: ArticleItem[];
  notes: NoteItem[];
  webinars: WebinarItem[];
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
  onOpenLearnTab: (tab: LearnTab) => void;
  onViewPsychologist: (id: string) => void;
  onBookPsychologist: (id: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  psychologists,
  courses,
  articles,
  notes,
  webinars,
  settings,
  onNavigate,
  onOpenLearnTab,
  onViewPsychologist,
  onBookPsychologist,
}) => {
  const featuredPsychologists = psychologists.slice(0, 3);

  const services: {
    title: string;
    description: string;
    icon: React.ReactNode;
    action: () => void;
    actionLabel: string;
  }[] = [
    {
      title: 'Psychology Learning Resources',
      description:
        'Structured study notes, foundational guides, and DSM-5-TR summaries built for undergraduate and graduate learners.',
      icon: <BookOpen className="w-5 h-5 text-[#123D2D]" />,
      action: () => onOpenLearnTab('notes'),
      actionLabel: 'Browse notes',
    },
    {
      title: 'Professional Psychologists',
      description:
        'Search clinical, counselling, child, educational, addiction, family, and neuropsychology specialists with clear credentials.',
      icon: <UserCheck className="w-5 h-5 text-[#123D2D]" />,
      action: () => onNavigate('directory'),
      actionLabel: 'Explore directory',
    },
    {
      title: 'Online Psychological Consultation',
      description:
        'Schedule confidential appointments and connect with your assigned psychologist via private chat, voice, or video.',
      icon: <Video className="w-5 h-5 text-[#123D2D]" />,
      action: () => onNavigate('directory'),
      actionLabel: 'Book a session',
    },
    {
      title: 'Courses and Webinars',
      description:
        'Enrol in self-paced courses and register for live or recorded seminars covering clinical practice and ethics.',
      icon: <GraduationCap className="w-5 h-5 text-[#123D2D]" />,
      action: () => onOpenLearnTab('courses'),
      actionLabel: 'View courses',
    },
    {
      title: 'Psychological Research',
      description:
        'Explore research proposals, literature reviews, methodology guides, and APA 7th referencing standards.',
      icon: <Microscope className="w-5 h-5 text-[#123D2D]" />,
      action: () => onOpenLearnTab('research'),
      actionLabel: 'Open research hub',
    },
    {
      title: 'Psychological Assessment and SPSS',
      description:
        'Follow step-by-step tutorials and practise live calculations for descriptives, correlation, t-tests, and Cronbach’s Alpha.',
      icon: <BarChart3 className="w-5 h-5 text-[#123D2D]" />,
      action: () => onOpenLearnTab('spss'),
      actionLabel: 'Open SPSS lab',
    },
  ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative w-full min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden bg-[#123D2D]">
        <img
          src={HERO_SANCTUARY_IMAGE}
          alt="Calm modern psychology library and counselling sanctuary with natural light and greenery"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#123D2D]/78 sm:bg-transparent sm:bg-gradient-to-r sm:from-[#123D2D]/94 sm:via-[#123D2D]/78 sm:to-[#123D2D]/40"
        />
        <div className="relative z-10 max-w-[1280px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="font-display text-white font-semibold tracking-tight leading-[1.08] text-[clamp(2.25rem,4.4vw,3.6rem)] [text-wrap:balance]">
              Understand the Mind. Improve Lives. Build a Better Future.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#EAF2ED] leading-relaxed max-w-xl">
              Welcome to The Psychology Stem, a platform connecting psychology students,
              professional psychologists and individuals seeking mental health support.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenLearnTab('courses')}
                className="px-6 py-3.5 rounded-lg bg-white text-[#123D2D] text-sm font-semibold tracking-wide hover:bg-[#EAF2ED] transition-colors cursor-pointer whitespace-nowrap"
              >
                LEARN PSYCHOLOGY
              </button>
              <button
                type="button"
                onClick={() => onNavigate('directory')}
                className="px-6 py-3.5 rounded-lg border border-white/75 text-white text-sm font-semibold tracking-wide hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap"
              >
                FIND YOUR PSYCHOLOGIST
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* A. About the Platform */}
      <section className="py-18 lg:py-22 bg-white border-b border-[#123D2D]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#123D2D] tracking-tight [text-wrap:balance]">
              Bridging Psychological Education and Accessible Care
            </h2>
            <p className="mt-5 text-base text-[#252B27]/85 leading-relaxed">
              The Psychology Stem brings together rigorous academic study and ethical mental health
              practice under one calm, structured roof. Whether you are mastering clinical research
              methods, seeking guidance from a qualified psychologist, or delivering care to your
              clients, every tool is designed around clarity, privacy, and evidence-based learning.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#123D2D]/10">
              <div>
                <p className="font-display text-2xl font-semibold text-[#123D2D] tabular-nums">
                  {psychologists.length}
                </p>
                <p className="mt-1 text-xs text-[#252B27]/70">Directory Profiles</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#123D2D] tabular-nums">
                  {courses.length + webinars.length}
                </p>
                <p className="mt-1 text-xs text-[#252B27]/70">Courses &amp; Webinars</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#123D2D] tabular-nums">
                  {notes.length + articles.length}
                </p>
                <p className="mt-1 text-xs text-[#252B27]/70">Notes &amp; Articles</p>
              </div>
            </div>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#123D2D] hover:text-[#245B43] cursor-pointer"
              >
                Read about our mission and vision
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden bg-[#EAF2ED]">
              <img
                src={LEARNING_SPSS_IMAGE}
                alt="Minimalist psychology research desk with open notebook, textbooks, and normal curve diagrams"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* B. What You Will Find Here */}
      <section className="py-18 lg:py-22 bg-[#F5F7F5]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#123D2D] tracking-tight">
              What You Will Find Here
            </h2>
            <p className="mt-3 text-base text-[#252B27]/80">
              Six interconnected pillars supporting students, clients, and practising psychologists.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc, idx) => (
              <div
                key={svc.title}
                className="bg-white rounded-xl border border-[#123D2D]/10 p-6 flex flex-col justify-between hover:border-[#123D2D]/30 transition-colors duration-150"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#EAF2ED]">
                      {svc.icon}
                    </span>
                    <span className="font-mono text-xs text-[#252B27]/45 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-[#123D2D]">
                    {svc.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#252B27]/80 leading-relaxed">
                    {svc.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={svc.action}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2D] hover:text-[#245B43] cursor-pointer self-start"
                >
                  {svc.actionLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* C. How It Works */}
      <section className="py-18 lg:py-22 bg-white border-b border-[#123D2D]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#123D2D] tracking-tight">
            How It Works
          </h2>
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="rounded-xl bg-[#EAF2ED]/65 p-7 sm:p-8">
              <div className="flex items-center gap-2.5">
                <HeartHandshake className="w-5 h-5 text-[#123D2D]" />
                <h3 className="font-display text-2xl font-semibold text-[#123D2D]">For Clients</h3>
              </div>
              <ol className="mt-6 space-y-5">
                {[
                  {
                    step: '01',
                    title: 'Search for a psychologist',
                    desc: 'Filter by specialty, language, consultation mode, experience, and location.',
                  },
                  {
                    step: '02',
                    title: 'Select a suitable psychologist and book an appointment',
                    desc: 'Review credentials, consultation fees, and open time slots before completing payment selection.',
                  },
                  {
                    step: '03',
                    title: 'Connect through online consultation',
                    desc: 'Communicate privately through authenticated text messaging, voice calls, or video calls.',
                  },
                ].map((item) => (
                  <li key={item.step} className="flex items-start gap-4">
                    <span className="font-mono text-xs font-medium text-[#123D2D] bg-white rounded-md px-2.5 py-1.5 border border-[#123D2D]/10 tabular-nums shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#123D2D]">{item.title}</p>
                      <p className="mt-1 text-sm text-[#252B27]/80">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl bg-[#F5F7F5] p-7 sm:p-8">
              <div className="flex items-center gap-2.5">
                <Compass className="w-5 h-5 text-[#123D2D]" />
                <h3 className="font-display text-2xl font-semibold text-[#123D2D]">For Students</h3>
              </div>
              <ol className="mt-6 space-y-5">
                {[
                  {
                    step: '01',
                    title: 'Explore psychology resources',
                    desc: 'Browse curated articles, research guides, APA referencing sheets, and structured notes.',
                  },
                  {
                    step: '02',
                    title: 'Learn through courses, webinars and notes',
                    desc: 'Enrol in structured courses, join live webinars, and bookmark materials in your student dashboard.',
                  },
                  {
                    step: '03',
                    title: 'Develop academic and professional skills',
                    desc: 'Practise SPSS data analysis, DSM-5-TR literacy, and evidence-based research design.',
                  },
                ].map((item) => (
                  <li key={item.step} className="flex items-start gap-4">
                    <span className="font-mono text-xs font-medium text-[#123D2D] bg-white rounded-md px-2.5 py-1.5 border border-[#123D2D]/10 tabular-nums shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#123D2D]">{item.title}</p>
                      <p className="mt-1 text-sm text-[#252B27]/80">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* D. Featured Psychologists */}
      <section className="py-18 lg:py-22 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#123D2D] tracking-tight">
                Featured Psychologists
              </h2>
              <p className="mt-2 text-sm text-[#252B27]/75">
                Sample directory profiles illustrating verified layout, qualifications, and booking.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2D] hover:text-[#245B43] cursor-pointer whitespace-nowrap"
            >
              View full directory
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredPsychologists.map((psy) => (
              <article
                key={psy.id}
                className="bg-white rounded-xl border border-[#123D2D]/12 overflow-hidden flex flex-col hover:border-[#123D2D]/35 transition-colors"
              >
                <AvatarOrMonogram
                  src={psy.photoUrl}
                  name={psy.fullName}
                  className="w-full aspect-[4/3]"
                />
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-xs text-[#245B43] font-medium">
                      {psy.specialization}
                      <span aria-hidden="true"> · </span>
                      <span>{psy.experienceYears} yrs exp.</span>
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-[#123D2D]">
                      {psy.fullName}
                    </h3>
                    <p className="mt-1 text-sm text-[#252B27]/80">{psy.qualifications}</p>
                    <p className="mt-3 text-xs text-[#252B27]/70">
                      {psy.location}
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums text-[#123D2D] font-medium">
                        {formatCurrency(psy.consultationFeePkr, 'PKR')}
                      </span>
                    </p>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onViewPsychologist(psy.id)}
                      className="py-2.5 px-3 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-semibold hover:bg-[#EAF2ED] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookPsychologist(psy.id)}
                      className="py-2.5 px-3 rounded-lg bg-[#123D2D] text-white text-xs font-semibold hover:bg-[#245B43] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Book Session
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* E. Learning Highlights */}
      <section className="py-18 lg:py-22 bg-[#F5F7F5]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#123D2D] tracking-tight">
                Learning Highlights
              </h2>
              <p className="mt-2 text-sm text-[#252B27]/80">
                Recent courses, webinars, study notes, and articles published for learners.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenLearnTab('courses')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2D] hover:text-[#245B43] cursor-pointer whitespace-nowrap"
            >
              Open Learn Psychology
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <button
              type="button"
              onClick={() => onOpenLearnTab('courses')}
              className="text-left bg-white rounded-xl border border-[#123D2D]/10 p-6 hover:border-[#123D2D]/35 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <GraduationCap className="w-5 h-5 text-[#123D2D]" />
                <p className="mt-4 text-xs text-[#245B43]">Course · {courses[0]?.level}</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#123D2D]">
                  {courses[0]?.title}
                </h3>
                <p className="mt-2 text-xs text-[#252B27]/75 leading-relaxed">
                  {courses[0]?.duration} · {courses[0]?.feeLabel}
                </p>
              </div>
              <span className="mt-5 text-xs font-semibold text-[#123D2D] inline-flex items-center gap-1">
                Explore courses <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenLearnTab('webinars')}
              className="text-left bg-white rounded-xl border border-[#123D2D]/10 p-6 hover:border-[#123D2D]/35 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <CalendarCheck className="w-5 h-5 text-[#123D2D]" />
                <p className="mt-4 text-xs text-[#245B43]">Webinar · {webinars[0]?.date}</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#123D2D]">
                  {webinars[0]?.title}
                </h3>
                <p className="mt-2 text-xs text-[#252B27]/75 leading-relaxed">
                  {webinars[0]?.speaker} · {webinars[0]?.duration}
                </p>
              </div>
              <span className="mt-5 text-xs font-semibold text-[#123D2D] inline-flex items-center gap-1">
                Register for webinar <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenLearnTab('notes')}
              className="text-left bg-white rounded-xl border border-[#123D2D]/10 p-6 hover:border-[#123D2D]/35 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <FileText className="w-5 h-5 text-[#123D2D]" />
                <p className="mt-4 text-xs text-[#245B43]">Study Notes · {notes[0]?.category}</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#123D2D]">
                  {notes[0]?.title}
                </h3>
                <p className="mt-2 text-xs text-[#252B27]/75 leading-relaxed">
                  {notes[0]?.pages} pages · {notes[0]?.updatedDate}
                </p>
              </div>
              <span className="mt-5 text-xs font-semibold text-[#123D2D] inline-flex items-center gap-1">
                Read study notes <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenLearnTab('articles')}
              className="text-left bg-white rounded-xl border border-[#123D2D]/10 p-6 hover:border-[#123D2D]/35 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <MessageSquareText className="w-5 h-5 text-[#123D2D]" />
                <p className="mt-4 text-xs text-[#245B43]">Article · {articles[0]?.readTime}</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#123D2D]">
                  {articles[0]?.title}
                </h3>
                <p className="mt-2 text-xs text-[#252B27]/75 leading-relaxed">
                  {articles[0]?.author} · {articles[0]?.date}
                </p>
              </div>
              <span className="mt-5 text-xs font-semibold text-[#123D2D] inline-flex items-center gap-1">
                Read article <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* F. Testimonials (Explicitly labeled sample content for development preview) */}
      <section className="py-18 lg:py-22 bg-white border-b border-[#123D2D]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#123D2D] tracking-tight">
              Perspectives from Our Community
            </h2>
            <p className="mt-2 text-sm text-[#252B27]/75">
              Sample testimonials shown for development preview only — replace with verified user
              reviews before live launch.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="rounded-xl bg-[#F5F7F5] p-7 flex flex-col justify-between"
              >
                <p className="text-sm text-[#252B27] leading-relaxed">“{item.quote}”</p>
                <footer className="mt-6 pt-4 border-t border-[#123D2D]/10">
                  <p className="text-sm font-semibold text-[#123D2D]">{item.author}</p>
                  <p className="text-xs text-[#252B27]/70 mt-0.5">{item.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Follow Us & Trust Band */}
      <section className="py-14 bg-[#EAF2ED]/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-[#123D2D]">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-display text-2xl font-semibold">
                Follow The Psychology Stem
              </h3>
            </div>
            <p className="mt-2 text-sm text-[#252B27]/80 max-w-xl">
              Connect across YouTube, TikTok, Facebook, X, and Instagram once your official channel
              links are configured in the Administrator Dashboard.
            </p>
            <div className="mt-5">
              <SocialIcons links={settings.socialLinks} showLabels />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden aspect-[16/10] bg-white">
              <img
                src={CHILD_PSYCHOLOGY_IMAGE}
                alt="Supportive psychologist smiling with a young student in a sunlit room"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* G. Final Call to Action */}
      <section className="py-20 bg-white">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#123D2D] tracking-tight [text-wrap:balance]">
            Your Journey Towards Psychology Starts Here.
          </h2>
          <p className="mt-4 text-base text-[#252B27]/80 max-w-xl mx-auto">
            Begin studying foundational and applied psychology today, or connect directly with a
            qualified specialist suited to your needs.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLearnTab('courses')}
              className="px-7 py-3.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold hover:bg-[#245B43] transition-colors cursor-pointer"
            >
              Start Learning
            </button>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="px-7 py-3.5 rounded-lg border border-[#123D2D]/25 text-[#123D2D] text-sm font-semibold hover:bg-[#EAF2ED] transition-colors cursor-pointer"
            >
              Find a Psychologist
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
