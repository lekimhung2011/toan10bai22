/**
 * LaTeX-to-Speech English converter, rich text speech segmentation,
 * Web Speech API TTS/STT utilities, and pronunciation word-diff scoring.
 */

const NUM_WORDS_0_19 = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS_WORDS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function intToWords(n: number): string {
  if (n < 0) return 'negative ' + intToWords(-n);
  if (n < 20) return NUM_WORDS_0_19[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const r = n % 10;
    return r === 0 ? TENS_WORDS[t] : `${TENS_WORDS[t]}-${NUM_WORDS_0_19[r]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return r === 0 ? `${NUM_WORDS_0_19[h]} hundred` : `${NUM_WORDS_0_19[h]} hundred ${intToWords(r)}`;
  }
  if (n < 1_000_000) {
    const th = Math.floor(n / 1000);
    const r = n % 1000;
    return r === 0 ? `${intToWords(th)} thousand` : `${intToWords(th)} thousand ${intToWords(r)}`;
  }
  return String(n);
}

function numberTokenToWords(token: string): string {
  const cleaned = token.replace(/\\,/g, '').replace(/,/g, '.').replace(/\s+/g, '');
  if (cleaned.includes('.')) {
    const [intPart, decPart] = cleaned.split('.');
    const intNum = Number(intPart);
    const intWord = Number.isFinite(intNum) ? intToWords(intNum) : intPart;
    const decWords = decPart
      .split('')
      .map((d) => NUM_WORDS_0_19[Number(d)] ?? d)
      .join(' ');
    return `${intWord} point ${decWords}`;
  }
  const n = Number(cleaned);
  if (Number.isInteger(n) && n >= 0 && n < 1_000_000) {
    return intToWords(n);
  }
  return cleaned;
}

function extractBraceGroup(str: string, startIndex: number): [string, number] | null {
  if (str[startIndex] !== '{') return null;
  let depth = 0;
  for (let i = startIndex; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return [str.slice(startIndex + 1, i), i + 1];
      }
    }
  }
  return null;
}

function replaceCommandWithArg(input: string, cmd: string, replacer: (arg: string) => string): string {
  let out = input;
  let idx = out.indexOf(cmd);
  let guard = 0;
  while (idx !== -1 && guard++ < 40) {
    let cur = idx + cmd.length;
    while (cur < out.length && out[cur] === ' ') cur++;
    const grp = extractBraceGroup(out, cur);
    if (!grp) break;
    const [inner, endIdx] = grp;
    out = out.slice(0, idx) + replacer(inner) + out.slice(endIdx);
    idx = out.indexOf(cmd);
  }
  return out;
}

function replaceCommandWithTwoArgs(
  input: string,
  cmd: string,
  replacer: (a: string, b: string) => string
): string {
  let out = input;
  let idx = out.indexOf(cmd);
  let guard = 0;
  while (idx !== -1 && guard++ < 40) {
    let cur = idx + cmd.length;
    while (cur < out.length && out[cur] === ' ') cur++;
    const g1 = extractBraceGroup(out, cur);
    if (!g1) break;
    cur = g1[1];
    while (cur < out.length && out[cur] === ' ') cur++;
    const g2 = extractBraceGroup(out, cur);
    if (!g2) break;
    out = out.slice(0, idx) + replacer(g1[0], g2[0]) + out.slice(g2[1]);
    idx = out.indexOf(cmd);
  }
  return out;
}

export function latexToSpeech(rawTex: string): string {
  let s = rawTex.trim();

  // Piecewise cases
  if (s.includes('\\begin{cases}')) {
    s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_m, body: string) => {
      const lines = body
        .split(/\\\\/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [expr, cond] = line.split('&').map((p) => p.trim());
          return cond ? `${latexToSpeech(expr)}, if ${latexToSpeech(cond)}` : latexToSpeech(expr);
        });
      return `defined piecewise: ${lines.join('; ')}`;
    });
  }

  // Strip sizing & spacing commands
  s = s
    .replace(/\\left\s*\|/g, '|')
    .replace(/\\right\s*\|/g, '|')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '')
    .replace(/\\quad|\\qquad|\\;|\\!|\\:/g, ' ')
    .replace(/\\,/g, '');

  // Units
  s = s
    .replace(/\\mu\s*\\text\{g\/m\}\^3/g, ' micrograms per cubic meter ')
    .replace(/\\text\{kWh\}/g, ' kilowatt hours ')
    .replace(/\\text\{m\}\^2/g, ' square meters ')
    .replace(/\\text\{m\/s\}/g, ' meters per second ')
    .replace(/\\text\{km\/s\}/g, ' kilometers per second ')
    .replace(/km\/s/g, ' kilometers per second ')
    .replace(/\\text\{km\}/g, ' kilometers ')
    .replace(/\\text\{m\}/g, ' meters ')
    .replace(/\\text\{s\}/g, ' seconds ');

  // Remove \text{...} wrapper cleanly
  s = replaceCommandWithArg(s, '\\text', (a) => ` ${a} `);

  // Thousands separator like 292\,000 (already stripped \, -> 292000) or "292 000"
  s = s.replace(/\b(\d{1,3})\s+(\d{3})\b/g, '$1$2');

  // Set notation \{...\}
  s = s.replace(/\\\{([\s\S]*?)\\\}/g, (_m, inner: string) => {
    const cleaned = inner.replace(/;/g, ' and ');
    return ` the set containing ${cleaned} `;
  });

  // Fractions: special case 1/2 -> one half
  s = replaceCommandWithTwoArgs(s, '\\dfrac', (a, b) => {
    const aa = a.trim();
    const bb = b.trim();
    if (aa === '1' && bb === '2') return ' one half ';
    return ` ${latexToSpeech(aa)} over ${latexToSpeech(bb)} `;
  });
  s = replaceCommandWithTwoArgs(s, '\\frac', (a, b) => {
    const aa = a.trim();
    const bb = b.trim();
    if (aa === '1' && bb === '2') return ' one half ';
    return ` ${latexToSpeech(aa)} over ${latexToSpeech(bb)} `;
  });

  // Square roots
  s = replaceCommandWithArg(s, '\\sqrt', (a) => ` the square root of ${latexToSpeech(a)} `);

  // Distance d(M, \Delta)
  s = s.replace(/d\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)/g, (_m, p1: string, p2: string) => {
    return ` the distance from ${latexToSpeech(p1)} to ${latexToSpeech(p2)} `;
  });

  // Coordinates & Points like F_1(-3; 0) or F(-c; 0) or M(x; y)
  s = s.replace(/([A-Z])_(\d+)\(\s*([^;()]+)\s*;\s*([^()]+)\s*\)/g, (_m, letter, sub, x, y) => {
    const subWord = NUM_WORDS_0_19[Number(sub)] ?? sub;
    return `${letter} ${subWord}, with coordinates ${latexToSpeech(x)}, ${latexToSpeech(y)}`;
  });
  s = s.replace(/([A-Z])\(\s*([^;()]+)\s*;\s*([^()]+)\s*\)/g, (_m, letter, x, y) => {
    return `${letter}, with coordinates ${latexToSpeech(x)}, ${latexToSpeech(y)}`;
  });

  // Intervals containing `;`
  s = s.replace(/([[(])\s*([^;[\]()]+?)\s*;\s*([^;[\]()]+?)\s*([\])])/g, (_m, open, a, b, close) => {
    const aStr = latexToSpeech(a);
    const bStr = latexToSpeech(b);
    if (b.includes('\\infty') && open === '[') return `the interval from ${aStr}, included, to ${bStr}`;
    if (b.includes('\\infty') && open === '(') return `the interval from ${aStr}, excluded, to ${bStr}`;
    if (a.includes('-\\infty') && close === ')') return `the interval from ${aStr} to ${bStr}, excluded`;
    if (a.includes('-\\infty') && close === ']') return `the interval from ${aStr} to ${bStr}, included`;
    if (open === '[' && close === ']') return `the closed interval from ${aStr} to ${bStr}`;
    if (open === '(' && close === ')') return `the open interval from ${aStr} to ${bStr}`;
    if (open === '[' && close === ')') return `the interval from ${aStr}, included, to ${bStr}, excluded`;
    return `the interval from ${aStr}, excluded, to ${bStr}, included`;
  });

  // Absolute value |A|
  s = s.replace(/\|([^|]+)\|/g, (_m, inner: string) => ` the absolute value of ${latexToSpeech(inner)} `);

  // Conic specific segments MF_1 -> M F one
  s = s.replace(/MF_(\d+)/g, (_m, d) => ` M F ${NUM_WORDS_0_19[Number(d)] ?? d} `);
  s = s.replace(/([A-Z])_(\d+)/g, (_m, ch, d) => ` ${ch} ${NUM_WORDS_0_19[Number(d)] ?? d} `);

  // Generic functions f(x), S(x), T(x), g(x)
  s = s.replace(/\b([fghST])\(([^();]+)\)/g, (_m, fn, arg) => ` ${fn} of ${latexToSpeech(arg)} `);

  // Special symbols
  s = s
    .replace(/\\mathbb\{R\}/g, ' the set of real numbers ')
    .replace(/\\setminus/g, ' excluding ')
    .replace(/\+\\infty/g, ' plus infinity ')
    .replace(/-\\infty/g, ' minus infinity ')
    .replace(/\\infty/g, ' infinity ')
    .replace(/\\Delta/g, ' delta ')
    .replace(/\\triangle/g, ' triangle ')
    .replace(/\\widehat/g, '')
    .replace(/\\circ/g, ' degrees ')
    .replace(/\\approx/g, ' is approximately equal to ')
    .replace(/\\ne|\\neq/g, ' is not equal to ')
    .replace(/\\le|\\leq/g, ' is less than or equal to ')
    .replace(/\\ge|\\geq/g, ' is greater than or equal to ')
    .replace(/\\iff/g, ' if and only if ')
    .replace(/\\Rightarrow/g, ' implies ')
    .replace(/\\to|\\rightarrow/g, ' goes to ')
    .replace(/\\notin/g, ' does not belong to ')
    .replace(/\\in\b/g, ' belongs to ')
    .replace(/\\forall/g, ' for all ')
    .replace(/\\exists/g, ' there exists ')
    .replace(/\\cdot|\\times/g, ' times ')
    .replace(/\\pm/g, ' plus or minus ');

  // Powers & subscripts
  s = replaceCommandWithArg(s.replace(/\^\{/g, '__POW__{'), '__POW__', (exp) => {
    const e = exp.trim();
    if (e === '2') return ' squared ';
    if (e === '3') return ' cubed ';
    return ` to the power ${latexToSpeech(e)} `;
  });
  s = s.replace(/\^2\b/g, ' squared ').replace(/\^3\b/g, ' cubed ').replace(/\^([a-zA-Z0-9])/g, ' to the power $1 ');

  s = replaceCommandWithArg(s.replace(/_\{/g, '__SUB__{'), '__SUB__', (sub) => {
    return ` sub ${numberTokenToWords(sub.trim())} `;
  });
  s = s.replace(/_(\d+)/g, (_m, d) => ` sub ${NUM_WORDS_0_19[Number(d)] ?? d} `);

  // Relations & operators
  s = s
    .replace(/=/g, ' equals ')
    .replace(/</g, ' is less than ')
    .replace(/>/g, ' is greater than ')
    .replace(/\+/g, ' plus ')
    .replace(/(^|[(\s,])-/g, '$1 negative ')
    .replace(/-/g, ' minus ')
    .replace(/✓/g, ' correct ')
    .replace(/✗/g, ' incorrect ')
    .replace(/•/g, ', ');

  // Handle decimal and integer numbers outside words
  s = s.replace(/\d+(?:\.\d+)?/g, (m) => numberTokenToWords(m));

  // Separate algebraic products like `2px` -> `2 p x`, `2a` -> `2 a` (after number conversion handle `two` + letters)
  s = s.replace(/\b(2|3|4|5)\s*([a-z])\b/g, '$1 $2');
  s = s.replace(/\bpx\b/g, 'p x');

  // Remove any remaining unknown LaTeX commands silently so we never read "backslash"
  s = s.replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, ' ').replace(/\\/g, '');

  // Clean whitespace
  return s.replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
}

export function richTextToSpeechText(raw: string): string {
  const unescaped = raw.replace(/\\\$/g, ' dollars ');
  const parts = unescaped.split(/(\$\$[\s\S]*?\$\$|\$[^$]+?\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        return ' ' + latexToSpeech(part.slice(2, -2)) + ' ';
      }
      if (part.startsWith('$') && part.endsWith('$')) {
        return ' ' + latexToSpeech(part.slice(1, -1)) + ' ';
      }
      return part.replace(/✓/g, 'correct').replace(/✗/g, 'incorrect').replace(/•/g, ', ');
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

export function richTextToSpeechSegments(raw: string): string[] {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  const segments: string[] = [];
  let i = 0;

  while (i < lines.length) {
    if (lines[i].startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const parseRow = (l: string) =>
        l
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(tableLines[0] ?? '');
      for (let r = 1; r < tableLines.length; r++) {
        if (/^[\s|:-]+$/.test(tableLines[r])) continue;
        const cells = parseRow(tableLines[r]);
        const spokenRow = cells
          .map((cell, ci) => `${richTextToSpeechText(headers[ci] ?? '')}: ${richTextToSpeechText(cell)}`)
          .join(', ');
        if (spokenRow) segments.push(spokenRow);
      }
    } else {
      const spoken = richTextToSpeechText(lines[i]);
      if (spoken) segments.push(spoken);
      i++;
    }
  }
  return segments;
}

export function getEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en-US')) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakSingle(text: string, rate = 1.0, onEnd?: () => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = rate;
  const voice = getEnglishVoice();
  if (voice) utter.voice = voice;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
}

export type PronunciationResult = {
  score: number;
  spoken: string;
  words: { word: string; ok: boolean }[];
};

function cleanWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function evaluatePronunciation(target: string, spoken: string): PronunciationResult {
  const targetWords = cleanWords(target);
  const spokenWords = cleanWords(spoken);
  if (targetWords.length === 0) {
    return { score: 100, spoken, words: [] };
  }

  // LCS matrix for ordered word matching
  const m = targetWords.length;
  const n = spokenWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (targetWords[i - 1] === spokenWords[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const matched = Array(m).fill(false);
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (targetWords[i - 1] === spokenWords[j - 1]) {
      matched[i - 1] = true;
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  const words = targetWords.map((word, idx) => ({ word, ok: matched[idx] }));
  const okCount = matched.filter(Boolean).length;
  const score = Math.round((okCount / m) * 100);
  return { score, spoken, words };
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

// Run required console tests for latexToSpeech (not displayed in UI)
let testsRan = false;
export function runLatexToSpeechTests(): void {
  if (testsRan || typeof window === 'undefined') return;
  testsRan = true;
  const cases = [
    String.raw`\dfrac{x^2}{25} + \dfrac{y^2}{16} = 1`,
    String.raw`y^2 = 2px`,
    String.raw`MF_1 + MF_2 = 2a`,
    String.raw`|MF_1 - MF_2| = 2a`,
    String.raw`F_1(-3; 0)`,
    String.raw`c = \sqrt{a^2 - b^2}`,
  ];
  console.groupCollapsed('[latexToSpeech] self-tests');
  for (const c of cases) {
    console.log(c, '=>', latexToSpeech(c));
  }
  console.groupEnd();
}
