export type AuthProviderId = 'google' | 'line' | 'emailLink';

export type UserRole = 'talent' | 'client' | 'admin' | 'internal_reviewer';

export type KycStatus = 'not_started' | 'draft' | 'submitted' | 'approved' | 'rejected';

export interface AuthProviderLink {
  providerId: AuthProviderId;
  linkedAt: string; // ISO8601
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  headline?: string;
  roles: UserRole[];
  kycStatus: KycStatus;
  onboardingCompletedAt?: string;
  createdAt: string;
  updatedAt: string;
  providers: AuthProviderLink[];
}

export interface AuthSession {
  user: UserProfile | null;
  idToken?: string;
  refreshToken?: string;
}

export interface AppTokenClaims {
  app_role?: 'system' | 'support' | 'user';
  kycStatus?: KycStatus;
  roles?: UserRole[];
  [key: string]: unknown;
}
