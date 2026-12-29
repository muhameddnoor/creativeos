import React, { useEffect, useState } from 'react';
import { Bell, Check, Code2, Copy, FlaskConical, Moon, RotateCcw, Shield, Sun, Monitor } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOms } from '../../context/OmsContext';
import { OsTheme } from '../../types/oms';
import {
  DEFAULT_OS_SETTINGS,
  OsSettings as OsSettingsType,
  resetOsTestEvents,
  saveOsSettings,
  simulateTestJourney,
} from '../../lib/creativeOs';

const TRACKER_SNIPPET = `<script src="/admin/creative-os-tracker.js" defer></script>`;

export const OsSettings: React.FC = () => {
  const { user } = useAuth();
  const {
    lang,
    theme,
    setTheme,
    osData,
    refreshOsAnalytics,
    products,
    notify,
    browserAlertsEnabled,
    setBrowserAlertsEnabled,
  } = useOms();
  const isAr = lang === 'ar';
  const isOwner = user?.role === 'OWNER';

  const [form, setForm] = useState<OsSettingsType>(osData?.settings || DEFAULT_OS_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [simBusy, setSimBusy] = useState(false);

  useEffect(() => {
    if (osData?.settings) setForm(osData.settings);
  }, [osData?.settings]);

  const handleSave = async () => {
    if (!isOwner) return;
    setSaving(true);
    const saved = await saveOsSettings(form, user?.role || 'PARTNER');
    setSaving(false);
    if (saved) {
      setForm(saved);
      await refreshOsAnalytics();
      notify(isAr ? 'تم حفظ إعدادات CREATIVE OS على السيرفر ✓' : 'Saved CREATIVE OS settings ✓');
    } else {
      notify(isAr ? 'فشل الحفظ — تأكد من صلاحية المالك (Owner)' : 'Failed — Owner permission required');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(TRACKER_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* ignore */ }
  };

  const handleSimulate = async () => {
    setSimBusy(true);
    const res = await simulateTestJourney(products);
    await refreshOsAnalytics();
    setSimBusy(false);
    notify(
      isAr
        ? `تم إرسال ${res.sent} حدث اختباري (isTest: true) ✓`
        : `Sent ${res.sent} labeled test events ✓`
    );
  };

  const handleResetTest = async () => {
    setSimBusy(true);
    const res = await resetOsTestEvents(user?.role || 'PARTNER');
    await refreshOsAnalytics();
    setSimBusy(false);
    notify(
      isAr
        ? `تم مسح بيانات الاختبار (${res.removedEvents || 0} حدث)`
        : `Cleared test events (${res.removedEvents || 0})`
    );
  };

  const themes: Array<{ id: OsTheme; ar: string; en: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dark', ar: 'داكن (افتراضي)', en: 'Dark (Default)', icon: Moon },
    { id: 'light', ar: 'فاتح', en: 'Light', icon: Sun },
    { id: 'auto', ar: 'تلقائي', en: 'Auto', icon: Monitor },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[var(--os-text)]">
          {isAr ? 'إعدادات CREATIVE OS' : 'CREATIVE OS Settings'}
        </h2>
        <p className="text-xs text-[var(--os-text-secondary)]">
          {isAr
            ? 'المظهر، صلاحيات الشخصين (المالك والشريك)، فترة الاحتفاظ بالبيانات، وربط التتبع.'
            : 'Appearance, two-person access (Owner + Partner), retention rules, and tracker snippet.'}
        </p>
      </div>

      {/* Appearance */}
      <div className="os-card space-y-3 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-[var(--os-text)]">{isAr ? 'المظهر (Theme)' : 'Appearance'}</h3>
        <div className="grid grid-cols-3 gap-2 sm:max-w-md">
          {themes.map((t) => {
            const Icon = t.icon;
            const act = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  act
                    ? 'border-[var(--os-accent)] bg-[var(--os-accent)] text-[var(--os-accent-ink)]'
                    : 'border-[var(--os-border)] bg-[var(--os-surface)] text-[var(--os-text-secondary)] hover:text-[var(--os-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {isAr ? t.ar : t.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Person Access & Server Controls */}
      <div className="os-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--os-success)]" />
            <h3 className="text-sm font-bold text-[var(--os-text)]">
              {isAr ? 'نظام الشخصين (Owner + Partner)' : 'Two-Person Access'}
            </h3>
          </div>
          <span className="rounded-md bg-[var(--os-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--os-text)]">
            {user?.role}
          </span>
        </div>

        <p className="text-xs text-[var(--os-text-secondary)]">
          {isAr
            ? 'المالك يملك التحكم الكامل بالإعدادات والأرقام المالية. الشريك يدير الطلبات والعملاء والمنتجات والمخزون والتحليلات بدون تعقيد نظام موظفين كبير.'
            : 'Owner holds full access including financial visibility. Partner handles orders, customers, products, inventory & analytics cleanly.'}
        </p>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] p-3.5 text-xs">
          <div>
            <div className="font-semibold text-[var(--os-text)]">
              {isAr ? 'إخفاء الأرقام المالية عن الشريك (محمي من السيرفر)' : 'Hide financial figures from Partner (server-enforced)'}
            </div>
            <div className="text-[11px] text-[var(--os-text-muted)]">
              {isAr ? 'يخفي الإيراد والأرباح وقيمة السلات المهجورة من استجابة الـ API نفسها.' : 'Strips revenue, profit & cart values directly on the backend API.'}
            </div>
          </div>
          <input
            type="checkbox"
            disabled={!isOwner}
            checked={form.partnerHideFinancials}
            onChange={(e) => setForm({ ...form, partnerHideFinancials: e.target.checked })}
            className="h-4 w-4 accent-white"
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--os-text-secondary)]">
              {isAr ? 'نافذة هجر السلة (دقيقة)' : 'Abandonment Window (min)'}
            </label>
            <input
              type="number"
              min={15}
              max={240}
              disabled={!isOwner}
              value={form.abandonmentMinutes}
              onChange={(e) => setForm({ ...form, abandonmentMinutes: Number(e.target.value) })}
              className="os-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--os-text-secondary)]">
              {isAr ? 'الاحتفاظ بالأحداث الخام (يوم)' : 'Raw Events Retention (days)'}
            </label>
            <input
              type="number"
              min={7}
              max={30}
              disabled={!isOwner}
              value={form.rawEventsRetentionDays}
              onChange={(e) => setForm({ ...form, rawEventsRetentionDays: Number(e.target.value) })}
              className="os-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--os-text-secondary)]">
              {isAr ? 'الاحتفاظ بالجلسات (يوم)' : 'Sessions Retention (days)'}
            </label>
            <input
              type="number"
              min={3}
              max={14}
              disabled={!isOwner}
              value={form.sessionsRetentionDays}
              onChange={(e) => setForm({ ...form, sessionsRetentionDays: Number(e.target.value) })}
              className="os-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--os-text-secondary)]">
              {isAr ? 'حد تنبيه المخزون المنخفض' : 'Low Stock Threshold'}
            </label>
            <input
              type="number"
              min={1}
              max={50}
              disabled={!isOwner}
              value={form.lowStockThreshold}
              onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) })}
              className="os-input font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--os-text-secondary)]">
            <input
              type="checkbox"
              checked={browserAlertsEnabled}
              onChange={(e) => setBrowserAlertsEnabled(e.target.checked)}
              className="h-4 w-4 accent-white"
            />
            <Bell className="h-3.5 w-3.5" />
            {isAr ? 'تفعيل إشعارات المتصفح للطلبات الجديدة' : 'Enable browser alerts for new orders'}
          </label>

          {isOwner && (
            <button onClick={handleSave} disabled={saving} className="os-btn-primary rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50">
              {saving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : (isAr ? 'حفظ الإعدادات' : 'Save Settings')}
            </button>
          )}
        </div>
      </div>

      {/* Storefront Tracker Snippet */}
      <div className="os-card space-y-3 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-[var(--os-success)]" />
            <h3 className="text-sm font-bold text-[var(--os-text)]">
              {isAr ? 'سكربت التتبع المباشر لمتجر العملاء' : 'Live Storefront Tracker'}
            </h3>
          </div>
          <span className="rounded-md bg-[var(--os-success)]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--os-success)]">
            {isAr ? 'متصل ✓' : 'CONNECTED ✓'}
          </span>
        </div>
        <p className="text-xs text-[var(--os-text-secondary)]">
          {isAr
            ? 'السكربت مربوط الآن بمتجر العملاء دون أي تعديل على تصميم أو منطق المتجر، ويسجّل الزوار والطلبات وعمليات التتبع لحظياً:'
            : 'Connected to the customer storefront without altering storefront design or logic. Tracks visitors, orders, and tracking lookups in real time:'}
        </p>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--os-border)] bg-[var(--os-surface)] px-3.5 py-2.5 font-mono text-xs text-[var(--os-text)]">
          <code className="overflow-x-auto">{TRACKER_SNIPPET}</code>
          <button onClick={handleCopy} className="os-btn-ghost shrink-0 rounded-lg p-1.5" title="Copy">
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--os-success)]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Safe Test Simulator */}
      <div className="os-card space-y-3 rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-[var(--os-warning)]" />
          <h3 className="text-sm font-bold text-[var(--os-text)]">
            {isAr ? 'اختبار رحلة العميل (بيانات اختبارية معزولة)' : 'Safe Journey Simulator (Labeled Test Data)'}
          </h3>
        </div>
        <p className="text-xs text-[var(--os-text-secondary)]">
          {isAr
            ? 'يرسل 4 جلسات اختبارية (شراء مكتمل + طلب مكرر للتحقق من الـ deduplication + سلة مهجورة + Checkout مهجور + مقاس نافد) ويمكنك مسحها بنقرة واحدة.'
            : 'Sends 4 labeled test journeys (completed + duplicate orderId, abandoned cart, checkout drop, OOS attempt). Clean reset removes only isTest rows.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleSimulate} disabled={simBusy} className="os-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50">
            <FlaskConical className="h-3.5 w-3.5 text-[var(--os-warning)]" />
            {isAr ? 'تشغيل رحلة اختبارية' : 'Run Test Journey'}
          </button>
          {isOwner && (
            <button onClick={handleResetTest} disabled={simBusy} className="os-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--os-danger)] disabled:opacity-50">
              <RotateCcw className="h-3.5 w-3.5" />
              {isAr ? 'مسح بيانات الاختبار' : 'Reset Test Data'}
            </button>
          )}
        </div>
        <div className="font-mono text-[10px] text-[var(--os-text-muted)]">
          {isAr
            ? `المحفوظ حالياً على السيرفر: ${osData?.rawEventCount || 0} حدث خام · ${osData?.storedSessionCount || 0} جلسة`
            : `Currently stored: ${osData?.rawEventCount || 0} raw events · ${osData?.storedSessionCount || 0} sessions`}
        </div>
      </div>
    </div>
  );
};
