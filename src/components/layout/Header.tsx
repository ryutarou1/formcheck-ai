'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-white">
          FormCheck <span className="text-blue-500">AI</span>
        </Link>
        <Link
          href="/history"
          className="text-sm text-slate-400 transition-colors hover:text-white"
        >
          履歴
        </Link>
      </div>
    </header>
  );
}
