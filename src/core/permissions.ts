import { AgeBand, AgePolicy, ExperienceId, LearnerProfile, NavSectionId } from './types';

export interface ExperienceMeta {
  id: ExperienceId;
  title: string;
  ageLabel: string;
  ageBands: AgeBand[];
  tagline: string;
  primaryObjective: string;
  safetySummary: string;
  accentHex: string;
  badgeText: string;
}

export const EXPERIENCE_CATALOG: Record<ExperienceId, ExperienceMeta> = {
  little_explorers: {
    id: 'little_explorers',
    title: 'Little Explorers',
    ageLabel: 'Ages 4–6',
    ageBands: ['ages_4_6'],
    tagline: 'Voice-guided 3D coding adventure with visual blocks & friendly robots.',
    primaryObjective: 'Foundational logical thinking, sequencing, loops, and early Python/Java curiosity.',
    safetySummary: 'Voice-first · No reading/typing required · No open chat · Parent-gated controls',
    accentHex: '#10b981',
    badgeText: '3D Adventure Game',
  },
  young_creators: {
    id: 'young_creators',
    title: 'Young Creators',
    ageLabel: 'Ages 7–10',
    ageBands: ['ages_7_10'],
    tagline: 'Bridge from 3D visual blocks into algorithms, starter Python, and creative logic.',
    primaryObjective: 'Move from visual play to structured computational thinking and creative building.',
    safetySummary: 'Guided scope · No open internet · Private-by-default · Parent consent required',
    accentHex: '#f59e0b',
    badgeText: 'Blocks → Code',
  },
  ai_explorers: {
    id: 'ai_explorers',
    title: 'AI Explorers',
    ageLabel: 'Ages 11–14',
    ageBands: ['ages_11_14'],
    tagline: 'Prerequisite-guided Python, Java, Web, and interactive Machine Learning simulations.',
    primaryObjective: 'Develop real programming fundamentals and understand how AI models work safely.',
    safetySummary: 'Structured curriculum · Restricted sandbox only · Parent-approved sharing',
    accentHex: '#6366f1',
    badgeText: 'Code & AI Lab',
  },
  future_builders: {
    id: 'future_builders',
    title: 'Future Builders',
    ageLabel: 'Ages 15+ & Adults',
    ageBands: ['ages_15_17', 'adult'],
    tagline: 'Full software engineering & AI systems track from algorithms to agents and architectures.',
    primaryObjective: 'Master practical engineering concepts, ML fundamentals, RAG, and AI application design.',
    safetySummary: 'Isolated sandboxes · Explicit simulation boundaries · Full engineering curriculum',
    accentHex: '#0ea5e9',
    badgeText: 'Engineering Studio',
  },
};

export const AGE_POLICIES: Record<AgeBand, AgePolicy> = {
  ages_4_6: {
    ageBand: 'ages_4_6',
    experienceId: 'little_explorers',
    label: 'Little Explorers',
    ageRangeLabel: 'Ages 4–6',
    voiceFirst: true,
    readingRequired: false,
    allowOpenChat: false,
    allowArbitraryCodeExecution: false,
    allowRestrictedSandbox: false,
    allowPublicSharing: false,
    allowExternalTools: false,
    allowVibeCoding: false,
    requireParentalConsent: true,
    requireParentGateToSwitch: true,
    aiMode: 'restricted_curriculum_voice',
    allowedNavigation: ['worlds', 'achievements'],
  },
  ages_7_10: {
    ageBand: 'ages_7_10',
    experienceId: 'young_creators',
    label: 'Young Creators',
    ageRangeLabel: 'Ages 7–10',
    voiceFirst: false,
    readingRequired: true,
    allowOpenChat: false,
    allowArbitraryCodeExecution: false,
    allowRestrictedSandbox: true,
    allowPublicSharing: false,
    allowExternalTools: false,
    allowVibeCoding: false,
    requireParentalConsent: true,
    requireParentGateToSwitch: false,
    aiMode: 'guided_scoped',
    allowedNavigation: ['home', 'visual_studio', 'code_academy', 'codi_ai', 'worlds', 'learn', 'achievements', 'governance'],
  },
  ages_11_14: {
    ageBand: 'ages_11_14',
    experienceId: 'ai_explorers',
    label: 'AI Explorers',
    ageRangeLabel: 'Ages 11–14',
    voiceFirst: false,
    readingRequired: true,
    allowOpenChat: false,
    allowArbitraryCodeExecution: false,
    allowRestrictedSandbox: true,
    allowPublicSharing: false,
    allowExternalTools: false,
    allowVibeCoding: false,
    requireParentalConsent: true,
    requireParentGateToSwitch: false,
    aiMode: 'structured_tutor',
    allowedNavigation: ['home', 'code_academy', 'codi_ai', 'visual_studio', 'learn', 'ai_lab', 'worlds', 'achievements', 'governance'],
  },
  ages_15_17: {
    ageBand: 'ages_15_17',
    experienceId: 'future_builders',
    label: 'Future Builders (Teen)',
    ageRangeLabel: 'Ages 15–17',
    voiceFirst: false,
    readingRequired: true,
    allowOpenChat: false,
    allowArbitraryCodeExecution: false,
    allowRestrictedSandbox: true,
    allowPublicSharing: false,
    allowExternalTools: false,
    allowVibeCoding: true,
    requireParentalConsent: true,
    requireParentGateToSwitch: false,
    aiMode: 'technical_mentor',
    allowedNavigation: ['home', 'code_academy', 'codi_ai', 'learn', 'ai_lab', 'visual_studio', 'worlds', 'achievements', 'governance'],
  },
  adult: {
    ageBand: 'adult',
    experienceId: 'future_builders',
    label: 'Future Builders (Adult)',
    ageRangeLabel: 'Adults 18+',
    voiceFirst: false,
    readingRequired: true,
    allowOpenChat: true,
    allowArbitraryCodeExecution: false, // Never run arbitrary code on main server; isolated sandboxes only
    allowRestrictedSandbox: true,
    allowPublicSharing: true, // Still private-by-default; opt-in publishing when Phase 6 launches
    allowExternalTools: true,
    allowVibeCoding: true,
    requireParentalConsent: false,
    requireParentGateToSwitch: false,
    aiMode: 'full_vibe_workflow',
    allowedNavigation: ['home', 'code_academy', 'codi_ai', 'learn', 'ai_lab', 'visual_studio', 'worlds', 'achievements', 'governance'],
  },
};

export function getAgePolicy(ageBand: AgeBand): AgePolicy {
  return AGE_POLICIES[ageBand];
}

export function getExperienceForAgeBand(ageBand: AgeBand): ExperienceId {
  return AGE_POLICIES[ageBand].experienceId;
}

export function getAllowedNavigation(profile: LearnerProfile): NavSectionId[] {
  return AGE_POLICIES[profile.ageBand].allowedNavigation;
}

export function canAccessSection(profile: LearnerProfile, section: NavSectionId): boolean {
  return AGE_POLICIES[profile.ageBand].allowedNavigation.includes(section);
}
