'use strict';
/* Reads a store screenshot on this phone: finds the price that goes with an item, and the product photo beside it.
   Loaded the first time Paste Screenshot is used. Nothing is uploaded. */
const OCR = new URL('ocr/', location.href).href;
let ocrLib = null;
const loadOcr = () => ocrLib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = OCR + 'tesseract.min.js'; s.onload = ok; s.onerror = () => { ocrLib = null; s.remove(); no(Error('offline')); }; document.head.append(s); });
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

// Groups touching pixels; returns the box around each group
function blobs(on, w, h) {
  const seen = new Uint8Array(w * h), out = [], st = [];
  for (let i = 0; i < w * h; i++) {
    if (!on[i] || seen[i]) continue;
    let x0 = w, x1 = 0, y0 = h, y1 = 0; seen[i] = 1; st.push(i);
    while (st.length) {
      const p = st.pop(), x = p % w, y = (p - x) / w;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * w + nx;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && on[n] && !seen[n]) { seen[n] = 1; st.push(n); }
      }
    }
    out.push({ x0, y0, x1: x1 + 1, y1: y1 + 1, w: x1 - x0 + 1, h: y1 - y0 + 1 });
  }
  return out;
}

// Walmart prints cents small and raised, with no point: $14 97. Returns the big and the raised digits, or null for a normal price
function raisedPrice(src, word) {
  const b = word.bbox, wh = b.y1 - b.y0, X = Math.max(0, b.x0 - 6), Y = Math.max(0, Math.round(b.y0 - wh * .4));
  const w = Math.min(src.width - X, Math.round(wh * 7)), h = Math.min(src.height - Y, Math.round(wh * 1.8)); if (w < 8 || h < 8) return null;
  const d = src.getContext('2d').getImageData(X, Y, w, h).data, g = new Uint8Array(w * h); let lo = 255, hi = 0;
  for (let i = 0; i < g.length; i++) { g[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10; lo = Math.min(lo, g[i]); hi = Math.max(hi, g[i]); }
  if (hi - lo < 60) return null;
  const mid = (lo + hi) / 2, light = g.reduce((n, v) => n + (v > mid), 0) > g.length / 2, on = g.map(v => +(light ? v < mid : v > mid));
  const c = blobs(on, w, h).filter(k => k.h > wh * .25 && k.y0 < b.y1 - Y).sort((p, q) => p.x0 - q.x0); if (c.length < 3) return null;
  const digits = c.slice(1, 9), H = Math.max(...digits.map(k => k.h)), big = [], small = [];
  for (const k of digits) {
    const before = small.at(-1) || big.at(-1); if (before && k.x0 - before.x1 > H * .5) break;
    if (!small.length && k.h > H * .85) big.push(k);
    else if (big.length && Math.abs(k.y0 - big[0].y0) < H * .2 && k.y1 < big[0].y1 - H * .22 && k.h > H * .35) small.push(k);
    else break;
  }
  if (!big.length || !small.length || small.length > 2) return null;
  // Redraw it as a plain price, all digits one size, so it reads reliably
  const S = 60, all = [...big, ...small], o = canvas(all.reduce((n, k) => n + k.w * S / k.h + 9, 100), S + 60), t = o.getContext('2d');
  t.fillStyle = '#fff'; t.fillRect(0, 0, o.width, o.height); if (!light) t.filter = 'invert(1)'; let x = 30;
  all.forEach(k => { if (k === small[0]) { t.fillStyle = light ? '#000' : '#fff'; t.fillRect(x, 80, 10, 10); x += 20; } t.drawImage(src, X + k.x0, Y + k.y0, k.w, k.h, x, 30, k.w * S / k.h, S); x += k.w * S / k.h + 9; });
  return { img: o, h: H };
}

const NOT_PRICE = /\b(was|save|saved|savings|off|sub-?total|total|tax|fees?|list|reg|orders?|over|under|minimum|cash|back|delivery|shipping|per|from)\b/i;
const wordsOf = t => String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9. ]/g, ' ').split(/\s+/).map(w => w.replace(/^\.|\.$/g, '')).filter(w => w && !/^(and|or|of|the|with|in|for|a|ct|oz|lb|fl|pk|pack|count)$/.test(w));

// The product photo: a busy shape left of the price in a list, or above it in a grid or on a product page
function photoBox(src, price) {
  const f = 4, w = Math.round(src.width / f), h = Math.round(src.height / f), c = canvas(w, h), t = c.getContext('2d', { willReadFrequently: true }); t.drawImage(src, 0, 0, w, h);
  const d = t.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h);
  for (let i = 0; i < on.length; i++) on[i] = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 236;
  // Solid buttons and banners are nearly all one color; photos are not
  const busy = k => { const m = new Map(); let n = 0, top = 0; for (let y = k.y0; y < k.y1; y++) for (let x = k.x0; x < k.x1; x++) { const i = (y * w + x) * 4; if (!on[i / 4]) continue; const q = (d[i] >> 5) << 6 | (d[i + 1] >> 5) << 3 | d[i + 2] >> 5, v = (m.get(q) || 0) + 1; m.set(q, v); n++; top = Math.max(top, v); } return n > k.w * k.h * .2 && top < n * .8; };
  const p = { x0: price.x0 / f, y0: price.y0 / f, y1: price.y1 / f }, big = blobs(on, w, h).filter(k => k.h > w * .09 && k.w > w * .05 && k.h < w * 1.2 && busy(k));
  const left = big.filter(k => k.x1 < p.x0 + 2 && k.y0 > p.y0 - w * .25 && k.y0 < p.y1 + w * .3);
  const above = big.filter(k => k.y1 < p.y0 + 2 && k.y1 > p.y0 - w * .6 && k.x1 > p.x0 && k.x0 < p.x0 + w * .5);
  const pick = (l, near) => { if (!l.length) return null; const m = l.reduce((a, k) => near(k) > near(a) ? k : a), u = { ...m }; l.forEach(k => { if (k.x0 < u.x1 + w * .05 && k.x1 > u.x0 - w * .05 && k.y0 < u.y1 && k.y1 > u.y0) { u.x0 = Math.min(u.x0, k.x0); u.y0 = Math.min(u.y0, k.y0); u.x1 = Math.max(u.x1, k.x1); u.y1 = Math.max(u.y1, k.y1); } }); return u; };
  const area = k => k.w * k.h, b = pick(left, area) || pick(above, area); if (!b || Math.max(b.x1 - b.x0, b.y1 - b.y0) < w * .14) return null;
  return { x: b.x0 * f, y: b.y0 * f, w: (b.x1 - b.x0) * f, h: (b.y1 - b.y0) * f };
}
// Same size and format as a picture cropped by hand
function squarePic(src, b) {
  const o = canvas(360, 360), t = o.getContext('2d'), k = 336 / Math.max(b.w, b.h); t.fillStyle = '#fff'; t.fillRect(0, 0, 360, 360);
  t.drawImage(src, b.x, b.y, b.w, b.h, 180 - b.w * k / 2, 180 - b.h * k / 2, b.w * k, b.h * k);
  return o.toDataURL('image/jpeg', .85);
}

// In Walmart's list, a product already in the cart shows "- 1 +" on its blue button where the others say "Add to cart"
function inCart(src, f, next) {
  const W = src.width, X = Math.max(0, Math.round(f.x0 - W * .03)), Y = Math.round(f.y1), w = Math.min(W - X, Math.round(W * .62)), h = Math.min(src.height, next, Math.round(Y + W * .65)) - Y; if (w < 40 || h < 20) return false;
  const d = src.getContext('2d').getImageData(X, Y, w, h).data, on = new Uint8Array(w * h);
  for (let i = 0; i < on.length; i++) on[i] = d[i * 4] < 60 && d[i * 4 + 1] > 50 && d[i * 4 + 1] < 125 && d[i * 4 + 2] > 175;
  return blobs(on, w, h).some(b => {
    if (b.w < W * .35 || b.h < W * .05 || b.h > W * .13) return false;
    // The minus and plus sit near the ends; words stay in the middle
    const lit = [0, 0, 0], y0 = b.y0 + b.h * .25, y1 = b.y1 - b.h * .25;
    for (let y = Math.ceil(y0); y < y1; y++) for (let x = b.x0 + Math.round(b.w * .04); x < b.x1 - b.w * .04; x++) { const i = (y * w + x) * 4, k = (x - b.x0) / b.w; if (Math.min(d[i], d[i + 1], d[i + 2]) > 200) lit[k < .2 ? 0 : k > .8 ? 2 : 1]++; }
    return lit.every(n => n > 6);
  });
}

const NOT_NAME = /^(options|pick ?up|delivery|shipping|free|snap|save|sponsored|best seller|rollback|now|was|add|only|buy|bought|in \d|\d+\+? (bought|in)|arrives|more)\b|\$|¢|[=|~<>*]/i;
// The product name printed under a price
function nameUnder(lines, f, W) {
  const out = []; let y = f.y1;
  for (const l of lines.filter(l => Math.abs(l.bbox.x0 - f.x0) < W * .035 && l.bbox.y0 > f.y1 - 4).sort((a, b) => a.bbox.y0 - b.bbox.y0)) {
    if (l.bbox.y0 - y > W * .05 || out.length > 4) break;
    const t = l.text.trim(), good = l.words.filter(w => w.confidence > 60 && /[a-z0-9]/i.test(w.text));
    if (NOT_NAME.test(t) || good.length < l.words.length * .6 || !/[a-z]{3}/i.test(t) && !out.length) { if (out.length) break; y = l.bbox.y1; continue; }
    out.push(t); y = l.bbox.y1;
  }
  return out.join(' ').replace(/\s+/g, ' ').slice(0, 120);
}

/* Every product priced in a screenshot: { price, title, words, cart, pic }.
   words are all the words printed by the price; cart means it is already in the Walmart cart */
async function readShot(file) {
  const im = await createImageBitmap(file), z = im.width > 1400 ? 1080 / im.width : im.width < 800 ? Math.min(2, 1080 / im.width) : 1, src = canvas(im.width * z, im.height * z);
  const t = src.getContext('2d', { willReadFrequently: true }); t.imageSmoothingQuality = 'high'; t.fillStyle = '#fff'; t.fillRect(0, 0, src.width, src.height); t.drawImage(im, 0, 0, src.width, src.height);
  await loadOcr();
  const worker = await Tesseract.createWorker('eng', 1, { workerPath: OCR + 'worker.min.js', corePath: OCR + 'tesseract-core-simd-lstm.wasm.js', langPath: OCR.slice(0, -1), workerBlobURL: false, cacheMethod: 'none' });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: '11' });
    const lines = (await worker.recognize(src, {}, { blocks: true })).data.blocks.flatMap(b => b.paragraphs.flatMap(p => p.lines)), W = src.width, found = [];
    await worker.setParameters({ tessedit_pageseg_mode: '7', tessedit_char_whitelist: '0123456789.' });
    for (const l of lines) for (let i = 0; i < l.words.length; i++) {
      const w = l.words[i]; if (!/^[$S]\s?\d|^\$$/.test(w.text) || NOT_PRICE.test(l.words.slice(0, i).map(x => x.text).join(' '))) continue;
      const r = raisedPrice(src, w); let price = 0, h = w.bbox.y1 - w.bbox.y0;
      if (r) { const s = (await worker.recognize(r.img)).data.text.replace(/\D/g, ''); if (s.length > 2) price = +s / 100; h = r.h; }
      else { const re = /^[$S](\d{1,3}(?:,\d{3})+|\d{1,4})\.(\d\d)(?![\d/¢])/, m = w.text.match(re) || (w.text + (l.words[i + 1]?.text || '')).match(re); if (m) price = +(m[1].replace(/,/g, '') + '.' + m[2]); }
      // "Now $1.97" starts at Now
      if (price > 0) found.push({ price, h, box: w.bbox, at: { ...w.bbox, x0: i && /^now$/i.test(l.words[i - 1].text) ? l.words[i - 1].bbox.x0 : w.bbox.x0 } });
    }
    // Product prices are the biggest print; the cart total and crossed-out prices are smaller
    const tall = Math.max(1, ...found.map(f => f.h)), main = found.filter(f => f.h > tall * .6).sort((a, b) => a.box.y0 - b.box.y0);
    return main.map(f => {
      // One price on the screen is a product page, where the name can sit well above the photo
      const page = main.length === 1, a = f.at;
      const column = l => l.bbox.x1 > a.x0 - W * .02 && l.bbox.x0 < a.x0 + W * .45;
      const below = main.filter(o => o.box.y0 > a.y1 && Math.abs(o.at.x0 - a.x0) < W * .1).map(o => o.box.y0)[0] || src.height;
      const near = page ? lines.filter(l => l.bbox.y0 < a.y1 + W * .3 && l.bbox.y1 > Math.max(W * .19, a.y0 - W * 1.6) && !/\b(results?|search)\b/i.test(l.text)) : lines.filter(l => column(l) && l.bbox.y0 < Math.min(below, a.y1 + W * .2) && l.bbox.y1 > a.y0 - W * .05);
      const box = photoBox(src, f.box);
      // On a product page the name is the longest line of clear words above the price
      const top = page && near.filter(l => l.bbox.y1 < a.y0 && !NOT_NAME.test(l.text) && l.words.filter(w => w.confidence > 80).length > 2).sort((p, q) => q.text.length - p.text.length)[0];
      return { price: f.price, title: nameUnder(lines, a, W) || (top ? top.text.trim().slice(0, 120) : ''), words: [...new Set(near.flatMap(l => wordsOf(l.text)))], cart: inCart(src, a, below), pic: box ? squarePic(src, box) : '' };
    });
  } finally { worker.terminate(); }
}

/* Which product goes with an item. Sure when only one fits the item's name, or when one that fits is the only one in the cart.
   Otherwise list holds the ones to choose from, best first */
function matchShot(found, name) {
  const want = [...new Set(wordsOf(name))], s = found.map(f => ({ f, m: want.filter(x => f.words.includes(x)).length / (want.length || 1) })).sort((a, b) => b.m - a.m);
  const fit = s.filter(x => x.m >= .5 && x.m > s[0].m - .15).map(x => x.f), cart = fit.filter(f => f.cart);
  const one = fit.length === 1 ? fit[0] : cart.length === 1 ? cart[0] : null;
  return { one, match: s[0]?.m || 0, list: fit.length ? [...cart, ...fit.filter(f => !f.cart)] : s.map(x => x.f) };
}
