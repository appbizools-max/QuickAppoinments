/**
 * Next.js configuration for Admin Panel.
 * TODO: Configure image domains and security headers in Phase 2.
 */
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@booking-platform/types',
    '@booking-platform/validation',
    '@booking-platform/api-client',
  ],
};

export default nextConfig;

