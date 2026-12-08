import type { VaultSecurity } from '../types/mindplace';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createVaultPasscode(
  passcode: string,
  options: { lockCabinet?: boolean; lockMisc?: boolean } = {}
): Promise<VaultSecurity> {
  const trimmed = passcode.trim();
  if (trimmed.length < 4) {
    throw new Error('Passcode must be at least 4 characters.');
  }
  const saltBytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(saltBytes);
  const saltHex = toHex(saltBytes);
  const hashHex = await sha256Hex(`${saltHex}:${trimmed}`);
  return {
    saltHex,
    hashHex,
    lockCabinet: options.lockCabinet ?? true,
    lockMisc: options.lockMisc ?? false,
  };
}

export async function verifyVaultPasscode(
  passcode: string,
  security: Pick<VaultSecurity, 'saltHex' | 'hashHex'> | null | undefined
): Promise<boolean> {
  if (!security || !security.saltHex || !security.hashHex) return true;
  const candidate = await sha256Hex(`${security.saltHex}:${passcode.trim()}`);
  return timingSafeEqualHex(candidate, security.hashHex);
}
