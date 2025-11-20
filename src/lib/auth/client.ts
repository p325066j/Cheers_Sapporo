'use client';

import {
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';

import { getClientAuth } from '@/lib/firebase/client-app';

export const signInWithGoogle = async (): Promise<void> => {
  const auth = getClientAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
};

export const signInWithLine = async (): Promise<void> => {
  const auth = getClientAuth();
  const provider = new OAuthProvider('oidc.line');
  await signInWithPopup(auth, provider);
};

export const registerWithEmailPassword = async (email: string, password: string): Promise<void> => {
  const auth = getClientAuth();
  await createUserWithEmailAndPassword(auth, email, password);
};

export const signInWithEmailPassword = async (email: string, password: string): Promise<void> => {
  const auth = getClientAuth();
  await signInWithEmailAndPassword(auth, email, password);
};

export const getFreshIdToken = async (): Promise<string> => {
  const auth = getClientAuth();
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('サインイン済みのユーザーが見つかりません。');
  }

  return currentUser.getIdToken(true);
};

export const logout = async (): Promise<void> => {
  const auth = getClientAuth();
  await signOut(auth);
};
