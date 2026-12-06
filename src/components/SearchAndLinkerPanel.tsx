import React from 'react';
import { BookOpen, Link2, MapPin, Sparkles, X } from 'lucide-react';
import type { BoardPin, DiscoveredLink, MindPlaceVault, SearchHit } from '../types/mindplace';

interface SearchAndLinkerPanelProps {
  vault: MindPlaceVault;
  query: string;
  courseFilter: string;
  searchHits: SearchHit[];
  discoveredLinks: DiscoveredLink[];
  aiAnswer: string | null;
  aiError: string | null;
  aiBusy: boolean;
  onClose: () => void;
  onRunAiQuery: () => void;
  onRunAiBridgeDiscovery: () => void;
  onApplyLocalCrossLinks: () => void;
  onOpenHit: (hit: SearchHit) => void;
  onFocusPin: (pin: BoardPin) => void;
  onOpenChapter: (bookId: string, chapterId: string) => void;
}

export const SearchAndLinkerPanel: React.FC<SearchAndLinkerPanelProps> = ({
  vault,
  query,
  courseFilter,
  searchHits,
  discoveredLinks,
  aiAnswer,
  aiError,
  aiBusy,
  onClose,
  onRunAiQuery,
  onRunAiBridgeDiscovery,
  onApplyLocalCrossLinks,
  onOpenHit,
  onFocusPin,
  onOpenChapter,
}) => {
  return (
    <aside
      className="mindplace-scroll fixed top-16 left-4 z-30 flex max-h-[calc(100vh-124px)] w-[min(430px,calc(100vw-32px))] flex-col overflow-hidden rounded border border-[#d4a373]/40 bg-[#120e0b]/95 shadow-2xl"
      aria-label="Knowledge Retrieval & Cross-Course Linker"
    >
      <div className="flex items-center justify-between border-b border-[#d4a373]/20 bg-[#1a130e] px-4 py-3">
        <div>
          <div className="font-mono-code text-[11px] font-semibold tracking-wider text-[#e89e43] uppercase">
            Investigation Retrieval &amp; Graph
          </div>
          <div className="text-xs text-[#c7b8a6]">
            {query
              ? `${searchHits.length} matching dossier(s) · Filter: ${courseFilter}`
              : `${discoveredLinks.length} cross-course concept bridges`}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm border border-[#d4a373]/25 bg-[#211812] p-1 text-[#cfc2b2] hover:border-[#e89e43]"
          aria-label="Close retrieval panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap gap-2 border-b border-[#d4a373]/15 bg-[#16110d] px-4 py-2.5">
        {query.trim() && (
          <button
            type="button"
            disabled={aiBusy}
            onClick={onRunAiQuery}
            className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43]/60 bg-[#2a1d12] px-2.5 py-1 text-[11px] font-medium text-[#f5be72] hover:bg-[#3a2819] disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3" />
            {aiBusy ? 'Searching...' : 'AI Synthesize'}
          </button>
        )}
        <button
          type="button"
          onClick={onApplyLocalCrossLinks}
          className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#9b2323] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#b82b2b]"
        >
          <Link2 className="h-3 w-3" />
          Auto-Link Courses on Board
        </button>
        <button
          type="button"
          disabled={aiBusy}
          onClick={onRunAiBridgeDiscovery}
          className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/40 bg-[#211812] px-2.5 py-1 text-[11px] font-medium text-[#f0e6d6] hover:border-[#e89e43] disabled:opacity-50"
        >
          <Sparkles className="h-3 w-3" />
          AI Deep Bridge
        </button>
      </div>

      <div className="mindplace-scroll flex-1 space-y-4 overflow-y-auto p-4">
        {aiAnswer && (
          <div
            dir="auto"
            className="rounded-sm border border-[#e89e43]/40 bg-[#21170e] p-3 text-xs leading-6 text-[#f6ead9]"
          >
            <div className="font-mono-code mb-1 text-[10.5px] font-semibold text-[#e89e43] uppercase">
              AI Synthesis
            </div>
            {aiAnswer}
          </div>
        )}

        {aiError && (
          <div className="rounded-sm border border-red-400/40 bg-red-950/50 p-3 text-xs text-red-200">
            {aiError}
          </div>
        )}

        {/* Search Results */}
        {query.trim() ? (
          <div className="space-y-2">
            <div className="font-mono-code text-[11px] font-semibold text-[#a99681] uppercase">
              Matching Knowledge Notes
            </div>
            {searchHits.length === 0 ? (
              <div className="rounded-sm border border-white/10 bg-[#19130e] p-3 text-xs text-[#9b8977]">
                No notes matched &ldquo;{query}&rdquo;. Try concepts like OSPF, VLAN, NAT, DNS, AD, systemd, or click AI Synthesize.
              </div>
            ) : (
              searchHits.map((hit) => {
                const pin = hit.pinId
                  ? vault.pins.find((p) => p.id === hit.pinId)
                  : undefined;
                return (
                  <div
                    key={hit.chapterId}
                    className="rounded-sm border border-[#d4a373]/25 bg-[#19130e] p-3 transition hover:border-[#e89e43]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono-code text-[10.5px] font-semibold text-[#e89e43]">
                          {hit.courseCode} · {hit.matchedConcepts.join(' · ') || 'match'}
                        </div>
                        <div dir="auto" className="mt-0.5 text-xs font-semibold text-[#fff4e2]">
                          {hit.chapterTitle}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {pin && (
                          <button
                            type="button"
                            onClick={() => onFocusPin(pin)}
                            className="rounded-sm border border-[#d4a373]/30 bg-[#241b14] p-1 text-[#e89e43] hover:bg-[#322419]"
                            title="Fly camera to pin on 3D Case Board"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenHit(hit)}
                          className="rounded-sm border border-[#d4a373]/30 bg-[#241b14] p-1 text-[#f0e6d6] hover:border-[#e89e43]"
                          title="Open in Reader"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p dir="auto" className="mt-1.5 text-[11.5px] leading-5 text-[#cbbba8]">
                      {hit.snippet}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        ) : null}

        {/* Discovered Cross-Course Bridges */}
        <div className="space-y-2">
          <div className="font-mono-code text-[11px] font-semibold text-[#a99681] uppercase">
            Discovered Cross-Course Concept Links
          </div>
          {discoveredLinks.slice(0, 8).map((link, idx) => (
            <div
              key={`${link.sourceChapterId}-${link.targetChapterId}-${idx}`}
              className="rounded-sm border border-white/10 bg-[#18120e] p-2.5"
            >
              <div className="font-mono-code text-[10.5px] font-semibold text-[#e89e43]">
                {link.reason}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[11.5px] text-[#dfd5c7]">
                <button
                  type="button"
                  onClick={() => onOpenChapter(link.sourceBookId, link.sourceChapterId)}
                  className="truncate text-left hover:text-white hover:underline"
                >
                  {link.sourceChapterTitle}
                </button>
                <span className="shrink-0 text-[#b82b2b]">↔</span>
                <button
                  type="button"
                  onClick={() => onOpenChapter(link.targetBookId, link.targetChapterId)}
                  className="truncate text-right hover:text-white hover:underline"
                >
                  {link.targetChapterTitle}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
