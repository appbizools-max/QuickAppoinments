/**
 * Unit tests for OTP lifecycle, refresh token rotation/reuse detection, admin lockout, and prod env validation.
 */
import * as argon2 from 'argon2';
import { HttpException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RoleName } from '@booking-platform/types';
import { RedisService } from '@/common/redis/redis.service';
import { validateEnv } from '@/config/env.validation';
import { AuthService, TokenService } from '../services';

function createConfigService(overrides: Record<string, string> = {}): ConfigService {
  const defaults: Record<string, string> = {
    NODE_ENV: 'test',
    OTP_HMAC_SECRET: 'test-otp-hmac-secret-123456',
    JWT_ACCESS_SECRET: 'test-mobile-access-secret-123456',
    JWT_ADMIN_ACCESS_SECRET: 'test-admin-access-secret-123456',
    DEV_FIXED_OTP: '',
    ...overrides,
  };
  return new ConfigService(defaults);
}

describe('AuthService & TokenService Security', () => {
  let redis: RedisService;
  let configService: ConfigService;

  beforeEach(() => {
    configService = createConfigService();
    redis = new RedisService(configService);
  });

  describe('OTP lifecycle', () => {
    it('enforces 30s resend cooldown, 5/phone/hr, and 20/IP/hr limits', async () => {
      const prismaMock = {
        otpRequest: { create: jest.fn().mockResolvedValue({ id: 'otp-1' }) },
      };
      const smsMock = { sendOtp: jest.fn().mockResolvedValue(undefined) };
      const tokenMock = {} as TokenService;
      const service = new AuthService(
        prismaMock as never,
        redis,
        configService,
        tokenMock,
        smsMock,
      );

      const res = await service.requestOtp('+919876543210', '1.2.3.4');
      expect(res.expiresInSeconds).toBe(300);
      expect(res.resendCooldownSeconds).toBe(30);
      expect(smsMock.sendOtp).toHaveBeenCalledTimes(1);

      // Immediate resend hits 30s cooldown
      await expect(service.requestOtp('+919876543210', '1.2.3.4')).rejects.toThrow(HttpException);

      // Clear cooldown 4 more times to hit 5/phone/hr
      for (let i = 0; i < 4; i++) {
        await redis.del('otp:cooldown:+919876543210');
        await service.requestOtp('+919876543210', '1.2.3.4');
      }
      await redis.del('otp:cooldown:+919876543210');
      await expect(service.requestOtp('+919876543210', '1.2.3.4')).rejects.toThrow(
        'Too many OTP requests for this phone number',
      );

      // 20/IP/hr limit across distinct phones
      for (let i = 0; i < 15; i++) {
        const phone = `+9198000000${String(i).padStart(2, '0')}`;
        await service.requestOtp(phone, '1.2.3.4');
      }
      await expect(service.requestOtp('+919899999999', '1.2.3.4')).rejects.toThrow(
        'Too many OTP requests from this IP address',
      );
    });

    it('rejects login OTP when user is not registered and register OTP when user exists', async () => {
      const prismaMock = {
        user: {
          findUnique: jest
            .fn()
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce({ id: 'user-1', deletedAt: null }),
        },
        otpRequest: { create: jest.fn() },
      };
      const service = new AuthService(
        prismaMock as never,
        redis,
        configService,
        {} as TokenService,
        { sendOtp: jest.fn() },
      );

      await expect(service.requestOtp('+919876543210', '1.2.3.4', 'login')).rejects.toThrow(
        'User not found. Please create a new account.',
      );
      await expect(service.requestOtp('+919876543210', '1.2.3.4', 'register')).rejects.toThrow(
        'An account with this mobile number already exists. Please sign in.',
      );
    });

    it('rejects expired OTP', async () => {
      const prismaMock = {
        otpRequest: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'otp-1',
            phone: '+919876543210',
            codeHash: 'deadbeef',
            attempts: 0,
            expiresAt: new Date(Date.now() - 1000),
            consumedAt: null,
          }),
        },
      };
      const service = new AuthService(
        prismaMock as never,
        redis,
        configService,
        {} as TokenService,
        { sendOtp: jest.fn() },
      );

      await expect(service.verifyOtp('+919876543210', '123456')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('invalidates OTP after 5 failed attempts and succeeds on valid code', async () => {
      let sentCode = '';
      const otpRows: Array<{
        id: string;
        phone: string;
        codeHash: string;
        attempts: number;
        expiresAt: Date;
        consumedAt: Date | null;
      }> = [];

      const prismaMock: Record<string, unknown> = {
        otpRequest: {
          create: jest.fn().mockImplementation(async ({ data }) => {
            const row = { id: 'otp-1', ...data, attempts: 0, consumedAt: null };
            otpRows.push(row);
            return row;
          }),
          findFirst: jest.fn().mockImplementation(async () => {
            const row = otpRows[0];
            return row && row.consumedAt === null ? { ...row } : null;
          }),
          update: jest.fn().mockImplementation(async ({ data }) => {
            Object.assign(otpRows[0], data);
            return otpRows[0];
          }),
        },
        user: {
          findUnique: jest.fn().mockResolvedValue(null),
          create: jest.fn().mockResolvedValue({
            id: 'user-1',
            phone: '+919876543210',
            email: null,
            fullName: 'User',
            avatarUrl: null,
            gender: null,
            dob: null,
            preferredLanguage: 'en',
            isActive: true,
            deletedAt: null,
            roles: [{ role: RoleName.CUSTOMER }],
            vendor: null,
          }),
        },
        refreshToken: {
          create: jest.fn().mockResolvedValue({ id: 'sid-1' }),
        },
      };
      prismaMock.$transaction = jest.fn().mockImplementation(async (cb: (tx: unknown) => unknown) =>
        cb(prismaMock),
      );

      const jwtService = new JwtService();
      const tokenService = new TokenService(prismaMock as never, jwtService, configService);
      const service = new AuthService(
        prismaMock as never,
        redis,
        configService,
        tokenService,
        {
          sendOtp: async (_phone, code) => {
            sentCode = code;
          },
        },
      );

      await service.requestOtp('+919876543210');

      // 5 wrong attempts invalidate the OTP
      for (let i = 0; i < 5; i++) {
        await expect(service.verifyOtp('+919876543210', '000000')).rejects.toThrow(
          UnauthorizedException,
        );
      }
      expect(otpRows[0].consumedAt).not.toBeNull();

      // Request a fresh OTP and verify success path
      await redis.del('otp:cooldown:+919876543210');
      otpRows.length = 0;
      await service.requestOtp('+919876543210');
      const auth = await service.verifyOtp('+919876543210', sentCode, 'Pixel 8');
      expect(auth.tokens.accessToken).toBeTruthy();
      expect(auth.tokens.refreshToken).toHaveLength(64);
      expect(auth.user.roles).toEqual([RoleName.CUSTOMER]);
    });
  });

  describe('Refresh rotation & reuse detection', () => {
    it('rotates valid refresh token and revokes device family on reuse', async () => {
      const store: Array<{
        id: string;
        userId: string;
        tokenHash: string;
        deviceInfo: string;
        expiresAt: Date;
        revokedAt: Date | null;
      }> = [];

      const prismaMock: Record<string, unknown> = {
        refreshToken: {
          create: jest.fn().mockImplementation(async ({ data }) => {
            const row = { id: `sid-${store.length + 1}`, ...data, revokedAt: null };
            store.push(row);
            return row;
          }),
          findFirst: jest.fn().mockImplementation(async ({ where }) => {
            const found = store.find((r) => r.tokenHash === where.tokenHash);
            if (!found) return null;
            return {
              ...found,
              user: {
                id: found.userId,
                isActive: true,
                deletedAt: null,
                roles: [{ role: RoleName.CUSTOMER }],
              },
            };
          }),
          update: jest.fn().mockImplementation(async ({ where, data }) => {
            const row = store.find((r) => r.id === where.id);
            if (row) Object.assign(row, data);
            return row;
          }),
          updateMany: jest.fn().mockImplementation(async ({ where, data }) => {
            for (const row of store) {
              if (
                row.userId === where.userId &&
                row.deviceInfo === where.deviceInfo &&
                row.revokedAt === null
              ) {
                row.revokedAt = data.revokedAt;
              }
            }
          }),
        },
      };
      prismaMock.$transaction = jest.fn().mockImplementation(async (cb: (tx: unknown) => unknown) =>
        cb(prismaMock),
      );

      const tokenService = new TokenService(
        prismaMock as never,
        new JwtService(),
        configService,
      );

      const initial = await tokenService.issueMobileTokens('u-1', [RoleName.CUSTOMER], 'ios-1');
      const rotated = await tokenService.rotateRefreshToken(initial.refreshToken, 'mobile');

      expect(rotated.refreshToken).not.toBe(initial.refreshToken);
      expect(store[0].revokedAt).not.toBeNull();
      expect(store[1].revokedAt).toBeNull();

      // Reusing old token revokes the whole family (including store[1])
      await expect(
        tokenService.rotateRefreshToken(initial.refreshToken, 'mobile'),
      ).rejects.toThrow('Refresh token reuse detected');
      expect(store[1].revokedAt).not.toBeNull();
    });
  });

  describe('Admin lockout', () => {
    it('locks admin account for 15 minutes after 5 failed attempts and writes audit logs', async () => {
      const passwordHash = await argon2.hash('correct-horse-battery-staple', {
        type: argon2.argon2id,
      });
      const auditEntries: Array<{ action: string }> = [];

      const prismaMock = {
        user: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'admin-1',
            phone: '+919999999999',
            email: 'admin@example.com',
            passwordHash,
            fullName: 'Admin',
            avatarUrl: null,
            gender: null,
            dob: null,
            preferredLanguage: 'en',
            isActive: true,
            deletedAt: null,
            roles: [{ role: RoleName.ADMIN }],
            vendor: null,
          }),
          update: jest.fn(),
        },
        auditLog: {
          create: jest.fn().mockImplementation(async ({ data }) => {
            auditEntries.push({ action: data.action });
            return data;
          }),
        },
      };

      const service = new AuthService(
        prismaMock as never,
        redis,
        configService,
        {} as TokenService,
        { sendOtp: jest.fn() },
      );

      for (let i = 0; i < 5; i++) {
        await expect(
          service.adminLogin('admin@example.com', 'wrong-password-1234', '10.0.0.1'),
        ).rejects.toThrow('Invalid credentials');
      }

      // 6th attempt even with correct password is rejected due to lockout
      await expect(
        service.adminLogin('admin@example.com', 'correct-horse-battery-staple', '10.0.0.1'),
      ).rejects.toThrow('Invalid credentials');

      expect(auditEntries.length).toBe(6);
      expect(auditEntries.every((e) => e.action === 'ADMIN_LOGIN_FAILED')).toBe(true);
    });
  });

  describe('Production environment validation', () => {
    it('fails on boot if DEV_FIXED_OTP is set in production', () => {
      expect(() =>
        validateEnv({
          NODE_ENV: 'production',
          DEV_FIXED_OTP: '123456',
          DATABASE_URL: 'postgresql://prod',
          REDIS_URL: 'redis://prod:6379',
          JWT_ACCESS_SECRET: 'super-secret-prod-access-key-123456',
          JWT_ADMIN_ACCESS_SECRET: 'super-secret-prod-admin-key-123456',
          OTP_HMAC_SECRET: 'super-secret-prod-otp-key-123456',
        }),
      ).toThrow();
    });
  });
});

