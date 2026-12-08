import type {
  AppLang,
  BoardPin,
  BoardTask,
  CabinetDrawerId,
  CabinetRecord,
  CardStyle,
  CourseBook,
  DiscoveredLink,
  MindPlaceVault,
  NoteChapter,
  PinType,
  SearchHit,
  VaultSecurity,
} from '../types/mindplace';

const CONCEPT_ALIASES: Record<string, string> = {
  // Course codes & typos (including user's "mtcan")
  mtcan: 'mtcna',
  mtcna: 'mtcna',
  mikrotik: 'mtcna',
  routeros: 'routeros',
  ccna: 'ccna',
  cisco: 'ccna',
  mcsa: 'mcsa',
  windows: 'mcsa',
  linux: 'linux+',
  'linux+': 'linux+',
  xk0005: 'linux+',

  // Technical concepts (English + Persian)
  vlan: 'vlan',
  vlans: 'vlan',
  '802.1q': 'vlan',
  '8021q': 'vlan',
  trunk: 'trunking',
  trunking: 'trunking',
  pvid: 'vlan',
  'ویلن': 'vlan',
  'وی‌لن': 'vlan',
  'ترانک': 'trunking',

  ospf: 'ospf',
  lsa: 'ospf',
  spf: 'ospf',
  area0: 'ospf',
  routing: 'routing',
  route: 'routing',
  routes: 'routing',
  failover: 'failover',
  ecmp: 'routing',
  'مسیریابی': 'routing',
  'روتینگ': 'routing',

  firewall: 'firewall',
  iptables: 'firewall',
  nftables: 'firewall',
  netfilter: 'firewall',
  acl: 'acl',
  acls: 'acl',
  filtering: 'filtering',
  fasttrack: 'firewall',
  'فایروال': 'firewall',
  'دیواره': 'firewall',

  nat: 'nat',
  pat: 'nat',
  masquerade: 'nat',
  srcnat: 'nat',
  dstnat: 'nat',

  dhcp: 'dhcp',
  'helper-address': 'dhcp',
  dora: 'dhcp',
  dns: 'dns',
  srv: 'dns',
  nslookup: 'dns',
  'دی‌ان‌اس': 'dns',

  subnet: 'subnetting',
  subnetting: 'subnetting',
  vlsm: 'subnetting',
  cidr: 'cidr',
  ipv4: 'ipv4',
  'سابنت': 'subnetting',

  'active-directory': 'active-directory',
  activedirectory: 'active-directory',
  ad: 'active-directory',
  fsmo: 'active-directory',
  domain: 'active-directory',
  'اکتیو': 'active-directory',
  kerberos: 'kerberos',
  ldap: 'ldap',
  sssd: 'kerberos',
  realmd: 'kerberos',
  gpo: 'gpo',
  winrm: 'winrm',

  systemd: 'systemd',
  systemctl: 'systemd',
  journald: 'systemd',
  journalctl: 'systemd',
  daemon: 'systemd',
  kernel: 'kernel',
  modprobe: 'kernel',
  lsmod: 'kernel',
  sysctl: 'kernel',
  lvm: 'lvm',
  fstab: 'storage',
  storage: 'storage',
  ntfs: 'storage',
  smb: 'storage',
  raid: 'storage',
  permissions: 'permissions',
  suid: 'permissions',
  sgid: 'permissions',
  icacls: 'permissions',
  ssh: 'ssh',
  sshd: 'ssh',
  vpn: 'vpn',
  ipsec: 'vpn',
  wireguard: 'vpn',
  stp: 'stp',
  bridge: 'bridge',
  security: 'security',
  'امنیت': 'security',
  'شبکه': 'routing',
  'کرنل': 'kernel',
};

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'into',
  'your',
  'only',
  'both',
  'when',
  'then',
  'than',
  'also',
  'over',
  'across',
  'using',
  'used',
  'between',
  'der',
  'via',
  'all',
  'are',
  'not',
  'can',
  'use',
  'set',
  'show',
  'print',
  'get',
]);

export function normalizePersianChars(raw: string): string {
  return raw
    .replace(/\u064a/g, 'ی')
    .replace(/\u0643/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ');
}

export function normalizeToken(raw: string): string {
  const cleaned = normalizePersianChars(raw)
    .toLowerCase()
    .trim()
    .replace(/^[`'"()[\]{}<>.,:;!?/\\]+|[`'"()[\]{}<>.,:;!?/\\]+$/g, '');
  if (!cleaned) return '';
  return CONCEPT_ALIASES[cleaned] ?? cleaned;
}

export function tokenizeText(text: string): string[] {
  if (!text) return [];
  const rawTokens = normalizePersianChars(text)
    .toLowerCase()
    .replace(/([a-z])\/([a-z])/g, '$1 $2')
    .split(/[\s,;|()[\]{}<>"'`]+/)
    .map((t) => normalizeToken(t))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  return Array.from(new Set(rawTokens));
}

export function normalizeCourseCode(raw: string): string {
  const trimmed = normalizePersianChars(raw).trim().toUpperCase();
  if (!trimmed) return 'GENERAL';
  if (trimmed === 'FREE' || trimmed === 'آزاد' || trimmed === 'شخصی' || trimmed === 'PERSONAL') {
    return 'FREE';
  }
  if (trimmed === 'MTCAN' || trimmed === 'MIKROTIK') return 'MTCNA';
  if (trimmed === 'LINUX' || trimmed === 'XK0-005') return 'LINUX+';
  if (trimmed === 'متفرقه' || trimmed === 'MISCELLANEOUS') return 'MISC';
  return trimmed;
}

export function extractConcepts(text: string, explicitTags: string[] = []): string[] {
  const concepts = new Set<string>();
  const normalizedTags = explicitTags.map((t) => normalizeToken(t)).filter(Boolean);
  for (const tag of normalizedTags) {
    concepts.add(tag);
  }

  const lower = text.toLowerCase();
  if (lower.includes('active directory') || lower.includes('اکتیو دایرکتوری')) {
    concepts.add('active-directory');
  }
  if (lower.includes('802.1q')) {
    concepts.add('vlan');
    concepts.add('trunking');
  }
  if (lower.includes('ip helper-address')) {
    concepts.add('dhcp');
    concepts.add('routing');
  }

  for (const tok of tokenizeText(text)) {
    if (Object.values(CONCEPT_ALIASES).includes(tok)) {
      concepts.add(tok);
    }
  }

  return Array.from(concepts).sort();
}

export function searchVault(
  vault: MindPlaceVault,
  query: string,
  courseFilter?: string
): SearchHit[] {
  const trimmedQuery = query.trim();
  const filterNorm =
    courseFilter && courseFilter !== 'ALL' ? normalizeCourseCode(courseFilter) : null;

  const pinByChapter = new Map<string, BoardPin>();
  for (const pin of vault.pins) {
    if (!pinByChapter.has(pin.chapterId)) {
      pinByChapter.set(pin.chapterId, pin);
    }
  }

  const queryTokens = tokenizeText(trimmedQuery);
  const lowerQuery = normalizePersianChars(trimmedQuery).toLowerCase();

  const hits: SearchHit[] = [];

  for (const book of vault.books) {
    const bookCourse = normalizeCourseCode(book.courseCode);
    if (filterNorm && bookCourse !== filterNorm) continue;

    for (const chapter of book.chapters) {
      const pin = pinByChapter.get(chapter.id);
      const chapterConcepts = extractConcepts(
        `${book.courseCode} ${book.title} ${chapter.title} ${chapter.summary} ${chapter.content} ${chapter.commands.join(' ')}`,
        chapter.tags
      );

      if (!trimmedQuery) {
        hits.push({
          kind: 'chapter',
          bookId: book.id,
          courseCode: bookCourse,
          bookTitle: book.title,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
          summary: chapter.summary,
          pinId: pin?.id,
          score: 1,
          matchedConcepts: chapterConcepts.slice(0, 4),
          snippet: chapter.summary || chapter.content.slice(0, 140),
        });
        continue;
      }

      let score = 0;
      const matchedConcepts = new Set<string>();

      const titleLower = normalizePersianChars(chapter.title).toLowerCase();
      const summaryLower = normalizePersianChars(chapter.summary).toLowerCase();
      const contentLower = normalizePersianChars(chapter.content).toLowerCase();
      const commandsLower = normalizePersianChars(chapter.commands.join(' ')).toLowerCase();
      const bookLower = normalizePersianChars(
        `${bookCourse.toLowerCase()} ${book.title.toLowerCase()} ${book.category.toLowerCase()}`
      ).toLowerCase();

      if (titleLower.includes(lowerQuery)) score += 12;
      if (bookLower.includes(lowerQuery)) score += 9;
      if (commandsLower.includes(lowerQuery)) score += 8;
      if (summaryLower.includes(lowerQuery)) score += 6;
      if (contentLower.includes(lowerQuery)) score += 4;

      for (const qTok of queryTokens) {
        if (qTok === bookCourse.toLowerCase()) {
          score += 8;
          matchedConcepts.add(qTok);
        }
        if (chapterConcepts.includes(qTok)) {
          score += 6;
          matchedConcepts.add(qTok);
        }
        if (titleLower.includes(qTok)) score += 4;
        if (commandsLower.includes(qTok)) score += 3.5;
        if (summaryLower.includes(qTok)) score += 2.5;
        if (contentLower.includes(qTok)) score += 1.5;
      }

      if (score > 0) {
        hits.push({
          bookId: book.id,
          courseCode: bookCourse,
          bookTitle: book.title,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
          summary: chapter.summary,
          pinId: pin?.id,
          score: Number(score.toFixed(2)),
          matchedConcepts: Array.from(matchedConcepts),
          snippet: extractBestSnippet(chapter, queryTokens, lowerQuery),
        });
      }
    }
  }

  return hits.sort((a, b) => b.score - a.score);
}

function extractBestSnippet(
  chapter: NoteChapter,
  queryTokens: string[],
  lowerQuery: string
): string {
  const lines = chapter.content
    .split('\n')
    .map((l) => l.replace(/^[#>*\-\s]+/, '').trim())
    .filter((l) => l.length > 18);

  const matchingLine = lines.find((line) => {
    const low = line.toLowerCase();
    return low.includes(lowerQuery) || queryTokens.some((t) => low.includes(t));
  });

  const base = matchingLine ?? chapter.summary ?? lines[0] ?? '';
  return base.length > 150 ? `${base.slice(0, 147)}...` : base;
}

interface IndexedChapter {
  book: CourseBook;
  courseCode: string;
  chapter: NoteChapter;
  concepts: string[];
}

export function discoverCrossCourseLinks(
  vault: MindPlaceVault,
  minSharedConcepts = 2
): DiscoveredLink[] {
  const indexed: IndexedChapter[] = [];

  for (const book of vault.books) {
    const courseCode = normalizeCourseCode(book.courseCode);
    for (const chapter of book.chapters) {
      const concepts = extractConcepts(
        `${chapter.title} ${chapter.summary} ${chapter.content} ${chapter.commands.join(' ')}`,
        chapter.tags
      ).filter((c) => c !== courseCode.toLowerCase() && c !== 'routeros');

      indexed.push({ book, courseCode, chapter, concepts });
    }
  }

  const discovered: DiscoveredLink[] = [];

  for (let i = 0; i < indexed.length; i++) {
    for (let j = i + 1; j < indexed.length; j++) {
      const a = indexed[i];
      const b = indexed[j];
      if (a.courseCode === b.courseCode) continue;

      const setB = new Set(b.concepts);
      const shared = a.concepts.filter((c) => setB.has(c));
      if (shared.length < minSharedConcepts) continue;

      const unionSize = new Set([...a.concepts, ...b.concepts]).size || 1;
      const strength = Math.min(0.99, Number((0.45 + (shared.length / unionSize) * 1.4).toFixed(2)));
      const labelTopics = shared.slice(0, 3).map((s) => s.toUpperCase()).join(' + ');

      discovered.push({
        sourceBookId: a.book.id,
        sourceCourseCode: a.courseCode,
        sourceChapterId: a.chapter.id,
        sourceChapterTitle: a.chapter.title,
        targetBookId: b.book.id,
        targetCourseCode: b.courseCode,
        targetChapterId: b.chapter.id,
        targetChapterTitle: b.chapter.title,
        sharedConcepts: shared,
        reason: `${a.courseCode} ↔ ${b.courseCode}: ${labelTopics}`,
        strength,
      });
    }
  }

  return discovered.sort((a, b) => b.strength - a.strength || b.sharedConcepts.length - a.sharedConcepts.length);
}

const COURSE_CLUSTER_CENTERS: Record<string, { x: number; y: number }> = {
  CCNA: { x: -1.35, y: 0.35 },
  MTCNA: { x: -0.55, y: -0.25 },
  MCSA: { x: 1.05, y: 0.38 },
  'LINUX+': { x: 0.72, y: -0.32 },
};

export function findNonOverlappingPinPosition(
  existingPins: BoardPin[],
  preferredCourseCode?: string
): { posX: number; posY: number } {
  const course = preferredCourseCode ? normalizeCourseCode(preferredCourseCode) : '';
  const center = COURSE_CLUSTER_CENTERS[course] ?? { x: -0.2, y: 0.05 };
  const minDistance = 0.44;
  const maxBoardX = 1.45; // Keep right-hand zone clear for large handwritten Task Board

  for (let step = 0; step < 36; step++) {
    const angle = step * 0.85;
    const radius = step === 0 ? 0 : 0.28 + Math.floor(step / 6) * 0.24;
    const candidateX = clamp(center.x + Math.cos(angle) * radius, -2.18, maxBoardX);
    const candidateY = clamp(center.y + Math.sin(angle) * (radius * 0.68), -0.8, 0.74);

    const collides = existingPins.some((pin) => {
      const dx = pin.posX - candidateX;
      const dy = pin.posY - candidateY;
      return Math.hypot(dx, dy) < minDistance;
    });

    if (!collides) {
      return {
        posX: Number(candidateX.toFixed(2)),
        posY: Number(candidateY.toFixed(2)),
      };
    }
  }

  return {
    posX: clamp(center.x + ((existingPins.length % 5) - 2) * 0.35, -2.18, maxBoardX),
    posY: clamp(center.y - 0.15, -0.8, 0.74),
  };
}

export function applyDiscoveredLinksToPins(
  vault: MindPlaceVault,
  links: DiscoveredLink[],
  maxLinksToApply = 10
): { vault: MindPlaceVault; addedPins: number; addedThreads: number } {
  const nextPins: BoardPin[] = vault.pins.map((p) => ({
    ...p,
    tags: [...p.tags],
    links: p.links.map((l) => ({ ...l })),
  }));

  const chapterMeta = new Map<string, { book: CourseBook; chapter: NoteChapter }>();
  for (const book of vault.books) {
    for (const chapter of book.chapters) {
      chapterMeta.set(chapter.id, { book, chapter });
    }
  }

  const findOrCreatePin = (
    chapterId: string,
    style: CardStyle,
    type: PinType
  ): { pin: BoardPin; created: boolean } | null => {
    const existing = nextPins.find((p) => p.chapterId === chapterId);
    if (existing) return { pin: existing, created: false };

    const meta = chapterMeta.get(chapterId);
    if (!meta) return null;

    const courseCode = normalizeCourseCode(meta.book.courseCode);
    const pos = findNonOverlappingPinPosition(nextPins, courseCode);
    const createdPin: BoardPin = {
      id: `pin_auto_${chapterId}`,
      bookId: meta.book.id,
      chapterId: meta.chapter.id,
      courseCode,
      title: meta.chapter.title.replace(/^\d+\.\s*/, ''),
      subtitle: `${courseCode} · AUTO-LINKED`,
      type,
      cardStyle: style,
      posX: pos.posX,
      posY: pos.posY,
      tilt: ((nextPins.length % 5) - 2) * 0.02,
      tags: [...meta.chapter.tags],
      links: [],
    };
    nextPins.push(createdPin);
    return { pin: createdPin, created: true };
  };

  let addedPins = 0;
  let addedThreads = 0;

  for (const link of links.slice(0, maxLinksToApply)) {
    const src = findOrCreatePin(link.sourceChapterId, 'index_card', 'cross_link');
    const dst = findOrCreatePin(link.targetChapterId, 'sticky_note', 'cross_link');
    if (!src || !dst) continue;

    if (src.created) addedPins++;
    if (dst.created) addedPins++;

    const alreadyLinked =
      src.pin.links.some((l) => l.targetPinId === dst.pin.id) ||
      dst.pin.links.some((l) => l.targetPinId === src.pin.id);

    if (!alreadyLinked && src.pin.id !== dst.pin.id) {
      src.pin.links.push({
        targetPinId: dst.pin.id,
        reason: link.reason,
        autoGenerated: true,
        strength: link.strength,
      });
      addedThreads++;
    }
  }

  return {
    vault: {
      ...vault,
      pins: nextPins,
    },
    addedPins,
    addedThreads,
  };
}

export const LIBRARY_CATEGORIES = [
  'NETWORKING & ROUTING',
  'SYSTEMS & IDENTITY',
  'LINUX & SECURITY',
  'MISCELLANEOUS NOTES',
  'CLOUD & DEVOPS',
  'CYBERSECURITY & DEFENSE',
  'GENERAL ARCHIVE',
] as const;

export function normalizeBookCategory(rawCategory: string | undefined, courseCode?: string): string {
  const upper = normalizePersianChars(rawCategory ?? '').trim().toUpperCase();
  const code = normalizeCourseCode(courseCode ?? '');
  if (
    upper.includes('MISC') ||
    upper.includes('متفرقه') ||
    code === 'MISC'
  ) {
    return 'MISCELLANEOUS NOTES';
  }
  if (
    upper.includes('NETWORK') ||
    upper.includes('ROUT') ||
    upper.includes('BRIDGE') ||
    upper.includes('SWITCH') ||
    upper.includes('شبکه') ||
    code === 'CCNA' ||
    code === 'MTCNA'
  ) {
    if (!upper || upper.includes('ROUTING, SWITCHING') || upper.includes('ROUTEROS FIREWALL')) {
      return 'NETWORKING & ROUTING';
    }
  }
  if (
    upper.includes('IDENTITY') ||
    upper.includes('ACTIVE DIRECTORY') ||
    upper.includes('WINDOWS') ||
    upper.includes('SYSTEMS') ||
    upper.includes('سیستم')
  ) {
    if (!upper || upper.includes('IDENTITY, ACTIVE DIRECTORY')) {
      return 'SYSTEMS & IDENTITY';
    }
  }
  if (upper.includes('KERNEL') || upper.includes('SYSTEMD') || upper.includes('LINUX') || upper.includes('لینوکس')) {
    if (!upper || upper.includes('KERNEL, SYSTEMD')) {
      return 'LINUX & SECURITY';
    }
  }
  return upper || 'GENERAL ARCHIVE';
}

export function searchCabinetRecords(
  records: CabinetRecord[],
  query: string,
  drawerFilter: CabinetDrawerId | 'ALL' = 'ALL'
): CabinetRecord[] {
  const q = normalizePersianChars(query).trim().toLowerCase();
  return records.filter((rec) => {
    if (drawerFilter !== 'ALL' && rec.drawer !== drawerFilter) return false;
    if (!q) return true;
    const hay = normalizePersianChars(
      `${rec.title} ${rec.courseCode} ${rec.classification} ${rec.content} ${rec.tags.join(' ')}`
    ).toLowerCase();
    return hay.includes(q);
  });
}

export function searchTasks(tasks: BoardTask[], query: string): BoardTask[] {
  const q = normalizePersianChars(query).trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter((task) => {
    const hay = normalizePersianChars(`${task.title} ${task.courseCode}`).toLowerCase();
    return hay.includes(q);
  });
}

export function searchUnifiedVault(
  vault: MindPlaceVault,
  query: string,
  options: {
    courseFilter?: string;
    includeCabinet?: boolean;
    includeMisc?: boolean;
  } = {}
): SearchHit[] {
  const { courseFilter, includeCabinet = true, includeMisc = true } = options;
  const trimmed = query.trim();
  const baseVault: MindPlaceVault = includeMisc
    ? vault
    : {
        ...vault,
        books: vault.books.filter((b) => normalizeCourseCode(b.courseCode) !== 'MISC'),
      };

  const chapterHits = searchVault(baseVault, trimmed, courseFilter);
  if (!trimmed) return chapterHits;

  const extraHits: SearchHit[] = [];

  if (includeCabinet) {
    const cabMatches = searchCabinetRecords(vault.cabinetRecords, trimmed);
    for (const rec of cabMatches) {
      if (rec.secretMode) continue;
      if (courseFilter && courseFilter !== 'ALL' && normalizeCourseCode(rec.courseCode) !== normalizeCourseCode(courseFilter)) {
        continue;
      }
      extraHits.push({
        kind: 'cabinet',
        bookId: 'cabinet',
        courseCode: rec.courseCode,
        bookTitle: `CABINET [${rec.drawer.toUpperCase()}]`,
        chapterId: rec.id,
        chapterTitle: rec.title,
        summary: rec.classification,
        score: 7.5,
        matchedConcepts: rec.tags.slice(0, 3),
        snippet: rec.content.slice(0, 140),
      });
    }
  }

  const taskMatches = searchTasks(vault.tasks ?? [], trimmed);
  for (const tsk of taskMatches) {
    if (courseFilter && courseFilter !== 'ALL' && normalizeCourseCode(tsk.courseCode) !== normalizeCourseCode(courseFilter)) {
      continue;
    }
    extraHits.push({
      kind: 'task',
      bookId: 'tasks',
      courseCode: tsk.courseCode,
      bookTitle: 'BOARD TASK',
      chapterId: tsk.id,
      chapterTitle: `${tsk.done ? '✓ ' : '☐ '}${tsk.title}`,
      summary: tsk.priority,
      score: 6.5,
      matchedConcepts: [tsk.done ? 'done' : 'open'],
      snippet: tsk.title,
    });
  }

  return [...chapterHits, ...extraHits].sort((a, b) => b.score - a.score);
}

export interface TopicProfileResult {
  topic: string;
  matchedHits: SearchHit[];
  keyCommands: string[];
  traps: string[];
  suggestedTasks: string[];
}

export function buildTopicProfile(
  vault: MindPlaceVault,
  topicQuery: string,
  lang: AppLang = 'en'
): TopicProfileResult {
  const cleanTopic = topicQuery.trim() || 'OSPF';
  const hits = searchVault(vault, cleanTopic).slice(0, 4);
  const hitChapters = new Set(hits.map((h) => h.chapterId));
  const keyCommands: string[] = [];
  for (const book of vault.books) {
    for (const ch of book.chapters) {
      if (hitChapters.has(ch.id)) {
        for (const cmd of ch.commands) {
          if (!keyCommands.includes(cmd)) keyCommands.push(cmd);
        }
      }
    }
  }

  const lower = normalizePersianChars(cleanTopic).toLowerCase();
  const traps: string[] = [];
  if (lower.includes('ospf')) {
    traps.push(
      lang === 'fa'
        ? 'تطابق MTU، تایمرهای Hello/Dead و شناسه Area 0 بین سیسکو و میکروتیک را حتماً بررسی کنید.'
        : 'Always verify matching Area 0 ID, Hello/Dead timers (10s/40s), and interface MTU across Cisco/MikroTik.'
    );
  }
  if (lower.includes('vlan') || lower.includes('switch') || lower.includes('یوزر') || lower.includes('سوئیچ')) {
    traps.push(
      lang === 'fa'
        ? 'در ساخت یوزر روی سوئیچ سیسکو حتماً domain-name، کلید RSA، دستور login local و transport input ssh را کامل تنظیم کنید.'
        : 'For switch local users, configure ip domain-name, RSA keys, username privilege 15 secret, and line vty login local.'
    );
  }
  if (lower.includes('ad') || lower.includes('kerberos') || lower.includes('dns')) {
    traps.push(
      lang === 'fa'
        ? 'اختلاف ساعت بالای ۵ دقیقه باعث شکست Kerberos می‌شود؛ کلاینت‌ها باید به DNS داخلی دامین اشاره کنند.'
        : 'Clock skew above 5 minutes breaks Kerberos TGTs; ensure DHCP assigns AD DNS rather than ISP DNS.'
    );
  }
  if (traps.length === 0) {
    traps.push(
      lang === 'fa'
        ? `قبل از تغییر روی محیط عملیاتی از وضعیت فعلی «${cleanTopic}» بکاپ یا Safe Mode بگیرید و لاگ‌ها را بررسی کنید.`
        : `Verify baseline status and backup configs/Safe Mode before applying live "${cleanTopic}" changes.`
    );
  }

  const suggestedTasks =
    hits.length > 0
      ? hits.slice(0, 2).map((h) =>
          lang === 'fa'
            ? `مرور و تمرین عملی: ${h.chapterTitle} (${h.courseCode})`
            : `Review & lab practice: ${h.chapterTitle} (${h.courseCode})`
        )
      : [
          lang === 'fa'
            ? `ایجاد یادداشت جامع برای «${cleanTopic}» در کتابخانه`
            : `Create structured study note for "${cleanTopic}" in Library`,
        ];

  return {
    topic: cleanTopic,
    matchedHits: hits,
    keyCommands: keyCommands.slice(0, 6),
    traps,
    suggestedTasks,
  };
}

export function sanitizeVault(raw: unknown, fallback: MindPlaceVault): MindPlaceVault {
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as Partial<MindPlaceVault>;
  if (!Array.isArray(candidate.books) || candidate.books.length === 0) return fallback;

  const books: CourseBook[] = candidate.books
    .filter((b): b is CourseBook => Boolean(b && typeof b.id === 'string' && typeof b.title === 'string'))
    .map((b) => {
      const code = normalizeCourseCode(b.courseCode || 'GENERAL');
      return {
        id: b.id,
        courseCode: code,
        title: b.title,
        category: normalizeBookCategory(b.category, code),
        color: b.color || '#1c3d5a',
        description: b.description || '',
        chapters: Array.isArray(b.chapters)
          ? b.chapters
              .filter((c): c is NoteChapter => Boolean(c && typeof c.id === 'string' && typeof c.title === 'string'))
              .map((c) => ({
                id: c.id,
                title: c.title,
                summary: c.summary || '',
                content: c.content || '',
                tags: Array.isArray(c.tags) ? c.tags : extractConcepts(`${c.title} ${c.content}`),
                commands: Array.isArray(c.commands) ? c.commands : [],
                terminalDemo: c.terminalDemo,
                updatedAt: c.updatedAt || new Date().toISOString(),
              }))
          : [],
      };
    });

  if (books.length === 0) return fallback;

  // Ensure legacy vaults without Miscellaneous Notes get book_misc cleanly appended once
  const hasMiscBook = books.some((b) => b.id === 'book_misc' || b.courseCode === 'MISC');
  if (!hasMiscBook) {
    const seedMisc = fallback.books.find((b) => b.id === 'book_misc');
    if (seedMisc) {
      books.push(seedMisc);
    }
  }

  const pins: BoardPin[] = Array.isArray(candidate.pins)
    ? candidate.pins
        .filter((p): p is BoardPin => Boolean(p && typeof p.id === 'string' && typeof p.chapterId === 'string'))
        .map((p) => ({
          id: p.id,
          bookId: p.bookId || books[0].id,
          chapterId: p.chapterId,
          courseCode: normalizeCourseCode(p.courseCode || 'GENERAL'),
          title: p.title || 'Evidence Card',
          subtitle: p.subtitle,
          type: p.type || 'clue',
          cardStyle: p.cardStyle || 'polaroid',
          posX: typeof p.posX === 'number' ? clamp(p.posX, -2.35, 2.35) : 0,
          posY: typeof p.posY === 'number' ? clamp(p.posY, -0.85, 0.8) : 0,
          tilt: typeof p.tilt === 'number' ? p.tilt : 0,
          tags: Array.isArray(p.tags) ? p.tags : [],
          links: Array.isArray(p.links) ? p.links : [],
        }))
    : [];

  const validDrawers = new Set(['credentials', 'topologies', 'configs', 'classified']);
  const cabinetRecords: CabinetRecord[] = Array.isArray(candidate.cabinetRecords)
    ? candidate.cabinetRecords
        .filter((r): r is CabinetRecord => Boolean(r && typeof r.id === 'string' && typeof r.title === 'string'))
        .map((r) => ({
          id: r.id,
          drawer: validDrawers.has(r.drawer) ? r.drawer : 'classified',
          courseCode: normalizeCourseCode(r.courseCode || 'GENERAL'),
          title: r.title,
          classification: r.classification || 'OPERATIONAL',
          secretMode: Boolean(r.secretMode),
          content: r.content || '',
          tags: Array.isArray(r.tags) ? r.tags : [],
          updatedAt: r.updatedAt || new Date().toISOString(),
        }))
    : fallback.cabinetRecords;

  const tasks: BoardTask[] = Array.isArray(candidate.tasks)
    ? candidate.tasks
        .filter((t): t is BoardTask => Boolean(t && typeof t.id === 'string' && typeof t.title === 'string'))
        .map((t) => ({
          id: t.id,
          title: t.title,
          done: Boolean(t.done),
          priority: t.priority === 'high' ? 'high' : 'normal',
          courseCode: t.courseCode ? normalizeCourseCode(t.courseCode) : 'FREE',
          createdAt: t.createdAt || new Date().toISOString(),
        }))
    : fallback.tasks;

  const rawSec = candidate.security as Partial<VaultSecurity> | null | undefined;
  const security: VaultSecurity | null =
    rawSec && typeof rawSec.saltHex === 'string' && typeof rawSec.hashHex === 'string' && rawSec.hashHex.length > 0
      ? {
          saltHex: rawSec.saltHex,
          hashHex: rawSec.hashHex,
          lockCabinet: rawSec.lockCabinet !== false,
          lockMisc: Boolean(rawSec.lockMisc),
        }
      : null;

  return {
    version: typeof candidate.version === 'number' ? candidate.version : fallback.version,
    books,
    pins,
    cabinetRecords,
    tasks,
    security,
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
