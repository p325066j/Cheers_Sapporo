import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { z } from 'zod';

import { getClientAuth, getClientFirestore } from '@/lib/firebase/client-app';
import type { Application, ApplicationStatus } from '@/types/applications';

const applicationSchema = z.object({
  projectId: z.string().min(1),
  projectOwnerId: z.string().min(1),
  coverLetter: z.string().min(50).max(2000),
  attachments: z.array(z.string().url()).max(5),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

const collectionRef = () => collection(getClientFirestore(), 'applications');

export const submitApplication = async (input: ApplicationInput): Promise<string> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('ログインが必要です。');
  }

  const parsed = applicationSchema.parse(input);

  // 重複応募チェック
  const duplicateSnapshot = await getDocs(
    query(collectionRef(), where('projectId', '==', parsed.projectId), where('applicantId', '==', user.uid), limit(1)),
  );
  if (!duplicateSnapshot.empty) {
    throw new Error('この案件には既に応募済みです。');
  }

  const now = new Date().toISOString();
  const payload: Omit<Application, 'id'> = {
    projectId: parsed.projectId,
    projectOwnerId: parsed.projectOwnerId,
    applicantId: user.uid,
    coverLetter: parsed.coverLetter,
    attachments: parsed.attachments,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await addDoc(collectionRef(), payload);
  return docRef.id;
};

export const listApplicationsForProject = async (projectId: string): Promise<Application[]> => {
  const snapshot = await getDocs(
    query(collectionRef(), where('projectId', '==', projectId), orderBy('createdAt', 'desc'), limit(50)),
  );
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<Application, 'id'>) }));
};

export const updateApplicationStatus = async (id: string, status: ApplicationStatus, note?: string): Promise<void> => {
  const docRef = doc(getClientFirestore(), 'applications', id);
  await updateDoc(docRef, {
    status,
    decisionBy: note,
    updatedAt: new Date().toISOString(),
  });
};
