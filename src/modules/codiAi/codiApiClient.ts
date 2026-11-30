import { AgeBand } from '../../core/types';

export type ClientTutorMode = 'hint' | 'explain' | 'explain_code' | 'respond';

export interface CodiUsageSnapshot {
  requestsUsed: number;
  requestsLimit: number;
  tokensUsedSession: number;
  estimatedCostUsd: number;
}

export interface CodiTutorResponse {
  requestId: string;
  provider: 'gemini' | 'local_curriculum_fallback';
  model: string;
  ageBand: AgeBand;
  mode: ClientTutorMode;
  reply: string;
  guidingQuestion: string;
  nextStep: string;
  piiRedacted: boolean;
  usage: CodiUsageSnapshot;
}

export interface CodiUsageResponse {
  profileId: string;
  gateway: {
    activeProvider: 'gemini' | 'local_curriculum_fallback';
    primaryConfigured: boolean;
    model: string;
  };
  usage: CodiUsageSnapshot;
}

export async function fetchCodiUsage(profileId: string): Promise<CodiUsageResponse> {
  const res = await fetch(`/api/v1/ai/usage/${encodeURIComponent(profileId)}`);
  if (!res.ok) {
    throw new Error('Could not fetch CODI AI quota status.');
  }
  return (await res.json()) as CodiUsageResponse;
}

export async function askCodiTutor(params: {
  profileId: string;
  ageBand: AgeBand;
  mode: ClientTutorMode;
  topic: string;
  prompt: string;
  codeSnippet?: string;
  language?: string;
}): Promise<CodiTutorResponse> {
  const endpoint =
    params.mode === 'hint'
      ? '/api/v1/ai/tutor/hint'
      : params.mode === 'explain_code'
      ? '/api/v1/ai/tutor/explain-code'
      : '/api/v1/ai/tutor/respond';

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = (await res.json()) as CodiTutorResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'CODI AI request could not be completed.');
  }
  return data;
}
