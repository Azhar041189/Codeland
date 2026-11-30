import React, { useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Cpu,
  Database,
  FlaskConical,
  Info,
  Layers,
  Lock,
  MessageSquareCode,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { LearnerProfile } from '../../core/types';
import { askCodiTutor } from '../codiAi/codiApiClient';
import { AiFoundationsSimulator } from '../platform/AiFoundationsSimulator';
import {
  ActivationKind,
  ATTENTION_PRESETS,
  evaluatePromptQuality,
  evaluateRulesVsLearning,
  forwardNeuralNet,
  getAttentionWeights,
  NeuralNetParams,
  retrieveRagDocs,
  runToyGradientStep,
  tokenizeEducational,
} from './aiMathEngine';

export type AiAcademyLevelId =
  | 'ai_l1_foundations'
  | 'linear_classifier_v1'
  | 'ai_l3_neural_net'
  | 'ai_l4_deep_learning'
  | 'ai_l5_prompt_lab'
  | 'ai_l6_rag_embeddings';

export const AI_ACADEMY_LEVELS: Array<{
  id: AiAcademyLevelId;
  level: number;
  title: string;
  shortTitle: string;
  minAge15Only?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'ai_l1_foundations', level: 1, title: 'Level 1: AI Foundations (Rules vs Learning)', shortTitle: 'L1 Foundations', icon: Sparkles },
  { id: 'linear_classifier_v1', level: 2, title: 'Level 2: Data & Machine Learning', shortTitle: 'L2 ML Classifier', icon: FlaskConical },
  { id: 'ai_l3_neural_net', level: 3, title: 'Level 3: Neural Networks Visualizer', shortTitle: 'L3 Neural Nets', icon: Brain },
  { id: 'ai_l4_deep_learning', level: 4, title: 'Level 4: Deep Learning (Tokens & Attention)', shortTitle: 'L4 Deep Learning', icon: Layers },
  { id: 'ai_l5_prompt_lab', level: 5, title: 'Level 5: Generative AI & Prompt Engineering', shortTitle: 'L5 Prompt Lab', icon: MessageSquareCode },
  { id: 'ai_l6_rag_embeddings', level: 6, title: 'Level 6: Advanced AI (Embeddings & RAG)', shortTitle: 'L6 RAG & Vectors', minAge15Only: true, icon: Database },
];

interface AiAcademyHubProps {
  profile: LearnerProfile;
  onCompleteLab: (labId: string) => void;
}

const DEFAULT_NN: NeuralNetParams = {
  x1: 0.8,
  x2: 0.6,
  w11: 0.6,
  w12: -0.4,
  w21: -0.3,
  w22: 0.8,
  b1: 0.1,
  b2: 0.1,
  v1: 0.4,
  v2: 0.4,
  bOut: -0.2,
  activation: 'relu',
};

export const AiAcademyHub: React.FC<AiAcademyHubProps> = ({ profile, onCompleteLab }) => {
  const isAdvancedTier = profile.ageBand === 'ages_15_17' || profile.ageBand === 'adult';
  const [activeLevel, setActiveLevel] = useState<AiAcademyLevelId>('ai_l1_foundations');

  // Level 1 state (start suboptimal so learners tune weights to beat the rigid rule)
  const [ruleThreshold, setRuleThreshold] = useState(35);
  const [wSpeed, setWSpeed] = useState(0.45);
  const [wDist, setWDist] = useState(0.5);
  const [wLight, setWLight] = useState(0.1);

  // Level 3 Neural Net state
  const [nn, setNn] = useState<NeuralNetParams>(DEFAULT_NN);
  const [lastLossNote, setLastLossNote] = useState<string | null>(null);

  // Level 4 Tokenizer & Attention state
  const [tokenText, setTokenText] = useState(
    'Transformers use self-attention for understanding programming instructions cleanly!'
  );
  const [attPresetIdx, setAttPresetIdx] = useState(0);
  const [attWordIdx, setAttWordIdx] = useState(6);

  // Level 5 Prompt Lab state
  const [pRole, setPRole] = useState('You are a patient Python tutor helping a teenager.');
  const [pTask, setPTask] = useState('Explain how train/test splits prevent overfitting with a simple example.');
  const [pConstraints, setPConstraints] = useState(
    'Keep under 4 short sentences, give a hint first, and say clearly if anything is uncertain.'
  );
  const [pFormat, setPFormat] = useState('3 bullet points + 1 check question');
  const [liveTestReply, setLiveTestReply] = useState<string | null>(null);
  const [liveTesting, setLiveTesting] = useState(false);

  // Level 6 RAG & Embeddings state
  const [ragQuery, setRagQuery] = useState('How do child safety policies prevent prompt injection and protect PII?');
  const [ragTopK, setRagTopK] = useState(2);
  const [ragMinSim, setRagMinSim] = useState(0.65);

  // Computed outputs
  const l1Result = useMemo(
    () =>
      evaluateRulesVsLearning({
        ruleDistanceThreshold: ruleThreshold,
        weightSpeed: wSpeed,
        weightDistance: wDist,
        weightLight: wLight,
      }),
    [ruleThreshold, wSpeed, wDist, wLight]
  );

  const nnForward = useMemo(() => forwardNeuralNet(nn), [nn]);
  const tokens = useMemo(() => tokenizeEducational(tokenText), [tokenText]);
  const activeAttPreset = ATTENTION_PRESETS[attPresetIdx];
  const attWeights = useMemo(
    () => getAttentionWeights(activeAttPreset, attWordIdx),
    [activeAttPreset, attWordIdx]
  );
  const promptEval = useMemo(
    () =>
      evaluatePromptQuality({
        role: pRole,
        task: pTask,
        constraints: pConstraints,
        format: pFormat,
      }),
    [pRole, pTask, pConstraints, pFormat]
  );
  const ragResult = useMemo(
    () => retrieveRagDocs(ragQuery, ragTopK, ragMinSim),
    [ragQuery, ragTopK, ragMinSim]
  );

  const completedSet = new Set(profile.simulatorExercisesCompleted);
  const completedCount = AI_ACADEMY_LEVELS.filter((l) => completedSet.has(l.id)).length;

  const handleTestPromptLive = async () => {
    if (liveTesting) return;
    setLiveTesting(true);
    setLiveTestReply(null);
    try {
      const res = await askCodiTutor({
        profileId: profile.id,
        ageBand: profile.ageBand,
        mode: 'explain',
        topic: 'Prompt Engineering Lab',
        prompt: `Role: ${pRole} | Task: ${pTask} | Constraints: ${pConstraints} | Format: ${pFormat}`,
      });
      setLiveTestReply(`${res.reply}\n\nGuiding Question: ${res.guidingQuestion} (${res.provider})`);
    } catch (err) {
      setLiveTestReply(err instanceof Error ? err.message : 'Unable to test prompt right now.');
    } finally {
      setLiveTesting(false);
    }
  };

  return (
    <div className="space-y-5 text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-sky-400">
            <Cpu className="h-4 w-4" />
            <span>Artificial Intelligence Academy · Levels 1–6</span>
          </div>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-white">
            Interactive AI & Machine Learning Labs
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Understand how rules, classifiers, neural networks, attention mechanisms, prompt
            engineering, and RAG retrieval actually work mathematically.
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200 flex items-center gap-2">
          <Info className="h-4 w-4 text-amber-400 shrink-0" />
          <span>
            Completed: <strong>{completedCount}/{AI_ACADEMY_LEVELS.length}</strong> · All math labs
            are transparent educational simulations
          </span>
        </div>
      </div>

      {/* Level Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {AI_ACADEMY_LEVELS.map((lvl) => {
          const Icon = lvl.icon;
          const locked = Boolean(lvl.minAge15Only && !isAdvancedTier);
          const done = completedSet.has(lvl.id);
          const active = activeLevel === lvl.id;

          return (
            <button
              key={lvl.id}
              type="button"
              disabled={locked}
              onClick={() => setActiveLevel(lvl.id)}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition-colors ${
                locked
                  ? 'border-slate-800 bg-slate-900/40 text-slate-500 cursor-not-allowed'
                  : active
                  ? 'border-sky-400 bg-sky-500/15 text-white cursor-pointer'
                  : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 cursor-pointer'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Icon className={`h-4 w-4 ${active ? 'text-sky-400' : 'text-slate-400'}`} />
                {locked ? (
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                ) : done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : null}
              </div>
              <div className="text-xs font-bold">{lvl.shortTitle}</div>
              {locked && <div className="text-[10px] text-slate-500">Ages 15+</div>}
            </button>
          );
        })}
      </div>

      {/* LEVEL 1: AI FOUNDATIONS — RULES VS LEARNING */}
      {activeLevel === 'ai_l1_foundations' && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Level 1: Hand-Coded Rules vs. Multi-Feature Scoring
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                A single rule like <code className="font-mono text-sky-300">if distance &lt; T</code>{' '}
                struggles when speed and lighting also matter. Compare a rigid threshold rule against
                a weighted multi-feature model.
              </p>
            </div>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              Educational Simulation
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <div className="text-xs text-slate-400">Single-Rule Accuracy</div>
                  <div className="mt-1 font-display text-2xl font-bold text-amber-300 tabular-nums">
                    {l1Result.ruleAccuracy}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <div className="text-xs text-slate-400">Weighted Model Accuracy</div>
                  <div className="mt-1 font-display text-2xl font-bold text-emerald-400 tabular-nums">
                    {l1Result.learnedAccuracy}%
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">Rigid Rule: Brake if distance &lt;</span>
                    <span className="font-mono text-amber-300">{ruleThreshold} cm</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    step={2}
                    value={ruleThreshold}
                    onChange={(e) => setRuleThreshold(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div className="pt-2 border-t border-slate-800 space-y-2.5">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Feature Weight: Speed</span>
                      <span className="font-mono text-sky-300">{wSpeed.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={wSpeed}
                      onChange={(e) => setWSpeed(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Feature Weight: Distance Safety</span>
                      <span className="font-mono text-sky-300">{wDist.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={wDist}
                      onChange={(e) => setWDist(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Feature Weight: Light Visibility</span>
                      <span className="font-mono text-sky-300">{wLight.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={wLight}
                      onChange={(e) => setWLight(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                <span>Goal: Achieve 100% accuracy with the multi-feature model.</span>
                {completedSet.has('ai_l1_foundations') ? (
                  <span className="font-bold text-emerald-400">Verified ✓</span>
                ) : (
                  <button
                    type="button"
                    disabled={l1Result.learnedAccuracy < 100}
                    onClick={() => onCompleteLab('ai_l1_foundations')}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Verify L1
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3">Scenario</th>
                    <th className="py-2 pr-3">Inputs (spd / dist / light)</th>
                    <th className="py-2 pr-3">True Label</th>
                    <th className="py-2 pr-3">Rule</th>
                    <th className="py-2">Weighted Model</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {l1Result.rows.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 font-semibold text-white">{r.description}</td>
                      <td className="py-2.5 pr-3 font-mono text-slate-400">
                        {r.speedCmS} / {r.distanceCm}cm / {r.lightLevel}%
                      </td>
                      <td className="py-2.5 pr-3 font-mono uppercase text-sky-300">{r.trueLabel}</td>
                      <td className={`py-2.5 pr-3 font-bold ${r.ruleHit ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {r.rulePred} {r.ruleHit ? '✓' : '✕'}
                      </td>
                      <td className={`py-2.5 font-bold ${r.learnedHit ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {r.learnedPred} ({r.riskScore}) {r.learnedHit ? '✓' : '✕'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* LEVEL 2: DATA & MACHINE LEARNING (REUSED VERIFIED SIMULATOR) */}
      {activeLevel === 'linear_classifier_v1' && (
        <AiFoundationsSimulator
          completed={completedSet.has('linear_classifier_v1')}
          onComplete={() => onCompleteLab('linear_classifier_v1')}
        />
      )}

      {/* LEVEL 3: NEURAL NETWORKS FORWARD-PASS & ACTIVATION VISUALIZER */}
      {activeLevel === 'ai_l3_neural_net' && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Level 3: Neural Network Forward Propagation Visualizer (2 → 2 → 1)
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Inspect how inputs multiply by signed weights, pass through non-linear activation
                functions (<code className="font-mono text-sky-300">ReLU / Sigmoid / Tanh</code>),
                and update via a single toy gradient-descent step.
              </p>
            </div>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              1-Sample Educational Math Simulation
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Live SVG Network Diagram */}
            <div className="lg:col-span-6 space-y-3">
              <svg
                viewBox="0 0 420 240"
                className="w-full rounded-2xl border border-slate-800 bg-slate-950 p-2"
              >
                {/* Connections Input -> Hidden */}
                {[
                  { x1: 70, y1: 70, x2: 210, y2: 65, w: nn.w11 },
                  { x1: 70, y1: 170, x2: 210, y2: 65, w: nn.w12 },
                  { x1: 70, y1: 70, x2: 210, y2: 175, w: nn.w21 },
                  { x1: 70, y1: 170, x2: 210, y2: 175, w: nn.w22 },
                  { x1: 210, y1: 65, x2: 350, y2: 120, w: nn.v1 },
                  { x1: 210, y1: 175, x2: 350, y2: 120, w: nn.v2 },
                ].map((edge, idx) => (
                  <line
                    key={idx}
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke={edge.w >= 0 ? '#38bdf8' : '#fb7185'}
                    strokeWidth={Math.max(1.2, Math.min(5.5, Math.abs(edge.w) * 2.2))}
                    strokeOpacity={0.8}
                  />
                ))}

                {/* Input Nodes */}
                {[
                  { cx: 70, cy: 70, label: 'x1', val: nn.x1.toFixed(2) },
                  { cx: 70, cy: 170, label: 'x2', val: nn.x2.toFixed(2) },
                ].map((n) => (
                  <g key={n.label}>
                    <circle cx={n.cx} cy={n.cy} r={24} fill="#0f172a" stroke="#38bdf8" strokeWidth={2.5} />
                    <text x={n.cx} y={n.cy - 3} textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700">
                      {n.label}
                    </text>
                    <text x={n.cx} y={n.cy + 12} textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="monospace">
                      {n.val}
                    </text>
                  </g>
                ))}

                {/* Hidden Nodes */}
                {[
                  { cx: 210, cy: 65, label: 'h1', val: nnForward.a1.toFixed(2) },
                  { cx: 210, cy: 175, label: 'h2', val: nnForward.a2.toFixed(2) },
                ].map((n) => (
                  <g key={n.label}>
                    <circle cx={n.cx} cy={n.cy} r={26} fill="#1e1b4b" stroke="#818cf8" strokeWidth={2.5} />
                    <text x={n.cx} y={n.cy - 4} textAnchor="middle" fill="#c7d2fe" fontSize="10" fontWeight="700">
                      {n.label} ({nn.activation})
                    </text>
                    <text x={n.cx} y={n.cy + 12} textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="monospace">
                      a={n.val}
                    </text>
                  </g>
                ))}

                {/* Output Node */}
                <g>
                  <circle
                    cx={350}
                    cy={120}
                    r={30}
                    fill={nnForward.output >= 0.85 ? '#064e3b' : '#0f172a'}
                    stroke={nnForward.output >= 0.85 ? '#10b981' : '#f59e0b'}
                    strokeWidth={3}
                  />
                  <text x={350} y={114} textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
                    ŷ (prob)
                  </text>
                  <text x={350} y={131} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700" fontFamily="monospace">
                    {nnForward.output.toFixed(3)}
                  </text>
                </g>
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>Cyan edge = positive weight · Rose edge = negative weight</span>
                <div className="flex gap-1.5">
                  {(['relu', 'sigmoid', 'tanh'] as ActivationKind[]).map((act) => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => setNn((prev) => ({ ...prev, activation: act }))}
                      className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                        nn.activation === act
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sliders & Toy Gradient Step */}
            <div className="lg:col-span-6 space-y-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 grid grid-cols-2 gap-3 text-xs">
                {(
                  [
                    ['x1', 'Input x1', -1, 1],
                    ['x2', 'Input x2', -1, 1],
                    ['w11', 'Weight w11', -2, 2],
                    ['w22', 'Weight w22', -2, 2],
                    ['v1', 'Output v1', -2.5, 2.5],
                    ['v2', 'Output v2', -2.5, 2.5],
                  ] as const
                ).map(([key, label, min, max]) => (
                  <div key={key}>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">{label}</span>
                      <span className="font-mono text-sky-300">{nn[key].toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={0.05}
                      value={nn[key]}
                      onChange={(e) => setNn((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const { next, lossBefore, lossAfter } = runToyGradientStep(nn, 0.95, 0.9);
                    setNn(next);
                    setLastLossNote(`Toy gradient step toward 0.95: loss ${lossBefore} → ${lossAfter}`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-400 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Run 1 Toy Gradient Step (Target 0.95)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNn(DEFAULT_NN);
                    setLastLossNote(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              {lastLossNote && (
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/30 px-3 py-2 font-mono text-xs text-indigo-300">
                  {lastLossNote}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                <span>
                  Goal: Tune weights or step gradient until output{' '}
                  <strong className="text-emerald-400">ŷ ≥ 0.85</strong>.
                </span>
                {completedSet.has('ai_l3_neural_net') ? (
                  <span className="font-bold text-emerald-400">Verified ✓</span>
                ) : (
                  <button
                    type="button"
                    disabled={nnForward.output < 0.85}
                    onClick={() => onCompleteLab('ai_l3_neural_net')}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Verify L3
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LEVEL 4: DEEP LEARNING — TOKENIZER & SELF-ATTENTION EXPLORER */}
      {activeLevel === 'ai_l4_deep_learning' && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Level 4: Subword Tokenization & Transformer Self-Attention
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                LLMs read integer token IDs—not raw characters—and use self-attention to connect
                related words across an entire context window.
              </p>
            </div>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              Interactive Educational Simulation
            </span>
          </div>

          {/* Part A: Live Subword Tokenizer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-sky-400">1. Subword Tokenizer Explorer</label>
              <span className="font-mono text-slate-400 tabular-nums">
                {tokens.length} tokens · {tokenText.length} chars
              </span>
            </div>
            <input
              type="text"
              value={tokenText}
              onChange={(e) => setTokenText(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {tokens.map((tok, i) => (
                <span
                  key={`${tok.id}_${i}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs"
                >
                  <span className="text-sky-300">{tok.text}</span>
                  <span className="text-[10px] text-slate-500">#{tok.id}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Part B: Self-Attention Explorer */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-400">
                2. Self-Attention Context Explorer (Click any word below)
              </span>
              <div className="flex gap-2">
                {ATTENTION_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setAttPresetIdx(idx);
                      setAttWordIdx(idx === 0 ? 6 : 7);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      attPresetIdx === idx
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Sentence {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeAttPreset.words.map((word, idx) => {
                const weight = attWeights[idx] ?? 0;
                const isSelected = idx === attWordIdx;
                return (
                  <button
                    key={`${word}_${idx}`}
                    type="button"
                    onClick={() => setAttWordIdx(idx)}
                    className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-sky-400 ring-2 ring-sky-400/40 text-white'
                        : 'border-slate-700 text-slate-100'
                    }`}
                    style={{
                      backgroundColor: isSelected
                        ? 'rgba(14, 165, 233, 0.25)'
                        : `rgba(99, 102, 241, ${Math.min(0.85, weight * 1.45)})`,
                    }}
                  >
                    <div>{word}</div>
                    <div className="text-[10px] font-mono text-slate-200/80 tabular-nums">
                      {Math.round(weight * 100)}%
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activeAttPreset.explanation}</p>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
              <span>Inspect both sentences to see how context shifts pronoun attention.</span>
              {completedSet.has('ai_l4_deep_learning') ? (
                <span className="font-bold text-emerald-400">Verified ✓</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onCompleteLab('ai_l4_deep_learning')}
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                >
                  Record L4 Mastery
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* LEVEL 5: GENERATIVE AI & PROMPT ENGINEERING LAB */}
      {activeLevel === 'ai_l5_prompt_lab' && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Level 5: Structured Prompt Engineering & Hallucination Guardrails
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Design clear system prompts combining Role, Task, Safety Constraints, and Output
                Format, then evaluate against our deterministic rubric or test safely with CODI AI.
              </p>
            </div>
            <div className="font-display text-xl font-bold text-emerald-400 tabular-nums">
              Rubric Score: {promptEval.score}%
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-3 text-xs">
              {[
                ['Role & Audience', pRole, setPRole],
                ['Specific Task', pTask, setPTask],
                ['Safety & Hallucination Constraints', pConstraints, setPConstraints],
                ['Output Format', pFormat, setPFormat],
              ].map(([label, val, setter]) => (
                <div key={label as string}>
                  <label className="block font-bold text-slate-300 mb-1">{label as string}</label>
                  <input
                    type="text"
                    value={val as string}
                    onChange={(e) => (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              ))}

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={liveTesting || promptEval.score < 60}
                  onClick={() => void handleTestPromptLive()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 hover:bg-sky-400 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{liveTesting ? 'Testing via CODI AI...' : 'Test Safely via CODI AI'}</span>
                </button>
                {completedSet.has('ai_l5_prompt_lab') ? (
                  <span className="font-bold text-emerald-400">Verified ✓</span>
                ) : (
                  <button
                    type="button"
                    disabled={promptEval.score < 100}
                    onClick={() => onCompleteLab('ai_l5_prompt_lab')}
                    className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Record L5 Mastery (Need 100%)
                  </button>
                )}
              </div>

              {liveTestReply && (
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs text-slate-200 whitespace-pre-line">
                  {liveTestReply}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-2">
              {promptEval.checks.map((c) => (
                <div
                  key={c.label}
                  className={`rounded-xl border p-3 text-xs ${
                    c.passed
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                  }`}
                >
                  <div className="font-bold">
                    {c.passed ? '✓' : '○'} {c.label}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-85">{c.tip}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LEVEL 6: ADVANCED AI ENGINEERING — EMBEDDINGS & RAG RETRIEVAL SIMULATOR */}
      {activeLevel === 'ai_l6_rag_embeddings' && isAdvancedTier && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Level 6: Vector Embeddings, Cosine Similarity & RAG Retrieval
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Retrieval-Augmented Generation (RAG) embeds your query into a vector, computes
                cosine similarity against indexed knowledge chunks, and grounds the model response
                in real retrieved documents.
              </p>
            </div>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              Deterministic 4D Vector Math Simulation
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Search Query</label>
                <input
                  type="text"
                  value={ragQuery}
                  onChange={(e) => setRagQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  'How do ultrasonic sensors detect robot obstacles?',
                  'How does train/test split stop ML overfitting?',
                  'Why isolate untrusted code in a sandbox?',
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setRagQuery(q)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-300 hover:border-sky-400 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2.5">
                <div className="font-mono text-[11px] text-sky-300">
                  Query Vector [code, robot, ml, safety]: [{ragResult.queryVector.join(', ')}]
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">Top-K Chunks</span>
                    <span className="font-mono text-white">{ragTopK}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    step={1}
                    value={ragTopK}
                    onChange={(e) => setRagTopK(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">Min Cosine Similarity</span>
                    <span className="font-mono text-white">{ragMinSim.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={0.95}
                    step={0.05}
                    value={ragMinSim}
                    onChange={(e) => setRagMinSim(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <span>Retrieve ≥ 1 high-similarity doc (&gt; 0.75) to verify RAG mastery.</span>
                {completedSet.has('ai_l6_rag_embeddings') ? (
                  <span className="font-bold text-emerald-400">Verified ✓</span>
                ) : (
                  <button
                    type="button"
                    disabled={
                      ragResult.retrieved.length === 0 || ragResult.retrieved[0].similarity < 0.75
                    }
                    onClick={() => onCompleteLab('ai_l6_rag_embeddings')}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Verify L6
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-bold text-emerald-400">
                Retrieved Context Chunks ({ragResult.retrieved.length} passed threshold)
              </div>
              {ragResult.retrieved.length === 0 ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                  No documents met similarity ≥ {ragMinSim.toFixed(2)}. Lower the threshold or add
                  more domain keywords!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {ragResult.retrieved.map(({ doc, similarity }) => (
                    <div
                      key={doc.id}
                      className="rounded-xl border border-emerald-500/30 bg-slate-950 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white">{doc.title}</span>
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300 tabular-nums">
                          cos = {similarity.toFixed(3)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{doc.snippet}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
