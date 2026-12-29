import React, { useState } from 'react';
import { Check, Copy, Printer, Volume2, X } from 'lucide-react';
import { FORMULA_SHEET, LESSON_META, UI_STRINGS } from '../data/lessonData';
import { MathExpr, RichText } from './RichText';
import { speakSingle } from '../lib/speech';

type FormulaDrawerProps = {
  open: boolean;
  onClose: () => void;
  lang: 'vi' | 'en';
};

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({ open, onClose, lang }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const copyTex = async (id: string, tex: string) => {
    try {
      await navigator.clipboard.writeText(tex);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Fallback ignored gracefully
    }
  };

  const handlePrint = () => {
    document.body.classList.add('printing-formulas');
    const cleanup = () => {
      document.body.classList.remove('printing-formulas');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    // Safety fallback if afterprint doesn't fire
    setTimeout(cleanup, 2000);
  };

  const allLatex = FORMULA_SHEET.map(
    (g) => `% ${g.group[lang]}\n` + g.rows.map((r) => `${r.name[lang]}: ${r.tex[lang]}`).join('\n')
  ).join('\n\n');

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={UI_STRINGS.formulaSheet[lang]}>
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] no-print" onClick={onClose} />
      <aside
        id="formula-print-area"
        className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.formulaSheet[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {LESSON_META.title[lang]}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
            className="no-print inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="no-print flex flex-wrap gap-2 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => copyTex('all', allLatex)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copiedId === 'all' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedId === 'all'
              ? lang === 'vi' ? 'Đã chép' : 'Copied'
              : lang === 'vi' ? 'Sao chép LaTeX' : 'Copy LaTeX'}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'In / Lưu PDF' : 'Print / Save PDF'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {FORMULA_SHEET.map((group, gi) => (
            <section
              key={gi}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/50"
            >
              <h3 className="mb-3 text-base font-bold text-sky-800 dark:text-sky-300">
                {group.group[lang]}
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {group.rows.map((r, ri) => {
                  const rowId = `${gi}-${ri}`;
                  const isLong = r.tex[lang].length > 36 || r.tex[lang].includes('\\dfrac');
                  return (
                    <div key={ri} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {r.name[lang]}
                        </span>
                        <div className="no-print flex items-center gap-1">
                          {lang === 'en' && (
                            <button
                              type="button"
                              onClick={() => speakSingle(r.name.en, 0.95)}
                              aria-label={`Listen to ${r.name.en}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-sky-700 dark:text-slate-400 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => copyTex(rowId, r.tex[lang])}
                            aria-label={lang === 'vi' ? 'Sao chép LaTeX' : 'Copy LaTeX'}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 cursor-pointer"
                          >
                            {copiedId === rowId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <MathExpr tex={r.tex[lang]} display={isLong} />
                      {r.note[lang] && (
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          <RichText text={r.note[lang]} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
};
