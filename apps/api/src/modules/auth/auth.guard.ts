import { FastifyRequest } from 'fastify';
import { SessionPayload, verifySessionToken } from './auth.service';
import { UnauthorizedError } from '../../common/errors';

declare module 'fastify' {
  interface FastifyRequest {
    user?: SessionPayload;
  }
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

export async function adminAuthGuard(request: FastifyRequest): Promise<void> {
  const authHeader = request.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cookieToken = extractCookieToken(request.headers.cookie);

  const payload = verifySessionToken(bearerToken || cookieToken);
  if (!payload) {
    throw new UnauthorizedError('Authentication required for administrative access.');
  }

  request.user = payload;
}
