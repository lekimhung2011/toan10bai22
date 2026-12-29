import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Circle, Eye, HelpCircle, LineChart, MessageSquare } from 'lucide-react';
import { SGK_ITEMS, UI_STRINGS, type Level, type SgkItem } from '../data/lessonData';
import { RichText } from './RichText';
import { PlotCanvas, SgkIllustration } from './PlotCanvas';
import { ListenControls } from './SpeechControls';
import type { LabToolId } from './LabTab';

type TextbookTabProps = {
  lang: 'vi' | 'en';
  understoodIds: string[];
  onToggleUnderstood: (id: string) => void;
  onJumpToCanvas: (canvas: string) => void;
  onJumpToLab: (tool: LabToolId) => void;
  onAskTutor: (item: SgkItem) => void;
};

const KIND_LABELS: Record<SgkItem['kind'], { vi: string; en: string }> = {
  'khoi-dong': { vi: 'Khởi động', en: 'Opening' },
  hd: { vi: 'Hoạt động', en: 'Activity' },
  ch: UI_STRINGS.kind_ch,
  vd: { vi: 'Ví dụ', en: 'Example' },
  lt: { vi: 'Luyện tập', en: 'Practice' },
  vdung: { vi: 'Vận dụng', en: 'Application' },
  bt: { vi: 'Bài tập', en: 'Exercise' },
  eb: UI_STRINGS.kind_eb,
};

const PAGES = [48, 49, 50, 51, 52, 53, 56, 57];

export const TextbookTab: React.FC<TextbookTabProps> = ({
  lang,
  understoodIds,
  onToggleUnderstood,
  onJumpToCanvas,
  onJumpToLab,
  onAskTutor,
}) => {
  const [pageFilter, setPageFilter] = useState<number | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<SgkItem['kind'] | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<Level | 'all'>('all');
  const [hintSteps, setHintSteps] = useState<Record<string, number>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [openPlots, setOpenPlots] = useState<Record<string, boolean>>({});
  const [activeSolLine, setActiveSolLine] = useState<Record<string, number | undefined>>({});

  const isTeacher =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('teacher') === '1';

  const sortedItems = useMemo(() => {
    return [...SGK_ITEMS]
      .sort((a, b) => a.page - b.page)
      .filter((item) => {
        if (pageFilter !== 'all' && item.page !== pageFilter) return false;
        if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
        if (levelFilter !== 'all' && item.level !== levelFilter) return false;
        return true;
      });
  }, [pageFilter, kindFilter, levelFilter]);

  // Group by ascending page
  const groupedByPage = useMemo(() => {
    const map = new Map<number, SgkItem[]>();
    for (const item of sortedItems) {
      const list = map.get(item.page) ?? [];
      list.push(item);
      map.set(item.page, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [sortedItems]);

  const progressPct = Math.round((understoodIds.length / SGK_ITEMS.length) * 100);

  const revealNextHint = (item: SgkItem) => {
    const lines = item.hint[lang].split('\n').filter((l) => l.trim());
    setHintSteps((prev) => {
      const cur = prev[item.id] ?? 0;
      return { ...prev, [item.id]: Math.min(lines.length, cur + 1) };
    });
  };

  return (
    <div className="space-y-5">
      {/* Progress bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
          <span>{lang === 'vi' ? 'Tiến độ tự học SGK' : 'Textbook study progress'}</span>
          <span className="font-mono tabular-nums">
            {understoodIds.length} / {SGK_ITEMS.length} ({progressPct}%)
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-600 transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {UI_STRINGS.page[lang]}:
          </span>
          <button
            type="button"
            onClick={() => setPageFilter('all')}
            className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium cursor-pointer ${
              pageFilter === 'all' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {lang === 'vi' ? 'Tất cả' : 'All'}
          </button>
          {PAGES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPageFilter(p)}
              className={`min-h-[34px] rounded-lg px-2.5 text-xs font-mono tabular-nums font-medium cursor-pointer ${
                pageFilter === p ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="shrink-0 font-medium">{lang === 'vi' ? 'Loại:' : 'Type:'}</span>
            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as SgkItem['kind'] | 'all')}
              className="min-h-[38px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">{lang === 'vi' ? 'Tất cả loại' : 'All types'}</option>
              {(Object.keys(KIND_LABELS) as SgkItem['kind'][]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k][lang]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="shrink-0 font-medium">{lang === 'vi' ? 'Mức độ:' : 'Level:'}</span>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as Level | 'all')}
              className="min-h-[38px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">{lang === 'vi' ? 'Tất cả mức độ' : 'All levels'}</option>
              <option value="basic">{UI_STRINGS.level_basic[lang]}</option>
              <option value="standard">{UI_STRINGS.level_standard[lang]}</option>
              <option value="advanced">{UI_STRINGS.level_advanced[lang]}</option>
            </select>
          </label>
        </div>
      </section>

      {/* Grouped SGK Items */}
      {groupedByPage.map(([pageNum, items]) => (
        <div key={pageNum} className="space-y-3">
          <h2 className="text-sm font-bold text-slate-600 dark:text-slate-300 border-b border-slate-200 pb-1.5 dark:border-slate-800">
            {UI_STRINGS.page[lang]} {pageNum}
          </h2>

          <div className="space-y-4">
            {items.map((item) => {
              const hintLines = item.hint[lang].split('\n').filter((l) => l.trim());
              const shownHints = hintSteps[item.id] ?? 0;
              const solOpen = Boolean(openSolutions[item.id]);
              const plotOpen = Boolean(openPlots[item.id]);
              const understood = understoodIds.includes(item.id);
              const hasCustomSvg = ['vd1', 'lt1', 'lt3', 'vd3', 'vdung2'].includes(item.id);
              const levelText =
                item.level === 'basic'
                  ? UI_STRINGS.level_basic[lang]
                  : item.level === 'standard'
                  ? UI_STRINGS.level_standard[lang]
                  : UI_STRINGS.level_advanced[lang];

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {UI_STRINGS.page[lang]} {item.page} · {KIND_LABELS[item.kind][lang]} · {levelText}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {item.name[lang]}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleUnderstood(item.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        understood
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {understood ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      {lang === 'vi' ? 'Đã hiểu' : 'Understood'}
                    </button>
                  </div>

                  {/* Problem */}
                  <RichText text={item.problem[lang]} className="text-[0.95rem] text-slate-800 dark:text-slate-200" />

                  {/* Custom SVG textbook illustration */}
                  {hasCustomSvg && (
                    <div className="pt-1">
                      <SgkIllustration itemId={item.id} lang={lang} />
                    </div>
                  )}

                  {/* EN Listen Controls */}
                  {lang === 'en' && (
                    <ListenControls
                      problemText={item.problem.en}
                      solutionText={solOpen ? item.solution.en : undefined}
                      onActiveSolutionLine={(idx) =>
                        setActiveSolLine((prev) => ({ ...prev, [item.id]: idx }))
                      }
                    />
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {shownHints < hintLines.length && (
                      <button
                        type="button"
                        onClick={() => revealNextHint(item)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        {shownHints === 0 ? UI_STRINGS.hint[lang] : UI_STRINGS.nextHint[lang]} ({shownHints}/{hintLines.length})
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setOpenSolutions((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {solOpen
                        ? lang === 'vi' ? 'Ẩn lời giải' : 'Hide solution'
                        : UI_STRINGS.solution[lang]}
                    </button>

                    {item.plots && item.plots.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setOpenPlots((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        <LineChart className="w-3.5 h-3.5" />
                        {plotOpen
                          ? lang === 'vi' ? 'Ẩn đồ thị' : 'Hide graph'
                          : lang === 'vi' ? 'Xem đồ thị' : 'View graph'}
                      </button>
                    )}

                    {/* Jump links to canvas or lab */}
                    {item.sectionId === 'muc-1' && (
                      <button type="button" onClick={() => onJumpToCanvas('ellipse')} className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Mô phỏng elip' : 'Ellipse sim'}
                      </button>
                    )}
                    {item.sectionId === 'muc-2' && (
                      <button type="button" onClick={() => onJumpToCanvas('hyperbola')} className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Mô phỏng hypebol' : 'Hyperbola sim'}
                      </button>
                    )}
                    {item.sectionId === 'muc-3' && (
                      <button type="button" onClick={() => onJumpToCanvas('parabola')} className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Mô phỏng parabol' : 'Parabola sim'}
                      </button>
                    )}
                    {(item.id === 'vdung3' || item.id.startsWith('eb-')) && (
                      <button type="button" onClick={() => onJumpToCanvas('optics')} className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Mô phỏng gương' : 'Mirror optics'}
                      </button>
                    )}
                    {item.id === 'vdung1' && (
                      <button type="button" onClick={() => onJumpToLab('arch')} className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Mở công cụ Vòm' : 'Open Arch tool'}
                      </button>
                    )}
                    {(item.id === 'bt-7-24' || item.id === 'eb-loran') && (
                      <button type="button" onClick={() => onJumpToLab('loran')} className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Mở công cụ Định vị' : 'Open Positioning tool'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onAskTutor(item)}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      {lang === 'vi' ? 'Hỏi gia sư' : 'Ask tutor'}
                    </button>
                  </div>

                  {/* Step-by-step hints */}
                  {shownHints > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5 text-sm dark:border-amber-900/60 dark:bg-amber-950/30">
                      <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                        {lang === 'vi' ? 'Gợi ý' : 'Hint'}
                      </p>
                      {hintLines.slice(0, shownHints).map((ln, li) => (
                        <RichText key={li} text={ln} className="text-slate-800 dark:text-slate-200" />
                      ))}
                    </div>
                  )}

                  {/* Full solution */}
                  {solOpen && (
                    <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3.5 space-y-1.5 text-sm dark:border-sky-900/60 dark:bg-sky-950/30">
                      <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                        {UI_STRINGS.solution[lang]}
                      </p>
                      <RichText
                        text={item.solution[lang]}
                        className="text-slate-800 dark:text-slate-200"
                        activeLineIndex={activeSolLine[item.id]}
                      />
                    </div>
                  )}

                  {/* Plots */}
                  {plotOpen && item.plots && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {item.plots.map((pl, pi) => (
                        <PlotCanvas key={pi} plot={pl} lang={lang} />
                      ))}
                    </div>
                  )}

                  {/* Teacher note (only with ?teacher=1) */}
                  {isTeacher && item.teacherNote && (
                    <div className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-xs text-violet-900 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200">
                      <strong>Teacher note:</strong> {item.teacherNote}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ))}

      {groupedByPage.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          {lang === 'vi' ? 'Không có mục nào phù hợp bộ lọc.' : 'No textbook items match your filters.'}
        </div>
      )}
    </div>
  );
};
