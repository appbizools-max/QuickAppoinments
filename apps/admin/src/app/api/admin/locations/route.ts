/**
 * Next.js BFF route handler for Admin Locations & Pincodes management.
 */
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ApiClient, adminRefresh } from '@booking-platform/api-client';
import type { AuthTokens } from '@booking-platform/types';

const API_BASE_URL =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const IS_PROD = process.env.NODE_ENV === 'production';

async function createAuthedClient() {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get('admin_access_token')?.value ?? null;
  const refreshToken = cookieStore.get('admin_refresh_token')?.value ?? null;

  if (!accessToken && !refreshToken) {
    return { error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) };
  }

  let refreshedTokens: AuthTokens | null = null;

  if (!accessToken && refreshToken) {
    try {
      const refreshClient = new ApiClient({ baseUrl: API_BASE_URL });
      const res = await adminRefresh(refreshClient, refreshToken);
      refreshedTokens = res.tokens;
      accessToken = res.tokens.accessToken;
    } catch {
      return { error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) };
    }
  }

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

  return {
    client,
    attachCookies: (response: NextResponse) => {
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
    },
  };
}

export async function GET() {
  const auth = await createAuthedClient();
  if ('error' in auth) return auth.error;

  try {
    const locations = await auth.client.get('/api/v1/locations');
    return auth.attachCookies(NextResponse.json({ locations }, { status: 200 }));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load locations';
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await createAuthedClient();
  if ('error' in auth) return auth.error;

  try {
    const body = (await request.json()) as unknown;
    const result = await auth.client.post('/api/v1/locations/pincodes', body);
    return auth.attachCookies(NextResponse.json(result, { status: 201 }));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to add location';
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await createAuthedClient();
  if ('error' in auth) return auth.error;

  try {
    const body = (await request.json()) as {
      level: 'state' | 'city' | 'district' | 'pincode';
      id: string;
      isActive: boolean;
    };
    const result = await auth.client.patch(`/api/v1/locations/${body.level}/${body.id}`, {
      isActive: body.isActive,
    });
    return auth.attachCookies(NextResponse.json(result, { status: 200 }));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update location';
    return NextResponse.json({ message }, { status: 400 });
  }
}
