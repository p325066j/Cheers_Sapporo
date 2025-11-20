import 'server-only';

import { applicationDefault, cert, getApp, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

import { getEmulatorHosts, shouldUseEmulators } from './env';
import { getServerFirebaseConfig } from './env.server';

let adminApp: App | null = null;

const ensureEmulatorEnvironmentVariables = () => {
  if (!shouldUseEmulators()) {
    return;
  }

  const hosts = getEmulatorHosts();
  process.env.FIRESTORE_EMULATOR_HOST ??= `${hosts.firestore.host}:${hosts.firestore.port}`;
  process.env.FIREBASE_AUTH_EMULATOR_HOST ??= `${hosts.auth.host}:${hosts.auth.port}`;
  process.env.FIREBASE_STORAGE_EMULATOR_HOST ??= `${hosts.storage.host}:${hosts.storage.port}`;
};

const resolveCredential = () => {
  const { serviceAccount } = getServerFirebaseConfig();
  if (serviceAccount) {
    return cert(serviceAccount);
  }

  try {
    return applicationDefault();
  } catch {
    throw new Error(
      'Firebase Admin credential が設定されていません。FIREBASE_SERVICE_ACCOUNT もしくは GOOGLE_APPLICATION_CREDENTIALS を見直してください。',
    );
  }
};

const initAdminApp = (): App => {
  if (adminApp) {
    return adminApp;
  }

  ensureEmulatorEnvironmentVariables();
  const config = getServerFirebaseConfig();
  const credential = resolveCredential();

  adminApp = getApps().length
    ? getApp()
    : initializeApp({
      credential,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
    });

  return adminApp;
};

export const getAdminApp = (): App => initAdminApp();
export const getAdminAuth = () => getAuth(initAdminApp());
export const getAdminFirestore = () => getFirestore(initAdminApp());
export const getAdminStorage = () => getStorage(initAdminApp());
