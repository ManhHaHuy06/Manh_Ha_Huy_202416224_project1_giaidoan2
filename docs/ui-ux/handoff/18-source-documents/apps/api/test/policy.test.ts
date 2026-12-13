import { createHash, randomBytes } from 'node:crypto';
import { mkdtempSync, unlinkSync, rmdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { acceptablePassword, canonicalIdentifier } from '../src/auth/policy';

describe('AUTH policy', () => {
  it('canonicalizes the two Vietnamese phone forms and staff case', () => {
    expect(canonicalIdentifier('customer', '0300000001')).toBe('+84300000001');
    expect(canonicalIdentifier('customer', '+84300000001')).toBe('+84300000001');
    expect(canonicalIdentifier('staff', 'MANAGER.Demo')).toBe('manager.demo');
    expect(canonicalIdentifier('customer', 'manager.demo')).toBeNull();
  });

  it('verifies length boundaries, spaces, and the blocklist', () => {
    expect(acceptablePassword('x'.repeat(14))).toBe(false);
    expect(acceptablePassword('x'.repeat(15))).toBe(true);
    expect(acceptablePassword('x'.repeat(64))).toBe(true);
    expect(acceptablePassword('x'.repeat(65))).toBe(false);
    expect(acceptablePassword('chuoi dai co khoang trang')).toBe(true);
    expect(acceptablePassword('passwordpassword')).toBe(false);
  });
});

it('rejects a fingerprint from the configured offline corpus', () => {
  const password = randomBytes(20).toString('hex');
  const directory = mkdtempSync(join(tmpdir(), 'crm-corpus-'));
  const file = join(directory, 'deny.sha1');
  const previous = process.env.PASSWORD_BLOCKLIST_FILE;
  try {
    const fingerprint = createHash('sha1').update(password).digest('hex').toUpperCase();
    writeFileSync(file, fingerprint + ':42\n');
    process.env.PASSWORD_BLOCKLIST_FILE = file;
    expect(acceptablePassword(password)).toBe(false);
    expect(acceptablePassword(randomBytes(20).toString('hex'))).toBe(true);
  } finally {
    if (previous === undefined) delete process.env.PASSWORD_BLOCKLIST_FILE;
    else process.env.PASSWORD_BLOCKLIST_FILE = previous;
    unlinkSync(file);
    rmdirSync(directory);
  }
});
