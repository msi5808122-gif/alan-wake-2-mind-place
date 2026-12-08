import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import {
  extractConcepts,
  LIBRARY_CATEGORIES,
  normalizeCourseCode,
} from '../engine/knowledgeGraph';
import { analyzeNoteWithFallback } from '../engine/localFallbackAi';
import { t, translateCategory } from '../i18n/translations';
import type { AppLang, CardStyle, CourseBook, MindPlaceVault, PinType } from '../types/mindplace';

export interface CreateNotePayload {
  mode: 'note' | 'book';
  courseCode: string;
  bookTitle: string;
  bookCategory: string;
  bookColor: string;
  chapterTitle: string;
  summary: string;
  content: string;
  tags: string[];
  commands: string[];
  pinToBoard: boolean;
  pinType: PinType;
  cardStyle: CardStyle;
  suggestedLinks: Array<{ targetChapterId: string; reason: string; strength: number }>;
}

interface CreateEntryModalProps {
  lang: AppLang;
  vault: MindPlaceVault;
  initialMode?: 'note' | 'book';
  initialCourseCode?: string;
  onClose: () => void;
  onSubmit: (payload: CreateNotePayload) => void;
}

const BOOK_PALETTE: Array<{ label: string; value: string }> = [
  { label: 'Navy Archive', value: '#1c3d5a' },
  { label: 'Forensic Crimson', value: '#782323' },
  { label: 'Forest Green', value: '#1f4d2b' },
  { label: 'Cognac Leather', value: '#593b21' },
  { label: 'Obsidian Violet', value: '#442a59' },
];

export const CreateEntryModal: React.FC<CreateEntryModalProps> = ({
  lang,
  vault,
  initialMode = 'note',
  initialCourseCode = 'CCNA',
  onClose,
  onSubmit,
}) => {
  const ui = t(lang);
  const [mode, setMode] = useState<'note' | 'book'>(initialMode);
  const [courseCode, setCourseCode] = useState(initialCourseCode);
  const [bookTitle, setBookTitle] = useState('');
  const [bookCategory, setBookCategory] = useState<string>(
    initialCourseCode === 'MISC' ? 'MISCELLANEOUS NOTES' : LIBRARY_CATEGORIES[0]
  );
  const [bookColor, setBookColor] = useState('#1c3d5a');

  const [chapterTitle, setChapterTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [commandsText, setCommandsText] = useState('');
  const [pinToBoard, setPinToBoard] = useState(true);
  const [pinType, setPinType] = useState<PinType>('clue');
  const [cardStyle, setCardStyle] = useState<CardStyle>('polaroid');
  const [suggestedLinks, setSuggestedLinks] = useState<
    Array<{ targetChapterId: string; reason: string; strength: number }>
  >([]);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAiAnalyze = async () => {
    if (!chapterTitle.trim() || !content.trim()) {
      setAiError(
        lang === 'fa'
          ? 'ابتدا نام موضوع و متن یادداشت را وارد کنید.'
          : 'Enter both a note title and content before running AI categorization.'
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiMessage(null);

    try {
      const existingChapters = vault.books.flatMap((b) =>
        b.chapters.map((c) => ({
          bookId: b.id,
          courseCode: b.courseCode,
          chapterId: c.id,
          title: c.title,
          summary: c.summary,
          tags: c.tags,
        }))
      );

      const data = await analyzeNoteWithFallback({
        title: chapterTitle,
        content,
        preferredCourse: courseCode,
        existingChapters,
      });

      if (data.courseCode) setCourseCode(normalizeCourseCode(data.courseCode));
      if (data.category) setBookCategory(String(data.category));
      if (data.summary) setSummary(String(data.summary));
      if (Array.isArray(data.tags)) setTagsText(data.tags.join(', '));
      if (Array.isArray(data.commands)) setCommandsText(data.commands.join('\n'));
      if (data.suggestedPinType) setPinType(data.suggestedPinType as PinType);
      if (data.suggestedCardStyle) setCardStyle(data.suggestedCardStyle as CardStyle);
      if (Array.isArray(data.crossLinks)) setSuggestedLinks(data.crossLinks);

      const linkCount = Array.isArray(data.crossLinks) ? data.crossLinks.length : 0;
      setAiMessage(
        lang === 'fa'
          ? `در کتاب ${normalizeCourseCode(data.courseCode || courseCode)} دسته‌بندی شد و ${linkCount} ارتباط کشف گردید.`
          : `Categorized under ${normalizeCourseCode(data.courseCode || courseCode)} with ${linkCount} cross-course connection(s).`
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI service.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normCourse = normalizeCourseCode(courseCode);
    const matchingBook: CourseBook | undefined = vault.books.find(
      (b) => normalizeCourseCode(b.courseCode) === normCourse
    );

    const parsedTags = tagsText
      .split(',')
      .map((tItem) => tItem.trim().toLowerCase())
      .filter(Boolean);
    const autoTags = extractConcepts(`${chapterTitle} ${summary} ${content}`, parsedTags);

    const parsedCommands = commandsText
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean);

    onSubmit({
      mode,
      courseCode: normCourse,
      bookTitle: bookTitle.trim() || matchingBook?.title || `${normCourse} // FIELD DOSSIER`,
      bookCategory: bookCategory.trim() || matchingBook?.category || 'GENERAL ARCHIVE',
      bookColor,
      chapterTitle: chapterTitle.trim() || `${normCourse} Study Entry`,
      summary: summary.trim() || content.slice(0, 130),
      content: content.trim() || `# ${chapterTitle}\n\nNotes stored in Mind Place.`,
      tags: autoTags,
      commands: parsedCommands,
      pinToBoard,
      pinType,
      cardStyle,
      suggestedLinks,
    });
  };

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ui.createHeading}
    >
      <div className="mindplace-scroll max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded border border-[#d4a373]/45 bg-[#14100d] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#d4a373]/20 pb-3">
          <div>
            <div className="font-mono-code text-[11px] font-semibold tracking-widest text-[#e89e43] uppercase">
              {ui.createEyebrow}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#fff4e2]">
              {ui.createHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className="rounded-sm border border-[#d4a373]/25 bg-[#1e1712] p-1.5 text-[#cfc2b2] hover:border-[#e89e43]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('note')}
            className={`font-mono-code rounded-sm border px-3 py-1.5 text-xs ${
              mode === 'note'
                ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                : 'border-[#d4a373]/25 bg-[#1c1510] text-[#d5c8b8]'
            }`}
          >
            {ui.addTopicToBook}
          </button>
          <button
            type="button"
            onClick={() => setMode('book')}
            className={`font-mono-code rounded-sm border px-3 py-1.5 text-xs ${
              mode === 'book'
                ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                : 'border-[#d4a373]/25 bg-[#1c1510] text-[#d5c8b8]'
            }`}
          >
            {ui.createNewBook}
          </button>
        </div>

        {/* Quick 1-Click Target Book / Misc Chips */}
        <div className="mt-3">
          <div className="font-mono-code mb-1.5 text-[11px] text-[#a99681]">
            {ui.quickTargetLabel}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {vault.books.map((b) => {
              const active = mode === 'note' && normalizeCourseCode(courseCode) === b.courseCode;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setMode('note');
                    setCourseCode(b.courseCode);
                    setBookCategory(b.category);
                  }}
                  className={`font-mono-code rounded-sm border px-2.5 py-1 text-[11px] transition ${
                    active
                      ? 'border-[#e89e43] bg-[#2f2116] font-semibold text-[#ffd18d]'
                      : 'border-[#d4a373]/25 bg-[#1b1410] text-[#cfc2b2] hover:border-[#e89e43]'
                  }`}
                >
                  {b.courseCode === 'MISC' ? ui.miscQuickChip : b.courseCode}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMode('book');
                setCourseCode('');
                setBookTitle('');
              }}
              className={`font-mono-code rounded-sm border px-2.5 py-1 text-[11px] transition ${
                mode === 'book'
                  ? 'border-[#d84545] bg-[#361616] font-semibold text-white'
                  : 'border-[#d4a373]/25 bg-[#1b1410] text-[#e89e43] hover:border-[#e89e43]'
              }`}
            >
              {ui.newBookChip}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                {ui.courseCodeLabel}
              </label>
              <input
                type="text"
                required
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="CCNA, MTCNA, MCSA, LINUX+, MISC"
                className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
              />
            </div>

            {mode === 'book' ? (
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                  {ui.spineColorLabel}
                </label>
                <select
                  value={bookColor}
                  onChange={(e) => setBookColor(e.target.value)}
                  className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                >
                  {BOOK_PALETTE.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                  {ui.bookCategoryLabel}
                </label>
                <select
                  value={bookCategory}
                  onChange={(e) => setBookCategory(e.target.value)}
                  className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                >
                  {LIBRARY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {translateCategory(cat, lang)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {mode === 'book' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                  {ui.bookTitleLabel}
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  placeholder="e.g. MIKROTIK MTCRE ROUTING"
                  className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                />
              </div>
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                  {ui.bookCategoryLabel}
                </label>
                <select
                  value={bookCategory}
                  onChange={(e) => setBookCategory(e.target.value)}
                  className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                >
                  {LIBRARY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {translateCategory(cat, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
              {ui.topicTitleLabel}
            </label>
            <input
              type="text"
              required
              dir="auto"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              placeholder={ui.topicTitlePlaceholder}
              className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="font-mono-code text-[11px] text-[#a99681]">
                {ui.contentLabel}
              </label>
              <button
                type="button"
                onClick={handleAiAnalyze}
                disabled={aiLoading}
                className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43]/60 bg-[#2a1d12] px-2.5 py-1 text-[11px] font-medium text-[#f5be72] transition hover:bg-[#3a2819] disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" />
                {aiLoading ? ui.aiCategorizing : ui.aiCategorizeBtn}
              </button>
            </div>
            <textarea
              required
              rows={5}
              dir="auto"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={ui.contentPlaceholder}
              className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] p-3 text-xs leading-6 text-white outline-none focus:border-[#e89e43]"
            />
          </div>

          {aiMessage && (
            <div className="rounded-sm border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200">
              {aiMessage}
            </div>
          )}
          {aiError && (
            <div className="rounded-sm border border-red-400/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
              {aiError}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                {ui.summaryLabel}
              </label>
              <input
                type="text"
                dir="auto"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={ui.summaryPlaceholder}
                className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
              />
            </div>
            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                {ui.tagsLabel}
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="switch, ssh, user, ospf"
                className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
              />
            </div>
          </div>

          <div>
            <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
              {ui.commandsLabel}
            </label>
            <textarea
              rows={2}
              dir="ltr"
              value={commandsText}
              onChange={(e) => setCommandsText(e.target.value)}
              placeholder="username admin privilege 15 secret P@ss"
              className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] p-2.5 text-xs text-white outline-none focus:border-[#e89e43]"
            />
          </div>

          {/* Case Board Pin Options */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#d4a373]/20 bg-[#19130e] p-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#f0e6d6]">
              <input
                type="checkbox"
                checked={pinToBoard}
                onChange={(e) => setPinToBoard(e.target.checked)}
                className="accent-[#e89e43]"
              />
              {ui.pinToBoardLabel}
            </label>

            {pinToBoard && (
              <div className="flex items-center gap-2">
                <select
                  value={cardStyle}
                  onChange={(e) => setCardStyle(e.target.value as CardStyle)}
                  aria-label={ui.cardStyleLabel}
                  className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#120d0a] px-2 py-1 text-[11px] text-white"
                >
                  <option value="polaroid">Polaroid</option>
                  <option value="index_card">Index Card</option>
                  <option value="sticky_note">Sticky Note</option>
                </select>
                <select
                  value={pinType}
                  onChange={(e) => setPinType(e.target.value as PinType)}
                  aria-label={ui.pinTypeLabel}
                  className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#120d0a] px-2 py-1 text-[11px] text-white"
                >
                  <option value="clue">Clue</option>
                  <option value="key_insight">Key Insight</option>
                  <option value="question">Question</option>
                  <option value="cross_link">Cross-Link</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#1e1712] px-4 py-2 text-xs text-[#dfd5c7] hover:border-[#e89e43]"
            >
              {ui.cancel}
            </button>
            <button
              type="submit"
              className="font-mono-code rounded-sm border border-[#d84545] bg-[#b82b2b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#cf3737]"
            >
              {ui.saveToMindPlace}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
