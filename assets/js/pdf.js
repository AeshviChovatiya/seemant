/* Nimantran — makes a phone-shaped PDF (and one tall JPG image) of the invite, in the browser.
   Page 1: the cover. Page 2: the events. Page 3: blessing, hosts and closing lines.
   The pages reuse the invite's own section builders, so the PDF looks exactly like the page.
   Uses html2canvas + jsPDF, loaded on demand. */
(function () {
  const W = 400, H = 860;            // page size in CSS pixels (same shape as the phone cover)
  const SCALE = 2.7;                 // 400 × 2.7 = 1080 px wide output
  const MM = [105, 225.75];          // PDF page size in mm, same 400:860 ratio

  function loadScript(src) {
    return new Promise((ok, fail) => {
      if (document.querySelector(`script[src="${src}"]`)) return ok();
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = () => fail(new Error('Could not load ' + src));
      document.head.appendChild(s);
    });
  }

  async function libs() {
    if (!window.html2canvas) await loadScript('../assets/vendor/html2canvas.min.js');
    if (!window.jspdf) await loadScript('../assets/vendor/jspdf.umd.min.js');
  }

  function waitImages(root) {
    return Promise.all([...root.querySelectorAll('img')].map((img) => img.complete ? null : new Promise((ok) => { img.onload = img.onerror = ok; })));
  }

  // html2canvas draws inline SVG unreliably, so every SVG on the pages is first drawn to a PNG
  // at its on-screen size and swapped for an <img>.
  function svgToImg(svg) {
    const box = svg.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width)), h = Math.max(1, Math.round(box.height));
    if (!box.width || !box.height) return Promise.resolve();
    const color = getComputedStyle(svg).color;
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', w);
    clone.setAttribute('height', h);
    clone.removeAttribute('class');
    const src = clone.outerHTML.replace(/currentColor/g, color);
    return new Promise((ok) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = Math.round(w * SCALE); c.height = Math.round(h * SCALE);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const out = document.createElement('img');
        out.src = c.toDataURL('image/png');
        out.className = (svg.getAttribute('class') || '') + ' pdf-raster';
        out.style.width = w + 'px'; out.style.height = h + 'px';
        const pos = getComputedStyle(svg).position;
        if (pos === 'absolute') { out.style.position = 'absolute'; out.style.left = svg.offsetLeft + 'px'; out.style.top = svg.offsetTop + 'px'; }
        svg.replaceWith(out);
        ok();
      };
      img.onerror = () => ok();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    });
  }

  function pages(d) {
    const GU = window.GU, T = window.NimantranThemes, P = window.NimantranInvite.parts;
    const theme = T.get(d.theme);
    const top = theme.introTop ? `<div class="pdf-top">${theme.introTop()}</div>` : '';

    const cover = `<div class="pdf-page cover">${P.heroHtml(d, theme, true)}</div>`;

    const evs = (d.events || []).filter((e) => e.enabled);
    const events = evs.length ? `<div class="pdf-page">${top}<div class="pdf-body">
      <h2 class="section-title">${P.esc(d.eventsHeading)}</h2><div class="divider">${theme.divider}</div>
      ${evs.map((e) => P.eventCard(e, theme, true)).join('')}
    </div></div>` : '';

    const f = d.footer;
    const close = `<div class="pdf-page">${top}<div class="pdf-body">
      ${P.poemHtml(d, theme)}
      ${P.hostsHtml(d, theme)}
      <div class="pdf-close">
        ${f.couplet ? `<p class="couplet">${P.lines(f.couplet)}</p>` : ''}
        ${f.line ? `<h3>${P.esc(f.line)}</h3>` : ''}
        ${d.hero.date ? `<p class="when">${GU.dotDate(d.hero.date)}</p>` : ''}
      </div>
    </div></div>`;
    return [cover, events, close].filter(Boolean);
  }

  async function make(data, want = { pdf: true, image: true }) {
    await libs();
    await document.fonts.ready;
    const stage = document.createElement('div');
    stage.className = 'pdf-stage';
    stage.innerHTML = pages(data).join('');
    document.body.appendChild(stage);
    try {
      await Promise.all([...stage.querySelectorAll('svg')].filter((s) => !s.parentElement.closest('svg')).map(svgToImg));
      await waitImages(stage);
      // Long content: drop quotes first, then icons, until each page fits
      for (const body of stage.querySelectorAll('.pdf-body')) {
        for (const cls of ['tight', 'tighter']) if (body.scrollHeight > body.clientHeight + 1) body.classList.add(cls);
      }
      const els = [...stage.querySelectorAll('.pdf-page')];
      const canvases = [];
      for (const el of els) {
        canvases.push(await window.html2canvas(el, { scale: SCALE, useCORS: true, backgroundColor: null, logging: false, width: W, height: H }));
      }
      const out = {};
      if (want.pdf) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: MM, compress: true });
        canvases.forEach((c, i) => {
          if (i) doc.addPage(MM, 'portrait');
          doc.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, MM[0], MM[1]);
        });
        out.pdf = doc.output('blob');
      }
      if (want.image) {
        const w = canvases[0].width;
        const gap = Math.round(10 * SCALE);
        const all = document.createElement('canvas');
        all.width = w;
        all.height = canvases.reduce((h, c) => h + c.height, 0) + gap * (canvases.length - 1);
        const ctx = all.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, all.width, all.height);
        let y = 0;
        canvases.forEach((c) => { ctx.drawImage(c, 0, y); y += c.height + gap; });
        out.image = await new Promise((ok) => all.toBlob(ok, 'image/jpeg', 0.88));
      }
      return out;
    } finally {
      stage.remove();
    }
  }

  window.NimantranPDF = { make };
})();
