import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Shuffle, X } from 'lucide-react';
import { QUIZ, UI_STRINGS, type Lv } from '../data/lessonData';
import { formatNum, parseStudentNumber } from '../lib/tex';
import { RichText } from './RichText';
import { ListenControls } from './SpeechControls';

type PracticeTabProps = {
  lang: 'vi' | 'en';
};

function tfScoreFromCount(right: number): number {
  if (right === 1) return 0.1;
  if (right === 2) return 0.25;
  if (right === 3) return 0.5;
  if (right === 4) return 1.0;
  return 0;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export const PracticeTab: React.FC<PracticeTabProps> = ({ lang }) => {
  // Part I: MCQ
  const [instantMode, setInstantMode] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [mcqSelected, setMcqSelected] = useState<Record<string, number>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  // Part II: True/False
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean | undefined>>({});
  const [tfSubmitted, setTfSubmitted] = useState(false);

  // Part III: Short Answer
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  // Option ordering for MCQ (maps display index -> original index)
  const mcqOrder = useMemo(() => {
    const map: Record<string, number[]> = {};
    QUIZ.multipleChoice.forEach((q, qi) => {
      const order = [0, 1, 2, 3];
      if (shuffleSeed > 0) {
        // Deterministic Fisher-Yates using shuffleSeed + question index
        let s = shuffleSeed * 31 + qi * 17 + 7;
        for (let i = order.length - 1; i > 0; i--) {
          s = (s * 1664525 + 1013904223) >>> 0;
          const j = s % (i + 1);
          [order[i], order[j]] = [order[j], order[i]];
        }
      }
      map[q.id] = order;
    });
    return map;
  }, [shuffleSeed]);

  const lvLabel = (lv: Lv) =>
    lv === 'nb' ? UI_STRINGS.lv_nb[lang] : lv === 'th' ? UI_STRINGS.lv_th[lang] : UI_STRINGS.lv_vd[lang];

  // Scores
  const part1Max = QUIZ.multipleChoice.length * 0.25; // 1.5
  const part1Score = QUIZ.multipleChoice.reduce((sum, q) => {
    const show = mcqSubmitted || (instantMode && mcqSelected[q.id] !== undefined);
    if (!show) return sum;
    return sum + (mcqSelected[q.id] === q.correctIndex ? 0.25 : 0);
  }, 0);

  const part2Max = QUIZ.trueFalse.length * 1.0; // 2.0
  const part2Score = tfSubmitted
    ? QUIZ.trueFalse.reduce((sum, q) => {
        const right = q.statements.filter((st, idx) => tfAnswers[`${q.id}-${idx}`] === st.isTrue).length;
        return sum + tfScoreFromCount(right);
      }, 0)
    : 0;

  const isSaCorrect = (item: (typeof QUIZ.shortAnswer)[number], raw: string) => {
    const cleaned = raw.trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
    if (!cleaned) return false;
    const acceptedNorm = item.acceptedAnswers.map((a) => a.replace(/,/g, '.').trim());
    if (acceptedNorm.includes(cleaned)) return true;
    const parsedUser = parseStudentNumber(cleaned);
    const parsedTarget = parseStudentNumber(item.answer);
    if (parsedUser !== null && parsedTarget !== null) {
      return Math.abs(parsedUser - parsedTarget) <= 0.01;
    }
    return false;
  };

  const part3Max = QUIZ.shortAnswer.length * 0.5; // 2.0
  const part3Score = QUIZ.shortAnswer.reduce((sum, item) => {
    if (!saChecked[item.id]) return sum;
    return sum + (isSaCorrect(item, saInputs[item.id] ?? '') ? 0.5 : 0);
  }, 0);

  const totalMax = part1Max + part2Max + part3Max; // 5.5
  const totalEarned = part1Score + part2Score + part3Score;
  const score10 = (totalEarned / totalMax) * 10;

  const resetAll = () => {
    setMcqSelected({});
    setMcqSubmitted(false);
    setTfAnswers({});
    setTfSubmitted(false);
    setSaInputs({});
    setSaChecked({});
  };

  return (
    <div className="space-y-8">
      {/* PART I: Multiple Choice */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.part1[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? '6 câu · mỗi câu đúng 0,25 điểm' : '6 questions · 0.25 pts each'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={instantMode}
                onChange={(e) => setInstantMode(e.target.checked)}
                className="accent-sky-600"
              />
              {lang === 'vi' ? 'Báo ngay khi chọn' : 'Instant feedback'}
            </label>
            <button
              type="button"
              onClick={() => {
                setShuffleSeed((s) => s + 1);
                setMcqSelected({});
                setMcqSubmitted(false);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Xáo phương án' : 'Shuffle options'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {QUIZ.multipleChoice.map((q, qi) => {
            const order = mcqOrder[q.id];
            const picked = mcqSelected[q.id];
            const showResult = mcqSubmitted || (instantMode && picked !== undefined);

            return (
              <article
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'vi' ? `Câu ${qi + 1}` : `Question ${qi + 1}`} · {lvLabel(q.lv)}
                </div>
                <RichText text={q.question[lang]} className="font-medium text-slate-900 dark:text-slate-100" />
                {lang === 'en' && (
                  <ListenControls
                    problemText={q.question.en}
                    solutionText={showResult ? q.explanation.en : undefined}
                  />
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  {order.map((origIdx, dispIdx) => {
                    const isPicked = picked === origIdx;
                    const isRight = origIdx === q.correctIndex;
                    let cls =
                      'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800';
                    if (showResult && isRight) {
                      cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100';
                    } else if (showResult && isPicked && !isRight) {
                      cls = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-100';
                    } else if (!showResult && isPicked) {
                      cls = 'border-sky-600 bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-100';
                    }

                    return (
                      <button
                        key={origIdx}
                        type="button"
                        disabled={mcqSubmitted}
                        onClick={() => setMcqSelected((prev) => ({ ...prev, [q.id]: origIdx }))}
                        className={`flex min-h-[46px] items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="font-bold shrink-0">{LETTERS[dispIdx]}.</span>
                        <span className="min-w-0 flex-1">
                          <RichText text={q.options[origIdx][lang]} />
                        </span>
                        {showResult && isRight && <Check className="w-4 h-4 shrink-0 text-emerald-600" />}
                        {showResult && isPicked && !isRight && <X className="w-4 h-4 shrink-0 text-rose-600" />}
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                    <span className="font-semibold">
                      {picked === q.correctIndex ? `✓ ${UI_STRINGS.correct[lang]} ` : `✗ ${UI_STRINGS.wrong[lang]}. `}
                    </span>
                    <RichText text={q.explanation[lang]} className="inline" />
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMcqSubmitted(true)}
            className="min-h-[44px] rounded-lg bg-sky-600 px-5 py-2 text-sm font-medium text-white hover:bg-sky-700 cursor-pointer"
          >
            {UI_STRINGS.submit[lang]} ({UI_STRINGS.part1[lang].split('.')[0]})
          </button>
          <button
            type="button"
            onClick={() => { setMcqSelected({}); setMcqSubmitted(false); }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {UI_STRINGS.retry[lang]}
          </button>
        </div>
      </section>

      {/* PART II: True/False */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part2[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Chấm bậc mỗi câu lớn: 1 ý → 0,1 · 2 ý → 0,25 · 3 ý → 0,5 · 4 ý → 1 điểm'
              : 'Tiered scoring per question: 1 right → 0.1 · 2 → 0.25 · 3 → 0.5 · 4 → 1 pt'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.trueFalse.map((q, qi) => {
            const rightCount = q.statements.filter((st, idx) => tfAnswers[`${q.id}-${idx}`] === st.isTrue).length;
            const stemScore = tfScoreFromCount(rightCount);

            return (
              <article
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${qi + 1}` : `Question ${qi + 1}`} · {lvLabel(q.lv)}
                  </span>
                  {tfSubmitted && (
                    <span className="text-xs font-semibold text-sky-700 dark:text-sky-300 font-mono tabular-nums">
                      {lang === 'vi'
                        ? `Bạn đúng ${rightCount}/4 ý → ${formatNum(stemScore, lang)} điểm`
                        : `${rightCount}/4 correct → ${formatNum(stemScore, lang)} pts`}
                    </span>
                  )}
                </div>

                <RichText text={q.stem[lang]} className="font-medium text-slate-900 dark:text-slate-100" />
                {lang === 'en' && <ListenControls problemText={q.stem.en} />}

                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {q.statements.map((st, si) => {
                    const key = `${q.id}-${si}`;
                    const ans = tfAnswers[key];
                    const isRight = ans === st.isTrue;

                    return (
                      <div key={si} className="py-3 space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex gap-2 min-w-0 flex-1 text-sm text-slate-800 dark:text-slate-200">
                            <span className="font-semibold shrink-0">{String.fromCharCode(97 + si)})</span>
                            <RichText text={st.text[lang]} />
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={tfSubmitted}
                              onClick={() => setTfAnswers((prev) => ({ ...prev, [key]: true }))}
                              className={`min-h-[40px] min-w-[68px] rounded-lg border px-3 text-xs font-medium cursor-pointer disabled:cursor-default ${
                                ans === true
                                  ? 'border-sky-600 bg-sky-600 text-white'
                                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {UI_STRINGS.true_[lang]}
                            </button>
                            <button
                              type="button"
                              disabled={tfSubmitted}
                              onClick={() => setTfAnswers((prev) => ({ ...prev, [key]: false }))}
                              className={`min-h-[40px] min-w-[68px] rounded-lg border px-3 text-xs font-medium cursor-pointer disabled:cursor-default ${
                                ans === false
                                  ? 'border-sky-600 bg-sky-600 text-white'
                                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {UI_STRINGS.false_[lang]}
                            </button>
                          </div>
                        </div>

                        {tfSubmitted && (
                          <div
                            className={`rounded-lg p-2.5 text-xs ${
                              isRight
                                ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                                : 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                            }`}
                          >
                            <span className="font-semibold">
                              {isRight ? '✓ ' : '✗ '}
                              {st.isTrue ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]} —{' '}
                            </span>
                            <RichText text={st.explanation[lang]} className="inline" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTfSubmitted(true)}
            className="min-h-[44px] rounded-lg bg-sky-600 px-5 py-2 text-sm font-medium text-white hover:bg-sky-700 cursor-pointer"
          >
            {UI_STRINGS.submit[lang]} ({UI_STRINGS.part2[lang].split('.')[0]})
          </button>
          <button
            type="button"
            onClick={() => { setTfAnswers({}); setTfSubmitted(false); }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {UI_STRINGS.retry[lang]}
          </button>
        </div>
      </section>

      {/* PART III: Short Answer */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part3[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? '4 câu · mỗi câu đúng 0,5 điểm · hỗ trợ dấu phẩy, dấu chấm và phân số a/b'
              : '4 questions · 0.5 pts each · accepts comma, decimal point, and fractions a/b'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.shortAnswer.map((item, idx) => {
            const checked = Boolean(saChecked[item.id]);
            const raw = saInputs[item.id] ?? '';
            const ok = isSaCorrect(item, raw);

            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'vi' ? `Câu ${idx + 1}` : `Question ${idx + 1}`} · {lvLabel(item.lv)}
                </div>
                <RichText text={item.question[lang]} className="font-medium text-slate-900 dark:text-slate-100" />
                {lang === 'en' && (
                  <ListenControls
                    problemText={item.question.en}
                    solutionText={checked ? item.explanation.en : undefined}
                  />
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={raw}
                    disabled={checked}
                    onChange={(e) => setSaInputs((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && raw.trim()) {
                        setSaChecked((prev) => ({ ...prev, [item.id]: true }));
                      }
                    }}
                    placeholder={UI_STRINGS.yourAnswer[lang]}
                    className="min-h-[44px] w-44 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-mono tabular-nums text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  {!checked ? (
                    <button
                      type="button"
                      onClick={() => setSaChecked((prev) => ({ ...prev, [item.id]: true }))}
                      className="min-h-[44px] rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 cursor-pointer"
                    >
                      {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSaChecked((prev) => ({ ...prev, [item.id]: false }));
                        setSaInputs((prev) => ({ ...prev, [item.id]: '' }));
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      {UI_STRINGS.retry[lang]}
                    </button>
                  )}
                </div>

                {checked && (
                  <div
                    className={`rounded-lg p-3 text-xs space-y-1 ${
                      ok
                        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                    }`}
                  >
                    <p className="font-semibold">
                      {ok
                        ? `✓ ${UI_STRINGS.correct[lang]}`
                        : `✗ ${UI_STRINGS.wrong[lang]} (${lang === 'vi' ? 'Đáp số' : 'Answer'}: ${lang === 'vi' ? item.answer.replace('.', ',') : item.answer})`}
                    </p>
                    <RichText text={item.explanation[lang]} />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Final Score Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {lang === 'vi' ? 'Tổng kết điểm' : 'Score Summary'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? 'Quy đổi thang 10 = (điểm đạt / 5,5) × 10'
                : 'Scale to 10 = (earned / 5.5) × 10'}
            </p>
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-300">
            {formatNum(score10, lang, 2)} / 10
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-sm font-mono tabular-nums">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="text-xs font-sans text-slate-500 dark:text-slate-400">{UI_STRINGS.part1[lang].split('.')[0]}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{formatNum(part1Score, lang, 2)} / {formatNum(part1Max, lang, 2)}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="text-xs font-sans text-slate-500 dark:text-slate-400">{UI_STRINGS.part2[lang].split('.')[0]}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{formatNum(part2Score, lang, 2)} / {formatNum(part2Max, lang, 2)}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="text-xs font-sans text-slate-500 dark:text-slate-400">{UI_STRINGS.part3[lang].split('.')[0]}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{formatNum(part3Score, lang, 2)} / {formatNum(part3Max, lang, 2)}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={resetAll}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {lang === 'vi' ? 'Làm lại toàn bộ' : 'Reset all'}
        </button>
      </section>
    </div>
  );
};
