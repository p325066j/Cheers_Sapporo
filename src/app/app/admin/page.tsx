import { readServerClaims } from '@/lib/auth/server-claims';

export default function AdminConsolePage() {
  const claims = readServerClaims();
  return (
    <main className="mx-auto max-w-5xl space-y-4">
      <h1 className="text-3xl font-bold">Admin Console</h1>
      <p className="text-white/70">app_role === system もしくは roles に admin を含むユーザーのみアクセスできます。</p>
      <p className="text-sm text-white/60">現在の app_role: {claims?.app_role ?? 'unknown'}</p>
      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-6">
        <p className="font-semibold">（TODO）案件承認や指名配分などの管理アクションをここに配置します。</p>
      </div>
    </main>
  );
}
