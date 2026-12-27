import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Calendar,
  Download,
  FileText,
  GraduationCap,
  Search,
  X,
} from 'lucide-react';
import type {
  ArticleItem,
  AuthUser,
  CourseItem,
  LearnTab,
  NoteItem,
  ResearchItem,
  WebinarItem,
} from '../types';
import { LEARNING_SPSS_IMAGE } from '../data/seedData';
import { AvatarOrMonogram } from '../components/AvatarOrMonogram';
import { SpssLabPanel } from '../components/SpssLabPanel';

interface LearnPageProps {
  activeTab: LearnTab;
  onTabChange: (tab: LearnTab) => void;
  courses: CourseItem[];
  webinars: WebinarItem[];
  notes: NoteItem[];
  articles: ArticleItem[];
  researchItems: ResearchItem[];
  enrolments: { courseId: string; progressPercent: number; completed: boolean }[];
  registeredWebinarIds: string[];
  bookmarkedIds: string[];
  user: AuthUser | null;
  token: string | null;
  onRequireLogin: () => void;
  onEnrol: (courseId: string) => void;
  onRegisterWebinar: (webinarId: string) => void;
  onToggleBookmark: (itemId: string) => void;
  onResearchSubmitted: (item: ResearchItem) => void;
}

const TABS: { id: LearnTab; label: string }[] = [
  { id: 'courses', label: 'Courses' },
  { id: 'webinars', label: 'Webinars' },
  { id: 'notes', label: 'Notes' },
  { id: 'articles', label: 'Articles' },
  { id: 'research', label: 'Research Work' },
  { id: 'spss', label: 'SPSS' },
];

export const LearnPage: React.FC<LearnPageProps> = ({
  activeTab,
  onTabChange,
  courses,
  webinars,
  notes,
  articles,
  researchItems,
  enrolments,
  registeredWebinarIds,
  bookmarkedIds,
  user,
  token,
  onRequireLogin,
  onEnrol,
  onRegisterWebinar,
  onToggleBookmark,
  onResearchSubmitted,
}) => {
  const [courseCategory, setCourseCategory] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [webinarFilter, setWebinarFilter] = useState<'all' | 'upcoming' | 'previous' | 'recorded'>('all');
  const [noteSearch, setNoteSearch] = useState('');
  const [noteCategory, setNoteCategory] = useState('All');
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [articleSearch, setArticleSearch] = useState('');
  const [articleCategory, setArticleCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState<ArticleItem | null>(null);

  // Research submission
  const [showResearchForm, setShowResearchForm] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resAuthors, setResAuthors] = useState('');
  const [resType, setResType] = useState<ResearchItem['type']>('Research Proposal');
  const [resAbstract, setResAbstract] = useState('');
  const [resMessage, setResMessage] = useState('');
  const [resError, setResError] = useState('');

  const courseCategories = useMemo(
    () => ['All', ...Array.from(new Set(courses.map((c) => c.category)))],
    [courses],
  );
  const filteredCourses = useMemo(
    () => (courseCategory === 'All' ? courses : courses.filter((c) => c.category === courseCategory)),
    [courses, courseCategory],
  );

  const filteredWebinars = useMemo(
    () => (webinarFilter === 'all' ? webinars : webinars.filter((w) => w.status === webinarFilter)),
    [webinars, webinarFilter],
  );

  const noteCategories = useMemo(
    () => ['All', ...Array.from(new Set(notes.map((n) => n.category)))],
    [notes],
  );
  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    return notes.filter((n) => {
      if (noteCategory !== 'All' && n.category !== noteCategory) return false;
      if (q && !`${n.title} ${n.category} ${n.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [notes, noteSearch, noteCategory]);

  const articleCategories = useMemo(
    () => ['All', ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles],
  );
  const filteredArticles = useMemo(() => {
    const q = articleSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (articleCategory !== 'All' && a.category !== articleCategory) return false;
      if (q && !`${a.title} ${a.author} ${a.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [articles, articleSearch, articleCategory]);

  const handleDownloadNote = (note: NoteItem) => {
    const content = [
      `THE PSYCHOLOGY STEM — STUDY NOTE`,
      `Title: ${note.title}`,
      `Category: ${note.category}`,
      `Updated: ${note.updatedDate}`,
      '',
      note.summary,
      '',
      'KEY TAKEAWAYS',
      ...note.keyTakeaways.map((k, i) => `${i + 1}. ${k}`),
      '',
      'STUDY OVERVIEW',
      note.contentPreview,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResError('');
    setResMessage('');
    if (!user || !token) {
      onRequireLogin();
      return;
    }
    try {
      const res = await fetch('/api/learn/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: resTitle,
          authors: resAuthors,
          type: resType,
          abstract: resAbstract,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResError(data.error || 'Could not submit research work.');
      } else {
        onResearchSubmitted(data.researchItem);
        setResMessage('Submitted successfully. Your work is queued for editorial review.');
        setResTitle('');
        setResAuthors('');
        setResAbstract('');
      }
    } catch {
      setResError('Network error while submitting research work.');
    }
  };

  const accentClasses: Record<CourseItem['accentTheme'], string> = {
    forest: 'from-[#123D2D] to-[#1D543F]',
    sage: 'from-[#245B43] to-[#3B765B]',
    charcoal: 'from-[#252B27] to-[#123D2D]',
    moss: 'from-[#1B4A38] to-[#2F6A52]',
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header Banner */}
      <section className="bg-[#F5F7F5] border-b border-[#123D2D]/10 py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123D2D] tracking-tight">
              Learn Psychology
            </h1>
            <p className="mt-3 text-base text-[#252B27]/85 max-w-2xl">
              Explore structured courses, live and recorded webinars, searchable study notes,
              psychology articles, research resources, and interactive SPSS tutorials.
            </p>
          </div>
          <div className="lg:col-span-5 hidden sm:block">
            <div className="rounded-xl overflow-hidden aspect-[16/9] border border-[#123D2D]/10">
              <img
                src={LEARNING_SPSS_IMAGE}
                alt="Psychology textbooks and statistical study desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Learning sections">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(t.id)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#123D2D] text-white border border-[#123D2D]'
                      : 'bg-white border border-[#123D2D]/15 text-[#252B27] hover:bg-[#EAF2ED]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* COURSES */}
        {activeTab === 'courses' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2">
              {courseCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCourseCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    courseCategory === cat
                      ? 'bg-[#123D2D] text-white'
                      : 'bg-[#F5F7F5] text-[#252B27] hover:bg-[#EAF2ED]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => {
                const isEnrolled = enrolments.some((e) => e.courseId === course.id);
                return (
                  <article
                    key={course.id}
                    className="rounded-xl border border-[#123D2D]/14 bg-white overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className={`bg-gradient-to-br ${accentClasses[course.accentTheme]} p-6 text-white`}
                      >
                        <GraduationCap className="w-5 h-5 text-[#EAF2ED]" />
                        <p className="mt-4 text-xs text-[#EAF2ED]/85">{course.category}</p>
                        <h2 className="mt-1 font-display text-xl font-semibold leading-snug">
                          {course.title}
                        </h2>
                      </div>
                      <div className="p-6 space-y-3">
                        <p className="text-sm text-[#252B27]/85 leading-relaxed">
                          {course.summary}
                        </p>
                        <p className="text-xs text-[#252B27]/70">
                          {course.instructor}
                          <span aria-hidden="true"> · </span>
                          {course.level}
                          <span aria-hidden="true"> · </span>
                          {course.duration}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-6 flex items-center justify-between gap-3">
                      <span className="font-mono text-sm font-semibold text-[#123D2D] tabular-nums">
                        {course.feeLabel}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCourse(course)}
                          className="px-3.5 py-2 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-semibold hover:bg-[#EAF2ED] cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => (user ? onEnrol(course.id) : onRequireLogin())}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                            isEnrolled
                              ? 'bg-[#EAF2ED] text-[#123D2D]'
                              : 'bg-[#123D2D] text-white hover:bg-[#245B43]'
                          }`}
                        >
                          {isEnrolled ? 'Enrolled' : 'Enrol'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* WEBINARS */}
        {activeTab === 'webinars' && (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', 'All Webinars'],
                  ['upcoming', 'Upcoming Webinars'],
                  ['recorded', 'Recorded Webinars'],
                  ['previous', 'Previous Webinars'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setWebinarFilter(key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    webinarFilter === key
                      ? 'bg-[#123D2D] text-white'
                      : 'bg-[#F5F7F5] text-[#252B27] hover:bg-[#EAF2ED]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredWebinars.map((w) => {
                const registered = registeredWebinarIds.includes(w.id);
                return (
                  <article
                    key={w.id}
                    className="rounded-xl border border-[#123D2D]/14 bg-white overflow-hidden flex flex-col sm:flex-row"
                  >
                    <AvatarOrMonogram
                      src={w.speakerPhoto}
                      name={w.speaker}
                      className="w-full sm:w-44 h-48 sm:h-auto shrink-0"
                    />
                    <div className="p-6 flex flex-col justify-between flex-1">
                      <div>
                        <p className="text-xs font-medium text-[#245B43] capitalize">
                          {w.status} · {w.topic}
                        </p>
                        <h2 className="mt-1.5 font-display text-xl font-semibold text-[#123D2D]">
                          {w.title}
                        </h2>
                        <p className="mt-1 text-xs text-[#252B27]/75">
                          {w.speaker} — {w.speakerRole}
                        </p>
                        <p className="mt-2.5 text-sm text-[#252B27]/85 leading-relaxed">
                          {w.description}
                        </p>
                        <p className="mt-3 text-xs font-mono text-[#123D2D] flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {w.date} · {w.time} · {w.duration}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => (user ? onRegisterWebinar(w.id) : onRequireLogin())}
                        className={`mt-5 self-start px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                          registered
                            ? 'bg-[#EAF2ED] text-[#123D2D]'
                            : 'bg-[#123D2D] text-white hover:bg-[#245B43]'
                        }`}
                      >
                        {registered
                          ? 'Registered'
                          : w.status === 'recorded'
                            ? 'Register to Access Recording'
                            : 'Register Now'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* NOTES */}
        {activeTab === 'notes' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#123D2D]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={noteSearch}
                  onChange={(e) => setNoteSearch(e.target.value)}
                  placeholder="Search psychology notes by topic..."
                  className="w-full rounded-lg border border-[#123D2D]/20 pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value)}
                aria-label="Filter notes by category"
                className="rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm bg-white"
              >
                {noteCategories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All categories' : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotes.map((note) => {
                const saved = bookmarkedIds.includes(note.id);
                return (
                  <article
                    key={note.id}
                    className="rounded-xl border border-[#123D2D]/14 bg-white p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#245B43]">
                        <span>{note.category}</span>
                        <span className="font-mono tabular-nums">{note.pages} pp.</span>
                      </div>
                      <h2 className="mt-2 font-display text-xl font-semibold text-[#123D2D]">
                        {note.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#252B27]/80 leading-relaxed">
                        {note.summary}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveNote(note)}
                        className="px-3.5 py-2 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                      >
                        Read Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadNote(note)}
                        className="px-3 py-2 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-xs font-medium inline-flex items-center gap-1 cursor-pointer hover:bg-[#EAF2ED]"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                      <button
                        type="button"
                        onClick={() => (user ? onToggleBookmark(note.id) : onRequireLogin())}
                        aria-label={`Bookmark ${note.title}`}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          saved
                            ? 'border-[#123D2D] bg-[#EAF2ED] text-[#123D2D]'
                            : 'border-[#123D2D]/15 text-[#252B27]/70 hover:bg-[#F5F7F5]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#123D2D]' : ''}`} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ARTICLES */}
        {activeTab === 'articles' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#123D2D]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder="Search articles by title, author, or topic..."
                  className="w-full rounded-lg border border-[#123D2D]/20 pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              <select
                value={articleCategory}
                onChange={(e) => setArticleCategory(e.target.value)}
                aria-label="Filter articles by category"
                className="rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm bg-white"
              >
                {articleCategories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All categories' : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredArticles.map((art) => {
                const saved = bookmarkedIds.includes(art.id);
                return (
                  <article
                    key={art.id}
                    className="rounded-xl border border-[#123D2D]/14 bg-white p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs text-[#245B43] font-medium">
                        {art.category} · {art.readTime}
                      </p>
                      <h2 className="mt-2 font-display text-xl font-semibold text-[#123D2D]">
                        {art.title}
                      </h2>
                      <p className="mt-1 text-xs text-[#252B27]/65">
                        {art.author} · {art.date}
                      </p>
                      <p className="mt-3 text-sm text-[#252B27]/85 leading-relaxed">
                        {art.summary}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setActiveArticle(art)}
                        className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-xs font-semibold cursor-pointer"
                      >
                        Read More
                      </button>
                      <button
                        type="button"
                        onClick={() => (user ? onToggleBookmark(art.id) : onRequireLogin())}
                        aria-label={`Save article ${art.title}`}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          saved
                            ? 'border-[#123D2D] bg-[#EAF2ED] text-[#123D2D]'
                            : 'border-[#123D2D]/15 text-[#252B27]/70'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#123D2D]' : ''}`} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* RESEARCH */}
        {activeTab === 'research' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-[#EAF2ED]/65 p-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                  Research Work &amp; APA Resources
                </h2>
                <p className="mt-1 text-sm text-[#252B27]/80">
                  Browse literature reviews, proposals, methodology guides, or submit work for review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => (user ? setShowResearchForm((v) => !v) : onRequireLogin())}
                className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                {showResearchForm ? 'Close Form' : 'Submit Research Work'}
              </button>
            </div>

            {showResearchForm && (
              <form
                onSubmit={handleResearchSubmit}
                className="rounded-xl border border-[#123D2D]/15 bg-white p-6 space-y-4"
              >
                <h3 className="font-display text-xl font-semibold text-[#123D2D]">
                  Submit Research for Editorial Review
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    required
                    type="text"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Title of paper, proposal, or guide"
                    className="rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm"
                  />
                  <input
                    required
                    type="text"
                    value={resAuthors}
                    onChange={(e) => setResAuthors(e.target.value)}
                    placeholder="Author(s)"
                    className="rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm"
                  />
                </div>
                <select
                  value={resType}
                  onChange={(e) => setResType(e.target.value as ResearchItem['type'])}
                  aria-label="Research submission type"
                  className="rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm bg-white"
                >
                  <option>Research Article</option>
                  <option>Research Project</option>
                  <option>Research Proposal</option>
                  <option>Methodology Guide</option>
                  <option>Literature Review</option>
                  <option>APA Referencing</option>
                </select>
                <textarea
                  required
                  rows={4}
                  value={resAbstract}
                  onChange={(e) => setResAbstract(e.target.value)}
                  placeholder="Write a concise abstract (minimum 20 characters)..."
                  className="w-full rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm"
                />
                {resError && <p className="text-sm text-red-700">{resError}</p>}
                {resMessage && <p className="text-sm text-[#123D2D] font-medium">{resMessage}</p>}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer"
                >
                  Submit for Review
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {researchItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#123D2D]/14 bg-white p-6 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs text-[#245B43]">
                    <span>{item.type}</span>
                    <span className="font-mono tabular-nums">
                      {item.year} · {item.status === 'published' ? 'Published' : 'Under Review'}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#123D2D]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#252B27]/70">{item.authors}</p>
                  <p className="text-sm text-[#252B27]/85 leading-relaxed">{item.abstract}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* SPSS */}
        {activeTab === 'spss' && <SpssLabPanel />}
      </div>

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#245B43]">{selectedCourse.category}</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#123D2D]">
                  {selectedCourse.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Close course details"
                className="p-1.5 rounded-lg hover:bg-[#EAF2ED] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#252B27]/85 leading-relaxed">{selectedCourse.summary}</p>
            <p className="text-xs text-[#252B27]/75">
              Instructor: <strong>{selectedCourse.instructor}</strong> · {selectedCourse.duration} ·{' '}
              {selectedCourse.level}
            </p>
            <div>
              <h3 className="text-sm font-semibold text-[#123D2D] mb-2">Syllabus Outline</h3>
              <ul className="space-y-1.5 text-sm text-[#252B27]/85">
                {selectedCourse.modules.map((m, i) => (
                  <li key={m} className="flex items-start gap-2">
                    <BookOpen className="w-4 h-4 text-[#245B43] shrink-0 mt-0.5" />
                    <span>
                      Module {i + 1}: {m}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-[#123D2D]/10">
              <span className="font-mono text-base font-semibold text-[#123D2D]">
                {selectedCourse.feeLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    setSelectedCourse(null);
                    onRequireLogin();
                  } else {
                    onEnrol(selectedCourse.id);
                    setSelectedCourse(null);
                  }
                }}
                className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer"
              >
                Enrol in Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Note Reader Modal */}
      {activeNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#245B43]">
                  {activeNote.category} · {activeNote.pages} pages
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#123D2D]">
                  {activeNote.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                aria-label="Close note reader"
                className="p-1.5 rounded-lg hover:bg-[#EAF2ED] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#252B27]/85 leading-relaxed">{activeNote.contentPreview}</p>
            <div className="rounded-xl bg-[#EAF2ED]/70 p-5">
              <h3 className="text-sm font-semibold text-[#123D2D] mb-2">Key Study Takeaways</h3>
              <ul className="space-y-1.5 text-sm text-[#252B27]/85">
                {activeNote.keyTakeaways.map((k) => (
                  <li key={k} className="flex items-start gap-2">
                    <FileText className="w-4 h-4 text-[#123D2D] shrink-0 mt-0.5" />
                    <span>{k}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handleDownloadNote(activeNote)}
              className="px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Study Sheet
            </button>
          </div>
        </div>
      )}

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#245B43]">
                  {activeArticle.category} · {activeArticle.readTime}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#123D2D]">
                  {activeArticle.title}
                </h2>
                <p className="mt-1 text-xs text-[#252B27]/65">
                  {activeArticle.author} · {activeArticle.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article reader"
                className="p-1.5 rounded-lg hover:bg-[#EAF2ED] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4 text-sm sm:text-base text-[#252B27]/85 leading-relaxed pt-2">
              {activeArticle.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
