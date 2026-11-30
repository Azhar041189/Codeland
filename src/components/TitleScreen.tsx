import React, { useEffect } from 'react';
import { Globe, LayoutGrid, Play, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { UI_TEXT } from '../data/translations';
import { LanguageCode } from '../types/game';

interface TitleScreenProps {
  lang: LanguageCode;
  soundEnabled: boolean;
  totalStars: number;
  onStart: () => void;
  onToggleLanguage: () => void;
  onToggleSound: () => void;
  onOpenParents: () => void;
  onOpenUniverseHub?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  soundEnabled,
  totalStars,
  onStart,
  onToggleLanguage,
  onToggleSound,
  onOpenParents,
  onOpenUniverseHub,
}) => {
  const t = UI_TEXT[lang];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8">
      {/* Top quiet utility row */}
      <div className="flex items-center justify-between">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="flex items-center gap-2 rounded-2xl bg-white/95 px-4 py-2.5 text-sm font-bold text-slate-800 shadow-md transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Globe className="h-4 w-4 text-sky-600" />
            <span>{lang === 'en' ? 'English · हिंदी' : 'हिंदी · English'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute audio' : 'Unmute audio'}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/95 text-slate-800 shadow-md transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-5 w-5 text-emerald-600" /> : <VolumeX className="h-5 w-5 text-slate-400" />}
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {onOpenUniverseHub && (
            <button
              type="button"
              onClick={onOpenUniverseHub}
              className="flex items-center gap-2 rounded-2xl bg-indigo-600/95 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <LayoutGrid className="h-4 w-4 text-sky-200" />
              <span>Universe Hub</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenParents}
            className="flex items-center gap-2 rounded-2xl bg-slate-900/90 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            <span>{t.parentCorner}</span>
          </button>
        </div>
      </div>

      {/* Upper-center bespoke SVG Title Lockup positioned in sky negative space above Codi & friends */}
      <div className="mx-auto flex flex-col items-center text-center -mt-12 sm:-mt-16">
        <svg
          viewBox="0 0 640 132"
          className="w-[min(560px,90vw)] h-auto drop-shadow-[0_10px_20px_rgba(15,23,42,0.28)]"
          role="img"
          aria-label="CODELAND"
        >
          <defs>
            <linearGradient id="codelandFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#FB923C" />
            </linearGradient>
          </defs>
          {/* Subtle glowing crown star above O */}
          <path
            d="M192 8 L197 20 L210 21 L200 30 L203 42 L192 36 L181 42 L184 30 L174 21 L187 20 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text
            x="320"
            y="104"
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="94"
            letterSpacing="4"
            fill="#0F172A"
            stroke="#0F172A"
            strokeWidth="16"
            strokeLinejoin="round"
          >
            CODELAND
          </text>
          <text
            x="320"
            y="99"
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="94"
            letterSpacing="4"
            fill="url(#codelandFill)"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinejoin="round"
          >
            CODELAND
          </text>
        </svg>

        <p className="mt-1 max-w-xl rounded-2xl bg-slate-900/75 px-5 py-2 text-base sm:text-lg font-display font-semibold text-white shadow-sm">
          {t.tagline}
        </p>
      </div>

      {/* Bottom CTA + flat control hint */}
      <div className="flex flex-col items-center gap-3 pb-1">
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onStart}
            className="kid-block-shadow flex items-center gap-3 rounded-3xl bg-emerald-500 border-4 border-white px-9 py-4 text-2xl font-display font-bold text-white transition-transform hover:scale-[1.04] hover:bg-emerald-400 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-7 w-7 fill-white" />
            <span>{t.playAdventure}</span>
          </button>

          {totalStars > 0 && (
            <div className="text-sm font-bold text-slate-900 bg-white/90 px-4 py-1 rounded-xl tabular-nums shadow-sm">
              {totalStars} {t.stars}
            </div>
          )}
        </div>

        <p className="rounded-xl bg-slate-900/70 px-4 py-1.5 text-xs sm:text-sm font-medium text-white/95">
          {t.controlHint}
        </p>
      </div>
    </div>
  );
};
