/* Nimantran — shared artwork library. Every motif is drawn in code as SVG (no image files):
   drawing helpers, Ganesha, baby avatars, toran, kalash, diya, lotus, peacock, palace, icons… */
(function (root) {
  let n = 0;
  const uid = (p = 'a') => `${p}${(++n).toString(36)}`;
  const r = (v) => Math.round(v * 100) / 100;

  /* ================= drawing helpers ================= */

  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ];
  }

  // A smooth stroke whose width changes along its length (trunks, feathers, necks, leaves).
  // segs: list of cubic segments [[p0,c1,c2,p3], ...]; width(t) gives the width at 0..1.
  function taper(segs, width, steps = 26) {
    const pts = [];
    segs.forEach((s, si) => {
      for (let i = si ? 1 : 0; i <= steps; i++) pts.push(bez(s[0], s[1], s[2], s[3], i / steps));
    });
    const L = [], R = [];
    const w = typeof width === 'function' ? width : ((a, b) => (t) => a + (b - a) * t)(width[0], width[1]);
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const len = Math.hypot(tx, ty) || 1;
      tx /= len; ty /= len;
      const hw = w(i / (pts.length - 1)) / 2;
      L.push([p[0] - ty * hw, p[1] + tx * hw]);
      R.push([p[0] + ty * hw, p[1] - tx * hw]);
    });
    const endW = w(1) / 2, startW = w(0) / 2;
    let d = `M${r(L[0][0])},${r(L[0][1])}`;
    for (let i = 1; i < L.length; i++) d += `L${r(L[i][0])},${r(L[i][1])}`;
    const lr = R[R.length - 1];
    d += `A${r(endW)},${r(endW)} 0 0 0 ${r(lr[0])},${r(lr[1])}`;
    for (let i = R.length - 2; i >= 0; i--) d += `L${r(R[i][0])},${r(R[i][1])}`;
    d += `A${r(startW)},${r(startW)} 0 0 0 ${r(L[0][0])},${r(L[0][1])}Z`;
    return d;
  }

  // Points along a pointed (ogee-like) arch from left foot, over the apex, to the right foot.
  function archPoints(cx, base, w, h, spring, k) {
    const x0 = cx - w / 2, x1 = cx + w / 2, sy = base - spring;
    const left = [[x0, sy], [x0, sy - (h - spring) * 0.55], [cx - w * 0.16, base - h * 0.86], [cx, base - h]];
    const right = [[cx, base - h], [cx + w * 0.16, base - h * 0.86], [x1, sy - (h - spring) * 0.55], [x1, sy]];
    const out = [];
    for (let i = 0; i <= k; i++) out.push(bez(...left, i / k));
    for (let i = 1; i <= k; i++) out.push(bez(...right, i / k));
    return out;
  }

  // Mughal multifoil (cusped) arch outline. Returns a closed path including the straight jambs.
  function cuspedArch(cx, base, w, h, { spring = h * 0.35, lobes = 4 } = {}) {
    const pts = archPoints(cx, base, w, h, spring, lobes);
    let d = `M${r(cx - w / 2)},${r(base)}L${r(pts[0][0])},${r(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const rad = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.56;
      d += `A${r(rad)},${r(rad)} 0 0 1 ${r(b[0])},${r(b[1])}`;
    }
    d += `L${r(cx + w / 2)},${r(base)}Z`;
    return d;
  }

  // Plain pointed arch (for windows / doors)
  function pointedArch(cx, base, w, h, spring = h * 0.45) {
    const x0 = cx - w / 2, x1 = cx + w / 2, sy = base - spring;
    return `M${r(x0)},${r(base)}V${r(sy)}C${r(x0)},${r(sy - (h - spring) * 0.6)} ${r(cx - w * 0.12)},${r(base - h * 0.9)} ${r(cx)},${r(base - h)}C${r(cx + w * 0.12)},${r(base - h * 0.9)} ${r(x1)},${r(sy - (h - spring) * 0.6)} ${r(x1)},${r(sy)}V${r(base)}Z`;
  }

  // Onion dome with lotus base and finial
  function dome(cx, base, w, h, fill, line, finial = true) {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    let s = `<path d="M${r(x0)},${r(base)}C${r(x0 - w * 0.12)},${r(base - h * 0.45)} ${r(cx - w * 0.28)},${r(base - h * 0.74)} ${r(cx)},${r(base - h)}C${r(cx + w * 0.28)},${r(base - h * 0.74)} ${r(x1 + w * 0.12)},${r(base - h * 0.45)} ${r(x1)},${r(base)}Z" fill="${fill}" stroke="${line}" stroke-width="1.2"/>`;
    s += `<path d="M${r(x0 + w * 0.06)},${r(base - h * 0.12)}Q${r(cx)},${r(base - h * 0.2)} ${r(x1 - w * 0.06)},${r(base - h * 0.12)}" fill="none" stroke="${line}" stroke-width="0.8" opacity="0.8"/>`;
    if (finial) {
      const t = base - h;
      s += `<path d="M${r(cx)},${r(t)}V${r(t - h * 0.22)}" stroke="${line}" stroke-width="1.3"/>`;
      s += `<circle cx="${r(cx)}" cy="${r(t - h * 0.06)}" r="${r(Math.max(1.2, w * 0.05))}" fill="${line}"/>`;
      s += `<circle cx="${r(cx)}" cy="${r(t - h * 0.14)}" r="${r(Math.max(1, w * 0.035))}" fill="${line}"/>`;
      s += `<path d="M${r(cx)},${r(t - h * 0.3)}l${r(w * 0.04)},${r(h * 0.08)}h${r(-w * 0.08)}Z" fill="${line}"/>`;
    }
    return s;
  }

  // Radial mandala made of petals, dots and rings
  function mandala(cx, cy, R, color, { petals = 16, opacity = 1, stroke = 1, rich = true } = {}) {
    let s = `<g transform="translate(${r(cx)},${r(cy)})" fill="none" stroke="${color}" stroke-width="${stroke}" opacity="${opacity}">`;
    s += `<circle r="${r(R)}"/><circle r="${r(R * 0.94)}" stroke-dasharray="1 ${r(R * 0.05)}" stroke-linecap="round" stroke-width="${stroke * 2.2}"/>`;
    const petal = (len, wid) => `M0,0C${r(wid)},${r(-len * 0.35)} ${r(wid * 0.6)},${r(-len * 0.85)} 0,${r(-len)}C${r(-wid * 0.6)},${r(-len * 0.85)} ${r(-wid)},${r(-len * 0.35)} 0,0Z`;
    for (let i = 0; i < petals; i++) {
      const a = (360 / petals) * i;
      s += `<path d="${petal(R * 0.3, R * 0.09)}" transform="rotate(${r(a)}) translate(0,${r(-R * 0.58)})"/>`;
      if (rich) s += `<path d="${petal(R * 0.16, R * 0.05)}" transform="rotate(${r(a + 180 / petals)}) translate(0,${r(-R * 0.62)})"/>`;
    }
    s += `<circle r="${r(R * 0.58)}"/>`;
    for (let i = 0; i < petals / 2; i++) s += `<path d="${petal(R * 0.36, R * 0.13)}" transform="rotate(${r((720 / petals) * i)}) translate(0,${r(-R * 0.18)})"/>`;
    s += `<circle r="${r(R * 0.2)}"/><circle r="${r(R * 0.1)}"/>`;
    if (rich) for (let i = 0; i < petals * 2; i++) { const a = ((Math.PI * 2) / (petals * 2)) * i; s += `<circle cx="${r(Math.cos(a) * R * 0.86)}" cy="${r(Math.sin(a) * R * 0.86)}" r="${r(R * 0.012 + 0.4)}" fill="${color}" stroke="none"/>`; }
    return s + '</g>';
  }

  function star(cx, cy, R, fill, cls = '', inner = 0.42, pts = 5) {
    let d = '';
    for (let i = 0; i < pts * 2; i++) {
      const rad = i % 2 === 0 ? R : R * inner;
      const a = (Math.PI / pts) * i - Math.PI / 2;
      d += `${i ? 'L' : 'M'}${r(cx + rad * Math.cos(a))},${r(cy + rad * Math.sin(a))}`;
    }
    return `<path class="${cls}" d="${d}Z" fill="${fill}"/>`;
  }

  // Four-point sparkle
  function sparkle(cx, cy, R, fill, cls = '') {
    return `<path class="${cls}" d="M${cx},${cy - R}C${cx + R * 0.12},${cy - R * 0.12} ${cx + R * 0.12},${cy - R * 0.12} ${cx + R},${cy}C${cx + R * 0.12},${cy + R * 0.12} ${cx + R * 0.12},${cy + R * 0.12} ${cx},${cy + R}C${cx - R * 0.12},${cy + R * 0.12} ${cx - R * 0.12},${cy + R * 0.12} ${cx - R},${cy}C${cx - R * 0.12},${cy - R * 0.12} ${cx - R * 0.12},${cy - R * 0.12} ${cx},${cy - R}Z" fill="${fill}"/>`;
  }

  function cloud(x, y, s, fill = '#fff', cls = '', shade = null) {
    const sh = shade ? `<path d="M-12,18 H94 a14,14 0 0 1 -12,10 H0 a14,14 0 0 1 -12,-10Z" fill="${shade}"/>` : '';
    return `<g class="${cls}" transform="translate(${x},${y}) scale(${s})">${sh}<g fill="${fill}">
      <circle cx="0" cy="8" r="20"/><circle cx="24" cy="-8" r="26"/><circle cx="54" cy="-2" r="22"/>
      <circle cx="78" cy="10" r="16"/><rect x="-14" y="8" width="104" height="20" rx="10"/></g></g>`;
  }

  // A soft circular glow (used behind diyas, moon, lanterns)
  function glow(cx, cy, R, color, id) {
    return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="0.85"/><stop offset="0.35" stop-color="${color}" stop-opacity="0.35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id})"/>`;
  }

  /* ================= flowers & leaves ================= */

  function mangoLeaf(x, y, rot, L, w, fill = '#4f8a3c', vein = '#2f5f24') {
    return `<g transform="translate(${r(x)},${r(y)}) rotate(${r(rot)})"><path d="M0,0C${r(w)},${r(L * 0.25)} ${r(w * 0.7)},${r(L * 0.75)} 0,${r(L)}C${r(-w * 0.7)},${r(L * 0.75)} ${r(-w)},${r(L * 0.25)} 0,0Z" fill="${fill}"/><path d="M0,1V${r(L * 0.92)}" stroke="${vein}" stroke-width="0.8" opacity="0.7"/></g>`;
  }

  // Marigold (genda): ruffled disc with darker heart
  function marigold(x, y, R, c1 = '#f6a821', c2 = '#e0700e') {
    const ruffle = (rad, bumps, amp) => {
      let d = '';
      for (let i = 0; i <= bumps * 4; i++) {
        const a = (Math.PI * 2 * i) / (bumps * 4);
        const rr = rad * (1 + amp * Math.abs(Math.sin((a * bumps) / 2)));
        d += `${i ? 'L' : 'M'}${r(x + Math.cos(a) * rr)},${r(y + Math.sin(a) * rr)}`;
      }
      return d + 'Z';
    };
    return `<path d="${ruffle(R * 0.86, 11, 0.16)}" fill="${c1}"/><path d="${ruffle(R * 0.55, 8, 0.18)}" fill="${c2}" opacity="0.85"/><circle cx="${r(x - R * 0.25)}" cy="${r(y - R * 0.3)}" r="${r(R * 0.22)}" fill="#fff" opacity="0.25"/>`;
  }

  // Pichwai-style lotus, front view
  function lotus(x, y, s, { petal = '#f07aa0', tip = '#d63f74', light = '#fde4ec', heart = '#f5c242' } = {}) {
    const id = uid('lg');
    const P = (len, wid) => `M0,0C${wid},${-len * 0.3} ${wid * 0.55},${-len * 0.82} 0,${-len}C${-wid * 0.55},${-len * 0.82} ${-wid},${-len * 0.3} 0,0Z`;
    let back = '', mid = '', front = '';
    [-78, -52, -26, 0, 26, 52, 78].forEach((a) => (back += `<path d="${P(46, 13)}" fill="url(#${id})" stroke="${tip}" stroke-width="0.6" transform="rotate(${a})"/>`));
    [-60, -30, 0, 30, 60].forEach((a) => (mid += `<path d="${P(40, 12)}" fill="url(#${id})" stroke="${tip}" stroke-width="0.6" transform="rotate(${a}) scale(0.92)"/>`));
    [-34, 0, 34].forEach((a) => (front += `<path d="${P(34, 12)}" fill="url(#${id})" stroke="${tip}" stroke-width="0.7" transform="rotate(${a})"/><path d="M0,-4V-28" stroke="${tip}" stroke-width="0.5" opacity="0.55" transform="rotate(${a})"/>`));
    return `<g transform="translate(${r(x)},${r(y)}) scale(${s})">
      <defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${light}"/><stop offset="0.55" stop-color="${petal}"/><stop offset="1" stop-color="${tip}"/></linearGradient></defs>
      <g opacity="0.85">${back}</g>${mid}<ellipse cx="0" cy="-8" rx="12" ry="5" fill="${heart}"/>${front}</g>`;
  }

  function lotusBud(x, y, s, rot = 0, c = '#f07aa0', tip = '#d63f74', stem = '#3e7f4f') {
    return `<g transform="translate(${r(x)},${r(y)}) rotate(${rot}) scale(${s})"><path d="M0,0 C2,24 1,46 -2,70" stroke="${stem}" stroke-width="3" fill="none"/>
      <path d="M0,0C10,-8 11,-24 0,-38C-11,-24 -10,-8 0,0Z" fill="${c}" stroke="${tip}" stroke-width="0.8"/><path d="M0,-2C5,-10 5,-22 0,-36" fill="none" stroke="${tip}" stroke-width="0.8"/>
      <path d="M-1,1C-9,-4 -12,-14 -9,-22C-6,-10 -3,-5 -1,1Z" fill="#5a9a62"/><path d="M1,1C9,-4 12,-14 9,-22C6,-10 3,-5 1,1Z" fill="#4d8b57"/></g>`;
  }

  function lotusPad(x, y, s, fill = '#3a8c55', vein = '#9fd6ad', rot = 0) {
    let veins = '';
    for (let i = 0; i < 11; i++) { const a = -160 + i * 32; veins += `<path d="M0,0L${r(Math.cos((a * Math.PI) / 180) * 36)},${r(Math.sin((a * Math.PI) / 180) * 13)}" />`; }
    const pad = 'M0,0L39,-6A42,16 0 1,0 39,6Z';
    return `<g transform="translate(${r(x)},${r(y)}) rotate(${rot}) scale(${s})"><path d="${pad}" fill="#000" opacity="0.18" transform="translate(0,2.5)"/>
      <path d="${pad}" fill="${fill}"/>
      <g stroke="${vein}" stroke-width="0.9" opacity="0.45">${veins}</g><path d="${pad}" fill="none" stroke="${vein}" stroke-width="0.9" opacity="0.6"/></g>`;
  }

  // Jasmine / small 5-petal flower
  function flower5(x, y, R, fill = '#fff', heart = '#f5c242') {
    let s = '';
    for (let i = 0; i < 5; i++) s += `<ellipse cx="0" cy="${r(-R * 0.55)}" rx="${r(R * 0.42)}" ry="${r(R * 0.6)}" transform="rotate(${i * 72})"/>`;
    return `<g transform="translate(${r(x)},${r(y)})" fill="${fill}">${s}<circle r="${r(R * 0.3)}" fill="${heart}"/></g>`;
  }

  /* ================= toran (door garland) ================= */

  function toran(width, { band = '#8b1d3a', trim = '#e2b04a', leaf = '#4f8a3c', leaf2 = '#6aa84f', m1 = '#f6a821', m2 = '#e0700e', drop = 1, mirrors = true, tile = false } = {}) {
    let s = '';
    const step = 26;
    const count = Math.ceil(width / step) + 1;
    // hanging strings of marigolds, alternating long/short, longest in the middle
    for (let i = 0; i <= count; i++) {
      const x = i * step - 6;
      const mid = Math.abs(x - width / 2) / (width / 2);
      // tile: a repeating pattern (width a multiple of 312) with alternating string lengths
      const len = tile ? (i % 4 === 0 ? 4 : 3) : Math.round((i % 2 ? 2 : 4) + (1 - mid) * 2 * drop);
      if (i % 2 === 0) {
        s += `<path d="M${x},14V${14 + len * 10}" stroke="#8a6d3b" stroke-width="0.8"/>`;
        for (let k = 0; k < len; k++) s += marigold(x, 20 + k * 10, 5.4, k % 2 ? m2 : m1, k % 2 ? '#c4560a' : m2);
        s += `<path d="M${x},${18 + len * 10}l-2.4,6h4.8Z" fill="${trim}"/>`;
      }
    }
    // mango leaves, alternating colours
    for (let i = 0; i <= count; i++) {
      const x = i * step + 7;
      s += mangoLeaf(x, 14, (i % 2 ? 6 : -6), 30 + (i % 3) * 3, 7.5, i % 2 ? leaf : leaf2);
    }
    // embroidered cloth band with mirrors
    s += `<rect x="-2" y="0" width="${width + 4}" height="15" fill="${band}"/>`;
    s += `<rect x="-2" y="1.5" width="${width + 4}" height="1.4" fill="${trim}"/><rect x="-2" y="12" width="${width + 4}" height="1.4" fill="${trim}"/>`;
    let tri = '';
    for (let x = 0; x < width; x += 12) tri += `M${x},15l6,6l6,-6`;
    s += `<path d="${tri}" fill="${band}" stroke="${trim}" stroke-width="0.8"/>`;
    if (mirrors) for (let x = 6; x < width; x += 24) s += `<circle cx="${x}" cy="7.5" r="2.6" fill="#f4efe4" stroke="${trim}" stroke-width="0.9"/><circle cx="${x + 12}" cy="7.5" r="1.2" fill="${trim}"/>`;
    return s;
  }

  /* ================= sacred motifs ================= */

  function swastik(cx, cy, R, color = '#c0392b', w = 2.4) {
    const a = R, b = R * 0.62;
    return `<g transform="translate(${cx},${cy})" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M0,${-a}V${a}M${-a},0H${a}M0,${-a}H${b}M${a},0V${b}M0,${a}H${-b}M${-a},0V${-b}"/></g>
      <g fill="${color}"><circle cx="${cx - a * 0.5}" cy="${cy - a * 0.5}" r="${w * 0.75}"/><circle cx="${cx + a * 0.5}" cy="${cy - a * 0.5}" r="${w * 0.75}"/><circle cx="${cx - a * 0.5}" cy="${cy + a * 0.5}" r="${w * 0.75}"/><circle cx="${cx + a * 0.5}" cy="${cy + a * 0.5}" r="${w * 0.75}"/></g>`;
  }

  function kalash(x, y, s, { gold1 = '#f8dc84', gold2 = '#c9922e', gold3 = '#94621a', red = '#c0392b' } = {}) {
    const g = uid('kg');
    const leaves = [-62, -36, -12, 12, 36, 62].map((a, i) => mangoLeaf(0, -58, a + 180, 40, 10, i % 2 ? '#3f7f3a' : '#5c9a45', '#2c5a28')).join('');
    return `<g transform="translate(${x},${y}) scale(${s})">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${gold2}"/><stop offset="0.35" stop-color="${gold1}"/><stop offset="0.7" stop-color="${gold2}"/><stop offset="1" stop-color="${gold3}"/></linearGradient></defs>
      ${leaves}
      <ellipse cx="0" cy="-74" rx="17" ry="19" fill="#b4743c"/><path d="M-13,-80C-6,-90 6,-90 13,-80" stroke="#7a4a22" stroke-width="1.6" fill="none"/><path d="M-10,-70C-4,-64 4,-64 10,-70" stroke="#7a4a22" stroke-width="1.2" fill="none" opacity="0.7"/>
      <path d="M0,-92c-1,-6 2,-10 5,-12" stroke="#5c3a1a" stroke-width="1.6" fill="none"/>
      <path d="M-26,-56H26L22,-48H-22Z" fill="url(#${g})" stroke="${gold3}" stroke-width="0.8"/>
      <path d="M-18,-48C-18,-40 -46,-32 -46,0C-46,30 -22,42 0,42C22,42 46,30 46,0C46,-32 18,-40 18,-48Z" fill="url(#${g})" stroke="${gold3}" stroke-width="1.2"/>
      <path d="M-40,-16Q0,-4 40,-16" stroke="${red}" stroke-width="3" fill="none"/><path d="M-41,-11Q0,1 41,-11" stroke="#f6e7c0" stroke-width="1.4" fill="none"/>
      ${swastik(0, 14, 9, red, 2.2)}
      <path d="M-20,42H20L16,50H-16Z" fill="url(#${g})" stroke="${gold3}" stroke-width="0.8"/></g>`;
  }

  // Clay diya with a flickering flame and glow
  function diya(x, y, s, { clay1 = '#d9733b', clay2 = '#9c3f1c', rim = '#f2c25c', glowOn = true } = {}) {
    const g = uid('dg'), f = uid('df'), gl = uid('dl');
    return `<g transform="translate(${x},${y}) scale(${s})">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${clay1}"/><stop offset="1" stop-color="${clay2}"/></linearGradient>
      <radialGradient id="${f}" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fffbe6"/><stop offset="0.45" stop-color="#ffd54a"/><stop offset="1" stop-color="#ff7a1a"/></radialGradient></defs>
      ${glowOn ? glow(0, -22, 46, '#ffb43c', gl) : ''}
      <g class="flame"><path d="M0,-44C8,-32 9,-22 0,-14C-9,-22 -8,-32 0,-44Z" fill="url(#${f})"/><path d="M0,-30C3,-25 3,-20 0,-17C-3,-20 -3,-25 0,-30Z" fill="#fff8d8"/></g>
      <path d="M-30,-10C-24,8 24,8 30,-10C26,-6 12,-4 0,-4C-12,-4 -26,-6 -30,-10Z" fill="url(#${g})"/>
      <path d="M30,-10C36,-14 42,-15 44,-14C40,-10 34,-6 28,-5Z" fill="${clay2}"/>
      <path d="M-30,-10C-26,-6 -12,-4 0,-4C12,-4 26,-6 30,-10" fill="none" stroke="${rim}" stroke-width="1.6"/>
      <path d="M-18,0Q0,6 18,0" stroke="${rim}" stroke-width="1" fill="none" stroke-dasharray="2 3"/>
      <ellipse cx="0" cy="-10" rx="22" ry="3.2" fill="#5b2410" opacity="0.6"/></g>`;
  }

  function bell(x, y, s, gold1 = '#f3d27a', gold2 = '#b07d24') {
    const g = uid('bg');
    return `<g transform="translate(${x},${y}) scale(${s})"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${gold2}"/><stop offset="0.4" stop-color="${gold1}"/><stop offset="1" stop-color="${gold2}"/></linearGradient></defs>
      <circle cx="0" cy="-3" r="3" fill="none" stroke="${gold2}" stroke-width="1.4"/><path d="M-3,2C-4,6 -11,9 -12,22C-12,26 12,26 12,22C11,9 4,6 3,2Z" fill="url(#${g})"/>
      <rect x="-14" y="21" width="28" height="4" rx="2" fill="${gold2}"/><circle cx="0" cy="28" r="3" fill="${gold2}"/></g>`;
  }

  // Hanging lantern (kandil)
  function lantern(x, y, s, { frame = '#d4a64a', glass = '#ffcf6b', glowC = '#ffb547' } = {}) {
    const gl = uid('lg'), gg = uid('lgg');
    return `<g transform="translate(${x},${y}) scale(${s})">
      ${glow(0, 30, 52, glowC, gl)}
      <defs><linearGradient id="${gg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset="1" stop-color="${glass}"/></linearGradient></defs>
      <circle cx="0" cy="-2" r="3" fill="none" stroke="${frame}" stroke-width="1.5"/>
      <path d="M-6,2H6L16,12H-16Z" fill="${frame}"/>
      <path d="M-16,12H16L20,40L12,56H-12L-20,40Z" fill="url(#${gg})" stroke="${frame}" stroke-width="1.6"/>
      <path d="M-6,12V56M6,12V56M-20,40H20" stroke="${frame}" stroke-width="1.1"/>
      <path d="M-12,56H12L6,64H-6Z" fill="${frame}"/><path d="M0,64V74" stroke="${frame}" stroke-width="1.2"/><path d="M0,74l-3,8h6Z" fill="#c0392b"/></g>`;
  }

  /* ================= Hindu temple parts ================= */

  // Curvilinear Nagara spire (shikhara) with horizontal courses, a central rib and an amalaka on top
  function shikhara(cx, base, w, h, { fill = '#f3e3c0', line = '#b98b33', rib = '#fbf1da', top = true } = {}) {
    const t = base - h;
    const L = [[cx - w, base], [cx - w * 1.06, base - h * 0.5], [cx - w * 0.8, t + h * 0.1], [cx - w * 0.3, t]];
    const shape = (k) => {
      const q = L.map(([x, y]) => [cx + (x - cx) * k, y]);
      return `M${r(q[0][0])},${base}C${r(q[1][0])},${r(q[1][1])} ${r(q[2][0])},${r(q[2][1])} ${r(q[3][0])},${t}L${r(2 * cx - q[3][0])},${t}C${r(2 * cx - q[2][0])},${r(q[2][1])} ${r(2 * cx - q[1][0])},${r(q[1][1])} ${r(2 * cx - q[0][0])},${base}Z`;
    };
    const n = Math.max(4, Math.round(h / 8));
    let bands = '';
    for (let i = 1; i < n; i++) {
      const p = bez(L[0], L[1], L[2], L[3], i / n);
      bands += `M${r(p[0])},${r(p[1])}Q${cx},${r(p[1] + 2)} ${r(2 * cx - p[0])},${r(p[1])}`;
    }
    let gav = '';
    for (let i = 1; i < n - 1; i += 2) {
      const p = bez(L[0], L[1], L[2], L[3], (i + 0.5) / n);
      const ww = (cx - p[0]) * 0.2;
      gav += `M${r(cx - ww)},${r(p[1] + 3)}V${r(p[1])}A${r(ww)},${r(ww)} 0 0 1 ${r(cx + ww)},${r(p[1])}V${r(p[1] + 3)}`;
    }
    // amalaka: the ribbed stone cushion that crowns the spire, on a short neck
    const aw = w * 0.36, ah = Math.max(3.4, w * 0.15);
    let am = '';
    if (top) {
      const cy = r(t - 2.4 - ah);
      let ribs = '';
      for (let k = 1; k <= 3; k++) ribs += `<ellipse cx="${cx}" cy="${cy}" rx="${r(aw * k / 4)}" ry="${r(ah)}" fill="none" stroke="${line}" stroke-width="0.5" opacity="0.7"/>`;
      am = `<rect x="${r(cx - aw * 0.5)}" y="${r(t - 3)}" width="${r(aw)}" height="3.4" fill="${fill}" stroke="${line}" stroke-width="0.6"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${r(aw)}" ry="${r(ah)}" fill="${fill}" stroke="${line}" stroke-width="0.8"/>${ribs}`;
    }
    return `<path d="${shape(1)}" fill="${fill}" stroke="${line}" stroke-width="0.9"/>
      <path d="${shape(0.3)}" fill="${rib}" stroke="${line}" stroke-width="0.5" opacity="0.9"/>
      <path d="${bands}" fill="none" stroke="${line}" stroke-width="0.5" opacity="0.75"/>
      <path d="${gav}" fill="none" stroke="${line}" stroke-width="0.6"/>${am}`;
  }

  // Small golden pot finial with a point, sitting on (cx, y)
  function finial(cx, y, s = 1, gold = '#e2b04a', line = '#9a7026') {
    return `<g transform="translate(${cx},${y}) scale(${s})"><path d="M-3,0H3L4,-2C6,-4 6,-8 3,-10H-3C-6,-8 -6,-4 -4,-2Z" fill="${gold}" stroke="${line}" stroke-width="0.6"/>
      <path d="M-2,-10H2L1.2,-13H-1.2Z" fill="${gold}"/><path d="M0,-13L1.6,-15.5L0,-20L-1.6,-15.5Z" fill="${gold}" stroke="${line}" stroke-width="0.4"/></g>`;
  }

  // Saffron temple flag (dhaja) on a pole from (x, y) up to y - h
  function dhaja(x, y, h, { c1 = '#f28c1e', c2 = '#d6283c' } = {}) {
    const t = y - h;
    return `<path d="M${x},${y}V${t}" stroke="#7a5a2a" stroke-width="1.1"/><g class="flag" style="transform-origin:${x}px ${t}px">
      <path d="M${x},${t}C${x + 12},${t - 3} ${x + 22},${t + 4} ${x + 34},${t + 2}L${x + 26},${t + 9}L${x + 34},${t + 16}C${x + 22},${t + 18} ${x + 12},${t + 12} ${x},${t + 16}Z" fill="${c1}"/>
      <path d="M${x},${t + 6.5}C${x + 12},${t + 4} ${x + 20},${t + 9} ${x + 29},${t + 8.5}" stroke="${c2}" stroke-width="2.2" fill="none"/></g>`;
  }

  // Royal elephant in profile, facing right, standing on (x, y). Painted trunk, caparison, raised trunk.
  function elephant(x, y, s, { flip = false, body = '#a39fab', shade = '#7f7a88', cloth = '#8b1d3a', trim = '#e2b04a', cloth2 = '#1f6f6b' } = {}) {
    const g = uid('el');
    const trunkSegs = [[[63, -58], [80, -54], [89, -72], [83, -92]], [[83, -92], [79, -101], [70, -100], [72, -92]]];
    const trunk = taper(trunkSegs, (t) => 13 - 10 * t);
    let dots = '';
    [0.25, 0.42, 0.58, 0.74, 0.9].forEach((t, i) => { const p = bez(...trunkSegs[0], t); dots += `<circle cx="${r(p[0] - 1)}" cy="${r(p[1])}" r="${i % 2 ? 1.3 : 1.8}" fill="${i % 2 ? '#f6b8cf' : '#fff6e3'}"/>`; });
    const leg = (lx, top, w, c) => `<path d="M${lx},${top}V-3Q${lx},0 ${lx + 3},0H${lx + w - 3}Q${lx + w},0 ${lx + w},-3V${top}Z" fill="${c}"/>`;
    const nails = (lx, w) => [0.2, 0.5, 0.8].map((f) => `<path d="M${r(lx + w * f - 1.6)},-0.5a1.6,1.6 0 0 1 3.2,0Z" fill="#f4ecdc"/>`).join('');
    let mirrors = '';
    for (let mx = -34; mx <= 18; mx += 9) for (let my = -74; my <= -52; my += 11) mirrors += `<circle cx="${mx + ((my / 11) % 2 ? 4.5 : 0)}" cy="${my}" r="1.5" fill="#fff3cf" stroke="${trim}" stroke-width="0.5"/>`;
    let scal = '';
    for (let sx = -42; sx < 26; sx += 6) scal += `M${sx},-41a3,3 0 0 0 6,0`;
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
      <ellipse cx="2" cy="0.5" rx="60" ry="4.5" fill="#000" opacity="0.13"/>
      ${leg(16, -26, 12, shade)}${leg(-34, -26, 12, shade)}
      <path d="M-55,-46C-62,-40 -62,-30 -59,-21" stroke="${shade}" stroke-width="2.2" fill="none"/><path d="M-62,-23l3,7l3,-7Z" fill="#4a4650"/>
      <path d="M-56,-46C-60,-68 -40,-84 -14,-84C6,-84 20,-80 30,-82C38,-94 58,-95 65,-81C69,-73 69,-64 66,-57C64,-48 58,-40 50,-36C48,-30 46,-24 42,-20C20,-16 -20,-16 -44,-20C-54,-24 -58,-34 -56,-46Z" fill="url(#${g})"/>
      <path d="${trunk}" fill="url(#${g})"/>${dots}
      ${leg(30, -28, 14, `url(#${g})`)}${leg(-50, -30, 14, `url(#${g})`)}${nails(30, 14)}${nails(-50, 14)}
      <rect x="30" y="-9" width="14" height="2.6" fill="${trim}"/><rect x="-50" y="-9" width="14" height="2.6" fill="${trim}"/>
      <path d="M38,-78C26,-76 23,-57 29,-47C35,-40 46,-43 48,-52C50,-62 48,-74 38,-78Z" fill="${shade}"/>
      <path d="M38,-78C26,-76 23,-57 29,-47" stroke="#e9a3b4" stroke-width="1.3" fill="none" opacity="0.8"/>
      <path d="M60,-48C66,-46 72,-46 77,-51C73,-44 66,-42 60,-44Z" fill="#fbf6ea"/>
      <circle cx="56" cy="-70" r="1.7" fill="#2b2530"/><path d="M53.5,-72.5Q56,-74 58.5,-72.5" stroke="#2b2530" stroke-width="0.6" fill="none"/>
      <path d="M-46,-74C-36,-87 -6,-89 27,-83L29,-41C8,-37 -20,-37 -46,-41Z" fill="${cloth}"/>
      <path d="M-42,-70C-32,-82 -6,-84 24,-79" stroke="${trim}" stroke-width="2" fill="none"/>
      <path d="M-45,-47C-20,-43 8,-43 28,-47" stroke="${trim}" stroke-width="2" fill="none"/>
      ${mirrors}
      <path d="${scal}" fill="${cloth2}" stroke="${trim}" stroke-width="0.6"/>
      <path d="M-45,-41v7M27,-41v7" stroke="${trim}" stroke-width="1.4"/><circle cx="-45" cy="-33" r="1.8" fill="${trim}"/><circle cx="27" cy="-33" r="1.8" fill="${trim}"/>
      <path d="M49,-91C58,-91 64,-85 66,-76C62,-72 58,-72 56,-74C56,-80 54,-86 49,-91Z" fill="${trim}"/><circle cx="59" cy="-80" r="1.8" fill="#d6283c"/>
      ${[0, 1, 2].map((k) => `<circle cx="${66 - k * 0.5}" cy="${-72 + k * 4}" r="1.1" fill="${trim}"/>`).join('')}</g>`;
  }

  // Banana plant (kel) — tied at doorways for auspicious occasions. Stands on (x, y).
  function banana(x, y, s, { flip = false } = {}) {
    const leafW = (t) => 1.5 + 15 * Math.pow(Math.sin(Math.PI * Math.min(t * 1.02, 1)), 0.75);
    const leaves = [
      [[0, -74], [-24, -86], [-52, -80], [-68, -56], '#4f8f3a'],
      [[0, -74], [26, -84], [54, -76], [70, -54], '#4f8f3a'],
      [[0, -77], [-14, -108], [-44, -118], [-68, -102], '#6aab4c'],
      [[0, -77], [18, -104], [48, -114], [74, -98], '#6aab4c'],
      [[0, -79], [4, -112], [-2, -138], [-14, -160], '#5c9d43'],
    ];
    let lv = '';
    leaves.forEach(([a, b, c, d, col]) => {
      lv += `<path d="${taper([[a, b, c, d]], leafW, 22)}" fill="${col}"/><path d="M${a[0]},${a[1]}C${b[0]},${b[1]} ${c[0]},${c[1]} ${d[0]},${d[1]}" stroke="#cfe6a6" stroke-width="1" fill="none" opacity="0.85"/>`;
    });
    lv += `<path d="${taper([[[0, -80], [3, -110], [7, -128], [10, -146]]], [5, 1.5], 14)}" fill="#a9d27d"/>`;
    let fingers = '';
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) fingers += `<path d="M${12 + j * 3.4},${-62 + k * 6}q4,-2 6,2q-4,1 -6,-2Z" fill="${k === 2 ? '#c8d65a' : '#a9c84e'}" stroke="#6f8a2c" stroke-width="0.4"/>`;
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">
      <path d="M-7,0C-6,-30 -5,-60 -4,-80H4C5,-60 6,-30 7,0Z" fill="#8fbf5f"/>
      <path d="M-2,-2C-2,-30 -1.5,-58 -1,-78M3,-4C3,-30 2.5,-56 2,-76" stroke="#6f9e45" stroke-width="0.9" fill="none"/>
      ${lv}
      <path d="M3,-72C14,-70 18,-64 20,-50" stroke="#6f8a2c" stroke-width="1.4" fill="none"/>${fingers}
      <path d="M20,-50C24,-46 24,-38 20,-33C16,-38 16,-46 20,-50Z" fill="#7b2d5a"/></g>`;
  }

  /* ================= Ganesha ================= */

  // Golden Ganesha mark (front-facing, with halo). palette: gold | rose | ink
  function ganesha({ halo = true, palette = 'gold' } = {}) {
    const P = {
      gold: { f1: '#fbe7b0', f2: '#e1b45a', line: '#8a5a14', crown1: '#f5d27a', crown2: '#b8862b', halo: '#e9c46a', tilak: '#c0392b', gem: '#c0392b', gem2: '#2e8b6e' },
      rose: { f1: '#ffe3d6', f2: '#f6b49c', line: '#9a4a3c', crown1: '#f7d98c', crown2: '#c79a3a', halo: '#f2b8c6', tilak: '#d0324b', gem: '#d0324b', gem2: '#2e8b6e' },
      ink: { f1: '#fff6e3', f2: '#f1d9a8', line: '#6b3d12', crown1: '#ffe39a', crown2: '#c9952f', halo: '#f0c75e', tilak: '#d23a2a', gem: '#d23a2a', gem2: '#2e8b6e' },
    }[palette] || {};
    const fg = uid('gf'), cg = uid('gc');
    const trunk = taper([
      [[100, 104], [99, 126], [99, 146], [107, 160]],
      [[107, 160], [114, 171], [127, 170], [128, 160]],
      [[128, 160], [129, 152], [121, 150], [119, 156]],
    ], (t) => 23 - 17 * Math.pow(t, 0.8));
    const earL = 'M76,72C56,56 26,62 21,88C17,108 26,126 44,131C56,134 66,128 74,118Z';
    const earInL = 'M68,82C55,74 40,79 36,93C33,106 42,116 55,115';
    const mirror = (d) => `<g transform="translate(200,0) scale(-1,1)">${d}</g>`;
    let haloSvg = '';
    if (halo) {
      haloSvg = `<g opacity="0.95"><circle cx="100" cy="96" r="92" fill="none" stroke="${P.halo}" stroke-width="1.2"/>
        <circle cx="100" cy="96" r="86" fill="none" stroke="${P.halo}" stroke-width="0.6" stroke-dasharray="1.5 4" stroke-linecap="round"/>`;
      for (let i = 0; i < 24; i++) haloSvg += `<path d="M100,14C104,20 104,26 100,30C96,26 96,20 100,14Z" fill="${P.halo}" opacity="0.55" transform="rotate(${i * 15} 100 96)"/>`;
      haloSvg += '</g>';
    }
    return `<svg viewBox="0 0 200 200" class="art ganesha" aria-hidden="true">
      <defs>
        <linearGradient id="${fg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.f1}"/><stop offset="1" stop-color="${P.f2}"/></linearGradient>
        <linearGradient id="${cg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.crown2}"/><stop offset="0.45" stop-color="${P.crown1}"/><stop offset="1" stop-color="${P.crown2}"/></linearGradient>
      </defs>
      ${haloSvg}
      <path d="${earL}" fill="url(#${fg})" stroke="${P.line}" stroke-width="1.6"/>${mirror(`<path d="${earL}" fill="url(#${fg})" stroke="${P.line}" stroke-width="1.6"/>`)}
      <path d="${earInL}" fill="none" stroke="${P.line}" stroke-width="1" opacity="0.6"/>${mirror(`<path d="${earInL}" fill="none" stroke="${P.line}" stroke-width="1" opacity="0.6"/>`)}
      <g fill="${P.crown2}">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${r(30 + i * 3)}" cy="${r(92 + i * 7.5)}" r="1.4"/>`).join('')}</g>
      ${mirror(`<g fill="${P.crown2}">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${r(30 + i * 3)}" cy="${r(92 + i * 7.5)}" r="1.4"/>`).join('')}</g>`)}
      <path d="M71,64C64,82 66,102 82,114C90,119 110,119 118,114C134,102 136,82 129,64Z" fill="url(#${fg})" stroke="${P.line}" stroke-width="1.6"/>
      <path d="${trunk}" fill="url(#${fg})" stroke="${P.line}" stroke-width="1.6"/>
      <path d="M95,128q5,2 10,0M95,140q5,2 10,0M97,151q5,2 9,0" stroke="${P.line}" stroke-width="0.9" fill="none" opacity="0.55"/>
      <path d="M113,113C118,121 123,126 129,127C124,121 120,116 118,110Z" fill="#fffaf0" stroke="${P.line}" stroke-width="1.1"/>
      <path d="M80,92Q88,97 96,92" stroke="${P.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M104,92Q112,97 120,92" stroke="${P.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M80,87Q88,82 96,86M104,86Q112,82 120,87" stroke="${P.line}" stroke-width="1" fill="none" opacity="0.6"/>
      <path d="M100,70C103,76 103,81 100,86C97,81 97,76 100,70Z" fill="${P.tilak}"/>
      <path d="M86,74Q100,69 114,74" stroke="${P.line}" stroke-width="0.9" fill="none" opacity="0.5"/>
      <path d="M70,66Q100,58 130,66L127,56Q100,49 73,56Z" fill="url(#${cg})" stroke="${P.line}" stroke-width="1.2"/>
      <path d="M75,56C74,38 87,28 92,20C96,14 98,10 100,4C102,10 104,14 108,20C113,28 126,38 125,56Q100,49 75,56Z" fill="url(#${cg})" stroke="${P.line}" stroke-width="1.3"/>
      <path d="M80,44Q100,38 120,44M86,31Q100,27 114,31" stroke="${P.line}" stroke-width="1" fill="none"/>
      <path d="M92,20Q100,17 108,20" stroke="${P.line}" stroke-width="0.8" fill="none"/>
      <circle cx="100" cy="49" r="3.6" fill="${P.gem}" stroke="${P.line}" stroke-width="0.8"/>
      <circle cx="86" cy="51" r="1.8" fill="${P.gem2}"/><circle cx="114" cy="51" r="1.8" fill="${P.gem2}"/>
      <circle cx="100" cy="36" r="2.2" fill="${P.gem2}"/>
      <g fill="${P.line}">${[76, 84, 92, 100, 108, 116, 124].map((x, i) => `<circle cx="${x}" cy="${r(61 - (i === 3 ? 2.6 : Math.abs(3 - i) * 0.5 + 0.6))}" r="1.1"/>`).join('')}</g>
      <circle cx="100" cy="3" r="2.6" fill="${P.crown2}" stroke="${P.line}" stroke-width="0.8"/>
    </svg>`;
  }

  // Kawaii baby Ganesha sitting with a modak
  function ganeshaCute({ skin = '#ffd3c4', skin2 = '#f5b3a2', line = '#8d4f4a', dhoti = '#ffc94d', dhoti2 = '#f0a530', crown = '#f6cd5e', crown2 = '#d49a2a' } = {}) {
    const sk = uid('cs');
    const trunk = taper([
      [[110, 104], [110, 124], [114, 138], [126, 141]],
      [[126, 141], [136, 143], [142, 134], [136, 129]],
    ], (t) => 22 - 12 * t);
    return `<svg viewBox="0 0 220 240" class="art ganesha-cute" aria-hidden="true">
      <defs><radialGradient id="${sk}" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#fff0ea"/><stop offset="0.5" stop-color="${skin}"/><stop offset="1" stop-color="${skin2}"/></radialGradient></defs>
      <ellipse cx="110" cy="228" rx="64" ry="8" fill="${line}" opacity="0.12"/>
      <ellipse cx="54" cy="96" rx="34" ry="40" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/><ellipse cx="58" cy="98" rx="20" ry="26" fill="#ffb9b0" opacity="0.7"/>
      <ellipse cx="166" cy="96" rx="34" ry="40" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/><ellipse cx="162" cy="98" rx="20" ry="26" fill="#ffb9b0" opacity="0.7"/>
      <path d="M62,214C52,212 46,204 52,196C60,188 82,192 96,200L96,214Z" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/>
      <path d="M158,214C168,212 174,204 168,196C160,188 138,192 124,200L124,214Z" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/>
      <path d="M62,178C60,150 80,136 110,136C140,136 160,150 158,178C157,200 140,214 110,214C80,214 63,200 62,178Z" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/>
      <path d="M64,184C70,202 88,214 110,214C132,214 150,202 156,184C140,192 126,196 110,196C94,196 80,192 64,184Z" fill="${dhoti}" stroke="${line}" stroke-width="2"/>
      <path d="M64,184C80,192 94,196 110,196C126,196 140,192 156,184" fill="none" stroke="${dhoti2}" stroke-width="5" opacity="0.8"/>
      <path d="M92,200l4,12M110,198v14M128,200l-4,12" stroke="${dhoti2}" stroke-width="1.6"/>
      <path d="M90,148Q110,160 130,148" stroke="${crown2}" stroke-width="3" fill="none"/>
      <g fill="${crown}" stroke="${crown2}" stroke-width="1">${[94, 102, 110, 118, 126].map((x, i) => `<circle cx="${x}" cy="${r(152.5 + (i === 2 ? 4 : i % 2 ? 2.6 : 0))}" r="2.8"/>`).join('')}</g>
      <circle cx="70" cy="168" r="15" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/>
      <path d="M58,160C58,148 82,148 82,160C82,168 58,168 58,160Z" fill="#ffd877" stroke="${crown2}" stroke-width="1.6"/><path d="M70,148V166M63,151L66,165M77,151L74,165" stroke="${crown2}" stroke-width="1.1"/><circle cx="70" cy="146" r="2.4" fill="${crown2}"/>
      <path d="M150,170C160,162 166,150 164,140" stroke="${line}" stroke-width="2.2" fill="none"/>
      <ellipse cx="160" cy="136" rx="12" ry="14" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/><circle cx="160" cy="136" r="3" fill="#e94b6b"/>
      <circle cx="110" cy="92" r="50" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/>
      <path d="${trunk}" fill="url(#${sk})" stroke="${line}" stroke-width="2.2"/>
      <path d="M104,118q6,2 12,0M106,128q5,2 10,0" stroke="${line}" stroke-width="1.2" fill="none" opacity="0.5"/>
      <path d="M88,98Q95,90 102,98" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M118,98Q125,90 132,98" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="82" cy="110" rx="9" ry="5.5" fill="#ff8f9c" opacity="0.55"/><ellipse cx="138" cy="110" rx="9" ry="5.5" fill="#ff8f9c" opacity="0.55"/>
      <path d="M124,112C127,118 131,121 136,121C132,116 129,113 128,109Z" fill="#fffaf2" stroke="${line}" stroke-width="1.3"/>
      <path d="M110,64C113,70 113,76 110,80C107,76 107,70 110,64Z" fill="#e8384f"/>
      <path d="M76,56Q110,42 144,56L140,46Q110,34 80,46Z" fill="${crown}" stroke="${crown2}" stroke-width="1.6"/>
      <path d="M84,46L88,24L98,38L110,14L122,38L132,24L136,46Q110,36 84,46Z" fill="${crown}" stroke="${crown2}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="110" cy="38" r="4" fill="#e8384f" stroke="${crown2}" stroke-width="1"/><circle cx="92" cy="43" r="2.4" fill="#3fb28f"/><circle cx="128" cy="43" r="2.4" fill="#3fb28f"/>
      <circle cx="110" cy="13" r="3" fill="${crown2}"/><circle cx="88" cy="23" r="2.2" fill="${crown2}"/><circle cx="132" cy="23" r="2.2" fill="${crown2}"/>
    </svg>`;
  }

  /* ================= baby avatars ================= */

  // Kawaii baby. kind: 'boy' (little Kanha with peacock feather) or 'girl' (little Radha with flowers)
  function baby(kind = 'boy', { bg = null, skin = '#ffd9c2', skin2 = '#f6bfa0', line = '#7a4a3a', sleeping = false, plain = false } = {}) {
    const sk = uid('bs');
    const boy = kind === 'boy';
    const eyes = sleeping
      ? `<path d="M44,66Q50,71 56,66M64,66Q70,71 76,66" stroke="${line}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="49" cy="65" rx="4.6" ry="5.6" fill="#3b2420"/><ellipse cx="71" cy="65" rx="4.6" ry="5.6" fill="#3b2420"/>
         <circle cx="50.8" cy="62.8" r="1.8" fill="#fff"/><circle cx="72.8" cy="62.8" r="1.8" fill="#fff"/><circle cx="47.6" cy="67.6" r="0.9" fill="#fff"/><circle cx="69.6" cy="67.6" r="0.9" fill="#fff"/>`;
    const hairBoy = `<path d="M30,58C26,34 46,22 62,24C80,25 94,38 90,58C84,46 76,42 66,44C62,36 54,36 50,44C42,42 34,48 30,58Z" fill="#2b1d1a"/>
      <path d="M56,26C54,18 60,14 66,17C62,19 60,22 61,26Z" fill="#2b1d1a"/>
      <path d="M30,50Q60,40 90,50" stroke="#f2c14e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="45" r="3" fill="#e2453c"/>
      <g transform="translate(78,46) rotate(28)"><path d="M0,0C-6,-10 -7,-24 0,-36C7,-24 6,-10 0,0Z" fill="#4caf6b"/><ellipse cx="0" cy="-26" rx="5.2" ry="7" fill="#f2c14e"/><ellipse cx="0" cy="-26.5" rx="3.6" ry="4.8" fill="#18a3a0"/><ellipse cx="0" cy="-27" rx="2" ry="2.8" fill="#1d3f8f"/></g>`;
    const hairGirl = `<circle cx="60" cy="20" r="11" fill="#2b1d1a"/>
      <path d="M28,62C24,36 44,24 60,24C78,24 96,36 92,62C88,50 80,44 70,42C64,48 54,48 48,42C40,44 32,50 28,62Z" fill="#2b1d1a"/>
      ${flower5(49, 16, 5, '#ff8fb1', '#ffd54a')}${flower5(71, 17, 4.4, '#fff', '#ffd54a')}${flower5(60, 10, 4, '#ffb3c9', '#ffd54a')}
      <circle cx="60" cy="52" r="2.4" fill="#e2453c"/>
      <circle cx="31" cy="78" r="2.4" fill="#f2c14e"/><circle cx="89" cy="78" r="2.4" fill="#f2c14e"/>`;
    const cloth = boy
      ? `<path d="M26,120C28,104 42,96 60,96C78,96 92,104 94,120Z" fill="#f2c14e"/><path d="M40,100Q60,110 80,100" stroke="#e08a1e" stroke-width="2.4" fill="none"/>`
      : `<path d="M26,120C28,104 42,96 60,96C78,96 92,104 94,120Z" fill="#ff8fb1"/><path d="M40,100Q60,110 80,100" stroke="#f2c14e" stroke-width="2.4" fill="none"/><g fill="#fff" opacity="0.8"><circle cx="46" cy="112" r="1.6"/><circle cx="60" cy="114" r="1.6"/><circle cx="74" cy="112" r="1.6"/></g>`;
    const face = `<circle cx="29" cy="68" r="7" fill="url(#${sk})"/><circle cx="91" cy="68" r="7" fill="url(#${sk})"/>
      <circle cx="60" cy="64" r="32" fill="url(#${sk})"/>
      ${boy ? hairBoy : hairGirl}
      ${eyes}
      <ellipse cx="41" cy="76" rx="6" ry="3.6" fill="#ff8f9c" opacity="0.5"/><ellipse cx="79" cy="76" rx="6" ry="3.6" fill="#ff8f9c" opacity="0.5"/>
      <path d="M55,79Q60,84 65,79" stroke="${line}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    const grad = `<radialGradient id="${sk}" cx="45%" cy="38%" r="65%"><stop offset="0" stop-color="#fff1e6"/><stop offset="0.55" stop-color="${skin}"/><stop offset="1" stop-color="${skin2}"/></radialGradient>`;
    if (plain) return `<defs>${grad}</defs>${face}`;
    return `<svg viewBox="0 0 120 120" class="art baby" aria-hidden="true">
      <defs>${grad}
      <clipPath id="${sk}c"><circle cx="60" cy="60" r="60"/></clipPath></defs>
      ${bg ? `<circle cx="60" cy="60" r="60" fill="${bg}"/>` : ''}
      <g clip-path="url(#${sk}c)">${cloth}
      ${face}</g>
    </svg>`;
  }

  /* ================= birds & animals ================= */

  // Perched peacock facing right; origin at the feet. The long train hangs down-left with rows of eyes.
  function peacock(x, y, s, { flip = false, body = '#1f4fa8', neck2 = '#2b7fd0', tail = '#2f8a57', tail2 = '#1e6f6a', eye1 = '#e9b949', eye2 = '#139a96', eye3 = '#1a2f7a', length = 1 } = {}) {
    const bg = uid('pb'), tg = uid('pt');
    const C = [[-6, -12], [-14, 24], [-24, 64 * length], [-26, 112 * length]];
    const wfn = (t) => 9 + 34 * Math.pow(t, 0.75);
    const drape = taper([C], wfn, 40);
    let eyes = '', barbs = '';
    const rows = Math.round(9 * length);
    for (let k = 0; k <= rows; k++) {
      const t = 0.28 + (0.72 * k) / rows;
      const p = bez(...C, t), q = bez(...C, Math.min(1, t + 0.01));
      let nx = -(q[1] - p[1]), ny = q[0] - p[0];
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const w = wfn(t);
      const across = w > 30 ? 3 : w > 20 ? 2 : 1;
      for (let a = 0; a < across; a++) {
        const off = across === 1 ? 0 : (a / (across - 1) - 0.5) * (w - 12) + (k % 2 ? 3 : -3);
        const ex = p[0] + nx * off, ey = p[1] + ny * off;
        const sc = 0.55 + 0.5 * t;
        eyes += `<g transform="translate(${r(ex)},${r(ey)}) scale(${r(sc)})"><ellipse rx="5.4" ry="7.2" fill="${eye1}"/><ellipse rx="3.7" ry="5.2" fill="${eye2}"/><ellipse rx="2" ry="3" fill="${eye3}"/></g>`;
      }
      barbs += `<path d="M${r(p[0] - nx * w * 0.5)},${r(p[1] - ny * w * 0.5)}Q${r(p[0])},${r(p[1] - 5)} ${r(p[0] + nx * w * 0.5)},${r(p[1] + ny * w * 0.5)}" stroke="#9ed6a6" stroke-width="0.5" fill="none" opacity="0.5"/>`;
    }
    const neck = taper([[[2, -18], [6, -34], [2, -48], [9, -58]]], (k) => 10 - 4 * k);
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">
      <defs><linearGradient id="${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${neck2}"/><stop offset="1" stop-color="${body}"/></linearGradient>
      <linearGradient id="${tg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tail2}"/><stop offset="1" stop-color="${tail}"/></linearGradient></defs>
      <path d="${drape}" fill="url(#${tg})"/>${barbs}${eyes}
      <path d="M-14,-10C-16,-26 -2,-34 8,-26C14,-20 12,-6 4,-2C-4,2 -12,0 -14,-10Z" fill="url(#${bg})"/>
      <path d="M-12,-12C-10,-22 0,-26 6,-20C2,-16 -4,-10 -12,-12Z" fill="#b08a48" opacity="0.95"/>
      <path d="M-11,-13C-8,-19 -2,-21 2,-18" stroke="#e8d3a0" stroke-width="0.6" fill="none"/>
      <path d="${neck}" fill="url(#${bg})"/>
      <circle cx="10" cy="-60" r="5.4" fill="${neck2}"/>
      <path d="M14.5,-61.5L22,-59.5L14.5,-57.5Z" fill="#c8a24a"/>
      <path d="M8,-62.5Q11,-64 14,-62" stroke="#fff" stroke-width="1.4" fill="none"/><circle cx="11.9" cy="-61" r="0.9" fill="#111"/>
      <g stroke="${neck2}" stroke-width="0.8"><path d="M8,-65L4,-75M10,-65L9,-76M12,-65L14,-75"/></g>
      <g fill="${neck2}"><circle cx="4" cy="-76" r="1.6"/><circle cx="9" cy="-77" r="1.6"/><circle cx="14" cy="-76" r="1.6"/></g>
      <path d="M-2,-2L-3,8M4,-2L6,8" stroke="#a07a3a" stroke-width="1.6"/>
    </g>`;
  }

  // Hamsa / swan for Pichwai ponds
  function swan(x, y, s, flip = false, c = '#ffffff', shade = '#dfe7ea') {
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">
      <path d="M-30,0C-28,-14 -8,-18 8,-12C16,-9 20,-4 22,0Z" fill="${c}"/>
      <path d="M-26,-4C-16,-12 -4,-12 4,-8C-6,-6 -14,-4 -26,-4Z" fill="${shade}"/>
      <path d="${taper([[[14, -8], [24, -20], [10, -36], [18, -46]]], (k) => 7 - 3 * k)}" fill="${c}"/>
      <circle cx="19" cy="-47" r="4" fill="${c}"/><path d="M22,-47L30,-45L22,-43Z" fill="#f2a531"/><circle cx="20" cy="-48" r="0.9" fill="#111"/>
      <path d="M-34,2Q0,6 28,2" stroke="${shade}" stroke-width="1.2" fill="none" opacity="0.8"/></g>`;
  }

  /* ================= icons (24×24, stroke = currentColor) ================= */
  const ICON_PATHS = {
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
    home: '<path d="M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4z"/>',
    kalash: '<path d="M8.5 9h7M9.2 9c-3.2 1.4-4.2 3.6-4.2 6 0 3.2 3 5.5 7 5.5s7-2.3 7-5.5c0-2.4-1-4.6-4.2-6"/><path d="M12 8.5c-1.6 0-2.7-1.1-2.7-2.5S10.4 3.5 12 3.5s2.7 1.1 2.7 2.5S13.6 8.5 12 8.5z"/><path d="M9.3 6 6.6 4.8M14.7 6l2.7-1.2"/><path d="M6.5 14.2h11"/>',
    thali: '<ellipse cx="12" cy="15" rx="9" ry="3.6"/><path d="M3 15c0 2.2 4 4 9 4s9-1.8 9-4"/><circle cx="8.4" cy="13.6" r="1.4"/><circle cx="15.6" cy="13.6" r="1.4"/><path d="M12 13.2c1.2-.9 1.6-1.8 1.2-3-.4 1-1.2 1.2-1.2 3zM12 13.2c-1.2-.9-1.6-1.8-1.2-3 .4 1 1.2 1.2 1.2 3z"/>',
    diya: '<path d="M3.5 13.5c1.5 4 15.5 4 17 0-3 1-14 1-17 0z"/><path d="M20.5 13.5l2-1.2"/><path d="M12 11.5c1.8-1.6 2-3.5.1-6.2-1.9 2.7-1.9 4.6-.1 6.2z"/>',
    lotus: '<path d="M12 19c-2.4-2.2-3.4-5-3-8.6 2 1 3 2.6 3 4.4 0-1.8 1-3.4 3-4.4.4 3.6-.6 6.4-3 8.6z"/><path d="M12 19c-3.6-.2-6.6-1.8-8.5-4.8 2-.6 3.8-.2 5.5 1.2M12 19c3.6-.2 6.6-1.8 8.5-4.8-2-.6-3.8-.2-5.5 1.2M12 9.6c0-2 .6-3.6 0-5.6"/>',
    cradle: '<path d="M4 9.5h16"/><path d="M5 9.5c0 4 3 6.5 7 6.5s7-2.5 7-6.5"/><path d="M12 9.5V4.5M8 4.5h8M6 16.5 4 20M18 16.5l2 3.5M3.5 20h17"/>',
    baby: '<circle cx="12" cy="11.5" r="7"/><path d="M9.6 11h.01M14.4 11h.01M10 14.2c1.2 1 2.8 1 4 0M12 4.5c-1-1.5.5-2.3 1.4-1.6"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-4-6-4-5-1.2.6 1.4 5 1.2 5 1.2zm0 0c1.5-4 6-4 5-1.2-.6 1.4-5 1.2-5 1.2z"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    swastik: '<path d="M12 4v16M4 12h16M12 4h5M20 12v5M12 20H7M4 12V7"/>',
    om: '<path d="M6 8.5c2.6-1.6 5.6.2 4.4 2.8-.7 1.5-2.6 1.6-3.4 1.4 2.6.2 4.2 1.8 3.4 4-1 2.8-5 2.4-6.4.4M11.6 13.2c1.2-1.4 4.4-1.6 5.6.6 1.2 2.2-.2 4.8-2.6 5.4M14.5 7.5c1.5-1.2 3.6-.8 4.5.8M17 4.2h.01"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    sparkle: '<path d="M12 3.5c.6 4.4 2.2 6 6.5 6.5-4.3.5-5.9 2.1-6.5 6.5-.6-4.4-2.2-6-6.5-6.5 4.3-.5 5.9-2.1 6.5-6.5z"/>',
    share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 13.3l7.4 4.4M15.7 6.3 8.3 10.7"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
    pdf: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-10z"/><path d="M14 3.5v5h5M8.5 13.5h7M8.5 17h5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5.5-5 4 3.5 2.5-2 4 3.5"/>',
    whatsapp: '<path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.6 18.6z"/><path d="M9 8.6c.2 2.8 2.8 5.6 6 6.2l1.2-1.4-1.8-1-1 .8a4.6 4.6 0 0 1-2.4-2.4l.8-1-1-1.8z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    note: '<path d="M9 18V5l10-1.5v12.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  };
  function icon(name, size = 22, sw = 1.6) {
    const p = ICON_PATHS[name] || ICON_PATHS.sparkle;
    return `<svg class="ico-svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  /* ================= event badges (small colour illustrations) ================= */

  function thali() {
    const g = uid('th');
    let rice = '';
    for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 8 + (i % 4) * 2.2; rice += `<ellipse cx="${r(70 + Math.cos(a) * rr * 0.5)}" cy="${r(62 + Math.sin(a) * rr * 0.22)}" rx="1.3" ry="0.8" fill="#fffaf0"/>`; }
    return `<defs><radialGradient id="${g}" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#fff2c0"/><stop offset="0.6" stop-color="#eac063"/><stop offset="1" stop-color="#b8862b"/></radialGradient></defs>
      <ellipse cx="50" cy="64" rx="42" ry="17" fill="#9a6a1c"/><ellipse cx="50" cy="61" rx="42" ry="16" fill="url(#${g})"/>
      <ellipse cx="50" cy="61" rx="34" ry="11.5" fill="none" stroke="#b8862b" stroke-width="1" stroke-dasharray="1.5 2.5"/>
      <ellipse cx="28" cy="60" rx="8" ry="4" fill="#9e1a2c"/><ellipse cx="28" cy="58.6" rx="6.4" ry="2.6" fill="#d6283c"/>
      ${rice}${marigold(44, 70, 4.2, '#f6a821', '#e0700e')}${marigold(56, 72, 3.6, '#e9849a', '#c9506d')}
      ${diya(50, 58, 0.5, { glowOn: false })}`;
  }

  function cradle() {
    const g = uid('cr');
    return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a35a"/><stop offset="1" stop-color="#9c5a22"/></linearGradient></defs>
      <path d="M50,8V14" stroke="#8a5a1e" stroke-width="2"/><circle cx="50" cy="8" r="3" fill="none" stroke="#b8862b" stroke-width="1.6"/>
      <path d="M50,14L22,48M50,14L78,48" stroke="#b8862b" stroke-width="1.6"/>
      ${[0.3, 0.55, 0.8].map((t) => `<circle cx="${r(50 - 28 * t)}" cy="${r(14 + 34 * t)}" r="2.2" fill="#e8384f"/><circle cx="${r(50 + 28 * t)}" cy="${r(14 + 34 * t)}" r="2.2" fill="#f2b632"/>`).join('')}
      <path d="M14,48H86C84,70 70,80 50,80C30,80 16,70 14,48Z" fill="url(#${g})"/>
      <path d="M14,48H86" stroke="#6e3a12" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M22,56C34,60 66,60 78,56" stroke="#f6d38a" stroke-width="1.4" fill="none"/>
      <path d="M26,64C38,67 62,67 74,64" stroke="#f6d38a" stroke-width="1" fill="none" stroke-dasharray="2 2.5"/>
      <path d="M24,48C26,40 36,38 44,42C52,36 66,38 72,48Z" fill="#ffc2d6"/><circle cx="34" cy="44" r="5" fill="#ffd9c2"/>
      <path d="M44,80L40,88M56,80L60,88" stroke="#6e3a12" stroke-width="2.4" stroke-linecap="round"/>
      ${star(72, 26, 4, '#f2b632')}`;
  }

  function gift() {
    return `<rect x="22" y="44" width="56" height="40" rx="4" fill="#e8638c"/><rect x="18" y="34" width="64" height="14" rx="3" fill="#f49ab6"/>
      <rect x="45" y="34" width="10" height="50" fill="#f2b632"/><path d="M50,34C40,18 24,22 30,32C34,38 46,36 50,34ZM50,34C60,18 76,22 70,32C66,38 54,36 50,34Z" fill="#f2b632" stroke="#c8901e" stroke-width="1"/>
      ${star(30, 62, 3.2, '#fff')}${star(68, 70, 2.6, '#fff')}`;
  }

  // name → small illustration in a 100×100 box, or '' when there is none
  function badge(name) {
    const inner = {
      kalash: () => kalash(50, 70, 0.52),
      diya: () => diya(50, 72, 1.15, { glowOn: false }),
      lotus: () => lotus(50, 66, 0.88),
      thali, cradle, gift,
      swastik: () => `<circle cx="50" cy="50" r="34" fill="#fff3d6" stroke="#e2b04a" stroke-width="2"/>${swastik(50, 50, 18, '#c0392b', 4)}`,
      om: () => `<circle cx="50" cy="50" r="34" fill="#fff3d6" stroke="#e2b04a" stroke-width="2"/><text x="50" y="66" text-anchor="middle" font-family="'Noto Serif Gujarati', serif" font-size="46" fill="#c0392b">&#x0AD0;</text>`,
      baby: () => `<g transform="translate(14,12) scale(0.6)">${baby('boy', { plain: true })}</g>`,
    }[name];
    return inner ? `<svg class="badge" viewBox="0 0 100 100" aria-hidden="true">${inner()}</svg>` : '';
  }

  /* ================= Patola pixel art ================= */

  // Draw a pixel grid. map: rows of chars; colors: {char: colour}. Slight row jitter mimics ikat bleed.
  function pixels(map, colors, px, x0 = 0, y0 = 0, { ikat = true } = {}) {
    let s = '';
    map.forEach((row, yi) => {
      const j = ikat ? ((yi * 7) % 3 - 1) * px * 0.12 : 0;
      let xi = 0;
      while (xi < row.length) {
        const ch = row[xi];
        let run = 1;
        while (xi + run < row.length && row[xi + run] === ch) run++;
        if (colors[ch]) s += `<rect x="${r(x0 + xi * px + j)}" y="${r(y0 + yi * px)}" width="${r(run * px + 0.4)}" height="${r(px + 0.4)}" fill="${colors[ch]}"/>`;
        xi += run;
      }
    });
    return s;
  }

  const PATOLA = {
    tile: [
      '.....YY.....',
      '....Y..Y....',
      '...Y.GG.Y...',
      '..Y.G..G.Y..',
      '.Y.G.WW.G.Y.',
      'Y.G.W.KW.G.Y',
      'Y.G.WK.W.G.Y',
      '.Y.G.WW.G.Y.',
      '..Y.G..G.Y..',
      '...Y.GG.Y...',
      '....Y..Y....',
      '.....YY.....',
    ],
    elephant: [
      '................SSSS......',
      '..............SSSSSSS.....',
      '.....GYGYGYGY.SSSSSSSSS...',
      '....SYYYYYYYYSSSEESSSSSS..',
      '...SSRRRRRRRRSSEEESSKSSS..',
      '..SSSSYYYYYYSSSEEESSSSSSS.',
      '.SSSSSSSSSSSSSSEESSSSSSSS.',
      '.SSSSSSSSSSSSSSSSSSSSSWSSS',
      'SSSSSSSSSSSSSSSSSSSS.WW.SS',
      'S.SSSSSSSSSSSSSSSSSS....SS',
      'S.SSSSSSSSSSSSSSSSSS....SS',
      '..SSSS.SSSS..SSSS.SS....SS',
      '..SSSS.SSSS..SSSS.SS...SS.',
      '..SSSS.SSSS..SSSS.SS..SS..',
      '..YYYY.YYYY..YYYY.YY..S...',
    ],
    parrot: [
      '....GGG...',
      '...GGGGG..',
      '..GGGWKGR.',
      '..GGGGGRR.',
      '.GGGGGGR..',
      '.GGYYGG...',
      'GGYYYGG...',
      'GGGYYGG...',
      '.GGGGGG...',
      '..GGGG....',
      '...GG.....',
      '...G.G....',
      '..G...G...',
    ],
    flower: [
      '...W...',
      '..WYW..',
      '.WYRYW.',
      'WYRKRYW',
      '.WYRYW.',
      '..WYW..',
      '...W...',
    ],
  };

  // A band filled with the repeating Patola diamond tile (defined once as an SVG pattern)
  function patolaBand(width, height, px, colors) {
    const id = uid('pt');
    const tw = PATOLA.tile[0].length * px, th = PATOLA.tile.length * px;
    return `<defs><pattern id="${id}" width="${r(tw)}" height="${r(th)}" patternUnits="userSpaceOnUse" x="${r(-tw / 2)}" y="0"><rect width="${r(tw)}" height="${r(th)}" fill="${colors['.']}"/>${pixels(PATOLA.tile, { ...colors, '.': null }, px, 0, 0)}</pattern></defs><rect width="${width}" height="${height}" fill="url(#${id})"/>`;
  }

  root.NimantranArt = {
    uid, r, bez, taper, archPoints, cuspedArch, pointedArch, dome, mandala, star, sparkle, cloud, glow,
    mangoLeaf, marigold, lotus, lotusBud, lotusPad, flower5, toran, swastik, kalash, diya, bell, lantern,
    ganesha, ganeshaCute, baby, peacock, swan, icon, badge, shikhara, finial, dhaja, elephant, banana, ICON_NAMES: Object.keys(ICON_PATHS), pixels, PATOLA, patolaBand,
  };
})(typeof window !== 'undefined' ? window : globalThis);
