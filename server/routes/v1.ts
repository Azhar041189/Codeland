import crypto from 'node:crypto';
import express, { Request, Response } from 'express';
import { aiGateway } from '../ai/gateway.ts';
import { sanitizeModelOutput, validateAndEnforcePolicy } from '../ai/safetyPolicy.ts';
import { ServerAgeBand, TutorMode, TutorResponsePayload } from '../ai/types.ts';
import { usageTracker } from '../ai/usageTracker.ts';

export const v1Router = express.Router();

function getRequestId(req: Request): string {
  const existing = req.headers['x-request-id'];
  if (typeof existing === 'string' && existing.length <= 64) return existing;
  return `req_${crypto.randomBytes(6).toString('hex')}`;
}

async function handleTutorEndpoint(
  req: Request,
  res: Response,
  forcedMode?: TutorMode
): Promise<void> {
  const requestId = getRequestId(req);
  res.setHeader('x-request-id', requestId);

  const payload =
    req.body && typeof req.body === 'object'
      ? { ...req.body, ...(forcedMode ? { mode: forcedMode } : {}) }
      : {};

  const decision = validateAndEnforcePolicy(payload);
  if (!decision.allowed) {
    res.status(decision.httpStatus).json({
      requestId,
      error: decision.reason,
      policyEnforced: true,
    });
    return;
  }

  const profileId = String((payload as Record<string, unknown>).profileId).trim();
  const ageBand = String((payload as Record<string, unknown>).ageBand) as ServerAgeBand;
  const mode = String((payload as Record<string, unknown>).mode) as TutorMode;
  const topic =
    typeof (payload as Record<string, unknown>).topic === 'string'
      ? String((payload as Record<string, unknown>).topic).slice(0, 120)
      : 'General Computer Science';
  const language =
    typeof (payload as Record<string, unknown>).language === 'string'
      ? String((payload as Record<string, unknown>).language).slice(0, 32)
      : undefined;

  const quota = usageTracker.checkQuota(profileId);
  if (!quota.allowed) {
    res.status(429).json({
      requestId,
      error: 'Hourly AI tutor quota reached for this learner profile. Try again later or keep practicing in the sandbox.',
      usage: quota.snapshot,
    });
    return;
  }

  const userPromptParts = [
    `Topic: ${topic}`,
    `Mode: ${mode}`,
    `Question: ${decision.sanitizedPrompt}`,
  ];
  if (decision.sanitizedCode) {
    userPromptParts.push(
      `Learner Code (${language || 'code'}):\n\`\`\`\n${decision.sanitizedCode}\n\`\`\``
    );
  }

  try {
    const gen = await aiGateway.generate({
      systemInstruction: decision.systemInstruction,
      userPrompt: userPromptParts.join('\n\n'),
      maxOutputTokens: decision.maxOutputTokens,
      timeoutMs: 12000,
    });

    const structured = sanitizeModelOutput(gen.text);
    const updatedUsage = usageTracker.recordUsage(
      profileId,
      gen.inputTokens,
      gen.outputTokens,
      gen.provider
    );

    const responseBody: TutorResponsePayload = {
      requestId,
      provider: gen.provider,
      model: gen.model,
      ageBand,
      mode,
      reply: structured.reply,
      guidingQuestion: structured.guidingQuestion,
      nextStep: structured.nextStep,
      piiRedacted: decision.piiRedacted,
      usage: updatedUsage,
    };

    res.status(200).json(responseBody);
  } catch {
    res.status(503).json({
      requestId,
      error: 'CODI AI is temporarily busy. Please try again in a moment.',
    });
  }
}

v1Router.get('/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    apiVersion: 'v1',
    gateway: aiGateway.getStatus(),
  });
});

v1Router.get('/ai/usage/:profileId', (req: Request, res: Response) => {
  const profileId = String(req.params.profileId || '').trim();
  if (!profileId || profileId.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(profileId)) {
    res.status(400).json({ error: 'Invalid profileId' });
    return;
  }
  const quota = usageTracker.checkQuota(profileId);
  res.json({
    profileId,
    gateway: aiGateway.getStatus(),
    usage: quota.snapshot,
  });
});

v1Router.post('/ai/tutor/respond', (req: Request, res: Response) => {
  void handleTutorEndpoint(req, res);
});

v1Router.post('/ai/tutor/hint', (req: Request, res: Response) => {
  void handleTutorEndpoint(req, res, 'hint');
});

v1Router.post('/ai/tutor/explain-code', (req: Request, res: Response) => {
  void handleTutorEndpoint(req, res, 'explain_code');
});
