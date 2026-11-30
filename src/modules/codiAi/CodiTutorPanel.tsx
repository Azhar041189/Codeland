import React, { useEffect, useState } from 'react';
import {
  Bot,
  Code2,
  Compass,
  HelpCircle,
  Loader2,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getAgePolicy } from '../../core/permissions';
import { LearnerProfile } from '../../core/types';
import {
  askCodiTutor,
  ClientTutorMode,
  CodiTutorResponse,
  CodiUsageSnapshot,
  fetchCodiUsage,
} from './codiApiClient';

interface CodiTutorPanelProps {
  profile: LearnerProfile;
  isLightTheme: boolean;
}

const STARTER_PROMPTS_BY_AGE: Record<
  'young' | 'teen' | 'adult',
  Array<{ label: string; topic: string; prompt: string; mode: ClientTutorMode }>
> = {
  young: [
    {
      label: 'Why use loops?',
      topic: 'Loops & Patterns',
      prompt: 'Why is using a Repeat loop better than dragging the same Move block 10 times?',
      mode: 'explain',
    },
    {
      label: 'How do variables work?',
      topic: 'Variables',
      prompt: 'How does a score variable remember points in a game?',
      mode: 'explain',
    },
    {
      label: 'Hint for If/Else',
      topic: 'Conditionals',
      prompt: 'Give me a gentle hint on when to use If Wall -> Jump instead of Move.',
      mode: 'hint',
    },
  ],
  teen: [
    {
      label: 'Overfitting explained',
      topic: 'Machine Learning',
      prompt: 'Why can a model get 100% training accuracy yet perform poorly on unseen test data?',
      mode: 'explain',
    },
    {
      label: 'Python vs Java types',
      topic: 'Python & Java',
      prompt: 'What is the main difference between dynamic types in Python and static types in Java?',
      mode: 'explain',
    },
    {
      label: 'Hint on functions',
      topic: 'Python Functions',
      prompt: 'Give me a hint on how to structure a function that returns different labels based on a threshold.',
      mode: 'hint',
    },
  ],
  adult: [
    {
      label: 'Prompt injection defense',
      topic: 'AI Safety & Security',
      prompt: 'Why must an AI learning platform enforce authorization and safety policies server-side instead of trusting system prompts alone?',
      mode: 'explain',
    },
    {
      label: 'Bounded AI agents',
      topic: 'AI Agents',
      prompt: 'How should tool calling, schema validation, and step limits work together in a safe AI agent loop?',
      mode: 'explain',
    },
    {
      label: 'RAG evaluation basics',
      topic: 'Advanced AI Engineering',
      prompt: 'What are the key dimensions to evaluate when testing a Retrieval-Augmented Generation pipeline?',
      mode: 'explain',
    },
  ],
};

export const CodiTutorPanel: React.FC<CodiTutorPanelProps> = ({ profile, isLightTheme }) => {
  const policy = getAgePolicy(profile.ageBand);
  const canExplainCode =
    profile.ageBand === 'ages_11_14' ||
    profile.ageBand === 'ages_15_17' ||
    profile.ageBand === 'adult';

  const [mode, setMode] = useState<ClientTutorMode>('explain');
  const [topic, setTopic] = useState('Programming & AI Foundations');
  const [prompt, setPrompt] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ question: string; response: CodiTutorResponse }>>([]);
  const [usage, setUsage] = useState<CodiUsageSnapshot | null>(null);
  const [gatewayModel, setGatewayModel] = useState<string>('');

  useEffect(() => {
    let active = true;
    fetchCodiUsage(profile.id)
      .then((data) => {
        if (!active) return;
        setUsage(data.usage);
        setGatewayModel(`${data.gateway.activeProvider} (${data.gateway.model})`);
      })
      .catch(() => {
        // Non-fatal if server restarted
      });
    return () => {
      active = false;
    };
  }, [profile.id]);

  const starters =
    profile.ageBand === 'ages_7_10'
      ? STARTER_PROMPTS_BY_AGE.young
      : profile.ageBand === 'ages_11_14'
      ? STARTER_PROMPTS_BY_AGE.teen
      : STARTER_PROMPTS_BY_AGE.adult;

  const submitPrompt = async (override?: {
    mode: ClientTutorMode;
    topic: string;
    prompt: string;
  }) => {
    const useMode = override?.mode ?? mode;
    const useTopic = override?.topic ?? topic;
    const usePrompt = (override?.prompt ?? prompt).trim();
    if (!usePrompt || loading) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await askCodiTutor({
        profileId: profile.id,
        ageBand: profile.ageBand,
        mode: useMode,
        topic: useTopic,
        prompt: usePrompt,
        codeSnippet: useMode === 'explain_code' ? codeSnippet : undefined,
        language: useMode === 'explain_code' ? language : undefined,
      });
      setUsage(response.usage);
      setGatewayModel(`${response.provider} (${response.model})`);
      setHistory((prev) => [{ question: usePrompt, response }, ...prev].slice(0, 8));
      if (!override) setPrompt('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach CODI AI.');
    } finally {
      setLoading(false);
    }
  };

  const cardCls = isLightTheme
    ? 'rounded-2xl border border-slate-200 bg-white shadow-sm'
    : 'rounded-2xl border border-slate-800 bg-slate-900/90';
  const mutedCls = isLightTheme ? 'text-slate-600' : 'text-slate-400';

  return (
    <div className="space-y-5">
      {/* Header & Server-Side Policy Strip */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-sky-500">
            <Bot className="h-4 w-4" />
            <span>CODI AI · Server-Policy Enforced Socratic Tutor</span>
          </div>
          <h2 className="mt-0.5 font-display text-2xl font-bold">Ask CODI AI</h2>
          <p className={`text-xs sm:text-sm ${mutedCls} max-w-2xl`}>
            CODI explains concepts, gives progressive hints, and walks through code without dumping
            spoilers. Age-band permissions, PII scrubbing, and rate quotas are enforced server-side.
          </p>
        </div>

        <div className={`${cardCls} px-4 py-3 text-xs space-y-1 min-w-[230px]`}>
          <div className="flex items-center gap-1.5 font-bold text-emerald-500">
            <ShieldCheck className="h-4 w-4" />
            <span>Policy: {policy.aiMode}</span>
          </div>
          {usage && (
            <div className={`${mutedCls} tabular-nums`}>
              Hourly quota: <strong>{usage.requestsUsed}</strong> / {usage.requestsLimit} requests
            </div>
          )}
          {gatewayModel && (
            <div className={`text-[11px] font-mono ${mutedCls}`}>{gatewayModel}</div>
          )}
        </div>
      </div>

      {/* Mode Tabs + Composer */}
      <div className={`${cardCls} p-5 space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('explain')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                mode === 'explain'
                  ? 'bg-sky-500 text-slate-950'
                  : isLightTheme
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Explain Concept</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('hint')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                mode === 'hint'
                  ? 'bg-sky-500 text-slate-950'
                  : isLightTheme
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Progressive Hint</span>
            </button>
            {canExplainCode && (
              <button
                type="button"
                onClick={() => setMode('explain_code')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  mode === 'explain_code'
                    ? 'bg-sky-500 text-slate-950'
                    : isLightTheme
                    ? 'bg-slate-100 text-slate-700'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Explain My Code</span>
              </button>
            )}
          </div>

          {/* Starter Prompts */}
          <div className="flex flex-wrap gap-1.5">
            {starters.map((st) => (
              <button
                key={st.label}
                type="button"
                disabled={loading}
                onClick={() => {
                  setMode(st.mode);
                  setTopic(st.topic);
                  void submitPrompt(st);
                }}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  isLightTheme
                    ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-sky-500/50'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Code Snippet Input (only in explain_code mode for 11+) */}
        {mode === 'explain_code' && canExplainCode && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold">Paste code snippet for Socratic review</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={`rounded-lg border px-2 py-1 text-xs ${
                  isLightTheme
                    ? 'border-slate-300 bg-white text-slate-800'
                    : 'border-slate-700 bg-slate-950 text-slate-200'
                }`}
              >
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="typescript">JavaScript / TypeScript</option>
                <option value="html">HTML / CSS</option>
              </select>
            </div>
            <textarea
              rows={5}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              placeholder="def classify_distance(cm): ..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-emerald-300 focus:border-sky-400 focus:outline-none"
            />
          </div>
        )}

        {/* Question Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitPrompt();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={prompt}
            maxLength={1200}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              mode === 'hint'
                ? 'Describe where you are stuck and ask for a hint...'
                : mode === 'explain_code'
                ? 'What part of this code would you like explained?'
                : 'Ask a coding, robotics, or AI concept question...'
            }
            className={`flex-1 rounded-xl border px-4 py-2.5 text-sm focus:border-sky-400 focus:outline-none ${
              isLightTheme
                ? 'border-slate-300 bg-slate-50 text-slate-900'
                : 'border-slate-700 bg-slate-950 text-white placeholder:text-slate-500'
            }`}
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 disabled:opacity-40 hover:bg-sky-400 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>{loading ? 'Thinking...' : 'Ask CODI'}</span>
          </button>
        </form>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Socratic Response Feed */}
      <div className="space-y-4">
        {history.length === 0 ? (
          <div className={`${cardCls} p-6 text-center text-xs sm:text-sm ${mutedCls}`}>
            Pick a starter question above or ask your own question to receive a structured Socratic
            explanation, guiding question, and next practice step.
          </div>
        ) : (
          history.map((item) => (
            <article key={item.response.requestId} className={`${cardCls} p-5 space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-sky-500">You asked: {item.question}</span>
                <span className={`font-mono text-[11px] ${mutedCls}`}>
                  {item.response.provider === 'gemini'
                    ? `Gemini (${item.response.model})`
                    : 'Offline Curriculum Fallback'}
                </span>
              </div>

              <p className="text-sm leading-relaxed whitespace-pre-line">{item.response.reply}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
                  <div className="font-bold text-amber-500 mb-1 flex items-center gap-1">
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Guiding Question</span>
                  </div>
                  <p>{item.response.guidingQuestion}</p>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
                  <div className="font-bold text-emerald-500 mb-1 flex items-center gap-1">
                    <Compass className="h-3.5 w-3.5" />
                    <span>Recommended Next Step</span>
                  </div>
                  <p>{item.response.nextStep}</p>
                </div>
              </div>

              {item.response.piiRedacted && (
                <div className="text-[11px] text-amber-500">
                  Privacy notice: Personal contact details were automatically redacted before
                  processing.
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
};
