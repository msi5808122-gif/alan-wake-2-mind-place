import React, { useState } from 'react';
import { BookOpen, Link2, Plus, Trash2, X } from 'lucide-react';
import { localizeBook, localizeChapter, localizePin } from '../i18n/seedTranslationsFa';
import { t } from '../i18n/translations';
import type { AppLang, BoardPin, CardStyle, MindPlaceVault, PinType } from '../types/mindplace';

interface PinDossierDrawerProps {
  lang: AppLang;
  pin: BoardPin;
  vault: MindPlaceVault;
  onClose: () => void;
  onOpenChapter: (bookId: string, chapterId: string) => void;
  onUpdatePin: (updated: BoardPin) => void;
  onDeletePin: (pinId: string) => void;
  onAddThread: (sourcePinId: string, targetPinId: string, reason: string) => void;
  onRemoveThread: (sourcePinId: string, targetPinId: string) => void;
  onFocusPin: (pin: BoardPin) => void;
}

export const PinDossierDrawer: React.FC<PinDossierDrawerProps> = ({
  lang,
  pin,
  vault,
  onClose,
  onOpenChapter,
  onUpdatePin,
  onDeletePin,
  onAddThread,
  onRemoveThread,
  onFocusPin,
}) => {
  const ui = t(lang);
  const [targetPinId, setTargetPinId] = useState('');
  const [threadReason, setThreadReason] = useState('');

  const displayPin = localizePin(pin, lang);
  const rawBook = vault.books.find((b) => b.id === pin.bookId);
  const rawChapter = rawBook?.chapters.find((c) => c.id === pin.chapterId);
  const book = rawBook ? localizeBook(rawBook, lang) : undefined;
  const chapter = rawChapter ? localizeChapter(rawChapter, lang) : undefined;

  const otherPins = vault.pins
    .filter(
      (other) =>
        other.id !== pin.id &&
        !pin.links.some((l) => l.targetPinId === other.id)
    )
    .map((p) => localizePin(p, lang));

  const incomingLinks = vault.pins.flatMap((other) =>
    other.links
      .filter((l) => l.targetPinId === pin.id)
      .map((l) => ({ fromPin: localizePin(other, lang), reason: l.reason }))
  );

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPinId) return;
    onAddThread(
      pin.id,
      targetPinId,
      threadReason.trim() ||
        (lang === 'fa' ? 'مفهوم مرتبط بین دوره‌ها' : 'Linked Investigation Concept')
    );
    setTargetPinId('');
    setThreadReason('');
  };

  return (
    <aside
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="mindplace-scroll fixed top-0 right-0 z-40 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#d4a373]/35 bg-[#120e0b] p-6 shadow-2xl"
      aria-label={lang === 'fa' ? 'پرونده پین روی تابلو' : 'Evidence Pin Dossier'}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-mono-code text-[11px] font-semibold tracking-widest text-[#d85447] uppercase">
            {pin.courseCode} · {lang === 'fa' ? 'شواهد روی تابلوی ذهن' : 'Case Board Evidence'}
          </div>
          <h2 dir="auto" className="font-display mt-1 text-2xl font-bold text-[#fff4e2]">
            {displayPin.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm border border-[#d4a373]/25 bg-[#1e1712] p-1.5 text-[#cfc2b2] hover:border-[#e89e43] hover:text-white"
          aria-label={ui.close}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Chapter Excerpt */}
      <div className="mt-4 rounded-sm border border-[#d4a373]/20 bg-[#19130e] p-4">
        <div className="font-mono-code text-[11px] text-[#e89e43]">
          {book?.title || pin.courseCode}
        </div>
        <p dir="auto" className="mt-1.5 text-sm leading-6 text-[#dfd5c7]">
          {chapter?.summary ||
            displayPin.subtitle ||
            (lang === 'fa'
              ? 'یادداشت پین‌شده از بایگانی کاخ ذهن شما.'
              : 'Pinned note from your Mind Place archive.')}
        </p>
        {pin.tags.length > 0 && (
          <div className="font-mono-code mt-2.5 text-[11px] text-[#a99681]">
            {ui.conceptsLabel}: {pin.tags.join(' · ')}
          </div>
        )}
      </div>

      {/* Card Visual Controls */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
            {ui.cardStyleLabel}
          </label>
          <select
            value={pin.cardStyle}
            onChange={(e) =>
              onUpdatePin({ ...pin, cardStyle: e.target.value as CardStyle })
            }
            className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1a1410] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#e89e43]"
          >
            <option value="polaroid">Polaroid Photo</option>
            <option value="index_card">Index Card</option>
            <option value="sticky_note">Yellow Sticky Note</option>
          </select>
        </div>

        <div>
          <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
            {ui.pinTypeLabel}
          </label>
          <select
            value={pin.type}
            onChange={(e) =>
              onUpdatePin({ ...pin, type: e.target.value as PinType })
            }
            className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1a1410] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#e89e43]"
          >
            <option value="clue">Clue</option>
            <option value="key_insight">Key Insight</option>
            <option value="question">Question</option>
            <option value="cross_link">Cross-Course Link</option>
          </select>
        </div>
      </div>

      {/* Red Thread Connections */}
      <div className="mt-5 flex-1">
        <div className="font-mono-code mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#e89e43]">
          <Link2 className="h-3.5 w-3.5" />
          {lang === 'fa' ? 'اتصالات نخ قرمز' : 'Red Thread Connections'} (
          {pin.links.length + incomingLinks.length})
        </div>

        <div className="space-y-2">
          {pin.links.map((link) => {
            const rawTarget = vault.pins.find((p) => p.id === link.targetPinId);
            if (!rawTarget) return null;
            const target = localizePin(rawTarget, lang);
            return (
              <div
                key={`out-${target.id}`}
                className="flex items-center justify-between gap-2 rounded-sm border border-white/10 bg-[#1a1410] px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => onFocusPin(rawTarget)}
                  className="min-w-0 flex-1 text-start"
                >
                  <div className="font-mono-code text-[10.5px] text-[#d85447]">
                    → {target.courseCode} · {link.reason}
                  </div>
                  <div className="truncate text-xs font-medium text-[#f0e6d6]">
                    {target.title}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveThread(pin.id, target.id)}
                  className="rounded-sm p-1 text-[#9b8977] hover:text-red-300"
                  title={ui.delete}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}

          {incomingLinks.map(({ fromPin, reason }) => (
            <div
              key={`in-${fromPin.id}`}
              className="flex items-center justify-between gap-2 rounded-sm border border-white/10 bg-[#1a1410] px-3 py-2"
            >
              <button
                type="button"
                onClick={() => onFocusPin(fromPin)}
                className="min-w-0 flex-1 text-start"
              >
                <div className="font-mono-code text-[10.5px] text-[#e89e43]">
                  ← {fromPin.courseCode} · {reason}
                </div>
                <div className="truncate text-xs font-medium text-[#f0e6d6]">
                  {fromPin.title}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onRemoveThread(fromPin.id, pin.id)}
                className="rounded-sm p-1 text-[#9b8977] hover:text-red-300"
                title={ui.delete}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Manual Thread */}
        {otherPins.length > 0 && (
          <form
            onSubmit={handleLinkSubmit}
            className="mt-3 space-y-2 rounded-sm border border-[#d4a373]/20 bg-[#17120e] p-3"
          >
            <div className="font-mono-code text-[11px] text-[#b49c82]">
              {lang === 'fa' ? 'کشیدن نخ قرمز جدید' : 'String New Red Thread'}
            </div>
            <select
              value={targetPinId}
              onChange={(e) => setTargetPinId(e.target.value)}
              className="w-full rounded-sm border border-[#d4a373]/25 bg-[#110d0a] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#e89e43]"
            >
              <option value="">
                {lang === 'fa' ? 'انتخاب کارت مقصد...' : 'Select target card...'}
              </option>
              {otherPins.map((op) => (
                <option key={op.id} value={op.id}>
                  [{op.courseCode}] {op.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              dir="auto"
              value={threadReason}
              onChange={(e) => setThreadReason(e.target.value)}
              placeholder={
                lang === 'fa'
                  ? 'علت ارتباط (مثلاً OSPF Area 0 مشترک)'
                  : 'Connection reason (e.g. Shared OSPF Area 0)'
              }
              className="w-full rounded-sm border border-[#d4a373]/25 bg-[#110d0a] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#e89e43]"
            />
            <button
              type="submit"
              disabled={!targetPinId}
              className="font-mono-code inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#d84545] bg-[#9b2323] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#b82b2b] disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" />
              {lang === 'fa' ? 'اتصال نخ قرمز' : 'Connect Thread'}
            </button>
          </form>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="mt-6 flex items-center gap-2 border-t border-[#d4a373]/20 pt-4">
        {rawBook && rawChapter && (
          <button
            type="button"
            onClick={() => onOpenChapter(rawBook.id, rawChapter.id)}
            className="font-mono-code inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-[#e89e43] bg-[#e89e43] px-3 py-2 text-xs font-semibold text-[#120d09] transition hover:bg-[#f1af5b]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {ui.openBook}
          </button>
        )}
        <button
          type="button"
          onClick={() => onDeletePin(pin.id)}
          className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-red-400/35 bg-[#241414] px-3 py-2 text-xs text-red-300 transition hover:border-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {ui.delete}
        </button>
      </div>
    </aside>
  );
};
