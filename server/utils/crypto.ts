import crypto from 'node:crypto';

const SCRYPT_PREFIX = 'scrypt$';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

let fallbackRuntimeSecret: string | null = null;

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured) {
    return configured;
  }
  if (!fallbackRuntimeSecret) {
    fallbackRuntimeSecret = crypto.randomBytes(32).toString('hex');
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[Security] ADMIN_SESSION_SECRET is not set. Using an ephemeral runtime secret; set ADMIN_SESSION_SECRET in your environment so admin sessions persist across restarts.'
      );
    }
  }
  return fallbackRuntimeSecret;
}

export function isHashedPassword(stored?: string | null): boolean {
  return typeof stored === 'string' && stored.startsWith(SCRYPT_PREFIX);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

export function verifyPassword(password: string, stored?: string | null): boolean {
  if (!password || !stored) return false;

  if (stored.startsWith(SCRYPT_PREFIX)) {
    const parts = stored.split('$');
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    if (!salt || !expectedHex) return false;

    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  // Backward-compatible timing-safe comparison for legacy seeded/plaintext records
  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(stored, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function sanitizeUser<T extends { toObject?: () => Record<string, unknown> }>(
  user: T | null | undefined
): Record<string, unknown> | null {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...(user as Record<string, unknown>) };
  delete obj.password;
  return obj;
}

export interface AdminTokenPayload {
  username: string;
  email: string;
  name: string;
  role: 'admin';
  exp: number;
}

export function signAdminToken(payload: Omit<AdminTokenPayload, 'exp'>): string {
  const fullPayload: AdminTokenPayload = {
    ...payload,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(providedSig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (!parsed || parsed.role !== 'admin' || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
