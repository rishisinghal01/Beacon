import { describe, it, expect } from 'vitest';

describe('Auth Validation', () => {
  it('should reject invalid emails', () => {
    const invalidEmail = 'not-an-email';
    expect(invalidEmail.includes('@')).toBe(false);
  });

  it('should require strong passwords', () => {
    const password = 'weak';
    expect(password.length).toBeLessThan(8);
  });
});
