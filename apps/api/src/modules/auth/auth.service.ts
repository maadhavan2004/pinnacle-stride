import crypto from 'node:crypto';
import * as argon2 from 'argon2';
import { eq } from 'drizzle-orm';
import { loginSchema } from '@ps/schemas';
import { db, isDatabaseSchemaReady } from '../../db';
import { users } from '../../db/schema';
import { BadRequestError, UnauthorizedError } from '../../common/errors';

export interface SessionPayload {
  sub: string;
  email: string;
  displayName: string;
  role: 'OWNER' | 'EDITOR' | 'VIEWER';
  exp: number;
}

function getSigningSecret(): string {
  const secret =
    process.env.JWT_ACCESS_SECRET ||
    process.env.COOKIE_SECRET ||
    (process.env.NODE_ENV !== 'production'
      ? 'pinnaclestride_dev_only_fallback_secret_change_in_prod'
      : '');

  if (!secret) {
    throw new Error('JWT_ACCESS_SECRET or COOKIE_SECRET must be set in production');
  }
  return secret;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [body, sig] = parts;
  if (!body || !sig) return null;

  try {
    const expected = crypto
      .createHmac('sha256', getSigningSecret())
      .update(body)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (!decoded.sub || !decoded.email || !decoded.role) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function loginAdmin(payload: unknown) {
  const parseResult = loginSchema.safeParse(payload);
  if (!parseResult.success) {
    throw new BadRequestError('Invalid credentials format');
  }

  const { email, password } = parseResult.data;

  let user: typeof users.$inferSelect | undefined;

  if (isDatabaseSchemaReady()) {
    user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
  } else if (process.env.NODE_ENV !== 'production') {
    const devEmail = process.env.ADMIN_DEV_EMAIL;
    const devPass = process.env.ADMIN_DEV_PASSWORD;
    if (devEmail && devPass && email === devEmail && password === devPass) {
      const token = signSessionToken({
        sub: 'dev-admin',
        email: devEmail,
        displayName: 'Local Admin',
        role: 'OWNER',
      });
      return {
        user: {
          id: 'dev-admin',
          email: devEmail,
          displayName: 'Local Admin',
          role: 'OWNER' as const,
        },
        token,
      };
    }
  }

  if (!user || !user.isActive) {
    throw new UnauthorizedError('Invalid email or password.');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new UnauthorizedError(
      'Account temporarily locked due to multiple failed attempts. Please try again later.'
    );
  }

  const isValid = await argon2.verify(user.passwordHash, password);
  if (!isValid) {
    const failed = user.failedLogins + 1;
    const lockedUntil = failed >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await db
      .update(users)
      .set({ failedLogins: failed, lockedUntil, updatedAt: new Date() })
      .where(eq(users.id, user.id));
    throw new UnauthorizedError('Invalid email or password.');
  }

  await db
    .update(users)
    .set({ failedLogins: 0, lockedUntil: null, lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, user.id));

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    },
    token,
  };
}
