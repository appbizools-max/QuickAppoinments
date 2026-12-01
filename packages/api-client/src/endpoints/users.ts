/**
 * User profile and device token API endpoint helpers.
 */
import type { DeviceTokenResponse, UserProfile } from '@booking-platform/types';
import type { ApiClient } from '../client';

export function getMe(client: ApiClient): Promise<UserProfile> {
  return client.get<UserProfile>('/api/v1/users/me');
}

export function updateMe(
  client: ApiClient,
  payload: {
    fullName?: string;
    email?: string | null;
    gender?: string | null;
    dob?: string | null;
    preferredLanguage?: string;
    avatarUrl?: string | null;
  },
): Promise<UserProfile> {
  return client.patch<UserProfile>('/api/v1/users/me', payload);
}

export function deleteMe(client: ApiClient): Promise<{ success: boolean }> {
  return client.delete<{ success: boolean }>('/api/v1/users/me');
}

export function registerDeviceToken(
  client: ApiClient,
  payload: { fcmToken: string; platform: 'android' | 'ios' | 'web' },
): Promise<DeviceTokenResponse> {
  return client.post<DeviceTokenResponse>('/api/v1/users/me/device-tokens', payload);
}

export function deleteDeviceToken(client: ApiClient, id: string): Promise<{ success: boolean }> {
  return client.delete<{ success: boolean }>(`/api/v1/users/me/device-tokens/${id}`);
}

