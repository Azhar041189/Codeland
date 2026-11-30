import { CodingLesson } from './curriculumData';

export interface TestCaseResult {
  label: string;
  passed: boolean;
  detail: string;
}

export interface EvaluationResult {
  passed: boolean;
  stdout: string[];
  error: string | null;
  tests: TestCaseResult[];
}

// =============================================================================
// 1. SAFE MINI-EXPRESSION EVALUATOR (Arithmetic, Comparisons, Strings, Vars)
// =============================================================================
function evalSimpleExpr(expr: string, env: Record<string, unknown>): unknown {
  const trimmed = expr.trim();
  if (!trimmed) return undefined;

  // String literal
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  if (trimmed === 'True' || trimmed === 'true') return true;
  if (trimmed === 'False' || trimmed === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (Object.prototype.hasOwnProperty.call(env, trimmed)) return env[trimmed];

  // Safe token validation: allow identifiers, numbers, quoted strings, operators, parens, spaces
  const sanitizedCheck = trimmed.replace(/"[^"]*"|'[^']*'/g, '""');
  if (!/^[a-zA-Z0-9_+\-*/%().,<>=!&|\s"]+$/.test(sanitizedCheck)) {
    throw new Error(`Unsupported expression syntax: ${trimmed}`);
  }

  // Disallow dangerous property access or globals
  if (/\b(window|document|globalThis|process|fetch|eval|Function|constructor|__proto__)\b/.test(trimmed)) {
    throw new Error('Disallowed identifier in sandboxed expression');
  }

  const jsExpr = trimmed
    .replace(/\band\b/g, '&&')
    .replace(/\bor\b/g, '||')
    .replace(/\bnot\b/g, '!')
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false');

  const keys = Object.keys(env);
  const vals = keys.map((k) => env[k]);
  // eslint-disable-next-line no-new-func
  const fn = new Function(...keys, `"use strict"; return (${jsExpr});`);
  return fn(...vals);
}

// =============================================================================
// 2. PYTHON DETERMINISTIC MINI-INTERPRETER
// =============================================================================
function runPythonMini(
  code: string,
  callFunction?: { name: string; args: unknown[] }
): { stdout: string[]; vars: Record<string, unknown>; returnValue?: unknown } {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const stdout: string[] = [];
  const vars: Record<string, unknown> = {};

  interface PyFunc {
    params: string[];
    bodyLines: string[];
  }
  const funcs: Record<string, PyFunc> = {};

  const execBlock = (
    blockLines: string[],
    scope: Record<string, unknown>,
    depth = 0
  ): { returned: boolean; value?: unknown } => {
    if (depth > 20) throw new Error('Maximum recursion/nesting depth exceeded');
    let i = 0;
    let guard = 0;

    while (i < blockLines.length) {
      if (++guard > 500) throw new Error('Execution step limit exceeded');
      const rawLine = blockLines[i];
      const stripped = rawLine.replace(/#.*$/, '').trim();
      if (!stripped) {
        i += 1;
        continue;
      }

      const baseIndent = rawLine.search(/\S/);

      // Function definition
      const defMatch = stripped.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (defMatch) {
        const fname = defMatch[1];
        const params = defMatch[2]
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
        const body: string[] = [];
        i += 1;
        while (i < blockLines.length) {
          const nextRaw = blockLines[i];
          if (nextRaw.trim() === '' || nextRaw.trim().startsWith('#')) {
            i += 1;
            continue;
          }
          if (nextRaw.search(/\S/) > baseIndent) {
            body.push(nextRaw);
            i += 1;
          } else {
            break;
          }
        }
        funcs[fname] = { params, bodyLines: body };
        continue;
      }

      // For range loop
      const forMatch = stripped.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\(([^)]+)\)\s*:$/);
      if (forMatch) {
        const loopVar = forMatch[1];
        const rangeArgs = forMatch[2]
          .split(',')
          .map((a) => Number(evalSimpleExpr(a, scope)));
        const start = rangeArgs.length === 1 ? 0 : rangeArgs[0];
        const end = rangeArgs.length === 1 ? rangeArgs[0] : rangeArgs[1];
        const step = rangeArgs.length >= 3 ? rangeArgs[2] : 1;
        if (step === 0 || Math.abs(end - start) > 200) {
          throw new Error('Loop range out of safe educational bounds');
        }
        const body: string[] = [];
        i += 1;
        while (i < blockLines.length) {
          const nextRaw = blockLines[i];
          if (nextRaw.trim() === '' || nextRaw.trim().startsWith('#')) {
            i += 1;
            continue;
          }
          if (nextRaw.search(/\S/) > baseIndent) {
            body.push(nextRaw);
            i += 1;
          } else {
            break;
          }
        }
        for (let v = start; step > 0 ? v < end : v > end; v += step) {
          scope[loopVar] = v;
          const res = execBlock(body, scope, depth + 1);
          if (res.returned) return res;
        }
        continue;
      }

      // If / else block
      const ifMatch = stripped.match(/^if\s+(.+)\s*:$/);
      if (ifMatch) {
        const cond = Boolean(evalSimpleExpr(ifMatch[1], scope));
        const thenBody: string[] = [];
        const elseBody: string[] = [];
        i += 1;
        while (i < blockLines.length) {
          const nextRaw = blockLines[i];
          if (nextRaw.trim() === '' || nextRaw.trim().startsWith('#')) {
            i += 1;
            continue;
          }
          if (nextRaw.search(/\S/) > baseIndent) {
            thenBody.push(nextRaw);
            i += 1;
          } else {
            break;
          }
        }
        if (i < blockLines.length && blockLines[i].trim() === 'else:') {
          const elseIndent = blockLines[i].search(/\S/);
          i += 1;
          while (i < blockLines.length) {
            const nextRaw = blockLines[i];
            if (nextRaw.trim() === '' || nextRaw.trim().startsWith('#')) {
              i += 1;
              continue;
            }
            if (nextRaw.search(/\S/) > elseIndent) {
              elseBody.push(nextRaw);
              i += 1;
            } else {
              break;
            }
          }
        }
        const chosen = cond ? thenBody : elseBody;
        const res = execBlock(chosen, scope, depth + 1);
        if (res.returned) return res;
        continue;
      }

      // Return statement
      const retMatch = stripped.match(/^return\s+(.+)$/);
      if (retMatch) {
        return { returned: true, value: evalSimpleExpr(retMatch[1], scope) };
      }

      // print(...)
      const printMatch = stripped.match(/^print\((.+)\)$/);
      if (printMatch) {
        const val = evalSimpleExpr(printMatch[1], scope);
        stdout.push(String(val));
        i += 1;
        continue;
      }

      // Variable assignment (including +=, -=)
      const augMatch = stripped.match(/^([a-zA-Z_]\w*)\s*(\+=|-=)\s*(.+)$/);
      if (augMatch) {
        const name = augMatch[1];
        const op = augMatch[2];
        const rhs = Number(evalSimpleExpr(augMatch[3], scope));
        const cur = Number(scope[name] ?? 0);
        scope[name] = op === '+=' ? cur + rhs : cur - rhs;
        i += 1;
        continue;
      }

      const assignMatch = stripped.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (assignMatch) {
        scope[assignMatch[1]] = evalSimpleExpr(assignMatch[2], scope);
        i += 1;
        continue;
      }

      i += 1;
    }

    return { returned: false };
  };

  execBlock(lines, vars, 0);

  let returnValue: unknown = undefined;
  if (callFunction) {
    const fn = funcs[callFunction.name];
    if (!fn) {
      throw new Error(`Function "${callFunction.name}" is not defined.`);
    }
    const localScope: Record<string, unknown> = { ...vars };
    fn.params.forEach((p, idx) => {
      localScope[p] = callFunction.args[idx];
    });
    const res = execBlock(fn.bodyLines, localScope, 1);
    returnValue = res.value;
  }

  return { stdout, vars, returnValue };
}

// =============================================================================
// 3. JAVA DETERMINISTIC MINI-EVALUATOR
// =============================================================================
function runJavaMini(code: string): { stdout: string[] } {
  const stdout: string[] = [];
  const env: Record<string, unknown> = {};
  const cleaned = code.replace(/\/\/.*$/gm, '');

  // Extract class field declarations like `int energy = 50;`
  const fieldRegex = /^\s*(?:private|public)?\s*(?:int|double|String|boolean)\s+([a-zA-Z_]\w*)\s*=\s*([^;]+);/gm;
  let fm: RegExpExecArray | null;
  while ((fm = fieldRegex.exec(cleaned)) !== null) {
    // Only record fields before main() or top-level in class
    if (!Object.prototype.hasOwnProperty.call(env, fm[1])) {
      try {
        env[fm[1]] = evalSimpleExpr(fm[2], env);
      } catch {
        // Ignore complex expressions here
      }
    }
  }

  // Extract simple void methods like `public void charge(int amount) { ... }`
  const methods: Record<string, { paramName: string | null; body: string }> = {};
  const methodRegex =
    /public\s+void\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*\{([\s\S]*?)\}/g;
  let mm: RegExpExecArray | null;
  while ((mm = methodRegex.exec(cleaned)) !== null) {
    const name = mm[1];
    if (name === 'main') continue;
    const paramParts = mm[2].trim().split(/\s+/);
    const paramName = paramParts.length >= 2 ? paramParts[paramParts.length - 1] : null;
    methods[name] = { paramName, body: mm[3] };
  }

  // Locate main body
  const mainMatch = cleaned.match(/public\s+static\s+void\s+main\s*\([^)]*\)\s*\{([\s\S]*)\}\s*\}/);
  const mainBody = mainMatch ? mainMatch[1] : cleaned;

  const execStatements = (body: string, scope: Record<string, unknown>) => {
    // Handle a simple for loop first
    const forRegex =
      /for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<)\s*(-?\d+)\s*;\s*\1\+\+\s*\)\s*\{([\s\S]*?)\}/g;
    let remaining = body;
    let loopMatch: RegExpExecArray | null;
    while ((loopMatch = forRegex.exec(body)) !== null) {
      const v = loopMatch[1];
      const start = Number(loopMatch[2]);
      const op = loopMatch[3];
      const end = Number(loopMatch[4]);
      const inner = loopMatch[5];
      if (end - start > 100) throw new Error('Loop bound too large for educational sandbox');
      for (let i = start; op === '<=' ? i <= end : i < end; i++) {
        scope[v] = i;
        execStatements(inner, scope);
      }
      remaining = remaining.replace(loopMatch[0], '');
    }

    const stmts = remaining
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    for (const stmt of stmts) {
      if (stmt.startsWith('}') || stmt.startsWith('{')) continue;

      // Object instantiation: Robot r = new Robot();
      const objMatch = stmt.match(/^[A-Z]\w*\s+([a-zA-Z_]\w*)\s*=\s*new\s+[A-Z]\w*\s*\(\s*\)$/);
      if (objMatch) continue;

      // Method invocation: r.charge(30)
      const callMatch = stmt.match(/^[a-zA-Z_]\w*\.([a-zA-Z_]\w*)\(([^)]*)\)$/);
      if (callMatch && methods[callMatch[1]]) {
        const method = methods[callMatch[1]];
        const methodScope: Record<string, unknown> = { ...scope };
        if (method.paramName && callMatch[2].trim()) {
          methodScope[method.paramName] = evalSimpleExpr(callMatch[2], scope);
        }
        execStatements(method.body, methodScope);
        // Copy updated fields back
        for (const k of Object.keys(scope)) {
          if (k in methodScope) scope[k] = methodScope[k];
        }
        continue;
      }

      // System.out.println(...)
      const printMatch = stmt.match(/^System\.out\.println\((.+)\)$/);
      if (printMatch) {
        const expr = printMatch[1].trim().replace(/\b[a-zA-Z_]\w*\.([a-zA-Z_]\w*)\b/g, '$1');
        const val = evalSimpleExpr(expr, scope);
        stdout.push(String(val));
        continue;
      }

      // Typed variable declaration: int score = stars + bonus
      const declMatch = stmt.match(/^(?:int|double|String|boolean)\s+([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (declMatch) {
        scope[declMatch[1]] = evalSimpleExpr(declMatch[2], scope);
        continue;
      }

      // Plain assignment: energy = energy + amount
      const assignMatch = stmt.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (assignMatch) {
        scope[assignMatch[1]] = evalSimpleExpr(assignMatch[2], scope);
      }
    }
  };

  execStatements(mainBody, env);
  return { stdout };
}

// =============================================================================
// 4. SAFE JAVASCRIPT / TYPESCRIPT FUNCTION EVALUATOR
// =============================================================================
function stripSimpleTypeScript(code: string): string {
  // Strip simple TS type annotations on parameters and function return types
  return code
    .replace(/(\b[a-zA-Z_]\w*)\s*:\s*(?:number|string|boolean|any|unknown|void)(?:\[\])?/g, '$1')
    .replace(/\)\s*:\s*(?:number|string|boolean|any|unknown|void)(?:\[\])?\s*\{/g, ') {');
}

function runJsFunctionCases(
  code: string,
  functionName: string,
  cases: Array<{ args: unknown[]; expected: unknown; label: string }>
): { stdout: string[]; tests: TestCaseResult[] } {
  const forbidden = /\b(window|document|fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|process|require|import|eval|Function)\b/;
  if (forbidden.test(code)) {
    throw new Error('Blocked unsafe global identifier inside educational JS sandbox.');
  }

  const jsCode = stripSimpleTypeScript(code);
  const stdout: string[] = [];
  const sandboxConsole = {
    log: (...args: unknown[]) => stdout.push(args.map(String).join(' ')),
  };

  // eslint-disable-next-line no-new-func
  const factory = new Function(
    'console',
    `"use strict";\n${jsCode}\nreturn typeof ${functionName} === "function" ? ${functionName} : null;`
  );
  const fn = factory(sandboxConsole) as ((...a: unknown[]) => unknown) | null;
  if (!fn) {
    throw new Error(`Expected function "${functionName}" to be defined.`);
  }

  const tests: TestCaseResult[] = cases.map((tc) => {
    const actual = fn(...tc.args);
    const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
    return {
      label: tc.label,
      passed,
      detail: passed
        ? `Returned ${JSON.stringify(actual)}`
        : `Expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}`,
    };
  });

  return { stdout, tests };
}

// =============================================================================
// 5. UNIFIED PUBLIC EVALUATOR
// =============================================================================
export function evaluateLessonCode(lesson: CodingLesson, code: string): EvaluationResult {
  try {
    if (lesson.validationKind === 'python_stdout_and_var') {
      const { stdout, vars } = runPythonMini(code);
      const tests: TestCaseResult[] = [];

      if (lesson.expectedStdout) {
        const expected = lesson.expectedStdout.join('\n');
        const actual = stdout.join('\n');
        tests.push({
          label: `Output prints "${expected}"`,
          passed: actual === expected,
          detail: actual === expected ? `Printed ${actual}` : `Printed "${actual || '(empty)'}"`,
        });
      }

      if (lesson.expectedVars) {
        for (const [k, v] of Object.entries(lesson.expectedVars)) {
          const passed = vars[k] === v;
          tests.push({
            label: `Variable ${k} equals ${v}`,
            passed,
            detail: passed ? `${k} = ${vars[k]}` : `Got ${k} = ${String(vars[k])}`,
          });
        }
      }

      return {
        passed: tests.length > 0 && tests.every((t) => t.passed),
        stdout,
        error: null,
        tests,
      };
    }

    if (lesson.validationKind === 'python_function_call' && lesson.functionName && lesson.functionCases) {
      const tests: TestCaseResult[] = [];
      const stdout: string[] = [];
      for (const tc of lesson.functionCases) {
        const res = runPythonMini(code, { name: lesson.functionName, args: tc.args });
        stdout.push(...res.stdout);
        const passed = res.returnValue === tc.expected;
        tests.push({
          label: tc.label,
          passed,
          detail: passed
            ? `Returned ${JSON.stringify(res.returnValue)}`
            : `Expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(res.returnValue)}`,
        });
      }
      return {
        passed: tests.length > 0 && tests.every((t) => t.passed),
        stdout,
        error: null,
        tests,
      };
    }

    if (lesson.validationKind === 'java_stdout_and_class') {
      const { stdout } = runJavaMini(code);
      const tests: TestCaseResult[] = [];

      if (lesson.requiredPatterns) {
        for (const pat of lesson.requiredPatterns) {
          const ok = new RegExp(pat.regex, 'm').test(code);
          tests.push({
            label: pat.message,
            passed: ok,
            detail: ok ? 'Verified' : 'Pattern not found in code',
          });
        }
      }

      if (lesson.expectedStdout) {
        const expected = lesson.expectedStdout.join('\n');
        const actual = stdout.join('\n');
        tests.push({
          label: `Console output matches: ${lesson.expectedStdout.join(', ')}`,
          passed: actual === expected,
          detail: actual === expected ? 'Exact match' : `Got "${actual || '(empty)'}"`,
        });
      }

      return {
        passed: tests.length > 0 && tests.every((t) => t.passed),
        stdout,
        error: null,
        tests,
      };
    }

    if (lesson.validationKind === 'js_function_tests' && lesson.functionName && lesson.functionCases) {
      const { stdout, tests } = runJsFunctionCases(code, lesson.functionName, lesson.functionCases);
      return {
        passed: tests.length > 0 && tests.every((t) => t.passed),
        stdout,
        error: null,
        tests,
      };
    }

    if (lesson.validationKind === 'web_html_css_dom' && lesson.requiredPatterns) {
      const tests: TestCaseResult[] = lesson.requiredPatterns.map((pat) => {
        const ok = new RegExp(pat.regex, 'i').test(code);
        return {
          label: pat.message,
          passed: ok,
          detail: ok ? 'Present in HTML/CSS/JS' : 'Missing required element or rule',
        };
      });
      return {
        passed: tests.length > 0 && tests.every((t) => t.passed),
        stdout: ['Rendered in isolated sandbox iframe'],
        error: null,
        tests,
      };
    }

    return { passed: false, stdout: [], error: 'Unknown lesson validator', tests: [] };
  } catch (err) {
    return {
      passed: false,
      stdout: [],
      error: err instanceof Error ? err.message : String(err),
      tests: [],
    };
  }
}
