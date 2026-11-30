import {
  createInitialProgress,
  loadProgress as loadLegacyV1Progress,
  saveProgress as saveLegacyV1Progress,
} from '../engine/storage';
import { PlayerProgress } from '../types/game';
import { getAgePolicy, getExperienceForAgeBand } from './permissions';
import { AgeBand, AssessmentRecord, LearnerProfile, PlatformStoreState } from './types';

export const PLATFORM_STORAGE_KEY = 'codeland_platform_v2';

const AVATAR_COLORS = ['#10b981', '#0ea5e9', '#6366f1', '#f59e0b', '#ec4899', '#14b8a6'];

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createLearnerProfile(params: {
  displayName: string;
  ageBand: AgeBand;
  parentConsentGranted: boolean;
  initialAdventureProgress?: PlayerProgress;
  isPrimaryLegacyProfile?: boolean;
}): LearnerProfile {
  const now = Date.now();
  const policy = getAgePolicy(params.ageBand);
  const safeName = params.displayName.trim().slice(0, 32) || policy.label;
  const colorIdx = Math.abs(safeName.length + now) % AVATAR_COLORS.length;

  return {
    id: makeId('learner'),
    displayName: safeName,
    ageBand: params.ageBand,
    experienceId: getExperienceForAgeBand(params.ageBand),
    avatarColor: AVATAR_COLORS[colorIdx],
    createdAt: now,
    lastActiveAt: now,
    parentConsentGranted: policy.requireParentalConsent ? params.parentConsentGranted : true,
    parentConsentTimestamp: params.parentConsentGranted ? now : null,
    isPrimaryLegacyProfile: params.isPrimaryLegacyProfile,
    adventureProgress: params.initialAdventureProgress ?? createInitialProgress(),
    completedLessonIds: [],
    assessments: {},
    simulatorExercisesCompleted: [],
    visualStudioCompletions: [],
    codingChallengesCompleted: [],
  };
}

/**
 * Migrates any existing codeland_progress_v1 browser save non-destructively into schema v2.
 */
export function buildInitialPlatformStore(legacyProgress?: PlayerProgress): PlatformStoreState {
  const imported = legacyProgress ?? loadLegacyV1Progress();
  const hasExistingStars =
    Object.values(imported.missionStars).some((s) => s > 0) ||
    imported.totalSecondsPlayed > 0 ||
    imported.history.length > 0;

  const primaryLittleExplorer = createLearnerProfile({
    displayName: 'Little Explorer',
    ageBand: 'ages_4_6',
    parentConsentGranted: true,
    initialAdventureProgress: imported,
    isPrimaryLegacyProfile: true,
  });

  return {
    schemaVersion: 2,
    activeProfileId: null, // Show Universe Experience Selector first unless user enters a profile
    parentPin: imported.settings.pin || '1234',
    entitlementTier: 'free_explorer',
    profiles: [primaryLittleExplorer],
    auditLog: [
      {
        id: makeId('audit'),
        timestamp: Date.now(),
        profileId: primaryLittleExplorer.id,
        action: hasExistingStars ? 'migrated_v1_progress' : 'initialized_v2_store',
        detail: hasExistingStars
          ? 'Imported existing 3D game stars, badges, hats, and parent settings non-destructively.'
          : 'Initialized local-first CODELAND Platform Store v2.',
      },
    ],
  };
}

export function loadPlatformStore(): PlatformStoreState {
  if (typeof window === 'undefined') return buildInitialPlatformStore();
  try {
    const raw = window.localStorage.getItem(PLATFORM_STORAGE_KEY);
    if (!raw) {
      const initial = buildInitialPlatformStore();
      savePlatformStore(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PlatformStoreState>;
    if (!parsed || parsed.schemaVersion !== 2 || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      const initial = buildInitialPlatformStore();
      savePlatformStore(initial);
      return initial;
    }
    return {
      schemaVersion: 2,
      activeProfileId: parsed.activeProfileId ?? null,
      parentPin: parsed.parentPin || '1234',
      entitlementTier: parsed.entitlementTier || 'free_explorer',
      profiles: parsed.profiles.map((p) => ({
        ...p,
        completedLessonIds: Array.isArray(p.completedLessonIds) ? p.completedLessonIds : [],
        assessments: p.assessments || {},
        simulatorExercisesCompleted: Array.isArray(p.simulatorExercisesCompleted)
          ? p.simulatorExercisesCompleted
          : [],
        visualStudioCompletions: Array.isArray(p.visualStudioCompletions)
          ? p.visualStudioCompletions
          : [],
        codingChallengesCompleted: Array.isArray(p.codingChallengesCompleted)
          ? p.codingChallengesCompleted
          : [],
      })),
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog.slice(0, 50) : [],
    };
  } catch {
    return buildInitialPlatformStore();
  }
}

export function savePlatformStore(state: PlatformStoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(state));
    // Mirror primary Little Explorers profile back to v1 key for 100% backward compatibility
    const legacyProfile = state.profiles.find((p) => p.isPrimaryLegacyProfile);
    if (legacyProfile) {
      saveLegacyV1Progress(legacyProfile.adventureProgress);
    }
  } catch {
    // Ignore local storage quota errors cleanly
  }
}

export function appendAudit(
  state: PlatformStoreState,
  profileId: string,
  action: string,
  detail: string
): PlatformStoreState {
  return {
    ...state,
    auditLog: [
      {
        id: makeId('audit'),
        timestamp: Date.now(),
        profileId,
        action,
        detail,
      },
      ...state.auditLog,
    ].slice(0, 50),
  };
}

export function recordAssessmentAttempt(
  state: PlatformStoreState,
  profileId: string,
  nodeId: string,
  score: number,
  totalQuestions: number
): PlatformStoreState {
  const passed = score >= Math.ceil(totalQuestions * 0.67);
  const profiles = state.profiles.map((p) => {
    if (p.id !== profileId) return p;
    const prev = p.assessments[nodeId];
    const nextRecord: AssessmentRecord = {
      nodeId,
      bestScore: Math.max(prev?.bestScore ?? 0, score),
      totalQuestions,
      passed: Boolean(prev?.passed || passed),
      attempts: (prev?.attempts ?? 0) + 1,
      lastAttemptAt: Date.now(),
    };
    const completedLessonIds =
      nextRecord.passed && !p.completedLessonIds.includes(nodeId)
        ? [...p.completedLessonIds, nodeId]
        : p.completedLessonIds;

    return {
      ...p,
      lastActiveAt: Date.now(),
      completedLessonIds,
      assessments: {
        ...p.assessments,
        [nodeId]: nextRecord,
      },
    };
  });

  const next = appendAudit(
    { ...state, profiles },
    profileId,
    'assessment_submitted',
    `Completed ${nodeId} knowledge check (${score}/${totalQuestions}).`
  );
  savePlatformStore(next);
  return next;
}

export function recordSimulatorCompletion(
  state: PlatformStoreState,
  profileId: string,
  exerciseId: string
): PlatformStoreState {
  const profiles = state.profiles.map((p) => {
    if (p.id !== profileId) return p;
    if (p.simulatorExercisesCompleted.includes(exerciseId)) return p;
    return {
      ...p,
      lastActiveAt: Date.now(),
      simulatorExercisesCompleted: [...p.simulatorExercisesCompleted, exerciseId],
    };
  });
  const next = appendAudit(
    { ...state, profiles },
    profileId,
    'simulation_completed',
    `Completed interactive educational simulation: ${exerciseId}.`
  );
  savePlatformStore(next);
  return next;
}

export function recordVisualChallengeCompletion(
  state: PlatformStoreState,
  profileId: string,
  challengeId: string
): PlatformStoreState {
  const profiles = state.profiles.map((p) => {
    if (p.id !== profileId) return p;
    if (p.visualStudioCompletions.includes(challengeId)) return p;
    return {
      ...p,
      lastActiveAt: Date.now(),
      visualStudioCompletions: [...p.visualStudioCompletions, challengeId],
    };
  });
  const next = appendAudit(
    { ...state, profiles },
    profileId,
    'visual_studio_completed',
    `Solved Visual Programming Studio challenge: ${challengeId}.`
  );
  savePlatformStore(next);
  return next;
}

export function recordCodingChallengeCompletion(
  state: PlatformStoreState,
  profileId: string,
  challengeId: string
): PlatformStoreState {
  const profiles = state.profiles.map((p) => {
    if (p.id !== profileId) return p;
    if (p.codingChallengesCompleted.includes(challengeId)) return p;
    return {
      ...p,
      lastActiveAt: Date.now(),
      codingChallengesCompleted: [...p.codingChallengesCompleted, challengeId],
    };
  });
  const next = appendAudit(
    { ...state, profiles },
    profileId,
    'coding_challenge_passed',
    `Passed Programming Academy challenge: ${challengeId}.`
  );
  savePlatformStore(next);
  return next;
}

export function updateProfileAdventureProgress(
  state: PlatformStoreState,
  profileId: string,
  adventureProgress: PlayerProgress
): PlatformStoreState {
  const profiles = state.profiles.map((p) =>
    p.id === profileId
      ? {
          ...p,
          lastActiveAt: Date.now(),
          adventureProgress,
        }
      : p
  );
  const next: PlatformStoreState = {
    ...state,
    parentPin: adventureProgress.settings.pin || state.parentPin,
    profiles,
  };
  savePlatformStore(next);
  return next;
}

export function exportProfileDataJson(profile: LearnerProfile): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      schemaVersion: 2,
      privacyNote: 'Exported locally from browser storage. Zero external tracking.',
      profile,
    },
    null,
    2
  );
}
