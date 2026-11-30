import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  HelpCircle,
  Play,
  RotateCcw,
  StepForward,
  Trash2,
} from 'lucide-react';
import {
  generateStudioCode,
  runVisualProgram,
  STUDIO_BLOCK_CATALOG,
  StudioBlock,
  StudioBlockCategory,
  StudioBlockKind,
  StudioRunResult,
  VISUAL_CHALLENGES,
} from './visualEngine';

interface VisualProgrammingStudioProps {
  completedIds: string[];
  isLightTheme: boolean;
  onCompleteChallenge: (challengeId: string) => void;
}

const CATEGORIES: Array<{ id: StudioBlockCategory; label: string }> = [
  { id: 'motion', label: 'Motion' },
  { id: 'control', label: 'Control' },
  { id: 'variables', label: 'Variables' },
  { id: 'functions', label: 'Functions' },
];

const INNER_ACTIONS: Array<{
  value: NonNullable<StudioBlock['innerAction']>;
  label: string;
}> = [
  { value: 'move', label: 'Move Forward' },
  { value: 'collect', label: 'Collect Gem' },
  { value: 'jump_over', label: 'Jump Obstacle' },
  { value: 'turn_right', label: 'Turn Right' },
  { value: 'turn_left', label: 'Turn Left' },
  { value: 'add_score', label: 'Score +10' },
  { value: 'call_helper', label: 'Call helper()' },
];

function makeStudioBlockId(): string {
  return `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export const VisualProgrammingStudio: React.FC<VisualProgrammingStudioProps> = ({
  completedIds,
  isLightTheme,
  onCompleteChallenge,
}) => {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<StudioBlockCategory>('motion');
  const [blocks, setBlocks] = useState<StudioBlock[]>([]);
  const [codeLang, setCodeLang] = useState<'python' | 'javascript'>('python');
  const [runResult, setRunResult] = useState<StudioRunResult | null>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const challenge = VISUAL_CHALLENGES[challengeIdx];
  const isCompleted = completedIds.includes(challenge.id);

  // Playback timer for animated step execution
  useEffect(() => {
    if (!isPlaying || !runResult) return;
    if (frameIndex >= runResult.frames.length - 1) {
      setIsPlaying(false);
      if (runResult.success) {
        onCompleteChallenge(challenge.id);
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setFrameIndex((i) => i + 1);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [isPlaying, frameIndex, runResult, challenge.id, onCompleteChallenge]);

  const currentFrame = useMemo(() => {
    if (runResult && runResult.frames[frameIndex]) {
      return runResult.frames[frameIndex];
    }
    return {
      stepIndex: 0,
      blockId: 'start',
      actionLabel: 'Ready',
      x: challenge.start.x,
      y: challenge.start.y,
      dir: challenge.start.dir,
      score: 0,
      energy: 100,
      collectedGems: [] as string[],
      message: null,
      bumped: false,
    };
  }, [runResult, frameIndex, challenge]);

  const generatedCode = useMemo(
    () => generateStudioCode(blocks, codeLang),
    [blocks, codeLang]
  );

  const selectChallenge = (idx: number) => {
    setChallengeIdx(idx);
    setBlocks([]);
    setRunResult(null);
    setFrameIndex(0);
    setIsPlaying(false);
    setShowHint(false);
  };

  const addBlock = (kind: StudioBlockKind) => {
    if (isPlaying || blocks.length >= 16) return;
    const next: StudioBlock = { id: makeStudioBlockId(), kind };
    if (kind === 'repeat') {
      next.count = 3;
      next.innerAction = 'move';
    } else if (kind === 'set_score') {
      next.value = 10;
    } else if (kind === 'add_score') {
      next.value = 20;
    } else if (kind === 'say') {
      next.text = 'Mission Go!';
    }
    setBlocks((prev) => [...prev, next]);
    setRunResult(null);
    setFrameIndex(0);
  };

  const updateBlock = (id: string, patch: Partial<StudioBlock>) => {
    if (isPlaying) return;
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    setRunResult(null);
    setFrameIndex(0);
  };

  const removeBlock = (id: string) => {
    if (isPlaying) return;
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    setRunResult(null);
    setFrameIndex(0);
  };

  const handlePlayAll = () => {
    const result = runVisualProgram(challenge, blocks);
    setRunResult(result);
    setFrameIndex(0);
    setIsPlaying(true);
  };

  const handleStepDebugger = () => {
    setIsPlaying(false);
    if (!runResult) {
      const result = runVisualProgram(challenge, blocks);
      setRunResult(result);
      const nextIdx = result.frames.length > 1 ? 1 : 0;
      setFrameIndex(nextIdx);
      if (nextIdx === result.frames.length - 1 && result.success) {
        onCompleteChallenge(challenge.id);
      }
      return;
    }
    if (frameIndex < runResult.frames.length - 1) {
      const nextIdx = frameIndex + 1;
      setFrameIndex(nextIdx);
      if (nextIdx === runResult.frames.length - 1 && runResult.success) {
        onCompleteChallenge(challenge.id);
      }
    }
  };

  const handleResetArena = () => {
    setIsPlaying(false);
    setRunResult(null);
    setFrameIndex(0);
  };

  const cardCls = isLightTheme
    ? 'rounded-2xl border border-slate-200 bg-white shadow-sm'
    : 'rounded-2xl border border-slate-800 bg-slate-900/90';
  const mutedCls = isLightTheme ? 'text-slate-600' : 'text-slate-400';

  const dirRotation = currentFrame.dir * 90;

  return (
    <div className="space-y-5">
      {/* Challenge Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Visual Programming Studio</h2>
          <p className={`text-xs sm:text-sm ${mutedCls}`}>
            Build programs with loops, variables, conditionals, and reusable functions — inspect
            every step in the debugger and watch live Python/JS code sync.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {VISUAL_CHALLENGES.map((ch, idx) => {
            const done = completedIds.includes(ch.id);
            const active = idx === challengeIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => selectChallenge(idx)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-sky-500 text-slate-950'
                    : isLightTheme
                    ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                <span>{ch.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Block Palette + Program Sequence */}
        <div className="lg:col-span-5 space-y-4">
          {/* Challenge Brief */}
          <div className={`${cardCls} p-4 space-y-2`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-sky-500 uppercase tracking-wider">
                {challenge.concept} · {challenge.difficulty}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Solved
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm leading-relaxed">{challenge.description}</p>
            <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 px-3 py-2 text-[11px] font-mono text-indigo-400">
              Defined function: <strong>{challenge.helperLabel}</strong>
            </div>
            {showHint && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-500">
                <strong>Hint:</strong> {challenge.hint}
              </div>
            )}
          </div>

          {/* Categorized Block Palette */}
          <div className={`${cardCls} p-4 space-y-3`}>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    activeCategory === cat.id
                      ? 'bg-sky-500 text-slate-950'
                      : isLightTheme
                      ? 'bg-slate-100 text-slate-700'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {STUDIO_BLOCK_CATALOG.filter((b) => b.category === activeCategory).map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  disabled={isPlaying}
                  onClick={() => addBlock(item.kind)}
                  className="rounded-xl px-3 py-2 text-xs font-bold text-white shadow-sm hover:opacity-90 active:scale-95 disabled:opacity-40 cursor-pointer"
                  style={{ backgroundColor: item.color }}
                >
                  + {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Program Sequence Builder */}
          <div className={`${cardCls} p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">
                Program Blocks ({blocks.length}/16)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${mutedCls} hover:text-amber-500`}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Hint
                </button>
                <button
                  type="button"
                  disabled={isPlaying || blocks.length === 0}
                  onClick={() => {
                    setBlocks([]);
                    handleResetArena();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
            </div>

            {blocks.length === 0 ? (
              <div
                className={`rounded-xl border border-dashed p-5 text-center text-xs ${
                  isLightTheme ? 'border-slate-300 text-slate-500' : 'border-slate-700 text-slate-500'
                }`}
              >
                Click blocks above to assemble your visual program.
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {blocks.map((block, i) => {
                  const catalog = STUDIO_BLOCK_CATALOG.find((c) => c.kind === block.kind);
                  const isActive = currentFrame.blockId === block.id;
                  return (
                    <div
                      key={block.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold text-white transition-all ${
                        isActive ? 'ring-2 ring-amber-300 scale-[1.01]' : ''
                      }`}
                      style={{ backgroundColor: catalog?.color ?? '#334155' }}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="opacity-75 font-mono">{i + 1}.</span>
                        <span>{catalog?.label}</span>

                        {block.kind === 'repeat' && (
                          <>
                            <select
                              aria-label="Repeat count"
                              value={block.count ?? 3}
                              onChange={(e) =>
                                updateBlock(block.id, { count: Number(e.target.value) })
                              }
                              className="rounded-lg bg-slate-950/35 px-1.5 py-0.5 text-xs text-white"
                            >
                              {[2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n} className="text-slate-900">
                                  {n}x
                                </option>
                              ))}
                            </select>
                            <select
                              aria-label="Repeat action"
                              value={block.innerAction ?? 'move'}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  innerAction: e.target.value as StudioBlock['innerAction'],
                                })
                              }
                              className="rounded-lg bg-slate-950/35 px-1.5 py-0.5 text-xs text-white"
                            >
                              {INNER_ACTIONS.map((a) => (
                                <option key={a.value} value={a.value} className="text-slate-900">
                                  {a.label}
                                </option>
                              ))}
                            </select>
                          </>
                        )}

                        {(block.kind === 'set_score' || block.kind === 'add_score') && (
                          <input
                            type="number"
                            value={block.value ?? 10}
                            onChange={(e) =>
                              updateBlock(block.id, { value: Number(e.target.value) || 0 })
                            }
                            className="w-16 rounded-lg bg-slate-950/35 px-2 py-0.5 text-xs text-white tabular-nums"
                          />
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        className="rounded-lg bg-slate-950/25 px-2 py-0.5 text-[11px] hover:bg-slate-950/50 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Playback & Step Debugger Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-700/20">
              <button
                type="button"
                disabled={blocks.length === 0 || isPlaying}
                onClick={handlePlayAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 hover:bg-emerald-400 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Run Program</span>
              </button>
              <button
                type="button"
                disabled={blocks.length === 0}
                onClick={handleStepDebugger}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 hover:bg-sky-400 cursor-pointer"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>Step Debug</span>
              </button>
              <button
                type="button"
                onClick={handleResetArena}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  isLightTheme
                    ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                    : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Interactive 2D Arena + Variable Watch + Dual Code Preview */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`${cardCls} p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider">
                Live Execution Arena · Step {currentFrame.stepIndex}
                {runResult ? ` / ${runResult.frames.length - 1}` : ''}
              </div>
              <div className="text-xs font-mono text-sky-500">{currentFrame.actionLabel}</div>
            </div>

            {/* Grid Arena */}
            <div className="mx-auto grid max-w-[360px] grid-cols-6 gap-1.5 rounded-2xl bg-slate-950 p-3 border border-slate-800">
              {Array.from({ length: challenge.gridSize * challenge.gridSize }).map((_, idx) => {
                const gx = idx % challenge.gridSize;
                const gy = Math.floor(idx / challenge.gridSize);
                const key = `${gx},${gy}`;
                const isObstacle = challenge.obstacles.some((o) => o.x === gx && o.y === gy);
                const isGoal = challenge.goal.x === gx && challenge.goal.y === gy;
                const hasGem =
                  challenge.gems.some((g) => g.x === gx && g.y === gy) &&
                  !currentFrame.collectedGems.includes(key);
                const isRobot = currentFrame.x === gx && currentFrame.y === gy;

                return (
                  <div
                    key={key}
                    className={`relative flex aspect-square items-center justify-center rounded-xl border text-xs font-bold ${
                      isObstacle
                        ? 'border-rose-500/40 bg-rose-950/80 text-rose-300'
                        : isGoal
                        ? 'border-emerald-400/60 bg-emerald-950/70 text-emerald-300'
                        : 'border-slate-800 bg-slate-900 text-slate-600'
                    }`}
                  >
                    {isObstacle && <span title="Obstacle">■</span>}
                    {isGoal && !isRobot && <span title="Goal">⚑</span>}
                    {hasGem && !isRobot && (
                      <span className="text-amber-400 text-sm" title="Gem">
                        ◆
                      </span>
                    )}
                    {isRobot && (
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-black text-slate-950 transition-transform ${
                          currentFrame.bumped ? 'bg-rose-400' : 'bg-sky-400'
                        }`}
                        style={{ transform: `rotate(${dirRotation}deg)` }}
                        title="Robot"
                      >
                        ➤
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Variable Watch Inspector */}
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                ['pos', `(${currentFrame.x}, ${currentFrame.y})`],
                ['score', String(currentFrame.score)],
                ['energy', `${currentFrame.energy}%`],
                ['gems', `${currentFrame.collectedGems.length}/${challenge.gems.length}`],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className={`rounded-xl border px-2 py-2 ${
                    isLightTheme ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-950/70'
                  }`}
                >
                  <div className={`text-[10px] font-mono uppercase ${mutedCls}`}>{k}</div>
                  <div className="font-mono text-sm font-bold tabular-nums">{v}</div>
                </div>
              ))}
            </div>

            {/* Result Feedback Banner */}
            {runResult && frameIndex === runResult.frames.length - 1 && (
              <div
                className={`rounded-xl border p-3.5 text-xs sm:text-sm font-semibold ${
                  runResult.success
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                }`}
              >
                {runResult.reason}
              </div>
            )}
          </div>

          {/* Synchronized Python / JavaScript Code Bridge */}
          <div className={`${cardCls} p-4 space-y-2.5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Code2 className="h-4 w-4 text-sky-500" />
                <span>Live Generated Code</span>
              </div>
              <div className="flex gap-1.5">
                {(['python', 'javascript'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setCodeLang(lang)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase cursor-pointer ${
                      codeLang === lang
                        ? 'bg-sky-500 text-slate-950'
                        : isLightTheme
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300">
              {generatedCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
