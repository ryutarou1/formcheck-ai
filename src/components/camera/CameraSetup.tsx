'use client';

import type { ExerciseType } from '@/lib/exercises/types';

interface CameraSetupProps {
  error: string | null;
  exercise?: ExerciseType;
  onStart: () => void;
  onRetry: () => void;
}

function ExerciseGuide({ exercise }: { exercise: ExerciseType }) {
  if (exercise === 'squat' || exercise === 'deadlift') {
    const name = exercise === 'squat' ? 'スクワット' : 'デッドリフト';
    return (
      <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-800/60 p-4 text-left">
        <h3 className="mb-2 text-sm font-semibold text-blue-400">
          {name} - カメラガイド
        </h3>
        <ul className="space-y-1.5 text-sm text-slate-300">
          <li>カメラを横（サイドビュー）にセット</li>
          <li>2〜3m離れて全身が映るように</li>
          <li>体の側面をカメラに向ける</li>
        </ul>
        <pre className="mt-3 rounded bg-slate-900/80 p-2 text-center font-mono text-xs text-slate-400">
{`  スマホ          あなた
   |              |
  [_]   <-2~3m-> (_)
 (横から)       (側面を
  撮影)         向ける)`}
        </pre>
      </div>
    );
  }

  // bench
  return (
    <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-800/60 p-4 text-left">
      <h3 className="mb-2 text-sm font-semibold text-blue-400">
        ベンチプレス - カメラガイド
      </h3>
      <ul className="space-y-1.5 text-sm text-slate-300">
        <li>カメラを足元側に設置</li>
        <li>ベンチの延長線上に配置</li>
        <li>足元からの撮影がベスト</li>
      </ul>
      <pre className="mt-3 rounded bg-slate-900/80 p-2 text-center font-mono text-xs text-slate-400">
{`  あなた（仰向け）
  ==================
  |    ベンチ      |
  ==================
         |
        [_]
      スマホ
    （足元側）`}
      </pre>
    </div>
  );
}

export default function CameraSetup({ error, exercise, onStart, onRetry }: CameraSetupProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 p-6 text-center">
      <div className="text-5xl">📸</div>
      <h2 className="text-xl font-semibold text-white">カメラ設定</h2>

      {exercise && <ExerciseGuide exercise={exercise} />}

      {!exercise && (
        <p className="max-w-sm text-sm text-slate-400">
          スクワット・デッドリフトは横から、ベンチプレスは足元からカメラを向けてください。
        </p>
      )}

      {error ? (
        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-red-400">{error}</p>
          <button
            onClick={onRetry}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500"
          >
            再試行
          </button>
        </div>
      ) : (
        <button
          onClick={onStart}
          className="rounded-lg bg-blue-600 px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500"
        >
          カメラを有効にする
        </button>
      )}
    </div>
  );
}
