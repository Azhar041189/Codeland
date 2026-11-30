import React from 'react';
import {
  ArrowRight,
  Award,
  Camera,
  ChevronLeft,
  ChevronRight,
  Globe,
  Map as MapIcon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BADGES, CHARACTER_META, UI_TEXT } from '../data/translations';
import { getMissionsForWorld, getWorldById } from '../data/worlds';
import { CHASSIS_PALETTES } from '../three/characters';
import {
  CodiChassisColor,
  ExecutionResult,
  LanguageCode,
  MissionSpec,
} from '../types/game';

interface MissionOverlayProps {
  mission: MissionSpec;
  lang: LanguageCode;
  totalStars: number;
  collectedCount: number;
  soundEnabled: boolean;
  promptText: string;
  showHintBubble: boolean;
  lastResult: ExecutionResult | null;
  newBadges: string[];
  showBlueprintModal: boolean;
  chassisColor: CodiChassisColor;
  onOpenMap: () => void;
  onSelectMission: (missionId: string) => void;
  onSpeakPrompt: () => void;
  onResetCamera: () => void;
  onToggleSound: () => void;
  onToggleLanguage: () => void;
  onOpenParents: () => void;
  onNextMission: () => void;
  onReplayMission: () => void;
  onTryAgain: () => void;
  onPickBlueprintColor: (color: CodiChassisColor) => void;
  onCloseBlueprint: () => void;
}

export const MissionOverlay: React.FC<MissionOverlayProps> = ({
  mission,
  lang,
  totalStars,
  collectedCount,
  soundEnabled,
  promptText,
  showHintBubble,
  lastResult,
  newBadges,
  showBlueprintModal,
  chassisColor,
  onOpenMap,
  onSelectMission,
  onSpeakPrompt,
  onResetCamera,
  onToggleSound,
  onToggleLanguage,
  onOpenParents,
  onNextMission,
  onReplayMission,
  onTryAgain,
  onPickBlueprintColor,
  onCloseBlueprint,
}) => {
  const t = UI_TEXT[lang];
  const world = getWorldById(mission.worldId);
  const worldMissions = getMissionsForWorld(mission.worldId);
  const guide = CHARACTER_META[mission.guide];
  const totalCollectibles = mission.collectibles.length;

  const prevMission = worldMissions.find((m) => m.index === mission.index - 1);
  const nextMission = worldMissions.find((m) => m.index === mission.index + 1);

  return (
    <>
      {/* Top Perimeter HUD (low-occlusion, pointer-events-none wrapper) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-3 sm:p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Map + World / Mission Stepper */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenMap}
              className="flex items-center gap-1.5 rounded-2xl bg-white/95 border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-800 shadow-md hover:bg-white active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="h-4 w-4 text-sky-600" />
              <span className="hidden sm:inline">{t.adventureMap}</span>
            </button>

            <div className="flex items-center gap-1 rounded-2xl bg-white/95 border border-slate-200 px-2 py-1.5 shadow-md">
              <button
                type="button"
                disabled={!prevMission}
                onClick={() => prevMission && onSelectMission(prevMission.id)}
                aria-label="Previous mission"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="px-1.5 text-center">
                <div className="text-[11px] font-bold text-slate-500 leading-tight whitespace-nowrap">
                  {world.name[lang]} · {mission.index}/10
                </div>
                <div className="font-display text-sm sm:text-base font-bold text-slate-900 leading-tight whitespace-nowrap">
                  {mission.title[lang]}
                </div>
              </div>
              <button
                type="button"
                disabled={!nextMission}
                onClick={() => nextMission && onSelectMission(nextMission.id)}
                aria-label="Next mission"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Right: Collectibles counter, Total Stars, Utilities */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {totalCollectibles > 0 && (
              <div className="hidden md:flex items-center gap-1.5 rounded-2xl bg-white/95 border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800 shadow-md tabular-nums">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>
                  {collectedCount}/{totalCollectibles}
                </span>
              </div>
            )}

            <div className="flex items-center gap-1.5 rounded-2xl bg-white/95 border border-slate-200 px-3 py-2 font-display text-base font-bold text-amber-600 shadow-md tabular-nums">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>{totalStars}</span>
            </div>

            <button
              type="button"
              onClick={onResetCamera}
              title={t.resetCamera}
              aria-label={t.resetCamera}
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-2xl bg-white/95 border border-slate-200 text-slate-700 shadow-md hover:bg-white cursor-pointer"
            >
              <Camera className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleLanguage}
              title="Switch English / Hindi"
              className="flex h-10 items-center gap-1 rounded-2xl bg-white/95 border border-slate-200 px-3 text-xs font-bold text-slate-800 shadow-md hover:bg-white cursor-pointer whitespace-nowrap"
            >
              <Globe className="h-4 w-4 text-sky-600" />
              <span>{lang === 'en' ? 'EN' : 'हिं'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Toggle audio"
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/95 border border-slate-200 text-slate-700 shadow-md hover:bg-white cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-600" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            </button>

            <button
              type="button"
              onClick={onOpenParents}
              aria-label={t.parentCorner}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900/95 text-amber-400 shadow-md hover:bg-slate-800 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact Voice Narration Prompt Strip (top-center, click to replay voice!) */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onSpeakPrompt}
            className="pointer-events-auto flex items-center gap-2.5 max-w-2xl rounded-2xl bg-white/95 border border-slate-200 px-4 py-2 text-left shadow-md transition-transform hover:scale-[1.01] active:scale-99 cursor-pointer"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl text-white shrink-0"
              style={{ backgroundColor: guide.color }}
            >
              <Volume2 className="h-4 w-4" />
            </span>
            <div className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
              <span className="font-display font-bold mr-1.5" style={{ color: guide.color }}>
                {guide.name}:
              </span>
              <span>{showHintBubble ? mission.hintText[lang] : promptText}</span>
            </div>
          </button>
        </div>

        {/* Debug Mission helper indicator */}
        {mission.isDebugMission && !lastResult && (
          <div className="flex justify-center">
            <div className="rounded-xl bg-rose-600/95 px-4 py-1 text-xs font-bold text-white shadow-sm">
              {t.debugBanner}
            </div>
          </div>
        )}
      </div>

      {/* Gentle Positive Try-Again Banner (no harsh failure screen!) */}
      {lastResult && !lastResult.success && (
        <div className="pointer-events-none fixed inset-x-0 top-32 z-30 flex justify-center px-4">
          <div className="pointer-events-auto kid-card flex flex-col sm:flex-row items-center gap-3 rounded-3xl px-5 py-3.5 max-w-xl">
            <div className="text-sm font-bold text-slate-800 text-center sm:text-left">
              {lastResult.reason ? lastResult.reason[lang] : t.almostThere}
            </div>
            <button
              type="button"
              onClick={onTryAgain}
              className="kid-block-shadow flex items-center gap-1.5 rounded-2xl bg-sky-500 px-5 py-2 font-display text-base font-bold text-white hover:bg-sky-400 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.tryAgain}</span>
            </button>
          </div>
        </div>
      )}

      {/* Joyful Victory Celebration Modal */}
      {lastResult && lastResult.success && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="kid-card w-full max-w-md rounded-3xl p-7 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-12 w-12 transition-transform ${
                    s <= lastResult.starsEarned
                      ? 'fill-amber-400 text-amber-500 scale-110'
                      : 'text-slate-200'
                  }`}
                />
              ))}
            </div>

            <h2 className="font-display text-3xl font-bold text-slate-900">{t.missionComplete}</h2>
            <p className="mt-1.5 text-base font-semibold text-slate-600">{t.praise1}</p>

            {newBadges.length > 0 && (
              <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-3">
                <div className="text-xs font-bold text-amber-700 mb-1.5">
                  {lang === 'en' ? 'New Hero Badge Unlocked!' : 'नया हीरो बैज मिला!'}
                </div>
                {newBadges.map((bId) => {
                  const badge = BADGES.find((b) => b.id === bId);
                  if (!badge) return null;
                  return (
                    <div key={bId} className="flex items-center justify-center gap-2 font-display text-base font-bold text-slate-900">
                      <Award className="h-5 w-5 text-amber-600" />
                      <span>{badge.title[lang]}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onReplayMission}
                className="flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 font-display text-base font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <RotateCcw className="h-5 w-5" />
                <span>{t.replay}</span>
              </button>

              <button
                type="button"
                onClick={onNextMission}
                className="kid-block-shadow flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 font-display text-lg font-bold text-white hover:bg-emerald-400 cursor-pointer"
              >
                <span>{t.nextMission}</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Java Castle Interactive Class Blueprint Modal */}
      {showBlueprintModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="kid-card w-full max-w-md rounded-3xl p-6 text-center">
            <div className="text-xs font-bold text-indigo-600">
              class Robot &#123; color &#125;
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">
              {t.blueprintTitle}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {lang === 'en'
                ? 'In Java, a Class is a blueprint! Pick your robot color to create your Robot Object!'
                : 'जावा में क्लास एक ब्लूप्रिंट है! अपना रोबोट बनाने के लिए रंग चुनें!'}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {(Object.keys(CHASSIS_PALETTES) as CodiChassisColor[]).map((col) => {
                const p = CHASSIS_PALETTES[col];
                const selected = chassisColor === col;
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onPickBlueprintColor(col)}
                    className={`flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-sm font-bold cursor-pointer transition-transform hover:scale-105 ${
                      selected ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full" style={{ backgroundColor: p.hex }} />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl bg-slate-900 px-3 py-2 font-code text-xs text-indigo-200">
              Robot codi = new Robot(&quot;{chassisColor}&quot;);
            </div>

            <button
              type="button"
              onClick={onCloseBlueprint}
              className="kid-block-shadow mt-5 w-full rounded-2xl bg-indigo-600 py-3 font-display text-lg font-bold text-white hover:bg-indigo-500 cursor-pointer"
            >
              {t.spawnRobot}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
