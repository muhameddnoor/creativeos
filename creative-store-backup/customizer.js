/* ============================================================
   CREATIVE® — Direct-Manipulation Custom Crewneck Studio
   Drag · Corner Resize · Top Rotate · Safe-Zone · Magnetic Snap
   Live Color Tint · Text Fonts/Curve/Outline · 1-Click BG Remove
   Built-in Streetwear Stickers · Freehand Draw · Undo/Redo
   Real PNG Composite Export + Cart Re-Edit Support
   ============================================================ */

(() => {
  const canvas = document.getElementById('studioCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 900, H = 900;

  // Print Safe Zone (chest / upper back area inside boxy crewneck)
  const SAFE = {
    front: { x: 268, y: 242, w: 364, h: 420 },
    back:  { x: 262, y: 215, w: 376, h: 455 },
  };

  const COLORS = [
    { id: 'washed-black', name: 'Washed Black', hex: '#26272b', raw: true },
    { id: 'jet-black',    name: 'Jet Black',    hex: '#121316' },
    { id: 'charcoal',     name: 'Steel Grey',   hex: '#575b66' },
    { id: 'bone',         name: 'Bone Cream',   hex: '#dcd6cb' },
    { id: 'navy',         name: 'Midnight Navy',hex: '#1e273d' },
    { id: 'burgundy',     name: 'Oxblood',      hex: '#4f1e26' },
    { id: 'olive',        name: 'Washed Olive', hex: '#384032' },
  ];

  const FONTS = [
    { name: 'Archivo', css: "'Archivo Black', sans-serif" },
    { name: 'Oswald',  css: "'Oswald', sans-serif" },
    { name: 'Mono',    css: "'JetBrains Mono', monospace" },
    { name: 'Serif',   css: "'Playfair Display', serif" },
    { name: 'Inter',   css: "'Inter', sans-serif" },
    { name: 'عربي',    css: "'IBM Plex Sans Arabic', sans-serif" },
  ];

  const BRUSH_COLORS = ['#ffffff', '#0b0b0e', '#d6d9e4', '#e55353', '#6fd396', '#f2c94c', '#6c9ef8'];

  // Built-in SVG streetwear graphics (crisp vector data URIs — instant, zero broken links!)
  const STICKERS = [
    { id: 'star', label: 'Star', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path fill="#fff" d="M100 8l18 68 68 24-68 24-18 68-18-68-68-24 68-24z"/></svg>` },
    { id: 'creative', label: 'Brand', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 90"><rect x="4" y="4" width="352" height="82" rx="8" fill="none" stroke="#fff" stroke-width="5"/><text x="180" y="59" font-family="Arial Black,sans-serif" font-size="44" font-weight="900" fill="#fff" text-anchor="middle" letter-spacing="4">CREATIVE*</text></svg>` },
    { id: 'flame', label: 'Flame', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path fill="#fff" d="M104 12c4 38-34 52-34 92 0 18 12 34 30 34 22 0 36-20 34-42-10 10-18 12-18 12s12-26-12-96zm12 62c22 20 36 42 36 66 0 32-24 52-52 52s-54-22-54-56c0-28 18-50 38-68-4 22 6 38 18 46-4-16 0-28 14-40z"/></svg>` },
    { id: 'bolt', label: 'Bolt', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path fill="#fff" d="M118 10L42 110h54l-14 80 76-102h-54z"/></svg>` },
    { id: 'crosshair', label: 'Target', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="64" fill="none" stroke="#fff" stroke-width="8"/><circle cx="100" cy="100" r="22" fill="none" stroke="#fff" stroke-width="6"/><path stroke="#fff" stroke-width="7" d="M100 10v44M100 146v44M10 100h44M146 100h44"/></svg>` },
    { id: 'est22', label: 'EST.22', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><circle cx="120" cy="120" r="102" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="14 8"/><text x="120" y="106" font-family="monospace" font-size="22" fill="#fff" text-anchor="middle" letter-spacing="4">CREATIVE®</text><text x="120" y="148" font-family="Arial Black,sans-serif" font-size="42" fill="#fff" text-anchor="middle">EST.22</text></svg>` },
    { id: 'globe', label: 'Globe', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="7"><circle cx="100" cy="100" r="78"/><ellipse cx="100" cy="100" rx="34" ry="78"/><path d="M24 75h152M24 125h152M22 100h156"/></svg>` },
    { id: 'barcode', label: 'Code', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 110"><g fill="#fff"><rect x="10" y="8" width="8" height="72"/><rect x="24" y="8" width="4" height="72"/><rect x="36" y="8" width="12" height="72"/><rect x="56" y="8" width="4" height="72"/><rect x="68" y="8" width="8" height="72"/><rect x="86" y="8" width="14" height="72"/><rect x="110" y="8" width="6" height="72"/><rect x="124" y="8" width="4" height="72"/><rect x="138" y="8" width="12" height="72"/><rect x="160" y="8" width="6" height="72"/><rect x="174" y="8" width="10" height="72"/><rect x="192" y="8" width="4" height="72"/><rect x="206" y="8" width="12" height="72"/><rect x="228" y="8" width="8" height="72"/><rect x="242" y="8" width="6" height="72"/></g><text x="130" y="101" font-family="monospace" font-size="16" fill="#fff" text-anchor="middle" letter-spacing="5">0102-CR-2026</text></svg>` },
    { id: 'tribal', label: 'Tribal', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><path fill="#fff" d="M110 10c10 42 40 62 96 76-48 16-66 44-76 124-10-80-28-108-76-124 56-14 86-34 96-76z"/></svg>` },
  ];

  // Studio State
  const st = {
    side: 'front',
    colorId: 'washed-black',
    size: 'M',
    zoom: 1,
    showGuide: true,
    drawMode: false,
    brushColor: '#ffffff',
    brushSize: 6,
    eraser: false,
    selectedId: null,
    selectedFont: FONTS[0].css,
    editingCartIdx: -1,
    designCount: 1,
    layers: { front: [], back: [] },
    drawings: { front: null, back: null }, // offscreen canvases
    history: [],
    snap: { x: false, y: false },
  };

  // Lazy-load front/back raw & tint mockups + extra display fonts ONLY when Customize opens!
  const imgs = {};
  let studioAssetsLoaded = false;
  const loadImg = (key, src) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { imgs[key] = im; render(); res(im); };
    im.onerror = () => res(null);
    im.src = src;
  });
  function ensureStudioAssets() {
    if (studioAssetsLoaded) return;
    studioAssetsLoaded = true;
    if (!document.getElementById('studio-fonts')) {
      const fl = document.createElement('link');
      fl.id = 'studio-fonts'; fl.rel = 'stylesheet';
      fl.href = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Oswald:wght@600;700&family=Playfair+Display:ital,wght@0,700;1,700&display=swap';
      document.head.appendChild(fl);
    }
    loadImg('front-raw', 'assets/brand/blank-front.webp');
    loadImg('back-raw', 'assets/brand/blank-back.webp');
    loadImg('front-tint', 'assets/brand/blank-front-tint.webp');
    loadImg('back-tint', 'assets/brand/blank-back-tint.webp');
  }

  const initDrawCanvas = (side) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    st.drawings[side] = c;
  };
  initDrawCanvas('front');
  initDrawCanvas('back');

  const uid = () => 'ly_' + Math.random().toString(36).slice(2, 9);
  const currentLayers = () => st.layers[st.side];
  const selectedLayer = () => currentLayers().find((l) => l.id === st.selectedId) || null;
  const activeColor = () => COLORS.find((c) => c.id === st.colorId) || COLORS[0];

  function pushHistory() {
    const snap = {
      side: st.side,
      layers: {
        front: st.layers.front.map((l) => ({ ...l })),
        back: st.layers.back.map((l) => ({ ...l })),
      },
      frontDraw: st.drawings.front.toDataURL(),
      backDraw: st.drawings.back.toDataURL(),
    };
    st.history.push(snap);
    if (st.history.length > 20) st.history.shift();
  }

  function undo() {
    const prev = st.history.pop();
    if (!prev) { window.CREATIVE_APP?.toast('Nothing to undo'); return; }
    st.layers = prev.layers;
    ['front', 'back'].forEach((s) => {
      const im = new Image();
      im.onload = () => {
        const dctx = st.drawings[s].getContext('2d');
        dctx.clearRect(0, 0, W, H);
        dctx.drawImage(im, 0, 0);
        render();
      };
      im.src = s === 'front' ? prev.frontDraw : prev.backDraw;
    });
    st.selectedId = null;
    renderLayersList();
    render();
  }

  // ---------- Garment Mockup with Photorealistic Color Tinting ----------
  const tintCanvas = document.createElement('canvas');
  tintCanvas.width = W; tintCanvas.height = H;

  function drawGarment(targetCtx, side, colorObj) {
    if (colorObj.raw) {
      const raw = imgs[`${side}-raw`];
      if (raw) targetCtx.drawImage(raw, 0, 0, W, H);
      return;
    }
    const base = imgs[`${side}-tint`];
    if (!base) return;
    const tctx = tintCanvas.getContext('2d');
    tctx.clearRect(0, 0, W, H);
    tctx.globalCompositeOperation = 'source-over';
    tctx.drawImage(base, 0, 0, W, H);
    tctx.globalCompositeOperation = 'multiply';
    tctx.fillStyle = colorObj.hex;
    tctx.fillRect(0, 0, W, H);
    tctx.globalCompositeOperation = 'destination-in';
    tctx.drawImage(base, 0, 0, W, H);
    tctx.globalCompositeOperation = 'source-over';
    targetCtx.drawImage(tintCanvas, 0, 0, W, H);
  }

  // ---------- Draw Single Layer (Text / Image / SVG Sticker) ----------
  function measureLayerBounds(layer) {
    if (layer.type === 'text') {
      const size = layer.fontSize || 76;
      ctx.save();
      ctx.font = `700 ${size}px ${layer.font}`;
      const metrics = ctx.measureText(layer.text || ' ');
      ctx.restore();
      const w = Math.max(80, metrics.width + 24) * layer.scale;
      const h = (size * 1.25 + Math.abs(layer.curve || 0) * 0.9) * layer.scale;
      return { w, h };
    }
    const w = (layer.baseW || 220) * layer.scale;
    const h = (layer.baseH || 220) * layer.scale;
    return { w, h };
  }

  function drawLayer(targetCtx, layer) {
    if (!layer.visible) return;
    targetCtx.save();
    targetCtx.translate(layer.x, layer.y);
    targetCtx.rotate((layer.rotation * Math.PI) / 180);

    if (layer.type === 'text') {
      const txt = layer.text || '';
      const size = layer.fontSize || 76;
      targetCtx.font = `700 ${size}px ${layer.font}`;
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillStyle = layer.color || '#ffffff';
      targetCtx.scale(layer.scale, layer.scale);

      const curve = Number(layer.curve || 0);
      const outline = Number(layer.outline || 0);

      if (Math.abs(curve) < 4) {
        if (outline > 0) {
          targetCtx.strokeStyle = layer.color === '#000000' ? '#ffffff' : '#050507';
          targetCtx.lineWidth = outline * 2;
          targetCtx.lineJoin = 'round';
          targetCtx.strokeText(txt, 0, 0);
        }
        targetCtx.fillText(txt, 0, 0);
      } else {
        // Smooth curved / arched text rendering
        const radius = Math.max(90, 900 - Math.abs(curve) * 8.5);
        const dir = curve > 0 ? 1 : -1;
        const totalW = targetCtx.measureText(txt).width;
        const totalAngle = totalW / radius;
        let angle = -totalAngle / 2;
        for (const ch of txt) {
          const cw = targetCtx.measureText(ch).width;
          const ca = cw / radius;
          targetCtx.save();
          targetCtx.translate(0, dir * radius);
          targetCtx.rotate((angle + ca / 2) * dir);
          targetCtx.translate(0, -dir * radius);
          if (outline > 0) {
            targetCtx.strokeStyle = '#050507';
            targetCtx.lineWidth = outline * 2;
            targetCtx.strokeText(ch, 0, 0);
          }
          targetCtx.fillText(ch, 0, 0);
          targetCtx.restore();
          angle += ca;
        }
      }
    } else if (layer.imgEl) {
      const w = (layer.baseW || 220) * layer.scale;
      const h = (layer.baseH || 220) * layer.scale;
      targetCtx.drawImage(layer.imgEl, -w / 2, -h / 2, w, h);
    }

    targetCtx.restore();
  }

  // ---------- Render Entire Scene (exportMode omits UI handles & guides) ----------
  function renderTo(targetCtx, side, exportMode = false) {
    targetCtx.clearRect(0, 0, W, H);
    drawGarment(targetCtx, side, activeColor());

    // Clip graphics cleanly to safe garment bounds visually? Draw all layers then ink overlay
    st.layers[side].forEach((l) => drawLayer(targetCtx, l));
    if (st.drawings[side]) targetCtx.drawImage(st.drawings[side], 0, 0, W, H);

    if (exportMode) return;

    // Subtle print safe-zone guide
    if (st.showGuide) {
      const sf = SAFE[side];
      targetCtx.save();
      targetCtx.strokeStyle = 'rgba(156, 165, 243, 0.36)';
      targetCtx.lineWidth = 2;
      targetCtx.setLineDash([8, 6]);
      targetCtx.strokeRect(sf.x, sf.y, sf.w, sf.h);
      targetCtx.restore();
    }

    // Magnetic center snap lines
    if (st.snap.x) {
      targetCtx.save();
      targetCtx.strokeStyle = 'rgba(111, 211, 150, 0.85)';
      targetCtx.lineWidth = 1.8;
      targetCtx.beginPath(); targetCtx.moveTo(W / 2, 160); targetCtx.lineTo(W / 2, 740); targetCtx.stroke();
      targetCtx.restore();
    }
    if (st.snap.y) {
      targetCtx.save();
      targetCtx.strokeStyle = 'rgba(111, 211, 150, 0.85)';
      targetCtx.lineWidth = 1.8;
      targetCtx.beginPath(); targetCtx.moveTo(220, 440); targetCtx.lineTo(680, 440); targetCtx.stroke();
      targetCtx.restore();
    }

    // Direct-manipulation selection box + Corner Resize + Top Rotate handle
    const sel = !st.drawMode ? selectedLayer() : null;
    if (sel && sel.visible) {
      const { w, h } = measureLayerBounds(sel);
      targetCtx.save();
      targetCtx.translate(sel.x, sel.y);
      targetCtx.rotate((sel.rotation * Math.PI) / 180);
      targetCtx.strokeStyle = '#9ca5f3';
      targetCtx.lineWidth = 2.2;
      targetCtx.strokeRect(-w / 2, -h / 2, w, h);

      // Rotate stem + handle
      targetCtx.beginPath(); targetCtx.moveTo(0, -h / 2); targetCtx.lineTo(0, -h / 2 - 34); targetCtx.stroke();
      targetCtx.fillStyle = '#fff';
      targetCtx.strokeStyle = '#08090c';
      targetCtx.lineWidth = 2.5;
      targetCtx.beginPath(); targetCtx.arc(0, -h / 2 - 34, 11, 0, Math.PI * 2); targetCtx.fill(); targetCtx.stroke();

      // Bottom-right resize handle
      targetCtx.fillStyle = '#9ca5f3';
      targetCtx.fillRect(w / 2 - 11, h / 2 - 11, 22, 22);
      targetCtx.strokeRect(w / 2 - 11, h / 2 - 11, 22, 22);
      targetCtx.restore();
    }
  }

  function render() {
    renderTo(ctx, st.side, false);
  }

  function exportSideDataUrl(side) {
    const off = document.createElement('canvas');
    off.width = 720; off.height = 720;
    const octx = off.getContext('2d');
    octx.scale(720 / W, 720 / H);
    renderTo(octx, side, true);
    return off.toDataURL('image/png');
  }

  // ---------- Pointer Direct Manipulation (Mouse + Touch) ----------
  function getCanvasPos(e) {
    const r = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - r.left) / r.width) * W,
      y: ((clientY - r.top) / r.height) * H,
    };
  }

  function toLocal(pt, layer) {
    const dx = pt.x - layer.x, dy = pt.y - layer.y;
    const ang = (-layer.rotation * Math.PI) / 180;
    return {
      x: dx * Math.cos(ang) - dy * Math.sin(ang),
      y: dx * Math.sin(ang) + dy * Math.cos(ang),
    };
  }

  let drag = null;
  let lastDraw = null;

  function onDown(e) {
    const pt = getCanvasPos(e);
    if (st.drawMode) {
      e.preventDefault();
      pushHistory();
      lastDraw = pt;
      const dctx = st.drawings[st.side].getContext('2d');
      dctx.save();
      dctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
      dctx.fillStyle = st.brushColor;
      dctx.beginPath(); dctx.arc(pt.x, pt.y, st.brushSize / 2, 0, Math.PI * 2); dctx.fill();
      dctx.restore();
      render();
      return;
    }

    const sel = selectedLayer();
    if (sel && sel.visible) {
      const { w, h } = measureLayerBounds(sel);
      const lp = toLocal(pt, sel);
      // Hit rotate handle?
      if (Math.hypot(lp.x, lp.y - (-h / 2 - 34)) < 26) {
        pushHistory(); drag = { mode: 'rotate', layer: sel }; e.preventDefault(); return;
      }
      // Hit bottom-right resize handle?
      if (Math.abs(lp.x - w / 2) < 28 && Math.abs(lp.y - h / 2) < 28) {
        pushHistory();
        drag = { mode: 'resize', layer: sel, startDist: Math.hypot(pt.x - sel.x, pt.y - sel.y), startScale: sel.scale };
        e.preventDefault(); return;
      }
    }

    // Hit test layers top-to-bottom
    const list = currentLayers();
    for (let i = list.length - 1; i >= 0; i--) {
      const l = list[i];
      if (!l.visible) continue;
      const { w, h } = measureLayerBounds(l);
      const lp = toLocal(pt, l);
      if (Math.abs(lp.x) <= w / 2 + 12 && Math.abs(lp.y) <= h / 2 + 12) {
        st.selectedId = l.id;
        pushHistory();
        drag = { mode: 'move', layer: l, ox: pt.x - l.x, oy: pt.y - l.y };
        syncTextControlsFromSelection();
        renderLayersList();
        render();
        e.preventDefault();
        return;
      }
    }

    st.selectedId = null;
    renderLayersList();
    render();
  }

  function onMove(e) {
    if (st.drawMode && lastDraw) {
      e.preventDefault();
      const pt = getCanvasPos(e);
      const dctx = st.drawings[st.side].getContext('2d');
      dctx.save();
      dctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
      dctx.strokeStyle = st.brushColor;
      dctx.lineWidth = st.brushSize;
      dctx.lineCap = 'round';
      dctx.lineJoin = 'round';
      dctx.beginPath(); dctx.moveTo(lastDraw.x, lastDraw.y); dctx.lineTo(pt.x, pt.y); dctx.stroke();
      dctx.restore();
      lastDraw = pt;
      render();
      return;
    }
    if (!drag) return;
    e.preventDefault();
    const pt = getCanvasPos(e);
    const l = drag.layer;
    st.snap = { x: false, y: false };

    if (drag.mode === 'move') {
      let nx = pt.x - drag.ox;
      let ny = pt.y - drag.oy;
      if (Math.abs(nx - W / 2) < 12) { nx = W / 2; st.snap.x = true; }
      if (Math.abs(ny - 440) < 12) { ny = 440; st.snap.y = true; }
      l.x = nx; l.y = ny;
    } else if (drag.mode === 'resize') {
      const dist = Math.hypot(pt.x - l.x, pt.y - l.y);
      l.scale = Math.max(0.25, Math.min(3.2, drag.startScale * (dist / Math.max(20, drag.startDist))));
    } else if (drag.mode === 'rotate') {
      l.rotation = Math.round((Math.atan2(pt.y - l.y, pt.x - l.x) * 180) / Math.PI + 90);
    }
    render();
  }

  function onUp() {
    drag = null;
    lastDraw = null;
    st.snap = { x: false, y: false };
    render();
  }

  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onUp);

  // ---------- UI Builders ----------
  function renderSwatches() {
    document.getElementById('stColorSwatches').innerHTML = COLORS.map((c) => `
      <button type="button" class="garment-swatch ${c.id === st.colorId ? 'active' : ''}" data-st-col="${c.id}" style="background:${c.hex};" title="${c.name}"></button>
    `).join('');
    document.getElementById('stColorName').textContent = activeColor().name;
  }

  function renderFonts() {
    document.getElementById('stFontGrid').innerHTML = FONTS.map((f) => `
      <button type="button" class="font-chip ${st.selectedFont === f.css ? 'active' : ''}" data-st-font="${f.css}" style="font-family:${f.css};">${f.name}</button>
    `).join('');
  }

  function renderStickers() {
    document.getElementById('stStickersGrid').innerHTML = STICKERS.map((s) => `
      <button type="button" class="sticker-btn" data-st-sticker="${s.id}">
        <img src="data:image/svg+xml;utf8,${encodeURIComponent(s.svg)}" alt="${s.label}" style="width:42px;height:42px;object-fit:contain;" />
        <span>${s.label}</span>
      </button>
    `).join('');
  }

  function renderBrushColors() {
    document.getElementById('stBrushColors').innerHTML = BRUSH_COLORS.map((hex) => `
      <button type="button" class="brush-dot ${st.brushColor === hex && !st.eraser ? 'active' : ''}" data-brush="${hex}" style="background:${hex};"></button>
    `).join('');
  }

  function renderLayersList() {
    const list = currentLayers();
    document.getElementById('stLayersTitle').textContent = `${st.side === 'front' ? 'Front' : 'Back'} Layers`;
    document.getElementById('stLayerCount').textContent = list.length;
    const box = document.getElementById('stLayersList');
    if (!list.length) {
      box.innerHTML = `<div class="layer-empty">No layers on ${st.side} yet.<br />Add text, art, or upload your own design →</div>`;
      return;
    }
    box.innerHTML = [...list].reverse().map((l) => `
      <div class="layer-card ${l.id === st.selectedId ? 'selected' : ''}" data-sel-ly="${l.id}">
        <div class="layer-card-top">
          <span class="layer-thumb">${l.type === 'text' ? 'T' : `<img src="${l.src}" alt="" />`}</span>
          <span class="layer-name">${l.label || l.text || 'Artwork'}</span>
        </div>
        <div class="layer-btns">
          <button type="button" class="mini-act" data-ly-vis="${l.id}">${l.visible ? '👁' : '🚫'}</button>
          <button type="button" class="mini-act" data-ly-up="${l.id}" title="Bring forward">↑</button>
          <button type="button" class="mini-act" data-ly-dn="${l.id}" title="Send back">↓</button>
          <button type="button" class="mini-act" data-ly-dup="${l.id}" title="Duplicate">⧉</button>
          <button type="button" class="mini-act danger" data-ly-del="${l.id}" title="Delete">✕</button>
        </div>
      </div>
    `).join('');
  }

  function syncTextControlsFromSelection() {
    const sel = selectedLayer();
    if (!sel || sel.type !== 'text') return;
    document.getElementById('stTextInput').value = sel.text;
    document.getElementById('stTextColor').value = sel.color;
    document.getElementById('stTextOutline').value = sel.outline || 0;
    document.getElementById('stTextCurve').value = sel.curve || 0;
    document.getElementById('stCurveVal').textContent = sel.curve || 0;
    st.selectedFont = sel.font;
    renderFonts();
  }

  // ---------- Add Layers ----------
  function addTextLayer() {
    const txt = (document.getElementById('stTextInput').value || 'CREATIVE').trim();
    if (!txt) return;
    pushHistory();
    const layer = {
      id: uid(), type: 'text', text: txt, label: txt,
      font: st.selectedFont, fontSize: 72,
      color: document.getElementById('stTextColor').value || '#ffffff',
      outline: Number(document.getElementById('stTextOutline').value || 0),
      curve: Number(document.getElementById('stTextCurve').value || 0),
      x: W / 2, y: st.side === 'front' ? 375 : 350,
      scale: 1, rotation: 0, visible: true,
    };
    currentLayers().push(layer);
    st.selectedId = layer.id;
    renderLayersList();
    render();
    window.CREATIVE_APP?.toast('Text layer added — drag on crewneck!');
  }

  function addImageLayerFromSrc(src, label = 'Image') {
    const im = new Image();
    im.onload = () => {
      pushHistory();
      const maxDim = 270;
      const ratio = Math.min(maxDim / im.width, maxDim / im.height);
      const layer = {
        id: uid(), type: 'image', src, label, imgEl: im,
        baseW: Math.round(im.width * ratio),
        baseH: Math.round(im.height * ratio),
        x: W / 2, y: st.side === 'front' ? 395 : 385,
        scale: 1, rotation: 0, visible: true,
      };
      currentLayers().push(layer);
      st.selectedId = layer.id;
      renderLayersList();
      render();
      window.CREATIVE_APP?.toast(`${label} placed on ${st.side}!`);
    };
    im.src = src;
  }

  // 1-Click Magic Background Remover (removes light/white backgrounds from uploaded logos!)
  function removeWhiteBgSelected() {
    const sel = selectedLayer();
    if (!sel || sel.type !== 'image' || !sel.imgEl) {
      window.CREATIVE_APP?.toast('Select an uploaded image layer first!');
      return;
    }
    const thresh = Number(document.getElementById('stBgThresh').value || 220);
    const off = document.createElement('canvas');
    off.width = sel.imgEl.naturalWidth || sel.imgEl.width;
    off.height = sel.imgEl.naturalHeight || sel.imgEl.height;
    const octx = off.getContext('2d');
    octx.drawImage(sel.imgEl, 0, 0);
    const imgData = octx.getImageData(0, 0, off.width, off.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
      if (mn >= thresh && mx - mn <= 28) d[i + 3] = 0;
    }
    octx.putImageData(imgData, 0, 0);
    const newSrc = off.toDataURL('image/png');
    const cleanImg = new Image();
    cleanImg.onload = () => {
      pushHistory();
      sel.src = newSrc;
      sel.imgEl = cleanImg;
      renderLayersList();
      render();
      window.CREATIVE_APP?.toast('Background removed cleanly ✓');
    };
    cleanImg.src = newSrc;
  }

  // Live edit text props when a text layer is selected
  function liveUpdateSelectedText() {
    const sel = selectedLayer();
    if (!sel || sel.type !== 'text') return;
    sel.text = document.getElementById('stTextInput').value || ' ';
    sel.label = sel.text;
    sel.color = document.getElementById('stTextColor').value;
    sel.outline = Number(document.getElementById('stTextOutline').value);
    sel.curve = Number(document.getElementById('stTextCurve').value);
    sel.font = st.selectedFont;
    document.getElementById('stCurveVal').textContent = sel.curve;
    renderLayersList();
    render();
  }

  function buildCustomCartItem() {
    const fCount = st.layers.front.length;
    const bCount = st.layers.back.length;
    const designNote = `F:${fCount} B:${bCount} layers`;
    const previewFront = exportSideDataUrl('front');
    const previewBack = exportSideDataUrl('back');
    const name = `Custom Crewneck #${String(st.designCount).padStart(2, '0')}`;
    return {
      custom: true,
      id: 'custom-' + Date.now(),
      name,
      price: 950,
      size: st.size,
      qty: 1,
      colorId: st.colorId,
      colorName: activeColor().name,
      designNote,
      previewFront,
      previewBack,
      savedLayers: {
        front: st.layers.front.map(({ imgEl, ...rest }) => rest),
        back: st.layers.back.map(({ imgEl, ...rest }) => rest),
      },
      savedDraw: {
        front: st.drawings.front.toDataURL(),
        back: st.drawings.back.toDataURL(),
      },
    };
  }

  // ---------- Event Wiring ----------
  document.addEventListener('click', (e) => {
    const sw = e.target.closest('[data-st-col]');
    if (sw) { st.colorId = sw.dataset.stCol; renderSwatches(); render(); return; }

    const side = e.target.closest('[data-st-side]');
    if (side) {
      st.side = side.dataset.stSide;
      st.selectedId = null;
      document.querySelectorAll('[data-st-side]').forEach((b) => b.classList.toggle('active', b === side));
      renderLayersList(); render(); return;
    }

    const sz = e.target.closest('[data-st-sz]');
    if (sz) {
      st.size = sz.dataset.stSz;
      document.querySelectorAll('[data-st-sz]').forEach((b) => b.classList.toggle('active', b === sz));
      return;
    }

    const tt = e.target.closest('[data-st-tool]');
    if (tt) {
      const k = tt.dataset.stTool;
      document.querySelectorAll('[data-st-tool]').forEach((b) => b.classList.toggle('active', b === tt));
      document.querySelectorAll('.tool-pane').forEach((p) => p.classList.toggle('active', p.id === `stPane-${k}`));
      return;
    }

    const ft = e.target.closest('[data-st-font]');
    if (ft) { st.selectedFont = ft.dataset.stFont; renderFonts(); liveUpdateSelectedText(); return; }

    const sk = e.target.closest('[data-st-sticker]');
    if (sk) {
      const obj = STICKERS.find((x) => x.id === sk.dataset.stSticker);
      if (obj) addImageLayerFromSrc(`data:image/svg+xml;utf8,${encodeURIComponent(obj.svg)}`, obj.label);
      return;
    }

    const br = e.target.closest('[data-brush]');
    if (br) { st.brushColor = br.dataset.brush; st.eraser = false; document.getElementById('stEraserBtn').style.color = ''; renderBrushColors(); return; }

    // Layer list actions
    const vis = e.target.closest('[data-ly-vis]');
    if (vis) { e.stopPropagation(); const l = currentLayers().find((x) => x.id === vis.dataset.lyVis); if (l) { l.visible = !l.visible; renderLayersList(); render(); } return; }
    const del = e.target.closest('[data-ly-del]');
    if (del) { e.stopPropagation(); pushHistory(); st.layers[st.side] = currentLayers().filter((x) => x.id !== del.dataset.lyDel); if (st.selectedId === del.dataset.lyDel) st.selectedId = null; renderLayersList(); render(); return; }
    const up = e.target.closest('[data-ly-up]');
    if (up) { e.stopPropagation(); const arr = currentLayers(); const i = arr.findIndex((x) => x.id === up.dataset.lyUp); if (i >= 0 && i < arr.length - 1) { [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; renderLayersList(); render(); } return; }
    const dn = e.target.closest('[data-ly-dn]');
    if (dn) { e.stopPropagation(); const arr = currentLayers(); const i = arr.findIndex((x) => x.id === dn.dataset.lyDn); if (i > 0) { [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]]; renderLayersList(); render(); } return; }
    const dup = e.target.closest('[data-ly-dup]');
    if (dup) { e.stopPropagation(); const l = currentLayers().find((x) => x.id === dup.dataset.lyDup); if (l) { pushHistory(); const c = { ...l, id: uid(), x: l.x + 24, y: l.y + 24 }; currentLayers().push(c); st.selectedId = c.id; renderLayersList(); render(); } return; }
    const selCard = e.target.closest('[data-sel-ly]');
    if (selCard) { st.selectedId = selCard.dataset.selLy; syncTextControlsFromSelection(); renderLayersList(); render(); return; }
  });

  document.getElementById('stAddTextBtn').onclick = addTextLayer;
  ['stTextInput', 'stTextColor', 'stTextOutline', 'stTextCurve'].forEach((id) => {
    document.getElementById(id).addEventListener('input', liveUpdateSelectedText);
  });
  document.getElementById('stBgThresh').oninput = (e) => { document.getElementById('stBgThreshVal').textContent = e.target.value; };
  document.getElementById('stRemoveBgBtn').onclick = removeWhiteBgSelected;
  document.getElementById('stUndoBtn').onclick = undo;
  document.getElementById('stGuideToggle').onclick = () => { st.showGuide = !st.showGuide; render(); };
  document.getElementById('stCenterLayer').onclick = () => {
    const l = selectedLayer();
    if (!l) return;
    pushHistory(); l.x = W / 2; l.y = st.side === 'front' ? 420 : 410; l.rotation = 0; render();
  };
  document.getElementById('stZoomIn').onclick = () => { st.zoom = Math.min(1.8, +(st.zoom + 0.15).toFixed(2)); canvas.style.transform = `scale(${st.zoom})`; document.getElementById('stZoomVal').textContent = `${Math.round(st.zoom * 100)}%`; };
  document.getElementById('stZoomOut').onclick = () => { st.zoom = Math.max(0.7, +(st.zoom - 0.15).toFixed(2)); canvas.style.transform = `scale(${st.zoom})`; document.getElementById('stZoomVal').textContent = `${Math.round(st.zoom * 100)}%`; };
  document.getElementById('stClearSideBtn').onclick = () => {
    pushHistory(); st.layers[st.side] = []; st.drawings[st.side].getContext('2d').clearRect(0, 0, W, H); st.selectedId = null; renderLayersList(); render();
  };

  // Draw Mode Toggle
  const setDraw = (on) => {
    st.drawMode = on;
    canvas.classList.toggle('draw-mode', on);
    document.getElementById('stDrawBar').classList.toggle('active', on);
    render();
  };
  document.getElementById('stStartDrawBtn').onclick = () => setDraw(true);
  document.getElementById('stDoneDrawBtn').onclick = () => setDraw(false);
  document.getElementById('stBrushSize').oninput = (e) => { st.brushSize = Number(e.target.value); };
  document.getElementById('stEraserBtn').onclick = (e) => { st.eraser = !st.eraser; e.target.style.color = st.eraser ? '#fff' : ''; renderBrushColors(); };
  document.getElementById('stClearDrawBtn').onclick = () => { pushHistory(); st.drawings[st.side].getContext('2d').clearRect(0, 0, W, H); render(); };

  // Image Upload + Drag & Drop
  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const rd = new FileReader();
    rd.onload = () => addImageLayerFromSrc(rd.result, file.name.slice(0, 14));
    rd.readAsDataURL(file);
  };
  document.getElementById('stImgUpload').onchange = (e) => handleFile(e.target.files?.[0]);
  const dz = document.getElementById('stDropZone');
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('drag'); };
  dz.ondragleave = () => dz.classList.remove('drag');
  dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('drag'); handleFile(e.dataTransfer.files?.[0]); };

  // Download PNG Mockup
  document.getElementById('stDownloadBtn').onclick = () => {
    const a = document.createElement('a');
    a.href = exportSideDataUrl(st.side);
    a.download = `CREATIVE-custom-${st.side}.png`;
    a.click();
    window.CREATIVE_APP?.toast(`Downloaded ${st.side} mockup PNG ✓`);
  };

  // Add to Bag (keeps canvas intact!) & Buy Now
  document.getElementById('stAddToBagBtn').onclick = () => {
    const item = buildCustomCartItem();
    window.CREATIVE_APP?.upsertCustomCartItem(item, st.editingCartIdx);
    st.editingCartIdx = -1;
    st.designCount += 1;
    window.CREATIVE_APP?.toast(`${item.name} added to bag ✓`);
    window.CREATIVE_APP?.openCart();
  };

  document.getElementById('stCheckoutNowBtn').onclick = () => {
    const item = buildCustomCartItem();
    window.CREATIVE_APP?.upsertCustomCartItem(item, st.editingCartIdx);
    st.editingCartIdx = -1;
    st.designCount += 1;
    window.CREATIVE_APP?.openCheckout();
  };

  // Re-load saved custom design from Cart Drawer ("Edit Design")
  window.CREATIVE_STUDIO_LOAD = (item, idx) => {
    ensureStudioAssets();
    st.editingCartIdx = idx;
    st.colorId = item.colorId || 'washed-black';
    st.size = item.size || 'M';
    st.layers = { front: [], back: [] };
    ['front', 'back'].forEach((side) => {
      (item.savedLayers?.[side] || []).forEach((raw) => {
        if (raw.type === 'text') st.layers[side].push({ ...raw });
        else if (raw.src) {
          const im = new Image();
          const obj = { ...raw, imgEl: im };
          im.onload = () => render();
          im.src = raw.src;
          st.layers[side].push(obj);
        }
      });
      if (item.savedDraw?.[side]) {
        const dim = new Image();
        dim.onload = () => {
          const dctx = st.drawings[side].getContext('2d');
          dctx.clearRect(0, 0, W, H);
          dctx.drawImage(dim, 0, 0);
          render();
        };
        dim.src = item.savedDraw[side];
      }
    });
    renderSwatches();
    renderLayersList();
    render();
    window.CREATIVE_APP?.toast(`Editing ${item.name}`);
  };

  window.CREATIVE_STUDIO_REFRESH = () => { ensureStudioAssets(); render(); };

  // Boot studio UI
  renderSwatches();
  renderFonts();
  renderStickers();
  renderBrushColors();
  renderLayersList();
  render();
})();
