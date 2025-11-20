import type { FirebaseOptions } from 'firebase/app';
import { z } from 'zod';

type EmulatorEndpoint = {
  host: string;
  port: number;
};

export type FirebaseEmulatorHosts = {
  auth: EmulatorEndpoint;
  firestore: EmulatorEndpoint;
  storage: EmulatorEndpoint;
  functions: EmulatorEndpoint;
};

const clientEnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1, 'NEXT_PUBLIC_FIREBASE_API_KEY is required'),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().min(1, 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN is required'),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1, 'NEXT_PUBLIC_FIREBASE_PROJECT_ID is required'),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().min(1, 'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET is required'),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().min(1, 'NEXT_PUBLIC_FIREBASE_APP_ID is required'),
  NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: z.string().optional(),
});

const emulatorEnvSchema = z
  .object({
    NEXT_PUBLIC_APP_ENV: z.string().optional(),
    FIREBASE_EMULATORS_HOST: z.string().optional(),
    NEXT_PUBLIC_FIREBASE_EMULATOR_HOST: z.string().optional(),
    FIREBASE_AUTH_EMULATOR_HOST: z.string().optional(),
    FIRESTORE_EMULATOR_HOST: z.string().optional(),
    FIREBASE_STORAGE_EMULATOR_HOST: z.string().optional(),
    FUNCTIONS_EMULATOR_HOST: z.string().optional(),
    FUNCTIONS_EMULATOR_PORT: z.string().optional(),
  })
  .partial();

const DEFAULT_EMULATOR_PORTS = {
  auth: 9099,
  firestore: 8080,
  storage: 9199,
  functions: 5001,
} as const;

let cachedClientConfig: FirebaseOptions | null = null;
let cachedEmulatorHosts: FirebaseEmulatorHosts | null = null;

const parseHostPort = (value: string | undefined, fallbackHost: string, fallbackPort: number): EmulatorEndpoint => {
  if (!value) {
    return { host: fallbackHost, port: fallbackPort };
  }

  const [host, port] = value.split(':');
  const numericPort = Number(port);
  if (Number.isFinite(numericPort)) {
    return { host, port: numericPort };
  }

  return { host: value, port: fallbackPort };
};

const readClientEnv = () => ({
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
});

export const getClientFirebaseConfig = (): FirebaseOptions => {
  if (cachedClientConfig) {
    return cachedClientConfig;
  }

  const parsed = clientEnvSchema.safeParse(readClientEnv());
  if (!parsed.success) {
    const messages = parsed.error.errors.map((error) => `${error.path.join('.')}: ${error.message}`);
    throw new Error(`Firebase client config is invalid.\n${messages.join('\n')}`);
  }

  cachedClientConfig = {
    apiKey: parsed.data.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: parsed.data.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: parsed.data.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: parsed.data.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    appId: parsed.data.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: parsed.data.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };

  return cachedClientConfig;
};

export const shouldUseEmulators = (): boolean => {
  const env = emulatorEnvSchema.parse(process.env);
  return env.NEXT_PUBLIC_APP_ENV === 'local' || env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST != null;
};

export const getEmulatorHosts = (): FirebaseEmulatorHosts => {
  if (cachedEmulatorHosts) {
    return cachedEmulatorHosts;
  }

  const env = emulatorEnvSchema.parse(process.env);
  const fallbackHost = env.FIREBASE_EMULATORS_HOST ?? 'localhost';

  cachedEmulatorHosts = {
    auth: parseHostPort(env.FIREBASE_AUTH_EMULATOR_HOST, fallbackHost, DEFAULT_EMULATOR_PORTS.auth),
    firestore: parseHostPort(env.FIRESTORE_EMULATOR_HOST, fallbackHost, DEFAULT_EMULATOR_PORTS.firestore),
    storage: parseHostPort(env.FIREBASE_STORAGE_EMULATOR_HOST, fallbackHost, DEFAULT_EMULATOR_PORTS.storage),
    functions: parseHostPort(
      env.FUNCTIONS_EMULATOR_HOST
        ? `${env.FUNCTIONS_EMULATOR_HOST}:${env.FUNCTIONS_EMULATOR_PORT ?? DEFAULT_EMULATOR_PORTS.functions}`
        : undefined,
      fallbackHost,
      DEFAULT_EMULATOR_PORTS.functions,
    ),
  };

  return cachedEmulatorHosts;
};
