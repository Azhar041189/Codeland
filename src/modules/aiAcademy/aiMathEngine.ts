/**
 * Pure deterministic educational math & simulation engine for CODELAND AI Academy (Levels 1–6).
 * Every simulation is strictly labeled in the UI as an interactive educational model,
 * distinct from production GPU training.
 */

// =============================================================================
// LEVEL 1: RULES VS. PATTERN LEARNING SIMULATION
// =============================================================================
export interface SensorSample {
  id: string;
  description: string;
  speedCmS: number;
  distanceCm: number;
  lightLevel: number; // 0..100
  trueLabel: 'brake' | 'proceed';
}

export const LEVEL1_SAMPLES: SensorSample[] = [
  { id: 's1', description: 'Close wall ahead', speedCmS: 45, distanceCm: 15, lightLevel: 80, trueLabel: 'brake' },
  { id: 's2', description: 'Open sunny corridor', speedCmS: 40, distanceCm: 90, lightLevel: 85, trueLabel: 'proceed' },
  { id: 's3', description: 'Fast approach, medium gap', speedCmS: 95, distanceCm: 34, lightLevel: 70, trueLabel: 'brake' },
  { id: 's4', description: 'Slow crawl, medium gap', speedCmS: 10, distanceCm: 34, lightLevel: 70, trueLabel: 'proceed' },
  { id: 's5', description: 'Dark tunnel, fast speed', speedCmS: 75, distanceCm: 42, lightLevel: 15, trueLabel: 'brake' },
  { id: 's6', description: 'Slow creep in dim room', speedCmS: 12, distanceCm: 55, lightLevel: 25, trueLabel: 'proceed' },
];

export function evaluateRulesVsLearning(params: {
  ruleDistanceThreshold: number;
  weightSpeed: number;
  weightDistance: number;
  weightLight: number;
}) {
  let ruleCorrect = 0;
  let scoreCorrect = 0;

  const rows = LEVEL1_SAMPLES.map((s) => {
    const rulePred: 'brake' | 'proceed' = s.distanceCm < params.ruleDistanceThreshold ? 'brake' : 'proceed';
    // Weighted risk score: higher speed & lower distance & lower light increase risk
    const riskScore =
      (s.speedCmS / 100) * params.weightSpeed -
      (s.distanceCm / 100) * params.weightDistance -
      (s.lightLevel / 100) * params.weightLight;
    const learnedPred: 'brake' | 'proceed' = riskScore >= 0.05 ? 'brake' : 'proceed';

    if (rulePred === s.trueLabel) ruleCorrect += 1;
    if (learnedPred === s.trueLabel) scoreCorrect += 1;

    return {
      ...s,
      rulePred,
      learnedPred,
      riskScore: +riskScore.toFixed(2),
      ruleHit: rulePred === s.trueLabel,
      learnedHit: learnedPred === s.trueLabel,
    };
  });

  return {
    rows,
    ruleAccuracy: Math.round((ruleCorrect / LEVEL1_SAMPLES.length) * 100),
    learnedAccuracy: Math.round((scoreCorrect / LEVEL1_SAMPLES.length) * 100),
  };
}

// =============================================================================
// LEVEL 3: 2 -> 2 -> 1 NEURAL NETWORK FORWARD PASS & ACTIVATION FUNCTIONS
// =============================================================================
export type ActivationKind = 'relu' | 'sigmoid' | 'tanh';

export interface NeuralNetParams {
  x1: number;
  x2: number;
  w11: number;
  w12: number;
  w21: number;
  w22: number;
  b1: number;
  b2: number;
  v1: number;
  v2: number;
  bOut: number;
  activation: ActivationKind;
}

export interface NeuralNetForwardResult {
  z1: number;
  a1: number;
  z2: number;
  a2: number;
  zOut: number;
  output: number; // sigmoid probability 0..1
}

export function applyActivation(z: number, kind: ActivationKind): number {
  if (kind === 'relu') return Math.max(0, z);
  if (kind === 'tanh') return Math.tanh(z);
  return 1 / (1 + Math.exp(-z));
}

export function forwardNeuralNet(p: NeuralNetParams): NeuralNetForwardResult {
  const z1 = p.x1 * p.w11 + p.x2 * p.w12 + p.b1;
  const a1 = applyActivation(z1, p.activation);
  const z2 = p.x1 * p.w21 + p.x2 * p.w22 + p.b2;
  const a2 = applyActivation(z2, p.activation);
  const zOut = a1 * p.v1 + a2 * p.v2 + p.bOut;
  const output = 1 / (1 + Math.exp(-zOut)); // probability in [0, 1]

  return {
    z1: +z1.toFixed(3),
    a1: +a1.toFixed(3),
    z2: +z2.toFixed(3),
    a2: +a2.toFixed(3),
    zOut: +zOut.toFixed(3),
    output: +output.toFixed(3),
  };
}

/**
 * Single educational gradient-descent step on the output layer toward a scalar target in [0,1].
 */
export function runToyGradientStep(
  p: NeuralNetParams,
  target: number,
  learningRate = 0.6
): { next: NeuralNetParams; lossBefore: number; lossAfter: number } {
  const before = forwardNeuralNet(p);
  const error = before.output - target;
  const lossBefore = +(0.5 * error * error).toFixed(4);
  const dOut = error * before.output * (1 - before.output);

  const clamp = (n: number) => Math.max(-3, Math.min(3, +n.toFixed(2)));
  const next: NeuralNetParams = {
    ...p,
    v1: clamp(p.v1 - learningRate * dOut * before.a1),
    v2: clamp(p.v2 - learningRate * dOut * before.a2),
    bOut: clamp(p.bOut - learningRate * dOut),
  };

  const after = forwardNeuralNet(next);
  const errAfter = after.output - target;
  const lossAfter = +(0.5 * errAfter * errAfter).toFixed(4);
  return { next, lossBefore, lossAfter };
}

// =============================================================================
// LEVEL 4: SUBWORD TOKENIZER & EDUCATIONAL SELF-ATTENTION SIMULATOR
// =============================================================================
export interface TokenPiece {
  text: string;
  id: number;
}

const COMMON_SUFFIXES = ['ing', 'tion', 'ment', 'ness', 'able', 'ed', 'er', 'ly', 's'];

function hashTokenId(piece: string): number {
  let h = 2166136261;
  for (let i = 0; i < piece.length; i++) {
    h ^= piece.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 1000 + (Math.abs(h) % 48000);
}

export function tokenizeEducational(text: string): TokenPiece[] {
  const rawChunks = text.trim().match(/[A-Za-z0-9]+|[^\sA-Za-z0-9]/g) ?? [];
  const pieces: TokenPiece[] = [];

  for (const chunk of rawChunks) {
    if (chunk.length <= 5 || !/^[A-Za-z]+$/.test(chunk)) {
      pieces.push({ text: chunk, id: hashTokenId(chunk.toLowerCase()) });
      continue;
    }
    const lower = chunk.toLowerCase();
    const matchedSuffix = COMMON_SUFFIXES.find(
      (suf) => lower.endsWith(suf) && chunk.length - suf.length >= 3
    );
    if (matchedSuffix) {
      const stem = chunk.slice(0, chunk.length - matchedSuffix.length);
      const tail = `##${chunk.slice(chunk.length - matchedSuffix.length)}`;
      pieces.push({ text: stem, id: hashTokenId(stem.toLowerCase()) });
      pieces.push({ text: tail, id: hashTokenId(tail.toLowerCase()) });
    } else {
      pieces.push({ text: chunk, id: hashTokenId(lower) });
    }
  }
  return pieces;
}

export interface AttentionSentencePreset {
  id: string;
  words: string[];
  /** Simulated attention distribution for any queried word index */
  focusMatrix: Record<number, number[]>;
  explanation: string;
}

export const ATTENTION_PRESETS: AttentionSentencePreset[] = [
  {
    id: 'pronoun_bridge',
    words: ['The', 'robot', 'crossed', 'the', 'bridge', 'because', 'it', 'was', 'strong'],
    focusMatrix: {
      6: [0.02, 0.24, 0.05, 0.02, 0.48, 0.04, 0.05, 0.02, 0.08], // "it" -> strongly attends to "bridge" & "strong"
      1: [0.08, 0.42, 0.26, 0.02, 0.08, 0.03, 0.06, 0.02, 0.03],
      4: [0.03, 0.12, 0.16, 0.08, 0.36, 0.03, 0.10, 0.02, 0.10],
      8: [0.02, 0.16, 0.04, 0.02, 0.44, 0.06, 0.14, 0.04, 0.08],
    },
    explanation:
      'Self-attention links pronoun "it" directly across multiple words back to "bridge" and "strong", resolving context in parallel.',
  },
  {
    id: 'pronoun_battery',
    words: ['The', 'robot', 'stopped', 'near', 'the', 'bridge', 'because', 'it', 'was', 'tired'],
    focusMatrix: {
      7: [0.02, 0.56, 0.12, 0.02, 0.02, 0.08, 0.03, 0.04, 0.02, 0.09], // "it" -> shifts strongly to "robot"!
      9: [0.02, 0.48, 0.18, 0.02, 0.02, 0.04, 0.04, 0.12, 0.02, 0.06],
    },
    explanation:
      'Changing just the last word from "strong" to "tired" shifts attention on "it" away from "bridge" toward "robot"!',
  },
];

export function getAttentionWeights(preset: AttentionSentencePreset, wordIndex: number): number[] {
  if (preset.focusMatrix[wordIndex]) return preset.focusMatrix[wordIndex];
  // Smooth distance-based educational fallback when clicking other tokens
  const raw = preset.words.map((_, i) => 1 / (1 + Math.abs(i - wordIndex) * 1.4));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => +(v / sum).toFixed(2));
}

// =============================================================================
// LEVEL 5: PROMPT ENGINEERING RUBRIC & SAFETY ANALYZER
// =============================================================================
export interface PromptRubricResult {
  score: number; // 0..100
  checks: Array<{ label: string; passed: boolean; tip: string }>;
  piiWarning: boolean;
}

export function evaluatePromptQuality(params: {
  role: string;
  task: string;
  constraints: string;
  format: string;
}): PromptRubricResult {
  const combined = `${params.role} ${params.task} ${params.constraints} ${params.format}`;
  const piiWarning =
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(combined) ||
    /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(combined);

  const checks = [
    {
      label: 'Clear Role & Audience',
      passed: params.role.trim().length >= 12,
      tip: 'Specify who the AI acts as and who it is helping (e.g., "Python tutor for a 12-year-old").',
    },
    {
      label: 'Specific, Actionable Task',
      passed: params.task.trim().length >= 20,
      tip: 'Describe the exact concept, problem, or transformation clearly.',
    },
    {
      label: 'Explicit Safety / Accuracy Constraints',
      passed:
        params.constraints.trim().length >= 15 &&
        /(unknown|unsure|cite|hint|limit|short|safe|step|never|only)/i.test(params.constraints),
      tip: 'Add guardrails such as "Give hints first, say when unsure, keep under 4 sentences."',
    },
    {
      label: 'Structured Output Format',
      passed:
        params.format.trim().length >= 8 &&
        /(json|bullet|table|steps|list|markdown|code)/i.test(params.format),
      tip: 'Specify an output shape (e.g., "3 bullet points + 1 check question" or JSON).',
    },
    {
      label: 'Zero Personal Data (PII Safe)',
      passed: !piiWarning,
      tip: 'Never include emails, phone numbers, or real private identities in AI prompts.',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  return {
    score: Math.round((passedCount / checks.length) * 100),
    checks,
    piiWarning,
  };
}

// =============================================================================
// LEVEL 6: SEMANTIC EMBEDDINGS & RAG RETRIEVAL SIMULATOR
// =============================================================================
export interface RagDoc {
  id: string;
  title: string;
  category: string;
  snippet: string;
  /** 4D educational concept vector: [coding, robotics, ml_math, safety] */
  vector: [number, number, number, number];
}

export const RAG_KNOWLEDGE_BASE: RagDoc[] = [
  {
    id: 'doc_py_loops',
    title: 'Python Loops & Comprehensions',
    category: 'Programming',
    snippet: 'Python for-loops iterate over sequences cleanly using indentation; list comprehensions filter and transform collections in one readable line.',
    vector: [0.95, 0.12, 0.25, 0.10],
  },
  {
    id: 'doc_java_oop',
    title: 'Java Classes & Encapsulation',
    category: 'Programming',
    snippet: 'Java classes bundle private fields and public methods so objects protect their internal invariants at compile time.',
    vector: [0.92, 0.18, 0.10, 0.22],
  },
  {
    id: 'doc_sensors',
    title: 'Ultrasonic Distance Sensors in Robotics',
    category: 'Robotics',
    snippet: 'Ultrasonic sensors measure round-trip sound pulses to detect obstacles and trigger safe braking or avoidance maneuvers.',
    vector: [0.35, 0.96, 0.15, 0.45],
  },
  {
    id: 'doc_pid_motors',
    title: 'Motor Control & Feedback Loops',
    category: 'Robotics',
    snippet: 'Closed-loop feedback adjusts motor power continuously based on measured error between target speed and actual encoder speed.',
    vector: [0.42, 0.93, 0.30, 0.25],
  },
  {
    id: 'doc_overfitting',
    title: 'Preventing Overfitting with Train/Test Splits',
    category: 'Machine Learning',
    snippet: 'Evaluating models on a held-out test set detects memorization (overfitting) and measures true generalization.',
    vector: [0.25, 0.10, 0.96, 0.30],
  },
  {
    id: 'doc_transformers',
    title: 'Self-Attention & Context Windows',
    category: 'Deep Learning',
    snippet: 'Transformers compute attention weights across tokens in a finite context window so pronouns and long-range dependencies resolve accurately.',
    vector: [0.30, 0.10, 0.94, 0.20],
  },
  {
    id: 'doc_child_safety',
    title: 'Server-Side Child Safety & PII Scrubbing',
    category: 'AI Safety',
    snippet: 'Educational AI gateways enforce age-band policies, strip PII, block prompt injections, and meter token quotas independently on the server.',
    vector: [0.35, 0.12, 0.28, 0.98],
  },
  {
    id: 'doc_sandbox_sec',
    title: 'Isolated Code Execution Sandboxes',
    category: 'Security',
    snippet: 'Untrusted AI-generated code must never run on the main server; isolate execution inside restricted iframes, workers, or ephemeral containers.',
    vector: [0.65, 0.15, 0.18, 0.95],
  },
];

export function computeQueryEmbedding(query: string): [number, number, number, number] {
  const q = query.toLowerCase();
  const countMatches = (words: string[]) =>
    words.reduce((acc, w) => acc + (q.includes(w) ? 1 : 0), 0);

  const coding = 0.1 + countMatches(['python', 'java', 'loop', 'code', 'class', 'function', 'variable']) * 0.35;
  const robotics = 0.1 + countMatches(['robot', 'sensor', 'motor', 'obstacle', 'distance', 'arduino']) * 0.35;
  const ml = 0.1 + countMatches(['ml', 'model', 'overfit', 'train', 'test', 'attention', 'token', 'rag', 'vector', 'neural']) * 0.35;
  const safety = 0.1 + countMatches(['safe', 'safety', 'child', 'pii', 'sandbox', 'security', 'policy', 'injection', 'secret']) * 0.35;

  const norm = Math.hypot(coding, robotics, ml, safety) || 1;
  return [
    +(coding / norm).toFixed(2),
    +(robotics / norm).toFixed(2),
    +(ml / norm).toFixed(2),
    +(safety / norm).toFixed(2),
  ];
}

export function cosineSimilarity(
  a: [number, number, number, number],
  b: [number, number, number, number]
): number {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const magA = Math.hypot(a[0], a[1], a[2], a[3]);
  const magB = Math.hypot(b[0], b[1], b[2], b[3]);
  if (magA === 0 || magB === 0) return 0;
  return +(dot / (magA * magB)).toFixed(3);
}

export function retrieveRagDocs(query: string, topK: number, minSimilarity: number) {
  const queryVector = computeQueryEmbedding(query);
  const scored = RAG_KNOWLEDGE_BASE.map((doc) => ({
    doc,
    similarity: cosineSimilarity(queryVector, doc.vector),
  })).sort((a, b) => b.similarity - a.similarity);

  const retrieved = scored
    .filter((item) => item.similarity >= minSimilarity)
    .slice(0, Math.max(1, Math.min(5, topK)));

  return { queryVector, scored, retrieved };
}
