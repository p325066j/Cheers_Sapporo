import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { RulesTestEnvironment, assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const rules = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8');

describe('Firestore security rules (Phase 1 baseline)', () => {
  let testEnv: RulesTestEnvironment;
  const baseKycPayload = {
    ownerId: 'user_1',
    status: 'draft',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  };

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'cheers-sapporo-mvp',
      firestore: { rules },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  const seedKycSubmission = async (docId: string, data: Record<string, unknown>) => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await db.collection('kyc_submissions').doc(docId).set(data);
    });
  };

  it('allows認証済みユーザーが自分のプロフィールを書き込む', async () => {
    const authedDb = testEnv.authenticatedContext('user_1').firestore();
    await assertSucceeds(
      authedDb
        .collection('profiles')
        .doc('user_1')
        .set({
          displayName: 'Alice',
          visibility: 'private',
        }),
    );
  });

  it('拒否: 未認証ユーザーのプロフィール書き込み', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      anonDb
        .collection('profiles')
        .doc('someone')
        .set({
          displayName: 'Anonymous',
          visibility: 'public',
        }),
    );
  });

  it('allowsユーザーがドラフト状態のKYC申請を作成', async () => {
    const authedDb = testEnv.authenticatedContext('user_1').firestore();
    await assertSucceeds(
      authedDb
        .collection('kyc_submissions')
        .doc('kyc_user_1')
        .set(baseKycPayload),
    );
  });

  it('拒否: ユーザーが承認済みステータスでKYC申請を作成', async () => {
    const authedDb = testEnv.authenticatedContext('user_1').firestore();
    await assertFails(
      authedDb
        .collection('kyc_submissions')
        .doc('kyc_user_1')
        .set({
          ...baseKycPayload,
          status: 'approved',
        }),
    );
  });

  it('拒否: 他人のKYC申請を閲覧', async () => {
    await seedKycSubmission('kyc_user_1', baseKycPayload);
    const otherUserDb = testEnv.authenticatedContext('user_2').firestore();
    await assertFails(otherUserDb.collection('kyc_submissions').doc('kyc_user_1').get());
  });

  it('許可: オーナーは自分のKYC申請を閲覧可能', async () => {
    await seedKycSubmission('kyc_user_1', baseKycPayload);
    const authedDb = testEnv.authenticatedContext('user_1').firestore();
    await assertSucceeds(authedDb.collection('kyc_submissions').doc('kyc_user_1').get());
  });

  it('許可: systemロールはKYCを承認できる', async () => {
    await seedKycSubmission('kyc_user_1', {
      ...baseKycPayload,
      status: 'submitted',
    });
    const systemDb = testEnv.authenticatedContext('service_worker', { app_role: 'system' }).firestore();
    await assertSucceeds(
      systemDb
        .collection('kyc_submissions')
        .doc('kyc_user_1')
        .update({
          ownerId: 'user_1',
          status: 'approved',
          createdAt: baseKycPayload.createdAt,
          updatedAt: '2025-01-02T00:00:00.000Z',
          reviewerId: 'service_worker',
        }),
    );
  });

  it('拒否: オーナーが自分のKYCを承認済みに更新', async () => {
    await seedKycSubmission('kyc_user_1', {
      ...baseKycPayload,
      status: 'submitted',
    });
    const authedDb = testEnv.authenticatedContext('user_1').firestore();
    await assertFails(
      authedDb
        .collection('kyc_submissions')
        .doc('kyc_user_1')
        .update({
          ownerId: 'user_1',
          status: 'approved',
          createdAt: baseKycPayload.createdAt,
          updatedAt: '2025-01-03T00:00:00.000Z',
        }),
    );
  });

  it('許可: オーナーは提出前なら内容更新できる', async () => {
    await seedKycSubmission('kyc_user_1', baseKycPayload);
    const authedDb = testEnv.authenticatedContext('user_1').firestore();
    await assertSucceeds(
      authedDb
        .collection('kyc_submissions')
        .doc('kyc_user_1')
        .update({
          ownerId: 'user_1',
          status: 'submitted',
          createdAt: baseKycPayload.createdAt,
          updatedAt: '2025-01-03T00:00:00.000Z',
          documents: [{ id: 'doc_1', type: 'id_front' }],
        }),
    );
  });

  describe('projects / applications / threads', () => {
    const seedDoc = async (collectionPath: string, docId: string, data: Record<string, unknown>) => {
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await context.firestore().collection(collectionPath).doc(docId).set(data);
      });
    };

    it('allows owner to create and update project, rejects others', async () => {
      const ownerDb = testEnv.authenticatedContext('owner_1').firestore();
      await assertSucceeds(
        ownerDb.collection('projects').doc('project_1').set({
          ownerId: 'owner_1',
          title: 'Test',
          description: 'long description content for project',
          requirements: ['req'],
          tags: ['tag1'],
          status: 'draft',
        }),
      );

      const otherDb = testEnv.authenticatedContext('owner_2').firestore();
      await assertFails(
        otherDb.collection('projects').doc('project_1').update({
          title: 'Hacked',
        }),
      );
    });

    it('allows applicant to create application', async () => {
      const applicantDb = testEnv.authenticatedContext('applicant_1').firestore();
      await assertSucceeds(
        applicantDb.collection('applications').doc('app_1').set({
          projectId: 'project_1',
          projectOwnerId: 'owner_1',
          applicantId: 'applicant_1',
          status: 'pending',
        }),
      );

      const otherDb = testEnv.authenticatedContext('applicant_2').firestore();
      await assertFails(
        otherDb.collection('applications').doc('app_2').set({
          projectId: 'project_1',
          projectOwnerId: 'owner_1',
          applicantId: 'applicant_1',
          status: 'pending',
        }),
      );
    });

    it('allows thread participants to read messages, rejects outsiders', async () => {
      await seedDoc('threads', 'thread_1', {
        projectId: 'project_1',
        participants: ['user_a', 'user_b'],
      });
      await seedDoc('threads/thread_1/messages', 'msg_1', {
        threadId: 'thread_1',
        senderId: 'user_a',
      });

      const participantDb = testEnv.authenticatedContext('user_a').firestore();
      await assertSucceeds(participantDb.collection('threads').doc('thread_1').get());
      await assertSucceeds(participantDb.collection('threads').doc('thread_1').collection('messages').doc('msg_1').get());

      const outsiderDb = testEnv.authenticatedContext('user_c').firestore();
      await assertFails(outsiderDb.collection('threads').doc('thread_1').get());
    });
  });
});
