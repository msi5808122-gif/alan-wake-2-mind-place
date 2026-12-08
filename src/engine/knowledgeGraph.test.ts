import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MIND_PLACE_SEED } from '../data/seedVault.ts';
import { createVaultPasscode, verifyVaultPasscode } from '../utils/security.ts';
import {
  applyDiscoveredLinksToPins,
  buildTopicProfile,
  discoverCrossCourseLinks,
  extractConcepts,
  findNonOverlappingPinPosition,
  normalizeBookCategory,
  normalizeCourseCode,
  sanitizeVault,
  searchCabinetRecords,
  searchUnifiedVault,
  searchVault,
} from './knowledgeGraph.ts';

describe('Knowledge Graph & Cross-Course Linking Engine', () => {
  it('normalizes course aliases including mtcan -> MTCNA and linux -> LINUX+', () => {
    assert.equal(normalizeCourseCode('mtcan'), 'MTCNA');
    assert.equal(normalizeCourseCode('MikroTik'), 'MTCNA');
    assert.equal(normalizeCourseCode('ccna'), 'CCNA');
    assert.equal(normalizeCourseCode('linux'), 'LINUX+');
    assert.equal(normalizeCourseCode('متفرقه'), 'MISC');
  });

  it('extracts unified concepts across bilingual and multi-vendor terms', () => {
    const concepts = extractConcepts(
      'Configuring 802.1Q trunking and iptables firewall with OSPF routing',
      ['MTCAN']
    );
    assert.ok(concepts.includes('vlan'));
    assert.ok(concepts.includes('trunking'));
    assert.ok(concepts.includes('firewall'));
    assert.ok(concepts.includes('ospf'));
    assert.ok(concepts.includes('mtcna'));
  });

  it('ranks relevant chapters across CCNA, MTCNA, MCSA, and LINUX+ when searching', () => {
    const ospfHits = searchVault(MIND_PLACE_SEED, 'ospf');
    assert.ok(ospfHits.length >= 2);
    const courses = new Set(ospfHits.map((h) => h.courseCode));
    assert.ok(courses.has('CCNA'));
    assert.ok(courses.has('MTCNA'));

    const mtcanHits = searchVault(MIND_PLACE_SEED, 'mtcan firewall');
    assert.ok(mtcanHits.length >= 1);
    assert.equal(mtcanHits[0].courseCode, 'MTCNA');
  });

  it('discovers meaningful cross-course concept bridges across different courses', () => {
    const links = discoverCrossCourseLinks(MIND_PLACE_SEED, 2);
    assert.ok(links.length >= 4);

    for (const link of links) {
      assert.notEqual(link.sourceCourseCode, link.targetCourseCode);
      assert.ok(link.sharedConcepts.length >= 2);
      assert.ok(link.strength > 0.45);
    }

    const hasCcnaMtcnaVlan = links.some(
      (l) =>
        ((l.sourceCourseCode === 'CCNA' && l.targetCourseCode === 'MTCNA') ||
          (l.sourceCourseCode === 'MTCNA' && l.targetCourseCode === 'CCNA')) &&
        l.sharedConcepts.includes('vlan')
    );
    assert.ok(hasCcnaMtcnaVlan, 'Expected VLAN bridge between CCNA and MTCNA');
  });

  it('places new pins without overlapping existing pins on the Case Board', () => {
    const pos = findNonOverlappingPinPosition(MIND_PLACE_SEED.pins, 'CCNA');
    for (const pin of MIND_PLACE_SEED.pins) {
      const dist = Math.hypot(pin.posX - pos.posX, pin.posY - pos.posY);
      assert.ok(dist >= 0.43, `Expected safe spacing from ${pin.id}, got ${dist}`);
    }
  });

  it('applies discovered cross-course links idempotently without duplicating threads', () => {
    const links = discoverCrossCourseLinks(MIND_PLACE_SEED, 2);
    const firstPass = applyDiscoveredLinksToPins(MIND_PLACE_SEED, links, 8);
    const secondPass = applyDiscoveredLinksToPins(firstPass.vault, links, 8);
    assert.equal(secondPass.addedPins, 0);
    assert.equal(secondPass.addedThreads, 0);
  });

  it('falls back safely when sanitizing malformed or legacy vault data without cabinetRecords or tasks', () => {
    const cleaned = sanitizeVault({ books: [] }, MIND_PLACE_SEED);
    assert.equal(cleaned.books.length, MIND_PLACE_SEED.books.length);
    assert.equal(cleaned.cabinetRecords.length, MIND_PLACE_SEED.cabinetRecords.length);
    assert.equal(cleaned.tasks.length, MIND_PLACE_SEED.tasks.length);

    const legacyUpgrade = sanitizeVault(
      { version: 2, books: MIND_PLACE_SEED.books.slice(0, 4), pins: MIND_PLACE_SEED.pins },
      MIND_PLACE_SEED
    );
    assert.equal(legacyUpgrade.cabinetRecords.length, MIND_PLACE_SEED.cabinetRecords.length);
    assert.equal(legacyUpgrade.tasks.length, MIND_PLACE_SEED.tasks.length);
    assert.ok(legacyUpgrade.books.some((b) => b.courseCode === 'MISC'));
  });

  it('filters Filing Cabinet records by drawer and query and normalizes Library categories', () => {
    const credHits = searchCabinetRecords(MIND_PLACE_SEED.cabinetRecords, 'wireguard', 'credentials');
    assert.equal(credHits.length, 1);
    assert.equal(credHits[0].courseCode, 'MTCNA');
    assert.equal(normalizeBookCategory('ROUTING, SWITCHING & INFRASTRUCTURE', 'CCNA'), 'NETWORKING & ROUTING');
    assert.equal(normalizeBookCategory('IDENTITY, ACTIVE DIRECTORY & DNS', 'MCSA'), 'SYSTEMS & IDENTITY');
    assert.equal(normalizeBookCategory('متفرقه', 'MISC'), 'MISCELLANEOUS NOTES');
  });

  it('finds Persian chapter topics like ساخت یوزر across Arabic/Persian keyboard variants', () => {
    const customVault = {
      ...MIND_PLACE_SEED,
      books: MIND_PLACE_SEED.books.map((b) =>
        b.id === 'book_ccna'
          ? {
              ...b,
              chapters: [
                ...b.chapters,
                {
                  id: 'ccna_user_switch',
                  title: 'ساخت یوزر در سوئیچ سیسکو',
                  summary: 'ساخت کاربر با دسترسی privilege 15 و لاگین SSH',
                  content: 'username netadmin privilege 15 secret StrongPass',
                  tags: ['ssh', 'switch', 'user'],
                  commands: ['username netadmin privilege 15 secret P@ss'],
                  updatedAt: '2025-02-26T10:00:00Z',
                },
              ],
            }
          : b
      ),
    };
    const hits = searchUnifiedVault(customVault, 'ساخت يوزر سوييچ');
    assert.ok(hits.some((h) => h.chapterId === 'ccna_user_switch'));
  });

  it('builds Alan Wake 2 subject profile with matched hits, commands, and traps', () => {
    const profile = buildTopicProfile(MIND_PLACE_SEED, 'ospf', 'en');
    assert.ok(profile.matchedHits.length >= 2);
    assert.ok(profile.keyCommands.length >= 1);
    assert.ok(profile.traps.some((tr) => tr.includes('Area 0')));
    assert.ok(profile.suggestedTasks.length >= 1);
  });

  it('creates salted SHA-256 vault passcodes and verifies valid vs invalid attempts', async () => {
    const sec = await createVaultPasscode('MindPlace#2026', { lockCabinet: true, lockMisc: true });
    assert.ok(sec.saltHex.length === 32);
    assert.ok(sec.hashHex.length === 64);
    assert.equal(await verifyVaultPasscode('MindPlace#2026', sec), true);
    assert.equal(await verifyVaultPasscode('wrongpass', sec), false);
  });

  it('supports freeform FREE tasks and keeps auto-placed pins clear of the handwritten Task Sheet zone', () => {
    assert.equal(normalizeCourseCode('آزاد'), 'FREE');
    assert.equal(normalizeCourseCode('free'), 'FREE');

    const sanitized = sanitizeVault(
      {
        version: 2,
        books: MIND_PLACE_SEED.books,
        pins: MIND_PLACE_SEED.pins,
        tasks: [
          {
            id: 't_free_1',
            title: 'خرید کابل شبکه CAT6 و تست سوئیچ',
            done: false,
            priority: 'high',
            courseCode: '',
            createdAt: '2025-02-26T10:00:00Z',
          },
        ],
      },
      MIND_PLACE_SEED
    );
    assert.equal(sanitized.tasks[0].courseCode, 'FREE');

    const posMcsa = findNonOverlappingPinPosition(MIND_PLACE_SEED.pins, 'MCSA');
    assert.ok(posMcsa.posX <= 1.45, `Expected auto-pin x <= 1.45 away from Task Sheet, got ${posMcsa.posX}`);
  });

  it('gracefully runs deterministic local fallback when /api/ai returns 404 HTML on static GitHub Pages', async () => {
    const {
      runSemanticQueryWithFallback,
      classifyCabinetWithFallback,
    } = await import('./localFallbackAi');

    const prevFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response('<!doctype html><html>404</html>', {
        status: 404,
        headers: { 'Content-Type': 'text/html' },
      })) as typeof fetch;

    try {
      const chapters = MIND_PLACE_SEED.books.flatMap((b) =>
        b.chapters.map((c) => ({
          bookId: b.id,
          courseCode: b.courseCode,
          chapterId: c.id,
          title: c.title,
          summary: c.summary,
          tags: c.tags,
        }))
      );
      const qRes = await runSemanticQueryWithFallback('OSPF routing', chapters);
      assert.equal(qRes.usedLocalFallback, true);
      assert.ok(qRes.matchedChapterIds.length >= 1);

      const cabRes = await classifyCabinetWithFallback({
        title: 'SSH Private Key Token',
        content: 'ssh-ed25519 key secret credential',
      });
      assert.equal(cabRes.usedLocalFallback, true);
      assert.equal(cabRes.drawer, 'credentials');
      assert.equal(cabRes.secretMode, true);
    } finally {
      globalThis.fetch = prevFetch;
    }
  });
});
