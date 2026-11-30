export interface UsageSnapshot {
  requestsUsed: number;
  requestsLimit: number;
  tokensUsedSession: number;
  estimatedCostUsd: number;
}

interface ProfileUsageBucket {
  windowStartedAt: number;
  requestsInWindow: number;
  tokensUsedSession: number;
  estimatedCostUsd: number;
}

const WINDOW_MS = 60 * 60 * 1000; // 1-hour sliding window
const DEFAULT_HOURLY_LIMIT = 25;

// Conservative estimated cost reference per 1M tokens for budgeting visibility
const EST_INPUT_COST_PER_M = 0.1;
const EST_OUTPUT_COST_PER_M = 0.4;

export class AiUsageTracker {
  private buckets = new Map<string, ProfileUsageBucket>();
  private hourlyLimit: number;

  constructor(hourlyLimit = DEFAULT_HOURLY_LIMIT) {
    this.hourlyLimit = hourlyLimit;
  }

  private getOrCreate(profileId: string, now = Date.now()): ProfileUsageBucket {
    const existing = this.buckets.get(profileId);
    if (!existing) {
      const fresh: ProfileUsageBucket = {
        windowStartedAt: now,
        requestsInWindow: 0,
        tokensUsedSession: 0,
        estimatedCostUsd: 0,
      };
      this.buckets.set(profileId, fresh);
      return fresh;
    }
    if (now - existing.windowStartedAt >= WINDOW_MS) {
      existing.windowStartedAt = now;
      existing.requestsInWindow = 0;
    }
    return existing;
  }

  checkQuota(profileId: string, now = Date.now()): { allowed: boolean; snapshot: UsageSnapshot } {
    const bucket = this.getOrCreate(profileId, now);
    return {
      allowed: bucket.requestsInWindow < this.hourlyLimit,
      snapshot: {
        requestsUsed: bucket.requestsInWindow,
        requestsLimit: this.hourlyLimit,
        tokensUsedSession: bucket.tokensUsedSession,
        estimatedCostUsd: +bucket.estimatedCostUsd.toFixed(6),
      },
    };
  }

  recordUsage(
    profileId: string,
    inputTokens: number,
    outputTokens: number,
    provider: 'gemini' | 'local_curriculum_fallback',
    now = Date.now()
  ): UsageSnapshot {
    const bucket = this.getOrCreate(profileId, now);
    bucket.requestsInWindow += 1;
    bucket.tokensUsedSession += inputTokens + outputTokens;
    if (provider === 'gemini') {
      const deltaCost =
        (inputTokens / 1_000_000) * EST_INPUT_COST_PER_M +
        (outputTokens / 1_000_000) * EST_OUTPUT_COST_PER_M;
      bucket.estimatedCostUsd += deltaCost;
    }
    return {
      requestsUsed: bucket.requestsInWindow,
      requestsLimit: this.hourlyLimit,
      tokensUsedSession: bucket.tokensUsedSession,
      estimatedCostUsd: +bucket.estimatedCostUsd.toFixed(6),
    };
  }
}

export const usageTracker = new AiUsageTracker();
