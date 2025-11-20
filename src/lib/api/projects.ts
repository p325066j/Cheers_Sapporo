import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
  type DocumentReference,
} from 'firebase/firestore';
import { z } from 'zod';

import { getClientAuth, getClientFirestore } from '@/lib/firebase/client-app';
import type { Project, ProjectStatus } from '@/types/projects';

const projectFormSchema = z.object({
  title: z.string().min(4).max(120),
  description: z.string().min(20).max(2000),
  requirements: z.array(z.string().min(1)).max(10),
  tags: z.array(z.string().min(1)).max(8),
  status: z.enum(['draft', 'published']),
  budget: z.object({
    amount: z.number().min(1000),
    feeRate: z.number().min(0).max(1).default(0.2),
    discountRate: z.number().min(0).max(1).optional(),
  }),
  deadline: z.string().optional(),
});

export type CreateProjectInput = z.infer<typeof projectFormSchema>;
export type UpdateProjectInput = Partial<CreateProjectInput> & { id: string };

const projectCollection = () => collection(getClientFirestore(), 'projects');

export const createProject = async (input: CreateProjectInput): Promise<DocumentReference<Project>> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('ログインが必要です。');
  }

  const parsed = projectFormSchema.parse(input);
  const now = new Date().toISOString();

  const payload: Omit<Project, 'id'> = {
    ownerId: user.uid,
    title: parsed.title,
    description: parsed.description,
    requirements: parsed.requirements,
    tags: parsed.tags,
    status: parsed.status,
    budget: {
      currency: 'JPY',
      amount: parsed.budget.amount,
      feeRate: parsed.budget.feeRate,
      discountRate: parsed.budget.discountRate,
    },
    deadline: parsed.deadline,
    createdAt: now,
    updatedAt: now,
    publishedAt: parsed.status === 'published' ? now : undefined,
    applicationsCount: 0,
    hiresCount: 0,
    lastApplicationAt: undefined,
    isSoftDeleted: false,
  };

  return addDoc(projectCollection(), payload as Project);
};

export const updateProject = async (input: UpdateProjectInput): Promise<void> => {
  const auth = getClientAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('ログインが必要です。');
  }

  const docRef = doc(getClientFirestore(), 'projects', input.id);
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) {
    throw new Error('プロジェクトが存在しません。');
  }

  const existing = snapshot.data() as Project;
  if (existing.ownerId !== user.uid) {
    throw new Error('編集権限がありません。');
  }

  const parsed = projectFormSchema.partial().parse(input);
  const updates: Partial<Project> = {
    ...parsed,
    updatedAt: new Date().toISOString(),
    publishedAt: parsed.status === 'published' && !existing.publishedAt ? new Date().toISOString() : existing.publishedAt,
  };

  await updateDoc(docRef, updates);
};

export const listProjects = async (options: {
  status?: ProjectStatus;
  ownerId?: string;
  tag?: string;
  limitCount?: number;
} = {}): Promise<Project[]> => {
  const constraints = [
    options.status ? where('status', '==', options.status) : null,
    options.ownerId ? where('ownerId', '==', options.ownerId) : null,
    orderBy('createdAt', 'desc'),
    limit(options.limitCount ?? 20),
  ].filter(Boolean);

  const snapshot = await getDocs(query(projectCollection(), ...(constraints as never[])));
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...(docSnap.data() as Omit<Project, 'id'>) }));
};
