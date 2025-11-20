import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { RulesTestEnvironment, assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const storageRules = readFileSync(resolve(process.cwd(), 'storage.rules'), 'utf8');
describe('Storage security rules (KYC uploads)', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'cheers-sapporo-mvp',
      storage: {
        rules: storageRules,
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearStorage();
  });

  const saveFile = (context: ReturnType<RulesTestEnvironment['authenticatedContext']>, path: string) => {
    return context.storage().ref(path).putString('dummy-data', 'raw', { contentType: 'text/plain' });
  };

  it('allowsオーナーが自分のkycディレクトリへアップロード', async () => {
    const ctx = testEnv.authenticatedContext('user_1');
    await assertSucceeds(saveFile(ctx, 'kyc/user_1/selfie.png'));
  });

  it('拒否: 他人のkycディレクトリへ書き込み', async () => {
    const ctx = testEnv.authenticatedContext('user_1');
    await assertFails(saveFile(ctx, 'kyc/user_2/selfie.png'));
  });

  it('許可: 公開プレフィックスは誰でも読み取り可能', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await context.storage().ref('public/policy.pdf').putString('hello-world', 'raw', { contentType: 'application/pdf' });
    });

    const anon = testEnv.unauthenticatedContext();
    await assertSucceeds(anon.storage().ref('public/policy.pdf').getDownloadURL());
  });
});
