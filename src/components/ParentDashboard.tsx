import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Code2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { computeAnalytics, getWorldCompletedCount, getWorldStars } from '../engine/storage';
import { ParentSettings, PlayerProgress } from '../types/game';

interface ParentDashboardProps {
  progress: PlayerProgress;
  onUpdateSettings: (patch: Partial<ParentSettings>) => void;
  onResetProgress: () => void;
  onSwitchProfile?: () => void;
  onClose: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  progress,
  onUpdateSettings,
  onResetProgress,
  onSwitchProfile,
  onClose,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinSaved, setPinSaved] = useState(false);

  const analytics = useMemo(() => computeAnalytics(progress), [progress]);

  const handleDigit = (d: string) => {
    const next = (pinInput + d).slice(0, 4);
    setPinInput(next);
    setPinError(false);
    if (next.length === 4) {
      if (next === progress.settings.pin) {
        setUnlocked(true);
      } else {
        setPinError(true);
        setTimeout(() => setPinInput(''), 350);
      }
    }
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  if (!unlocked) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
        <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900">
              <Lock className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-xl font-bold">Parent Area</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close parent gate"
              className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-2 text-sm text-slate-600">
            Enter your 4-digit Parent PIN to view learning insights and safety settings.
          </p>
          <p className="mt-1 text-xs text-slate-400">Default PIN: 1234</p>

          {/* PIN Dots */}
          <div className="mt-5 flex justify-center gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-4 w-4 rounded-full border-2 transition-colors ${
                  pinError
                    ? 'border-rose-500 bg-rose-500'
                    : i < pinInput.length
                    ? 'border-indigo-600 bg-indigo-600'
                    : 'border-slate-300 bg-white'
                }`}
              />
            ))}
          </div>

          {pinError && (
            <p className="mt-2 text-center text-xs font-semibold text-rose-600">
              Incorrect PIN — try 1234
            </p>
          )}

          {/* Numeric Keypad */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, idx) => {
              if (!key) return <div key={`spacer-${idx}`} />;
              return (
                <button
                  key={`digit-${key}`}
                  type="button"
                  onClick={() => {
                    if (key === '⌫') setPinInput((p) => p.slice(0, -1));
                    else handleDigit(key);
                  }}
                  className="rounded-2xl bg-slate-100 py-3 font-display text-xl font-bold text-slate-800 hover:bg-slate-200 active:scale-95 cursor-pointer tabular-nums"
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-6">
      <div className="flex h-full max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-slate-50 shadow-2xl border border-slate-200">
        {/* Header */}
        <header className="flex items-center justify-between bg-white px-6 py-4 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                CODELAND Parent Dashboard
              </h2>
              <p className="text-xs text-slate-500">
                Local-first privacy · Zero personal child data collected
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onSwitchProfile && (
              <button
                type="button"
                onClick={onSwitchProfile}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2 text-xs sm:text-sm font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
              >
                <Users className="h-4 w-4" />
                <span>Switch Learner</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
              <span>Return to Game</span>
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white p-4 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Time Learning</span>
                <Clock className="h-4 w-4 text-sky-600" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
                {formatTime(progress.totalSecondsPlayed)}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Activities Completed</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
                {analytics.completedActivities} / {analytics.totalActivities}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Worlds Mastered</span>
                <TrendingUp className="h-4 w-4 text-violet-600" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
                {analytics.worldsCompleted} / {analytics.totalWorlds}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Stars Collected</span>
                <Star className="h-4 w-4 text-amber-500 fill-amber-400" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
                {analytics.totalStars} / {analytics.maxStars}
              </div>
            </div>
          </div>

          {/* Python & Java Separate Learning Track Progress */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white p-5 border border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Python Learning Track
                </h3>
                <span className="text-sm font-bold text-emerald-700 tabular-nums">
                  {analytics.pythonProgress.completed}/{analytics.pythonProgress.total} ({analytics.pythonProgress.percent}%)
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Commands · Counting Variables · Loops · Conditionals · Reusable Functions
              </p>
              <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${analytics.pythonProgress.percent}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Java Learning Track
                </h3>
                <span className="text-sm font-bold text-indigo-700 tabular-nums">
                  {analytics.javaProgress.completed}/{analytics.javaProgress.total} ({analytics.javaProgress.percent}%)
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Robot Objects · Class Blueprints · Methods · Loops · Debugging
              </p>
              <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{ width: `${analytics.javaProgress.percent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Strengths & Areas to Practice + World Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white p-5 border border-slate-200 space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Strengths & Guided Practice
              </h3>

              <div>
                <div className="text-xs font-bold text-emerald-700 mb-1.5">Strongest Concepts</div>
                {analytics.strengths.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Complete a few activities to see your child’s strongest coding skills here.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {analytics.strengths.map((c) => (
                      <li key={c.concept} className="flex items-center justify-between text-sm text-slate-700">
                        <span>{c.label}</span>
                        <span className="text-xs font-semibold text-slate-500 tabular-nums">
                          {c.completed}/{c.total} done · {c.avgAttempts} avg tries
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <div className="text-xs font-bold text-amber-700 mb-1.5">Recommended Next Concepts</div>
                <ul className="space-y-1.5">
                  {analytics.needsPractice.map((c) => (
                    <li key={c.concept} className="flex items-center justify-between text-sm text-slate-700">
                      <span>{c.label}</span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        {c.completed}/{c.total} done
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 7 Worlds Progress */}
            <div className="rounded-2xl bg-white p-5 border border-slate-200">
              <h3 className="font-display text-lg font-bold text-slate-900 mb-3">
                Progress Across All 7 Worlds
              </h3>
              <div className="space-y-2.5">
                {WORLDS.map((w) => {
                  const done = getWorldCompletedCount(progress, w.id);
                  const stars = getWorldStars(progress, w.id);
                  return (
                    <div key={w.id}>
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1 tabular-nums">
                        <span>
                          {w.order}. {w.name.en}
                        </span>
                        <span className="text-slate-500">
                          {done}/10 missions · {stars} stars
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(done / 10) * 100}%`, backgroundColor: w.accentHex }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Controls & Child Safety Settings */}
          <div className="rounded-2xl bg-white p-5 border border-slate-200">
            <h3 className="font-display text-lg font-bold text-slate-900 mb-4">
              Learning Display & Safety Controls
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Toggle Advanced Code Display */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Code2 className="h-4 w-4 text-emerald-600" />
                    <span>Show Python & Java Code Preview</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Turn off for younger 4-year-olds to focus purely on visual blocks.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ showCodePanel: !progress.settings.showCodePanel })
                  }
                  className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
                    progress.settings.showCodePanel
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {progress.settings.showCodePanel ? 'Enabled' : 'Hidden'}
                </button>
              </div>

              {/* Toggle Free Explore */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-slate-800">Free Explore All 7 Worlds</div>
                  <p className="text-xs text-slate-500">
                    Allow visiting any world immediately or require stars to unlock sequentially.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      freeExploreAllWorlds: !progress.settings.freeExploreAllWorlds,
                    })
                  }
                  className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
                    progress.settings.freeExploreAllWorlds
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {progress.settings.freeExploreAllWorlds ? 'All Open' : 'Star Unlock'}
                </button>
              </div>

              {/* Session Limit */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Daily Session Time Limit
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 10, 15, 20, 30].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onUpdateSettings({ sessionLimitMinutes: mins })}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer tabular-nums ${
                        progress.settings.sessionLimitMinutes === mins
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {mins === 0 ? 'Unlimited' : `${mins} min`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Volume & Voice */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Audio Volume ({Math.round(progress.settings.volume * 100)}%)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={progress.settings.volume}
                    onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
                    className="flex-1 accent-indigo-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ musicEnabled: !progress.settings.musicEnabled })
                    }
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      progress.settings.musicEnabled
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    Music {progress.settings.musicEnabled ? 'On' : 'Off'}
                  </button>
                </div>
              </div>

              {/* Update Parent PIN */}
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Update 4-Digit PIN
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="New 4-digit PIN"
                    value={newPin}
                    onChange={(e) => {
                      setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setPinSaved(false);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  disabled={newPin.length !== 4}
                  onClick={() => {
                    onUpdateSettings({ pin: newPin });
                    setNewPin('');
                    setPinSaved(true);
                  }}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                >
                  Save PIN
                </button>
                {pinSaved && <span className="text-xs font-bold text-emerald-600">Saved</span>}
              </div>

              {/* Privacy & Reset */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <span className="text-xs text-slate-500">
                  All learning data stays privately on this device.
                </span>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Progress</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Learning History Log */}
          <div className="rounded-2xl bg-white p-5 border border-slate-200">
            <h3 className="font-display text-lg font-bold text-slate-900 mb-3">
              Recent Learning History
            </h3>
            {progress.history.length === 0 ? (
              <p className="text-sm text-slate-500">
                No missions attempted yet. Once your child plays, every completed adventure and concept practiced will appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Activity</th>
                      <th className="py-2 pr-4 font-semibold">Track</th>
                      <th className="py-2 pr-4 font-semibold">Result</th>
                      <th className="py-2 pr-4 font-semibold tabular-nums">Stars</th>
                      <th className="py-2 font-semibold tabular-nums">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {progress.history.slice(0, 12).map((h) => (
                      <tr key={h.id}>
                        <td className="py-2.5 pr-4 font-semibold text-slate-800">{h.missionTitle}</td>
                        <td className="py-2.5 pr-4 text-slate-600 capitalize">{h.track}</td>
                        <td className="py-2.5 pr-4">
                          <span className={h.success ? 'font-bold text-emerald-700' : 'text-amber-700'}>
                            {h.success ? 'Solved' : 'Practicing'}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 tabular-nums font-semibold text-amber-600">
                          {h.starsEarned > 0 ? `${h.starsEarned} / 3` : '—'}
                        </td>
                        <td className="py-2.5 text-slate-500 tabular-nums">
                          {new Date(h.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
