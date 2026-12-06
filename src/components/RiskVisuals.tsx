import { ShieldAlert, ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';
import type { RiskLevel, ScanRecord } from '../types/scamShield';

export function getRiskMeta(level: RiskLevel) {
  switch (level) {
    case 'CRITICAL':
      return {
        label: 'Critical Risk',
        textClass: 'text-red-600 dark:text-red-400',
        surfaceClass: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60',
        strokeColor: '#dc2626',
        barColor: 'bg-red-600 dark:bg-red-500',
        Icon: AlertOctagon,
      };
    case 'HIGH':
      return {
        label: 'High Risk',
        textClass: 'text-orange-600 dark:text-orange-400',
        surfaceClass: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900/60',
        strokeColor: '#ea580c',
        barColor: 'bg-orange-600 dark:bg-orange-500',
        Icon: ShieldAlert,
      };
    case 'MEDIUM':
      return {
        label: 'Medium Risk',
        textClass: 'text-amber-600 dark:text-amber-400',
        surfaceClass: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60',
        strokeColor: '#d97706',
        barColor: 'bg-amber-500',
        Icon: AlertTriangle,
      };
    default:
      return {
        label: 'Low Risk',
        textClass: 'text-emerald-600 dark:text-emerald-400',
        surfaceClass: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60',
        strokeColor: '#16a34a',
        barColor: 'bg-emerald-600 dark:bg-emerald-500',
        Icon: ShieldCheck,
      };
  }
}

export function RiskScoreGauge({ score, level }: { score: number; level: RiskLevel }) {
  const meta = getRiskMeta(level);
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-5">
      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 124 124" aria-hidden="true">
          <circle
            cx="62"
            cy="62"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-slate-200 dark:text-slate-800"
          />
          <circle
            cx="62"
            cy="62"
            r={radius}
            fill="none"
            stroke={meta.strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {clamped}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">/ 100</span>
        </div>
      </div>
      <div className="space-y-1.5">
        <div className={`inline-flex items-center gap-1.5 font-semibold text-sm ${meta.textClass}`}>
          <meta.Icon className="w-4 h-4 shrink-0" />
          <span>{meta.label}</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
          Scale: 0–29 Low · 30–59 Medium · 60–79 High · 80–100 Critical
        </p>
      </div>
    </div>
  );
}

export function CategoryDistributionChart({
  data,
}: {
  data: Array<{ category: string; count: number }>;
}) {
  const max = Math.max(1, ...data.map((d) => d.count));

  if (data.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
        Run scans to populate threat category distribution.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.round((item.count / max) * 100);
        return (
          <div key={item.category} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-3">
                {item.category.replace(/_/g, ' ')}
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {item.count}
              </span>
            </div>
            <div className="h-2 rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-cyan-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ActivityTrendChart({
  points,
}: {
  points: Array<{ label: string; total: number; threats: number }>;
}) {
  const width = 520;
  const height = 180;
  const padX = 28;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const maxVal = Math.max(4, ...points.map((p) => p.total));

  const getCoord = (idx: number, val: number) => {
    const x = padX + (points.length <= 1 ? innerW / 2 : (idx / (points.length - 1)) * innerW);
    const y = padY + innerH - (val / maxVal) * innerH;
    return { x, y };
  };

  const totalLine = points.map((p, i) => getCoord(i, p.total));
  const threatLine = points.map((p, i) => getCoord(i, p.threats));

  const toPolyline = (coords: Array<{ x: number; y: number }>) =>
    coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-blue-600 dark:bg-blue-400 inline-block" />
            Total Scans
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-cyan-600 dark:bg-cyan-400 inline-block" />
            High/Critical Threats
          </span>
        </div>
        <span className="font-mono tabular-nums">Max {maxVal} / period</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 overflow-visible"
        role="img"
        aria-label="Scan activity and threat trend chart"
      >
        {[0, 0.5, 1].map((step) => {
          const y = padY + innerH * step;
          return (
            <line
              key={step}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="currentColor"
              strokeDasharray="3 3"
              className="text-slate-200 dark:text-slate-800"
            />
          );
        })}

        {points.length > 1 && (
          <>
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.25"
              points={toPolyline(totalLine)}
            />
            <polyline
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2.25"
              points={toPolyline(threatLine)}
            />
          </>
        )}

        {totalLine.map((pt, i) => (
          <g key={points[i].label}>
            <circle cx={pt.x} cy={pt.y} r="3.5" fill="#2563eb" />
            <circle cx={threatLine[i].x} cy={threatLine[i].y} r="3.5" fill="#06b6d4" />
            <text
              x={pt.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
            >
              {points[i].label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function buildWeeklyTrendFromScans(scans: ScanRecord[]) {
  const days: Array<{ key: string; label: string; total: number; threats: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    days.push({ key, label, total: 0, threats: 0 });
  }

  for (const s of scans) {
    const key = s.createdAt.slice(0, 10);
    const bucket = days.find((d) => d.key === key);
    if (bucket) {
      bucket.total += 1;
      if (s.riskScore >= 60) {
        bucket.threats += 1;
      }
    }
  }
  return days;
}
