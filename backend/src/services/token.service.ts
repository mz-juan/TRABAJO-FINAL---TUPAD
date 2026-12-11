import jwt from 'jsonwebtoken';
import type { Rol } from '@prisma/client';
import { env } from '../config/env';

const durationMatch = /^([1-9]\d*)([smhd])$/.exec(env.jwtExpiresIn);
if (!durationMatch) {
  throw new Error('JWT_EXPIRES_IN must be a positive number followed by s, m, h, or d.');
}

const durationMultipliers: Record<string, number> = {
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 24 * 60 * 60,
};

export const tokenExpiresInSeconds =
  Number(durationMatch[1]) * durationMultipliers[durationMatch[2]];

export function createAuthToken(user: { id: number; rol: Rol }): string {
  return jwt.sign({ rol: user.rol }, env.secretKey, {
    subject: String(user.id),
    expiresIn: tokenExpiresInSeconds,
  });
}

export function getUserIdFromToken(token: string): number {
  const payload = jwt.verify(token, env.secretKey);
  if (
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    !/^[1-9]\d*$/.test(payload.sub)
  ) {
    throw new Error('Invalid JWT subject.');
  }

  const userId = Number(payload.sub);
  if (!Number.isSafeInteger(userId)) {
    throw new Error('Invalid JWT subject.');
  }

  return userId;
}
