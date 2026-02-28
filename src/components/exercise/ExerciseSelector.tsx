'use client';

import Link from 'next/link';
import { ExerciseType } from '@/lib/exercises/types';

interface ExerciseOption {
  type: ExerciseType;
  name: string;
  icon: string;
  description: string;
  cameraHint: string;
}

const exercises: ExerciseOption[] = [
  {
    type: 'squat',
    name: 'スクワット',
    icon: '🏋️',
    description: '深さ・背中の角度・膝の軌道をチェック',
    cameraHint: '横からの撮影を推奨',
  },
  {
    type: 'deadlift',
    name: 'デッドリフト',
    icon: '🏋️‍♂️',
    description: '背中のまっすぐさ・ヒップヒンジ・バーの軌道を判定',
    cameraHint: '横からの撮影を推奨',
  },
  {
    type: 'bench',
    name: 'ベンチプレス',
    icon: '💪',
    description: '肘の角度・フレア・バーの左右対称性を判定',
    cameraHint: '足元からの撮影を推奨',
  },
];

export default function ExerciseSelector() {
  return (
    <div className="flex flex-col gap-4">
      {exercises.map((ex) => (
        <Link
          key={ex.type}
          href={`/workout/${ex.type}`}
          className="group flex items-start gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-blue-500/50 hover:bg-slate-800"
        >
          <span className="text-4xl">{ex.icon}</span>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white group-hover:text-blue-400">
              {ex.name}
            </h3>
            <p className="mt-1 text-sm text-slate-400">{ex.description}</p>
            <p className="mt-2 text-xs text-slate-500">📷 {ex.cameraHint}</p>
          </div>
          <span className="text-slate-600 group-hover:text-blue-400">→</span>
        </Link>
      ))}
    </div>
  );
}
