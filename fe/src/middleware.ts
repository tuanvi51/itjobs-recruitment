import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const decodeJwtPayload = (token: string): { accountType?: string; exp?: number } | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const token = request.cookies.get('token')?.value;
  if (!token) {
    if (pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    if (pathname.startsWith('/company-manage')) {
      return NextResponse.redirect(new URL('/company/login', request.url));
    }
    if (pathname.startsWith('/user-manage')) {
      return NextResponse.redirect(new URL('/user/login', request.url));
    }
    return NextResponse.redirect(new URL('/', request.url));
  }

  const payload = decodeJwtPayload(token);
  if (payload?.exp && payload.exp * 1000 < Date.now()) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (pathname.startsWith('/admin') && payload?.accountType !== 'admin') {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  if (pathname.startsWith('/user-manage') && payload?.accountType && payload.accountType !== 'user') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (pathname.startsWith('/company-manage') && payload?.accountType && payload.accountType !== 'company') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/user-manage/:path*',
    '/company-manage/:path*',
    '/admin/:path*',
  ],
};
