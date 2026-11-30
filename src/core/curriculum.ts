import { getWorldCompletedCount } from '../engine/storage';
import { AgeBand, LearnerProfile } from './types';

export interface CurriculumQuestion {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface CurriculumNode {
  id: string;
  path: 'core_cs' | 'programming' | 'ai_engineering';
  order: number;
  title: string;
  shortTitle: string;
  difficulty: 'Foundations' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  suitableAgeBands: AgeBand[];
  prerequisites: string[];
  objectives: string[];
  summary: string;
  visualExampleTitle: string;
  visualExampleCode: string;
  practicePrompt: string;
  linked3DWorldId?:
    | 'color_forest'
    | 'sequence_island'
    | 'loop_mountain'
    | 'decision_desert'
    | 'python_city'
    | 'java_castle'
    | 'coding_galaxy';
  questions: CurriculumQuestion[];
}

export const CURRICULUM_NODES: CurriculumNode[] = [
  {
    id: 'logical_thinking',
    path: 'core_cs',
    order: 1,
    title: 'Logical Thinking & Patterns',
    shortTitle: 'Logical Thinking',
    difficulty: 'Foundations',
    estimatedMinutes: 8,
    suitableAgeBands: ['ages_4_6', 'ages_7_10', 'ages_11_14', 'ages_15_17', 'adult'],
    prerequisites: [],
    objectives: [
      'Spot repeating patterns and decompose goals into clear observations.',
      'Reason about true/false conditions before choosing an action.',
    ],
    summary:
      'Every computer program starts with structured observation: spotting patterns, breaking a big goal into small checks, and verifying cause and effect.',
    visualExampleTitle: 'Pattern Decomposition',
    visualExampleCode: `Goal: Reach the star safely\nPattern: [Green Tile -> Step] x 3\nRule: If obstacle ahead -> Jump instead of Step`,
    practicePrompt:
      'Try Color Forest in the 3D Adventure or complete the 3-question mastery check below to unlock Algorithms.',
    linked3DWorldId: 'color_forest',
    questions: [
      {
        id: 'lt_1',
        prompt: 'What is the main advantage of breaking a large task into smaller steps?',
        choices: [
          'Each small step is easier to test, reuse, and debug',
          'It forces the computer to run slower',
          'It removes the need to check for errors',
        ],
        correctIndex: 0,
        explanation: 'Decomposition makes complex problems manageable and isolates bugs quickly.',
      },
      {
        id: 'lt_2',
        prompt: 'A robot sees pattern: Red, Blue, Red, Blue, Red, ___. What comes next?',
        choices: ['Green', 'Blue', 'Red'],
        correctIndex: 1,
        explanation: 'The alternating 2-step pattern repeats Red then Blue.',
      },
      {
        id: 'lt_3',
        prompt: 'Which statement is a logical true/false condition?',
        choices: [
          'Make the robot happier',
          'Is there a wall directly ahead of the robot?',
          'Draw a purple castle',
        ],
        correctIndex: 1,
        explanation: 'A condition evaluates unambiguously to either True or False.',
      },
    ],
  },
  {
    id: 'algorithms',
    path: 'core_cs',
    order: 2,
    title: 'Algorithms, Loops & Branching',
    shortTitle: 'Algorithms',
    difficulty: 'Foundations',
    estimatedMinutes: 10,
    suitableAgeBands: ['ages_7_10', 'ages_11_14', 'ages_15_17', 'adult'],
    prerequisites: ['logical_thinking'],
    objectives: [
      'Order instructions deterministically so step order produces the intended state.',
      'Replace repetitive commands with counted loops and if/else branches.',
    ],
    summary:
      'An algorithm is a finite, ordered set of unambiguous instructions. Loops eliminate repetition, and conditionals let algorithms react to changing inputs.',
    visualExampleTitle: 'Loop + Condition Pseudocode',
    visualExampleCode: `repeat 4 times:\n  if wall_ahead():\n    jump()\n  else:\n    move_forward()`,
    practicePrompt:
      'Complete Sequence Island / Loop Mountain or pass the assessment below to unlock Programming Fundamentals.',
    linked3DWorldId: 'loop_mountain',
    questions: [
      {
        id: 'alg_1',
        prompt: 'Why does instruction order matter in an algorithm?',
        choices: [
          'Turning left before moving forward leads to a different position than moving forward then turning left',
          'Computers always sort instructions alphabetically',
          'Order only matters in Java, not Python',
        ],
        correctIndex: 0,
        explanation: 'Sequential state transitions depend strictly on execution order.',
      },
      {
        id: 'alg_2',
        prompt: 'When is a loop better than copying the same instruction 10 times?',
        choices: [
          'Whenever the exact same action or pattern repeats predictably',
          'Only when the program has zero variables',
          'Loops should never be used in games',
        ],
        correctIndex: 0,
        explanation: 'Loops reduce duplication, improve readability, and prevent copy-paste errors.',
      },
      {
        id: 'alg_3',
        prompt: 'In an if / else branch, how many branches execute for a single check?',
        choices: ['Both branches always run', 'Exactly one branch runs', 'Neither branch runs'],
        correctIndex: 1,
        explanation: 'If the condition is true, the if-branch runs; otherwise the else-branch runs.',
      },
    ],
  },
  {
    id: 'programming_fundamentals',
    path: 'programming',
    order: 3,
    title: 'Programming Fundamentals',
    shortTitle: 'Prog. Fundamentals',
    difficulty: 'Foundations',
    estimatedMinutes: 12,
    suitableAgeBands: ['ages_7_10', 'ages_11_14', 'ages_15_17', 'adult'],
    prerequisites: ['algorithms'],
    objectives: [
      'Store and update state with typed variables (numbers, strings, booleans).',
      'Encapsulate reusable logic inside functions with parameters and return values.',
    ],
    summary:
      'Variables give data a name; functions give behavior a reusable name. Together they turn fragile scripts into clean software building blocks.',
    visualExampleTitle: 'Variables & Reusable Functions',
    visualExampleCode: `function calculateScore(stars, bonus) {\n  const total = stars * 10 + bonus;\n  return total;\n}\n\nconst score = calculateScore(3, 5); // 35`,
    practicePrompt: 'Pass this concept check to unlock both the Python Core and Java OOP branches.',
    questions: [
      {
        id: 'pf_1',
        prompt: 'What is the purpose of a function parameter?',
        choices: [
          'To pass different input values into the same reusable function',
          'To delete variables after a loop finishes',
          'To change the browser background color automatically',
        ],
        correctIndex: 0,
        explanation: 'Parameters let one function work dynamically across many inputs.',
      },
      {
        id: 'pf_2',
        prompt: 'Which value is a boolean data type?',
        choices: ['"42"', 'true', '3.14'],
        correctIndex: 1,
        explanation: 'Booleans represent binary truth values: true or false.',
      },
      {
        id: 'pf_3',
        prompt: 'What happens when a function executes a return statement?',
        choices: [
          'It restarts the entire operating system',
          'It sends a value back to the caller and exits the function',
          'It pauses forever until the user clicks Reset',
        ],
        correctIndex: 1,
        explanation: 'return immediately concludes the function call with the resulting value.',
      },
    ],
  },
  {
    id: 'python_core',
    path: 'programming',
    order: 4,
    title: 'Python Core & Data Structures',
    shortTitle: 'Python',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    suitableAgeBands: ['ages_7_10', 'ages_11_14', 'ages_15_17', 'adult'],
    prerequisites: ['programming_fundamentals'],
    objectives: [
      'Work with Python lists, dictionaries, functions, and clean indentation blocks.',
      'Prepare structured feature collections used across automation and machine learning.',
    ],
    summary:
      'Python combines readable syntax with rich built-in collections (lists and dicts), making it the primary language for scripting, backend APIs, and AI.',
    visualExampleTitle: 'Python Lists, Dicts & Comprehension',
    visualExampleCode: `readings = [{"sensor": "front", "cm": 18}, {"sensor": "left", "cm": 65}]\nclose_obstacles = [r["sensor"] for r in readings if r["cm"] < 25]\n# Result: ["front"]`,
    practicePrompt:
      'Explore Python City in 3D or complete the Python mastery check to unlock Machine Learning.',
    linked3DWorldId: 'python_city',
    questions: [
      {
        id: 'py_1',
        prompt: 'How does Python define which lines belong inside an if-block or function?',
        choices: ['Curly braces { }', 'Consistent indentation (spaces)', 'HTML angle brackets'],
        correctIndex: 1,
        explanation: 'Python uses whitespace indentation to delimit code blocks cleanly.',
      },
      {
        id: 'py_2',
        prompt: 'Which Python data structure maps named keys to values (e.g. {"stars": 12})?',
        choices: ['Dictionary (dict)', 'Integer (int)', 'Boolean (bool)'],
        correctIndex: 0,
        explanation: 'Dictionaries store fast key-value lookups.',
      },
      {
        id: 'py_3',
        prompt: 'What does len([10, 20, 30]) evaluate to in Python?',
        choices: ['2', '3', '30'],
        correctIndex: 1,
        explanation: 'len() returns the count of elements in a sequence, which is 3.',
      },
    ],
  },
  {
    id: 'java_oop',
    path: 'programming',
    order: 5,
    title: 'Java Classes, Objects & Methods',
    shortTitle: 'Java OOP',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    suitableAgeBands: ['ages_11_14', 'ages_15_17', 'adult'],
    prerequisites: ['programming_fundamentals'],
    objectives: [
      'Distinguish a class blueprint from instantiated objects in memory.',
      'Design encapsulated fields and methods with explicit static types.',
    ],
    summary:
      'Java enforces strict static typing and object-oriented structure—classes act as blueprints while objects hold individual state and expose typed methods.',
    visualExampleTitle: 'Java Class Blueprint',
    visualExampleCode: `public class ExplorerRobot {\n  private int energy = 100;\n  public void moveForward(int steps) {\n    this.energy -= steps * 5;\n  }\n}`,
    practicePrompt: 'Try Java Castle in 3D or complete the OOP knowledge check.',
    linked3DWorldId: 'java_castle',
    questions: [
      {
        id: 'jv_1',
        prompt: 'In Java, what is the relationship between a Class and an Object?',
        choices: [
          'A Class is the blueprint; an Object is a concrete instance built from it',
          'An Object is a comment; a Class is a loop',
          'They are unrelated keywords',
        ],
        correctIndex: 0,
        explanation: 'You can instantiate many independent Objects from a single Class definition.',
      },
      {
        id: 'jv_2',
        prompt: 'Why mark a class field private and expose a method to update it?',
        choices: [
          'Encapsulation protects internal state from invalid modifications',
          'Private fields compile into images',
          'Java forbids public methods',
        ],
        correctIndex: 0,
        explanation: 'Encapsulation enforces invariants and keeps class internals maintainable.',
      },
      {
        id: 'jv_3',
        prompt: 'What keyword creates a new object instance from a class constructor?',
        choices: ['make', 'new', 'spawn'],
        correctIndex: 1,
        explanation: 'Java uses new ClassName(...) to allocate and construct an instance.',
      },
    ],
  },
  {
    id: 'machine_learning',
    path: 'ai_engineering',
    order: 6,
    title: 'Machine Learning & Data Foundations',
    shortTitle: 'Machine Learning',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    suitableAgeBands: ['ages_11_14', 'ages_15_17', 'adult'],
    prerequisites: ['python_core'],
    objectives: [
      'Separate rules-based programming from supervised learning on labeled features.',
      'Recognize training/testing splits, decision boundaries, and overfitting risks.',
    ],
    summary:
      'Instead of hand-coding every rule, supervised ML fits mathematical weights to labeled examples so a model can generalize to unseen test data.',
    visualExampleTitle: 'Linear Decision Score',
    visualExampleCode: `score = (w_x * feature_x) + (w_y * feature_y) + bias\nprediction = "Class A" if score >= 0 else "Class B"`,
    practicePrompt:
      'Open the AI Lab tab to adjust weights interactively on our 2D Classification Simulator, then pass this check to unlock Generative AI.',
    questions: [
      {
        id: 'ml_1',
        prompt: 'Why must machine learning models be evaluated on a separate test set?',
        choices: [
          'To measure generalization on unseen data and detect overfitting',
          'Because training data cannot contain numbers',
          'To make the dataset smaller so it looks cleaner',
        ],
        correctIndex: 0,
        explanation: 'A model can memorize training data yet fail on real-world unseen examples.',
      },
      {
        id: 'ml_2',
        prompt: 'In supervised classification, what is a "label"?',
        choices: [
          'The known target category used to teach and evaluate the model',
          'The CSS color of a chart button',
          'The speed of the CPU',
        ],
        correctIndex: 0,
        explanation: 'Labels tell the learning algorithm the correct output class for each training sample.',
      },
      {
        id: 'ml_3',
        prompt: 'If a model achieves 100% accuracy on training data but 52% on test data, it is likely:',
        choices: ['Overfitting', 'Under-compiling', 'Using too many comments'],
        correctIndex: 0,
        explanation: 'High training accuracy paired with poor test accuracy is the classic signature of overfitting.',
      },
    ],
  },
  {
    id: 'generative_ai',
    path: 'ai_engineering',
    order: 7,
    title: 'Generative AI, LLMs & Safety',
    shortTitle: 'Generative AI',
    difficulty: 'Advanced',
    estimatedMinutes: 15,
    suitableAgeBands: ['ages_11_14', 'ages_15_17', 'adult'],
    prerequisites: ['machine_learning'],
    objectives: [
      'Understand tokens, context windows, and why LLMs can hallucinate plausible falsehoods.',
      'Apply system instructions, output validation, and server-side safety guardrails.',
    ],
    summary:
      'Large Language Models predict probability distributions over tokens inside a finite context window. Reliable products treat model outputs as untrusted and enforce validation in code.',
    visualExampleTitle: 'Safe Structured Prompt Pattern',
    visualExampleCode: `System: Act as a Socratic coding tutor. Never leak secrets.\nPolicy Check (Server): Validate ageBand & token quota BEFORE model call.\nValidation (Server): Parse JSON schema & sanitize output.`,
    practicePrompt: 'Pass this check to unlock AI Agents & Tool Use.',
    questions: [
      {
        id: 'gen_1',
        prompt: 'Why should an educational app never rely solely on a prompt to enforce child safety?',
        choices: [
          'Prompts can be bypassed via prompt injection; independent server-side policy checks are required',
          'Prompts cannot contain English words',
          'LLMs always refuse to read system instructions',
        ],
        correctIndex: 0,
        explanation: 'Defense-in-depth requires deterministic server-side authorization and filtering.',
      },
      {
        id: 'gen_2',
        prompt: 'What is an LLM "hallucination"?',
        choices: [
          'A fluent, confident output that is factually incorrect or fabricated',
          'A syntax error in HTML',
          'A missing CSS stylesheet',
        ],
        correctIndex: 0,
        explanation: 'Because LLMs predict likely tokens rather than verifying truth, outputs must be grounded or checked.',
      },
      {
        id: 'gen_3',
        prompt: 'What is a "token" in an LLM context window?',
        choices: [
          'A chunk of text (word, sub-word, or punctuation) processed by the model',
          'A physical USB security key',
          'An image pixel only',
        ],
        correctIndex: 0,
        explanation: 'Tokenizers split input/output text into sub-word tokens that govern cost and context limits.',
      },
    ],
  },
  {
    id: 'ai_agents',
    path: 'ai_engineering',
    order: 8,
    title: 'AI Agents, Tool Calling & Guardrails',
    shortTitle: 'AI Agents',
    difficulty: 'Advanced',
    estimatedMinutes: 18,
    suitableAgeBands: ['ages_15_17', 'adult'],
    prerequisites: ['generative_ai'],
    objectives: [
      'Design an agent loop: Goal -> Plan -> Tool Call -> Observe -> Verify.',
      'Enforce least-privilege tool permissions and human-in-the-loop approval for sensitive actions.',
    ],
    summary:
      'An AI agent pairs an LLM with structured tools, bounded state, and verification rules. Safe agents start with simulated tools and require explicit approval before side effects.',
    visualExampleTitle: 'Bounded Agent Execution Loop',
    visualExampleCode: `1. Receive Goal & Scoped Tool Registry\n2. Plan next tool call (JSON schema validated)\n3. Check permission + human approval if destructive\n4. Execute isolated tool -> Inspect result -> Stop on max_steps`,
    practicePrompt: 'Pass this mastery check to prepare for Phase 5 Agent Builder & Phase 6 Vibe Studio.',
    questions: [
      {
        id: 'ag_1',
        prompt: 'Why must every AI agent loop enforce a maximum step budget and timeout?',
        choices: [
          'To prevent infinite tool-calling loops and runaway token costs',
          'To disable memory completely',
          'Because tools can only be called once per day',
        ],
        correctIndex: 0,
        explanation: 'Bounded execution guarantees predictable latency, safety, and cost.',
      },
      {
        id: 'ag_2',
        prompt: 'When should an agent pause for human approval?',
        choices: [
          'Before irreversible, sensitive, or external-impact actions',
          'Never — agents should have unrestricted root access',
          'Only when reading public documentation',
        ],
        correctIndex: 0,
        explanation: 'Human-in-the-loop checkpoints protect users from unintended external actions.',
      },
      {
        id: 'ag_3',
        prompt: 'What should happen if an agent generates malformed JSON arguments for a tool?',
        choices: [
          'Reject the call via schema validation and return a safe error to the loop',
          'Pass the raw string directly to a shell command',
          'Ignore the schema and guess random values',
        ],
        correctIndex: 0,
        explanation: 'Strict schema validation prevents injection bugs and broken tool state.',
      },
    ],
  },
];

export function getCurriculumNode(id: string): CurriculumNode | undefined {
  return CURRICULUM_NODES.find((n) => n.id === id);
}

/**
 * Checks whether a learner has demonstrated mastery of a curriculum node,
 * either via its knowledge assessment OR via completing >= 3 missions in its linked 3D world.
 */
export function isNodeMastered(nodeId: string, profile: LearnerProfile): boolean {
  if (profile.completedLessonIds.includes(nodeId)) return true;
  if (profile.assessments[nodeId]?.passed) return true;

  const node = getCurriculumNode(nodeId);
  if (node?.linked3DWorldId) {
    const worldCompleted = getWorldCompletedCount(profile.adventureProgress, node.linked3DWorldId);
    if (worldCompleted >= 3) return true;
  }
  return false;
}

/**
 * Prerequisite-based progression: a node unlocks once ALL prerequisite nodes are mastered.
 */
export function isNodeUnlocked(nodeId: string, profile: LearnerProfile): boolean {
  const node = getCurriculumNode(nodeId);
  if (!node) return false;
  if (node.prerequisites.length === 0) return true;
  return node.prerequisites.every((prereqId) => isNodeMastered(prereqId, profile));
}

export interface AdaptiveRecommendation {
  nodeId: string;
  title: string;
  reason: string;
  actionType: 'take_lesson' | 'practice_3d' | 'try_ai_lab' | 'review';
}

/**
 * Transparent adaptive recommendations strictly grounded in real learner progress.
 * Never claims intelligence scores or ranks learners competitively.
 */
export function getAdaptiveRecommendations(profile: LearnerProfile): AdaptiveRecommendation[] {
  const recs: AdaptiveRecommendation[] = [];

  // 1. Check any attempted but not-yet-passed assessments first (revision)
  for (const node of CURRICULUM_NODES) {
    const attempt = profile.assessments[node.id];
    if (attempt && !attempt.passed && isNodeUnlocked(node.id, profile)) {
      recs.push({
        nodeId: node.id,
        title: `Review: ${node.title}`,
        reason: `You scored ${attempt.bestScore}/${attempt.totalQuestions} previously — reviewing the visual example will unlock the next stage.`,
        actionType: 'review',
      });
    }
  }

  // 2. Recommend the next unlocked, unmastered curriculum nodes matching age suitability
  for (const node of CURRICULUM_NODES) {
    if (recs.length >= 3) break;
    if (isNodeMastered(node.id, profile)) continue;
    if (!isNodeUnlocked(node.id, profile)) continue;
    if (!node.suitableAgeBands.includes(profile.ageBand)) continue;

    const alreadyAdded = recs.some((r) => r.nodeId === node.id);
    if (alreadyAdded) continue;

    const reason =
      node.prerequisites.length === 0
        ? 'Great starting point to establish your foundational mastery.'
        : `Unlocked because you mastered ${node.prerequisites
            .map((p) => getCurriculumNode(p)?.shortTitle ?? p)
            .join(' & ')}.`;

    recs.push({
      nodeId: node.id,
      title: node.title,
      reason,
      actionType: node.id === 'machine_learning' ? 'try_ai_lab' : 'take_lesson',
    });
  }

  // 3. Fallback if all suitable nodes mastered
  if (recs.length === 0) {
    recs.push({
      nodeId: 'python_core',
      title: 'Explore 3D Worlds & Practice Labs',
      reason: 'You have mastered all currently active curriculum nodes for your track.',
      actionType: 'practice_3d',
    });
  }

  return recs.slice(0, 3);
}
