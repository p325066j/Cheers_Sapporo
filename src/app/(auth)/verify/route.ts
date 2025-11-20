import { NextRequest, NextResponse } from 'next/server';

import { CLAIMS_COOKIE_NAME, SESSION_COOKIE_NAME, cookieSecurity, publicCookieSecurity } from '@/lib/auth/cookies';
import { getAdminAuth } from '@/lib/firebase/admin';
import { shouldUseEmulators } from '@/lib/firebase/env';
import type { AppTokenClaims, KycStatus, UserRole } from '@/types/auth';

export const dynamic = 'force-dynamic';

const mapClaims = (decoded: Record<string, unknown>): AppTokenClaims => ({
  app_role: (decoded.app_role as AppTokenClaims['app_role']) ?? 'user',
  kycStatus: (decoded.kycStatus as KycStatus) ?? 'not_started',
  roles: (decoded.roles as UserRole[]) ?? ['talent'],
});

const resolveRedirectTarget = (claims: AppTokenClaims, requested?: string | null): string => {
  if (requested) {
    return requested;
  }

  if (claims.kycStatus === 'approved') {
    return '/dashboard';
  }

  return '/onboarding';
};

const htmlResponse = (title: string, message: string, actionHref: string, actionLabel: string) =>
  new NextResponse(
    `<!doctype html>
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <title>${title}</title>
        <style>
          body { background:#020617; color:#f8fafc; font-family:system-ui, -apple-system, BlinkMacSystemFont, sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; }
          section { max-width:640px; padding:32px; border:1px solid rgba(255,255,255,0.1); border-radius:16px; background:rgba(15,23,42,0.9); text-align:center; }
          a { display:inline-block; margin-top:16px; padding:10px 18px; border-radius:9999px; background:#f8fafc; color:#020617; text-decoration:none; font-weight:600; }
        </style>
      </head>
      <body>
        <section>
          <h1>${title}</h1>
          <p>${message}</p>
          <a href="${actionHref}">${actionLabel}</a>
        </section>
      </body>
    </html>`,
    {
      headers: { 'content-type': 'text/html; charset=utf-8' },
    },
  );

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const token = searchParams.get('idToken') ?? request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return htmlResponse('トークンが見つかりません', 'サインイン情報が無効です。再度サインインしてください。', '/sign-in', 'サインインへ戻る');
  }

  try {
    const adminAuth = getAdminAuth();
    let claimsPayload: Record<string, unknown>;

    try {
      const decoded = await adminAuth.verifyIdToken(token, true);
      claimsPayload = decoded as Record<string, unknown>;
    } catch (error) {
      if (shouldUseEmulators()) {
        const [, payloadPart] = token.split('.');
        const decodedJson = Buffer.from(payloadPart, 'base64').toString();
        claimsPayload = JSON.parse(decodedJson) as Record<string, unknown>;
      } else {
        throw error;
      }
    }

    const claims = mapClaims(claimsPayload);
    const destination = resolveRedirectTarget(claims, searchParams.get('redirect'));
    const response = NextResponse.redirect(new URL(destination, request.url));
    response.cookies.set(SESSION_COOKIE_NAME, token, cookieSecurity);
    response.cookies.set(CLAIMS_COOKIE_NAME, JSON.stringify(claims), publicCookieSecurity);
    return response;
  } catch (error) {
    console.error('verify-id-token', error);
    return htmlResponse('トークン検証に失敗しました', '無効または期限切れの可能性があります。再度サインインしてください。', '/sign-in', 'サインインへ戻る');
  }
}
