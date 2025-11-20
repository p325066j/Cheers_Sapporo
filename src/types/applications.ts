import type { Project } from './projects';

export type ApplicationStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';

export interface Application {
  id: string;
  projectId: Project['id'];
  projectOwnerId: string;
  applicantId: string;
  coverLetter: string;
  attachments: string[];
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  interviewScheduledAt?: string;
  decisionBy?: string;
}

export interface ApplicationFilterOptions {
  status?: ApplicationStatus;
  projectId?: Project['id'];
  applicantId?: string;
}
