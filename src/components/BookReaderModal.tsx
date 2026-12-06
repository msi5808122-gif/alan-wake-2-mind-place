import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Edit3,
  Link2,
  Pin,
  Plus,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { discoverCrossCourseLinks, extractConcepts } from '../engine/knowledgeGraph';
import { runSimulatedCommand } from '../engine/terminalSimulator';
import type { BoardPin, CourseBook, MindPlaceVault, NoteChapter } from '../types/mindplace';
import { MarkdownContent } from './MarkdownContent';

interface BookReaderModalProps {
  book: CourseBook;
  initialChapterId?: string | null;
  vault: MindPlaceVault;
  onClose: () => void;
  onSelectChapterRef: (bookId: string, chapterId: string) => void;
  onPinChapter: (book: CourseBook, chapter: NoteChapter) => void;
  onSaveChapter: (bookId: string, updated: NoteChapter) => void;
  onAddChapter: (bookId: string, chapter: NoteChapter) => void;
  onDeleteChapter: (bookId: string, chapterId: string) => void;
  onFocusPin: (pin: BoardPin) => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({
  book,
  initialChapterId,
  vault,
  onClose,
  onSelectChapterRef,
  onPinChapter,
  onSaveChapter,
  onAddChapter,
  onDeleteChapter,
  onFocusPin,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    initialChapterId || book.chapters[0]?.id || ''
  );
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editCommands, setEditCommands] = useState('');

  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [terminalInput, setTerminalInput] = useState('');

  useEffect(() => {
    const target =
      (initialChapterId && book.chapters.find((c) => c.id === initialChapterId)) ||
      book.chapters[0];
    if (target) {
      setSelectedChapterId(target.id);
    }
  }, [book.id, initialChapterId]);

  const activeChapter =
    book.chapters.find((c) => c.id === selectedChapterId) || book.chapters[0];

  useEffect(() => {
    if (!activeChapter) return;
    setIsEditing(false);
    setEditTitle(activeChapter.title);
    setEditSummary(activeChapter.summary);
    setEditContent(activeChapter.content);
    setEditTags(activeChapter.tags.join(', '));
    setEditCommands(activeChapter.commands.join('\n'));

    const demo = activeChapter.terminalDemo || activeChapter.commands[0];
    if (demo) {
      setTerminalLines([
        `[${book.courseCode}] $ ${demo}`,
        runSimulatedCommand(demo, book.courseCode),
      ]);
    } else {
      setTerminalLines([
        `[${book.courseCode}] Lab ready. Type 'help' to inspect sample commands.`,
      ]);
    }
  }, [activeChapter?.id, book.courseCode]);

  const pinnedMatch = activeChapter
    ? vault.pins.find((p) => p.chapterId === activeChapter.id)
    : undefined;

  const crossLinks = activeChapter
    ? discoverCrossCourseLinks(vault, 1).filter(
        (l) =>
          l.sourceChapterId === activeChapter.id ||
          l.targetChapterId === activeChapter.id
      )
    : [];

  const handleTerminalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const cmd = terminalInput.trim();
    if (!cmd) return;
    setTerminalInput('');
    const output = runSimulatedCommand(cmd, book.courseCode);
    if (output === '__CLEAR__') {
      setTerminalLines([]);
      return;
    }
    setTerminalLines((prev) => [...prev.slice(-14), `[${book.courseCode}] $ ${cmd}`, output]);
  };

  const handleSaveEdit = () => {
    if (!activeChapter) return;
    const tags = editTags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    const commands = editCommands
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean);
    const mergedTags = Array.from(
      new Set([...tags, ...extractConcepts(`${editTitle} ${editSummary} ${editContent}`)])
    ).slice(0, 10);

    onSaveChapter(book.id, {
      ...activeChapter,
      title: editTitle.trim() || activeChapter.title,
      summary: editSummary.trim(),
      content: editContent,
      tags: mergedTags,
      commands,
      terminalDemo: commands[0] || activeChapter.terminalDemo,
      updatedAt: new Date().toISOString(),
    });
    setIsEditing(false);
  };

  const handleCreateQuickChapter = () => {
    const newId = `chap_${Date.now()}`;
    const nextNum = book.chapters.length + 1;
    const newChap: NoteChapter = {
      id: newId,
      title: `${nextNum}. New ${book.courseCode} Field Note`,
      summary: `Key operational notes and commands for ${book.courseCode}.`,
      content: `# ${nextNum}. New ${book.courseCode} Field Note\n\nWrite your study notes in Persian or English here.\n\n- Key takeaway\n- Related protocol or command`,
      tags: [book.courseCode.toLowerCase()],
      commands: [],
      updatedAt: new Date().toISOString(),
    };
    onAddChapter(book.id, newChap);
    setSelectedChapterId(newId);
    setIsEditing(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-7"
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
    >
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded border border-[#d4a373]/45 bg-[#120e0b] shadow-2xl">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4a373]/25 bg-[#19130e] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-sm border border-white/20"
              style={{ backgroundColor: book.color }}
            />
            <div className="min-w-0">
              <div className="font-mono-code truncate text-sm font-semibold tracking-wide text-[#fff4e2]">
                {book.title}
              </div>
              <div className="font-mono-code text-[11px] text-[#b49c82]">
                {book.courseCode} · {book.category}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeChapter && !pinnedMatch && (
              <button
                type="button"
                onClick={() => onPinChapter(book, activeChapter)}
                className="font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#b82b2b] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#cf3737]"
              >
                <Pin className="h-3.5 w-3.5" />
                Pin to Board
              </button>
            )}
            {activeChapter && pinnedMatch && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onFocusPin(pinnedMatch);
                }}
                className="font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#e89e43]/60 bg-[#261b12] px-3 py-1.5 text-xs font-medium text-[#f5be72] transition hover:bg-[#352417]"
              >
                <Pin className="h-3.5 w-3.5" />
                View Pin on Board
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#d4a373]/30 bg-[#1f1712] px-3 py-1.5 text-xs text-[#e8dccb] transition hover:border-[#e89e43] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Chapter Sidebar */}
          <aside className="mindplace-scroll flex w-full shrink-0 flex-col border-b border-[#d4a373]/20 bg-[#15100c] md:w-76 md:border-r md:border-b-0">
            <div className="border-b border-[#d4a373]/15 p-3">
              <button
                type="button"
                onClick={handleCreateQuickChapter}
                className="font-mono-code flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#d4a373]/35 bg-[#211812] px-3 py-2 text-xs font-medium text-[#f3e6d3] transition hover:border-[#e89e43] hover:bg-[#2c1f16]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Chapter
              </button>
            </div>

            <div className="mindplace-scroll flex-1 space-y-1.5 overflow-y-auto p-3">
              {book.chapters.map((chap) => {
                const isActive = activeChapter?.id === chap.id;
                const isPinned = vault.pins.some((p) => p.chapterId === chap.id);
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => setSelectedChapterId(chap.id)}
                    className={`w-full rounded-sm border px-3 py-2.5 text-left transition ${
                      isActive
                        ? 'border-[#e89e43] bg-[#2a1d13] text-white'
                        : 'border-white/8 bg-white/[0.02] text-[#cfc2b2] hover:border-[#d4a373]/40 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span dir="auto" className="text-xs font-semibold leading-snug">
                        {chap.title}
                      </span>
                      {isPinned && (
                        <Pin className="mt-0.5 h-3 w-3 shrink-0 text-[#e89e43]" aria-label="Pinned" />
                      )}
                    </div>
                    <div className="font-mono-code mt-1 truncate text-[10.5px] text-[#9b8977]">
                      {chap.tags.slice(0, 3).join(' · ') || 'notes'}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Content & Lab Pane */}
          <section className="mindplace-scroll flex-1 overflow-y-auto bg-[#0f0c09] p-5 md:p-7">
            {activeChapter ? (
              <div className="mx-auto max-w-3xl space-y-5">
                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4a373]/15 pb-3">
                  <div className="font-mono-code text-[11px] text-[#a99681]">
                    Concepts: {activeChapter.tags.join(' · ') || 'general'}
                  </div>
                  <div className="flex items-center gap-2">
                    {!isEditing ? (
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-[#d4a373]/30 bg-[#1e1712] px-2.5 py-1 text-xs text-[#f0e6d6] hover:border-[#e89e43]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit Note
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSaveEdit}
                        className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-[#e89e43] bg-[#e89e43] px-2.5 py-1 text-xs font-semibold text-[#120d09] hover:bg-[#f1af5b]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Save
                      </button>
                    )}
                    {book.chapters.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteChapter(book.id, activeChapter.id)}
                        className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-red-400/30 bg-[#241313] px-2.5 py-1 text-xs text-red-300 hover:border-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                        Chapter Title
                      </label>
                      <input
                        type="text"
                        dir="auto"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
                      />
                    </div>
                    <div>
                      <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                        Summary
                      </label>
                      <input
                        type="text"
                        dir="auto"
                        value={editSummary}
                        onChange={(e) => setEditSummary(e.target.value)}
                        className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
                      />
                    </div>
                    <div>
                      <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                        Markdown Notes (English or Persian)
                      </label>
                      <textarea
                        rows={9}
                        dir="auto"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] p-3 text-xs leading-6 text-white outline-none focus:border-[#e89e43]"
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                          Concept Tags (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={editTags}
                          onChange={(e) => setEditTags(e.target.value)}
                          className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                        />
                      </div>
                      <div>
                        <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                          CLI Commands (one per line)
                        </label>
                        <textarea
                          rows={2}
                          value={editCommands}
                          onChange={(e) => setEditCommands(e.target.value)}
                          className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] p-2 text-xs text-white outline-none focus:border-[#e89e43]"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <MarkdownContent markdown={activeChapter.content} />
                )}

                {/* Cross-Course Concept Bridges */}
                {crossLinks.length > 0 && (
                  <div className="rounded-sm border border-[#d4a373]/25 bg-[#17120e] p-4">
                    <div className="font-mono-code mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#e89e43]">
                      <Link2 className="h-3.5 w-3.5" />
                      Cross-Course Concept Connections
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {crossLinks.slice(0, 4).map((link, idx) => {
                        const isSource = link.sourceChapterId === activeChapter.id;
                        const peerBookId = isSource ? link.targetBookId : link.sourceBookId;
                        const peerChapterId = isSource
                          ? link.targetChapterId
                          : link.sourceChapterId;
                        const peerCourse = isSource
                          ? link.targetCourseCode
                          : link.sourceCourseCode;
                        const peerTitle = isSource
                          ? link.targetChapterTitle
                          : link.sourceChapterTitle;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => onSelectChapterRef(peerBookId, peerChapterId)}
                            className="rounded-sm border border-white/10 bg-[#1f1812] p-2.5 text-left transition hover:border-[#e89e43]"
                          >
                            <div className="font-mono-code text-[11px] font-semibold text-[#e89e43]">
                              {peerCourse} · {link.sharedConcepts.slice(0, 3).join(', ')}
                            </div>
                            <div className="mt-0.5 truncate text-xs text-[#f0e6d6]">
                              {peerTitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Multi-Course CLI Lab Sandbox */}
                <div className="overflow-hidden rounded-sm border border-[#4a6b48]/45 bg-[#090b09]">
                  <div className="font-mono-code flex items-center justify-between border-b border-white/10 bg-[#141714] px-3 py-1.5 text-[11px] text-[#9bb399]">
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5" />
                      Interactive Lab Sandbox — {book.courseCode}
                    </span>
                    <span>Type &apos;help&apos; or &apos;clear&apos;</span>
                  </div>

                  {activeChapter.commands.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-b border-white/5 bg-[#0e110e] px-3 py-2">
                      {activeChapter.commands.map((cmd, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const out = runSimulatedCommand(cmd, book.courseCode);
                            setTerminalLines((prev) => [
                              ...prev.slice(-14),
                              `[${book.courseCode}] $ ${cmd}`,
                              out,
                            ]);
                          }}
                          className="font-mono-code rounded-sm border border-[#4a6b48]/40 bg-[#151d15] px-2 py-0.5 text-[11px] text-[#9de396] transition hover:border-[#9de396]"
                        >
                          {cmd}
                        </button>
                      ))}
                    </div>
                  )}

                  <pre className="font-mono-code mindplace-scroll max-h-48 overflow-y-auto p-3 text-xs leading-5 whitespace-pre-wrap text-[#7ce675]">
                    {terminalLines.join('\n')}
                  </pre>

                  <div className="font-mono-code flex items-center gap-2 border-t border-white/10 bg-[#0d100d] px-3 py-2 text-xs">
                    <span className="shrink-0 text-[#7ce675]">
                      {book.courseCode.toLowerCase()}@lab:~#
                    </span>
                    <input
                      type="text"
                      value={terminalInput}
                      onChange={(e) => setTerminalInput(e.target.value)}
                      onKeyDown={handleTerminalKeyDown}
                      placeholder="enter command..."
                      className="w-full bg-transparent text-white outline-none placeholder:text-[#556354]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#a99681]">
                <BookOpen className="mr-2 h-4 w-4" />
                Select or create a chapter to begin reading.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
