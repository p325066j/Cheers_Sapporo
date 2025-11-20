import type { ReactNode } from 'react';

export default function AppAreaLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-slate-950 px-6 py-12 text-white">{children}</div>;
}
