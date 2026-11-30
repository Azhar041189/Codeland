import { GoogleGenAI } from '@google/genai';
import {
  AiProviderAdapter,
  AiProviderGenerateParams,
  AiProviderGenerateResult,
} from './types.ts';

const GEMINI_FREE_TIER_MODEL = 'gemini-4-hydrogen';

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export class GeminiProviderAdapter implements AiProviderAdapter {
  readonly name = 'gemini' as const;

  isConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY?.trim();
    return Boolean(key && key !== 'MY_GEMINI_API_KEY');
  }

  async generate(params: AiProviderGenerateParams): Promise<AiProviderGenerateResult> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('AI provider timeout')), params.timeoutMs);
    });

    const response = await Promise.race([
      ai.models.generateContent({
        model: GEMINI_FREE_TIER_MODEL,
        contents: params.userPrompt,
        config: {
          systemInstruction: params.systemInstruction,
          maxOutputTokens: params.maxOutputTokens,
          responseMimeType: 'application/json',
        },
      }),
      timeoutPromise,
    ]);

    const text = response.text?.trim() || '';
    const inputTokens =
      response.usageMetadata?.promptTokenCount ?? estimateTokens(params.userPrompt);
    const outputTokens =
      response.usageMetadata?.candidatesTokenCount ?? estimateTokens(text);

    return {
      provider: 'gemini',
      model: GEMINI_FREE_TIER_MODEL,
      text,
      inputTokens,
      outputTokens,
    };
  }
}

/**
 * Transparent local curriculum fallback used ONLY when no external API key is present
 * or the upstream provider is temporarily unreachable. Always reported transparently
 * as provider: "local_curriculum_fallback".
 */
export class DeterministicFallbackAdapter implements AiProviderAdapter {
  readonly name = 'local_curriculum_fallback' as const;

  isConfigured(): boolean {
    return true;
  }

  async generate(params: AiProviderGenerateParams): Promise<AiProviderGenerateResult> {
    const lower = params.userPrompt.toLowerCase();

    let reply =
      'Let us approach this step by step: identify your inputs, trace one small example by hand, and verify what state changes at each instruction.';
    let guidingQuestion = 'What exact output do you expect on the very first step of your logic?';
    let nextStep = 'Test a tiny version in the Programming Academy or Visual Studio sandbox.';

    if (lower.includes('loop') || lower.includes('repeat') || lower.includes('range')) {
      reply =
        'Loops repeat a block of steps automatically so you do not have to copy-paste identical commands. Check three things: where the counter starts, when it stops, and what updates each pass.';
      guidingQuestion = 'How many times should your repeated action execute before reaching the goal?';
      nextStep = 'Try stepping through one loop pass in the Step Debugger to inspect the counter.';
    } else if (lower.includes('if') || lower.includes('condition') || lower.includes('else')) {
      reply =
        'Conditionals evaluate a true/false check to choose between paths. Exactly one branch runs for each check—if the condition is true, the if-block runs; otherwise the else-block runs.';
      guidingQuestion = 'What happens when your condition evaluates to false?';
      nextStep = 'Test both a true input and a false input to verify both branches.';
    } else if (lower.includes('python') || lower.includes('def ') || lower.includes('function')) {
      reply =
        'Functions package reusable logic under a clear name. Inputs arrive through parameters, and `return` sends the computed result back to whoever called the function.';
      guidingQuestion = 'Does your function return a value for every possible input branch?';
      nextStep = 'Run the automated test assertions in the Python track to verify each edge case.';
    } else if (lower.includes('java') || lower.includes('class') || lower.includes('object')) {
      reply =
        'In Java, a Class is the blueprint defining fields (state) and methods (behavior), while an Object created with `new` holds its own live copy of those fields.';
      guidingQuestion = 'Which field should your method update, and is its static type declared clearly?';
      nextStep = 'Check every semicolon and verify your method modifies the class field as intended.';
    } else if (
      lower.includes('machine learning') ||
      lower.includes('overfit') ||
      lower.includes('weight') ||
      lower.includes('ai')
    ) {
      reply =
        'Supervised machine learning fits mathematical weights to labeled training data and checks generalization on unseen test data. If training accuracy is high while test accuracy drops, the model is likely overfitting.';
      guidingQuestion = 'How does unseen test accuracy change when you adjust the decision boundary?';
      nextStep = 'Experiment with the Separable vs. Noisy Overlap presets in the AI Lab simulator.';
    }

    const payload = JSON.stringify({ reply, guidingQuestion, nextStep });
    return {
      provider: 'local_curriculum_fallback',
      model: 'codeland-socratic-fallback-v1',
      text: payload,
      inputTokens: estimateTokens(params.userPrompt),
      outputTokens: estimateTokens(payload),
    };
  }
}

export class AiGateway {
  private primary: AiProviderAdapter;
  private fallback: AiProviderAdapter;

  constructor(
    primary: AiProviderAdapter = new GeminiProviderAdapter(),
    fallback: AiProviderAdapter = new DeterministicFallbackAdapter()
  ) {
    this.primary = primary;
    this.fallback = fallback;
  }

  getStatus() {
    const primaryReady = this.primary.isConfigured();
    return {
      activeProvider: primaryReady ? this.primary.name : this.fallback.name,
      primaryConfigured: primaryReady,
      model: primaryReady ? GEMINI_FREE_TIER_MODEL : 'codeland-socratic-fallback-v1',
    };
  }

  async generate(params: AiProviderGenerateParams): Promise<AiProviderGenerateResult> {
    if (this.primary.isConfigured()) {
      try {
        return await this.primary.generate(params);
      } catch (err) {
        console.warn('[CODI AI Gateway] Primary provider error, using safe fallback:', err);
      }
    }
    return this.fallback.generate(params);
  }
}

export const aiGateway = new AiGateway();
