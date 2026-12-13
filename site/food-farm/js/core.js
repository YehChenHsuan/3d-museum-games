/* 食農教育館 — 共用工具：存檔、音效、語音、動畫、SVG 小幫手 */
'use strict';

const ZONES = [
  { id: 'seed', name: '種子長大', icon: '🌱', color: '#4cb63c', dark: '#2f8a24', soft: '#e3f7d7', badge: '小小農夫', desc: '從一顆種子，到一碗白米飯' },
  { id: 'bee', name: '蜜蜂與季節', icon: '🐝', color: '#f2a516', dark: '#c27c00', soft: '#fff1cf', badge: '當季小達人', desc: '花怎麼變成果實？什麼時候最好吃？' },
  { id: 'plate', name: '我的餐盤', icon: '🍽️', color: '#ff7a45', dark: '#d9531f', soft: '#ffe6da', badge: '營養小廚師', desc: '每天吃什麼，身體才會棒？' },
  { id: 'save', name: '珍惜食物', icon: '♻️', color: '#2bb3a3', dark: '#168577', soft: '#d6f5f0', badge: '惜食小英雄', desc: '不浪費，讓食物回到土地' },
];
const ZONE = Object.fromEntries(ZONES.map(z => [z.id, z]));
const STATIONS = [];
function defineStation(def) { STATIONS.push(def); }

/* ---------------- 存檔 ---------------- */
const Store = {
  key: 'farm-hall-v1',
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.data = {}; }
    this.data.stars = this.data.stars || {};
    this.data.settings = Object.assign({ voice: true, sfx: true, rate: 1, quality: 'auto' }, this.data.settings || {});
    return this.data;
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* 私密模式 */ } },
  get settings() { return this.data.settings; },
  starsOf(id) { return this.data.stars[id] || 0; },
  setStars(id, n) { if (n > this.starsOf(id)) { this.data.stars[id] = n; this.save(); } },
  totalStars() { return Object.values(this.data.stars).reduce((a, b) => a + b, 0); },
  doneCount() { return Object.keys(this.data.stars).length; },
  reset() { this.data.stars = {}; this.save(); },
};
Store.load();

/* ---------------- 音效（WebAudio 合成，不用下載音檔） ---------------- */
const Sfx = {
  ctx: null,
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  get on() { return Store.settings.sfx && this.ctx; },
  tone(freq, dur = 0.15, type = 'sine', vol = 0.18, when = 0, slideTo = null) {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur = 0.3, vol = 0.12, freq = 1200, when = 0, type = 'bandpass') {
    if (!this.on) return;
    const c = this.ctx, t = c.currentTime + when;
    const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = type; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  },
  buzz(ms) { if (Store.settings.sfx && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { } } },
  click() { this.tone(660, 0.07, 'triangle', 0.12); },
  pop() { this.tone(420, 0.12, 'sine', 0.2, 0, 900); },
  pick() { this.tone(520, 0.08, 'triangle', 0.14); this.tone(780, 0.1, 'triangle', 0.12, 0.06); },
  drop() { this.tone(300, 0.18, 'sine', 0.2, 0, 140); },
  snap() { this.tone(880, 0.06, 'square', 0.08); this.tone(1320, 0.1, 'triangle', 0.12, 0.04); },
  splash() { this.noise(0.45, 0.16, 900); this.tone(240, 0.25, 'sine', 0.1, 0, 120); },
  water() { for (let i = 0; i < 5; i++) this.tone(900 + Math.random() * 700, 0.08, 'sine', 0.08, i * 0.07, 400); },
  dig() { this.noise(0.22, 0.22, 380, 0, 'lowpass'); },
  whoosh() { this.noise(0.5, 0.12, 2200); },
  buzzBee() { this.tone(220, 0.35, 'sawtooth', 0.04, 0, 240); this.tone(226, 0.35, 'sawtooth', 0.03, 0.02, 250); },
  grow() { [392, 494, 587, 784].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.1, i * 0.09)); },
  thud() { this.tone(110, 0.22, 'sine', 0.3, 0, 55); },
  success() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, i * 0.11)); },
  fanfare() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.25, 'square', 0.07, i * 0.12)); },
  star() { this.tone(988, 0.15, 'triangle', 0.14); this.tone(1318, 0.25, 'triangle', 0.12, 0.08); },
  correct() { this.tone(784, 0.12, 'triangle', 0.15); this.tone(1046, 0.25, 'triangle', 0.15, 0.1); },
  wrong() { this.tone(330, 0.18, 'sine', 0.15); this.tone(294, 0.25, 'sine', 0.13, 0.14); },
  nope() { this.tone(300, 0.1, 'square', 0.06); this.tone(240, 0.14, 'square', 0.06, 0.1); },
  stamp() { this.thud(); this.tone(660, 0.12, 'triangle', 0.14, 0.08); },
  page() { this.noise(0.16, 0.08, 3000); this.tone(700, 0.06, 'triangle', 0.06, 0.05); },
};

/* ---------------- 語音（瀏覽器內建，台灣中文；可在設定關閉） ---------------- */
const Voice = {
  voice: null,
  supported: typeof window.speechSynthesis === 'object' && !!window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined',
  token: 0,
  listeners: [],
  init() {
    if (!this.supported) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      if (!vs || !vs.length) return;
      const score = v => {
        const l = (v.lang || '').replace('_', '-').toLowerCase();
        let s = 0;
        if (l === 'zh-tw') s += 100; else if (l.startsWith('zh-hant')) s += 90; else if (l === 'zh-hk') s += 60; else if (l.startsWith('zh')) s += 40; else return -1;
        if (/google|natural|online|neural|premium|enhanced/i.test(v.name)) s += 10;
        if (/mei-?jia|hanhan|yating|zhiwei|hsiaochen|hsiaoyu/i.test(v.name)) s += 8;
        return s;
      };
      const best = vs.map(v => [score(v), v]).filter(a => a[0] >= 0).sort((a, b) => b[0] - a[0])[0];
      this.voice = best ? best[1] : null;
    };
    pick();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', pick); else speechSynthesis.onvoiceschanged = pick;
  },
  get on() { return this.supported && Store.settings.voice; },
  clean(text) {
    return String(text)
      .replace(/<[^>]+>/g, '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/[「」『』]/g, '')
      .replace(/\s+/g, ' ').trim();
  },
  onSpeaking(fn) { this.listeners.push(fn); },
  emit(on) { this.listeners.forEach(f => f(on)); },
  stop() {
    this.token++;
    if (this.supported) { try { speechSynthesis.cancel(); } catch (e) { } }
    this.emit(false);
  },
  speak(text) {
    const my = ++this.token;
    if (!this.on) return Promise.resolve();
    try { speechSynthesis.cancel(); } catch (e) { }
    const t = this.clean(text);
    if (!t) return Promise.resolve();
    const parts = t.match(/[^。！？!?；;\n]+[。！？!?；;]*/g) || [t];
    this.emit(true);
    return new Promise(resolve => {
      let i = 0;
      const next = () => {
        if (my !== this.token) return resolve();
        if (i >= parts.length) { this.emit(false); return resolve(); }
        const u = new SpeechSynthesisUtterance(parts[i++]);
        u.lang = this.voice ? this.voice.lang : 'zh-TW';
        if (this.voice) u.voice = this.voice;
        u.rate = Store.settings.rate; u.pitch = 1.1; u.volume = 1;
        let done = false;
        const fin = () => { if (done) return; done = true; clearTimeout(guard); next(); };
        u.onend = fin; u.onerror = fin;
        const guard = setTimeout(fin, 1500 + u.text.length * 380 / Store.settings.rate);
        try { speechSynthesis.speak(u); if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) { fin(); }
      };
      next();
    });
  },
};
Voice.init();

/* ---------------- 小工具 ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const Ease = {
  linear: t => t,
  inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  bounce: t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375;
  },
};

/* 動畫時鐘：換展品時 epoch 改變，舊的動畫與等待就自動停下 */
function makeClock() {
  const clock = {
    epoch: 0,
    reset() { this.epoch++; },
    tween(dur, fn, ease = Ease.inOut) {
      const epoch = this.epoch;
      return new Promise(resolve => {
        const t0 = performance.now();
        const step = now => {
          if (epoch !== clock.epoch) return;
          const p = clamp((now - t0) / dur, 0, 1);
          fn(ease(p), p);
          if (p < 1) requestAnimationFrame(step); else resolve(true);
        };
        requestAnimationFrame(step);
      });
    },
    loop(fn) {
      const epoch = this.epoch;
      let last = performance.now(), alive = true; const start = last;
      const step = now => {
        if (!alive || epoch !== clock.epoch) return;
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
        if (fn(dt, Math.max(0, (now - start) / 1000)) === false) return;
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      return () => { alive = false; };
    },
    wait(ms) {
      const epoch = this.epoch;
      return new Promise(resolve => setTimeout(() => { if (epoch === clock.epoch) resolve(true); }, ms));
    },
  };
  return clock;
}

/* ---------------- SVG / HTML 小幫手 ---------------- */
const SVGNS = 'http://www.w3.org/2000/svg';
function mk(el, attrs, parent) {
  for (const k in attrs) {
    const v = attrs[k];
    if (v === null || v === undefined) continue;
    if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v);
  }
  if (parent) parent.appendChild(el);
  return el;
}
const S = (tag, attrs = {}, parent = null) => mk(document.createElementNS(SVGNS, tag), attrs, parent);
const H = (tag, attrs = {}, parent = null) => mk(document.createElement(tag), attrs, parent);
const at = (el, x, y, extra = '') => { el.setAttribute('transform', `translate(${(+x).toFixed(2)} ${(+y).toFixed(2)}) ${extra}`); return el; };
function svgPoint(svg, e) {
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(m.inverse());
  return { x: q.x, y: q.y };
}
function label(parent, x, y, text, o = {}) {
  return S('text', {
    x, y, text, 'text-anchor': o.anchor || 'middle', 'font-size': o.size || 22, 'font-weight': 900,
    fill: o.fill || '#4a3320', stroke: o.stroke === undefined ? '#fff' : o.stroke, 'stroke-width': o.sw || 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round',
    class: 'lbl ' + (o.cls || ''), 'pointer-events': 'none',
  }, parent);
}
// 在 SVG 放一個 emoji 圖示（食物用 emoji，各裝置都有，不必下載圖片）
function emoji(parent, x, y, ch, size = 56, attrs = {}) {
  return S('text', Object.assign({ x, y, text: ch, 'font-size': size, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'emo' }, attrs), parent);
}

/* 拖曳：適用滑鼠與觸控；回傳的函式可以取消 */
function draggable(el, svg, { onStart, onMove, onEnd } = {}) {
  let id = null, off = { x: 0, y: 0 };
  const down = e => {
    if (id !== null) return;
    id = e.pointerId; try { el.setPointerCapture(id); } catch (er) { }
    const p = svgPoint(svg, e);
    off = onStart ? (onStart(p, e) || { x: 0, y: 0 }) : { x: 0, y: 0 };
    e.preventDefault();
  };
  const move = e => { if (e.pointerId !== id) return; const p = svgPoint(svg, e); onMove && onMove({ x: p.x - off.x, y: p.y - off.y }, e); };
  const up = e => { if (e.pointerId !== id) return; id = null; const p = svgPoint(svg, e); onEnd && onEnd({ x: p.x - off.x, y: p.y - off.y }, e); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
}
