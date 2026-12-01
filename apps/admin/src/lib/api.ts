/**
 * Admin Panel API client instance configured with NEXT_PUBLIC_API_URL.
 * TODO: Attach admin auth token provider in Phase 2.
 */
import { ApiClient } from '@booking-platform/api-client';

export const apiClient = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001',
});

