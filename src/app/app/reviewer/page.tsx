import { revalidatePath } from 'next/cache';

import { readServerClaims } from '@/lib/auth/server-claims';
import { getAdminFirestore } from '@/lib/firebase/admin';
import type { KycDocumentMetadata, KycSubmission } from '@/types/kyc';
import type { UserProfile } from '@/types/auth';

type SubmissionRow = {
  id: string;
  submission: KycSubmission;
  profile?: Pick<UserProfile, 'displayName' | 'email' | 'headline'>;
};

const STATUS_LABEL: Record<KycSubmission['status'], string> = {
  draft: 'ドラフト',
  submitted: '審査待ち',
  approved: '承認済み',
  rejected: '却下済み',
  not_started: '未着手',
};

const STATUS_COLOR: Record<KycSubmission['status'], string> = {
  draft: 'bg-slate-700 text-white/80',
  submitted: 'bg-[#26C6DA]/20 text-[#26C6DA]',
  approved: 'bg-[#AED581]/25 text-[#AED581]',
  rejected: 'bg-[#E57373]/25 text-[#E57373]',
  not_started: 'bg-slate-600 text-white/70',
};

const SCAN_STATUS_LABEL: Record<NonNullable<KycDocumentMetadata['scanStatus']>, string> = {
  pending: 'スキャン待ち',
  clean: '安全',
  failed: '失敗',
};

const SCAN_STATUS_COLOR: Record<NonNullable<KycDocumentMetadata['scanStatus']>, string> = {
  pending: 'bg-white/10 text-white/80',
  clean: 'bg-[#AED581]/20 text-[#AED581]',
  failed: 'bg-[#E57373]/20 text-[#E57373]',
};

const formatDateTime = (value?: string) => {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  } catch {
    return value;
  }
};

type FetchSubmissionsResult =
  | {
      rows: SubmissionRow[];
      error?: undefined;
    }
  | {
      rows: SubmissionRow[];
      error: string;
    };

const fetchSubmissions = async (): Promise<FetchSubmissionsResult> => {
  const firestore = getAdminFirestore();
  try {
    const snapshot = await firestore.collection('kyc_submissions').orderBy('createdAt', 'desc').limit(20).get();

    const rows: SubmissionRow[] = [];

    for (const doc of snapshot.docs) {
      const submission = doc.data() as KycSubmission;
      const ownerId = submission.ownerId;
      let profile: SubmissionRow['profile'];

      if (ownerId) {
        const profileSnap = await firestore.collection('profiles').doc(ownerId).get();
        if (profileSnap.exists) {
          const profileData = profileSnap.data() as UserProfile;
          profile = {
            displayName: profileData.displayName,
            email: profileData.email,
            headline: profileData.headline,
          };
        }
      }

      rows.push({
        id: doc.id,
        submission: {
          ...submission,
          documents: submission.documents ?? [],
        },
        profile,
      });
    }

    return { rows };
  } catch (error) {
    console.error('fetchSubmissions', error);
    return {
      rows: [],
      error:
        'Firestore API が無効になっているか、権限が不足しているため審査キューを取得できません。管理画面でFirestore APIを有効化後、ページを再読み込みしてください。',
    };
  }
};

export default async function ReviewerPage() {
  const claims = readServerClaims();
  const { rows: submissions, error } = await fetchSubmissions();
  const stats = {
    pending: submissions.filter((item) => item.submission.status === 'submitted').length,
    approved: submissions.filter((item) => item.submission.status === 'approved').length,
    rejected: submissions.filter((item) => item.submission.status === 'rejected').length,
  };

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <header className="space-y-3 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/60">Phase 1 · KYC Review</p>
        <h1 className="text-4xl font-bold text-[#26C6DA]">KYC 審査ワークスペース</h1>
        <p className="text-white/70">
          internal_reviewer / admin のみアクセスできる審査ビューです。提出書類とプロフィールを確認し、安全なマッチング体験を守りましょう。
        </p>
        <p className="text-sm text-white/50">あなたのロール: {(claims?.roles ?? []).join(', ') || '—'}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard title="審査待ち" value={stats.pending} tone="pending" />
        <StatCard title="承認済み" value={stats.approved} tone="approved" />
        <StatCard title="却下済み" value={stats.rejected} tone="rejected" />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-white">最新の提出</h2>
        {error ? (
          <div className="rounded-2xl border border-[#E57373]/40 bg-[#E57373]/10 p-6 text-sm text-[#E57373]">
            <p className="font-semibold">審査キューを読み込めません</p>
            <p className="mt-2 whitespace-pre-line">{error}</p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-white/70">
            <p>現在レビュー待ちの提出はありません。</p>
          </div>
        ) : (
          <div className="space-y-6">
            {submissions.map((row) => (
              <SubmissionCard key={row.id} row={row} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

const StatCard = ({ title, value, tone }: { title: string; value: number; tone: 'pending' | 'approved' | 'rejected' }) => {
  const toneStyles: Record<typeof tone, string> = {
    pending: 'from-[#26C6DA]/20 to-transparent border-[#26C6DA]/40',
    approved: 'from-[#AED581]/20 to-transparent border-[#AED581]/40',
    rejected: 'from-[#E57373]/20 to-transparent border-[#E57373]/40',
  };

  return (
    <div className={`rounded-2xl border bg-gradient-to-br p-6 text-white ${toneStyles[tone]}`}>
      <p className="text-sm uppercase tracking-[0.2em] text-white/60">{title}</p>
      <p className="mt-2 text-4xl font-bold">{value}</p>
    </div>
  );
};

const SubmissionCard = ({ row }: { row: SubmissionRow }) => {
  const { submission, profile } = row;
  const isActionable = submission.status === 'submitted';

  return (
    <article className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-[#0b1a1f] to-slate-900 p-6 text-white shadow-lg shadow-black/20">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-white/60">提出ID: {row.id}</p>
          <h3 className="text-2xl font-semibold">{submission.legalName || profile?.displayName || '氏名未登録'}</h3>
          <div className="mt-1 text-sm text-white/60">
            <p>{profile?.email ?? submission.ownerId}</p>
            {profile?.headline && <p>{profile.headline}</p>}
          </div>
        </div>
        <span className={`inline-flex items-center rounded-full px-4 py-1 text-sm font-semibold ${STATUS_COLOR[submission.status]}`}>
          {STATUS_LABEL[submission.status]}
        </span>
      </div>

      <dl className="mt-4 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm md:grid-cols-3">
        <div>
          <dt className="text-white/50">ステータス更新</dt>
          <dd className="text-white">{formatDateTime(submission.updatedAt)}</dd>
        </div>
        <div>
          <dt className="text-white/50">提出日時</dt>
          <dd className="text-white">{formatDateTime(submission.submittedAt ?? submission.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-white/50">レビュー日時</dt>
          <dd className="text-white">{formatDateTime(submission.reviewedAt)}</dd>
        </div>
      </dl>

      <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
        <p className="text-sm font-semibold text-white/80">提出書類</p>
        {submission.documents && submission.documents.length > 0 ? (
          <ul className="mt-3 space-y-2 text-sm">
            {submission.documents.map((doc) => (
              <li key={doc.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-3 py-2">
                <div>
                  <p className="font-medium text-white">{doc.type}</p>
                  <p className="text-xs text-white/60">{doc.bucketPath}</p>
                </div>
                <div className="text-right text-xs text-white/60">
                  <p>{(doc.sizeBytes / 1024 / 1024).toFixed(2)} MB</p>
                  <p>{formatDateTime(doc.uploadedAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-white/60">添付書類はまだアップロードされていません。</p>
        )}
      </div>

      {submission.rejectionReason && (
        <div className="mt-4 rounded-2xl border border-[#E57373]/40 bg-[#E57373]/10 p-4 text-sm text-[#E57373]">
          <p className="font-semibold">却下理由</p>
          <p className="mt-2 whitespace-pre-line">{submission.rejectionReason}</p>
        </div>
      )}

      {isActionable && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <form action={reviewSubmission} className="rounded-2xl border border-[#26C6DA]/40 bg-[#26C6DA]/10 p-4 text-sm text-white">
            <input type="hidden" name="submissionId" value={row.id} />
            <input type="hidden" name="action" value="approve" />
            <p className="font-semibold">承認する</p>
            <p className="mt-1 text-white/70">本人確認情報に問題がなければ承認してください。</p>
            <button
              type="submit"
              className="mt-3 w-full rounded-full bg-[#26C6DA] px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-[#38d7eb]"
            >
              承認して通知
            </button>
          </form>

          <form action={reviewSubmission} className="rounded-2xl border border-[#E57373]/40 bg-[#E57373]/10 p-4 text-sm text-white">
            <input type="hidden" name="submissionId" value={row.id} />
            <input type="hidden" name="action" value="reject" />
            <p className="font-semibold">差し戻す</p>
            <p className="mt-1 text-white/70">不足情報や不備がある場合、理由を添えて差し戻してください。</p>
            <textarea
              name="reason"
              required
              rows={3}
              className="mt-3 w-full rounded-xl border border-white/10 bg-transparent px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
              placeholder="例) 本人確認書類の住所が一致していません"
            />
            <button
              type="submit"
              className="mt-3 w-full rounded-full bg-transparent px-4 py-2 text-sm font-semibold text-[#E57373] transition hover:bg-[#E57373]/20"
            >
              却下理由を送信
            </button>
          </form>
        </div>
      )}
    </article>
  );
};

const ScanStatusBadge = ({ document }: { document: KycDocumentMetadata }) => {
  const scanStatus = (document.scanStatus ?? 'pending') as NonNullable<KycDocumentMetadata['scanStatus']>;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={`rounded-full px-2 py-0.5 font-semibold ${SCAN_STATUS_COLOR[scanStatus]}`}>{SCAN_STATUS_LABEL[scanStatus]}</span>
      {document.scanMessage && <span className="text-white/50">{document.scanMessage}</span>}
    </div>
  );
};

async function reviewSubmission(formData: FormData) {
  'use server';
  const submissionId = formData.get('submissionId')?.toString();
  const action = formData.get('action')?.toString();
  const reason = formData.get('reason')?.toString().trim();

  if (!submissionId || !action) {
    throw new Error('submissionId または action が指定されていません。');
  }

  const firestore = getAdminFirestore();
  const docRef = firestore.collection('kyc_submissions').doc(submissionId);
  const now = new Date().toISOString();

  if (action === 'approve') {
    await docRef.update({
      status: 'approved',
      rejectionReason: null,
      reviewedAt: now,
    });
  } else if (action === 'reject') {
    if (!reason) {
      throw new Error('却下には理由が必要です。');
    }
    await docRef.update({
      status: 'rejected',
      rejectionReason: reason,
      reviewedAt: now,
    });
  } else {
    throw new Error('不正なアクションが指定されました。');
  }

  revalidatePath('/app/reviewer');
}
