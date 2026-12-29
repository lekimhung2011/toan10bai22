import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { FORMULA_SHEET, LESSON_META, THEORY_SECTIONS, UI_STRINGS } from '../data/lessonData';
import { MathExpr, RichText } from './RichText';
import { EllipseCanvas, HyperbolaCanvas, OpticsCanvas, ParabolaCanvas } from './ConicCanvases';
import { ListenControls } from './SpeechControls';

type TheoryTabProps = {
  lang: 'vi' | 'en';
  focusCanvas?: string | null;
  onFocusHandled?: () => void;
};

export const TheoryTab: React.FC<TheoryTabProps> = ({ lang, focusCanvas, onFocusHandled }) => {
  const [introOpen, setIntroOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({ 0: false, 1: false, 2: false });

  useEffect(() => {
    if (!focusCanvas) return;
    const el = document.getElementById(`theory-canvas-${focusCanvas}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    onFocusHandled?.();
  }, [focusCanvas, onFocusHandled]);

  const toggleGroup = (idx: number) => {
    setOpenGroups((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-6">
      {/* Collapsible Lesson Intro */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setIntroOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {LESSON_META.chapter[lang]} · {LESSON_META.book[lang]}
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-slate-100">
              {LESSON_META.title[lang]}
            </h2>
          </div>
          {introOpen ? (
            <ChevronUp className="w-5 h-5 shrink-0 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 shrink-0 text-slate-400" />
          )}
        </button>

        {introOpen && (
          <div className="border-t border-slate-200 px-5 py-4 space-y-4 text-sm dark:border-slate-800">
            <p className="rich-text-line text-slate-700 dark:text-slate-200">
              {LESSON_META.openingQuestion[lang]}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {lang === 'vi' ? 'Thuật ngữ' : 'Key terms'}
                </h3>
                <ul className="space-y-1 text-slate-700 dark:text-slate-200 list-disc list-inside">
                  {LESSON_META.terms.map((term, i) => (
                    <li key={i}>{term[lang]}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {lang === 'vi' ? 'Kiến thức – Kĩ năng' : 'Learning goals'}
                </h3>
                <ul className="space-y-1 text-slate-700 dark:text-slate-200 list-disc list-inside">
                  {LESSON_META.skills.map((skill, i) => (
                    <li key={i}>{skill[lang]}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Compact collapsible Formula Sheet groups */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {UI_STRINGS.formulaSheet[lang]}
        </h3>
        <div className="grid gap-3 md:grid-cols-3">
          {FORMULA_SHEET.map((group, gi) => {
            const isOpen = openGroups[gi];
            return (
              <div
                key={gi}
                className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(gi)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left cursor-pointer"
                >
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {group.group[lang]}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-slate-200 px-4 py-3 space-y-2.5 text-xs dark:border-slate-800">
                    {group.rows.map((r, ri) => (
                      <div key={ri} className="space-y-0.5">
                        <div className="font-medium text-slate-600 dark:text-slate-400">
                          {r.name[lang]}
                        </div>
                        <MathExpr tex={r.tex[lang]} display={r.tex[lang].length > 34 || r.tex[lang].includes('\\dfrac')} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Theory Sections with interactive canvases */}
      <div className="space-y-6">
        {THEORY_SECTIONS.map((sec) => {
          const allText = [sec.simple[lang], ...sec.theory.map((t) => t[lang]), sec.pitfall[lang]].join('\n');
          return (
            <article
              key={sec.id}
              id={`theory-canvas-${sec.canvas}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {sec.title[lang]}
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {UI_STRINGS.page[lang]} {sec.pages}
                </span>
              </div>

              {lang === 'en' && (
                <ListenControls
                  problemText={allText}
                  problemLabel="Listen to section"
                />
              )}

              {/* Quick Idea */}
              <div className="flex gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-sm text-slate-800 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-slate-200">
                <Lightbulb className="w-4 h-4 shrink-0 text-sky-700 dark:text-sky-300 mt-1" />
                <div>
                  <span className="font-semibold text-sky-800 dark:text-sky-300">
                    {UI_STRINGS.simple[lang]}:{' '}
                  </span>
                  <span className="rich-text-line">{sec.simple[lang]}</span>
                </div>
              </div>

              {/* Theory bullets */}
              <ul className="space-y-2 text-[0.95rem] text-slate-800 dark:text-slate-200">
                {sec.theory.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" />
                    <RichText text={item[lang]} className="min-w-0 flex-1" />
                  </li>
                ))}
              </ul>

              {/* Watch out / Pitfall */}
              <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm text-slate-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-slate-200">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-300 mt-1" />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-amber-800 dark:text-amber-300">
                    {UI_STRINGS.pitfall[lang]}:{' '}
                  </span>
                  <RichText text={sec.pitfall[lang]} className="inline" />
                </div>
              </div>

              {/* Interactive Canvas */}
              <div className="pt-1">
                {sec.canvas === 'ellipse' && <EllipseCanvas lang={lang} />}
                {sec.canvas === 'hyperbola' && <HyperbolaCanvas lang={lang} />}
                {sec.canvas === 'parabola' && <ParabolaCanvas lang={lang} />}
                {sec.canvas === 'optics' && <OpticsCanvas lang={lang} />}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
