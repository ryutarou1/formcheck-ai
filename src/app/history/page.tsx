'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/data/db';
import type { SessionRecord } from '@/lib/data/schemas';
import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';

const EXERCISE_LABELS: Record<string, string> = {
  squat: 'スクワット',
  deadlift: 'デッドリフト',
  bench: 'ベンチプレス',
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.sessions
      .orderBy('startedAt')
      .reverse()
      .toArray()
      .then((data) => {
        setSessions(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="flex min-h-dvh flex-col bg-slate-950">
      <Header />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6 pb-20">
        <h2 className="mb-6 text-2xl font-bold text-white">ワークアウト履歴</h2>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="text-4xl">📋</span>
            <p className="mt-4 text-lg text-slate-400">まだワークアウトがありません</p>
            <p className="text-sm text-slate-500">最初のワークアウトを始めましょう！</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">
                      {EXERCISE_LABELS[session.exercise] ?? session.exercise}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(session.startedAt).toLocaleDateString('ja-JP', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className={`text-xl font-bold ${getScoreColor(session.avgFormScore)}`}>
                        {session.avgFormScore}
                      </div>
                      <div className="text-[10px] text-slate-500">スコア</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-white">{session.totalReps}</div>
                      <div className="text-[10px] text-slate-500">レップ</div>
                    </div>
                  </div>
                </div>
                {session.topIssues.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {session.topIssues.map((issue, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400"
                      >
                        {issue.checkpoint}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
