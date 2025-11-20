import type { AppTokenClaims } from '@/types/auth';

export const SESSION_COOKIE_NAME = 'cheers_session';
export const CLAIMS_COOKIE_NAME = 'cheers_claims';

export const serializeClaims = (claims: AppTokenClaims): string => JSON.stringify(claims);

export const parseClaims = (raw: string | undefined): AppTokenClaims | null => {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AppTokenClaims;
    return parsed;
  } catch {
    return null;
  }
};

export const cookieSecurity = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export const publicCookieSecurity = {
  httpOnly: false,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};
