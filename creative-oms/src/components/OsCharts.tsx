import React from 'react';

/* Ultra-lightweight SVG charts — zero external chart libraries */

export const OsSparkline: React.FC<{ data: number[]; color?: string; height?: number }> = ({
  data,
  color = 'var(--os-success)',
  height = 34,
}) => {
  if (!data.length) return <div style={{ height }} className="w-full opacity-20" />;
  const max = Math.max(1, ...data);
  const w = 120;
  const pts = data
    .map((v, i) => {
      const x = data.length === 1 ? w / 2 : (i / (data.length - 1)) * w;
      const y = height - 4 - (v / max) * (height - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const area = `0,${height} ${pts} ${w},${height}`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="h-auto w-full overflow-visible" preserveAspectRatio="none">
      <polygon points={area} fill={color} fillOpacity="0.12" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const OsBarSeries: React.FC<{
  items: Array<{ label: string; value: number; sub?: string }>;
  color?: string;
  height?: number;
  formatValue?: (v: number) => string;
}> = ({ items, color = 'var(--os-accent)', height = 160, formatValue = (v) => String(v) }) => {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return null;
  return (
    <div className="w-full">
      <div className="flex items-end gap-1.5" style={{ height }}>
        {items.map((it, idx) => {
          const pct = Math.max(it.value > 0 ? 6 : 1, (it.value / max) * 100);
          return (
            <div key={`${it.label}-${idx}`} className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              <div className="pointer-events-none absolute -top-7 z-10 hidden whitespace-nowrap rounded-md border border-[var(--os-border-strong)] bg-[var(--os-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--os-text)] shadow-lg group-hover:block">
                {it.label}: {formatValue(it.value)}{it.sub ? ` · ${it.sub}` : ''}
              </div>
              <div
                className="w-full rounded-t-md transition-opacity group-hover:opacity-100"
                style={{
                  height: `${pct}%`,
                  background: it.value > 0 ? color : 'var(--os-border)',
                  opacity: it.value > 0 ? 0.85 : 0.45,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between gap-1 text-[9px] font-mono text-[var(--os-text-muted)]">
        {items.length <= 14 ? (
          items.map((it, idx) => (
            <span key={`lbl-${idx}`} className="min-w-0 flex-1 truncate text-center">
              {it.label}
            </span>
          ))
        ) : (
          <>
            <span>{items[0]?.label}</span>
            <span>{items[Math.floor(items.length / 2)]?.label}</span>
            <span>{items[items.length - 1]?.label}</span>
          </>
        )}
      </div>
    </div>
  );
};

export const OsDualAreaChart: React.FC<{
  labels: string[];
  primary: number[];
  secondary: number[];
  primaryLabel: string;
  secondaryLabel: string;
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
}> = ({
  labels,
  primary,
  secondary,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#FFFFFF',
  secondaryColor = '#22C55E',
  height = 190,
}) => {
  const n = Math.max(1, labels.length);
  const w = 600;
  const padY = 14;
  const maxP = Math.max(1, ...primary);
  const maxS = Math.max(1, ...secondary);

  const toPoints = (arr: number[], maxVal: number) =>
    arr.map((v, i) => {
      const x = n === 1 ? w / 2 : (i / (n - 1)) * w;
      const y = height - padY - (v / maxVal) * (height - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

  const pPts = toPoints(primary, maxP);
  const sPts = toPoints(secondary, maxS);

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-[11px] text-[var(--os-text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: primaryColor }} />
          {primaryLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ background: secondaryColor }} />
          {secondaryLabel}
        </span>
      </div>
      <div className="relative w-full" style={{ height }}>
        <svg viewBox={`0 0 ${w} ${height}`} className="h-full w-full overflow-visible" preserveAspectRatio="none">
          {[0.25, 0.5, 0.75].map((g) => (
            <line
              key={g}
              x1="0"
              x2={w}
              y1={height * g}
              y2={height * g}
              stroke="var(--os-border)"
              strokeDasharray="3 4"
            />
          ))}
          {pPts.length > 0 && (
            <>
              <polygon points={`0,${height - padY} ${pPts.join(' ')} ${w},${height - padY}`} fill={primaryColor} fillOpacity="0.08" />
              <polyline points={pPts.join(' ')} fill="none" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
          {sPts.length > 0 && (
            <>
              <polygon points={`0,${height - padY} ${sPts.join(' ')} ${w},${height - padY}`} fill={secondaryColor} fillOpacity="0.09" />
              <polyline points={sPts.join(' ')} fill="none" stroke={secondaryColor} strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
        </svg>
      </div>
      <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--os-text-muted)]">
        <span>{labels[0] || ''}</span>
        {labels.length > 2 && <span>{labels[Math.floor(labels.length / 2)]}</span>}
        <span>{labels[labels.length - 1] || ''}</span>
      </div>
    </div>
  );
};

export const OsProgressRow: React.FC<{
  label: string;
  valueText: string;
  pct: number;
  sub?: string;
  color?: string;
}> = ({ label, valueText, pct, sub, color = 'var(--os-accent)' }) => {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate font-medium text-[var(--os-text)]">{label}</span>
        <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--os-text)]">
          {valueText}
          {sub && <span className="ms-1.5 text-[var(--os-text-muted)]">{sub}</span>}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--os-border)]">
        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${clamped}%`, background: color }} />
      </div>
    </div>
  );
};

export const OsKpiCard: React.FC<{
  label: string;
  value: string;
  sub?: string;
  delta?: number | null;
  spark?: number[];
  sparkColor?: string;
  badge?: string;
  accent?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}> = ({ label, value, sub, delta, spark, sparkColor, badge, accent = 'default' }) => {
  const accentColors: Record<string, string> = {
    default: 'var(--os-text)',
    success: 'var(--os-success)',
    warning: 'var(--os-warning)',
    danger: 'var(--os-danger)',
    info: 'var(--os-info)',
  };
  return (
    <div className="os-card os-card-hover flex flex-col justify-between rounded-2xl p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-medium text-[var(--os-text-secondary)]">{label}</span>
        {badge && (
          <span className="shrink-0 rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[var(--os-text-muted)]">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-bold tracking-tight" style={{ color: accentColors[accent] }}>
          {value}
        </span>
        {delta !== undefined && delta !== null && (
          <span
            className="font-mono text-[10px] font-semibold"
            style={{ color: delta > 0 ? 'var(--os-success)' : delta < 0 ? 'var(--os-danger)' : 'var(--os-text-muted)' }}
          >
            {delta > 0 ? `+${delta}%` : `${delta}%`}
          </span>
        )}
      </div>
      {spark && spark.length > 1 && (
        <div className="mt-2">
          <OsSparkline data={spark} color={sparkColor || (accent === 'default' ? '#FFFFFF' : accentColors[accent])} height={26} />
        </div>
      )}
      {sub && <span className="mt-1.5 text-[10px] text-[var(--os-text-muted)]">{sub}</span>}
    </div>
  );
};
