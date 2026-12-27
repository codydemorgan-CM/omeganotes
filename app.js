'use strict';
const PREVIEW = !!window.PREVIEW;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Grocery names in title case: "hiland whole milk" becomes "Hiland Whole Milk"
const cap = t => {
  t = String(t || '').trim(); if (/[A-Z]{2}/.test(t) && !/[a-z]/.test(t) && t.length > 4) t = t.toLowerCase();
  let first = true;
  return t.replace(/[^\s\-\/(]+/g, w => {
    const f = first; first = false;
    if (/[A-Z]/.test(w.slice(1)) || /^\d/.test(w)) return w;
    const l = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!f && /^(and|or|of|the|with|in|for|a|an|on|to|oz|lb|lbs|ct|fl|gal|ml|g|kg|l|pk)$/.test(l)) return w.toLowerCase();
    if (l === 'bbq') return w.toUpperCase();
    return w.replace(/[a-z\u00e0-\u00ff]/i, c => c.toUpperCase());
  });
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const low = s => String(s || '').trim().toLowerCase();
const DAY = 864e5;
const I = {
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  note: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>', cart: '<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/>',
  todo: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6h8M12 12h8M12 18h8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  check: '<path d="M5 12l5 5 9-10"/>', pin: '<path d="M9 3h6l-1 7 4 4H6l4-4zM12 14v7"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  cam: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>', img: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 16l5-5 4 4 3-3 4 4"/><circle cx="15" cy="9" r="1"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4"/>', here: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  map: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  again: '<path d="M20 11a8 8 0 0 0-14.500-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.500 4l2.500-2.500M21 20v-5.500h-5.500"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 1H4zM10 21h4"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>', phone: '<path d="M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
  fill: '<path d="M17 17L7 7M7 15V7h8"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', bag: '<path d="M5 8h14l-1 13H6zM9 8a3 3 0 0 1 6 0"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- storage: everything stays in this phone's browser ---------- */
let db = null, S = null, saveT = 0;
const fresh = () => ({ v: 1, notes: [], groc: [], past: [], prices: {}, bought: {}, wm: {}, info: {}, lists: [], set: { theme: 0, mode: 'dark', custom: { bg: '#101820', acc: '#ffb000' }, store: 'Walmart', lock: null } });
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const mem = new Map();
async function openDb() {
  try {
    const r = indexedDB.open('omeganotes', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files'); };
    db = await req(r);
  } catch { db = null; }
}
const os = (s, m) => db.transaction(s, m).objectStore(s);
const getFile = async id => { try { return db ? await req(os('files').get(id)) : mem.get(id); } catch { return mem.get(id); } };
async function putFile(id, blob) { if (db) await req(os('files', 'readwrite').put(blob, id)); else mem.set(id, blob); }
async function delFile(id) { mem.delete(id); if (db) try { await req(os('files', 'readwrite').delete(id)); } catch {} }
async function flush() {
  clearTimeout(saveT); saveT = 0;
  if (!db) return;
  try { await req(os('kv', 'readwrite').put(JSON.parse(JSON.stringify(S)), 'state')); }
  catch { toast('Could not save. Your phone may be out of space.'); }
}
const save = () => { clearTimeout(saveT); saveT = setTimeout(flush, 250); };

/* ---------- colors ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const best = b => con(b, '#ffffff') >= con(b, '#000000') ? '#ffffff' : '#000000';
const until = (c, b, to, min) => { for (let t = 0; t <= 1; t += .05) { const m = mix(c, to, t); if (con(m, b) >= min) return m; } return to; };
const isDark = () => S.set.mode === 'dark' || (S.set.mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
function colors(i = S.set.theme) {
  if (i === 9) return [S.set.custom.bg, S.set.custom.acc];
  const t = THEMES[i]; return isDark() ? [t[1], t[2]] : [t[3], t[4]];
}
function paint() {
  const [bg, acc] = colors(), ink = best(bg), st = document.documentElement.style;
  const card = mix(bg, ink, ink === '#ffffff' ? .09 : .055);
  const v = { bg, ink, card, line: mix(bg, ink, .2), dim: until(mix(ink, bg, .4), card, ink, 4.5), acc, on: best(acc), acct: until(acc, card, ink, 4.5), bad: until('#e5383b', bg, ink, 4.5) };
  for (const k in v) st.setProperty('--' + k, v[k]);
  st.colorScheme = ink === '#ffffff' ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = bg;
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => S && paint());

/* ---------- layers (sheets and full screens); the phone's Back button closes the top one ---------- */
const stack = []; let guards = history.state?.d || 0;
function layer(html, { full = false, onclose, label = '' } = {}) {
  const el = document.createElement('div');
  el.className = 'layer' + (full ? ' full' : '');
  el.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${esc(label)}">${html}</div>`;
  el.addEventListener('click', e => { if (e.target === el && !full) close(); });
  $('#layers').append(el);
  $("#toast").hidden = true;
  stack.push({ el, onclose, from: document.activeElement });
  guard(); return el;
}
function guard() { if (guards < stack.length) { guards++; try { history.pushState({ d: guards }, ''); } catch {} } }
function pop() { const l = stack.pop(); if (!l) return; l.el.remove(); l.onclose?.(); l.from?.isConnected && l.from.focus({ preventScroll: true }); }
const close = pop;
// Screens closed with a button leave a spare history step behind; Back passes over those
addEventListener('popstate', () => { const spare = guards > stack.length; guards = Math.max(0, guards - 1); if (spare) history.back(); else pop(); });
const bar = (t, extra = '') => `<div class="bar"><button class="ib" data-act="close" aria-label="Back">${ic('back')}</button><h2>${esc(t)}</h2>${extra}</div>`;

let toastT;
function toast(msg, act, fn) {
  const t = $('#toast'); clearTimeout(toastT);
  t.innerHTML = `<span></span>${act ? '<button></button>' : ''}`; t.firstChild.textContent = msg;
  if (act) { t.lastChild.textContent = act; t.lastChild.onclick = () => { t.hidden = true; fn(); }; }
  t.hidden = false; toastT = setTimeout(() => t.hidden = true, act ? 6000 : 3200);
}
function ask(title, text, yes, fn, bad) {
  const el = layer(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn" data-act="close">Cancel</button><button class="btn ${bad ? 'bad' : 'go'}" id="yes">${esc(yes)}</button></div>`, { label: title });
  el.querySelector('#yes').onclick = () => { close(); fn(); };
}
function askText(title, value, yes, fn) {
  const el = layer(`<h2>${esc(title)}</h2><form><p><input class="field" id="tx" aria-label="${esc(title)}" maxlength="80" autocomplete="off"></p><div class="row"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn go">${esc(yes)}</button></div></form>`, { label: title });
  const i = el.querySelector('#tx'); i.value = value; i.focus(); i.select();
  el.querySelector('form').onsubmit = e => { e.preventDefault(); const v = i.value.trim(); if (!v) return; close(); fn(v); };
}
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch {
    const el = layer(`<h2>Copy this text</h2><p><textarea class="field" rows="7" readonly aria-label="Text to copy"></textarea></p><button class="btn wide" data-act="close">Done</button>`, { label: 'Copy this text' });
    const t = el.querySelector('textarea'); t.value = text; t.focus(); t.select();
  }
}
const when = t => {
  const d = new Date(t), n = new Date();
  if (d.toDateString() === n.toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', ...(d.getFullYear() !== n.getFullYear() && { year: 'numeric' }) });
};
const ckb = (on, act, id, label) => `<button class="ck" role="checkbox" aria-checked="${!!on}" data-act="${act}" data-id="${esc(id)}" aria-label="${esc(label)}"><i>${ic('check')}</i></button>`;

/* ---------- sections ---------- */
let tab = 'notes', noteQ = '', openList = null;
const TABS = [['groc', 'Groceries', 'cart'], ['notes', 'Notes', 'note'], ['todo', 'To-do', 'todo']];
// Saved tab order; the app opens on the first one
const order = () => { const k = TABS.map(t => t[0]), o = (Array.isArray(S.set.tabs) ? S.set.tabs : []).filter((x, i, a) => k.includes(x) && a.indexOf(x) === i); return [...o, ...k.filter(x => !o.includes(x))]; };
function render() {
  $('#gear').innerHTML = ic('gear'); $('#mic').innerHTML = ic('mic');
  $('#title').textContent = tab === 'todo' ? 'To-do lists' : TABS.find(t => t[0] === tab)[1];
  $('#nav').innerHTML = order().map(k => TABS.find(t => t[0] === k)).map(([k, n, i]) => `<button data-act="tab" data-id="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('');
  ({ notes: viewNotes, groc: viewGroc, todo: viewTodo })[tab]();
}

/* Notes */
function viewNotes() {
  $('#main').innerHTML = `<input class="field" id="nq" type="search" placeholder="Search notes" aria-label="Search notes" autocomplete="off"><div id="nl" style="margin-top:12px"></div><button class="fab" data-act="newnote">${ic('plus')}New note</button>`;
  const q = $('#nq'); q.value = noteQ; q.oninput = () => { noteQ = q.value; noteList(); };
  noteList();
}
function noteList() {
  const q = low(noteQ);
  const hit = S.notes.filter(n => !q || low([n.title, n.body, ...n.att.map(a => a.name)].join(' ')).includes(q)).sort((a, b) => (b.pin | 0) - (a.pin | 0) || b.at - a.at);
  $('#nl').innerHTML = hit.map(n => {
    const c = k => n.att.filter(a => a.type === k).length, m = (k, i) => c(k) ? `<span>${ic(i)}${c(k)}</span>` : '';
    const body = n.title ? n.body : n.body.split('\n').slice(1).join(' ');
    return `<button class="note" data-act="note" data-id="${n.id}"><b>${esc(n.title || n.body.split('\n')[0] || 'Untitled note')}</b>${body.trim() ? `<p>${esc(body)}</p>` : ''}<div class="meta">${n.pin ? `<span class="pinned">${ic('pin')}Pinned</span>` : ''}<span>${when(n.at)}</span>${m('img', 'img')}${m('file', 'file')}${m('pin', 'map')}</div></button>`;
  }).join('') || (q ? '<div class="empty"><b>No matches</b>Try a different word.</div>' : '<div class="empty"><b>No notes yet</b>Tap New note to write your first one.</div>');
}
let cur = null, urls = [];
function editNote(id) {
  let n = S.notes.find(x => x.id === id), isNew = !n;
  if (isNew) { n = { id: uid(), title: '', body: '', at: Date.now(), pin: false, att: [] }; S.notes.push(n); }
  cur = n;
  const el = layer(`${bar('', `<button class="ib" data-act="pinnote" id="pn" aria-label="Pin to top">${ic('pin')}</button><button class="ib" data-act="delnote" aria-label="Delete note">${ic('trash')}</button>`)}
    <div class="scroll"><input id="nt" placeholder="Title" aria-label="Title" autocomplete="off"><textarea id="nb" placeholder="Start writing" aria-label="Note"></textarea><div class="att" id="na"></div></div>
    <button class="btn go wide" data-act="addinfo">${ic('plus')}Add Info</button>`, {
    full: true, label: 'Note', onclose() {
      urls.forEach(URL.revokeObjectURL); urls = []; cur = null;
      if (!n.title.trim() && !n.body.trim() && !n.att.length) S.notes = S.notes.filter(x => x !== n);
      save(); if (tab === 'notes') noteList();
    }
  });
  const t = el.querySelector('#nt'), b = el.querySelector('#nb'); t.value = n.title; b.value = n.body;
  const ch = () => { n.title = t.value; n.body = b.value; n.at = Date.now(); save(); };
  t.oninput = b.oninput = ch;
  pinState(); drawAtt(); if (isNew) t.focus();
}
const pinState = () => { const p = $('#pn'); p.style.color = cur.pin ? 'var(--acct)' : ''; p.setAttribute('aria-pressed', cur.pin); };
async function drawAtt() {
  const n = cur, box = $('#na'); if (!box) return;
  box.innerHTML = n.att.map(a => `<button data-act="att" data-id="${a.id}" class="${a.type === 'img' ? 'im' : ''}" aria-label="${esc(a.name)}">${a.type === 'img' ? '' : ic(a.type === 'pin' ? 'map' : 'file') + `<span>${esc(a.name)}</span>`}</button>`).join('');
  for (const a of n.att.filter(a => a.type === 'img')) {
    const f = await getFile(a.id), b = box.querySelector(`[data-id="${a.id}"]`);
    if (!f || !b) continue;
    const u = URL.createObjectURL(f); urls.push(u); const im = new Image(); im.alt = a.name; im.src = u; b.replaceChildren(im);
  }
}
function addInfo() {
  const n = cur, el = layer(`<h2>Add Info</h2><div class="menu">
    <label>${ic('cam')}Take a photo<input type="file" accept="image/*" capture="environment"></label>
    <label>${ic('img')}Choose pictures<input type="file" accept="image/*" multiple></label>
    <label>${ic('file')}Choose files<input type="file" multiple></label>
    <button data-act="pinhere">${ic('here')}Drop pin at my location</button>
    <button data-act="pinmap">${ic('map')}Set pin on map</button></div>`, { label: 'Add Info' });
  el.querySelectorAll('input').forEach(i => i.onchange = async () => {
    const fs = [...i.files]; close();
    for (const f of fs) {
      const id = uid();
      try { await putFile(id, f); n.att.push({ id, type: f.type.startsWith('image/') ? 'img' : 'file', name: f.name || 'Photo' }); }
      catch { toast(`Could not save ${f.name}. Your phone may be out of space.`); }
    }
    n.at = Date.now(); save(); if (cur === n) drawAtt();
  });
}
const locate = () => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok([p.coords.latitude, p.coords.longitude]), no, { enableHighAccuracy: true, timeout: 15000 }) : no());
function addPin([lat, lng], name) { cur.att.push({ id: uid(), type: 'pin', lat, lng, name }); cur.at = Date.now(); save(); drawAtt(); toast('Pin added'); }
async function pinHere() {
  const n = cur; close();
  if (PREVIEW) return toast('Your location works once the app is on GitHub.');
  toast('Finding your location');
  try { const p = await locate(); if (cur === n) addPin(p, 'My location, ' + new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })); }
  catch { toast('Location is off. Allow location for this app, then try again.'); }
}
const lib = () => window.L ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'leaflet.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
function pinMap() { close(); pickOnMap(addPin); }
// Hands the chosen spot and its name to whoever asked
async function pickOnMap(done, name = '', at) {
  const el = layer(`${bar('Set pin on map')}<p class="dim" style="margin:0">${PREVIEW ? 'Streets appear once the app is on GitHub. You can still try placing a pin.' : 'Tap the map to place your pin.'}</p><div id="map"></div><input class="field" id="pl" placeholder="Name this place" aria-label="Name this place" autocomplete="off" style="margin-bottom:10px"><div class="row"><button class="btn" id="me">${ic('here')}My location</button><button class="btn go" id="ok" disabled>Save pin</button></div>`, { full: true, label: 'Set pin on map' });
  try { await lib(); } catch { return toast('The map could not load. Try again.'); }
  if (!el.isConnected) return;
  const map = L.map(el.querySelector('#map')).setView(at || [35.2, -96.2], at ? 16 : 7); let mk;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
  const put = ll => { mk ? mk.setLatLng(ll) : mk = L.marker(ll, { draggable: true, icon: L.divIcon({ className: 'mk', html: ic('map'), iconSize: [44, 44], iconAnchor: [22, 41] }) }).addTo(map); el.querySelector('#ok').disabled = false; };
  map.on('click', e => put(e.latlng)); if (at) put(at);
  el.querySelector('#pl').value = name;
  el.querySelector('#me').onclick = async () => { if (PREVIEW) return toast('Your location works once the app is on GitHub.'); try { const p = await locate(); map.setView(p, 17); put(p); } catch { toast('Location is off. Allow location for this app, then try again.'); } };
  el.querySelector('#ok').onclick = () => { const { lat, lng } = mk.getLatLng().wrap(), name = el.querySelector('#pl').value.trim() || 'Pinned place'; close(); done([lat, lng], name); };
}
async function openAtt(id) {
  const n = cur, a = n.att.find(x => x.id === id); if (!a) return;
  let view = '', url = '';
  if (a.type === 'pin') view = `<p class="dim">${a.lat.toFixed(5)}, ${a.lng.toFixed(5)}</p><a class="btn go wide" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}">${ic('map')}Open in Google Maps</a>`;
  else {
    const f = await getFile(id); if (!f) return toast('This file is missing.');
    url = URL.createObjectURL(f);
    view = a.type === 'img' ? `<img src="${url}" alt="${esc(a.name)}" style="width:100%;max-height:58dvh;object-fit:contain;border-radius:14px;margin:12px 0">`
      : `<p class="dim">${f.size > 1e6 ? (f.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1e3)) + ' KB'}</p><a class="btn go wide" href="${url}" download="${esc(a.name)}">Open or save file</a>`;
  }
  const el = layer(`<h2 style="overflow-wrap:anywhere">${esc(a.name)}</h2>${view}<div class="row" style="margin-top:10px"><button class="btn" id="rn">Rename</button><button class="btn bad" id="rm">Remove</button></div>`, { label: a.name, onclose: () => url && setTimeout(() => URL.revokeObjectURL(url), 6e4) });
  el.querySelector('#rn').onclick = () => { close(); askText('Rename', a.name, 'Save', v => { a.name = v; save(); drawAtt(); }); };
  el.querySelector('#rm').onclick = () => { close(); ask('Remove this?', `"${a.name}" will be removed from the note.`, 'Remove', () => { n.att = n.att.filter(x => x !== a); delFile(id); save(); drawAtt(); }, true); };
}
function delNote() {
  const n = cur;
  ask('Delete this note?', 'You can undo for a few seconds.', 'Delete', () => {
    close(); S.notes = S.notes.filter(x => x !== n); save(); noteList();
    const t = setTimeout(() => n.att.forEach(a => a.type !== 'pin' && delFile(a.id)), 9000);
    toast('Note deleted', 'Undo', () => { clearTimeout(t); S.notes.push(n); save(); if (tab === 'notes') noteList(); });
  }, true);
}

/* Groceries */
const full = p => [p.brand && !low(p.name).startsWith(low(p.brand)) ? p.brand : '', p.name, p.size].filter(Boolean).join(' ');
const pkey = p => p.code || low([p.brand, p.name].filter(Boolean).join(' '));
const last = p => S.prices[pkey(p)]?.[0];
const usd = n => '$' + Number(n).toFixed(2);
let gq = '', brandT, hits = {};
function viewGroc() {
  $('#main').innerHTML = `<form class="sug" id="gf"><div class="ghost" id="gg" aria-hidden="true"></div><input class="field" id="gi" placeholder="Add an item, like bread" aria-label="Add a grocery item" autocomplete="off" autocorrect="off" enterkeyhint="done"><button type="button" class="ib" id="gx" data-act="accept" aria-label="Finish word" hidden>${ic('fill')}</button></form><div id="gs"></div><div id="gl"></div>`;
  const i = $('#gi'); i.value = gq;
  i.oninput = () => { gq = i.value; suggest(); };
  i.onkeydown = e => { if ((e.key === 'Tab' || e.key === 'ArrowRight') && !$('#gx').hidden) { e.preventDefault(); accept(); } };
  $('#gf').onsubmit = e => { e.preventDefault(); if (gq.trim()) addPlain(gq); };
  suggest(); grocList();
}
const flat = x => low(x).normalize('NFD').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
// Everyday words for things on the list
const ALIAS = { coke: 'Coca-Cola', pop: 'Soda', tp: 'Toilet Paper', oj: 'Orange Juice', pb: 'Peanut Butter', mac: 'Macaroni and Cheese', kleenex: 'Tissues', hamburger: 'Ground Beef', 'hamburger meat': 'Ground Beef', burger: 'Ground Beef', spuds: 'Potatoes', bbq: 'Barbecue Sauce', 'bbq sauce': 'Barbecue Sauce', mayo: 'Mayonnaise', creamer: 'Coffee Creamer', detergent: 'Laundry Detergent', 'garbage bags': 'Trash Bags', foil: 'Aluminum Foil', pizza: 'Frozen Pizza', fries: 'French Fries', 'lunch meat': 'Deli Ham' };
let BRANDS = null; // brand name -> the items it makes
const brandMap = () => { if (!BRANDS) { BRANDS = new Map(); CATALOG.forEach(c => c.brands.forEach(b => BRANDS.set(b, [...(BRANDS.get(b) || []), c.name]))); } return BRANDS; };
// One typo or swapped pair of letters is fine once four letters are in
function near(q, w) {
  if (q.length < 4 || q[0] !== w[0]) return false;
  const t = w.slice(0, q.length + 1); let a = 0; while (a < q.length && q[a] === t[a]) a++;
  const x = q.slice(a), y = t.slice(a);
  return y.startsWith(x.slice(1)) || y.slice(1).startsWith(x.slice(1)) || y.slice(1).startsWith(x) || (x.length > 1 && y.startsWith(x[1] + x[0] + x.slice(2)));
}
// 0 exact, 1 starts with, 2 a later word starts with, 3 contains, 4 close spelling, 9 no match
function score(q, name) {
  const n = flat(name), sq = q.replace(/ /g, ''), sn = n.replace(/ /g, '');
  if (sn === sq) return 0; if (sn.startsWith(sq)) return 1;
  if (n.split(' ').some((w, i) => i && n.split(' ').slice(i).join(' ').startsWith(q))) return 2;
  if (sq.length > 2 && sn.includes(sq)) return 3;
  return near(sq, sn) ? 4 : 9;
}
function find(text) {
  const q = flat(text); if (!q) return { items: [], brands: [], top: null };
  const seen = new Set(), items = [], brands = [], w = n => S.bought[low(n)] || 0;
  const put = (list, x) => { const k = low(x.name) + '|' + low(x.item || ''); if (!seen.has(k)) { seen.add(k); list.push(x); } };
  const al = ALIAS[q]; if (al && !brandMap().has(al)) { const c = CATALOG.find(c => c.name === al); put(items, { name: al, brands: c?.brands || [], s: .5 }); }
  CATALOG.forEach(c => { const v = score(q, c.name); if (v < 9 && v !== 3) put(items, { ...c, s: v }); });
  Object.keys(S.bought).forEach(k => { const v = score(q, k); if (v < 3 && !CATALOG.some(c => low(c.name) === k) && ![...brandMap().keys()].some(b => low(b) === k)) put(items, { name: cap(k), brands: [], s: v }); });
  brandMap().forEach((made, b) => {
    const fb = flat(b), v = al === b ? 0 : score(q, b);
    // "great value br" finds Great Value Bread
    if (q.startsWith(fb + ' ')) { const rest = q.slice(fb.length + 1); made.forEach(m => { const x = score(rest, m); if (x < 3) put(brands, { name: b, item: m, s: x, combo: true }); }); return; }
    if (v < 9) (v < 2 ? made : made.slice(0, 1)).forEach(m => put(brands, { name: b, item: m, s: v }));
  });
  const by = (a, b) => a.s - b.s || w(b.name) - w(a.name) || a.name.length - b.name.length || a.name.localeCompare(b.name);
  items.sort(by); brands.sort((a, b) => (b.combo | 0) - (a.combo | 0) || by(a, b));
  const i = items[0], b = brands[0];
  const exact = items.some(x => x.s < 4) || brands.some(x => x.s < 4), keep = l => exact ? l.filter(x => x.s < 4) : l;
  const top = !i ? b : !b ? i : b.combo ? b : i.s <= b.s ? i : b;
  return { items: keep(items).slice(0, 8), brands: keep(brands).slice(0, b?.name === GV && b.s < 2 ? 200 : 12), top: top && (top.s < 2 || top.s === 4 || top.combo) ? top : null };
}
const topName = t => t.combo ? `${t.name} ${t.item}` : t.name;
function accept(name) { const t = find(gq).top; gq = name || (t ? topName(t) : gq); const i = $('#gi'); i.value = gq; i.focus(); suggest(); }
const tiles = l => `<div class="brands">${l.map(x => `<button data-act="brand" data-id="${esc(x.name)}" data-item="${esc(x.item)}">${logo(x.name)}<span>${esc(x.name)}<small>${esc(x.item)}</small></span></button>`).join('')}</div>`;
let shown = '';
function suggest() {
  clearTimeout(brandT);
  const q = gq.trim(), box = $('#gs'), f = find(q), top = f.top, name = top ? topName(top) : cap(q);
  const tail = top && gq && low(name).startsWith(gq.toLowerCase()) ? name.slice(gq.length) : '';
  $('#gg').innerHTML = tail ? `${esc(gq)}<b>${esc(tail)}</b>` : ''; $('#gx').hidden = !(top && low(name) !== low(gq));
  $('#gl').hidden = !!q; shown = name;
  if (!q) { box.innerHTML = ''; return; }
  const isBrand = !!top?.item, it = !isBrand && top ? top : { name, brands: [] };
  const chips = f.items.filter(x => low(x.name) !== low(name)), others = isBrand ? f.brands : f.brands.filter(b => top?.s !== 0 && !it.brands.includes(b.name));
  box.innerHTML = `<button class="btn go wide" style="margin-top:12px" data-act="plain" data-id="${esc(name)}">${ic('plus')}Add "${esc(name)}"</button>
    ${isBrand ? `<h3>${top.combo || top.s === 0 ? 'Pick the exact one' : 'Brands'}</h3>${tiles(others)}` : ''}
    ${chips.length ? `<div class="chips">${chips.map(c => `<button class="chip" data-act="acceptname" data-id="${esc(c.name)}">${esc(c.name)}</button>`).join('')}</div>` : ''}
    <div id="gb"></div>
    ${!isBrand && others.length ? `<h3>${it.brands.length ? 'Other brands' : 'Brands'} with "${esc(q)}"</h3>${tiles(others)}` : ''}
    ${low(name) !== low(q) ? `<button class="btn wide" style="margin-top:12px" data-act="plain" data-id="${esc(q)}">Add "${esc(cap(q))}" as typed</button>` : ''}`;
  brandBox(it, it.brands);
  // Only ask the online database about whole words the app doesn't know
  if (!top && !f.items.length && !f.brands.length && q.length > 3) { $('#gb').innerHTML = '<p class="dim">Looking for brands</p>'; brandT = setTimeout(() => moreBrands(it, true), 1100); }
}
const logo = b => `<i class="lg" data-l="${esc(b[0].toUpperCase())}">${LOGOS[b] && !PREVIEW ? (LOGOS[b].startsWith('https:') ? `<img src="${esc(LOGOS[b])}" alt="" loading="lazy">` : `<img src="${LOGO_BASE + LOGOS[b].split('/').map(encodeURIComponent).join('/')}" alt="" crossorigin="anonymous">`) : BRANDPIC[b] && !PREVIEW ? `<img src="${esc(BRANDPIC[b])}?odnHeight=180&odnWidth=180&odnBg=FFFFFF" alt="" loading="lazy" referrerpolicy="no-referrer">` : esc(b[0].toUpperCase())}</i>`;
const kindName = (n, item) => EXACT.has(n) ? n : cap(flat(n).includes(flat(item).replace(/s$/, '')) || /,/.test(n) ? n : `${n} ${item}`);
const pid = p => p.code || 'n:' + low(`${p.brand || ''} ${p.name}`);
const GV = 'Great Value';
// Great Value products for an item: the full Walmart list when we have it, otherwise the common kinds
const gvList = item => (GREAT_VALUE[low(item)] || []).map(([, name]) => ({ code: '', name, brand: GV, item })).concat(GREAT_VALUE[low(item)] ? [] : (KINDS[low(item) + '|great value'] || []).map(k => ({ code: '', name: kindName(k, item), brand: GV, item })));
const prodRow = p => { hits[pid(p)] = p; const [n, z] = p.size ? [p.name, p.size] : (m => m ? [m[1], m[2]] : [p.name, ''])(p.name.match(/^(.*), ([\d.]+ (?:oz|ct|lb))$/)); return `<button class="prod" data-act="prod" data-id="${esc(pid(p))}">${picture(p)}<div><b>${esc(n)}</b><span class="dim">${esc(z)}</span></div>${last(p) ? `<span class="price pd">~${usd(last(p).price)}<small>${ago(last(p).at)}</small></span>` : ''}</button>`; };
// Brands: one tile per brand. Items: every kind we know, grouped under its brand
function brandBox(it, list, more = true) {
  const box = $('#gb'); if (!box) return;
  const own = (KINDS[low(it.name) + '|'] || []).map(k => prodRow({ code: '', name: k, brand: '', item: it.name })).join('');
  if (!list.length) { box.innerHTML = own; return; }
  const hasGv = list.includes(GV), view = S.set.gtab === 'gv' && !hasGv ? 'brands' : S.set.gtab || 'brands', items = view === 'items', n = esc(it.name);
  let body;
  if (view === 'gv') {
    const l = gvList(it.name);
    body = `${l.map(prodRow).join('')}<button class="btn wide" style="margin-top:14px" data-act="brand" data-id="${GV}" data-item="${n}">${l.length ? 'Type another kind' : `See ${GV} ${n}`}</button>`;
  } else if (items) {
    const g = list.filter(b => b !== GV).map(b => [b, (KINDS[low(it.name) + '|' + low(b)] || []).map(k => ({ code: '', name: kindName(k, it.name), brand: b, short: cap(k), item: it.name }))]).sort((a, b) => !!b[1].length - !!a[1].length);
    g.forEach(([, k]) => k.forEach(p => { hits[pid(p)] = p; }));
    const some = g.filter(x => x[1].length), none = g.filter(x => !x[1].length).map(x => x[0]);
    body = some.map(([b, k]) => `<button class="gh" data-act="brand" data-id="${esc(b)}" data-item="${n}">${logo(b)}<b>${esc(b)}</b>${ic('back')}</button><div class="kinds">${k.map(p => `<button data-act="prod" data-id="${esc(pid(p))}">${picture(p)}<span>${esc(p.short)}</span></button>`).join('')}</div>`).join('')
      + (none.length ? `${some.length ? '<h3>More brands</h3>' : ''}<div class="kinds">${none.map(b => `<button data-act="brand" data-id="${esc(b)}" data-item="${n}">${picture({ name: it.name, brand: b })}<span>${esc(b)} ${n}</span></button>`).join('')}</div>` : '');
  } else body = `<div class="brands">${list.map(b => `<button data-act="brand" data-id="${esc(b)}" data-item="${n}">${logo(b)}<span>${esc(b)}</span></button>`).join('')}</div>`;
  box.innerHTML = `<div class="seg" role="tablist" aria-label="${n}">${[['brands', 'Brands'], ['items', 'Items'], ...(hasGv ? [['gv', GV]] : [])].map(([k, t]) => `<button role="tab" aria-selected="${view === k}" data-g="${k}">${t}</button>`).join('')}</div>${view === 'gv' ? '' : own}${body}${more && view !== 'gv' ? `<button class="btn wide" style="margin-top:10px" id="mb">Find more brands</button>` : ''}`;
  box.querySelectorAll('.seg button').forEach(b => { b.onclick = () => { S.set.gtab = b.dataset.g; save(); brandBox(it, list, more); }; });
  const b = $('#mb'); if (b) b.onclick = () => { b.disabled = true; b.textContent = 'Looking for more'; moreBrands(it); };
}
const FIELDS = ['code', 'product_name', 'brands', 'quantity', 'image_front_small_url', 'image_front_url'].map(f => '&fields=' + f).join('');
const cache = new Map(), calls = [];
async function off(q) {
  q = low(q); if (cache.has(q)) return cache.get(q);
  while (calls.length && Date.now() - calls[0] > 6e4) calls.shift();
  if (calls.length >= 9) throw Error('busy');
  calls.push(Date.now());
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q.replace(/[^\p{L}\p{N}' ]/gu, ' '))}&page_size=60${FIELDS}`, { signal: c.signal });
    if (!r.ok) throw Error('off');
    const h = ((await r.json()).hits || []).map(p => ({ code: String(p.code || ''), name: cap(String(p.product_name || '').replace(/\s+/g, ' ')), size: String(p.quantity || '').trim(), img: /^https:\/\/images\.openfoodfacts\.org\//.test(p.image_front_small_url) ? p.image_front_small_url : '', brands: [].concat(p.brands || []).map(b => tidy(String(b).replace(/^\w\w:/, ''))) })).filter(p => p.name);
    cache.set(q, h); return h;
  } finally { clearTimeout(t); }
}
const tidy = b => /^[a-z0-9-]+$/.test(b) ? b.replace(/-s(?=-|$)/g, "'s").split('-').map(w => w && w[0].toUpperCase() + w.slice(1)).join(' ') : b;
const why = e => e.message === 'busy' ? 'Too many searches at once. Wait a minute and try again.' : PREVIEW ? 'Live search works once the app is on GitHub. For now, try Bread, then Sunbeam.' : 'Could not reach the product database. Check your signal and try again.';
async function moreBrands(it, auto) {
  try {
    const h = await off(it.name), got = [...it.brands], k = new Set(got.map(low));
    // US and Canadian barcodes start with 0 once padded to 13 digits
    h.filter(p => /^0\d{12}$/.test(p.code)).forEach(p => { const b = p.brands[0]; if (b && !k.has(low(b)) && k.size < 24) { k.add(low(b)); got.push(b); } });
    if (shown !== it.name || !gq.trim()) return;
    brandBox(it, got, false);
    if (!got.length && $('#gb')) $('#gb').innerHTML = '<p class="dim">No brands found. You can still add it by name.</p>';
  } catch (e) { if (auto) { if ($('#gb')) $('#gb').innerHTML = `<p class="dim">${esc(why(e))}</p>`; } else { toast(why(e)); brandBox(it, it.brands); } }
}
function bump(name) { const k = low(name); S.bought[k] = (S.bought[k] || 0) + 1; }
function addItem(p, qty = 1) {
  // Asking for "Cheese" again adds to the pick already standing in for it
  let g = S.groc.find(g => !g.done && pkey(g) === pkey(p)) || (!p.brand && !p.code && S.groc.find(g => !g.done && g.ask && sameKind(g.ask, p.name)));
  if (g) g.qty += qty; else S.groc.unshift(g = { id: uid(), code: p.code || '', name: cap(p.name), brand: p.brand || '', size: p.size || '', img: p.img || '', qty, done: false });
  save(); toast(`${full(p)} added`); return g;
}
/* Picks: a plain item, like "Cheese" said by voice, filled in with a product from past orders.
   g.ask keeps the words asked for; g.auto means the app chose it and nobody has confirmed it yet */
const sameKind = (a, b) => { const x = flat(a), y = flat(b); return !!x && (x === y || x + 's' === y || y + 's' === x || x + 'es' === y || y + 'es' === x || words(a).join(' ') === words(b).join(' ')); };
const pastP = p => ({ brand: p.brand, name: p.name });
function picksFor(g) {
  const name = g.ask || g.name; if (!g.ask && (g.brand || g.code || S.past.some(p => pkey(pastP(p)) === pkey(g)))) return [];
  return matchPast(name).list;
}
// Words compared by how they're said: "Five-Hour Energies" and "5-hour Energy" come out the same
const COUNTS = 'one two three four five six seven eight nine ten eleven twelve'.split(' ');
const stem = w => w === 'its' ? 'it' : w.length < 4 || /ss$/.test(w) ? w : w.replace(/ies$/, 'y').replace(/(x|ch|sh|o)es$/, '$1').replace(/s$/, '');
const wordCache = new Map();
function words(t) {
  if (!wordCache.has(t)) wordCache.set(t, low(t).normalize('NFD').replace(/&/g, ' and ').replace(/%|\bpercent\b/g, ' ').replace(/[-/]/g, ' ').replace(/[^a-z0-9. ]/g, '').replace(/\.(?!\d)/g, '').split(/\s+/).filter(w => w && !/^(of|the|a|an|my|some)$/.test(w))
    .map(w => COUNTS.includes(w) ? String(COUNTS.indexOf(w) + 1) : /^(count|pack|pk)$/.test(w) ? 'ct' : stem(w)));
  return wordCache.get(t);
}
const run = (a, b) => b.length > 0 && a.some((_, i) => b.every((w, j) => a[i + j] === w));
/* Past products that fit what was asked for. Sure means the words name a brand or a whole kind of item, like "5-hour Energy" or
   "Glad trash bags", so a single match can be used right away; anything looser is only offered */
function matchPast(name) {
  const seen = new Set(), only = l => l.filter(p => !seen.has(pastKey(p)) && seen.add(pastKey(p)));
  const kind = only(S.past.filter(p => sameKind(p.item, name))); if (kind.length) return { list: kind, sure: true };
  const and = w => w !== 'and', raw = words(name), q = raw.filter(and); if (!q.length) return { list: [], sure: false };
  const sure = [], loose = [];
  S.past.forEach(p => {
    const b = words(p.brand).filter(and), k = words(p.item), n = words(p.name), joined = b.join('');
    // "Poptarts" and "Pop-Tarts" are the same brand
    const said = b.length > 1 && q.includes(joined) ? q.flatMap(w => w === joined ? b : [w]) : q, all = [...b, ...n, ...k];
    if (!said.every(w => all.includes(w))) return;
    if ((b.length && b.every(w => said.includes(w))) || k.filter(and).every(w => said.includes(w))) sure.push(p);
    else if (said.includes(k[k.length - 1]) || (!CATALOG.some(c => sameKind(c.name, name)) && (raw.length > 1 ? run(n, raw) : n[0] === raw[0]))) loose.push(p);
  });
  return sure.length ? { list: only(sure), sure: true } : { list: only(loose), sure: false };
}
const plainFor = p => S.groc.find(g => !g.done && !g.ask && matchPast(g.name).sure && picksFor(g).some(x => pastKey(x) === pastKey(p)));
function usePick(g, p, auto) {
  const twin = S.groc.find(x => x !== g && !x.done && pkey(x) === pkey(pastP(p))), ask = g.ask || g.name;
  if (twin) { twin.qty = Math.min(99, twin.qty + g.qty); if (!twin.ask) twin.ask = ask; S.groc.splice(S.groc.indexOf(g), 1); return twin; }
  return Object.assign(g, { ask, auto: !!auto, name: cap(p.name), brand: p.brand || '', code: '', size: '', img: '' });
}
function dropPick(g) { Object.assign(g, { name: g.ask, brand: '', code: '', size: '', img: '', noPick: true }); delete g.ask; delete g.auto; }
// Only fills in by itself when exactly one past product surely fits. Saying it again (again) adds to the one already on the list
function autoPick(g, again) {
  const k = pkey(g), i = S.info[k] || {}; if (g.done || g.ask || g.noPick || S.wm[k] || last(g) || i.pic || i.title) return false;
  const l = picksFor(g); if (l.length !== 1 || !matchPast(g.name).sure || (!again && S.groc.some(x => x !== g && pkey(x) === pkey(pastP(l[0]))))) return false;
  return usePick(g, l[0], true);
}
const autoPicks = () => { if ([...S.groc].filter(autoPick).length) save(); };
// Still to choose, unless they turned a pick down or matched it themselves
const openPicks = g => g.done || g.ask || g.noPick || S.wm[pkey(g)] ? [] : picksFor(g);
const pickNote = g => {
  if (g.done) return '';
  if (g.ask) return `<small class="pick">${g.auto ? 'Suggested pick' : 'Your pick'} for "${esc(g.ask)}"</small>`;
  const n = openPicks(g).length; return n ? `<small class="pick">${n} past ${n === 1 ? 'item' : 'items'} to pick from</small>` : '';
};
function addPlain(name) { name = cap(name); bump(name); if (autoPick(addItem({ name }))) save(); gq = ''; viewGroc(); $('#gi').focus(); }
// When a price was last checked
const ago = t => { const d = new Date(t), y = d.getFullYear(); return `Price Checked: ${d.getMonth() + 1}/${d.getDate()}${y !== new Date().getFullYear() ? '/' + String(y).slice(2) : ''}`; };
const stepper = g => `<div class="step sm"><button class="ib" data-q="-1" data-g="${g.id}" aria-label="Fewer ${esc(full(g))}" ${g.qty < 2 ? 'disabled' : ''}>${ic('minus')}</button><b aria-label="Quantity">${g.qty}</b><button class="ib" data-q="1" data-g="${g.id}" aria-label="More ${esc(full(g))}" ${g.qty > 98 ? 'disabled' : ''}>${ic('plus')}</button></div>`;
const sub = g => g.brand || g.size ? [g.brand, g.size].filter(Boolean).join(', ') : infoOf(g).title;
function grocRow(g) {
  const p = last(g);
  return `<div class="item ${g.done ? 'done' : ''}">${ckb(g.done, 'gck', g.id, full(g))}${thumb(g)}<div class="tx"><button data-act="gopen" data-id="${g.id}" style="width:100%">${esc(g.name)}${sub(g) ? `<small>${esc(sub(g))}</small>` : ''}${pickNote(g)}</button>${g.done ? '' : stepper(g)}</div>${g.done && g.qty > 1 ? `<span class="dim">x${g.qty}</span>` : ''}<div class="end">${p ? `<span class="price pd">~${usd(p.price * g.qty)}<small>${ago(p.at)}</small></span>` : ''}<button class="ib del" data-act="gdel" data-id="${g.id}" aria-label="Delete ${esc(full(g))}">${ic('trash')}</button></div></div>`;
}
// The red trash can: take an item off this list, or forget everything saved about it
function delItem(id) {
  const g = S.groc.find(x => x.id === id); if (!g) return;
  const el = layer(`<h2 style="overflow-wrap:anywhere">${esc(full(g))}</h2><button class="btn wide" style="margin-top:16px" id="d1">Remove from this list</button><button class="btn bad wide" style="margin-top:10px" id="d2">${ic('trash')}Delete completely</button><p class="dim" style="margin:8px 0 0">Also deletes it from Reorder, with its saved prices, picture and Walmart match.</p><button class="btn wide" style="margin-top:16px" data-act="close">Cancel</button>`, { label: 'Delete item' });
  const done = (msg, undo) => { save(); grocList(); toast(msg, 'Undo', () => { undo(); save(); if (tab === 'groc') grocList(); }); };
  el.querySelector('#d1').onclick = () => { close(); const list = S.groc; S.groc = list.filter(x => x !== g); done('Removed from this list', () => { S.groc = list; }); };
  const wipe = () => {
    const k = pkey(g), w = wmId(g), n = low(g.name), { groc, past } = S, gone = past.filter(p => (storeOf(p) === 'Walmart' && p.id === w) || pkey({ brand: p.brand, name: p.name }) === k);
    const maps = [['prices', k], ['info', k], ['wm', k], ['bought', n], ...gone.map(p => pkey(pastP(p))).filter(x => x !== k).map(x => ['info', x])].map(([m, key]) => [S[m], key, S[m][key]]);
    S.groc = groc.filter(x => pkey(x) !== k); S.past = past.filter(p => !gone.includes(p)); maps.forEach(([m, key]) => { delete m[key]; });
    // Stop suggesting a past item right away, unless the app comes with it
    gone.forEach(p => { const l = low(p.item) + '|' + low(p.brand); if (KINDS[l] && !PRODUCTS.some(x => x.name === p.name && low(x.brand) === low(p.brand))) KINDS[l] = KINDS[l].filter(x => x !== p.name); });
    done('Deleted completely', () => { S.groc = groc; S.past = past; maps.forEach(([m, key, v]) => { if (v !== undefined) m[key] = v; }); learnPast(); });
  };
  // Deleting completely always asks a second time
  el.querySelector('#d2').onclick = () => { close(); ask('Delete completely?', `"${full(g)}" will also be deleted from Reorder, with its saved prices, picture and Walmart match.`, 'Yes, delete', wipe, true); };
}
function grocList() {
  const box = $('#gl'); if (!box) return;
  const a = S.groc.filter(g => !g.done), d = S.groc.filter(g => g.done), pr = a.filter(last);
  box.innerHTML = `<button class="btn wide" style="margin-top:12px" data-act="reorder">${ic('again')}Reorder</button>` + (!S.groc.length ? '<div class="empty"><b>Your list is empty</b>Type an item above to add it.</div>' :
    `<p style="margin:14px 0 2px"><b>${a.length} ${a.length === 1 ? 'item' : 'items'} to get</b>${pr.length ? ` <span class="dim">About ${usd(pr.reduce((s, g) => s + last(g).price * g.qty, 0))}${pr.length < a.length ? `, with prices for ${pr.length} of ${a.length}` : ''}</span>` : ''}</p>
    ${a.map(grocRow).join('')}${d.length ? `<h3>In my cart${d.some(last) ? ` <span style="font-weight:400">About ${usd(d.filter(last).reduce((s, g) => s + last(g).price * g.qty, 0))}</span>` : ''}</h3>${d.map(grocRow).join('')}<button class="btn wide" style="margin-top:14px" data-act="gclear">Clear checked</button>` : ''}
    <button class="btn ${a.length ? 'go ' : ''}wide" style="margin-top:20px" data-act="walmart">${ic('cart')}Order Walmart pickup</button>${a.length ? `<button class="btn wide" style="margin-top:10px" data-act="checkprices">Check Prices</button>` : ''}`);
}
// What we know about a matched item: its Walmart name and picture
const infoOf = p => { const w = WMINFO[wmId(p)] || []; return { title: w[0] || '', img: w[1] || '', ...(S.info[pkey(p)] || {}) }; };
const okImg = u => /^https:\/\/i5\.walmartimages\.com\/[^\s"'<>|]+$/.test(u) ? u.split('?')[0] : '';
const imgOf = (p, big) => { const i = infoOf(p); if (i.pic) return i.pic; if (i.img) return `${i.img}?odnHeight=${big ? 576 : 180}&odnWidth=${big ? 576 : 180}&odnBg=FFFFFF`; return p.img ? (big ? p.img.replace('.200.jpg', '.400.jpg') : p.img) : ''; };
const logoUrl = b => !b || !LOGOS[b] || PREVIEW ? '' : LOGOS[b].startsWith('https:') ? LOGOS[b] : LOGO_BASE + LOGOS[b].split('/').map(encodeURIComponent).join('/');
const picture = (p, big) => { const u = imgOf(p, big) || logoUrl(p.brand); return `<div class="pic ${big ? 'big' : ''}">${u ? `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ic('bag')}</div>`; };
const thumb = p => imgOf(p) ? picture(p).replace('class="pic ', 'class="pic sm ') : '';
const setInfo = (p, v) => { const k = pkey(p); S.info[k] = { ...(S.info[k] || {}), ...v }; save(); };
// Square crop for a photo or screenshot: drag to move, pinch or slide to zoom
function cropPic(file, done) {
  const im = new Image(), u = URL.createObjectURL(file);
  im.onerror = () => toast('That picture could not be opened.');
  im.onload = () => {
    const el = layer(`${bar('Crop picture')}<p class="dim" style="margin:0 0 10px">Drag to move. Pinch or use the slider to zoom.</p><canvas id="cr" width="600" height="600"></canvas><label class="l" style="margin-top:14px">Zoom<input type="range" id="cz" min="0" max="100" value="0"></label><div style="flex:1"></div><button class="btn go wide" id="cs">Use picture</button>`, { full: true, label: 'Crop picture', onclose: () => URL.revokeObjectURL(u) });
    const c = el.querySelector('#cr'), g = c.getContext('2d'), z = el.querySelector('#cz'), fit = 600 / Math.max(im.width, im.height), cover = 600 / Math.min(im.width, im.height), max = Math.max(cover * 5, fit * 5);
    let k = cover, x = im.width / 2, y = im.height / 2; const P = new Map();
    const paintC = (h = g) => { h.fillStyle = '#fff'; h.fillRect(0, 0, 600, 600); h.drawImage(im, 300 - x * k, 300 - y * k, im.width * k, im.height * k); };
    const lim = () => { k = Math.min(max, Math.max(fit, k)); x = Math.min(im.width, Math.max(0, x)); y = Math.min(im.height, Math.max(0, y)); z.value = 100 * Math.log(k / fit) / Math.log(max / fit); paintC(); };
    lim(); z.oninput = () => { k = fit * (max / fit) ** (z.value / 100); paintC(); };
    c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, [e.clientX, e.clientY]); };
    c.onpointermove = e => {
      const o = P.get(e.pointerId); if (!o) return; const q = 600 / c.clientWidth, n = [e.clientX, e.clientY];
      if (P.size === 2) { const t = [...P].find(([i]) => i !== e.pointerId)[1], d = p => Math.hypot(p[0] - t[0], p[1] - t[1]); k *= d(n) / (d(o) || 1); }
      else { x -= (n[0] - o[0]) * q / k; y -= (n[1] - o[1]) * q / k; }
      P.set(e.pointerId, n); lim();
    };
    c.onpointerup = c.onpointercancel = e => P.delete(e.pointerId);
    el.querySelector('#cs').onclick = () => { const o = document.createElement('canvas'); o.width = o.height = 360; const h = o.getContext('2d'); h.scale(.6, .6); paintC(h); const v = o.toDataURL('image/jpeg', .85); close(); done(v); };
  };
  im.src = u;
}
const picBtn = t => `<label class="btn">${ic('img')}${t}<input type="file" class="pk" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>`;
const onPic = (el, p, then) => { el.querySelector('.pk').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) cropPic(f, v => { setInfo(p, { pic: v }); then(); }); }; };
document.addEventListener('error', e => { if (e.target.matches?.('.lg img')) e.target.parentNode.textContent = e.target.parentNode.dataset.l; else if (e.target.matches?.('.pic img')) e.target.parentNode.innerHTML = ic('bag'); }, true);
async function openBrand(item, brand) {
  const el = layer(`${bar(`${brand} ${cap(item)}`)}<div class="scroll" id="pl"><p class="dim">Loading products</p></div>`, { full: true, label: brand });
  const start = (STARTER[low(item) + '|' + low(brand)] || []).map(([code, name, size]) => ({ code, name, size, img: '', brand }));
  let list = start, note = '';
  try {
    const bl = low(brand).replace(/[^a-z0-9]/g, ''), strip = s => low(s).replace(/[^a-z0-9]/g, '');
    const live = (await off((brandMap().get(brand) || []).length === 1 ? brand : `${brand} ${item}`)).filter(p => p.brands.some(b => strip(b).includes(bl)) || strip(p.name).includes(bl)).map(p => {
      const cut = p.name.slice(0, brand.length).toLowerCase() === brand.toLowerCase() ? p.name.slice(brand.length).replace(/^[\s,:-]+/, '') : p.name;
      return { code: p.code, name: cap(cut || p.name), size: p.size, img: p.img, brand };
    });
    const seen = new Set(); // US products first, then ones with pictures; one entry per name, and none that only repeat the brand
    const us = p => /^0\d{12}$/.test(p.code) ? 1 : 0, key = p => flat(p.name).split(' ').filter(w => w && !flat(`${brand} ${item}`).split(' ').includes(w)).sort().join(' ');
    list = [...live, ...start].filter(p => !seen.has(p.code) && seen.add(p.code)).sort((a, b) => us(b) - us(a) || !!b.img - !!a.img || !!b.size - !!a.size);
    const names = new Set(), good = list.filter(p => { const k = key(p); return k && !names.has(k) && names.add(k); }); if (good.length) list = good;
  } catch (e) { note = why(e); }
  const box = el.querySelector('#pl'); if (!box) return;
  // Built-in kinds come first; one takes the barcode and picture of a database product when the names agree
  const words = t => flat(t).split(' ').filter(w => w && !flat(`${brand} ${item} flavored flavor`).split(' ').includes(w)).sort().join(' ');
  const kinds = (KINDS[low(item) + '|' + low(brand)] || []).map(n => { const hit = !WALMART[low(`${brand} ${kindName(n, item)}`)] && list.find(p => words(p.name) === words(n)); if (hit) list = list.filter(p => p !== hit); return { code: hit?.code || '', size: hit?.size || '', img: hit?.img || '', brand, name: kindName(n, item) }; });
  // A product we already have with its photo hides the database's copy
  const have = new Set((KINDS[low(item) + '|' + low(brand)] || []).filter(n => EXACT.has(n)).map(n => words(n.replace(/, [\d.]+ (oz|ct|lb)$/, '')))); list = list.filter(p => !have.has(words(p.name)));
  const gv = brand === GV && GREAT_VALUE[low(item)] ? gvList(item) : null;
  list = gv || [...kinds, ...list].slice(0, 40);
  list.forEach(p => { hits[pid(p)] = p; });
  const plain = { name: item, brand };
  box.innerHTML = `${note && !PREVIEW ? `<p class="info">${esc(note)}</p>` : ''}${list.map(prodRow).join('') || `<p class="info">${esc(note || `No ${brand} products found in the database.`)}</p>`}
    <form id="kf" style="margin-top:20px"><label class="l" style="font-size:16px">Don't see it? Type the kind you want.<input class="field" id="kind" maxlength="60" autocomplete="off" enterkeyhint="done"></label><button class="btn wide" style="margin-top:10px" id="any">${ic('plus')}<span id="kn"></span></button></form><p class="dim">Product names and pictures come from Open Food Facts.</p>`;
  const kind = box.querySelector('#kind'), made = () => {
    const t = kind.value.trim().replace(/\s+/g, ' '); if (!t) return plain;
    const n = low(t).startsWith(low(brand) + ' ') ? t.slice(brand.length + 1) : t, w = low(n).includes(low(item)) ? n : `${n} ${low(item)}`;
    return { name: cap(w), brand };
  };
  const label = () => { box.querySelector('#kn').textContent = `Add "${full(made())}"`; };
  label(); kind.oninput = label; kind.onfocus = () => setTimeout(() => box.querySelector('#any')?.scrollIntoView({ block: 'nearest' }), 350);
  box.querySelector('#kf').onsubmit = e => { e.preventDefault(); const p = made(); bump(item); addItem(p); close(); gq = ''; viewGroc(); };
  el.dataset.item = item;
}
function pickBox(g) {
  if (g.done) return '';
  if (g.ask) return `<div class="pickbox"><b>${g.auto ? 'Suggested pick' : 'Your pick'} for "${esc(g.ask)}"</b><span class="dim">${S.past.some(p => pkey(pastP(p)) === pkey(g)) ? 'From your past orders' : 'Shared from Walmart'}</span><div class="row" style="margin-top:10px">${g.auto ? '<button class="btn" id="pky">Keep it</button>' : ''}<button class="btn" id="pkn">Not this one</button></div></div>`;
  const l = picksFor(g); return l.length ? `<h3>Pick from past orders</h3>${l.map(p => `<div class="item">${thumb(pastP(p))}<div class="tx">${esc(p.name)}${p.brand ? `<small>${esc(p.brand)}</small>` : ''}</div><button class="btn" data-pick="${S.past.indexOf(p)}" aria-label="Pick ${esc(full(p))}">Pick</button></div>`).join('')}` : '';
}
function openProd(p, g) {
  let qty = g ? g.qty : 1;
  const el = layer(`${bar(g ? 'Item' : 'Product', g ? `<button class="ib" id="gd" aria-label="Remove from list">${ic('trash')}</button>` : '')}<div class="scroll">${g && !imgOf(p) ? '' : picture(p, true)}${g ? `<div class="row" style="margin-bottom:14px">${picBtn(imgOf(p) ? 'Change picture' : 'Add picture')}</div>` : ''}<h2>${esc(p.name)}</h2><p class="dim" style="margin:4px 0 0">${esc(sub(p))}</p>${g ? pickBox(g) : ''}
    <h3>Prices</h3><div id="ph"></div><form id="pf" style="margin-top:12px"><div class="pf"><label class="l">Price<input class="field" id="pp" inputmode="decimal" placeholder="0.00" autocomplete="off"></label><label class="l">Store<input class="field" id="ps" autocomplete="off"></label></div><button class="btn wide">Save price</button></form>
    <h3>Look up the price</h3><div class="row"><a class="btn" target="_blank" rel="noopener" style="padding:10px 6px" id="cw" href="${wmUrl(p)}">Check Walmart</a><button class="btn" id="ss" style="padding:10px 6px">Paste Screenshot</button><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(full(p))}">Other stores</a><button class="btn" id="pc">${ic('copy')}Copy item</button></div><div id="cp"></div></div>
    <div class="row" style="padding-top:10px;flex-wrap:nowrap"><div class="step"><button class="ib" id="qm" aria-label="Fewer">${ic('minus')}</button><b id="qn">${qty}</b><button class="ib" id="qp" aria-label="More">${ic('plus')}</button></div><button class="btn go" id="go">${g ? 'Done' : 'Add to list'}</button></div>`, { full: true, label: p.name, onclose: () => { if (tab === 'groc') grocList(); wmDraw?.(); } });
  const f = s => el.querySelector(s), k = pkey(p);
  const hist = () => { f('#ph').innerHTML = (S.prices[k] || []).map((x, i) => `<div class="pr"><b class="price">${usd(x.price)}</b><span>${esc(x.store)}<span class="dim">, ${when(x.at)}</span></span><button class="ib" data-i="${i}" aria-label="Delete price">${ic('x')}</button></div>`).join('') || '<p class="dim" style="margin:0">No prices saved yet.</p>'; };
  hist(); f('#ps').value = S.set.store; shared(p, f('#cp'), (v, store) => { setPrice(k, v, store, true); hist(); toast('Price saved'); });
  f('#ph').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { S.prices[k].splice(+b.dataset.i, 1); if (!S.prices[k].length) delete S.prices[k]; save(); hist(); } };
  f('#pf').onsubmit = e => { e.preventDefault(); const v = parseFloat(f('#pp').value.replace(/[$,\s]/g, '')); if (!(v > 0 && v < 1e5)) return toast('Enter a price, like 3.48'); setPrice(k, v, f('#ps').value.trim() || 'Walmart'); f('#pp').value = ''; hist(); toast('Price saved'); };
  const q = d => { qty = Math.max(1, Math.min(99, qty + d)); f('#qn').textContent = qty; if (g) { g.qty = qty; save(); } };
  f('#qm').onclick = () => q(-1); f('#qp').onclick = () => q(1);
  f('#pc').onclick = () => copy(full(p), 'Item copied');
  const show = () => { hist(); const h = f('.pic.big'); if (h) h.remove(); if (!g || imgOf(p)) f('.scroll').insertAdjacentHTML('afterbegin', picture(p, true)); const t = f('.pk')?.previousSibling; if (t) t.textContent = imgOf(p) ? 'Change picture' : 'Add picture'; };
  if (g) f('#cw').onclick = () => leftFor(g);
  f('#ss').onclick = () => pasteShot(async file => {
    const b = f('#ss'); b.disabled = true; b.textContent = 'Reading\u2026'; const r = await readFound(file);
    if (!el.isConnected) return; b.disabled = false; b.textContent = 'Paste Screenshot'; if (!r) return;
    const use = x => { saveShot(p, x, f('#ps').value.trim() || 'Walmart', () => { if (el.isConnected) show(); else if (tab === 'groc') grocList(); }); f('.scroll').scrollTop = 0; };
    const m = matchShot(r, full(p)); m.one ? use(m.one) : chooseShot(p, m.list, use);
  });
  f('#go').onclick = () => { if (g) return close(); const it = stack[stack.length - 2]?.el.dataset.item || p.item; if (it) bump(it); addItem(p, qty); close(); close(); gq = ''; viewGroc(); };
  if (f('#pky')) f('#pky').onclick = () => { g.auto = false; save(); close(); openProd(g, g); };
  if (f('#pkn')) f('#pkn').onclick = () => { dropPick(g); save(); close(); openProd(g, g); };
  el.querySelectorAll('[data-pick]').forEach(b => { b.onclick = () => { const x = usePick(g, S.past[b.dataset.pick]); save(); close(); openProd(x, x); }; });
  if (g) onPic(el, g, () => { close(); openProd(g, g); });
  if (g) f('#gd').onclick = () => { close(); const i = S.groc.indexOf(g); S.groc.splice(i, 1); save(); grocList(); toast('Item removed', 'Undo', () => { S.groc.splice(i, 0, g); save(); if (tab === 'groc') grocList(); }); };
}
// The copied screenshot, or one picked from the phone when nothing is copied
async function pasteShot(use) {
  try {
    for (const c of await navigator.clipboard.read()) { const t = c.types.find(x => x.startsWith('image/')); if (t) return use(await c.getType(t)); }
  } catch {}
  const el = layer(`<h2>No screenshot copied</h2><p class="dim">Copy a screenshot and tap Paste Screenshot again, or choose one here. If your phone asks, allow the app to see copied pictures.</p><label class="btn go wide">${ic('img')}Choose screenshot<input type="file" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label><button class="btn wide" style="margin-top:10px" data-act="close">Cancel</button>`, { label: 'No screenshot copied' });
  el.querySelector('input').onchange = e => { const x = e.target.files[0]; if (x) { close(); use(x); } };
}
const shotLib = () => window.readShot ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'shot.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
// Reads a screenshot, and says so when it can't
async function readFound(file) {
  let r = null; try { await shotLib(); r = await readShot(file); } catch {}
  if (!r) toast(navigator.onLine ? 'That screenshot could not be read.' : 'Connect to the internet once so the app can learn to read screenshots.');
  else if (!r.length) toast('No price found in that screenshot. Type it in instead.');
  return r?.length ? r : null;
}
// Saves the price, and the picture and product name when the item has none
function saveShot(p, x, store, then) {
  const k = pkey(p), oldP = JSON.stringify(S.prices[k] || []), oldI = S.info[k], pic = x.pic && !imgOf(p) ? x.pic : '', title = x.title && !p.brand && !infoOf(p).title ? x.title : '';
  setPrice(k, x.price, store, true); if (pic || title) setInfo(p, { ...(pic && { pic }), ...(title && { title }) }); save(); then();
  toast(`${usd(x.price)}${pic ? ' and picture' : ''} saved to ${p.name}`, 'Undo', () => { const l = JSON.parse(oldP); if (l.length) S.prices[k] = l; else delete S.prices[k]; if (oldI) S.info[k] = oldI; else delete S.info[k]; save(); then(); });
}
const shotRow = (x, i) => `<div class="item">${x.pic ? `<div class="pic sm"><img src="${esc(x.pic)}" alt=""></div>` : ''}<div class="tx">${esc(x.title || 'Product ' + (i + 1))}<small>${usd(x.price)}${x.cart ? ', in your cart' : ''}</small></div><button class="btn" data-x="${i}" aria-label="Pick ${esc(x.title || 'product ' + (i + 1))}, ${usd(x.price)}">Pick</button></div>`;
function chooseShot(p, list, use) {
  const el = layer(`<h2>Which one is ${esc(p.name)}?</h2><div style="max-height:56dvh;overflow:auto;margin:10px 0 16px">${list.map(shotRow).join('')}</div><button class="btn wide" data-act="close">None of these</button>`, { label: 'Choose a product' });
  el.onclick = e => { const b = e.target.closest('[data-x]'); if (b) { close(); use(list[b.dataset.x]); } };
}
/* A screenshot that arrives by itself: shared to the app, or found in the screenshots folder after a trip to Walmart */
const TRIP = 2 * 36e5;
const leftFor = g => { S.finding = pkey(g); S.findAt = Date.now(); flush(); };
const goneFor = () => S.findAt && Date.now() - S.findAt < TRIP ? S.groc.find(x => !x.done && pkey(x) === S.finding) : null;
let reading = false;
async function shotIn(file) {
  if (reading) return; reading = true;
  try {
    const g = goneFor(); while (stack.length) close(); tab = 'groc'; render();
    const el = layer('<h2>Reading your screenshot</h2><p class="dim" style="margin:6px 0 0">This takes a few seconds.</p>', { label: 'Reading your screenshot' });
    const r = await readFound(file); if (stack[stack.length - 1]?.el === el) { const t = $('#toast').hidden; close(); $('#toast').hidden = t; } else return; // they moved on
    if (!r) return;
    const use = (g, x) => { S.finding = ''; S.findAt = 0; saveShot(g, x, 'Walmart', () => { if (tab === 'groc') grocList(); }); };
    const go = g => { const m = matchShot(r, g.ask || full(g)), n = g.ask ? matchShot(r, full(g)) : m, one = n.one || m.one; one ? use(g, one) : chooseShot(g, m.list, x => use(g, x)); };
    if (g) return go(g);
    // Not on a trip for an item: fine if just one item on the list fits, otherwise ask
    const open = S.groc.filter(g => !g.done), fits = open.map(g => ({ g, m: matchShot(r, full(g)) })).filter(x => x.m.match >= .5).sort((a, b) => b.m.match - a.m.match);
    if (fits.length && fits[0].m.match === 1 && fits.filter(x => x.m.match === 1).length === 1) return go(fits[0].g);
    const items = [...fits.map(x => x.g), ...open.filter(g => !fits.some(x => x.g === g))];
    const add = r.length === 1 ? r : [];
    const box = layer(`<h2>Which item is this for?</h2><div style="max-height:56dvh;overflow:auto;margin:10px 0 16px">${items.map((g, i) => `<button class="item" data-g="${i}" style="width:100%">${thumb(g)}<span class="tx">${esc(g.name)}${sub(g) ? `<small>${esc(sub(g))}</small>` : ''}</span></button>`).join('') || '<p class="dim">Your list is empty.</p>'}</div>${add.length && add[0].title ? `<button class="btn go wide" id="sn" style="margin-bottom:10px">${ic('plus')}Add as a new item</button>` : ''}<button class="btn wide" data-act="close">Cancel</button>`, { label: 'Which item is this for?' });
    box.onclick = e => { const b = e.target.closest('[data-g]'); if (b) { close(); go(items[b.dataset.g]); } else if (e.target.closest('#sn')) { close(); const g = addItem({ name: add[0].title }); use(g, add[0]); } };
  } finally { reading = false; }
}
// Shared from the phone's Share menu; the service worker keeps it until the app is open
async function sharedShot() {
  try { const c = await caches.open('omeganotes-shot'), r = await c.match('shot'); if (!r) return; await c.delete('shot'); const f = await r.blob(); if (f.type.startsWith('video/')) { while (stack.length) close(); tab = 'groc'; render(); reorderList(); orderIn([new File([f], 'order', { type: f.type })], () => { close(); reorderList(); }); } else shotIn(f); } catch {}
}
/* With the screenshots folder allowed, a Walmart screenshot is picked up when they come back to the app. Only file names are looked
   at, and only a screenshot taken after they left for Walmart is opened */
const folderOk = !!window.showDirectoryPicker;
const shotsDir = async v => { try { return v === undefined ? await req(os('kv').get('shots')) : await req(os('kv', 'readwrite').put(v, 'shots')); } catch { return null; } };
const shotTime = n => { const m = n.match(/^Screenshot[_ -](\d{4})(\d\d)(\d\d)[_-](\d\d)(\d\d)(\d\d).*\.(jpe?g|png|webp)$/i); return m ? +new Date(m[1], m[2] - 1, m[3], m[4], m[5], m[6]) : 0; };
async function newShot(dir) {
  let best = null; for await (const [name, h] of dir.entries()) { const t = h.kind === 'file' ? shotTime(name) : 0; if (t >= S.findAt - 1000 && t > (S.shotSeen || 0) && (!best || t > best.t)) best = { t, h }; }
  return best && { t: best.t, file: await best.h.getFile() };
}
let looking = false;
async function lookForShot() {
  if (!folderOk || !S?.set.shots || !goneFor() || looking || reading || document.hidden) return; looking = true;
  try {
    const dir = await shotsDir(); if (!dir) return;
    const scan = async () => { let f = await newShot(dir); if (!f) { await new Promise(r => setTimeout(r, 2000)); f = goneFor() && !document.hidden && await newShot(dir); } if (f && !locked) { S.shotSeen = f.t; shotIn(f.file); } };
    if (await dir.queryPermission({ mode: 'read' }) === 'granted') await scan();
    else toast('Add your Walmart screenshot?', 'Add', async () => { try { if (await dir.requestPermission({ mode: 'read' }) === 'granted') await scan(); } catch {} });
  } catch { toast('Your screenshots folder could not be opened. Choose it again in Settings.'); } finally { looking = false; }
}
document.addEventListener('visibilitychange', () => document.hidden || lookForShot());
function shotSetup() {
  if (S.set.shots) { S.set.shots = false; shotsDir(null); save(); return drawSet(); }
  const el = layer(`<h2>Pick up my screenshots</h2><p class="dim">Next, your phone asks for a folder. Open <b>DCIM</b>, then <b>Screenshots</b>, tap <b>Use this folder</b> and <b>Allow</b>.</p><p class="dim">The app only opens a screenshot taken after you go to Walmart from an item. Nothing is uploaded.</p><button class="btn go wide" id="sd">Choose folder</button><button class="btn wide" style="margin-top:10px" data-act="close">Cancel</button>`, { label: 'Pick up my screenshots' });
  el.querySelector('#sd').onclick = async () => {
    let d; try { d = await window.showDirectoryPicker({ id: 'shots', mode: 'read', startIn: 'pictures' }); } catch (e) { return e.name === 'AbortError' ? 0 : toast('That folder could not be used.'); }
    if (await shotsDir(d) === null) return toast('That folder could not be saved.');
    S.set.shots = true; save(); if (el.isConnected) close(); drawSet(); toast('Ready. Take a Walmart screenshot, then come back here.');
  };
}
const wmUrl = p => 'https://www.walmart.com/search?q=' + encodeURIComponent(full(p));
// Prices other shoppers have shared for this exact barcode (Open Prices, free and public)
async function shared(p, box, use) {
  if (!p.code || PREVIEW) return;
  try {
    const r = await fetch(`https://prices.openfoodfacts.org/api/v1/prices?product_code=${encodeURIComponent(p.code)}&currency=USD&order_by=-date&size=5`); if (!r.ok) return;
    const h = ((await r.json()).items || []).filter(x => +x.price > 0); if (!h.length || !box.isConnected) return;
    const at = x => x.location?.osm_name || 'Store not listed';
    box.innerHTML = `<h3>Shared by other shoppers</h3>${h.map((x, i) => `<div class="pr"><b class="price">${usd(x.price)}</b><span>${esc(at(x))}<small class="dim" style="display:block">${esc([x.location?.osm_address_city, x.date].filter(Boolean).join(', '))}</small></span><button class="btn" data-u="${i}">Use</button></div>`).join('')}`;
    box.onclick = e => { const b = e.target.closest('[data-u]'); if (b) use(+h[b.dataset.u].price, at(h[b.dataset.u])); };
  } catch {}
}
/* Reorder: things bought before. The list is loaded from a file and stays on this phone, never in the app's code */
const PIC = 'https://i5.walmartimages.com/asr/';
const storeOf = p => p.store || 'Walmart', pastKey = p => low(storeOf(p)) + '|' + (p.id || pkey({ brand: p.brand, name: p.name }));
function learnPast() {
  if (!Array.isArray(S.past)) S.past = [];
  // Only Walmart orders carry Walmart item numbers and photos. Ones read from a recording have no number until they are matched
  const wal = S.past.filter(p => storeOf(p) === 'Walmart' && p.id), plain = new Set();
  addProducts(wal.map(p => ({ ...p, img: p.pic ? PIC + p.pic : p.img || '' })));
  // Kinds the app worked out itself (p.found) never decide what a plain item like "Milk" orders
  wal.forEach(p => { const k = low(p.item); if (!p.brand && !p.found && !plain.has(k)) { plain.add(k); WALMART[k] = [p.id, p.name]; } });
  CATALOG.forEach(c => { c.name = cap(c.name); }); BRANDS = null;
}
/* Orders sent to Walmart teach Reorder: anything not in it yet is added. Personal care, medicine and alcohol are left out */
const NOT_REALLY = /\b(root|ginger|butter) ?beer\b|\bbeer[- ](batter(ed)?|bread|cheese|brats?|bratwurst|mustard)\b|\bwine vinegar\b|\bcooking (wine|sherry)\b|\brum (raisin|cake)\b|\bvodka (pasta )?sauce\b|\bbourbon (barbecue|bbq|chicken|sauce|glaze|vanilla|maple)\b|\b(non-?alcoholic|alcohol[- ]free) (beer|wine)\b|\b(fabric|air) conditioner\b/gi;
const LEAVE_OUT = new RegExp('\\b(' + [
  "shampoo|conditioner|(body|face|facial) (wash|scrub|cleanser)|(body|hand|face) (lotion|cream|soap)|bar soap|deodorant|antiperspirant|toothpaste|toothbrush(es)?|mouthwash|dental floss|razors?|shav(e|ing)|sunscreen|makeup|mascara|lipstick|lip balm|chapstick|cologne|perfume|hair (spray|gel|dye|color)|nail polish|tampons?|panty ?liners?|maxi pads?|feminine|condoms?|lubricant",
  "ibuprofen|acetaminophen|aspirin|naproxen|tylenol|advil|aleve|nyquil|dayquil|mucinex|benadryl|zyrtec|claritin|pepto|antacids?|laxatives?|melatonin|medicine|allergy (relief|tablets|medicine)|cold (and|&) flu|cough (drops?|syrup)|pain relie(f|ver)|lozenges|(multi)?vitamins|multivitamin|supplements?|softgels?|caplets?|capsules|bandages?|band-?aids?|first aid|pregnancy test",
  "beers?|lager|pale ale|ipa|wines?|champagne|prosecco|vodka|whiske?y|bourbon|tequila|rum|gin|brandy|liquor|hard (seltzer|cider|lemonade|tea)|malt beverage|bud light|budweiser|coors|miller lite|michelob|modelo|white claw|twisted tea"
].join('|') + ')\\b', 'i');
const leftOut = t => LEAVE_OUT.test(t.replace(NOT_REALLY, ' '));
const DEPTS = [
  ['Household', /foil|batter(y|ies)|bleach|cat |dog |dish|fabric|laundry|detergent|paper|toilet|trash|bags$|wipes|sponge|cleaner|plates|napkins/],
  ['Frozen', /frozen|ice|fries|corn dogs|nuggets|waffles|pizza/], ['Snacks', /chips|candy|cookies|crackers|pretzels|popcorn|nuts|jerky|snacks|protein bars/],
  ['Breakfast', /cereal|granola|oat|pancake/], ['Drinks', /juice|soda|water$|tea$|drinks?$|coffee$|lemonade|shakes|chocolate milk/],
  ['Dairy and Eggs', /^(?!condensed).*milk|cheese$|butter$|eggs|yogurt|sour cream|creamer|biscuits/], ['Bakery', /bread$|bagels|buns|tortillas|muffins/], ['Deli', /deli|bologna|lunchables|hummus/],
  ['Meat', /bacon|beef|chicken|ham$|hot dogs|pork|sausage|steak|salmon|shrimp/],
  ['Produce', /^(apples|avocados|bananas|bell peppers|blueberries|broccoli|carrots|celery|cucumbers|garlic|grapes|green beans|lemons|lettuce|limes|mushrooms|onions|oranges|peaches|pineapple|potatoes|spinach|strawberries|sweet potatoes|tomatoes|watermelon|corn)$/]
];
const deptOf = item => (S.past.find(p => sameKind(p.item, item)) || {}).group || (/^(peanut butter|macaroni and cheese|canned|apple ?sauce)/i.test(item) ? 'Pantry' : (DEPTS.find(([, re]) => re.test(low(item))) || [CATALOG.some(c => sameKind(c.name, item)) ? 'Pantry' : 'Other'])[0]);
const MORE_KINDS = ['Granola', 'Cleaner', 'Wipes', 'Sponges', 'Napkins', 'Paper Bowls', 'Fruit Cups', 'Fruit Spread', 'Relish', 'Mango', 'Deli Meat', 'Oats', 'Condensed Milk', 'Brown Sugar', 'Sandwiches'].map(name => ({ name }));
// The kind of item is the known one named last: "Peanut Butter Cookies" are cookies
function kindOf(t) {
  const cut = t.indexOf(','); if (cut > 0) return kindOf(t.slice(0, cut)) || kindOf(t.replace(/,/g, ' '));
  const w = words(t); let top = null;
  [...CATALOG, ...MORE_KINDS].forEach(c => { const k = words(c.name); for (let i = 0; k.length && i + k.length <= w.length; i++) if (k.every((x, j) => w[i + j] === x)) { const end = i + k.length; if (!top || end > top.end || (end === top.end && k.length > top.n)) top = { end, n: k.length, name: c.name }; } });
  return top ? top.name : '';
}
// "Great Value Whole Milk" is Great Value, Whole Milk
function splitBrand(title) {
  const name = cap(title), b = [GV, ...S.past.map(p => p.brand), ...CATALOG.flatMap(c => c.brands)].filter(b => b && low(name).startsWith(low(b) + ' ')).sort((a, b) => b.length - a.length)[0];
  return b ? { brand: b, name: cap(name.slice(b.length)) } : { brand: '', name };
}
function pastFrom(g) {
  const i = infoOf(g), title = i.title || (wmStart(g) || [])[1] || '', plain = !g.brand && !g.code; let brand = g.brand || '', name = g.name + (g.size ? ', ' + g.size : '');
  // A plain "Milk" is saved as the product it was matched to
  if (plain && title) ({ brand, name } = splitBrand(title));
  const typed = g.ask || g.name, item = cap((plain && CATALOG.find(c => sameKind(c.name, typed))?.name) || kindOf(g.name) || kindOf(title) || (words(typed).length < 4 ? typed : 'Other'));
  return { store: 'Walmart', group: deptOf(item), item, brand, name, id: wmId(g), pic: '', img: okImg(i.img || ''), found: true };
}
const inPast = g => S.past.some(p => (storeOf(p) === 'Walmart' && p.id === wmId(g)) || pkey(pastP(p)) === pkey(g));
// Returns what was added to Reorder
function learnOrder(l) {
  const add = []; let matched = false;
  l.filter(wmId).forEach(g => {
    // One read from a recording gets its number and photo now
    const bare = S.past.find(p => storeOf(p) === 'Walmart' && !p.id && pkey(pastP(p)) === pkey(g)); if (bare) { bare.id = wmId(g); bare.img = okImg(infoOf(g).img || ''); matched = true; }
    if (inPast(g) || add.some(p => p.id === wmId(g)) || leftOut(`${full(g)} ${infoOf(g).title} ${g.ask || ''}`)) return;
    const p = pastFrom(g), k = pkey(pastP(p)), pic = infoOf(g).pic; if (S.past.concat(add).some(x => pkey(pastP(x)) === k)) return;
    if (pic && !S.info[k]) S.info[k] = { pic }; add.push(p);
  });
  if (add.length) S.past = add.concat(S.past); if (add.length || matched) learnPast();
  return add;
}
/* A whole order from one screen recording, or from screenshots: read on this phone, checked by them, then added to Reorder */
const orderLib = async () => { await shotLib(); if (!window.readOrder) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'order.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); };
// The past item a name on the order stands for. Sure when all of its words are there and make up most of the order's words;
// maybe when it is the same brand and nearly all of its words are there
function knownPast(title) {
  const has = l => [...new Set(l.flatMap(words).filter(w => w !== 'and'))], t = has([title]); let top = null, maybe = null;
  S.past.forEach(p => {
    const w = has([p.brand, p.name]), n = w.filter(x => t.includes(x)).length; if (!n) return;
    if (n === w.length && n >= t.length * .6 && (!top || n > top.n)) top = { n, p };
    const b = has([p.brand]); if (n >= 3 && n - b.length > 1 && n >= w.length * .75 && b.every(x => t.includes(x)) && (!maybe || n > maybe.n)) maybe = { n, p };
  });
  return { sure: top?.p, maybe: top ? null : maybe?.p };
}
function orderPick(then) {
  const el = layer(`<h2>Add a Walmart order</h2><p class="dim">For orders you placed in the Walmart app.</p><p>1. Open the order in the Walmart app and start your phone's screen recorder.</p><p>2. Scroll slowly from the first item to the last. Tap Show more when you reach it.</p><p>3. Stop recording, come back here and choose the video.</p><label class="btn go wide">${ic('file')}Choose recording<input type="file" class="of" accept="video/*,image/*" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label><button class="btn wide" style="margin-top:10px" data-act="close">Cancel</button><p class="dim" style="margin:10px 0 0">Screenshots of the order work too.</p>`, { label: 'Add a Walmart order' });
  el.querySelector('.of').onchange = e => { const l = [...e.target.files]; if (!l.length) return; close(); orderIn(l, then); };
}
async function orderIn(files, then) {
  files = [...files]; const vid = files.find(f => f.type.startsWith('video/')); if (vid) files = [vid]; files.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  let on = true, awake = null;
  const el = layer(`${bar('Reading your order')}<div class="scroll"><p style="margin:10px 0">Keep OmegaNotes open. A long order can take a few minutes.</p><div class="prog"><i id="op" style="width:2%"></i></div><p class="dim" id="oc" aria-live="polite">Getting ready</p><p class="dim">Everything is read on this phone. Nothing is uploaded.</p></div>`, { full: true, label: 'Reading your order', onclose: () => { on = false; awake?.release().catch(() => {}); } });
  try { awake = await navigator.wakeLock?.request('screen'); } catch {}
  let r = null; try { await orderLib(); r = await readOrder(files, (part, n) => { if (on) { el.querySelector('#op').style.width = Math.max(2, part * 100) + '%'; el.querySelector('#oc').textContent = `${n} ${n === 1 ? 'item' : 'items'} found so far`; } return on; }); } catch {}
  if (!on) return; if (stack[stack.length - 1]?.el === el) close();
  if (!r) return toast(navigator.onLine ? 'That could not be read. Try a new recording.' : 'Connect to the internet once so the app can learn to read orders.');
  if (!r.rows.length) return toast('No order items found. Record the item list on the Walmart order page.');
  orderCheck(r, then);
}
// Nothing is saved until they have seen the list
function orderCheck({ rows, fast }, then) {
  const keep = rows.filter(x => !leftOut(x.name)), out = rows.length - keep.length;
  keep.forEach(x => { const k = knownPast(x.name); x.past = k.sure; x.like = k.maybe; x.on = !x.past && !x.like; });
  const fresh = keep.filter(x => x.on), like = keep.filter(x => x.like), had = keep.filter(x => x.past);
  const el = layer(`${bar('Check your order')}<div class="scroll" id="ol"></div><button class="btn go wide" id="os"></button>`, { full: true, label: 'Check your order' });
  const row = x => `<div class="item">${x.pic ? `<div class="pic sm"><img src="${esc(x.pic)}" alt=""></div>` : ''}<div class="tx">${esc(x.name)}<small>${[x.price ? usd(x.price) : '', x.past ? `saved as ${esc(full(pastP(x.past)))}` : x.like ? `looks like ${esc(full(pastP(x.like)))}` : ''].filter(Boolean).join(', ')}</small></div><button class="ck" data-o="${keep.indexOf(x)}" role="checkbox" aria-checked="${x.on}" aria-label="Add ${esc(x.name)}"><i>${ic('check')}</i></button></div>`;
  const note = [fast ? 'Part of the recording went by too fast, so some items may be missing. You can add another recording, and repeats are skipped.' : '', out ? `${out} ${out === 1 ? 'item was' : 'items were'} left out as personal care, medicine or alcohol.` : ''].filter(Boolean);
  el.querySelector('#ol').innerHTML = `<p class="dim">${keep.length} ${keep.length === 1 ? 'item' : 'items'} found. Ticked items get added to Reorder.</p>${note.map(t => `<p class="info">${t}</p>`).join('')}${fresh.length ? `<h3>New</h3>${fresh.map(row).join('')}` : ''}${like.length ? `<h3>May be in Reorder already</h3><p class="dim">Tick the ones that are different.</p>${like.map(row).join('')}` : ''}${had.length ? `<h3>Already in Reorder</h3>${had.map(row).join('')}` : ''}`;
  const ok = el.querySelector('#os'), count = () => { const n = keep.filter(x => x.on).length; ok.textContent = n ? `Add ${n} ${n === 1 ? 'item' : 'items'} to Reorder` : 'Done'; };
  el.querySelector('#ol').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; const x = keep[b.dataset.o]; x.on = !x.on; b.setAttribute('aria-checked', x.on); count(); };
  ok.onclick = () => {
    const past = S.past, info = { ...S.info }, prices = JSON.stringify(S.prices), add = [];
    keep.filter(x => x.on).forEach(x => {
      const b = splitBrand(x.name), k = pkey(b); if (past.concat(add).some(p => pkey(pastP(p)) === k)) return;
      const item = cap(kindOf(x.name) || 'Other'); add.push({ store: 'Walmart', group: /\bfrozen\b/i.test(x.name) ? 'Frozen' : deptOf(item), item, ...b, id: '', pic: '', img: '', found: true });
      if (x.pic && !S.info[k]) S.info[k] = { pic: x.pic }; if (x.price) setPrice(k, x.price, 'Walmart', true);
    });
    S.past = add.concat(past); learnPast(); flush(); close(); then?.();
    if (add.length) toast(`${add.length} ${add.length === 1 ? 'item' : 'items'} added to Reorder`, 'Undo', () => { S.past = past; S.info = info; S.prices = JSON.parse(prices); learnPast(); save(); then?.(); });
  };
  count();
}
async function loadPast(f, then) {
  let l; try {
    const d = JSON.parse(await f.text()); if (d.app !== 'OmegaNotes' || d.kind !== 'orders' || !Array.isArray(d.items)) throw 0;
    const t = x => String(x ?? '').trim().slice(0, 120);
    const shop = x => { const n = t(x.store) || t(d.store) || 'Walmart'; return low(n) === 'walmart' ? 'Walmart' : n; };
    l = d.items.map(x => ({ store: shop(x), group: t(x.group) || 'Other', item: t(x.item), brand: t(x.brand), name: t(x.name), id: t(x.id), pic: t(x.pic) })).filter(x => x.item && x.name && (x.store !== 'Walmart' || (/^\d{4,}$/.test(x.id) && /^[\w.-]+$/.test(x.pic))));
    if (!l.length) throw 0;
  } catch { return toast('That is not a past orders file.'); }
  const key = p => pastKey(p) + '|' + p.item, had = new Set(S.past.map(key)), add = l.filter(p => !had.has(key(p)) && had.add(key(p)));
  S.past = add.concat(S.past); learnPast(); autoPicks(); save(); then();
  toast(add.length ? `${new Set(add.map(pastKey)).size} past items loaded` : 'You already have all of these.');
}
// Opens on the stores bought from, then brands or kinds of item; tapping one opens just its items
function reorderList(by, val, back) {
  let q = '', grp = '', sel = null; // sel: while choosing several, each chosen item and how many of it
  const title = by ? val || 'No brand' : 'Reorder';
  const el = layer(`${bar(title)}<div id="rt"></div><div id="rs"></div><div class="scroll" id="rl"></div><button class="btn go wide" id="rd"></button>`, { full: true, label: by ? val || 'No brand' : 'Reorder', onclose: () => { back?.(); if (tab === 'groc') grocList(); } });
  const top = el.querySelector('#rt'), box = el.querySelector('#rl'), done = el.querySelector('#rd'), tools = el.querySelector('#rs'), head = el.querySelector('.bar h2');
  const all = () => { const seen = new Set(); return S.past.filter(p => (!by || (by === 'store' ? storeOf(p) : by === 'item' ? p.item : p.brand) === val) && !seen.has(pastKey(p)) && seen.add(pastKey(p))); };
  const groups = () => [...new Set(all().map(p => p.group))].sort();
  const onList = p => S.groc.find(g => !g.done && ((storeOf(p) === 'Walmart' && wmId(g) === p.id) || pkey(g) === pkey({ brand: p.brand, name: p.name })));
  const picker = t => `<label class="btn wide" style="margin-top:14px">${ic('file')}${t}<input type="file" class="pf0" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label>`;
  const end = p => { const g = onList(p), n = esc(full(p)), i = S.past.indexOf(p); if (sel) return choose(p, g, n, i); return g ? `<div class="step sm" style="margin:0"><button class="ib" data-r="-1" data-p="${i}" aria-label="${g.qty > 1 ? 'Fewer' : 'Remove'} ${n}">${ic(g.qty > 1 ? 'minus' : 'trash')}</button><b>${g.qty}</b><button class="ib" data-r="1" data-p="${i}" aria-label="More ${n}" ${g.qty > 98 ? 'disabled' : ''}>${ic('plus')}</button></div>` : `<button class="btn" data-r="1" data-p="${i}" aria-label="Add ${n}">Add</button>`; };
  const choose = (p, g, n, i) => { const c = sel.get(p), on = g ? `<small>${g.qty} on list</small>` : ''; return c ? `<div class="step sm" style="margin:0"><button class="ib" data-n="-1" data-p="${i}" aria-label="${c > 1 ? 'Fewer' : 'Unselect'} ${n}">${ic(c > 1 ? 'minus' : 'x')}</button><b>${c}</b><button class="ib" data-n="1" data-p="${i}" aria-label="More ${n}" ${c > 98 ? 'disabled' : ''}>${ic('plus')}</button></div>${on}` : `<button class="ck" data-n="1" data-p="${i}" role="checkbox" aria-checked="false" aria-label="Select ${n}"><i></i></button>${on}`; };
  const row = p => { const m = p.name.match(/^(.*), ([\d.]+ (?:oz|ct|lb))$/) || [0, p.name, '']; return `<div class="item past${sel?.has(p) ? ' on' : ''}" data-row="${S.past.indexOf(p)}">${picture({ brand: p.brand, name: p.name }).replace('class="pic ', 'class="pic sm ')}<div class="tx">${esc(m[1])}<small>${esc([p.brand, m[2], by !== 'store' && storeOf(p) !== 'Walmart' ? storeOf(p) : ''].filter(Boolean).join(', '))}</small></div><span data-end="${S.past.indexOf(p)}">${end(p)}</span></div>`; };
  const count = () => {
    head.textContent = sel ? `${sel.size} selected` : title; done.disabled = !!sel && !sel.size;
    if (sel) { const t = [...sel.values()].reduce((a, b) => a + b, 0); done.textContent = !sel.size ? 'Tap items to select them' : `Add ${sel.size} ${sel.size === 1 ? 'item' : 'items'}${t > sel.size ? ` (${t} total)` : ''} to list`; return; }
    const n = S.groc.filter(g => !g.done).length; done.textContent = n ? `Done, ${n} on your list` : 'Done';
  };
  // Choosing several: hold an item or tap Select. The phone's Back button leaves this first
  const refresh = () => { box.querySelectorAll('[data-row]').forEach(x => { const p = S.past[x.dataset.row]; x.classList.toggle('on', !!sel?.has(p)); x.querySelector('[data-end]').innerHTML = end(p); }); drawTools(); count(); };
  const start = p => {
    sel = new Map(p ? [[p, 1]] : []); $('#toast').hidden = true;
    stack.push({ el: document.createElement('i'), onclose: () => { sel = null; if (!by && !flat(q) && view() !== 'list') list(); else refresh(); } }); guard(); refresh();
  };
  const pick = (p, n) => { if (n > 0) sel.set(p, Math.min(99, n)); else sel.delete(p); if (!sel.size) return close(); refresh(); };
  const addSel = () => {
    const was = JSON.stringify(S.groc), n = sel.size;
    [...sel].reverse().forEach(([p, c]) => {
      const g = onList(p), w = !g && plainFor(p); bump(p.item);
      if (g) g.qty = Math.min(99, g.qty + c); else if (w) { const x = usePick(w, p); x.qty = Math.max(x.qty, c); } else addItem(pastP(p), c);
    });
    save(); close(); toast(`${n} ${n === 1 ? 'item' : 'items'} added`, 'Undo', () => { S.groc = JSON.parse(was); save(); if (el.isConnected) refresh(); if (tab === 'groc') grocList(); });
  };
  const view = () => ['item', 'list'].includes(S.set.past) ? S.set.past : 'brand';
  const SORTS = { name: 'Name, A to Z', za: 'Name, Z to A', brand: 'Brand', item: 'Kind of item', group: 'Department' };
  const order = () => SORTS[S.set.psort] ? S.set.psort : 'name';
  const rows = () => by || flat(q) || sel || view() === 'list';
  const drawTools = () => {
    tools.innerHTML = !S.past.length ? '' : (!by && !flat(q) && !sel ? sorter() : '') + (rows() ? `<div class="sortrow"><label>Sort<select class="field" id="ro">${Object.entries(SORTS).map(([k, t]) => `<option value="${k}"${k === order() ? ' selected' : ''}>${t}</option>`).join('')}</select></label>${sel ? '' : '<button class="btn" id="rm">Select</button>'}</div>` : '');
    const o = tools.querySelector('#ro'), m = tools.querySelector('#rm');
    if (o) o.onchange = () => { S.set.psort = o.value; save(); box.scrollTop = 0; list(); tools.querySelector('#ro').focus({ preventScroll: true }); };
    if (m) m.onclick = () => start();
  };
  // Rows in the chosen order. Brand, kind and department get headings
  const sorted = l => {
    const o = order(), nm = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' });
    if (o === 'name' || o === 'za') return [...l].sort((a, b) => o === 'za' ? nm(b, a) : nm(a, b)).map(row).join('');
    const m = new Map(); [...l].sort(nm).forEach(p => m.set(p[o], [...(m.get(p[o]) || []), p]));
    return [...m].sort(([a], [b]) => !a - !b || a.localeCompare(b)).map(([g, x]) => `<h3>${esc(g || 'No brand')}</h3>${x.map(row).join('')}`).join('');
  };
  // One tile per kind of item. A product filed under two kinds counts in both
  const kinds = () => {
    const m = new Map(); S.past.forEach(p => { if (!m.has(p.item)) m.set(p.item, new Map()); const k = m.get(p.item); if (!k.has(pastKey(p))) k.set(pastKey(p), p); });
    return `<div class="brands">${[...m].sort(([a], [b]) => a.localeCompare(b)).map(([n, k]) => { const u = [...k.values()].map(p => imgOf(p)).find(Boolean); return `<button data-by="item" data-v="${esc(n)}"><i class="lg">${u ? `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ic('bag')}</i><span>${esc(n)}<small>${k.size} ${k.size === 1 ? 'item' : 'items'}</small></span></button>`; }).join('')}</div>`;
  };
  const sorter = () => `<div class="seg" role="tablist" aria-label="Sort past orders">${[['brand', 'Brands'], ['item', 'Kinds'], ['list', 'Full list']].map(([k, t]) => `<button role="tab" aria-selected="${k === view()}" data-sort="${k}">${t}</button>`).join('')}</div>`;
  // One tile per store or brand, with how many different items came from it
  const tiles = (k, of) => {
    const m = new Map(); all().forEach(p => m.set(of(p), (m.get(of(p)) || 0) + 1));
    return `<div class="brands">${[...m].sort(([a], [b]) => !a - !b || a.localeCompare(b)).map(([n, c]) => `<button data-by="${k}" data-v="${esc(n)}">${n ? logo(n) : `<i class="lg">${ic('bag')}</i>`}<span>${esc(n || 'No brand')}<small>${c} ${c === 1 ? 'item' : 'items'}</small></span></button>`).join('')}</div>`;
  };
  const list = () => {
    const l = all().filter(p => (!grp || p.group === grp) && flat(q).split(' ').every(w => flat(`${p.brand} ${p.name} ${p.item} ${storeOf(p)}`).includes(w)));
    drawTools();
    box.innerHTML = !S.past.length ? `<div class="empty"><b>No past orders yet</b>Load your past orders file once. It stays on this phone.</div>${picker('Load past orders')}`
      : !rows() ? `${view() === 'item' ? '<h3>Kinds of items</h3>' + kinds() : `<h3>Stores</h3>${tiles('store', storeOf)}<h3>Brands</h3>${tiles('brand', p => p.brand)}`}${picker('Load another file')}`
      : l.length ? sorted(l) + (!by && !flat(q) && !sel ? picker('Load another file') : '') : '<div class="empty"><b>Nothing matches</b>Try another word.</div>';
    const f = box.querySelector('.pf0'); if (f) f.onchange = e => { const x = e.target.files[0]; e.target.value = ''; if (x) loadPast(x, draw); };
    count();
  };
  const draw = () => {
    const gs = groups();
    top.innerHTML = all().length ? `<input class="field" id="rq" type="search" placeholder="Search ${by ? esc(val || 'these items') : 'past orders'}" aria-label="Search past orders" autocomplete="off">${by && gs.length > 1 ? `<div class="chips">${['', ...gs].map(g => `<button class="chip" data-gr="${esc(g)}" aria-pressed="${g === grp}">${esc(g || 'All')}</button>`).join('')}</div>` : ''}` : '';
    if (!by) { top.insertAdjacentHTML('beforeend', `<button class="btn wide" style="margin-top:10px" id="ro2">${ic('plus')}Add a Walmart order</button>`); top.querySelector('#ro2').onclick = () => orderPick(() => { if (el.isConnected) draw(); }); }
    const i = top.querySelector('#rq'); if (i) { i.value = q; i.oninput = () => { q = i.value; box.scrollTop = 0; list(); }; }
    list();
  };
  // Done goes all the way back to the grocery list; the arrow goes back one screen
  done.onclick = () => { if (sel) return addSel(); $('#toast').hidden = true; close(); if (by) close(); };
  tools.onclick = e => { const o = e.target.closest('[data-sort]'); if (!o) return; S.set.past = o.dataset.sort; save(); box.scrollTop = 0; list(); tools.querySelector('[data-sort][aria-selected=true]').focus({ preventScroll: true }); };
  let hold = null, held = false;
  const drop = () => { clearTimeout(hold?.t); hold = null; };
  box.addEventListener('pointerdown', e => {
    drop(); held = false; const x = e.target.closest('[data-row]'); if (!x || sel) return;
    hold = { x: e.clientX, y: e.clientY, t: setTimeout(() => { hold = null; held = true; navigator.vibrate?.(25); start(S.past[x.dataset.row]); }, 450) };
  });
  box.addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12) drop(); });
  ['pointerup', 'pointercancel', 'pointerleave', 'scroll'].forEach(t => box.addEventListener(t, drop));
  box.addEventListener('contextmenu', e => { if (e.target.closest('[data-row]')) e.preventDefault(); });
  top.onclick = e => { const b = e.target.closest('[data-gr]'); if (!b) return; grp = b.dataset.gr; top.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); box.scrollTop = 0; list(); };
  box.addEventListener('click', e => {
    if (held) { held = false; return; } // letting go after a hold is not a tap
    if (sel) {
      const n = e.target.closest('[data-n]'), x = e.target.closest('[data-row]'); if (!x) return;
      const p = S.past[x.dataset.row], c = sel.get(p) || 0; pick(p, n ? c + +n.dataset.n : c ? 0 : 1);
      return n && box.querySelector(`[data-n="${n.dataset.n}"][data-p="${x.dataset.row}"]`)?.focus({ preventScroll: true });
    }
    const t = e.target.closest('[data-by]'); if (t) return reorderList(t.dataset.by, t.dataset.v, count);
    const b = e.target.closest('[data-r]'); if (!b) return;
    const p = S.past[b.dataset.p], g = onList(p), d = +b.dataset.r; $('#toast').hidden = true;
    if (!g) {
      const w = plainFor(p); bump(p.item);
      if (w) { const n = w.name; usePick(w, p); toast(`Linked to "${n}" on your list`); }
      else { addItem(pastP(p)); $('#toast').hidden = true; }
    }
    else if (g.qty + d < 1 && g.ask) { toast(`"${g.ask}" is still on your list`); dropPick(g); }
    else if (g.qty + d < 1) S.groc.splice(S.groc.indexOf(g), 1);
    else g.qty = Math.min(99, g.qty + d);
    save(); count();
    const s = box.querySelector(`[data-end="${b.dataset.p}"]`); s.innerHTML = end(p); s.querySelector(`[data-r="${d}"]`)?.focus({ preventScroll: true });
  });
  draw();
}
/* Walmart: one link can fill the cart once each item has its Walmart item number */
const wmNum = t => (String(t).match(/walmart\.com\/ip\/(?:[^/?#\s]+\/)?(\d{4,})/i) || String(t).trim().match(/^(\d{4,})$/) || [])[1];
const wmStart = p => !p.code && WALMART[pkey(p)];
const wmId = p => S.wm[pkey(p)] || (wmStart(p) || [])[0];
// A checked item is in the cart, on both the grocery list and the pickup page
const uncheck = a => { a.forEach(g => { g.done = false; }); };
const cartUrl = a => 'https://affil.walmart.com/cart/addToCart?items=' + a.map(g => `${wmId(g)}%7C${g.qty}`).join(',');
let wmDraw = null;
function walmartList() {
  const el = layer(`${bar('Walmart pickup')}<div class="scroll" id="wl"></div>`, { full: true, label: 'Walmart pickup', onclose: () => { wmDraw = null; } });
  const box = el.querySelector('#wl'); let learned = [];
  // What the order did to Reorder
  const learnNote = l => { const t = learned.length ? `${learned.length} new ${learned.length === 1 ? 'item' : 'items'} added to Reorder.` : l.length && l.every(g => inPast(g)) ? 'All of these are in Reorder.' : ''; return t ? `<p class="dim" id="ln">${esc(t)}</p>` : ''; };
  const row = (g, end) => `<div class="item ${g.done ? 'done' : ''}">${ckb(g.done, 'gck', g.id, full(g) + ' is in my Walmart cart')}${thumb(g)}<div class="tx"><button data-act="wmatch" data-id="${g.id}" style="width:100%">${esc(full(g))}<small>${[g.done ? `Quantity ${g.qty}` : '', wmId(g) ? esc(infoOf(g).title || (wmStart(g) || [])[1] || '') : ''].filter(Boolean).join(', ')}</small>${pickNote(g)}</button>${g.done ? '' : stepper(g)}</div>${end}</div>`;
  wmDraw = () => {
    const a = S.groc, sent = a.filter(g => g.done), ready = a.filter(g => !g.done && wmId(g)), need = a.filter(g => !g.done && !wmId(g)), sug = ready.filter(g => g.auto).length;
    box.innerHTML = `${sug ? `<div class="pickbox" style="margin:0 0 14px"><b>${sug} suggested ${sug === 1 ? 'pick' : 'picks'} to check</b><span class="dim">Tap one below to keep it or change it before you order.</span></div>` : ''}${ready.length ? `<a class="btn go wide" id="cart" target="_blank" rel="noopener" href="${cartUrl(ready)}">${ic('cart')}Fill my Walmart cart (${ready.length})</a><p class="dim" style="margin:8px 0 0">Walmart opens with these in your cart. Choose Pickup and a time there.</p>` : ''}
      ${need.length ? `<h3>Not matched yet</h3>${need.map(g => row(g, `<a class="btn" target="_blank" rel="noopener" data-find="${g.id}" href="${wmUrl(g)}">Find</a>`)).join('')}
        <p class="dim">You only match an item once. Claude can match them all, or tap Find, share the product from Walmart to OmegaNotes, and it's saved. You can also tap an item to paste its link.</p>
        <button class="btn wide" data-act="checkprices" data-id="pickup">Match with Claude</button>` : ''}
      ${ready.length ? `<h3>Ready</h3>${ready.map(g => row(g, `<span style="color:var(--acct)">${ic('check')}</span>`)).join('')}` : ''}
      ${sent.length ? `<h3>In my cart</h3>${learnNote(sent)}${sent.map(g => row(g, '')).join('')}<button class="btn wide" style="margin-top:14px" id="again">Start over</button>` : ''}
      ${a.length ? '' : '<div class="empty"><b>Nothing to order</b>Add items to your grocery list first.</div>'}`;
    const c = box.querySelector('#cart'); if (c) c.onclick = () => { learned = learnOrder([...ready, ...sent]); flush(); setTimeout(() => { ready.forEach(g => { g.done = true; }); save(); wmDraw?.(); grocList(); }, 400); };
    const x = box.querySelector('#again'); if (x) x.onclick = () => { uncheck(sent); save(); wmDraw(); grocList(); };
  };
  wmDraw();
  box.addEventListener('click', e => {
    const f = e.target.closest('[data-find]');
    if (f) leftFor(S.groc.find(x => x.id === f.dataset.find));
  });
}
function wmMatch(id) {
  const g = S.groc.find(x => x.id === id), k = pkey(g), has = wmId(g); if (g.auto && !g.done) return openProd(g, g);
  const el = layer(`<h2>${esc(full(g))}</h2><p class="dim">${has ? 'This item is matched. Paste a different Walmart product link to change it.' : 'Paste the Walmart product link for this item.'}</p><form><input class="field" id="wi" aria-label="Walmart product link" placeholder="Walmart product link" autocomplete="off"><div class="row" style="margin-top:12px">${has ? `<a class="btn" target="_blank" rel="noopener" href="https://www.walmart.com/ip/${has}">See product</a>` : '<button type="button" class="btn" data-act="close">Cancel</button>'}<button class="btn go">Save match</button></div></form>`, { label: 'Walmart match' });
  el.querySelector('form').onsubmit = e => { e.preventDefault(); const v = el.querySelector('#wi').value, n = wmNum(v); if (!n) return toast('That link has no Walmart item number. Open the product page and copy its link.'); close(); setMatch(g, n, v); };
}
const notName = t => /^(take a look|check (this|it) out|check out this|look at this|look what i found)|\bitem (from|at|on) walmart\b/i.test(String(t).trim());
// The product's name, from its link or from the text Walmart shares with it
function wmName(t) {
  const m = String(t).match(/walmart\.com\/ip\/([^/?#\s]+)\/\d/i); if (m) { try { return decodeURIComponent(m[1]).replace(/-/g, ' ').trim(); } catch {} }
  if (notName(t)) return '';
  return String(t).replace(/https?:\S+/g, ' ').replace(/^\s*(check out|look at)( this)?[:\s]*/i, '').replace(/\s+/g, ' ').trim().slice(0, 120);
}
function setMatch(g, n, text) {
  const k = pkey(g), old = wmId(g); S.wm[k] = n; g.done = false;
  if (old && old !== n) delete S.info[k];
  const t = wmName(text); if (t && !/^\d+$/.test(t) && !notName(t)) setInfo(g, { title: cap(t) });
  save(); wmDraw?.(); grocList(); matchSheet(g);
}
function matchSheet(g) {
  const el = layer('<div id="ms"></div>', { label: 'Matched', onclose: () => { wmDraw?.(); grocList(); } });
  const draw = v => {
    el.querySelector('#ms').innerHTML = `<h2>Matched ${esc(full(g))}</h2><div class="row" style="flex-wrap:nowrap;margin:14px 0">${picture(g)}<div style="flex:1">${esc(infoOf(g).title || 'Walmart item ' + wmId(g))}</div></div><div class="row">${picBtn(imgOf(g) ? 'Change picture' : 'Add picture')}</div>${imgOf(g) ? '' : '<p class="dim" style="margin:8px 0 0">A screenshot from Walmart works. You can crop it.</p>'}<form style="margin-top:14px"><label class="l">Walmart price<input class="field" id="mp" inputmode="decimal" placeholder="0.00" autocomplete="off"></label><button class="btn go wide" style="margin-top:14px">Done</button></form>`;
    const i = el.querySelector('#mp'); i.value = v ?? (last(g) ? last(g).price.toFixed(2) : '');
    onPic(el, g, () => draw(i.value));
    el.querySelector('form').onsubmit = e => { e.preventDefault(); const t = i.value.replace(/[$,\s]/g, ''), p = +t; if (t && !(p > 0 && p < 1e5)) return toast('Enter a price, like 1.52'); if (t) setPrice(pkey(g), p, 'Walmart', true); close(); };
  };
  draw();
}
// Walmart > Share > OmegaNotes lands here
function sharedIn() {
  const q = new URLSearchParams(location.search), t = [q.get('url'), q.get('text'), q.get('title')].filter(Boolean).join(' '); if (!t) return;
  history.replaceState(history.state, '', location.pathname);
  const n = wmNum(t), g = S.groc.find(x => !x.done && pkey(x) === S.finding);
  tab = 'groc'; render(); walmartList();
  if (n && g) {
    S.finding = '';
    // A different product than the pick takes its place, and the pick keeps its own Walmart match
    if (g.ask && wmId(g) !== n) { const name = wmName(t); if (name) Object.assign(g, { name: cap(name), brand: '', code: '', size: '', img: '', auto: false }); else dropPick(g); }
    setMatch(g, n, t);
  }
  else toast(n ? 'Tap Find on an item first, then share the product.' : 'That link has no item number. Copy the link from the product page in your browser instead.');
}
function setPrice(k, price, store, once) { const v = Math.round(price * 100) / 100, a = (S.prices[k] ||= []); if (a[0]?.price === v && a[0].store === store) a[0].at = Date.now(); else a.unshift({ price: v, store, at: Date.now() }); S.prices[k].length = Math.min(S.prices[k].length, 30); if (!once) S.set.store = store; save(); }
// Items still to get whose price is missing or more than 7 days old
const needsPrice = g => !g.done && (!last(g) || Date.now() - last(g).at > 7 * DAY);
const pricePrompt = a => `Please look up current prices for my grocery list. Find the best matching Walmart product for each item. If a line has a Walmart item number in brackets, check that exact product.

Reply with only one line per item, in this format:
item name | price | store | Walmart item number | picture link

- Keep my item names exactly, but leave out the brackets.
- The Walmart item number is the long number at the end of the product link.
- The picture link is the product photo address that starts with https://i5.walmartimages.com/ (leave it out if you can't see it).
- If Walmart doesn't have an item, use another US store and leave the item number out.
- If you can't find a real current price, write "not found" instead of guessing.

My list:
${a.map(g => full(g) + (wmId(g) ? ` [Walmart item ${wmId(g)}]` : '')).join('\n')}`;
function checkPrices(from) {
  const open = S.groc.filter(g => !g.done), need = open.filter(g => needsPrice(g) || (from === 'pickup' && !wmId(g)));
  const el = layer(`${bar('Check Prices')}<div class="scroll"><div id="cpq"></div><h3>2. Paste Claude's answer</h3><textarea class="field" id="pt" rows="4" aria-label="Claude's answer" placeholder="Paste the whole answer here"></textarea><p id="pm" class="dim" style="margin:8px 0 0">Nothing pasted yet.</p></div><button class="btn go wide" id="ok" disabled style="margin-top:10px">Save prices</button>`, { full: true, label: 'Check Prices' });
  const show = a => {
    el.querySelector('#cpq').innerHTML = a.length ? `<h3 style="margin-top:6px">1. Copy this into a Claude chat</h3><p class="dim" style="margin:0 0 8px">${a.length} ${a.length === 1 ? 'item' : 'items'}${a.length < open.length ? `. The other ${open.length - a.length} ${open.length - a.length === 1 ? 'was' : 'were'} checked in the last 7 days.` : ' to check'}</p><textarea class="field" id="pq" rows="9" readonly aria-label="Prompt for Claude" style="font-size:15px"></textarea><button class="btn go wide" id="pcopy" style="margin-top:10px">${ic('copy')}Copy prompt</button>`
      : `<p class="info">Every price was checked in the last 7 days.</p>`;
    if (a.length < open.length) { const b = document.createElement('button'); b.className = 'btn wide'; b.style.marginTop = '10px'; b.textContent = `Check all ${open.length} anyway`; b.onclick = () => show(open); el.querySelector('#cpq').append(b); }
    if (a.length) { el.querySelector('#pq').value = pricePrompt(a); el.querySelector('#pcopy').onclick = () => copy(pricePrompt(a), 'Copied. Paste it into a Claude chat.'); }
  };
  show(need);
  const t = el.querySelector('#pt'), ok = el.querySelector('#ok'), norm = s => low(s).replace(/[^a-z0-9]+/g, ' ').trim(); let found = [];
  t.oninput = () => {
    found = []; const miss = [];
    t.value.split('\n').forEach(l => {
      const c = l.replace(/^\s*\|/, '').split('|').map(x => x.trim()); if (c.length < 2 || !c[0] || /^[-: ]+$/.test(c[0]) || norm(c[0]) === 'item name') return;
      const g = S.groc.find(g => norm(full(g)) === norm(c[0].replace(/\[.*?\]/g, ''))), pm = c[1].match(/^\$?\s*(\d+(?:\.\d{1,2})?)$/), id = wmNum(c[3] || '');
      if (!g) miss.push(c[0]); else if ((pm && +pm[1] > 0) || id) found.push([pkey(g), pm ? +pm[1] : 0, c[2] && !/not found/i.test(c[2]) ? c[2] : 'Walmart', id, okImg(c[4] || ''), g]);
    });
    el.querySelector('#pm').textContent = `${found.length} ${found.length === 1 ? 'item' : 'items'} matched to your list, ${found.filter(f => f[3]).length} ready for your Walmart cart.${miss.length ? ' Not on your list: ' + miss.join(', ') + '.' : ''}`;
    ok.disabled = !found.length;
  };
  ok.onclick = () => { found.forEach(([k, v, st, id, img, g]) => { if (v) setPrice(k, v, st, true); if (id) { if (S.wm[k] && S.wm[k] !== id) delete S.info[k]; S.wm[k] = id; } if (img) setInfo(g, { img }); }); save(); close(); grocList(); wmDraw?.(); toast(`${found.length} ${found.length === 1 ? 'item' : 'items'} saved`); };
}

/* To-do lists */
function viewTodo() {
  $('#main').innerHTML = (S.lists.map(l => {
    const d = l.items.filter(i => i.done).length, n = l.items.length;
    return `<button class="note" data-act="list" data-id="${l.id}"><b>${esc(l.name)}</b><span class="dim">${n ? `${d} of ${n} done` : 'No tasks'}</span>${n ? `<div class="prog"><i style="width:${d / n * 100}%"></i></div>` : ''}</button>`;
  }).join('') || '<div class="empty"><b>No lists yet</b>Make as many as you want and name them anything.</div>') + `<button class="fab" data-act="newlist">${ic('plus')}New list</button>`;
}
function openTodo(id) {
  openList = S.lists.find(l => l.id === id); if (!openList) return;
  const el = layer(`${bar('', `<button class="ib" data-act="renlist" aria-label="Rename list">${ic('edit')}</button><button class="ib" data-act="dellist" aria-label="Delete list">${ic('trash')}</button>`)}<form id="tf" class="row" style="flex-wrap:nowrap;margin-bottom:8px"><input class="field" id="ti" placeholder="Add a task" aria-label="Add a task" autocomplete="off" enterkeyhint="done"><button class="ib" style="background:var(--acc);color:var(--on)" aria-label="Add task">${ic('plus')}</button></form><div class="scroll" id="tl"></div><div class="row" id="tb" style="padding-top:10px"></div>`, { full: true, label: 'To-do list', onclose() { openList = null; if (tab === 'todo') viewTodo(); } });
  el.querySelector('#tf').onsubmit = e => { e.preventDefault(); const i = el.querySelector('#ti'), v = i.value.trim(); if (!v) return; openList.items.push({ id: uid(), text: v, done: false }); i.value = ''; save(); drawTodo(); el.querySelector('#tl').scrollTop = 1e6; };
  el.querySelector('h2').id = 'tn'; drawTodo();
}
function drawTodo() {
  const l = openList; if (!l) return;
  $('#tn').textContent = l.name;
  const a = l.items.filter(i => !i.done), d = l.items.filter(i => i.done);
  const row = i => `<div class="item ${i.done ? 'done' : ''}">${ckb(i.done, 'tck', i.id, i.text)}<button class="tx" data-act="tedit" data-id="${i.id}">${esc(i.text)}</button><button class="ib" data-act="tedit" data-id="${i.id}" aria-label="Edit ${esc(i.text)}">${ic('edit')}</button><button class="ib" data-act="tdel" data-id="${i.id}" aria-label="Delete ${esc(i.text)}">${ic('x')}</button>${taskTags(i)}</div>`;
  $('#tl').innerHTML = a.map(row).join('') + (d.length ? `<h3>Completed</h3>${d.map(row).join('')}` : '') || '<div class="empty"><b>Nothing here yet</b>Add your first task above.</div>';
  $('#tb').innerHTML = `<button class="btn" data-act="tclear" ${d.length ? '' : 'disabled'}>Clear completed</button><button class="btn" data-act="trestore" ${l.cleared.length ? '' : 'disabled'}>Restore completed</button>`;
}
// Details on a task: day (2026-12-31), from and to (18:00), person, phone, place, and pin [lat, lng]
const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clock = t => { const [h, m] = t.split(':').map(Number); return [`${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}`, h < 12 ? 'AM' : 'PM']; };
function taskWhen(i) {
  if (!i.day) return '';
  const n = new Date(), d = new Date(i.day + 'T12:00'), next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const day = i.day === dayOf(n) ? 'Today' : i.day === dayOf(next) ? 'Tomorrow' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', ...(d.getFullYear() !== n.getFullYear() && { year: 'numeric' }) });
  if (!i.from) return day;
  const a = clock(i.from), b = i.to && clock(i.to);
  return `${day}, ${b ? `${a[0]}${a[1] === b[1] ? '' : ' ' + a[1]} to ${b.join(' ')}` : a.join(' ')}`;
}
const niceTel = t => { const d = t.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : t; };
/* Alarms: the phone's OmegaNotes helper does the ringing. It gets the whole list each time something changes */
const ALARMS = [['', 'No alarm'], [0, 'When it starts'], [10, '10 minutes before'], [30, '30 minutes before'], [60, '1 hour before'], [1440, '1 day before']];
const alarmAt = i => i.alarm === undefined || !i.day || !i.from ? 0 : +new Date(`${i.day}T${i.from}`) - i.alarm * 6e4;
const alarmText = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
async function sendAlarms(again) {
  const l = S.lists.flatMap(l => l.items).filter(i => !i.done && alarmAt(i)).map(i => ({ id: i.id, text: i.text, sub: [taskWhen(i).replace(/^(Today|Tomorrow), /, ''), i.place].filter(Boolean).join(', '), at: alarmAt(i) }));
  const key = JSON.stringify(l.map(({ sub, ...x }) => x)); if (PREVIEW || (!again && key === (S.alarms || '[]'))) return;
  S.alarms = key; await flush();
  // Without the helper, Chrome opens the fallback address, which explains how to get it
  location.href = `intent://set?d=${encodeURIComponent(JSON.stringify(l))}#Intent;scheme=omeganotes-alarm;package=com.omeganotes.alarms;S.browser_fallback_url=${encodeURIComponent(new URL('./?helper=1', location.href))};end`;
}
function getHelper() {
  S.alarms = ''; save();
  const el = layer(`<h2>Get the alarm helper</h2><p>Alarms need a small app on your phone, so they can ring while OmegaNotes is closed. Your to-do is saved.</p><a class="btn go wide" href="omeganotes-alarms.apk" download>1. Download the helper</a><p class="dim">Open the download and install it. If your phone blocks it, turn off Auto Blocker in Settings, Security and privacy, then turn it back on after.</p><button class="btn wide" id="hs">2. It's installed, set my alarms</button>`, { label: 'Get the alarm helper' });
  el.querySelector('#hs').onclick = () => { close(); sendAlarms(true); };
}
// Done was tapped on an alarm: id.time pairs. Each one counts once, so a to-do they bring back stays
function alarmsDone(q) {
  const had = S.rang || [], names = [];
  q.split(',').forEach(k => {
    const [id, at] = k.split('.'); if (!id || had.includes(k)) return; had.push(k);
    const l = S.lists.find(l => l.items.some(i => i.id === id)), i = l?.items.find(i => i.id === id); if (!i || alarmAt(i) !== +at) return;
    l.items = l.items.filter(x => x !== i); const { done, ...rest } = i; l.cleared.unshift({ ...rest, at: Date.now() }); names.push(i.text);
  });
  S.rang = had.slice(-50); save();
  if (names.length) { if (tab === 'todo') viewTodo(); toast(names.length > 1 ? `${names.length} to-dos done and cleared` : `"${names[0]}" done and cleared`); }
}
function taskTags(i) {
  const w = taskWhen(i), who = [i.person, i.phone && niceTel(i.phone)].filter(Boolean).join(', '), t = [];
  if (w) t.push(`<span class="tag">${ic('clock')}${esc(w)}</span>`);
  if (alarmAt(i) && !i.done) t.push(`<span class="tag">${ic('bell')}Alarm ${esc(alarmText(alarmAt(i)))}${i.alarm === 1440 ? ' the day before' : ''}</span>`);
  if (who) t.push(i.phone ? `<a class="tag" href="tel:${esc(i.phone.replace(/[^\d+*#,;]/g, ''))}" aria-label="Call ${esc(who)}">${ic('phone')}${esc(who)}</a>` : `<span class="tag">${ic('person')}${esc(who)}</span>`);
  if (i.place || i.pin) t.push(`<a class="tag" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(i.pin ? i.pin.join(',') : i.place)}" aria-label="Open ${esc(i.place || 'pinned place')} in Google Maps">${ic('map')}${esc(i.place || 'Pinned place')}</a>`);
  return t.length ? `<div class="tags">${t.join('')}</div>` : '';
}
function editTask(id) {
  const i = openList.items.find(x => x.id === id); let pin = i.pin;
  const el = layer(`${bar('Edit task')}<form id="ef" class="scroll"><label class="l">Task<input class="field" id="ex" maxlength="80" autocomplete="off" required></label>
    <h3>When</h3><label class="l">Day<input class="field" id="ed" type="date"></label><div class="two"><label class="l">Starts<input class="field" id="e1" type="time"></label><label class="l">Ends (optional)<input class="field" id="e2" type="time"></label></div><label class="l">Alarm<select class="field" id="ea">${ALARMS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
    <h3>Who</h3><label class="l">Person<input class="field" id="ep" maxlength="60" autocomplete="off"></label><label class="l">Phone number<input class="field" id="en" type="tel" maxlength="30" autocomplete="off"></label>${navigator.contacts?.select ? `<button type="button" class="btn wide" id="ec">${ic('person')}Choose from my contacts</button>` : ''}
    <h3>Where</h3><label class="l">Place or address<input class="field" id="ew" maxlength="120" autocomplete="off"></label><div class="row"><button type="button" class="btn" id="eh">${ic('here')}My location</button><button type="button" class="btn" id="em">${ic('map')}Set pin on map</button></div><div id="eq"></div></form>
    <button class="btn go wide" form="ef" style="margin-top:10px">Save</button>`, { full: true, label: 'Edit task' });
  const f = s => el.querySelector(s), pinned = () => {
    f('#eq').innerHTML = pin ? `<div class="pr"><span class="dim">A map pin is set. Tapping the place opens the pin.</span><button type="button" class="btn">Remove pin</button></div>` : '';
    if (pin) f('#eq button').onclick = () => { pin = null; pinned(); };
  };
  const at = (p, name) => { if (!el.isConnected) return; pin = p; if (!f('#ew').value.trim() || name) f('#ew').value = name || 'My location'; pinned(); };
  [['#ex', i.text], ['#ed', i.day], ['#e1', i.from], ['#e2', i.to], ['#ep', i.person], ['#en', i.phone], ['#ew', i.place]].forEach(([k, v]) => { f(k).value = v || ''; });
  f('#ea').value = i.alarm ?? ''; pinned();
  // A time with no day means today
  f('#e1').onchange = () => { if (f('#e1').value && !f('#ed').value) f('#ed').value = dayOf(); };
  f('#eh').onclick = async () => { if (PREVIEW) return toast('Your location works once the app is on GitHub.'); toast('Finding your location'); try { at(await locate(), pin ? 'My location' : ''); $('#toast').hidden = true; } catch { toast('Location is off. Allow location for this app, then try again.'); } };
  f('#em').onclick = () => pickOnMap(at, f('#ew').value.trim(), pin);
  if (f('#ec')) f('#ec').onclick = async () => {
    try { const [c] = await navigator.contacts.select(['name', 'tel']); if (!c) return; f('#ep').value = c.name?.[0] || ''; f('#en').value = c.tel?.[0] || ''; }
    catch { toast('Your contacts could not be opened. You can type the name and number.'); }
  };
  f('#ef').onsubmit = e => {
    e.preventDefault(); const v = k => f(k).value.trim(), from = v('#e1'), to = v('#e2'); if (!v('#ex')) return;
    if (to && !from) return toast('Add a start time too.');
    const alarm = v('#ea') === '' ? undefined : +v('#ea'), day = v('#ed') || dayOf(), at = alarmAt({ alarm, day, from });
    if (alarm !== undefined && !from) return toast('Pick a start time for the alarm.');
    if (at && at !== alarmAt(i) && at <= Date.now()) return toast('That alarm time has already passed.');
    Object.assign(i, { text: v('#ex'), day: v('#ed') || (from ? dayOf() : ''), from, to: to === from ? '' : to, person: v('#ep'), phone: v('#en'), place: v('#ew'), pin, alarm }); if (alarm === undefined) delete i.alarm;
    for (const k of ['day', 'from', 'to', 'person', 'phone', 'place', 'pin']) if (!i[k]) delete i[k];
    save(); close(); drawTodo(); if (at) toast(`Alarm set for ${when(at) === alarmText(at) ? '' : when(at) + ', '}${alarmText(at)}`); sendAlarms();
  };
}
function restore() {
  const l = openList, mid = new Date(); mid.setHours(0, 0, 0, 0);
  const R = [['Today', +mid], ['Last 7 days', Date.now() - 7 * DAY], ['Last 30 days', Date.now() - 30 * DAY], ['Everything', 0]]; let r = 0, back = false;
  const since = i => l.cleared.filter(c => c.at >= R[i][1]);
  while (r < 3 && !since(r).length) r++;
  const el = layer('<div id="rs"></div>', { label: 'Restore completed' });
  const draw = () => {
    const h = since(r);
    el.querySelector('#rs').innerHTML = `<h2>Restore completed</h2><p class="dim" style="margin:6px 0 0">Bring back tasks you cleared in this time frame:</p><div class="chips" style="flex-wrap:wrap">${R.map((x, i) => `<button class="chip" data-r="${i}" aria-pressed="${i === r}">${x[0]} (${since(i).length})</button>`).join('')}</div>
      <div style="max-height:26dvh;overflow:auto;margin:10px 0">${h.map(c => `<div class="pr"><span>${esc(c.text)}</span><span class="dim" style="flex:none">${when(c.at)}</span></div>`).join('') || '<p class="dim">No tasks cleared in this time.</p>'}</div>
      <p class="dim" style="margin:0">Bring them back as:</p><div class="chips"><button class="chip" data-b="0" aria-pressed="${!back}">Still to do</button><button class="chip" data-b="1" aria-pressed="${back}">Completed</button></div>
      <div class="row" style="margin-top:14px"><button class="btn" data-act="close">Cancel</button><button class="btn go" id="ok" ${h.length ? '' : 'disabled'}>Restore ${h.length}</button></div>`;
  };
  draw();
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.r) { r = +b.dataset.r; draw(); } else if (b.dataset.b) { back = b.dataset.b === '1'; draw(); }
    else if (b.id === 'ok') { const h = since(r); l.cleared = l.cleared.filter(c => !h.includes(c)); l.items.push(...h.map(({ at, ...c }) => ({ ...c, done: back }))); save(); close(); drawTodo(); toast(`${h.length} ${h.length === 1 ? 'task' : 'tasks'} restored`); sendAlarms(); }
  });
}

/* Settings */
function settings() {
  const el = layer(`${bar('Settings')}<div class="scroll" id="st"></div>`, { full: true, label: 'Settings', onclose: render });
  drawSet(el);
}
function drawSet() {
  const box = $('#st'); if (!box) return; const s = S.set, lock = s.lock;
  box.innerHTML = `<h3>Themes</h3><div class="themes">${[...THEMES.map(t => t[0]), 'Custom'].map((n, i) => { const [b, a] = colors(i); return `<button class="th" data-act="theme" data-id="${i}" aria-pressed="${s.theme === i}" style="background:${b};color:${best(b)}"><i style="background:${a}"></i>${n}</button>`; }).join('')}</div>
    <h3>Appearance</h3><div class="chips">${[['dark', 'Dark'], ['light', 'Light'], ['auto', 'Match phone']].map(([k, n]) => `<button class="chip" data-act="mode" data-id="${k}" aria-pressed="${s.mode === k}">${n}</button>`).join('')}</div>${s.theme === 9 ? '<p class="dim">Your custom theme uses the exact colors you picked in every mode.</p>' : ''}
    ${folderOk ? `<h3>Screenshots</h3><button class="set" role="switch" aria-checked="${!!s.shots}" data-act="shots"><span>Pick up my Walmart screenshots<small>Come back to the app after a screenshot, and the price and picture are saved</small></span><span class="sw" style="flex:none"><i></i></span></button>` : ''}
    <h3>Security</h3><button class="set" role="switch" aria-checked="${!!lock}" data-act="lock"><span>Fingerprint lock<small>Ask for your fingerprint to open the app</small></span><span class="sw" style="flex:none"><i></i></span></button>
    ${lock ? `<p class="dim" style="margin:10px 0 0">Lock after leaving the app for:</p><div class="chips">${[[0, 'Right away'], [1, '1 minute'], [5, '5 minutes']].map(([m, n]) => `<button class="chip" data-act="lockmin" data-id="${m}" aria-pressed="${lock.min === m}">${n}</button>`).join('')}</div>` : ''}
    <h3>Backup</h3><p class="dim" style="margin:0 0 10px">Saves your notes, pictures, files, lists and prices in one file. Anyone with the file can read it.</p><div class="row"><button class="btn" data-act="backup">Back up</button><label class="btn">Restore<input type="file" id="rf" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label></div><p class="dim">${s.backed ? 'Last backup: ' + when(s.backed) : 'You have not made a backup yet.'}</p>`;
  $('#rf').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) restoreBackup(f); };
}
/* custom colors: a hue and saturation wheel plus a brightness slider */
const hsv = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return hex([f(5), f(3), f(1)]); };
const toHsv = c => { const [r, g, b] = rgb(c).map(v => v / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); const h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, M ? d / M : 0, M]; };
function custom() {
  S.set.theme = 9; let which = 'bg', c = toHsv(S.set.custom.bg);
  const el = layer(`${bar('Custom colors')}<div class="scroll"><div class="chips" style="flex-wrap:wrap"><button class="chip" data-w="bg">Background</button><button class="chip" data-w="acc">Buttons and highlights</button></div><canvas id="wheel" width="540" height="540" role="img" aria-label="Color wheel"></canvas><label class="l">Brightness<input type="range" id="br" min="0" max="100"></label><label class="l">Color code<input class="field" id="hx" maxlength="7" autocomplete="off" spellcheck="false"></label><p class="dim">Text adjusts by itself so it stays readable.</p></div><button class="btn go wide" data-act="close">Use these colors</button>`, { full: true, label: 'Custom colors', onclose: drawSet });
  const f = s => el.querySelector(s), cv = f('#wheel'), g = cv.getContext('2d'), R = 270, base = document.createElement('canvas'); base.width = base.height = 540;
  { const b = base.getContext('2d'), im = b.createImageData(540, 540); for (let y = 0; y < 540; y++) for (let x = 0; x < 540; x++) { const dx = x - R, dy = y - R, d = Math.hypot(dx, dy) / R; if (d > 1) continue; const o = (y * 540 + x) * 4, q = rgb(hsv((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, d, 1)); im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255; } b.putImageData(im, 0, 0); }
  const draw = (typed) => {
    const h = typed || hsv(...c); S.set.custom[which] = h; paint(); save();
    g.clearRect(0, 0, 540, 540); g.drawImage(base, 0, 0);
    const a = c[0] * Math.PI / 180, r = c[1] * (R - 26), x = R + Math.cos(a) * r, y = R + Math.sin(a) * r;
    g.beginPath(); g.arc(x, y, 22, 0, 7); g.fillStyle = h; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#000'; g.stroke();
    f('#br').value = c[2] * 100; if (!typed) f('#hx').value = h;
    el.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === which));
  };
  const pick = e => { const b = cv.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2; c[0] = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360; c[1] = Math.min(1, Math.hypot(dx, dy) / (b.width / 2 * (R - 26) / R)); if (c[2] < .05) c[2] = .6; draw(); };
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch {} pick(e); }; cv.onpointermove = e => { if (e.buttons) pick(e); };
  f('#br').oninput = e => { c[2] = e.target.value / 100; draw(); };
  f('#hx').oninput = e => { let v = e.target.value.trim(); if (v[0] !== '#') v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) { v = v.toLowerCase(); c = toHsv(v); draw(v); } };
  el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { which = b.dataset.w; c = toHsv(S.set.custom[which]); draw(); });
  draw();
}
/* backup */
const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
async function backup() {
  if (PREVIEW) return toast('Backup files work once the app is on GitHub.');
  toast('Making your backup');
  const parts = [`{"app":"OmegaNotes","state":${JSON.stringify({ ...S, set: { ...S.set, lock: null } })},"files":{`]; let first = true;
  for (const n of S.notes) for (const a of n.att) if (a.type !== 'pin') { const f = await getFile(a.id); if (f) { parts.push(`${first ? '' : ','}"${a.id}":${JSON.stringify(await b64(f))}`); first = false; } }
  parts.push('}}');
  const d = new Date(), a = document.createElement('a'), u = URL.createObjectURL(new Blob(parts, { type: 'application/json' }));
  a.href = u; a.download = `OmegaNotes-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
  S.set.backed = Date.now(); save(); drawSet(); toast('Backup saved to your Downloads');
}
async function restoreBackup(f) {
  let d; try { d = JSON.parse(await f.text()); if (d.app !== 'OmegaNotes' || !Array.isArray(d.state?.notes) || !Array.isArray(d.state.lists) || !Array.isArray(d.state.groc)) throw 0; } catch { return toast('That is not an OmegaNotes backup file.'); }
  ask('Replace everything?', `This swaps what is in the app now for the backup: ${d.state.notes.length} notes, ${d.state.groc.length} groceries and ${d.state.lists.length} to-do lists.`, 'Replace', async () => {
    try {
      for (const [id, u] of Object.entries(d.files || {})) { const m = u.match(/^data:([^;,]*)[^,]*,(.*)$/s); if (!m) continue; const s = atob(m[2]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); await putFile(id, new Blob([b], { type: m[1] })); }
      const lock = S.set.lock, base = fresh(); S = { ...base, ...d.state, set: { ...base.set, ...d.state.set, lock } };
      learnPast(); await flush(); tab = order()[0]; paint(); close(); render(); toast('Backup restored');
    } catch { toast('The backup could not be restored. Nothing was replaced.'); }
  }, true);
}
/* fingerprint lock: a screen lock, not encryption */
const rnd = n => crypto.getRandomValues(new Uint8Array(n)), toB = b => btoa(String.fromCharCode(...new Uint8Array(b))), fromB = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hash = async (pin, salt) => toB(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pin)));
function toggleLock() {
  if (S.set.lock) return checkPrint().then(() => { S.set.lock = null; save(); drawSet(); toast('Fingerprint lock is off'); }, () => toast('Fingerprint not confirmed'));
  if (PREVIEW) return toast('Fingerprint lock works once the app is on GitHub.');
  if (!window.PublicKeyCredential) return toast('This browser does not support fingerprint lock.');
  const el = layer(`<h2>Turn on fingerprint lock</h2><p>First choose a backup PIN, in case your fingerprint does not work.</p><form><input class="field" id="p1" inputmode="numeric" type="password" autocomplete="off" placeholder="PIN, 4 to 8 digits" aria-label="PIN, 4 to 8 digits" maxlength="8"><p style="margin:10px 0"><input class="field" id="p2" inputmode="numeric" type="password" autocomplete="off" placeholder="Same PIN again" aria-label="Same PIN again" maxlength="8"></p><div class="row"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn go">Continue</button></div></form>`, { label: 'Fingerprint lock' });
  el.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const p = el.querySelector('#p1').value;
    if (!/^\d{4,8}$/.test(p)) return toast('Use 4 to 8 digits'); if (p !== el.querySelector('#p2').value) return toast('The PINs do not match');
    try {
      const c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'OmegaNotes' }, user: { id: rnd(16), name: 'OmegaNotes', displayName: 'OmegaNotes' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 6e4 } });
      const salt = toB(rnd(16)); S.set.lock = { id: toB(c.rawId), salt, pin: await hash(p, salt), min: 1 }; await flush(); close(); drawSet(); toast('Fingerprint lock is on');
    } catch { toast('Fingerprint setup was cancelled'); }
  };
}
const checkPrint = () => navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: fromB(S.set.lock.id) }], userVerification: 'required', timeout: 6e4 } });
let locked = false, leftAt = 0, tries = 0, micWaits = false;
// The "Add by voice" shortcut, used by the phone's side button, starts the microphone; the fingerprint lock comes first
const micOnOpen = () => { if (locked) micWaits = true; else if (!stack.length && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) speak(); };
function lockNow() {
  if (!S.set.lock || locked) return; locked = true; const L = $('#lock');
  L.innerHTML = `<div class="om" aria-hidden="true">Ω</div><h2>OmegaNotes is locked</h2><button class="btn go" id="uf">Use fingerprint</button><form id="up" class="row" style="flex-wrap:nowrap;max-width:280px"><input class="field" id="ui" type="password" inputmode="numeric" maxlength="8" placeholder="Or enter PIN" aria-label="PIN" autocomplete="off"><button class="btn" style="flex:none">Open</button></form>`;
  L.hidden = false; $('#app').inert = $('#layers').inert = true;
  const open = () => { locked = false; tries = 0; L.hidden = true; L.innerHTML = ''; $('#app').inert = $('#layers').inert = false; if (micWaits) { micWaits = false; speak(); } else lookForShot(); };
  const f = () => checkPrint().then(open, () => {});
  $('#uf').onclick = f;
  $('#up').onsubmit = async e => { e.preventDefault(); const i = $('#ui'); if (i.disabled) return; if (await hash(i.value, S.set.lock.salt) === S.set.lock.pin) return open(); i.value = ''; toast('Wrong PIN'); if (++tries % 5 === 0) { i.disabled = true; toast('Too many tries. Wait 30 seconds.'); setTimeout(() => i.disabled = false, 3e4); } };
  if (document.visibilityState === 'visible') f();
}
document.addEventListener('visibilitychange', () => {
  if (!S) return;
  if (document.hidden) { leftAt = Date.now(); flush(); } else if (S.set.lock && leftAt && Date.now() - leftAt >= S.set.lock.min * 6e4) lockNow();
});
addEventListener('pagehide', () => S && saveT && flush());

/* ---------- hold a tab, then drag to reorder ---------- */
{
  const nav = $('#nav'); let d = null, moved = 0;
  const end = ok => {
    if (!d) return; clearTimeout(d.t); const { b, on } = d; d = null;
    if (!on) return;
    b.classList.remove('drag'); b.style.transform = ''; nav.classList.remove('sorting'); moved = Date.now();
    if (ok) { S.set.tabs = [...nav.children].map(x => x.dataset.id); save(); } else render();
  };
  nav.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b || d) return;
    d = { b, id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
    d.t = setTimeout(() => { if (!d) return; d.on = true; try { nav.setPointerCapture(d.id); } catch {} b.classList.add('drag'); nav.classList.add('sorting'); navigator.vibrate?.(25); }, 400);
  });
  nav.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) end(false); return; }
    const { b } = d, prev = b.previousElementSibling, next = b.nextElementSibling, mid = q => q.offsetLeft + q.offsetWidth / 2;
    const at = e.clientX - nav.getBoundingClientRect().left + nav.offsetLeft, was = b.offsetLeft;
    if (prev && at < mid(prev)) nav.insertBefore(b, prev); else if (next && at > mid(next)) nav.insertBefore(next, b);
    d.x += b.offsetLeft - was; b.style.transform = `translateX(${e.clientX - d.x}px) scale(1.06)`;
  });
  nav.addEventListener('pointerup', () => end(true));
  nav.addEventListener('pointercancel', () => end(false));
  nav.addEventListener('contextmenu', e => e.preventDefault());
  nav.addEventListener('click', e => { if (Date.now() - moved < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
}

/* ---------- taps ---------- */
const ACT = {
  close, settings, speak, tab: id => { tab = id; gq = ''; $('#main').scrollTop = 0; render(); },
  newnote: () => editNote(), note: editNote, pinnote: () => { cur.pin = !cur.pin; save(); pinState(); toast(cur.pin ? 'Pinned to top' : 'Unpinned'); }, delnote: delNote, addinfo: addInfo, pinhere: pinHere, pinmap: () => pinMap(), att: openAtt,
  accept: () => accept(), acceptname: accept, plain: addPlain, brand: (b, t) => openBrand(t.dataset.item, b), prod: id => openProd(hits[id]),
  gck: id => { const g = S.groc.find(x => x.id === id); g.done = !g.done; save(); grocList(); wmDraw?.(); }, gopen: id => { const g = S.groc.find(x => x.id === id); openProd(g, g); },
  gdel: delItem,
  gclear: () => { const d = S.groc.filter(g => g.done); S.groc = S.groc.filter(g => !g.done); save(); grocList(); toast(`${d.length} cleared`, 'Undo', () => { S.groc.push(...d); save(); if (tab === 'groc') grocList(); }); },
  checkprices: checkPrices, shots: shotSetup, walmart: walmartList, reorder: () => reorderList(), wmatch: wmMatch, 
  newlist: () => askText('Name your list', '', 'Create', v => { const l = { id: uid(), name: v, items: [], cleared: [] }; S.lists.push(l); save(); viewTodo(); openTodo(l.id); }), list: openTodo,
  renlist: () => askText('Rename list', openList.name, 'Save', v => { openList.name = v; save(); drawTodo(); }),
  dellist: () => { const l = openList; ask('Delete this list?', `"${l.name}" and its tasks will be deleted.`, 'Delete', () => { close(); const i = S.lists.indexOf(l); S.lists.splice(i, 1); save(); viewTodo(); sendAlarms(); toast('List deleted', 'Undo', () => { S.lists.splice(i, 0, l); save(); if (tab === 'todo') viewTodo(); sendAlarms(); }); }, true); },
  tck: id => { const i = openList.items.find(x => x.id === id); i.done = !i.done; save(); drawTodo(); sendAlarms(); },
  tedit: editTask,
  tdel: id => { const l = openList, k = l.items.findIndex(x => x.id === id), [i] = l.items.splice(k, 1); save(); drawTodo(); sendAlarms(); toast('Task deleted', 'Undo', () => { l.items.splice(k, 0, i); save(); if (openList === l) drawTodo(); sendAlarms(); }); },
  tclear: () => { const d = openList.items.filter(i => i.done), at = Date.now(); openList.items = openList.items.filter(i => !i.done); openList.cleared.unshift(...d.map(({ done, ...i }) => ({ ...i, at }))); save(); drawTodo(); toast(`${d.length} ${d.length === 1 ? 'task' : 'tasks'} cleared`); }, trestore: restore,
  theme: id => { if (+id === 9) { custom(); return; } S.set.theme = +id; save(); paint(); drawSet(); }, mode: id => { S.set.mode = id; save(); paint(); drawSet(); }, lock: toggleLock, lockmin: id => { S.set.lock.min = +id; save(); drawSet(); }, backup
};
document.addEventListener('click', e => {
  const q = e.target.closest('[data-q]'); if (!q || q.disabled) return;
  const g = S.groc.find(x => x.id === q.dataset.g), box = q.closest('#wl') ? '#wl' : '#gl'; if (!g) return;
  g.qty = Math.max(1, Math.min(99, g.qty + +q.dataset.q)); save(); wmDraw?.(); grocList();
  $(`${box} [data-g="${g.id}"][data-q="${q.dataset.q}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act]?.(b.dataset.id, b); });

/* ---------- fit the space between the phone's own bars ---------- */
{
  const vv = window.visualViewport, fit = () => {
    const h = Math.round(Math.min(innerHeight, vv ? vv.height * vv.scale : innerHeight)); if (h < 100) return;
    document.documentElement.style.setProperty('--h', h + 'px');
    document.body.classList.toggle('typing', h < screen.height * .68 && /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || ''));
    if (scrollY) scrollTo(0, 0);
  };
  const soon = () => { fit(); setTimeout(fit, 120); setTimeout(fit, 500); };
  vv?.addEventListener('resize', fit); addEventListener('resize', fit); addEventListener('orientationchange', soon); addEventListener('pageshow', soon);
  addEventListener('focusout', soon); document.addEventListener('visibilitychange', () => document.hidden || soon()); soon();
}

/* ---------- updates: load a new version as soon as there is one ---------- */
const VERSION = '20261228-060000';
let checkedAt = 0;
async function update() {
  if (PREVIEW || !S || Date.now() - checkedAt < 6e4) return; checkedAt = Date.now();
  try {
    const r = await fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const v = (await r.text()).trim(); if (!/^[\w-]{4,40}$/.test(v) || v === VERSION) return;
    const all = await Promise.all(['./', 'index.html', 'app.js', 'data.js', 'shot.js', 'voice.js', 'sw.js'].map(f => fetch(f, { cache: 'reload' })));
    if (all.some(x => !x.ok)) return;
    try { if (sessionStorage.getItem('updated') === v) return; sessionStorage.setItem('updated', v); } catch { return; }
    // Never interrupt: only reload when nothing is open or being typed
    if (stack.length || locked || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) { sessionStorage.removeItem('updated'); checkedAt = 0; return; }
    await flush(); location.reload();
  } catch {}
}
document.addEventListener('visibilitychange', () => document.hidden || update());

/* ---------- start ---------- */
function sample() {
  const t = Date.now(), T = (text, done) => ({ id: uid(), text, done: !!done });
  S.notes = [
    { id: uid(), title: 'Welcome to OmegaNotes', body: 'These are sample notes, so change or delete anything.\n\nTap Add Info below to attach a photo, a file or a map pin.', at: t - 6e5, pin: true, att: [] },
    { id: uid(), title: 'Gift ideas', body: 'Wool socks\nCast iron skillet\nThat puzzle from the store downtown', at: t - 26 * 36e5, pin: false, att: [] },
    { id: uid(), title: 'Campsite we liked', body: 'Quiet, shady, close to the water. Ask for site 14 next time.', at: t - 5 * DAY, pin: false, att: [{ id: uid(), type: 'pin', lat: 35.2966, lng: -95.5822, name: 'Lake Eufaula' }] }];
  S.groc = [{ code: '0072250037068', name: 'Honey Wheat Bread', brand: "Nature's Own", size: '20 oz', qty: 1 }, { name: 'Eggs', qty: 2 }, { name: 'Bananas', qty: 1 }, { name: 'Coffee', brand: 'Folgers', qty: 1, done: true }].map(g => ({ id: uid(), code: '', brand: '', size: '', img: '', done: false, ...g }));
  S.lists = [{ id: uid(), name: 'Around the house', items: [T('Change the air filter'), T('Fix the back gate'), T('Paint touch-ups', 1)], cleared: [{ id: uid(), text: 'Clean the gutters', at: t - 3 * DAY }, { id: uid(), text: 'Replace smoke alarm batteries', at: t - 20 * DAY }] }, { id: uid(), name: 'Errands', items: [T('Pick up a package'), T('Get the oil changed')], cleared: [] }];
}
(async () => {
  await openDb();
  let s; try { s = db && await req(os('kv').get('state')); } catch {}
  const base = fresh(); S = s ? { ...base, ...s, set: { ...base.set, ...s.set } } : base;
  if (!s && PREVIEW) sample();
  S.groc.forEach(g => { if (g.wm) g.done = true; delete g.wm; delete g.sent; });
  delete S.set.mic; learnPast(); S.groc.forEach(g => { g.name = cap(g.name); }); autoPicks();
  for (const k in S.info) if (S.info[k].title && notName(S.info[k].title)) delete S.info[k].title;
  if (!S.seeded) { S.seeded = 1; if (!S.prices.bread) S.prices.bread = [{ price: 1.52, store: 'Walmart', at: +new Date(2026, 11, 27, 9, 16) }]; save(); }
  const from = new URLSearchParams(location.search), voice = from.has('voice'), shot = from.has('shot'), rang = from.get('done'), helper = from.has('helper');
  if (voice || shot || helper || rang !== null) history.replaceState(history.state, '', location.pathname);
  tab = order()[0]; paint(); render(); sharedIn(); lockNow(); if (shot) sharedShot(); else lookForShot();
  if (rang) alarmsDone(rang);
  if (voice) micOnOpen(); else if (helper) getHelper();
  setTimeout(update, 800);
  if (!PREVIEW) { navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); if (!db) toast('Saving is blocked in this browser. Turn off private browsing.'); }
})();
