'use client';

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions, type Functions } from 'firebase/functions';
import { connectStorageEmulator, getStorage, type FirebaseStorage } from 'firebase/storage';

import { getClientFirebaseConfig, getEmulatorHosts, shouldUseEmulators } from './env';

let firebaseAppClient: FirebaseApp | null = null;
let emulatorsConnected = false;

const ensureBrowserContext = () => {
  if (typeof window === 'undefined') {
    throw new Error('Firebase client SDKはブラウザ環境でのみ利用してください');
  }
};

const connectEmulators = (app: FirebaseApp) => {
  if (!shouldUseEmulators() || emulatorsConnected) {
    return;
  }

  const hosts = getEmulatorHosts();
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const storage = getStorage(app);
  const functions = getFunctions(app);

  connectAuthEmulator(auth, `http://${hosts.auth.host}:${hosts.auth.port}`, { disableWarnings: true });
  connectFirestoreEmulator(firestore, hosts.firestore.host, hosts.firestore.port);
  connectStorageEmulator(storage, hosts.storage.host, hosts.storage.port);
  connectFunctionsEmulator(functions, hosts.functions.host, hosts.functions.port);

  emulatorsConnected = true;
};

export const getFirebaseApp = (): FirebaseApp => {
  ensureBrowserContext();
  if (firebaseAppClient) {
    return firebaseAppClient;
  }

  firebaseAppClient = getApps().length ? getApp() : initializeApp(getClientFirebaseConfig());
  connectEmulators(firebaseAppClient);
  return firebaseAppClient;
};

export const getClientAuth = (): Auth => getAuth(getFirebaseApp());
export const getClientFirestore = (): Firestore => getFirestore(getFirebaseApp());
export const getClientStorage = (): FirebaseStorage => getStorage(getFirebaseApp());
export const getClientFunctions = (): Functions => getFunctions(getFirebaseApp());
