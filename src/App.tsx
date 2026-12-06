import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Link2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BookReaderModal } from './components/BookReaderModal';
import { CreateEntryModal, type CreateNotePayload } from './components/CreateEntryModal';
import { PinDossierDrawer } from './components/PinDossierDrawer';
import { SearchAndLinkerPanel } from './components/SearchAndLinkerPanel';
import { MIND_PLACE_SEED } from './data/seedVault';
import {
  applyDiscoveredLinksToPins,
  discoverCrossCourseLinks,
  findNonOverlappingPinPosition,
  normalizeCourseCode,
  sanitizeVault,
  searchVault,
} from './engine/knowledgeGraph';
import { MindPlaceEngine } from './scene/MindPlaceEngine';
import { soundscape } from './scene/soundscape';
import type {
  BoardPin,
  CameraView,
  CourseBook,
  DiscoveredLink,
  MindPlaceVault,
  NoteChapter,
  SearchHit,
} from './types/mindplace';

const STORAGE_KEY = 'mind_place_vault_v2';

function loadInitialVault(): MindPlaceVault {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return MIND_PLACE_SEED;
    return sanitizeVault(JSON.parse(raw), MIND_PLACE_SEED);
  } catch {
    return MIND_PLACE_SEED;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MindPlaceEngine | null>(null);

  const [vault, setVault] = useState<MindPlaceVault>(loadInitialVault);
  const [activeView, setActiveView] = useState<CameraView>('room');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [showGraphPanel, setShowGraphPanel] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const [openBookId, setOpenBookId] = useState<string | null>(null);
  const [openChapterId, setOpenChapterId] = useState<string | null>(null);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const timer = window.setTimeout(() => setToastText(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastText]);

  // Persist vault to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // Ignore quota issues
    }
  }, [vault]);

  // Refs for stable Three.js callbacks so HUD updates never remount WebGL
  const onSelectBookRef = useRef((book: CourseBook) => {
    setSelectedPinId(null);
    setOpenBookId(book.id);
    setOpenChapterId(book.chapters[0]?.id || null);
  });

  const onSelectPinRef = useRef((pin: BoardPin) => {
    setOpenBookId(null);
    setSelectedPinId(pin.id);
  });

  const onMovePinRef = useRef((pinId: string, posX: number, posY: number) => {
    setVault((prev) => ({
      ...prev,
      pins: prev.pins.map((p) => (p.id === pinId ? { ...p, posX, posY } : p)),
    }));
    showToast('Evidence card repositioned on Case Board.');
  });

  useEffect(() => {
    onSelectBookRef.current = (book: CourseBook) => {
      setSelectedPinId(null);
      setOpenBookId(book.id);
      setOpenChapterId(book.chapters[0]?.id || null);
    };
    onSelectPinRef.current = (pin: BoardPin) => {
      setOpenBookId(null);
      setSelectedPinId(pin.id);
    };
  }, []);

  const didMountSyncRef = useRef(false);

  // Initialize Three.js MindPlaceEngine once
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const engine = new MindPlaceEngine(
      mountEl,
      {
        onSelectBook: (book) => onSelectBookRef.current(book),
        onSelectPin: (pin) => onSelectPinRef.current(pin),
        onMovePin: (pinId, x, y) => onMovePinRef.current(pinId, x, y),
      },
      { books: vault.books, pins: vault.pins }
    );
    engineRef.current = engine;
    didMountSyncRef.current = false;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync subsequent vault books & pins updates to 3D scene
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (!didMountSyncRef.current) {
      didMountSyncRef.current = true;
      return;
    }
    engine.setBooks(vault.books);
    engine.setPins(vault.pins);
  }, [vault]);

  const availableCourses = useMemo(
    () => Array.from(new Set(vault.books.map((b) => normalizeCourseCode(b.courseCode)))),
    [vault.books]
  );

  const searchHits = useMemo(
    () => searchVault(vault, searchQuery, courseFilter),
    [vault, searchQuery, courseFilter]
  );

  const discoveredLinks = useMemo(
    () => discoverCrossCourseLinks(vault, 2),
    [vault]
  );

  // Highlight matching 3D pins and bookshelf books when searching or filtering
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const activeFilter = courseFilter !== 'ALL';
    if (!searchQuery.trim() && !activeFilter) {
      engine.setHighlights([], []);
      return;
    }

    const pinIds = searchHits
      .map((h) => h.pinId)
      .filter((id): id is string => Boolean(id));
    const bookIds = Array.from(new Set(searchHits.map((h) => h.bookId)));
    engine.setHighlights(pinIds, bookIds);
  }, [searchHits, searchQuery, courseFilter]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (e.key === 'Escape') {
        setOpenBookId(null);
        setSelectedPinId(null);
        setShowCreateModal(false);
        setShowGraphPanel(false);
        return;
      }
      if (inInput) return;

      if (e.key === '1') switchCamera('room');
      else if (e.key === '2') switchCamera('board');
      else if (e.key === '3') switchCamera('bookshelf');
      else if (e.key === '4') switchCamera('desk');
      else if (e.key.toLowerCase() === 'h') setDockCollapsed((c) => !c);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const switchCamera = (view: CameraView) => {
    setActiveView(view);
    engineRef.current?.switchView(view);
  };

  const focusPinOnBoard = (pin: BoardPin) => {
    setActiveView('board');
    engineRef.current?.focusPin(pin.id);
    setSelectedPinId(pin.id);
  };

  const handleOpenChapter = (bookId: string, chapterId: string) => {
    setSelectedPinId(null);
    setOpenBookId(bookId);
    setOpenChapterId(chapterId);
  };

  const handleRunAiQuery = async () => {
    if (!searchQuery.trim()) return;
    setShowGraphPanel(true);
    setAiBusy(true);
    setAiError(null);
    try {
      const chapters = vault.books.flatMap((b) =>
        b.chapters.map((c) => ({
          bookId: b.id,
          courseCode: b.courseCode,
          chapterId: c.id,
          title: c.title,
          summary: c.summary,
          tags: c.tags,
        }))
      );
      const res = await fetch('/api/ai/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, chapters }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI retrieval failed.');
      }

      setAiAnswer(data.answer || null);
      const matchedIds: string[] = Array.isArray(data.matchedChapterIds)
        ? data.matchedChapterIds
        : [];
      const matchedPins = vault.pins
        .filter((p) => matchedIds.includes(p.chapterId))
        .map((p) => p.id);
      const matchedBooks = Array.from(
        new Set(
          vault.books
            .filter((b) => b.chapters.some((c) => matchedIds.includes(c.id)))
            .map((b) => b.id)
        )
      );
      if (matchedPins.length > 0 || matchedBooks.length > 0) {
        engineRef.current?.setHighlights(matchedPins, matchedBooks);
        if (matchedPins[0]) {
          setActiveView('board');
          engineRef.current?.focusPin(matchedPins[0]);
        }
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI retrieval endpoint.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleApplyLocalCrossLinks = () => {
    const result = applyDiscoveredLinksToPins(vault, discoveredLinks, 10);
    setVault(result.vault);
    soundscape.playSfx('thread');
    setActiveView('board');
    engineRef.current?.switchView('board');
    showToast(
      result.addedThreads > 0 || result.addedPins > 0
        ? `Linked ${result.addedThreads} cross-course thread(s) and pinned ${result.addedPins} card(s).`
        : 'All discovered cross-course concepts are already woven onto the Case Board.'
    );
  };

  const handleRunAiBridgeDiscovery = async () => {
    setAiBusy(true);
    setAiError(null);
    try {
      const chapters = vault.books.flatMap((b) =>
        b.chapters.map((c) => ({
          bookId: b.id,
          courseCode: b.courseCode,
          chapterId: c.id,
          title: c.title,
          summary: c.summary,
          tags: c.tags,
        }))
      );
      const res = await fetch('/api/ai/link-courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chapters }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI deep bridge discovery failed.');
      }

      const chapterLookup = new Map<string, { book: CourseBook; chapter: NoteChapter }>();
      for (const b of vault.books) {
        for (const c of b.chapters) {
          chapterLookup.set(c.id, { book: b, chapter: c });
        }
      }

      const aiLinks: DiscoveredLink[] = (Array.isArray(data.bridges) ? data.bridges : [])
        .map((br: { sourceChapterId: string; targetChapterId: string; reason: string; strength?: number }) => {
          const src = chapterLookup.get(br.sourceChapterId);
          const dst = chapterLookup.get(br.targetChapterId);
          if (!src || !dst || src.book.courseCode === dst.book.courseCode) return null;
          return {
            sourceBookId: src.book.id,
            sourceCourseCode: src.book.courseCode,
            sourceChapterId: src.chapter.id,
            sourceChapterTitle: src.chapter.title,
            targetBookId: dst.book.id,
            targetCourseCode: dst.book.courseCode,
            targetChapterId: dst.chapter.id,
            targetChapterTitle: dst.chapter.title,
            sharedConcepts: [],
            reason: br.reason,
            strength: typeof br.strength === 'number' ? br.strength : 0.88,
          } satisfies DiscoveredLink;
        })
        .filter((x: DiscoveredLink | null): x is DiscoveredLink => x !== null);

      const applied = applyDiscoveredLinksToPins(vault, aiLinks, 8);
      setVault(applied.vault);
      soundscape.playSfx('thread');
      setActiveView('board');
      engineRef.current?.switchView('board');
      setAiAnswer(
        `AI discovered ${aiLinks.length} semantic cross-course bridges and wove ${applied.addedThreads} new red thread(s) on your Case Board.`
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to discover AI bridges.');
    } finally {
      setAiBusy(false);
    }
  };

  const handlePinChapter = (book: CourseBook, chapter: NoteChapter) => {
    if (vault.pins.some((p) => p.chapterId === chapter.id)) {
      showToast('This chapter is already pinned on the Case Board.');
      return;
    }
    const pos = findNonOverlappingPinPosition(vault.pins, book.courseCode);
    const newPin: BoardPin = {
      id: `pin_${Date.now()}`,
      bookId: book.id,
      chapterId: chapter.id,
      courseCode: normalizeCourseCode(book.courseCode),
      title: chapter.title.replace(/^\d+\.\s*/, ''),
      subtitle: `${book.courseCode} · FIELD NOTE`,
      type: 'clue',
      cardStyle: 'polaroid',
      posX: pos.posX,
      posY: pos.posY,
      tilt: ((vault.pins.length % 5) - 2) * 0.02,
      tags: [...chapter.tags],
      links: [],
    };
    setVault((prev) => ({ ...prev, pins: [...prev.pins, newPin] }));
    soundscape.playSfx('pin');
    showToast(`Pinned "${newPin.title}" to the Case Board.`);
  };

  const handleCreateEntry = (payload: CreateNotePayload) => {
    const nowIso = new Date().toISOString();
    const newChapterId = `chap_${Date.now()}`;
    const newChapter: NoteChapter = {
      id: newChapterId,
      title: payload.chapterTitle,
      summary: payload.summary,
      content: payload.content,
      tags: payload.tags,
      commands: payload.commands,
      terminalDemo: payload.commands[0],
      updatedAt: nowIso,
    };

    let targetBook = vault.books.find(
      (b) => normalizeCourseCode(b.courseCode) === payload.courseCode
    );
    let updatedBooks: CourseBook[];
    let targetBookId: string;

    if (payload.mode === 'note' && targetBook) {
      targetBookId = targetBook.id;
      updatedBooks = vault.books.map((b) =>
        b.id === targetBook!.id ? { ...b, chapters: [...b.chapters, newChapter] } : b
      );
    } else {
      targetBookId = `book_${Date.now()}`;
      targetBook = {
        id: targetBookId,
        courseCode: payload.courseCode,
        title: payload.bookTitle,
        category: payload.bookCategory,
        color: payload.bookColor,
        description: payload.summary,
        chapters: [newChapter],
      };
      updatedBooks = [...vault.books, targetBook];
    }

    let nextVault: MindPlaceVault = {
      ...vault,
      books: updatedBooks,
    };

    if (payload.pinToBoard) {
      const pos = findNonOverlappingPinPosition(nextVault.pins, payload.courseCode);
      const links = payload.suggestedLinks
        .map((sl) => {
          const targetPin = nextVault.pins.find((p) => p.chapterId === sl.targetChapterId);
          if (!targetPin) return null;
          return {
            targetPinId: targetPin.id,
            reason: sl.reason,
            autoGenerated: true,
            strength: sl.strength,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const newPin: BoardPin = {
        id: `pin_${Date.now() + 1}`,
        bookId: targetBookId,
        chapterId: newChapterId,
        courseCode: payload.courseCode,
        title: payload.chapterTitle.replace(/^\d+\.\s*/, ''),
        subtitle: `${payload.courseCode} · STORED EVIDENCE`,
        type: payload.pinType,
        cardStyle: payload.cardStyle,
        posX: pos.posX,
        posY: pos.posY,
        tilt: ((nextVault.pins.length % 5) - 2) * 0.02,
        tags: payload.tags,
        links,
      };
      nextVault = { ...nextVault, pins: [...nextVault.pins, newPin] };

      // Also automatically weave deterministic cross-course bridges for this new note
      const discovered = discoverCrossCourseLinks(nextVault, 2).filter(
        (l) => l.sourceChapterId === newChapterId || l.targetChapterId === newChapterId
      );
      if (discovered.length > 0) {
        nextVault = applyDiscoveredLinksToPins(nextVault, discovered, 3).vault;
      }
    }

    setVault(nextVault);
    setShowCreateModal(false);
    soundscape.playSfx('pin');
    showToast(`Stored "${payload.chapterTitle}" in ${payload.courseCode}.`);
  };

  const handleExportVault = () => {
    const blob = new Blob([JSON.stringify(vault, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindplace-vault-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Mind Place archive exported as JSON.');
  };

  const handleResetVault = () => {
    setVault(MIND_PLACE_SEED);
    setSearchQuery('');
    setCourseFilter('ALL');
    setAiAnswer(null);
    setAiError(null);
    showToast('Mind Place archive restored to default curriculum.');
  };

  const openBook = openBookId
    ? vault.books.find((b) => b.id === openBookId) || null
    : null;
  const selectedPin = selectedPinId
    ? vault.pins.find((p) => p.id === selectedPinId) || null
    : null;

  const totalChapters = vault.books.reduce((acc, b) => acc + b.chapters.length, 0);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#080605] select-none">
      {/* Dedicated Isolated WebGL Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 z-0 h-full w-full"
        aria-label="Mind Place 3D Room Viewport"
      />

      {/* Subtle Edge Vignette (Pointer-transparent, no backdrop blur) */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(6,4,3,0.45) 82%, rgba(3,2,1,0.88) 100%)',
        }}
      />

      {/* Toast Notification */}
      {toastText && (
        <div
          role="status"
          className="font-mono-code pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-sm border border-[#e89e43]/70 bg-[#17110d] px-4 py-2 text-xs text-[#f8ead7] shadow-xl"
        >
          {toastText}
        </div>
      )}

      {/* Top Navigation & Retrieval Bar */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-[#070504]/95 via-[#070504]/70 to-transparent px-4 py-3 md:px-7">
        {/* Zone 1: Brand Mark */}
        <div className="pointer-events-auto min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-wide text-[#fff4e2] leading-none">
            Mind Place
          </h1>
          <p className="font-mono-code mt-1 text-[11px] text-[#baa68e]">
            {vault.books.length} Courses · {totalChapters} Notes · {vault.pins.length} Pinned Cards
          </p>
        </div>

        {/* Zone 2: Interactive Search & Course Filter */}
        <div className="pointer-events-auto flex min-w-0 flex-1 items-center justify-center md:max-w-lg">
          <div className="flex w-full items-center overflow-hidden rounded-sm border border-[#d4a373]/35 bg-[#15100c]">
            <Search className="ml-2.5 h-3.5 w-3.5 shrink-0 text-[#c99655]" />
            <input
              type="text"
              dir="auto"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim()) setShowGraphPanel(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  void handleRunAiQuery();
                }
              }}
              placeholder="Search OSPF, VLAN, mtcan, AD, Linux+ or ask AI..."
              className="w-full bg-transparent px-2.5 py-1.5 text-xs text-[#f7ede0] outline-none placeholder:text-[#847260]"
            />
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                if (e.target.value !== 'ALL') setShowGraphPanel(true);
              }}
              aria-label="Filter by course"
              className="font-mono-code shrink-0 border-l border-[#d4a373]/25 bg-[#1c1510] px-2 py-1.5 text-[11px] text-[#e8d9c5] outline-none"
            >
              <option value="ALL">All Courses</option>
              {availableCourses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (searchQuery.trim()) {
                  void handleRunAiQuery();
                } else {
                  setShowGraphPanel((s) => !s);
                }
              }}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 border-l border-[#d4a373]/25 bg-[#261b12] px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-[#f2b363] hover:bg-[#342417]"
              title="Run AI retrieval or open investigation graph"
            >
              <Sparkles className="h-3 w-3" />
              AI Search
            </button>
          </div>
        </div>

        {/* Zone 3: Primary Action */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#a82424] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow transition hover:bg-[#c23131]"
          >
            <Plus className="h-3.5 w-3.5" />
            Store Note
          </button>
        </div>
      </header>

      {/* Search & Cross-Course Linker Drawer */}
      {showGraphPanel && (
        <SearchAndLinkerPanel
          vault={vault}
          query={searchQuery}
          courseFilter={courseFilter}
          searchHits={searchHits}
          discoveredLinks={discoveredLinks}
          aiAnswer={aiAnswer}
          aiError={aiError}
          aiBusy={aiBusy}
          onClose={() => setShowGraphPanel(false)}
          onRunAiQuery={() => void handleRunAiQuery()}
          onRunAiBridgeDiscovery={() => void handleRunAiBridgeDiscovery()}
          onApplyLocalCrossLinks={handleApplyLocalCrossLinks}
          onOpenHit={(hit: SearchHit) => handleOpenChapter(hit.bookId, hit.chapterId)}
          onFocusPin={focusPinOnBoard}
          onOpenChapter={handleOpenChapter}
        />
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Center Occlusion) */}
      <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-20 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="font-mono-code pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-t-sm border border-b-0 border-[#d4a373]/30 bg-[#14100d] px-3 py-1 text-[10.5px] text-[#cbb8a1] hover:text-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3 w-3" /> Show Controls (H)
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" /> Hide Controls (H)
            </>
          )}
        </button>

        {!dockCollapsed && (
          <nav
            aria-label="Room navigation and tools"
            className="pointer-events-auto flex max-w-[94vw] flex-wrap items-center justify-center gap-1.5 rounded-sm border border-[#d4a373]/35 bg-[#130f0c]/95 px-2.5 py-2 shadow-2xl"
          >
            {(
              [
                ['room', '1 Room'],
                ['board', '2 Case Board'],
                ['bookshelf', '3 Library'],
                ['desk', '4 Desk'],
              ] as Array<[CameraView, string]>
            ).map(([viewId, label]) => (
              <button
                key={viewId}
                type="button"
                onClick={() => switchCamera(viewId)}
                className={`font-mono-code shrink-0 rounded-sm border px-3 py-1.5 text-xs whitespace-nowrap transition ${
                  activeView === viewId
                    ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                    : 'border-[#d4a373]/25 bg-[#1b1510] text-[#dfd5c7] hover:border-[#e89e43]'
                }`}
              >
                {label}
              </button>
            ))}

            <span className="mx-1 hidden h-4 w-px bg-[#d4a373]/25 sm:inline-block" />

            <button
              type="button"
              onClick={() => setShowGraphPanel((s) => !s)}
              className={`font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs whitespace-nowrap transition ${
                showGraphPanel
                  ? 'border-[#d84545] bg-[#9b2323] text-white'
                  : 'border-[#d4a373]/25 bg-[#1b1510] text-[#dfd5c7] hover:border-[#e89e43]'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Course Links
            </button>

            <button
              type="button"
              onClick={() => setAudioOn(soundscape.toggleAmbient())}
              className="font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2.5 py-1.5 text-xs whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
              title="Toggle cabin rain ambience"
            >
              {audioOn ? <Volume2 className="h-3.5 w-3.5 text-[#e89e43]" /> : <VolumeX className="h-3.5 w-3.5" />}
              Audio
            </button>

            <button
              type="button"
              onClick={handleExportVault}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2.5 py-1.5 text-xs whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
              title="Export Mind Place archive JSON"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>

            <button
              type="button"
              onClick={handleResetVault}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2.5 py-1.5 text-xs whitespace-nowrap text-[#cbb8a1] hover:border-[#e89e43] hover:text-white"
              title="Restore default CCNA / MTCNA / MCSA / Linux+ seed archive"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </nav>
        )}
      </div>

      {/* Book Dossier & Interactive Lab Modal */}
      {openBook && (
        <BookReaderModal
          book={openBook}
          initialChapterId={openChapterId}
          vault={vault}
          onClose={() => setOpenBookId(null)}
          onSelectChapterRef={handleOpenChapter}
          onPinChapter={handlePinChapter}
          onSaveChapter={(bookId, updated) => {
            setVault((prev) => ({
              ...prev,
              books: prev.books.map((b) =>
                b.id === bookId
                  ? {
                      ...b,
                      chapters: b.chapters.map((c) => (c.id === updated.id ? updated : c)),
                    }
                  : b
              ),
            }));
            showToast('Chapter saved to archive.');
          }}
          onAddChapter={(bookId, newChap) => {
            setVault((prev) => ({
              ...prev,
              books: prev.books.map((b) =>
                b.id === bookId ? { ...b, chapters: [...b.chapters, newChap] } : b
              ),
            }));
          }}
          onDeleteChapter={(bookId, chapterId) => {
            setVault((prev) => ({
              ...prev,
              books: prev.books.map((b) =>
                b.id === bookId
                  ? { ...b, chapters: b.chapters.filter((c) => c.id !== chapterId) }
                  : b
              ),
              pins: prev.pins.filter((p) => p.chapterId !== chapterId),
            }));
            showToast('Chapter removed.');
          }}
          onFocusPin={focusPinOnBoard}
        />
      )}

      {/* Case Board Pin Dossier Drawer */}
      {selectedPin && (
        <PinDossierDrawer
          pin={selectedPin}
          vault={vault}
          onClose={() => setSelectedPinId(null)}
          onOpenChapter={handleOpenChapter}
          onFocusPin={focusPinOnBoard}
          onUpdatePin={(updated) => {
            setVault((prev) => ({
              ...prev,
              pins: prev.pins.map((p) => (p.id === updated.id ? updated : p)),
            }));
          }}
          onDeletePin={(pinId) => {
            setVault((prev) => ({
              ...prev,
              pins: prev.pins
                .filter((p) => p.id !== pinId)
                .map((p) => ({
                  ...p,
                  links: p.links.filter((l) => l.targetPinId !== pinId),
                })),
            }));
            setSelectedPinId(null);
            showToast('Card removed from Case Board.');
          }}
          onAddThread={(sourceId, targetId, reason) => {
            setVault((prev) => ({
              ...prev,
              pins: prev.pins.map((p) =>
                p.id === sourceId
                  ? {
                      ...p,
                      links: [...p.links, { targetPinId: targetId, reason, strength: 0.9 }],
                    }
                  : p
              ),
            }));
            soundscape.playSfx('thread');
            showToast('Red thread connected.');
          }}
          onRemoveThread={(sourceId, targetId) => {
            setVault((prev) => ({
              ...prev,
              pins: prev.pins.map((p) =>
                p.id === sourceId
                  ? { ...p, links: p.links.filter((l) => l.targetPinId !== targetId) }
                  : p
              ),
            }));
          }}
        />
      )}

      {/* Create Note / Volume Modal */}
      {showCreateModal && (
        <CreateEntryModal
          vault={vault}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateEntry}
        />
      )}
    </div>
  );
}
