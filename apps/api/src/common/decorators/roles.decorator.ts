/**
 * Restricts route access to users holding at least one of the specified roles.
 */
import { SetMetadata } from '@nestjs/common';
import type { RoleName } from '@booking-platform/types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);

