import React, { useMemo, useState } from 'react';
import { CheckCircle2, FlaskConical, Info, RotateCcw, Sliders } from 'lucide-react';

interface DataPoint {
  id: string;
  x: number; // -1 to 1
  y: number; // -1 to 1
  label: 'A' | 'B';
  split: 'train' | 'test';
}

const CLEAN_DATASET: DataPoint[] = [
  { id: 'c1', x: -0.72, y: 0.65, label: 'A', split: 'train' },
  { id: 'c2', x: -0.55, y: 0.35, label: 'A', split: 'train' },
  { id: 'c3', x: -0.35, y: 0.72, label: 'A', split: 'train' },
  { id: 'c4', x: -0.22, y: 0.42, label: 'A', split: 'train' },
  { id: 'c5', x: -0.62, y: -0.05, label: 'A', split: 'train' },
  { id: 'c6', x: -0.45, y: 0.55, label: 'A', split: 'test' },
  { id: 'c7', x: -0.15, y: 0.62, label: 'A', split: 'test' },
  { id: 'c8', x: 0.68, y: -0.62, label: 'B', split: 'train' },
  { id: 'c9', x: 0.52, y: -0.28, label: 'B', split: 'train' },
  { id: 'c10', x: 0.25, y: -0.68, label: 'B', split: 'train' },
  { id: 'c11', x: 0.18, y: -0.35, label: 'B', split: 'train' },
  { id: 'c12', x: 0.65, y: 0.12, label: 'B', split: 'train' },
  { id: 'c13', x: 0.42, y: -0.48, label: 'B', split: 'test' },
  { id: 'c14', x: 0.28, y: -0.12, label: 'B', split: 'test' },
];

const NOISY_DATASET: DataPoint[] = [
  ...CLEAN_DATASET,
  { id: 'n1', x: 0.08, y: 0.15, label: 'A', split: 'train' },
  { id: 'n2', x: -0.12, y: -0.18, label: 'B', split: 'train' },
  { id: 'n3', x: 0.24, y: 0.32, label: 'B', split: 'test' },
  { id: 'n4', x: -0.28, y: -0.38, label: 'A', split: 'test' },
];

interface AiFoundationsSimulatorProps {
  completed: boolean;
  onComplete: () => void;
}

export const AiFoundationsSimulator: React.FC<AiFoundationsSimulatorProps> = ({
  completed,
  onComplete,
}) => {
  const [datasetMode, setDatasetMode] = useState<'clean' | 'noisy'>('clean');
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);
  const [activeClass, setActiveClass] = useState<'A' | 'B'>('A');
  const [wx, setWx] = useState<number>(0.4);
  const [wy, setWy] = useState<number>(-0.3);
  const [bias, setBias] = useState<number>(0);

  const points = useMemo(() => {
    const base = datasetMode === 'clean' ? CLEAN_DATASET : NOISY_DATASET;
    return [...base, ...customPoints];
  }, [datasetMode, customPoints]);

  const metrics = useMemo(() => {
    let trainCorrect = 0;
    let trainTotal = 0;
    let testCorrect = 0;
    let testTotal = 0;

    for (const p of points) {
      const score = wx * p.x + wy * p.y + bias;
      const predicted: 'A' | 'B' = score >= 0 ? 'A' : 'B';
      const isRight = predicted === p.label;
      if (p.split === 'train') {
        trainTotal += 1;
        if (isRight) trainCorrect += 1;
      } else {
        testTotal += 1;
        if (isRight) testCorrect += 1;
      }
    }

    return {
      trainAcc: trainTotal > 0 ? Math.round((trainCorrect / trainTotal) * 100) : 0,
      testAcc: testTotal > 0 ? Math.round((testCorrect / testTotal) * 100) : 0,
      trainCorrect,
      trainTotal,
      testCorrect,
      testTotal,
    };
  }, [points, wx, wy, bias]);

  // Compute SVG line endpoints for wx*x + wy*y + bias = 0 inside [-1, 1] x [-1, 1]
  const boundaryLine = useMemo(() => {
    const toSvg = (x: number, y: number) => ({
      sx: ((x + 1) / 2) * 320,
      sy: ((1 - y) / 2) * 320,
    });

    if (Math.abs(wx) < 0.001 && Math.abs(wy) < 0.001) return null;

    const candidates: Array<{ x: number; y: number }> = [];
    if (Math.abs(wy) >= 0.001) {
      for (const x of [-1, 1]) {
        const y = -(wx * x + bias) / wy;
        if (y >= -1.001 && y <= 1.001) candidates.push({ x, y: Math.max(-1, Math.min(1, y)) });
      }
    }
    if (Math.abs(wx) >= 0.001) {
      for (const y of [-1, 1]) {
        const x = -(wy * y + bias) / wx;
        if (x >= -1.001 && x <= 1.001) candidates.push({ x: Math.max(-1, Math.min(1, x)), y });
      }
    }
    if (candidates.length < 2) return null;
    const p1 = toSvg(candidates[0].x, candidates[0].y);
    const p2 = toSvg(candidates[candidates.length - 1].x, candidates[candidates.length - 1].y);
    return { x1: p1.sx, y1: p1.sy, x2: p2.sx, y2: p2.sy };
  }, [wx, wy, bias]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    setCustomPoints((prev) => [
      ...prev.slice(-15),
      {
        id: `usr_${Date.now()}`,
        x: +nx.toFixed(2),
        y: +ny.toFixed(2),
        label: activeClass,
        split: 'train',
      },
    ]);
  };

  const canClaimCompletion = metrics.testAcc >= 85 && metrics.trainAcc >= 85;

  return (
    <div className="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 sm:p-6 text-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
            <FlaskConical className="h-4 w-4" />
            <span>AI Foundations Lab · Interactive Decision-Boundary Simulation</span>
          </div>
          <h3 className="mt-1 font-display text-xl font-bold text-white">
            Linear Classifier Sandbox
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-2xl">
            Tune weights and bias to separate Class A (Cyan) from Class B (Amber) using{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-sky-300">
              score = w_x · x + w_y · y + b
            </code>
            . Click the plot to add custom labeled training examples.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200">
          <Info className="h-4 w-4 shrink-0 text-amber-400" />
          <span>Educational Simulation (Not live model training)</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive 2D Feature Plot */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-[340px]">
            <svg
              viewBox="0 0 320 320"
              onClick={handleSvgClick}
              className="w-full aspect-square rounded-2xl border border-slate-700 bg-slate-950 cursor-crosshair shadow-inner"
            >
              {/* Grid lines */}
              {[80, 160, 240].map((v) => (
                <g key={v}>
                  <line x1={v} y1={0} x2={v} y2={320} stroke="#1e293b" strokeWidth={v === 160 ? 1.5 : 1} />
                  <line x1={0} y1={v} x2={320} y2={v} stroke="#1e293b" strokeWidth={v === 160 ? 1.5 : 1} />
                </g>
              ))}

              {/* Decision boundary line */}
              {boundaryLine && (
                <line
                  x1={boundaryLine.x1}
                  y1={boundaryLine.y1}
                  x2={boundaryLine.x2}
                  y2={boundaryLine.y2}
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
              )}

              {/* Data points */}
              {points.map((p) => {
                const cx = ((p.x + 1) / 2) * 320;
                const cy = ((1 - p.y) / 2) * 320;
                const score = wx * p.x + wy * p.y + bias;
                const predicted: 'A' | 'B' = score >= 0 ? 'A' : 'B';
                const correct = predicted === p.label;
                const fill = p.label === 'A' ? '#22d3ee' : '#f59e0b';

                return (
                  <g key={p.id}>
                    {!correct && (
                      <circle cx={cx} cy={cy} r={10} fill="none" stroke="#f43f5e" strokeWidth={2} />
                    )}
                    {p.split === 'train' ? (
                      <circle cx={cx} cy={cy} r={6} fill={fill} stroke="#0f172a" strokeWidth={1.5} />
                    ) : (
                      <rect
                        x={cx - 5.5}
                        y={cy - 5.5}
                        width={11}
                        height={11}
                        rx={2}
                        fill={fill}
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>● Circle = Train · ■ Square = Test · Red ring = Misclassified</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveClass('A')}
                  className={`rounded-lg px-2 py-1 font-semibold cursor-pointer ${
                    activeClass === 'A'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  + Class A
                </button>
                <button
                  type="button"
                  onClick={() => setActiveClass('B')}
                  className={`rounded-lg px-2 py-1 font-semibold cursor-pointer ${
                    activeClass === 'B'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  + Class B
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Parameter Controls & Live Evaluation */}
        <div className="lg:col-span-6 space-y-4">
          {/* Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">Training Accuracy</div>
              <div className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                {metrics.trainAcc}%
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                {metrics.trainCorrect} / {metrics.trainTotal} points correct
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">Unseen Test Accuracy</div>
              <div
                className={`mt-1 font-display text-2xl font-bold tabular-nums ${
                  metrics.testAcc >= 85 ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {metrics.testAcc}%
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                {metrics.testCorrect} / {metrics.testTotal} test squares correct
              </div>
            </div>
          </div>

          {/* Sliders */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5 text-sky-400" />
                Model Weights & Bias
              </span>
              <button
                type="button"
                onClick={() => {
                  setWx(0.4);
                  setWy(-0.3);
                  setBias(0);
                  setCustomPoints([]);
                }}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Weight X (w_x)</span>
                <span className="font-mono text-sky-300 tabular-nums">{wx.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.05}
                value={wx}
                onChange={(e) => setWx(parseFloat(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Weight Y (w_y)</span>
                <span className="font-mono text-sky-300 tabular-nums">{wy.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.05}
                value={wy}
                onChange={(e) => setWy(parseFloat(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Bias (b)</span>
                <span className="font-mono text-sky-300 tabular-nums">{bias.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={-1.5}
                max={1.5}
                step={0.05}
                value={bias}
                onChange={(e) => setBias(parseFloat(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400">Dataset preset:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDatasetMode('clean')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    datasetMode === 'clean'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Separable
                </button>
                <button
                  type="button"
                  onClick={() => setDatasetMode('noisy')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    datasetMode === 'noisy'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Noisy Overlap
                </button>
              </div>
            </div>
          </div>

          {/* Goal verification */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              <strong className="text-white">Lab Goal:</strong> Reach{' '}
              <span className="text-emerald-400 font-semibold">≥ 85%</span> on both Train and Test
              accuracy (hint: try negative <code className="font-mono">w_x</code> and positive{' '}
              <code className="font-mono">w_y</code>).
            </div>
            {completed ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Simulation Verified
              </span>
            ) : (
              <button
                type="button"
                disabled={!canClaimCompletion}
                onClick={onComplete}
                className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 hover:bg-emerald-400 cursor-pointer"
              >
                Record Lab Mastery
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
