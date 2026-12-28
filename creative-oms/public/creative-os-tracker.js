/* ============================================================
   CREATIVE OS — Optional Lightweight Tracker Snippet (~2.2 KB)
   - Zero fingerprinting, zero PII, respects Do Not Track
   - Batches events every 5s or on pagehide via sendBeacon
   - Ready to drop into storefront whenever Owner approves:
     <script src="/admin/creative-os-tracker.js" defer></script>
   ============================================================ */
(function () {
  if (typeof window === 'undefined') return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

  var ENDPOINT = '/api/os/events';
  var SID_KEY = 'cr_os_sid_v1';
  var SRC_KEY = 'cr_os_src_v1';
  var queue = [];
  var timer = null;

  function getSid() {
    try {
      var s = sessionStorage.getItem(SID_KEY);
      if (s) return s;
      s = 's_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      sessionStorage.setItem(SID_KEY, s);
      return s;
    } catch (_) {
      return 's_' + Math.random().toString(36).slice(2, 12);
    }
  }

  function detectSource() {
    try {
      var saved = sessionStorage.getItem(SRC_KEY);
      if (saved) return JSON.parse(saved);
      var qp = new URLSearchParams(location.search);
      var utmSource = qp.get('utm_source') || '';
      var utmCampaign = qp.get('utm_campaign') || '';
      var utmMedium = qp.get('utm_medium') || '';
      var src = utmSource;
      if (!src && utmMedium && /cpc|paid|ads/i.test(utmMedium)) src = 'paid';
      if (!src && document.referrer) {
        var r = document.referrer.toLowerCase();
        if (r.indexOf('instagram') !== -1) src = 'instagram';
        else if (r.indexOf('facebook') !== -1 || r.indexOf('fb.') !== -1) src = 'facebook';
        else if (r.indexOf('tiktok') !== -1) src = 'tiktok';
        else if (r.indexOf('google') !== -1) src = 'google';
        else if (r.indexOf(location.host) === -1) src = 'referral';
      }
      var res = { source: src || 'direct', campaign: utmCampaign };
      sessionStorage.setItem(SRC_KEY, JSON.stringify(res));
      return res;
    } catch (_) {
      return { source: 'direct', campaign: '' };
    }
  }

  function getDevice() {
    var w = window.innerWidth || 1024;
    if (w <= 767) return 'mobile';
    if (w <= 1024) return 'tablet';
    return 'desktop';
  }

  function flush(useBeacon) {
    if (!queue.length) return;
    var batch = queue.splice(0, 40);
    var body = JSON.stringify({ events: batch });
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }));
      return;
    }
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
      keepalive: true,
    }).catch(function () {});
  }

  function track(type, payload) {
    var attr = detectSource();
    queue.push(Object.assign({
      type: type,
      sessionId: getSid(),
      ts: Date.now(),
      page: location.pathname + (location.hash || ''),
      device: getDevice(),
      source: attr.source,
      campaign: attr.campaign,
    }, payload || {}));
    if (queue.length >= 12) flush(false);
    else if (!timer) {
      timer = setTimeout(function () {
        timer = null;
        flush(false);
      }, 5000);
    }
  }

  window.CREATIVE_OS_TRACK = track;
  track('session_started');
  window.addEventListener('pagehide', function () { flush(true); });
})();
