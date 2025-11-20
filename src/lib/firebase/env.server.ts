import 'server-only';

import { readFileSync } from 'node:fs';
import { z } from 'zod';

import type { ServiceAccount } from 'firebase-admin/app';

const serverEnvSchema = z.object({
  FIREBASE_PROJECT_ID: z.string().min(1, 'FIREBASE_PROJECT_ID is required'),
  FIREBASE_STORAGE_BUCKET: z.string().min(1, 'FIREBASE_STORAGE_BUCKET is required'),
  FIREBASE_REGION: z.string().min(1, 'FIREBASE_REGION is required'),
  FIREBASE_SERVICE_ACCOUNT: z.string().optional(),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
});

const serviceAccountSchema = z
  .object({
    project_id: z.string(),
    client_email: z.string(),
    private_key: z.string(),
  })
  .passthrough();

export type ServerFirebaseConfig = {
  projectId: string;
  storageBucket: string;
  region: string;
  serviceAccount?: ServiceAccount;
};

const loadServiceAccount = (env: z.infer<typeof serverEnvSchema>): ServiceAccount | undefined => {
  if (env.FIREBASE_SERVICE_ACCOUNT) {
    const parsed = serviceAccountSchema.parse(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT));
    return parsed as ServiceAccount;
  }

  if (env.GOOGLE_APPLICATION_CREDENTIALS) {
    const fileContents = readFileSync(env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8');
    const parsed = serviceAccountSchema.parse(JSON.parse(fileContents));
    return parsed as ServiceAccount;
  }

  return undefined;
};

let cachedServerConfig: ServerFirebaseConfig | null = null;

export const getServerFirebaseConfig = (): ServerFirebaseConfig => {
  if (cachedServerConfig) {
    return cachedServerConfig;
  }

  const env = serverEnvSchema.safeParse(process.env);
  if (!env.success) {
    const messages = env.error.errors.map((error) => `${error.path.join('.')}: ${error.message}`);
    throw new Error(`Server Firebase config is invalid.\n${messages.join('\n')}`);
  }

  cachedServerConfig = {
    projectId: env.data.FIREBASE_PROJECT_ID,
    storageBucket: env.data.FIREBASE_STORAGE_BUCKET,
    region: env.data.FIREBASE_REGION,
    serviceAccount: loadServiceAccount(env.data),
  };

  return cachedServerConfig;
};
