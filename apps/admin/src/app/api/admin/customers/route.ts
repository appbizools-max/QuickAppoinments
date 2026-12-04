/**
 * Next.js BFF route handler returning all active users for the Admin Customers directory.
 */
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ApiClient, adminRefresh } from '@booking-platform/api-client';
import type { AuthTokens, UserProfile } from '@booking-platform/types';

const API_BASE_URL =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const IS_PROD = process.env.NODE_ENV === 'production';

export type AdminCustomerRow = UserProfile & { createdAt: string };

export async function GET() {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get('admin_access_token')?.value ?? null;
  const refreshToken = cookieStore.get('admin_refresh_token')?.value ?? null;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let refreshedTokens: AuthTokens | null = null;

  if (!accessToken && refreshToken) {
    try {
      const refreshClient = new ApiClient({ baseUrl: API_BASE_URL });
      const res = await adminRefresh(refreshClient, refreshToken);
      refreshedTokens = res.tokens;
      accessToken = res.tokens.accessToken;
    } catch {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const client = new ApiClient({
      baseUrl: API_BASE_URL,
      getAccessToken: () => accessToken,
      getRefreshToken: () => refreshToken,
      refreshPath: '/api/v1/auth/admin/refresh',
      onTokensRefreshed: (tokens) => {
        refreshedTokens = tokens;
        accessToken = tokens.accessToken;
      },
    });

    const users = await client.get<AdminCustomerRow[]>('/api/v1/users');
    const response = NextResponse.json({ users }, { status: 200 });

    if (refreshedTokens) {
      response.cookies.set('admin_access_token', refreshedTokens.accessToken, {
        httpOnly: true,
        secure: IS_PROD,
        sameSite: 'strict',
        path: '/',
        maxAge: refreshedTokens.expiresIn,
      });
      response.cookies.set('admin_refresh_token', refreshedTokens.refreshToken, {
        httpOnly: true,
        secure: IS_PROD,
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load customers';
    return NextResponse.json({ message }, { status: 500 });
  }
}
