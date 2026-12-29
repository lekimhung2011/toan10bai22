/**
 * Math normalization, IPA normalization, safe expression evaluator (no eval/new Function),
 * accent-insensitive search helper, and plain-math-to-LaTeX input converter.
 */

export function normalizeTex(tex: string): string {
  return tex.replace(/\\lim(?!\\limits)\s*_/g, '\\lim\\limits_');
}

export function normalizeIpa(s: string): string {
  return s
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ɚ/g, 'ər')
    .replace(/ɝ/g, 'ɜr');
}

export function stripDiacritics(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function formatNum(n: number, lang: 'vi' | 'en', maxDecimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Math.abs(n) < 1e-10 ? 0 : Number(n.toFixed(maxDecimals));
  const s = rounded.toString();
  return lang === 'vi' ? s.replace('.', ',') : s;
}

export function formatNumTex(n: number, lang: 'vi' | 'en', maxDecimals = 2): string {
  const s = formatNum(n, lang, maxDecimals);
  return lang === 'vi' ? s.replace(',', '{,}') : s;
}

/**
 * Recursive-descent safe mathematical expression evaluator.
 * Supports: numbers, variable `x`, `+ - * / ^`, parentheses `()`, `sqrt(...)`.
 * Never uses `eval` or `new Function`.
 */
export function safeEvalExpr(rawExpr: string, x: number): number | null {
  const expr = rawExpr.replace(/\s+/g, '').replace(/−/g, '-');
  let pos = 0;

  const peek = () => expr[pos] ?? '';
  const consume = () => expr[pos++] ?? '';

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseUnary();
    if (left === null) return null;
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parseUnary();
      if (right === null) return null;
      if (op === '/') {
        if (Math.abs(right) < 1e-12) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary(): number | null {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      const val = parseUnary();
      return val === null ? null : -val;
    }
    return parsePower();
  }

  function parsePower(): number | null {
    const base = parsePrimary();
    if (base === null) return null;
    if (peek() === '^') {
      consume();
      const exp = parseUnary();
      if (exp === null) return null;
      const res = Math.pow(base, exp);
      return Number.isFinite(res) ? res : null;
    }
    return base;
  }

  function parsePrimary(): number | null {
    const ch = peek();
    if (ch === '(') {
      consume();
      const inner = parseExpression();
      if (inner === null || peek() !== ')') return null;
      consume();
      return inner;
    }

    if (expr.slice(pos, pos + 5) === 'sqrt(') {
      pos += 5;
      const inner = parseExpression();
      if (inner === null || peek() !== ')') return null;
      consume();
      if (inner < -1e-9) return null;
      return Math.sqrt(Math.max(0, inner));
    }

    if (ch === 'x' || ch === 'X') {
      consume();
      return x;
    }

    const numMatch = expr.slice(pos).match(/^(\d+(\.\d+)?|\.\d+)/);
    if (numMatch) {
      pos += numMatch[0].length;
      const val = Number(numMatch[0]);
      return Number.isFinite(val) ? val : null;
    }

    return null;
  }

  const result = parseExpression();
  if (result === null || pos !== expr.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}

/**
 * Parse a student's short numeric answer:
 * strips spaces, converts decimal `,` -> `.`, Unicode minus `−` -> `-`, supports fractions `a/b`.
 */
export function parseStudentNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
  if (!cleaned) return null;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(cleaned)) {
    const [numStr, denStr] = cleaned.split('/');
    const num = Number(numStr);
    const den = Number(denStr);
    if (den === 0 || !Number.isFinite(num) || !Number.isFinite(den)) return null;
    return num / den;
  }
  if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
    const val = Number(cleaned);
    return Number.isFinite(val) ? val : null;
  }
  return null;
}

/**
 * Convert casual math typed by a student (outside `$...$`) to LaTeX so KaTeX renders cleanly.
 * Examples: `x^2/25 + y^2/16 = 1`, `sqrt(39)/4`, `x>=2`.
 */
export function convertPlainMathToLatex(input: string): string {
  // Split around existing $$...$$ and $...$ segments so we don't double-wrap them
  const parts: string[] = [];
  let i = 0;
  while (i < input.length) {
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        parts.push(input.slice(i, end + 2));
        i = end + 2;
        continue;
      }
    }
    if (input[i] === '$' && input[i - 1] !== '\\') {
      const end = input.indexOf('$', i + 1);
      if (end !== -1) {
        parts.push(input.slice(i, end + 1));
        i = end + 1;
        continue;
      }
    }
    let next = input.indexOf('$', i);
    if (next === -1) next = input.length;
    const chunk = input.slice(i, next);
    parts.push(transformPlainSegment(chunk));
    i = next;
  }
  return parts.join('');
}

function transformPlainSegment(text: string): string {
  let out = text;

  // Replace standalone fractions with exponents/sqrt/numbers like x^2/25, y^2/16, sqrt(39)/4
  const replaceInlineMath = (raw: string): string => {
    let s = raw;
    s = s.replace(/sqrt\(([^()]+)\)/gi, '\\sqrt{$1}');
    s = s.replace(/>=/g, '\\ge ').replace(/<=/g, '\\le ').replace(/!=/g, '\\ne ');
    s = s.replace(/([a-zA-Z0-9)\\}]+)\^([a-zA-Z0-9]+)\s*\/\s*([a-zA-Z0-9]+)\b/g, '\\dfrac{$1^{$2}}{$3}');
    s = s.replace(/\\sqrt\{([^}]+)\}\s*\/\s*([a-zA-Z0-9]+)\b/g, '\\dfrac{\\sqrt{$1}}{$2}');
    s = s.replace(/\^(\d{2,})/g, '^{$1}');
    return s;
  };

  // Detect simple standalone math expressions like `x^2/25 + y^2/16 = 1`, `sqrt(39)/4`, `x>=2`
  const hasPlainMath =
    /sqrt\([^()]+\)|[a-zA-Z]\^[0-9]+|[a-zA-Z0-9]+\s*(>=|<=|!=)\s*[0-9]+/.test(out);
  if (!hasPlainMath) return out;

  // Convert recognized formula-like spans
  out = out.replace(
    /((?:\\?sqrt\([^()]+\)|[xyabcpF]\w*(?:\^[a-zA-Z0-9]+)?|\d+)(?:\s*(?:[+\-*/=^]|>=|<=|!=)\s*(?:\\?sqrt\([^()]+\)|[xyabcpF]\w*(?:\^[a-zA-Z0-9]+)?|\d+))+|sqrt\([^()]+\)(?:\/\d+)?|[xyabcp]\^\d+)/g,
    (match) => `$${replaceInlineMath(match).trim()}$`
  );
  return out;
}
