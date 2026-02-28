import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FormCheck AI - AIフォームコーチ',
  description:
    'スクワット・デッドリフト・ベンチプレスのフォームをAIがリアルタイム判定。映像はデバイスの外に出ません。',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#020617',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-dvh bg-slate-950 text-white antialiased">{children}</body>
    </html>
  );
}
