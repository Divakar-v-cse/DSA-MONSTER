import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Edge-level gate for the Admin Portal. It only checks that an admin session cookie exists — the real
 * authorization is enforced by the API (AdminSessionGuard) on every /portal request. Pages inside the
 * console validate the session with GET /portal/me and redirect to /admin/login when it is rejected.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/') || pathname === '/admin/legacy' || pathname.startsWith('/admin/legacy/')) {
    return NextResponse.next();
  }
  const hasAdminCookie = req.cookies.has('dsa_admin_session');
  if (!hasAdminCookie) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
