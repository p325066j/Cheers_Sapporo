import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { z } from 'zod';

import { getClientAuth, getClientFirestore } from '@/lib/firebase/client-app';
import type { Message, Thread } from '@/types/threads';

const ensureThreadSchema = z.object({
  projectId: z.string().min(1),
  participants: z.array(z.string()).min(2),
});

const messageSchema = z.object({
  threadId: z.string().min(1),
  body: z.string().min(1).max(2000),
  attachments: z.array(z.object({ id: z.string(), url: z.string().url(), type: z.string(), sizeBytes: z.number() })).max(3),
});

const threadsCollection = () => collection(getClientFirestore(), 'threads');

export const ensureThread = async (input: z.infer<typeof ensureThreadSchema>): Promise<string> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) throw new Error('ログインが必要です。');

  const parsed = ensureThreadSchema.parse(input);
  if (!parsed.participants.includes(user.uid)) {
    throw new Error('参加者に自身が含まれている必要があります。');
  }

  const snapshot = await getDocs(
    query(
      threadsCollection(),
      where('projectId', '==', parsed.projectId),
      where('participants', 'array-contains', user.uid),
      limit(1),
    ),
  );

  if (!snapshot.empty) {
    return snapshot.docs[0].id;
  }

  const now = new Date().toISOString();
  const payload: Omit<Thread, 'id'> = {
    projectId: parsed.projectId,
    participants: parsed.participants,
    createdAt: now,
    updatedAt: now,
    lastMessageAt: undefined,
    mutedBy: [],
  };
  const docRef = await addDoc(threadsCollection(), payload);
  return docRef.id;
};

export const sendMessage = async (input: z.infer<typeof messageSchema>): Promise<string> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) throw new Error('ログインが必要です。');

  const parsed = messageSchema.parse(input);
  const threadRef = doc(getClientFirestore(), 'threads', parsed.threadId);
  const threadSnap = await getDoc(threadRef);
  if (!threadSnap.exists()) {
    throw new Error('スレッドが存在しません。');
  }

  const thread = threadSnap.data() as Thread;
  if (!thread.participants.includes(user.uid)) {
    throw new Error('スレッドに参加していません。');
  }

  const messagesCol = collection(threadRef, 'messages');
  const payload: Omit<Message, 'id'> = {
    threadId: parsed.threadId,
    senderId: user.uid,
    body: parsed.body,
    attachments: parsed.attachments,
    createdAt: new Date().toISOString(),
    readBy: [user.uid],
    flagged: false,
  };

  const messageRef = await addDoc(messagesCol, payload);
  await updateDoc(threadRef, {
    lastMessageAt: serverTimestamp(),
    updatedAt: new Date().toISOString(),
  });
  return messageRef.id;
};

export const listMessages = async (threadId: string): Promise<Message[]> => {
  const messagesCol = collection(doc(getClientFirestore(), 'threads', threadId), 'messages');
  const snapshot = await getDocs(query(messagesCol, orderBy('createdAt', 'desc'), limit(50)));
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<Message, 'id'>) }));
};
