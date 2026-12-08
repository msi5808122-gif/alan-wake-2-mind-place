import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  FolderLock,
  KeyRound,
  Lock,
  Network,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TerminalSquare,
  Trash2,
  X,
} from 'lucide-react';
import { normalizeCourseCode, searchCabinetRecords } from '../engine/knowledgeGraph';
import { classifyCabinetWithFallback } from '../engine/localFallbackAi';
import { localizeCabinetRecord } from '../i18n/seedTranslationsFa';
import { t } from '../i18n/translations';
import type {
  AppLang,
  CabinetClassification,
  CabinetDrawerId,
  CabinetRecord,
  MindPlaceVault,
} from '../types/mindplace';

interface FilingCabinetModalProps {
  lang: AppLang;
  vault: MindPlaceVault;
  hasPasscode: boolean;
  initialDrawer?: CabinetDrawerId | 'ALL';
  onLockNow: () => void;
  onOpenSecurityModal: () => void;
  onClose: () => void;
  onSaveRecord: (record: CabinetRecord) => void;
  onDeleteRecord: (recordId: string) => void;
}

const CLASS_BADGES: Record<CabinetClassification, string> = {
  OPERATIONAL: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  CONFIDENTIAL: 'border-amber-500/40 bg-amber-950/50 text-amber-300',
  RESTRICTED: 'border-orange-500/45 bg-orange-950/50 text-orange-300',
  'TOP SECRET': 'border-red-500/50 bg-red-950/60 text-red-300',
};

export const FilingCabinetModal: React.FC<FilingCabinetModalProps> = ({
  lang,
  vault,
  hasPasscode,
  initialDrawer,
  onLockNow,
  onOpenSecurityModal,
  onClose,
  onSaveRecord,
  onDeleteRecord,
}) => {
  const ui = t(lang);

  const drawers: Array<{
    id: CabinetDrawerId | 'ALL';
    num: string;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = useMemo(
    () => [
      {
        id: 'ALL',
        num: '00',
        label: ui.allDrawers,
        subtitle: lang === 'fa' ? 'آرشیو کامل پرونده‌ها' : 'Complete special archive',
        icon: <FolderLock className="h-4 w-4" />,
      },
      {
        id: 'credentials',
        num: '01',
        label: ui.drawerCreds,
        subtitle: lang === 'fa' ? 'کلیدهای SSH، رمزها، توکن‌ها' : 'SSH fingerprints, PSKs, tokens',
        icon: <KeyRound className="h-4 w-4" />,
      },
      {
        id: 'topologies',
        num: '02',
        label: ui.drawerTopos,
        subtitle: lang === 'fa' ? 'نقشه VLAN، طرح آدرس IP' : 'VLAN matrices, IP plans, ASNs',
        icon: <Network className="h-4 w-4" />,
      },
      {
        id: 'configs',
        num: '03',
        label: ui.drawerConfigs,
        subtitle: 'IOS, RouterOS, Bash, PowerShell',
        icon: <TerminalSquare className="h-4 w-4" />,
      },
      {
        id: 'classified',
        num: '04',
        label: ui.drawerClassified,
        subtitle: lang === 'fa' ? 'گزارش‌های ویژه و نکات محرمانه' : 'Post-mortems & special notes',
        icon: <ShieldAlert className="h-4 w-4" />,
      },
    ],
    [lang, ui]
  );

  const localizedRecords = useMemo(
    () => vault.cabinetRecords.map((r) => localizeCabinetRecord(r, lang)),
    [vault.cabinetRecords, lang]
  );

  const [activeDrawer, setActiveDrawer] = useState<CabinetDrawerId | 'ALL'>(
    initialDrawer ?? 'ALL'
  );
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    vault.cabinetRecords[0]?.id ?? null
  );
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [formDrawer, setFormDrawer] = useState<CabinetDrawerId>('classified');
  const [formCourse, setFormCourse] = useState('CCNA');
  const [formTitle, setFormTitle] = useState('');
  const [formClass, setFormClass] = useState<CabinetClassification>('CONFIDENTIAL');
  const [formSecret, setFormSecret] = useState(false);
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);

  const filtered = useMemo(
    () => searchCabinetRecords(localizedRecords, query, activeDrawer),
    [localizedRecords, query, activeDrawer]
  );

  const selectedRecord =
    filtered.find((r) => r.id === selectedId) || filtered[0] || null;

  const startCreate = () => {
    setIsCreating(true);
    setIsEditing(true);
    setFormDrawer(activeDrawer === 'ALL' ? 'classified' : activeDrawer);
    setFormCourse('CCNA');
    setFormTitle('');
    setFormClass('CONFIDENTIAL');
    setFormSecret(false);
    setFormContent('');
    setFormTags('');
    setAiNote(null);
  };

  const startEdit = (rec: CabinetRecord) => {
    setIsCreating(false);
    setIsEditing(true);
    setFormDrawer(rec.drawer);
    setFormCourse(rec.courseCode);
    setFormTitle(rec.title);
    setFormClass(rec.classification);
    setFormSecret(Boolean(rec.secretMode));
    setFormContent(rec.content);
    setFormTags(rec.tags.join(', '));
    setAiNote(null);
  };

  const handleAiClassify = async () => {
    if (!formTitle.trim() || !formContent.trim()) {
      setAiNote(
        lang === 'fa'
          ? 'ابتدا عنوان و محتوای پرونده را وارد کنید.'
          : 'Enter a title and content first to run AI classification.'
      );
      return;
    }
    setAiBusy(true);
    setAiNote(null);
    try {
      const data = await classifyCabinetWithFallback({
        title: formTitle,
        content: formContent,
        preferredCourse: formCourse,
      });
      if (data.drawer) setFormDrawer(data.drawer as CabinetDrawerId);
      if (data.classification) setFormClass(data.classification as CabinetClassification);
      if (typeof data.secretMode === 'boolean') setFormSecret(data.secretMode);
      if (data.courseCode) setFormCourse(normalizeCourseCode(data.courseCode));
      if (Array.isArray(data.tags)) setFormTags(data.tags.join(', '));
      setAiNote(
        lang === 'fa'
          ? `در کشوی [${String(data.drawer).toUpperCase()}] با سطح ${data.classification} دسته‌بندی شد.`
          : `Classified into Drawer [${String(data.drawer).toUpperCase()}] as ${data.classification}.`
      );
    } catch (err) {
      setAiNote(err instanceof Error ? err.message : 'Unable to reach AI classification.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const id = isCreating || !selectedRecord ? `cab_${Date.now()}` : selectedRecord.id;
    const tags = formTags
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    const record: CabinetRecord = {
      id,
      drawer: formDrawer,
      courseCode: normalizeCourseCode(formCourse),
      title: formTitle.trim(),
      classification: formClass,
      secretMode: formSecret,
      content: formContent,
      tags,
      updatedAt: new Date().toISOString(),
    };
    onSaveRecord(record);
    setSelectedId(id);
    setActiveDrawer(formDrawer);
    setIsEditing(false);
    setIsCreating(false);
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={ui.cabinetHeading}
    >
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded border border-[#d4a373]/45 bg-[#120e0b] shadow-2xl">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4a373]/25 bg-[#191410] px-5 py-3.5">
          <div>
            <div className="font-mono-code text-[11px] font-semibold tracking-widest text-[#e89e43] uppercase">
              {ui.cabinetEyebrow}
            </div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold text-[#fff4e2]">
                {ui.cabinetHeading}
              </h2>
              {hasPasscode && (
                <span className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-emerald-500/40 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  {ui.unlockedBadge}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenSecurityModal}
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/40 bg-[#231a13] px-3 py-1.5 text-xs font-medium text-[#f5be72] hover:border-[#e89e43]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {hasPasscode ? ui.lockManageBtn : ui.lockSetBtn}
            </button>
            {hasPasscode && (
              <button
                type="button"
                onClick={onLockNow}
                className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-amber-500/50 bg-[#2c1d10] px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-[#3c2715]"
              >
                <Lock className="h-3.5 w-3.5" />
                {ui.lockNowBtn}
              </button>
            )}
            <button
              type="button"
              onClick={startCreate}
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#b82b2b] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#cf3737]"
            >
              <Plus className="h-3.5 w-3.5" />
              {ui.storeClassifiedFile}
            </button>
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

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Left: 4 Physical Drawers */}
          <aside className="mindplace-scroll w-full shrink-0 border-b border-[#d4a373]/20 bg-[#15110d] p-3 md:w-64 md:border-e md:border-b-0">
            <div className="font-mono-code mb-2 px-1 text-[10.5px] font-semibold tracking-wider text-[#9b8977] uppercase">
              {ui.cabinetDrawers}
            </div>
            <div className="space-y-1.5">
              {drawers.map((d) => {
                const count =
                  d.id === 'ALL'
                    ? localizedRecords.length
                    : localizedRecords.filter((r) => r.drawer === d.id).length;
                const active = activeDrawer === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setActiveDrawer(d.id);
                      setIsEditing(false);
                    }}
                    className={`flex w-full items-start gap-2.5 rounded-sm border px-3 py-2.5 text-start transition ${
                      active
                        ? 'border-[#e89e43] bg-[#2a1d13] text-white'
                        : 'border-white/8 bg-white/[0.02] text-[#cfc2b2] hover:border-[#d4a373]/40'
                    }`}
                  >
                    <span className="mt-0.5 text-[#e89e43]">{d.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{d.label}</span>
                        <span className="font-mono-code text-[10.5px] text-[#a99681]">
                          {count}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#8f7f6d]">{d.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Middle: Record List */}
          <div className="mindplace-scroll flex w-full shrink-0 flex-col border-b border-[#d4a373]/20 bg-[#110d0a] md:w-76 md:border-e md:border-b-0">
            <div className="border-b border-[#d4a373]/15 p-3">
              <div className="flex items-center gap-2 rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 text-[#a99681]" />
                <input
                  type="text"
                  dir="auto"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={ui.filterCabinetPlaceholder}
                  className="w-full bg-transparent text-xs text-white outline-none placeholder:text-[#7e7060]"
                />
              </div>
            </div>
            <div className="mindplace-scroll flex-1 space-y-1.5 overflow-y-auto p-3">
              {filtered.length === 0 ? (
                <div className="rounded-sm border border-white/8 bg-[#18120e] p-3 text-xs text-[#9b8977]">
                  {ui.noCabinetMatch}
                </div>
              ) : (
                filtered.map((rec) => {
                  const isSel = selectedRecord?.id === rec.id && !isCreating;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(rec.id);
                        setIsEditing(false);
                        setIsCreating(false);
                      }}
                      className={`w-full rounded-sm border p-2.5 text-start transition ${
                        isSel
                          ? 'border-[#e89e43] bg-[#2a1d13] text-white'
                          : 'border-white/8 bg-white/[0.02] text-[#cfc2b2] hover:border-[#d4a373]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-[10px] font-semibold text-[#e89e43]">
                          {rec.courseCode} · {rec.drawer.toUpperCase()}
                        </span>
                        <span
                          className={`font-mono-code rounded-sm border px-1.5 py-0.5 text-[9.5px] ${
                            CLASS_BADGES[rec.classification]
                          }`}
                        >
                          {rec.classification}
                        </span>
                      </div>
                      <div dir="auto" className="mt-1 text-xs font-semibold leading-snug">
                        {rec.title}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Record Dossier / Editor */}
          <section className="mindplace-scroll flex-1 overflow-y-auto bg-[#0f0c09] p-5 md:p-6">
            {isEditing ? (
              <form onSubmit={handleSave} className="mx-auto max-w-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-[#d4a373]/20 pb-2.5">
                  <h3 className="font-display text-xl font-bold text-[#fff4e2]">
                    {isCreating ? ui.storeClassifiedFile : ui.edit}
                  </h3>
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={handleAiClassify}
                    className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43]/60 bg-[#2a1d12] px-2.5 py-1 text-[11px] font-medium text-[#f5be72] hover:bg-[#3a2819] disabled:opacity-50"
                  >
                    <Sparkles className="h-3 w-3" />
                    {aiBusy ? ui.aiClassifying : ui.aiClassifyRecord}
                  </button>
                </div>

                {aiNote && (
                  <div className="rounded-sm border border-[#e89e43]/40 bg-[#22170e] px-3 py-2 text-xs text-[#f6ead9]">
                    {aiNote}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                      {ui.cabinetDrawers}
                    </label>
                    <select
                      value={formDrawer}
                      onChange={(e) => setFormDrawer(e.target.value as CabinetDrawerId)}
                      className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-2.5 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                    >
                      <option value="credentials">01 · {ui.drawerCreds}</option>
                      <option value="topologies">02 · {ui.drawerTopos}</option>
                      <option value="configs">03 · {ui.drawerConfigs}</option>
                      <option value="classified">04 · {ui.drawerClassified}</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                      {ui.courseCodeLabel}
                    </label>
                    <input
                      type="text"
                      value={formCourse}
                      onChange={(e) => setFormCourse(e.target.value)}
                      className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-2.5 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                    />
                  </div>
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                      {lang === 'fa' ? 'سطح طبقه‌بندی' : 'Clearance Level'}
                    </label>
                    <select
                      value={formClass}
                      onChange={(e) => setFormClass(e.target.value as CabinetClassification)}
                      className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-2.5 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                    >
                      <option value="OPERATIONAL">OPERATIONAL</option>
                      <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                      <option value="RESTRICTED">RESTRICTED</option>
                      <option value="TOP SECRET">TOP SECRET</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                    {ui.topicTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    dir="auto"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder={
                      lang === 'fa'
                        ? 'مثلاً: کلید SSH روتر مرکزی / رمز عبور سوئیچ'
                        : 'e.g. Core Router SSH Keys / Switch Password Vault'
                    }
                    className="w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
                  />
                </div>

                <div>
                  <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                    {ui.contentLabel}
                  </label>
                  <textarea
                    required
                    rows={8}
                    dir="auto"
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] p-3 text-xs leading-6 text-white outline-none focus:border-[#e89e43]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="font-mono-code mb-1 block text-[11px] text-[#a99681]">
                      {ui.tagsLabel}
                    </label>
                    <input
                      type="text"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      placeholder="ssh, vpn, credentials"
                      className="font-mono-code w-full rounded-sm border border-[#d4a373]/30 bg-[#1b1510] px-3 py-2 text-xs text-white outline-none focus:border-[#e89e43]"
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-[#f0e6d6]">
                      <input
                        type="checkbox"
                        checked={formSecret}
                        onChange={(e) => setFormSecret(e.target.checked)}
                        className="accent-[#e89e43]"
                      />
                      {lang === 'fa'
                        ? 'مخفی‌سازی محتوا زیر ماسک محرمانه'
                        : 'Redact content behind Confidential Mask'}
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setIsCreating(false);
                    }}
                    className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#1e1712] px-4 py-2 text-xs text-[#dfd5c7]"
                  >
                    {ui.cancel}
                  </button>
                  <button
                    type="submit"
                    className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43] bg-[#e89e43] px-4 py-2 text-xs font-semibold text-[#120d09]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {ui.fileInCabinet}
                  </button>
                </div>
              </form>
            ) : selectedRecord ? (
              <div className="mx-auto max-w-2xl space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d4a373]/20 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-semibold text-[#e89e43]">
                        {selectedRecord.courseCode} · DRAWER {selectedRecord.drawer.toUpperCase()}
                      </span>
                      <span
                        className={`font-mono-code rounded-sm border px-2 py-0.5 text-[10px] font-semibold ${
                          CLASS_BADGES[selectedRecord.classification]
                        }`}
                      >
                        {selectedRecord.classification}
                      </span>
                    </div>
                    <h3 dir="auto" className="font-display mt-1.5 text-2xl font-bold text-[#fff4e2]">
                      {selectedRecord.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(selectedRecord)}
                      className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-[#d4a373]/30 bg-[#1e1712] px-2.5 py-1 text-xs text-[#f0e6d6] hover:border-[#e89e43]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {ui.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(selectedRecord.id)}
                      className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-red-400/30 bg-[#241313] px-2.5 py-1 text-xs text-red-300 hover:border-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {ui.shred}
                    </button>
                  </div>
                </div>

                {selectedRecord.secretMode && !revealedIds.has(selectedRecord.id) ? (
                  <div className="rounded-sm border border-red-500/40 bg-[#191111] p-6 text-center">
                    <ShieldAlert className="mx-auto mb-2 h-7 w-7 text-red-400" />
                    <div className="font-mono-code text-xs font-semibold text-red-200 uppercase">
                      {ui.redactedTitle}
                    </div>
                    <p className="mt-1 text-xs text-[#b5a39b]">{ui.redactedDesc}</p>
                    <button
                      type="button"
                      onClick={() => toggleReveal(selectedRecord.id)}
                      className="font-mono-code mt-4 inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43]/60 bg-[#2a1d12] px-3.5 py-1.5 text-xs font-medium text-[#f5be72] hover:bg-[#3a2819]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {ui.revealContent}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedRecord.secretMode && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => toggleReveal(selectedRecord.id)}
                          className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/30 bg-[#1c1510] px-2.5 py-1 text-[11px] text-[#d8cbbb] hover:border-[#e89e43]"
                        >
                          <EyeOff className="h-3 w-3" />
                          {ui.hideContent}
                        </button>
                      </div>
                    )}
                    <pre
                      dir="auto"
                      className="font-mono-code overflow-x-auto rounded-sm border border-[#d4a373]/25 bg-[#16120e] p-4 text-xs leading-6 whitespace-pre-wrap text-[#f1e5d3]"
                    >
                      {selectedRecord.content}
                    </pre>
                  </div>
                )}

                <div className="font-mono-code flex flex-wrap items-center justify-between gap-2 border-t border-[#d4a373]/15 pt-3 text-[11px] text-[#9b8977]">
                  <span>
                    {ui.conceptsLabel}: {selectedRecord.tags.join(' · ') || '—'}
                  </span>
                  <span>{new Date(selectedRecord.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-sm text-[#a99681]">
                <FolderLock className="mb-2 h-8 w-8 text-[#e89e43]/60" />
                <p>{ui.noCabinetMatch}</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
