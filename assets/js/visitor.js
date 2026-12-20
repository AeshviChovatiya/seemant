/* Nimantran — who opened the invite: a browser ID, the device, the app it was opened from,
   and the IP's city and network. Used only when an invite turns on `tracking` and sends answers
   to a Google Sheet. Nothing asks the guest for permission (no GPS, no camera, nothing stored
   beyond a random ID in this browser).

   window.NimantranVisitor.get()       -> Promise of the details (cached; waits at most ~3.5 s for the IP lookup)
   window.NimantranVisitor.parse(ua, referrer) -> { device, os, browser, app }  (pure, also used by tests) */
(function () {
  const LS = (() => { try { const s = window.localStorage; s.setItem('nimantran:t', '1'); s.removeItem('nimantran:t'); return s; } catch (e) { return null; } })();
  const lsGet = (k) => (LS ? LS.getItem(k) : null);
  const lsSet = (k, v) => { try { LS && LS.setItem(k, v); } catch (e) { /* full or blocked */ } };

  function randomId() {
    const a = new Uint8Array(8);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => (a[i] = Math.random() * 256));
    return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Android apps that open links say so in the referrer, e.g. android-app://com.whatsapp/
  const APP_IDS = {
    'com.whatsapp': 'WhatsApp', 'com.whatsapp.w4b': 'WhatsApp Business', 'com.instagram.android': 'Instagram',
    'com.facebook.katana': 'Facebook', 'com.facebook.orca': 'Messenger', 'org.telegram.messenger': 'Telegram',
    'com.google.android.gm': 'Gmail', 'com.google.android.apps.messaging': 'Messages', 'com.snapchat.android': 'Snapchat',
    'com.linkedin.android': 'LinkedIn', 'com.twitter.android': 'X (Twitter)', 'com.truecaller': 'Truecaller',
  };
  // In-app browsers that name themselves in the user agent
  const UA_APPS = [
    [/Instagram/i, 'Instagram'], [/FBAN|FBAV|FB_IAB|FBIOS/i, 'Facebook'], [/WhatsApp/i, 'WhatsApp'],
    [/Snapchat/i, 'Snapchat'], [/LinkedInApp/i, 'LinkedIn'], [/\bLine\//i, 'LINE'], [/Telegram/i, 'Telegram'],
    [/GSA\//i, 'Google app'], [/Twitter/i, 'X (Twitter)'],
  ];

  function parse(ua, referrer) {
    ua = String(ua || ''); referrer = String(referrer || '');
    let os = '', device = '';
    let m;
    if ((m = ua.match(/Android\s([\d.]+)?;?\s*([^;)]*)/))) {
      os = 'Android' + (m[1] ? ' ' + m[1] : '');
      const model = (m[2] || '').replace(/\sBuild\/.*$/, '').trim();
      device = model && model !== 'K' && !/^wv$/.test(model) ? model : 'Android phone';
    } else if ((m = ua.match(/\((iPhone|iPad|iPod)[^)]*OS (\d+)[_.](\d+)/))) {
      os = `iOS ${m[2]}.${m[3]}`; device = m[1];
    } else if (/Macintosh/.test(ua)) {
      os = 'macOS'; device = /Mobile\//.test(ua) ? 'iPad' : 'Mac';
    } else if ((m = ua.match(/Windows NT ([\d.]+)/))) {
      os = 'Windows'; device = 'PC';
    } else if (/CrOS/.test(ua)) { os = 'ChromeOS'; device = 'Chromebook'; }
    else if (/Linux/.test(ua)) { os = 'Linux'; device = 'PC'; }

    const v = (re) => { const x = ua.match(re); return x ? x[1].split('.')[0] : ''; };
    let browser = '';
    if (/SamsungBrowser/.test(ua)) browser = 'Samsung Internet ' + v(/SamsungBrowser\/([\d.]+)/);
    else if (/EdgA?\/|EdgiOS/.test(ua)) browser = 'Edge ' + v(/Edg(?:A|iOS)?\/([\d.]+)/);
    else if (/OPR\/|OPiOS/.test(ua)) browser = 'Opera ' + v(/(?:OPR|OPiOS)\/([\d.]+)/);
    else if (/FxiOS|Firefox\//.test(ua)) browser = 'Firefox ' + v(/(?:FxiOS|Firefox)\/([\d.]+)/);
    else if (/CriOS/.test(ua)) browser = 'Chrome ' + v(/CriOS\/([\d.]+)/);
    else if (/; wv\)/.test(ua)) browser = 'Android app browser (WebView)';
    else if (/Chrome\//.test(ua)) browser = 'Chrome ' + v(/Chrome\/([\d.]+)/);
    else if (/Safari\//.test(ua) && /Version\//.test(ua)) browser = 'Safari ' + v(/Version\/([\d.]+)/);
    else if (/iPhone|iPad/.test(ua)) browser = 'iPhone app browser';
    browser = browser.trim();

    let app = '';
    for (const [re, name] of UA_APPS) if (re.test(ua)) { app = name; break; }
    const ref = referrer.match(/^android-app:\/\/([\w.]+)/);
    if (!app && ref) app = APP_IDS[ref[1]] || ref[1];
    if (!app && /; wv\)/.test(ua)) app = 'An Android app';
    if (!app && referrer && !ref) { try { app = 'Link on ' + new URL(referrer).hostname; } catch (e) { app = referrer.slice(0, 60); } }
    if (!app) app = (/iPhone|iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua))) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)
      ? 'Safari or an iPhone app (iPhone does not say which)'
      : 'Browser (no app named)';
    return { device, os, browser, app };
  }

  function webglRenderer() {
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      return gl ? String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
    } catch (e) { return ''; }
  }

  async function sha(s) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(buf)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch (e) { // older browsers: FNV-1a
      let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
      return (h >>> 0).toString(16).padStart(8, '0');
    }
  }

  const withTimeout = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);
  const getJson = (url) => fetch(url, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

  // IP -> city / region / country / network. Two free services, no key needed.
  async function lookupIp() {
    const a = await withTimeout(getJson('https://get.geojs.io/v1/ip/geo.json'), 3000);
    if (a && a.ip) return { ip: a.ip, city: a.city || '', region: a.region || '', country: a.country || '', network: a.organization_name || a.organization || '' };
    const b = await withTimeout(getJson('https://ipwho.is/'), 2500);
    if (b && b.ip) return { ip: b.ip, city: b.city || '', region: b.region || '', country: b.country || '', network: (b.connection && (b.connection.isp || b.connection.org)) || '' };
    return { ip: '', city: '', region: '', country: '', network: '' };
  }

  // A random ID for this browser, kept so a guest's later vote replaces their earlier one
  function id() {
    let vid = lsGet('nimantran:vid');
    if (!vid) { vid = randomId(); lsSet('nimantran:vid', vid); }
    return vid;
  }

  let cached = null;
  function get(slug) {
    if (cached) return cached;
    cached = (async () => {
      const vid = id();
      const vk = `nimantran:visits:${slug}`;
      const visit = (+lsGet(vk) || 0) + 1;
      lsSet(vk, String(visit));

      const p = parse(navigator.userAgent, document.referrer);
      // Android Chrome hides the model in the user agent; ask for it (no prompt is shown)
      try {
        const hi = navigator.userAgentData && (await withTimeout(navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']), 800));
        if (hi && hi.model) p.device = hi.model;
        if (hi && hi.platformVersion && /^Android/.test(p.os)) p.os = 'Android ' + hi.platformVersion.split('.')[0];
      } catch (e) { /* not available */ }

      const c = navigator.connection || {};
      const connection = [c.type, c.effectiveType].filter((x) => x && x !== 'unknown').join(' / ');
      const sw = Math.min(screen.width, screen.height), shh = Math.max(screen.width, screen.height);
      const dpr = Math.round((window.devicePixelRatio || 1) * 100) / 100;
      const net = await lookupIp();

      // The same phone gives the same traits in any browser or private tab; with the IP added,
      // two identical phones are told apart unless they also share one Wi-Fi.
      const traits = [p.device, p.os.split(' ')[0], `${sw}x${shh}@${dpr}`, screen.colorDepth, Intl.DateTimeFormat().resolvedOptions().timeZone,
        navigator.language, navigator.hardwareConcurrency || '', navigator.deviceMemory || '', navigator.maxTouchPoints || 0, webglRenderer()].join('|');
      const deviceKey = net.ip ? await sha(traits + '|' + net.ip) : '';

      return {
        visitorId: vid, visit, deviceKey, ...net, ...p, connection,
        screen: `${sw}×${shh}`, language: navigator.language || '', referrer: document.referrer || '',
      };
    })();
    return cached;
  }

  window.NimantranVisitor = { id, get, parse, ready: (slug, ms) => withTimeout(get(slug), ms) };
})();
