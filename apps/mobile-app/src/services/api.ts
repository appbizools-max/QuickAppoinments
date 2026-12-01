/**
 * Shared mobile ApiClient instance with SecureStore token attachment and 401 refresh.
 */
import { ApiClient } from '@booking-platform/api-client';
import {
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  saveStoredTokens,
} from './token-storage';

declare const process: { env?: Record<string, string | undefined> } | undefined;

let authFailureHandler: (() => void) | null = null;

export function setAuthFailureHandler(handler: (() => void) | null): void {
  authFailureHandler = handler;
}

export const mobileApiClient = new ApiClient({
  baseUrl:
    (typeof process !== 'undefined' ? process.env?.EXPO_PUBLIC_API_URL : undefined) ??
    'http://localhost:3001',
  getAccessToken: getStoredAccessToken,
  getRefreshToken: getStoredRefreshToken,
  onTokensRefreshed: saveStoredTokens,
  onAuthFailure: async () => {
    await clearStoredTokens();
    authFailureHandler?.();
  },
});

