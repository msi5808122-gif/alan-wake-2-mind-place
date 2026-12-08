import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Timer,
  X,
} from 'lucide-react';
import { buildTopicProfile, type TopicProfileResult } from '../engine/knowledgeGraph';
import { runSemanticQueryWithFallback } from '../engine/localFallbackAi';
import { t } from '../i18n/translations';
import type { AppLang, MindPlaceVault } from '../types/mindplace';

interface ProfilingDeskModalProps {
  lang: AppLang;
  vault: MindPlaceVault;
  onClose: () => void;
  onOpenChapter: (bookId: string, chapterId: string) => void;
  onCreateTaskFromProfile: (title: string, courseCode: string) => void;
}

const FOCUS_SECONDS = 25 * 60;

export const ProfilingDeskModal: React.FC<ProfilingDeskModalProps> = ({
  lang,
  vault,
  onClose,
  onOpenChapter,
  onCreateTaskFromProfile,
}) => {
  const ui = t(lang);
  const [topic, setTopic] = useState('OSPF');
  const [profile, setProfile] = useState<TopicProfileResult>(() =>
    buildTopicProfile(vault, 'OSPF', lang)
  );
  const [aiSynthesis, setAiSynthesis] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  // Detective Focus Shift Timer
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    setProfile(buildTopicProfile(vault, topic, lang));
  }, [lang, vault]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleProfileRun = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const res = buildTopicProfile(vault, topic, lang);
    setProfile(res);
    setAiSynthesis(null);
  };

  const handleAiDeepProfile = async () => {
    if (!topic.trim()) return;
    setAiBusy(true);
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
      const data = await runSemanticQueryWithFallback(topic, chapters);
      if (data.answer) {
        setAiSynthesis(data.answer);
      }
    } catch {
      // Offline mode still shows deterministic profile cleanly
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ui.profilingHeading}
    >
      <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded border border-[#d4a373]/45 bg-[#120e0b] shadow-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4a373]/25 bg-[#19130e] px-5 py-3.5">
          <div>
            <div className="font-mono-code text-[11px] font-semibold tracking-widest text-[#e89e43] uppercase">
              {ui.profilingEyebrow}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#fff4e2]">
              {ui.profilingHeading}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Compact Focus Timer */}
            <div className="flex items-center gap-2 rounded-sm border border-[#d4a373]/30 bg-[#1e1712] px-2.5 py-1.5">
              <Timer className="h-3.5 w-3.5 text-[#e89e43]" />
              <span className="font-mono-code text-xs font-bold text-[#fff4e2]">
                {mins}:{secs}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? ui.pauseFocus : ui.startFocus}
                className="rounded-sm bg-[#2b2017] p-1 text-[#e89e43] hover:bg-[#3a2b1e]"
              >
                {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(FOCUS_SECONDS);
                }}
                aria-label={ui.resetFocus}
                className="rounded-sm bg-[#2b2017] p-1 text-[#cbb8a1] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/30 bg-[#1f1712] px-3 py-1.5 text-xs text-[#e8dccb] hover:border-[#e89e43]"
            >
              <X className="h-3.5 w-3.5" />
              {ui.close}
            </button>
          </div>
        </header>

        <div className="border-b border-[#d4a373]/15 bg-[#16110d] px-5 py-3">
          <p className="mb-2.5 text-xs text-[#cbbba8]">{ui.profilingDesc}</p>
          <form onSubmit={handleProfileRun} className="flex flex-wrap gap-2">
            <input
              type="text"
              dir="auto"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={ui.profilingTopicPlaceholder}
              className="min-w-[220px] flex-1 rounded-sm border border-[#d4a373]/35 bg-[#1d1610] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
            />
            <button
              type="submit"
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43] bg-[#e89e43] px-3.5 py-2 text-xs font-semibold text-[#120d09] hover:bg-[#f1af5b]"
            >
              <Compass className="h-3.5 w-3.5" />
              {ui.runProfileBtn}
            </button>
            <button
              type="button"
              disabled={aiBusy}
              onClick={handleAiDeepProfile}
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/40 bg-[#241b13] px-3 py-2 text-xs text-[#f5be72] hover:border-[#e89e43] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiBusy ? ui.profilingRunning : ui.aiSynthesize}
            </button>
          </form>
        </div>

        <div className="mindplace-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {aiSynthesis && (
            <div
              dir="auto"
              className="rounded-sm border border-[#e89e43]/45 bg-[#21170e] p-4 text-xs leading-6 text-[#f6ead9]"
            >
              <div className="font-mono-code mb-1 text-[10.5px] font-semibold text-[#e89e43] uppercase">
                AI Mind Echo
              </div>
              {aiSynthesis}
            </div>
          )}

          {/* Traps & Verification */}
          <div className="rounded-sm border border-red-400/30 bg-[#1c1212] p-4">
            <div className="font-mono-code mb-2 flex items-center gap-1.5 text-xs font-semibold text-red-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              {ui.commonTrapsTitle}
            </div>
            <ul className="space-y-1.5 text-xs leading-5 text-[#f2dede]">
              {profile.traps.map((trap, i) => (
                <li key={i}>• {trap}</li>
              ))}
            </ul>
          </div>

          {/* Commands */}
          {profile.keyCommands.length > 0 && (
            <div className="rounded-sm border border-[#4a6b48]/40 bg-[#0d110e] p-4">
              <div className="font-mono-code mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#9de396]">
                <Terminal className="h-3.5 w-3.5" />
                {ui.coreInsightsTitle}
              </div>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {profile.keyCommands.map((cmd, idx) => (
                  <code
                    key={idx}
                    className="font-mono-code rounded-sm border border-[#4a6b48]/45 bg-[#151e16] px-2.5 py-1 text-xs text-[#a9efa2]"
                  >
                    {cmd}
                  </code>
                ))}
              </div>
            </div>
          )}

          {/* Matched Evidence */}
          <div className="space-y-2">
            <div className="font-mono-code text-xs font-semibold text-[#e89e43]">
              {ui.relatedEvidenceTitle} ({profile.matchedHits.length})
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {profile.matchedHits.map((hit) => (
                <button
                  key={hit.chapterId}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenChapter(hit.bookId, hit.chapterId);
                  }}
                  className="rounded-sm border border-[#d4a373]/25 bg-[#19130e] p-3 text-start transition hover:border-[#e89e43]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[10.5px] font-semibold text-[#e89e43]">
                      {hit.courseCode}
                    </span>
                    <BookOpen className="h-3.5 w-3.5 text-[#cbb8a1]" />
                  </div>
                  <div dir="auto" className="mt-1 text-xs font-semibold text-[#fff4e2]">
                    {hit.chapterTitle}
                  </div>
                  <div dir="auto" className="mt-1 line-clamp-2 text-[11px] text-[#baa68e]">
                    {hit.snippet}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Convert to Board Task */}
          <div className="flex flex-wrap gap-2 border-t border-[#d4a373]/20 pt-3">
            {profile.suggestedTasks.map((tsk, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onCreateTaskFromProfile(tsk, profile.matchedHits[0]?.courseCode || 'MISC')}
                className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/35 bg-[#201711] px-3 py-1.5 text-xs text-[#f5be72] hover:border-[#e89e43]"
              >
                <CheckSquare className="h-3.5 w-3.5" />
                {ui.turnIntoTask}: {tsk}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
