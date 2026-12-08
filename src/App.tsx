import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  Languages,
  Library,
  Link2,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  StickyNote,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BookReaderModal } from './components/BookReaderModal';
import { CreateEntryModal, type CreateNotePayload } from './components/CreateEntryModal';
import { FilingCabinetModal } from './components/FilingCabinetModal';
import { LibraryCatalogModal } from './components/LibraryCatalogModal';
import { PinDossierDrawer } from './components/PinDossierDrawer';
import { ProfilingDeskModal } from './components/ProfilingDeskModal';
import { SearchAndLinkerPanel } from './components/SearchAndLinkerPanel';
import { TasksBoardModal } from './components/TasksBoardModal';
import { type LockModalMode, VaultLockModal } from './components/VaultLockModal';
import { MIND_PLACE_SEED } from './data/seedVault';
import {
  applyDiscoveredLinksToPins,
  discoverCrossCourseLinks,
  findNonOverlappingPinPosition,
  normalizeCourseCode,
  sanitizeVault,
  searchUnifiedVault,
} from './engine/knowledgeGraph';
import {
  runCourseBridgeDiscoveryWithFallback,
  runSemanticQueryWithFallback,
} from './engine/localFallbackAi';
import {
  localizeBook,
  localizeCabinetRecord,
  localizePin,
  localizeTask,
} from './i18n/seedTranslationsFa';
import { t } from './i18n/translations';
import { type HoverInfo, MindPlaceEngine } from './scene/MindPlaceEngine';
import { soundscape } from './scene/soundscape';
import type {
  AppLang,
  BoardPin,
  BoardTask,
  CabinetDrawerId,
  CabinetRecord,
  CameraView,
  CourseBook,
  DiscoveredLink,
  MindPlaceVault,
  NoteChapter,
  SearchHit,
  VaultSecurity,
} from './types/mindplace';

const STORAGE_KEY = 'mind_place_vault_v2';
const LANG_STORAGE_KEY = 'mind_place_lang_v1';

function loadInitialVault(): MindPlaceVault {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return MIND_PLACE_SEED;
    return sanitizeVault(JSON.parse(raw), MIND_PLACE_SEED);
  } catch {
    return MIND_PLACE_SEED;
  }
}

function loadInitialLang(): AppLang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'fa' ? 'fa' : 'en';
  } catch {
    return 'en';
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MindPlaceEngine | null>(null);

  const [lang, setLang] = useState<AppLang>(loadInitialLang);
  const ui = t(lang);

  const [vault, setVault] = useState<MindPlaceVault>(loadInitialVault);
  const [activeView, setActiveView] = useState<CameraView>('room');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  // Ephemeral session lock state (kept strictly in React memory; never written to localStorage)
  const [sessionUnlocked, setSessionUnlocked] = useState(false);
  const [lockModalMode, setLockModalMode] = useState<LockModalMode | null>(null);
  const [pendingAfterUnlock, setPendingAfterUnlock] = useState<'cabinet' | 'misc' | null>(null);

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
  const [createDefaults, setCreateDefaults] = useState<{
    mode: 'note' | 'book';
    courseCode: string;
  }>({ mode: 'note', courseCode: 'CCNA' });
  const [showCabinetModal, setShowCabinetModal] = useState(false);
  const [cabinetInitialDrawer, setCabinetInitialDrawer] = useState<CabinetDrawerId | 'ALL'>('ALL');
  const [activeShelfIdx, setActiveShelfIdx] = useState<number | null>(null);
  const [activeDrawerId, setActiveDrawerId] = useState<CabinetDrawerId | null>(null);
  const [showLibraryModal, setShowLibraryModal] = useState(false);
  const [showTasksModal, setShowTasksModal] = useState(false);
  const [showProfilingModal, setShowProfilingModal] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const hasPasscode = Boolean(vault.security?.hashHex);
  const isCabinetLocked = Boolean(vault.security?.lockCabinet && !sessionUnlocked);
  const isMiscLocked = Boolean(vault.security?.lockMisc && !sessionUnlocked);

  // Localized view of vault for 3D scene cards/clipboard, search, and read-only views
  const displayVault: MindPlaceVault = useMemo(
    () => ({
      ...vault,
      books: vault.books.map((b) => localizeBook(b, lang)),
      pins: vault.pins.map((p) => localizePin(p, lang)),
      cabinetRecords: vault.cabinetRecords.map((r) => localizeCabinetRecord(r, lang)),
      tasks: vault.tasks.map((tsk) => localizeTask(tsk, lang)),
    }),
    [vault, lang]
  );

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const timer = window.setTimeout(() => setToastText(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastText]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // Ignore quota issues
    }
  }, [vault]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage issues
    }
  }, [lang]);

  const switchCamera = useCallback((view: CameraView) => {
    setActiveView(view);
    engineRef.current?.switchView(view);
  }, []);

  const openBookSafely = useCallback(
    (book: CourseBook, preferredChapterId?: string | null) => {
      if (normalizeCourseCode(book.courseCode) === 'MISC' && isMiscLocked) {
        setPendingAfterUnlock('misc');
        setLockModalMode('unlock');
        return;
      }
      setSelectedPinId(null);
      setOpenBookId(book.id);
      setOpenChapterId(preferredChapterId || book.chapters[0]?.id || null);
    },
    [isMiscLocked]
  );

  const openMiscNotesBook = useCallback(() => {
    const miscBook =
      vault.books.find((b) => normalizeCourseCode(b.courseCode) === 'MISC') || null;
    if (miscBook) {
      openBookSafely(miscBook);
    } else {
      setCreateDefaults({ mode: 'note', courseCode: 'MISC' });
      setShowCreateModal(true);
    }
  }, [vault.books, openBookSafely]);

  const openFilingCabinetSafely = useCallback(
    (drawerId?: CabinetDrawerId) => {
      setOpenBookId(null);
      setSelectedPinId(null);
      setCabinetInitialDrawer(drawerId ?? 'ALL');
      if (isCabinetLocked) {
        setPendingAfterUnlock('cabinet');
        setLockModalMode('unlock');
        return;
      }
      if (drawerId) {
        engineRef.current?.focusCabinetDrawer(drawerId);
      } else {
        switchCamera('cabinet');
      }
      setShowCabinetModal(true);
    },
    [isCabinetLocked, switchCamera]
  );

  // Refs for stable Three.js callbacks so HUD updates never remount WebGL
  const onSelectBookRef = useRef<(book: CourseBook) => void>(() => {});
  const onSelectPinRef = useRef<(pin: BoardPin) => void>(() => {});
  const onSelectCabinetRef = useRef<(drawerId?: CabinetDrawerId) => void>(() => {});
  const onSelectTasksRef = useRef<() => void>(() => {});
  const onSelectDeskRef = useRef<() => void>(() => {});
  const onSelectShelfRef = useRef<(shelfIdx: number | null) => void>(() => {});
  const onSelectDrawerRef = useRef<(drawerId: CabinetDrawerId | null) => void>(() => {});
  const onViewChangedRef = useRef<(view: CameraView) => void>(() => {});

  const onMovePinRef = useRef((pinId: string, posX: number, posY: number) => {
    setVault((prev) => ({
      ...prev,
      pins: prev.pins.map((p) => (p.id === pinId ? { ...p, posX, posY } : p)),
    }));
  });

  useEffect(() => {
    onSelectBookRef.current = (book: CourseBook) => openBookSafely(book);
    onSelectPinRef.current = (pin: BoardPin) => {
      setOpenBookId(null);
      setSelectedPinId(pin.id);
    };
    onSelectCabinetRef.current = (drawerId?: CabinetDrawerId) => openFilingCabinetSafely(drawerId);
    onSelectTasksRef.current = () => {
      setOpenBookId(null);
      setSelectedPinId(null);
      setShowTasksModal(true);
    };
    onSelectDeskRef.current = () => {
      switchCamera('desk');
      setShowProfilingModal(true);
    };
    onSelectShelfRef.current = (shelfIdx: number | null) => {
      setActiveShelfIdx(shelfIdx);
    };
    onSelectDrawerRef.current = (drawerId: CabinetDrawerId | null) => {
      setActiveDrawerId(drawerId);
    };
    onViewChangedRef.current = (view: CameraView) => {
      setActiveView(view);
    };
  }, [openBookSafely, openFilingCabinetSafely, switchCamera]);

  const onHoverItemRef = useRef((info: HoverInfo | null) => {
    setHoverInfo(info);
  });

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
        onSelectCabinet: (drawerId) => onSelectCabinetRef.current(drawerId),
        onSelectTasks: () => onSelectTasksRef.current(),
        onSelectDesk: () => onSelectDeskRef.current(),
        onSelectShelf: (shelfIdx) => onSelectShelfRef.current(shelfIdx),
        onSelectDrawer: (drawerId) => onSelectDrawerRef.current(drawerId),
        onViewChanged: (view) => onViewChangedRef.current(view),
        onMovePin: (pinId, x, y) => onMovePinRef.current(pinId, x, y),
        onHoverItem: (info) => onHoverItemRef.current(info),
      },
      {
        books: displayVault.books,
        pins: displayVault.pins,
        tasks: displayVault.tasks,
        lang,
      }
    );
    engineRef.current = engine;
    didMountSyncRef.current = false;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync subsequent vault & language updates to 3D scene
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (!didMountSyncRef.current) {
      didMountSyncRef.current = true;
      return;
    }
    engine.setBooks(displayVault.books);
    engine.setPins(displayVault.pins);
    engine.setTasks(displayVault.tasks, lang);
  }, [displayVault, lang]);

  const availableCourses = useMemo(
    () => Array.from(new Set(vault.books.map((b) => normalizeCourseCode(b.courseCode)))),
    [vault.books]
  );

  // Unified bilingual search across both raw English vault & localized Persian vault
  const searchHits = useMemo(() => {
    const opts = {
      courseFilter,
      includeCabinet: !isCabinetLocked,
      includeMisc: !isMiscLocked,
    };
    const localizedHits = searchUnifiedVault(displayVault, searchQuery, opts);
    if (lang === 'en') return localizedHits;

    const rawHits = searchUnifiedVault(vault, searchQuery, opts);
    const merged = new Map<string, SearchHit>();
    for (const hit of localizedHits) {
      merged.set(`${hit.kind || 'chapter'}:${hit.chapterId}`, hit);
    }
    for (const hit of rawHits) {
      const key = `${hit.kind || 'chapter'}:${hit.chapterId}`;
      if (!merged.has(key)) {
        merged.set(key, hit);
      }
    }
    return Array.from(merged.values()).sort((a, b) => b.score - a.score);
  }, [displayVault, vault, lang, searchQuery, courseFilter, isCabinetLocked, isMiscLocked]);

  const discoveredLinks = useMemo(
    () => discoverCrossCourseLinks(displayVault, 2),
    [displayVault]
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
    const bookIds = Array.from(
      new Set(
        searchHits
          .filter((h) => (h.kind || 'chapter') === 'chapter')
          .map((h) => h.bookId)
      )
    );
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
        setShowCabinetModal(false);
        setShowLibraryModal(false);
        setShowTasksModal(false);
        setShowProfilingModal(false);
        setLockModalMode(null);
        setShowGraphPanel(false);
        return;
      }
      if (inInput) return;

      if (e.key === '1') switchCamera('room');
      else if (e.key === '2') switchCamera('board');
      else if (e.key === '3') switchCamera('bookshelf');
      else if (e.key === '4') switchCamera('desk');
      else if (e.key === '5') switchCamera('cabinet');
      else if (e.key.toLowerCase() === 'h') setDockCollapsed((c) => !c);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [switchCamera]);

  const focusPinOnBoard = (pin: BoardPin) => {
    setActiveView('board');
    engineRef.current?.focusPin(pin.id);
    setSelectedPinId(pin.id);
  };

  const handleOpenChapter = (bookId: string, chapterId: string) => {
    const book = vault.books.find((b) => b.id === bookId);
    if (book) {
      openBookSafely(book, chapterId);
      return;
    }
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
      const chapters = displayVault.books
        .filter((b) => !(isMiscLocked && normalizeCourseCode(b.courseCode) === 'MISC'))
        .flatMap((b) =>
          b.chapters.map((c) => ({
            bookId: b.id,
            courseCode: b.courseCode,
            chapterId: c.id,
            title: c.title,
            summary: c.summary,
            tags: c.tags,
          }))
        );
      const data = await runSemanticQueryWithFallback(searchQuery, chapters);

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
      lang === 'fa'
        ? `${result.addedThreads} نخ قرمز و ${result.addedPins} کارت به تابلوی شواهد اضافه شد.`
        : result.addedThreads > 0 || result.addedPins > 0
        ? `Linked ${result.addedThreads} cross-course thread(s) and pinned ${result.addedPins} card(s).`
        : 'All discovered cross-course concepts are already woven onto the Case Board.'
    );
  };

  const handleRunAiBridgeDiscovery = async () => {
    setAiBusy(true);
    setAiError(null);
    try {
      const chapters = displayVault.books.flatMap((b) =>
        b.chapters.map((c) => ({
          bookId: b.id,
          courseCode: b.courseCode,
          chapterId: c.id,
          title: c.title,
          summary: c.summary,
          tags: c.tags,
        }))
      );
      const data = await runCourseBridgeDiscoveryWithFallback(chapters);

      const chapterLookup = new Map<string, { book: CourseBook; chapter: NoteChapter }>();
      for (const b of displayVault.books) {
        for (const c of b.chapters) {
          chapterLookup.set(c.id, { book: b, chapter: c });
        }
      }

      const aiLinks: DiscoveredLink[] = (Array.isArray(data.bridges) ? data.bridges : [])
        .map((br): DiscoveredLink | null => {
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
          };
        })
        .filter((x): x is DiscoveredLink => x !== null);

      const applied = applyDiscoveredLinksToPins(vault, aiLinks, 8);
      setVault(applied.vault);
      soundscape.playSfx('thread');
      setActiveView('board');
      engineRef.current?.switchView('board');
      setAiAnswer(
        lang === 'fa'
          ? `هوش مصنوعی ${aiLinks.length} پیوند جدید بین دوره‌ها کشف و ${applied.addedThreads} نخ قرمز متصل کرد.`
          : `AI discovered ${aiLinks.length} semantic cross-course bridges and wove ${applied.addedThreads} new red thread(s).`
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to discover AI bridges.');
    } finally {
      setAiBusy(false);
    }
  };

  const handlePinChapter = (book: CourseBook, chapter: NoteChapter) => {
    if (vault.pins.some((p) => p.chapterId === chapter.id)) {
      showToast(
        lang === 'fa'
          ? 'این موضوع قبلاً روی تابلوی شواهد پین شده است.'
          : 'This topic is already pinned on the Case Board.'
      );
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
    showToast(
      lang === 'fa'
        ? `«${newPin.title}» روی تابلو پین شد.`
        : `Pinned "${newPin.title}" to the Case Board.`
    );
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
    showToast(
      lang === 'fa'
        ? `موضوع «${payload.chapterTitle}» در ${payload.courseCode} ذخیره شد.`
        : `Stored "${payload.chapterTitle}" in ${payload.courseCode}.`
    );
  };

  const handleAddTask = (payload: {
    title: string;
    courseCode: string;
    priority: 'normal' | 'high';
  }) => {
    const newTask: BoardTask = {
      id: `task_${Date.now()}`,
      title: payload.title,
      done: false,
      priority: payload.priority,
      courseCode: normalizeCourseCode(payload.courseCode),
      createdAt: new Date().toISOString(),
    };
    setVault((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    soundscape.playSfx('paper');
    showToast(
      lang === 'fa'
        ? `تسک روی تابلوی ذهن ثبت شد.`
        : `Added task "${newTask.title}" to Case Board.`
    );
  };

  const handleToggleTask = (taskId: string) => {
    setVault((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tsk) =>
        tsk.id === taskId ? { ...tsk, done: !tsk.done } : tsk
      ),
    }));
    soundscape.playSfx('pin');
  };

  const handleDeleteTask = (taskId: string) => {
    setVault((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((tsk) => tsk.id !== taskId),
    }));
  };

  const handleSaveSecurity = (next: VaultSecurity | null) => {
    setVault((prev) => ({ ...prev, security: next }));
    setSessionUnlocked(Boolean(next));
    showToast(
      next
        ? lang === 'fa'
          ? 'رمز عبور کمد پرونده‌ها ذخیره شد.'
          : 'Vault passcode protection saved.'
        : lang === 'fa'
        ? 'قفل رمز عبور کمد برداشته شد.'
        : 'Cabinet passcode protection disabled.'
    );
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
    showToast(lang === 'fa' ? 'فایل پشتیبان JSON دانلود شد.' : 'Mind Place archive exported.');
  };

  const handleResetVault = () => {
    setVault(MIND_PLACE_SEED);
    setSessionUnlocked(false);
    setSearchQuery('');
    setCourseFilter('ALL');
    setAiAnswer(null);
    setAiError(null);
    showToast(
      lang === 'fa'
        ? 'بایگانی به حالت پیش‌فرض بازیابی شد.'
        : 'Mind Place archive restored to default seed curriculum.'
    );
  };

  const openBook = openBookId
    ? vault.books.find((b) => b.id === openBookId) || null
    : null;
  const selectedPin = selectedPinId
    ? vault.pins.find((p) => p.id === selectedPinId) || null
    : null;

  const totalChapters = vault.books.reduce((acc, b) => acc + b.chapters.length, 0);
  const doneTasksCount = vault.tasks.filter((tsk) => tsk.done).length;
  const anyOverlayOpen = Boolean(
    openBook ||
      selectedPin ||
      showCabinetModal ||
      showLibraryModal ||
      showTasksModal ||
      showProfilingModal ||
      lockModalMode
  );

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#080605] select-none">
      {/* Dedicated Isolated WebGL Container (Always LTR) */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 z-0 h-full w-full"
        aria-label="Alan Wake 2 Mind Place 3D Room Viewport"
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
          dir={lang === 'fa' ? 'rtl' : 'ltr'}
          role="status"
          className="font-mono-code pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-sm border border-[#e89e43]/70 bg-[#17110d] px-4 py-2 text-xs text-[#f8ead7] shadow-xl"
        >
          {toastText}
        </div>
      )}

      {/* Top Navigation & Retrieval Bar */}
      <header
        dir={lang === 'fa' ? 'rtl' : 'ltr'}
        className="pointer-events-none fixed top-0 right-0 left-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-[#070504]/95 via-[#070504]/70 to-transparent px-4 py-3 md:px-6"
      >
        {/* Zone 1: Brand Mark & Attribution */}
        <div className="pointer-events-auto min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <h1 className="font-display text-xl font-bold tracking-wide text-[#fff4e2] leading-none md:text-2xl">
              {ui.appTitle}
            </h1>
            <span className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#18120d] px-1.5 py-0.5 text-[10px] font-medium text-[#e89e43]">
              {ui.byAuthor}
            </span>
          </div>
          <p className="font-mono-code mt-1 text-[11px] text-[#baa68e]">
            {vault.books.length} {ui.statsCourses} · {totalChapters} {ui.statsNotes} ·{' '}
            {vault.pins.length} {ui.statsCards} · {vault.cabinetRecords.length}{' '}
            {ui.statsCabinet} · {doneTasksCount}/{vault.tasks.length} {ui.statsTasks}
          </p>
        </div>

        {/* Zone 2: Interactive Search & Course Filter */}
        <div className="pointer-events-auto flex min-w-0 flex-1 items-center justify-center md:max-w-lg">
          <div className="flex w-full items-center overflow-hidden rounded-sm border border-[#d4a373]/35 bg-[#15100c]">
            <Search className="mx-2.5 h-3.5 w-3.5 shrink-0 text-[#c99655]" />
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
              placeholder={ui.searchPlaceholder}
              className="w-full bg-transparent px-1 py-1.5 text-xs text-[#f7ede0] outline-none placeholder:text-[#847260]"
            />
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                if (e.target.value !== 'ALL') setShowGraphPanel(true);
              }}
              aria-label={ui.allCourses}
              className="font-mono-code shrink-0 border-s border-[#d4a373]/25 bg-[#1c1510] px-2 py-1.5 text-[11px] text-[#e8d9c5] outline-none"
            >
              <option value="ALL">{ui.allCourses}</option>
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
              className="font-mono-code inline-flex shrink-0 items-center gap-1 border-s border-[#d4a373]/25 bg-[#261b12] px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap text-[#f2b363] hover:bg-[#342417]"
            >
              <Sparkles className="h-3 w-3" />
              {ui.aiSearch}
            </button>
          </div>
        </div>

        {/* Zone 3: Language Toggle + Misc Notes + Primary Store Action */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'en' ? 'fa' : 'en'))}
            aria-label="Toggle English / Persian language"
            className="font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#d4a373]/45 bg-[#1b140f] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#f5be72] transition hover:border-[#e89e43] hover:bg-[#261c14]"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === 'en' ? 'فارسی / FA' : 'EN / انگلیسی'}
          </button>

          <button
            type="button"
            onClick={openMiscNotesBook}
            className="font-mono-code hidden shrink-0 items-center gap-1.5 rounded-sm border border-[#d4a373]/35 bg-[#1b140f] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-[#dfd5c7] transition hover:border-[#e89e43] sm:inline-flex"
          >
            <StickyNote className="h-3.5 w-3.5 text-[#e89e43]" />
            {ui.miscNotes}
          </button>

          <button
            type="button"
            onClick={() => {
              setCreateDefaults({ mode: 'note', courseCode: 'CCNA' });
              setShowCreateModal(true);
            }}
            className="font-mono-code inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#a82424] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow transition hover:bg-[#c23131]"
          >
            <Plus className="h-3.5 w-3.5" />
            {ui.storeNote}
          </button>
        </div>
      </header>

      {/* Search & Cross-Course Linker Drawer */}
      {showGraphPanel && (
        <SearchAndLinkerPanel
          lang={lang}
          vault={displayVault}
          query={searchQuery}
          courseFilter={courseFilter}
          searchHits={searchHits}
          discoveredLinks={discoveredLinks}
          isCabinetLocked={isCabinetLocked}
          aiAnswer={aiAnswer}
          aiError={aiError}
          aiBusy={aiBusy}
          onClose={() => setShowGraphPanel(false)}
          onRunAiQuery={() => void handleRunAiQuery()}
          onRunAiBridgeDiscovery={() => void handleRunAiBridgeDiscovery()}
          onApplyLocalCrossLinks={handleApplyLocalCrossLinks}
          onOpenHit={(hit: SearchHit) => handleOpenChapter(hit.bookId, hit.chapterId)}
          onOpenCabinet={openFilingCabinetSafely}
          onOpenTasks={() => setShowTasksModal(true)}
          onFocusPin={focusPinOnBoard}
          onOpenChapter={handleOpenChapter}
        />
      )}

      {/* 3D Hover Inspection Strip */}
      {hoverInfo && !anyOverlayOpen && (
        <div
          dir="auto"
          className={`pointer-events-none fixed left-1/2 z-20 -translate-x-1/2 rounded-sm border border-[#e89e43]/60 bg-[#14100c] px-4 py-2 text-center shadow-2xl ${
            activeView === 'bookshelf' || activeView === 'cabinet' ? 'bottom-36' : 'bottom-28'
          }`}
        >
          <div className="font-mono-code text-[10px] font-semibold tracking-wider text-[#e89e43] uppercase">
            {hoverInfo.subtitle}
          </div>
          <div className="text-xs font-semibold text-[#fff4e2]">{hoverInfo.title}</div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Center Occlusion) */}
      <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-20 flex flex-col items-center px-3">
        {activeView === 'bookshelf' && !anyOverlayOpen && (
          <div
            dir={lang === 'fa' ? 'rtl' : 'ltr'}
            className="pointer-events-auto mb-1.5 flex flex-wrap items-center justify-center gap-1 rounded-sm border border-[#d4a373]/35 bg-[#14100d]/95 px-2.5 py-1 shadow-xl"
          >
            {(
              [
                [0, ui.shelf1Btn],
                [1, ui.shelf2Btn],
                [2, ui.shelf3Btn],
                [3, ui.shelf4Btn],
              ] as Array<[number, string]>
            ).map(([idx, label]) => (
              <button
                key={idx}
                type="button"
                onClick={() => engineRef.current?.focusShelfByIndex(idx)}
                className={`font-mono-code rounded-sm border px-2 py-0.5 text-[11px] transition ${
                  activeShelfIdx === idx
                    ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                    : 'border-[#d4a373]/25 bg-[#1d1611] text-[#f4d79b] hover:border-[#e89e43]'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => engineRef.current?.focusShelfLevel('all')}
              className={`font-mono-code rounded-sm border px-2 py-0.5 text-[11px] transition ${
                activeShelfIdx === null
                  ? 'border-[#e89e43] bg-[#2e2115] font-semibold text-[#fff1d6]'
                  : 'border-[#d4a373]/25 bg-[#1d1611] text-[#dfd5c7] hover:border-[#e89e43]'
              }`}
            >
              {ui.viewLibrary}
            </button>
          </div>
        )}

        {activeView === 'cabinet' && !anyOverlayOpen && (
          <div
            dir={lang === 'fa' ? 'rtl' : 'ltr'}
            className="pointer-events-auto mb-1.5 flex flex-wrap items-center justify-center gap-1 rounded-sm border border-[#d4a373]/35 bg-[#14100d]/95 px-2.5 py-1 shadow-xl"
          >
            {(
              [
                ['credentials', ui.drawer1Short],
                ['topologies', ui.drawer2Short],
                ['configs', ui.drawer3Short],
                ['classified', ui.drawer4Short],
              ] as Array<[CabinetDrawerId, string]>
            ).map(([dId, label]) => (
              <button
                key={dId}
                type="button"
                onClick={() => engineRef.current?.focusCabinetDrawer(dId)}
                className={`font-mono-code rounded-sm border px-2 py-0.5 text-[11px] transition ${
                  activeDrawerId === dId
                    ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                    : 'border-[#d4a373]/25 bg-[#1d1611] text-[#f4d79b] hover:border-[#e89e43]'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => switchCamera('cabinet')}
              className={`font-mono-code rounded-sm border px-2 py-0.5 text-[11px] transition ${
                activeDrawerId === null
                  ? 'border-[#e89e43] bg-[#2e2115] font-semibold text-[#fff1d6]'
                  : 'border-[#d4a373]/25 bg-[#1d1611] text-[#dfd5c7] hover:border-[#e89e43]'
              }`}
            >
              {ui.cabinetOverviewBtn}
            </button>
            <button
              type="button"
              onClick={() => openFilingCabinetSafely(activeDrawerId ?? undefined)}
              className="font-mono-code rounded-sm border border-[#d84545] bg-[#9b2323] px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-[#b82b2b]"
            >
              {ui.openSelectedDrawer}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="font-mono-code pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-t-sm border border-b-0 border-[#d4a373]/30 bg-[#14100d] px-3 py-1 text-[10.5px] text-[#cbb8a1] hover:text-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3 w-3" /> {ui.showControls}
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" /> {ui.hideControls}
            </>
          )}
        </button>

        {!dockCollapsed && (
          <nav
            dir={lang === 'fa' ? 'rtl' : 'ltr'}
            aria-label="Room navigation and tools"
            className="pointer-events-auto flex max-w-[98vw] flex-wrap items-center justify-center gap-1 rounded-sm border border-[#d4a373]/35 bg-[#130f0c]/95 px-2 py-1.5 shadow-2xl"
          >
            {(
              [
                ['room', ui.viewRoom],
                ['board', ui.viewBoard],
                ['bookshelf', ui.viewLibrary],
                ['desk', ui.viewDesk],
                ['cabinet', ui.viewCabinet],
              ] as Array<[CameraView, string]>
            ).map(([viewId, label]) => (
              <button
                key={viewId}
                type="button"
                onClick={() => switchCamera(viewId)}
                className={`font-mono-code shrink-0 rounded-sm border px-2 py-1 text-[11.5px] whitespace-nowrap transition ${
                  activeView === viewId
                    ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                    : 'border-[#d4a373]/25 bg-[#1b1510] text-[#dfd5c7] hover:border-[#e89e43]'
                }`}
              >
                {label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => engineRef.current?.zoomByStep('in')}
              className="font-mono-code inline-flex shrink-0 items-center rounded-sm border border-[#d4a373]/25 bg-[#1b1510] p-1 text-xs text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.zoomIn}
              aria-label={ui.zoomIn}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.zoomByStep('out')}
              className="font-mono-code inline-flex shrink-0 items-center rounded-sm border border-[#d4a373]/25 bg-[#1b1510] p-1 text-xs text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.zoomOut}
              aria-label={ui.zoomOut}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.turnCameraHorizontal(0.38)}
              className="font-mono-code inline-flex shrink-0 items-center rounded-sm border border-[#d4a373]/25 bg-[#1b1510] p-1 text-xs text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.camLeftBtn}
              aria-label={ui.camLeftBtn}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.turnCameraHorizontal(-0.38)}
              className="font-mono-code inline-flex shrink-0 items-center rounded-sm border border-[#d4a373]/25 bg-[#1b1510] p-1 text-xs text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.camRightBtn}
              aria-label={ui.camRightBtn}
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.elevateCamera(0.45)}
              className="font-mono-code inline-flex shrink-0 items-center rounded-sm border border-[#d4a373]/25 bg-[#1b1510] p-1 text-xs text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.camUpBtn}
              aria-label={ui.camUpBtn}
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.elevateCamera(-0.45)}
              className="font-mono-code inline-flex shrink-0 items-center rounded-sm border border-[#d4a373]/25 bg-[#1b1510] p-1 text-xs text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.camDownBtn}
              aria-label={ui.camDownBtn}
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>

            <span className="mx-0.5 hidden h-4 w-px bg-[#d4a373]/25 sm:inline-block" />

            <button
              type="button"
              onClick={() => setShowTasksModal(true)}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2 py-1 text-[11.5px] whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
            >
              <CheckSquare className="h-3.5 w-3.5 text-emerald-400" />
              {ui.tasksBtn} ({doneTasksCount}/{vault.tasks.length})
            </button>

            <button
              type="button"
              onClick={() => {
                switchCamera('desk');
                setShowProfilingModal(true);
              }}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2 py-1 text-[11.5px] whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
            >
              <Compass className="h-3.5 w-3.5 text-[#e89e43]" />
              {ui.profilingBtn}
            </button>

            <button
              type="button"
              onClick={() => setShowLibraryModal(true)}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2 py-1 text-[11.5px] whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
            >
              <Library className="h-3.5 w-3.5 text-[#e89e43]" />
              {ui.catalogBtn}
            </button>

            <button
              type="button"
              onClick={() => openFilingCabinetSafely(activeDrawerId ?? undefined)}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2 py-1 text-[11.5px] whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
            >
              {isCabinetLocked ? (
                <Lock className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Archive className="h-3.5 w-3.5 text-[#e89e43]" />
              )}
              {ui.cabinetBtn}
            </button>

            <button
              type="button"
              onClick={() => setShowGraphPanel((s) => !s)}
              className={`font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border px-2 py-1 text-[11.5px] whitespace-nowrap transition ${
                showGraphPanel
                  ? 'border-[#d84545] bg-[#9b2323] text-white'
                  : 'border-[#d4a373]/25 bg-[#1b1510] text-[#dfd5c7] hover:border-[#e89e43]'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              {ui.courseLinksBtn}
            </button>

            <button
              type="button"
              onClick={() => setAudioOn(soundscape.toggleAmbient())}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2 py-1 text-[11.5px] whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.audioBtn}
            >
              {audioOn ? (
                <Volume2 className="h-3.5 w-3.5 text-[#e89e43]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              {ui.audioBtn}
            </button>

            <button
              type="button"
              onClick={handleExportVault}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] px-2 py-1 text-[11.5px] whitespace-nowrap text-[#dfd5c7] hover:border-[#e89e43]"
              title={ui.exportBtn}
            >
              <Download className="h-3.5 w-3.5" />
              {ui.exportBtn}
            </button>

            <button
              type="button"
              onClick={handleResetVault}
              className="font-mono-code inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#1b1510] p-1.5 text-xs whitespace-nowrap text-[#cbb8a1] hover:border-[#e89e43] hover:text-white"
              title={ui.resetBtnTitle}
              aria-label={ui.resetBtnTitle}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </nav>
        )}
      </div>

      {/* Book Dossier & Interactive Lab Modal */}
      {openBook && (
        <BookReaderModal
          lang={lang}
          book={openBook}
          initialChapterId={openChapterId}
          vault={displayVault}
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
            showToast(lang === 'fa' ? 'یادداشت ذخیره شد.' : 'Topic saved to archive.');
          }}
          onAddChapter={(bookId, newChap) => {
            setVault((prev) => ({
              ...prev,
              books: prev.books.map((b) =>
                b.id === bookId ? { ...b, chapters: [...b.chapters, newChap] } : b
              ),
            }));
            showToast(
              lang === 'fa'
                ? `موضوع «${newChap.title}» به کتاب اضافه شد.`
                : `Added topic "${newChap.title}" to book.`
            );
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
            showToast(lang === 'fa' ? 'موضوع حذف شد.' : 'Topic removed.');
          }}
          onFocusPin={focusPinOnBoard}
        />
      )}

      {/* Case Board Pin Dossier Drawer */}
      {selectedPin && (
        <PinDossierDrawer
          lang={lang}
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
            showToast(lang === 'fa' ? 'کارت از تابلوی شواهد حذف شد.' : 'Card removed from Board.');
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
            showToast(lang === 'fa' ? 'نخ قرمز متصل شد.' : 'Red thread connected.');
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

      {/* Create Note / Topic / Volume Modal */}
      {showCreateModal && (
        <CreateEntryModal
          lang={lang}
          vault={vault}
          initialMode={createDefaults.mode}
          initialCourseCode={createDefaults.courseCode}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateEntry}
        />
      )}

      {/* Classified Filing Cabinet Modal */}
      {showCabinetModal && !isCabinetLocked && (
        <FilingCabinetModal
          lang={lang}
          vault={vault}
          hasPasscode={hasPasscode}
          initialDrawer={cabinetInitialDrawer}
          onLockNow={() => {
            setShowCabinetModal(false);
            setSessionUnlocked(false);
            showToast(lang === 'fa' ? 'کمد پرونده‌ها قفل شد.' : 'Filing Cabinet locked.');
          }}
          onOpenSecurityModal={() =>
            setLockModalMode(hasPasscode ? 'manage' : 'setup')
          }
          onClose={() => setShowCabinetModal(false)}
          onSaveRecord={(record: CabinetRecord) => {
            setVault((prev) => {
              const exists = prev.cabinetRecords.some((r) => r.id === record.id);
              const nextRecords = exists
                ? prev.cabinetRecords.map((r) => (r.id === record.id ? record : r))
                : [record, ...prev.cabinetRecords];
              return { ...prev, cabinetRecords: nextRecords };
            });
            soundscape.playSfx('paper');
            showToast(
              lang === 'fa'
                ? `پرونده «${record.title}» در کمد ذخیره شد.`
                : `Filed "${record.title}" in Cabinet [${record.drawer.toUpperCase()}].`
            );
          }}
          onDeleteRecord={(recordId: string) => {
            setVault((prev) => ({
              ...prev,
              cabinetRecords: prev.cabinetRecords.filter((r) => r.id !== recordId),
            }));
            showToast(lang === 'fa' ? 'پرونده از کمد حذف شد.' : 'Classified record deleted.');
          }}
        />
      )}

      {/* Vault Passcode Lock / Setup Modal */}
      {lockModalMode && (
        <VaultLockModal
          lang={lang}
          mode={lockModalMode}
          security={vault.security}
          onClose={() => {
            setLockModalMode(null);
            setPendingAfterUnlock(null);
          }}
          onUnlocked={() => {
            setSessionUnlocked(true);
            setLockModalMode(null);
            soundscape.playSfx('paper');
            if (pendingAfterUnlock === 'cabinet') {
              switchCamera('cabinet');
              setShowCabinetModal(true);
            } else if (pendingAfterUnlock === 'misc') {
              const misc = vault.books.find(
                (b) => normalizeCourseCode(b.courseCode) === 'MISC'
              );
              if (misc) {
                setSelectedPinId(null);
                setOpenBookId(misc.id);
                setOpenChapterId(misc.chapters[0]?.id || null);
              }
            }
            setPendingAfterUnlock(null);
            showToast(lang === 'fa' ? 'قفل کمد باز شد.' : 'Filing Cabinet unlocked.');
          }}
          onSaveSecurity={handleSaveSecurity}
        />
      )}

      {/* Library Catalog & Categories Modal */}
      {showLibraryModal && (
        <LibraryCatalogModal
          lang={lang}
          vault={vault}
          onClose={() => setShowLibraryModal(false)}
          onOpenBook={(book) => openBookSafely(book)}
          onUpdateBookMeta={(bookId, patch) => {
            setVault((prev) => ({
              ...prev,
              books: prev.books.map((b) => (b.id === bookId ? { ...b, ...patch } : b)),
            }));
            showToast(
              lang === 'fa' ? 'اطلاعات دسته‌بندی کتاب به‌روزرسانی شد.' : 'Library metadata updated.'
            );
          }}
          onCreateVolume={() => {
            setCreateDefaults({ mode: 'book', courseCode: '' });
            setShowCreateModal(true);
          }}
        />
      )}

      {/* Board Tasks & Study To-Do Checklist Modal */}
      {showTasksModal && (
        <TasksBoardModal
          lang={lang}
          tasks={vault.tasks}
          availableCourses={availableCourses}
          onClose={() => setShowTasksModal(false)}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
        />
      )}

      {/* Alan Wake 2 Profiling Desk & Focus Timer Modal */}
      {showProfilingModal && (
        <ProfilingDeskModal
          lang={lang}
          vault={displayVault}
          onClose={() => setShowProfilingModal(false)}
          onOpenChapter={handleOpenChapter}
          onCreateTaskFromProfile={(title, courseCode) => {
            handleAddTask({ title, courseCode, priority: 'high' });
          }}
        />
      )}
    </div>
  );
}
