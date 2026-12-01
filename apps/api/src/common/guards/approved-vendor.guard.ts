/**
 * Guard requiring VENDOR role AND vendors.status = APPROVED.
 * Re-checks approval status from PostgreSQL with a 60-second Redis cache.
 */
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { RoleName, VendorStatus, type JwtPayload } from '@booking-platform/types';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '../redis/redis.service';

export function vendorApprovalCacheKey(userId: string): string {
  return `vendor:approval:${userId}`;
}

@Injectable()
export class ApprovedVendorGuard implements CanActivate {
  private static readonly CACHE_TTL_SECONDS = 60;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{ user?: JwtPayload }>();
    const user = request.user;

    if (!user || !user.roles.includes(RoleName.VENDOR)) {
      throw new ForbiddenException('Vendor role is required');
    }

    const cacheKey = vendorApprovalCacheKey(user.sub);
    const cachedStatus = await this.redis.get(cacheKey);

    if (cachedStatus !== null) {
      if (cachedStatus !== VendorStatus.APPROVED) {
        throw new ForbiddenException('Vendor account is not approved');
      }
      return true;
    }

    const vendor = await this.prisma.vendor.findUnique({
      where: { userId: user.sub },
      select: { status: true, deletedAt: true },
    });

    const effectiveStatus =
      vendor && vendor.deletedAt === null ? vendor.status : 'NOT_FOUND';

    await this.redis.set(cacheKey, effectiveStatus, ApprovedVendorGuard.CACHE_TTL_SECONDS);

    if (effectiveStatus !== VendorStatus.APPROVED) {
      throw new ForbiddenException('Vendor account is not approved');
    }

    return true;
  }
}

