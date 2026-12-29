import React from 'react';
import katex from 'katex';
import { normalizeTex } from '../lib/tex';

type MathProps = {
  tex: string;
  display?: boolean;
  className?: string;
};

export const MathExpr: React.FC<MathProps> = ({ tex, display = false, className = '' }) => {
  const normalized = normalizeTex(tex);
  let html = '';
  let hasError = false;

  try {
    html = katex.renderToString(normalized, {
      displayMode: display,
      throwOnError: true,
      strict: false,
      trust: false,
    });
  } catch {
    try {
      html = katex.renderToString(normalized, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      hasError = true;
    }
  }

  if (hasError) {
    if (display) {
      return (
        <div className={`my-2 overflow-x-auto py-1 px-2 text-rose-600 dark:text-rose-400 font-mono text-sm ${className}`}>
          {tex}
        </div>
      );
    }
    return <span className={`text-rose-600 dark:text-rose-400 font-mono text-sm ${className}`}>{tex}</span>;
  }

  if (display) {
    return (
      <div
        className={`my-2 overflow-x-auto py-1.5 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Strictly inline <span> — no overflow, no inline-block, no align-middle
  return (
    <span
      className={className}
      style={{ display: 'inline' }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

function renderInlineSegments(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Replace escaped \$ with a placeholder before splitting on $
  const PLACEHOLDER = '\u0000DOLLAR\u0000';
  const safe = text.replace(/\\\$/g, PLACEHOLDER);

  let i = 0;
  let seg = 0;
  while (i < safe.length) {
    if (safe[i] === '$' && safe[i + 1] === '$') {
      const end = safe.indexOf('$$', i + 2);
      if (end !== -1) {
        const tex = safe.slice(i + 2, end).replaceAll(PLACEHOLDER, '$');
        nodes.push(<MathExpr key={`${keyPrefix}-d-${seg++}`} tex={tex} display />);
        i = end + 2;
        continue;
      }
    }
    if (safe[i] === '$') {
      const end = safe.indexOf('$', i + 1);
      if (end !== -1) {
        const tex = safe.slice(i + 1, end).replaceAll(PLACEHOLDER, '$');
        nodes.push(<MathExpr key={`${keyPrefix}-i-${seg++}`} tex={tex} display={false} />);
        i = end + 1;
        continue;
      }
    }
    const nextDollar = safe.indexOf('$', i);
    const chunk = (nextDollar === -1 ? safe.slice(i) : safe.slice(i, nextDollar)).replaceAll(PLACEHOLDER, '$');
    if (chunk) {
      // Support light **bold** formatting inside AI Tutor replies without breaking math
      const boldParts = chunk.split(/(\*\*[^*]+\*\*)/g);
      boldParts.forEach((bp, bi) => {
        if (bp.startsWith('**') && bp.endsWith('**') && bp.length > 4) {
          nodes.push(<strong key={`${keyPrefix}-b-${seg}-${bi}`}>{bp.slice(2, -2)}</strong>);
        } else if (bp) {
          nodes.push(<React.Fragment key={`${keyPrefix}-t-${seg}-${bi}`}>{bp}</React.Fragment>);
        }
      });
      seg++;
    }
    if (nextDollar === -1) break;
    i = nextDollar;
  }

  return nodes;
}

type RichTextProps = {
  text: string;
  className?: string;
  activeLineIndex?: number;
};

export const RichText: React.FC<RichTextProps> = ({ text, className = '', activeLineIndex }) => {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let lineCounter = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (trimmed.startsWith('|')) {
      const tableRows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableRows.push(lines[i].trim());
        i++;
      }
      const parseCells = (rowStr: string) =>
        rowStr
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseCells(tableRows[0] ?? '');
      const bodyRows = tableRows
        .slice(1)
        .filter((r) => !/^[\s|:-]+$/.test(r))
        .map(parseCells);

      blocks.push(
        <div key={`tbl-${i}`} className="my-2 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800/80">
              <tr>
                {headers.map((h, hi) => (
                  <th
                    key={hi}
                    className="border-b border-slate-200 px-3 py-2 text-left font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100"
                  >
                    {renderInlineSegments(h, `th-${i}-${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri} className="border-b border-slate-100 last:border-b-0 dark:border-slate-800">
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="rich-text-line px-3 py-2 text-slate-700 dark:text-slate-200"
                    >
                      {renderInlineSegments(cell, `td-${i}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (trimmed === '') {
      blocks.push(<div key={`sp-${i}`} className="h-2" />);
      i++;
      continue;
    }

    // Standalone display math block $$...$$ spanning single or multiple lines
    if (trimmed.startsWith('$$') && !trimmed.slice(2).includes('$$')) {
      let mathBuf = trimmed.slice(2);
      i++;
      while (i < lines.length && !lines[i].includes('$$')) {
        mathBuf += '\n' + lines[i];
        i++;
      }
      if (i < lines.length) {
        const endIdx = lines[i].indexOf('$$');
        mathBuf += '\n' + lines[i].slice(0, endIdx);
        i++;
      }
      blocks.push(<MathExpr key={`mb-${i}`} tex={mathBuf.trim()} display />);
      lineCounter++;
      continue;
    }

    const isFullDisplayLine = trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4 && trimmed.indexOf('$$', 2) === trimmed.length - 2;
    const isHighlighted = activeLineIndex !== undefined && activeLineIndex === lineCounter;

    if (isFullDisplayLine) {
      blocks.push(
        <div
          key={`dl-${i}`}
          className={`rounded-md px-1.5 transition-colors ${
            isHighlighted ? 'bg-sky-50 dark:bg-sky-900/30' : ''
          }`}
        >
          <MathExpr tex={trimmed.slice(2, -2)} display />
        </div>
      );
    } else {
      blocks.push(
        <p
          key={`ln-${i}`}
          className={`rich-text-line rounded-md px-1 transition-colors ${
            isHighlighted ? 'bg-sky-50 dark:bg-sky-900/30' : ''
          }`}
        >
          {renderInlineSegments(lines[i], `ln-${i}`)}
        </p>
      );
    }

    lineCounter++;
    i++;
  }

  return <div className={`space-y-1.5 ${className}`}>{blocks}</div>;
};
