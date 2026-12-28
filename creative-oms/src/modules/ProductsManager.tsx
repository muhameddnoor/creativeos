import React, { useMemo, useState } from 'react';
import {
  Plus, Search, Edit3, Trash2, Copy, Eye, EyeOff, ArrowUp, ArrowDown,
  Upload, Download, FileCode2, X, Check, RotateCcw, Package, Tag, AlertTriangle,
  SlidersHorizontal, Image as ImageIcon, ExternalLink, Layers,
} from 'lucide-react';
import { useOms } from '../context/OmsContext';
import { CatalogProduct, ProductCategory, StorefrontConfig } from '../types/oms';

const ALL_CATEGORIES: Array<{ id: ProductCategory; en: string; ar: string }> = [
  { id: 'front-back', en: 'Front & Back', ar: 'أمام وخلف' },
  { id: 'graphic', en: 'Graphic', ar: 'جرافيك' },
  { id: 'minimal', en: 'Minimal', ar: 'مينيمال' },
  { id: 'archive', en: 'Archive', ar: 'الأرشيف' },
];

/**
 * Inside `/admin/`, relative paths like `assets/products/...` must resolve from root `/assets/...`
 * while keeping the stored path as `assets/...` so the storefront renders them cleanly too.
 */
function resolvePreviewImg(src: string | null | undefined): string {
  if (!src) return '';
  if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) return src;
  return `/${src.replace(/^\.?\//, '')}`;
}

function totalStock(p: CatalogProduct): number {
  return (p.stock.M || 0) + (p.stock.L || 0) + (p.stock.XL || 0) + (p.stock['2XL'] || 0);
}

/** Compress uploaded image to max 640x640 WebP (or JPEG fallback) so localStorage & exports stay fast. */
function compressImageFile(file: File): Promise<{ dataUrl: string; kb: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const max = 640;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > max || h > max) {
          const ratio = Math.min(max / w, max / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Canvas unavailable')); return; }
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL('image/webp', 0.8);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        }
        const kb = Math.round((dataUrl.length * 3) / 4 / 1024);
        resolve({ dataUrl, kb });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function buildExportProductsJs(products: CatalogProduct[], cfg: StorefrontConfig): string {
  const fullConfig = {
    brandName: 'CREATIVE',
    instagramHandle: '@creativestore_eg',
    instagramUrl: 'https://www.instagram.com/creativestore_eg/?hl=ar',
    followersCount: '58.6K+',
    estYear: '2022',
    ...cfg,
    currency: 'EGP',
    nextDropDate: '2027-01-05T20:00:00+02:00',
  };
  return `/* ============================================================
   CREATIVE® — Generated Store Configuration & Product Catalog
   Generated from CREATIVE® OMS Admin on ${new Date().toLocaleString()}
   ============================================================ */

window.CREATIVE_CONFIG = ${JSON.stringify(fullConfig, null, 2)};

window.CREATIVE_PRODUCTS = ${JSON.stringify(products, null, 2)};

window.CREATIVE_SIZE_CHART = [
  { size: 'M', length: '70', width: '58', heightRange: '160–170' },
  { size: 'L', length: '72', width: '60', heightRange: '170–180' },
  { size: 'XL', length: '72', width: '62', heightRange: '180–185' },
  { size: 'XXL', length: '75', width: '64', heightRange: '185–195' },
];

window.CREATIVE_REVIEWS = [
  { name: 'Youssef Tarek', cityEn: 'Cairo · Verified Drop Buyer', cityAr: 'القاهرة · مشتري موثّق', item: 'Melting Chrome', en: 'The 420 GSM weight actually surprised me. Boxy fit sits right at the waist and the back print feels heavy, not cheap vinyl.', ar: 'تقل الخامة فعلاً فاجأني، القصّة البوكسي مظبوطة جداً على الخصر والطباعة الخلفية تقيلة وممتازة مقارنة بسعر 950.' },
  { name: 'Mariam Hassan', cityEn: 'Alexandria · Verified Drop Buyer', cityAr: 'الإسكندرية · مشترية موثّقة', item: 'Self Destruction', en: 'Grabbed the 2-pack with my brother. Arrived in 2 days, packaging felt super clean and washed cold with zero fade.', ar: 'طلبت باكدج قطعتين مع أخويا، وصلوا خلال يومين بتغليف شيك جداً وبعد الغسيل البارد مفيش أي بهتان في اللون أو الطباعة.' },
  { name: 'Karim Adel', cityEn: 'New Cairo · Verified Drop Buyer', cityAr: 'التجمع الخامس · مشتري موثّق', item: 'U.S.A. Army Crest', en: 'Been following since 20k on IG — every crewneck drop keeps getting sharper. Instant cop on the next restock.', ar: 'متابعكم من وقت ما كنتوا 20k على إنستجرام — كل دروب بيتطور أكتر عن اللي قبله. مستني الدروب الجاي فوراً.' },
];

/* Auto-merge Admin local overrides (v2 schema: 27 governorates · M–2XL) */
(function () {
  try {
    var savedCfg = localStorage.getItem('cr_store_config_v2');
    if (savedCfg) {
      var parsedCfg = JSON.parse(savedCfg);
      if (parsedCfg && typeof parsedCfg === 'object') {
        window.CREATIVE_CONFIG = Object.assign({}, window.CREATIVE_CONFIG, parsedCfg);
      }
    }
    localStorage.removeItem('cr_catalog_v2');
    var savedCat = localStorage.getItem('cr_catalog_v3');
    if (savedCat) {
      var parsedCat = JSON.parse(savedCat);
      if (Array.isArray(parsedCat) && parsedCat.length > 0 && parsedCat[0].stock && '2XL' in parsedCat[0].stock) {
        window.CREATIVE_PRODUCTS = parsedCat.filter(function (p) { return p && p.active !== false; });
      }
    }
  } catch (e) {}
})();
`;
}

function downloadFile(filename: string, content: string, mime = 'text/javascript') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const ProductsManager: React.FC = () => {
  const {
    lang, products, storeConfig, notify,
    saveProduct, deleteProduct, replaceAllProducts, bulkSetPrice, saveStoreConfig, resetCatalogToDefault,
  } = useOms();
  const isAr = lang === 'ar';

  const [tab, setTab] = useState<'catalog' | 'config'>('catalog');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'live' | 'low' | 'out' | 'hidden'>('all');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkPrice, setBulkPrice] = useState(String(products[0]?.price || 950));
  const [bulkCompare, setBulkCompare] = useState('');
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add / Edit Product Modal State
  const [editing, setEditing] = useState<CatalogProduct | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);
  const [frontKb, setFrontKb] = useState<number | null>(null);
  const [backKb, setBackKb] = useState<number | null>(null);
  const [uploading, setUploading] = useState<'front' | 'back' | null>(null);

  // Inline quick price drafts
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Store Settings Draft
  const [cfgDraft, setCfgDraft] = useState<StorefrontConfig>(storeConfig);

  React.useEffect(() => {
    setCfgDraft(storeConfig);
  }, [storeConfig]);

  const stats = useMemo(() => {
    const live = products.filter((p) => p.active !== false).length;
    const low = products.filter((p) => { const c = totalStock(p); return c > 0 && c <= 6; }).length;
    const out = products.filter((p) => totalStock(p) === 0).length;
    const units = products.reduce((s, p) => s + totalStock(p), 0);
    const invValue = products.reduce((s, p) => s + totalStock(p) * p.price, 0);
    return { total: products.length, live, low, out, units, invValue };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !`${p.nameEn} ${p.nameAr} ${p.sku} ${p.id}`.toLowerCase().includes(q)) return false;
      const cnt = totalStock(p);
      if (filter === 'live') return p.active !== false && cnt > 0;
      if (filter === 'low') return cnt > 0 && cnt <= 6;
      if (filter === 'out') return cnt === 0;
      if (filter === 'hidden') return p.active === false;
      return true;
    });
  }, [products, search, filter]);

  const nextSku = () => {
    const nums = products.map((p) => Number((p.sku.match(/\d+/) || [0])[0])).filter((n) => !Number.isNaN(n));
    const max = nums.length ? Math.max(...nums) : 0;
    return `CR-${String(max + 1).padStart(2, '0')}`;
  };

  const openCreateModal = () => {
    const sku = nextSku();
    setIsNewModal(true);
    setFrontKb(null);
    setBackKb(null);
    setEditing({
      id: `crewneck-${Date.now()}`,
      sku,
      nameEn: '',
      nameAr: '',
      price: products[0]?.price || 950,
      compareAt: null,
      category: ['graphic'],
      badgeEn: 'NEW IN',
      badgeAr: 'جديد',
      badgeType: 'default',
      gsm: '420 GSM',
      fitEn: 'Boxy Oversized',
      fitAr: 'بوكسي أوفرسايز',
      printEn: 'High-Density Graphic Print',
      printAr: 'طباعة جرافيك عالية الكثافة',
      frontImg: '',
      backImg: null,
      descEn: 'Heavyweight washed-black cotton fleece crewneck with boxy drop-shoulder silhouette.',
      descAr: 'كرونيك قطن ثقيل أسود مغسول (420 GSM) بقصّة بوكسي أوفرسايز مريحة.',
      cost: 600,
      stock: { M: 5, L: 5, XL: 5, '2XL': 3 },
      featured: products.length + 1,
      isNew: true,
      active: true,
    });
  };

  const openEditModal = (p: CatalogProduct) => {
    setIsNewModal(false);
    setFrontKb(null);
    setBackKb(null);
    setEditing({ ...p, category: [...p.category], stock: { ...p.stock } });
  };

  const handleImageUpload = async (side: 'front' | 'back', file: File | undefined) => {
    if (!file || !editing) return;
    setUploading(side);
    try {
      const { dataUrl, kb } = await compressImageFile(file);
      if (side === 'front') {
        setEditing({ ...editing, frontImg: dataUrl });
        setFrontKb(kb);
      } else {
        const cats = editing.category.includes('front-back') ? editing.category : [...editing.category, 'front-back' as ProductCategory];
        setEditing({ ...editing, backImg: dataUrl, category: cats });
        setBackKb(kb);
      }
      notify(isAr ? `تم ضغط الصورة بنجاح (${kb} KB) ✓` : `Image compressed (${kb} KB) ✓`);
    } catch {
      notify(isAr ? 'تعذر قراءة الصورة — جرب صورة أخرى' : 'Could not load image file');
    } finally {
      setUploading(null);
    }
  };

  const handleModalSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.nameEn.trim() && !editing.nameAr.trim()) {
      notify(isAr ? 'اكتب اسم المنتج أولاً' : 'Enter a product name');
      return;
    }
    if (!editing.frontImg.trim()) {
      notify(isAr ? 'ارفع صورة أمامية أو ضع رابط الصورة' : 'Upload a front image or paste a URL');
      return;
    }
    const cleanNameEn = editing.nameEn.trim() || editing.nameAr.trim();
    const cleanNameAr = editing.nameAr.trim() || cleanNameEn;
    const slug = isNewModal
      ? `${cleanNameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item'}-${Math.floor(10 + Math.random() * 89)}`
      : editing.id;

    const finalCats = editing.backImg && !editing.category.includes('front-back')
      ? [...editing.category, 'front-back' as ProductCategory]
      : editing.category;

    const finalProd: CatalogProduct = {
      ...editing,
      id: slug,
      nameEn: cleanNameEn,
      nameAr: cleanNameAr,
      sku: editing.sku.trim().toUpperCase() || nextSku(),
      price: Math.max(0, Number(editing.price) || 0),
      compareAt: editing.compareAt && Number(editing.compareAt) > Number(editing.price) ? Number(editing.compareAt) : null,
      category: finalCats.length ? finalCats : ['graphic'],
      active: editing.active !== false,
    };
    await saveProduct(finalProd, isNewModal);
    setEditing(null);
  };

  const moveProduct = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= products.length) return;
    const copy = [...products];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    await replaceAllProducts(copy, 'PRODUCTS_REORDERED', `Moved ${moved.sku} to #${targetIdx + 1}`);
  };

  const duplicateProduct = async (p: CatalogProduct) => {
    const copy: CatalogProduct = {
      ...p,
      id: `${p.id}-copy-${Date.now().toString().slice(-4)}`,
      sku: nextSku(),
      nameEn: `${p.nameEn} (Copy)`,
      nameAr: `${p.nameAr} (نسخة)`,
      featured: products.length + 1,
      active: false,
    };
    await saveProduct(copy, true);
  };

  const adjustSizeStock = async (p: CatalogProduct, size: 'M' | 'L' | 'XL' | '2XL', val: number) => {
    const nextQty = Math.max(0, Math.round(val));
    const next = { ...p, stock: { ...p.stock, [size]: nextQty } };
    const total = totalStock(next);
    if (total === 0) { next.badgeEn = 'SOLD OUT'; next.badgeAr = 'نفذت الكمية'; next.badgeType = 'out'; }
    else if (p.badgeType === 'out' && total > 0) { next.badgeEn = 'IN STOCK'; next.badgeAr = 'متاح'; next.badgeType = 'default'; }
    await saveProduct(next, false);
  };

  const saveQuickPrice = async (p: CatalogProduct) => {
    const raw = priceDrafts[p.id];
    if (raw === undefined) return;
    const num = Number(raw);
    if (Number.isNaN(num) || num <= 0) {
      notify(isAr ? 'اكتب سعر صحيح' : 'Enter a valid price');
      return;
    }
    await saveProduct({ ...p, price: Math.round(num) }, false);
    setPriceDrafts((prev) => { const n = { ...prev }; delete n[p.id]; return n; });
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = async () => {
      try {
        const parsed = JSON.parse(String(rd.result));
        const list = Array.isArray(parsed) ? parsed : parsed.products;
        if (!Array.isArray(list) || !list.length) {
          notify(isAr ? 'ملف JSON غير صالح' : 'Invalid JSON catalog file');
          return;
        }
        await replaceAllProducts(list, 'CATALOG_IMPORTED', `Imported ${list.length} products from JSON`);
        if (parsed.storeConfig) await saveStoreConfig({ ...storeConfig, ...parsed.storeConfig });
      } catch {
        notify(isAr ? 'تعذر قراءة ملف JSON' : 'Could not parse JSON file');
      }
    };
    rd.readAsText(file);
  };

  const toggleCategory = (cat: ProductCategory) => {
    if (!editing) return;
    const exists = editing.category.includes(cat);
    const next = exists ? editing.category.filter((c) => c !== cat) : [...editing.category, cat];
    setEditing({ ...editing, category: next });
  };

  const fmt = (n: number) => (isAr ? `${n.toLocaleString('en-US')} ج.م` : `LE ${n.toLocaleString('en-US')}`);

  return (
    <div className="space-y-5">
      {/* Header Sync & Sub-tabs */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('catalog')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === 'catalog'
                ? 'border border-[#0b0d10] bg-[#0b0d10] text-white'
                : 'border border-slate-200 bg-slate-50 text-zinc-500 hover:text-[#0b0d10]'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            {isAr ? `المنتجات والأسعار (${products.length})` : `Products & Pricing (${products.length})`}
          </button>
          <button
            onClick={() => setTab('config')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === 'config'
                ? 'border border-[#0b0d10] bg-[#0b0d10] text-white'
                : 'border border-slate-200 bg-slate-50 text-zinc-500 hover:text-[#0b0d10]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {isAr ? 'إعدادات المتجر والشحن والباكدج' : 'Store, Bundles & Shipping'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              downloadFile('products.js', buildExportProductsJs(products, storeConfig), 'text/javascript');
              notify(isAr ? 'تم تحميل products.js — ارفعه مكان القديم على Netlify لتحديث الموقع لكل العملاء!' : 'Downloaded products.js — replace it in hosting to publish globally!');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            {isAr ? 'تحميل products.js للنشر' : 'Export products.js'}
          </button>

          <button
            onClick={() => {
              downloadFile('creative-catalog-backup.json', JSON.stringify({ products, storeConfig }, null, 2), 'application/json');
              notify(isAr ? 'تم حفظ نسخة احتياطية JSON' : 'Downloaded JSON backup');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-xs font-medium text-zinc-800 hover:border-white/25"
          >
            <Download className="h-3.5 w-3.5" />
            {isAr ? 'نسخة JSON' : 'JSON'}
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-xs font-medium text-zinc-800 hover:border-white/25">
            <Upload className="h-3.5 w-3.5" />
            {isAr ? 'استيراد' : 'Import'}
            <input type="file" accept="application/json" hidden onChange={(e) => { handleImportJson(e.target.files?.[0]); e.target.value = ''; }} />
          </label>

          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-xs font-medium text-zinc-800 hover:border-[#0b0d10]/60"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {isAr ? 'معاينة المتجر' : 'Preview Store'}
          </a>
        </div>
      </div>

      {/* Helpful live-sync explanation */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#0b0d10]/25 bg-slate-900/5 px-4 py-3 text-xs text-zinc-800 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {isAr
            ? '⚡ أي منتج تضيفه أو سعر/مخزون تعدّله بيتحفظ فوراً ويظهر مباشرة في المتجر على نفس الجهاز. ولما تخلص اضغط "تحميل products.js للنشر" وارفعه مكان الملف القديم على Netlify عشان يظهر لكل العملاء!'
            : '⚡ Every edit syncs instantly to the storefront on this browser. Click "Export products.js" when ready and replace it on Netlify/hosting to publish permanently for all visitors.'}
        </span>
      </div>

      {tab === 'catalog' ? (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { lbl: isAr ? 'إجمالي الموديلات' : 'Total Styles', val: stats.total, cls: 'text-[#0b0d10]' },
              { lbl: isAr ? 'معروضة (Live)' : 'Live Active', val: stats.live, cls: 'text-emerald-700' },
              { lbl: isAr ? 'مخزون قليل' : 'Low Stock', val: stats.low, cls: 'text-amber-700' },
              { lbl: isAr ? 'خلصت (Sold Out)' : 'Sold Out', val: stats.out, cls: 'text-rose-700' },
              { lbl: isAr ? 'إجمالي القطع' : 'Total Units', val: stats.units, cls: 'text-[#0b0d10]' },
              { lbl: isAr ? 'قيمة المخزون' : 'Inventory Value', val: fmt(stats.invValue), cls: 'text-[#0b0d10]' },
            ].map((k) => (
              <div key={k.lbl} className="rounded-2xl border border-slate-200 bg-slate-200/705 p-3.5 backdrop-blur-xl">
                <div className="text-[10px] font-medium text-zinc-500">{k.lbl}</div>
                <div className={`mt-1 font-mono text-lg font-bold ${k.cls}`}>{k.val}</div>
              </div>
            ))}
          </div>

          {/* Search, Filter, Bulk Price & Add Product Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-200/705 p-3.5 backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث باسم المنتج أو SKU...' : 'Search name or SKU...'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-xs text-[#0b0d10] placeholder-zinc-500 focus:border-[#0b0d10]/60 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', isAr ? 'الكل' : 'All'],
                    ['live', isAr ? 'متاح' : 'Live'],
                    ['low', isAr ? 'قليل' : 'Low'],
                    ['out', isAr ? 'خلصت' : 'Sold Out'],
                    ['hidden', isAr ? 'مخفي' : 'Hidden'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    onClick={() => setFilter(id)}
                    className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      filter === id
                        ? 'bg-[#0b0d10] text-white'
                        : 'border border-slate-200 bg-slate-50 text-zinc-500 hover:text-[#0b0d10]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setBulkOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-xs font-semibold text-zinc-800 hover:border-[#0b0d10]/60"
              >
                <Tag className="h-3.5 w-3.5 text-[#0b0d10]" />
                {isAr ? 'تعديل سعر الكل' : 'Bulk Price'}
              </button>

              {confirmReset ? (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-50 px-2.5 py-1.5 text-xs">
                  <span className="text-rose-800">{isAr ? 'تأكيد الاسترجاع؟' : 'Reset all?'}</span>
                  <button onClick={async () => { await resetCatalogToDefault(); setConfirmReset(false); }} className="rounded bg-rose-500 px-2 py-0.5 font-bold text-[#0b0d10]">{isAr ? 'نعم' : 'Yes'}</button>
                  <button onClick={() => setConfirmReset(false)} className="text-zinc-700">{isAr ? 'إلغاء' : 'No'}</button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmReset(true)}
                  title={isAr ? 'استرجاع الكتالوج الأصلي' : 'Reset to default catalog'}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-zinc-500 hover:text-[#0b0d10]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-zinc-800"
              >
                <Plus className="h-4 w-4" />
                {isAr ? 'إضافة منتج جديد' : 'Add Product'}
              </button>
            </div>
          </div>

          {/* Bulk Price Panel */}
          {bulkOpen && (
            <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#0b0d10]/40 bg-slate-900/5 p-4">
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-zinc-700">{isAr ? 'السعر الجديد لكل المنتجات (ج.م)' : 'New Price For All (EGP)'}</label>
                <input
                  type="number"
                  min={1}
                  value={bulkPrice}
                  onChange={(e) => setBulkPrice(e.target.value)}
                  className="w-36 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-zinc-700">{isAr ? 'السعر قبل الخصم (اختياري)' : 'Compare-At Price (optional)'}</label>
                <input
                  type="number"
                  min={0}
                  value={bulkCompare}
                  onChange={(e) => setBulkCompare(e.target.value)}
                  placeholder="e.g. 1250"
                  className="w-36 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-[#0b0d10] placeholder-zinc-600 focus:border-[#0b0d10] focus:outline-none"
                />
              </div>
              <button
                onClick={async () => {
                  const np = Number(bulkPrice);
                  if (!np || np <= 0) { notify(isAr ? 'اكتب سعر صحيح' : 'Enter a valid price'); return; }
                  const cp = bulkCompare.trim() ? Number(bulkCompare) : null;
                  await bulkSetPrice(Math.round(np), cp && cp > np ? Math.round(cp) : null);
                  setBulkOpen(false);
                }}
                className="rounded-xl bg-[#0b0d10] px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800"
              >
                {isAr ? `تطبيق على ${products.length} منتجات` : `Apply to all ${products.length}`}
              </button>
              <button onClick={() => setBulkOpen(false)} className="px-2 py-2 text-xs text-zinc-500 hover:text-[#0b0d10]">{isAr ? 'إلغاء' : 'Cancel'}</button>
            </div>
          )}

          {/* Products Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="px-3 py-3 text-start">{isAr ? 'الترتيب' : 'Order'}</th>
                    <th className="px-3 py-3 text-start">{isAr ? 'المنتج' : 'Product'}</th>
                    <th className="px-3 py-3 text-start">{isAr ? 'السعر (ج.م)' : 'Price (EGP)'}</th>
                    <th className="px-3 py-3 text-start">{isAr ? 'المخزون حسب المقاس' : 'Stock By Size'}</th>
                    <th className="px-3 py-3 text-start">{isAr ? 'الحالة' : 'Status'}</th>
                    <th className="px-3 py-3 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filtered.map((p) => {
                    const globalIdx = products.findIndex((x) => x.id === p.id);
                    const total = totalStock(p);
                    const draftPrice = priceDrafts[p.id];
                    const isHidden = p.active === false;

                    return (
                      <tr key={p.id} className={`transition hover:bg-slate-50 ${isHidden ? 'opacity-55' : ''}`}>
                        {/* Reorder */}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1">
                            <span className="w-5 font-mono text-[11px] text-zinc-500">#{globalIdx + 1}</span>
                            <div className="flex flex-col">
                              <button
                                onClick={() => moveProduct(globalIdx, -1)}
                                disabled={globalIdx <= 0}
                                className="rounded p-0.5 text-zinc-500 hover:bg-slate-200/80 hover:text-[#0b0d10] disabled:opacity-25"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => moveProduct(globalIdx, 1)}
                                disabled={globalIdx === products.length - 1}
                                className="rounded p-0.5 text-zinc-500 hover:bg-slate-200/80 hover:text-[#0b0d10] disabled:opacity-25"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </td>

                        {/* Image + Meta */}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative flex h-14 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                              {p.frontImg ? (
                                <img src={resolvePreviewImg(p.frontImg)} alt={p.nameEn} className="h-full w-full object-contain" />
                              ) : (
                                <ImageIcon className="h-5 w-5 text-zinc-600" />
                              )}
                              {p.backImg && (
                                <span className="absolute -bottom-1 -end-1 rounded bg-[#0b0d10] px-1 font-mono text-[8px] font-bold text-white">2V</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-semibold text-[#0b0d10]">{isAr ? p.nameAr : p.nameEn}</span>
                                {p.isNew && <span className="rounded-full bg-slate-900/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0b0d10]">NEW</span>}
                              </div>
                              <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                                {p.sku} · {p.gsm} · {p.category.join(', ')}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Quick Inline Price Edit */}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              value={draftPrice !== undefined ? draftPrice : p.price}
                              onChange={(e) => setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                              className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-semibold text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                            />
                            {draftPrice !== undefined && Number(draftPrice) !== p.price && (
                              <button
                                onClick={() => saveQuickPrice(p)}
                                className="rounded-lg bg-emerald-500/20 p-1 text-emerald-700 hover:bg-emerald-500/35"
                                title={isAr ? 'حفظ السعر' : 'Save price'}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          {p.compareAt && (
                            <span className="mt-0.5 block font-mono text-[10px] text-pink-400/80 line-through">{fmt(p.compareAt)}</span>
                          )}
                        </td>

                        {/* Quick Stock Steppers per Size */}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            {(['M', 'L', 'XL', '2XL'] as const).map((sz) => (
                              <div key={sz} className="flex flex-col items-center">
                                <span className="font-mono text-[9px] text-zinc-500">{sz}</span>
                                <input
                                  type="number"
                                  min={0}
                                  value={p.stock[sz]}
                                  onChange={(e) => adjustSizeStock(p, sz, Number(e.target.value))}
                                  className={`w-11 rounded-lg border bg-slate-50 py-0.5 text-center font-mono text-[11px] font-semibold focus:border-[#0b0d10] focus:outline-none ${
                                    p.stock[sz] === 0
                                      ? 'border-rose-200 text-[#d92d20]'
                                      : p.stock[sz] <= 2
                                        ? 'border-amber-200 text-amber-700'
                                        : 'border-slate-200 text-[#0b0d10]'
                                  }`}
                                />
                              </div>
                            ))}
                            <span className="ms-1 font-mono text-[10px] text-zinc-500">= {total}</span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-3 py-3">
                          {isHidden ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-600/40 bg-zinc-700/20 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                              <EyeOff className="h-3 w-3" /> {isAr ? 'مخفي' : 'Hidden'}
                            </span>
                          ) : total === 0 ? (
                            <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                              {isAr ? 'خلصت' : 'SOLD OUT'}
                            </span>
                          ) : total <= 6 ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                              <AlertTriangle className="h-2.5 w-2.5" /> {isAr ? `${total} متبقي` : `${total} left`}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              {isAr ? 'متاح' : 'LIVE'}
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => saveProduct({ ...p, active: isHidden }, false)}
                              title={isHidden ? (isAr ? 'إظهار في المتجر' : 'Show on store') : (isAr ? 'إخفاء من المتجر' : 'Hide from store')}
                              className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-zinc-700 hover:border-white/25 hover:text-[#0b0d10]"
                            >
                              {isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                            </button>
                            <button
                              onClick={() => duplicateProduct(p)}
                              title={isAr ? 'نسخ المنتج' : 'Duplicate'}
                              className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-zinc-700 hover:border-white/25 hover:text-[#0b0d10]"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => openEditModal(p)}
                              title={isAr ? 'تعديل كامل' : 'Edit'}
                              className="rounded-lg border border-[#0b0d10]/40 bg-slate-900/10 p-1.5 text-[#0b0d10] hover:bg-slate-900/15 hover:text-[#0b0d10]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            {confirmDelId === p.id ? (
                              <div className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-50 px-1.5 py-0.5">
                                <button onClick={async () => { await deleteProduct(p.id); setConfirmDelId(null); }} className="text-[10px] font-bold text-rose-800">{isAr ? 'حذف' : 'Del'}</button>
                                <button onClick={() => setConfirmDelId(null)} className="text-[10px] text-zinc-500">×</button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setConfirmDelId(p.id)}
                                title={isAr ? 'حذف' : 'Delete'}
                                className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-zinc-500 hover:border-rose-500/40 hover:bg-rose-50 hover:text-rose-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!filtered.length && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-zinc-500">
                        {isAr ? 'لا توجد منتجات مطابقة للبحث.' : 'No matching products.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* ---------- STORE SETTINGS, BUNDLES & SHIPPING TAB ---------- */
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveStoreConfig(cfgDraft);
          }}
          className="grid gap-4 lg:grid-cols-2"
        >
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-5 backdrop-blur-xl">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0b0d10]">
              <Tag className="h-4 w-4 text-[#0b0d10]" />
              {isAr ? 'الدفع والتحويلات والديبوزيت' : 'Payments & Automatic Deposit'}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'رقم واتساب (مع كود مصر 20)' : 'WhatsApp Number (w/ 20)'}</label>
                <input
                  value={cfgDraft.whatsappNumber}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, whatsappNumber: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'رقم فودافون كاش / انستاباي' : 'VF Cash / InstaPay Phone'}</label>
                <input
                  value={cfgDraft.vodafoneCashNumber}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, vodafoneCashNumber: e.target.value, instapayPhone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'لينك InstaPay الشخصي (ipn.eg/S/...)' : 'Personal InstaPay URL (ipn.eg/S/...)'}</label>
              <input
                value={cfgDraft.instapayPayUrl}
                onChange={(e) => setCfgDraft({ ...cfgDraft, instapayPayUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'نسبة الديبوزيت (0 = ملغي)' : 'Deposit Percent (0 = Disabled)'}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={Math.round(cfgDraft.depositPercent * 100)}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, depositPercent: Math.max(0, Math.min(100, Number(e.target.value))) / 100 })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'حد الشحن المجاني (ج.م)' : 'Free Shipping Threshold (EGP)'}</label>
                <input
                  type="number"
                  min={0}
                  value={cfgDraft.freeShippingThreshold}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, freeShippingThreshold: Number(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 text-xs font-bold text-[#0b0d10]">
                  <Layers className="h-3.5 w-3.5 text-[#0b0d10]" />
                  {isAr ? 'أسعار الباكدجات وحاسبة الأرباح' : 'Bundle Pack Pricing & Profit Calculator'}
                </h4>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <span>{isAr ? 'تكلفة القطعة:' : 'Unit Cost:'}</span>
                  <input
                    type="number"
                    min={0}
                    value={cfgDraft.costPerUnit ?? 600}
                    onChange={(e) => setCfgDraft({ ...cfgDraft, costPerUnit: Math.max(0, Number(e.target.value) || 0) })}
                    className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-end font-mono text-xs text-amber-800"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {([2, 3, 4] as const).map((tierN) => {
                  const tier = cfgDraft.bundleDeals[tierN] || { price: tierN === 4 ? 3200 : tierN === 3 ? 2500 : 1750, save: tierN === 4 ? 600 : tierN === 3 ? 350 : 150 };
                  const profit = tier.price - tierN * (cfgDraft.costPerUnit ?? 600);
                  return (
                    <div key={tierN} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-zinc-800">{tierN}-Pack</span>
                        <span className={`font-mono text-[10px] font-bold ${profit >= 0 ? 'text-emerald-700' : 'text-[#d92d20]'}`}>
                          {isAr ? `ربح: LE ${profit}` : `Profit: LE ${profit}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] text-zinc-500">{isAr ? 'السعر' : 'Price'}</label>
                          <input
                            type="number"
                            value={tier.price}
                            onChange={(e) => setCfgDraft({ ...cfgDraft, bundleDeals: { ...cfgDraft.bundleDeals, [tierN]: { ...tier, price: Number(e.target.value) || 0 } } })}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-[#0b0d10]"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] text-zinc-500">{isAr ? 'الخصم' : 'Save'}</label>
                          <input
                            type="number"
                            value={tier.save}
                            onChange={(e) => setCfgDraft({ ...cfgDraft, bundleDeals: { ...cfgDraft.bundleDeals, [tierN]: { ...tier, save: Number(e.target.value) || 0 } } })}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-emerald-700"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Governorates Shipping Fees */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white/90 p-5 backdrop-blur-xl">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#0b0d10]">{isAr ? 'أسعار الشحن حسب المحافظة (ج.م)' : 'Shipping Fees By Governorate (EGP)'}</h3>
              <div className="space-y-2">
                {cfgDraft.governorates.map((g, i) => (
                  <div key={g.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2">
                    <div>
                      <div className="text-xs font-medium text-[#0b0d10]">{isAr ? g.nameAr : g.nameEn}</div>
                      <div className="font-mono text-[10px] text-zinc-500">{isAr ? g.nameEn : g.nameAr}</div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      value={g.fee}
                      onChange={(e) => {
                        const next = cfgDraft.governorates.map((item, idx) => idx === i ? { ...item, fee: Math.max(0, Number(e.target.value) || 0) } : item);
                        setCfgDraft({ ...cfgDraft, governorates: next });
                      }}
                      className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-end font-mono text-xs font-bold text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#0b0d10] py-3 text-xs font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-zinc-800"
            >
              {isAr ? 'حفظ إعدادات المتجر والأسعار والشحن ✓' : 'Save Store & Shipping Settings'}
            </button>
          </div>
        </form>
      )}

      {/* ---------- ADD / EDIT PRODUCT MODAL ---------- */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-sm sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#0b0d10]">
                  {isNewModal ? (isAr ? 'إضافة منتج جديد للمتجر' : 'Add New Product') : (isAr ? `تعديل: ${editing.nameAr}` : `Edit: ${editing.nameEn}`)}
                </h3>
                <span className="font-mono text-[10px] text-zinc-500">{editing.sku} · {isAr ? 'يتزامن فوراً مع الواجهة' : 'Syncs instantly with storefront'}</span>
              </div>
              <button onClick={() => setEditing(null)} className="rounded-lg p-1.5 text-zinc-500 hover:bg-slate-200/80 hover:text-[#0b0d10]">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleModalSave} className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              {/* Image Uploads (Front + Back with Auto-Compression) */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Front Image */}
                <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-200/705 p-3.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-[#0b0d10]">{isAr ? 'الصورة الأمامية *' : 'Front Image *'}</strong>
                    {frontKb && <span className="font-mono text-[10px] text-emerald-700">{frontKb} KB ✓</span>}
                  </div>
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
                    {editing.frontImg ? (
                      <img src={resolvePreviewImg(editing.frontImg)} alt="Front preview" className="h-full w-full object-contain p-2" />
                    ) : (
                      <span className="text-[11px] text-zinc-500">{uploading === 'front' ? (isAr ? 'جاري الضغط...' : 'Compressing...') : (isAr ? 'لا توجد صورة' : 'No image yet')}</span>
                    )}
                  </div>
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#0b0d10]/50 bg-slate-900/10 py-2 font-semibold text-[#0b0d10] hover:bg-slate-900/15">
                    <Upload className="h-3.5 w-3.5" />
                    {isAr ? 'رفع صورة من جهازك' : 'Upload From Device'}
                    <input type="file" accept="image/*" hidden onChange={(e) => { handleImageUpload('front', e.target.files?.[0]); e.target.value = ''; }} />
                  </label>
                  <input
                    value={editing.frontImg.startsWith('data:') ? '' : editing.frontImg}
                    onChange={(e) => setEditing({ ...editing, frontImg: e.target.value })}
                    placeholder={editing.frontImg.startsWith('data:') ? (isAr ? 'صورة مرفوعة ومضغوطة ✓' : 'Uploaded image ready ✓') : (isAr ? 'أو الصق رابط الصورة https://...' : 'Or paste image URL / path...')}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#0b0d10] placeholder-zinc-500 focus:border-[#0b0d10] focus:outline-none"
                  />
                </div>

                {/* Back Image */}
                <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-200/705 p-3.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-[#0b0d10]">{isAr ? 'الصورة الخلفية (اختياري)' : 'Back Image (Optional)'}</strong>
                    <div className="flex items-center gap-2">
                      {backKb && <span className="font-mono text-[10px] text-emerald-700">{backKb} KB ✓</span>}
                      {editing.backImg && (
                        <button type="button" onClick={() => { setEditing({ ...editing, backImg: null }); setBackKb(null); }} className="text-[10px] text-[#d92d20] hover:underline">{isAr ? 'حذف' : 'Remove'}</button>
                      )}
                    </div>
                  </div>
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
                    {editing.backImg ? (
                      <img src={resolvePreviewImg(editing.backImg)} alt="Back preview" className="h-full w-full object-contain p-2" />
                    ) : (
                      <span className="text-[11px] text-zinc-500">{uploading === 'back' ? (isAr ? 'جاري الضغط...' : 'Compressing...') : (isAr ? 'اختياري لتبديل أمام/خلف' : 'Optional for 2-view hover')}</span>
                    )}
                  </div>
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100/80 py-2 font-semibold text-zinc-800 hover:bg-slate-200">
                    <Upload className="h-3.5 w-3.5" />
                    {isAr ? 'رفع صورة الظهر' : 'Upload Back Image'}
                    <input type="file" accept="image/*" hidden onChange={(e) => { handleImageUpload('back', e.target.files?.[0]); e.target.value = ''; }} />
                  </label>
                  <input
                    value={editing.backImg && !editing.backImg.startsWith('data:') ? editing.backImg : ''}
                    onChange={(e) => setEditing({ ...editing, backImg: e.target.value || null })}
                    placeholder={editing.backImg?.startsWith('data:') ? (isAr ? 'صورة مرفوعة ومضغوطة ✓' : 'Uploaded image ready ✓') : (isAr ? 'أو رابط صورة الظهر...' : 'Or back image URL / path...')}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#0b0d10] placeholder-zinc-500 focus:border-[#0b0d10] focus:outline-none"
                  />
                </div>
              </div>

              {/* Names & SKU */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'الاسم بالإنجليزي *' : 'Name (English) *'}</label>
                  <input required value={editing.nameEn} onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })} placeholder="Shadow Chrome Crewneck" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'الاسم بالعربي *' : 'Name (Arabic) *'}</label>
                  <input required value={editing.nameAr} onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })} placeholder="كرونيك Shadow Chrome" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">SKU *</label>
                  <input required value={editing.sku} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono uppercase text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
              </div>

              {/* Price, Compare-At, GSM */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'السعر (ج.م) *' : 'Price (EGP) *'}</label>
                  <input type="number" min={1} required value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono font-bold text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'السعر قبل الخصم (اختياري)' : 'Compare-At Price (Optional)'}</label>
                  <input type="number" min={0} value={editing.compareAt ?? ''} onChange={(e) => setEditing({ ...editing, compareAt: e.target.value ? Number(e.target.value) : null })} placeholder="1250" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-pink-300 placeholder-zinc-600 focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'وزن القماش (GSM)' : 'Fabric Weight (GSM)'}</label>
                  <input value={editing.gsm} onChange={(e) => setEditing({ ...editing, gsm: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
              </div>

              {/* Stock Per Size */}
              <div>
                <label className="mb-1.5 block text-[11px] text-zinc-500">{isAr ? 'المخزون المتاح لكل مقاس' : 'Stock Quantity By Size'}</label>
                <div className="grid grid-cols-4 gap-2.5">
                  {(['M', 'L', 'XL', '2XL'] as const).map((sz) => (
                    <div key={sz} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                      <span className="mb-1 block font-mono text-[10px] font-bold text-zinc-500">{sz}</span>
                      <input
                        type="number"
                        min={0}
                        value={editing.stock[sz]}
                        onChange={(e) => setEditing({ ...editing, stock: { ...editing.stock, [sz]: Math.max(0, Number(e.target.value) || 0) } })}
                        className="w-full rounded-lg border border-slate-200 bg-white py-1 text-center font-mono text-sm font-bold text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Categories & Flags */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] text-zinc-500">{isAr ? 'التصنيفات' : 'Categories'}</label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_CATEGORIES.map((c) => {
                      const on = editing.category.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCategory(c.id)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            on ? 'bg-[#0b0d10] text-white' : 'border border-slate-200 bg-slate-50 text-zinc-500 hover:text-[#0b0d10]'
                          }`}
                        >
                          {isAr ? c.ar : c.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-zinc-800">
                    <input type="checkbox" checked={editing.isNew} onChange={(e) => setEditing({ ...editing, isNew: e.target.checked })} className="h-4 w-4 accent-[#0b0d10]" />
                    {isAr ? 'يظهر في "وصل حديثاً" (NEW IN)' : 'Mark as NEW IN'}
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-zinc-800">
                    <input type="checkbox" checked={editing.active !== false} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="h-4 w-4 accent-emerald-500" />
                    {isAr ? 'ظاهر في المتجر للعملاء' : 'Visible on Storefront'}
                  </label>
                </div>
              </div>

              {/* Badge & Print Spec */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'شارة المنتج (EN)' : 'Badge (EN)'}</label>
                  <input value={editing.badgeEn} onChange={(e) => setEditing({ ...editing, badgeEn: e.target.value })} placeholder="LIMITED DROP" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'شارة المنتج (AR)' : 'Badge (AR)'}</label>
                  <input value={editing.badgeAr} onChange={(e) => setEditing({ ...editing, badgeAr: e.target.value })} placeholder="إصدار محدود" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'لون الشارة' : 'Badge Style'}</label>
                  <select value={editing.badgeType} onChange={(e) => setEditing({ ...editing, badgeType: e.target.value as CatalogProduct['badgeType'] })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none">
                    <option value="default">{isAr ? 'أخضر / عادي' : 'Default (Green)'}</option>
                    <option value="warn">{isAr ? 'كهرماني / كمية قليلة' : 'Warning (Amber)'}</option>
                    <option value="out">{isAr ? 'رمادي / خلصت' : 'Sold Out'}</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'مواصفات الطباعة (EN)' : 'Print Spec (EN)'}</label>
                  <input value={editing.printEn} onChange={(e) => setEditing({ ...editing, printEn: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'مواصفات الطباعة (AR)' : 'Print Spec (AR)'}</label>
                  <input value={editing.printAr} onChange={(e) => setEditing({ ...editing, printAr: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'الوصف (EN)' : 'Description (EN)'}</label>
                  <textarea rows={2} value={editing.descEn} onChange={(e) => setEditing({ ...editing, descEn: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-500">{isAr ? 'الوصف (AR)' : 'Description (AR)'}</label>
                  <textarea rows={2} value={editing.descAr} onChange={(e) => setEditing({ ...editing, descAr: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[#0b0d10] focus:border-[#0b0d10] focus:outline-none" />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
                <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:text-[#0b0d10]">
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className="rounded-xl bg-[#0b0d10] px-6 py-2 text-xs font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-zinc-800">
                  {isNewModal ? (isAr ? 'إضافة ونشر في المتجر ✓' : 'Create & Sync Product') : (isAr ? 'حفظ التعديلات ✓' : 'Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
