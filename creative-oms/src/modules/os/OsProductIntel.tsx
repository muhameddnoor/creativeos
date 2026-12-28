import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, Minus, Plus, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useOms } from '../../context/OmsContext';
import { CatalogProduct } from '../../types/oms';
import { DateRangeBar } from '../../components/DateRangeBar';
import {
  DEMAND_SCORE_FORMULA,
  EnrichedProductMetric,
  buildEnrichedProducts,
  fmtLE,
  isOrderCompleted,
  ordersInDateRange,
} from '../../lib/creativeOs';
import { ProductsManager } from '../ProductsManager';

type RankKey =
  | 'demand'
  | 'views'
  | 'atc'
  | 'orders'
  | 'revenue'
  | 'profit'
  | 'cvr'
  | 'abandon'
  | 'lowest';

const RANK_TABS: Array<{ id: RankKey; ar: string; en: string }> = [
  { id: 'demand', ar: 'مؤشر الطلب', en: 'Demand Score' },
  { id: 'views', ar: 'الأكثر مشاهدة', en: 'Most Viewed' },
  { id: 'atc', ar: 'الأكثر إضافة', en: 'Most ATC' },
  { id: 'orders', ar: 'الأكثر مبيعاً', en: 'Best Selling' },
  { id: 'revenue', ar: 'أعلى إيراد', en: 'Top Revenue' },
  { id: 'profit', ar: 'أعلى ربح', en: 'Top Profit' },
  { id: 'cvr', ar: 'أعلى تحويل', en: 'Top CVR' },
  { id: 'abandon', ar: 'أعلى هجر', en: 'Highest Abandon' },
  { id: 'lowest', ar: 'الأقل أداءً', en: 'Lowest' },
];

export const OsProductIntel: React.FC = () => {
  const { lang, products, saveProduct, orders, storeConfig, osData, osLoading, refreshOsAnalytics, dateRange, canSeeFinancials } = useOms();
  const isAr = lang === 'ar';
  const finHidden = !canSeeFinancials || Boolean(osData?.financialsHidden);

  const [mode, setMode] = useState<'intel' | 'editor'>('intel');
  const [rank, setRank] = useState<RankKey>('demand');
  const [q, setQ] = useState('');
  const [detailId, setDetailId] = useState<string | null>(null);

  const completed = useMemo(() => ordersInDateRange(orders, dateRange.from, dateRange.to).filter(isOrderCompleted), [orders, dateRange]);

  const enriched = useMemo(
    () => buildEnrichedProducts(products, completed, osData?.current?.products || [], storeConfig.costPerUnit),
    [products, completed, osData?.current?.products, storeConfig.costPerUnit]
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = enriched.filter((r) => {
      if (!query) return true;
      return r.product.nameEn.toLowerCase().includes(query) || r.product.nameAr.toLowerCase().includes(query) || r.product.sku.toLowerCase().includes(query);
    });
    const sorted = [...list];
    switch (rank) {
      case 'views': sorted.sort((a, b) => b.uniqueViewers - a.uniqueViewers); break;
      case 'atc': sorted.sort((a, b) => b.uniqueAddSessions - a.uniqueAddSessions); break;
      case 'orders': sorted.sort((a, b) => b.unitsSold - a.unitsSold); break;
      case 'revenue': sorted.sort((a, b) => b.revenue - a.revenue); break;
      case 'profit': sorted.sort((a, b) => b.estProfit - a.estProfit); break;
      case 'cvr': sorted.sort((a, b) => b.convRate - a.convRate); break;
      case 'abandon': sorted.sort((a, b) => b.abandonmentRate - a.abandonmentRate); break;
      case 'lowest': sorted.sort((a, b) => a.unitsSold - b.unitsSold || a.uniqueViewers - b.uniqueViewers); break;
      default: sorted.sort((a, b) => (b.demandScore ?? -1) - (a.demandScore ?? -1) || b.unitsSold - a.unitsSold);
    }
    return sorted;
  }, [enriched, rank, q]);

  const opportunities = useMemo(() => enriched.filter((r) => r.highInterestLowPurchase), [enriched]);
  const selectedRow: EnrichedProductMetric | undefined = enriched.find((r) => r.product.id === detailId);

  const adjustSizeStock = async (p: CatalogProduct, size: 'M' | 'L' | 'XL' | '2XL', delta: number) => {
    const nextVal = Math.max(0, (p.stock[size] || 0) + delta);
    await saveProduct({ ...p, stock: { ...p.stock, [size]: nextVal } });
  };

  const toggleActive = async (p: CatalogProduct) => {
    await saveProduct({ ...p, active: p.active === false ? true : false });
  };

  if (mode === 'editor') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'إدارة المنتجات والصور والكتالوج الكامل' : 'Full Product & Media Manager'}
          </h2>
          <button onClick={() => setMode('intel')} className="os-btn-ghost rounded-xl px-3.5 py-2 text-xs font-semibold">
            {isAr ? '← العودة لتحليلات المنتجات' : '← Back to Analytics'}
          </button>
        </div>
        <div className="os-legacy-scope">
          <ProductsManager />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--os-text)]">
            {isAr ? 'أداء المنتجات والمخزون السريع' : 'Product Intelligence & Inventory'}
          </h2>
          <p className="text-xs text-[var(--os-text-secondary)]">
            {isAr
              ? 'ترتيب ذكي + تعديل السعر والمخزون فوراً بدون تعقيد. معادلة مؤشر الطلب شفافة بالأسفل.'
              : 'Smart rankings with inline stock & price controls. Normalized demand formula visible below.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setMode('editor')}
            className="os-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {isAr ? 'إدارة الصور / إضافة منتج' : 'Add / Edit Images'}
          </button>
        </div>
      </div>

      <DateRangeBar onRefresh={refreshOsAnalytics} refreshing={osLoading} />

      {/* Formula Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--os-border)] bg-[var(--os-sidebar)] px-4 py-2.5 text-[11px]">
        <span className="inline-flex items-center gap-2 text-[var(--os-text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--os-info)]" />
          <strong className="text-[var(--os-text)]">{isAr ? 'معادلة مؤشر الطلب:' : 'Demand Score Formula:'}</strong>
          <span className="font-mono text-[10px]">{DEMAND_SCORE_FORMULA}</span>
        </span>
        <span className="font-mono text-[10px] text-[var(--os-text-muted)]">
          {isAr ? 'الحد الأدنى للعرض: ≥ 5 إشارات تفاعل' : 'Min-traffic guard: ≥ 5 signals'}
        </span>
      </div>

      {/* High Interest / Low Purchase Opportunities */}
      {opportunities.length > 0 && (
        <div className="os-card rounded-2xl border-[var(--os-warning)]/25 p-4">
          <div className="mb-2 text-xs font-bold text-[var(--os-warning)]">
            {isAr ? `فرص تحسين (${opportunities.length}): اهتمام عالي ومبيعات منخفضة` : `Opportunities (${opportunities.length}): High interest, low purchases`}
          </div>
          <div className="flex flex-wrap gap-2">
            {opportunities.slice(0, 6).map((o) => (
              <button
                key={o.product.id}
                onClick={() => setDetailId(o.product.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--os-text)] hover:border-[var(--os-warning)]"
              >
                {o.product.nameEn}
                <span className="font-mono text-[10px] text-[var(--os-text-muted)]">
                  {o.uniqueViewers}v · {o.uniqueAddSessions}atc · {o.convRate}%
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search & Rank Tabs */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--os-border)] bg-[var(--os-sidebar)] p-1">
          {RANK_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setRank(t.id)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                rank === t.id
                  ? 'bg-[var(--os-accent)] text-[var(--os-accent-ink)]'
                  : 'text-[var(--os-text-secondary)] hover:bg-[var(--os-surface)] hover:text-[var(--os-text)]'
              }`}
            >
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--os-text-muted)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isAr ? 'بحث باسم المنتج أو SKU...' : 'Search product or SKU...'}
            className="os-input ps-8"
          />
        </div>
      </div>

      {/* Responsive Product Intelligence Table */}
      <div className="os-card overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[820px] text-start text-xs">
          <thead>
            <tr className="border-b border-[var(--os-border)] text-[10px] uppercase tracking-wider text-[var(--os-text-muted)]">
              <th className="p-3 text-start">{isAr ? 'المنتج' : 'Product'}</th>
              <th className="p-3 text-end">{isAr ? 'السعر' : 'Price'}</th>
              <th className="p-3 text-end">{isAr ? 'المخزون' : 'Stock'}</th>
              <th className="p-3 text-end">{isAr ? 'مشاهدات' : 'Viewers'}</th>
              <th className="p-3 text-end">{isAr ? 'إضافة للسلة' : 'ATC'}</th>
              <th className="p-3 text-end">{isAr ? 'مبيعات' : 'Units'}</th>
              <th className="p-3 text-end">{isAr ? 'الإيراد' : 'Revenue'}</th>
              <th className="p-3 text-end">{isAr ? 'التحويل' : 'CVR'}</th>
              <th className="p-3 text-end">{isAr ? 'مؤشر الطلب' : 'Score'}</th>
              <th className="p-3 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--os-border)]">
            {filtered.map((r) => {
              const isHidden = r.product.active === false;
              const imgSrc = r.product.frontImg?.startsWith('/') ? r.product.frontImg : `/${r.product.frontImg}`;
              return (
                <tr key={r.product.id} className="transition hover:bg-[var(--os-card-strong)]">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={imgSrc} alt={r.product.nameEn} className="h-10 w-10 rounded-lg border border-[var(--os-border)] object-cover" loading="lazy" />
                      <div className="min-w-0">
                        <div className={`truncate font-semibold ${isHidden ? 'text-[var(--os-text-muted)] line-through' : 'text-[var(--os-text)]'}`}>
                          {r.product.nameEn}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--os-text-muted)]">
                          {r.product.sku} · {isAr ? 'الأكثر مقاساً:' : 'Top:'} {r.topSize}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-end font-mono font-semibold text-[var(--os-text)]">LE {r.product.price}</td>
                  <td className="p-3 text-end">
                    <span
                      className="font-mono font-bold"
                      style={{
                        color: r.stockTotal === 0 ? 'var(--os-danger)' : r.stockTotal <= 6 ? 'var(--os-warning)' : 'var(--os-success)',
                      }}
                    >
                      {r.stockTotal}
                    </span>
                  </td>
                  <td className="p-3 text-end font-mono text-[var(--os-text-secondary)]">{r.uniqueViewers}</td>
                  <td className="p-3 text-end font-mono text-[var(--os-text-secondary)]">{r.uniqueAddSessions}</td>
                  <td className="p-3 text-end font-mono font-bold text-[var(--os-text)]">{r.unitsSold}</td>
                  <td className="p-3 text-end font-mono text-[var(--os-text)]">{fmtLE(r.revenue, finHidden)}</td>
                  <td className="p-3 text-end font-mono text-[var(--os-info)]">{r.uniqueViewers > 0 ? `${r.convRate}%` : '—'}</td>
                  <td className="p-3 text-end">
                    {r.demandScore === null ? (
                      <span className="font-mono text-[10px] text-[var(--os-text-muted)]">{isAr ? 'بيانات قليلة' : 'Low data'}</span>
                    ) : (
                      <span className="rounded-md bg-[var(--os-surface)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--os-text)]">
                        {r.demandScore}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => toggleActive(r.product)}
                        title={isHidden ? 'Show product' : 'Hide product'}
                        className="os-btn-ghost rounded-lg p-1.5"
                      >
                        {isHidden ? <EyeOff className="h-3.5 w-3.5 text-[var(--os-text-muted)]" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        onClick={() => setDetailId(r.product.id)}
                        className="os-btn-ghost inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold"
                      >
                        {isAr ? 'تفاصيل' : 'Manage'}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Combined Management + Analytics Slide-over Drawer */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm" onClick={() => setDetailId(null)}>
          <div
            className="flex h-full w-full max-w-md flex-col border-s border-[var(--os-border-strong)] bg-[var(--os-sidebar)] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--os-border)] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedRow.product.frontImg?.startsWith('/') ? selectedRow.product.frontImg : `/${selectedRow.product.frontImg}`}
                  alt={selectedRow.product.nameEn}
                  className="h-14 w-14 rounded-xl border border-[var(--os-border)] object-cover"
                />
                <div>
                  <h3 className="text-sm font-bold text-[var(--os-text)]">{selectedRow.product.nameEn}</h3>
                  <div className="font-mono text-[10px] text-[var(--os-text-muted)]">{selectedRow.product.sku}</div>
                </div>
              </div>
              <button onClick={() => setDetailId(null)} className="os-btn-ghost rounded-lg p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto py-4">
              {/* Quick Price Editor */}
              <div className="os-surface space-y-2 rounded-2xl p-4">
                <label className="block text-[11px] font-semibold text-[var(--os-text-secondary)]">
                  {isAr ? 'السعر الحالي (ج.م)' : 'Current Price (LE)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={selectedRow.product.price}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val > 0 && val !== selectedRow.product.price) {
                        saveProduct({ ...selectedRow.product, price: val });
                      }
                    }}
                    className="os-input font-mono font-bold"
                  />
                </div>
              </div>

              {/* Quick +/- Stock Adjuster */}
              <div className="os-surface space-y-2.5 rounded-2xl p-4">
                <div className="text-[11px] font-semibold text-[var(--os-text-secondary)]">
                  {isAr ? 'تعديل سريع للمخزون حسب المقاس' : 'Quick Stock Adjuster by Size'}
                </div>
                {(['M', 'L', 'XL', '2XL'] as const).map((sz) => (
                  <div key={sz} className="flex items-center justify-between rounded-xl border border-[var(--os-border)] bg-[var(--os-sidebar)] px-3 py-2">
                    <span className="font-mono text-xs font-bold text-[var(--os-text)]">{sz === '2XL' ? 'XXL' : sz}</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => adjustSizeStock(selectedRow.product, sz, -1)} className="os-btn-ghost rounded-lg p-1">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-bold text-[var(--os-text)]">
                        {selectedRow.product.stock[sz] || 0}
                      </span>
                      <button onClick={() => adjustSizeStock(selectedRow.product, sz, 1)} className="os-btn-ghost rounded-lg p-1">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Analytics Snapshot */}
              <div className="os-surface grid grid-cols-2 gap-3 rounded-2xl p-4 text-xs">
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'مشاهدات فريدة' : 'Unique Viewers'}</div>
                  <div className="font-mono text-base font-bold text-[var(--os-text)]">{selectedRow.uniqueViewers}</div>
                </div>
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'إضافة للسلة' : 'ATC Sessions'}</div>
                  <div className="font-mono text-base font-bold text-[var(--os-text)]">{selectedRow.uniqueAddSessions}</div>
                </div>
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'القطع المباعة' : 'Units Sold'}</div>
                  <div className="font-mono text-base font-bold text-[var(--os-success)]">{selectedRow.unitsSold}</div>
                </div>
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'الإيراد' : 'Revenue'}</div>
                  <div className="font-mono text-base font-bold text-[var(--os-text)]">{fmtLE(selectedRow.revenue, finHidden)}</div>
                </div>
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'صافي الربح التقديري' : 'Est. Profit'}</div>
                  <div className="font-mono text-base font-bold text-[var(--os-success)]">{fmtLE(selectedRow.estProfit, finHidden)}</div>
                </div>
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'معدل الهجر' : 'Abandonment'}</div>
                  <div className="font-mono text-base font-bold text-[var(--os-warning)]">{selectedRow.uniqueAddSessions ? `${selectedRow.abandonmentRate}%` : '—'}</div>
                </div>
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'المقاس الأكثر طلباً' : 'Top Size'}</div>
                  <div className="font-mono font-bold text-[var(--os-text)]">{selectedRow.topSize}</div>
                </div>
                <div>
                  <div className="text-[var(--os-text-muted)]">{isAr ? 'أكثر مصدر' : 'Top Source'}</div>
                  <div className="font-mono font-bold capitalize text-[var(--os-text)]">{selectedRow.topSource}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
