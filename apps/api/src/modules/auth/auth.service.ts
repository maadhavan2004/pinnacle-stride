import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as argon2 from 'argon2';
import { loginSchema } from '@ps/schemas';
import * as crypto from 'crypto';

export interface SessionPayload {
  sub: string;
  email: string;
  displayName: string;
  role: 'OWNER' | 'EDITOR' | 'VIEWER';
  exp: number;
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private getSigningSecret(): string {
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

  signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
    const fullPayload: SessionPayload = {
      ...payload,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
    };
    const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(body)
      .digest('base64url');
    return `${body}.${sig}`;
  }

  verifySessionToken(token: string | undefined | null): SessionPayload | null {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [body, sig] = parts;
    if (!body || !sig) return null;

    try {
      const expected = crypto
        .createHmac('sha256', this.getSigningSecret())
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

  async login(payload: unknown) {
    const parseResult = loginSchema.safeParse(payload);
    if (!parseResult.success) {
      throw new BadRequestException('Invalid credentials format');
    }

    const { email, password } = parseResult.data;

    let user: {
      id: string;
      email: string;
      passwordHash: string;
      displayName: string;
      role: 'OWNER' | 'EDITOR' | 'VIEWER';
      isActive: boolean;
      failedLogins: number;
      lockedUntil: Date | null;
    } | null = null;

    if (this.prisma.isConnected) {
      user = await this.prisma.user.findUnique({
        where: { email },
      });
    } else if (process.env.NODE_ENV !== 'production') {
      // Dev-only convenience check when PostgreSQL is deferred locally:
      // requires explicit ADMIN_DEV_EMAIL / ADMIN_DEV_PASSWORD env vars (never hard-coded defaults)
      const devEmail = process.env.ADMIN_DEV_EMAIL;
      const devPass = process.env.ADMIN_DEV_PASSWORD;
      if (devEmail && devPass && email === devEmail && password === devPass) {
        const token = this.signSessionToken({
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
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException(
        'Account temporarily locked due to multiple failed attempts. Please try again later.'
      );
    }

    const isValid = await argon2.verify(user.passwordHash, password);
    if (!isValid) {
      const failed = user.failedLogins + 1;
      const lockedUntil = failed >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLogins: failed, lockedUntil },
      });
      throw new UnauthorizedException('Invalid email or password.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    const token = this.signSessionToken({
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
}
