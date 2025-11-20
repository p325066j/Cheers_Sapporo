'use client';

import { useState } from 'react';

import { profileFormSchema, saveProfile, type ProfileFormInput } from '@/lib/api/profiles';

type Status = 'idle' | 'saving' | 'success' | 'error';

export function ProfileForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload: ProfileFormInput = {
      displayName: String(formData.get('displayName') ?? ''),
      headline: String(formData.get('headline') ?? ''),
      bio: String(formData.get('bio') ?? ''),
      visibility: (formData.get('visibility') as 'public' | 'private') ?? 'private',
    };

    const parsed = profileFormSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(parsed.error.errors[0]?.message ?? '入力内容をご確認ください。');
      return;
    }

    try {
      setStatus('saving');
      setErrors(null);
      await saveProfile(parsed.data);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrors(error instanceof Error ? error.message : 'プロフィールの保存に失敗しました。');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-6 text-white">
      <header>
        <h2 className="text-xl font-semibold">プロフィール情報</h2>
        <p className="text-sm text-white/70">最小限の情報で構いません。後から編集できます。</p>
      </header>

      <label className="block text-sm font-medium text-white/80">
        表示名
        <input
          type="text"
          name="displayName"
          required
          placeholder="例: 佐藤 太郎"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
        />
      </label>

      <label className="block text-sm font-medium text-white/80">
        見出し
        <input
          type="text"
          name="headline"
          placeholder="例: React / Firebase フリーランサー"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
        />
      </label>

      <label className="block text-sm font-medium text-white/80">
        自己紹介
        <textarea
          name="bio"
          rows={4}
          placeholder="強み・得意領域などを200〜300文字で記載してください。"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
        />
      </label>

      <label className="block text-sm font-medium text-white/80">
        公開範囲
        <select
          name="visibility"
          className="mt-1 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
          defaultValue="private"
        >
          <option value="private" className="bg-slate-900 text-white">
            非公開 (審査時のみ利用)
          </option>
          <option value="public" className="bg-slate-900 text-white">
            公開 (案件への応募などに表示)
          </option>
        </select>
      </label>

      <button
        type="submit"
        disabled={status === 'saving'}
        className="w-full rounded-md bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-40"
      >
        {status === 'saving' ? '保存中...' : 'プロフィールを保存'}
      </button>

      {errors && <p className="text-sm text-red-300">{errors}</p>}
      {status === 'success' && <p className="text-sm text-emerald-200">保存しました。</p>}
    </form>
  );
}
