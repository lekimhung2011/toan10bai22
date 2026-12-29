import React from 'react';
import type { Plot } from '../data/lessonData';
import { safeEvalExpr } from '../lib/tex';

type PlotCanvasProps = {
  plot: Plot;
  lang: 'vi' | 'en';
};

export const PlotCanvas: React.FC<PlotCanvasProps> = ({ plot, lang }) => {
  const [xMin, xMax] = plot.xRange;
  const [yMin, yMax] = plot.yRange;

  const width = 420;
  const height = 300;
  const pad = 34;

  // Equal aspect ratio scaling
  const xSpan = xMax - xMin;
  const ySpan = yMax - yMin;
  const scale = Math.min((width - pad * 2) / xSpan, (height - pad * 2) / ySpan);

  const cx = width / 2;
  const cy = height / 2;
  const xMid = (xMin + xMax) / 2;
  const yMid = (yMin + yMax) / 2;

  const toSvgX = (x: number) => cx + (x - xMid) * scale;
  const toSvgY = (y: number) => cy - (y - yMid) * scale;

  const gridStep = xSpan > 12 ? 2 : 1;
  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin / gridStep) * gridStep; x <= xMax; x += gridStep) {
    xTicks.push(x);
  }
  const yTicks: number[] = [];
  for (let y = Math.ceil(yMin / gridStep) * gridStep; y <= yMax; y += gridStep) {
    yTicks.push(y);
  }

  // Dense sampling near endpoints so ellipses/hyperbolas close cleanly
  const buildPath = (expr: string, from: number, to: number): string[] => {
    const N = 400;
    const segments: string[] = [];
    let current = '';
    for (let i = 0; i <= N; i++) {
      // Cosine spacing bunches points near both endpoints
      const t = 0.5 * (1 - Math.cos((Math.PI * i) / N));
      const x = from + (to - from) * t;
      const y = safeEvalExpr(expr, x);
      if (y === null || y < yMin - 2 || y > yMax + 2) {
        if (current) {
          segments.push(current);
          current = '';
        }
        continue;
      }
      const sx = toSvgX(x).toFixed(2);
      const sy = toSvgY(y).toFixed(2);
      current += current ? ` L ${sx} ${sy}` : `M ${sx} ${sy}`;
    }
    if (current) segments.push(current);
    return segments;
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
        {plot.title[lang]}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-w-full rounded bg-slate-50 dark:bg-slate-950"
        role="img"
        aria-label={plot.title[lang]}
      >
        {/* Grid */}
        {xTicks.map((x) => (
          <line
            key={`gx-${x}`}
            x1={toSvgX(x)}
            y1={toSvgY(yMin)}
            x2={toSvgX(x)}
            y2={toSvgY(yMax)}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth={1}
          />
        ))}
        {yTicks.map((y) => (
          <line
            key={`gy-${y}`}
            x1={toSvgX(xMin)}
            y1={toSvgY(y)}
            x2={toSvgX(xMax)}
            y2={toSvgY(y)}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth={1}
          />
        ))}

        {/* Axes */}
        {yMin <= 0 && yMax >= 0 && (
          <g>
            <line
              x1={toSvgX(xMin)}
              y1={toSvgY(0)}
              x2={toSvgX(xMax)}
              y2={toSvgY(0)}
              stroke="currentColor"
              className="text-slate-500 dark:text-slate-400"
              strokeWidth={1.4}
            />
            <text
              x={toSvgX(xMax) + 6}
              y={toSvgY(0) + 4}
              fontSize={12}
              className="fill-slate-600 dark:fill-slate-300 italic"
            >
              x
            </text>
          </g>
        )}
        {xMin <= 0 && xMax >= 0 && (
          <g>
            <line
              x1={toSvgX(0)}
              y1={toSvgY(yMin)}
              x2={toSvgX(0)}
              y2={toSvgY(yMax)}
              stroke="currentColor"
              className="text-slate-500 dark:text-slate-400"
              strokeWidth={1.4}
            />
            <text
              x={toSvgX(0) - 4}
              y={toSvgY(yMax) - 8}
              fontSize={12}
              className="fill-slate-600 dark:fill-slate-300 italic"
            >
              y
            </text>
          </g>
        )}

        {/* Tick labels */}
        {xTicks
          .filter((x) => x !== 0)
          .map((x) => (
            <text
              key={`tx-${x}`}
              x={toSvgX(x)}
              y={toSvgY(0) + 14}
              textAnchor="middle"
              fontSize={10}
              className="fill-slate-500 dark:fill-slate-400"
            >
              {x}
            </text>
          ))}
        {yTicks
          .filter((y) => y !== 0)
          .map((y) => (
            <text
              key={`ty-${y}`}
              x={toSvgX(0) - 7}
              y={toSvgY(y) + 3}
              textAnchor="end"
              fontSize={10}
              className="fill-slate-500 dark:fill-slate-400"
            >
              {y}
            </text>
          ))}

        {/* Curves */}
        {plot.curves.map((curve, ci) =>
          buildPath(curve.expr, curve.from, curve.to).map((d, si) => (
            <path
              key={`${ci}-${si}`}
              d={d}
              fill="none"
              stroke="#0284c7"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))
        )}

        {/* Points */}
        {plot.points?.map((pt, pi) => (
          <g key={pi}>
            <circle cx={toSvgX(pt.x)} cy={toSvgY(pt.y)} r={4.5} fill="#e11d48" stroke="#fff" strokeWidth={1.5} />
            {pt.label && (
              <text
                x={toSvgX(pt.x)}
                y={toSvgY(pt.y) - 9}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                className="fill-rose-700 dark:fill-rose-300"
              >
                {pt.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Custom lightweight SVG illustrations for SGK items whose textbook figures
 * are described only in words: vd1, lt1, lt3, vd3, vdung2.
 */
export const SgkIllustration: React.FC<{ itemId: string; lang: 'vi' | 'en' }> = ({ itemId, lang }) => {
  if (itemId === 'vd1') {
    // Regular hexagon ABCDEF with ellipse passing through B, C, E, F and foci A, D
    const cx = 180, cy = 110, R = 74;
    const angles = [180, 120, 60, 0, -60, -120].map((a) => (a * Math.PI) / 180);
    const pts = angles.map((a) => ({ x: cx + R * Math.cos(a), y: cy - R * Math.sin(a) }));
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    const labelOffset = [[-14, 4], [-6, -10], [6, -10], [12, 4], [6, 16], [-6, 16]];
    return (
      <svg viewBox="0 0 360 220" className="w-full max-w-sm rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">
        <ellipse cx={cx} cy={cy} rx={R * 1.15} ry={R * 0.87} fill="none" stroke="#0284c7" strokeWidth={1.8} strokeDasharray="5 4" />
        <polygon points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="#0284c714" stroke="#334155" className="dark:stroke-slate-300" strokeWidth={1.8} />
        <line x1={pts[0].x} y1={pts[0].y} x2={pts[3].x} y2={pts[3].y} stroke="#94a3b8" strokeDasharray="4 4" />
        {pts.map((p, i) => (
          <g key={labels[i]}>
            <circle cx={p.x} cy={p.y} r={i === 0 || i === 3 ? 5 : 4} fill={i === 0 || i === 3 ? '#e11d48' : '#0284c7'} />
            <text x={p.x + labelOffset[i][0]} y={p.y + labelOffset[i][1]} fontSize={12} fontWeight={600} className="fill-slate-800 dark:fill-slate-100">
              {labels[i]}
            </text>
          </g>
        ))}
        <text x={cx} y={208} textAnchor="middle" fontSize={11} className="fill-slate-500 dark:fill-slate-400">
          {lang === 'vi' ? 'Lục giác đều ABCDEF · tiêu điểm A, D' : 'Regular hexagon ABCDEF · foci A, D'}
        </text>
      </svg>
    );
  }

  if (itemId === 'lt1') {
    // Elliptical billiard table
    return (
      <svg viewBox="0 0 360 190" className="w-full max-w-sm rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">
        <ellipse cx={180} cy={92} rx={145} ry={74} fill="#04785722" stroke="#047857" strokeWidth={6} />
        <line x1={92} y1={92} x2={215} y2={20} stroke="#0284c7" strokeWidth={2} />
        <line x1={215} y1={20} x2={268} y2={92} stroke="#0284c7" strokeWidth={2} />
        <circle cx={92} cy={92} r={7} fill="#ffffff" stroke="#0f172a" strokeWidth={1.6} />
        <circle cx={268} cy={92} r={8} fill="#0f172a" />
        <circle cx={215} cy={20} r={4} fill="#d97706" />
        <text x={92} y={114} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-slate-800 dark:fill-slate-100">F₁</text>
        <text x={268} y={114} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-slate-800 dark:fill-slate-100">F₂</text>
        <text x={222} y={15} fontSize={11} fontWeight={600} className="fill-amber-700 dark:fill-amber-400">M</text>
        <text x={180} y={182} textAnchor="middle" fontSize={11} className="fill-slate-500 dark:fill-slate-400">
          {lang === 'vi' ? 'Bàn bi-a elip · MF₁ + MF₂ = 2a' : 'Elliptical billiard table · MF₁ + MF₂ = 2a'}
        </text>
      </svg>
    );
  }

  if (itemId === 'lt3') {
    // Rectangle ABCD with midpoints M (on AB), N (on CD)
    return (
      <svg viewBox="0 0 360 190" className="w-full max-w-sm rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">
        <rect x={95} y={40} width={170} height={106} fill="#0284c710" stroke="#334155" className="dark:stroke-slate-300" strokeWidth={1.8} />
        {/* Hyperbola branches visual cue */}
        <path d="M 85 26 Q 180 62 275 26" fill="none" stroke="#0284c7" strokeWidth={2} strokeDasharray="5 3" />
        <path d="M 85 160 Q 180 124 275 160" fill="none" stroke="#0284c7" strokeWidth={2} strokeDasharray="5 3" />
        <line x1={180} y1={40} x2={180} y2={146} stroke="#94a3b8" strokeDasharray="4 4" />
        <line x1={95} y1={40} x2={180} y2={146} stroke="#d97706" strokeWidth={1.4} />
        {[[95, 40, 'A', -12, -4], [265, 40, 'B', 8, -4], [265, 146, 'C', 8, 12], [95, 146, 'D', -14, 12]].map(([x, y, lbl, dx, dy]) => (
          <g key={String(lbl)}>
            <circle cx={Number(x)} cy={Number(y)} r={4} fill="#0284c7" />
            <text x={Number(x) + Number(dx)} y={Number(y) + Number(dy)} fontSize={12} fontWeight={600} className="fill-slate-800 dark:fill-slate-100">{lbl}</text>
          </g>
        ))}
        <circle cx={180} cy={40} r={5} fill="#e11d48" />
        <text x={180} y={28} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">M</text>
        <circle cx={180} cy={146} r={5} fill="#e11d48" />
        <text x={180} y={165} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">N</text>
      </svg>
    );
  }

  if (itemId === 'vd3') {
    // Two circular islands with different radii and hyperbolic boundary
    return (
      <svg viewBox="0 0 360 190" className="w-full max-w-sm rounded-lg border border-slate-200 bg-sky-50/70 dark:border-slate-700 dark:bg-slate-950">
        <circle cx={105} cy={95} r={42} fill="#86efac" stroke="#047857" strokeWidth={2} />
        <circle cx={260} cy={95} r={24} fill="#86efac" stroke="#047857" strokeWidth={2} />
        <path d="M 205 18 Q 168 95 205 172" fill="none" stroke="#0284c7" strokeWidth={2.5} />
        <circle cx={105} cy={95} r={3.5} fill="#0f172a" />
        <text x={105} y={110} textAnchor="middle" fontSize={11} fontWeight={600} fill="#064e3b">O₁ (R₁)</text>
        <circle cx={260} cy={95} r={3.5} fill="#0f172a" />
        <text x={260} y={132} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-slate-800 dark:fill-slate-200">O₂ (R₂)</text>
        <circle cx={186} cy={70} r={4} fill="#e11d48" />
        <line x1={105} y1={95} x2={186} y2={70} stroke="#e11d48" strokeDasharray="3 3" />
        <line x1={260} y1={95} x2={186} y2={70} stroke="#e11d48" strokeDasharray="3 3" />
        <text x={186} y={60} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-rose-700 dark:fill-rose-300">M</text>
        <text x={180} y={182} textAnchor="middle" fontSize={11} className="fill-slate-600 dark:fill-slate-400">
          {lang === 'vi' ? 'MO₁ − MO₂ = R₁ − R₂ (nhánh hypebol)' : 'MO₁ − MO₂ = R₁ − R₂ (hyperbola branch)'}
        </text>
      </svg>
    );
  }

  if (itemId === 'vdung2') {
    // Straight coast + shifted directrix + circular island + parabolic boundary
    return (
      <svg viewBox="0 0 360 190" className="w-full max-w-sm rounded-lg border border-slate-200 bg-sky-50/70 dark:border-slate-700 dark:bg-slate-950">
        {/* Mainland */}
        <rect x={0} y={0} width={58} height={190} fill="#fde68a" />
        <line x1={58} y1={0} x2={58} y2={190} stroke="#b45309" strokeWidth={2} />
        <line x1={30} y1={0} x2={30} y2={190} stroke="#e11d48" strokeWidth={1.8} strokeDasharray="5 4" />
        <text x={24} y={18} textAnchor="middle" fontSize={11} fontWeight={600} fill="#be123c">Δ</text>
        {/* Island */}
        <circle cx={225} cy={95} r={28} fill="#86efac" stroke="#047857" strokeWidth={2} />
        <circle cx={225} cy={95} r={3.5} fill="#0f172a" />
        <text x={225} y={111} textAnchor="middle" fontSize={11} fontWeight={600} fill="#064e3b">O</text>
        {/* Parabola equidistant from x=30 and (225,95) -> vertex at x=127.5 */}
        <path
          d={`M ${[...Array(31)].map((_, k) => {
            const y = 15 + k * 5.3;
            const dy = y - 95;
            const x = 127.5 + (dy * dy) / (2 * 195);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          }).join(' L ')}`}
          fill="none"
          stroke="#0284c7"
          strokeWidth={2.5}
        />
        <text x={210} y={180} textAnchor="middle" fontSize={11} className="fill-slate-600 dark:fill-slate-400">
          {lang === 'vi' ? 'Ranh giới thuộc parabol tiêu điểm O, đường chuẩn Δ' : 'Boundary lies on parabola (focus O, directrix Δ)'}
        </text>
      </svg>
    );
  }

  return null;
};
