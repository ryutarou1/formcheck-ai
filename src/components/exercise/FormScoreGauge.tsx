'use client';

interface FormScoreGaugeProps {
  score: number;
}

export default function FormScoreGauge({ score }: FormScoreGaugeProps) {
  const getColor = () => {
    if (score >= 80) return 'text-green-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getBgColor = () => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <span className={`text-5xl font-bold tabular-nums ${getColor()}`}>{score}</span>
      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-700">
        <div
          className={`h-full rounded-full transition-all duration-300 ${getBgColor()}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs text-slate-400">フォームスコア</span>
    </div>
  );
}
