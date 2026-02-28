'use client';

interface RepCounterProps {
  count: number;
}

export default function RepCounter({ count }: RepCounterProps) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-4xl font-bold tabular-nums text-white">{count}</span>
      <span className="text-xs text-slate-400">レップ</span>
    </div>
  );
}
