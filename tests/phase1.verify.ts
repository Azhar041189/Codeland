import assert from 'node:assert/strict';
import {
  CURRICULUM_NODES,
  getAdaptiveRecommendations,
  isNodeMastered,
  isNodeUnlocked,
} from '../src/core/curriculum';
import { canAccessSection, getAgePolicy } from '../src/core/permissions';
import {
  buildInitialPlatformStore,
  createLearnerProfile,
  recordAssessmentAttempt,
} from '../src/core/profileStore';
import { MISSIONS } from '../src/data/worlds';
import { executeProgram } from '../src/engine/executor';
import { createInitialProgress } from '../src/engine/storage';

// 1. Regression Check: All 70 existing 3D game missions must pass deterministically
let passedMissions = 0;
const failedMissions: string[] = [];

for (const mission of MISSIONS) {
  const hydrated = mission.sampleSolution.map((step, i) => ({
    ...step,
    id: `test_${mission.id}_${i}`,
  }));
  const result = executeProgram(mission, hydrated);
  if (result.success) {
    passedMissions += 1;
  } else {
    failedMissions.push(mission.id);
  }
}

assert.equal(MISSIONS.length, 70, 'Expected all 70 baseline missions preserved');
assert.equal(
  failedMissions.length,
  0,
  `Baseline 3D missions regressed: ${failedMissions.join(', ')}`
);

// 2. Child Safety & Age-Band Policy Engine Checks
const littlePolicy = getAgePolicy('ages_4_6');
assert.equal(littlePolicy.voiceFirst, true);
assert.equal(littlePolicy.readingRequired, false);
assert.equal(littlePolicy.allowOpenChat, false);
assert.equal(littlePolicy.allowArbitraryCodeExecution, false);
assert.equal(littlePolicy.allowPublicSharing, false);
assert.equal(littlePolicy.requireParentGateToSwitch, true);

const creatorPolicy = getAgePolicy('ages_7_10');
assert.equal(creatorPolicy.allowOpenChat, false);
assert.equal(creatorPolicy.allowArbitraryCodeExecution, false);
assert.equal(creatorPolicy.allowPublicSharing, false);
assert.equal(creatorPolicy.requireParentalConsent, true);

const explorerPolicy = getAgePolicy('ages_11_14');
assert.equal(explorerPolicy.allowOpenChat, false);
assert.equal(explorerPolicy.allowArbitraryCodeExecution, false);
assert.equal(explorerPolicy.allowPublicSharing, false);
assert.equal(explorerPolicy.allowRestrictedSandbox, true);

const adultPolicy = getAgePolicy('adult');
assert.equal(adultPolicy.allowArbitraryCodeExecution, false, 'Never execute arbitrary code on main server');
assert.equal(adultPolicy.allowRestrictedSandbox, true);
assert.equal(adultPolicy.requireParentalConsent, false);

// 3. Non-Destructive v1 -> v2 Progress Migration Check
const mockLegacy = createInitialProgress();
mockLegacy.missionStars['cf_1'] = 3;
mockLegacy.missionStars['cf_2'] = 3;
mockLegacy.missionStars['cf_3'] = 2;
mockLegacy.badgesUnlocked = ['first_star'];
mockLegacy.equippedAccessory = 'crown';
mockLegacy.settings.pin = '4321';

const migratedStore = buildInitialPlatformStore(mockLegacy);
assert.equal(migratedStore.schemaVersion, 2);
assert.equal(migratedStore.parentPin, '4321');
assert.equal(migratedStore.profiles.length, 1);
assert.equal(migratedStore.profiles[0].adventureProgress.missionStars['cf_1'], 3);
assert.equal(migratedStore.profiles[0].adventureProgress.equippedAccessory, 'crown');
assert.equal(migratedStore.profiles[0].isPrimaryLegacyProfile, true);

// 4. Prerequisite Curriculum Graph & Adaptive Recommendation Checks
const teenProfile = createLearnerProfile({
  displayName: 'Maya',
  ageBand: 'ages_11_14',
  parentConsentGranted: true,
});

assert.equal(canAccessSection(teenProfile, 'ai_lab'), true);
assert.equal(isNodeUnlocked('logical_thinking', teenProfile), true);
assert.equal(isNodeUnlocked('algorithms', teenProfile), false, 'Algorithms must stay locked until Logical Thinking is mastered');
assert.equal(isNodeUnlocked('machine_learning', teenProfile), false, 'ML must stay locked until Python Core is mastered');

// Simulate mastering logical_thinking via assessment
let store = {
  ...migratedStore,
  profiles: [...migratedStore.profiles, teenProfile],
};
store = recordAssessmentAttempt(store, teenProfile.id, 'logical_thinking', 3, 3);
const updatedTeen = store.profiles.find((p) => p.id === teenProfile.id)!;

assert.equal(isNodeMastered('logical_thinking', updatedTeen), true);
assert.equal(isNodeUnlocked('algorithms', updatedTeen), true, 'Algorithms should unlock once Logical Thinking is mastered');

const recs = getAdaptiveRecommendations(updatedTeen);
assert.ok(recs.length > 0, 'Adaptive recommendations should return actionable next steps');
assert.equal(recs[0].nodeId, 'algorithms', 'First recommendation should advance to newly unlocked Algorithms');

console.log(
  `PHASE 1 VERIFY PASS: ${passedMissions}/70 3D missions, ${CURRICULUM_NODES.length} curriculum nodes, age policies, and v1->v2 migration verified.`
);
