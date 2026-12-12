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
