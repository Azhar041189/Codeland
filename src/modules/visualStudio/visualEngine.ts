export type StudioDirection = 0 | 1 | 2 | 3; // 0: Right (+x), 1: Down (+y), 2: Left (-x), 3: Up (-y)

export type StudioBlockCategory = 'motion' | 'control' | 'variables' | 'functions';

export type StudioBlockKind =
  | 'move'
  | 'turn_right'
  | 'turn_left'
  | 'jump_over'
  | 'collect'
  | 'repeat'
  | 'if_obstacle_jump'
  | 'set_score'
  | 'add_score'
  | 'call_helper'
  | 'say';

export interface StudioBlock {
  id: string;
  kind: StudioBlockKind;
  count?: number; // for repeat
  innerAction?: 'move' | 'turn_right' | 'turn_left' | 'jump_over' | 'collect' | 'add_score' | 'call_helper';
  value?: number; // for set_score / add_score
  text?: string; // for say
}

export interface StudioChallenge {
  id: string;
  title: string;
  concept: string;
  difficulty: 'Starter' | 'Intermediate' | 'Challenge';
  description: string;
  gridSize: number;
  start: { x: number; y: number; dir: StudioDirection };
  goal: { x: number; y: number };
  obstacles: Array<{ x: number; y: number }>;
  gems: Array<{ x: number; y: number }>;
  requireAllGems: boolean;
  minScore?: number;
  requireHelperUsed?: boolean;
  helperSteps: Array<'move' | 'turn_right' | 'turn_left' | 'jump_over' | 'collect' | 'add_score'>;
  helperLabel: string;
  hint: string;
  sampleSolution: Omit<StudioBlock, 'id'>[];
}

export interface StudioFrame {
  stepIndex: number;
  blockId: string;
  actionLabel: string;
  x: number;
  y: number;
  dir: StudioDirection;
  score: number;
  energy: number;
  collectedGems: string[];
  message: string | null;
  bumped: boolean;
}

export interface StudioRunResult {
  frames: StudioFrame[];
  success: boolean;
  reason: string;
  finalState: StudioFrame;
}

export const STUDIO_BLOCK_CATALOG: Array<{
  kind: StudioBlockKind;
  category: StudioBlockCategory;
  label: string;
  color: string;
}> = [
  { kind: 'move', category: 'motion', label: 'Move Forward', color: '#0ea5e9' },
  { kind: 'turn_right', category: 'motion', label: 'Turn Right 90°', color: '#0284c7' },
  { kind: 'turn_left', category: 'motion', label: 'Turn Left 90°', color: '#0284c7' },
  { kind: 'jump_over', category: 'motion', label: 'Jump Obstacle', color: '#06b6d4' },
  { kind: 'collect', category: 'motion', label: 'Collect Gem', color: '#10b981' },
  { kind: 'repeat', category: 'control', label: 'Repeat N Times', color: '#f59e0b' },
  { kind: 'if_obstacle_jump', category: 'control', label: 'If Wall -> Jump Else Move', color: '#d97706' },
  { kind: 'set_score', category: 'variables', label: 'Set score = N', color: '#8b5cf6' },
  { kind: 'add_score', category: 'variables', label: 'Change score +N', color: '#7c3aed' },
  { kind: 'call_helper', category: 'functions', label: 'Call helper()', color: '#ec4899' },
  { kind: 'say', category: 'functions', label: 'Emit Message', color: '#db2777' },
];

export const VISUAL_CHALLENGES: StudioChallenge[] = [
  {
    id: 'vs_gem_loop',
    title: '1. Loop & Gem Collector',
    concept: 'Loops + Sequencing',
    difficulty: 'Starter',
    description:
      'Move across the arena, collect every gem, and reach the beacon using a Repeat block.',
    gridSize: 6,
    start: { x: 0, y: 2, dir: 0 },
    goal: { x: 4, y: 2 },
    obstacles: [],
    gems: [
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
    ],
    requireAllGems: true,
    helperSteps: ['move', 'collect'],
    helperLabel: 'stepAndGrab(): Move + Collect',
    hint: 'Use Repeat (4) with Call helper() OR Move + Collect along the row!',
    sampleSolution: [
      { kind: 'repeat', count: 4, innerAction: 'call_helper' },
    ],
  },
  {
    id: 'vs_score_variable',
    title: '2. Variable Score Counter',
    concept: 'Variables & State',
    difficulty: 'Starter',
    description:
      'Initialize score = 10, collect both gems, and add +20 bonus points so final score >= 50 at the goal.',
    gridSize: 6,
    start: { x: 1, y: 1, dir: 0 },
    goal: { x: 4, y: 1 },
    obstacles: [],
    gems: [
      { x: 2, y: 1 },
      { x: 3, y: 1 },
    ],
    requireAllGems: true,
    minScore: 50,
    helperSteps: ['move', 'collect'],
    helperLabel: 'stepAndGrab(): Move + Collect',
    hint: 'Start with Set score = 10, collect both gems (+10 each = 30), then Change score +20!',
    sampleSolution: [
      { kind: 'set_score', value: 10 },
      { kind: 'repeat', count: 3, innerAction: 'call_helper' },
      { kind: 'add_score', value: 20 },
    ],
  },
  {
    id: 'vs_sensor_jumper',
    title: '3. Conditional Wall Jumper',
    concept: 'If / Else Conditionals',
    difficulty: 'Intermediate',
    description:
      'Obstacles block tiles (2,3) and (4,3). Use the conditional "If Wall -> Jump Else Move" block to clear the lane and reach (5,3).',
    gridSize: 6,
    start: { x: 0, y: 3, dir: 0 },
    goal: { x: 5, y: 3 },
    obstacles: [
      { x: 2, y: 3 },
      { x: 4, y: 3 },
    ],
    gems: [{ x: 3, y: 3 }],
    requireAllGems: true,
    helperSteps: ['move', 'collect'],
    helperLabel: 'stepAndGrab(): Move + Collect',
    hint: 'Move to (1,3), If Wall -> Jump (lands on 3,3), Collect Gem, then If Wall -> Jump (lands on 5,3)!',
    sampleSolution: [
      { kind: 'move' },
      { kind: 'if_obstacle_jump' },
      { kind: 'collect' },
      { kind: 'if_obstacle_jump' },
    ],
  },
  {
    id: 'vs_helper_function',
    title: '4. Reusable Function Corner Run',
    concept: 'Functions & Decomposition',
    difficulty: 'Challenge',
    description:
      'Use the reusable helper() function (Move + Move + Collect + Turn Right) to sweep around the L-shaped course and reach the goal at (3,3).',
    gridSize: 6,
    start: { x: 1, y: 1, dir: 0 },
    goal: { x: 3, y: 3 },
    obstacles: [{ x: 2, y: 2 }],
    gems: [
      { x: 3, y: 1 },
      { x: 3, y: 3 },
    ],
    requireAllGems: true,
    requireHelperUsed: true,
    helperSteps: ['move', 'move', 'collect', 'turn_right'],
    helperLabel: 'sweepLeg(): Move x2 + Collect + Turn Right',
    hint: 'Notice both legs of the L-path are identical! Call helper() twice (or Repeat 2x Call helper()).',
    sampleSolution: [
      { kind: 'repeat', count: 2, innerAction: 'call_helper' },
    ],
  },
];

const DIR_DELTAS: Record<StudioDirection, { dx: number; dy: number }> = {
  0: { dx: 1, dy: 0 },
  1: { dx: 0, dy: 1 },
  2: { dx: -1, dy: 0 },
  3: { dx: 0, dy: -1 },
};

function keyOf(x: number, y: number): string {
  return `${x},${y}`;
}

export function runVisualProgram(
  challenge: StudioChallenge,
  blocks: StudioBlock[]
): StudioRunResult {
  const obstacleSet = new Set(challenge.obstacles.map((o) => keyOf(o.x, o.y)));
  const gemSet = new Set(challenge.gems.map((g) => keyOf(g.x, g.y)));

  let x = challenge.start.x;
  let y = challenge.start.y;
  let dir: StudioDirection = challenge.start.dir;
  let score = 0;
  let energy = 100;
  const collected = new Set<string>();
  let helperUsed = false;

  const frames: StudioFrame[] = [
    {
      stepIndex: 0,
      blockId: 'start',
      actionLabel: 'Ready',
      x,
      y,
      dir,
      score,
      energy,
      collectedGems: [],
      message: null,
      bumped: false,
    },
  ];

  const pushFrame = (blockId: string, actionLabel: string, message: string | null = null, bumped = false) => {
    frames.push({
      stepIndex: frames.length,
      blockId,
      actionLabel,
      x,
      y,
      dir,
      score,
      energy,
      collectedGems: Array.from(collected),
      message,
      bumped,
    });
  };

  const inBounds = (nx: number, ny: number) =>
    nx >= 0 && ny >= 0 && nx < challenge.gridSize && ny < challenge.gridSize;

  const runPrimitive = (
    blockId: string,
    kind: 'move' | 'turn_right' | 'turn_left' | 'jump_over' | 'collect' | 'add_score' | 'call_helper',
    value = 10
  ) => {
    if (frames.length > 80) return;

    if (kind === 'call_helper') {
      helperUsed = true;
      for (const sub of challenge.helperSteps) {
        runPrimitive(blockId, sub, 10);
      }
      return;
    }

    if (kind === 'turn_right') {
      dir = ((dir + 1) % 4) as StudioDirection;
      energy = Math.max(0, energy - 2);
      pushFrame(blockId, 'Turn Right 90°');
      return;
    }

    if (kind === 'turn_left') {
      dir = ((dir + 3) % 4) as StudioDirection;
      energy = Math.max(0, energy - 2);
      pushFrame(blockId, 'Turn Left 90°');
      return;
    }

    if (kind === 'move') {
      const { dx, dy } = DIR_DELTAS[dir];
      const nx = x + dx;
      const ny = y + dy;
      if (!inBounds(nx, ny) || obstacleSet.has(keyOf(nx, ny))) {
        pushFrame(blockId, 'Blocked!', 'Oops — wall or edge ahead!', true);
        return;
      }
      x = nx;
      y = ny;
      energy = Math.max(0, energy - 4);
      pushFrame(blockId, `Move -> (${x}, ${y})`);
      return;
    }

    if (kind === 'jump_over') {
      const { dx, dy } = DIR_DELTAS[dir];
      const nx = x + dx * 2;
      const ny = y + dy * 2;
      if (!inBounds(nx, ny) || obstacleSet.has(keyOf(nx, ny))) {
        pushFrame(blockId, 'Jump Blocked!', 'Cannot land there!', true);
        return;
      }
      x = nx;
      y = ny;
      energy = Math.max(0, energy - 7);
      pushFrame(blockId, `Jump -> (${x}, ${y})`);
      return;
    }

    if (kind === 'collect') {
      const k = keyOf(x, y);
      if (gemSet.has(k) && !collected.has(k)) {
        collected.add(k);
        score += 10;
        pushFrame(blockId, 'Collected Gem (+10 score)', 'Gem collected!');
      } else {
        pushFrame(blockId, 'Check Tile (no gem)');
      }
      return;
    }

    if (kind === 'add_score') {
      score += value;
      pushFrame(blockId, `score += ${value}`);
    }
  };

  for (const block of blocks) {
    if (frames.length > 80) break;

    if (block.kind === 'repeat') {
      const count = Math.max(1, Math.min(8, block.count ?? 2));
      const inner = block.innerAction ?? 'move';
      for (let i = 0; i < count; i++) {
        runPrimitive(block.id, inner, 10);
      }
    } else if (block.kind === 'if_obstacle_jump') {
      const { dx, dy } = DIR_DELTAS[dir];
      const frontKey = keyOf(x + dx, y + dy);
      if (obstacleSet.has(frontKey)) {
        runPrimitive(block.id, 'jump_over');
      } else {
        runPrimitive(block.id, 'move');
      }
    } else if (block.kind === 'set_score') {
      score = block.value ?? 0;
      pushFrame(block.id, `score = ${score}`);
    } else if (block.kind === 'add_score') {
      runPrimitive(block.id, 'add_score', block.value ?? 10);
    } else if (block.kind === 'say') {
      pushFrame(block.id, `Say "${block.text || 'Hello CODELAND!'}"`, block.text || 'Hello CODELAND!');
    } else {
      runPrimitive(block.id, block.kind);
    }
  }

  const finalState = frames[frames.length - 1];
  const atGoal = finalState.x === challenge.goal.x && finalState.y === challenge.goal.y;
  const allGems = !challenge.requireAllGems || collected.size === challenge.gems.length;
  const scoreOk = challenge.minScore === undefined || finalState.score >= challenge.minScore;
  const helperOk = !challenge.requireHelperUsed || helperUsed;

  const success = atGoal && allGems && scoreOk && helperOk;

  let reason = 'Challenge complete! Every condition verified.';
  if (!atGoal) {
    reason = `Ended at (${finalState.x}, ${finalState.y}), goal is (${challenge.goal.x}, ${challenge.goal.y}).`;
  } else if (!allGems) {
    reason = `Collected ${collected.size}/${challenge.gems.length} gems. Grab every gem before finishing!`;
  } else if (!scoreOk) {
    reason = `Score is ${finalState.score}, but this challenge requires score >= ${challenge.minScore}.`;
  } else if (!helperOk) {
    reason = 'Great path! Now solve it using the reusable helper() function block.';
  }

  return { frames, success, reason, finalState };
}

export function generateStudioCode(
  blocks: StudioBlock[],
  language: 'python' | 'javascript'
): string {
  if (blocks.length === 0) {
    return language === 'python'
      ? '# Add blocks to generate live Python code'
      : '// Add blocks to generate live JavaScript code';
  }

  const mapAction = (kind: string): string => {
    switch (kind) {
      case 'move':
        return 'robot.move_forward()' ;
      case 'turn_right':
        return 'robot.turn_right()';
      case 'turn_left':
        return 'robot.turn_left()';
      case 'jump_over':
        return 'robot.jump_obstacle()';
      case 'collect':
        return 'robot.collect_gem()';
      case 'call_helper':
        return 'helper()';
      case 'add_score':
        return 'score += 10';
      default:
        return 'robot.move_forward()';
    }
  };

  if (language === 'python') {
    const lines: string[] = ['score = 0'];
    for (const b of blocks) {
      if (b.kind === 'repeat') {
        lines.push(`for _ in range(${b.count ?? 2}):`);
        lines.push(`    ${mapAction(b.innerAction ?? 'move')}`);
      } else if (b.kind === 'if_obstacle_jump') {
        lines.push('if robot.wall_ahead():');
        lines.push('    robot.jump_obstacle()');
        lines.push('else:');
        lines.push('    robot.move_forward()');
      } else if (b.kind === 'set_score') {
        lines.push(`score = ${b.value ?? 0}`);
      } else if (b.kind === 'add_score') {
        lines.push(`score += ${b.value ?? 10}`);
      } else if (b.kind === 'say') {
        lines.push(`print(${JSON.stringify(b.text || 'Hello CODELAND!')})`);
      } else {
        lines.push(mapAction(b.kind));
      }
    }
    return lines.join('\n');
  }

  // JavaScript
  const lines: string[] = ['let score = 0;'];
  for (const b of blocks) {
    if (b.kind === 'repeat') {
      lines.push(`for (let i = 0; i < ${b.count ?? 2}; i++) {`);
      lines.push(`  ${mapAction(b.innerAction ?? 'move').replace(/_([a-z])/g, (_, c) => c.toUpperCase())};`);
      lines.push('}');
    } else if (b.kind === 'if_obstacle_jump') {
      lines.push('if (robot.wallAhead()) {');
      lines.push('  robot.jumpObstacle();');
      lines.push('} else {');
      lines.push('  robot.moveForward();');
      lines.push('}');
    } else if (b.kind === 'set_score') {
      lines.push(`score = ${b.value ?? 0};`);
    } else if (b.kind === 'add_score') {
      lines.push(`score += ${b.value ?? 10};`);
    } else if (b.kind === 'say') {
      lines.push(`console.log(${JSON.stringify(b.text || 'Hello CODELAND!')});`);
    } else {
      lines.push(`${mapAction(b.kind).replace(/_([a-z])/g, (_, c) => c.toUpperCase())};`);
    }
  }
  return lines.join('\n');
}
