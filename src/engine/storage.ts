import { CONCEPT_LABELS } from '../data/translations';
import { getMissionsForWorld, MISSIONS, WORLDS } from '../data/worlds';
import {
  CodeTrack,
  LearningConcept,
  MissionSpec,
  ParentSettings,
  PlayerProgress,
  WorldId,
} from '../types/game';

const STORAGE_KEY = 'codeland_progress_v1';

export const DEFAULT_SETTINGS: ParentSettings = {
  pin: '1234',
  showCodePanel: true,
  freeExploreAllWorlds: true, // Kids & parents can freely visit any world while earning progression crowns
  sessionLimitMinutes: 0, // Unlimited by default; configurable in Parent Dashboard
  language: 'en',
  soundEnabled: true,
  musicEnabled: true,
  voiceEnabled: true,
  volume: 0.65,
};

export function createInitialProgress(): PlayerProgress {
  return {
    missionStars: {},
    missionAttempts: {},
    badgesUnlocked: [],
    equippedAccessory: 'none',
    equippedColor: 'sky',
    totalSecondsPlayed: 0,
    history: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...createInitialProgress(),
      ...parsed,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function getTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.missionStars).reduce((sum, s) => sum + s, 0);
}

export function getWorldStars(progress: PlayerProgress, worldId: WorldId): number {
  return getMissionsForWorld(worldId).reduce(
    (sum, m) => sum + (progress.missionStars[m.id] || 0),
    0
  );
}

export function getWorldCompletedCount(progress: PlayerProgress, worldId: WorldId): number {
  return getMissionsForWorld(worldId).filter((m) => (progress.missionStars[m.id] || 0) > 0).length;
}

export function isWorldUnlocked(progress: PlayerProgress, worldId: WorldId): boolean {
  if (progress.settings.freeExploreAllWorlds) return true;
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return true;
  return getTotalStars(progress) >= world.unlockStarsRequired;
}

export function recordMissionResult(
  prev: PlayerProgress,
  mission: MissionSpec,
  success: boolean,
  starsEarned: number,
  track: CodeTrack,
  usedDanceOrMusic: boolean
): { next: PlayerProgress; newBadges: string[] } {
  const attempts = (prev.missionAttempts[mission.id] || 0) + 1;
  const missionAttempts = {
    ...prev.missionAttempts,
    [mission.id]: attempts,
  };

  const prevStars = prev.missionStars[mission.id] || 0;
  const missionStars = {
    ...prev.missionStars,
    [mission.id]: success ? Math.max(prevStars, starsEarned) : prevStars,
  };

  const entry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    worldId: mission.worldId,
    missionId: mission.id,
    missionTitle: mission.title.en,
    concept: mission.concept,
    success,
    starsEarned: success ? starsEarned : 0,
    attempts,
    track,
  };

  const history = [entry, ...prev.history].slice(0, 60);

  const next: PlayerProgress = {
    ...prev,
    missionStars,
    missionAttempts,
    history,
  };

  // Compute newly earned badges
  const unlocked = new Set(prev.badgesUnlocked);
  const newlyEarned: string[] = [];
  const grant = (id: string) => {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      newlyEarned.push(id);
    }
  };

  if (success) {
    grant('first_star');
    if (mission.isDebugMission) grant('bug_fixer');
    if (usedDanceOrMusic) grant('dance_star');
    if (getWorldStars(next, 'color_forest') >= 10) grant('forest_friend');
    if (getWorldStars(next, 'sequence_island') >= 10) grant('island_captain');
    if (getWorldCompletedCount(next, 'loop_mountain') >= 2) grant('loop_wizard');
    if (getWorldCompletedCount(next, 'decision_desert') >= 2) grant('desert_finder');
    if (getWorldCompletedCount(next, 'python_city') >= 3) grant('python_pal');
    if (getWorldCompletedCount(next, 'java_castle') >= 3) grant('java_knight');
    if (getWorldCompletedCount(next, 'coding_galaxy') >= 2) grant('galaxy_hero');
  }

  next.badgesUnlocked = Array.from(unlocked);
  saveProgress(next);

  return { next, newBadges: newlyEarned };
}

export interface ConceptMasterySummary {
  concept: LearningConcept;
  label: string;
  track: 'core' | 'python' | 'java';
  completed: number;
  total: number;
  percent: number;
  avgAttempts: number;
}

export function computeAnalytics(progress: PlayerProgress) {
  const conceptMap = new Map<
    LearningConcept,
    { completed: number; total: number; attemptsSum: number; attemptedCount: number }
  >();

  for (const m of MISSIONS) {
    const cur = conceptMap.get(m.concept) || {
      completed: 0,
      total: 0,
      attemptsSum: 0,
      attemptedCount: 0,
    };
    cur.total += 1;
    if ((progress.missionStars[m.id] || 0) > 0) {
      cur.completed += 1;
    }
    if ((progress.missionAttempts[m.id] || 0) > 0) {
      cur.attemptsSum += progress.missionAttempts[m.id];
      cur.attemptedCount += 1;
    }
    conceptMap.set(m.concept, cur);
  }

  const concepts: ConceptMasterySummary[] = Array.from(conceptMap.entries()).map(([concept, v]) => ({
    concept,
    label: CONCEPT_LABELS[concept].en,
    track: CONCEPT_LABELS[concept].track,
    completed: v.completed,
    total: v.total,
    percent: Math.round((v.completed / Math.max(1, v.total)) * 100),
    avgAttempts: v.attemptedCount > 0 ? +(v.attemptsSum / v.attemptedCount).toFixed(1) : 0,
  }));

  const completedActivities = Object.values(progress.missionStars).filter((s) => s > 0).length;
  const worldsCompleted = WORLDS.filter((w) => getWorldCompletedCount(progress, w.id) >= 10).length;

  const attemptedConcepts = concepts.filter((c) => c.completed > 0 || c.avgAttempts > 0);
  const strengths = [...attemptedConcepts]
    .filter((c) => c.completed > 0 && c.avgAttempts <= 2.2)
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 3);

  const needsPractice = [...concepts]
    .filter((c) => (c.avgAttempts > 2.2 && c.completed > 0) || c.completed === 0)
    .sort((a, b) => b.avgAttempts - a.avgAttempts)
    .slice(0, 3);

  const pythonMissions = MISSIONS.filter((m) => m.worldId === 'python_city');
  const pythonCompleted = pythonMissions.filter((m) => (progress.missionStars[m.id] || 0) > 0).length;

  const javaMissions = MISSIONS.filter((m) => m.worldId === 'java_castle');
  const javaCompleted = javaMissions.filter((m) => (progress.missionStars[m.id] || 0) > 0).length;

  return {
    totalStars: getTotalStars(progress),
    maxStars: MISSIONS.length * 3,
    completedActivities,
    totalActivities: MISSIONS.length,
    worldsCompleted,
    totalWorlds: WORLDS.length,
    concepts,
    strengths,
    needsPractice,
    pythonProgress: {
      completed: pythonCompleted,
      total: pythonMissions.length,
      percent: Math.round((pythonCompleted / pythonMissions.length) * 100),
    },
    javaProgress: {
      completed: javaCompleted,
      total: javaMissions.length,
      percent: Math.round((javaCompleted / javaMissions.length) * 100),
    },
  };
}
