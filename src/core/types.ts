import { PlayerProgress } from '../types/game';

export type AgeBand = 'ages_4_6' | 'ages_7_10' | 'ages_11_14' | 'ages_15_17' | 'adult';

export type ExperienceId =
  | 'little_explorers'
  | 'young_creators'
  | 'ai_explorers'
  | 'future_builders';

export type NavSectionId =
  | 'home'
  | 'worlds'
  | 'visual_studio'
  | 'code_academy'
  | 'codi_ai'
  | 'learn'
  | 'ai_lab'
  | 'achievements'
  | 'governance';

export type AiTutorMode =
  | 'restricted_curriculum_voice'
  | 'guided_scoped'
  | 'structured_tutor'
  | 'technical_mentor'
  | 'full_vibe_workflow';

export type EntitlementTier =
  | 'free_explorer'
  | 'family_premium'
  | 'creator'
  | 'builder'
  | 'school';

export interface AgePolicy {
  ageBand: AgeBand;
  experienceId: ExperienceId;
  label: string;
  ageRangeLabel: string;
  voiceFirst: boolean;
  readingRequired: boolean;
  allowOpenChat: boolean;
  allowArbitraryCodeExecution: boolean;
  allowRestrictedSandbox: boolean;
  allowPublicSharing: boolean;
  allowExternalTools: boolean;
  allowVibeCoding: boolean;
  requireParentalConsent: boolean;
  requireParentGateToSwitch: boolean;
  aiMode: AiTutorMode;
  allowedNavigation: NavSectionId[];
}

export interface AssessmentRecord {
  nodeId: string;
  bestScore: number;
  totalQuestions: number;
  passed: boolean;
  attempts: number;
  lastAttemptAt: number;
}

export interface LearnerProfile {
  id: string;
  displayName: string;
  ageBand: AgeBand;
  experienceId: ExperienceId;
  avatarColor: string;
  createdAt: number;
  lastActiveAt: number;
  parentConsentGranted: boolean;
  parentConsentTimestamp: number | null;
  isPrimaryLegacyProfile?: boolean;
  adventureProgress: PlayerProgress;
  completedLessonIds: string[];
  assessments: Record<string, AssessmentRecord>;
  simulatorExercisesCompleted: string[];
  visualStudioCompletions: string[];
  codingChallengesCompleted: string[];
}

export interface PolicyAuditEvent {
  id: string;
  timestamp: number;
  profileId: string;
  action: string;
  detail: string;
}

export interface PlatformStoreState {
  schemaVersion: 2;
  activeProfileId: string | null;
  parentPin: string;
  entitlementTier: EntitlementTier;
  profiles: LearnerProfile[];
  auditLog: PolicyAuditEvent[];
}
