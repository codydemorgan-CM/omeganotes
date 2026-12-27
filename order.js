'use strict';
/* Reads a whole Walmart order on this phone, from a screen recording of the order page or from screenshots of it.
   Loaded the first time it is used, after shot.js. Nothing is uploaded. */
const TOP = .25, FOOT = .12, LEFT = .27; // the order page as parts of the screen's width: Walmart's bar, the phone's buttons, where names start
const rowEnd = /^\W*Qty\W{0,2}([\d.]+)/i, rowNote = /^\W*((flavor|size|scent|color|multipack quantity|product line) ?[:;]|[a-z][a-z ]{2,24}: ?\w|final cost|if unavail|able, replace|replace with|qty|[$\d.,]+ ?[¢c]\s?\/|\$[\d.]+ ?\/|[\d.]+ ?¢)/i;
const fixName = t => t.replace(/\bM ?oz\b/g, '11 oz').replace(/(\d)\s?[0Oo]z\b/g, '$1 oz').replace(/(\d)\s?[l1I]?bs?\b/g, '$1 lb').replace(/(\d)?\s?\bf[l1I] ?[0o]z\b|(\d)f[l1I] ?[0o]z\b/gi, (m, a, b) => `${a || b || ''} fl oz`).replace(/[|_~=<>*]+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,.]+$/g, '').slice(0, 160);
const sameText = t => t.toLowerCase().replace(/[^a-z0-9]/g, '');
function close2(a, b) { // how alike two readings of a name are, 0 to 1
  if (a === b) return 1; const n = Math.max(a.length, b.length); if (!n || Math.abs(a.length - b.length) > n * .15) return 0;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; }
  return 1 - p[b.length] / n;
}

// The products fully visible in one picture of the order page. pos is how far down the order the picture starts
async function orderRows(worker, src, y0, y1, pos) {
  const W = src.width, x0 = Math.round(W * LEFT), c = canvas(W - x0, y1 - y0); c.getContext('2d').drawImage(src, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
  const lines = (await worker.recognize(c, {}, { blocks: true })).data.blocks.flatMap(b => b.paragraphs.flatMap(p => p.lines)).sort((a, b) => a.bbox.y0 - b.bbox.y0), out = []; let row = null, top = false; // top: the line before was the end of another product
  for (const l of lines) {
    const i = l.words.findIndex(w => /^[$S]\d[\d,]*\.?\d\d$/.test(w.text) && w.bbox.x0 + x0 > W * .72), each = i >= 0 && /^ea/i.test(l.words[i + 1]?.text || '');
    const end = l.text.match(rowEnd), text = l.words.filter((w, j) => (i < 0 || j < i) && w.bbox.x0 + x0 < W * .8 && !(w.text === 'avg' && i >= 0));
    if (i >= 0 && !each && (!row || row.lines.length > 1 && row.noted) && l.bbox.y0 > W * .012 && text.length) { row = { price: l.words[i].text.replace(/\D/g, '') / 100, lines: [text], y: l.bbox.y0, noted: false, edge: !top && l.bbox.y0 < W * .055 }; top = false; continue; }
    if (/replace with|able, replace/i.test(l.text)) { row = null; top = true; continue; }
    // The price could not be read, but the product still counts
    if (!row && top && text.length && !rowNote.test(l.text)) { row = { price: 0, lines: [text], y: l.bbox.y0, noted: false }; top = false; continue; }
    if (!row) continue;
    if (each) row.each = l.words[i].text.replace(/\D/g, '') / 100;
    if (end) {
      const w = row.lines.flat(), name = fixName(w.map(x => x.text).join(' ')), qty = Math.max(1, Math.round(+end[1]) || 1), sure = w.reduce((n, x) => n + x.confidence, 0) / w.length;
      if (/[a-z]{3}/i.test(name) && sure > 55) out.push({ name, qty, edge: !!row.edge, price: row.each || Math.round(row.price / qty * 100) / 100, sure, at: pos + y0 + row.y, pic: orderPic(src, y0 + row.y, y0, y1) });
      row = null; continue;
    }
    if (rowNote.test(l.text)) row.noted = true;
    else if (!row.noted && text.length && row.lines.length < 7) row.lines.push(text);
  }
  return out;
}
// The product photo, left of the name
function orderPic(src, y, y0, y1) {
  const W = src.width, X = Math.round(W * .06), Y = Math.max(y0, Math.round(y - W * .04)), w = Math.round(W * .23), h = Math.min(y1 - Y, Math.round(W * .25)); if (h < W * .18) return '';
  const d = src.getContext('2d').getImageData(X, Y, w, h).data; let a = w, b = 0, t = h, u = 0;
  for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const k = (j * w + i) * 4; if (Math.min(d[k], d[k + 1], d[k + 2]) < 232) { a = Math.min(a, i); b = Math.max(b, i); t = Math.min(t, j); u = Math.max(u, j); } }
  if (b - a < W * .04 || u - t < W * .04) return '';
  const o = canvas(180, 180), g = o.getContext('2d'), bw = b - a + 2, bh = u - t + 2, k = 170 / Math.max(bw, bh); g.fillStyle = '#fff'; g.fillRect(0, 0, 180, 180); g.imageSmoothingQuality = 'high';
  g.drawImage(src, X + a, Y + t, bw, bh, 90 - bw * k / 2, 90 - bh * k / 2, bw * k, bh * k); return o.toDataURL('image/jpeg', .8);
}
// How far the page moved between two tiny gray copies of the screen. null when they don't share enough
function moved(a, b, w, h) {
  let best = 1e9, at = 0, sum = 0, n = 0; const most = Math.floor(h * .72);
  const diff = s => { let d = 0, c = 0; for (let y = Math.max(0, -s); y < Math.min(h, h - s); y += 2) for (let x = 0; x < w; x++) { d += Math.abs(a[(y + s) * w + x] - b[y * w + x]); c++; } return d / c; };
  for (let s = -most; s <= most; s++) { const d = diff(s); sum += d; n++; if (d < best) { best = d; at = s; } }
  if (best >= Math.max(1.5, sum / n * .5)) {
    // Part of the screen stayed where it was: the page did not scroll, more of it loaded
    let same = 0, busy = 0; for (let y = 0; y < h; y++) { let d = 0, lo = 255, hi = 0; for (let x = 0; x < w; x++) { const v = a[y * w + x]; d += Math.abs(v - b[y * w + x]); lo = Math.min(lo, v); hi = Math.max(hi, v); } if (hi - lo > 40) { busy++; if (d / w < 4) same++; } }
    return same > busy * .15 ? { at: 0, odd: 1 } : null;
  }
  // Rows that differ even so: "Show 10 more" swapped part of the page
  let odd = 0, rows = 0; for (let y = Math.max(0, -at); y < Math.min(h, h - at); y++) { let d = 0; for (let x = 0; x < w; x++) d += Math.abs(a[(y + at) * w + x] - b[y * w + x]); rows++; if (d / w > 10) odd++; }
  return { at, odd: odd / rows };
}

/* files: one recording, or any number of screenshots in order. on(part, count) reports progress and returns false to stop.
   Returns { rows: [{ name, qty, price, pic }], fast }, where fast counts places that went by too quickly to follow */
async function readOrder(files, on) {
  await loadOcr(); const all = [], free = [], wait = []; let fast = 0, stopped = false, part = 0;
  const make = async () => { const w = await Tesseract.createWorker('eng', 1, { workerPath: OCR + 'worker.min.js', corePath: OCR + 'tesseract-core-simd-lstm.wasm.js', langPath: OCR.slice(0, -1), workerBlobURL: false, cacheMethod: 'none' }); await w.setParameters({ tessedit_pageseg_mode: '6' }); return w; };
  const workers = [await make(), await make()]; free.push(...workers); const jobs = new Set(); let failed = null;
  const tell = () => { if (on(part, new Set(all.map(r => sameText(r.name))).size) === false) stopped = true; };
  // Two readers share the pictures; the recording waits when both are busy
  const read = async (src, y0, y1, pos, run) => {
    const w = free.pop() || await new Promise(r => wait.push(r));
    const j = orderRows(w, src, y0, y1, pos).then(r => { r.forEach(x => all.push({ ...x, run })); tell(); }, e => { failed = e; }).finally(() => { jobs.delete(j); const n = wait.shift(); n ? n(w) : free.push(w); }); jobs.add(j);
  };
  try {
    if (files[0].type.startsWith('video/')) {
      const v = document.createElement('video'), url = URL.createObjectURL(files[0]); v.muted = true; v.playsInline = true; v.preload = 'auto';
      const once = (ev, go) => new Promise((ok, no) => { const t = setTimeout(() => no(Error('video')), 15000); v.addEventListener(ev, () => { clearTimeout(t); ok(); }, { once: true }); v.addEventListener('error', () => { clearTimeout(t); no(Error('video')); }, { once: true }); go(); });
      try {
        await once('loadeddata', () => { v.src = url; });
        if (!isFinite(v.duration)) { await once('seeked', () => { v.currentTime = 1e7; }); }
        const W = 1080, H = Math.round(v.videoHeight * W / v.videoWidth), y0 = Math.round(W * TOP), y1 = Math.round(H - W * FOOT), view = y1 - y0, end = v.duration;
        const sw = 48, sh = Math.round(view / 9), small = canvas(sw, sh), g = small.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
        const look = async t => { await once('seeked', () => { v.currentTime = t; }); const k = v.videoWidth / W; g.drawImage(v, W * .05 * k, y0 * k, W * .92 * k, view * k, 0, 0, sw, sh); const d = g.getImageData(0, 0, sw, sh).data, o = new Uint8Array(sw * sh); for (let i = 0; i < o.length; i++) o[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10; return o; };
        const take = async () => { const c = canvas(W, H), t = c.getContext('2d', { willReadFrequently: true }); t.imageSmoothingQuality = 'high'; t.drawImage(v, 0, 0, W, H); taken.push(pos); await read(c, y0, y1, pos, run); };
        let t = 0, step = .25, pos = 0, run = 0, taken = [], last = await look(0), idle = 0; await take();
        while (t < end - .02 && !stopped && !failed) {
          const n = Math.min(end - .01, t + step), s = await look(n), m = moved(last, s, sw, sh), far = !m || Math.abs(m.at) > sh * .4;
          if (far && step > .04) { step = Math.max(.034, step / 2); continue; }
          t = n; last = s; part = t / end;
          if (!m || m.odd > .1) { run++; pos = 0; taken = []; if (!m) fast++; await take(); }
          else { pos += m.at * 9; idle = m.at ? 0 : idle + 1; const gap = Math.min(...taken.map(p => Math.abs(p - pos))); if (gap > view * .25 || (idle === 1 && gap > view * .08) || (!m.at && m.odd > .03)) await take(); }
          step = Math.min(.25, step * 1.6); tell();
        }
      } finally { URL.revokeObjectURL(url); v.removeAttribute('src'); v.load(); }
    } else for (const [i, f] of files.entries()) {
      if (stopped || failed) break;
      const im = await createImageBitmap(f), W = 1080, H = Math.round(im.height * W / im.width);
      for (let y = 0; ; y += 1800) { // long screenshots are read in overlapping pieces
        const h = Math.min(2500, H - y), c = canvas(W, h), t = c.getContext('2d', { willReadFrequently: true }), k = im.width / W; t.imageSmoothingQuality = 'high'; t.drawImage(im, 0, y * k, im.width, h * k, 0, 0, W, h);
        await read(c, y ? 0 : Math.round(W * .23), h, y, i); if (y + h >= H) break;
      }
      im.close(); part = (i + 1) / files.length; tell();
    }
    await Promise.all(jobs); if (failed) throw failed;
  } finally { workers.forEach(w => w.terminate()); }
  // The same product is seen several times. Same place on the page, or the same name, is one product; the clearest reading wins
  // At the very top of a picture the start of a name may be cut off; such a piece is dropped when the whole name was read elsewhere
  const whole = all.filter(r => !r.edge).map(r => sameText(r.name)), seen = all.filter(r => !r.edge || !whole.some(n => n !== sameText(r.name) && n.includes(sameText(r.name))));
  const rows = []; seen.sort((a, b) => a.run - b.run || a.at - b.at);
  for (const r of seen) {
    const k = sameText(r.name), o = rows.find(o => o.seen.some(s => s.run === r.run && Math.abs(s.at - r.at) < 90 && close2(sameText(s.name), k) > .7) || sameText(o.name) === k || ((o.price === r.price || !o.price || !r.price) && !o.seen.some(s => s.run === r.run) && close2(sameText(o.name), k) > .9));
    if (!o) { rows.push({ ...r, seen: [r] }); continue; }
    o.seen.push(r); if (!o.pic) o.pic = r.pic;
    if (!r.price < !o.price || (!r.price === !o.price && r.sure > o.sure)) Object.assign(o, { name: r.name, price: r.price, qty: r.qty, sure: r.sure, pic: r.pic || o.pic });
  }
  return { rows: rows.map(({ name, qty, price, pic }) => ({ name, qty, price, pic })), fast };
}
