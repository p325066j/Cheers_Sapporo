import { readServerClaims } from '@/lib/auth/server-claims';

export default function AppHomePage() {
  const claims = readServerClaims();

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-sm uppercase tracking-[0.3em] text-white/60">App Area</p>
        <h1 className="text-4xl font-bold">内部向けワークスペース</h1>
        <p className="text-white/70">
          ここでは審査チーム・オペレーションチーム向けのビューを提供します。アクセス権限は app_role / roles によって制御されます。
        </p>
      </header>

      <section className="rounded-2xl border border-white/15 bg-white/5 p-6">
        <p className="text-sm text-white/70">現在のトークンクレーム</p>
        <pre className="mt-3 max-h-64 overflow-auto rounded bg-black/40 p-4 text-xs">
          {JSON.stringify(claims ?? { message: 'claims cookie not found' }, null, 2)}
        </pre>
      </section>
    </main>
  );
}
