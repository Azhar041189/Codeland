import React, { useState } from 'react';
import {
  Award,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ACCESSORIES, BADGES, CHARACTER_META, UI_TEXT } from '../data/translations';
import { getMissionsForWorld, WORLDS } from '../data/worlds';
import {
  getTotalStars,
  getWorldCompletedCount,
  getWorldStars,
  isWorldUnlocked,
} from '../engine/storage';
import { CHASSIS_PALETTES } from '../three/characters';
import {
  CodiAccessory,
  CodiChassisColor,
  LanguageCode,
  PlayerProgress,
  WorldId,
} from '../types/game';

interface AdventureMapProps {
  progress: PlayerProgress;
  lang: LanguageCode;
  soundEnabled: boolean;
  onSelectMission: (worldId: WorldId, missionId: string) => void;
  onEquipAccessory: (acc: CodiAccessory) => void;
  onEquipColor: (col: CodiChassisColor) => void;
  onToggleSound: () => void;
  onOpenParents: () => void;
  onBackToTitle: () => void;
}

type MapTab = 'worlds' | 'wardrobe' | 'badges';

export const AdventureMap: React.FC<AdventureMapProps> = ({
  progress,
  lang,
  soundEnabled,
  onSelectMission,
  onEquipAccessory,
  onEquipColor,
  onToggleSound,
  onOpenParents,
  onBackToTitle,
}) => {
  const [tab, setTab] = useState<MapTab>('worlds');
  const [expandedWorld, setExpandedWorld] = useState<WorldId | null>(null);
  const t = UI_TEXT[lang];
  const totalStars = getTotalStars(progress);

  const openWorld = (worldId: WorldId) => {
    const missions = getMissionsForWorld(worldId);
    // Pick first uncompleted mission or mission 1
    const nextUnfinished = missions.find((m) => !(progress.missionStars[m.id] > 0)) || missions[0];
    onSelectMission(worldId, nextUnfinished.id);
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-slate-900/80 overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-4 bg-white px-4 sm:px-6 py-3.5 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={onBackToTitle}
          className="font-display text-2xl font-bold text-slate-900 tracking-tight cursor-pointer whitespace-nowrap"
        >
          CODELAND
        </button>

        {/* Functional Tab Switcher */}
        <div className="flex items-center gap-1.5 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('worlds')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'worlds' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>{t.worlds}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('wardrobe')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'wardrobe' ? 'bg-violet-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Crown className="h-4 w-4" />
            <span>{t.wardrobe}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('badges')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'badges' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Award className="h-4 w-4" />
            <span>{t.badges}</span>
          </button>
        </div>

        {/* Stars + Utility */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 font-display text-lg font-bold text-amber-600 tabular-nums">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            <span>{totalStars}</span>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle sound"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onOpenParents}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">{t.parentCorner}</span>
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto max-w-6xl">
          {tab === 'worlds' && (
            <>
              {/* Quick Track Launchers: Python City & Java Castle */}
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => openWorld('python_city')}
                  className="flex items-center justify-between rounded-3xl bg-emerald-600 p-5 text-left text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-semibold text-emerald-100">
                      {lang === 'en' ? 'Dedicated Learning Track · Guide: Pyra' : 'पायथन ट्रैक · मार्गदर्शक: पायरा'}
                    </div>
                    <div className="mt-1 font-display text-2xl font-bold">{t.pythonTrack}</div>
                    <div className="mt-1 text-sm text-emerald-50">
                      {lang === 'en'
                        ? 'Visual Python blocks, counting variables & magic functions'
                        : 'पायथन ब्लॉक, वेरिएबल और जादुई फंक्शन सीखें'}
                    </div>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 shrink-0">
                    <ChevronRight className="h-7 w-7" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openWorld('java_castle')}
                  className="flex items-center justify-between rounded-3xl bg-indigo-600 p-5 text-left text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-semibold text-indigo-100">
                      {lang === 'en' ? 'Dedicated Learning Track · Guide: Javo' : 'जावा ट्रैक · मार्गदर्शक: जावो'}
                    </div>
                    <div className="mt-1 font-display text-2xl font-bold">{t.javaTrack}</div>
                    <div className="mt-1 text-sm text-indigo-50">
                      {lang === 'en'
                        ? 'Robot blueprints (Classes), Objects & fun Methods'
                        : 'रोबोट ब्लूप्रिंट (क्लास), ऑब्जेक्ट और मेथड सीखें'}
                    </div>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 shrink-0">
                    <ChevronRight className="h-7 w-7" />
                  </div>
                </button>
              </div>

              {/* All 7 Explorable Worlds Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {WORLDS.map((world) => {
                  const unlocked = isWorldUnlocked(progress, world.id);
                  const wStars = getWorldStars(progress, world.id);
                  const wCompleted = getWorldCompletedCount(progress, world.id);
                  const missions = getMissionsForWorld(world.id);
                  const guide = CHARACTER_META[world.guide];
                  const isOpen = expandedWorld === world.id;

                  return (
                    <div
                      key={world.id}
                      className="rounded-3xl bg-white p-5 shadow-md border-2 border-slate-100 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-slate-500">
                              {t.world} {world.order} · {guide.name}
                            </div>
                            <h3 className="mt-0.5 font-display text-2xl font-bold text-slate-900">
                              {world.name[lang]}
                            </h3>
                          </div>
                          <div
                            className="flex h-11 w-11 items-center justify-center rounded-2xl font-display text-lg font-bold text-white shrink-0"
                            style={{ backgroundColor: world.accentHex }}
                          >
                            {world.order}
                          </div>
                        </div>

                        <p className="mt-1.5 text-sm text-slate-600">{world.subtitle[lang]}</p>
                        <p className="mt-2 text-xs font-semibold text-slate-500">
                          {world.conceptsSummary[lang]}
                        </p>

                        {/* Progress Bar */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums mb-1.5">
                            <span>{wCompleted} / 10 {t.mission}s</span>
                            <span className="flex items-center gap-1 text-amber-600">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                              {wStars} / 30
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${(wCompleted / 10) * 100}%`,
                                backgroundColor: world.accentHex,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                        {unlocked ? (
                          <>
                            <button
                              type="button"
                              onClick={() => openWorld(world.id)}
                              className="flex-1 rounded-2xl py-2.5 px-4 font-display text-base font-bold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
                              style={{ backgroundColor: world.accentHex }}
                            >
                              {wCompleted > 0
                                ? lang === 'en'
                                  ? 'Continue'
                                  : 'जारी रखें'
                                : lang === 'en'
                                ? 'Explore World'
                                : 'खेलें'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedWorld(isOpen ? null : world.id)}
                              className="rounded-2xl bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                            >
                              {isOpen ? (lang === 'en' ? 'Hide 1–10' : 'छुपाएँ') : '1–10'}
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 py-2">
                            <Lock className="h-4 w-4" />
                            <span>
                              {lang === 'en'
                                ? `Earn ${world.unlockStarsRequired} stars to unlock`
                                : `खोलने के लिए ${world.unlockStarsRequired} तारे जीतें`}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Expandable 1..10 Mission Selector */}
                      {isOpen && unlocked && (
                        <div className="mt-3 grid grid-cols-5 gap-2 pt-2 border-t border-slate-100">
                          {missions.map((m) => {
                            const mStars = progress.missionStars[m.id] || 0;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => onSelectMission(world.id, m.id)}
                                title={m.title[lang]}
                                className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs font-bold transition-transform hover:scale-105 cursor-pointer ${
                                  mStars > 0
                                    ? 'bg-amber-50 border border-amber-300 text-amber-800'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                <span className="tabular-nums">{m.index}</span>
                                <div className="flex gap-0.5 mt-0.5">
                                  {[1, 2, 3].map((s) => (
                                    <Star
                                      key={s}
                                      className={`h-2.5 w-2.5 ${
                                        s <= mStars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'wardrobe' && (
            <div className="rounded-3xl bg-white p-6 shadow-md">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {lang === 'en' ? 'Customize Your 3D Robot Codi!' : 'अपने 3D रोबोट कोडी को सजाएँ!'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {lang === 'en'
                  ? 'Pick Codi’s paint color and unlock magical 3D hats by collecting stars!'
                  : 'तारे जीतकर कोडी के लिए रंग और जादुई 3D टोपियाँ अनलॉक करें!'}
              </p>

              {/* Color Swatches */}
              <div className="mt-6">
                <h3 className="text-sm font-bold text-slate-700 mb-3">
                  {lang === 'en' ? 'Robot Paint Color' : 'रोबोट का रंग'}
                </h3>
                <div className="flex flex-wrap gap-3">
                  {(Object.keys(CHASSIS_PALETTES) as CodiChassisColor[]).map((cKey) => {
                    const p = CHASSIS_PALETTES[cKey];
                    const active = progress.equippedColor === cKey;
                    return (
                      <button
                        key={cKey}
                        type="button"
                        onClick={() => onEquipColor(cKey)}
                        className={`flex items-center gap-2.5 rounded-2xl border-2 px-4 py-3 font-bold text-sm transition-transform hover:scale-105 cursor-pointer ${
                          active ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <span
                          className="h-6 w-6 rounded-full border border-black/15"
                          style={{ backgroundColor: p.hex }}
                        />
                        <span>{p.label}</span>
                        {active && <Check className="h-4 w-4 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3D Hats & Accessories */}
              <div className="mt-8">
                <h3 className="text-sm font-bold text-slate-700 mb-3">
                  {lang === 'en' ? 'Magical 3D Hats' : 'जादुई 3D टोपियाँ'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {ACCESSORIES.map((acc) => {
                    const unlocked = totalStars >= acc.starsRequired;
                    const equipped = progress.equippedAccessory === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => unlocked && onEquipAccessory(acc.id)}
                        className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-transform ${
                          equipped
                            ? 'border-violet-600 bg-violet-50'
                            : unlocked
                            ? 'border-slate-200 bg-white hover:scale-[1.02] cursor-pointer'
                            : 'border-slate-100 bg-slate-50 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                            style={{ backgroundColor: acc.swatch }}
                          >
                            {unlocked ? <Sparkles className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                          </span>
                          {equipped && (
                            <span className="text-xs font-bold text-violet-700">
                              {lang === 'en' ? 'Wearing' : 'पहना हुआ'}
                            </span>
                          )}
                        </div>
                        <div className="mt-3 font-display text-lg font-bold text-slate-900">
                          {acc.name[lang]}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-slate-500 tabular-nums">
                          {acc.starsRequired === 0
                            ? lang === 'en'
                              ? 'Always Unlocked'
                              : 'हमेशा खुला'
                            : `${acc.starsRequired} ${t.stars}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'badges' && (
            <div className="rounded-3xl bg-white p-6 shadow-md">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {lang === 'en' ? 'Your Magical Hero Badges' : 'आपके जादुई हीरो बैज'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {lang === 'en'
                  ? 'Every puzzle you try and solve earns shining badges!'
                  : 'हर पहेली सुलझाने पर चमकते बैज जीतें!'}
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {BADGES.map((badge) => {
                  const earned = progress.badgesUnlocked.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`flex items-center gap-4 rounded-2xl border-2 p-4 ${
                        earned ? 'border-amber-200 bg-amber-50/60' : 'border-slate-100 bg-slate-50 opacity-60'
                      }`}
                    >
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shrink-0"
                        style={{ backgroundColor: earned ? badge.color : '#94A3B8' }}
                      >
                        <Award className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-display text-lg font-bold text-slate-900">
                          {badge.title[lang]}
                        </div>
                        <div className="text-xs text-slate-600">{badge.description[lang]}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
