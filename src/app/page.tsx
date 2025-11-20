export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-950 px-6 py-16 text-neutral-100">
      <p className="text-sm uppercase tracking-[0.2em] text-neutral-400">Cheers Sapporo</p>
      <h1 className="text-center text-4xl font-bold">MVP セットアップ中</h1>
      <p className="max-w-2xl text-center text-lg text-neutral-300">
        サインインページからログインし、KYC情報を提出してください。Phase 1の完了後にダッシュボードへリダイレクトします。
      </p>
      <div className="flex gap-4">
        <a className="rounded-full bg-white/10 px-6 py-2 text-sm font-semibold text-white no-underline" href="/sign-in">
          サインイン
        </a>
        <a className="rounded-full border border-white/30 px-6 py-2 text-sm font-semibold text-white/80 no-underline" href="/legal">
          法務情報
        </a>
      </div>
    </main>
  );
}
