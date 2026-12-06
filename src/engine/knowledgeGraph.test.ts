import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MIND_PLACE_SEED } from '../data/seedVault.ts';
import {
  applyDiscoveredLinksToPins,
  discoverCrossCourseLinks,
  extractConcepts,
  findNonOverlappingPinPosition,
  normalizeCourseCode,
  sanitizeVault,
  searchVault,
} from './knowledgeGraph.ts';

describe('Knowledge Graph & Cross-Course Linking Engine', () => {
  it('normalizes course aliases including mtcan -> MTCNA and linux -> LINUX+', () => {
    assert.equal(normalizeCourseCode('mtcan'), 'MTCNA');
    assert.equal(normalizeCourseCode('MikroTik'), 'MTCNA');
    assert.equal(normalizeCourseCode('ccna'), 'CCNA');
    assert.equal(normalizeCourseCode('linux'), 'LINUX+');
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

  it('falls back safely when sanitizing malformed vault data', () => {
    const cleaned = sanitizeVault({ books: [] }, MIND_PLACE_SEED);
    assert.equal(cleaned.books.length, MIND_PLACE_SEED.books.length);
  });
});
