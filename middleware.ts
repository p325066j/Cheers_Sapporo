import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import type { AppTokenClaims, UserRole } from '@/types/auth';

const CLAIMS_COOKIE_NAME = 'cheers_claims';
const SESSION_COOKIE_NAME = 'cheers_session';
const PROTECTED_PATHS = ['/dashboard', '/app'];

const shouldProtect = (pathname: string): boolean => PROTECTED_PATHS.some((path) => pathname.startsWith(path));

const hasRole = (claims: AppTokenClaims, role: UserRole): boolean => {
  return Array.isArray(claims.roles) && claims.roles.includes(role);
};

const requiresAdmin = (pathname: string): boolean => pathname.startsWith('/app/admin');
const requiresReviewer = (pathname: string): boolean => pathname.startsWith('/app/reviewer');

const parseClaims = (raw: string | undefined): AppTokenClaims | null => {
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AppTokenClaims;
  } catch {
    return null;
  }
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!shouldProtect(pathname)) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
  const claimsCookie = request.cookies.get(CLAIMS_COOKIE_NAME);

  if (!sessionCookie) {
    const url = new URL('/sign-in', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  const claims = parseClaims(claimsCookie?.value);
  if (!claims) {
    const verifyUrl = new URL('/verify', request.url);
    verifyUrl.searchParams.set('idToken', sessionCookie.value);
    verifyUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(verifyUrl);
  }

  if (claims.kycStatus !== 'approved' && !pathname.startsWith('/onboarding')) {
    const onboardingUrl = new URL('/onboarding', request.url);
    return NextResponse.redirect(onboardingUrl);
  }

  if (requiresAdmin(pathname) && !(claims.app_role === 'system' || hasRole(claims, 'admin'))) {
    const forbiddenUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(forbiddenUrl);
  }

  if (requiresReviewer(pathname) && !(hasRole(claims, 'admin') || hasRole(claims, 'internal_reviewer'))) {
    const forbiddenUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(forbiddenUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/app/:path*'],
};
