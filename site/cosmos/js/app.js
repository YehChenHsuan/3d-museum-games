/* 宇宙探索館 — 主程式：畫面切換、任務流程（開場 → 動手 → 猜猜看 → 動畫解說 → 星星）、設定 */
'use strict';

const ZONE = Object.fromEntries(ZONES.map(z => [z.id, z]));
const App = { screen: 'title', mission: null, scene: null, api: null, run: null, cardReplay: null, catMood: 'happy', explain: null, icons: [], t: 0 };
const ICON = (id, cls = '') => `<svg class="${cls}"><use href="#${id}"/></svg>`;
const starRow = n => `<span class="stars3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;

/* ================= 畫面切換 ================= */
const PARENT = { map: 'title', play: 'map', book: 'title' };
function show(name, push = true) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
  const prev = App.screen; App.screen = name;
  document.body.dataset.screen = name;
  if (push && !Museum.embedded && name !== prev) { try { name === 'title' ? history.replaceState({ s: name }, '') : history.pushState({ s: name }, ''); } catch (e) { } }
  if (name === 'play') requestAnimationFrame(() => Stage.resize());
}
window.addEventListener('popstate', () => {
  if (!$('#modal').hidden) { closeModal(); return; }
  if (App.screen === 'play') leavePlay(false);
  else if (App.screen === 'book') { renderMap(); show(App.bookFrom || 'title', false); }
  else if (App.screen === 'map') show('title', false);
});
function goBack() {
  if (!Museum.embedded && history.state && history.state.s === App.screen) { try { history.back(); return; } catch (e) { } }
  if (App.screen === 'play') leavePlay(false);
  else if (App.screen === 'book') { renderMap(); show(App.bookFrom || 'title', false); }
  else show(PARENT[App.screen] || 'title', false);
}

/* ================= 舞台（Canvas） ================= */
const Stage = {
  cv: $('#stage'), g: null, W: 800, H: 500, P: false, scale: 1, ox: 0, oy: 0, cssW: 0, cssH: 0, dpr: 1,
  resize() {
    const wrap = $('#stage-wrap'), w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const oldW = this.W, oldH = this.H;
    this.cssW = w; this.cssH = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    if (w >= h * 1.05) { this.H = 500; this.W = Math.round(clamp(500 * w / h, 600, 980)); }
    else { this.W = 500; this.H = Math.round(clamp(500 * h / w, 520, 860)); }
    this.P = this.W < this.H;
    this.scale = Math.min(w / this.W, h / this.H);
    this.ox = (w - this.W * this.scale) / 2; this.oy = (h - this.H * this.scale) / 2;
    this.g = this.cv.getContext('2d');
    if (App.api) {
      const changed = Math.abs(oldW - this.W) > 30 || Math.abs(oldH - this.H) > 30;
      syncApiSize();
      // 螢幕轉向或大小差很多時，重新擺一次場景（還沒成功才重擺）
      if (changed && App.mission && !App.api.ended && !App.preview) startScene(App.mission, true, false);
      else if (changed && App.mission && App.preview) startScene(App.mission, false, true);
    }
  },
  point(e) {
    const r = this.cv.getBoundingClientRect();
    return [(e.clientX - r.left - this.ox) / this.scale, (e.clientY - r.top - this.oy) / this.scale];
  },
};
// 說明框的高度是固定的：字太多時把字縮小一點，畫面才不會跟著變大變小
function fitGuide() {
  const b = $('#guide-bubble'), el = $('#guide-text'); if (!b || !el) return;
  el.style.fontSize = '';
  if (!b.clientHeight) return;
  const cs = getComputedStyle(b), room = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  let fs = parseFloat(getComputedStyle(el).fontSize) || 16, n = 0;
  while (el.offsetHeight > room + 1 && fs > 11 && n++ < 14) { fs -= 0.75; el.style.fontSize = fs + 'px'; }
}
function countButtons() { const c = $('#controls'); if (c) c.classList.toggle('many', c.children.length >= 3); }
function syncApiSize() {
  const a = App.api; if (!a) return;
  a.W = Stage.W; a.H = Stage.H; a.P = Stage.P;
  a.view = { x0: -Stage.ox / Stage.scale, y0: -Stage.oy / Stage.scale, x1: (Stage.cssW - Stage.ox) / Stage.scale, y1: (Stage.cssH - Stage.oy) / Stage.scale };
}
window.addEventListener('resize', () => { if (App.screen === 'play') Stage.resize(); Bg.resize(); });
if (window.ResizeObserver) {
  new ResizeObserver(() => { if (App.screen === 'play') Stage.resize(); }).observe($('#stage-wrap'));
  new ResizeObserver(() => { if (App.screen === 'play') fitGuide(); }).observe($('#guide-bubble'));
}

{
  const cv = Stage.cv; let pid = null;
  cv.addEventListener('pointerdown', e => {
    Sfx.unlock();
    const a = App.api, s = App.scene; if (!a || !s || a.busy || a.ended || App.preview) return;
    e.preventDefault(); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (err) { }
    const [x, y] = Stage.point(e); a.hintPt = null;
    try { s.down && s.down(x, y); } catch (err) { console.error(err); }
  });
  cv.addEventListener('pointermove', e => {
    const a = App.api, s = App.scene; if (!a || !s || a.busy || a.ended || e.pointerId !== pid) return;
    const [x, y] = Stage.point(e);
    try { s.move && s.move(x, y); } catch (err) { console.error(err); }
  });
  const end = e => {
    if (e.pointerId !== pid) return; pid = null;
    const a = App.api, s = App.scene; if (!a || !s || a.busy || a.ended) return;
    const [x, y] = Stage.point(e);
    try { s.up && s.up(x, y); } catch (err) { console.error(err); }
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('contextmenu', e => e.preventDefault());
}

/* 給任務場景用的工具 */
function makeApi(m) {
  const controls = $('#controls');
  const api = {
    W: Stage.W, H: Stage.H, P: Stage.P, view: { x0: 0, y0: 0, x1: Stage.W, y1: Stage.H },
    t: 0, assist: false, ended: false, busy: false, timers: [], parts: [], hintPt: null, shakeT: 0, shakeM: 0, stepText: '',
    sfx: Sfx,
    say(text, o = {}) {
      api.stepText = text;
      const el = $('#guide-text'); el.textContent = text; fitGuide();
      const b = $('#guide-bubble'); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
      if (!o.quiet && !App.preview) Voice.speak(text);
    },
    after(sec, fn) { api.timers.push({ at: api.t + sec, fn }); },
    button(label, fn, o = {}) {
      const el = H('button', { class: 'btn ' + (o.kind === 'soft' ? 'btn-soft' : o.kind === 'go' ? 'btn-green' : 'btn-primary'), html: `<span>${label}</span>` }, controls); countButtons();
      el.addEventListener('click', () => { if (api.busy || api.ended || App.preview) return; Sfx.unlock(); Sfx.click(); api.hintPt = null; try { fn(); } catch (err) { console.error(err); } });
      return { el, label(s) { el.firstChild.textContent = s; }, show(on) { el.hidden = !on; }, enable(on) { el.disabled = !on; }, remove() { el.remove(); countButtons(); } };
    },
    // 按住不放的按鈕（例如加熱、噴射）
    holdButton(label, onDown, onUp, o = {}) {
      const el = H('button', { class: 'btn btn-hold ' + (o.kind === 'soft' ? 'btn-soft' : 'btn-primary'), html: `<span>${label}</span>` }, controls); countButtons();
      let held = false;
      const down = e => { if (api.busy || api.ended || App.preview) return; e.preventDefault(); Sfx.unlock(); held = true; el.classList.add('held'); api.hintPt = null; try { el.setPointerCapture(e.pointerId); } catch (err) { } onDown(); };
      const up = () => { if (!held) return; held = false; el.classList.remove('held'); onUp && onUp(); };
      el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
      el.addEventListener('contextmenu', e => e.preventDefault());
      return { el, get held() { return held; }, show(on) { el.hidden = !on; }, label(s) { el.firstChild.textContent = s; } };
    },
    clearButtons() { controls.innerHTML = ''; countButtons(); },
    // 提示的小手：點一下（x,y 可以是函式）或拖曳
    point(x, y) { api.hintPt = { kind: 'tap', a: typeof x === 'function' ? x : () => [x, y], t0: api.t }; },
    pointDrag(x1, y1, x2, y2) { api.hintPt = { kind: 'drag', a: typeof x1 === 'function' ? x1 : () => [x1, y1, x2, y2], t0: api.t }; },
    pointBtn(handle) { $$('#controls .btn').forEach(b => b.classList.remove('nudge')); if (handle && handle.el) { handle.el.classList.add('nudge'); } },
    pointOff() { api.hintPt = null; },
    burst(x, y, o = {}) {
      const n = o.n || 14;
      for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(40, 170) * (o.speed || 1); api.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.5, 1), age: 0, r: rand(3, 7) * (o.size || 1), c: o.colors ? o.colors[i % o.colors.length] : (o.color || '#ffe066'), g: o.gravity || 0 }); }
    },
    shake(m = 8, d = 0.4) { api.shakeM = m; api.shakeT = d; },
    success(text) { if (api.ended) return; api.ended = true; api.hintPt = null; onSuccess(text || m.win); },
    fail(text, why, o = {}) { if (api.ended || api.busy) return; App.run.fails++; onFail(text, why, o); },
    seen(id) { return Store.see(id); },
    mood(x) { App.catMood = x; },
  };
  return api;
}

function startScene(m, isRetry, preview = false) {
  closeCard();
  $('#controls').innerHTML = '';
  App.preview = preview;
  const api = makeApi(m); App.api = api; syncApiSize();
  App.catMood = 'happy';
  try { App.scene = m.setup(api) || {}; } catch (err) { console.error(err); App.scene = {}; api.say('這個任務出了點小問題，請按上面的重來按鈕再試一次。'); }
  if (isRetry) Sfx.pop();
}

/* ================= 主迴圈 ================= */
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000)); lastNow = now; App.t += dt;
  try {
    if (App.screen === 'play') drawStage(dt); else Bg.draw(App.t);
    drawExtras(dt);
  } catch (err) { if (!frame.warned) { frame.warned = true; console.error(err); } }
  requestAnimationFrame(frame);
}
function drawStage(dt) {
  const g = Stage.g, a = App.api, s = App.scene; if (!g || !a) return;
  if (!App.preview && !a.busy) {
    a.t += dt;
    if (a.timers.length) { const due = a.timers.filter(x => x.at <= a.t); a.timers = a.timers.filter(x => x.at > a.t); for (const x of due) { try { x.fn(); } catch (err) { console.error(err); } } }
  } else if (App.preview) a.t += dt * 0.5;
  g.setTransform(Stage.dpr, 0, 0, Stage.dpr, 0, 0);
  Art.space(g, 0, 0, Stage.cssW, Stage.cssH, App.t, App.mission ? App.mission.zone : 'title');
  let sx = 0, sy = 0;
  if (a.shakeT > 0) { a.shakeT -= dt; sx = rand(-1, 1) * a.shakeM; sy = rand(-1, 1) * a.shakeM; }
  g.translate(Stage.ox + sx, Stage.oy + sy); g.scale(Stage.scale, Stage.scale);
  g.save();
  try { s && s.draw && s.draw(g, a.t, (App.preview || a.busy) ? 0 : dt); } catch (err) { if (!s.warned) { s.warned = true; console.error(err); } }
  g.restore();
  // 火花
  if (a.parts.length) {
    for (const p of a.parts) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= 0.985; p.vy *= 0.985; }
    a.parts = a.parts.filter(p => p.age < p.life);
    for (const p of a.parts) Art.sparkle(g, p.x, p.y, p.r * (1 - p.age / p.life) * 2, p.c, 1 - p.age / p.life);
  }
  // 提示小手
  const h = a.hintPt;
  if (h && !a.ended) {
    const ht = (a.t - h.t0) % 1.8; let p;
    try { p = h.a(); } catch (e) { p = null; }
    if (p) {
      if (h.kind === 'tap') { const press = ht % 0.9 < 0.4 ? 1 : 0; g.save(); g.globalAlpha = 0.9; Art.circle(g, p[0], p[1], 20 + (ht % 0.9) * 22, null, 'rgba(255,224,102,' + (0.9 - (ht % 0.9)) + ')', 4); g.restore(); Art.hand(g, p[0] + 4, p[1] + 6, 46, press); }
      else { const k = Ease.inOut(clamp(ht / 1.2, 0, 1)), x = lerp(p[0], p[2], k), y = lerp(p[1], p[3], k); g.save(); g.setLineDash([8, 9]); g.strokeStyle = 'rgba(255,224,102,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); g.restore(); Art.circle(g, p[2], p[3], 16, null, 'rgba(255,224,102,.9)', 4); Art.hand(g, x + 4, y + 6, 46, ht < 1.3 ? 1 : 0); }
    }
  }
}
// 導覽的太空喵、卡片上的小圖示、解說動畫
function drawExtras(dt) {
  if (App.screen === 'play') {
    const cv = $('#guide-cat'), g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    Art.cat(g, 80, 96, 132, { t: App.t, pose: App.catMood === 'joy' ? 'jump' : 'wave', mood: App.catMood });
  } else if (App.screen === 'title') {
    const cv = $('#title-cat'), g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    Art.cat(g, 160, 186, 250, { t: App.t, pose: 'float', mood: 'happy' });
  }
  if (App.icons.length) {
    App.icons = App.icons.filter(ic => ic.cv.isConnected);
    for (const ic of App.icons) { const g = ic.cv.getContext('2d'), s = ic.cv.width; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s, s); Art.icon(g, ic.key, s, App.t); }
  }
  const ex = App.explain;
  if (ex) {
    if (!ex.cv.isConnected) { App.explain = null; return; }
    const g = ex.cv.getContext('2d'), k = ex.cv.width / 400;
    ex.t += dt; ex.lt += dt;
    g.setTransform(k, 0, 0, k, 0, 0);
    Art.space(g, 0, 0, 400, 240, App.t, ex.zone);
    g.save();
    try { ex.draw(g, { t: ex.t, i: Math.max(0, ex.i), lt: ex.i < 0 ? 0 : ex.lt, W: 400, H: 240, n: ex.n }); } catch (err) { if (!ex.warned) { ex.warned = true; console.error(err); } }
    g.restore();
  }
}
// 會動的小圖示（卡片上用）
function liveIcon(key, px, cls = '') {
  const cv = H('canvas', { class: 'icv ' + cls, width: px * 2, height: px * 2, 'aria-hidden': 'true' });
  cv.style.width = px + 'px'; cv.style.height = px + 'px';
  App.icons.push({ cv, key });
  return cv;
}
// 不會動的小圖示（地圖、護照用）
function stillIcon(key, px, cls = '') {
  const cv = H('canvas', { class: 'icv ' + cls, width: px * 2, height: px * 2, 'aria-hidden': 'true' });
  try { Art.icon(cv.getContext('2d'), key, px * 2, 1.2); } catch (e) { }
  return cv;
}

/* ================= 標題和地圖的背景 ================= */
const Bg = {
  cv: $('#bgc'), g: null, w: 0, h: 0,
  resize() { const d = Math.min(window.devicePixelRatio || 1, 2); this.w = innerWidth; this.h = innerHeight; this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d); this.g = this.cv.getContext('2d'); this.d = d; },
  draw(t) {
    const g = this.g; if (!g) return; const w = this.w, h = this.h, u = Math.min(w, h);
    g.setTransform(this.d, 0, 0, this.d, 0, 0);
    Art.space(g, 0, 0, w, h, t, 'title');
    if (App.screen === 'title') {
      Art.planet(g, 'saturn', w * 0.86, h * 0.2 + Math.sin(t * 0.6) * 6, u * 0.07, t, { face: true });
      Art.planet(g, 'earth', w * 0.1, h * 0.78 + Math.sin(t * 0.5 + 2) * 6, u * 0.085, t, { face: true });
      Art.moon(g, w * 0.1 + Math.cos(t * 0.5) * u * 0.15, h * 0.78 + Math.sin(t * 0.5) * u * 0.06, u * 0.022, { glow: false });
      Art.planet(g, 'mars', w * 0.16, h * 0.16 + Math.sin(t * 0.7 + 1) * 5, u * 0.04, t, { face: true });
      Art.planet(g, 'jupiter', w * 0.9, h * 0.84 + Math.sin(t * 0.4 + 3) * 6, u * 0.1, t, { face: true, mood: 'joy' });
      const k = (t * 0.07) % 1.6; if (k < 1) Art.comet(g, w * (1.1 - k * 1.3), h * (-0.05 + k * 0.5), u * 0.012, -0.36, u * 0.16, t);
    }
  },
};
Bg.resize();

/* ================= 地圖 ================= */
function renderMap() {
  const body = $('#map-body'); body.innerHTML = '';
  $('#map-stars').innerHTML = `<i>★</i> ${Store.totalStars()}`;
  // 太陽系展示廳
  const seen = Store.data.seen.length, gal = H('button', { class: 'gallery-card' }, body);
  gal.appendChild(stillIcon('gallery', 72));
  H('div', { class: 'gc-text', html: `<b>太陽系展示廳</b><span>點一點，聽太陽和行星自我介紹</span><span class="gc-meter"><i style="width:${seen / GALLERY.bodies.length * 100}%"></i></span>` }, gal);
  H('span', { class: 'gc-count', text: `${seen}/${GALLERY.bodies.length}` }, gal);
  gal.addEventListener('click', () => { Sfx.unlock(); Sfx.click(); openMission(GALLERY); });
  const next = MISSIONS.find(m => !Store.starsOf(m.id));
  for (const z of ZONES) {
    const list = MISSIONS.filter(m => m.zone === z.id), done = list.filter(m => Store.starsOf(m.id)).length;
    const sec = H('section', { class: 'zone', style: { '--c': z.color, '--d': z.dark } }, body);
    H('div', { class: 'zone-head', html: `<h2>${z.name}</h2><span class="zone-count">${done}/${list.length}</span>${done === list.length ? `<span class="zone-badge">★ ${z.badge}</span>` : ''}` }, sec);
    const row = H('div', { class: 'zone-row' }, sec);
    for (const m of list) {
      const st = Store.starsOf(m.id);
      const b = H('button', { class: 'node' + (st ? ' done' : '') + (m === next ? ' next' : ''), 'data-id': m.id, 'aria-label': m.title }, row);
      const ball = H('span', { class: 'node-ball' }, b); ball.appendChild(stillIcon(m.icon, 76));
      H('span', { class: 'node-title', text: m.title }, b);
      H('span', { html: starRow(st) }, b);
      b.addEventListener('click', () => { Sfx.unlock(); Sfx.click(); openMission(m); });
    }
  }
}

/* ================= 任務流程 ================= */
function openMission(m) {
  Voice.stop();
  App.mission = m; App.run = { fails: 0, quizOk: false, hinted: false };
  $('#play-title').textContent = m.title;
  $('#guide-text').textContent = m.goal;
  document.body.classList.toggle('free', !!m.free);
  show('play');
  Stage.resize();
  fitGuide();
  if (m.free) { startScene(m, false, false); return; }
  startScene(m, false, true);   // 先畫好場景當背景，再蓋上開場卡片
  introCard(m);
}
function leavePlay(viaHistory = true) {
  Voice.stop(); closeCard();
  App.mission = null; App.scene = null; App.api = null; App.explain = null;
  $('#controls').innerHTML = '';
  document.body.classList.remove('free');
  renderMap(); show('map', false);
}
$('#btn-play-back').addEventListener('click', () => { Sfx.click(); goBack(); });
$('#btn-play-reset').addEventListener('click', () => {
  if (!App.mission || (App.api && App.api.ended)) return;
  Sfx.click(); Voice.stop(); startScene(App.mission, true, false);
});
$('#guide-bubble').addEventListener('click', () => { Sfx.unlock(); Sfx.click(); if (App.api) Voice.speak(App.api.stepText || App.mission.goal); });
$('#btn-hint').addEventListener('click', () => {
  const a = App.api, m = App.mission; if (!a || !m || a.ended || a.busy || App.preview) return;
  Sfx.unlock(); Sfx.star();
  App.run.hinted = true; a.assist = true;
  a.say('提示：' + m.hint);
  try { App.scene.hint && App.scene.hint(); } catch (err) { console.error(err); }
});

/* ---------- 卡片 ---------- */
function card(html, o = {}) {
  const ov = $('#overlay'), c = $('#card');
  c.className = 'card ' + (o.cls || '');
  c.innerHTML = html;
  c.dataset.say = o.say || '';
  App.cardReplay = null;
  c.scrollTop = 0;
  ov.hidden = false;
  if (App.api) App.api.busy = true;
  if (o.say) Voice.speak(o.say);
  return c;
}
function closeCard() { $('#overlay').hidden = true; $('#card').innerHTML = ''; $$('.quiz-confirm').forEach(x => x.remove()); App.explain = null; if (App.api) App.api.busy = false; }
function cardBtn(c, sel, fn) { const b = c.querySelector(sel); if (b) b.addEventListener('click', () => { Sfx.unlock(); Sfx.click(); fn(); }); }
function putIcon(c, sel, key, px) { const slot = c.querySelector(sel); if (slot) slot.appendChild(liveIcon(key, px)); }

function introCard(m) {
  const z = ZONE[m.zone];
  const c = card(`
    <span class="tag" style="--c:${z.color};--d:${z.dark}">${z.name}</span>
    <div class="big-icon"></div>
    <h2>${m.title}</h2>
    <p class="goal">${m.goal}</p>
    <div class="card-actions"><button class="btn btn-big btn-primary" data-a="go">${ICON('i-play')}<span>開始任務</span></button></div>`, { say: `${m.title}。${m.goal}` });
  putIcon(c, '.big-icon', m.icon, 108);
  cardBtn(c, '[data-a=go]', () => { Voice.stop(); startScene(m, false, false); });
}

function confetti() {
  const box = H('div', { class: 'confetti' }, $('#screen-play'));
  const cols = ['#ffd43b', '#ff8fbf', '#4dabf7', '#69db7c', '#b197fc', '#ff9f43'];
  for (let i = 0; i < 44; i++) H('i', { style: { left: rand(0, 100) + '%', background: cols[i % cols.length], animationDelay: rand(0, .6) + 's', transform: `rotate(${rand(0, 180)}deg)` } }, box);
  setTimeout(() => box.remove(), 2600);
}

function onFail(text, why, o) {
  const m = App.mission, a = App.api;
  a.busy = true; App.catMood = 'sad';
  Sfx.fail();
  const say = `哎呀，沒有成功！${text}${why ? '。' + why : ''}。沒關係，再試一次吧！`;
  setTimeout(() => {
    if (App.mission !== m || App.api !== a) return;
    const c = card(`
      <div class="big-icon"></div>
      <h2>哎呀！再試一次</h2>
      <p class="goal">${text}</p>
      ${why ? `<p class="why">${why}</p>` : ''}
      <div class="card-actions">
        <button class="btn btn-primary" data-a="retry">${ICON('i-redo')}<span>再試一次</span></button>
        <button class="btn btn-yellow" data-a="hint">${ICON('i-hint')}<span>看提示</span></button>
      </div>`, { cls: 'fail', say });
    putIcon(c, '.big-icon', 'darkcloud', 84);
    const retry = thenHint => {
      Voice.stop(); App.catMood = 'happy';
      if (o.keep) { closeCard(); try { App.scene.retry && App.scene.retry(); } catch (err) { console.error(err); } }
      else startScene(m, true, false);
      if (thenHint) setTimeout(() => $('#btn-hint').click(), 250);
      else if (o.keep && App.api.stepText) Voice.speak(App.api.stepText);
    };
    cardBtn(c, '[data-a=retry]', () => retry(false));
    cardBtn(c, '[data-a=hint]', () => retry(true));
  }, o.delay === undefined ? 600 : o.delay);
}

function onSuccess(text) {
  const m = App.mission, a = App.api;
  App.catMood = 'joy';
  Sfx.success(); confetti();
  if (m.free) return;
  setTimeout(() => {
    if (App.mission !== m || App.api !== a) return;
    const c = card(`
      <div class="big-icon"></div>
      <h2>任務成功！</h2>
      <p class="goal">${text}</p>
      <div class="card-actions"><button class="btn btn-big btn-primary" data-a="quiz"><span>猜猜看</span></button></div>`, { cls: 'success', say: `太棒了，任務成功！${text}。太空喵博士想問你一個問題喔！` });
    putIcon(c, '.big-icon', 'cat', 104);
    cardBtn(c, '[data-a=quiz]', () => quizCard(m));
  }, 1300);
}

function quizCard(m) {
  const q = m.quiz;
  const opts = shuffle(q.opts.map(o => Object.assign({}, o)));
  const letters = ['A', 'B', 'C', 'D'];
  const optSay = (o, k) => `${letters[k]}，${o.t}`;
  const c = card(`
    <p class="quiz-q">${q.q}</p>
    <button class="btn btn-soft btn-small quiz-listen" data-a="listen">${ICON('i-voice')}<span>再聽一次</span></button>
    <div class="quiz-opts">${opts.map((o, k) => `<button class="quiz-opt" data-k="${k}"><span class="abc">${letters[k]}</span><span class="qi"></span><span class="qt">${o.t}</span></button>`).join('')}</div>
    <p class="quiz-tip">點一個答案聽聽看，再按 ✔ 決定</p>`, { cls: 'quiz' });
  const btns = $$('.quiz-opt', c);
  btns.forEach((b, k) => b.querySelector('.qi').appendChild(liveIcon(opts[k].i, 56)));
  c.dataset.say = `${q.q}。` + opts.map((o, k) => optSay(o, k) + '。').join('') + '你覺得是哪一個呢？';
  let answered = false, readTok = 0, confirmBox = null;
  const clearReading = () => btns.forEach(r => r.classList.remove('reading'));
  // 依序唸題目和每個選項，唸到哪個選項就把它亮起來
  const readAll = async () => {
    const my = ++readTok; clearReading();
    await Voice.speak(q.q, { wait: true });
    for (let k = 0; k < opts.length; k++) {
      if (my !== readTok || answered || confirmBox) return;
      btns[k].classList.add('reading');
      await Voice.speak(optSay(opts[k], k), { wait: true });
      btns[k].classList.remove('reading');
    }
    if (my === readTok && !answered && !confirmBox) Voice.speak('你覺得是哪一個呢？點一下答案聽聽看！');
  };
  App.cardReplay = () => { if (confirmBox) Voice.speak(confirmBox.dataset.say); else readAll(); };
  readAll();
  cardBtn(c, '[data-a=listen]', () => { if (!answered) readAll(); });

  const closeConfirm = () => { if (confirmBox) { confirmBox.remove(); confirmBox = null; } clearReading(); };
  const commit = k => {
    if (answered) return; answered = true;
    closeConfirm(); Voice.stop(); readTok++;
    const o = opts[k];
    App.run.quizOk = !!o.ok;
    btns.forEach((x, j) => { if (opts[j].ok) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); else x.classList.add('dim'); });
    if (o.ok) Sfx.correct(); else Sfx.wrong();
    setTimeout(() => { if (App.mission === m) explainCard(m, o); }, 1100);
  };
  // 第一次點選項：先唸出這個選項，再跳出 ✔ / ✘ 讓小朋友確定
  const ask = k => {
    if (answered) return;
    readTok++; closeConfirm();
    const o = opts[k];
    btns[k].classList.add('reading');
    const say = `${optSay(o, k)}。你要選這個嗎？`;
    confirmBox = H('div', { class: 'quiz-confirm', role: 'dialog', 'aria-label': '確定要選這個答案嗎？' }, $('#overlay'));
    confirmBox.dataset.say = say;
    confirmBox.innerHTML = `
      <div class="qc-panel">
        <div class="qc-opt"><span class="abc">${letters[k]}</span><span class="qi"></span><span class="qt">${o.t}</span></div>
        <button class="qc-listen icon-btn" aria-label="再聽一次">${ICON('i-voice')}</button>
        <p class="qc-ask">要選這個嗎？</p>
        <div class="qc-btns">
          <button class="qc-no" aria-label="不要，再想想">✘</button>
          <button class="qc-yes" aria-label="就選這個">✔</button>
        </div>
      </div>`;
    confirmBox.querySelector('.qi').appendChild(liveIcon(o.i, 72));
    confirmBox.querySelector('.qc-yes').addEventListener('click', () => commit(k));
    confirmBox.querySelector('.qc-no').addEventListener('click', () => { Sfx.click(); Voice.stop(); closeConfirm(); });
    confirmBox.querySelector('.qc-listen').addEventListener('click', () => { Sfx.click(); Voice.speak(say); });
    Sfx.click();
    Voice.speak(say);
  };
  btns.forEach((b, k) => b.addEventListener('click', () => { Sfx.unlock(); ask(k); }));
}

function explainCard(m, chosen) {
  const right = m.quiz.opts.find(o => o.ok), ex = m.explain;
  const head = chosen.ok ? '答對了！你好厲害！' : '差一點點！沒關係，我們一起來看看。';
  const ans = chosen.ok ? '' : `正確答案是：${right.t}。`;
  const keys = []; ex.lines.forEach(l => { if (l[1] && !keys.includes(l[1])) keys.push(l[1]); });
  const c = card(`
    <div class="ex-head"><h2>${chosen.ok ? '答對了！' : '差一點點！'}</h2>${ans ? `<div class="ex-ans"><b>✔</b><span class="qi"></span><span>${right.t}</span></div>` : ''}</div>
    <div class="ex-stage-wrap"><canvas class="ex-stage" width="800" height="480" role="img" aria-label="${m.title}的原理動畫"></canvas></div>
    <div class="ex-keys">${keys.map((k, i) => `<span class="ex-key" data-i="${i}">${k}</span>`).join('')}</div>
    <div class="card-actions">
      <button class="btn btn-soft" data-a="again">${ICON('i-voice')}<span>再聽一次</span></button>
      <button class="btn btn-big btn-green" data-a="ok"><span>我聽懂了</span></button>
    </div>
    <button class="ex-text-toggle" data-a="text">文字說明（給大人）</button>
    <div class="ex-text" hidden><p>${ex.lines.map(l => l[0]).join('')}</p>${ex.fact ? `<p>${ex.fact}</p>` : ''}</div>`, { cls: 'explain' });
  if (ans) putIcon(c, '.ex-ans .qi', right.i, 40);
  const state = { cv: c.querySelector('.ex-stage'), draw: ex.draw, t: 0, lt: 0, i: -1, n: ex.lines.length, zone: m.zone };
  App.explain = state;
  const chips = $$('.ex-key', c);
  let tok = 0;
  const narrate = async () => {
    const my = ++tok;
    chips.forEach(ch => ch.classList.remove('now', 'seen'));
    state.i = -1; state.t = 0; state.lt = 0;
    await Voice.speak(head + ans, { wait: true });
    for (let i = 0; i < ex.lines.length; i++) {
      if (my !== tok || !state.cv.isConnected) return;
      state.i = i; state.lt = 0;
      const ki = keys.indexOf(ex.lines[i][1]);
      chips.forEach((ch, j) => { ch.classList.toggle('now', j === ki); if (j === ki) ch.classList.add('seen'); });
      await Voice.speak(ex.lines[i][0], { wait: true });
    }
    if (my === tok) chips.forEach(ch => { ch.classList.remove('now'); ch.classList.add('seen'); });
  };
  App.cardReplay = narrate;
  c.dataset.say = head + ans + ex.lines.map(l => l[0]).join('');
  narrate();
  cardBtn(c, '[data-a=again]', narrate);
  cardBtn(c, '[data-a=text]', () => { const t = c.querySelector('.ex-text'); t.hidden = !t.hidden; if (!t.hidden) t.scrollIntoView({ block: 'nearest' }); });
  cardBtn(c, '[data-a=ok]', () => { tok++; Voice.stop(); finishCard(m); });
}

function finishCard(m) {
  const stars = 1 + (App.run.quizOk ? 1 : 0) + 1;
  const before = Store.starsOf(m.id);
  Store.setStars(m.id, stars);
  const idx = MISSIONS.indexOf(m);
  const next = MISSIONS.slice(idx + 1).find(e => !Store.starsOf(e.id)) || MISSIONS.find(e => !Store.starsOf(e.id)) || MISSIONS[(idx + 1) % MISSIONS.length];
  const z = ZONE[m.zone];
  const zoneDone = MISSIONS.filter(e => e.zone === m.zone).every(e => Store.starsOf(e.id) > 0);
  const newBadge = zoneDone && before === 0;
  const allDone = MISSIONS.every(e => Store.starsOf(e.id) > 0) && before === 0;
  let say = `你得到了 ${stars} 顆星星！這張貼紙已經收進你的星際護照了。`;
  if (newBadge) say += `恭喜你，${z.name}的任務全部完成，你是${z.badge}！`;
  if (allDone) say += '哇！所有的太空任務都完成了，你是小小太空人！';
  const c = card(`
    <h2>任務完成！</h2>
    <div class="stars-big">${[1, 2, 3].map((n, i) => `<span class="${n <= stars ? '' : 'off'}" style="animation-delay:${i * 0.25}s">★</span>`).join('')}</div>
    <p class="star-why"><span><i>★</i>完成任務</span><span class="${App.run.quizOk ? '' : 'off'}"><i>★</i>答對問題</span><span><i>★</i>聽懂原理</span></p>
    ${newBadge ? `<p class="goal badge-new">新徽章：<b>${z.badge}</b></p>` : ''}
    <div class="sticker"></div>
    <div class="card-actions">
      <button class="btn btn-soft" data-a="map"><span>星際地圖</span></button>
      <button class="btn btn-soft" data-a="again">${ICON('i-redo')}<span>再玩一次</span></button>
      <button class="btn btn-primary" data-a="next"><span>下一個：${next.title}</span></button>
    </div>`, { cls: 'finish', say });
  putIcon(c, '.sticker', m.icon, 84);
  Sfx.fanfare(); [0, 1, 2].slice(0, stars).forEach(i => setTimeout(() => Sfx.star(), 300 + i * 250));
  cardBtn(c, '[data-a=map]', () => goBack());
  cardBtn(c, '[data-a=again]', () => openMission(m));
  cardBtn(c, '[data-a=next]', () => openMission(next));
}

/* ================= 星際護照 ================= */
function renderBook() {
  $('#book-stars').innerHTML = `<i>★</i> ${Store.totalStars()} / ${MISSIONS.length * 3}`;
  const br = $('#badge-row'); br.innerHTML = '';
  for (const z of ZONES) {
    const list = MISSIONS.filter(m => m.zone === z.id), got = list.every(m => Store.starsOf(m.id));
    H('div', { class: 'badge' + (got ? ' got' : ''), style: { '--c': z.color, '--d': z.dark }, html: `<b>★</b><span>${z.badge}</span><small>${list.filter(m => Store.starsOf(m.id)).length}/${list.length}</small>` }, br);
  }
  const gotG = Store.data.seen.length >= GALLERY.bodies.length;
  H('div', { class: 'badge' + (gotG ? ' got' : ''), style: { '--c': '#ffd43b', '--d': '#e3a400' }, html: `<b>★</b><span>太陽系小導遊</span><small>${Store.data.seen.length}/${GALLERY.bodies.length}</small>` }, br);
  const grid = $('#book-grid'); grid.innerHTML = '';
  for (const m of MISSIONS) {
    const st = Store.starsOf(m.id);
    const b = H('button', { class: 'sticker-card' + (st ? ' got' : ''), 'aria-label': m.title }, grid);
    b.appendChild(stillIcon(m.icon, 72));
    H('span', { class: 'sc-title', text: m.title }, b);
    H('span', { html: starRow(st) }, b);
    b.addEventListener('click', () => { Sfx.click(); openMission(m); });
  }
}
function openBook() { App.bookFrom = App.screen === 'map' ? 'map' : 'title'; renderBook(); show('book'); }

/* ================= 設定 / 給大人 ================= */
function closeModal() { $('#modal').hidden = true; }
function openSettings() {
  const s = Store.settings, mc = $('#modal-card');
  mc.innerHTML = `
    <h2>設定</h2>
    <div class="set-row"><span>語音講解</span><button class="switch" data-k="voice" aria-pressed="${s.voice}"><i></i></button></div>
    <div class="set-row"><span>音效</span><button class="switch" data-k="sfx" aria-pressed="${s.sfx}"><i></i></button></div>
    <div class="set-row"><span>說話速度</span><div class="seg"><button data-r="0.8" class="${s.rate < 0.9 ? 'on' : ''}">慢慢說</button><button data-r="1" class="${s.rate >= 0.9 ? 'on' : ''}">一般</button></div></div>
    <details class="adult"><summary>給大人的說明</summary>
      <p>宇宙探索館適合 6 歲以上的小朋友。每個任務都是「動手試 → 先猜猜看 → 聽動畫解說」，答對或答錯都會講解；卡關時按「提示」，照著做一定會成功。</p>
      <p>語音使用裝置內建的中文語音，右上角的喇叭可以隨時關閉。看不懂字的小朋友可以點選項聽聲音，再按 ✔ 決定。</p>
      <p>畫面裡的星球大小和距離是示意，不是真實比例。提醒孩子：任何時候都不可以直接用眼睛看太陽。</p>
      <button class="btn btn-small btn-soft" data-a="reset">清除所有紀錄</button>
    </details>
    <div class="card-actions"><button class="btn btn-primary" data-a="close"><span>好了</span></button></div>`;
  $('#modal').hidden = false;
  $$('.switch', mc).forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.k; Store.settings[k] = !Store.settings[k]; Store.save(); b.setAttribute('aria-pressed', Store.settings[k]);
    Sfx.unlock(); Sfx.click(); if (k === 'voice') { syncVoiceButtons(); if (Store.settings.voice) Voice.speak('語音打開了'); else Voice.stop(); }
  }));
  $$('.seg button', mc).forEach(b => b.addEventListener('click', () => { Store.settings.rate = +b.dataset.r; Store.save(); $$('.seg button', mc).forEach(x => x.classList.toggle('on', x === b)); Sfx.click(); Voice.speak('這樣的速度可以嗎？'); }));
  mc.querySelector('[data-a=close]').addEventListener('click', () => { Sfx.click(); closeModal(); });
  mc.querySelector('[data-a=reset]').addEventListener('click', e => {
    const b = e.currentTarget;
    if (b.dataset.sure) { Store.reset(); renderMap(); b.textContent = '已經清除了'; b.disabled = true; }
    else { b.dataset.sure = '1'; b.textContent = '再按一次就會清除'; }
  });
}
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

function syncVoiceButtons() {
  const on = Store.settings.voice;
  $$('.voice-toggle').forEach(b => { b.innerHTML = ICON(on ? 'i-voice' : 'i-mute'); b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? '關掉語音' : '打開語音'); });
  document.body.classList.toggle('voice-off', !on);
}
$$('.voice-toggle').forEach(b => b.addEventListener('click', () => {
  Sfx.unlock(); Sfx.click();
  Store.settings.voice = !Store.settings.voice; Store.save(); syncVoiceButtons();
  if (!Store.settings.voice) Voice.stop();
  else if (App.cardReplay && !$('#overlay').hidden) App.cardReplay();
  else if (!$('#overlay').hidden && $('#card').dataset.say) Voice.speak($('#card').dataset.say);
  else if (App.api && App.screen === 'play') Voice.speak(App.api.stepText || App.mission.goal);
  else Voice.speak('語音打開了');
}));

/* ================= 按鈕 ================= */
$('#btn-start').addEventListener('click', () => { Sfx.unlock(); Sfx.click(); renderMap(); show('map'); if (!Store.doneCount()) Voice.speak('歡迎來到宇宙探索館！選一個任務，出發去太空探險吧！'); });
$('#btn-map-home').addEventListener('click', () => { Sfx.click(); Voice.stop(); goBack(); });
$('#btn-book').addEventListener('click', () => { Sfx.click(); openBook(); });
$('#btn-book-title').addEventListener('click', () => { Sfx.unlock(); Sfx.click(); openBook(); });
$('#btn-book-back').addEventListener('click', () => { Sfx.click(); goBack(); });
$('#btn-gallery-title').addEventListener('click', () => { Sfx.unlock(); Sfx.click(); renderMap(); show('map'); openMission(GALLERY); });
$('#btn-settings-title').addEventListener('click', () => { Sfx.unlock(); Sfx.click(); openSettings(); });
$('#btn-museum').addEventListener('click', () => { Sfx.click(); Museum.home(); });

document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });
window.addEventListener('pagehide', () => Voice.stop());
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (App.screen !== 'title') goBack(); }
});
// 防止雙指縮放、長按選單
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

/* ================= 開始 ================= */
syncVoiceButtons();
renderMap();
try { history.replaceState({ s: 'title' }, ''); } catch (e) { }
document.body.dataset.screen = 'title';
requestAnimationFrame(frame);
// 測試和截圖用：直接打開某個任務、自動完成操作
window.__cosmos = {
  App, Store, Stage, open(id) { const m = id === 'gallery' ? GALLERY : MISSIONS.find(x => x.id === id); if (m) { renderMap(); show('map'); openMission(m); } return !!m; },
  start() { if (App.mission && App.preview) startScene(App.mission, false, false); },
  auto() { if (App.scene && App.scene.auto) App.scene.auto(); },
};
{
  const q = new URLSearchParams(location.search);
  if (q.get('m')) window.__cosmos.open(q.get('m'));
  else if (q.get('screen') === 'map') { renderMap(); show('map'); }
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (App.screen === 'map') renderMap(); });
Museum.tell('museum:ready');
