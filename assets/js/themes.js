/* Nimantran — the designs. Each theme draws its own scenes from the shared art library (art.js):
   hero()   the full-screen cover scene            emblem()  the opening-screen Ganesha
   crest()  small mark above the cover title       door()    the opening-screen door artwork
   ornament() small motif for poem / footer         cardTop() strip at the top of every card
   divider  ornament under section titles           particles: floating petals, stars…        */
(function (root) {
  const A = root.NimantranArt;
  const { uid, r, cuspedArch, dome, mandala, star, sparkle, cloud, glow, mangoLeaf, marigold, lotus, lotusBud, lotusPad, flower5,
    toran, kalash, diya, bell, lantern, ganesha, ganeshaCute, baby, peacock, swan, pixels, PATOLA, patolaBand, taper,
    shikhara, finial, dhaja, elephant, banana } = A;

  // Folder of the photographed artwork (app/art), found from this script's own address
  const ART = (() => {
    try { const src = document.currentScript && document.currentScript.src; if (src) return src.replace(/js\/themes\.js(\?.*)?$/, 'art/'); } catch (e) { /* not in a browser */ }
    return '../assets/art/';
  })();

  // Deterministic pseudo-random numbers, so a scene looks the same every time
  const rng = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  const svg = (inner, vb = '0 0 400 860', cls = 'scene', par = 'xMidYMid slice') =>
    `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="${par}" aria-hidden="true">${inner}</svg>`;

  // Top band: viewBox w × h, drawn at phone scale whatever the screen width
  const band = (inner, w, h) => `<svg class="top-svg" viewBox="0 0 ${r(w)} ${h}" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${inner}</svg>`;
  // Foreground scene that stands on the bottom edge of the cover (viewBox 400 × h)
  const groundSvg = (inner, h) => `<svg class="ground-svg" viewBox="0 0 400 ${h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${inner}</svg>`;
  // Copies of a 400-wide motif, centred, covering a band w wide (and a little beyond the edges)
  const repeat400 = (w, fn) => {
    let out = '';
    const start = w / 2 - 200 - Math.ceil((w / 2 + 200) / 400) * 400;
    for (let x = start; x < w + 400; x += 400) out += `<g transform="translate(${r(x)},0)">${fn()}</g>`;
    return out;
  };

  const halfMandala = (color, opacity = 0.5) => svg(mandala(200, 200, 190, color, { petals: 24, opacity }), '0 0 400 400', 'door-mandala', 'xMidYMid meet');

  /* =====================================================================
     1. Shahi Mahal (Royal palace) — ivory, antique gold, peacock teal
     ===================================================================== */
  const shahi = {
    id: 'royal-garden',
    // Background: ivory with a fine jaali, a soft glow and a slow mandala behind the text
    hero() {
      const bg = uid('sb'), jl = uid('sj'), ct = uid('sc');
      return svg(`
        <defs>
          <radialGradient id="${bg}" cx="50%" cy="46%" r="72%"><stop offset="0" stop-color="#fffdf6"/><stop offset="0.6" stop-color="#faf0dc"/><stop offset="1" stop-color="#efdcb5"/></radialGradient>
          <pattern id="${jl}" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M11,2C14,6 14,16 11,20C8,16 8,6 11,2ZM2,11C6,8 16,8 20,11C16,14 6,14 2,11Z" fill="none" stroke="#e2cd9b" stroke-width="0.7"/><circle cx="11" cy="11" r="1.2" fill="#e2cd9b"/></pattern>
          <radialGradient id="${ct}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffdf6"/><stop offset="0.65" stop-color="#fffdf6" stop-opacity="0.85"/><stop offset="1" stop-color="#fffdf6" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="400" height="860" fill="url(#${bg})"/>
        <rect width="400" height="860" fill="url(#${jl})" opacity="0.75"/>
        <ellipse cx="200" cy="420" rx="250" ry="340" fill="url(#${ct})"/>
        <g class="spin-slow" style="transform-origin:200px 420px">${mandala(200, 420, 176, '#c9a14a', { petals: 24, opacity: 0.16 })}</g>
      `);
    },
    // Mango-leaf and marigold toran with two temple bells
    heroTop() {
      return band(`<path d="M30,14V86M370,14V86" stroke="#8a6d3b" stroke-width="0.8"/>
        <g class="swing" style="transform-origin:30px 14px">${bell(30, 90, 0.78)}</g><g class="swing" style="transform-origin:370px 14px;animation-delay:-1.5s">${bell(370, 90, 0.78)}</g>
        <g transform="translate(-400,0)">${toran(1200, { tile: true })}</g>`, 400, 112);
    },
    // Foreground: a Nagara temple with flags, two royal elephants and banana plants
    groundH: 246,
    ground() {
      const G = '#a8742e', st = uid('ts'), st2 = uid('tt'), dr = uid('td'), gl = uid('tl');
      const stone = `url(#${st})`, stone2 = `url(#${st2})`;
      let s = `<defs>
        <linearGradient id="${st}" x1="0" x2="1"><stop offset="0" stop-color="#fff3df"/><stop offset="0.5" stop-color="#f8dcb2"/><stop offset="0.5" stop-color="#efc893"/><stop offset="1" stop-color="#dcab72"/></linearGradient>
        <linearGradient id="${st2}" x1="0" x2="1"><stop offset="0" stop-color="#fbe6c8"/><stop offset="0.5" stop-color="#f1cf9f"/><stop offset="0.5" stop-color="#e6bb82"/><stop offset="1" stop-color="#d3a067"/></linearGradient>
        <linearGradient id="${dr}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e1616"/><stop offset="1" stop-color="#b9521c"/></linearGradient>
      </defs>`;
      s += `<g opacity="0.75">${glow(200, 96, 150, '#ffe3a0', gl)}</g>`;
      // banana plants tied at the edges, as at every auspicious doorway
      s += banana(14, 238, 1.22) + banana(386, 238, 1.22, { flip: true });
      // two small side shrines
      [124, 276].forEach((x, i) => {
        s += shikhara(x, 192, 15, 50, { fill: stone2, line: G });
        s += finial(x, 132, 0.62) + dhaja(x, 124, 20, i ? {} : { c1: '#e8a317' });
        s += `<rect x="${x - 19}" y="192" width="38" height="34" fill="${stone}" stroke="${G}" stroke-width="0.9"/>
          <path d="M${x - 22},192H${x + 22}L${x + 19},197H${x - 19}Z" fill="${stone2}" stroke="${G}" stroke-width="0.7"/>
          <rect x="${x - 6}" y="204" width="12" height="22" rx="6" fill="url(#${dr})" stroke="${G}" stroke-width="0.9"/>`;
      });
      // main spire and its two smaller spires
      s += shikhara(200, 172, 44, 118, { fill: stone, line: G });
      s += finial(200, 43, 0.95) + dhaja(200, 26, 24);
      s += shikhara(162, 180, 17, 56, { fill: stone2, line: G }) + shikhara(238, 180, 17, 56, { fill: stone2, line: G });
      s += finial(162, 114, 0.55) + finial(238, 114, 0.55);
      // stepped roof over the entrance hall
      for (let k = 0; k < 5; k++) {
        const hw = 54 - k * 7, y = 180 - (k + 1) * 8;
        s += `<rect x="${200 - hw}" y="${y}" width="${hw * 2}" height="8" fill="${k % 2 ? stone2 : stone}" stroke="${G}" stroke-width="0.7"/>`;
        let dent = '';
        for (let x = 200 - hw + 4; x < 200 + hw - 2; x += 5) dent += `M${x},${y + 5.5}h2.4`;
        s += `<path d="${dent}" stroke="${G}" stroke-width="1" opacity="0.55"/>`;
      }
      s += `<path d="M186,140C186,128 192,122 200,120C208,122 214,128 214,140Z" fill="${stone}" stroke="${G}" stroke-width="0.8"/>${finial(200, 121, 0.7)}`;
      // hall: eave, pillars and the lamp-lit doorway
      s += `<path d="M134,180H266L258,188H142Z" fill="${stone2}" stroke="${G}" stroke-width="0.9"/>
        <rect x="144" y="188" width="112" height="34" fill="${stone}" stroke="${G}" stroke-width="0.9"/>`;
      [151, 171, 229, 249].forEach((x) => (s += `<rect x="${x - 3.5}" y="190" width="7" height="32" fill="#fffaf0" stroke="${G}" stroke-width="0.7"/><path d="M${x - 6},191h12l-2,3h-8Z" fill="${G}" opacity="0.8"/>`));
      s += `<rect x="186" y="194" width="28" height="28" rx="1" fill="url(#${dr})" stroke="${G}" stroke-width="1.4"/>
        <ellipse cx="200" cy="214" rx="9" ry="6" fill="#ffd27a" opacity="0.55"/><path d="M200,206c2.6,3 2.6,6 0,8c-2.6,-2 -2.6,-5 0,-8Z" fill="#ffe08a"/>
        <path d="M186,196Q193,202 200,196Q207,202 214,196" stroke="#f6a821" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      s += `<ellipse cx="200" cy="240" rx="110" ry="6" fill="#7a5a2a" opacity="0.18"/>`;
      // plinth with steps
      s += `<rect x="126" y="222" width="148" height="8" fill="${stone2}" stroke="${G}" stroke-width="0.8"/>
        <rect x="112" y="230" width="176" height="8" fill="${stone}" stroke="${G}" stroke-width="0.8"/>
        <path d="M186,222V238M214,222V238M186,226H214M186,230H214M186,234H214" stroke="${G}" stroke-width="0.6"/>`;
      s += diya(132, 222, 0.3) + diya(268, 222, 0.3) + diya(120, 230, 0.3) + diya(280, 230, 0.3);
      // royal elephants facing the temple
      s += elephant(66, 240, 0.56) + elephant(334, 240, 0.56, { flip: true });
      // marigold hedge along the ground
      s += `<path d="M-420,246V238C-380,232 -330,240 -280,236C-230,232 -180,240 -120,236C-60,232 -20,240 40,236C100,232 150,240 200,237C250,240 300,232 360,236C420,240 470,232 520,236C580,240 630,232 690,236C740,240 780,232 820,238V246Z" fill="#567f4c"/>`;
      const rnd = rng(7);
      for (let i = 0; i < 70; i++) { const x = -400 + rnd() * 1200; if (x > 106 && x < 294) continue; s += marigold(r(x), r(239 + rnd() * 6), r(2.6 + rnd() * 1.6), i % 3 ? '#f6a821' : '#e9849a', i % 3 ? '#e0700e' : '#c9506d'); }
      return groundSvg(s, 246);
    },
    introTop: (w = 400) => band(toran(w, { tile: true }), w, 70),
    emblem: () => ganesha({ palette: 'gold' }),
    crest: () => ganesha({ palette: 'gold', halo: false }),
    door: () => halfMandala('#c9a14a', 0.55),
    ornament: () => svg(`${mangoLeaf(30, 30, -120, 26, 7, '#5c9a45')}${mangoLeaf(90, 30, 120, 26, 7, '#5c9a45')}${kalash(60, 52, 0.36)}`, '0 0 120 70', 'orn', 'xMidYMid meet'),
    cardTop: () => '',
    divider: '<svg viewBox="0 0 200 20" class="divider-svg" aria-hidden="true"><path d="M10,10H78M122,10H190" stroke="currentColor" stroke-width="1"/><path d="M100,2C105,7 105,13 100,18C95,13 95,7 100,2Z" fill="currentColor"/><path d="M86,10C90,6 95,7 96,10C95,13 90,14 86,10ZM114,10C110,6 105,7 104,10C105,13 110,14 114,10Z" fill="currentColor" opacity="0.75"/><circle cx="80" cy="10" r="2" fill="currentColor"/><circle cx="120" cy="10" r="2" fill="currentColor"/></svg>',
    particles: { kind: 'petal', colors: ['#f2a541', '#e9849a', '#f6c453', '#f4b8c4', '#e0700e'] },
    avatarBg: ['#e9f1f0', '#f9ece6'],
  };

  /* =====================================================================
     2. Baby Dreams — lavender sky, crib mobile, baby asleep on a cloud
     ===================================================================== */
  const babyClouds = () => `${[[60, 46, 7, '#f5d77e'], [128, 30, 5, '#c9b8f3'], [272, 34, 5, '#f6b8cf'], [340, 50, 7, '#f5d77e']].map(([x, y, rr, c]) => `<path d="M${x},0V${y - rr}" stroke="#c9b8f3" stroke-width="0.9"/>${star(x, y, rr, c)}`).join('')}
      ${cloud(-40, 8, 0.85, '#e7defb')}${cloud(150, -4, 0.95, '#e7defb')}${cloud(330, 6, 0.8, '#e7defb')}
      ${cloud(-20, 2, 0.7, '#ffffff')}${cloud(170, -10, 0.8, '#ffffff')}${cloud(345, 0, 0.65, '#ffffff')}`;
  const babyTheme = {
    id: 'baby-dreams',
    hero() {
      const bg = uid('bb');
      const rnd = rng(11);
      let sky = '';
      for (let i = 0; i < 22; i++) {
        const x = rnd() * 400, y = 120 + rnd() * 560, s = 2 + rnd() * 4;
        sky += i % 3 ? sparkle(r(x), r(y), r(s), i % 2 ? '#ffffff' : '#c9b8f3', 'twinkle') : star(r(x), r(y), r(s), '#f5d77e', 'twinkle');
      }
      return svg(`
        <defs><linearGradient id="${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f4ff"/><stop offset="0.55" stop-color="#ece3fb"/><stop offset="1" stop-color="#ddd0f6"/></linearGradient></defs>
        <rect width="400" height="860" fill="url(#${bg})"/>
        ${cloud(-70, 300, 1.1, '#ffffff', 'drift-slow')}${cloud(330, 420, 0.9, '#ffffff', 'drift-slow')}
        ${sky}
      `);
    },
    // Clouds and a crib mobile with plush star, moon, cloud and heart
    heroTop() {
      const plush = (x, len, shape, delay) => {
        const y = 52 + len;
        let o = '';
        if (shape === 'star') o = star(x, y, 15, '#ffe08a') + star(x, y, 10, 'none').replace('fill="none"', 'fill="none" stroke="#e6b94a" stroke-width="1" stroke-dasharray="2 2"');
        if (shape === 'moon') o = `<path d="M${x + 4},${y - 16}A16,16 0 1,0 ${x + 12},${y + 12}A12,12 0 1,1 ${x + 4},${y - 16}Z" fill="#fff4c6" stroke="#e6c25e" stroke-width="1.2" stroke-dasharray="2 2"/>`;
        if (shape === 'cloud') o = cloud(x - 18, y, 0.38, '#ffffff') + `<path d="M${x - 22},${y + 6}H${x + 20}" stroke="#c9b8f3" stroke-width="1" stroke-dasharray="2 2"/>`;
        if (shape === 'heart') o = `<path d="M${x},${y + 12}C${x - 18},${y} ${x - 14},${y - 14} ${x},${y - 6}C${x + 14},${y - 14} ${x + 18},${y} ${x},${y + 12}Z" fill="#ffc2d6" stroke="#f08cb0" stroke-width="1" stroke-dasharray="2 2"/>`;
        return `<g class="swing" style="transform-origin:${x}px 52px;animation-delay:${delay}s"><path d="M${x},52V${y - 14}" stroke="#b7a6e6" stroke-width="0.9"/>${o}</g>`;
      };
      return band(`${repeat400(400, babyClouds)}
        <path d="M200,0V30" stroke="#b7a6e6" stroke-width="1.2"/><path d="M128,56Q200,20 272,56" stroke="#d6b45c" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="200" cy="34" r="4" fill="#d6b45c"/>
        ${plush(140, 42, 'star', 0)}${plush(178, 66, 'moon', -0.8)}${plush(222, 58, 'cloud', -1.6)}${plush(260, 36, 'heart', -2.4)}`, 400, 138);
    },
    // Baby asleep in a crescent-moon cradle under a starry quilt, balloons and BABY blocks
    groundH: 250,
    ground() {
      const balloon = (x, y, c, s, d) => `<g class="bob" style="animation-delay:${d}s"><g transform="translate(${x},${y}) scale(${s})">
        <path d="M0,46 q-8,30 4,60 q10,26 -2,54" stroke="#a796d6" stroke-width="1.1" fill="none"/>
        <ellipse cx="0" cy="0" rx="30" ry="36" fill="${c}"/><path d="M-4,35 L4,35 L0,46Z" fill="${c}"/>
        <ellipse cx="-11" cy="-14" rx="7" ry="12" fill="#fff" opacity="0.5"/></g></g>`;
      const mg = uid('bm'), qg = uid('bq');
      const moonPath = 'M112,712A88,88 0 0,0 288,712A88,46 0 0,1 112,712Z';
      const sleeper = `<defs><linearGradient id="${mg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c2"/><stop offset="1" stop-color="#f6cf6e"/></linearGradient>
          <linearGradient id="${qg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd3e2"/><stop offset="1" stop-color="#f6aac6"/></linearGradient></defs>
        <ellipse cx="200" cy="806" rx="92" ry="10" fill="#b7a6e6" opacity="0.35"/>
        <path d="M150,722C148,700 168,690 196,692C230,690 262,694 270,712C268,728 240,740 206,740C176,740 152,736 150,722Z" fill="url(#${qg})"/>
        <path d="M178,700C204,694 238,696 262,706" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="3 3" opacity="0.9"/>
        ${[[196, 714], [222, 708], [246, 716], [210, 728], [236, 730]].map(([x, y]) => star(x, y, 4.2, '#ffffff')).join('')}
        <g transform="translate(126,662) scale(0.64)">${baby('girl', { sleeping: true, plain: true })}</g>
        <path d="${moonPath}" fill="url(#${mg})"/>
        <path d="M122,716A80,42 0 0,0 278,716" fill="none" stroke="#e2b04a" stroke-width="1.6" stroke-dasharray="2.5 3.5" stroke-linecap="round"/>
        <circle cx="112" cy="712" r="4" fill="#f6cf6e"/><circle cx="288" cy="712" r="4" fill="#f6cf6e"/>
        <text x="186" y="664" font-family="Fredoka, sans-serif" font-weight="600" font-size="17" fill="#9b87d8" class="zz">z</text>
        <text x="200" y="648" font-family="Fredoka, sans-serif" font-weight="600" font-size="12" fill="#b3a2e6" class="zz" style="animation-delay:-1.2s">z</text>`;
      const blocks = [['B', '#f6b8cf', 0, 0], ['Y', '#bfe3f5', 40, 0], ['B', '#ffe08a', 20, -38], ['A', '#c9b8f3', 60, -38]].map(([ch, c, dx, dy]) =>
        `<g transform="translate(${22 + dx * 0.8},${782 + dy * 0.8}) scale(0.8)"><rect width="36" height="36" rx="6" fill="${c}"/><rect x="3" y="3" width="30" height="30" rx="4" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 2"/>
         <text x="18" y="27" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="22" fill="#6b52bf">${ch}</text></g>`).join('');
      return groundSvg(`<g transform="translate(0,-610)">
        ${balloon(352, 652, '#ffffff', 0.62, -2)}${balloon(328, 694, '#bfe3f5', 0.5, -0.6)}
        ${cloud(-460, 800, 2.1, '#efe8fd')}${cloud(-60, 800, 2.1, '#efe8fd')}${cloud(220, 806, 2.2, '#efe8fd')}${cloud(560, 800, 2.1, '#efe8fd')}
        ${sleeper}
        ${cloud(-330, 836, 1.6, '#ffffff')}${cloud(-30, 836, 1.6, '#ffffff')}${cloud(150, 846, 1.4, '#ffffff')}${cloud(260, 840, 1.8, '#ffffff')}${cloud(470, 840, 1.6, '#ffffff')}
        ${blocks}</g>`, 250);
    },
    introTop: (w = 400) => band(repeat400(w, babyClouds), w, 70),
    emblem: () => ganeshaCute(),
    crest: () => '',
    door: () => svg(`${cloud(60, 330, 2.6, '#ffffff')}${cloud(-80, 120, 1.6, '#ffffff')}${cloud(160, 560, 1.8, '#ffffff')}${[[60, 80], [300, 160], [120, 260], [330, 420], [50, 520], [260, 600], [180, 720]].map(([x, y], i) => star(x, y, 4 + (i % 3) * 2, i % 2 ? '#f5d77e' : '#ffffff', 'twinkle')).join('')}`, '0 0 400 800', 'door-art'),
    ornament: () => svg(`<path d="M52,10A20,20 0 1,0 66,44A16,16 0 1,1 52,10Z" fill="#fff1b8" stroke="#e6c25e" stroke-width="1.2"/>${star(84, 18, 6, '#c9b8f3')}${star(30, 40, 4, '#f5d77e')}${star(96, 44, 3.5, '#f6b8cf')}`, '0 0 120 60', 'orn', 'xMidYMid meet'),
    cardTop: () => '',
    divider: '<svg viewBox="0 0 200 20" class="divider-svg" aria-hidden="true"><path d="M10,10H80M120,10H190" stroke="currentColor" stroke-width="1.4" stroke-dasharray="1 5" stroke-linecap="round"/>' + star(100, 10, 8, 'currentColor') + star(86, 11, 3.5, 'currentColor') + star(114, 11, 3.5, 'currentColor') + '</svg>',
    particles: { kind: 'bubble', colors: ['#ffffff', '#d8ccf6', '#f3d9f0'] },
    avatarBg: ['#e6f0ff', '#ffeaf2'],
  };

  /* =====================================================================
     3. Pichwai Krishna — Nathdwara-style lotus pond on deep teal
     ===================================================================== */
  // Crimson canopy band with jasmine swags and marigold drops (Pichwai top border)
  function canopy(w = 400) {
    let swags = '';
    const start = w / 2 - Math.ceil(w / 200) * 100;
    for (let x0 = start; x0 < w; x0 += 100) {
      for (let k = 0; k <= 12; k++) {
        const t = k / 12, x = x0 + 100 * t, y = 30 + Math.sin(t * Math.PI) * 38;
        swags += flower5(r(x), r(y), 4.2, k % 4 === 0 ? '#ffd1df' : '#fffaf0', '#f2c14e');
      }
    }
    for (let x = start; x <= w + 100; x += 100) swags += `<path d="M${r(x)},28V58" stroke="#e2b04a" stroke-width="1.2"/>${marigold(r(x), 60, 6, '#f6a821', '#e0700e')}<path d="M${r(x)},66l-3,10h6Z" fill="#e2b04a"/>`;
    let dia = '';
    for (let x = start + 10; x < w + 20; x += 20) dia += `<path d="M${r(x)},6l5,6l-5,6l-5,-6Z"/>`;
    return `<rect x="-10" width="${r(w + 20)}" height="24" fill="#6e1230"/><path d="M-10,24H${r(w + 10)}" stroke="#e2b04a" stroke-width="2"/>
      <g fill="#e2b04a">${dia}</g>${swags}`;
  }
  const pichwai = {
    id: 'krishna-lotus',
    hero() {
      const bg = uid('pk'), dots = uid('pd');
      return svg(`
        <defs>
          <linearGradient id="${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a47"/><stop offset="0.6" stop-color="#0b3f3d"/><stop offset="1" stop-color="#083332"/></linearGradient>
          <pattern id="${dots}" width="26" height="26" patternUnits="userSpaceOnUse"><g opacity="0.18">${flower5(13, 13, 2.6, '#e2b04a', '#e2b04a')}</g></pattern>
        </defs>
        <rect width="400" height="860" fill="url(#${bg})"/><rect width="400" height="860" fill="url(#${dots})"/>
      `);
    },
    // Canopy of jasmine and marigold, kadamb branches with golden flowers, and the full moon
    heroTop() {
      const mg = uid('pm');
      const branch = (flip) => {
        let s = `<path d="M-10,120C30,118 70,132 128,150" stroke="#5b3a1e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60,128C72,110 90,104 104,104" stroke="#5b3a1e" stroke-width="3" fill="none" stroke-linecap="round"/>`;
        [[20, 118, -150], [42, 122, 20], [66, 128, -160], [88, 136, 30], [110, 144, -150], [124, 150, 10], [84, 108, -120], [100, 104, 60]].forEach(([x, y, a], i) => (s += mangoLeaf(x, y, a, 26, 7, i % 2 ? '#3e8a55' : '#2f7247', '#1f4f31')));
        [[34, 134], [76, 116], [114, 160], [56, 104]].forEach(([x, y]) => {
          s += `<circle cx="${x}" cy="${y}" r="9" fill="#f6c343"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#e39a1e" stroke-width="1.6" stroke-dasharray="1 2.2"/><circle cx="${x - 3}" cy="${y - 3}" r="2.6" fill="#fff3c4" opacity="0.8"/>`;
        });
        return flip ? `<g transform="translate(400,0) scale(-1,1)">${s}</g>` : s;
      };
      return band(`<defs><radialGradient id="${mg}"><stop offset="0" stop-color="#fff6dc"/><stop offset="0.6" stop-color="#fbe7b0"/><stop offset="1" stop-color="#f2cf7c"/></radialGradient></defs>
        ${glow(200, 124, 70, '#f6dc9a', uid('pg'))}<circle cx="200" cy="124" r="36" fill="url(#${mg})"/>
        ${branch(false)}${branch(true)}<g transform="translate(-400,0)">${canopy(1200)}</g>`, 400, 172);
    },
    // Lotus pond with swans
    groundH: 222,
    ground() {
      const wat = uid('pw');
      const rnd = rng(23);
      let pond = '';
      for (let i = 0; i < 12; i++) pond += `<path d="M${r(rnd() * 380)},${r(690 + rnd() * 160)} q14,-4 28,0" stroke="#5fb8ad" stroke-width="1.2" fill="none" opacity="0.6"/>`;
      [[60, 712, 0.9, 10], [340, 706, 0.85, -12], [200, 820, 1.25, 4], [92, 832, 1, -8], [310, 840, 1.1, 14], [20, 790, 0.8, 0], [380, 790, 0.8, 180], [150, 760, 0.7, 20], [250, 752, 0.7, -20], [-40, 760, 0.9, 30], [440, 770, 0.9, 160], [-90, 830, 1, -10], [490, 836, 1, 10]].forEach(([x, y, s, a]) => (pond += lotusPad(x, y, s, '#3a8c55', '#9fd6ad', a)));
      pond += lotusBud(30, 700, 0.9, -12) + lotusBud(372, 690, 0.85, 14) + lotusBud(176, 742, 0.7, -6) + lotusBud(232, 736, 0.75, 8);
      pond += lotus(78, 700, 0.95) + lotus(326, 694, 0.9) + lotus(200, 806, 1.15) + lotus(118, 822, 0.8) + lotus(290, 828, 0.85) + lotus(-60, 806, 0.9) + lotus(460, 812, 0.9);
      pond += swan(126, 776, 0.9) + swan(274, 776, 0.9, true);
      return groundSvg(`<defs><linearGradient id="${wat}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11625e"/><stop offset="1" stop-color="#0a4644"/></linearGradient></defs>
        <g transform="translate(0,-638)">
        <path d="M-420,668C-340,656 -260,672 -200,662C-120,652 -60,670 0,668C60,656 120,672 200,662C280,652 340,670 400,660C460,652 520,670 600,662C680,654 760,670 820,664V860H-420Z" fill="url(#${wat})"/>
        <path d="M-420,668C-340,656 -260,672 -200,662C-120,652 -60,670 0,668C60,656 120,672 200,662C280,652 340,670 400,660C460,652 520,670 600,662C680,654 760,670 820,664" stroke="#e2b04a" stroke-width="1.4" fill="none" opacity="0.8"/>
        ${pond}</g>`, 222);
    },
    introTop: (w = 400) => band(canopy(w), w, 84),
    emblem: () => ganesha({ palette: 'ink' }),
    crest: () => svg(`<g transform="translate(30,92) rotate(-28)"><rect x="-4" y="-4" width="110" height="8" rx="4" fill="#d79b45" stroke="#8a5a1e" stroke-width="0.8"/>${[26, 40, 54, 68, 82].map((x) => `<circle cx="${x}" cy="0" r="1.8" fill="#5a3712"/>`).join('')}<rect x="10" y="-5" width="4" height="10" fill="#e46f9a"/><rect x="92" y="-5" width="4" height="10" fill="#e46f9a"/></g>
      <g transform="translate(86,104) rotate(22)"><path d="${taper([[[0, 0], [2, -30], [0, -60], [0, -86]]], [2.2, 1])}" fill="#b08a48"/>${Array.from({ length: 16 }, (_, i) => { const y = -14 - i * 4.6, w = 10 + Math.sin((i / 15) * Math.PI) * 14; return `<path d="M0,${r(y)}q${r(-w * 0.6)},-3 ${r(-w)},-12M0,${r(y)}q${r(w * 0.6)},-3 ${r(w)},-12" stroke="#59b36d" stroke-width="1" fill="none"/>`; }).join('')}
      <ellipse cx="0" cy="-70" rx="12" ry="16" fill="#3e9a5a"/><ellipse cx="0" cy="-71" rx="8.5" ry="11.5" fill="#e9b949"/><ellipse cx="0" cy="-72" rx="6" ry="8.2" fill="#139a96"/><ellipse cx="0" cy="-73" rx="3.4" ry="4.8" fill="#1a2f7a"/></g>`, '0 0 160 110', 'crest-svg', 'xMidYMid meet'),
    door: () => halfMandala('#e2b04a', 0.6),
    ornament: () => svg(`${lotus(60, 56, 0.62)}${lotusBud(22, 56, 0.5, -30)}${lotusBud(98, 56, 0.5, 30)}`, '0 0 120 70', 'orn', 'xMidYMid meet'),
    cardTop: () => {
      let s = '';
      for (let i = 0; i < 16; i++) s += `<g transform="translate(${i * 25 + 12},10)"><path d="M0,6C-6,2 -6,-4 0,-8C6,-4 6,2 0,6Z" fill="#e8638c"/><path d="M0,6C-9,4 -11,-1 -9,-4C-5,0 -3,3 0,6ZM0,6C9,4 11,-1 9,-4C5,0 3,3 0,6Z" fill="#f49ab6"/></g>`;
      return `<svg class="card-band" viewBox="0 0 400 20" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="20" fill="#0d4a47"/><rect y="18" width="400" height="2" fill="#e2b04a"/>${s}</svg>`;
    },
    divider: '<svg viewBox="0 0 200 20" class="divider-svg" aria-hidden="true"><path d="M10,10H76M124,10H190" stroke="currentColor" stroke-width="1"/><path d="M100,18C92,14 90,6 100,1C110,6 108,14 100,18Z" fill="currentColor"/><path d="M100,18C88,17 84,10 86,6C92,9 96,13 100,18ZM100,18C112,17 116,10 114,6C108,9 104,13 100,18Z" fill="currentColor" opacity="0.7"/></svg>',
    particles: { kind: 'petal', colors: ['#f7a8c4', '#f9c7d8', '#ffffff', '#f48fb1'] },
    avatarBg: ['#e3f1f3', '#fde8ef'],
  };

  /* =====================================================================
     4. Patola — Patan double-ikat geometry, elephants and parrots
     ===================================================================== */
  const PC = { '.': '#9e1a2c', Y: '#f2b632', G: '#1e6b3a', W: '#f7efdc', K: '#1b1b2f', S: '#f7efdc', R: '#d6283c', E: '#e6d8b8' };
  const PARROT = { G: '#2f9a52', Y: '#f2b632', W: '#fff', K: '#111', R: '#e8384f' };
  const FLOWER = { W: '#f7efdc', Y: '#f2b632', R: '#d6283c', K: '#1e6b3a' };
  const patolaStrip = (y, w = 400) => {
    let s = `<rect x="0" y="${y}" width="${w}" height="10" fill="#1e6b3a"/>`;
    for (let x = 0; x < w; x += 10) s += `<path d="M${x},${y + 10}l5,-7l5,7Z" fill="#f2b632"/>`;
    return s + `<rect x="0" y="${y}" width="${w}" height="2" fill="#f2b632"/>`;
  };
  const patola = {
    id: 'patola',
    hero() {
      const lat = uid('pl');
      return svg(`
        <defs><pattern id="${lat}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#9e1a2c"/><path d="M12,4l2,2l-2,2l-2,-2Z" fill="#f2b632" opacity="0.55"/><circle cx="0" cy="0" r="1.2" fill="#f7efdc" opacity="0.4"/><circle cx="24" cy="24" r="1.2" fill="#f7efdc" opacity="0.4"/></pattern></defs>
        <rect width="400" height="860" fill="url(#${lat})"/>
      `);
    },
    // Woven band and a row of parrots
    heroTop() {
      const parrot = (x, y, flip) => `<g transform="translate(${x},${y}) scale(${flip ? -1 : 1},1)">${pixels(PATOLA.parrot, PARROT, 3.4, 0, 0)}</g>`;
      const flower = (x, y) => pixels(PATOLA.flower, FLOWER, 3.4, x, y);
      return band(`<g transform="translate(-400,0)">${patolaBand(1200, 56, 3.5, PC)}${patolaStrip(56, 1200)}${patolaStrip(128, 1200)}</g>
        <rect x="-400" y="66" width="1200" height="62" fill="#f7efdc"/>
        ${parrot(26, 76, false)}${flower(84, 85)}${parrot(150, 76, true)}${flower(188, 85)}${parrot(250, 76, false)}${flower(292, 85)}${parrot(374, 76, true)}`, 400, 138);
    },
    // A row of elephants and the woven border
    groundH: 152,
    ground() {
      const EL = { S: '#9e1a2c', E: '#d9707c', Y: '#f2b632', G: '#1e6b3a', R: '#d6283c', W: '#fffdf5', K: '#fff3d6' };
      const el = (x, y, flip) => `<g transform="translate(${x},${y}) scale(${flip ? -1 : 1},1)">${pixels(PATOLA.elephant, EL, 4.2, 0, 0)}</g>`;
      return groundSvg(`<g transform="translate(-400,0)">${patolaStrip(0, 1200)}${patolaStrip(82, 1200)}<g transform="translate(0,92)">${patolaBand(1200, 60, 3.5, PC)}</g></g>
        <rect x="-400" y="10" width="1200" height="72" fill="#f7efdc"/>
        ${el(28, 18, false)}${pixels(PATOLA.flower, FLOWER, 3.6, 188, 32)}${el(372, 18, true)}`, 152);
    },
    introTop: (w = 400) => band(`<g transform="translate(-20,0)">${patolaBand(w + 40, 56, 3.5, PC)}${patolaStrip(56, w + 40)}</g>`, w, 66),
    emblem: () => ganesha({ palette: 'gold' }),
    crest: () => '',
    door: () => halfMandala('#f2b632', 0.6),
    ornament: () => svg(`${pixels(PATOLA.parrot, PARROT, 3, 14, 6)}<g transform="translate(106,6) scale(-1,1)">${pixels(PATOLA.parrot, PARROT, 3, 0, 0)}</g>${pixels(PATOLA.flower, FLOWER, 3, 50, 14)}`, '0 0 120 50', 'orn', 'xMidYMid meet'),
    cardTop: () => `<svg class="card-band" viewBox="0 0 400 24" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${patolaBand(400, 22, 2.2, PC)}<rect y="21" width="400" height="3" fill="#f2b632"/></svg>`,
    divider: `<svg viewBox="0 0 200 20" class="divider-svg" aria-hidden="true"><g fill="currentColor">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${24 + i * 9}" y="8" width="5" height="4"/><rect x="${126 + i * 9}" y="8" width="5" height="4"/>`).join('')}</g>${pixels(PATOLA.flower, { W: '#f7efdc', Y: '#f2b632', R: '#d6283c', K: '#1e6b3a' }, 2.6, 91, 1, { ikat: false })}</svg>`,
    particles: { kind: 'diamond', colors: ['#f2b632', '#f7efdc', '#2f9a52'] },
    avatarBg: ['#f7efdc', '#f7efdc'],
  };

  /* =====================================================================
     5. Diya Night — indigo night, lanterns, string lights, rangoli and diyas
     ===================================================================== */
  // Two sagging strings of fairy lights across a band w wide
  function stringLights(w = 400) {
    let lights = '';
    const n = Math.max(12, Math.round(w / 21));
    [[26, 60], [46, 38]].forEach(([y0, sag], li) => {
      lights += `<path d="M-10,${y0}Q${r(w / 2)},${y0 + sag * 2} ${r(w + 10)},${y0}" stroke="#6d5a3a" stroke-width="0.8" fill="none"/>`;
      for (let i = 1; i < n; i++) {
        const t = i / n, x = -10 + (w + 20) * t, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
        const c = ['#ffd36b', '#ff9f68', '#ffe9a8', '#ff7aa2'][(i + li) % 4];
        lights += `<circle cx="${r(x)}" cy="${r(y + 4)}" r="6" fill="${c}" opacity="0.25"/><circle class="twinkle" style="animation-delay:${-(i % 5) * 0.6}s" cx="${r(x)}" cy="${r(y + 4)}" r="2.6" fill="${c}"/>`;
      }
    });
    return lights;
  }
  const night = {
    id: 'diya-night',
    hero() {
      const bg = uid('nb');
      const rnd = rng(5);
      let stars = '';
      for (let i = 0; i < 46; i++) {
        const x = rnd() * 400, y = rnd() * 680, s = 0.6 + rnd() * 1.6;
        stars += i % 7 === 0 ? sparkle(r(x), r(y), r(s * 3), '#fff3c4', 'twinkle') : `<circle class="twinkle" cx="${r(x)}" cy="${r(y)}" r="${r(s)}" fill="#fff8e1" opacity="${r(0.4 + rnd() * 0.6)}"/>`;
      }
      return svg(`
        <defs><linearGradient id="${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1033"/><stop offset="0.55" stop-color="#18195a"/><stop offset="1" stop-color="#2b1a4f"/></linearGradient></defs>
        <rect width="400" height="860" fill="url(#${bg})"/>
        ${stars}
        <g class="spin-slow" style="transform-origin:200px 420px">${mandala(200, 420, 176, '#e9c46a', { petals: 24, opacity: 0.22 })}</g>
      `);
    },
    // Fairy lights, the crescent moon, two lanterns and a bell
    heroTop() {
      const mo = uid('nm');
      return band(`<defs><radialGradient id="${mo}" cx="40%" cy="40%"><stop offset="0" stop-color="#fff6d6"/><stop offset="1" stop-color="#f1c862"/></radialGradient></defs>
        ${glow(80, 112, 66, '#f6d27a', uid('ng'))}
        <path d="M92,80A34,34 0 1,0 110,140A26,26 0 1,1 92,80Z" fill="url(#${mo})"/>
        <path d="M312,30V80M354,40V114M36,30V96" stroke="#8a6d3b" stroke-width="0.8"/>
        <g class="swing" style="transform-origin:312px 30px">${lantern(312, 80, 0.62)}</g>
        <g class="swing" style="transform-origin:354px 40px;animation-delay:-2s">${lantern(354, 114, 0.5, { glass: '#ff9fb8', glowC: '#ff8fb1' })}</g>
        <g class="swing" style="transform-origin:36px 30px;animation-delay:-1s">${bell(36, 98, 0.8)}</g>
        <g transform="translate(-400,0)">${stringLights(1200)}</g>`, 400, 168);
    },
    // Rangoli ringed with diyas, glowing on the floor
    groundH: 200,
    ground() {
      const tiers = [
        { R: 80, n: 24, len: 20, c: '#ff7aa2', band: '#5b2a86' },
        { R: 62, n: 18, len: 16, c: '#ffb347', band: '#1f8f86' },
        { R: 44, n: 12, len: 15, c: '#4fc3b8', band: '#c2185b' },
        { R: 27, n: 8, len: 13, c: '#ffe08a', band: '#ff8a3d' },
      ];
      let rangoli = '';
      tiers.forEach(({ R, n, len, c, band: b }) => {
        const w = (Math.PI * R) / n;
        const petal = `M${r(-w)},${-R + 2}Q${r(-w)},${r(-R - len * 0.7)} 0,${-R - len}Q${r(w)},${r(-R - len * 0.7)} ${r(w)},${-R + 2}Z`;
        for (let i = 0; i < n; i++) {
          const rot = r((360 / n) * i);
          rangoli += `<path d="${petal}" fill="${c}" stroke="#fff6e3" stroke-width="1.1" transform="rotate(${rot})"/><circle cx="0" cy="${-R - len - 4}" r="1.8" fill="#fff6e3" transform="rotate(${rot})"/>`;
        }
        rangoli += `<circle r="${R}" fill="${b}"/><circle r="${R - 4}" fill="none" stroke="#fff6e3" stroke-width="1.6" stroke-dasharray="0.1 5" stroke-linecap="round"/>`;
      });
      rangoli += `<circle r="12" fill="#ffe08a"/><circle r="6" fill="#ff7aa2"/>`;
      const ring = Array.from({ length: 10 }, (_, k) => {
        const a = (k * 36 + 18) * Math.PI / 180, y = 744 + Math.sin(a) * 62;
        return { x: r(200 + Math.cos(a) * 146), y: r(y), s: r(0.34 + (y - 682) / 124 * 0.14) };
      }).sort((p, q) => p.y - q.y);
      return groundSvg(`<g transform="translate(0,-660)">
        <g opacity="0.32">${glow(200, 760, 200, '#ff9f45', uid('nf'))}</g>
        ${ring.filter((d) => d.y < 744).map((d) => diya(d.x, d.y, d.s)).join('')}
        <g transform="translate(200,744) scale(1.18,0.46)">${rangoli}</g>
        ${diya(200, 742, 0.9)}
        ${ring.filter((d) => d.y >= 744).map((d) => diya(d.x, d.y, d.s)).join('')}</g>`, 200);
    },
    introTop: (w = 400) => band(stringLights(w), w, 100),
    emblem: () => ganesha({ palette: 'gold' }),
    crest: () => '',
    door: () => halfMandala('#e9c46a', 0.5),
    ornament: () => svg(diya(60, 52, 0.7), '0 0 120 64', 'orn', 'xMidYMid meet'),
    cardTop: () => '',
    divider: '<svg viewBox="0 0 200 20" class="divider-svg" aria-hidden="true"><path d="M10,10H80M120,10H190" stroke="currentColor" stroke-width="1"/>' + sparkle(100, 10, 9, 'currentColor') + sparkle(86, 10, 3.5, 'currentColor') + sparkle(114, 10, 3.5, 'currentColor') + '</svg>',
    particles: { kind: 'spark', colors: ['#ffe08a', '#ffb347', '#fff3c4'] },
    avatarBg: ['#232866', '#2e2066'],
  };

  /* =====================================================================
     6. Rajwadi — built from real 18th–19th century temple cloths and a Mewar painting
        (public domain: The Met and the Cleveland Museum of Art, see README)
     ===================================================================== */
  const img = (file, w, h, cls) => `<img class="${cls}" src="${ART}heritage/${file}" width="${w}" height="${h}" alt="" decoding="async">`;
  const heritage = {
    id: 'heritage',
    // Crimson ground with the small gold sprigs of the cloth and a soft glow behind the text
    hero() {
      const bg = uid('hb'), sp = uid('hs'), vg = uid('hv');
      return svg(`
        <defs>
          <radialGradient id="${bg}" cx="50%" cy="46%" r="75%"><stop offset="0" stop-color="#9a2b37"/><stop offset="0.65" stop-color="#7e1f2b"/><stop offset="1" stop-color="#5e1520"/></radialGradient>
          <pattern id="${sp}" width="28" height="28" patternUnits="userSpaceOnUse">
            <g fill="#e8b85a"><path d="M7,4.5l1.2,2.3l2.3,1.2l-2.3,1.2l-1.2,2.3l-1.2,-2.3l-2.3,-1.2l2.3,-1.2Z"/><path d="M21,18.5l1.2,2.3l2.3,1.2l-2.3,1.2l-1.2,2.3l-1.2,-2.3l-2.3,-1.2l2.3,-1.2Z"/></g>
          </pattern>
          <radialGradient id="${vg}" cx="50%" cy="48%" r="50%"><stop offset="0" stop-color="#b8394a" stop-opacity="0.55"/><stop offset="1" stop-color="#b8394a" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="400" height="860" fill="url(#${bg})"/>
        <rect width="400" height="860" fill="url(#${sp})" opacity="0.22"/>
        <ellipse cx="200" cy="420" rx="230" ry="300" fill="url(#${vg})"/>
        <g class="spin-slow" style="transform-origin:200px 420px">${mandala(200, 420, 176, '#e8b85a', { petals: 24, opacity: 0.14 })}</g>
      `);
    },
    // The cloth's own floral border along the top
    heroTop: () => img('floral-border.jpg', 1200, 210, 'band-img'),
    // Temples with saffron flags, a haveli and peacocks in trees, from the cloth's top band
    groundH: 240,
    ground: () => img('temples-ground.jpg', 1200, 720, 'ground-img'),
    introTop: () => `<div class="tile-band" style="background-image:url('${ART}heritage/floral-border.jpg')"></div>`,
    emblem: () => ganesha({ palette: 'gold' }),
    crest: () => ganesha({ palette: 'gold', halo: false }),
    door: () => '',
    // Royal elephant Ramkali, Mewar, about 1761, as a framed miniature
    ornament: () => `<figure class="miniature">${img('royal-elephant.jpg', 760, 738, 'mini-img')}</figure>`,
    footerOrnament: () => img('lotus-band.jpg', 900, 416, 'footer-img'),
    cardTop: () => `<div class="card-band photo-band" style="background-image:url('${ART}heritage/floral-strip.jpg')"></div>`,
    divider: shahi.divider,
    particles: { kind: 'petal', colors: ['#f2a541', '#e0700e', '#f6c453', '#d6283c', '#f3e6c8'] },
    avatarBg: ['#f3e6c8', '#f6dcd2'],
  };

  const THEME_ART = { 'royal-garden': shahi, 'baby-dreams': babyTheme, 'krishna-lotus': pichwai, patola, 'diya-night': night, heritage };

  function svgToDataUrl(s) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  }

  root.NimantranThemes = { get(id) { return THEME_ART[id] || shahi; }, ids: Object.keys(THEME_ART), svgToDataUrl };
})(window);
