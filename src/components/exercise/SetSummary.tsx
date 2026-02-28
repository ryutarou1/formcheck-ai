'use client';

interface SetSummaryProps {
  avgScore: number;
  totalReps: number;
  topIssues: { checkpoint: string; count: number }[];
  onNewSet: () => void;
  onEndWorkout: () => void;
}

export default function SetSummary({
  avgScore,
  totalReps,
  topIssues,
  onNewSet,
  onEndWorkout,
}: SetSummaryProps) {
  const getScoreColor = () => {
    if (avgScore >= 80) return 'text-green-400';
    if (avgScore >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <h2 className="text-center text-xl font-bold text-white">セット完了！</h2>

        <div className="mt-6 flex items-center justify-around">
          <div className="text-center">
            <div className={`text-4xl font-bold ${getScoreColor()}`}>{avgScore}</div>
            <div className="mt-1 text-xs text-slate-400">平均スコア</div>
          </div>
          <div className="h-12 w-px bg-slate-700" />
          <div className="text-center">
            <div className="text-4xl font-bold text-white">{totalReps}</div>
            <div className="mt-1 text-xs text-slate-400">レップ</div>
          </div>
        </div>

        {topIssues.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-slate-300">改善ポイント</h3>
            <div className="mt-2 flex flex-col gap-2">
              {topIssues.map((issue, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg bg-slate-800 px-4 py-2"
                >
                  <span className="text-sm text-slate-300">{issue.checkpoint}</span>
                  <span className="text-xs text-slate-500">{issue.count}x</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            onClick={onNewSet}
            className="flex-1 rounded-lg bg-blue-600 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500"
          >
            次のセット
          </button>
          <button
            onClick={onEndWorkout}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-800 py-3 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700"
          >
            ワークアウト終了
          </button>
        </div>
      </div>
    </div>
  );
}
