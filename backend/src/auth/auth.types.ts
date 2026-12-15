
import type { Request } from 'express';
import type { Role } from '../generated/prisma/client.js';

export type JwtPayload = { sub: string; role: Role };
export type AuthUser = { id: string; role: Role };
export type AuthenticatedRequest = Request & { user: AuthUser };