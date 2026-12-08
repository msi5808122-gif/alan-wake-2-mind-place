import React, { useState } from 'react';
import { KeyRound, Lock, ShieldCheck, ShieldOff, Unlock, X } from 'lucide-react';
import { t } from '../i18n/translations';
import type { AppLang, VaultSecurity } from '../types/mindplace';
import { createVaultPasscode, verifyVaultPasscode } from '../utils/security';

export type LockModalMode = 'unlock' | 'setup' | 'manage';

interface VaultLockModalProps {
  lang: AppLang;
  mode: LockModalMode;
  security: VaultSecurity | null | undefined;
  onClose: () => void;
  onUnlocked: () => void;
  onSaveSecurity: (next: VaultSecurity | null) => void;
}

export const VaultLockModal: React.FC<VaultLockModalProps> = ({
  lang,
  mode,
  security,
  onClose,
  onUnlocked,
  onSaveSecurity,
}) => {
  const ui = t(lang);
  const [passcode, setPasscode] = useState('');
  const [confirm, setConfirm] = useState('');
  const [currentPass, setCurrentPass] = useState('');
  const [lockMisc, setLockMisc] = useState(Boolean(security?.lockMisc));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const ok = await verifyVaultPasscode(passcode, security);
      if (!ok) {
        setError(ui.wrongPasscode);
        return;
      }
      onUnlocked();
    } finally {
      setBusy(false);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passcode.trim().length < 4) {
      setError(ui.passcodeTooShort);
      return;
    }
    if (passcode.trim() !== confirm.trim()) {
      setError(ui.passcodeMismatch);
      return;
    }
    setBusy(true);
    try {
      if (mode === 'manage' && security) {
        const currentOk = await verifyVaultPasscode(currentPass, security);
        if (!currentOk) {
          setError(ui.wrongPasscode);
          return;
        }
      }
      const next = await createVaultPasscode(passcode, { lockCabinet: true, lockMisc });
      onSaveSecurity(next);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveLock = async () => {
    if (!security) return;
    setError(null);
    setBusy(true);
    try {
      const ok = await verifyVaultPasscode(currentPass, security);
      if (!ok) {
        setError(ui.wrongPasscode);
        return;
      }
      onSaveSecurity(null);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'unlock' ? ui.lockedTitle : ui.setupLockTitle}
    >
      <div className="w-full max-w-md rounded border border-[#d4a373]/45 bg-[#14100d] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#d4a373]/20 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#e89e43]/40 bg-[#241911] text-[#e89e43]">
              {mode === 'unlock' ? <Lock className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#fff4e2]">
                {mode === 'unlock' ? ui.lockedTitle : ui.setupLockTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#b49c82]">
                {mode === 'unlock' ? ui.lockedSubtitle : ui.setupLockSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className="rounded-sm border border-[#d4a373]/25 bg-[#1e1712] p-1.5 text-[#cfc2b2] hover:border-[#e89e43]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-sm border border-red-400/40 bg-red-950/50 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        {mode === 'unlock' ? (
          <form onSubmit={handleUnlockSubmit} className="mt-4 space-y-4">
            <div>
              <label className="font-mono-code mb-1 block text-xs text-[#b49c82]">
                {ui.enterPasscode}
              </label>
              <input
                type="password"
                autoFocus
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="font-mono-code w-full rounded-sm border border-[#d4a373]/35 bg-[#1c1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#1e1712] px-4 py-2 text-xs text-[#dfd5c7]"
              >
                {ui.cancel}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43] bg-[#e89e43] px-4 py-2 text-xs font-semibold text-[#120d09] hover:bg-[#f1af5b] disabled:opacity-50"
              >
                <Unlock className="h-3.5 w-3.5" />
                {ui.unlockBtn}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSetupSubmit} className="mt-4 space-y-3.5">
            {mode === 'manage' && security && (
              <div>
                <label className="font-mono-code mb-1 block text-xs text-[#b49c82]">
                  {ui.currentPasscode}
                </label>
                <input
                  type="password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className="font-mono-code w-full rounded-sm border border-[#d4a373]/35 bg-[#1c1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
                />
              </div>
            )}

            <div>
              <label className="font-mono-code mb-1 block text-xs text-[#b49c82]">
                {ui.enterPasscode}
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="font-mono-code w-full rounded-sm border border-[#d4a373]/35 bg-[#1c1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
              />
            </div>

            <div>
              <label className="font-mono-code mb-1 block text-xs text-[#b49c82]">
                {ui.confirmPasscode}
              </label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="font-mono-code w-full rounded-sm border border-[#d4a373]/35 bg-[#1c1510] px-3 py-2 text-sm text-white outline-none focus:border-[#e89e43]"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-white/10 bg-[#19130e] px-3 py-2 text-xs text-[#e8dccb]">
              <input
                type="checkbox"
                checked={lockMisc}
                onChange={(e) => setLockMisc(e.target.checked)}
                className="accent-[#e89e43]"
              />
              {ui.lockAlsoMiscLabel}
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {mode === 'manage' && security ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleRemoveLock}
                  className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-red-400/35 bg-[#291313] px-3 py-2 text-xs text-red-200 hover:border-red-400"
                >
                  <ShieldOff className="h-3.5 w-3.5" />
                  {ui.removeLockBtn}
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#1e1712] px-3 py-2 text-xs text-[#dfd5c7]"
                >
                  {ui.cancel}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43] bg-[#e89e43] px-3.5 py-2 text-xs font-semibold text-[#120d09] hover:bg-[#f1af5b]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {ui.enableLockBtn}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
