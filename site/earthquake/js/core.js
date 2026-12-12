/* 地震探險館 — 共用工具：存檔、音效、語音、動畫、SVG、拖曳 */
'use strict';

const ZONES = [
  { id: 'earth', name: '地球裡面', icon: 'earth', color: '#f08a3c', dark: '#c7601a', soft: '#ffe9d4', badge: '地球探險家' },
  { id: 'waves', name: '地震波', icon: 'wave', color: '#3d9bf0', dark: '#1f6fc2', soft: '#dcefff', badge: '地震波偵探' },
  { id: 'build', name: '防震蓋房子', icon: 'tower', color: '#8a6cf0', dark: '#5f43c9', soft: '#e9e2ff', badge: '防震建築師' },
  { id: 'safe', name: '地震來了', icon: 'helmet', color: '#2bb673', dark: '#168a52', soft: '#d9f6e7', badge: '防震小英雄' },
];
const ZONE = Object.fromEntries(ZONES.map(z => [z.id, z]));
const EXHIBITS = [];
function defineExhibit(def) { EXHIBITS.push(def); }

/* ---------------- 存檔 ---------------- */
const Store = {
  key: 'quake-hall-v1',
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.data = {}; }
    this.data.stars = this.data.stars || {};
    this.data.settings = Object.assign({ voice: true, sfx: true, rate: 1 }, this.data.settings || {});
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

/* ---------------- 音效（WebAudio 合成） ---------------- */
const Sfx = {
  ctx: null, rumbleNode: null,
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
  // 持續的地鳴聲：power 0..1，0 就停止
  rumble(power) {
    if (!this.on) { this.rumbleNode = null; return; }
    const c = this.ctx;
    if (power <= 0) {
      const r = this.rumbleNode; this.rumbleNode = null;
      if (r) { try { r.g.gain.cancelScheduledValues(c.currentTime); r.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.12); r.s.stop(c.currentTime + 0.6); } catch (e) { } }
      return;
    }
    if (!this.rumbleNode) {
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 6; }
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 160; g.gain.value = 0.0001;
      s.connect(f).connect(g).connect(c.destination); s.start();
      this.rumbleNode = { s, g };
    }
    this.rumbleNode.g.gain.setTargetAtTime(0.5 * Math.min(1, power), c.currentTime, 0.08);
  },
  buzz(ms) { if (Store.settings.sfx && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { } } },
  click() { this.tone(660, 0.07, 'triangle', 0.12); },
  pop() { this.tone(420, 0.12, 'sine', 0.2, 0, 900); },
  pick() { this.tone(520, 0.08, 'triangle', 0.14); this.tone(780, 0.1, 'triangle', 0.12, 0.06); },
  drop() { this.tone(300, 0.18, 'sine', 0.2, 0, 140); },
  snap() { this.tone(880, 0.06, 'square', 0.08); this.tone(1320, 0.1, 'triangle', 0.12, 0.04); },
  splash() { this.noise(0.45, 0.16, 900); this.tone(240, 0.25, 'sine', 0.1, 0, 120); },
  whoosh() { this.noise(0.5, 0.12, 2200); },
  boing() { this.tone(180, 0.4, 'square', 0.08, 0, 90); this.tone(220, 0.35, 'sine', 0.12, 0.05, 110); },
  crack() { this.noise(0.25, 0.3, 500, 0, 'lowpass'); this.tone(90, 0.5, 'sawtooth', 0.2, 0, 40); },
  crash() { this.noise(0.7, 0.3, 700, 0, 'lowpass'); this.tone(120, 0.5, 'square', 0.1, 0, 50); },
  thud() { this.tone(110, 0.22, 'sine', 0.3, 0, 55); },
  alarm() { [0, 0.28, 0.56].forEach(w => { this.tone(1040, 0.12, 'square', 0.07, w); this.tone(780, 0.12, 'square', 0.07, w + 0.13); }); },
  whistle() { this.tone(2100, 0.5, 'sine', 0.12, 0, 2300); this.tone(2140, 0.5, 'sine', 0.06, 0.02, 2350); },
  success() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, i * 0.11)); },
  fanfare() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.25, 'square', 0.07, i * 0.12)); },
  fail() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.28, 'sine', 0.16, i * 0.18)); },
  star() { this.tone(988, 0.15, 'triangle', 0.14); this.tone(1318, 0.25, 'triangle', 0.12, 0.08); },
  correct() { this.tone(784, 0.12, 'triangle', 0.15); this.tone(1046, 0.25, 'triangle', 0.15, 0.1); },
  wrong() { this.tone(330, 0.18, 'sine', 0.15); this.tone(294, 0.25, 'sine', 0.13, 0.14); },
  nope() { this.tone(300, 0.1, 'square', 0.06); this.tone(240, 0.14, 'square', 0.06, 0.1); },
  stamp() { this.thud(); this.tone(660, 0.12, 'triangle', 0.14, 0.08); },
};

/* ---------------- 語音（瀏覽器內建，台灣中文） ---------------- */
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
  // 依句子切段播放（避免有些瀏覽器長句會被截斷）；語音關閉時立刻結束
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

/* 動畫：每個「場次」有自己的編號，換展品或關卡片時編號改變，舊的動畫就自動停下來（等待中的流程不會再往下走） */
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
function S(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(SVGNS, tag);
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
function H(tag, attrs = {}, parent = null) {
  const el = document.createElement(tag);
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
const at = (el, x, y, extra = '') => { el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) ${extra}`); return el; };
// 螢幕座標 → SVG 畫布座標
function svgPoint(svg, e) {
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(m.inverse());
  return { x: q.x, y: q.y };
}
// 文字（描白邊，放在圖上也看得清楚）
function label(parent, x, y, text, o = {}) {
  return S('text', {
    x, y, text, 'text-anchor': o.anchor || 'middle', 'font-size': o.size || 22, 'font-weight': 900,
    fill: o.fill || '#4a3320', stroke: o.stroke === undefined ? '#fff' : o.stroke, 'stroke-width': o.sw || 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round',
    class: 'lbl ' + (o.cls || ''), 'pointer-events': 'none',
  }, parent);
}
