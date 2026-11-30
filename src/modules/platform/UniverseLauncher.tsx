import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Cpu,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { isNodeMastered, CURRICULUM_NODES } from '../../core/curriculum';
import { AGE_POLICIES, EXPERIENCE_CATALOG, getAgePolicy } from '../../core/permissions';
import { AgeBand, ExperienceId, LearnerProfile } from '../../core/types';
import { getTotalStars } from '../../engine/storage';

interface UniverseLauncherProps {
  profiles: LearnerProfile[];
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (params: {
    displayName: string;
    ageBand: AgeBand;
    parentConsentGranted: boolean;
  }) => void;
  onDeleteProfile: (profileId: string) => void;
  onQuickLaunch3D: () => void;
}

const EXPERIENCE_ORDER: ExperienceId[] = [
  'little_explorers',
  'young_creators',
  'ai_explorers',
  'future_builders',
];

const AGE_BAND_OPTIONS: Array<{ value: AgeBand; label: string; hint: string }> = [
  { value: 'ages_4_6', label: 'Ages 4–6 · Little Explorers', hint: 'Voice-first 3D adventure game' },
  { value: 'ages_7_10', label: 'Ages 7–10 · Young Creators', hint: 'Visual blocks → starter Python' },
  { value: 'ages_11_14', label: 'Ages 11–14 · AI Explorers', hint: 'Python, Java & AI Foundations Lab' },
  { value: 'ages_15_17', label: 'Ages 15–17 · Future Builders (Teen)', hint: 'Full engineering & AI systems' },
  { value: 'adult', label: 'Ages 18+ · Future Builders (Adult)', hint: 'Self-paced engineering & AI workspace' },
];

export const UniverseLauncher: React.FC<UniverseLauncherProps> = ({
  profiles,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onQuickLaunch3D,
}) => {
  const [showCreator, setShowCreator] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftAgeBand, setDraftAgeBand] = useState<AgeBand>('ages_7_10');
  const [consentChecked, setConsentChecked] = useState(false);

  const selectedPolicy = getAgePolicy(draftAgeBand);
  const canSubmitProfile =
    draftName.trim().length >= 2 &&
    (!selectedPolicy.requireParentalConsent || consentChecked);

  const handleOpenCreatorForExperience = (expId: ExperienceId) => {
    const defaultAge: AgeBand =
      expId === 'little_explorers'
        ? 'ages_4_6'
        : expId === 'young_creators'
        ? 'ages_7_10'
        : expId === 'ai_explorers'
        ? 'ages_11_14'
        : 'adult';
    setDraftAgeBand(defaultAge);
    setDraftName('');
    setConsentChecked(false);
    setShowCreator(true);
  };

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitProfile) return;
    onCreateProfile({
      displayName: draftName.trim(),
      ageBand: draftAgeBand,
      parentConsentGranted: selectedPolicy.requireParentalConsent ? consentChecked : true,
    });
    setShowCreator(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-sky-500 to-indigo-600 text-slate-950 shadow-lg">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-tight text-white">
                CODELAND
              </div>
              <div className="text-[11px] font-medium text-slate-400">
                The Universe of Creative Intelligence
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onQuickLaunch3D}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Compass className="h-4 w-4" />
              <span>Play 3D Adventure</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftAgeBand('ages_7_10');
                setDraftName('');
                setConsentChecked(false);
                setShowCreator(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-4 w-4 text-sky-400" />
              <span>Add Learner</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Age-Adapted Learning Platform · Privacy-First Local Storage</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
              One Learning Universe. Four Age-Tailored Experiences.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-400 max-w-2xl">
              Begin with voice-guided 3D robotics adventures at age 4, progress through Python,
              Java, and prerequisite-gated computer science, and explore interactive Machine
              Learning simulations with built-in safety policies for every age band.
            </p>
          </div>

          {/* Active Learner Profiles Card */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-sky-400" />
                <h2 className="font-display text-base font-bold text-white">
                  Learner Profiles ({profiles.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftAgeBand('ages_11_14');
                  setDraftName('');
                  setConsentChecked(false);
                  setShowCreator(true);
                }}
                className="text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                + New Profile
              </button>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {profiles.map((profile) => {
                const policy = AGE_POLICIES[profile.ageBand];
                const stars = getTotalStars(profile.adventureProgress);
                const masteredCount = CURRICULUM_NODES.filter((n) =>
                  isNodeMastered(n.id, profile)
                ).length;

                return (
                  <div
                    key={profile.id}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-3 hover:border-slate-600 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProfile(profile.id)}
                      className="flex flex-1 items-center gap-3 text-left cursor-pointer min-w-0"
                    >
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold text-slate-950"
                        style={{ backgroundColor: profile.avatarColor }}
                      >
                        {profile.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-sm text-white">
                          {profile.displayName}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span>{policy.ageRangeLabel}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-400 tabular-nums">
                            <Star className="h-3 w-3 fill-amber-400" />
                            {stars}
                          </span>
                          <span>·</span>
                          <span className="tabular-nums">{masteredCount} nodes</span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectProfile(profile.id)}
                        className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500 hover:text-slate-950 transition-colors cursor-pointer"
                      >
                        Enter
                      </button>
                      {!profile.isPrimaryLegacyProfile && profiles.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Delete ${profile.displayName}`}
                          onClick={() => onDeleteProfile(profile.id)}
                          className="rounded-xl p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>
                All existing 3D game stars & badges stay preserved locally on this device.
              </span>
            </div>
          </div>
        </section>

        {/* Four Age-Based Experiences Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Age-Based Learning Experiences
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Select an existing profile above or launch directly into the experience tailored to
                your age group.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXPERIENCE_ORDER.map((expId) => {
              const meta = EXPERIENCE_CATALOG[expId];
              const existingProfile = profiles.find((p) => p.experienceId === expId);

              return (
                <div
                  key={expId}
                  className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/80 p-6 hover:border-slate-700 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-lg px-2.5 py-1 text-xs font-bold text-slate-950"
                        style={{ backgroundColor: meta.accentHex }}
                      >
                        {meta.ageLabel}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">{meta.badgeText}</span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold text-white">
                      {meta.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{meta.tagline}</p>

                    <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400 flex items-start gap-2">
                      <Lock className="h-3.5 w-3.5 text-slate-500 mt-0.5 shrink-0" />
                      <span>{meta.safetySummary}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
                    {existingProfile ? (
                      <button
                        type="button"
                        onClick={() => onSelectProfile(existingProfile.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-slate-200 cursor-pointer"
                      >
                        <span>Continue as {existingProfile.displayName}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenCreatorForExperience(expId)}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-700 cursor-pointer"
                      >
                        <Plus className="h-4 w-4 text-sky-400" />
                        <span>Create {meta.title} Profile</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenCreatorForExperience(expId)}
                      className="text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                    >
                      New profile
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Add Learner Profile Modal */}
      {showCreator && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <form
            onSubmit={handleSubmitProfile}
            className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-sky-400" />
                <h2 className="font-display text-xl font-bold text-white">Create Learner Profile</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCreator(false)}
                aria-label="Close create profile"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                First Name or Nickname (stored locally only)
              </label>
              <input
                type="text"
                required
                maxLength={32}
                placeholder="e.g. Aarav, Maya, Alex"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Age Band & Learning Experience
              </label>
              <div className="space-y-2">
                {AGE_BAND_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                      draftAgeBand === opt.value
                        ? 'border-sky-400 bg-sky-500/10'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="ageBand"
                      value={opt.value}
                      checked={draftAgeBand === opt.value}
                      onChange={() => setDraftAgeBand(opt.value)}
                      className="mt-0.5 accent-sky-400"
                    />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-white">{opt.label}</div>
                      <div className="text-[11px] text-slate-400">{opt.hint}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {selectedPolicy.requireParentalConsent && (
              <label className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 accent-amber-400"
                />
                <span>
                  I confirm I am a parent/guardian (or authorized educator) approving this local
                  learner profile under {selectedPolicy.ageRangeLabel} safety policies (no open
                  chat, no public sharing, local-only storage).
                </span>
              </label>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreator(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmitProfile}
                className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 hover:bg-sky-400 cursor-pointer"
              >
                Create & Enter
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
