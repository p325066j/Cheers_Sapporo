import { doc, getDoc, setDoc } from 'firebase/firestore';
import { z } from 'zod';

import { getClientAuth, getClientFirestore } from '@/lib/firebase/client-app';
import type { KycStatus, UserProfile } from '@/types/auth';

export const profileFormSchema = z.object({
  displayName: z.string().min(2).max(80),
  headline: z.string().max(120).optional().default(''),
  bio: z.string().max(500).optional().default(''),
  visibility: z.enum(['public', 'private']).default('private'),
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;

export const saveProfile = async (input: ProfileFormInput): Promise<void> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('ログインが必要です。');
  }

  const parsed = profileFormSchema.parse(input);
  const firestore = getClientFirestore();
  const documentRef = doc(firestore, 'profiles', user.uid);
  const snapshot = await getDoc(documentRef);
  const now = new Date().toISOString();

  if (!snapshot.exists()) {
    const payload = {
      uid: user.uid,
      email: user.email ?? '',
      displayName: parsed.displayName,
      headline: parsed.headline ?? '',
      bio: parsed.bio ?? '',
      visibility: parsed.visibility,
      roles: ['talent'],
      kycStatus: 'not_started' as KycStatus,
      createdAt: now,
      updatedAt: now,
      providers: (user.providerData ?? []).map((provider) => ({
        providerId: provider.providerId ?? 'unknown',
        linkedAt: now,
      })),
    };
    await setDoc(documentRef, payload, { merge: false });
    return;
  }

  const existing = snapshot.data() as Partial<UserProfile>;
  await setDoc(
    documentRef,
    {
      displayName: parsed.displayName,
      headline: parsed.headline ?? '',
      bio: parsed.bio ?? '',
      visibility: parsed.visibility,
      updatedAt: now,
      providers: existing.providers ?? [],
    },
    { merge: true },
  );
};

export const getProfile = async (): Promise<UserProfile | null> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) {
    return null;
  }

  const firestore = getClientFirestore();
  const documentRef = doc(firestore, 'profiles', user.uid);
  const snapshot = await getDoc(documentRef);
  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as UserProfile;
};
