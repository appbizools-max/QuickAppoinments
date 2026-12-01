/**
 * JWT & opaque refresh token issuance, rotation, reuse detection, and revocation.
 */
import crypto from 'crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AuthTokens, JwtPayload, RoleName } from '@booking-platform/types';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class TokenService {
  private static readonly ACCESS_TTL_SECONDS = 15 * 60;
  private static readonly MOBILE_REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;
  private static readonly ADMIN_REFRESH_TTL_MS = 8 * 60 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  hashRefreshToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async issueMobileTokens(
    userId: string,
    roles: RoleName[],
    deviceInfo?: string,
  ): Promise<AuthTokens> {
    return this.issueTokenPair(userId, roles, {
      audience: 'mobile',
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      refreshTtlMs: TokenService.MOBILE_REFRESH_TTL_MS,
      deviceInfo: deviceInfo ?? 'mobile-default',
    });
  }

  async issueAdminTokens(userId: string, roles: RoleName[]): Promise<AuthTokens> {
    return this.issueTokenPair(userId, roles, {
      audience: 'admin',
      secret: this.configService.getOrThrow<string>('JWT_ADMIN_ACCESS_SECRET'),
      refreshTtlMs: TokenService.ADMIN_REFRESH_TTL_MS,
      deviceInfo: 'admin-web',
    });
  }

  async rotateRefreshToken(
    rawRefreshToken: string,
    mode: 'mobile' | 'admin',
  ): Promise<AuthTokens> {
    const tokenHash = this.hashRefreshToken(rawRefreshToken);
    const existing = await this.prisma.refreshToken.findFirst({
      where: { tokenHash },
      include: {
        user: {
          include: {
            roles: { select: { role: true } },
          },
        },
      },
    });

    if (!existing) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Reuse detection: if a revoked token is presented, revoke the entire token family for that device.
    if (existing.revokedAt !== null) {
      await this.prisma.refreshToken.updateMany({
        where: {
          userId: existing.userId,
          deviceInfo: existing.deviceInfo,
          revokedAt: null,
        },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    if (existing.expiresAt <= new Date()) {
      await this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    if (!existing.user.isActive || existing.user.deletedAt !== null) {
      throw new UnauthorizedException('Account is inactive or suspended');
    }

    const roles = existing.user.roles.map((r) => r.role as RoleName);
    const isAdminMode = mode === 'admin';

    const newRawRefresh = crypto.randomBytes(32).toString('hex');
    const newHash = this.hashRefreshToken(newRawRefresh);
    const ttlMs = isAdminMode
      ? TokenService.ADMIN_REFRESH_TTL_MS
      : TokenService.MOBILE_REFRESH_TTL_MS;

    const newRecord = await this.prisma.$transaction(async (tx) => {
      await tx.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date() },
      });
      return tx.refreshToken.create({
        data: {
          userId: existing.userId,
          tokenHash: newHash,
          deviceInfo: existing.deviceInfo,
          expiresAt: new Date(Date.now() + ttlMs),
        },
      });
    });

    const accessToken = await this.signAccessToken(
      existing.userId,
      roles,
      newRecord.id,
      isAdminMode ? 'admin' : 'mobile',
      this.configService.getOrThrow<string>(
        isAdminMode ? 'JWT_ADMIN_ACCESS_SECRET' : 'JWT_ACCESS_SECRET',
      ),
    );

    return {
      accessToken,
      refreshToken: newRawRefresh,
      expiresIn: TokenService.ACCESS_TTL_SECONDS,
    };
  }

  async revokeToken(userId: string, rawRefreshToken: string): Promise<void> {
    const tokenHash = this.hashRefreshToken(rawRefreshToken);
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        tokenHash,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  private async issueTokenPair(
    userId: string,
    roles: RoleName[],
    opts: {
      audience: 'mobile' | 'admin';
      secret: string;
      refreshTtlMs: number;
      deviceInfo: string;
    },
  ): Promise<AuthTokens> {
    const rawRefresh = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashRefreshToken(rawRefresh);

    const record = await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        deviceInfo: opts.deviceInfo,
        expiresAt: new Date(Date.now() + opts.refreshTtlMs),
      },
    });

    const accessToken = await this.signAccessToken(
      userId,
      roles,
      record.id,
      opts.audience,
      opts.secret,
    );

    return {
      accessToken,
      refreshToken: rawRefresh,
      expiresIn: TokenService.ACCESS_TTL_SECONDS,
    };
  }

  private signAccessToken(
    sub: string,
    roles: RoleName[],
    sid: string,
    audience: 'mobile' | 'admin',
    secret: string,
  ): Promise<string> {
    const payload: JwtPayload = { sub, roles, sid };
    return this.jwtService.signAsync(payload, {
      secret,
      audience,
      expiresIn: TokenService.ACCESS_TTL_SECONDS,
    });
  }
}

