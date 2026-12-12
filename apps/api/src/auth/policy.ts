import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { hash, argon2id } from 'argon2';

export const roles = [
  'CUSTOMER', 'SUPPORT_STAFF', 'SUPPORT_MANAGER', 'DELIVERY_STAFF', 'CASHIER', 'INVENTORY_STAFF',
] as const;
export type Role = typeof roles[number];
export type Portal = 'customer' | 'staff';

export function digest(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

export function canonicalIdentifier(portal: Portal, input: string): string | null {
  const trimmed = input.trim();
  if (portal === 'customer') {
    if (!/^(0|\+84)(3|5|7|8|9)\d{8}$/.test(trimmed)) return null;
    return trimmed.startsWith('0') ? '+84' + trimmed.slice(1) : trimmed;
  }
  return /^[a-z0-9._-]{1,64}$/i.test(trimmed) ? trimmed.toLowerCase() : null;
}

export function hashPassword(value: string) {
  return hash(value, { type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

const common = new Set([
  '123456789012345', '1234567890123456', '12345678901234567890',
  'passwordpassword', 'password1234567', 'qwertyuiopasdfgh', 'letmeinletmeinletmein',
  'iloveyouiloveyou', 'adminadminadmin', 'changemechangeme',
]);
let compromised: Set<string> | undefined;
let loadedCorpus: string | undefined;

export function acceptablePassword(password: string): boolean {
  const length = [...password].length;
  if (length < 15 || length > 64 || common.has(password.toLowerCase())) return false;
  const path = process.env.PASSWORD_BLOCKLIST_FILE;
  if (!compromised || loadedCorpus !== path) {
    const source = path && (existsSync(path) ? path : resolve('../../', path));
    const hashes = source ? readFileSync(source, 'utf8').split(/\r?\n/)
      .map(line => line.split(':', 1)[0].trim().toUpperCase())
      .filter(line => /^[A-F0-9]{40}$/.test(line)) : [];
    if (source && !hashes.length) throw new Error('The configured offline password corpus is empty.');
    compromised = new Set(hashes);
    loadedCorpus = path;
  }
  return !compromised.has(createHash('sha1').update(password).digest('hex').toUpperCase());
}
