import assert from 'node:assert/strict';
import { getAgePolicy } from '../src/core/permissions';
import { ACADEMY_LESSONS } from '../src/modules/codeAcademy/curriculumData';
import { evaluateLessonCode } from '../src/modules/codeAcademy/sandboxEvaluator';
import { runVisualProgram, VISUAL_CHALLENGES } from '../src/modules/visualStudio/visualEngine';

// 1. Verify Ages 4-6 stays strictly isolated from Visual Studio & Code Academy
const littlePolicy = getAgePolicy('ages_4_6');
assert.equal(littlePolicy.allowedNavigation.includes('visual_studio'), false);
assert.equal(littlePolicy.allowedNavigation.includes('code_academy'), false);

// 2. Verify all 4 Visual Programming Studio challenges pass reference solutions & fail empty programs
for (const challenge of VISUAL_CHALLENGES) {
  const emptyRes = runVisualProgram(challenge, []);
  assert.equal(emptyRes.success, false, `Visual challenge ${challenge.id} must fail when empty`);

  const hydrated = challenge.sampleSolution.map((b, i) => ({
    ...b,
    id: `vs_${challenge.id}_${i}`,
  }));
  const passRes = runVisualProgram(challenge, hydrated);
  assert.equal(
    passRes.success,
    true,
    `Visual challenge ${challenge.id} failed sampleSolution: ${passRes.reason}`
  );
}

// 3. Verify all 12 Programming Academy lessons pass reference solutions & fail starter code
assert.equal(ACADEMY_LESSONS.length, 12, 'Expected 12 lessons across Python, Java, JS/TS, Web Dev');

for (const lesson of ACADEMY_LESSONS) {
  const starterRes = evaluateLessonCode(lesson, lesson.starterCode);
  assert.equal(
    starterRes.passed,
    false,
    `Academy lesson ${lesson.id} starter code must NOT already pass`
  );

  const solRes = evaluateLessonCode(lesson, lesson.referenceSolution);
  assert.equal(
    solRes.passed,
    true,
    `Academy lesson ${lesson.id} failed reference solution: ${solRes.error ?? JSON.stringify(solRes.tests)}`
  );
}

// 4. Security check: JS sandbox blocks dangerous globals (window/fetch/process)
const jsLesson = ACADEMY_LESSONS.find((l) => l.track === 'javascript')!;
const blockedRes = evaluateLessonCode(
  jsLesson,
  `function computePoints(a, b) { fetch("https://evil.example"); return a + b; }`
);
assert.equal(blockedRes.passed, false);
assert.ok(blockedRes.error && blockedRes.error.includes('Blocked unsafe global'));

console.log(
  `PHASE 2 VERIFY PASS: ${VISUAL_CHALLENGES.length}/${VISUAL_CHALLENGES.length} Visual Studio challenges, ${ACADEMY_LESSONS.length}/${ACADEMY_LESSONS.length} Programming Academy lessons (Python/Java/JS/Web), and sandbox security verified.`
);
