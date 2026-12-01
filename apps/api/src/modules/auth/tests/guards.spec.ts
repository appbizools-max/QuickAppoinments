/**
 * Unit tests for JwtAuthGuard (suspended users), RolesGuard (customer vs admin), and ApprovedVendorGuard.
 */
import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { RoleName, VendorStatus, type JwtPayload } from '@booking-platform/types';
import { ApprovedVendorGuard, JwtAuthGuard, RolesGuard } from '@/common/guards';
import { RedisService } from '@/common/redis/redis.service';

function createHttpContext(
  user?: JwtPayload,
  authHeader?: string,
): ExecutionContext {
  const req: Record<string, unknown> = {
    headers: authHeader ? { authorization: authHeader } : {},
    user,
  };
  return {
    getHandler: () => () => undefined,
    getClass: () => class TestController {},
    switchToHttp: () => ({
      getRequest: () => req,
    }),
  } as unknown as ExecutionContext;
}

describe('Authorization Guards', () => {
  it('JwtAuthGuard rejects suspended users even with a valid JWT', async () => {
    const configService = new ConfigService({
      JWT_ACCESS_SECRET: 'test-mobile-secret-1234567890',
      JWT_ADMIN_ACCESS_SECRET: 'test-admin-secret-1234567890',
    });
    const jwtService = new JwtService();
    const token = await jwtService.signAsync(
      { sub: 'user-suspended', roles: [RoleName.CUSTOMER], sid: 'sid-1' },
      { secret: 'test-mobile-secret-1234567890', audience: 'mobile', expiresIn: 900 },
    );

    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(false),
    } as unknown as Reflector;

    const prismaMock = {
      user: {
        findUnique: jest.fn().mockResolvedValue({ isActive: false, deletedAt: null }),
      },
    };

    const guard = new JwtAuthGuard(reflector, jwtService, configService, prismaMock as never);
    const ctx = createHttpContext(undefined, `Bearer ${token}`);

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('RolesGuard denies customer from calling an admin endpoint and allows admin', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([RoleName.ADMIN, RoleName.SUPER_ADMIN]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const customerCtx = createHttpContext({
      sub: 'cust-1',
      roles: [RoleName.CUSTOMER],
      sid: 'sid-1',
    });
    expect(() => guard.canActivate(customerCtx)).toThrow(ForbiddenException);

    const adminCtx = createHttpContext({
      sub: 'admin-1',
      roles: [RoleName.ADMIN],
      sid: 'sid-2',
    });
    expect(guard.canActivate(adminCtx)).toBe(true);
  });

  it('ApprovedVendorGuard allows APPROVED vendor (and caches), denies PENDING vendor and non-vendor', async () => {
    const configService = new ConfigService({ NODE_ENV: 'test' });
    const redis = new RedisService(configService);
    const prismaMock = {
      vendor: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce({ status: VendorStatus.APPROVED, deletedAt: null })
          .mockResolvedValueOnce({ status: VendorStatus.PENDING, deletedAt: null }),
      },
    };

    const guard = new ApprovedVendorGuard(prismaMock as never, redis);

    // Non-vendor denied
    await expect(
      guard.canActivate(
        createHttpContext({ sub: 'u-1', roles: [RoleName.CUSTOMER], sid: 's-1' }),
      ),
    ).rejects.toThrow(ForbiddenException);

    // Approved vendor allowed and cached in Redis
    const approvedCtx = createHttpContext({
      sub: 'v-approved',
      roles: [RoleName.CUSTOMER, RoleName.VENDOR],
      sid: 's-2',
    });
    expect(await guard.canActivate(approvedCtx)).toBe(true);
    expect(await guard.canActivate(approvedCtx)).toBe(true);
    expect(prismaMock.vendor.findUnique).toHaveBeenCalledTimes(1);

    // Pending vendor denied
    await expect(
      guard.canActivate(
        createHttpContext({
          sub: 'v-pending',
          roles: [RoleName.CUSTOMER, RoleName.VENDOR],
          sid: 's-3',
        }),
      ),
    ).rejects.toThrow(ForbiddenException);
  });
});

