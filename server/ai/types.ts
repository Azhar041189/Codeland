export type ServerAgeBand = 'ages_4_6' | 'ages_7_10' | 'ages_11_14' | 'ages_15_17' | 'adult';

export type TutorMode = 'hint' | 'explain' | 'explain_code' | 'respond';

export interface TutorRequestInput {
  profileId: string;
  ageBand: ServerAgeBand;
  mode: TutorMode;
  topic?: string;
  prompt: string;
  codeSnippet?: string;
  language?: string;
}

export interface PolicyDecision {
  allowed: boolean;
  httpStatus: number;
  reason: string;
  sanitizedPrompt: string;
  sanitizedCode?: string;
  piiRedacted: boolean;
  systemInstruction: string;
  maxOutputTokens: number;
}

export interface TutorResponsePayload {
  requestId: string;
  provider: 'gemini' | 'local_curriculum_fallback';
  model: string;
  ageBand: ServerAgeBand;
  mode: TutorMode;
  reply: string;
  guidingQuestion: string;
  nextStep: string;
  piiRedacted: boolean;
  usage: {
    requestsUsed: number;
    requestsLimit: number;
    tokensUsedSession: number;
    estimatedCostUsd: number;
  };
}

export interface AiProviderGenerateParams {
  systemInstruction: string;
  userPrompt: string;
  maxOutputTokens: number;
  timeoutMs: number;
}

export interface AiProviderGenerateResult {
  provider: 'gemini' | 'local_curriculum_fallback';
  model: string;
  text: string;
  inputTokens: number;
  outputTokens: number;
}

export interface AiProviderAdapter {
  readonly name: 'gemini' | 'local_curriculum_fallback';
  isConfigured(): boolean;
  generate(params: AiProviderGenerateParams): Promise<AiProviderGenerateResult>;
}
