import { loginSchema } from './login.dto.js';

describe('loginSchema', () => {
  
  const valid = {
    email: 'test@example.com',
    password: 'supersecurepassword123',
  };

  it('accept a valid payload', () => {
    const result = loginSchema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.data).toEqual(valid);
  });

  it('reject an invalid email', () => {
    const result = loginSchema.safeParse({ ...valid, email: 'not email' });
    expect(result.success).toBe(false);
  });

  it('normalize email (space and uppercase)', () => {
    const result = loginSchema.safeParse({
      ...valid,
      email: ' Test@Example.COM ',
    });
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe('test@example.com');
  });

  it('reject an empty password', () => {
    const result = loginSchema.safeParse({ ...valid, password: '' });
    expect(result.success).toBe(false);
  });

  // The register length policy must not apply to login
  it('accept a password of one character', () => {
    const result = loginSchema.safeParse({ ...valid, password: 'a' });
    expect(result.success).toBe(true);
  });

  it('accept a password that is the maximum length', () => {
    const result = loginSchema.safeParse({
      ...valid,
      password: 'a'.repeat(128),
    });
    expect(result.success).toBe(true);
  });

  it('reject password that is too long', () => {
    const result = loginSchema.safeParse({
      ...valid,
      password: 'a'.repeat(129),
    });
    expect(result.success).toBe(false);
  });

  // Spaces are part of the password: trimming would change the secret
  it('keep spaces in password', () => {
    const result = loginSchema.safeParse({ ...valid, password: ' secret ' });
    expect(result.success).toBe(true);
    expect(result.data?.password).toBe(' secret ');
  });

  it('reject a payload without email', () => {
    const result = loginSchema.safeParse({ password: valid.password });
    expect(result.success).toBe(false);
  });

  it('reject a payload without password', () => {
    const result = loginSchema.safeParse({ email: valid.email });
    expect(result.success).toBe(false);
  });

  it('strip unknown fields like role (mass assignment)', () => {
    const result = loginSchema.safeParse({ ...valid, role: 'ADMIN' });
    expect(result.success).toBe(true);
    expect(result.data).not.toHaveProperty('role');
  });
});
