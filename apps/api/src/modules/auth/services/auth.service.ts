/**
 * Core authentication service: phone OTP login, refresh rotation, and admin login with lockout & audit logging.
 */
import crypto from 'crypto';
import * as argon2 from 'argon2';
import {
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  RoleName,
  VendorStatus,
  type AuthResponse,
  type AuthTokens,
  type OtpRequestResponse,
  type UserProfile,
} from '@booking-platform/types';
import { RedisService } from '@/common/redis/redis.service';
import { PrismaService } from '@/database/prisma.service';
import { SMS_PROVIDER, type SmsProvider } from './sms-provider.interface';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  private static readonly OTP_TTL_SECONDS = 5 * 60;
  private static readonly OTP_RESEND_COOLDOWN_SECONDS = 30;
  private static readonly OTP_MAX_ATTEMPTS = 5;
  private static readonly OTP_PHONE_HOURLY_LIMIT = 5;
  private static readonly OTP_IP_HOURLY_LIMIT = 20;
  private static readonly ADMIN_MAX_FAILED_ATTEMPTS = 5;
  private static readonly ADMIN_LOCKOUT_SECONDS = 15 * 60;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly configService: ConfigService,
    private readonly tokenService: TokenService,
    @Inject(SMS_PROVIDER) private readonly smsProvider: SmsProvider,
  ) {}

  async requestOtp(
    phone: string,
    ipAddress?: string,
    mode?: 'login' | 'register',
  ): Promise<OtpRequestResponse> {
    if (mode === 'login' || mode === 'register') {
      const existingUser = await this.prisma.user.findUnique({
        where: { phone },
        select: { id: true, deletedAt: true },
      });
      const isRegistered = existingUser !== null && existingUser.deletedAt === null;

      if (mode === 'login' && !isRegistered) {
        throw new NotFoundException('User not found. Please create a new account.');
      }
      if (mode === 'register' && isRegistered) {
        throw new ConflictException(
          'An account with this mobile number already exists. Please sign in.',
        );
      }
    }

    const cooldownKey = `otp:cooldown:${phone}`;
    const inCooldown = await this.redis.get(cooldownKey);
    if (inCooldown) {
      throw new HttpException(
        'Please wait before requesting another OTP',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const phoneCount = await this.redis.incrWithTtl(`otp:limit:phone:${phone}`, 3600);
    if (phoneCount > AuthService.OTP_PHONE_HOURLY_LIMIT) {
      throw new HttpException(
        'Too many OTP requests for this phone number',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (ipAddress) {
      const ipCount = await this.redis.incrWithTtl(`otp:limit:ip:${ipAddress}`, 3600);
      if (ipCount > AuthService.OTP_IP_HOURLY_LIMIT) {
        throw new HttpException(
          'Too many OTP requests from this IP address',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    const code = crypto.randomInt(1000, 10000).toString();
    const codeHash = this.hashOtp(phone, code);

    await this.prisma.otpRequest.create({
      data: {
        phone,
        codeHash,
        purpose: 'LOGIN',
        expiresAt: new Date(Date.now() + AuthService.OTP_TTL_SECONDS * 1000),
        ipAddress: ipAddress ?? null,
      },
    });

    await this.redis.set(cooldownKey, '1', AuthService.OTP_RESEND_COOLDOWN_SECONDS);
    await this.smsProvider.sendOtp(phone, code);

    return {
      message: 'OTP sent if the mobile number is valid',
      expiresInSeconds: AuthService.OTP_TTL_SECONDS,
      resendCooldownSeconds: AuthService.OTP_RESEND_COOLDOWN_SECONDS,
    };
  }

  async verifyOtp(
    phone: string,
    code: string,
    deviceInfo?: string,
  ): Promise<AuthResponse> {
    const otpRecord = await this.prisma.otpRequest.findFirst({
      where: {
        phone,
        purpose: 'LOGIN',
        consumedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord || otpRecord.expiresAt <= new Date()) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    if (otpRecord.attempts >= AuthService.OTP_MAX_ATTEMPTS) {
      await this.prisma.otpRequest.update({
        where: { id: otpRecord.id },
        data: { consumedAt: new Date() },
      });
      throw new UnauthorizedException('Maximum OTP verification attempts exceeded');
    }

    const candidateHash = this.hashOtp(phone, code);
    let isMatch = this.constantTimeEqualHex(otpRecord.codeHash, candidateHash);

    if (!isMatch) {
      const nodeEnv = this.configService.get<string>('NODE_ENV');
      const devFixedOtp = this.configService.get<string>('DEV_FIXED_OTP');
      if (nodeEnv !== 'production' && devFixedOtp && devFixedOtp.length >= 4 && devFixedOtp.length <= 6) {
        isMatch = this.constantTimeEqualUtf8(code, devFixedOtp);
      }
    }

    if (!isMatch) {
      const nextAttempts = otpRecord.attempts + 1;
      await this.prisma.otpRequest.update({
        where: { id: otpRecord.id },
        data: {
          attempts: nextAttempts,
          consumedAt: nextAttempts >= AuthService.OTP_MAX_ATTEMPTS ? new Date() : null,
        },
      });
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    await this.prisma.otpRequest.update({
      where: { id: otpRecord.id },
      data: { consumedAt: new Date() },
    });

    const user = await this.prisma.$transaction(async (tx) => {
      let existingUser = await tx.user.findUnique({
        where: { phone },
        include: {
          roles: { select: { role: true } },
          vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
        },
      });

      if (!existingUser) {
        existingUser = await tx.user.create({
          data: {
            phone,
            fullName: 'User',
            lastLoginAt: new Date(),
            roles: {
              create: { role: RoleName.CUSTOMER },
            },
          },
          include: {
            roles: { select: { role: true } },
            vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
          },
        });
      } else {
        existingUser = await tx.user.update({
          where: { id: existingUser.id },
          data: { lastLoginAt: new Date() },
          include: {
            roles: { select: { role: true } },
            vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
          },
        });
      }

      return existingUser;
    });

    if (!user.isActive || user.deletedAt !== null) {
      throw new UnauthorizedException('Account is inactive or suspended');
    }

    const profile = this.toUserProfile(user);
    const tokens = await this.tokenService.issueMobileTokens(
      profile.id,
      profile.roles,
      deviceInfo,
    );

    return { tokens, user: profile };
  }

  async refreshMobile(refreshToken: string): Promise<{ tokens: AuthTokens }> {
    const tokens = await this.tokenService.rotateRefreshToken(refreshToken, 'mobile');
    return { tokens };
  }

  async refreshAdmin(refreshToken: string): Promise<{ tokens: AuthTokens }> {
    const tokens = await this.tokenService.rotateRefreshToken(refreshToken, 'admin');
    return { tokens };
  }

  async logout(userId: string, refreshToken: string): Promise<{ success: boolean }> {
    await this.tokenService.revokeToken(userId, refreshToken);
    return { success: true };
  }

  async logoutAll(userId: string): Promise<{ success: boolean }> {
    await this.tokenService.revokeAllForUser(userId);
    return { success: true };
  }

  async adminLogin(
    email: string,
    password: string,
    ipAddress?: string,
  ): Promise<AuthResponse> {
    const normalizedEmail = email.trim().toLowerCase();
    const lockoutKey = `admin:lockout:${normalizedEmail}`;
    const attemptsKey = `admin:attempts:${normalizedEmail}`;

    const isLocked = await this.redis.get(lockoutKey);
    if (isLocked) {
      await this.writeAuditLog(null, 'ADMIN_LOGIN_FAILED', null, { email: normalizedEmail, reason: 'locked' }, ipAddress);
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        roles: { select: { role: true } },
        vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
      },
    });

    const roles = user?.roles.map((r) => r.role as RoleName) ?? [];
    const hasAdminRole =
      roles.includes(RoleName.ADMIN) || roles.includes(RoleName.SUPER_ADMIN);

    const isValid =
      Boolean(user) &&
      Boolean(user?.isActive) &&
      user?.deletedAt === null &&
      hasAdminRole &&
      Boolean(user?.passwordHash) &&
      (await argon2.verify(user!.passwordHash!, password).catch(() => false));

    if (!isValid || !user) {
      const attempts = await this.redis.incrWithTtl(
        attemptsKey,
        AuthService.ADMIN_LOCKOUT_SECONDS,
      );
      if (attempts >= AuthService.ADMIN_MAX_FAILED_ATTEMPTS) {
        await this.redis.set(lockoutKey, '1', AuthService.ADMIN_LOCKOUT_SECONDS);
      }
      await this.writeAuditLog(
        user?.id ?? null,
        'ADMIN_LOGIN_FAILED',
        user?.id ?? null,
        { email: normalizedEmail, attempts },
        ipAddress,
      );
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.redis.del(attemptsKey);
    await this.redis.del(lockoutKey);

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
      include: {
        roles: { select: { role: true } },
        vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
      },
    });

    await this.writeAuditLog(
      updatedUser.id,
      'ADMIN_LOGIN_SUCCESS',
      updatedUser.id,
      { email: normalizedEmail },
      ipAddress,
    );

    const profile = this.toUserProfile(updatedUser);
    const tokens = await this.tokenService.issueAdminTokens(profile.id, profile.roles);

    return { tokens, user: profile };
  }

  private hashOtp(phone: string, code: string): string {
    const secret = this.configService.getOrThrow<string>('OTP_HMAC_SECRET');
    return crypto.createHmac('sha256', secret).update(`${phone}:${code}`).digest('hex');
  }

  private constantTimeEqualHex(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  private constantTimeEqualUtf8(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  private async writeAuditLog(
    actorUserId: string | null,
    action: string,
    entityId: string | null,
    after: Record<string, unknown>,
    ipAddress?: string,
  ): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        actorUserId,
        action,
        entityType: 'user',
        entityId,
        after: after as object,
        ipAddress: ipAddress ?? null,
      },
    });
  }

  private toUserProfile(user: {
    id: string;
    phone: string;
    email: string | null;
    fullName: string;
    avatarUrl: string | null;
    gender: string | null;
    dob: Date | null;
    preferredLanguage: string;
    isActive: boolean;
    roles: Array<{ role: string }>;
    vendor: {
      id: string;
      businessName: string;
      status: string;
      deletedAt: Date | null;
    } | null;
  }): UserProfile {
    return {
      id: user.id,
      phone: user.phone,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      gender: user.gender,
      dob: user.dob ? user.dob.toISOString().slice(0, 10) : null,
      preferredLanguage: user.preferredLanguage,
      isActive: user.isActive,
      roles: user.roles.map((r) => r.role as RoleName),
      vendor:
        user.vendor && user.vendor.deletedAt === null
          ? {
              id: user.vendor.id,
              businessName: user.vendor.businessName,
              status: user.vendor.status as VendorStatus,
            }
          : null,
    };
  }
}

