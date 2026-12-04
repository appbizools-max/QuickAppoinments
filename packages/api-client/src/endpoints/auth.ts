/**
 * Authentication API endpoint helpers for mobile and admin clients.
 */
import type { AuthResponse, AuthTokens, OtpRequestResponse } from '@booking-platform/types';
import type { ApiClient } from '../client';

export function requestOtp(
  client: ApiClient,
  phone: string,
  mode?: 'login' | 'register',
): Promise<OtpRequestResponse> {
  return client.post<OtpRequestResponse>(
    '/api/v1/auth/otp/request',
    mode ? { phone, mode } : { phone },
    { skipAuth: true },
  );
}

export function verifyOtp(
  client: ApiClient,
  payload: { phone: string; code: string; deviceInfo?: string },
): Promise<AuthResponse> {
  return client.post<AuthResponse>('/api/v1/auth/otp/verify', payload, { skipAuth: true });
}

export function refreshSession(client: ApiClient, refreshToken: string): Promise<{ tokens: AuthTokens }> {
  return client.post<{ tokens: AuthTokens }>('/api/v1/auth/refresh', { refreshToken }, { skipAuth: true });
}

export function logout(client: ApiClient, refreshToken: string): Promise<{ success: boolean }> {
  return client.post<{ success: boolean }>('/api/v1/auth/logout', { refreshToken });
}

export function logoutAll(client: ApiClient): Promise<{ success: boolean }> {
  return client.post<{ success: boolean }>('/api/v1/auth/logout-all');
}

export function adminLogin(
  client: ApiClient,
  payload: { email: string; password: string },
): Promise<AuthResponse> {
  return client.post<AuthResponse>('/api/v1/auth/admin/login', payload, { skipAuth: true });
}

export function adminRefresh(client: ApiClient, refreshToken: string): Promise<{ tokens: AuthTokens }> {
  return client.post<{ tokens: AuthTokens }>(
    '/api/v1/auth/admin/refresh',
    { refreshToken },
    { skipAuth: true },
  );
}

export function adminLogout(client: ApiClient, refreshToken: string): Promise<{ success: boolean }> {
  return client.post<{ success: boolean }>('/api/v1/auth/admin/logout', { refreshToken });
}

