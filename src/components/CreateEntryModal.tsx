import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { extractConcepts, normalizeCourseCode } from '../engine/knowledgeGraph';
import type { CardStyle, CourseBook, MindPlaceVault, PinType } from '../types/mindplace';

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
  vault: MindPlaceVault;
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
  vault,
  onClose,
  onSubmit,
}) => {
  const [mode, setMode] = useState<'note' | 'book'>('note');
  const [courseCode, setCourseCode] = useState('CCNA');
  const [bookTitle, setBookTitle] = useState('');
  const [bookCategory, setBookCategory] = useState('NETWORKING & SYSTEMS');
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
      setAiError('Enter both a note title and content before running AI categorization.');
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

      const res = await fetch('/api/ai/analyze-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: chapterTitle,
          content,
          preferredCourse: courseCode,
          existingChapters,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI categorization failed.');
      }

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
        `Categorized under ${normalizeCourseCode(data.courseCode || courseCode)} with ${linkCount} cross-course connection(s).`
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
      .map((t) => t.trim().toLowerCase())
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
      bookCategory: bookCategory.trim() || matchingBook?.category || 'TECHNICAL KNOWLEDGE',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Store knowledge entry"
    >
      <div className="mindplace-scroll max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded border border-[#d4a373]/45 bg-[#14100d] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#d4a373]/20 pb-3">
          <div>
            <div className="font-mono-code text-[11px] font-semibold tracking-widest text-[#e89e43] uppercase">
              Mind Place Archive
            </div>
            <h2 className="font-display text-2xl font-bold text-[#fff4e2]">
              Store Study Note or Course Volume
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm border border-[#d4a373]/25 bg-[#1e1712] p-1.5 text-[#cfc2b2] hover:border-[#e89e43]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setMode('note')}
            className={`font-mono-code rounded-sm border px-3 py-1.5 text-xs ${
              mode === 'note'
                ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                : 'border-[#d4a373]/25 bg-[#1c1510] text-[#d5c8b8]'
            }`}
          >
            Add Study Note / Chapter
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
            Forge New Course Volume
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                Course Code (e.g. CCNA, MTCNA, MCSA, LINUX+)
              </label>
              <input
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="CCNA, MTCNA, MCSA, LINUX+"
                className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
              />
            </div>

            {mode === 'book' ? (
              <div>
                <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                  Leather Spine Color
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
                  Existing Course Match
                </label>
                <select
                  value={normalizeCourseCode(courseCode)}
                  onChange={(e) => setCourseCode(e.target.value)}
                  className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                >
                  {vault.books.map((b) => (
                    <option key={b.id} value={b.courseCode}>
                      {b.courseCode} — {b.title.slice(0, 28)}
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
                  Volume Title (Embossed on 3D Spine)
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
                  Domain Category
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={bookCategory}
                  onChange={(e) => setBookCategory(e.target.value)}
                  className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
              Note / Chapter Title
            </label>
            <input
              type="text"
              required
              dir="auto"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              placeholder="e.g. OSPF Area 0 Interoperability / تنظیمات OSPF بین سیسکو و میکروتیک"
              className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="font-mono-code text-[11px] text-[#a99681]">
                Study Notes (Markdown, English or Persian)
              </label>
              <button
                type="button"
                onClick={handleAiAnalyze}
                disabled={aiLoading}
                className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43]/60 bg-[#2a1d12] px-2.5 py-1 text-[11px] font-medium text-[#f5be72] transition hover:bg-[#3a2819] disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" />
                {aiLoading ? 'Analyzing...' : 'AI Categorize & Link'}
              </button>
            </div>
            <textarea
              required
              rows={5}
              dir="auto"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write concepts, configurations, or commands (e.g. OSPF, VLAN 802.1Q, iptables, Active Directory)..."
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
                Summary (optional)
              </label>
              <input
                type="text"
                dir="auto"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Concise 1-line summary..."
                className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
              />
            </div>
            <div>
              <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                Concept Tags (auto-extracted + custom)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="ospf, vlan, firewall"
                className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
              />
            </div>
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
              Pin immediately to 3D Case Board &amp; connect red threads
            </label>

            {pinToBoard && (
              <div className="flex items-center gap-2">
                <select
                  value={cardStyle}
                  onChange={(e) => setCardStyle(e.target.value as CardStyle)}
                  className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#120d0a] px-2 py-1 text-[11px] text-white"
                >
                  <option value="polaroid">Polaroid</option>
                  <option value="index_card">Index Card</option>
                  <option value="sticky_note">Sticky Note</option>
                </select>
                <select
                  value={pinType}
                  onChange={(e) => setPinType(e.target.value as PinType)}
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
              Cancel
            </button>
            <button
              type="submit"
              className="font-mono-code rounded-sm border border-[#d84545] bg-[#b82b2b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#cf3737]"
            >
              Store in Mind Place
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
