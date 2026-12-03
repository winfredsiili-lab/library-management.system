import { SetMetadata } from '@nestjs/common';
import type { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

/** Tag a route (or controller) with the role(s) allowed to call it. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
