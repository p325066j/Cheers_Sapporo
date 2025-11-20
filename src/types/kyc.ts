import type { KycStatus } from './auth';

export type KycDocumentType = 'id_front' | 'id_back' | 'selfie' | 'residence' | 'business_license';

export type KycReviewAction = 'approve' | 'reject' | 'request_more_info';

export interface KycDocumentMetadata {
  id: string;
  ownerId: string;
  bucketPath: string;
  type: KycDocumentType;
  mimeType: string;
  sizeBytes: number;
  checksum: string;
  uploadedAt: string;
  scanStatus?: 'pending' | 'clean' | 'failed';
  scanMessage?: string;
}

export interface KycSubmission {
  id: string;
  ownerId: string;
  legalName?: string;
  status: KycStatus;
  rejectionReason?: string;
  reviewerId?: string;
  submittedAt?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  documents: KycDocumentMetadata[];
}

export interface KycReviewPayload {
  submissionId: string;
  reviewerId: string;
  action: KycReviewAction;
  reason?: string;
}
