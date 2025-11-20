import { KycForm } from '@/components/features/kyc/kyc-form';
import { KycDocumentUpload } from '@/components/features/kyc/kyc-document-upload';
import { ProfileForm } from '@/components/features/profile/profile-form';

export const metadata = {
  title: 'オンボーディング | Cheers Sapporo',
};

export default function OnboardingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
      <header className="space-y-3 text-white">
        <p className="text-sm uppercase tracking-[0.3em] text-white/60">KYC</p>
        <h1 className="text-4xl font-bold">本人確認を完了してください</h1>
        <p className="text-white/70">プロフィールとKYC情報を提出すると、案件閲覧や応募が解放されます。</p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <ProfileForm />
        <div className="space-y-6">
          <KycForm />
          <KycDocumentUpload />
        </div>
      </section>
    </main>
  );
}
