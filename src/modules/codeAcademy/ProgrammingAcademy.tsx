import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  HelpCircle,
  Play,
  RotateCcw,
  ShieldAlert,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  ACADEMY_TRACKS,
  AcademyTrackId,
  CodingLesson,
  getLessonsForTrack,
} from './curriculumData';
import { evaluateLessonCode, EvaluationResult } from './sandboxEvaluator';

interface ProgrammingAcademyProps {
  completedIds: string[];
  isLightTheme: boolean;
  onPassLesson: (lessonId: string) => void;
}

export const ProgrammingAcademy: React.FC<ProgrammingAcademyProps> = ({
  completedIds,
  isLightTheme,
  onPassLesson,
}) => {
  const [activeTrack, setActiveTrack] = useState<AcademyTrackId>('python');
  const trackLessons = useMemo(() => getLessonsForTrack(activeTrack), [activeTrack]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(trackLessons[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  const lesson: CodingLesson = useMemo(
    () => trackLessons.find((l) => l.id === selectedLessonId) ?? trackLessons[0],
    [trackLessons, selectedLessonId]
  );

  const currentCode = drafts[lesson.id] ?? lesson.starterCode;
  const isCompleted = completedIds.includes(lesson.id);

  const handleSelectTrack = (trackId: AcademyTrackId) => {
    setActiveTrack(trackId);
    const first = getLessonsForTrack(trackId)[0];
    setSelectedLessonId(first.id);
    setEvalResult(null);
    setShowHint(false);
  };

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setEvalResult(null);
    setShowHint(false);
  };

  const handleRunTests = () => {
    const res = evaluateLessonCode(lesson, currentCode);
    setEvalResult(res);
    if (res.passed) {
      onPassLesson(lesson.id);
    }
  };

  const cardCls = isLightTheme
    ? 'rounded-2xl border border-slate-200 bg-white shadow-sm'
    : 'rounded-2xl border border-slate-800 bg-slate-900/90';
  const mutedCls = isLightTheme ? 'text-slate-600' : 'text-slate-400';

  return (
    <div className="space-y-5">
      {/* Header + Track Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Programming Academy</h2>
          <p className={`text-xs sm:text-sm ${mutedCls}`}>
            Interactive Python, Java, JavaScript/TypeScript, and Web Development challenges with
            automated test verification inside an isolated browser sandbox.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {ACADEMY_TRACKS.map((tr) => {
            const trLessons = getLessonsForTrack(tr.id);
            const trDone = trLessons.filter((l) => completedIds.includes(l.id)).length;
            const active = tr.id === activeTrack;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => handleSelectTrack(tr.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-sky-500 text-slate-950'
                    : isLightTheme
                    ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: active ? '#0f172a' : tr.accentHex }}
                />
                <span>{tr.name}</span>
                <span className="opacity-75 tabular-nums">
                  {trDone}/{trLessons.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDEBAR: Track Lessons + Concept Brief */}
        <div className="lg:col-span-4 space-y-4">
          <div className={`${cardCls} p-4 space-y-2`}>
            <div className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              Track Lessons
            </div>
            {trackLessons.map((item) => {
              const active = item.id === lesson.id;
              const done = completedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLesson(item.id)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? isLightTheme
                        ? 'bg-slate-900 text-white'
                        : 'bg-sky-500/15 border border-sky-500/40 text-sky-300'
                      : isLightTheme
                      ? 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>
                    {item.order}. {item.title}
                  </span>
                  {done && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className={`${cardCls} p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-500">
                {lesson.difficulty} · ~{lesson.estimatedMinutes} min
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-500">
                  <CheckCircle2 className="h-3 w-3" /> Passed
                </span>
              )}
            </div>
            <h3 className="font-display text-lg font-bold">{lesson.title}</h3>
            <p className={`text-xs leading-relaxed ${mutedCls}`}>{lesson.explanation}</p>

            <div>
              <div className={`text-[11px] font-bold uppercase mb-1 ${mutedCls}`}>Example</div>
              <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-sky-300">
                {lesson.visualExample}
              </pre>
            </div>

            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs leading-relaxed">
              <strong className="text-indigo-400">Challenge:</strong> {lesson.taskPrompt}
            </div>

            {showHint && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500">
                <strong>Hint:</strong> {lesson.hint}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Editor + Console / Isolated Preview + Automated Tests */}
        <div className="lg:col-span-8 space-y-4">
          <div className={`${cardCls} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/40 bg-slate-950 px-4 py-2.5 text-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Code2 className="h-4 w-4 text-sky-400" />
                <span>Code Editor ({activeTrack.toUpperCase()})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-slate-700 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Hint
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrafts((prev) => ({ ...prev, [lesson.id]: lesson.starterCode }));
                    setEvalResult(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRunTests}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Run & Check Tests</span>
                </button>
              </div>
            </div>

            <textarea
              value={currentCode}
              onChange={(e) =>
                setDrafts((prev) => ({ ...prev, [lesson.id]: e.target.value }))
              }
              spellCheck={false}
              rows={12}
              aria-label="Programming Academy Code Editor"
              className="w-full resize-y bg-slate-950 p-4 font-mono text-xs sm:text-sm leading-relaxed text-emerald-300 focus:outline-none"
            />
          </div>

          {/* Web Dev Isolated Sandbox Preview */}
          {activeTrack === 'web' && (
            <div className={`${cardCls} overflow-hidden`}>
              <div className="flex items-center justify-between border-b border-slate-800/30 px-4 py-2 text-xs font-bold">
                <span>Live Sandboxed Preview</span>
                <span className="text-[11px] font-mono text-emerald-500">
                  iframe sandbox=&quot;allow-scripts&quot; (no parent DOM access)
                </span>
              </div>
              <iframe
                title={`Web preview: ${lesson.title}`}
                sandbox="allow-scripts"
                srcDoc={currentCode}
                className="h-52 w-full bg-slate-950"
              />
            </div>
          )}

          {/* Output Console & Test Assertions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`${cardCls} p-4 space-y-2`}>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Terminal className="h-4 w-4 text-sky-500" />
                <span>Execution Output</span>
              </div>
              {evalResult?.error ? (
                <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 font-mono text-xs text-rose-400 flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{evalResult.error}</span>
                </div>
              ) : (
                <pre className="min-h-[84px] overflow-x-auto rounded-xl bg-slate-950 p-3 font-mono text-xs text-slate-200">
                  {evalResult
                    ? evalResult.stdout.length > 0
                      ? evalResult.stdout.join('\n')
                      : '(No console output)'
                    : 'Click "Run & Check Tests" to execute your solution.'}
                </pre>
              )}
            </div>

            <div className={`${cardCls} p-4 space-y-2`}>
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Automated Test Results</span>
                {evalResult && (
                  <span className={evalResult.passed ? 'text-emerald-500' : 'text-amber-500'}>
                    {evalResult.passed ? 'All Passed' : 'Needs Fix'}
                  </span>
                )}
              </div>
              {!evalResult ? (
                <div className={`text-xs ${mutedCls}`}>
                  Run your code to check all test assertions for this challenge.
                </div>
              ) : (
                <ul className="space-y-2 text-xs">
                  {evalResult.tests.map((t, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-2 rounded-xl border p-2.5 ${
                        t.passed
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                          : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {t.passed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold">{t.label}</div>
                        <div className="opacity-80 text-[11px]">{t.detail}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
