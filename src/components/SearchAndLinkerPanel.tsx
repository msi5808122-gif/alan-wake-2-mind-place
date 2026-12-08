import React from 'react';
import {
  Archive,
  BookOpen,
  CheckSquare,
  Link2,
  Lock,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { t } from '../i18n/translations';
import type {
  AppLang,
  BoardPin,
  DiscoveredLink,
  MindPlaceVault,
  SearchHit,
} from '../types/mindplace';

interface SearchAndLinkerPanelProps {
  lang: AppLang;
  vault: MindPlaceVault;
  query: string;
  courseFilter: string;
  searchHits: SearchHit[];
  discoveredLinks: DiscoveredLink[];
  isCabinetLocked: boolean;
  aiAnswer: string | null;
  aiError: string | null;
  aiBusy: boolean;
  onClose: () => void;
  onRunAiQuery: () => void;
  onRunAiBridgeDiscovery: () => void;
  onApplyLocalCrossLinks: () => void;
  onOpenHit: (hit: SearchHit) => void;
  onOpenCabinet: () => void;
  onOpenTasks: () => void;
  onFocusPin: (pin: BoardPin) => void;
  onOpenChapter: (bookId: string, chapterId: string) => void;
}

export const SearchAndLinkerPanel: React.FC<SearchAndLinkerPanelProps> = ({
  lang,
  vault,
  query,
  courseFilter,
  searchHits,
  discoveredLinks,
  isCabinetLocked,
  aiAnswer,
  aiError,
  aiBusy,
  onClose,
  onRunAiQuery,
  onRunAiBridgeDiscovery,
  onApplyLocalCrossLinks,
  onOpenHit,
  onOpenCabinet,
  onOpenTasks,
  onFocusPin,
  onOpenChapter,
}) => {
  const ui = t(lang);

  return (
    <aside
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="mindplace-scroll fixed top-16 left-4 z-30 flex max-h-[calc(100vh-124px)] w-[min(440px,calc(100vw-32px))] flex-col overflow-hidden rounded border border-[#d4a373]/40 bg-[#120e0b]/95 shadow-2xl"
      aria-label={ui.graphEyebrow}
    >
      <div className="flex items-center justify-between border-b border-[#d4a373]/20 bg-[#1a130e] px-4 py-3">
        <div>
          <div className="font-mono-code text-[11px] font-semibold tracking-wider text-[#e89e43] uppercase">
            {ui.graphEyebrow}
          </div>
          <div className="text-xs text-[#c7b8a6]">
            {query
              ? `${searchHits.length} ${ui.matchingResults} · ${courseFilter}`
              : `${discoveredLinks.length} ${ui.crossCourseBridges}`}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm border border-[#d4a373]/25 bg-[#211812] p-1 text-[#cfc2b2] hover:border-[#e89e43]"
          aria-label={ui.close}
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
            {aiBusy ? '...' : ui.aiSynthesize}
          </button>
        )}
        <button
          type="button"
          onClick={onApplyLocalCrossLinks}
          className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#9b2323] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#b82b2b]"
        >
          <Link2 className="h-3 w-3" />
          {ui.autoLinkBoard}
        </button>
        <button
          type="button"
          disabled={aiBusy}
          onClick={onRunAiBridgeDiscovery}
          className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/40 bg-[#211812] px-2.5 py-1 text-[11px] font-medium text-[#f0e6d6] hover:border-[#e89e43] disabled:opacity-50"
        >
          <Sparkles className="h-3 w-3" />
          {ui.aiDeepBridge}
        </button>
      </div>

      <div className="mindplace-scroll flex-1 space-y-4 overflow-y-auto p-4">
        {aiAnswer && (
          <div
            dir="auto"
            className="rounded-sm border border-[#e89e43]/40 bg-[#21170e] p-3 text-xs leading-6 text-[#f6ead9]"
          >
            <div className="font-mono-code mb-1 text-[10.5px] font-semibold text-[#e89e43] uppercase">
              {ui.aiSynthesize}
            </div>
            {aiAnswer}
          </div>
        )}

        {aiError && (
          <div className="rounded-sm border border-red-400/40 bg-red-950/50 p-3 text-xs text-red-200">
            {aiError}
          </div>
        )}

        {isCabinetLocked && query.trim() && (
          <button
            type="button"
            onClick={onOpenCabinet}
            className="flex w-full items-center gap-2 rounded-sm border border-amber-500/35 bg-[#23180f] px-3 py-2 text-start text-[11px] text-amber-200 hover:border-[#e89e43]"
          >
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#e89e43]" />
            <span>{ui.lockedCabinetSearchHint}</span>
          </button>
        )}

        {/* Search Results (Books, Misc Notes, Cabinet Records, Tasks) */}
        {query.trim() ? (
          <div className="space-y-2">
            <div className="font-mono-code text-[11px] font-semibold text-[#a99681] uppercase">
              {ui.matchingResults}
            </div>
            {searchHits.length === 0 ? (
              <div className="rounded-sm border border-white/10 bg-[#19130e] p-3 text-xs text-[#9b8977]">
                {ui.noSearchMatches}
              </div>
            ) : (
              searchHits.map((hit) => {
                const pin = hit.pinId
                  ? vault.pins.find((p) => p.id === hit.pinId)
                  : undefined;
                const kind = hit.kind || 'chapter';
                return (
                  <div
                    key={`${kind}-${hit.chapterId}`}
                    className="rounded-sm border border-[#d4a373]/25 bg-[#19130e] p-3 transition hover:border-[#e89e43]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono-code text-[10.5px] font-semibold text-[#e89e43]">
                            {hit.courseCode}
                          </span>
                          {kind === 'cabinet' && (
                            <span className="font-mono-code rounded-sm border border-amber-500/40 bg-amber-950/60 px-1.5 py-0.5 text-[9.5px] text-amber-300">
                              {ui.cabinetMatchBadge}
                            </span>
                          )}
                          {kind === 'task' && (
                            <span className="font-mono-code rounded-sm border border-emerald-500/40 bg-emerald-950/60 px-1.5 py-0.5 text-[9.5px] text-emerald-300">
                              {ui.taskMatchBadge}
                            </span>
                          )}
                          {hit.matchedConcepts.length > 0 && (
                            <span className="font-mono-code text-[10px] text-[#9b8977]">
                              · {hit.matchedConcepts.join(' · ')}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          dir="auto"
                          onClick={() => {
                            if (kind === 'cabinet') onOpenCabinet();
                            else if (kind === 'task') onOpenTasks();
                            else onOpenHit(hit);
                          }}
                          className="mt-0.5 text-start text-xs font-semibold text-[#fff4e2] hover:text-[#e89e43] hover:underline"
                        >
                          {hit.chapterTitle}
                        </button>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {pin && (
                          <button
                            type="button"
                            onClick={() => onFocusPin(pin)}
                            className="rounded-sm border border-[#d4a373]/30 bg-[#241b14] p-1 text-[#e89e43] hover:bg-[#322419]"
                            title={ui.viewPinOnBoard}
                          >
                            <MapPin className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (kind === 'cabinet') onOpenCabinet();
                            else if (kind === 'task') onOpenTasks();
                            else onOpenHit(hit);
                          }}
                          className="rounded-sm border border-[#d4a373]/30 bg-[#241b14] p-1 text-[#f0e6d6] hover:border-[#e89e43]"
                          title={ui.openBook}
                        >
                          {kind === 'cabinet' ? (
                            <Archive className="h-3.5 w-3.5" />
                          ) : kind === 'task' ? (
                            <CheckSquare className="h-3.5 w-3.5" />
                          ) : (
                            <BookOpen className="h-3.5 w-3.5" />
                          )}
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
            {ui.crossCourseBridges}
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
                  className="truncate text-start hover:text-white hover:underline"
                >
                  {link.sourceChapterTitle}
                </button>
                <span className="shrink-0 text-[#b82b2b]">↔</span>
                <button
                  type="button"
                  onClick={() => onOpenChapter(link.targetBookId, link.targetChapterId)}
                  className="truncate text-end hover:text-white hover:underline"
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
