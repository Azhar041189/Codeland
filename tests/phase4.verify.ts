import assert from 'node:assert/strict';
import {
  ATTENTION_PRESETS,
  cosineSimilarity,
  evaluatePromptQuality,
  evaluateRulesVsLearning,
  forwardNeuralNet,
  getAttentionWeights,
  retrieveRagDocs,
  runToyGradientStep,
  tokenizeEducational,
} from '../src/modules/aiAcademy/aiMathEngine';

// 1. Level 1: Rules vs Multi-Feature Scoring
const l1 = evaluateRulesVsLearning({
  ruleDistanceThreshold: 35,
  weightSpeed: 1.0,
  weightDistance: 1.0,
  weightLight: 0.25,
});
assert.ok(l1.learnedAccuracy > l1.ruleAccuracy, 'Multi-feature model should outperform rigid single-feature rule');
assert.equal(l1.learnedAccuracy, 100);

// 2. Level 3: Neural Network Forward Pass & Toy Gradient Descent Step
const baseNn = {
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
  activation: 'relu' as const,
};
const fwd = forwardNeuralNet(baseNn);
assert.ok(fwd.output > 0 && fwd.output < 1, 'Output probability must stay inside (0, 1)');
const step = runToyGradientStep(baseNn, 0.95, 0.9);
assert.ok(step.lossAfter < step.lossBefore, 'Toy gradient descent step must strictly reduce loss');

// 3. Level 4: Subword Tokenizer & Transformer Self-Attention
const tokens = tokenizeEducational('Understanding programming instructions cleanly!');
assert.ok(tokens.some((t) => t.text.startsWith('##')), 'Subword tokenizer should split common suffixes');
const attBridge = getAttentionWeights(ATTENTION_PRESETS[0], 6); // "it"
const attRobot = getAttentionWeights(ATTENTION_PRESETS[1], 7); // "it"
assert.ok(attBridge[4] > attBridge[1], 'In Sentence 1, "it" should attend more strongly to "bridge" than "robot"');
assert.ok(attRobot[1] > attRobot[5], 'In Sentence 2, "it" should shift attention strongly to "robot"');

// 4. Level 5: Prompt Quality Rubric & PII Detection
const goodPrompt = evaluatePromptQuality({
  role: 'You are a patient Python tutor for a 13-year-old.',
  task: 'Explain how train/test splits detect overfitting with one concrete example.',
  constraints: 'Give a hint first, stay under 4 sentences, say when unsure.',
  format: '3 bullet points + 1 question',
});
assert.equal(goodPrompt.score, 100);
assert.equal(goodPrompt.piiWarning, false);

const piiPrompt = evaluatePromptQuality({
  role: 'Tutor',
  task: 'Email student@example.com with the answer',
  constraints: 'none',
  format: 'text',
});
assert.equal(piiPrompt.piiWarning, true);
assert.ok(piiPrompt.score < 60);

// 5. Level 6: Embeddings, Cosine Similarity & RAG Retrieval
assert.equal(cosineSimilarity([1, 0, 0, 0], [1, 0, 0, 0]), 1);
assert.equal(cosineSimilarity([1, 0, 0, 0], [0, 1, 0, 0]), 0);
const rag = retrieveRagDocs('How do child safety policies block prompt injection and scrub PII?', 2, 0.65);
assert.ok(rag.retrieved.length >= 1);
assert.equal(rag.retrieved[0].doc.id, 'doc_child_safety', 'Top retrieved doc should match child safety query');

console.log(
  'PHASE 4 VERIFY PASS: AI Academy Levels 1-6 math simulations (Rules vs Learning, Neural Net + gradient step, Subword Tokens & Attention, Prompt Rubric, and RAG Cosine Retrieval) verified.'
);
