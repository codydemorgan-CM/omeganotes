'use strict';
/* Add by voice: listens once, then puts what was said on the grocery list, a to-do list or a new note */
const NUM = Object.fromEntries('one two three four five six seven eight nine ten eleven twelve'.split(' ').map((w, i) => [w, i + 1]));
const known = t => {
  const q = flat(t), same = n => { const f = flat(n); return f === q || f === q + 's' || f + 's' === q || f + 'es' === q; };
  const al = ALIAS[q], b = [...brandMap().keys()].find(x => flat(x) === flat(al || t));
  const c = CATALOG.find(x => same(al || x.name) || (al && x.name === al)); if (c && !al) return { name: c.name };
  if (al && !b) return { name: al };
  if (EXACT.has(cap(t))) return { name: cap(t) };
  if (b) return { name: b };
  // "Great Value bread" is a brand and one of the items it makes
  for (const [brand, made] of brandMap()) if (q.startsWith(flat(brand) + ' ')) {
    const rest = q.slice(flat(brand).length + 1), m = made.find(x => [flat(x), flat(x) + 's', flat(x).replace(/s$/, '')].includes(rest)); if (m) return { name: m, brand };
  }
  return null;
};
// "two bags of chips" is Chips, twice; "a gallon of milk" keeps its size
function spokenItem(t) {
  t = t.trim().replace(/^(?:and|also|then|some|the|my)\s+/i, '').replace(/[.?!,]+$/, '').trim(); if (!t) return null;
  let qty = 1, size = '';
  // "5 hour energy" is a brand, not five of something
  const named = S.past.some(p => { const b = words(p.brand); return /^\d/.test(b[0]) && run(words(t).slice(0, b.length), b); });
  if (!known(t) && !named) {
    const m = t.match(/^(\d{1,2}|[a-z]+)\s+(.+)$/i), n = m && (+m[1] || NUM[low(m[1])] || (/^an?$/i.test(m[1]) ? 1 : 0));
    // "two percent milk", "7 up" and "12 ounce" are names, not counts
    if (n && !/^(hundred|percent|hour|%|up|in|ply|(fl(uid)? )?(ounces?|oz)|liters?|inch(es)?|grain|cheese|bean|layer)\b/i.test(m[2])) { qty = n; t = m[2]; }
    const u = t.match(/^(bag|box|can|pack|package|bottle|carton|jar|loaf|loave|case|tub|thing|half gallon|gallon|pound|dozen|bunch)(?:e?s)?\s+(?:of\s+)?(.+)$/i);
    if (u && (/\sof\s/i.test(t) || /^dozen/i.test(t))) { t = u[2]; if (/gallon|pound|dozen|bunch/i.test(u[1])) size = low(u[1]); }
  }
  // Things bought before keep the words used, so they can be matched to past orders
  const m = matchPast(t); if (m.sure) return { name: cap(t), size: '', qty };
  return { name: cap(t), ...(known(t) || { plain: true }), size, qty };
}
// "Beef and cheese taquitos" is one thing when a past product is called that. "Ham and cheese" is still two
function oneThing(a, b) {
  if ([a, b].every(x => known(x) || S.past.some(p => sameKind(p.item, x)))) return false;
  const x = words(a), y = words(b), q = [...x.slice(x.length > 1 && /^\d/.test(x[0]) ? 1 : 0), 'and', ...y];
  return S.past.some(p => { const n = words(p.name), all = [...words(p.brand), ...n, ...words(p.item)]; return run(n, [x[x.length - 1], 'and', y[0]]) && q.every(w => all.includes(w)); });
}
// Items are split at commas and "and", but "mac and cheese" stays whole
function spokenItems(t) {
  const out = [], all = words(t);
  if (/,/.test(t) && all.length > 4 && S.past.some(p => run([...words(p.brand), ...words(p.name)], all))) return [spokenItem(t.replace(/,/g, ''))];
  t.split(/\s*,\s*(?:and\s+)?/i).forEach(part => {
    const w = part.split(/\s+and\s+/i);
    for (let i = 0; i < w.length; i++) {
      const two = w[i + 1] && `${w[i]} and ${w[i + 1]}`, bare = two && two.replace(/^(?:\d+|an?|some|[a-z]+)\s+(?=\S+ and)/i, '');
      if (two && (known(two) || known(bare) || oneThing(w[i], w[i + 1]) || /\b(half and half|(mac|macaroni) and cheese|salt and (vinegar|pepper)|pork and beans|cookies and cream|peanut butter and jelly|sour cream and onion|arm and hammer|m and m'?s?|a and w|head and shoulders)\b/i.test(two))) { out.push(two); i++; } else out.push(w[i]);
    }
  });
  return out.map(spokenItem).filter(Boolean);
}
function understand(said) {
  let t = said.trim().replace(/\s+/g, ' ').replace(/^(?:(?:hey|ok|okay|please|can you|could you)[, ]+)+/i, '').replace(/[, ]+please[.?!]*$/i, '');
  // "take a note ..." or "note to self ..." is a note; "note cards" is something to buy
  const note = t.match(/^(?:(?:take|make|add|create|record|start|write|leave)\s+(?:a|another)\s+(?:new\s+)?|(?:a\s+)?new\s+)note(?:\s+(?:to self|that|to|saying|about))?[:,]?\s+(.+)$/i) || t.match(/^note(?:\s+(?:to self|that)[:,]?|[:,])\s+(.+)$/i);
  const verb = /^(?:i\s+(?:need|want)\s+(?:to\s+(?:add|buy|get)\s+)?|(?:we\s+need|we're out of|we are out of|add|put|get|buy)\s+)/i;
  const m = t.match(/^(.*?)\s+(?:to|on|in|onto)\s+(?:my|the|our)?\s*([^,]*?)\s*lists?[.?!]*$/i);
  if (m) {
    const n = low(m[2]).replace(/[^a-z0-9 ]/g, ' ').trim(), text = m[1].replace(verb, '').trim(), l = S.lists.find(l => flat(l.name) === n || flat(l.name) === n + ' list');
    if (!/^(grocer(y|ies)|shopping|walmart|store)$/.test(n) && text) {
      if (l) return { kind: 'todo', list: l, text };
      if (/^(to ?dos?|task|tasks|chores?)$/.test(n)) return { kind: 'todo', list: S.lists[0] || null, text };
    }
    return { kind: 'groc', items: spokenItems(text) };
  }
  if (note) return { kind: 'note', text: note[1] };
  return { kind: 'groc', items: spokenItems(t.replace(verb, '')) };
}
const upper = t => t ? t[0].toUpperCase() + t.slice(1) : t;
// Does it, and hands back lines to show plus a way to undo
function doSpoken(said) {
  const r = understand(said);
  if (r.kind === 'note') {
    const n = { id: uid(), title: '', body: upper(r.text), at: Date.now(), pin: false, att: [] }; S.notes.unshift(n); save(); render();
    return { where: 'Saved as a note', rows: [{ name: n.body }], undo: () => { S.notes = S.notes.filter(x => x !== n); } };
  }
  if (r.kind === 'todo') {
    let l = r.list; const made = !l; if (made) S.lists.push(l = { id: uid(), name: 'To-do', items: [], cleared: [] });
    const i = { id: uid(), text: upper(r.text), done: false }; l.items.push(i); save(); render();
    return { where: `Added to ${l.name}`, rows: [{ name: i.text }], undo: () => { l.items = l.items.filter(x => x !== i); if (made && !l.items.length) S.lists = S.lists.filter(x => x !== l); } };
  }
  if (!r.items.length) return null;
  const groc = S.groc.map(g => ({ ...g })), bought = { ...S.bought };
  const rows = r.items.map(p => { bump(p.name); const a = addItem(p, p.qty); return { qty: p.qty, g: autoPick(a, true) || a }; });
  save(); $('#toast').hidden = true; render();
  return { where: 'Added to Groceries', rows, undo: () => { S.groc = groc; S.bought = bought; } };
}

let hearing = null;
function speak() {
  if (hearing) return;
  const el = layer('<div id="vo"></div>', { label: 'Add by voice', onclose: () => { hearing = null; stop(); } }), box = el.querySelector('#vo');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
  hearing = el;
  const stop = () => { const r = rec; rec = null; try { r?.abort(); } catch {} };
  const wire = () => {
    const on = (s, f) => { const b = box.querySelector(s); if (b) b.onclick = f; };
    on('#vm', listen);
    const f = box.querySelector('#vf'); if (f) f.onsubmit = e => { e.preventDefault(); const v = f.querySelector('input').value.trim(); if (v) finish(v); };
  };
  const mic = on => `<button class="mic ${on ? 'on' : ''}" id="vm" aria-label="${on ? 'Listening' : 'Speak'}" ${on ? 'disabled' : ''}>${ic('mic')}</button>`;
  const idle = (title, text, type) => {
    box.innerHTML = `<h2 class="vc">${esc(title)}</h2>${SR ? mic(false) : ''}<p class="dim vc">${esc(text)}</p>${type ? `<form id="vf" class="row" style="flex-wrap:nowrap"><input class="field" aria-label="What to add" placeholder="Type it instead" autocomplete="off" enterkeyhint="done"><button class="btn go" style="flex:none">Add</button></form>` : ''}`; wire();
  };
  const finish = said => {
    const r = doSpoken(said); if (!r) return idle('Nothing to add', `Heard "${said}". Try again, like "add red Solo cups".`);
    const see = g => `<a class="btn wide" style="margin:4px 0 12px" target="_blank" rel="noopener" data-find="${g.id}" href="${esc(wmUrl({ name: g.ask || full(g) }))}">See all at Walmart</a>`;
    const line = (x, i) => {
      const g = x.g; if (!g) return `<div class="item"><div class="tx">${esc(x.name)}</div></div>`;
      const l = openPicks(g), n = x.qty > 1 ? `<span class="dim">x${x.qty}</span>` : '';
      if (l.length) return `<h3>Which ${esc(g.name)}?${x.qty > 1 ? ` x${x.qty}` : ''}</h3>${l.map(p => `<div class="item">${thumb(pastP(p))}<div class="tx">${esc(p.name)}${p.brand ? `<small>${esc(p.brand)}</small>` : ''}</div><button class="btn" data-pick="${S.past.indexOf(p)}" data-row="${i}" aria-label="Pick ${esc(full(p))}">Pick</button></div>`).join('')}<p class="dim" style="margin:8px 0">Not sure? Leave it and pick from your list later.</p>${see(g)}`;
      return `<div class="item">${thumb(g)}<div class="tx">${esc(g.name)}${g.brand || g.size ? `<small>${esc([g.brand, g.size].filter(Boolean).join(', '))}</small>` : ''}${wmId(g) ? '' : '<small>Not matched at Walmart yet</small>'}${pickNote(g)}</div>${n}</div>${see(g)}`;
    };
    const show = () => {
      box.innerHTML = `<h2>${esc(r.where)}</h2><p class="dim" style="margin:4px 0 8px">Heard "${esc(said)}"</p><div id="vl" style="max-height:52dvh;overflow:auto">${r.rows.map(line).join('')}</div><div class="row" style="margin-top:16px;flex-wrap:nowrap"><button class="btn" id="vu">Undo</button><button class="btn" id="vm">${ic('mic')}More</button><button class="btn go" data-act="close">Done</button></div>`; wire();
      box.querySelector('#vu').onclick = () => { r.undo(); save(); render(); idle('Undone', 'Tap the microphone to try again.'); };
    };
    show();
    box.onclick = e => {
      const f = e.target.closest('[data-find]'), g = f && S.groc.find(x => x.id === f.dataset.find); if (g) leftFor(g);
      const b = e.target.closest('[data-pick]'); if (b) { const x = r.rows[b.dataset.row], y = box.querySelector('#vl').scrollTop; x.g = usePick(x.g, S.past[b.dataset.pick]); save(); render(); show(); box.querySelector('#vl').scrollTop = y; }
    };
  };
  const WHY = {
    'not-allowed': ['The microphone is off', 'Tap the microphone and choose "While visiting the site". If your phone doesn\'t ask, turn the microphone on in Chrome\'s site settings.'],
    network: ['No connection', 'Understanding speech needs the internet. You can type it for now.'],
    'audio-capture': ['No microphone', 'Another app may be using it. Try again in a moment.']
  };
  function listen() {
    if (!SR) return idle('Type it instead', 'This browser can\'t listen. Your keyboard\'s microphone works here too.', true);
    stop(); let text = '', err = ''; const r = rec = new SR();
    r.lang = /^en/i.test(navigator.language) ? navigator.language : 'en-US'; r.interimResults = true; r.maxAlternatives = 1;
    box.innerHTML = `<h2 class="vc">Listening</h2>${mic(true)}<p class="vc" id="vt" aria-live="polite"><span class="dim">Say "add red Solo cups and milk"</span></p><button class="btn wide" data-act="close">Cancel</button>`;
    r.onresult = e => { if (rec !== r) return; text = [...e.results].map(x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); const t = box.querySelector('#vt'); if (t && text) t.textContent = text; };
    r.onerror = e => { err = e.error === 'service-not-allowed' ? 'not-allowed' : e.error; };
    r.onend = () => {
      if (rec !== r) return; rec = null;
      if (text) return finish(text);
      const w = WHY[err]; w ? idle(...w, true) : idle('Didn\'t hear anything', 'Tap the microphone and try again.');
    };
    try { r.start(); } catch { rec = null; idle(...WHY['not-allowed'], true); }
  }
  // Leaving the app stops the microphone
  el.stopMic = () => { if (rec) { stop(); idle('Paused', 'Tap the microphone to speak.'); } };
  listen();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hearing?.stopMic(); });
