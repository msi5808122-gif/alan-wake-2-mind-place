import type {
  CabinetClassification,
  CabinetDrawerId,
  CardStyle,
  PinType,
} from '../types/mindplace';
import { extractConcepts, normalizeCourseCode, tokenizeText } from './knowledgeGraph';

export interface CompactChapterInput {
  bookId: string;
  courseCode: string;
  chapterId: string;
  title: string;
  summary: string;
  tags: string[];
}

async function tryApiPost<T>(endpoint: string, payload: unknown): Promise<T | null> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }
    if (res.status === 404 || res.status === 405 || res.status === 503) {
      return null;
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'AI service error.');
    }
    return data as T;
  } catch (err) {
    if (err instanceof TypeError) {
      // Network error or static host without API server
      return null;
    }
    throw err;
  }
}

export interface SemanticQueryResult {
  answer: string;
  matchedChapterIds: string[];
  suggestedConnections: Array<{ sourceChapterId: string; targetChapterId: string; reason: string }>;
  usedLocalFallback?: boolean;
}

export async function runSemanticQueryWithFallback(
  query: string,
  chapters: CompactChapterInput[]
): Promise<SemanticQueryResult> {
  const remote = await tryApiPost<SemanticQueryResult>('/api/ai/query', { query, chapters });
  if (remote) return remote;

  const queryTokens = tokenizeText(query);
  const scored = chapters
    .map((ch) => {
      const hay = `${ch.courseCode} ${ch.title} ${ch.summary} ${ch.tags.join(' ')}`.toLowerCase();
      const chTokens = new Set([...tokenizeText(hay), ...ch.tags.map((t) => t.toLowerCase())]);
      let score = 0;
      for (const tok of queryTokens) {
        if (chTokens.has(tok)) score += 3;
        else if (hay.includes(tok)) score += 1.5;
      }
      return { ch, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const matchedChapterIds = scored.map((s) => s.ch.chapterId);
  const hasPersian = /[\u0600-\u06FF]/.test(query);

  const suggestedConnections: SemanticQueryResult['suggestedConnections'] = [];
  for (let i = 0; i < scored.length; i++) {
    for (let j = i + 1; j < scored.length; j++) {
      if (scored[i].ch.courseCode !== scored[j].ch.courseCode) {
        suggestedConnections.push({
          sourceChapterId: scored[i].ch.chapterId,
          targetChapterId: scored[j].ch.chapterId,
          reason: `Shared concepts across ${scored[i].ch.courseCode} & ${scored[j].ch.courseCode}`,
        });
      }
    }
  }

  let answer: string;
  if (scored.length === 0) {
    answer = hasPersian
      ? `در حالت دمو آفلاین، مورد مستقیمی برای «${query}» در سرفصل‌های فعلی پیدا نشد. عبارت کلیدی کوتاه‌تری امتحان کنید یا یادداشت جدیدی ثبت کنید.`
      : `Offline Graph Engine: no direct match found for "${query}" in current chapters. Try broader technical keywords or store a new note.`;
  } else {
    const bullets = scored
      .map((s) => `• [${s.ch.courseCode}] ${s.ch.title} — ${s.ch.summary}`)
      .join('\n');
    answer = hasPersian
      ? `تحلیل محلی گراف کاخ ذهن برای «${query}» (${scored.length} مورد مرتبط):\n${bullets}`
      : `Mind Place Local Knowledge Graph synthesis for "${query}" (${scored.length} matched chapters):\n${bullets}`;
  }

  return {
    answer,
    matchedChapterIds,
    suggestedConnections: suggestedConnections.slice(0, 3),
    usedLocalFallback: true,
  };
}

export interface DiscoverBridgesResult {
  bridges: Array<{
    sourceChapterId: string;
    targetChapterId: string;
    reason: string;
    strength: number;
  }>;
  usedLocalFallback?: boolean;
}

export async function runCourseBridgeDiscoveryWithFallback(
  chapters: CompactChapterInput[]
): Promise<DiscoverBridgesResult> {
  const remote = await tryApiPost<DiscoverBridgesResult>('/api/ai/link-courses', { chapters });
  if (remote) return remote;

  const chapterConcepts = chapters.map((ch) => ({
    ch,
    concepts: new Set(extractConcepts(`${ch.title} ${ch.summary}`, ch.tags)),
  }));

  const bridges: DiscoverBridgesResult['bridges'] = [];
  for (let i = 0; i < chapterConcepts.length; i++) {
    for (let j = i + 1; j < chapterConcepts.length; j++) {
      const a = chapterConcepts[i];
      const b = chapterConcepts[j];
      if (normalizeCourseCode(a.ch.courseCode) === normalizeCourseCode(b.ch.courseCode)) continue;
      const shared = Array.from(a.concepts).filter((c) => b.concepts.has(c));
      if (shared.length > 0) {
        bridges.push({
          sourceChapterId: a.ch.chapterId,
          targetChapterId: b.ch.chapterId,
          reason: `Cross-course link (${a.ch.courseCode} ↔ ${b.ch.courseCode}): ${shared.join(', ')}`,
          strength: Math.min(0.96, 0.55 + shared.length * 0.14),
        });
      }
    }
  }

  bridges.sort((x, y) => y.strength - x.strength);
  return { bridges: bridges.slice(0, 8), usedLocalFallback: true };
}

export interface AnalyzeNoteResult {
  courseCode: string;
  category: string;
  summary: string;
  tags: string[];
  commands: string[];
  suggestedPinType: PinType;
  suggestedCardStyle: CardStyle;
  crossLinks: Array<{ targetChapterId: string; reason: string; strength: number }>;
  usedLocalFallback?: boolean;
}

export async function analyzeNoteWithFallback(input: {
  title: string;
  content: string;
  preferredCourse?: string;
  existingChapters: CompactChapterInput[];
}): Promise<AnalyzeNoteResult> {
  const remote = await tryApiPost<AnalyzeNoteResult>('/api/ai/analyze-note', input);
  if (remote) return remote;

  const combined = `${input.title}\n${input.content}`;
  const lower = combined.toLowerCase();
  const concepts = extractConcepts(combined);

  let detectedCourse = input.preferredCourse ? normalizeCourseCode(input.preferredCourse) : '';
  if (!detectedCourse || detectedCourse === 'GENERAL') {
    if (/\b(cisco|ios|switchport|spanning-tree|eigrp|ccna)\b/i.test(combined)) detectedCourse = 'CCNA';
    else if (/\b(mikrotik|routeros|mtcna|mtcan|fasttrack|winbox)\b/i.test(combined))
      detectedCourse = 'MTCNA';
    else if (/\b(active directory|powershell|gpo|fsmo|ntfs|winrm|mcsa)\b/i.test(combined))
      detectedCourse = 'MCSA';
    else if (/\b(systemctl|iptables|nftables|chmod|selinux|lvm|linux|bash)\b/i.test(combined))
      detectedCourse = 'LINUX+';
    else detectedCourse = 'MISC';
  }

  let category = 'MISCELLANEOUS NOTES';
  if (detectedCourse === 'CCNA' || detectedCourse === 'MTCNA') category = 'NETWORKING & ROUTING';
  else if (detectedCourse === 'MCSA') category = 'SYSTEMS & IDENTITY';
  else if (detectedCourse === 'LINUX+') category = 'LINUX & SECURITY';

  const firstLine =
    input.content
      .split(/\r?\n/)
      .map((l) => l.replace(/^#+\s*/, '').trim())
      .find((l) => l.length > 8) || input.title;
  const summary = firstLine.slice(0, 140);

  const commands = input.content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^(ip |interface |switchport |systemctl |iptables |\/ip |net |get-|set-|new-|ssh |sudo )/i.test(l))
    .slice(0, 4);

  const crossLinks = input.existingChapters
    .map((ch) => {
      if (normalizeCourseCode(ch.courseCode) === detectedCourse) return null;
      const chConcepts = new Set(extractConcepts(`${ch.title} ${ch.summary}`, ch.tags));
      const shared = concepts.filter((c) => chConcepts.has(c));
      if (shared.length === 0) return null;
      return {
        targetChapterId: ch.chapterId,
        reason: `Shared ${shared.join(', ')} with ${ch.courseCode}`,
        strength: Math.min(0.95, 0.55 + shared.length * 0.15),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 4);

  const suggestedPinType: PinType = lower.includes('?')
    ? 'question'
    : crossLinks.length > 0
    ? 'cross_link'
    : 'key_insight';

  return {
    courseCode: detectedCourse,
    category,
    summary,
    tags: concepts.slice(0, 6),
    commands,
    suggestedPinType,
    suggestedCardStyle: suggestedPinType === 'question' ? 'sticky_note' : 'index_card',
    crossLinks,
    usedLocalFallback: true,
  };
}

export interface ClassifyCabinetResult {
  drawer: CabinetDrawerId;
  classification: CabinetClassification;
  secretMode: boolean;
  courseCode: string;
  tags: string[];
  usedLocalFallback?: boolean;
}

export async function classifyCabinetWithFallback(input: {
  title: string;
  content: string;
  preferredCourse?: string;
}): Promise<ClassifyCabinetResult> {
  const remote = await tryApiPost<ClassifyCabinetResult>('/api/ai/classify-cabinet', input);
  if (remote) return remote;

  const combined = `${input.title}\n${input.content}`;
  const isSecret = /(password|passphrase|secret|token|key|ssh-ed25519|rsa|psk|credential|رمز|کلید|محرمانه)/i.test(
    combined
  );
  const isTopo = /(subnet|vlan|cidr|topology|ip plan|asn|gateway|10\.|192\.168\.|172\.16\.|ساب‌نت|توپولوژی)/i.test(
    combined
  );
  const isConfig = /(config|script|interface |router ospf|\/ip |systemctl|iptables|powershell|کانفیگ|اسکریپت)/i.test(
    combined
  );

  const drawer: CabinetDrawerId = isSecret
    ? 'credentials'
    : isTopo
    ? 'topologies'
    : isConfig
    ? 'configs'
    : 'classified';

  const classification: CabinetClassification = isSecret
    ? 'TOP SECRET'
    : drawer === 'classified'
    ? 'RESTRICTED'
    : drawer === 'configs'
    ? 'CONFIDENTIAL'
    : 'OPERATIONAL';

  return {
    drawer,
    classification,
    secretMode: isSecret || drawer === 'classified',
    courseCode: normalizeCourseCode(input.preferredCourse || 'CCNA'),
    tags: extractConcepts(combined).slice(0, 5),
    usedLocalFallback: true,
  };
}
