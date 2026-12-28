import React from 'react';
import { Calendar, RefreshCw } from 'lucide-react';
import { DatePreset, buildPresetRange } from '../lib/creativeOs';
import { useOms } from '../context/OmsContext';

export const DateRangeBar: React.FC<{ onRefresh?: () => void; refreshing?: boolean }> = ({ onRefresh, refreshing }) => {
  const { lang, dateRange, setDateRange, osData } = useOms();
  const isAr = lang === 'ar';

  const presets: Array<{ id: DatePreset; ar: string; en: string }> = [
    { id: 'today', ar: 'اليوم', en: 'Today' },
    { id: 'yesterday', ar: 'أمس', en: 'Yesterday' },
    { id: '7d', ar: '7 أيام', en: '7D' },
    { id: '30d', ar: '30 يوم', en: '30D' },
    { id: 'custom', ar: 'مخصص', en: 'Custom' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--os-border)] bg-[var(--os-sidebar)] p-1">
        {presets.map((p) => {
          const act = dateRange.preset === p.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                if (p.id === 'custom') setDateRange({ ...dateRange, preset: 'custom' });
                else setDateRange(buildPresetRange(p.id));
              }}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                act
                  ? 'bg-[var(--os-accent)] text-[var(--os-accent-ink)]'
                  : 'text-[var(--os-text-secondary)] hover:bg-[var(--os-surface)] hover:text-[var(--os-text)]'
              }`}
            >
              {isAr ? p.ar : p.en}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {dateRange.preset === 'custom' && (
          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--os-border)] bg-[var(--os-sidebar)] px-2 py-1 text-[11px]">
            <Calendar className="h-3.5 w-3.5 text-[var(--os-text-muted)]" />
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange(buildPresetRange('custom', e.target.value, dateRange.to))}
              className="bg-transparent font-mono text-[11px] text-[var(--os-text)] outline-none"
            />
            <span className="text-[var(--os-text-muted)]">→</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange(buildPresetRange('custom', dateRange.from, e.target.value))}
              className="bg-transparent font-mono text-[11px] text-[var(--os-text)] outline-none"
            />
          </div>
        )}

        {osData?.range && (
          <span className="hidden font-mono text-[10px] text-[var(--os-text-muted)] sm:inline">
            {isAr ? 'مقارنة بـ' : 'vs'} {osData.range.prevFrom}
            {osData.range.prevFrom !== osData.range.prevTo ? ` → ${osData.range.prevTo}` : ''}
          </span>
        )}

        {onRefresh && (
          <button
            onClick={onRefresh}
            className="os-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {isAr ? 'تحديث' : 'Refresh'}
          </button>
        )}
      </div>
    </div>
  );
};
