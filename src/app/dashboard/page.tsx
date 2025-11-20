export default function DashboardPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-12 text-white">
      <header>
        <p className="text-sm uppercase tracking-[0.3em] text-white/60">Dashboard</p>
        <h1 className="text-4xl font-bold">承認済みユーザー向けエリア</h1>
        <p className="text-white/70">KYCが承認されると案件やチャット機能へアクセスできます。</p>
      </header>
      <div className="rounded-2xl border border-white/15 bg-white/5 p-6">
        <p className="text-sm text-white/70">Phase 2〜3の実装はこのページ配下で進めます。</p>
      </div>
    </main>
  );
}
