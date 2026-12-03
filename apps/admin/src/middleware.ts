/**
 * Next.js middleware protecting all (dashboard) routes.
 * Redirects unauthenticated requests to /login.
 */
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.jpg'
  ) {
    return NextResponse.next();
  }

  const hasSession =
    Boolean(request.cookies.get('admin_access_token')?.value) ||
    Boolean(request.cookies.get('admin_refresh_token')?.value);

  if (pathname === '/login') {
    if (hasSession) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  if (!hasSession) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

