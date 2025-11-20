export type ProjectStatus = 'draft' | 'published' | 'in_progress' | 'completed' | 'cancelled';

export interface ProjectBudget {
  currency: 'JPY';
  amount: number;
  feeRate: number; // percentage (e.g. 0.2 for 20%)
  discountRate?: number;
}

export interface Project {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  requirements: string[];
  tags: string[];
  status: ProjectStatus;
  budget: ProjectBudget;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  applicationsCount: number;
  hiresCount: number;
  lastApplicationAt?: string;
  isSoftDeleted?: boolean;
}

export interface ProjectFilterOptions {
  status?: ProjectStatus;
  ownerId?: string;
  tag?: string;
  search?: string;
}
