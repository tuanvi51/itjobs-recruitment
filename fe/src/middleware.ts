import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const decodeJwtPayload = (token: string): { accountType?: string; exp?: number } | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const rawBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = rawBase64.length % 4;
    const base64 = pad ? rawBase64 + '='.repeat(4 - pad) : rawBase64;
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

const getLoginPath = (pathname: string): string => {
  if (pathname.startsWith('/admin')) return '/admin/login';
  if (pathname.startsWith('/company-manage')) return '/company/login';
  if (pathname.startsWith('/user-manage')) return '/user/login';
  return '/';
};

const redirectAndClear = (request: NextRequest, targetPath: string) => {
  const res = NextResponse.redirect(new URL(targetPath, request.url));
  res.cookies.delete('token');
  return res;
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const loginPath = getLoginPath(pathname);
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  const payload = decodeJwtPayload(token);
  if (!payload || !payload.accountType || !payload.exp || payload.exp * 1000 < Date.now()) {
    return redirectAndClear(request, loginPath);
  }

  if (pathname.startsWith('/admin') && payload.accountType !== 'admin') {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  if (pathname.startsWith('/user-manage') && payload.accountType !== 'user') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (pathname.startsWith('/company-manage') && payload.accountType !== 'company') {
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
