import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { AuthService, SessionPayload } from './auth.service';

export interface AuthenticatedRequest extends FastifyRequest {
  user?: SessionPayload;
}

function extractCookieToken(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === 'ps_session') {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : null;
    const cookieToken = extractCookieToken(req.headers.cookie);

    const payload = this.authService.verifySessionToken(bearerToken || cookieToken);
    if (!payload) {
      throw new UnauthorizedException('Authentication required for administrative access.');
    }

    req.user = payload;
    return true;
  }
}
