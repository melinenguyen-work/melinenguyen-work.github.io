(() => {
const C = window.C, A = 'assets/';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// *word* turns into the italic serif; everything else is plain text.
const md = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const ar = src => (window.AR || {})[src] || 1;
const safe = u => /^(https?:|mailto:|#|[\w./-]+$)/i.test(u || '') ? esc(u) : '#';
const out = u => /^https?:/.test(u || '') ? ' target="_blank" rel="noopener"' : '';
const icon = n => `<i class="lg" style="--i:url(${A}logo/${esc(n)}.svg)" title="${esc(NAMES[n] || n)}"></i>`;
const NAMES = { claude: 'Claude', hermes: 'Hermes Agent', openai: 'Codex', modelcontextprotocol: 'MCP', python: 'Python', githubactions: 'GitHub Actions', github: 'GitHub', slack: 'Slack', shopify: 'Shopify', klaviyo: 'Klaviyo', meta: 'Meta', gmail: 'Gmail', googlesheets: 'Google Sheets', googleslides: 'Google Slides', googledrive: 'Google Drive', instagram: 'Instagram', tiktok: 'TikTok', pinterest: 'Pinterest', figma: 'Figma', canva: 'Canva', html5: 'HTML', javascript: 'JavaScript', anthropic: 'Anthropic' };

/* ---------- order of the page: C.layout, edited in the hub ---------- */
const draft = /[?&]draft/.test(location.search);
(() => {
  const L = C.layout || {}, main = $('#main'), mono = $('#monument'), last = $('#contact'), nav = $('.chapters'), ol = $('#menu ol');
  const CH = { results: ['Results', 'The *Results*'], rebrand: ['Brand world', 'Brand *World*'], thinking: ['Thinking', 'The *Thinking* behind it'], feed: ['Feed', 'The *Feed*'], press: ['Press', 'In the *Press*'], love: ['Sentiment', 'What *people* say'] };
  const PG = ['experience', 'monument', 'campaigns', 'agents', 'skills', 'tiktok', 'archive', 'words'], hid = new Set(L.hidden || []), seen = new Set();
  const once = (a, ok) => (a || []).filter(x => ok(x) && !seen.has(x) && seen.add(x));
  const page = once(L.page, x => PG.includes(x) || CH[x]), inside = once(L.monument, x => CH[x]);
  PG.forEach(x => seen.has(x) || page.push(x)); Object.keys(CH).forEach(x => seen.has(x) || inside.push(x));
  const parts = id => id === 'rebrand' ? [$('#rebrand'), $('#aesop-wall')] : [$('#' + id)], menu = {};
  $$('li', ol).forEach(li => menu[$('a', li).getAttribute('href').slice(1)] = li);
  nav.innerHTML = '';
  inside.forEach(id => { parts(id).forEach(e => { mono.append(e); e.hidden = hid.has(id); }); if (!hid.has(id)) nav.insertAdjacentHTML('beforeend', `<a href="#${id}">${CH[id][0]}</a>`); });
  nav.hidden = nav.children.length < 2;
  page.forEach(id => {
    let s = $('#' + id);
    if (CH[id]) { s = document.createElement('section'); s.className = 'solo'; s.dataset.name = CH[id][0]; s.dataset.go = id; s.append(...parts(id)); menu[id] = document.createElement('li'); menu[id].innerHTML = `<a href="#${id}">${md(CH[id][1])}</a>`; }
    main.insertBefore(s, last); s.hidden = hid.has(id); if (!s.hidden) ol.append(menu[id]); else menu[id].remove();
  });
  ol.append(menu.contact);
  const first = $('main>section:not(#home):not([hidden])'); $('.hero .cta a').href = '#' + (first.dataset.go || first.id);
})();

/* ---------- plain text and pictures from content.js ---------- */
const get = p => p.split('.').reduce((o, k) => o?.[k], C);
$$('[data-t]').forEach(e => { const v = get(e.dataset.t); if (e.closest('svg')) e.textContent = v || ''; else e.innerHTML = md(v); });
$$('[data-src]').forEach(e => e.src = get(e.dataset.src) || '');
$('#hero-links').innerHTML = C.hero.links.map(l => `<li><a href="${safe(l.url)}"${out(l.url)}>${esc(l.name)}</a></li>`).join('');
$('#ct-links').innerHTML = `<li><a href="mailto:${esc(C.site.email)}">${esc(C.site.email)}</a></li>` + $('#hero-links').innerHTML;
$('#badge-t').textContent = `${C.site.badge} · ${C.site.badge} · `;
$('#yr').textContent = new Date().getFullYear();

/* ---------- helpers ---------- */
function tabs(list, items, label, panel, show) {
  items.forEach((it, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', panel.id); b.id = `${list.id}-${i}`;
    if (typeof label === 'function') b.innerHTML = label(it, i); else b.textContent = it[label];
    b.onclick = () => pick(i);
    list.append(b);
  });
  const btns = $$('[role=tab]', list);
  function pick(i, focus) {
    btns.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    panel.setAttribute('aria-labelledby', btns[i].id);
    if (focus) btns[i].focus({ preventScroll: true });
    if (list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: btns[i].offsetLeft - list.clientWidth / 2 + btns[i].offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    show(items[i], i);
  }
  list.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], live = btns.filter(b => !b.hidden);
    if (!d || !live.includes(document.activeElement)) return;
    e.preventDefault(); pick(btns.indexOf(live[(live.indexOf(document.activeElement) + d + live.length) % live.length]), true);
  });
  return pick;
}
const refade = el => { el.classList.remove('fade'); void el.offsetWidth; el.classList.add('fade'); };
const onSee = (el, fn, opt) => new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fn(e); o.disconnect(); } }), opt).observe(el);
// Justified rows: split the pictures wherever the row heights come out most even.
function gallery(pics) {
  const r = pics.map(([s]) => Math.min(Math.max(ar(s), .72), 1.8)), n = r.length; let best = [], low = Infinity;
  for (let m = 0; m < 1 << Math.max(0, n - 1); m++) {
    const rows = [[0]]; for (let i = 1; i < n; i++) m >> (i - 1) & 1 ? rows.push([i]) : rows.at(-1).push(i);
    const cost = rows.reduce((t, row) => t + Math.log(row.reduce((a, i) => a + r[i], 0) / 1.9) ** 2, 0) / rows.length;
    if (n && cost < low) { low = cost; best = rows; }
  }
  return `<div class="gal">${best.map(row => `<div>${row.map(i => `<button type="button" data-i="${i}" style="--ar:${r[i]}" aria-label="Enlarge: ${esc(pics[i][1])}"><img src="${esc(pics[i][0])}" loading="lazy" alt="${esc(pics[i][1])}"></button>`).join('')}</div>`).join('')}</div>`;
}
const wireGallery = (root, pics) => $$('.gal button', root).forEach(b => b.onclick = () => openViewer(pics, +b.dataset.i));

/* ---------- sheets: a campaign or a move opens over the page, and the phone's back button closes it ---------- */
const sheets = [];
function sheet(id, turn) {
  const d = $(id), body = $('.sh-in', d), head = $('.sh-t', d);
  $('[data-x]', d).onclick = () => d.close(); $$('[data-d]', d).forEach(b => b.onclick = () => turn(+b.dataset.d));
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && !e.target.closest('.strip,video')) { e.preventDefault(); turn(k); } });
  d.addEventListener('close', () => { if (history.state?.sheet === id) history.back(); });
  let y0 = null; const bar = $('.sh-top', d);
  bar.addEventListener('touchstart', e => y0 = e.touches[0].clientY, { passive: true });
  bar.addEventListener('touchmove', e => { if (y0 !== null) d.style.translate = `0 ${Math.max(0, e.touches[0].clientY - y0)}px`; }, { passive: true });
  bar.addEventListener('touchend', e => { if (y0 === null) return; const far = e.changedTouches[0].clientY - y0 > 90; y0 = null; d.style.translate = ''; if (far) d.close(); });
  const it = { d, body, head, fill(h, t) { head.innerHTML = t; body.innerHTML = h; body.scrollTop = 0; refade(body); }, open() { if (d.open) return; d.showModal(); body.focus({ preventScroll: true }); if (!draft) history.pushState({ sheet: id }, ''); } };
  sheets.push(it); return it;
}
addEventListener('popstate', () => { const top = $$('dialog[open]').at(-1), s = sheets.find(x => x.d.open); if (!s) return; if (top !== s.d) { top.close(); history.pushState({ sheet: '#' + s.d.id }, ''); } else s.d.close(); });

/* ---------- menu, dots, badge ---------- */
const burger = $('.burger'), menu = $('#menu');
const setMenu = open => {
  burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.classList.toggle('open', open); menu.inert = !open; document.body.style.overflow = open ? 'hidden' : '';
};
burger.onclick = () => setMenu(burger.getAttribute('aria-expanded') !== 'true');
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
const secs = $$('section[data-name]:not([hidden])'), dots = $('.dots'), badge = $('.badge');
secs.forEach(s => dots.insertAdjacentHTML('beforeend', `<a href="#${s.dataset.go || s.id}" aria-label="${s.dataset.name}"><span>${s.dataset.name}</span></a>`));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('a', dots).forEach(a => a.getAttribute('href') === '#' + (e.target.dataset.go || e.target.id) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  dots.style.filter = badge.style.filter = e.target.id === 'agents' ? 'invert(1)' : '';
  badge.classList.toggle('off', e.target.id === 'contact');
}), { rootMargin: '-50% 0px -50% 0px' });
secs.forEach(s => io.observe(s));
let lastY = 0;
const topBar = $('.top'), pale = $('#agents'), tint = () => { const r = pale.getBoundingClientRect(); topBar.classList.toggle('glass', scrollY > 24); topBar.classList.toggle('pale', r.height > 0 && r.top < 34 && r.bottom > 34); };
addEventListener('scroll', tint, { passive: true }); addEventListener('resize', tint); tint();
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 6) return; $('.top').classList.toggle('away', y > lastY && y > 200); lastY = y; }, { passive: true });
const chapLinks = $$('.chapters a');
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  chapLinks.forEach(a => { const on = a.getAttribute('href') === '#' + e.target.id; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) { const n = a.parentElement; n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2 }); } });
}), { rootMargin: '-45% 0px -54% 0px' });
$$('.chapter').forEach(c => cio.observe(c));
if (!calm && matchMedia('(hover:hover)').matches) {
  const p = $('[data-tilt]');
  $('.hero').addEventListener('pointermove', e => { p.style.transform = `perspective(900px) rotateY(${(e.clientX / innerWidth - .5) * 14}deg) rotateX(${(.5 - e.clientY / innerHeight) * 12}deg)`; });
}

/* ---------- experience: a timeline of logos ---------- */
$('#jobs').innerHTML = C.experience.jobs.map(j => `<li><div class="tl-l">${(j.logos || []).map(l => `<img src="${esc(l)}" alt="">`).join('')}</div><i aria-hidden="true"></i><time>${esc(j.time)}</time><h3>${esc(j.role)}</h3><p class="tl-c">${esc(j.company)}</p><p>${md(j.sum)}</p></li>`).join('');
onSee($('#jobs'), e => e.target.classList.add('in'), { threshold: .25 });

/* ---------- monument intro ---------- */
$('#mono-facts').innerHTML = C.monument.facts.map(f => `<dt>${esc(f.k)}</dt><dd>${md(f.v)}</dd>`).join('') + `<dt>See it live</dt><dd class="live">${C.monument.links.map(l => `<a href="${safe(l.url)}"${out(l.url)}>${esc(l.name)}</a>`).join('')}</dd>`;

/* ---------- results: charts ---------- */
const FMT = { K: v => v >= 1000 ? (v / 1000).toFixed(1) + 'K' : v, x: v => v + '×', '%': v => (v < 10 ? v : Math.round(v)) + '%' };
function chart(host, c) {
  const W = Math.max(280, host.clientWidth), sm = W < 460, id = v => typeof v === 'number' ? +v.toFixed(1) : v, f = FMT[c.unit] || (v => v + (c.unit || ''));
  if (c.type === 'share') { host.innerHTML = `<p class="ct">${esc(c.title)}</p><div class="pairs share">${c.rows.map(([n, v]) => `<div><h5>${esc(n)}</h5><p class="on"><i><b style="--w:${+v}%"></b></i><strong>${+v}%</strong></p></div>`).join('')}</div>`; return; }
  if (c.type === 'pairs') {
    const max = Math.max(...c.rows.flatMap(r => [r[1], r[2]]));
    host.innerHTML = `<p class="ct">${esc(c.title)}</p><div class="pairs">${c.rows.map(([n, a, b]) => `<div><h5>${esc(n)}</h5>${[['2025', a], ['2026', b]].map(([y, v]) => `<p class="${y === '2026' ? 'on' : ''}"><span>${y}</span><i><b style="--w:${v / max * 100}%"></b></i><strong>${f(v)}</strong></p>`).join('')}</div>`).join('')}</div>`; return;
  }
  const H = sm ? 230 : 280, L = 6, R = c.type === 'lines' ? 52 : 6, T = 30, B = 26, n = c.x.length, vals = c.type === 'bars' ? c.v : c.s.flatMap(s => s.v), max = Math.max(...vals) * 1.08;
  const y = v => T + (H - T - B) * (1 - v / max), o = []; let X;
  if (c.type === 'bars') {
    const bw = (W - L - R) / n, cw = Math.min(bw * .64, 90); X = i => L + bw * (i + .5);
    if (c.band) o.push(`<rect x="${L}" width="${W - L - R}" y="${y(c.band[1])}" height="${y(c.band[0]) - y(c.band[1])}" class="band"/><text x="${L + 8}" y="${y(c.band[1]) - 8}" class="lab">Target ${c.band.join(' to ')}%</text>`);
    c.v.forEach((v, i) => o.push(`<rect class="col" style="--d:${i * 40}ms" x="${X(i) - cw / 2}" width="${cw}" y="${y(v)}" height="${H - B - y(v)}" rx="${Math.min(5, bw * .16)}"/><text class="val" text-anchor="middle" x="${X(i)}" y="${y(v) - 8}">${f(v)}</text>`));
  } else {
    X = i => L + (W - L - R) * i / (n - 1);
    o.push(`<line class="base" x1="${L}" x2="${W - R}" y1="${y(100)}" y2="${y(100)}"/>`);
    c.s.forEach(s => {
      o.push(`<path pathLength="1" class="ln ${s.on ? 'on' : ''}" d="M${s.v.map((v, i) => X(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('L')}"/>`);
      const e = s.v.length - 1; o.push(`<text class="end ${s.on ? 'on' : ''}" x="${X(e) + 9}" y="${y(s.v[e]) + 4}">${s.v[e]}</text>${c.s.length > 1 ? `<text class="lab ${s.on ? 'on' : ''}" x="${X(e) + 9}" y="${y(s.v[e]) + 19}">${esc(s.n)}</text>` : ''}`);
    });
  }
  c.x.forEach((t, i) => t && o.push(`<text class="lab" text-anchor="${c.type === 'lines' ? (i ? i === n - 1 ? 'end' : 'middle' : 'start') : 'middle'}" x="${X(i)}" y="${H - 6}">${esc(sm && n > 6 && t.length === 3 ? t[0] : t)}</text>`));
  if (c.type === 'lines') o.push('<g class="probe" visibility="hidden"><line class="guide"/><text></text></g>');
  host.innerHTML = `<p class="ct">${esc(c.title)}</p><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}. ${esc(c.type === 'bars' ? c.v.map((v, i) => c.x[i] + ' ' + f(v)).join(', ') : c.s.map(s => s.n + ': ' + s.v.join(', ')).join('. '))}">${o.join('')}</svg>`;
  if (c.type === 'lines') {
    const svg = $('svg', host), g = $('.probe', svg), l = $('line', g), t = $('text', g);
    svg.onpointermove = e => {
      const i = Math.min(n - 1, Math.max(0, Math.round((e.clientX - svg.getBoundingClientRect().left - L) / (W - L - R) * (n - 1)))), x = X(i);
      g.setAttribute('visibility', 'visible'); l.setAttribute('x1', x); l.setAttribute('x2', x); l.setAttribute('y1', T - 8); l.setAttribute('y2', H - B);
      t.setAttribute('x', Math.min(Math.max(x, 60), W - 70)); t.setAttribute('y', 14); t.setAttribute('text-anchor', 'middle'); t.textContent = c.s.map(s => (c.s.length > 1 ? s.n + ' ' : '') + id(s.v[i])).join('   ');
    };
    svg.onpointerleave = () => g.setAttribute('visibility', 'hidden');
  }
}
const res = $('#res'), RES = C.results.items; let curRes = RES[0];
const pickRes = tabs($('#res-tabs'), RES, 'tab', res, (r, i) => {
  curRes = r;
  res.innerHTML = `<p class="big">${esc(r.big)}<small>${md(r.line)}</small></p><p>${md(r.how)}</p><p class="used"><span>Skills used</span> ${esc(r.skills)}</p><div class="chart"></div>`;
  if (r.chart) chart($('.chart', res), r.chart); refade(res);
  window.MONO_STEP = i; dispatchEvent(new CustomEvent('mono', { detail: i }));
});
pickRes(0); window.goStep = i => pickRes(i);
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; if (curRes.chart) chart($('.chart', res), curRes.chart); } });

/* ---------- brand world: a paper wheel of eight moves ---------- */
(() => {
  const M = C.rebrand.moves, N = M.length, host = $('#wheel'), move = $('#move'), S = 500 / 1180, deg = 360 / N, h = Math.PI / N;
  const pt = (a, k) => [Math.sin(a) * k, -Math.cos(a) * k].map(v => v.toFixed(1)).join(' ');
  const hit = `M0 0L${pt(-h, 505)}A505 505 0 0 1 ${pt(h, 505)}Z`;
  const arc = `M${pt(-h * .9, 556)}A556 556 0 0 1 ${pt(h * .9, 556)}`;
  host.innerHTML = `<div class="spin-w"><svg viewBox="-590 -590 1180 1180"><circle r="556" class="orb"/><circle r="572" class="orb thin"/><g>${M.map((m, i) => `<g class="seg" data-i="${i}" transform="rotate(${i * deg})"><image href="${esc(m.wedge || `${A}world/w${i + 1}.webp`)}" x="${-700 * S}" y="${-1370 * S}" width="${1400 * S}" height="${1400 * S}"/><path d="${hit}" class="hit"><title>${esc(m.name)}</title></path><path d="${arc}" class="arc"/><text y="-524" text-anchor="middle" class="wn">${i + 1}</text></g>`).join('')}</g></svg></div>`;
  const turn = $('.spin-w', host), segs = $$('.seg', host), phone = () => innerWidth < 961; let rot = 0, cur = -1, wait = 0;
  const box = sheet('#move-d', k => { pick((cur + k + N) % N); });
  const list = document.createElement('div'); list.className = 'wheel-tabs'; list.id = 'wheel-tabs'; list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Moves'); host.append(list);
  const pick = tabs(list, M, (m, i) => `<b>${i + 1}</b><span>${esc(m.name)}</span>`, move, (m, i) => {
    const goal = -i * deg; rot += ((goal - rot) % 360 + 540) % 360 - 180; cur = i; turn.style.transform = `rotate(${rot}deg)`; host.classList.add('picked');
    segs.forEach((s, k) => s.classList.toggle('on', k === i));
    const html = `<h4>${esc(m.name)}</h4><p class="cs">${md(m.case)}</p><ul>${m.did.map(x => `<li>${md(x)}</li>`).join('')}</ul><p class="rs">${md(m.result)}</p><div class="frames n${(m.pics || []).length}">${(m.pics || []).map((p, k) => `<button type="button" data-k="${k}"><span><img src="${esc(p.img)}" alt=""></span><small>${esc(p.cap)}</small></button>`).join('')}</div>`, no = `Move ${i + 1} of ${N}`;
    const wire = r => $$('.frames button', r).forEach(b => b.onclick = () => openViewer(m.pics.map(p => [p.img, p.cap]), +b.dataset.k));
    if (phone()) { box.fill(html, `<p class="mv">${no}</p>`); wire(box.body); return; }
    move.innerHTML = `<p class="mv">${no}</p>${html}<div class="cta"><button type="button" class="btn small" data-all>See the whole wheel</button><button type="button" class="btn small solid" data-next>Next move</button></div>`; wire(move);
    $('[data-next]', move).onclick = () => { pick((i + 1) % N); $('[data-next]', move).focus({ preventScroll: true }); }; $('[data-all]', move).onclick = () => cover(); refade(move);
  });
  function cover(keep) {
    cur = -1; host.classList.remove('picked'); segs.forEach(s => s.classList.remove('on')); $$('button', list).forEach((b, i) => { b.setAttribute('aria-selected', false); b.tabIndex = i ? -1 : 0; });
    move.removeAttribute('aria-labelledby');
    move.innerHTML = `<h4 class="cover">${md(C.rebrand.headline)}</h4><p>${md(C.rebrand.intro)}</p><p class="quiet">${md(C.rebrand.hint)}</p><div class="cta"><button type="button" class="btn small solid" data-go>Start with move 1</button></div>`; $('[data-go]', move).onclick = () => { pick(0); show(); }; if (keep !== true) refade(move);
  }
  // On a phone the wheel comes to the top and turns first; the reading then slides up under the chosen slice.
  const show = () => { if (!phone()) return; clearTimeout(wait); const svg = $('svg', host); host.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    wait = setTimeout(() => { const r = turn.getBoundingClientRect(); box.d.style.setProperty('--h', Math.max(innerHeight * .5, innerHeight - r.top - r.height * .47) + 'px'); box.open(); }, calm ? 0 : 1150); };
  box.d.addEventListener('close', () => { if (phone()) cover(true); });
  addEventListener('resize', () => { if (!phone() && box.d.open) box.d.close(); });
  segs.forEach(s => s.addEventListener('click', () => { pick(+s.dataset.i); show(); })); $$('button', list).forEach(b => b.addEventListener('click', show));
  $('.moves').insertAdjacentHTML('afterend', C.rebrand.credit ? `<p class="credit">${md(C.rebrand.credit)} <a href="${safe(C.rebrand.creditUrl)}"${out(C.rebrand.creditUrl)}>${esc(C.rebrand.creditName)}</a>.</p>` : '');
  if (!calm && !draft) { turn.style.transform = 'rotate(-120deg)'; onSee(host, () => { if (cur < 0) { turn.classList.add('slow'); turn.style.transform = `rotate(${rot}deg)`; setTimeout(() => turn.classList.remove('slow'), 2300); } }, { threshold: .3 }); }
  cover();
})();

/* ---------- posts in a dialog, shared by every wall ---------- */
const post = $('#post'), postIn = $('#post-in');
$('.x', post).onclick = () => post.close(); post.addEventListener('click', e => { if (e.target === post) post.close(); }); post.addEventListener('close', () => postIn.innerHTML = '');
const PLAY = '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
const openFilm = (v, img, cap) => openPost(`<div class="one tall"><video src="${esc(v)}" poster="${esc(img)}" controls autoplay playsinline></video></div><div class="one-b"><p>${esc(cap || '')}</p></div>`);
const openPost = html => { postIn.innerHTML = html; post.showModal(); post.scrollTop = 0; };

/* ---------- the Aesop of Vietnam: two moving rows ---------- */
(() => {
  const R = C.rebrand, card = (a, k) => `<button type="button" class="${a.video ? 'vid' : k ? 'fc' : 'page'}" data-w="${k}" aria-label="${esc(a.who || 'A creator with the product')}">${a.video ? `<video src="${esc(a.video)}" poster="${esc(a.img)}" muted loop playsinline preload="none"></video>` : `<img src="${esc(a.img)}" loading="lazy" draggable="false" alt="">`}${a.who ? `<span>${esc(a.who)}</span>` : ''}</button>`;
  const vids = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !calm) e.target.play().catch(() => {}); else e.target.pause(); }), { rootMargin: '0px 120px' });
  [['#reel-a', R.aesop, .45], ['#reel-b', R.faces, -.35]].forEach(([id, L, v], k) => {
    const el = $(id), one = L.map((a, i) => card(a, k).replace('<button', `<button data-i="${i}"`)).join('');
    el.innerHTML = `<div class="track"><div>${one}</div><div aria-hidden="true">${one}</div></div>`;
    $$('div[aria-hidden] button', el).forEach(b => b.tabIndex = -1);
    let hover = false, vis = false, live = false, at = 0, half = 0;
    const size = () => { half = $('.track>div', el).getBoundingClientRect().width; if (v < 0 && !at) { at = half; el.scrollLeft = at; } };
    const loop = () => { if (!hover && half) { at = el.scrollLeft !== Math.round(at) && Math.abs(el.scrollLeft - at) > 2 ? el.scrollLeft : at; at += v; if (at >= half) at -= half; if (at <= 0) at += half; el.scrollLeft = at; } if (vis) requestAnimationFrame(loop); else live = false; };
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; }); el.addEventListener('pointerleave', () => { hover = false; at = el.scrollLeft; });
    el.addEventListener('focusin', () => hover = true); el.addEventListener('focusout', () => { hover = false; at = el.scrollLeft; });
    el.addEventListener('touchstart', () => hover = true, { passive: true }); el.addEventListener('touchend', () => setTimeout(() => { hover = false; at = el.scrollLeft; }, 1600), { passive: true });
    addEventListener('resize', size); size(); $$('video', el).forEach(x => vids.observe(x));
    if (!calm) new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) size(); if (vis && !live) { live = true; requestAnimationFrame(loop); } }).observe(el);
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = L[+b.dataset.i];
      openPost(`<div class="one ${a.video || k ? 'tall' : ''}">${a.video ? `<video src="${esc(a.video)}" poster="${esc(a.img)}" controls autoplay muted loop playsinline></video>` : `<img src="${esc(a.img)}" alt="">`}</div><div class="one-b"><p>${esc(a.who || 'A creator with the product')}</p>${a.url ? `<a class="btn small" href="${safe(a.url)}"${out(a.url)}>${/instagram/.test(a.url) ? 'Open on Instagram' : 'Open the issue'}</a>` : ''}</div>`); });
  });
})();

/* ---------- thinking ---------- */
(() => {
  const W = C.thinking.walls, rank = C.thinking.order || [], caps = [...new Set([...rank.filter(c => W.some(w => w.cap === c)), ...W.map(w => w.cap)])], fil = $('#wall-filter');
  $('#walls').innerHTML = W.map((w, n) => `<article data-cap="${esc(w.cap)}" class="${(w.films || []).length ? 'wide' : ''}">${(w.films || []).length ? `<div class="films">${w.films.map((f, k) => `<button type="button" data-f="${esc(f.video)}" data-p="${esc(f.img)}" data-c="${esc(f.cap)}" aria-label="Play: ${esc(f.cap)}"><img src="${esc(f.img)}" loading="lazy" alt="">${PLAY}</button>`).join('')}</div>` : ''}${(w.shots || []).length || w.on ? `<div class="cd${w.on ? ' cd-doc' : ''}" data-w="${n}">${[w.pics[0], ...(w.on ? w.pics.slice(1, 4) : w.shots.slice(0, 4))].map((p, k) => `<button type="button" data-k="${w.on ? k : k ? w.pics.length + k - 1 : 0}" aria-label="${k ? 'Enlarge a finished picture' : 'See the direction pages'}: ${esc(w.name)}"><img src="${esc(p)}" loading="lazy" alt=""></button>`).join('')}</div>` : `<div class="wall">${w.pics.map(p => `<img src="${esc(p)}" loading="lazy" alt="">`).join('')}</div>`}<div class="wl">${(w.logos || []).map(l => `<img src="${esc(l)}" alt="">`).join('')}</div><p class="ck">${esc(w.cap)}, ${esc(w.when)}</p><h4>${esc(w.name)}</h4><p class="t">${md(w.text)}</p><button type="button" class="t-more" aria-expanded="false">Read more</button></article>`).join('');
  $$('#walls .cd button').forEach(b => b.onclick = () => { const w = W[+b.parentElement.dataset.w]; openViewer([...w.pics.map(p => [p, w.shots && w.cap === 'Creative direction' ? `${w.name}: the direction` : w.name]), ...(w.shots || []).map(p => [p, `${w.name}: the finished work`])], +b.dataset.k); });
  const box = $('#walls'), go = $$('#walls-nav button'), pos = $('#walls-pos');
  /* one row while everything fits in a glance, two rows once a group gets long */
  const seen = () => $$('article', box).filter(a => !a.hidden);
  const mark = () => { const max = box.scrollWidth - box.clientWidth; $('#walls-nav').hidden = max < 8; go[0].disabled = box.scrollLeft < 8; go[1].disabled = box.scrollLeft > max - 8; pos.style.setProperty('--w', Math.min(1, box.clientWidth / box.scrollWidth)); pos.style.setProperty('--x', max > 0 ? box.scrollLeft / max : 0); };
  const lay = () => { box.classList.toggle('two', seen().length > 4); box.scrollLeft = 0; mark(); };
  go.forEach((b, i) => b.onclick = () => box.scrollBy({ left: (i ? 1 : -1) * Math.max(280, box.clientWidth * .85), behavior: calm ? 'auto' : 'smooth' }));
  box.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); addEventListener('resize', mark);
  $$('#walls .t-more').forEach(b => b.onclick = () => { const o = b.closest('article').classList.toggle('open'); b.textContent = o ? 'Show less' : 'Read more'; b.setAttribute('aria-expanded', o); });
  $$('#walls [data-f]').forEach(b => b.onclick = () => openFilm(b.dataset.f, b.dataset.p, b.dataset.c));
  fil.innerHTML = ['All', ...caps].map((b, i) => `<button type="button" aria-pressed="${!i}">${esc(b)}</button>`).join('');
  $$('button', fil).forEach((f, i) => f.onclick = () => { $$('button', fil).forEach(x => x.setAttribute('aria-pressed', x === f)); $$('#walls article').forEach(a => a.hidden = i > 0 && a.dataset.cap !== caps[i - 1]); lay(); }); lay();
})();

/* ---------- live walls: Instagram and TikTok ---------- */
const IGU = `https://www.instagram.com/${C.feed.handle}/`, TTU = `https://www.tiktok.com/@${C.tiktok.handle}`;
$('#tt-follow').textContent = `Follow @${C.tiktok.handle}`; $('#tt-follow').href = TTU;
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.3-8.5 11.3z"/></svg>', TALK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 19.4l-1-3.6A8.4 8.4 0 1 0 16.4 19z"/></svg>';
fetch('feed.json?d=' + new Date().toISOString().slice(0, 13)).then(r => r.json()).then(d => {
  const g = $('#ig-grid'), more = $('#ig-more'), p0 = d.igp || {}, t0 = d.ttp || {}, num = n => n.toLocaleString('en-US');
  $('#ig-head').innerHTML = `<a class="ig-ava" href="${IGU}" target="_blank" rel="noopener" aria-label="Open the Instagram profile"><img src="${A}feed/_ig.webp" alt=""></a><div class="ig-id"><h4><a href="${IGU}" target="_blank" rel="noopener">${esc(C.feed.handle)}</a></h4><ul class="ig-n">${[['posts', p0.posts], ['followers', p0.followers], ['following', p0.following]].filter(x => x[1]).map(([k, v]) => `<li><b>${esc(v)}</b> ${k}</li>`).join('')}</ul><p>Embrace a low-maintenance luxury ritual from Vietnamese heritage.</p>${d.at ? `<p class="ig-at">Updated ${new Date(d.at + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}</div><a class="btn small solid" href="${IGU}" target="_blank" rel="noopener">Follow</a>${(p0.hi || []).length ? `<ul class="ig-hi">${p0.hi.map((n, i) => `<li><img src="${A}feed/_hi${i}.webp" alt=""><span>${esc(n)}</span></li>`).join('')}</ul>` : ''}`;
  g.innerHTML = d.ig.map((p, i) => `<a href="https://www.instagram.com/p/${esc(p.c)}/" target="_blank" rel="noopener" data-i="${i}" aria-label="Instagram ${p.k}, ${i + 1} of ${d.ig.length}"><img src="${A}feed/${esc(p.c)}.webp" loading="lazy" alt="">${p.k === 'reel' ? '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>' : ''}<span class="ov">${p.n ? `<i>${HEART}${num(p.n)}</i>` : ''}${p.m ? `<i>${TALK}${num(p.m)}</i>` : ''}</span></a>`).join('');
  more.onclick = () => { g.classList.add('all'); more.hidden = true; };
  g.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault();
    const p = d.ig[+a.dataset.i], pics = Array.from({ length: p.s || 1 }, (_, i) => `${A}feed/${p.c}${i ? '_' + i : ''}.webp`);
    openPost(`<div class="ip"><div class="ip-p"><div class="ip-s" tabindex="0" aria-label="Pictures">${pics.map(s => `<img src="${esc(s)}" alt="">`).join('')}</div>${pics.length > 1 ? `<div class="ip-nav"><button type="button" class="arw" data-d="-1" aria-label="Previous"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span>1 of ${pics.length}</span><button type="button" class="arw" data-d="1" aria-label="Next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>` : ''}</div><div class="ip-t"><p class="ip-h"><img src="${A}feed/_ig.webp" alt=""><b>${esc(C.feed.handle)}</b>${p.t ? `<time>${new Date(p.t * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</time>` : ''}</p><p class="ip-n">${p.n ? `<span>${HEART}${num(p.n)} likes</span>` : ''}${p.m ? `<span>${TALK}${num(p.m)} comments</span>` : ''}</p><p class="ip-x">${esc(p.x).replace(/\n/g, '<br>')}</p>${(p.cm || []).length ? `<h5>From the comments</h5><ul>${p.cm.map(c => `<li>${esc(c[0])}</li>`).join('')}</ul>` : ''}<a class="btn small" href="${a.href}" target="_blank" rel="noopener">Open on Instagram</a></div></div>`);
    const s = $('.ip-s', post), n = $('.ip-nav span', post); if (n) { s.onscroll = () => n.textContent = `${Math.round(s.scrollLeft / s.clientWidth) + 1} of ${pics.length}`; $$('.ip-nav button', post).forEach(b => b.onclick = () => s.scrollBy({ left: b.dataset.d * s.clientWidth, behavior: calm ? 'auto' : 'smooth' })); }
  });
  $('#tt-head').innerHTML = `<img src="${A}feed/_tt.webp" alt=""><div><h3>${esc(C.tiktok.handle)}</h3><ul class="ig-n">${[['followers', t0.followers], ['likes', t0.likes]].filter(x => x[1]).map(([k, v]) => `<li><b>${esc(v)}</b> ${k}</li>`).join('')}</ul>${t0.bio ? `<p lang="vi">${esc(t0.bio)}</p>` : ''}</div>${icon('tiktok')}`;
  $('#tt-grid').innerHTML = d.tt.slice(0, 8).map(v => `<a href="${TTU}/video/${esc(v.id)}" target="_blank" rel="noopener" aria-label="${esc(v.x || 'TikTok post')}"><img src="${A}feed/tt_${esc(v.id)}.webp" loading="lazy" alt=""></a>`).join('');
}).catch(() => { $('.ig').hidden = true; });

/* ---------- press, as a room ---------- */
(() => {
  const ring = $('#ring'), wrap = ring.parentElement, P = C.press.items, N = P.length, step = 360 / N;
  const cards = P.map(p => { const a = document.createElement('a'); a.href = safe(p.url).replace(/&amp;/g, '&'); a.target = '_blank'; a.rel = 'noopener'; a.draggable = false; a.className = p.img ? '' : 'plain'; a.innerHTML = `<strong>${esc(p.name)}</strong>${p.img ? `<div><img src="${esc(p.img)}" loading="lazy" draggable="false" alt=""></div>` : ''}<span>${esc(p.head)}</span><small>${esc(p.kind)}</small>`; ring.append(a); return a; });
  let R, rot = 0, vel = 0, down = null, moved = 0, hover = false, vis = false, live = false, goal = null;
  const place = () => { ring.style.transform = `translateZ(${R * .7}px) rotateY(${rot}deg)`; cards.forEach((c, i) => { const a = ((i * step + rot) % 360 + 540) % 360 - 180; c.style.visibility = Math.abs(a) < 82 ? '' : 'hidden'; }); };
  const size = () => { const w = innerWidth < 700 ? 220 : Math.min(300, innerWidth * .21); R = Math.max(w * 2.4, N * (w + 18) / (2 * Math.PI)); wrap.style.perspective = R + 'px'; wrap.style.setProperty('--w', w + 'px'); cards.forEach((c, i) => c.style.transform = `translate(-50%,-50%) rotateY(${i * step}deg) translateZ(${-R}px)`); place(); };
  const loop = () => { if (goal !== null) { rot += (goal - rot) * .12; if (Math.abs(goal - rot) < .1) goal = null; } else if (down === null) { rot += vel; vel *= .95; if (!hover) rot += .045; } place(); if (vis) requestAnimationFrame(loop); else live = false; };
  wrap.addEventListener('pointerdown', e => { down = e.clientX; moved = 0; goal = null; });
  addEventListener('pointermove', e => { if (down === null) return; const d = e.clientX - down; down = e.clientX; moved += Math.abs(d); vel = -d * .05; rot += vel; if (calm) place(); });
  addEventListener('pointerup', () => down = null); addEventListener('pointercancel', () => down = null);
  wrap.addEventListener('click', e => { if (moved > 6) e.preventDefault(); }, true);
  wrap.addEventListener('mouseenter', () => hover = true); wrap.addEventListener('mouseleave', () => hover = false);
  cards.forEach((c, i) => c.addEventListener('focus', () => { if (!c.matches(':focus-visible')) return; const t = -i * step; goal = t + Math.round((rot - t) / 360) * 360; wrap.scrollLeft = 0; if (calm) { rot = goal; goal = null; place(); } }));
  addEventListener('resize', size); size();
  onSee(wrap, () => $$('img', ring).forEach(i => i.loading = 'eager'), { rootMargin: '1200px' });
  if (!calm) new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !live) { live = true; requestAnimationFrame(loop); } }).observe(wrap);
})();

/* ---------- sentiment ---------- */
(() => {
  const L = C.love, s = Math.max(0, Math.min(100, +L.score || 0));
  $('#score').innerHTML = `<svg viewBox="-150 -150 300 300" role="img" aria-label="${esc(L.scoreName)}: ${s} out of 100">${Array.from({ length: 100 }, (_, i) => `<line class="${i < s ? 'ok' : ''}" style="--d:${i * 11}ms" y1="-116" y2="-143" transform="rotate(${i * 3.6})"/>`).join('')}<text y="22" text-anchor="middle">${s}</text><text y="52" text-anchor="middle" class="of">out of 100</text></svg><h4>${esc(L.scoreName)}</h4><p class="quiet">${md(L.scoreNote)}</p>`;
  onSee($('#score'), e => e.target.classList.add('in'), { threshold: .4 });
  const deck = $('#deck'), D = L.cards, N = D.length; let at = 0, sx = null, auto = null;
  deck.innerHTML = D.map(c => `<article><figure><img src="${esc(c.img)}" loading="lazy" draggable="false" alt="">${c.cap ? `<figcaption>${esc(c.cap)}</figcaption>` : ''}</figure><div>${+c.stars ? `<p class="stars" role="img" aria-label="${+c.stars} out of 5 stars">${'★'.repeat(+c.stars)}<span>${'★'.repeat(5 - c.stars)}</span></p>` : '<p class="stars tagd">Social comment</p>'}<blockquote>${esc(c.text)}</blockquote><footer>${esc(c.who)}${c.url ? ` <a href="${safe(c.url)}"${out(c.url)}>See the post</a>` : ''}</footer></div></article>`).join('');
  const cards = [...deck.children];
  const show = d => { at = (at + d + N) % N; cards.forEach((c, i) => { const k = (i - at + N) % N, last = k === N - 1 && d > 0; c.style.setProperty('--k', Math.min(k, 4)); c.style.zIndex = N - k; c.classList.toggle('out', last); c.classList.toggle('far', k > 3 && !last); c.inert = k !== 0; }); $('#deck-n').textContent = `${at + 1} of ${N}`; };
  const stop = () => { clearInterval(auto); auto = 0; };
  $$('[data-deck]').forEach(b => b.onclick = () => { stop(); show(+b.dataset.deck); });
  deck.addEventListener('pointerdown', e => { if (!e.target.closest('a')) sx = e.clientX; }); addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) { stop(); show(d < 0 ? 1 : -1); } else if (deck.contains(e.target) && Math.abs(d) < 5) { stop(); show(1); } }); addEventListener('pointercancel', () => sx = null);
  deck.addEventListener('pointerenter', stop); show(0);
  if (!calm) onSee(deck, () => { if (auto === null) auto = setInterval(() => document.hidden || show(1), 4200); }, { threshold: .5 });
})();

/* ---------- campaigns ---------- */
(() => {
  const K = C.campaigns.items, kvs = $('#kvs'), brands = [...new Set(K.map(c => c.brand))]; let at = 0;
  const box = sheet('#camp-d', d => { const L = B.map((b, i) => b.hidden ? -1 : i).filter(i => i >= 0); show(L[(L.indexOf(at) + d + L.length) % L.length]); });
  kvs.innerHTML = K.map(c => `<button type="button" aria-haspopup="dialog"><span class="kv"><span class="kv-l"><img src="${esc(c.logo)}" alt="${esc(c.brand)}"></span><span class="kv-p"><img src="${esc(c.kv)}" loading="lazy" alt=""></span><span class="kv-t"><b>${esc(c.title)}</b><small>${esc(c.when)}</small></span></span></button>`).join('');
  const B = $$('button', kvs);
  function show(i) {
    at = i; const c = K[i];
    box.fill(`<div class="camp"><div class="camp-top"><div><p class="ck">${esc(c.brand)}, ${esc(c.when)}</p><h3>${esc(c.title)}</h3><p class="ck">${esc(c.kind)}</p></div><p class="big">${esc(c.big)}<small>${md(c.note)}</small></p></div>
    <div class="camp-idea"><div><h4>The challenge</h4><p>${md(c.brief)}</p></div><div><h4>The insight</h4><p>${md(c.insight)}</p></div><div><h4>The idea</h4><p class="call">${md(c.call)}</p></div></div>
    <div class="camp-out"><h4>Out in the world</h4>${(c.out || []).map((o, k) => `<div class="chan"><div><h5>${esc(o.name)}</h5><p>${md(o.role)}</p></div><div class="strip" tabindex="0" aria-label="${esc(o.name)}">${o.pics.map((p, i) => p.url ? `<a href="${safe(p.url)}"${out(p.url)} aria-label="Open this post on Instagram"><img src="${esc(p.img)}" loading="lazy" alt=""></a>` : `<button type="button" data-k="${k}" data-i="${i}" aria-label="${p.video ? 'Play the film' : 'Enlarge'}"><img src="${esc(p.img)}" loading="lazy" alt="">${p.video ? PLAY : ''}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="camp-mid"><div><h4>How it came to life</h4><ul class="dash">${c.ran.map(x => `<li>${md(x)}</li>`).join('')}</ul></div><div><h4>What it moved</h4><ul class="dash">${c.outcome.map(x => `<li>${md(x)}</li>`).join('')}</ul></div><div><h4>What it took from me</h4><p>${esc(c.skills)}</p></div></div></div>`, `<img src="${esc(c.logo)}" alt="${esc(c.brand)}"><p>${esc(c.title)}</p>`);
    $$('.strip button', box.body).forEach(b => b.onclick = () => { const o = c.out[+b.dataset.k], p = o.pics[+b.dataset.i], L = o.pics.filter(x => !x.url && !x.video); p.video ? openFilm(p.video, p.img, c.title) : openViewer(L.map(x => [x.img, o.name]), L.indexOf(p)); });
    if (draft) sessionStorage.draftCamp = i;
  }
  B.forEach((b, i) => b.onclick = () => { show(i); box.open(); });
  box.d.addEventListener('close', () => { if (draft) delete sessionStorage.draftCamp; });
  const fil = $('#camp-filter');
  fil.innerHTML = ['All', ...brands].map((b, i) => `<button type="button" aria-pressed="${!i}">${esc(b)}</button>`).join('');
  $$('button', fil).forEach((f, i) => f.onclick = () => { $$('button', fil).forEach(x => x.setAttribute('aria-pressed', x === f)); K.forEach((c, k) => B[k].hidden = i > 0 && c.brand !== brands[i - 1]); kvs.scrollLeft = 0; });
  if (draft && sessionStorage.draftCamp && B[+sessionStorage.draftCamp]) B[+sessionStorage.draftCamp].click(); // the editor reloads the preview after each change
})();

/* ---------- agents ---------- */
const G = { does: '<path d="M4 12h4l3-7 4 14 3-7h2"/>', built: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>', effect: '<path d="M4 18l6-6 4 4 6-8M15 8h5v5"/>' };
const play = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !calm) v.play().catch(() => {}); else v.pause(); }), { threshold: .3 });
{ const row = dup => C.agents.stack.map(n => `<li${dup ? ' aria-hidden="true" class="dup"' : ''}>${icon(n)}<span>${esc(NAMES[n] || n)}</span></li>`).join(''); $('#stack').innerHTML = row() + row(true); }
$('#agent-list').innerHTML = C.agents.items.map(a => `<article class="agent"><div class="ag-shot">${a.video ? `<video src="${esc(a.video)}" poster="${esc(a.poster)}" muted loop playsinline preload="none" ${calm ? 'controls' : ''} aria-label="Short walk through ${esc(a.tab)}"></video>` : `<img src="${esc(a.poster)}" loading="lazy" alt="">`}</div><div class="ag-copy"><p class="ck">${esc(a.tab)}</p><h3>${md(a.h)}</h3><p>${md(a.p)}</p><dl>${[['does', 'What it does'], ['built', 'How it is built'], ['effect', 'What the brand gets']].map(([k, t]) => `<div><svg viewBox="0 0 24 24" aria-hidden="true">${G[k]}</svg><dt>${t}</dt><dd>${md(a[k])}</dd></div>`).join('')}</dl><p class="tl" aria-label="Built with ${esc(a.tools.map(t => NAMES[t] || t).join(', '))}">${a.tools.map(icon).join('')}</p></div></article>`).join('');
$$('#agent-list video').forEach(v => play.observe(v));
$('#cafe-repo').href = C.agents.cafeRepo;
$('#open-cafe').onclick = e => {
  const f = document.createElement('iframe'); f.src = C.agents.cafeUrl; f.title = 'The Insight Café live demo'; f.allow = 'fullscreen'; $('#cafe-frame').replaceChildren(f);
  const a = document.createElement('a'); a.className = 'btn solid'; a.href = f.src; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open it full screen'; e.currentTarget.replaceWith(a);
};

/* ---------- skills ---------- */
const sk = $('#skill');
const skHTML = s => `<div><h3>${md(s.h)}</h3><p>${md(s.p)}</p><p class="proof">${esc(s.proof)}</p>${s.link ? `<a class="btn small" href="${safe(s.link)}"${out(s.link)}>${esc(s.linkText || 'See the work')}</a>` : ''}</div><div><h4>How I do it</h4><ul class="how">${s.how.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`;
tabs($('#sk-tabs'), C.skills.items, 'tab', sk, s => {
  sk.innerHTML = skHTML(s); $('.btn', sk)?.addEventListener('click', () => s.cap && $$('#wall-filter button').find(b => b.textContent === s.cap)?.click()); refade(sk);
})(0);
/* the card keeps the height of the longest tab, so switching never jumps; shorter tabs sit in the middle */
const skFit = () => { const t = sk.cloneNode(false); t.removeAttribute('id'); Object.assign(t.style, { position: 'absolute', visibility: 'hidden', left: '-9999px', width: sk.offsetWidth + 'px', minHeight: '0' }); sk.parentNode.append(t);
  const h = Math.max(...C.skills.items.map(s => (t.innerHTML = skHTML(s), t.offsetHeight))); t.remove(); sk.style.setProperty('--sk-h', h + 'px'); };
document.fonts.ready.then(skFit); let skT; addEventListener('resize', () => { clearTimeout(skT); skT = setTimeout(skFit, 150); });

/* ---------- archive ---------- */
const box = $('#case'), boxIn = $('#case-in');
$('.x', box).onclick = () => box.close(); box.addEventListener('click', e => { if (e.target === box) box.close(); });
C.archive.items.forEach(a => {
  const li = document.createElement('li'), el = document.createElement(a.link ? 'a' : 'button');
  if (a.link) { el.href = a.link; if (out(a.link)) { el.target = '_blank'; el.rel = 'noopener'; } } else el.type = 'button';
  el.innerHTML = `<div class="shot"><img src="${esc(a.cover)}" width="1000" height="562" loading="lazy" alt=""></div><h3>${esc(a.title)}</h3><p>${esc(a.role)}</p><time>${esc(a.year)}</time><span class="go">${a.link ? 'Read the full case' : 'Open'}</span>`;
  if (!a.link) el.onclick = () => {
    const pics = (a.pics || []).map((p, i) => [p, a.pics.length > 1 ? `${a.title}, image ${i + 1}` : a.title]);
    boxIn.innerHTML = `<h2 id="case-h">${esc(a.title)}</h2><p class="quiet">${esc(a.role)}, ${esc(a.year)}</p><p class="sum">${md(a.sum)}</p><dl><dt>What I did</dt><dd><ul>${(a.did || []).map(d => `<li>${md(d)}</li>`).join('')}</ul></dd>${a.got ? `<dt>What came of it</dt><dd>${md(a.got)}</dd>` : ''}</dl>${gallery(pics)}`;
    wireGallery(boxIn, pics); box.showModal(); box.scrollTop = 0;
  };
  li.append(el); $('#arch').append(li);
});
$('#certs').innerHTML = C.archive.certs.map(c => `<li><a href="${safe(c.url)}"${out(c.url)}>${esc(c.name)}</a><span>${esc(c.by)}</span></li>`).join('');

/* ---------- poems and podcast ---------- */
$('#poems').innerHTML = C.words.poems.map(p => `<a href="${safe(p.link)}" lang="vi"><img src="${esc(p.img)}" loading="lazy" alt=""><span><strong>${esc(p.title)}</strong><small>${esc(p.year)}</small><em>${esc(p.line).replace(' / ', '<br>')}</em></span></a>`).join('');
const W0 = C.words;
$('#podcast').innerHTML = `<div class="pod-h"><h3 lang="vi"><em>${esc(W0.podName)}</em></h3><p>${md(W0.podText)}</p><a class="btn small" href="${safe(W0.podUrl)}"${out(W0.podUrl)}>Follow on Spotify</a></div><ul class="eps">${W0.episodes.map(e => `<li lang="vi"><iframe data-src="https://open.spotify.com/embed/episode/${esc(e.id)}?theme=0" title="${esc(e.title)}" height="152" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe></li>`).join('')}</ul>`;
onSee($('#podcast'), () => $$('#podcast iframe').forEach(f => f.src = f.dataset.src), { rootMargin: '600px' });

/* ---------- contact ---------- */
$('#topics').insertAdjacentHTML('beforeend', C.contact.topics.map((t, i) => `<label class="chip"><input type="radio" name="topic" value="${esc(t)}"${i ? '' : ' checked'}><span>${esc(t)}</span></label>`).join(''));
const form = $('#form'), status = $('.status');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const bad = $$('input[required],textarea[required]', form).filter(f => { const x = !f.value.trim() || !f.checkValidity(); f.setAttribute('aria-invalid', x); return x; });
  if (bad.length) { status.textContent = bad[0].name === 'email' ? 'Please check your email address.' : `Please add your ${bad[0].name}.`; bad[0].focus(); return; }
  const d = Object.fromEntries(new FormData(form)), F = window.CONTACT, b = new URLSearchParams(); for (const k in F.fields) b.append(F.fields[k], d[k]);
  const btn = $('button[type=submit]', form); btn.disabled = true; status.textContent = 'Sending…';
  try { await fetch(F.formAction, { method: 'POST', mode: 'no-cors', body: b }); form.reset(); status.textContent = 'Thanks for your message. I truly appreciate it!'; }
  catch { status.textContent = `That did not go through. Please write to ${C.site.email}.`; }
  btn.disabled = false;
});

/* ---------- the brand's logo stays in the corner while its work is on screen ---------- */
(() => {
  const t = $('#brandtag'), Z = ['#results', '#rebrand', '#aesop-wall', '#feed', '#press', '#love'].map(z => $(z)).filter(Boolean); let on = null, tick = 0;
  const look = () => { tick = 0; const y = innerHeight * .55, v = Z.some(z => { const r = z.getBoundingClientRect(); return r.top < y && r.bottom > y; }); if (v !== on) { on = v; t.classList.toggle('on', v); } };
  addEventListener('scroll', () => { tick ||= requestAnimationFrame(look); }, { passive: true }); look();
})();

/* ---------- words arrive softly as they scroll in: titles word by word, their intro as one ---------- */
if (!calm && !draft) {
  const words = el => { let n = 0; const walk = x => [...x.childNodes].forEach(c => { if (c.nodeType === 1) return walk(c); if (c.nodeType !== 3 || !c.data.trim()) return; const f = document.createDocumentFragment(); c.data.split(/(\s+)/).forEach(t => { if (!t.trim()) return f.append(t); const w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--n', n++); w.textContent = t; f.append(w); }); c.replaceWith(f); }); walk(el); };
  const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); see.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('section:not(#home) h2, .ch, .aesop-copy h4, .cafe h3').forEach(e => { words(e); e.classList.add('rise'); see.observe(e); });
  /* press cards open out like a hand of cards; each agent walks in, screen first */
  const enter = (e, at) => new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { e.classList.add('here'); o.disconnect(); } }, { threshold: at }).observe(e);
  const room = $('.ring-wrap'); if (room) { room.classList.add('deal'); $$('.ring>a', room).forEach((c, i, all) => c.style.setProperty('--o', Math.min(i, all.length - i, 5))); enter(room, .3); }
  $$('.agent').forEach(a => { a.classList.add('walk'); enter(a, .22); });
  $$('.stack, .cafe').forEach(a => { a.classList.add('walk'); enter(a, .15); });
  const br = $('#bridge p'); if (br) { words(br); br.classList.add('rise'); see.observe(br); }
  $$('.head-side>p, .intro-side>p, .ch-head>p, .aesop-copy p, .about .say, .about .say~p, .tt-copy p, .camp-idea p').forEach(e => { e.classList.add('soft'); see.observe(e); });
}
})();
