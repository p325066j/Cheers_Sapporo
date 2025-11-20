import { cookies } from 'next/headers';

import { CLAIMS_COOKIE_NAME, parseClaims } from '@/lib/auth/cookies';
import type { AppTokenClaims } from '@/types/auth';

export const readServerClaims = (): AppTokenClaims | null => {
  const raw = cookies().get(CLAIMS_COOKIE_NAME)?.value;
  return parseClaims(raw);
};
