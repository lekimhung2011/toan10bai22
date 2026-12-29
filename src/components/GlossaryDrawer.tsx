import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, Volume2, X } from 'lucide-react';
import { FORMULA_READING, GLOSSARY, type GlossaryEntry } from '../data/lessonData';
import { normalizeIpa, stripDiacritics } from '../lib/tex';
import { speakSingle } from '../lib/speech';
import { MathExpr } from './RichText';
import { SpeechPracticeRow } from './SpeechControls';

const QUICK_PHRASES = [
  'Find the foci of the ellipse.',
  'Write the standard equation.',
  'The sum of the distances is constant.',
  'The difference of the distances is constant.',
  'Find the focus and the directrix.',
  'The point is equidistant from the focus and the directrix.',
];

const CAT_LABELS: Record<'all' | GlossaryEntry['cat'], string> = {
  all: 'All',
  shapes: 'Shapes',
  elements: 'Elements',
  tasks: 'Tasks',
  apps: 'Applications',
};

type GlossaryDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | GlossaryEntry['cat']>('all');
  const [rate, setRate] = useState<0.8 | 1.0>(1.0);
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = stripDiacritics(query.trim());
    return GLOSSARY.filter((entry) => {
      if (cat !== 'all' && entry.cat !== cat) return false;
      if (!q) return true;
      return (
        stripDiacritics(entry.term).includes(q) ||
        stripDiacritics(entry.vi).includes(q) ||
        stripDiacritics(entry.viRead).includes(q)
      );
    });
  }, [query, cat]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Glossary">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full sm:max-w-xl flex-col bg-slate-50 shadow-2xl dark:bg-slate-950">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Glossary</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filtered.length} / {GLOSSARY.length} terms · English–Vietnamese pronunciation guide
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setRate(0.8)}
                className={`rounded px-2 py-1 text-xs font-medium cursor-pointer ${
                  rate === 0.8 ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-950 dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                0.8×
              </button>
              <button
                type="button"
                onClick={() => setRate(1.0)}
                className={`rounded px-2 py-1 text-xs font-medium cursor-pointer ${
                  rate === 1.0 ? 'bg-white text-sky-700 shadow-sm dark:bg-slate-950 dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                1.0×
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close glossary"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search + Category filters */}
        <div className="border-b border-slate-200 bg-white px-4 py-3 space-y-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English or Vietnamese…"
              className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'shapes', 'elements', 'tasks', 'apps'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  cat === c
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {CAT_LABELS[c]}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable vertical cards — strictly NO <table> */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          <section className="space-y-3">
            {filtered.map((entry) => {
              const isOpen = expandedTerm === entry.term;
              return (
                <article
                  key={entry.term}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 wrap-anywhere dark:border-slate-800 dark:bg-slate-900"
                >
                  {/* 1. English term (click to expand example) */}
                  <button
                    type="button"
                    onClick={() => setExpandedTerm(isOpen ? null : entry.term)}
                    className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">English term: </span>
                      <span className="text-lg font-bold text-slate-900 dark:text-slate-100">{entry.term}</span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {/* 2. IPA */}
                  <div className="text-sm text-slate-700 dark:text-slate-200">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">IPA: </span>
                    <span className="ipa text-sky-800 dark:text-sky-300" lang="en-fonipa">
                      {normalizeIpa(entry.ipa)}
                    </span>
                  </div>

                  {/* 3. Cách đọc bồi */}
                  <div className="text-sm text-slate-700 dark:text-slate-300">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Cách đọc bồi: </span>
                    <span>{entry.viRead}</span>
                  </div>

                  {/* 4. Tiếng Việt */}
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Tiếng Việt: </span>
                    <span>{entry.vi}</span>
                  </div>

                  {/* Expandable example */}
                  {isOpen && (
                    <div className="rounded-lg bg-slate-50 p-3 text-sm space-y-1.5 dark:bg-slate-800/70">
                      <p className="text-slate-800 dark:text-slate-100">{entry.example}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{entry.exampleVi}</p>
                      <button
                        type="button"
                        onClick={() => speakSingle(entry.example, rate)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen to example
                      </button>
                    </div>
                  )}

                  {/* 5 & 6. Listen + Read to check (>= 44px) */}
                  <SpeechPracticeRow targetText={entry.term} rate={rate} />
                </article>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-center text-sm text-slate-500 py-6">No matching terms found.</p>
            )}
          </section>

          {/* Reading formulas aloud */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Reading formulas aloud
            </h3>
            {FORMULA_READING.map((item, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="rounded-lg bg-slate-50 px-3 py-1 dark:bg-slate-950">
                  <MathExpr tex={item.tex} display />
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 wrap-anywhere">
                  {item.say}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.vi}</p>
                <SpeechPracticeRow targetText={item.say} rate={rate} />
              </article>
            ))}
          </section>

          {/* Quick phrases */}
          <section className="space-y-3 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Quick phrases
            </h3>
            {QUICK_PHRASES.map((phrase, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 wrap-anywhere">
                  {phrase}
                </p>
                <SpeechPracticeRow targetText={phrase} rate={rate} />
              </article>
            ))}
          </section>
        </div>
      </aside>
    </div>
  );
};
