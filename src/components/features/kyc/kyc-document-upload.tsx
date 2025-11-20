'use client';

import { useState } from 'react';

import { uploadKycDocument } from '@/lib/kyc/documents';
import type { KycDocumentType } from '@/types/kyc';

type Status = 'idle' | 'uploading' | 'success' | 'error';

const documentLabel: Record<KycDocumentType, string> = {
  id_front: '身分証（表面）',
  id_back: '身分証（裏面）',
  selfie: 'セルフィー',
  residence: '住民票',
  business_license: '営業許可証',
};

export function KycDocumentUpload() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [docType, setDocType] = useState<KycDocumentType>('id_front');

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get('kycFile');
    if (!(file instanceof File) || file.size === 0) {
      setMessage('アップロードするファイルを選択してください。');
      return;
    }

    try {
      setStatus('uploading');
      setMessage(null);
      await uploadKycDocument(file, docType);
      setStatus('success');
      setMessage(`${documentLabel[docType]}をアップロードしました。`);
      event.currentTarget.reset();
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'アップロードに失敗しました。');
    }
  };

  return (
    <form onSubmit={handleUpload} className='space-y-4 rounded-2xl border border-white/15 bg-white/5 p-6 text-white'>
      <header>
        <h2 className='text-xl font-semibold'>ドキュメントアップロード</h2>
        <p className='text-sm text-white/70'>20MB以下のPNG/JPEG/PDFに対応しています。提出後はClamAVスタブで自動スキャンします。</p>
      </header>

      <label className='block text-sm font-medium text-white/80'>
        種別
        <select
          name='documentType'
          className='mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none'
          value={docType}
          onChange={(event) => setDocType(event.target.value as KycDocumentType)}
        >
          {Object.entries(documentLabel).map(([value, label]) => (
            <option key={value} value={value} className='bg-slate-900 text-white'>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className='block text-sm font-medium text-white/80'>
        ファイル
        <input
          type='file'
          name='kycFile'
          accept='.png,.jpg,.jpeg,.pdf'
          required
          className='mt-1 w-full rounded-md border border-dashed border-white/30 bg-transparent px-3 py-6 text-white focus:border-white focus:outline-none'
        />
      </label>

      <button
        type='submit'
        disabled={status === 'uploading'}
        className='w-full rounded-md bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-40'
      >
        {status === 'uploading' ? 'アップロード中...' : 'ファイルをアップロード'}
      </button>

      {message && (
        <p className={`text-sm ${status === 'error' ? 'text-red-300' : 'text-emerald-200'}`}>
          {message}
        </p>
      )}
    </form>
  );
}
