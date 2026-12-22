/* Nimantran — Gujarati helpers: digits, dates, times. Works in browser (window.GU) and Node. */
(function (root) {
  const DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
  const MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
  const DAYS = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'];

  let useGujaratiDigits = true;

  function num(value) {
    const s = String(value ?? '');
    return useGujaratiDigits ? s.replace(/[0-9]/g, (d) => DIGITS[+d]) : s;
  }

  function parseDate(iso) {
    if (!iso) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }

  function parts(iso) {
    const d = parseDate(iso);
    if (!d) return null;
    return {
      day: num(String(d.getDate()).padStart(2, '0')),
      dayPlain: num(d.getDate()),
      month: MONTHS[d.getMonth()],
      year: num(d.getFullYear()),
      weekday: DAYS[d.getDay()],
    };
  }

  // "૧૭ ઓક્ટોબર ૨૦૨૭, રવિવાર"
  function longDate(iso) {
    const p = parts(iso);
    return p ? `${p.dayPlain} ${p.month} ${p.year}, ${p.weekday}` : '';
  }

  // "૧૮ ઓક્ટોબર ૨૦૨૬ • રવિવાર"
  function dotDate(iso) {
    const p = parts(iso);
    return p ? `${p.dayPlain} ${p.month} ${p.year} • ${p.weekday}` : '';
  }

  // "13:00" -> "બપોરે ૧:૦૦", "09:15" -> "સવારે ૯:૧૫". `word` replaces the automatic સવારે/બપોરે/…
  function time(hhmm, word) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
    if (!m) return '';
    const h = +m[1];
    const mins = m[2];
    let period = 'રાત્રે';
    if (h >= 4 && h < 12) period = 'સવારે';
    else if (h >= 12 && h < 16) period = 'બપોરે';
    else if (h >= 16 && h < 20) period = 'સાંજે';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${word || period} ${num(String(h12))}:${num(mins)}`;
  }

  const GU = {
    DIGITS, MONTHS, DAYS,
    setDigits(on) { useGujaratiDigits = on !== false; },
    num, parseDate, parts, longDate, dotDate, time,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = GU;
  else root.GU = GU;
})(typeof window !== 'undefined' ? window : globalThis);
