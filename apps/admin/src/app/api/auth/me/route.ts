/**
 * Next.js route handler returning the currently logged-in admin profile.
 * Automatically refreshes using admin_refresh_token if access token is missing/expired.
 */
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ApiClient, adminRefresh, getMe } from '@booking-platform/api-client';
import type { AuthTokens } from '@booking-platform/types';

const API_BASE_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const IS_PROD = process.env.NODE_ENV === 'production';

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
    const user = await getMe(client);
    const response = NextResponse.json({ user }, { status: 200 });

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
        maxAge: 8 * 60 * 60,
      });
    }

    return response;
  } catch {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
}

