import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';
import ExerciseSelector from '@/components/exercise/ExerciseSelector';

export default function WorkoutPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-950">
      <Header />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6 pb-20">
        <h2 className="mb-6 text-2xl font-bold text-white">種目を選択</h2>
        <ExerciseSelector />
      </main>
      <BottomNav />
    </div>
  );
}
