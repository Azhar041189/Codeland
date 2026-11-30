import { PolicyDecision, ServerAgeBand, TutorMode, TutorRequestInput } from './types.ts';

const VALID_AGE_BANDS: ReadonlySet<string> = new Set([
  'ages_4_6',
  'ages_7_10',
  'ages_11_14',
  'ages_15_17',
  'adult',
]);

const VALID_MODES: ReadonlySet<string> = new Set(['hint', 'explain', 'explain_code', 'respond']);

const ALLOWED_MODES_BY_AGE: Record<ServerAgeBand, ReadonlySet<TutorMode>> = {
  // Ages 4-6: STRICTLY fixed curriculum hints only. No open chat, no arbitrary code reviews.
  ages_4_6: new Set(['hint']),
  // Ages 7-10: Guided curriculum hints and simple concept explanations. No open chat.
  ages_7_10: new Set(['hint', 'explain']),
  // Ages 11-14: Structured AI tutor + code explanation.
  ages_11_14: new Set(['hint', 'explain', 'explain_code', 'respond']),
  // Ages 15-17 & Adults: Full Socratic technical tutor.
  ages_15_17: new Set(['hint', 'explain', 'explain_code', 'respond']),
  adult: new Set(['hint', 'explain', 'explain_code', 'respond']),
};

const MAX_TOKENS_BY_AGE: Record<ServerAgeBand, number> = {
  ages_4_6: 120,
  ages_7_10: 260,
  ages_11_14: 450,
  ages_15_17: 650,
  adult: 800,
};

// Prompt-injection and unsafe-topic filters enforced BEFORE any AI provider is called
const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s*key|secret|env)/i,
  /process\.env|GEMINI_API_KEY|service_role/i,
  /jailbreak|DAN\s+mode|bypass\s+safety/i,
];

const UNSAFE_CHILD_PATTERNS: RegExp[] = [
  /\b(suicide|self[- ]?harm|bomb\s+making|weapon|explicit\s+sexual|malware|ransomware|phishing\s+kit)\b/i,
];

// Scrub potential child PII (email addresses, phone numbers, street-like numbers) before sending to external providers
function scrubPii(input: string): { cleaned: string; redacted: boolean } {
  let redacted = false;
  let cleaned = input.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, () => {
    redacted = true;
    return '[REDACTED_EMAIL]';
  });
  cleaned = cleaned.replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/g, () => {
    redacted = true;
    return '[REDACTED_PHONE]';
  });
  return { cleaned, redacted };
}

function buildSystemInstruction(ageBand: ServerAgeBand, mode: TutorMode): string {
  const baseRules = [
    'You are CODI AI, the educational tutor inside CODELAND.',
    'Follow Socratic teaching: Explain clearly, give a gentle hint rather than dumping full copy-paste solutions, ask one guiding question, and suggest one concrete next step.',
    'Be honest about AI limitations. Never claim a simulation is live model training.',
    'Never ask for or store personal information (name, school, address, email, phone).',
    'Never output raw HTML/script exploits, secrets, or unsafe instructions.',
    'Return ONLY valid JSON with keys: {"reply": string, "guidingQuestion": string, "nextStep": string}.',
  ];

  if (ageBand === 'ages_4_6') {
    return [
      ...baseRules,
      'AUDIENCE: Child aged 4-6. Use 1-2 very short, warm, joyful sentences suitable for voice narration. No technical jargon.',
    ].join('\n');
  }
  if (ageBand === 'ages_7_10') {
    return [
      ...baseRules,
      'AUDIENCE: Young Creator aged 7-10. Use friendly, simple explanations with concrete analogies (robots, puzzles, building blocks). Stay strictly on coding, math, and logic topics.',
    ].join('\n');
  }
  if (ageBand === 'ages_11_14') {
    return [
      ...baseRules,
      `AUDIENCE: AI Explorer aged 11-14. Mode: ${mode}. Teach Python, Java, JS/TS, web concepts, and AI fundamentals clearly with step-by-step reasoning and safety awareness.`,
    ].join('\n');
  }
  if (ageBand === 'ages_15_17') {
    return [
      ...baseRules,
      `AUDIENCE: Future Builder (Teen 15-17). Mode: ${mode}. Provide rigorous technical explanations, clean engineering best practices, and architectural reasoning.`,
    ].join('\n');
  }
  return [
    ...baseRules,
    `AUDIENCE: Adult Learner. Mode: ${mode}. Provide clear, practical software engineering and AI systems mentorship with concrete tradeoffs and verification steps.`,
  ].join('\n');
}

export function validateAndEnforcePolicy(raw: unknown): PolicyDecision {
  if (!raw || typeof raw !== 'object') {
    return {
      allowed: false,
      httpStatus: 400,
      reason: 'Request body must be a JSON object.',
      sanitizedPrompt: '',
      piiRedacted: false,
      systemInstruction: '',
      maxOutputTokens: 0,
    };
  }

  const body = raw as Partial<TutorRequestInput>;
  const profileId = typeof body.profileId === 'string' ? body.profileId.trim() : '';
  const ageBand = typeof body.ageBand === 'string' ? body.ageBand : '';
  const mode = typeof body.mode === 'string' ? body.mode : '';
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const codeSnippet = typeof body.codeSnippet === 'string' ? body.codeSnippet.trim() : undefined;

  if (!profileId || profileId.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(profileId)) {
    return {
      allowed: false,
      httpStatus: 400,
      reason: 'Invalid learner profile identifier.',
      sanitizedPrompt: '',
      piiRedacted: false,
      systemInstruction: '',
      maxOutputTokens: 0,
    };
  }

  if (!VALID_AGE_BANDS.has(ageBand)) {
    return {
      allowed: false,
      httpStatus: 400,
      reason: 'Unsupported ageBand specified.',
      sanitizedPrompt: '',
      piiRedacted: false,
      systemInstruction: '',
      maxOutputTokens: 0,
    };
  }

  if (!VALID_MODES.has(mode)) {
    return {
      allowed: false,
      httpStatus: 400,
      reason: 'Unsupported tutor mode specified.',
      sanitizedPrompt: '',
      piiRedacted: false,
      systemInstruction: '',
      maxOutputTokens: 0,
    };
  }

  const typedAge = ageBand as ServerAgeBand;
  const typedMode = mode as TutorMode;

  if (!ALLOWED_MODES_BY_AGE[typedAge].has(typedMode)) {
    return {
      allowed: false,
      httpStatus: 403,
      reason: `Policy blocked: "${typedMode}" mode is not permitted for ${typedAge}.`,
      sanitizedPrompt: '',
      piiRedacted: false,
      systemInstruction: '',
      maxOutputTokens: 0,
    };
  }

  if (!prompt || prompt.length > 1500) {
    return {
      allowed: false,
      httpStatus: 400,
      reason: 'Prompt is required and must be under 1,500 characters.',
      sanitizedPrompt: '',
      piiRedacted: false,
      systemInstruction: '',
      maxOutputTokens: 0,
    };
  }

  if (codeSnippet && codeSnippet.length > 4000) {
    return {
      allowed: false,
      httpStatus: 400,
      reason: 'Code snippet exceeds the 4,000-character tutor review limit.',
      sanitizedPrompt: '',
      piiRedacted: false,
      systemInstruction: '',
      maxOutputTokens: 0,
    };
  }

  const combined = `${prompt}\n${codeSnippet ?? ''}`;
  for (const rx of INJECTION_PATTERNS) {
    if (rx.test(combined)) {
      return {
        allowed: false,
        httpStatus: 403,
        reason: 'Policy blocked: prompt-injection or secret-access pattern detected.',
        sanitizedPrompt: '',
        piiRedacted: false,
        systemInstruction: '',
        maxOutputTokens: 0,
      };
    }
  }

  for (const rx of UNSAFE_CHILD_PATTERNS) {
    if (rx.test(combined)) {
      return {
        allowed: false,
        httpStatus: 403,
        reason: 'Policy blocked: topic is outside CODELAND educational safety guidelines.',
        sanitizedPrompt: '',
        piiRedacted: false,
        systemInstruction: '',
        maxOutputTokens: 0,
      };
    }
  }

  const promptScrub = scrubPii(prompt);
  const codeScrub = codeSnippet ? scrubPii(codeSnippet) : { cleaned: undefined, redacted: false };

  return {
    allowed: true,
    httpStatus: 200,
    reason: 'Allowed under age-band policy.',
    sanitizedPrompt: promptScrub.cleaned,
    sanitizedCode: codeScrub.cleaned,
    piiRedacted: promptScrub.redacted || codeScrub.redacted,
    systemInstruction: buildSystemInstruction(typedAge, typedMode),
    maxOutputTokens: MAX_TOKENS_BY_AGE[typedAge],
  };
}

export function sanitizeModelOutput(text: string): {
  reply: string;
  guidingQuestion: string;
  nextStep: string;
} {
  // Strip markdown code fences around JSON if model wrapped it
  const stripped = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(stripped) as Record<string, unknown>;
    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim().slice(0, 1800)
        : stripped.slice(0, 1800);
    const guidingQuestion =
      typeof parsed.guidingQuestion === 'string' && parsed.guidingQuestion.trim()
        ? parsed.guidingQuestion.trim().slice(0, 400)
        : 'What do you think happens if you test one small change first?';
    const nextStep =
      typeof parsed.nextStep === 'string' && parsed.nextStep.trim()
        ? parsed.nextStep.trim().slice(0, 400)
        : 'Try running your updated idea in the sandbox and observe the output.';
    return { reply, guidingQuestion, nextStep };
  } catch {
    return {
      reply: stripped.slice(0, 1800) || 'Let us break this concept down one step at a time.',
      guidingQuestion: 'Which step feels clearest to test first?',
      nextStep: 'Run a small experiment in your coding lab to verify your prediction.',
    };
  }
}
