import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, MoonStar, ShieldCheck } from 'lucide-react';
import { AdventureMap } from '../../components/AdventureMap';
import { CodingDock } from '../../components/CodingDock';
import { MissionOverlay } from '../../components/MissionOverlay';
import { ParentDashboard } from '../../components/ParentDashboard';
import { TitleScreen } from '../../components/TitleScreen';
import { UI_TEXT } from '../../data/translations';
import { getMissionById, getMissionsForWorld, MISSIONS, WORLDS } from '../../data/worlds';
import { audioEngine } from '../../engine/audio';
import { executeProgram } from '../../engine/executor';
import {
  createInitialProgress,
  getTotalStars,
  loadProgress,
  recordMissionResult,
  saveProgress,
} from '../../engine/storage';
import { CodelandStage, StageController } from '../../three/CodelandStage';
import {
  BlockType,
  CodeTrack,
  CodiAccessory,
  CodiChassisColor,
  ExecutionResult,
  MissionSpec,
  ParentSettings,
  PlayerProgress,
  ProgramBlock,
  ScreenMode,
  WorldId,
} from '../../types/game';

function makeBlockId(): string {
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function hydrateInitialProgram(mission: MissionSpec): ProgramBlock[] {
  if (!mission.initialProgram) return [];
  return mission.initialProgram.map((item) => ({
    ...item,
    id: makeBlockId(),
  }));
}

export interface LittleExplorersAppProps {
  initialProgress?: PlayerProgress;
  onProgressChange?: (next: PlayerProgress) => void;
  onSwitchProfile?: () => void;
  allowDirectExit?: boolean;
  directExitLabel?: string;
  initialScreen?: ScreenMode;
  initialMissionId?: string;
}

export default function LittleExplorersApp({
  initialProgress,
  onProgressChange,
  onSwitchProfile,
  allowDirectExit = false,
  directExitLabel = 'Back to Workspace',
  initialScreen = 'title',
  initialMissionId = 'cf_1',
}: LittleExplorersAppProps) {
  const [progress, setProgress] = useState<PlayerProgress>(
    () => initialProgress ?? loadProgress()
  );
  const [screen, setScreen] = useState<ScreenMode>(initialScreen);
  const [currentMissionId, setCurrentMissionId] = useState<string>(initialMissionId);
  const [program, setProgram] = useState<ProgramBlock[]>(() =>
    hydrateInitialProgram(getMissionById(initialMissionId))
  );
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [collectedCount, setCollectedCount] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<ExecutionResult | null>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [showHintBubble, setShowHintBubble] = useState<boolean>(false);
  const [showParents, setShowParents] = useState<boolean>(false);
  const [showBlueprintModal, setShowBlueprintModal] = useState<boolean>(false);
  const [codeTrack, setCodeTrack] = useState<CodeTrack>(
    () => getMissionById(initialMissionId).codeTrackDefault
  );
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);

  const stageControllerRef = useRef<StageController | null>(null);
  const currentMission = useMemo(() => getMissionById(currentMissionId), [currentMissionId]);
  const lang = progress.settings.language;
  const totalStars = useMemo(() => getTotalStars(progress), [progress]);

  const persistProgress = useCallback(
    (next: PlayerProgress) => {
      if (onProgressChange) {
        onProgressChange(next);
      } else {
        saveProgress(next);
      }
    },
    [onProgressChange]
  );

  // Sync audio engine with saved settings
  useEffect(() => {
    audioEngine.updateSettings({
      soundEnabled: progress.settings.soundEnabled,
      musicEnabled: progress.settings.musicEnabled,
      voiceEnabled: progress.settings.voiceEnabled,
      volume: progress.settings.volume,
    });
  }, [
    progress.settings.soundEnabled,
    progress.settings.musicEnabled,
    progress.settings.voiceEnabled,
    progress.settings.volume,
  ]);

  // Stop ambient music cleanly when unmounting the 3D stage
  useEffect(() => {
    return () => {
      audioEngine.stopSpeaking();
      audioEngine.stopMusic();
    };
  }, []);

  // Track real learning time while actively playing (persisted every 5 seconds)
  useEffect(() => {
    if (screen !== 'playing' || showParents) return;
    const timer = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
      setProgress((prev) => {
        const next = { ...prev, totalSecondsPlayed: prev.totalSecondsPlayed + 1 };
        if (next.totalSecondsPlayed % 5 === 0) {
          persistProgress(next);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, showParents, persistProgress]);

  const sessionLimitReached =
    progress.settings.sessionLimitMinutes > 0 &&
    sessionSeconds >= progress.settings.sessionLimitMinutes * 60;

  // Start ambient music when world changes
  useEffect(() => {
    if (screen === 'playing' && progress.settings.musicEnabled) {
      audioEngine.startMusic(currentMission.worldId);
    }
  }, [screen, currentMission.worldId, progress.settings.musicEnabled]);

  const loadMission = useCallback(
    (missionId: string, speakNow = true) => {
      const m = getMissionById(missionId);
      setCurrentMissionId(m.id);
      setProgram(hydrateInitialProgram(m));
      setActiveBlockId(null);
      setCollectedCount(0);
      setIsRunning(false);
      setLastResult(null);
      setNewBadges([]);
      setShowHintBubble(false);
      setCodeTrack(m.codeTrackDefault);
      setShowBlueprintModal(Boolean(m.blueprintChoice));
      setScreen('playing');
      stageControllerRef.current?.resetActors();
      if (speakNow) {
        audioEngine.speak(m.voicePrompt[lang], lang);
      }
    },
    [lang]
  );

  const handleStartFromTitle = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playButtonClick();
    audioEngine.startMusic('color_forest');
    setScreen('map');
  }, []);

  const handleUpdateSettings = useCallback(
    (patch: Partial<ParentSettings>) => {
      setProgress((prev) => {
        const next: PlayerProgress = {
          ...prev,
          settings: { ...prev.settings, ...patch },
        };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const handleToggleLanguage = useCallback(() => {
    audioEngine.playButtonClick();
    const nextLang = lang === 'en' ? 'hi' : 'en';
    handleUpdateSettings({ language: nextLang });
    if (screen === 'playing') {
      audioEngine.speak(currentMission.voicePrompt[nextLang], nextLang);
    }
  }, [lang, handleUpdateSettings, screen, currentMission]);

  const handleToggleSound = useCallback(() => {
    audioEngine.unlock();
    const nextState = !progress.settings.soundEnabled;
    handleUpdateSettings({
      soundEnabled: nextState,
      musicEnabled: nextState,
      voiceEnabled: nextState,
    });
    if (!nextState) {
      audioEngine.stopSpeaking();
      audioEngine.stopMusic();
    }
  }, [progress.settings.soundEnabled, handleUpdateSettings]);

  const handleEquipAccessory = useCallback(
    (acc: CodiAccessory) => {
      audioEngine.playCollect();
      setProgress((prev) => {
        const next = { ...prev, equippedAccessory: acc };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const handleEquipColor = useCallback(
    (col: CodiChassisColor) => {
      audioEngine.playBlockPop();
      setProgress((prev) => {
        const next = { ...prev, equippedColor: col };
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  // Visual Block Editing Handlers
  const handleAddBlock = useCallback(
    (type: BlockType) => {
      if (isRunning || program.length >= 16) return;
      audioEngine.unlock();
      audioEngine.playBlockPop();
      setLastResult(null);

      const newBlock: ProgramBlock = {
        id: makeBlockId(),
        type,
      };
      if (type === 'repeat') {
        newBlock.repeatCount = 3;
        newBlock.repeatAction =
          currentMission.allowedBlocks.includes('jump') && currentMission.requireJumps
            ? 'jump'
            : currentMission.allowedBlocks.includes('magic_move')
            ? 'magic_move'
            : 'move_forward';
      } else if (type === 'if_cond') {
        newBlock.condition = currentMission.tiles.some((t) => t.type === 'obstacle')
          ? 'wall_ahead'
          : currentMission.tiles.some((t) => t.type === 'color_green')
          ? 'green_tile'
          : 'star_ahead';
        newBlock.thenAction = currentMission.allowedBlocks.includes('jump')
          ? 'jump'
          : currentMission.allowedBlocks.includes('turn_left')
          ? 'turn_left'
          : 'move_forward';
      } else if (type === 'else_branch') {
        newBlock.elseAction = currentMission.allowedBlocks.includes('turn_right')
          ? 'turn_right'
          : currentMission.allowedBlocks.includes('turn_left')
          ? 'turn_left'
          : 'move_forward';
      }

      setProgram((prev) => [...prev, newBlock]);
    },
    [isRunning, program.length, currentMission]
  );

  const handleRemoveBlock = useCallback(
    (id: string) => {
      if (isRunning) return;
      audioEngine.playBlockRemove();
      setLastResult(null);
      setProgram((prev) => prev.filter((b) => b.id !== id));
    },
    [isRunning]
  );

  const handleUpdateBlock = useCallback(
    (id: string, patch: Partial<ProgramBlock>) => {
      if (isRunning) return;
      audioEngine.playBlockPop();
      setLastResult(null);
      setProgram((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    },
    [isRunning]
  );

  const handleReorderBlocks = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (isRunning) return;
      audioEngine.playBlockPop();
      setLastResult(null);
      setProgram((prev) => {
        const copy = [...prev];
        const [moved] = copy.splice(fromIndex, 1);
        copy.splice(toIndex, 0, moved);
        return copy;
      });
    },
    [isRunning]
  );

  const handleClearProgram = useCallback(() => {
    if (isRunning) return;
    audioEngine.playBlockRemove();
    setProgram([]);
    setLastResult(null);
    stageControllerRef.current?.resetActors();
  }, [isRunning]);

  const handlePlay = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playButtonClick();
    setLastResult(null);
    setShowHintBubble(false);
    setIsRunning(true);

    const result = executeProgram(currentMission, program);
    stageControllerRef.current?.runExecution(result);
  }, [currentMission, program]);

  const handleStop = useCallback(() => {
    audioEngine.playBlockRemove();
    setIsRunning(false);
    setActiveBlockId(null);
    stageControllerRef.current?.resetActors();
  }, []);

  const handleHint = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playButtonClick();
    setShowHintBubble(true);
    audioEngine.speak(currentMission.hintText[lang], lang);
  }, [currentMission, lang]);

  const handleStepBlock = useCallback((blockId: string | null, count: number) => {
    setActiveBlockId(blockId);
    setCollectedCount(count);
  }, []);

  const handleExecutionComplete = useCallback(
    (result: ExecutionResult) => {
      setIsRunning(false);
      setActiveBlockId(null);
      setLastResult(result);

      const usedDanceOrMusic = result.danced || result.playedSound;
      const { next, newBadges: earned } = recordMissionResult(
        progress,
        currentMission,
        result.success,
        result.starsEarned,
        codeTrack,
        usedDanceOrMusic
      );
      setProgress(next);
      persistProgress(next);
      setNewBadges(earned);

      if (result.success) {
        audioEngine.playVictory();
        const praises = [
          UI_TEXT[lang].praise1,
          UI_TEXT[lang].praise2,
          UI_TEXT[lang].praise3,
          UI_TEXT[lang].praise4,
        ];
        audioEngine.speak(praises[currentMission.index % praises.length], lang);
      } else {
        const msg = result.reason ? result.reason[lang] : UI_TEXT[lang].almostThere;
        audioEngine.speak(msg, lang);
      }
    },
    [progress, currentMission, codeTrack, lang, persistProgress]
  );

  const handleNextMission = useCallback(() => {
    audioEngine.playButtonClick();
    const worldMissions = getMissionsForWorld(currentMission.worldId);
    const nextInWorld = worldMissions.find((m) => m.index === currentMission.index + 1);
    if (nextInWorld) {
      loadMission(nextInWorld.id);
      return;
    }
    const worldIdx = WORLDS.findIndex((w) => w.id === currentMission.worldId);
    const nextWorld = WORLDS[worldIdx + 1];
    if (nextWorld) {
      const firstOfNext = MISSIONS.find((m) => m.worldId === nextWorld.id && m.index === 1);
      if (firstOfNext) {
        loadMission(firstOfNext.id);
        return;
      }
    }
    setScreen('map');
  }, [currentMission, loadMission]);

  const handleTryAgain = useCallback(() => {
    audioEngine.playButtonClick();
    setLastResult(null);
    stageControllerRef.current?.resetActors();
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = createInitialProgress();
    persistProgress(fresh);
    setProgress(fresh);
    setSessionSeconds(0);
  }, [persistProgress]);

  return (
    <div className="relative h-screen w-screen overflow-hidden select-none bg-slate-900">
      {/* Isolated Full-Viewport 3D Three.js Stage */}
      <CodelandStage
        screen={screen}
        mission={currentMission}
        accessory={progress.equippedAccessory}
        chassisColor={progress.equippedColor}
        controllerRef={stageControllerRef}
        onStepBlock={handleStepBlock}
        onExecutionComplete={handleExecutionComplete}
      />

      {/* Optional direct exit button ONLY for older-learner workspaces visiting 3D Worlds */}
      {allowDirectExit && onSwitchProfile && screen !== 'playing' && (
        <button
          type="button"
          onClick={() => {
            audioEngine.stopSpeaking();
            audioEngine.stopMusic();
            onSwitchProfile();
          }}
          className="fixed bottom-4 left-4 z-30 inline-flex items-center gap-2 rounded-2xl bg-slate-950/90 border border-slate-700 px-4 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-sky-400" />
          <span>{directExitLabel}</span>
        </button>
      )}

      {/* Title Screen */}
      {screen === 'title' && (
        <TitleScreen
          lang={lang}
          soundEnabled={progress.settings.soundEnabled}
          totalStars={totalStars}
          onStart={handleStartFromTitle}
          onToggleLanguage={handleToggleLanguage}
          onToggleSound={handleToggleSound}
          onOpenParents={() => setShowParents(true)}
          onOpenUniverseHub={
            onSwitchProfile
              ? () => {
                  audioEngine.stopSpeaking();
                  audioEngine.stopMusic();
                  onSwitchProfile();
                }
              : undefined
          }
        />
      )}

      {/* Personal Adventure Map */}
      {screen === 'map' && (
        <AdventureMap
          progress={progress}
          lang={lang}
          soundEnabled={progress.settings.soundEnabled}
          onSelectMission={(_worldId: WorldId, missionId: string) => {
            audioEngine.unlock();
            audioEngine.playButtonClick();
            loadMission(missionId);
          }}
          onEquipAccessory={handleEquipAccessory}
          onEquipColor={handleEquipColor}
          onToggleSound={handleToggleSound}
          onOpenParents={() => setShowParents(true)}
          onBackToTitle={() => {
            audioEngine.stopSpeaking();
            setScreen('title');
          }}
        />
      )}

      {/* Gameplay HUD + Collapsible Coding Dock */}
      {screen === 'playing' && (
        <>
          <MissionOverlay
            mission={currentMission}
            lang={lang}
            totalStars={totalStars}
            collectedCount={collectedCount}
            soundEnabled={progress.settings.soundEnabled}
            promptText={currentMission.voicePrompt[lang]}
            showHintBubble={showHintBubble}
            lastResult={lastResult}
            newBadges={newBadges}
            showBlueprintModal={showBlueprintModal}
            chassisColor={progress.equippedColor}
            onOpenMap={() => {
              audioEngine.stopSpeaking();
              setIsRunning(false);
              setScreen('map');
            }}
            onSelectMission={(id) => {
              audioEngine.playButtonClick();
              loadMission(id);
            }}
            onSpeakPrompt={() => {
              audioEngine.unlock();
              audioEngine.speak(
                showHintBubble ? currentMission.hintText[lang] : currentMission.voicePrompt[lang],
                lang
              );
            }}
            onResetCamera={() => {
              audioEngine.playButtonClick();
              stageControllerRef.current?.resetCamera();
            }}
            onToggleSound={handleToggleSound}
            onToggleLanguage={handleToggleLanguage}
            onOpenParents={() => setShowParents(true)}
            onNextMission={handleNextMission}
            onReplayMission={() => loadMission(currentMission.id, false)}
            onTryAgain={handleTryAgain}
            onPickBlueprintColor={handleEquipColor}
            onCloseBlueprint={() => {
              audioEngine.playCollect();
              setShowBlueprintModal(false);
            }}
          />

          <CodingDock
            mission={currentMission}
            program={program}
            activeBlockId={activeBlockId}
            isRunning={isRunning}
            lang={lang}
            showCodeAllowed={progress.settings.showCodePanel}
            codeTrack={codeTrack}
            collectedCount={collectedCount}
            chassisColor={progress.equippedColor}
            onAddBlock={handleAddBlock}
            onRemoveBlock={handleRemoveBlock}
            onUpdateBlock={handleUpdateBlock}
            onReorderBlocks={handleReorderBlocks}
            onClear={handleClearProgram}
            onPlay={handlePlay}
            onStop={handleStop}
            onHint={handleHint}
            onChangeCodeTrack={(tr) => {
              audioEngine.playButtonClick();
              setCodeTrack(tr);
            }}
          />
        </>
      )}

      {/* Gentle Session Limit Reminder (when Parent sets a session timer) */}
      {sessionLimitReached && !showParents && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
          <div className="kid-card max-w-md rounded-3xl p-7 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <MoonStar className="h-8 w-8" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {UI_TEXT[lang].bedtimeTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{UI_TEXT[lang].bedtimeBody}</p>
            <button
              type="button"
              onClick={() => setShowParents(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              <span>{UI_TEXT[lang].askParent}</span>
            </button>
          </div>
        </div>
      )}

      {/* PIN-Protected Parent Dashboard */}
      {showParents && (
        <ParentDashboard
          progress={progress}
          onUpdateSettings={(patch) => {
            handleUpdateSettings(patch);
            if (patch.sessionLimitMinutes !== undefined) {
              setSessionSeconds(0);
            }
          }}
          onResetProgress={handleResetProgress}
          onSwitchProfile={
            onSwitchProfile
              ? () => {
                  audioEngine.stopSpeaking();
                  audioEngine.stopMusic();
                  setShowParents(false);
                  onSwitchProfile();
                }
              : undefined
          }
          onClose={() => setShowParents(false)}
        />
      )}
    </div>
  );
}
