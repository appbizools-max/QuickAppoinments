/**
 * Shared Zod schemas for authentication and user profile operations.
 */
import { z } from 'zod';

/**
 * Normalizes Indian mobile numbers to E.164 (+91XXXXXXXXXX).
 */
export function normalizeIndianPhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  if (/^\+91[6-9]\d{9}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^91[6-9]\d{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  if (/^0?[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned.replace(/^0/, '')}`;
  }
  return cleaned;
}

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeIndianPhone)
  .refine((val) => /^\+91[6-9]\d{9}$/.test(val), {
    message: 'Enter a valid 10-digit Indian mobile number',
  });

export const otpRequestSchema = z.object({
  phone: indianPhoneSchema,
  mode: z.enum(['login', 'register']).optional(),
});

export const otpVerifySchema = z.object({
  phone: indianPhoneSchema,
  code: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, 'OTP must be a 4-digit code'),
  deviceInfo: z.string().trim().max(255).optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(16, 'Invalid refresh token'),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(150).optional(),
  email: z.string().trim().email('Invalid email').toLowerCase().nullable().optional(),
  gender: z.string().trim().max(30).nullable().optional(),
  dob: z.string().date('Invalid date (YYYY-MM-DD)').nullable().optional(),
  preferredLanguage: z.string().trim().min(2).max(10).optional(),
  avatarUrl: z.string().url('Invalid avatar URL').nullable().optional(),
});

export const registerDeviceTokenSchema = z.object({
  fcmToken: z.string().trim().min(10).max(512),
  platform: z.enum(['android', 'ios', 'web']),
});

export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type RegisterDeviceTokenInput = z.infer<typeof registerDeviceTokenSchema>;

