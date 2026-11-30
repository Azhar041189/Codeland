/**
 * Central Feature Flag Registry for CODELAND modular rollout.
 * Flags control module availability cleanly without scattering checks across UI components.
 */

export type FeatureFlagKey =
  | 'experienceSelector'
  | 'adventure3dEngine'
  | 'multiProfileStorage'
  | 'prerequisiteCurriculum'
  | 'aiFoundationsSimulator'
  | 'visualProgrammingStudio'
  | 'programmingAcademy'
  | 'codiAiGateway'
  | 'aiAgentAcademy'
  | 'roboticsLab'
  | 'vibeCodingStudio'
  | 'hostedPersistence'
  | 'billingEntitlements';

export interface FeatureFlagSpec {
  key: FeatureFlagKey;
  enabled: boolean;
  phase: string;
  description: string;
}

export const FEATURE_FLAGS: Record<FeatureFlagKey, FeatureFlagSpec> = {
  experienceSelector: {
    key: 'experienceSelector',
    enabled: true,
    phase: 'Phase 1',
    description: 'Age-appropriate experience routing across Little Explorers, Young Creators, AI Explorers, and Future Builders.',
  },
  adventure3dEngine: {
    key: 'adventure3dEngine',
    enabled: true,
    phase: 'Baseline',
    description: 'Preserved Three.js 3D Coding Adventure Game (7 worlds, 70 missions).',
  },
  multiProfileStorage: {
    key: 'multiProfileStorage',
    enabled: true,
    phase: 'Phase 1',
    description: 'Versioned multi-profile local storage with non-destructive v1 progress migration.',
  },
  prerequisiteCurriculum: {
    key: 'prerequisiteCurriculum',
    enabled: true,
    phase: 'Phase 1',
    description: 'Prerequisite-gated curriculum dependency graph, lessons, and knowledge assessments.',
  },
  aiFoundationsSimulator: {
    key: 'aiFoundationsSimulator',
    enabled: true,
    phase: 'Phase 4',
    description: 'Full 6-level AI Academy: Foundations, ML Classifier, Neural Net Viz, Tokens/Attention, Prompt Lab, and RAG/Embeddings.',
  },
  visualProgrammingStudio: {
    key: 'visualProgrammingStudio',
    enabled: true,
    phase: 'Phase 2',
    description: 'Expanded Scratch-style visual programming studio with variables, events, and functions.',
  },
  programmingAcademy: {
    key: 'programmingAcademy',
    enabled: true,
    phase: 'Phase 2',
    description: 'Interactive Python, Java, JS/TS, and Web Dev multi-lesson coding tracks.',
  },
  codiAiGateway: {
    key: 'codiAiGateway',
    enabled: true,
    phase: 'Phase 3',
    description: 'Server-side provider-independent CODI AI tutor with age-scoped policy enforcement.',
  },
  aiAgentAcademy: {
    key: 'aiAgentAcademy',
    enabled: false,
    phase: 'Phase 5',
    description: 'Visual AI agent workflow builder with simulated tools and approval gates.',
  },
  roboticsLab: {
    key: 'roboticsLab',
    enabled: false,
    phase: 'Phase 5',
    description: 'Virtual robotics and sensor/motor automation simulation arena.',
  },
  vibeCodingStudio: {
    key: 'vibeCodingStudio',
    enabled: false,
    phase: 'Phase 6',
    description: 'Isolated sandbox Vibe Coding IDE with Teacher, Pair Programmer, and Challenge modes.',
  },
  hostedPersistence: {
    key: 'hostedPersistence',
    enabled: false,
    phase: 'Phase 7',
    description: 'Hosted database & RBAC authentication (gated pending explicit infrastructure approval).',
  },
  billingEntitlements: {
    key: 'billingEntitlements',
    enabled: false,
    phase: 'Phase 8',
    description: 'Server-verified subscription checkout and school licensing (gated pending approval).',
  },
};

export function isFeatureEnabled(key: FeatureFlagKey): boolean {
  return FEATURE_FLAGS[key].enabled;
}
