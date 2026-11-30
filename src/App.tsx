import React, { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import {
  appendAudit,
  createLearnerProfile,
  loadPlatformStore,
  recordAssessmentAttempt,
  recordCodingChallengeCompletion,
  recordSimulatorCompletion,
  recordVisualChallengeCompletion,
  savePlatformStore,
  updateProfileAdventureProgress,
} from './core/profileStore';
import { AgeBand, PlatformStoreState } from './core/types';
import { getMissionsForWorld } from './data/worlds';
import { ExperienceWorkspace } from './modules/platform/ExperienceWorkspace';
import { UniverseLauncher } from './modules/platform/UniverseLauncher';
import { PlayerProgress, WorldId } from './types/game';

// Lazy-load the Three.js 3D Adventure Engine so initial platform load stays fast and modular
const LittleExplorersApp = lazy(() => import('./modules/adventure3d/LittleExplorersApp'));

export default function App() {
  const [store, setStore] = useState<PlatformStoreState>(() => loadPlatformStore());
  const [workspace3DOverlay, setWorkspace3DOverlay] = useState<{
    active: boolean;
    initialMissionId: string;
  }>({ active: false, initialMissionId: 'cf_1' });

  const activeProfile = useMemo(
    () => store.profiles.find((p) => p.id === store.activeProfileId) ?? null,
    [store.profiles, store.activeProfileId]
  );

  const handleSelectProfile = useCallback((profileId: string) => {
    setWorkspace3DOverlay({ active: false, initialMissionId: 'cf_1' });
    setStore((prev) => {
      const next: PlatformStoreState = {
        ...prev,
        activeProfileId: profileId,
        profiles: prev.profiles.map((p) =>
          p.id === profileId ? { ...p, lastActiveAt: Date.now() } : p
        ),
      };
      savePlatformStore(next);
      return next;
    });
  }, []);

  const handleCreateProfile = useCallback(
    (params: { displayName: string; ageBand: AgeBand; parentConsentGranted: boolean }) => {
      const created = createLearnerProfile(params);
      setWorkspace3DOverlay({ active: false, initialMissionId: 'cf_1' });
      setStore((prev) => {
        const next = appendAudit(
          {
            ...prev,
            activeProfileId: created.id,
            profiles: [...prev.profiles, created],
          },
          created.id,
          'profile_created',
          `Created ${created.ageBand} learner profile (${created.displayName}).`
        );
        savePlatformStore(next);
        return next;
      });
    },
    []
  );

  const handleDeleteProfile = useCallback((profileId: string) => {
    setStore((prev) => {
      const target = prev.profiles.find((p) => p.id === profileId);
      if (!target || target.isPrimaryLegacyProfile || prev.profiles.length <= 1) return prev;
      const remaining = prev.profiles.filter((p) => p.id !== profileId);
      const next = appendAudit(
        {
          ...prev,
          activeProfileId: prev.activeProfileId === profileId ? null : prev.activeProfileId,
          profiles: remaining,
        },
        profileId,
        'profile_deleted',
        `Deleted local learner profile (${target.displayName}).`
      );
      savePlatformStore(next);
      return next;
    });
  }, []);

  const handleSwitchToLauncher = useCallback(() => {
    setWorkspace3DOverlay({ active: false, initialMissionId: 'cf_1' });
    setStore((prev) => {
      const next: PlatformStoreState = { ...prev, activeProfileId: null };
      savePlatformStore(next);
      return next;
    });
  }, []);

  const handleQuickLaunch3D = useCallback(() => {
    const littleExplorer =
      store.profiles.find((p) => p.experienceId === 'little_explorers') ?? store.profiles[0];
    if (littleExplorer) {
      handleSelectProfile(littleExplorer.id);
    }
  }, [store.profiles, handleSelectProfile]);

  const handleAdventureProgressChange = useCallback(
    (nextProgress: PlayerProgress) => {
      if (!activeProfile) return;
      setStore((prev) => updateProfileAdventureProgress(prev, activeProfile.id, nextProgress));
    },
    [activeProfile]
  );

  const handleSubmitAssessment = useCallback(
    (nodeId: string, score: number, total: number) => {
      if (!activeProfile) return;
      setStore((prev) => recordAssessmentAttempt(prev, activeProfile.id, nodeId, score, total));
    },
    [activeProfile]
  );

  const handleCompleteSimulator = useCallback(
    (exerciseId: string) => {
      if (!activeProfile) return;
      setStore((prev) => recordSimulatorCompletion(prev, activeProfile.id, exerciseId));
    },
    [activeProfile]
  );

  const handleCompleteVisualChallenge = useCallback(
    (challengeId: string) => {
      if (!activeProfile) return;
      setStore((prev) => recordVisualChallengeCompletion(prev, activeProfile.id, challengeId));
    },
    [activeProfile]
  );

  const handlePassCodingLesson = useCallback(
    (lessonId: string) => {
      if (!activeProfile) return;
      setStore((prev) => recordCodingChallengeCompletion(prev, activeProfile.id, lessonId));
    },
    [activeProfile]
  );

  const handleLaunch3DFromWorkspace = useCallback((worldId?: WorldId) => {
    const firstMission = worldId ? getMissionsForWorld(worldId)[0]?.id ?? 'cf_1' : 'cf_1';
    setWorkspace3DOverlay({ active: true, initialMissionId: firstMission });
  }, []);

  // 1. Universe Experience & Profile Launcher
  if (!activeProfile) {
    return (
      <UniverseLauncher
        profiles={store.profiles}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
        onDeleteProfile={handleDeleteProfile}
        onQuickLaunch3D={handleQuickLaunch3D}
      />
    );
  }

  // 2. Experience A: Little Explorers (Ages 4–6) -> Preserved 3D Coding Adventure Game
  //    OR Older Learner launching the 3D Worlds Bridge
  if (activeProfile.experienceId === 'little_explorers' || workspace3DOverlay.active) {
    const isVisitingFromWorkspace =
      activeProfile.experienceId !== 'little_explorers' && workspace3DOverlay.active;

    return (
      <Suspense
        fallback={
          <div className="flex h-screen w-screen items-center justify-center bg-slate-950 text-white">
            <div className="text-center space-y-2">
              <div className="font-display text-2xl font-bold">Loading CODELAND 3D World...</div>
              <div className="text-xs text-slate-400">Initializing interactive 3D engine</div>
            </div>
          </div>
        }
      >
        <LittleExplorersApp
          key={`${activeProfile.id}_${isVisitingFromWorkspace ? workspace3DOverlay.initialMissionId : 'expA'}`}
          initialProgress={activeProfile.adventureProgress}
          onProgressChange={handleAdventureProgressChange}
          onSwitchProfile={
            isVisitingFromWorkspace
              ? () => setWorkspace3DOverlay({ active: false, initialMissionId: 'cf_1' })
              : handleSwitchToLauncher
          }
          allowDirectExit={isVisitingFromWorkspace}
          directExitLabel="Return to Learning Workspace"
          initialScreen={isVisitingFromWorkspace ? 'map' : 'title'}
          initialMissionId={isVisitingFromWorkspace ? workspace3DOverlay.initialMissionId : 'cf_1'}
        />
      </Suspense>
    );
  }

  // 3. Experiences B, C, D: Age-Adapted Learning Workspaces
  return (
    <ExperienceWorkspace
      profile={activeProfile}
      auditLog={store.auditLog}
      onSubmitAssessment={handleSubmitAssessment}
      onCompleteSimulator={handleCompleteSimulator}
      onCompleteVisualChallenge={handleCompleteVisualChallenge}
      onPassCodingLesson={handlePassCodingLesson}
      onLaunch3DWorlds={handleLaunch3DFromWorkspace}
      onSwitchProfile={handleSwitchToLauncher}
    />
  );
}
