import {
  BlockType,
  ConditionKind,
  Direction,
  ExecutionResult,
  ExecutionStep,
  MissionSpec,
  ProgramBlock,
  TileType,
} from '../types/game';

const DIR_DELTAS: Record<Direction, { dx: number; dz: number }> = {
  0: { dx: 0, dz: -1 }, // North
  1: { dx: 1, dz: 0 },  // East
  2: { dx: 0, dz: 1 },  // South
  3: { dx: -1, dz: 0 }, // West
};

function getTileAt(mission: MissionSpec, x: number, z: number): TileType | null {
  if (x < 0 || z < 0 || x >= mission.gridCols || z >= mission.gridRows) return null;
  const tile = mission.tiles.find((t) => t.x === x && t.z === z);
  return tile ? tile.type : 'ground';
}

function isWalkable(tile: TileType | null): boolean {
  if (!tile) return false;
  return tile !== 'obstacle' && tile !== 'water';
}

export function executeProgram(mission: MissionSpec, program: ProgramBlock[]): ExecutionResult {
  const steps: ExecutionStep[] = [];
  let x = mission.start.x;
  let z = mission.start.z;
  let dir: Direction = mission.startDir;

  const collected = new Set<string>();
  let jumpsPerformed = 0;
  let danced = false;
  let playedSound = false;
  let lastIfResult: boolean | null = null;
  let bumped = false;

  const tryCollectAt = (cx: number, cz: number): string | undefined => {
    const item = mission.collectibles.find((c) => c.x === cx && c.z === cz && !collected.has(c.id));
    if (item) {
      collected.add(item.id);
      return item.id;
    }
    return undefined;
  };

  const evaluateCondition = (cond: ConditionKind): boolean => {
    const { dx, dz } = DIR_DELTAS[dir];
    const ax = x + dx;
    const az = z + dz;
    const aheadTile = getTileAt(mission, ax, az);
    const currentTile = getTileAt(mission, x, z);

    switch (cond) {
      case 'star_ahead':
        return mission.collectibles.some(
          (c) => c.x === ax && c.z === az && !collected.has(c.id) && (c.kind === 'star' || c.kind === 'treasure')
        );
      case 'gem_ahead':
        return mission.collectibles.some(
          (c) => c.x === ax && c.z === az && !collected.has(c.id) && (c.kind === 'gem' || c.kind === 'key' || c.kind === 'apple')
        );
      case 'wall_ahead':
        return !isWalkable(aheadTile);
      case 'green_tile':
        return currentTile === 'color_green' || aheadTile === 'color_green';
      default:
        return false;
    }
  };

  const runPrimitive = (action: BlockType, blockId: string, subIndex?: number) => {
    if (steps.length > 60) return; // safety guard

    const { dx, dz } = DIR_DELTAS[dir];

    switch (action) {
      case 'move_forward': {
        const nx = x + dx;
        const nz = z + dz;
        const targetTile = getTileAt(mission, nx, nz);
        if (isWalkable(targetTile)) {
          const fromX = x;
          const fromZ = z;
          x = nx;
          z = nz;
          const got = tryCollectAt(x, z);
          steps.push({
            blockId,
            subIndex,
            type: 'move',
            fromX,
            fromZ,
            toX: x,
            toZ: z,
            fromDir: dir,
            toDir: dir,
            collectedId: got,
            collectedCount: collected.size,
          });
        } else {
          bumped = true;
          steps.push({
            blockId,
            subIndex,
            type: 'bump',
            fromX: x,
            fromZ: z,
            toX: x,
            toZ: z,
            fromDir: dir,
            toDir: dir,
            collectedCount: collected.size,
            message: {
              en: 'Boop! Something is in the way! Try turning or jumping!',
              hi: 'बूप! आगे रास्ता बंद है! मुड़कर या कूदकर देखो!',
            },
          });
        }
        break;
      }

      case 'move_backward': {
        const nx = x - dx;
        const nz = z - dz;
        const targetTile = getTileAt(mission, nx, nz);
        if (isWalkable(targetTile)) {
          const fromX = x;
          const fromZ = z;
          x = nx;
          z = nz;
          const got = tryCollectAt(x, z);
          steps.push({
            blockId,
            subIndex,
            type: 'move',
            fromX,
            fromZ,
            toX: x,
            toZ: z,
            fromDir: dir,
            toDir: dir,
            collectedId: got,
            collectedCount: collected.size,
          });
        } else {
          bumped = true;
          steps.push({
            blockId,
            subIndex,
            type: 'bump',
            fromX: x,
            fromZ: z,
            toX: x,
            toZ: z,
            fromDir: dir,
            toDir: dir,
            collectedCount: collected.size,
          });
        }
        break;
      }

      case 'turn_left': {
        const fromDir = dir;
        dir = ((dir + 3) % 4) as Direction;
        steps.push({
          blockId,
          subIndex,
          type: 'turn',
          fromX: x,
          fromZ: z,
          toX: x,
          toZ: z,
          fromDir,
          toDir: dir,
          collectedCount: collected.size,
        });
        break;
      }

      case 'turn_right': {
        const fromDir = dir;
        dir = ((dir + 1) % 4) as Direction;
        steps.push({
          blockId,
          subIndex,
          type: 'turn',
          fromX: x,
          fromZ: z,
          toX: x,
          toZ: z,
          fromDir,
          toDir: dir,
          collectedCount: collected.size,
        });
        break;
      }

      case 'jump': {
        jumpsPerformed += 1;
        const midX = x + dx;
        const midZ = z + dz;
        const landX = x + dx * 2;
        const landZ = z + dz * 2;
        const midTile = getTileAt(mission, midX, midZ);
        const landTile = getTileAt(mission, landX, landZ);

        // If an obstacle or water is right ahead and the landing tile beyond is walkable, leap over it!
        if ((midTile === 'obstacle' || midTile === 'water') && isWalkable(landTile)) {
          const fromX = x;
          const fromZ = z;
          x = landX;
          z = landZ;
          const got = tryCollectAt(x, z);
          steps.push({
            blockId,
            subIndex,
            type: 'jump',
            fromX,
            fromZ,
            toX: x,
            toZ: z,
            fromDir: dir,
            toDir: dir,
            collectedId: got,
            collectedCount: collected.size,
          });
        } else {
          // Joyful hop in place (e.g., Loop Mountain bounce pad / Jump 3 times!)
          const got = tryCollectAt(x, z);
          steps.push({
            blockId,
            subIndex,
            type: 'jump',
            fromX: x,
            fromZ: z,
            toX: x,
            toZ: z,
            fromDir: dir,
            toDir: dir,
            collectedId: got,
            collectedCount: collected.size,
          });
        }
        break;
      }

      case 'collect': {
        // Pick up on current tile or 1 tile ahead with Codi's friendly magnet beam!
        let got = tryCollectAt(x, z);
        if (!got) {
          got = tryCollectAt(x + dx, z + dz);
        }
        steps.push({
          blockId,
          subIndex,
          type: 'collect',
          fromX: x,
          fromZ: z,
          toX: x,
          toZ: z,
          fromDir: dir,
          toDir: dir,
          collectedId: got,
          collectedCount: collected.size,
        });
        break;
      }

      case 'play_sound': {
        playedSound = true;
        steps.push({
          blockId,
          subIndex,
          type: 'sound',
          fromX: x,
          fromZ: z,
          toX: x,
          toZ: z,
          fromDir: dir,
          toDir: dir,
          collectedCount: collected.size,
        });
        break;
      }

      case 'dance': {
        danced = true;
        steps.push({
          blockId,
          subIndex,
          type: 'dance',
          fromX: x,
          fromZ: z,
          toX: x,
          toZ: z,
          fromDir: dir,
          toDir: dir,
          collectedCount: collected.size,
        });
        break;
      }

      case 'magic_move': {
        const macro = mission.magicMoveMacro || ['move_forward', 'jump'];
        macro.forEach((mAction, idx) => {
          runPrimitive(mAction, blockId, idx);
        });
        break;
      }

      default:
        break;
    }
  };

  for (const block of program) {
    if (block.type === 'repeat') {
      const count = Math.max(2, Math.min(5, block.repeatCount || 3));
      const inner = block.repeatAction || 'move_forward';
      for (let i = 0; i < count; i++) {
        runPrimitive(inner, block.id, i);
        if (block.repeatAction2) {
          runPrimitive(block.repeatAction2, block.id, i);
        }
      }
      lastIfResult = null;
    } else if (block.type === 'if_cond') {
      const cond = block.condition || 'wall_ahead';
      const passed = evaluateCondition(cond);
      lastIfResult = passed;
      steps.push({
        blockId: block.id,
        type: 'scan',
        fromX: x,
        fromZ: z,
        toX: x,
        toZ: z,
        fromDir: dir,
        toDir: dir,
        collectedCount: collected.size,
        scanPassed: passed,
      });
      if (passed) {
        runPrimitive(block.thenAction || 'jump', block.id, 0);
      }
    } else if (block.type === 'else_branch') {
      if (lastIfResult === false) {
        runPrimitive(block.elseAction || 'turn_right', block.id, 0);
      }
      lastIfResult = null;
    } else {
      runPrimitive(block.type, block.id);
      lastIfResult = null;
    }
  }

  // Evaluate mission success conditions
  const goalOk = !mission.goal || (x === mission.goal.x && z === mission.goal.z);
  const collectOk =
    !mission.requireCollectAll || mission.collectibles.every((c) => collected.has(c.id));
  const danceOk = !mission.requireDance || danced;
  const soundOk = !mission.requireSound || playedSound;
  const jumpsOk = !mission.requireJumps || jumpsPerformed >= mission.requireJumps;

  const success = goalOk && collectOk && danceOk && soundOk && jumpsOk;

  let reason: { en: string; hi: string } | undefined;
  if (!success) {
    if (program.length === 0) {
      reason = {
        en: 'Tap some colorful blocks first, then press PLAY!',
        hi: 'पहले कुछ रंगीन ब्लॉक चुनें, फिर चलाओ दबाएँ!',
      };
    } else if (bumped) {
      reason = {
        en: 'Boop! Codi bumped into something. Try jumping or turning!',
        hi: 'बूप! कोडी टकरा गया। कूदकर या मुड़कर फिर से कोशिश करें!',
      };
    } else if (!collectOk) {
      reason = {
        en: 'Almost! Some shiny stars are still waiting to be collected!',
        hi: 'बहुत करीब! अभी कुछ चमकते तारे बाकी हैं!',
      };
    } else if (!jumpsOk) {
      reason = {
        en: `Almost! Try making Codi jump ${mission.requireJumps} times!`,
        hi: `बहुत करीब! कोडी को ${mission.requireJumps} बार कुदाने की कोशिश करें!`,
      };
    } else if (!soundOk) {
      reason = {
        en: 'Almost! Add a pink Play Music block so we can hear a tune!',
        hi: 'बहुत करीब! गुलाबी संगीत बजाओ ब्लॉक जोड़ें!',
      };
    } else if (!danceOk) {
      reason = {
        en: 'Almost! Add a Dance block to celebrate!',
        hi: 'बहुत करीब! जश्न मनाने के लिए नाचो ब्लॉक जोड़ें!',
      };
    } else if (!goalOk) {
      reason = {
        en: 'So close! Add another step to help Codi reach the goal!',
        hi: 'बहुत करीब! लक्ष्य तक पहुँचने के लिए एक और कदम जोड़ें!',
      };
    }
  }

  // Always award 2 or 3 stars on success (positive preschool reinforcement!)
  const starsEarned = success ? (program.length <= mission.parBlocks + 1 ? 3 : 2) : 0;

  return {
    steps,
    success,
    starsEarned,
    reason,
    collectedIds: Array.from(collected),
    jumpsPerformed,
    danced,
    playedSound,
  };
}
