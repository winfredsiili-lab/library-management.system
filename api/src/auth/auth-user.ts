import type { Request } from 'express';
import type { Role } from '@prisma/client';

/** Shape of req.user after JwtStrategy.validate() runs. */
export interface AuthUser {
  id: number;
  email: string;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
