'use client';

import { useCallback, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import {
  getFreshIdToken,
  registerWithEmailPassword,
  signInWithEmailPassword,
  signInWithGoogle,
  signInWithLine,
} from '@/lib/auth/client';

type Status = 'idle' | 'loading' | 'success' | 'error';

const Button = ({
  label,
  onClick,
  loading,
}: {
  label: string;
  onClick: () => Promise<void>;
  loading: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={loading}
    className="w-full rounded-md border border-white/20 bg-white/5 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"
  >
    {loading ? '処理中...' : label}
  </button>
);

export function SignInOptions() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('redirect') ?? '/onboarding';

  const redirectToVerify = useCallback(
    async (target?: string) => {
      const idToken = await getFreshIdToken();
      const redirectParam = encodeURIComponent(target ?? nextPath);
      router.replace(`/verify?idToken=${encodeURIComponent(idToken)}&redirect=${redirectParam}`);
    },
    [nextPath, router],
  );

  const runEmailPasswordFlow = async () => {
    if (!email || !password) {
      setMessage('メールアドレスとパスワードを入力してください。');
      setStatus('error');
      return;
    }

    if (password.length < 8) {
      setMessage('パスワードは8文字以上にしてください。');
      setStatus('error');
      return;
    }

    try {
      setStatus('loading');
      setMessage('');
      if (mode === 'signup') {
        await registerWithEmailPassword(email, password);
      } else {
        await signInWithEmailPassword(email, password);
      }
      await redirectToVerify();
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'メールアドレス/パスワードでの処理に失敗しました。');
    }
  };

  const wrapSocial = (actor: () => Promise<void>) => async () => {
    try {
      setStatus('loading');
      setMessage('');
      await actor();
      await redirectToVerify();
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'サインインに失敗しました。');
    }
  };

  return (
    <section className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-8 px-6 py-12">
      <header className="space-y-2 text-center text-white">
        <p className="text-sm uppercase tracking-[0.3em] text-white/60">Phase 1</p>
        <h1 className="text-4xl font-bold">アカウントを確認</h1>
        <p className="text-white/70">Google / LINE / Email+Password のいずれかでサインインできます。</p>
      </header>

      <div className="space-y-4">
        <Button label="Google で続行" onClick={wrapSocial(signInWithGoogle)} loading={status === 'loading'} />
        <Button label="LINE で続行" onClick={wrapSocial(signInWithLine)} loading={status === 'loading'} />

        <form
          className="space-y-3 rounded-md border border-white/15 p-4 text-white"
          onSubmit={(event) => {
            event.preventDefault();
            void runEmailPasswordFlow();
          }}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white/80">メールアドレスとパスワードでサインイン</p>
            <button
              type="button"
              className="text-xs font-semibold text-white/70 underline"
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            >
              {mode === 'signin' ? '新規登録に切り替え' : 'サインインに切り替え'}
            </button>
          </div>

          <label className="block text-sm font-semibold text-white/80">
            メールアドレス
            <input
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="mt-2 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
              required
            />
          </label>

          <label className="block text-sm font-semibold text-white/80">
            パスワード
            <input
              name="password"
              type="password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="8文字以上"
              className="mt-2 w-full rounded-md border border-white/20 bg-transparent px-3 py-2 text-white focus:border-white focus:outline-none"
              required
            />
          </label>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full rounded-md bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-40"
          >
            {mode === 'signin' ? 'サインイン' : '新規登録'}
          </button>
        </form>
      </div>

      {message && (
        <p
          className={`rounded-md px-4 py-3 text-sm ${
            status === 'error' ? 'bg-red-500/20 text-red-200' : 'bg-emerald-500/20 text-emerald-100'
          }`}
        >
          {message}
        </p>
      )}
    </section>
  );
}
