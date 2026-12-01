/**
 * Next.js route handler for Admin login.
 * Validates input with Zod, calls NestJS /auth/admin/login, and sets httpOnly, SameSite=strict cookies.
 */
import { NextResponse } from 'next/server';
import { ApiClient, ApiError, adminLogin } from '@booking-platform/api-client';
import { adminLoginSchema } from '@booking-platform/validation';

const API_BASE_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const IS_PROD = process.env.NODE_ENV === 'production';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Invalid credentials' },
        { status: 400 },
      );
    }

    const client = new ApiClient({ baseUrl: API_BASE_URL });
    const result = await adminLogin(client, parsed.data);

    const response = NextResponse.json({ user: result.user }, { status: 200 });
    response.cookies.set('admin_access_token', result.tokens.accessToken, {
      httpOnly: true,
      secure: IS_PROD,
      sameSite: 'strict',
      path: '/',
      maxAge: result.tokens.expiresIn,
    });
    response.cookies.set('admin_refresh_token', result.tokens.refreshToken, {
      httpOnly: true,
      secure: IS_PROD,
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 60 * 60,
    });

    return response;
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    return NextResponse.json({ message: 'Login failed' }, { status: 500 });
  }
}

