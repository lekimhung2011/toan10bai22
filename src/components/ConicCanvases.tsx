import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { MathExpr } from './RichText';
import { formatNum, formatNumTex } from '../lib/tex';

type CanvasLangProps = { lang: 'vi' | 'en' };

function svgPointFromEvent(svg: SVGSVGElement, clientX: number, clientY: number) {
  const rect = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  return {
    x: ((clientX - rect.left) / rect.width) * vb.width + vb.x,
    y: ((clientY - rect.top) / rect.height) * vb.height + vb.y,
  };
}

/* =====================================================================
   1. ELLIPSE CANVAS (with draggable M + HĐ1 string-drawing animation)
   ===================================================================== */
export const EllipseCanvas: React.FC<CanvasLangProps> = ({ lang }) => {
  const [a, setA] = useState(5);
  const [c, setC] = useState(3);
  const [t, setT] = useState(Math.PI / 3);
  const [dragging, setDragging] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [traceMaxT, setTraceMaxT] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const safeC = Math.min(c, Math.max(0.5, a - 0.2));
  const b = Math.sqrt(Math.max(0.01, a * a - safeC * safeC));

  useEffect(() => {
    if (!animating) return;
    let raf = 0;
    let current = 0;
    const step = () => {
      current += 0.045;
      if (current >= Math.PI * 2) {
        setT(Math.PI / 3);
        setTraceMaxT(null);
        setAnimating(false);
        return;
      }
      setT(current);
      setTraceMaxT(current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [animating]);

  const W = 460;
  const H = 300;
  const cx = W / 2;
  const cy = H / 2;
  const viewHalf = Math.max(a + 1.4, b + 1.4, 6);
  const scale = Math.min((W - 56) / (2 * viewHalf), (H - 52) / (2 * viewHalf));
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  const mx = a * Math.cos(t);
  const my = b * Math.sin(t);
  const mf1 = Math.hypot(mx + safeC, my);
  const mf2 = Math.hypot(mx - safeC, my);

  const updateFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const pt = svgPointFromEvent(svgRef.current, e.clientX, e.clientY);
    const wx = (pt.x - cx) / scale;
    const wy = (cy - pt.y) / scale;
    const angle = Math.atan2(wy / b, wx / a);
    setT(angle);
    setTraceMaxT(null);
  };

  const fullPath = (() => {
    let d = '';
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const ang = (i / N) * Math.PI * 2;
      d += `${i === 0 ? 'M' : 'L'} ${sx(a * Math.cos(ang)).toFixed(1)} ${sy(b * Math.sin(ang)).toFixed(1)} `;
    }
    return d + 'Z';
  })();

  const tracePath =
    traceMaxT !== null
      ? (() => {
          let d = '';
          const N = Math.max(2, Math.floor((traceMaxT / (Math.PI * 2)) * 160));
          for (let i = 0; i <= N; i++) {
            const ang = (i / N) * traceMaxT;
            d += `${i === 0 ? 'M' : 'L'} ${sx(a * Math.cos(ang)).toFixed(1)} ${sy(b * Math.sin(ang)).toFixed(1)} `;
          }
          return d;
        })()
      : null;

  const handleReset = () => {
    setAnimating(false);
    setTraceMaxT(null);
    setA(5);
    setC(3);
    setT(Math.PI / 3);
  };

  const eqTex = `\\dfrac{x^2}{${formatNumTex(a * a, lang, 2)}} + \\dfrac{y^2}{${formatNumTex(b * b, lang, 2)}} = 1`;

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] items-start">
        <div className="space-y-2">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto touch-none select-none rounded-lg border border-slate-200 bg-slate-50 cursor-crosshair dark:border-slate-700 dark:bg-slate-950"
            onPointerDown={(e) => {
              setAnimating(false);
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromPointer(e);
            }}
            onPointerMove={(e) => {
              if (dragging) updateFromPointer(e);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            role="img"
            aria-label={lang === 'vi' ? 'Mô phỏng elip tương tác' : 'Interactive ellipse simulation'}
          >
            {/* Axes */}
            <line x1={16} y1={cy} x2={W - 16} y2={cy} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.2} />
            <line x1={cx} y1={14} x2={cx} y2={H - 14} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.2} />
            <text x={W - 14} y={cy - 6} fontSize={11} className="fill-slate-500 italic">x</text>
            <text x={cx + 7} y={20} fontSize={11} className="fill-slate-500 italic">y</text>

            {/* Full ellipse guide */}
            <path
              d={fullPath}
              fill="none"
              stroke={tracePath ? '#94a3b8' : '#0284c7'}
              strokeWidth={tracePath ? 1.5 : 2.5}
              strokeDasharray={tracePath ? '5 4' : undefined}
            />
            {tracePath && <path d={tracePath} fill="none" stroke="#0284c7" strokeWidth={3} strokeLinecap="round" />}

            {/* String segments MF1, MF2 */}
            <line x1={sx(-safeC)} y1={sy(0)} x2={sx(mx)} y2={sy(my)} stroke="#d97706" strokeWidth={2} />
            <line x1={sx(safeC)} y1={sy(0)} x2={sx(mx)} y2={sy(my)} stroke="#059669" strokeWidth={2} />

            {/* Foci */}
            <circle cx={sx(-safeC)} cy={sy(0)} r={5} fill="#e11d48" />
            <text x={sx(-safeC)} y={sy(0) + 17} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₁</text>
            <circle cx={sx(safeC)} cy={sy(0)} r={5} fill="#e11d48" />
            <text x={sx(safeC)} y={sy(0) + 17} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₂</text>

            {/* Draggable M */}
            <circle cx={sx(mx)} cy={sy(my)} r={7} fill="#0284c7" stroke="#fff" strokeWidth={2} />
            <text x={sx(mx) + 10} y={sy(my) - 8} fontSize={12} fontWeight={700} className="fill-sky-700 dark:fill-sky-300">M</text>
          </svg>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Kéo điểm M trên elip hoặc bấm "Vẽ bằng sợi dây" để quan sát tổng MF₁ + MF₂ luôn bằng 2a.'
              : 'Drag point M around the ellipse or press "Draw with string" to see MF₁ + MF₂ stay equal to 2a.'}
          </p>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'vi' ? 'Phương trình chính tắc' : 'Standard equation'}
            </div>
            <MathExpr tex={eqTex} display />
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div><span className="text-amber-700 dark:text-amber-400 font-semibold">MF₁</span>: {formatNum(mf1, lang)}</div>
              <div><span className="text-emerald-700 dark:text-emerald-400 font-semibold">MF₂</span>: {formatNum(mf2, lang)}</div>
              <div><span className="text-sky-700 dark:text-sky-400 font-semibold">Σ</span>: {formatNum(mf1 + mf2, lang)} = 2a</div>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              b = √(a² − c²) = {formatNum(b, lang)}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block">
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>{lang === 'vi' ? 'Bán trục lớn a' : 'Semi-major axis a'}</span>
                <span className="font-mono tabular-nums">{formatNum(a, lang, 1)}</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={0.5}
                value={a}
                onChange={(e) => {
                  const nextA = Number(e.target.value);
                  setA(nextA);
                  if (c >= nextA - 0.1) setC(Math.max(0.5, Number((nextA - 0.5).toFixed(1))));
                }}
                className="conic-slider w-full"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>{lang === 'vi' ? 'Nửa tiêu cự c (c < a)' : 'Half focal distance c (c < a)'}</span>
                <span className="font-mono tabular-nums">{formatNum(safeC, lang, 1)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={Math.max(0.5, Number((a - 0.2).toFixed(1)))}
                step={0.1}
                value={safeC}
                onChange={(e) => setC(Number(e.target.value))}
                className="conic-slider w-full"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (animating) {
                  setAnimating(false);
                } else {
                  setTraceMaxT(0);
                  setAnimating(true);
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-700 transition-colors cursor-pointer"
            >
              {animating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {lang === 'vi' ? (animating ? 'Tạm dừng' : 'Vẽ bằng sợi dây') : animating ? 'Pause' : 'Draw with string'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAnimating(false);
                setTraceMaxT(null);
                setA(5);
                setC(3);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang === 'vi' ? 'Mẫu a = 5, c = 3' : 'Preset a = 5, c = 3'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Đặt lại' : 'Reset'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   2. HYPERBOLA CANVAS (draggable M on BOTH branches)
   ===================================================================== */
export const HyperbolaCanvas: React.FC<CanvasLangProps> = ({ lang }) => {
  const [a, setA] = useState(3);
  const [c, setC] = useState(5);
  const [branch, setBranch] = useState<1 | -1>(1);
  const [u, setU] = useState(0.8);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const safeC = Math.max(c, a + 0.3);
  const b = Math.sqrt(Math.max(0.01, safeC * safeC - a * a));

  const W = 460;
  const H = 300;
  const cx = W / 2;
  const cy = H / 2;
  const viewHalf = Math.max(safeC + 4, 10);
  const scale = Math.min((W - 40) / (2 * viewHalf), (H - 36) / (2 * (viewHalf * 0.65)));
  const sx = (x: number) => cx + x * scale;
  const sy = (y: number) => cy - y * scale;

  const mx = branch * a * Math.cosh(u);
  const my = b * Math.sinh(u);
  const mf1 = Math.hypot(mx + safeC, my);
  const mf2 = Math.hypot(mx - safeC, my);

  const updateFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const pt = svgPointFromEvent(svgRef.current, e.clientX, e.clientY);
    const wx = (pt.x - cx) / scale;
    const wy = (cy - pt.y) / scale;
    setBranch(wx >= 0 ? 1 : -1);
    const nextU = Math.asinh(Math.max(-1.8, Math.min(1.8, wy / b)));
    setU(nextU);
  };

  const makeBranchPath = (sign: 1 | -1) => {
    let d = '';
    const N = 120;
    const uMax = 2.1;
    for (let i = 0; i <= N; i++) {
      const uu = -uMax + (2 * uMax * i) / N;
      const x = sign * a * Math.cosh(uu);
      const y = b * Math.sinh(uu);
      d += `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)} `;
    }
    return d;
  };

  const eqTex = `\\dfrac{x^2}{${formatNumTex(a * a, lang, 2)}} - \\dfrac{y^2}{${formatNumTex(b * b, lang, 2)}} = 1`;

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] items-start">
        <div className="space-y-2">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto touch-none select-none rounded-lg border border-slate-200 bg-slate-50 cursor-crosshair overflow-hidden dark:border-slate-700 dark:bg-slate-950"
            onPointerDown={(e) => {
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromPointer(e);
            }}
            onPointerMove={(e) => {
              if (dragging) updateFromPointer(e);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            role="img"
            aria-label={lang === 'vi' ? 'Mô phỏng hypebol tương tác' : 'Interactive hyperbola simulation'}
          >
            <line x1={12} y1={cy} x2={W - 12} y2={cy} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.2} />
            <line x1={cx} y1={12} x2={cx} y2={H - 12} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.2} />

            <path d={makeBranchPath(-1)} fill="none" stroke="#0284c7" strokeWidth={2.5} />
            <path d={makeBranchPath(1)} fill="none" stroke="#0284c7" strokeWidth={2.5} />

            <line x1={sx(-safeC)} y1={sy(0)} x2={sx(mx)} y2={sy(my)} stroke="#d97706" strokeWidth={2} />
            <line x1={sx(safeC)} y1={sy(0)} x2={sx(mx)} y2={sy(my)} stroke="#059669" strokeWidth={2} />

            <circle cx={sx(-safeC)} cy={sy(0)} r={5} fill="#e11d48" />
            <text x={sx(-safeC)} y={sy(0) + 17} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₁</text>
            <circle cx={sx(safeC)} cy={sy(0)} r={5} fill="#e11d48" />
            <text x={sx(safeC)} y={sy(0) + 17} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₂</text>

            <circle cx={sx(mx)} cy={sy(my)} r={7} fill="#0284c7" stroke="#fff" strokeWidth={2} />
            <text x={sx(mx) + (branch === 1 ? 10 : -18)} y={sy(my) - 8} fontSize={12} fontWeight={700} className="fill-sky-700 dark:fill-sky-300">M</text>
          </svg>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Kéo điểm M sang trái hoặc phải để chuyển giữa hai nhánh. Hiệu tuyệt đối |MF₁ − MF₂| luôn bằng 2a.'
              : 'Drag point M left or right to switch branches. The absolute difference |MF₁ − MF₂| always equals 2a.'}
          </p>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'vi' ? 'Phương trình chính tắc' : 'Standard equation'}
            </div>
            <MathExpr tex={eqTex} display />
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div><span className="text-amber-700 dark:text-amber-400 font-semibold">MF₁</span>: {formatNum(mf1, lang)}</div>
              <div><span className="text-emerald-700 dark:text-emerald-400 font-semibold">MF₂</span>: {formatNum(mf2, lang)}</div>
              <div><span className="text-sky-700 dark:text-sky-400 font-semibold">|Δ|</span>: {formatNum(Math.abs(mf1 - mf2), lang)}</div>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              b = √(c² − a²) = {formatNum(b, lang)} · 2a = {formatNum(2 * a, lang)}
            </div>
          </div>

          <label className="block">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              <span>a</span>
              <span className="font-mono tabular-nums">{formatNum(a, lang, 1)}</span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={a}
              onChange={(e) => {
                const nextA = Number(e.target.value);
                setA(nextA);
                if (c <= nextA + 0.2) setC(Math.min(12, Number((nextA + 1).toFixed(1))));
              }}
              className="conic-slider w-full"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              <span>c (a &lt; c ≤ 12)</span>
              <span className="font-mono tabular-nums">{formatNum(safeC, lang, 1)}</span>
            </div>
            <input
              type="range"
              min={Number((a + 0.3).toFixed(1))}
              max={12}
              step={0.1}
              value={safeC}
              onChange={(e) => setC(Number(e.target.value))}
              className="conic-slider w-full"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setA(3); setC(5); setBranch(1); setU(0.8); }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
            >
              {lang === 'vi' ? 'Mẫu a = 3, c = 5' : 'Preset a = 3, c = 5'}
            </button>
            <button
              type="button"
              onClick={() => { setA(3); setC(5); setBranch(1); setU(0.8); }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Đặt lại' : 'Reset'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   3. PARABOLA CANVAS (MF = MH + Example 5 preset)
   ===================================================================== */
export const ParabolaCanvas: React.FC<CanvasLangProps> = ({ lang }) => {
  const [p, setP] = useState(2);
  const [my, setMy] = useState(3);
  const [showEx5, setShowEx5] = useState(false);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 460;
  const H = 300;
  const xMin = -Math.max(p, 2) - 1;
  const xMax = Math.max(p * 3.2, 6);
  const ySpan = Math.max(Math.sqrt(2 * p * xMax) * 1.15, 5);
  const scale = Math.min((W - 44) / (xMax - xMin), (H - 36) / (2 * ySpan));
  const originX = 24 - xMin * scale;
  const originY = H / 2;
  const sx = (x: number) => originX + x * scale;
  const sy = (y: number) => originY - y * scale;

  const mx = (my * my) / (2 * p);
  const focusX = p / 2;
  const directrixX = -p / 2;
  const distMF = Math.hypot(mx - focusX, my);
  const distMH = Math.abs(mx - directrixX);

  const updateFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const pt = svgPointFromEvent(svgRef.current, e.clientX, e.clientY);
    const wy = (originY - pt.y) / scale;
    const maxY = Math.sqrt(2 * p * Math.max(0.1, xMax - 0.5));
    setMy(Math.max(-maxY, Math.min(maxY, wy)));
  };

  const curvePath = (() => {
    const maxY = ySpan * 0.96;
    const N = 120;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const y = -maxY + (2 * maxY * i) / N;
      const x = (y * y) / (2 * p);
      d += `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)} `;
    }
    return d;
  })();

  const eqTex = `y^2 = ${formatNumTex(2 * p, lang, 2)}x`;

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] items-start">
        <div className="space-y-2">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto touch-none select-none rounded-lg border border-slate-200 bg-slate-50 cursor-crosshair overflow-hidden dark:border-slate-700 dark:bg-slate-950"
            onPointerDown={(e) => {
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromPointer(e);
            }}
            onPointerMove={(e) => {
              if (dragging) updateFromPointer(e);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            role="img"
            aria-label={lang === 'vi' ? 'Mô phỏng parabol tương tác' : 'Interactive parabola simulation'}
          >
            {/* Axes */}
            <line x1={12} y1={originY} x2={W - 12} y2={originY} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.2} />
            <line x1={sx(0)} y1={12} x2={sx(0)} y2={H - 12} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.2} />

            {/* Directrix */}
            <line x1={sx(directrixX)} y1={10} x2={sx(directrixX)} y2={H - 10} stroke="#e11d48" strokeWidth={2} strokeDasharray="6 4" />
            <text x={sx(directrixX) + 5} y={24} fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">Δ</text>

            {/* Parabola */}
            <path d={curvePath} fill="none" stroke="#0284c7" strokeWidth={2.5} />

            {/* MF and MH */}
            <line x1={sx(mx)} y1={sy(my)} x2={sx(focusX)} y2={sy(0)} stroke="#d97706" strokeWidth={2} />
            <line x1={sx(mx)} y1={sy(my)} x2={sx(directrixX)} y2={sy(my)} stroke="#059669" strokeWidth={2} />

            {/* Right angle marker at H */}
            <rect x={sx(directrixX)} y={sy(my) - 7} width={7} height={7} fill="none" stroke="#059669" strokeWidth={1.2} />

            {/* Example 5 two points */}
            {showEx5 && Math.abs(p - 0.5) < 0.01 && (
              <>
                <circle cx={sx(2.75)} cy={sy(Math.sqrt(11) / 2)} r={5} fill="#7c3aed" stroke="#fff" strokeWidth={1.5} />
                <circle cx={sx(2.75)} cy={sy(-Math.sqrt(11) / 2)} r={5} fill="#7c3aed" stroke="#fff" strokeWidth={1.5} />
              </>
            )}

            {/* H, F, M */}
            <circle cx={sx(directrixX)} cy={sy(my)} r={4.5} fill="#059669" />
            <text x={sx(directrixX) - 13} y={sy(my) + 4} fontSize={11} fontWeight={600} className="fill-emerald-700 dark:fill-emerald-300">H</text>

            <circle cx={sx(focusX)} cy={sy(0)} r={5} fill="#e11d48" />
            <text x={sx(focusX)} y={sy(0) + 17} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F</text>

            <circle cx={sx(mx)} cy={sy(my)} r={7} fill="#0284c7" stroke="#fff" strokeWidth={2} />
            <text x={sx(mx) + 9} y={sy(my) - 8} fontSize={12} fontWeight={700} className="fill-sky-700 dark:fill-sky-300">M</text>
          </svg>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Kéo điểm M trên parabol: khoảng cách MF luôn bằng khoảng cách MH từ M đến đường chuẩn Δ.'
              : 'Drag point M along the parabola: distance MF always equals the perpendicular distance MH to directrix Δ.'}
          </p>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'vi' ? 'Phương trình chính tắc' : 'Standard equation'}
            </div>
            <MathExpr tex={eqTex} display />
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div><span className="text-amber-700 dark:text-amber-400 font-semibold">MF</span> = {formatNum(distMF, lang)}</div>
              <div><span className="text-emerald-700 dark:text-emerald-400 font-semibold">MH</span> = {formatNum(distMH, lang)}</div>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              F({formatNum(focusX, lang)}; 0) · Δ: x = {formatNum(directrixX, lang)}
            </div>
          </div>

          <label className="block">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              <span>{lang === 'vi' ? 'Tham số tiêu p' : 'Focal parameter p'}</span>
              <span className="font-mono tabular-nums">{formatNum(p, lang, 1)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={8}
              step={0.5}
              value={p}
              onChange={(e) => {
                const nextP = Number(e.target.value);
                setP(nextP);
                setShowEx5(false);
                const maxY = Math.sqrt(2 * nextP * Math.max(nextP * 3, 5));
                setMy((prev) => Math.max(-maxY * 0.8, Math.min(maxY * 0.8, prev)));
              }}
              className="conic-slider w-full"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setP(0.5);
                setMy(Math.sqrt(11) / 2);
                setShowEx5(true);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
            >
              {lang === 'vi' ? 'Mẫu y² = x (Ví dụ 5)' : 'Preset y² = x (Example 5)'}
            </button>
            <button
              type="button"
              onClick={() => { setP(2); setMy(3); setShowEx5(false); }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Đặt lại' : 'Reset'}
            </button>
          </div>
          {showEx5 && (
            <p className="text-xs text-violet-700 dark:text-violet-300">
              {lang === 'vi'
                ? 'Hai điểm tím có hoành độ 11/4, tung độ ±√11/2 và đều cách F(1/4; 0) đúng bằng 3.'
                : 'Both violet points are at x = 11/4, y = ±√11/2, each at distance 3 from F(1/4; 0).'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   4. OPTICS CANVAS (elliptical, hyperbolic, parabolic mirrors + rays)
   ===================================================================== */
export const OpticsCanvas: React.FC<CanvasLangProps> = ({ lang }) => {
  const [mode, setMode] = useState<'ellipse' | 'hyperbola' | 'parabola'>('ellipse');
  const [parabolaIncoming, setParabolaIncoming] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      setProgress((prev) => (prev + 0.012) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const W = 460;
  const H = 290;
  const cx = W / 2;
  const cy = H / 2;

  const renderEllipseOptics = () => {
    const a = 5, b = 3.5;
    const c = Math.sqrt(a * a - b * b);
    const scale = 34;
    const sx = (x: number) => cx + x * scale;
    const sy = (y: number) => cy - y * scale;
    const f1 = { x: -c, y: 0 };
    const f2 = { x: c, y: 0 };
    const angles = [0.6, 1.05, 1.55, 2.1, 2.65, -0.7, -1.25, -1.85];

    return (
      <>
        <ellipse cx={cx} cy={cy} rx={a * scale} ry={b * scale} fill="none" stroke="#0284c7" strokeWidth={3} />
        {angles.map((ang, i) => {
          const hit = { x: a * Math.cos(ang), y: b * Math.sin(ang) };
          const phase = (progress * 2) % 2;
          let dotX = f1.x, dotY = f1.y;
          if (phase < 1) {
            dotX = f1.x + (hit.x - f1.x) * phase;
            dotY = f1.y + (hit.y - f1.y) * phase;
          } else {
            const q = phase - 1;
            dotX = hit.x + (f2.x - hit.x) * q;
            dotY = hit.y + (f2.y - hit.y) * q;
          }
          return (
            <g key={i}>
              <line x1={sx(f1.x)} y1={sy(f1.y)} x2={sx(hit.x)} y2={sy(hit.y)} stroke="#f59e0b" strokeWidth={1.3} opacity={0.75} />
              <line x1={sx(hit.x)} y1={sy(hit.y)} x2={sx(f2.x)} y2={sy(f2.y)} stroke="#10b981" strokeWidth={1.3} opacity={0.75} />
              <circle cx={sx(dotX)} cy={sy(dotY)} r={3} fill={phase < 1 ? '#d97706' : '#059669'} />
            </g>
          );
        })}
        <circle cx={sx(f1.x)} cy={sy(f1.y)} r={5.5} fill="#e11d48" />
        <text x={sx(f1.x)} y={sy(f1.y) + 18} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₁</text>
        <circle cx={sx(f2.x)} cy={sy(f2.y)} r={5.5} fill="#e11d48" />
        <text x={sx(f2.x)} y={sy(f2.y) + 18} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₂</text>
      </>
    );
  };

  const renderHyperbolaOptics = () => {
    const a = 1.6, b = 1.8;
    const c = Math.sqrt(a * a + b * b);
    const scale = 38;
    const sx = (x: number) => cx + x * scale;
    const sy = (y: number) => cy - y * scale;
    const f1 = { x: -c, y: 0 };
    const f2 = { x: c, y: 0 };
    const branchPath = (sign: number) => {
      let d = '';
      for (let i = -30; i <= 30; i++) {
        const uu = i * 0.055;
        d += `${i === -30 ? 'M' : 'L'} ${sx(sign * a * Math.cosh(uu)).toFixed(1)} ${sy(b * Math.sinh(uu)).toFixed(1)} `;
      }
      return d;
    };
    const us = [-1.1, -0.65, -0.25, 0.25, 0.65, 1.1];

    return (
      <>
        <path d={branchPath(-1)} fill="none" stroke="#94a3b8" strokeWidth={1.6} strokeDasharray="4 4" />
        <path d={branchPath(1)} fill="none" stroke="#0284c7" strokeWidth={3} />
        {us.map((uu, i) => {
          const hit = { x: a * Math.cosh(uu), y: b * Math.sinh(uu) };
          // Outgoing ray goes in direction (hit - f1)
          const dx = hit.x - f1.x;
          const dy = hit.y - f1.y;
          const len = Math.hypot(dx, dy);
          const end = { x: hit.x + (dx / len) * 3.8, y: hit.y + (dy / len) * 3.8 };
          const phase = (progress * 2) % 2;
          const dot =
            phase < 1
              ? { x: f2.x + (hit.x - f2.x) * phase, y: f2.y + (hit.y - f2.y) * phase }
              : { x: hit.x + (end.x - hit.x) * (phase - 1), y: hit.y + (end.y - hit.y) * (phase - 1) };
          return (
            <g key={i}>
              <line x1={sx(f2.x)} y1={sy(f2.y)} x2={sx(hit.x)} y2={sy(hit.y)} stroke="#f59e0b" strokeWidth={1.3} opacity={0.8} />
              <line x1={sx(f1.x)} y1={sy(f1.y)} x2={sx(hit.x)} y2={sy(hit.y)} stroke="#10b981" strokeWidth={1.2} strokeDasharray="4 4" opacity={0.75} />
              <line x1={sx(hit.x)} y1={sy(hit.y)} x2={sx(end.x)} y2={sy(end.y)} stroke="#10b981" strokeWidth={1.4} opacity={0.85} />
              <circle cx={sx(dot.x)} cy={sy(dot.y)} r={3} fill={phase < 1 ? '#d97706' : '#059669'} />
            </g>
          );
        })}
        <circle cx={sx(f1.x)} cy={sy(f1.y)} r={5.5} fill="#e11d48" />
        <text x={sx(f1.x)} y={sy(f1.y) + 18} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₁</text>
        <circle cx={sx(f2.x)} cy={sy(f2.y)} r={5.5} fill="#e11d48" />
        <text x={sx(f2.x)} y={sy(f2.y) + 18} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F₂</text>
      </>
    );
  };

  const renderParabolaOptics = () => {
    const p = 2;
    const scale = 38;
    const originX = 110;
    const sx = (x: number) => originX + x * scale;
    const sy = (y: number) => cy - y * scale;
    const f = { x: p / 2, y: 0 };
    const ys = [-2.6, -1.8, -0.9, 0.9, 1.8, 2.6];

    let d = '';
    for (let i = -40; i <= 40; i++) {
      const y = i * 0.085;
      const x = (y * y) / (2 * p);
      d += `${i === -40 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)} `;
    }

    return (
      <>
        <line x1={sx(-p / 2)} y1={14} x2={sx(-p / 2)} y2={H - 14} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5 4" />
        <text x={sx(-p / 2) - 10} y={28} fontSize={11} className="fill-slate-500">Δ</text>
        <path d={d} fill="none" stroke="#0284c7" strokeWidth={3} />
        {ys.map((y, i) => {
          const hit = { x: (y * y) / (2 * p), y };
          const far = { x: 8.5, y };
          const phase = (progress * 2) % 2;
          const dot = !parabolaIncoming
            ? phase < 1
              ? { x: f.x + (hit.x - f.x) * phase, y: f.y + (hit.y - f.y) * phase }
              : { x: hit.x + (far.x - hit.x) * (phase - 1), y: hit.y }
            : phase < 1
              ? { x: far.x + (hit.x - far.x) * phase, y: hit.y }
              : { x: hit.x + (f.x - hit.x) * (phase - 1), y: hit.y + (f.y - hit.y) * (phase - 1) };
          return (
            <g key={i}>
              <line x1={sx(f.x)} y1={sy(f.y)} x2={sx(hit.x)} y2={sy(hit.y)} stroke={parabolaIncoming ? '#10b981' : '#f59e0b'} strokeWidth={1.4} opacity={0.85} />
              <line x1={sx(hit.x)} y1={sy(hit.y)} x2={sx(far.x)} y2={sy(far.y)} stroke={parabolaIncoming ? '#f59e0b' : '#10b981'} strokeWidth={1.4} opacity={0.85} />
              <circle cx={sx(dot.x)} cy={sy(dot.y)} r={3} fill={phase < 1 ? '#d97706' : '#059669'} />
            </g>
          );
        })}
        <circle cx={sx(f.x)} cy={sy(f.y)} r={5.5} fill="#e11d48" />
        <text x={sx(f.x)} y={sy(f.y) + 18} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">F</text>
      </>
    );
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(['ellipse', 'hyperbola', 'parabola'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setProgress(0); }}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mode === m
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {m === 'ellipse'
                ? lang === 'vi' ? 'Gương elip' : 'Elliptical'
                : m === 'hyperbola'
                ? lang === 'vi' ? 'Gương hypebol' : 'Hyperbolic'
                : lang === 'vi' ? 'Gương parabol' : 'Parabolic'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {mode === 'parabola' && (
            <button
              type="button"
              onClick={() => setParabolaIncoming((v) => !v)}
              className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {parabolaIncoming
                ? lang === 'vi' ? 'Tia tới song song Ox' : 'Incoming parallel rays'
                : lang === 'vi' ? 'Phát từ tiêu điểm F' : 'Emit from focus F'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? (lang === 'vi' ? 'Tạm dừng' : 'Pause') : lang === 'vi' ? 'Chạy' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => { setProgress(0); setPlaying(true); }}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Đặt lại' : 'Reset'}
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto rounded-lg border border-slate-200 bg-slate-50 overflow-hidden dark:border-slate-700 dark:bg-slate-950"
        role="img"
        aria-label={lang === 'vi' ? 'Mô phỏng phản xạ ánh sáng qua gương conic' : 'Conic mirror reflection simulation'}
      >
        <line x1={12} y1={cy} x2={W - 12} y2={cy} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.1} />
        {mode === 'ellipse' && renderEllipseOptics()}
        {mode === 'hyperbola' && renderHyperbolaOptics()}
        {mode === 'parabola' && renderParabolaOptics()}
      </svg>

      <p className="text-xs text-slate-600 dark:text-slate-400">
        {mode === 'ellipse'
          ? lang === 'vi'
            ? 'Tia phát từ F₁ phản xạ trên gương elip và luôn hội tụ đúng tại F₂ (nguyên lý máy tán sỏi thận).'
            : 'Rays emitted from F₁ reflect off the elliptical mirror and always converge at F₂ (used in lithotripsy).'
          : mode === 'hyperbola'
          ? lang === 'vi'
            ? 'Tia phát từ F₂ phản xạ như thể xuất phát từ F₁ (phần kéo dài nét đứt đi qua F₁).'
            : 'Rays emitted from F₂ reflect as if originating from F₁ (dashed extensions pass through F₁).'
          : lang === 'vi'
          ? 'Gương parabol biến đổi giữa chùm tia từ tiêu điểm F và chùm tia song song với trục Ox (đèn pha & chảo ăng-ten).'
          : 'A parabolic mirror converts between rays from focus F and rays parallel to the Ox axis (headlights & satellite dishes).'}
      </p>
    </div>
  );
};
