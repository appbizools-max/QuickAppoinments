/**
 * Environment variable validation using Zod.
 * Enforces strict production security invariants (fails on boot if DEV_FIXED_OTP
 * is set in production or if required secrets are missing).
 */
import { z } from 'zod';

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3001),
    DATABASE_URL: z
      .string()
      .min(1)
      .default('postgresql://postgres:postgres@localhost:5432/booking_platform?schema=public'),
    REDIS_URL: z.string().optional().default(''),
    JWT_ACCESS_SECRET: z
      .string()
      .min(16)
      .default('dev-access-secret-change-in-production-32chars'),
    JWT_ADMIN_ACCESS_SECRET: z
      .string()
      .min(16)
      .default('dev-admin-secret-change-in-production-32chars'),
    OTP_HMAC_SECRET: z.string().min(16).default('dev-otp-hmac-secret-change-in-production'),
    SMS_PROVIDER: z.enum(['console', 'msg91']).default('console'),
    DEV_FIXED_OTP: z.string().optional().default(''),
    MSG91_AUTH_KEY: z.string().optional().default(''),
    MSG91_TEMPLATE_ID: z.string().optional().default(''),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production') {
      if (env.DEV_FIXED_OTP && env.DEV_FIXED_OTP.trim().length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['DEV_FIXED_OTP'],
          message: 'DEV_FIXED_OTP must NEVER be set in production',
        });
      }
      const requiredProdSecrets: Array<keyof typeof env> = [
        'JWT_ACCESS_SECRET',
        'JWT_ADMIN_ACCESS_SECRET',
        'OTP_HMAC_SECRET',
        'REDIS_URL',
        'DATABASE_URL',
      ];
      for (const key of requiredProdSecrets) {
        const val = process.env[key];
        if (!val || val.trim().length === 0 || val.startsWith('dev-')) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `${key} must be explicitly configured with a production value`,
          });
        }
      }
    }
  });

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }
  return parsed.data;
}
