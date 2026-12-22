/* Nimantran — renders an invite from its JSON data. Used by the live invite pages and the Studio preview. */
(function () {
  const D = window.NimantranDefaults;
  const T = window.NimantranThemes;
  const GU = window.GU;
  const app = document.getElementById('app');
  const isPreview = /\/preview\/?$/.test(location.pathname);
  const params = new URLSearchParams(location.search);
  const skipIntro = params.has('nointro');
  const isThumb = params.has('thumb');

  let data = null;
  let previewOpts = { showIntro: false };
  let ticker = null;
  let audio = null;
  let observer = null;

  const A = window.NimantranArt;
  const ICONS = new Set(A.ICON_NAMES);
  // An event icon is a drawn icon name, or (older invites, custom text) shown as typed
  const iconHtml = (name, size = 30) => A.badge(name) || (ICONS.has(name) ? A.icon(name, size) : `<span class="emoji">${esc(name)}</span>`);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lines = (s) => esc(s).replace(/\n/g, '<br>');
  const asset = (p) => (!p ? '' : /^(https?:|data:|blob:|\/)/.test(p) ? p : '../assets/' + p);
  const digitsOnly = (s) => String(s || '').replace(/\D/g, '');
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  function shareUrl() {
    if (isPreview) return `${location.origin}/${data.slug}/`;
    return location.href.split('#')[0].split('?')[0];
  }

  /* ---------- section builders ---------- */

  // The opening-screen garland is drawn at phone scale and repeated across wider screens,
  // so it never grows tall enough to cover the text
  const topUnits = () => Math.round(400 * innerWidth / Math.min(innerWidth || 400, 480)) || 400;

  function introHtml(d, theme) {
    const art = d.intro.image ? `<img src="${esc(asset(d.intro.image))}" alt="">` : theme.emblem();
    const door = theme.door();
    const sp = A.icon('sparkle', 18, 1.4).replace('class="ico-svg"', 'class="ico-svg spark"');
    return `<div class="intro" id="intro" data-sec="intro">
      <div class="door left"><div class="door-in">${door}</div></div><div class="door right"><div class="door-in">${door}</div></div>
      ${theme.introTop ? `<div class="intro-top">${theme.introTop(topUnits())}</div>` : ''}
      <div class="intro-inner">
        ${d.intro.blessing ? `<div class="blessing">${esc(d.intro.blessing)}</div>` : ''}
        <div class="emblem">${art}</div>
        <h1>${sp}${esc(d.intro.title)}${sp}</h1>
        ${d.hero.titleEn ? `<p class="accent">${esc(d.hero.titleEn)}</p>` : ''}
        ${d.intro.subtitle ? `<p class="sub">${esc(d.intro.subtitle)}</p>` : ''}
        <button class="btn" id="openBtn" type="button">${esc(d.intro.button || 'આમંત્રણ જુઓ')}</button>
      </div></div>`;
  }

  function heroHtml(d, theme, pdf = false) {
    const p = GU.parts(d.hero.date);
    const crest = theme.crest();
    const top = theme.heroTop ? theme.heroTop() : '';
    const ground = theme.ground ? theme.ground() : '';
    // Three stacked layers: garland on top, text in the middle, scene on the ground.
    // They sit in normal flow, so on any screen size the art cannot cover the text.
    return `<section class="hero" id="${pdf ? '' : 'sec-hero'}" data-sec="hero" style="--g-ar:${r2((theme.groundH || 0) / 400)}">
      ${theme.hero()}
      ${top ? `<div class="hero-top">${top}</div>` : ''}
      <div class="hero-content"><div class="hero-panel">
        ${pdf && d.intro.blessing ? `<p class="blessing-line">${esc(d.intro.blessing)}</p>` : ''}
        ${crest ? `<div class="crest">${crest}</div>` : ''}
        ${d.hero.tagline ? `<p class="tagline">${esc(d.hero.tagline)}</p>` : ''}
        <h1>${esc(d.hero.title)}</h1>
        ${d.hero.titleEn ? `<p class="accent">${esc(d.hero.titleEn)}</p>` : ''}
        ${p ? `<div class="datebar"><span>${p.month}</span><b>${p.day}</b><span>${p.weekday}</span></div>` : ''}
        ${d.hero.husbandLine ? `<p class="husband">${esc(d.hero.husbandLine)}</p>` : ''}
        ${d.hero.wifeName ? `<p class="wife">${esc(d.hero.wifeName)}</p>` : ''}
      </div>
      ${d.hero.scrollText && !pdf ? `<a class="scroll-hint" href="#after-hero">${esc(d.hero.scrollText)} ${A.icon('arrowDown', 14, 2)}</a>` : ''}
      </div>
      ${ground ? `<div class="hero-ground">${ground}</div>` : ''}
    </section>${pdf ? '' : '<div id="after-hero"></div>'}`;
  }
  const r2 = (v) => Math.round(v * 1000) / 1000;

  function countdownTarget(d) {
    const ev = (d.events || []).find((e) => e.enabled && e.date);
    const date = GU.parseDate(ev ? ev.date : d.hero.date);
    if (!date) return null;
    const m = /^(\d{1,2}):(\d{2})$/.exec((ev && ev.time) || '');
    if (m) date.setHours(+m[1], +m[2]);
    return date;
  }

  function countdownHtml(d) {
    if (!d.countdown.enabled) return '';
    const t = countdownTarget(d);
    if (!t || t < new Date()) return '';
    return `<section class="section reveal" id="sec-countdown" data-sec="countdown" style="padding-top:40px;padding-bottom:6px">
      <h2 class="section-title" style="font-size:25px">${esc(d.countdown.title)}</h2>
      <div class="countdown" data-target="${t.getTime()}">
        <div><b data-u="d">-</b><span>દિવસ</span></div><div><b data-u="h">-</b><span>કલાક</span></div>
        <div><b data-u="m">-</b><span>મિનિટ</span></div><div><b data-u="s">-</b><span>સેકન્ડ</span></div>
      </div></section>`;
  }

  function guessHtml(d, theme) {
    const g = d.guess;
    if (!g.enabled) return '';
    const [bgBoy, bgGirl] = theme.avatarBg || ['#e6f0ff', '#ffeaf2'];
    return `<section class="section" id="sec-guess" data-sec="guess"><div class="card guess reveal">
      ${theme.cardTop()}
      <h3>${esc(g.title)}</h3>
      ${g.subtitle ? `<p class="kicker">${esc(g.subtitle)}</p>` : ''}
      ${g.question ? `<p class="quote">${esc(g.question)}</p>` : ''}
      <div class="guess-opts">
        <button class="guess-opt boy" data-vote="boy" type="button"><span class="av">${A.baby('boy', { bg: bgBoy })}</span><b>${esc(g.boyLabel)}</b><small>BOY</small><span class="pct"></span></button>
        <button class="guess-opt girl" data-vote="girl" type="button"><span class="av">${A.baby('girl', { bg: bgGirl })}</span><b>${esc(g.girlLabel)}</b><small>GIRL</small><span class="pct"></span></button>
      </div>
      <div class="guess-bar"><i style="width:50%"></i></div>
      <p class="note" id="guessNote"></p>
    </div></section>`;
  }

  const row = (ico, label, value) => `<div class="row"><span class="k">${A.icon(ico, 19)}</span><span class="v"><span class="lbl">${label}</span>${value}</span></div>`;

  function eventCard(e, theme, pdf = false) {
    const query = e.venueEn || e.venue;
    const mapHref = e.mapUrl || (query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : '');
    const timeText = [GU.time(e.time, e.timePeriod), e.timeSuffix].filter(Boolean).join(' ');
    let map = '';
    if (e.showMap && query && !pdf) {
      map = isPreview
        ? `<div class="map"><div>${A.icon('pin', 26)}<br>${esc(query)}<br><small style="opacity:.7">(live invite માં નકશો દેખાશે)</small></div></div>`
        : `<div class="map"><iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="map" src="https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed"></iframe></div>`;
    }
    return `<div class="card reveal">
      ${theme.cardTop()}
      ${e.icon ? `<div class="ico">${iconHtml(e.icon)}</div>` : ''}
      <h3>${esc(e.title)}</h3>
      ${e.subtitle ? `<p class="kicker">${esc(e.subtitle)}</p>` : ''}
      ${e.quote ? `<p class="quote">${lines(e.quote)}</p>` : ''}
      <div class="rows">
        ${e.date ? row('calendar', 'તારીખ', GU.longDate(e.date)) : ''}
        ${timeText ? row('clock', 'સમય', esc(timeText)) : ''}
        ${e.venue ? row('pin', 'સ્થળ', `${esc(e.venue)}${e.venueEn ? `<small>${esc(e.venueEn)}</small>` : ''}`) : ''}
      </div>
      ${map}
      ${mapHref && e.mapButton && !pdf ? `<a class="btn gold" href="${esc(mapHref)}" target="_blank" rel="noopener">${A.icon('pin', 18, 2)}${esc(e.mapButton)}</a>` : ''}
    </div>`;
  }

  function eventsHtml(d, theme) {
    const evs = (d.events || []).filter((e) => e.enabled);
    if (!evs.length) return '';
    return `<section class="section" id="sec-events" data-sec="events">
      <h2 class="section-title reveal">${esc(d.eventsHeading)}</h2>
      <div class="divider">${theme.divider}</div>
      ${evs.map((e) => eventCard(e, theme)).join('')}
    </section>`;
  }

  function poemHtml(d, theme) {
    const p = d.poem;
    if (!p.enabled || !p.text) return '';
    return `<section class="section" id="sec-poem" data-sec="poem" style="padding-top:10px"><div class="card poem reveal">
      ${theme.cardTop()}
      ${theme.ornament()}
      <p>${lines(p.text)}</p>
      ${p.signature ? `<p class="sig">${lines(p.signature)}</p>` : ''}
    </div></section>`;
  }

  function hostsHtml(d, theme) {
    const h = d.hosts;
    if (!h.enabled) return '';
    const phones = String(h.phones || '').split(',').map((s) => s.trim()).filter(Boolean);
    return `<section class="section" id="sec-hosts" data-sec="hosts" style="padding-top:10px">
      <h2 class="section-title reveal">${esc(h.heading)}</h2>
      <div class="divider">${theme.divider}</div>
      <div class="card hosts reveal">
        ${theme.cardTop()}
        <p class="names">${lines(h.names)}</p>
        ${h.message ? `<p class="msg">${lines(h.message)}</p>` : ''}
        ${h.address || phones.length ? `<div class="contact">
          ${h.address ? `<span class="chip">${A.icon('home', 16)}${lines(h.address)}</span>` : ''}
          ${phones.map((ph) => `<a class="chip" href="tel:${digitsOnly(ph)}">${A.icon('phone', 16)}${GU.num(ph)}</a>`).join('')}
        </div>` : ''}
      </div></section>`;
  }

  function rsvpHtml(d, theme) {
    const r = d.rsvp;
    if (!r.enabled) return '';
    const guests = ['૧ (ફક્ત હું)', '૨ (બે સભ્યો)', '૩ (ત્રણ સભ્યો)', '૪ (ચાર સભ્યો)', '૫+ (પરિવાર સહ)'];
    return `<section class="section" id="sec-rsvp" data-sec="rsvp" style="padding-top:10px"><div class="card reveal">
      ${theme.cardTop()}
      <h3 style="font-size:30px">${esc(r.title)}</h3>
      ${r.subtitle ? `<p class="kicker">${esc(r.subtitle)}</p>` : ''}
      <div class="divider" style="margin-bottom:10px">${theme.divider}</div>
      <form class="form" id="rsvpForm" novalidate>
        <div><label for="rName">તમારું નામ (Name) *</label><input id="rName" name="name" required placeholder="નામ લખો..." autocomplete="name"></div>
        <div><label>હાજરી આપશો? (Attendance)</label>
          <div class="seg" id="rAttend"><button type="button" class="on" data-v="yes">${A.icon('check', 16, 2.2)}હા, હું આવીશ</button><button type="button" data-v="no">ના, દિલગીર છું</button></div></div>
        <div id="rGuestsWrap"><label for="rGuests">સાથે આવનાર સભ્યોની સંખ્યા (Guests)</label>
          <select id="rGuests" name="guests">${guests.map((g, i) => `<option value="${i + 1}${i === 4 ? '+' : ''}">${g}</option>`).join('')}</select></div>
        <div><label for="rMsg">શુભેચ્છા સંદેશ (Wishes/Message)</label><textarea id="rMsg" name="message" placeholder="તમારો સંદેશ લખો..."></textarea></div>
        <button class="btn block" type="submit">${r.mode === 'whatsapp' ? A.icon('whatsapp', 20, 1.8) : ''}${esc(r.button)}</button>
        <p class="note" id="rsvpNote" style="text-align:center"></p>
      </form>
    </div></section>`;
  }

  function footerHtml(d, theme) {
    const f = d.footer;
    return `<footer class="footer" id="sec-footer" data-sec="footer">
      ${theme.footerOrnament ? theme.footerOrnament() : theme.ornament()}
      ${f.couplet ? `<p class="couplet">${lines(f.couplet)}</p>` : ''}
      ${f.line ? `<h3>${esc(f.line)}</h3>` : ''}
      ${d.hero.date ? `<p class="when">${GU.dotDate(d.hero.date)}</p>` : ''}
      ${d.options.credit ? '<p class="credit">Made with love · Nimantran</p>' : ''}
    </footer>`;
  }

  function fabHtml(d) {
    const music = d.music.enabled && d.music.url
      ? `<button class="fab music" id="musicBtn" type="button" aria-label="Music">${A.icon('music', 22, 1.8)}</button>` : '';
    const share = d.share.enabled
      ? `<button class="fab primary" id="shareBtn" type="button" aria-label="Share">${A.icon('share', 22, 1.9)}</button>` : '';
    if (!music && !share) return '';
    const b = (act, ico, label) => `<button type="button" data-act="${act}">${A.icon(ico, 26, 1.6)}${label}</button>`;
    const btns = [b('share', 'link', 'લિંક શેર'), b('whatsapp', 'whatsapp', 'WhatsApp'), b('copy', 'copy', 'લિંક કૉપી')];
    if (d.share.pdf) btns.push(b('pdf', 'pdf', 'PDF'));
    if (d.share.imageDownload) btns.push(b('image', 'image', 'ઇમેજ'));
    return `<div class="fab-wrap">${music}${share}</div>
      <div class="sheet-backdrop" id="sheetBg"></div>
      <div class="sheet" id="sheet" role="dialog" aria-label="Share"><div class="grab"></div>
        <h3>આમંત્રણ શેર કરો</h3><div class="sheet-grid">${btns.join('')}</div><p class="status" id="sheetStatus"></p></div>`;
  }

  /* ---------- render ---------- */

  function render(raw) {
    data = D.withDefaults(raw);
    const d = data;
    const theme = T.get(d.theme);
    GU.setDigits(d.options.gujaratiDigits);
    document.body.dataset.theme = d.theme;
    if (d.share.title) document.title = d.share.title;

    const showIntro = d.intro.enabled && !skipIntro && (!isPreview || previewOpts.showIntro);
    const scrollY = window.scrollY;

    app.innerHTML = [
      showIntro ? introHtml(d, theme) : '',
      heroHtml(d, theme),
      countdownHtml(d),
      guessHtml(d, theme),
      eventsHtml(d, theme),
      poemHtml(d, theme),
      hostsHtml(d, theme),
      rsvpHtml(d, theme),
      footerHtml(d, theme),
      fabHtml(d),
    ].join('');

    document.body.classList.toggle('locked', showIntro);
    watchCover();
    fitCover();
    document.fonts?.ready.then(fitCover);
    setupIntro();
    setupParticles(theme);
    setupReveal();
    setupCountdown();
    setupGuess();
    setupRsvp();
    logVisit();
    setupShare();
    setupMusic();
    if (isPreview) window.scrollTo(0, scrollY);
  }

  // The share button waits until the guest scrolls past the cover, so it never sits on the artwork
  let coverObs;
  function watchCover() {
    coverObs?.disconnect();
    const hero = $('#sec-hero');
    if (!hero || !('IntersectionObserver' in window) || isPreview) { document.body.classList.remove('at-cover'); return; }
    document.body.classList.add('at-cover');
    coverObs = new IntersectionObserver(([e]) => document.body.classList.toggle('at-cover', e.intersectionRatio > 0.55), { threshold: [0, 0.55, 1] });
    coverObs.observe(hero);
  }

  // Tell the cover how tall its text block is, so the garland and ground art take only the space left
  function fitCover() {
    const hero = $('#sec-hero');
    if (!hero) return;
    const c = hero.querySelector('.hero-content'), panel = c.querySelector('.hero-panel'), hint = c.querySelector('.scroll-hint');
    const cs = getComputedStyle(c);
    const h = panel.offsetHeight + (hint ? hint.offsetHeight + parseFloat(getComputedStyle(hint).marginTop) : 0)
      + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 16;
    hero.style.setProperty('--content-h', Math.ceil(h) + 'px');
  }

  let topW = 0;
  window.addEventListener('resize', () => {
    fitCover();
    const top = $('#intro:not(.gone) .intro-top');
    const w = topUnits();
    if (!top || w === topW) return;
    topW = w;
    top.innerHTML = T.get(data.theme).introTop(w);
  });

  function setupIntro() {
    const intro = $('#intro');
    if (!intro) return;
    topW = topUnits();
    $('#openBtn').addEventListener('click', () => {
      intro.classList.add('opening');
      document.body.classList.remove('locked');
      playMusic();
      setTimeout(() => intro.classList.add('gone'), 1200);
    });
  }

  function setupParticles(theme) {
    $('.particles')?.remove();
    if (!data.options.petals || isThumb) return;
    const p = theme.particles;
    const wrap = document.createElement('div');
    wrap.className = 'particles';
    const count = p.kind === 'spark' ? 18 : p.kind === 'bubble' ? 12 : 14;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = `particle ${p.kind}`;
      const dur = 10 + Math.random() * 10;
      s.style.left = `${Math.random() * 100}%`;
      s.style.animationDuration = `${dur}s`;
      s.style.animationDelay = `${-Math.random() * dur}s`;
      s.style.setProperty('--dx', `${Math.round(Math.random() * 120 - 60)}px`);
      const c = p.colors[i % p.colors.length];
      if (p.kind === 'petal' || p.kind === 'diamond') s.style.background = c;
      if (p.kind === 'spark') { s.style.background = c; s.style.color = c; }
      s.style.scale = 0.6 + Math.random() * 0.7;
      wrap.appendChild(s);
    }
    document.body.appendChild(wrap);
  }

  function setupReveal() {
    observer?.disconnect();
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window) || isPreview || isThumb) { els.forEach((e) => e.classList.add('in')); return; }
    observer = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); observer.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach((e) => observer.observe(e));
  }

  function setupCountdown() {
    clearInterval(ticker);
    const box = $('.countdown');
    if (!box) return;
    const target = +box.dataset.target;
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      for (const k in v) { const el = $(`[data-u="${k}"]`, box); if (el) el.textContent = GU.num(String(v[k]).padStart(2, '0')); }
    };
    tick();
    ticker = setInterval(tick, 1000);
  }

  /* ---------- guessing game ---------- */

  function sheetUrl() {
    const u = (data.rsvp.sheetUrl || '').trim();
    return data.rsvp.mode === 'sheet' && /^https:\/\//.test(u) ? u : '';
  }

  function postToSheet(payload, keepalive = false) {
    const url = sheetUrl();
    if (!url) return Promise.reject(new Error('no sheet'));
    return fetch(url, { method: 'POST', mode: 'no-cors', keepalive, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
  }

  // Visitor details go to the sheet only when the invite turns tracking on (never from the Studio)
  const V = () => window.NimantranVisitor;
  const tracking = () => !isPreview && !isThumb && !!(data.tracking && data.tracking.enabled) && !!sheetUrl() && !!V();
  let visitLogged = false;
  function logVisit() {
    if (visitLogged || !tracking()) return;
    visitLogged = true;
    V().get(data.slug).then((v) => postToSheet({ type: 'visit', slug: data.slug, seq: Date.now(), ...v }).catch(() => {}));
  }

  function setupGuess() {
    const box = $('.guess');
    if (!box) return;
    const key = `nimantran:vote:${data.slug}`; // what this browser picked
    const sentKey = `nimantran:voteSent:${data.slug}`; // what was last sent to the sheet
    const note = $('#guessNote');
    const store = {
      get: (k) => { try { return isPreview ? null : localStorage.getItem(k); } catch (e) { return null; } },
      set: (k, v) => { try { if (!isPreview) localStorage.setItem(k, v); } catch (e) { /* blocked */ } },
    };
    let counts = null;

    const show = (choice) => {
      box.classList.add('voted');
      $$('.guess-opt', box).forEach((b) => b.classList.toggle('picked', b.dataset.vote === choice));
      note.textContent = data.guess.thanks;
      if (counts) {
        const total = counts.boy + counts.girl || 1;
        const boyPct = Math.round((counts.boy / total) * 100);
        $('.guess-opt.boy .pct', box).textContent = GU.num(boyPct) + '%';
        $('.guess-opt.girl .pct', box).textContent = GU.num(100 - boyPct) + '%';
        $('.guess-bar i', box).style.width = boyPct + '%';
        $('.guess-bar', box).style.display = '';
      } else {
        $('.guess-bar', box).style.display = 'none';
      }
    };

    const saved = store.get(key);
    if (saved && !store.get(sentKey)) store.set(sentKey, saved); // earlier visits sent every tap at once
    if (sheetUrl() && !isPreview) {
      // With tracking on, the sheet also says whether this device already voted (say, from another browser)
      const who = tracking() ? V().ready(data.slug, 4000) : Promise.resolve(null);
      who.then((v) => {
        const q = v ? `&vid=${encodeURIComponent(v.visitorId)}&dk=${encodeURIComponent(v.deviceKey || '')}` : '';
        return fetch(`${sheetUrl()}?action=counts&slug=${encodeURIComponent(data.slug)}${q}`);
      })
        .then((r) => r.json())
        .then((c) => {
          counts = { boy: +c.boy || 0, girl: +c.girl || 0 };
          if (!store.get(key) && (c.mine === 'boy' || c.mine === 'girl')) { store.set(key, c.mine); store.set(sentKey, c.mine); }
          const now = store.get(key);
          if (now) show(now);
        })
        .catch(() => {});
    }
    if (saved) show(saved);

    // A vote is sent once the guest stops changing their mind, so quick back-and-forth sends one vote
    let timer = null;
    const send = (keepalive = false) => {
      clearTimeout(timer); timer = null;
      const choice = store.get(key), previous = store.get(sentKey) || '';
      if (!choice || choice === previous || isPreview) return;
      store.set(sentKey, choice);
      const base = { type: 'vote', slug: data.slug, choice, previous, seq: Date.now() };
      const go = (extra) => postToSheet({ ...base, ...extra }, keepalive).catch(() => {});
      if (tracking()) V().ready(data.slug, 4000).then((v) => go(v || { visitorId: V().id() }));
      else go(V() ? { visitorId: V().id() } : {});
    };
    const flush = () => { if (timer) send(true); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
    window.addEventListener('pagehide', flush);

    $$('.guess-opt', box).forEach((btn) => btn.addEventListener('click', () => {
      const choice = btn.dataset.vote;
      const prev = store.get(key);
      if (prev === choice) return;
      if (counts) { if (prev) counts[prev] = Math.max(0, counts[prev] - 1); counts[choice]++; }
      store.set(key, choice);
      show(choice);
      clearTimeout(timer);
      timer = setTimeout(send, 1500);
    }));
  }

  /* ---------- RSVP ---------- */

  function setupRsvp() {
    const form = $('#rsvpForm');
    if (!form) return;
    let attending = 'yes';
    $$('#rAttend button').forEach((b) => b.addEventListener('click', () => {
      attending = b.dataset.v;
      $$('#rAttend button').forEach((x) => x.classList.toggle('on', x === b));
      $('#rGuestsWrap').style.display = attending === 'yes' ? '' : 'none';
    }));
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const note = $('#rsvpNote');
      const name = $('#rName').value.trim();
      if (!name) { note.textContent = 'કૃપા કરી તમારું નામ લખો.'; $('#rName').focus(); return; }
      const guests = attending === 'yes' ? $('#rGuests').value : '0';
      const message = $('#rMsg').value.trim();
      const r = data.rsvp;

      if (r.mode === 'sheet') {
        if (!sheetUrl()) { note.textContent = 'Google Sheet લિંક હજી સેટ નથી.'; return; }
        note.textContent = 'મોકલી રહ્યા છીએ...';
        try {
          await postToSheet({ type: 'rsvp', slug: data.slug, name, attending, guests, message });
          form.innerHTML = `<p class="thanks">${esc(r.thanks)}</p>`;
        } catch (e) { note.textContent = 'મોકલવામાં તકલીફ આવી, ફરી પ્રયત્ન કરો.'; }
        return;
      }

      const lines = [
        `🙏 ${data.hero.title} — હાજરી`,
        `નામ: ${name}`,
        `હાજરી: ${attending === 'yes' ? 'હા, હું આવીશ 👍' : 'ના, હું દિલગીર છું 🙏'}`,
        attending === 'yes' ? `સભ્યો: ${guests}` : '',
        message ? `સંદેશ: ${message}` : '',
      ].filter(Boolean).join('\n');
      const num = digitsOnly(r.whatsappNumber);
      window.open(`https://wa.me/${num}?text=${encodeURIComponent(lines)}`, '_blank', 'noopener');
      note.textContent = r.thanks;
    });
  }

  /* ---------- share sheet, PDF, image ---------- */

  function setupShare() {
    const btn = $('#shareBtn');
    if (!btn) return;
    const sheet = $('#sheet'), bg = $('#sheetBg'), status = $('#sheetStatus');
    const open = (on) => { sheet.classList.toggle('open', on); bg.classList.toggle('open', on); if (on) status.textContent = ''; };
    btn.addEventListener('click', () => open(true));
    bg.addEventListener('click', () => open(false));

    const title = data.share.title || document.title;
    const text = data.share.description || '';
    const fileBase = (data.slug || 'invite') + '-seemant';
    const mobile = matchMedia('(pointer:coarse)').matches;

    const copy = async (s) => {
      try { await navigator.clipboard.writeText(s); }
      catch { const t = document.createElement('textarea'); t.value = s; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    };
    const deliver = async (blob, name, type) => {
      const file = new File([blob], name, { type });
      if (mobile && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title }); return 'શેર થઈ ગયું ✅'; } catch (e) { if (e.name === 'AbortError') return ''; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return 'ડાઉનલોડ થઈ ગયું ✅';
    };

    $$('.sheet-grid button', sheet).forEach((b) => b.addEventListener('click', async () => {
      const act = b.dataset.act;
      const url = shareUrl();
      try {
        if (act === 'share') {
          if (navigator.share) { await navigator.share({ title, text, url }).catch(() => {}); }
          else { await copy(url); status.textContent = 'લિંક કૉપી થઈ ગઈ ✅'; }
        } else if (act === 'whatsapp') {
          window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${text}\n${url}`)}`, '_blank', 'noopener');
        } else if (act === 'copy') {
          await copy(url); status.textContent = 'લિંક કૉપી થઈ ગઈ ✅';
        } else if (act === 'pdf' || act === 'image') {
          status.textContent = act === 'pdf' ? 'PDF બની રહી છે... ⏳' : 'ઇમેજ બની રહી છે... ⏳';
          const out = await window.NimantranPDF.make(data, { pdf: act === 'pdf', image: act === 'image' });
          status.textContent = act === 'pdf'
            ? await deliver(out.pdf, `${fileBase}.pdf`, 'application/pdf')
            : await deliver(out.image, `${fileBase}.jpg`, 'image/jpeg');
        }
      } catch (e) {
        console.error(e);
        status.textContent = 'કંઈક તકલીફ આવી, ફરી પ્રયત્ન કરો.';
      }
    }));
  }

  /* ---------- music ---------- */

  function setupMusic() {
    const btn = $('#musicBtn');
    if (!btn) { audio?.pause(); return; }
    const src = asset(data.music.url);
    if (!audio || audio.dataset.src !== src) {
      audio?.pause();
      audio = new Audio(src);
      audio.dataset.src = src;
      audio.loop = true;
    }
    btn.classList.toggle('playing', !audio.paused);
    btn.addEventListener('click', () => {
      if (audio.paused) playMusic(); else { audio.pause(); btn.classList.remove('playing'); }
    });
    if (!data.intro.enabled && !isPreview) {
      const first = () => { playMusic(); document.removeEventListener('pointerdown', first); };
      document.addEventListener('pointerdown', first);
    }
  }

  function playMusic() {
    if (!audio || isPreview) return;
    audio.play().then(() => $('#musicBtn')?.classList.add('playing')).catch(() => {});
  }

  /* ---------- boot ---------- */

  // The PDF builder reuses these so the PDF looks exactly like the page.
  const parts = { heroHtml, eventCard, poemHtml, hostsHtml, esc, lines };
  window.NimantranInvite = { render, parts, get data() { return data; } };

  if (isPreview) {
    window.addEventListener('message', (ev) => {
      if (ev.origin !== location.origin) return;
      const m = ev.data || {};
      if (m.type === 'nimantran:data') {
        previewOpts = { ...previewOpts, ...(m.options || {}) };
        render(m.data);
      } else if (m.type === 'nimantran:scrollTo') {
        const el = $(`[data-sec="${m.section}"]`);
        if (el && m.section !== 'intro') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    window.parent?.postMessage({ type: 'nimantran:ready' }, location.origin);
    render(D.makeDefault('royal-garden'));
  } else {
    const raw = document.getElementById('invite-data').textContent.trim();
    let parsed = null;
    try { parsed = raw && !raw.startsWith('<!--') ? JSON.parse(raw) : null; } catch (e) { console.error(e); }
    render(parsed || D.makeDefault('royal-garden'));
  }
})();
