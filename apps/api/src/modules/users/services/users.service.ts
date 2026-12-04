/**
 * Users service: profile retrieval, update, soft delete with token revocation, and FCM device tokens.
 */
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  RoleName,
  VendorStatus,
  type DeviceTokenResponse,
  type UserProfile,
} from '@booking-platform/types';
import type { RegisterDeviceTokenInput, UpdateProfileInput } from '@booking-platform/validation';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async listUsers(): Promise<Array<UserProfile & { createdAt: string }>> {
    const users = await this.prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        roles: { select: { role: true } },
        vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
      },
    });

    return users.map((user) => ({
      ...this.toUserProfile(user),
      createdAt: user.createdAt.toISOString(),
    }));
  }

  async getMe(userId: string): Promise<UserProfile> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: { select: { role: true } },
        vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
      },
    });

    if (!user || user.deletedAt !== null) {
      throw new NotFoundException('User not found');
    }

    return this.toUserProfile(user);
  }

  async updateMe(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
    if (input.email !== undefined && input.email !== null) {
      const existing = await this.prisma.user.findFirst({
        where: {
          email: input.email,
          id: { not: userId },
        },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException('Email is already in use');
      }
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.gender !== undefined ? { gender: input.gender } : {}),
        ...(input.dob !== undefined
          ? { dob: input.dob ? new Date(`${input.dob}T00:00:00.000Z`) : null }
          : {}),
        ...(input.preferredLanguage !== undefined
          ? { preferredLanguage: input.preferredLanguage }
          : {}),
        ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
      },
      include: {
        roles: { select: { role: true } },
        vendor: { select: { id: true, businessName: true, status: true, deletedAt: true } },
      },
    });

    return this.toUserProfile(updated);
  }

  async softDeleteMe(userId: string): Promise<{ success: boolean }> {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: {
          isActive: false,
          deletedAt: now,
        },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
      this.prisma.deviceToken.updateMany({
        where: { userId, isActive: true },
        data: { isActive: false },
      }),
    ]);

    return { success: true };
  }

  async registerDeviceToken(
    userId: string,
    input: RegisterDeviceTokenInput,
  ): Promise<DeviceTokenResponse> {
    const token = await this.prisma.deviceToken.upsert({
      where: { fcmToken: input.fcmToken },
      update: {
        userId,
        platform: input.platform,
        isActive: true,
      },
      create: {
        userId,
        fcmToken: input.fcmToken,
        platform: input.platform,
        isActive: true,
      },
      select: {
        id: true,
        fcmToken: true,
        platform: true,
        isActive: true,
      },
    });

    return token;
  }

  async deleteDeviceToken(userId: string, tokenId: string): Promise<{ success: boolean }> {
    const existing = await this.prisma.deviceToken.findFirst({
      where: { id: tokenId, userId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Device token not found');
    }

    await this.prisma.deviceToken.delete({
      where: { id: existing.id },
    });

    return { success: true };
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

