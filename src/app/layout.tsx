import '../styles/globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Cheers Sapporo',
  description: '札幌発の業務委託マッチングプラットフォーム MVP',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
