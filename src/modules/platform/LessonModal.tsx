import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Compass, Play, X } from 'lucide-react';
import { CurriculumNode } from '../../core/curriculum';

interface LessonModalProps {
  node: CurriculumNode;
  alreadyMastered: boolean;
  onSubmitAssessment: (score: number, total: number) => void;
  onLaunch3DWorld?: (worldId: NonNullable<CurriculumNode['linked3DWorldId']>) => void;
  onClose: () => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  node,
  alreadyMastered,
  onSubmitAssessment,
  onLaunch3DWorld,
  onClose,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = node.questions.every((q) => answers[q.id] !== undefined);
  const score = node.questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const passed = score >= Math.ceil(node.questions.length * 0.67);

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    onSubmitAssessment(score, node.questions.length);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <header className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
              <BookOpen className="h-4 w-4" />
              <span>
                {node.difficulty} · ~{node.estimatedMinutes} min
              </span>
              {alreadyMastered && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
                </span>
              )}
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
              {node.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lesson"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Concept Summary & Objectives */}
          <section className="space-y-3">
            <p className="text-sm leading-relaxed text-slate-300">{node.summary}</p>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Learning Objectives
              </div>
              <ul className="space-y-1.5 text-sm text-slate-200">
                {node.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Visual Code Example */}
          <section className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-emerald-400">{node.visualExampleTitle}</span>
              {node.linked3DWorldId && onLaunch3DWorld && (
                <button
                  type="button"
                  onClick={() => onLaunch3DWorld(node.linked3DWorldId!)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/40 px-2.5 py-1 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/30 cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Practice in 3D World
                </button>
              )}
            </div>
            <pre className="overflow-x-auto font-mono text-xs sm:text-sm leading-relaxed text-slate-200">
              {node.visualExampleCode}
            </pre>
            <p className="mt-3 text-xs text-slate-400">{node.practicePrompt}</p>
          </section>

          {/* Knowledge Check */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Knowledge Check ({node.questions.length} Questions)
              </h3>
              <span className="text-xs text-slate-400">Pass with 2/3 or higher to unlock next stage</span>
            </div>

            {node.questions.map((q, qIdx) => {
              const selected = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-2.5"
                >
                  <div className="text-sm font-semibold text-white">
                    {qIdx + 1}. {q.prompt}
                  </div>
                  <div className="space-y-2">
                    {q.choices.map((choice, cIdx) => {
                      const isSelected = selected === cIdx;
                      const isCorrect = cIdx === q.correctIndex;
                      let stateClass =
                        'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600';
                      if (submitted) {
                        if (isCorrect) {
                          stateClass = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200';
                        } else if (isSelected) {
                          stateClass = 'border-rose-500/60 bg-rose-500/15 text-rose-200';
                        }
                      } else if (isSelected) {
                        stateClass = 'border-sky-400 bg-sky-500/15 text-white';
                      }

                      return (
                        <button
                          key={cIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: cIdx }))}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer ${stateClass}`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <p className="pt-1 text-xs text-slate-400">
                      <strong className="text-slate-200">Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </section>

          {submitted && (
            <div
              className={`rounded-2xl border p-4 text-sm ${
                passed
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              }`}
            >
              <div className="font-bold">
                Result: {score} / {node.questions.length} —{' '}
                {passed
                  ? 'Mastery recorded! Dependent curriculum stages are now unlocked.'
                  : 'Good try! Review the explanations above and retry anytime.'}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            Close
          </button>

          {!submitted ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 disabled:opacity-40 hover:bg-sky-400 cursor-pointer"
            >
              <Play className="h-4 w-4" />
              <span>Check Understanding</span>
            </button>
          ) : !passed ? (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
            >
              Try Again
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              Continue Learning
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
