import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-5xl font-extrabold tracking-tight">
          FormCheck <span className="text-blue-500">AI</span>
        </h1>
        <p className="text-lg text-slate-400">AIフォームコーチ</p>
        <p className="max-w-sm text-sm text-slate-500">
          スクワット・デッドリフト・ベンチプレスのフォームをリアルタイムで判定。デバイス上のAIで動作します。
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/workout"
            className="rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-blue-500"
          >
            ワークアウト開始
          </Link>
          <Link
            href="/history"
            className="rounded-xl border border-slate-700 bg-slate-900 px-8 py-4 text-lg font-semibold text-slate-300 transition-colors hover:bg-slate-800"
          >
            履歴
          </Link>
        </div>

        <div className="mt-8 flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-2">
          <span className="text-green-400">🔒</span>
          <span className="text-sm text-green-400">映像はデバイスの外に出ません</span>
        </div>
      </div>
    </main>
  );
}
