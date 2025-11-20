'use client';

import { useState } from 'react';

import { kycFormSchema, upsertKycSubmission, type KycFormInput } from '@/lib/api/kyc-submissions';

type Status = 'idle' | 'saving' | 'success' | 'error';

export function KycForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload: KycFormInput = {
      legalName: String(formData.get('legalName') ?? ''),
      documentType: (formData.get('documentType') as KycFormInput['documentType']) ?? 'id_front',
      documentNumber: String(formData.get('documentNumber') ?? ''),
      status: formData.get('status') === 'submitted' ? 'submitted' : 'draft',
    };

    const parsed = kycFormSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(parsed.error.errors[0]?.message ?? '入力内容をご確認ください。');
      return;
    }

    try {
      setStatus('saving');
      setErrors(null);
      await upsertKycSubmission(parsed.data);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrors(error instanceof Error ? error.message : 'KYCの送信に失敗しました。');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-6 text-white">
      <header>
        <h2 className="text-xl font-semibold">KYC 情報</h2>
        <p className="text-sm text-white/70">本人確認書類の基本情報を入力してください。ファイルアップロードは次のステップで実装します。</p>
      </header>

      <label className="block text-sm font-medium text-white/80">
        氏名（公的書類どおり）
        <input
          type="text"
          name="legalName"
          required
          placeholder="例: 佐藤 太郎"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
        />
      </label>

      <label className="block text-sm font-medium text-white/80">
        ドキュメント種別
        <select
          name="documentType"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
          defaultValue="id_front"
        >
          <option value="id_front" className="bg-slate-900 text-white">
            身分証（表面）
          </option>
          <option value="id_back" className="bg-slate-900 text-white">
            身分証（裏面）
          </option>
          <option value="selfie" className="bg-slate-900 text-white">
            セルフィー
          </option>
          <option value="residence" className="bg-slate-900 text-white">
            住民票
          </option>
          <option value="business_license" className="bg-slate-900 text-white">
            営業許可証
          </option>
        </select>
      </label>

      <label className="block text-sm font-medium text-white/80">
        ドキュメント番号 / 参照 ID
        <input
          type="text"
          name="documentNumber"
          required
          placeholder="例: A1234567"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
        />
      </label>

      <label className="block text-sm font-medium text-white/80">
        ステータス
        <select
          name="status"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
          defaultValue="draft"
        >
          <option value="draft" className="bg-slate-900 text-white">
            下書き保存
          </option>
          <option value="submitted" className="bg-slate-900 text-white">
            送信して審査へ
          </option>
        </select>
      </label>

      <button
        type="submit"
        disabled={status === 'saving'}
        className="w-full rounded-md bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-40"
      >
        {status === 'saving' ? '送信中...' : 'KYC 情報を送信'}
      </button>

      {errors && <p className="text-sm text-red-300">{errors}</p>}
      {status === 'success' && <p className="text-sm text-emerald-200">送信しました。審査完了まで少々お待ちください。</p>}
    </form>
  );
}
