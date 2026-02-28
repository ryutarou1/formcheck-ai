'use client';

interface FormFeedbackProps {
  feedback: string[];
}

export default function FormFeedback({ feedback }: FormFeedbackProps) {
  if (feedback.length === 0) {
    return (
      <div className="rounded-lg bg-green-500/10 px-4 py-3">
        <p className="text-sm font-medium text-green-400">フォーム良好！その調子！</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {feedback.map((msg, i) => (
        <div key={i} className="rounded-lg bg-yellow-500/10 px-4 py-3">
          <p className="text-sm font-medium text-yellow-400">{msg}</p>
        </div>
      ))}
    </div>
  );
}
