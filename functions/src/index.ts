import { logger } from 'firebase-functions';
import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const region = process.env.FIREBASE_REGION ?? 'asia-northeast1';
const bucket = process.env.FIREBASE_STORAGE_BUCKET;
initializeApp();
const firestore = getFirestore();

export const scanKycDocument = onObjectFinalized(
  {
    region,
    bucket,
    memory: '512MiB',
  },
  async (event) => {
    logger.info('Scanning uploaded KYC document', {
      bucket: event.data.bucket,
      name: event.data.name,
      size: event.data.size,
      contentType: event.data.contentType,
    });

    const { name } = event.data;
    if (!name || !name.startsWith('kyc/')) {
      logger.info('Skip non-KYC object');
      return;
    }

    const pathSegments = name.split('/');
    const ownerId = pathSegments[1];
    const submissionId = `kyc_${ownerId}`;

    try {
      const submissionsRef = firestore.collection('kyc_submissions').doc(submissionId);
      const submissionSnap = await submissionsRef.get();
      if (!submissionSnap.exists) {
        logger.warn('Submission not found', { submissionId, ownerId });
        return;
      }

      const submissionData = submissionSnap.data();
      const documents = submissionData?.documents ?? [];
      const targetIndex = documents.findIndex((doc: { bucketPath: string }) => doc.bucketPath === name);
      if (targetIndex === -1) {
        logger.warn('Document metadata not found', { submissionId, name });
        return;
      }

      const applyScanResult = async (status: 'clean' | 'failed', message: string) => {
        documents[targetIndex] = {
          ...documents[targetIndex],
          scanStatus: status,
          scanMessage: message,
        };
        await submissionsRef.update({
          documents,
          updatedAt: new Date().toISOString(),
        });
      };

      try {
        // Stubbed scan logic
        const scanStatus = 'clean';
        const scanMessage = 'Stub scan completed';
        await applyScanResult(scanStatus, scanMessage);
        logger.info('Scan completed', { submissionId, object: name, scanStatus });
      } catch (error) {
        await applyScanResult('failed', 'Scan failed. Please retry.');
        throw error;
      }
    } catch (error) {
      logger.error('Failed to update scan status', error);
      throw error;
    }
  },
);
