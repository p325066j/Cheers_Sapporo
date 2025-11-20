import { arrayUnion, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';

import { getClientAuth, getClientFirestore, getClientStorage } from '@/lib/firebase/client-app';
import type { KycDocumentMetadata, KycDocumentType } from '@/types/kyc';

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20MB

const toHex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('');

const createChecksum = async (file: File): Promise<string> => {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return toHex(digest);
};

export const uploadKycDocument = async (file: File, type: KycDocumentType): Promise<KycDocumentMetadata> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('ログインが必要です。');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('ファイルサイズは20MB以下にしてください。');
  }

  const storage = getClientStorage();
  const path = `kyc/${user.uid}/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, {
    contentType: file.type,
  });

  const checksum = await createChecksum(file);
  const now = new Date().toISOString();

  const metadata: KycDocumentMetadata = {
    id: crypto.randomUUID(),
    ownerId: user.uid,
    bucketPath: path,
    type,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    checksum,
    uploadedAt: now,
    scanStatus: 'pending',
  };

  const firestore = getClientFirestore();
  const submissionRef = doc(firestore, 'kyc_submissions', `kyc_${user.uid}`);
  const snapshot = await getDoc(submissionRef);

  if (!snapshot.exists()) {
    await setDoc(submissionRef, {
      ownerId: user.uid,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      documents: [metadata],
    });
  } else {
    await updateDoc(submissionRef, {
      updatedAt: now,
      documents: arrayUnion(metadata),
    });
  }

  return metadata;
};
