/**
 * Next.js route handler for Admin logout. Revokes refresh token and clears cookies.
 */
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ApiClient, adminLogout } from '@booking-platform/api-client';

const API_BASE_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function POST() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('admin_access_token')?.value;
  const refreshToken = cookieStore.get('admin_refresh_token')?.value;

  if (accessToken && refreshToken) {
    const client = new ApiClient({
      baseUrl: API_BASE_URL,
      getAccessToken: () => accessToken,
    });
    await adminLogout(client, refreshToken).catch(() => undefined);
  }

  const response = NextResponse.json({ success: true }, { status: 200 });
  response.cookies.delete('admin_access_token');
  response.cookies.delete('admin_refresh_token');
  return response;
}

