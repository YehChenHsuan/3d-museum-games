/* 宇宙探索館 — 共用工具：存檔、音效、語音、小工具、和博物館大廳的連線 */
'use strict';

const MISSIONS = [];
const ZONES = [
  { id: 'earth', name: '地球和月亮', color: '#4dabf7', dark: '#1c6fc4', badge: '月亮觀察員' },
  { id: 'solar', name: '太陽系', color: '#ff9f43', dark: '#d9771a', badge: '行星小隊長' },
  { id: 'stars', name: '星星的世界', color: '#b197fc', dark: '#7950f2', badge: '追星小達人' },
  { id: 'explore', name: '太空探險', color: '#38d9a9', dark: '#0ca678', badge: '太空探險家' },
];
function defineMission(def) { MISSIONS.push(def); }

/* ---------------- 存檔 ---------------- */
const Store = {
  key: 'cosmos-hall-v1',
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.data = {}; }
    this.data.stars = this.data.stars || {};
    this.data.seen = this.data.seen || [];
    this.data.settings = Object.assign({ voice: true, sfx: true, rate: 1 }, this.data.settings || {});
    return this.data;
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* 私密模式 */ } },
  get settings() { return this.data.settings; },
  starsOf(id) { return this.data.stars[id] || 0; },
  setStars(id, n) { if (n > this.starsOf(id)) { this.data.stars[id] = n; this.save(); } },
  totalStars() { return Object.values(this.data.stars).reduce((a, b) => a + b, 0); },
  doneCount() { return Object.keys(this.data.stars).length; },
  see(id) { if (!this.data.seen.includes(id)) { this.data.seen.push(id); this.save(); return true; } return false; },
  reset() { this.data.stars = {}; this.data.seen = []; this.save(); },
};
Store.load();

/* ---------------- 音效（WebAudio 合成，不用下載檔案） ---------------- */
const Sfx = {
  ctx: null,
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { });
  },
  get on() { return Store.settings.sfx && this.ctx; },
  tone(freq, dur = 0.15, type = 'sine', vol = 0.18, when = 0, slideTo = null) {
    if (!this.on) return;
    try {
      const c = this.ctx, t = c.currentTime + when;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { }
  },
  noise(dur = 0.3, vol = 0.12, filterFreq = 1200, when = 0) {
    if (!this.on) return;
    try {
      const c = this.ctx, t = c.currentTime + when;
      const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; f.type = 'bandpass'; f.frequency.value = filterFreq; g.gain.value = vol;
      s.connect(f).connect(g).connect(c.destination); s.start(t);
    } catch (e) { }
  },
  click() { this.tone(660, 0.07, 'triangle', 0.12); },
  pop() { this.tone(420, 0.12, 'sine', 0.2, 0, 900); },
  pick() { this.tone(520, 0.08, 'triangle', 0.14); this.tone(780, 0.1, 'triangle', 0.12, 0.06); },
  drop() { this.tone(300, 0.18, 'sine', 0.2, 0, 140); },
  whoosh() { this.noise(0.5, 0.12, 2200); },
  boing() { this.tone(180, 0.4, 'square', 0.06, 0, 420); },
  blip() { this.tone(880, 0.06, 'sine', 0.1); },
  twinkle() { this.tone(1318, 0.12, 'triangle', 0.1); this.tone(1760, 0.2, 'triangle', 0.08, 0.07); },
  success() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, i * 0.11)); },
  fanfare() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.25, 'square', 0.07, i * 0.12)); },
  fail() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.28, 'sine', 0.16, i * 0.18)); },
  star() { this.tone(988, 0.15, 'triangle', 0.14); this.tone(1318, 0.25, 'triangle', 0.12, 0.08); },
  correct() { this.tone(784, 0.12, 'triangle', 0.15); this.tone(1046, 0.25, 'triangle', 0.15, 0.1); },
  wrong() { this.tone(330, 0.18, 'sine', 0.15); this.tone(294, 0.25, 'sine', 0.13, 0.14); },
  boom() { this.tone(120, 0.5, 'sine', 0.35, 0, 40); this.noise(0.4, 0.2, 260); },
  rumble(d = 1.2) { this.noise(d, 0.2, 180); this.tone(70, d, 'sawtooth', 0.08, 0, 50); },
  suck() { this.tone(600, 0.9, 'sawtooth', 0.07, 0, 60); },
};

/* ---------------- 語音（瀏覽器內建語音，台灣中文；可以在右上角關掉） ---------------- */
const Voice = {
  voice: null,
  supported: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',
  token: 0,
  get on() { return this.supported && Store.settings.voice; },
  init() {
    if (!this.supported) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      if (!vs.length) return;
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
    try {
      pick();
      speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', pick) : (speechSynthesis.onvoiceschanged = pick);
    } catch (e) { }
  },
  clean(text) {
    return String(text)
      .replace(/<[^>]+>/g, '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/[「」『』]/g, '')
      .replace(/\s+/g, ' ').trim();
  },
  stop() {
    this.token++;
    if (this.supported) try { speechSynthesis.cancel(); } catch (e) { }
  },
  // 沒有語音（或關掉語音）時，用字數估計要停多久，讓動畫照樣一句一句走
  pause(text) { return 700 + this.clean(text).length * 170; },
  // 依句子切段播放（避免某些瀏覽器長句會被截斷）。回傳 Promise，唸完才 resolve。
  speak(text, opts = {}) {
    const my = ++this.token;
    if (!this.on) {
      if (!opts.wait) return Promise.resolve();
      return new Promise(r => setTimeout(r, this.pause(text)));
    }
    try { speechSynthesis.cancel(); } catch (e) { }
    const t = this.clean(text);
    if (!t) return Promise.resolve();
    const parts = t.match(/[^。！？!?；;\n]+[。！？!?；;]*/g) || [t];
    return new Promise(resolve => {
      let i = 0;
      const next = () => {
        if (my !== this.token) return resolve();
        if (i >= parts.length) return resolve();
        let u;
        try { u = new SpeechSynthesisUtterance(parts[i++]); } catch (e) { return resolve(); }
        u.lang = this.voice ? this.voice.lang : 'zh-TW';
        if (this.voice) u.voice = this.voice;
        u.rate = Store.settings.rate; u.pitch = 1.1; u.volume = 1;
        let done = false;
        const fin = () => { if (done) return; done = true; clearTimeout(guard); next(); };
        u.onend = fin; u.onerror = fin;
        const guard = setTimeout(fin, 1500 + u.text.length * 380 / Store.settings.rate);
        try {
          speechSynthesis.speak(u);
          if (speechSynthesis.paused) speechSynthesis.resume();
        } catch (e) { fin(); }
      };
      // Chrome 在 cancel() 之後馬上 speak() 偶爾會吞掉語音，稍等一下再念
      setTimeout(next, 60);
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
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const TAU = Math.PI * 2;
const Ease = {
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
// 0..1 之間來回（a→b 秒內從 0 到 1）
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
// 固定種子的亂數（星星位置每次都一樣）
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 角度差（-π..π）
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

function H(tag, attrs = {}, parent = null) {
  const el = document.createElement(tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v === null || v === undefined) continue;
    if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') { for (const p in v) { if (p.startsWith('--')) el.style.setProperty(p, v[p]); else el.style[p] = v[p]; } }
    else el.setAttribute(k, v);
  }
  if (parent) parent.appendChild(el);
  return el;
}

/* ---------------- 和博物館大廳的連線 ----------------
   放在大廳的畫面裡（iframe）時：載入好了告訴大廳，按「回博物館」請大廳收起畫面。
   自己單獨開啟時：「回博物館」直接連到上一層的大廳。 */
const Museum = {
  embedded: (() => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } })(),
  tell(type) { if (this.embedded) try { window.parent.postMessage({ type }, location.origin); } catch (e) { } },
  home() {
    Voice.stop();
    if (this.embedded) this.tell('museum:hub');
    else location.href = '../';
  },
};
