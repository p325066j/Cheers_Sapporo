import { doc, getDoc, setDoc } from 'firebase/firestore';
import { z } from 'zod';

import { getClientAuth, getClientFirestore } from '@/lib/firebase/client-app';
import type { KycStatus } from '@/types/auth';

export const kycFormSchema = z.object({
  legalName: z.string().min(2, '氏名は2文字以上で入力してください。'),
  documentType: z.enum(['id_front', 'id_back', 'selfie', 'residence', 'business_license']),
  documentNumber: z.string().min(4, 'ドキュメント番号は4文字以上で入力してください。'),
  status: z.enum(['draft', 'submitted']).default('draft'),
});

export type KycFormInput = z.infer<typeof kycFormSchema>;

export const upsertKycSubmission = async (input: KycFormInput): Promise<void> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('ログインが必要です。');
  }

  const parsed = kycFormSchema.parse(input);
  const firestore = getClientFirestore();
  const docRef = doc(firestore, 'kyc_submissions', `kyc_${user.uid}`);
  const snapshot = await getDoc(docRef);
  const now = new Date().toISOString();

  const existing = snapshot.exists() ? snapshot.data() : null;
  const createdAt = existing?.createdAt ?? now;
  const currentStatus = existing?.status ?? ('not_started' as KycStatus);

  if (currentStatus === 'approved' || currentStatus === 'rejected') {
    throw new Error('審査済みのKYCはクライアントから更新できません。');
  }

  await setDoc(
    docRef,
    {
      ownerId: user.uid,
      legalName: parsed.legalName,
      documentType: parsed.documentType,
      documentNumber: parsed.documentNumber,
      status: parsed.status,
      createdAt,
      updatedAt: now,
      reviewerId: existing?.reviewerId ?? null,
      documents: existing?.documents ?? [],
    },
    { merge: true },
  );
};
