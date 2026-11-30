import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Blocks,
  Bot,
  CheckCircle2,
  Code2,
  Compass,
  Download,
  FlaskConical,
  GitBranch,
  Home,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { FEATURE_FLAGS } from '../../config/featureFlags';
import {
  CURRICULUM_NODES,
  CurriculumNode,
  getAdaptiveRecommendations,
  isNodeMastered,
  isNodeUnlocked,
} from '../../core/curriculum';
import {
  EXPERIENCE_CATALOG,
  getAgePolicy,
  getAllowedNavigation,
} from '../../core/permissions';
import { exportProfileDataJson } from '../../core/profileStore';
import { LearnerProfile, NavSectionId, PolicyAuditEvent } from '../../core/types';
import { WORLDS } from '../../data/worlds';
import { getTotalStars, getWorldCompletedCount } from '../../engine/storage';
import { WorldId } from '../../types/game';
import { ACADEMY_LESSONS } from '../codeAcademy/curriculumData';
import { ProgrammingAcademy } from '../codeAcademy/ProgrammingAcademy';
import { AI_ACADEMY_LEVELS, AiAcademyHub } from '../aiAcademy/AiAcademyHub';
import { CodiTutorPanel } from '../codiAi/CodiTutorPanel';
import { VISUAL_CHALLENGES } from '../visualStudio/visualEngine';
import { VisualProgrammingStudio } from '../visualStudio/VisualProgrammingStudio';
import { LessonModal } from './LessonModal';

interface ExperienceWorkspaceProps {
  profile: LearnerProfile;
  auditLog: PolicyAuditEvent[];
  onSubmitAssessment: (nodeId: string, score: number, total: number) => void;
  onCompleteSimulator: (exerciseId: string) => void;
  onCompleteVisualChallenge: (challengeId: string) => void;
  onPassCodingLesson: (lessonId: string) => void;
  onLaunch3DWorlds: (worldId?: WorldId) => void;
  onSwitchProfile: () => void;
}

const NAV_META: Record<NavSectionId, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  home: { label: 'Home', icon: Home },
  visual_studio: { label: 'Visual Studio', icon: Blocks },
  code_academy: { label: 'Code Academy', icon: Code2 },
  codi_ai: { label: 'CODI AI', icon: Bot },
  learn: { label: 'Curriculum Graph', icon: GitBranch },
  ai_lab: { label: 'AI Academy', icon: FlaskConical },
  worlds: { label: '3D Worlds', icon: Compass },
  achievements: { label: 'Mastery', icon: Award },
  governance: { label: 'Safety & Data', icon: ShieldCheck },
};

export const ExperienceWorkspace: React.FC<ExperienceWorkspaceProps> = ({
  profile,
  auditLog,
  onSubmitAssessment,
  onCompleteSimulator,
  onCompleteVisualChallenge,
  onPassCodingLesson,
  onLaunch3DWorlds,
  onSwitchProfile,
}) => {
  const policy = getAgePolicy(profile.ageBand);
  const experienceMeta = EXPERIENCE_CATALOG[profile.experienceId];
  const allowedNav = getAllowedNavigation(profile);
  const isYoungCreator = profile.experienceId === 'young_creators';

  const [activeTab, setActiveTab] = useState<NavSectionId>('home');
  const [selectedNode, setSelectedNode] = useState<CurriculumNode | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const recommendations = useMemo(() => getAdaptiveRecommendations(profile), [profile]);
  const totalStars = useMemo(() => getTotalStars(profile.adventureProgress), [profile.adventureProgress]);

  const masteredNodes = useMemo(
    () => CURRICULUM_NODES.filter((n) => isNodeMastered(n.id, profile)),
    [profile]
  );

  const handleDownloadExport = () => {
    const json = exportProfileDataJson(profile);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codeland-profile-${profile.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice('Profile JSON downloaded privately to your device.');
    setTimeout(() => setExportNotice(null), 4000);
  };

  // Distinct age-appropriate visual palette: bright welcoming studio for Ages 7-10, crisp dark engineering workspace for Ages 11+ & Adults
  const shellBg = isYoungCreator ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100';
  const cardCls = isYoungCreator
    ? 'rounded-2xl border border-slate-200 bg-white shadow-sm'
    : 'rounded-2xl border border-slate-800 bg-slate-900/85';
  const mutedText = isYoungCreator ? 'text-slate-600' : 'text-slate-400';

  return (
    <div className={`min-h-screen flex flex-col ${shellBg}`}>
      {/* Header */}
      <header
        className={`sticky top-0 z-30 border-b ${
          isYoungCreator ? 'border-slate-200 bg-white/95' : 'border-slate-800 bg-slate-950/95'
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl font-display text-base font-bold text-slate-950"
              style={{ backgroundColor: profile.avatarColor }}
            >
              {profile.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold">{profile.displayName}</span>
                <span
                  className="rounded-md px-2 py-0.5 text-[11px] font-bold text-slate-950"
                  style={{ backgroundColor: experienceMeta.accentHex }}
                >
                  {experienceMeta.title} · {policy.ageRangeLabel}
                </span>
              </div>
              <div className={`text-[11px] ${mutedText}`}>
                {masteredNodes.length}/{CURRICULUM_NODES.length} curriculum nodes · {totalStars} 3D
                stars
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onLaunch3DWorlds()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>3D Worlds</span>
            </button>
            <button
              type="button"
              onClick={onSwitchProfile}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                isYoungCreator
                  ? 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Switch Learner</span>
            </button>
          </div>
        </div>

        {/* Policy-Filtered Navigation Bar */}
        <nav className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 sm:px-6 pb-3">
          {allowedNav.map((tabId) => {
            const meta = NAV_META[tabId];
            const Icon = meta.icon;
            const active = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? isYoungCreator
                      ? 'bg-slate-900 text-white'
                      : 'bg-sky-500 text-slate-950'
                    : isYoungCreator
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* HOME TAB */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Overview KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className={`${cardCls} p-5`}>
                <div className={`text-xs font-semibold ${mutedText}`}>Prerequisite Mastery</div>
                <div className="mt-1.5 font-display text-3xl font-bold tabular-nums">
                  {masteredNodes.length} / {CURRICULUM_NODES.length}
                </div>
                <div className={`mt-1 text-xs ${mutedText}`}>
                  Complete lessons or linked 3D worlds to unlock next concepts
                </div>
              </div>

              <div className={`${cardCls} p-5`}>
                <div className={`text-xs font-semibold ${mutedText}`}>3D Adventure Stars</div>
                <div className="mt-1.5 flex items-center gap-2 font-display text-3xl font-bold tabular-nums">
                  <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
                  <span>{totalStars}</span>
                </div>
                <div className={`mt-1 text-xs ${mutedText}`}>
                  Shared seamlessly across visual, Python, and Java worlds
                </div>
              </div>

              <div className={`${cardCls} p-5`}>
                <div className={`text-xs font-semibold ${mutedText}`}>Active Policy Mode</div>
                <div className="mt-1.5 font-display text-xl font-bold">{policy.ageRangeLabel}</div>
                <div className={`mt-1 text-xs ${mutedText}`}>
                  AI Tutor Mode: <code className="font-mono">{policy.aiMode}</code>
                </div>
              </div>
            </div>

            {/* Adaptive Recommendations */}
            <section className={`${cardCls} p-6 space-y-4`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-sky-500">
                    <Sparkles className="h-4 w-4" />
                    <span>Adaptive Learning Engine</span>
                  </div>
                  <h2 className="mt-0.5 font-display text-xl font-bold">
                    Recommended Next Steps
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('learn')}
                  className="text-xs font-bold text-sky-500 hover:underline cursor-pointer"
                >
                  View Full Dependency Graph →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendations.map((rec) => {
                  const node = CURRICULUM_NODES.find((n) => n.id === rec.nodeId);
                  return (
                    <div
                      key={rec.nodeId}
                      className={`flex flex-col justify-between rounded-2xl border p-4 ${
                        isYoungCreator
                          ? 'border-slate-200 bg-slate-50'
                          : 'border-slate-800 bg-slate-950/70'
                      }`}
                    >
                      <div>
                        <h3 className="font-display text-base font-bold">{rec.title}</h3>
                        <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>
                          {rec.reason}
                        </p>
                      </div>
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => {
                            if (rec.actionType === 'practice_3d') {
                              onLaunch3DWorlds();
                            } else if (rec.actionType === 'try_ai_lab' && allowedNav.includes('ai_lab')) {
                              setActiveTab('ai_lab');
                            } else if (node) {
                              setSelectedNode(node);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 cursor-pointer"
                        >
                          <span>
                            {rec.actionType === 'try_ai_lab'
                              ? 'Open AI Lab'
                              : rec.actionType === 'practice_3d'
                              ? 'Open 3D Worlds'
                              : 'Start Lesson'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* CURRICULUM DEPENDENCY GRAPH TAB */}
        {activeTab === 'learn' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold">
                Prerequisite Curriculum Dependency Graph
              </h2>
              <p className={`text-xs sm:text-sm ${mutedText}`}>
                Concepts unlock through demonstrated mastery — pass a knowledge check or complete 3+
                missions in a linked 3D world to unlock downstream stages.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CURRICULUM_NODES.map((node) => {
                const mastered = isNodeMastered(node.id, profile);
                const unlocked = isNodeUnlocked(node.id, profile);
                const assessment = profile.assessments[node.id];

                return (
                  <div
                    key={node.id}
                    className={`${cardCls} p-5 flex flex-col justify-between transition-opacity ${
                      unlocked ? 'opacity-100' : 'opacity-65'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold uppercase tracking-wider ${mutedText}`}>
                          Stage {node.order} · {node.difficulty}
                        </span>
                        {mastered ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-500">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
                          </span>
                        ) : unlocked ? (
                          <span className="rounded-lg bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-500">
                            Unlocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-500/15 px-2.5 py-1 text-xs font-bold text-slate-400">
                            <Lock className="h-3.5 w-3.5" /> Locked
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-lg font-bold">{node.title}</h3>
                      <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>{node.summary}</p>

                      {node.prerequisites.length > 0 && (
                        <div className={`mt-3 text-[11px] ${mutedText}`}>
                          <strong>Prerequisites:</strong>{' '}
                          {node.prerequisites
                            .map((pid) => CURRICULUM_NODES.find((c) => c.id === pid)?.shortTitle ?? pid)
                            .join(', ')}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/30 flex items-center justify-between gap-2">
                      <span className={`text-xs ${mutedText}`}>
                        {assessment
                          ? `Best check: ${assessment.bestScore}/${assessment.totalQuestions}`
                          : `~${node.estimatedMinutes} min`}
                      </span>
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => setSelectedNode(node)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 hover:bg-sky-400 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{mastered ? 'Review Lesson' : 'Open Lesson'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* VISUAL PROGRAMMING STUDIO TAB */}
        {activeTab === 'visual_studio' && allowedNav.includes('visual_studio') && (
          <VisualProgrammingStudio
            completedIds={profile.visualStudioCompletions}
            isLightTheme={isYoungCreator}
            onCompleteChallenge={onCompleteVisualChallenge}
          />
        )}

        {/* PROGRAMMING ACADEMY TAB */}
        {activeTab === 'code_academy' && allowedNav.includes('code_academy') && (
          <ProgrammingAcademy
            completedIds={profile.codingChallengesCompleted}
            isLightTheme={isYoungCreator}
            onPassLesson={onPassCodingLesson}
          />
        )}

        {/* CODI AI TUTOR TAB */}
        {activeTab === 'codi_ai' && allowedNav.includes('codi_ai') && (
          <CodiTutorPanel profile={profile} isLightTheme={isYoungCreator} />
        )}

        {/* AI ACADEMY TAB (Levels 1-6, age-gated) */}
        {activeTab === 'ai_lab' && allowedNav.includes('ai_lab') && (
          <AiAcademyHub profile={profile} onCompleteLab={onCompleteSimulator} />
        )}

        {/* 3D WORLDS BRIDGE TAB */}
        {activeTab === 'worlds' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  3D Coding Adventure Worlds (7 Worlds · 70 Missions)
                </h2>
                <p className={`text-xs sm:text-sm ${mutedText}`}>
                  Practice sequencing, loops, conditionals, Python City, and Java Castle inside the
                  interactive 3D Three.js stage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLaunch3DWorlds()}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
              >
                <Compass className="h-4 w-4" />
                <span>Open Full 3D Map</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {WORLDS.map((w) => {
                const done = getWorldCompletedCount(profile.adventureProgress, w.id);
                return (
                  <div key={w.id} className={`${cardCls} p-5 flex flex-col justify-between`}>
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: w.accentHex }}
                        />
                        <span className={`text-xs font-semibold tabular-nums ${mutedText}`}>
                          {done}/10 missions
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold">{w.name.en}</h3>
                      <p className={`mt-1 text-xs ${mutedText}`}>{w.subtitle.en}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onLaunch3DWorlds(w.id)}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700/40 bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-700 cursor-pointer"
                    >
                      <span>Launch {w.name.en}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ACHIEVEMENTS & MASTERY TAB */}
        {activeTab === 'achievements' && (
          <section className={`${cardCls} p-6 space-y-5`}>
            <div>
              <h2 className="font-display text-2xl font-bold">Demonstrated Skills & Mastery</h2>
              <p className={`text-xs sm:text-sm ${mutedText}`}>
                Measured transparently from completed assessments, interactive simulations, and 3D
                missions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-2xl border border-slate-700/30 p-4">
                <div className={`text-xs ${mutedText}`}>Curriculum Nodes</div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums">
                  {masteredNodes.length} / {CURRICULUM_NODES.length}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-700/30 p-4">
                <div className={`text-xs ${mutedText}`}>Visual Studio</div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums">
                  {profile.visualStudioCompletions.length} / {VISUAL_CHALLENGES.length}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-700/30 p-4">
                <div className={`text-xs ${mutedText}`}>Academy Labs</div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums">
                  {profile.codingChallengesCompleted.length} / {ACADEMY_LESSONS.length}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-700/30 p-4">
                <div className={`text-xs ${mutedText}`}>3D Hero Badges</div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums">
                  {profile.adventureProgress.badgesUnlocked.length} / 10
                </div>
              </div>
              <div className="rounded-2xl border border-slate-700/30 p-4">
                <div className={`text-xs ${mutedText}`}>AI Academy Labs</div>
                <div className="mt-1 font-display text-2xl font-bold tabular-nums">
                  {profile.simulatorExercisesCompleted.length} / {AI_ACADEMY_LEVELS.length}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SAFETY, PRIVACY & GOVERNANCE TAB */}
        {activeTab === 'governance' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className={`${cardCls} p-6 space-y-4`}>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <h2 className="font-display text-lg font-bold">
                  Active Child Safety & Policy Enforcement
                </h2>
              </div>
              <p className={`text-xs ${mutedText}`}>
                Policies enforced automatically for <strong>{policy.ageRangeLabel}</strong>:
              </p>

              <dl className="divide-y divide-slate-800/30 text-xs">
                {[
                  ['Open Chatbot', policy.allowOpenChat ? 'Permitted (Phase 3+)' : 'Blocked'],
                  ['Arbitrary Server Code Execution', 'Always Blocked (Isolated sandboxes only)'],
                  ['Public Profile / Sharing', policy.allowPublicSharing ? 'Opt-in Only' : 'Blocked'],
                  ['External AI Tools', policy.allowExternalTools ? 'Controlled (Phase 5+)' : 'Blocked'],
                  ['Parental Consent Recorded', profile.parentConsentGranted ? 'Yes (Local)' : 'Not Required (Adult)'],
                  ['AI Tutor Policy Mode', policy.aiMode],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between py-2.5 gap-4">
                    <dt className={mutedText}>{label}</dt>
                    <dd className="font-mono font-semibold">{val}</dd>
                  </div>
                ))}
              </dl>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadExport}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export My Data (JSON)</span>
                </button>
                {exportNotice && (
                  <span className="text-xs font-semibold text-emerald-500">{exportNotice}</span>
                )}
              </div>
            </section>

            <section className={`${cardCls} p-6 space-y-4`}>
              <h2 className="font-display text-lg font-bold">Platform Feature Rollout Flags</h2>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {Object.values(FEATURE_FLAGS).map((flag) => (
                  <div
                    key={flag.key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/30 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold">{flag.key}</div>
                      <div className={`text-[11px] ${mutedText}`}>{flag.description}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        flag.enabled
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-slate-500/15 text-slate-400'
                      }`}
                    >
                      {flag.enabled ? `Active (${flag.phase})` : flag.phase}
                    </span>
                  </div>
                ))}
              </div>

              {auditLog.length > 0 && (
                <div className="pt-3 border-t border-slate-800/30">
                  <div className={`text-xs font-bold mb-1.5 ${mutedText}`}>Recent Local Audit Log</div>
                  <ul className="space-y-1 text-[11px]">
                    {auditLog.slice(0, 4).map((ev) => (
                      <li key={ev.id} className={mutedText}>
                        <code className="font-mono text-sky-500">{ev.action}</code> — {ev.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Lesson & Assessment Modal */}
      {selectedNode && (
        <LessonModal
          node={selectedNode}
          alreadyMastered={isNodeMastered(selectedNode.id, profile)}
          onSubmitAssessment={(score, total) =>
            onSubmitAssessment(selectedNode.id, score, total)
          }
          onLaunch3DWorld={(worldId) => {
            setSelectedNode(null);
            onLaunch3DWorlds(worldId);
          }}
          onClose={() => setSelectedNode(null)}
        />
      )}
    </div>
  );
};
