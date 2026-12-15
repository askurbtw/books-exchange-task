
import type { User } from '../generated/prisma/client.js';

export const toPublicUser = ({ passwordHash, refreshTokenHash, ...user }: User) => user;