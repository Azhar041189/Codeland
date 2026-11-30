import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Code2,
  GitBranch,
  Hand,
  Lightbulb,
  Music,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Sparkles,
  Square,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { BLOCK_META, CONDITION_LABELS, UI_TEXT } from '../data/translations';
import { generateJavaLines, generatePythonLines } from '../engine/codeGenerator';
import {
  BlockType,
  CodiChassisColor,
  CodeTrack,
  ConditionKind,
  LanguageCode,
  MissionSpec,
  ProgramBlock,
} from '../types/game';

const CONDITIONS: ConditionKind[] = ['wall_ahead', 'star_ahead', 'green_tile', 'gem_ahead'];

export function BlockIcon({ type, className = 'h-5 w-5' }: { type: BlockType; className?: string }) {
  switch (type) {
    case 'move_forward':
      return <ArrowUp className={className} strokeWidth={3} />;
    case 'move_backward':
      return <ArrowDown className={className} strokeWidth={3} />;
    case 'turn_left':
      return <RotateCcw className={className} strokeWidth={3} />;
    case 'turn_right':
      return <RotateCw className={className} strokeWidth={3} />;
    case 'jump':
      return <ArrowUp className={className} strokeWidth={3} />;
    case 'collect':
      return <Hand className={className} strokeWidth={2.5} />;
    case 'repeat':
      return <Repeat className={className} strokeWidth={2.8} />;
    case 'if_cond':
      return <GitBranch className={className} strokeWidth={2.8} />;
    case 'else_branch':
      return <GitBranch className={`${className} rotate-180`} strokeWidth={2.8} />;
    case 'play_sound':
      return <Music className={className} strokeWidth={2.6} />;
    case 'dance':
      return <Sparkles className={className} strokeWidth={2.6} />;
    case 'magic_move':
      return <Wand2 className={className} strokeWidth={2.6} />;
  }
}

interface CodingDockProps {
  mission: MissionSpec;
  program: ProgramBlock[];
  activeBlockId: string | null;
  isRunning: boolean;
  lang: LanguageCode;
  showCodeAllowed: boolean;
  codeTrack: CodeTrack;
  collectedCount: number;
  chassisColor: CodiChassisColor;
  onAddBlock: (type: BlockType) => void;
  onRemoveBlock: (id: string) => void;
  onUpdateBlock: (id: string, patch: Partial<ProgramBlock>) => void;
  onReorderBlocks: (fromIndex: number, toIndex: number) => void;
  onClear: () => void;
  onPlay: () => void;
  onStop: () => void;
  onHint: () => void;
  onChangeCodeTrack: (track: CodeTrack) => void;
}

export const CodingDock: React.FC<CodingDockProps> = ({
  mission,
  program,
  activeBlockId,
  isRunning,
  lang,
  showCodeAllowed,
  codeTrack,
  collectedCount,
  chassisColor,
  onAddBlock,
  onRemoveBlock,
  onUpdateBlock,
  onReorderBlocks,
  onClear,
  onPlay,
  onStop,
  onHint,
  onChangeCodeTrack,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [codeDrawerOpen, setCodeDrawerOpen] = useState(
    mission.worldId === 'python_city' || mission.worldId === 'java_castle'
  );
  const [draggedPaletteType, setDraggedPaletteType] = useState<BlockType | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const t = UI_TEXT[lang];

  // Primitive actions available for cycling inside Repeat / If / Else blocks
  const innerActionOptions: BlockType[] = mission.allowedBlocks.filter(
    (bt) => bt !== 'repeat' && bt !== 'if_cond' && bt !== 'else_branch'
  );
  const safeInnerOptions: BlockType[] =
    innerActionOptions.length > 0 ? innerActionOptions : ['move_forward', 'jump', 'turn_left', 'turn_right'];

  const cycleInnerAction = (current: BlockType | undefined): BlockType => {
    const idx = safeInnerOptions.indexOf(current || safeInnerOptions[0]);
    return safeInnerOptions[(idx + 1) % safeInnerOptions.length];
  };

  const cycleCondition = (current: ConditionKind | undefined): ConditionKind => {
    const idx = CONDITIONS.indexOf(current || 'wall_ahead');
    return CONDITIONS[(idx + 1) % CONDITIONS.length];
  };

  const activeTrack: 'python' | 'java' = codeTrack === 'java' ? 'java' : 'python';
  const codeLines =
    activeTrack === 'java'
      ? generateJavaLines(mission, program, collectedCount, chassisColor)
      : generatePythonLines(mission, program, collectedCount);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-2.5 sm:px-4 pb-2.5 sm:pb-4">
      {/* Optional Parent-Guided Python / Java Code Peek (compact floating strip directly above dock when open) */}
      {showCodeAllowed && codeDrawerOpen && !collapsed && (
        <div className="pointer-events-auto mb-2 w-full max-w-4xl rounded-2xl bg-slate-900/95 border border-slate-700 px-4 py-2.5 text-slate-100 shadow-xl">
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-slate-700/80">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-bold text-slate-200">
                {activeTrack === 'python' ? 'Python Live Preview' : 'Java Live Preview'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChangeCodeTrack('python')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  activeTrack === 'python' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Python
              </button>
              <button
                type="button"
                onClick={() => onChangeCodeTrack('java')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  activeTrack === 'java' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Java
              </button>
              <button
                type="button"
                onClick={() => setCodeDrawerOpen(false)}
                aria-label="Hide code preview"
                className="ml-1 rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <pre className="font-code text-xs sm:text-sm leading-relaxed max-h-28 overflow-y-auto rail-scroll">
            {codeLines.map((line, i) => {
              const isHighlighted = Boolean(activeBlockId && line.blockId === activeBlockId);
              return (
                <div
                  key={i}
                  className={`px-2 rounded transition-colors ${
                    isHighlighted
                      ? 'bg-amber-400/25 text-amber-200 font-semibold'
                      : line.isComment
                      ? 'text-slate-400 italic'
                      : line.isHeader
                      ? 'text-sky-300'
                      : 'text-emerald-200'
                  }`}
                >
                  {line.text || '\u00A0'}
                </div>
              );
            })}
          </pre>
        </div>
      )}

      {/* Collapse / Expand Handle (Zen Mode for admiring the 3D world) */}
      <div className="pointer-events-auto mb-1 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center gap-1.5 rounded-t-2xl bg-white/95 border border-b-0 border-slate-200 px-4 py-1 text-xs font-bold text-slate-700 shadow-sm hover:bg-white cursor-pointer whitespace-nowrap"
        >
          {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          <span>{collapsed ? t.showDock : t.hideDock}</span>
        </button>

        {showCodeAllowed && !collapsed && (
          <button
            type="button"
            onClick={() => setCodeDrawerOpen((o) => !o)}
            className={`flex items-center gap-1.5 rounded-t-2xl border border-b-0 px-3.5 py-1 text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap ${
              codeDrawerOpen
                ? 'bg-slate-900 border-slate-700 text-emerald-300'
                : 'bg-white/95 border-slate-200 text-slate-700 hover:bg-white'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{t.codePeek}</span>
          </button>
        )}
      </div>

      {/* Unified Collapsible Bottom Coding Dock */}
      {!collapsed && (
        <div className="pointer-events-auto kid-card w-full max-w-4xl rounded-3xl p-3 sm:p-4">
          {/* Row 1: Program Sequence Rail (Drop Zone) + Primary PLAY CTA */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedPaletteType) {
                  onAddBlock(draggedPaletteType);
                  setDraggedPaletteType(null);
                }
                setDraggedIndex(null);
              }}
              className="rail-scroll flex-1 min-h-[70px] flex items-center gap-2 overflow-x-auto rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 px-3 py-2"
            >
              {program.length === 0 ? (
                <div className="w-full text-center text-sm font-semibold text-slate-500 py-1">
                  {t.dropBlocksHere}
                </div>
              ) : (
                program.map((block, index) => {
                  const meta = BLOCK_META[block.type];
                  const isActive = activeBlockId === block.id;
                  return (
                    <div
                      key={block.id}
                      draggable={!isRunning}
                      onDragStart={() => setDraggedIndex(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        if (draggedIndex !== null && draggedIndex !== index) {
                          onReorderBlocks(draggedIndex, index);
                        } else if (draggedPaletteType) {
                          onAddBlock(draggedPaletteType);
                        }
                        setDraggedIndex(null);
                        setDraggedPaletteType(null);
                      }}
                      className={`kid-block-shadow relative flex items-center gap-1.5 rounded-2xl px-3 py-2 font-display text-sm font-bold shrink-0 transition-transform select-none ${
                        isActive ? 'scale-110 ring-4 ring-amber-300 z-10' : ''
                      }`}
                      style={{
                        backgroundColor: meta.colorBg,
                        color: meta.colorText,
                        borderBottom: `4px solid ${meta.colorBorder}`,
                      }}
                    >
                      <span className="text-[11px] opacity-80 tabular-nums">{index + 1}</span>
                      <BlockIcon type={block.type} className="h-4 w-4 shrink-0" />
                      <span className="whitespace-nowrap">{meta.shortLabel[lang]}</span>

                      {/* Repeat controls: count + inner action */}
                      {block.type === 'repeat' && (
                        <div className="flex items-center gap-1 ml-1">
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() =>
                              onUpdateBlock(block.id, {
                                repeatCount: ((block.repeatCount || 3) - 1) % 4 + 2,
                              })
                            }
                            className="rounded-lg bg-white/25 hover:bg-white/35 px-1.5 py-0.5 text-xs font-extrabold tabular-nums cursor-pointer"
                            title="Change repeat count"
                          >
                            ×{block.repeatCount || 3}
                          </button>
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() =>
                              onUpdateBlock(block.id, {
                                repeatAction: cycleInnerAction(block.repeatAction),
                              })
                            }
                            className="rounded-lg bg-slate-900/30 hover:bg-slate-900/45 px-2 py-0.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                            title="Change repeated action"
                          >
                            {BLOCK_META[block.repeatAction || 'move_forward'].shortLabel[lang]}
                          </button>
                        </div>
                      )}

                      {/* IF controls: condition + thenAction */}
                      {block.type === 'if_cond' && (
                        <div className="flex items-center gap-1 ml-1">
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() =>
                              onUpdateBlock(block.id, {
                                condition: cycleCondition(block.condition),
                              })
                            }
                            className="rounded-lg bg-white/25 hover:bg-white/35 px-1.5 py-0.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                            title="Change condition"
                          >
                            {CONDITION_LABELS[block.condition || 'wall_ahead'][lang]}
                          </button>
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() =>
                              onUpdateBlock(block.id, {
                                thenAction: cycleInnerAction(block.thenAction),
                              })
                            }
                            className="rounded-lg bg-slate-900/30 hover:bg-slate-900/45 px-2 py-0.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                            title="Change action"
                          >
                            → {BLOCK_META[block.thenAction || 'jump'].shortLabel[lang]}
                          </button>
                        </div>
                      )}

                      {/* ELSE controls */}
                      {block.type === 'else_branch' && (
                        <button
                          type="button"
                          disabled={isRunning}
                          onClick={() =>
                            onUpdateBlock(block.id, {
                              elseAction: cycleInnerAction(block.elseAction),
                            })
                          }
                          className="ml-1 rounded-lg bg-slate-900/30 hover:bg-slate-900/45 px-2 py-0.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                          title="Change else action"
                        >
                          → {BLOCK_META[block.elseAction || 'turn_right'].shortLabel[lang]}
                        </button>
                      )}

                      {!isRunning && (
                        <button
                          type="button"
                          onClick={() => onRemoveBlock(block.id)}
                          aria-label={`Remove ${meta.label.en}`}
                          className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/20 hover:bg-black/35 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Action Buttons: PLAY / STOP, Clear, Hint */}
            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={onHint}
                disabled={isRunning}
                title={t.hint}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 hover:bg-amber-200 disabled:opacity-50 cursor-pointer"
              >
                <Lightbulb className="h-6 w-6" />
              </button>

              <button
                type="button"
                onClick={onClear}
                disabled={isRunning || program.length === 0}
                title={t.clear}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-rose-100 hover:text-rose-600 disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="h-5 w-5" />
              </button>

              {isRunning ? (
                <button
                  type="button"
                  onClick={onStop}
                  className="kid-block-shadow flex h-12 items-center gap-2 rounded-2xl bg-rose-500 px-6 font-display text-lg font-bold text-white hover:bg-rose-600 cursor-pointer whitespace-nowrap"
                >
                  <Square className="h-5 w-5 fill-white" />
                  <span>{t.stop}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onPlay}
                  className="kid-block-shadow flex h-12 items-center gap-2 rounded-2xl bg-emerald-500 px-7 font-display text-lg font-bold text-white hover:bg-emerald-400 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-5 w-5 fill-white" />
                  <span>{t.play}</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Colorful Preschool Block Palette (Tap or Drag!) */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {mission.allowedBlocks.map((type) => {
              const meta = BLOCK_META[type];
              return (
                <button
                  key={type}
                  type="button"
                  draggable={!isRunning}
                  disabled={isRunning}
                  onDragStart={() => setDraggedPaletteType(type)}
                  onDragEnd={() => setDraggedPaletteType(null)}
                  onClick={() => onAddBlock(type)}
                  className="kid-block-shadow flex items-center gap-2 rounded-2xl px-4 py-2.5 font-display text-sm sm:text-base font-bold transition-transform hover:scale-[1.04] active:scale-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: meta.colorBg,
                    color: meta.colorText,
                    borderBottom: `4px solid ${meta.colorBorder}`,
                  }}
                >
                  <BlockIcon type={type} className="h-5 w-5 shrink-0" />
                  <span>{meta.label[lang]}</span>
                  {type === 'magic_move' && mission.magicMoveMacro && (
                    <span className="rounded-lg bg-white/25 px-1.5 py-0.5 text-[11px] font-semibold">
                      {mission.magicMoveMacro.map((m) => BLOCK_META[m].shortLabel[lang]).join('+')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
