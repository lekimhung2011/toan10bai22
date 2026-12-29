import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { MathExpr } from './RichText';
import { formatNum, formatNumTex } from '../lib/tex';

export type LabToolId = 'reader' | 'builder' | 'arch' | 'loran' | 'checker';

type LabTabProps = {
  lang: 'vi' | 'en';
  focusTool?: LabToolId | null;
  onFocusHandled?: () => void;
};

function CopyTexBtn({ tex, lang }: { tex: string; lang: 'vi' | 'en' }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(tex);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // ignore
        }
      }}
      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? (lang === 'vi' ? 'Đã chép' : 'Copied') : lang === 'vi' ? 'Chép công thức' : 'Copy formula'}
    </button>
  );
}

export const LabTab: React.FC<LabTabProps> = ({ lang, focusTool, onFocusHandled }) => {
  const [openTool, setOpenTool] = useState<LabToolId | null>('reader');

  // Tool (a): Reader
  const [rType, setRType] = useState<'ellipse' | 'hyperbola' | 'parabola'>('ellipse');
  const [rA2, setRA2] = useState('25');
  const [rB2, setRB2] = useState('16');
  const [r2P, setR2P] = useState('8');

  // Tool (b): Builder
  const [bType, setBType] = useState<'ellipse' | 'hyperbola' | 'parabola'>('ellipse');
  const [bA, setBA] = useState('5');
  const [bC, setBC] = useState('3');
  const [bX0, setBX0] = useState('2');
  const [bY0, setBY0] = useState('4');

  // Tool (c): Arch
  const [archA, setArchA] = useState('4');
  const [archB, setArchB] = useState('2');
  const [archScale, setArchScale] = useState('30');
  const [archDist, setArchDist] = useState('75');

  // Tool (d): LORAN / Hyperbolic positioning
  const [loranDist, setLoranDist] = useState('300');
  const [loranSpeed, setLoranSpeed] = useState('292000');
  const [loranDt, setLoranDt] = useState('0.0005');
  const [loranUnit, setLoranUnit] = useState<'km' | 'm'>('km');
  const [loranFirst, setLoranFirst] = useState<'A' | 'B'>('A');

  // Tool (e): Point checker
  const [chkType, setChkType] = useState<'ellipse' | 'hyperbola' | 'parabola'>('ellipse');
  const [chkA2, setChkA2] = useState('25');
  const [chkB2, setChkB2] = useState('16');
  const [chk2P, setChk2P] = useState('8');
  const [chkX, setChkX] = useState('3');
  const [chkY, setChkY] = useState('3.2');

  useEffect(() => {
    if (!focusTool) return;
    setOpenTool(focusTool);
    setTimeout(() => {
      document.getElementById(`lab-tool-${focusTool}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    onFocusHandled?.();
  }, [focusTool, onFocusHandled]);

  const toggle = (id: LabToolId) => setOpenTool((prev) => (prev === id ? null : id));

  const num = (s: string) => Number(s.replace(',', '.'));

  // Helper SVG plotter for Tool (a)
  const renderReaderGraph = () => {
    const a2 = num(rA2);
    const b2 = num(rB2);
    const twoP = num(r2P);
    const W = 380, H = 240, cx = W / 2, cy = H / 2;

    if (rType === 'ellipse') {
      if (!(a2 > 0 && b2 > 0 && a2 > b2)) return null;
      const a = Math.sqrt(a2), b = Math.sqrt(b2), c = Math.sqrt(a2 - b2);
      const scale = Math.min((W - 44) / (2 * (a + 1)), (H - 36) / (2 * (b + 1)));
      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">
          <line x1={12} y1={cy} x2={W - 12} y2={cy} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
          <line x1={cx} y1={12} x2={cx} y2={H - 12} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
          <ellipse cx={cx} cy={cy} rx={a * scale} ry={b * scale} fill="none" stroke="#0284c7" strokeWidth={2.5} />
          <circle cx={cx - c * scale} cy={cy} r={4.5} fill="#e11d48" />
          <circle cx={cx + c * scale} cy={cy} r={4.5} fill="#e11d48" />
          <text x={cx - c * scale} y={cy + 16} textAnchor="middle" fontSize={10} className="fill-rose-700 dark:fill-rose-300">F₁</text>
          <text x={cx + c * scale} y={cy + 16} textAnchor="middle" fontSize={10} className="fill-rose-700 dark:fill-rose-300">F₂</text>
        </svg>
      );
    }

    if (rType === 'hyperbola') {
      if (!(a2 > 0 && b2 > 0)) return null;
      const a = Math.sqrt(a2), b = Math.sqrt(b2), c = Math.sqrt(a2 + b2);
      const scale = Math.min((W - 44) / (2 * (c + a)), (H - 36) / (2 * Math.max(b * 1.8, a)));
      const branch = (sign: number) => {
        let d = '';
        for (let i = -30; i <= 30; i++) {
          const u = i * 0.06;
          d += `${i === -30 ? 'M' : 'L'} ${(cx + sign * a * Math.cosh(u) * scale).toFixed(1)} ${(cy - b * Math.sinh(u) * scale).toFixed(1)} `;
        }
        return d;
      };
      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md rounded-lg border border-slate-200 bg-slate-50 overflow-hidden dark:border-slate-700 dark:bg-slate-950">
          <line x1={12} y1={cy} x2={W - 12} y2={cy} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
          <line x1={cx} y1={12} x2={cx} y2={H - 12} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
          <path d={branch(-1)} fill="none" stroke="#0284c7" strokeWidth={2.5} />
          <path d={branch(1)} fill="none" stroke="#0284c7" strokeWidth={2.5} />
          <circle cx={cx - c * scale} cy={cy} r={4.5} fill="#e11d48" />
          <circle cx={cx + c * scale} cy={cy} r={4.5} fill="#e11d48" />
          <text x={cx - c * scale} y={cy + 16} textAnchor="middle" fontSize={10} className="fill-rose-700 dark:fill-rose-300">F₁</text>
          <text x={cx + c * scale} y={cy + 16} textAnchor="middle" fontSize={10} className="fill-rose-700 dark:fill-rose-300">F₂</text>
        </svg>
      );
    }

    if (!(twoP > 0)) return null;
    const p = twoP / 2;
    const xMax = Math.max(p * 3.5, 4);
    const yMax = Math.sqrt(twoP * xMax) * 1.1;
    const scale = Math.min((W - 50) / (xMax + p + 1), (H - 36) / (2 * yMax));
    const ox = 28 + (p / 2 + 0.5) * scale;
    let d = '';
    for (let i = -40; i <= 40; i++) {
      const y = (i / 40) * yMax;
      const x = (y * y) / twoP;
      d += `${i === -40 ? 'M' : 'L'} ${(ox + x * scale).toFixed(1)} ${(cy - y * scale).toFixed(1)} `;
    }
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md rounded-lg border border-slate-200 bg-slate-50 overflow-hidden dark:border-slate-700 dark:bg-slate-950">
        <line x1={12} y1={cy} x2={W - 12} y2={cy} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
        <line x1={ox} y1={12} x2={ox} y2={H - 12} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
        <line x1={ox - (p / 2) * scale} y1={10} x2={ox - (p / 2) * scale} y2={H - 10} stroke="#e11d48" strokeWidth={1.8} strokeDasharray="5 4" />
        <path d={d} fill="none" stroke="#0284c7" strokeWidth={2.5} />
        <circle cx={ox + (p / 2) * scale} cy={cy} r={4.5} fill="#e11d48" />
        <text x={ox + (p / 2) * scale} y={cy + 16} textAnchor="middle" fontSize={10} className="fill-rose-700 dark:fill-rose-300">F</text>
      </svg>
    );
  };

  const renderCard = (id: LabToolId, title: string, subtitle: string, body: React.ReactNode) => {
    const isOpen = openTool === id;
    return (
      <section
        id={`lab-tool-${id}`}
        className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <button
          type="button"
          onClick={() => toggle(id)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          {isOpen ? <ChevronUp className="w-5 h-5 shrink-0 text-slate-400" /> : <ChevronDown className="w-5 h-5 shrink-0 text-slate-400" />}
        </button>
        {isOpen && <div className="border-t border-slate-200 p-5 space-y-4 dark:border-slate-800">{body}</div>}
      </section>
    );
  };

  const inputCls =
    'w-full min-h-[42px] rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-mono tabular-nums text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';

  const segBtn = (active: boolean) =>
    `min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
      active
        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
    }`;

  // Computed values for each tool
  const readerResult = (() => {
    const a2 = num(rA2), b2 = num(rB2), twoP = num(r2P);
    if (rType === 'ellipse') {
      if (!(a2 > 0 && b2 > 0)) return { kind: 'err' as const, error: lang === 'vi' ? 'a² và b² phải dương.' : 'a² and b² must be positive.' };
      if (a2 <= b2) return { kind: 'err' as const, error: lang === 'vi' ? 'Elip chính tắc cần a² > b².' : 'Standard ellipse requires a² > b².' };
      const a = Math.sqrt(a2), b = Math.sqrt(b2), c = Math.sqrt(a2 - b2);
      const tex = `\\dfrac{x^2}{${formatNumTex(a2, lang)}} + \\dfrac{y^2}{${formatNumTex(b2, lang)}} = 1`;
      return { kind: 'eh' as const, tex, a, b, c, twoA: 2 * a, twoC: 2 * c };
    }
    if (rType === 'hyperbola') {
      if (!(a2 > 0 && b2 > 0)) return { kind: 'err' as const, error: lang === 'vi' ? 'a² và b² phải dương.' : 'a² and b² must be positive.' };
      const a = Math.sqrt(a2), b = Math.sqrt(b2), c = Math.sqrt(a2 + b2);
      const tex = `\\dfrac{x^2}{${formatNumTex(a2, lang)}} - \\dfrac{y^2}{${formatNumTex(b2, lang)}} = 1`;
      return { kind: 'eh' as const, tex, a, b, c, twoA: 2 * a, twoC: 2 * c };
    }
    if (!(twoP > 0)) return { kind: 'err' as const, error: lang === 'vi' ? '2p phải lớn hơn 0.' : '2p must be greater than 0.' };
    const p = twoP / 2;
    const tex = `y^2 = ${formatNumTex(twoP, lang)}x`;
    return { kind: 'p' as const, tex, p, focusX: p / 2, directrixX: -p / 2 };
  })();

  const builderResult = (() => {
    const a = num(bA), c = num(bC), x0 = num(bX0), y0 = num(bY0);
    if (bType === 'ellipse') {
      if (!(a > 0 && c > 0 && a > c)) return { error: lang === 'vi' ? 'Cần a > c > 0.' : 'Need a > c > 0.' };
      const b2 = a * a - c * c;
      const tex = `\\dfrac{x^2}{${formatNumTex(a * a, lang)}} + \\dfrac{y^2}{${formatNumTex(b2, lang)}} = 1`;
      return { tex, steps: [`a² = ${formatNum(a * a, lang)}, c² = ${formatNum(c * c, lang)}`, `b² = a² − c² = ${formatNum(b2, lang)}`] };
    }
    if (bType === 'hyperbola') {
      if (!(a > 0 && c > a)) return { error: lang === 'vi' ? 'Cần c > a > 0.' : 'Need c > a > 0.' };
      const b2 = c * c - a * a;
      const tex = `\\dfrac{x^2}{${formatNumTex(a * a, lang)}} - \\dfrac{y^2}{${formatNumTex(b2, lang)}} = 1`;
      return { tex, steps: [`a² = ${formatNum(a * a, lang)}, c² = ${formatNum(c * c, lang)}`, `b² = c² − a² = ${formatNum(b2, lang)}`] };
    }
    if (!(x0 > 0)) return { error: lang === 'vi' ? 'Cần x₀ > 0.' : 'Need x₀ > 0.' };
    const p = (y0 * y0) / (2 * x0);
    const twoP = 2 * p;
    const tex = `y^2 = ${formatNumTex(twoP, lang)}x`;
    return { tex, steps: [`y₀² = 2p·x₀ ⇒ ${formatNum(y0 * y0, lang)} = 2p·${formatNum(x0, lang)}`, `p = ${formatNum(p, lang)} ⇒ 2p = ${formatNum(twoP, lang)}`] };
  })();

  const archResult = (() => {
    const a = num(archA), b = num(archB), sc = num(archScale), d = num(archDist);
    if (!(a > 0 && b > 0 && sc > 0 && d >= 0)) return { error: lang === 'vi' ? 'Các số đo phải hợp lệ.' : 'Values must be valid.' };
    const x = d / sc;
    if (x > a) return { error: lang === 'vi' ? `Khoảng cách ${d} cm vượt quá nửa chiều rộng đáy (${formatNum(a * sc, lang)} cm).` : `Distance ${d} cm exceeds half-width (${formatNum(a * sc, lang)} cm).` };
    const y = b * Math.sqrt(Math.max(0, 1 - (x * x) / (a * a)));
    const h = y * sc;
    const tex = `y = ${formatNumTex(b, lang)}\\sqrt{1 - \\dfrac{${formatNumTex(x, lang)}^2}{${formatNumTex(a, lang)}^2}} \\approx ${formatNumTex(y, lang)} \\Rightarrow h \\approx ${formatNumTex(h, lang, 1)}\\text{ cm}`;
    return { x, y, h, tex };
  })();

  const loranResult = (() => {
    const dist = num(loranDist), v = num(loranSpeed), dt = num(loranDt);
    if (!(dist > 0 && v > 0 && dt > 0)) return { error: lang === 'vi' ? 'Nhập các số dương hợp lệ.' : 'Enter valid positive numbers.' };
    const diff = v * dt;
    if (diff >= dist) {
      return {
        error:
          lang === 'vi'
            ? `Độ lệch khoảng cách (${formatNum(diff, lang)} ${loranUnit}) phải nhỏ hơn khoảng cách hai trạm (${formatNum(dist, lang)} ${loranUnit}).`
            : `Distance difference (${formatNum(diff, lang)} ${loranUnit}) must be smaller than station distance (${formatNum(dist, lang)} ${loranUnit}).`,
      };
    }
    const c = dist / 2;
    const a = diff / 2;
    const a2 = a * a;
    const b2 = c * c - a2;
    const tex = `\\dfrac{x^2}{${formatNumTex(a2, lang)}} - \\dfrac{y^2}{${formatNumTex(b2, lang)}} = 1`;
    return { c, a, a2, b2, diff, tex };
  })();

  const checkerResult = (() => {
    const mx = num(chkX), my = num(chkY), a2 = num(chkA2), b2 = num(chkB2), twoP = num(chk2P);
    if (!Number.isFinite(mx) || !Number.isFinite(my)) return { error: lang === 'vi' ? 'Nhập toạ độ hợp lệ.' : 'Enter valid coordinates.' };
    if (chkType === 'ellipse') {
      if (!(a2 > b2 && b2 > 0)) return { error: lang === 'vi' ? 'Cần a² > b² > 0.' : 'Need a² > b² > 0.' };
      const a = Math.sqrt(a2), c = Math.sqrt(a2 - b2);
      const mf1 = Math.hypot(mx + c, my), mf2 = Math.hypot(mx - c, my);
      const on = Math.abs(mf1 + mf2 - 2 * a) <= 0.01;
      const tex = `MF_1 = ${formatNumTex(mf1, lang)},\\ MF_2 = ${formatNumTex(mf2, lang)},\\ MF_1 + MF_2 = ${formatNumTex(mf1 + mf2, lang)}`;
      return { on, tex, detail: `2a = ${formatNum(2 * a, lang)}` };
    }
    if (chkType === 'hyperbola') {
      if (!(a2 > 0 && b2 > 0)) return { error: lang === 'vi' ? 'Cần a², b² > 0.' : 'Need a², b² > 0.' };
      const a = Math.sqrt(a2), c = Math.sqrt(a2 + b2);
      const mf1 = Math.hypot(mx + c, my), mf2 = Math.hypot(mx - c, my);
      const on = Math.abs(Math.abs(mf1 - mf2) - 2 * a) <= 0.01;
      const tex = `MF_1 = ${formatNumTex(mf1, lang)},\\ MF_2 = ${formatNumTex(mf2, lang)},\\ |MF_1 - MF_2| = ${formatNumTex(Math.abs(mf1 - mf2), lang)}`;
      return { on, tex, detail: `2a = ${formatNum(2 * a, lang)}` };
    }
    if (!(twoP > 0)) return { error: lang === 'vi' ? 'Cần 2p > 0.' : 'Need 2p > 0.' };
    const p = twoP / 2;
    const mf = Math.hypot(mx - p / 2, my);
    const md = Math.abs(mx + p / 2);
    const on = Math.abs(mf - md) <= 0.01;
    const tex = `MF = ${formatNumTex(mf, lang)},\\ d(M, \\Delta) = ${formatNumTex(md, lang)}`;
    return { on, tex, detail: `Δ: x = ${formatNum(-p / 2, lang)}` };
  })();

  return (
    <div className="space-y-4">
      {/* (a) Read equation */}
      {renderCard(
        'reader',
        lang === 'vi' ? '(a) Đọc phương trình chính tắc' : '(a) Read standard equation',
        lang === 'vi' ? 'Nhập a², b² hoặc 2p để xem tiêu điểm, tiêu cự, đường chuẩn và đồ thị.' : 'Enter a², b² or 2p to inspect foci, focal distance, directrix and graph.',
        <>
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['ellipse', 'hyperbola', 'parabola'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setRType(t)} className={segBtn(rType === t)}>
                {t === 'ellipse' ? (lang === 'vi' ? 'Elip' : 'Ellipse') : t === 'hyperbola' ? (lang === 'vi' ? 'Hypebol' : 'Hyperbola') : 'Parabol'}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 max-w-md">
            {rType !== 'parabola' ? (
              <>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 space-y-1">
                  <span>a²</span>
                  <input type="text" value={rA2} onChange={(e) => setRA2(e.target.value)} className={inputCls} />
                </label>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 space-y-1">
                  <span>b²</span>
                  <input type="text" value={rB2} onChange={(e) => setRB2(e.target.value)} className={inputCls} />
                </label>
              </>
            ) : (
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 space-y-1">
                <span>2p (y² = 2px)</span>
                <input type="text" value={r2P} onChange={(e) => setR2P(e.target.value)} className={inputCls} />
              </label>
            )}
          </div>
          {readerResult.kind === 'err' ? (
            <p className="text-sm text-rose-700 dark:text-rose-300">{readerResult.error}</p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2 items-start">
              <div className="space-y-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
                <MathExpr tex={readerResult.tex} display />
                {readerResult.kind === 'eh' ? (
                  <div className="text-sm font-mono tabular-nums space-y-1 text-slate-800 dark:text-slate-200">
                    <p>a = {formatNum(readerResult.a, lang)} · b = {formatNum(readerResult.b, lang)} · c = {formatNum(readerResult.c, lang)}</p>
                    <p>{lang === 'vi' ? 'Tiêu điểm' : 'Foci'}: (±{formatNum(readerResult.c, lang)}; 0)</p>
                    <p>{lang === 'vi' ? 'Tiêu cự' : 'Focal distance'}: 2c = {formatNum(readerResult.twoC, lang)} · 2a = {formatNum(readerResult.twoA, lang)}</p>
                  </div>
                ) : (
                  <div className="text-sm font-mono tabular-nums space-y-1 text-slate-800 dark:text-slate-200">
                    <p>p = {formatNum(readerResult.p, lang)}</p>
                    <p>{lang === 'vi' ? 'Tiêu điểm' : 'Focus'}: F({formatNum(readerResult.focusX, lang)}; 0)</p>
                    <p>{lang === 'vi' ? 'Đường chuẩn' : 'Directrix'}: x = {formatNum(readerResult.directrixX, lang)}</p>
                  </div>
                )}
                <CopyTexBtn tex={readerResult.tex} lang={lang} />
              </div>
              {renderReaderGraph()}
            </div>
          )}
        </>
      )}

      {/* (b) Build equation */}
      {renderCard(
        'builder',
        lang === 'vi' ? '(b) Lập phương trình từng bước' : '(b) Build standard equation',
        lang === 'vi' ? 'Tạo phương trình từ điểm đi qua và tiêu điểm (mẫu Bài 7.22, 7.23).' : 'Construct the equation from key values (presets: Ex. 7.22, 7.23).',
        <>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['ellipse', 'hyperbola', 'parabola'] as const).map((t) => (
                <button key={t} type="button" onClick={() => setBType(t)} className={segBtn(bType === t)}>
                  {t === 'ellipse' ? (lang === 'vi' ? 'Elip' : 'Ellipse') : t === 'hyperbola' ? (lang === 'vi' ? 'Hypebol' : 'Hyperbola') : 'Parabol'}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => { setBType('ellipse'); setBA('5'); setBC('3'); }} className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 cursor-pointer">
              {lang === 'vi' ? 'Mẫu Bài 7.22' : 'Preset Ex. 7.22'}
            </button>
            <button type="button" onClick={() => { setBType('parabola'); setBX0('2'); setBY0('4'); }} className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 cursor-pointer">
              {lang === 'vi' ? 'Mẫu Bài 7.23' : 'Preset Ex. 7.23'}
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 max-w-md">
            {bType !== 'parabola' ? (
              <>
                <label className="text-xs font-medium space-y-1"><span>a</span><input value={bA} onChange={(e) => setBA(e.target.value)} className={inputCls} /></label>
                <label className="text-xs font-medium space-y-1"><span>c</span><input value={bC} onChange={(e) => setBC(e.target.value)} className={inputCls} /></label>
              </>
            ) : (
              <>
                <label className="text-xs font-medium space-y-1"><span>x₀ (&gt; 0)</span><input value={bX0} onChange={(e) => setBX0(e.target.value)} className={inputCls} /></label>
                <label className="text-xs font-medium space-y-1"><span>y₀</span><input value={bY0} onChange={(e) => setBY0(e.target.value)} className={inputCls} /></label>
              </>
            )}
          </div>
          {'error' in builderResult ? (
            <p className="text-sm text-rose-700 dark:text-rose-300">{builderResult.error}</p>
          ) : (
            <div className="space-y-2 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
              {builderResult.steps.map((st, idx) => (
                <p key={idx} className="text-xs font-mono text-slate-600 dark:text-slate-300">{idx + 1}. {st}</p>
              ))}
              <MathExpr tex={builderResult.tex} display />
              <CopyTexBtn tex={builderResult.tex} lang={lang} />
            </div>
          )}
        </>
      )}

      {/* (c) Arch calculator */}
      {renderCard(
        'arch',
        lang === 'vi' ? '(c) Vòm và cổng elip' : '(c) Elliptical arch & gate',
        lang === 'vi' ? 'Tính chiều cao vòm tại khoảng cách cho trước từ tâm đáy.' : 'Compute arch height at a given horizontal distance from the center.',
        <>
          <button type="button" onClick={() => { setArchA('4'); setArchB('2'); setArchScale('30'); setArchDist('75'); }} className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 cursor-pointer">
            {lang === 'vi' ? 'Mẫu Vận dụng 1 (46,8 cm)' : 'Preset Application 1 (46.8 cm)'}
          </button>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="text-xs font-medium space-y-1"><span>a</span><input value={archA} onChange={(e) => setArchA(e.target.value)} className={inputCls} /></label>
            <label className="text-xs font-medium space-y-1"><span>b</span><input value={archB} onChange={(e) => setArchB(e.target.value)} className={inputCls} /></label>
            <label className="text-xs font-medium space-y-1"><span>{lang === 'vi' ? 'cm / đơn vị' : 'cm / unit'}</span><input value={archScale} onChange={(e) => setArchScale(e.target.value)} className={inputCls} /></label>
            <label className="text-xs font-medium space-y-1"><span>{lang === 'vi' ? 'Cách tâm (cm)' : 'Distance (cm)'}</span><input value={archDist} onChange={(e) => setArchDist(e.target.value)} className={inputCls} /></label>
          </div>
          {'error' in archResult ? (
            <p className="text-sm text-rose-700 dark:text-rose-300">{archResult.error}</p>
          ) : (
            <div className="space-y-2 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {lang === 'vi' ? 'Chiều cao: ' : 'Height: '}
                <strong className="font-mono tabular-nums text-sky-700 dark:text-sky-300">{formatNum(archResult.h, lang, 1)} cm</strong>
                {' '}(x = {formatNum(archResult.x, lang)}, y ≈ {formatNum(archResult.y, lang, 3)})
              </p>
              <MathExpr tex={archResult.tex} display />
              <CopyTexBtn tex={archResult.tex} lang={lang} />
            </div>
          )}
        </>
      )}

      {/* (d) Hyperbolic positioning (LORAN) */}
      {renderCard(
        'loran',
        lang === 'vi' ? '(d) Định vị bằng hypebol' : '(d) Hyperbolic positioning',
        lang === 'vi' ? 'Tính nhánh hypebol từ độ lệch thời gian hai trạm A, B.' : 'Find the hyperbola branch from the signal arrival time difference.',
        <>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setLoranDist('300'); setLoranSpeed('292000'); setLoranDt('0.0005'); setLoranUnit('km'); setLoranFirst('A'); }}
              className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 cursor-pointer"
            >
              {lang === 'vi' ? 'Mẫu Bài 7.24 (km)' : 'Preset Ex. 7.24 (km)'}
            </button>
            <button
              type="button"
              onClick={() => { setLoranDist('1000'); setLoranSpeed('343'); setLoranDt('2'); setLoranUnit('m'); setLoranFirst('B'); }}
              className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 cursor-pointer"
            >
              {lang === 'vi' ? 'Mẫu HĐ3 (âm thanh, m)' : 'Preset Activity 3 (sound, m)'}
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="text-xs font-medium space-y-1"><span>{lang === 'vi' ? `Khoảng cách AB (${loranUnit})` : `AB distance (${loranUnit})`}</span><input value={loranDist} onChange={(e) => setLoranDist(e.target.value)} className={inputCls} /></label>
            <label className="text-xs font-medium space-y-1"><span>{lang === 'vi' ? `Vận tốc (${loranUnit}/s)` : `Speed (${loranUnit}/s)`}</span><input value={loranSpeed} onChange={(e) => setLoranSpeed(e.target.value)} className={inputCls} /></label>
            <label className="text-xs font-medium space-y-1"><span>Δt (s)</span><input value={loranDt} onChange={(e) => setLoranDt(e.target.value)} className={inputCls} /></label>
            <div className="text-xs font-medium space-y-1">
              <span>{lang === 'vi' ? 'Trạm nhận trước' : 'Earlier station'}</span>
              <div className="inline-flex w-full rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button type="button" onClick={() => setLoranFirst('A')} className={`flex-1 ${segBtn(loranFirst === 'A')}`}>A (x&lt;0)</button>
                <button type="button" onClick={() => setLoranFirst('B')} className={`flex-1 ${segBtn(loranFirst === 'B')}`}>B (x&gt;0)</button>
              </div>
            </div>
          </div>
          {'error' in loranResult ? (
            <p className="text-sm text-rose-700 dark:text-rose-300">{loranResult.error}</p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2 items-start">
              <div className="space-y-2 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  2a = {formatNum(loranResult.diff, lang)} {loranUnit} ⇒ a = {formatNum(loranResult.a, lang)} · c = {formatNum(loranResult.c, lang)} · b² = {formatNum(loranResult.b2, lang, 0)}
                </p>
                <MathExpr tex={loranResult.tex} display />
                <p className="text-xs font-medium text-sky-800 dark:text-sky-300">
                  {loranFirst === 'A'
                    ? lang === 'vi' ? 'M nằm trên nhánh trái gần A (x < 0).' : 'Target lies on the left branch near A (x < 0).'
                    : lang === 'vi' ? 'M nằm trên nhánh phải gần B (x > 0).' : 'Target lies on the right branch near B (x > 0).'}
                </p>
                <CopyTexBtn tex={loranResult.tex} lang={lang} />
              </div>
              <svg viewBox="0 0 360 200" className="w-full max-w-sm rounded-lg border border-slate-200 bg-slate-50 overflow-hidden dark:border-slate-700 dark:bg-slate-950">
                <line x1={12} y1={100} x2={348} y2={100} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
                <line x1={180} y1={10} x2={180} y2={190} stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
                {(() => {
                  const b = Math.sqrt(loranResult.b2);
                  const scale = Math.min(130 / loranResult.c, 60 / Math.max(b * 0.8, 1));
                  const make = (sign: number) => {
                    let d = '';
                    for (let i = -24; i <= 24; i++) {
                      const u = i * 0.06;
                      d += `${i === -24 ? 'M' : 'L'} ${(180 + sign * loranResult.a * Math.cosh(u) * scale).toFixed(1)} ${(100 - b * Math.sinh(u) * scale).toFixed(1)} `;
                    }
                    return d;
                  };
                  return (
                    <>
                      <path d={make(-1)} fill="none" stroke={loranFirst === 'A' ? '#0284c7' : '#94a3b8'} strokeWidth={loranFirst === 'A' ? 3 : 1.4} strokeDasharray={loranFirst === 'A' ? undefined : '4 4'} />
                      <path d={make(1)} fill="none" stroke={loranFirst === 'B' ? '#0284c7' : '#94a3b8'} strokeWidth={loranFirst === 'B' ? 3 : 1.4} strokeDasharray={loranFirst === 'B' ? undefined : '4 4'} />
                      <circle cx={180 - loranResult.c * scale} cy={100} r={5} fill="#e11d48" />
                      <text x={180 - loranResult.c * scale} y={118} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">A</text>
                      <circle cx={180 + loranResult.c * scale} cy={100} r={5} fill="#e11d48" />
                      <text x={180 + loranResult.c * scale} y={118} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">B</text>
                    </>
                  );
                })()}
              </svg>
            </div>
          )}
        </>
      )}

      {/* (e) Point checker */}
      {renderCard(
        'checker',
        lang === 'vi' ? '(e) Kiểm tra điểm M thuộc conic' : '(e) Check if point M lies on a conic',
        lang === 'vi' ? 'Tính MF₁, MF₂ (hoặc MF và d(M, Δ)) với sai số 0,01.' : 'Compute MF₁, MF₂ (or MF and d(M, Δ)) with tolerance 0.01.',
        <>
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['ellipse', 'hyperbola', 'parabola'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setChkType(t)} className={segBtn(chkType === t)}>
                {t === 'ellipse' ? (lang === 'vi' ? 'Elip' : 'Ellipse') : t === 'hyperbola' ? (lang === 'vi' ? 'Hypebol' : 'Hyperbola') : 'Parabol'}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="text-xs font-medium space-y-1"><span>x(M)</span><input value={chkX} onChange={(e) => setChkX(e.target.value)} className={inputCls} /></label>
            <label className="text-xs font-medium space-y-1"><span>y(M)</span><input value={chkY} onChange={(e) => setChkY(e.target.value)} className={inputCls} /></label>
            {chkType !== 'parabola' ? (
              <>
                <label className="text-xs font-medium space-y-1"><span>a²</span><input value={chkA2} onChange={(e) => setChkA2(e.target.value)} className={inputCls} /></label>
                <label className="text-xs font-medium space-y-1"><span>b²</span><input value={chkB2} onChange={(e) => setChkB2(e.target.value)} className={inputCls} /></label>
              </>
            ) : (
              <label className="text-xs font-medium space-y-1"><span>2p</span><input value={chk2P} onChange={(e) => setChk2P(e.target.value)} className={inputCls} /></label>
            )}
          </div>
          {'error' in checkerResult ? (
            <p className="text-sm text-rose-700 dark:text-rose-300">{checkerResult.error}</p>
          ) : (
            <div className="space-y-2 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
              <p className={`text-sm font-semibold ${checkerResult.on ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                {checkerResult.on
                  ? lang === 'vi' ? '✓ M thuộc đường conic (sai số ≤ 0,01)' : '✓ M lies on the conic (within 0.01)'
                  : lang === 'vi' ? '✗ M không thuộc đường conic' : '✗ M does not lie on the conic'}
              </p>
              <MathExpr tex={checkerResult.tex} display />
              <p className="text-xs font-mono text-slate-600 dark:text-slate-300">{checkerResult.detail}</p>
              <CopyTexBtn tex={checkerResult.tex} lang={lang} />
            </div>
          )}
        </>
      )}
    </div>
  );
};
