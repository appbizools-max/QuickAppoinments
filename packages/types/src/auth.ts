/**
 * Shared authentication, JWT, and user profile types.
 */
import type { RoleName, VendorStatus } from './enums';

export interface JwtPayload {
  sub: string;
  roles: RoleName[];
  sid: string;
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UserVendorSummary {
  id: string;
  businessName: string;
  status: VendorStatus;
}

export interface UserProfile {
  id: string;
  phone: string;
  email: string | null;
  fullName: string;
  avatarUrl: string | null;
  gender: string | null;
  dob: string | null;
  preferredLanguage: string;
  isActive: boolean;
  roles: RoleName[];
  vendor: UserVendorSummary | null;
}

export interface AuthResponse {
  tokens: AuthTokens;
  user: UserProfile;
}

export interface OtpRequestResponse {
  message: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
}

export interface DeviceTokenResponse {
  id: string;
  fcmToken: string;
  platform: string;
  isActive: boolean;
}

