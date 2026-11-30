export type LanguageCode = 'en' | 'hi';

export type ScreenMode = 'title' | 'map' | 'playing';

export type CodeTrack = 'visual' | 'python' | 'java';

export type WorldId =
  | 'color_forest'
  | 'sequence_island'
  | 'loop_mountain'
  | 'decision_desert'
  | 'python_city'
  | 'java_castle'
  | 'coding_galaxy';

export type CharacterId = 'codi' | 'pyra' | 'javo' | 'loopi' | 'logic';

export type Direction = 0 | 1 | 2 | 3; // 0: North (-Z), 1: East (+X), 2: South (+Z), 3: West (-X)

export type BlockType =
  | 'move_forward'
  | 'move_backward'
  | 'turn_left'
  | 'turn_right'
  | 'jump'
  | 'collect'
  | 'repeat'
  | 'if_cond'
  | 'else_branch'
  | 'play_sound'
  | 'dance'
  | 'magic_move';

export type ConditionKind = 'star_ahead' | 'wall_ahead' | 'green_tile' | 'gem_ahead';

export interface ProgramBlock {
  id: string;
  type: BlockType;
  repeatCount?: number; // 2..5 for 'repeat'
  repeatAction?: BlockType; // inner action for repeat (preschool-friendly 1-slot loop!)
  repeatAction2?: BlockType; // optional second action in repeat for patterns
  condition?: ConditionKind; // for 'if_cond'
  thenAction?: BlockType; // action when if_cond is true
  elseAction?: BlockType; // action for 'else_branch'
}

export type TileType =
  | 'ground'
  | 'water'
  | 'bridge'
  | 'obstacle'
  | 'color_red'
  | 'color_yellow'
  | 'color_blue'
  | 'color_green'
  | 'sensor_gate'
  | 'bounce'
  | 'portal';

export interface GridCoord {
  x: number;
  z: number;
}

export interface TileSpec {
  x: number;
  z: number;
  type: TileType;
  label?: string;
}

export interface CollectibleSpec {
  id: string;
  x: number;
  z: number;
  kind: 'star' | 'gem' | 'treasure' | 'apple' | 'key';
  color?: string;
}

export type LearningConcept =
  | 'colors_patterns'
  | 'sequencing'
  | 'loops'
  | 'conditionals'
  | 'python_commands'
  | 'python_variables'
  | 'python_functions'
  | 'java_objects'
  | 'java_classes'
  | 'java_methods'
  | 'debugging'
  | 'creative_logic';

export interface MissionSpec {
  id: string;
  worldId: WorldId;
  index: number; // 1..10
  title: { en: string; hi: string };
  voicePrompt: { en: string; hi: string };
  hintText: { en: string; hi: string };
  guide: CharacterId;
  concept: LearningConcept;
  codeTrackDefault: CodeTrack;
  gridCols: number;
  gridRows: number;
  start: GridCoord;
  startDir: Direction;
  goal?: GridCoord; // Reaching goal (treasure/portal/pad)
  requireCollectAll?: boolean;
  requireDance?: boolean;
  requireSound?: boolean;
  requireJumps?: number;
  requireColorSequence?: TileType[];
  tiles: TileSpec[];
  collectibles: CollectibleSpec[];
  allowedBlocks: BlockType[];
  initialProgram?: Omit<ProgramBlock, 'id'>[]; // Pre-loaded buggy sequence for debugging missions!
  isDebugMission?: boolean;
  magicMoveMacro?: BlockType[]; // What 'magic_move' function/method expands to
  parBlocks: number; // Optimal block count for 3 stars
  sampleSolution: Omit<ProgramBlock, 'id'>[];
  blueprintChoice?: boolean; // Java Castle class blueprint selector
}

export interface WorldSpec {
  id: WorldId;
  order: number;
  name: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  guide: CharacterId;
  accentHex: string;
  skyTopHex: string;
  skyHorizonHex: string;
  fogHex: string;
  groundHex: string;
  groundAltHex: string;
  waterHex: string;
  track: 'foundation' | 'python' | 'java' | 'mastery';
  musicScale: number[]; // Frequencies in Hz for gentle pentatonic loop
  unlockStarsRequired: number;
  conceptsSummary: { en: string; hi: string };
}

export type ExecutionEventType =
  | 'move'
  | 'turn'
  | 'jump'
  | 'collect'
  | 'bump'
  | 'sound'
  | 'dance'
  | 'scan'
  | 'win'
  | 'retry';

export interface ExecutionStep {
  blockId: string;
  subIndex?: number;
  type: ExecutionEventType;
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  fromDir: Direction;
  toDir: Direction;
  collectedId?: string;
  collectedCount: number;
  scanPassed?: boolean;
  message?: { en: string; hi: string };
}

export interface ExecutionResult {
  steps: ExecutionStep[];
  success: boolean;
  starsEarned: number; // 0 if retry, 2 or 3 on success
  reason?: { en: string; hi: string };
  collectedIds: string[];
  jumpsPerformed: number;
  danced: boolean;
  playedSound: boolean;
}

export type CodiAccessory = 'none' | 'crown' | 'wizard_hat' | 'space_helmet' | 'knight_plume' | 'party_bow';

export type CodiChassisColor = 'sky' | 'emerald' | 'amber' | 'violet' | 'coral';

export interface LearningHistoryEntry {
  id: string;
  timestamp: number;
  worldId: WorldId;
  missionId: string;
  missionTitle: string;
  concept: LearningConcept;
  success: boolean;
  starsEarned: number;
  attempts: number;
  track: CodeTrack;
}

export interface ParentSettings {
  pin: string;
  showCodePanel: boolean;
  freeExploreAllWorlds: boolean;
  sessionLimitMinutes: number; // 0 = unlimited
  language: LanguageCode;
  soundEnabled: boolean;
  musicEnabled: boolean;
  voiceEnabled: boolean;
  volume: number; // 0..1
}

export interface PlayerProgress {
  missionStars: Record<string, number>; // missionId -> 1..3
  missionAttempts: Record<string, number>;
  badgesUnlocked: string[];
  equippedAccessory: CodiAccessory;
  equippedColor: CodiChassisColor;
  totalSecondsPlayed: number;
  history: LearningHistoryEntry[];
  settings: ParentSettings;
}

export interface BadgeSpec {
  id: string;
  title: { en: string; hi: string };
  description: { en: string; hi: string };
  color: string;
  icon: 'star' | 'forest' | 'island' | 'loop' | 'compass' | 'python' | 'java' | 'galaxy' | 'bug' | 'music';
}
