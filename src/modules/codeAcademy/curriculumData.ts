export type AcademyTrackId = 'python' | 'java' | 'javascript' | 'web';

export interface CodingLesson {
  id: string;
  track: AcademyTrackId;
  order: number;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Builder';
  estimatedMinutes: number;
  explanation: string;
  visualExample: string;
  taskPrompt: string;
  hint: string;
  starterCode: string;
  referenceSolution: string;
  validationKind:
    | 'python_stdout_and_var'
    | 'python_function_call'
    | 'java_stdout_and_class'
    | 'js_function_tests'
    | 'web_html_css_dom';
  expectedStdout?: string[];
  expectedVars?: Record<string, string | number | boolean>;
  functionName?: string;
  functionCases?: Array<{ args: unknown[]; expected: unknown; label: string }>;
  requiredPatterns?: Array<{ regex: string; message: string }>;
}

export const ACADEMY_TRACKS: Array<{
  id: AcademyTrackId;
  name: string;
  tagline: string;
  accentHex: string;
}> = [
  {
    id: 'python',
    name: 'Python',
    tagline: 'Variables, loops, lists & reusable functions for scripting and AI.',
    accentHex: '#10b981',
  },
  {
    id: 'java',
    name: 'Java',
    tagline: 'Classes, objects, static types, loops & encapsulated methods.',
    accentHex: '#6366f1',
  },
  {
    id: 'javascript',
    name: 'JavaScript / TS',
    tagline: 'Functions, arrays, TypeScript types & interactive app logic.',
    accentHex: '#f59e0b',
  },
  {
    id: 'web',
    name: 'Web Dev',
    tagline: 'HTML structure, CSS layout & responsive interactive previews.',
    accentHex: '#0ea5e9',
  },
];

export const ACADEMY_LESSONS: CodingLesson[] = [
  // ===================== PYTHON TRACK =====================
  {
    id: 'py_vars_energy',
    track: 'python',
    order: 1,
    title: 'Variables & Arithmetic',
    difficulty: 'Beginner',
    estimatedMinutes: 6,
    explanation:
      'Python stores values in named variables without extra boilerplate. You can compute new values with +, -, *, and print results using print().',
    visualExample: `stars = 3\nbonus = 10\ntotal = stars * 5 + bonus\nprint(total)  # 25`,
    taskPrompt:
      'Create variables `battery = 100` and `drain = 35`. Compute `remaining = battery - drain` and print `remaining`.',
    hint: 'Write remaining = battery - drain followed by print(remaining).',
    starterCode: `battery = 100\ndrain = 35\n# Compute remaining and print it\nremaining = 0\nprint(remaining)\n`,
    referenceSolution: `battery = 100\ndrain = 35\nremaining = battery - drain\nprint(remaining)\n`,
    validationKind: 'python_stdout_and_var',
    expectedStdout: ['65'],
    expectedVars: { remaining: 65 },
  },
  {
    id: 'py_loops_sum',
    track: 'python',
    order: 2,
    title: 'For Loops & Accumulators',
    difficulty: 'Beginner',
    estimatedMinutes: 8,
    explanation:
      'A `for i in range(n)` loop repeats indented lines cleanly. An accumulator variable starts at 0 and adds values on each pass.',
    visualExample: `total = 0\nfor n in range(1, 4):\n    total = total + n\nprint(total)  # 6`,
    taskPrompt:
      'Use a loop over `range(1, 6)` to sum the numbers 1 through 5 into `total`, then `print(total)` (expected: 15).',
    hint: 'Loop with for n in range(1, 6): and indent total = total + n by 4 spaces.',
    starterCode: `total = 0\nfor n in range(1, 6):\n    # Add n to total\n    total = total\nprint(total)\n`,
    referenceSolution: `total = 0\nfor n in range(1, 6):\n    total = total + n\nprint(total)\n`,
    validationKind: 'python_stdout_and_var',
    expectedStdout: ['15'],
    expectedVars: { total: 15 },
  },
  {
    id: 'py_def_classifier',
    track: 'python',
    order: 3,
    title: 'Functions & Conditionals',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    explanation:
      'Functions (`def`) package logic so it can be called on any input. Combine `if / else` with `return` to classify sensor readings.',
    visualExample: `def check_temp(c):\n    if c >= 30:\n        return "warm"\n    else:\n        return "cool"`,
    taskPrompt:
      'Complete `classify_distance(cm)` so it returns `"stop"` when `cm < 20` and `"go"` otherwise.',
    hint: 'Check if cm < 20: return "stop" else: return "go".',
    starterCode: `def classify_distance(cm):\n    if cm < 20:\n        return "go"\n    else:\n        return "go"\n`,
    referenceSolution: `def classify_distance(cm):\n    if cm < 20:\n        return "stop"\n    else:\n        return "go"\n`,
    validationKind: 'python_function_call',
    functionName: 'classify_distance',
    functionCases: [
      { args: [12], expected: 'stop', label: 'classify_distance(12) -> "stop"' },
      { args: [20], expected: 'go', label: 'classify_distance(20) -> "go"' },
      { args: [45], expected: 'go', label: 'classify_distance(45) -> "go"' },
    ],
  },

  // ===================== JAVA TRACK =====================
  {
    id: 'java_types_print',
    track: 'java',
    order: 1,
    title: 'Static Types & System.out',
    difficulty: 'Beginner',
    estimatedMinutes: 7,
    explanation:
      'Java requires an explicit type (`int`, `String`, `boolean`) for every variable, catching type mistakes before code ever runs.',
    visualExample: `int level = 2;\nString hero = "Codi";\nSystem.out.println(hero + " Level " + level);`,
    taskPrompt:
      'Declare `int stars = 12;` and `int bonus = 8;`, compute `int score = stars + bonus;`, and print `score` with `System.out.println(score);`.',
    hint: 'Ensure int score = stars + bonus; and System.out.println(score); both end with semicolons.',
    starterCode: `public class Main {\n  public static void main(String[] args) {\n    int stars = 12;\n    int bonus = 8;\n    int score = 0;\n    System.out.println(score);\n  }\n}\n`,
    referenceSolution: `public class Main {\n  public static void main(String[] args) {\n    int stars = 12;\n    int bonus = 8;\n    int score = stars + bonus;\n    System.out.println(score);\n  }\n}\n`,
    validationKind: 'java_stdout_and_class',
    expectedStdout: ['20'],
    requiredPatterns: [
      { regex: 'int\\s+score\\s*=\\s*stars\\s*\\+\\s*bonus\\s*;', message: 'Compute score = stars + bonus as an int' },
    ],
  },
  {
    id: 'java_loop_countdown',
    track: 'java',
    order: 2,
    title: 'Java For Loops',
    difficulty: 'Beginner',
    estimatedMinutes: 8,
    explanation:
      'Java `for` loops define initialization, condition, and increment in one header: `for (int i = 1; i <= 3; i++)`.',
    visualExample: `for (int i = 1; i <= 3; i++) {\n  System.out.println(i);\n}`,
    taskPrompt:
      'Use a `for` loop from `i = 1` to `i <= 4` (`i++`) to print `1`, `2`, `3`, `4` on separate lines.',
    hint: 'Change the loop upper bound to i <= 4 and print i inside the loop.',
    starterCode: `public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 2; i++) {\n      System.out.println(i);\n    }\n  }\n}\n`,
    referenceSolution: `public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 4; i++) {\n      System.out.println(i);\n    }\n  }\n}\n`,
    validationKind: 'java_stdout_and_class',
    expectedStdout: ['1', '2', '3', '4'],
    requiredPatterns: [
      { regex: 'for\\s*\\(\\s*int\\s+i\\s*=\\s*1', message: 'Use a standard Java for (int i = 1; ...) loop' },
    ],
  },
  {
    id: 'java_class_robot',
    track: 'java',
    order: 3,
    title: 'Classes, Fields & Methods',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    explanation:
      'Object-Oriented Java groups data (fields) and behavior (methods) inside a `class`. Encapsulating logic keeps robot state valid.',
    visualExample: `public class Drone {\n  int energy = 100;\n  public void fly() {\n    energy = energy - 20;\n  }\n}`,
    taskPrompt:
      'Inside `Robot`, implement `charge(int amount)` so it adds `amount` to `energy`, then print `energy` after starting at `50` and charging `+30` (expected output: `80`).',
    hint: 'Update energy = energy + amount; inside charge(int amount).',
    starterCode: `public class Robot {\n  int energy = 50;\n  public void charge(int amount) {\n    energy = energy;\n  }\n  public static void main(String[] args) {\n    Robot r = new Robot();\n    r.charge(30);\n    System.out.println(r.energy);\n  }\n}\n`,
    referenceSolution: `public class Robot {\n  int energy = 50;\n  public void charge(int amount) {\n    energy = energy + amount;\n  }\n  public static void main(String[] args) {\n    Robot r = new Robot();\n    r.charge(30);\n    System.out.println(r.energy);\n  }\n}\n`,
    validationKind: 'java_stdout_and_class',
    expectedStdout: ['80'],
    requiredPatterns: [
      { regex: 'class\\s+Robot', message: 'Define class Robot' },
      { regex: 'public\\s+void\\s+charge\\s*\\(\\s*int\\s+amount\\s*\\)', message: 'Define public void charge(int amount)' },
    ],
  },

  // ===================== JAVASCRIPT / TYPESCRIPT TRACK =====================
  {
    id: 'js_fn_double',
    track: 'javascript',
    order: 1,
    title: 'Typed Functions & Return Values',
    difficulty: 'Beginner',
    estimatedMinutes: 7,
    explanation:
      'TypeScript adds static types (`: number`, `: string`) onto JavaScript functions so editors and compilers catch mismatches early.',
    visualExample: `function greet(name: string): string {\n  return "Hello, " + name + "!";\n}`,
    taskPrompt:
      'Complete `computePoints(stars: number, streak: number): number` to return `stars * 10 + streak * 5`.',
    hint: 'Return stars * 10 + streak * 5 from computePoints.',
    starterCode: `function computePoints(stars: number, streak: number): number {\n  return 0;\n}\n`,
    referenceSolution: `function computePoints(stars: number, streak: number): number {\n  return stars * 10 + streak * 5;\n}\n`,
    validationKind: 'js_function_tests',
    functionName: 'computePoints',
    functionCases: [
      { args: [3, 2], expected: 40, label: 'computePoints(3, 2) === 40' },
      { args: [0, 4], expected: 20, label: 'computePoints(0, 4) === 20' },
      { args: [5, 0], expected: 50, label: 'computePoints(5, 0) === 50' },
    ],
  },
  {
    id: 'js_array_filter',
    track: 'javascript',
    order: 2,
    title: 'Arrays: filter & reduce',
    difficulty: 'Intermediate',
    estimatedMinutes: 9,
    explanation:
      'Modern JS/TS processes collections cleanly using `.filter()` to select matching items and `.reduce()` to combine values without mutating the original array.',
    visualExample: `const passed = scores.filter((s) => s >= 70);`,
    taskPrompt:
      'Complete `countHighScores(scores: number[], min: number): number` to return how many numbers in `scores` are `>= min`.',
    hint: 'Use scores.filter((s) => s >= min).length.',
    starterCode: `function countHighScores(scores: number[], min: number): number {\n  return 0;\n}\n`,
    referenceSolution: `function countHighScores(scores: number[], min: number): number {\n  return scores.filter((s) => s >= min).length;\n}\n`,
    validationKind: 'js_function_tests',
    functionName: 'countHighScores',
    functionCases: [
      { args: [[50, 80, 95, 60], 75], expected: 2, label: 'countHighScores([50, 80, 95, 60], 75) === 2' },
      { args: [[10, 20], 50], expected: 0, label: 'countHighScores([10, 20], 50) === 0' },
      { args: [[100, 100, 100], 100], expected: 3, label: 'countHighScores([100, 100, 100], 100) === 3' },
    ],
  },
  {
    id: 'js_object_normalize',
    track: 'javascript',
    order: 3,
    title: 'Objects & Safe Data Transform',
    difficulty: 'Builder',
    estimatedMinutes: 10,
    explanation:
      'Real apps validate and normalize untrusted input objects—trimming whitespace and clamping numbers to safe bounds.',
    visualExample: `const clamped = Math.max(0, Math.min(100, value));`,
    taskPrompt:
      'Complete `normalizeBattery(level: number): number` so values below 0 become `0`, values above 100 become `100`, and values in between stay unchanged.',
    hint: 'Use Math.max(0, Math.min(100, level)).',
    starterCode: `function normalizeBattery(level: number): number {\n  return level;\n}\n`,
    referenceSolution: `function normalizeBattery(level: number): number {\n  return Math.max(0, Math.min(100, level));\n}\n`,
    validationKind: 'js_function_tests',
    functionName: 'normalizeBattery',
    functionCases: [
      { args: [-15], expected: 0, label: 'normalizeBattery(-15) === 0' },
      { args: [64], expected: 64, label: 'normalizeBattery(64) === 64' },
      { args: [140], expected: 100, label: 'normalizeBattery(140) === 100' },
    ],
  },

  // ===================== WEB DEVELOPMENT TRACK =====================
  {
    id: 'web_semantic_card',
    track: 'web',
    order: 1,
    title: 'Semantic HTML & Styling',
    difficulty: 'Beginner',
    estimatedMinutes: 8,
    explanation:
      'Semantic HTML elements (`<main>`, `<h1>`, `<button>`) make pages accessible to screen readers and search engines while CSS controls spacing, typography, and color.',
    visualExample: `<main class="card">\n  <h1>Hello Web</h1>\n  <button>Launch</button>\n</main>`,
    taskPrompt:
      'Build a profile card containing an `<h1>` heading, a `<p>` bio, and a `<button>` inside a styled `<main>` container (live preview renders in an isolated sandbox).',
    hint: 'Add a <button> element inside <main> and style it in <style>.',
    starterCode: `<style>\n  body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 24px; }\n  main { background: #1e293b; border-radius: 16px; padding: 20px; max-width: 340px; }\n</style>\n<main>\n  <h1>Codi Explorer</h1>\n  <p>Building interactive apps with HTML & CSS.</p>\n  <!-- Add a button element here -->\n</main>\n`,
    referenceSolution: `<style>\n  body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 24px; }\n  main { background: #1e293b; border-radius: 16px; padding: 20px; max-width: 340px; }\n  button { margin-top: 12px; background: #38bdf8; color: #0f172a; border: 0; padding: 8px 16px; border-radius: 10px; font-weight: 700; cursor: pointer; }\n</style>\n<main>\n  <h1>Codi Explorer</h1>\n  <p>Building interactive apps with HTML & CSS.</p>\n  <button>Start Mission</button>\n</main>\n`,
    validationKind: 'web_html_css_dom',
    requiredPatterns: [
      { regex: '<main[\\s>]', message: 'Include a semantic <main> container' },
      { regex: '<h1[\\s>]', message: 'Include an <h1> heading' },
      { regex: '<p[\\s>]', message: 'Include a <p> paragraph' },
      { regex: '<button[\\s>]', message: 'Include an interactive <button> element' },
    ],
  },
  {
    id: 'web_responsive_grid',
    track: 'web',
    order: 2,
    title: 'CSS Grid Layout',
    difficulty: 'Intermediate',
    estimatedMinutes: 9,
    explanation:
      'CSS Grid (`display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;`) creates clean responsive dashboards without brittle positioning hacks.',
    visualExample: `.grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 12px;\n}`,
    taskPrompt:
      'Style `.grid` with `display: grid;` and `grid-template-columns` so the 3 metric cards arrange cleanly with `gap`.',
    hint: 'Add display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; inside .grid { ... }.',
    starterCode: `<style>\n  body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 20px; }\n  .grid {\n    /* Add CSS Grid properties here */\n  }\n  .tile { background: #1e293b; padding: 14px; border-radius: 12px; text-align: center; }\n</style>\n<div class="grid">\n  <div class="tile"><strong>Python</strong></div>\n  <div class="tile"><strong>Java</strong></div>\n  <div class="tile"><strong>AI Lab</strong></div>\n</div>\n`,
    referenceSolution: `<style>\n  body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 20px; }\n  .grid {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 12px;\n  }\n  .tile { background: #1e293b; padding: 14px; border-radius: 12px; text-align: center; }\n</style>\n<div class="grid">\n  <div class="tile"><strong>Python</strong></div>\n  <div class="tile"><strong>Java</strong></div>\n  <div class="tile"><strong>AI Lab</strong></div>\n</div>\n`,
    validationKind: 'web_html_css_dom',
    requiredPatterns: [
      { regex: 'display\\s*:\\s*grid', message: 'Use display: grid on your container' },
      { regex: 'grid-template-columns\\s*:', message: 'Define grid-template-columns' },
      { regex: 'gap\\s*:', message: 'Add spacing with gap' },
    ],
  },
  {
    id: 'web_interactive_counter',
    track: 'web',
    order: 3,
    title: 'Interactive DOM Event',
    difficulty: 'Builder',
    estimatedMinutes: 10,
    explanation:
      'JavaScript connects HTML buttons to live state using `addEventListener("click", ...)` and safe `textContent` updates (avoiding unsafe raw HTML injection).',
    visualExample: `btn.addEventListener("click", () => {\n  count += 1;\n  output.textContent = String(count);\n});`,
    taskPrompt:
      'Wire up the click listener on `#incBtn` so clicking increments `count` and updates `#countVal.textContent` safely.',
    hint: 'Inside addEventListener("click", ...), add count += 1; and countVal.textContent = String(count);.',
    starterCode: `<style>\n  body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 24px; }\n  button { background: #10b981; color: #052e16; border: 0; padding: 10px 16px; border-radius: 10px; font-weight: 700; cursor: pointer; }\n</style>\n<div>\n  <h2>Stars Collected: <span id="countVal">0</span></h2>\n  <button id="incBtn">+ Collect Star</button>\n</div>\n<script>\n  let count = 0;\n  const btn = document.getElementById("incBtn");\n  const out = document.getElementById("countVal");\n  // Attach click listener to update out.textContent\n</script>\n`,
    referenceSolution: `<style>\n  body { font-family: system-ui; background: #0f172a; color: #f8fafc; padding: 24px; }\n  button { background: #10b981; color: #052e16; border: 0; padding: 10px 16px; border-radius: 10px; font-weight: 700; cursor: pointer; }\n</style>\n<div>\n  <h2>Stars Collected: <span id="countVal">0</span></h2>\n  <button id="incBtn">+ Collect Star</button>\n</div>\n<script>\n  let count = 0;\n  const btn = document.getElementById("incBtn");\n  const out = document.getElementById("countVal");\n  btn.addEventListener("click", () => {\n    count += 1;\n    out.textContent = String(count);\n  });\n</script>\n`,
    validationKind: 'web_html_css_dom',
    requiredPatterns: [
      { regex: 'addEventListener\\s*\\(\\s*[\'"]click[\'"]', message: 'Attach a click event listener via addEventListener' },
      { regex: 'textContent\\s*=', message: 'Update the display safely using textContent' },
    ],
  },
];

export function getLessonsForTrack(track: AcademyTrackId): CodingLesson[] {
  return ACADEMY_LESSONS.filter((l) => l.track === track).sort((a, b) => a.order - b.order);
}
