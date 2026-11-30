import { BLOCK_META, CONDITION_LABELS } from '../data/translations';
import { BlockType, CodiChassisColor, MissionSpec, ProgramBlock } from '../types/game';

export interface CodeLine {
  text: string;
  blockId?: string;
  isComment?: boolean;
  isHeader?: boolean;
}

function pyCall(type: BlockType): string {
  return BLOCK_META[type]?.python || 'move_forward()';
}

function javaCall(type: BlockType): string {
  return BLOCK_META[type]?.java || 'codi.moveForward();';
}

export function generatePythonLines(
  mission: MissionSpec,
  program: ProgramBlock[],
  collectedCount: number
): CodeLine[] {
  const lines: CodeLine[] = [];

  if (mission.concept === 'python_variables' || mission.collectibles.length >= 2) {
    lines.push({ text: `stars = ${collectedCount}`, isHeader: true });
  }

  if (mission.allowedBlocks.includes('magic_move')) {
    const macro = mission.magicMoveMacro || ['move_forward', 'jump'];
    lines.push({ text: 'def magic_move():', isHeader: true });
    macro.forEach((m) => {
      lines.push({ text: `    ${pyCall(m)}`, isHeader: true });
    });
    lines.push({ text: '' });
  }

  if (program.length === 0) {
    lines.push({ text: '# Tap blocks below to build Python!', isComment: true });
    return lines;
  }

  for (const block of program) {
    if (block.type === 'repeat') {
      const n = block.repeatCount || 3;
      const inner = block.repeatAction || 'move_forward';
      lines.push({ text: `for i in range(${n}):`, blockId: block.id });
      lines.push({ text: `    ${pyCall(inner)}`, blockId: block.id });
    } else if (block.type === 'if_cond') {
      const cond = block.condition || 'wall_ahead';
      const condPy = CONDITION_LABELS[cond].py;
      const act = block.thenAction || 'jump';
      lines.push({ text: `if ${condPy}:`, blockId: block.id });
      lines.push({ text: `    ${pyCall(act)}`, blockId: block.id });
    } else if (block.type === 'else_branch') {
      const act = block.elseAction || 'turn_right';
      lines.push({ text: 'else:', blockId: block.id });
      lines.push({ text: `    ${pyCall(act)}`, blockId: block.id });
    } else {
      lines.push({ text: pyCall(block.type), blockId: block.id });
    }
  }

  return lines;
}

export function generateJavaLines(
  mission: MissionSpec,
  program: ProgramBlock[],
  collectedCount: number,
  chassisColor: CodiChassisColor
): CodeLine[] {
  const lines: CodeLine[] = [];

  lines.push({ text: `Robot codi = new Robot("${chassisColor}");`, isHeader: true });
  if (mission.collectibles.length >= 2) {
    lines.push({ text: `int stars = ${collectedCount};`, isHeader: true });
  }
  lines.push({ text: '' });

  if (program.length === 0) {
    lines.push({ text: '// Tap blocks to call Robot methods!', isComment: true });
    return lines;
  }

  for (let i = 0; i < program.length; i++) {
    const block = program[i];
    const nextBlock = program[i + 1];

    if (block.type === 'repeat') {
      const n = block.repeatCount || 3;
      const inner = block.repeatAction || 'move_forward';
      lines.push({ text: `for (int i = 0; i < ${n}; i++) {`, blockId: block.id });
      lines.push({ text: `    ${javaCall(inner)}`, blockId: block.id });
      lines.push({ text: '}', blockId: block.id });
    } else if (block.type === 'if_cond') {
      const cond = block.condition || 'wall_ahead';
      const condJava = CONDITION_LABELS[cond].java;
      const act = block.thenAction || 'jump';
      lines.push({ text: `if (${condJava}) {`, blockId: block.id });
      lines.push({ text: `    ${javaCall(act)}`, blockId: block.id });
      if (!nextBlock || nextBlock.type !== 'else_branch') {
        lines.push({ text: '}', blockId: block.id });
      }
    } else if (block.type === 'else_branch') {
      const act = block.elseAction || 'turn_right';
      lines.push({ text: '} else {', blockId: block.id });
      lines.push({ text: `    ${javaCall(act)}`, blockId: block.id });
      lines.push({ text: '}', blockId: block.id });
    } else {
      lines.push({ text: javaCall(block.type), blockId: block.id });
    }
  }

  return lines;
}
