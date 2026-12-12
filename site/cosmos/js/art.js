/* 宇宙探索館 — 畫圖工具（Canvas 2D）：Q 版的太陽、行星、月亮、太空喵、火箭……全部用程式畫，不用下載圖片 */
'use strict';

const Art = {
  FONT: '"Huninn","jf-openhuninn","Microsoft JhengHei","PingFang TC","Noto Sans TC","Heiti TC",system-ui,sans-serif',

  /* ---------- 基本形狀 ---------- */
  rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  },
  circle(g, x, y, r, fill, stroke, lw = 2) {
    g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  },
  ellipse(g, x, y, rx, ry, fill, stroke, lw = 2, rot = 0) {
    g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  },
  glow(g, x, y, r, color, alpha = 1) {
    const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
    gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.globalAlpha *= alpha; g.fillStyle = gr; g.beginPath(); g.arc(x, y, Math.max(1, r), 0, TAU); g.fill(); g.restore();
  },
  text(g, str, x, y, size, color = '#fff', o = {}) {
    g.save();
    g.font = `${o.weight || 900} ${size}px ${this.FONT}`;
    g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle';
    if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.strokeW || size * 0.28; g.strokeStyle = o.stroke; g.strokeText(str, x, y); }
    g.fillStyle = color; g.fillText(str, x, y);
    g.restore();
  },
  // 圓角小標籤
  label(g, str, x, y, size = 16, o = {}) {
    g.save();
    g.font = `900 ${size}px ${this.FONT}`;
    const w = g.measureText(str).width + size * 1.1, h = size * 1.7;
    this.rr(g, x - w / 2, y - h / 2, w, h, h / 2);
    g.fillStyle = o.bg || 'rgba(255,255,255,.92)'; g.fill();
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = 2.5; g.stroke(); }
    g.fillStyle = o.color || '#3b2f6b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(str, x, y + size * 0.04);
    g.restore();
    return w;
  },
  arrow(g, x1, y1, x2, y2, color = '#fff', w = 6) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
    g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * h * 0.7, y2 - Math.sin(a) * h * 0.7); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.5) * h, y2 - Math.sin(a - 0.5) * h); g.lineTo(x2 - Math.cos(a + 0.5) * h, y2 - Math.sin(a + 0.5) * h); g.closePath(); g.fill();
    g.restore();
  },
  // 彎彎的箭頭（繞著 x,y 轉）
  arcArrow(g, x, y, r, a0, a1, color = '#fff', w = 5) {
    const ccw = a1 < a0;
    g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r, a0, a1, ccw); g.stroke();
    const ex = x + Math.cos(a1) * r, ey = y + Math.sin(a1) * r, dir = a1 + (ccw ? -1 : 1) * Math.PI / 2, h = w * 2.4;
    g.beginPath(); g.moveTo(ex + Math.cos(dir) * h * 0.6, ey + Math.sin(dir) * h * 0.6);
    g.lineTo(ex + Math.cos(dir + 2.4) * h, ey + Math.sin(dir + 2.4) * h); g.lineTo(ex + Math.cos(dir - 2.4) * h, ey + Math.sin(dir - 2.4) * h); g.closePath(); g.fill();
    g.restore();
  },
  dashRing(g, x, y, r, color = 'rgba(255,255,255,.35)', w = 2, dash = [6, 8]) {
    g.save(); g.setLineDash(dash); g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.restore();
  },
  star5(g, x, y, r, color = '#ffd43b', rot = 0, stroke = null) {
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = color; g.lineJoin = 'round'; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = Math.max(1.5, r * 0.12); g.stroke(); }
    g.restore();
  },
  // 四角閃光
  sparkle(g, x, y, r, color = '#fff', a = 1) {
    if (r <= 0 || a <= 0) return;
    g.save(); g.globalAlpha *= a; g.fillStyle = color; g.beginPath();
    g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r);
    g.fill(); g.restore();
  },

  /* ---------- 星空背景 ---------- */
  _stars: null,
  starfield(g, x, y, w, h, t, o = {}) {
    if (!this._stars) { const R = seeded(20261212); this._stars = Array.from({ length: 150 }, () => ({ x: R(), y: R(), r: 0.5 + R() * 1.5, p: R() * TAU, c: R() })); }
    const n = Math.min(this._stars.length, o.n || 110);
    g.save();
    for (let i = 0; i < n; i++) {
      const s = this._stars[i], a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * (0.8 + s.c) + s.p));
      g.globalAlpha = a * (o.alpha === undefined ? 1 : o.alpha);
      g.fillStyle = s.c < 0.15 ? '#ffe8a3' : s.c < 0.3 ? '#bcd7ff' : '#ffffff';
      g.beginPath(); g.arc(x + s.x * w, y + s.y * h, s.r * (o.scale || 1), 0, TAU); g.fill();
      if (s.r > 1.7 && i % 3 === 0) this.sparkle(g, x + s.x * w, y + s.y * h, s.r * 3.2 * (o.scale || 1), '#fff', a * 0.8);
    }
    g.restore();
  },
  SKY: {
    earth: ['#0b1a4a', '#16307a', '#2a2f8f'], solar: ['#1a0f3d', '#3a1763', '#5a2360'],
    stars: ['#0a0a33', '#1f1560', '#3b1f7a'], explore: ['#04162e', '#0b3350', '#11505e'], title: ['#0d0b3a', '#2a1670', '#4a2390'],
  },
  space(g, x, y, w, h, t, zone = 'title') {
    const c = this.SKY[zone] || this.SKY.title, gr = g.createLinearGradient(x, y, x + w * 0.3, y + h);
    gr.addColorStop(0, c[0]); gr.addColorStop(0.6, c[1]); gr.addColorStop(1, c[2]);
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    this.glow(g, x + w * 0.82, y + h * 0.2, Math.max(w, h) * 0.38, 'rgba(255,143,191,.16)');
    this.glow(g, x + w * 0.12, y + h * 0.85, Math.max(w, h) * 0.42, 'rgba(110,190,255,.14)');
    this.starfield(g, x, y, w, h, t);
  },

  /* ---------- Q 版的臉 ---------- */
  face(g, x, y, r, o = {}) {
    const mood = o.mood || 'happy', t = o.t || 0, lx = (o.look ? o.look[0] : 0) * r * 0.06, ly = (o.look ? o.look[1] : 0) * r * 0.06;
    const ex = r * 0.34, ey = -r * 0.04, ew = r * 0.13, eh = r * 0.18, ink = o.ink || '#2b2238';
    const blink = mood !== 'sleep' && mood !== 'wow' && (t % 3.6) > 3.45;
    g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round';
    // 腮紅
    g.globalAlpha = 0.55; this.ellipse(g, -r * 0.52, r * 0.2, r * 0.15, r * 0.09, '#ff8fa8'); this.ellipse(g, r * 0.52, r * 0.2, r * 0.15, r * 0.09, '#ff8fa8'); g.globalAlpha = 1;
    for (const sx of [-1, 1]) {
      const cx = sx * ex + lx, cy = ey + ly;
      if (mood === 'sleep' || blink) { g.strokeStyle = ink; g.lineWidth = Math.max(1.5, r * 0.06); g.beginPath(); g.arc(cx, cy - eh * 0.2, ew * 1.1, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
      else if (mood === 'joy') { g.strokeStyle = ink; g.lineWidth = Math.max(1.5, r * 0.07); g.beginPath(); g.arc(cx, cy + eh * 0.5, ew * 1.15, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
      else if (mood === 'dizzy') { g.strokeStyle = ink; g.lineWidth = Math.max(1.5, r * 0.06); g.beginPath(); g.moveTo(cx - ew, cy - ew); g.lineTo(cx + ew, cy + ew); g.moveTo(cx + ew, cy - ew); g.lineTo(cx - ew, cy + ew); g.stroke(); }
      else {
        const s = mood === 'wow' ? 1.18 : 1;
        this.ellipse(g, cx, cy, ew * s, eh * s, ink);
        this.circle(g, cx - ew * 0.3, cy - eh * 0.38, ew * 0.45, '#fff');
        this.circle(g, cx + ew * 0.35, cy + eh * 0.35, ew * 0.2, 'rgba(255,255,255,.85)');
        if (mood === 'sad') { g.strokeStyle = ink; g.lineWidth = Math.max(1.2, r * 0.045); g.beginPath(); g.moveTo(cx - sx * ew * 1.6, cy - eh * 1.2); g.lineTo(cx + sx * ew * 0.8, cy - eh * 1.75); g.stroke(); }
      }
    }
    g.strokeStyle = ink; g.lineWidth = Math.max(1.5, r * 0.055);
    const my = r * 0.3;
    if (mood === 'wow') this.ellipse(g, 0, my + r * 0.03, r * 0.09, r * 0.12, '#c2415c', ink, Math.max(1.2, r * 0.04));
    else if (mood === 'sad' || mood === 'dizzy') { g.beginPath(); g.arc(0, my + r * 0.14, r * 0.13, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else if (mood === 'sleep') { g.beginPath(); g.arc(0, my - r * 0.02, r * 0.07, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
    else if (mood === 'joy') { g.beginPath(); g.arc(0, my - r * 0.06, r * 0.17, 0.05 * Math.PI, 0.95 * Math.PI); g.closePath(); g.fillStyle = '#e8506f'; g.fill(); g.stroke(); }
    else { g.beginPath(); g.arc(-r * 0.09, my - r * 0.04, r * 0.09, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); g.beginPath(); g.arc(r * 0.09, my - r * 0.04, r * 0.09, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
    g.restore();
  },
  // 圓球的立體感：左上亮、右下暗
  shade(g, x, y, r) {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
    gr.addColorStop(0, 'rgba(255,255,255,.38)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(20,10,60,.34)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  },

  /* ---------- 太陽、地球、月亮 ---------- */
  sun(g, x, y, r, t = 0, o = {}) {
    this.glow(g, x, y, r * 2.3, 'rgba(255,200,80,.5)');
    g.save(); g.translate(x, y);
    if (o.rays !== false) {
      g.rotate(t * 0.25); g.fillStyle = '#ffb02e';
      for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); const k = 1 + 0.08 * Math.sin(t * 3 + i * 1.7); g.beginPath(); g.moveTo(-r * 0.17, -r * 0.98); g.quadraticCurveTo(0, -r * 1.42 * k, r * 0.17, -r * 0.98); g.closePath(); g.fill(); }
    }
    g.restore();
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, '#fff3a6'); gr.addColorStop(0.6, '#ffd23f'); gr.addColorStop(1, '#ff9f1a');
    this.circle(g, x, y, r, gr, '#e88a00', Math.max(2, r * 0.05));
    if (o.face !== false && r > 14) this.face(g, x, y, r, { mood: o.mood || 'happy', t, look: o.look });
  },
  _land: [[0.3, 0.45, 0.5, 0.36], [0.9, -0.2, 0.42, 0.5], [2.2, 0.3, 0.6, 0.4], [3.3, -0.35, 0.36, 0.3], [4.2, 0.2, 0.5, 0.5], [5.2, -0.1, 0.34, 0.42], [5.6, 0.55, 0.3, 0.22], [1.6, 0.62, 0.3, 0.18]],
  // 側面看的地球：rot 是自轉角度，陸地會跟著轉
  earth(g, x, y, r, rot = 0, o = {}) {
    if (o.glow !== false) this.glow(g, x, y, r * 1.45, 'rgba(120,200,255,.35)');
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, '#8fd9ff'); gr.addColorStop(1, '#2f8fe8');
    this.circle(g, x, y, r, gr);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    for (const [lon, lat, w, h] of this._land) {
      const a = lon + rot, c = Math.cos(a);
      if (c <= 0.02) continue;
      const cl = Math.cos(lat * 1.2);
      this.ellipse(g, x + r * cl * Math.sin(a), y - r * Math.sin(lat * 1.2), r * w * c * 0.9, r * h * 0.8, '#6fd36b', '#3fae4a', Math.max(1, r * 0.03));
    }
    // 雲
    g.globalAlpha = 0.85;
    for (let i = 0; i < 3; i++) { const a = rot * 1.25 + i * 2.2 + 0.8, c = Math.cos(a); if (c > 0.05) this.ellipse(g, x + r * 0.85 * Math.sin(a), y + r * (-0.45 + i * 0.42), r * 0.3 * c, r * 0.075, '#fff'); }
    g.globalAlpha = 1;
    this.ellipse(g, x, y - r * 0.93, r * 0.42, r * 0.14, '#f4fbff');
    this.shade(g, x, y, r);
    g.restore();
    this.circle(g, x, y, r, null, '#1b6fc2', Math.max(2, r * 0.045));
    if (o.face && r > 14) this.face(g, x, y, r, { mood: o.mood || 'happy', t: o.t || 0, look: o.look });
  },
  // 從北極上面往下看的地球
  earthTop(g, x, y, r, rot = 0) {
    this.glow(g, x, y, r * 1.4, 'rgba(120,200,255,.3)');
    this.circle(g, x, y, r, '#3d9ff0');
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
    const L = [[0.55, 0.1, 0.34, 0.26, 0.4], [-0.35, 0.5, 0.36, 0.24, -0.6], [-0.5, -0.4, 0.3, 0.36, 0.3], [0.25, -0.62, 0.3, 0.2, 0.9], [0.1, 0.72, 0.2, 0.14, 0]];
    for (const [a, b, w, h, ro] of L) this.ellipse(g, a * r, b * r, w * r, h * r, '#6fd36b', '#3fae4a', Math.max(1, r * 0.03), ro);
    this.circle(g, 0, 0, r * 0.2, '#f4fbff');
    g.restore();
    this.circle(g, x, y, r, null, '#1b6fc2', Math.max(2, r * 0.045));
  },
  _craters: [[-0.35, -0.3, 0.2], [0.3, -0.42, 0.13], [0.42, 0.18, 0.22], [-0.15, 0.4, 0.16], [-0.55, 0.22, 0.1], [0.05, -0.05, 0.1]],
  moon(g, x, y, r, o = {}) {
    if (o.glow !== false) this.glow(g, x, y, r * 1.5, 'rgba(255,250,210,.3)');
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, '#fffbe6'); gr.addColorStop(1, '#d9d4c2');
    this.circle(g, x, y, r, gr);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    for (const [a, b, c] of this._craters) { this.circle(g, x + a * r, y + b * r, c * r, '#c4bfae'); this.circle(g, x + a * r - c * r * 0.12, y + b * r - c * r * 0.12, c * r * 0.78, '#d2cdbb'); }
    this.shade(g, x, y, r);
    g.restore();
    this.circle(g, x, y, r, null, '#a8a38f', Math.max(1.5, r * 0.045));
    if (o.face && r > 14) this.face(g, x, y, r, { mood: o.mood || 'happy', t: o.t || 0 });
  },
  // 從地球看到的月亮：k = 亮的比例（0 新月 … 1 滿月），waxing = 亮的在右邊
  moonPhase(g, x, y, r, k, waxing = true) {
    this.circle(g, x, y, r, '#2a2f55');
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    // 亮面：半圓 + 橢圓（凸月補上，眉月扣掉）
    const dir = waxing ? 1 : -1, e = Math.abs(2 * k - 1) * r;
    g.fillStyle = '#fff6cf';
    g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2, dir < 0); g.closePath(); g.fill();
    if (k >= 0.5) { g.beginPath(); g.ellipse(x, y, e, r, 0, 0, TAU); g.fill(); }
    else { g.fillStyle = '#2a2f55'; g.beginPath(); g.ellipse(x, y, e, r, 0, 0, TAU); g.fill(); }
    g.globalAlpha = 0.25;
    for (const [a, b, c] of this._craters) this.circle(g, x + a * r, y + b * r, c * r, '#8f8a78');
    g.restore();
    this.circle(g, x, y, r, null, '#8f8fb8', Math.max(1.5, r * 0.04));
  },

  /* ---------- 八大行星 ---------- */
  PLANETS: {
    mercury: { zh: '水星', c: '#b9a89a', d: '#8d7d70' }, venus: { zh: '金星', c: '#f6d98b', d: '#d9a441' },
    earth: { zh: '地球', c: '#3d9ff0', d: '#1b6fc2' }, mars: { zh: '火星', c: '#ee6c45', d: '#b8432a' },
    jupiter: { zh: '木星', c: '#ecc49a', d: '#b98252' }, saturn: { zh: '土星', c: '#f2d999', d: '#c59f55' },
    uranus: { zh: '天王星', c: '#9fe8e4', d: '#4fb8bd' }, neptune: { zh: '海王星', c: '#5577f2', d: '#2d48b8' },
  },
  ORDER: ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'],
  planet(g, name, x, y, r, t = 0, o = {}) {
    if (name === 'earth') return this.earth(g, x, y, r, t * 0.5, Object.assign({ glow: false }, o, { t }));
    if (name === 'sun') return this.sun(g, x, y, r, t, o);
    if (name === 'moon') return this.moon(g, x, y, r, Object.assign({ glow: false }, o, { t }));
    const P = this.PLANETS[name] || this.PLANETS.mercury;
    const ringBack = () => { g.save(); g.translate(x, y); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.5, 0, Math.PI, TAU); g.lineWidth = r * 0.3; g.strokeStyle = '#d9b877'; g.stroke(); g.lineWidth = r * 0.08; g.strokeStyle = '#f7e6b8'; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.5, 0, Math.PI, TAU); g.stroke(); g.restore(); };
    const ringFront = () => { g.save(); g.translate(x, y); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.5, 0, 0, Math.PI); g.lineWidth = r * 0.3; g.strokeStyle = '#e6c88a'; g.stroke(); g.lineWidth = r * 0.08; g.strokeStyle = '#fff3cf'; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.5, 0, 0, Math.PI); g.stroke(); g.restore(); };
    if (name === 'saturn') ringBack();
    if (name === 'uranus') { g.save(); g.translate(x, y); g.rotate(1.25); g.beginPath(); g.ellipse(0, 0, r * 1.45, r * 0.28, 0, Math.PI, TAU); g.lineWidth = Math.max(1.5, r * 0.07); g.strokeStyle = '#d7fbff'; g.stroke(); g.restore(); }
    this.circle(g, x, y, r, P.c);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    if (name === 'mercury') { for (const [a, b, c] of this._craters) { this.circle(g, x + a * r, y + b * r, c * r * 0.95, P.d); this.circle(g, x + a * r - c * r * 0.1, y + b * r - c * r * 0.1, c * r * 0.7, '#a89789'); } }
    else if (name === 'venus') { g.strokeStyle = '#e9b55a'; g.lineWidth = r * 0.16; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const yy = y - r * 0.6 + i * r * 0.42; g.beginPath(); g.moveTo(x - r, yy + r * 0.12); g.bezierCurveTo(x - r * 0.3, yy - r * 0.2, x + r * 0.3, yy + r * 0.3, x + r, yy - r * 0.05); g.stroke(); } }
    else if (name === 'mars') { this.ellipse(g, x - r * 0.3, y + r * 0.25, r * 0.4, r * 0.24, '#c9502f', null, 0, 0.4); this.ellipse(g, x + r * 0.42, y - r * 0.15, r * 0.3, r * 0.2, '#c9502f', null, 0, -0.5); this.circle(g, x + r * 0.1, y + r * 0.55, r * 0.14, '#c9502f'); this.ellipse(g, x, y - r * 0.95, r * 0.4, r * 0.16, '#fff5ee'); }
    else if (name === 'jupiter') { const bands = [['#c98d5e', -0.62, 0.16], ['#f7e3c6', -0.38, 0.14], ['#b9784a', -0.1, 0.2], ['#f7e3c6', 0.2, 0.12], ['#c98d5e', 0.46, 0.18], ['#e2b184', 0.78, 0.2]]; for (const [c, yy, h] of bands) { g.fillStyle = c; g.fillRect(x - r, y + yy * r - h * r / 2, r * 2, h * r); } this.ellipse(g, x + r * 0.38, y + r * 0.2, r * 0.24, r * 0.15, '#e0554a', '#b83b34', Math.max(1, r * 0.03)); }
    else if (name === 'saturn') { for (const [c, yy, h] of [['#e2bd6f', -0.45, 0.18], ['#fbeec2', -0.12, 0.14], ['#d9ae5c', 0.22, 0.2], ['#e9cc85', 0.62, 0.2]]) { g.fillStyle = c; g.fillRect(x - r, y + yy * r - h * r / 2, r * 2, h * r); } }
    else if (name === 'uranus') { g.globalAlpha = 0.5; this.ellipse(g, x, y - r * 0.3, r * 1.1, r * 0.22, '#c9f7f5'); g.globalAlpha = 1; }
    else if (name === 'neptune') { g.strokeStyle = '#86a4ff'; g.lineWidth = r * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.35); g.quadraticCurveTo(x, y - r * 0.55, x + r * 0.6, y - r * 0.3); g.stroke(); g.beginPath(); g.moveTo(x - r * 0.5, y + r * 0.5); g.quadraticCurveTo(x + r * 0.1, y + r * 0.36, x + r * 0.75, y + r * 0.5); g.stroke(); this.ellipse(g, x - r * 0.3, y + r * 0.12, r * 0.2, r * 0.12, '#2d48b8'); }
    this.shade(g, x, y, r);
    g.restore();
    this.circle(g, x, y, r, null, P.d, Math.max(1.5, r * 0.045));
    if (name === 'saturn') ringFront();
    if (name === 'uranus') { g.save(); g.translate(x, y); g.rotate(1.25); g.beginPath(); g.ellipse(0, 0, r * 1.45, r * 0.28, 0, 0, Math.PI); g.lineWidth = Math.max(1.5, r * 0.07); g.strokeStyle = '#eafeff'; g.stroke(); g.restore(); }
    if (o.face && r > 14) this.face(g, x, y, r, { mood: o.mood || 'happy', t, look: o.look });
  },

  /* ---------- 太空喵（穿太空衣的喵博士） ---------- */
  // 以 (x,y) 為身體中心，s = 整體高度（約）。pose: float / stand / jump / wave
  cat(g, x, y, s, o = {}) {
    const t = o.t || 0, k = s / 120, pose = o.pose || 'float';
    g.save(); g.translate(x, y); g.scale(k, k);
    if (pose === 'float') { g.translate(0, Math.sin(t * 1.6) * 4); g.rotate(Math.sin(t * 0.9) * 0.08 + (o.rot || 0)); } else if (o.rot) g.rotate(o.rot);
    g.lineJoin = 'round'; g.lineCap = 'round';
    const suit = '#ffffff', line = '#8ea3c7', trim = o.trim || '#ff8fbf';
    // 尾巴
    g.strokeStyle = '#c46a1c'; g.lineWidth = 9; g.beginPath(); g.moveTo(16, 36); g.quadraticCurveTo(44, 40, 40, 16); g.stroke();
    g.strokeStyle = '#ffb54d'; g.lineWidth = 6; g.beginPath(); g.moveTo(16, 36); g.quadraticCurveTo(44, 40, 40, 16); g.stroke();
    // 背包
    this.rr(g, -27, 2, 54, 40, 10); g.fillStyle = '#b9c7e6'; g.fill(); g.strokeStyle = line; g.lineWidth = 2; g.stroke();
    // 腳
    const legUp = pose === 'jump' ? -5 : 0;
    for (const sx of [-1, 1]) { this.rr(g, sx * 13 - 8, 38 + legUp, 16, 17, 7); g.fillStyle = suit; g.fill(); g.strokeStyle = line; g.stroke(); this.rr(g, sx * 13 - 10, 50 + legUp, 20, 10, 5); g.fillStyle = trim; g.fill(); g.strokeStyle = '#d9578f'; g.stroke(); }
    // 手
    const arm = (sx, ang) => { g.save(); g.translate(sx * 19, 14); g.rotate(ang * sx); this.rr(g, -6.5, -3, 13, 27, 6.5); g.fillStyle = suit; g.fill(); g.strokeStyle = line; g.lineWidth = 2; g.stroke(); this.circle(g, 0, 25, 7.5, trim, '#d9578f', 2); g.restore(); };
    const wave = Math.sin(t * 6) * 0.25;
    if (pose === 'jump') { arm(-1, -2.4); arm(1, -2.4); }
    else if (pose === 'wave') { arm(-1, -0.5); arm(1, -2.3 + wave); }
    else if (pose === 'stand') { arm(-1, -0.25); arm(1, -0.25); }
    else { arm(-1, -0.9 + Math.sin(t * 1.4) * 0.12); arm(1, -0.9 - Math.sin(t * 1.4) * 0.12); }
    // 身體
    this.rr(g, -21, 2, 42, 42, 15); g.fillStyle = suit; g.fill(); g.strokeStyle = line; g.lineWidth = 2; g.stroke();
    this.rr(g, -11, 15, 22, 15, 4); g.fillStyle = '#e4ecfb'; g.fill(); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke();
    this.circle(g, -5, 22.5, 3, '#ff6b8a'); this.circle(g, 5, 22.5, 3, '#4dabf7');
    g.fillStyle = '#ffd43b'; g.fillRect(-9, 32, 18, 3);
    // 頭盔底 + 貓臉
    const hy = -24;
    this.circle(g, 0, hy, 35, 'rgba(190,225,255,.35)');
    g.fillStyle = '#ffb54d'; g.strokeStyle = '#c46a1c'; g.lineWidth = 2;
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 25, hy - 9); g.lineTo(sx * 21, hy - 31); g.lineTo(sx * 6, hy - 19); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc9d6'; g.beginPath(); g.moveTo(sx * 21, hy - 13); g.lineTo(sx * 19.5, hy - 24.5); g.lineTo(sx * 11, hy - 18); g.closePath(); g.fill(); g.fillStyle = '#ffb54d'; }
    this.ellipse(g, 0, hy + 3, 27, 22.5, '#ffb54d', '#c46a1c', 2);
    this.ellipse(g, 0, hy + 13, 12, 8, '#fff4e4');
    g.strokeStyle = '#d9771f'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-3, hy - 17); g.lineTo(-3, hy - 11); g.moveTo(3, hy - 17); g.lineTo(3, hy - 11); g.stroke();
    // 眼睛（綠色大眼）
    const mood = o.mood || 'happy', blink = (t % 3.3) > 3.15;
    for (const sx of [-1, 1]) {
      const cx = sx * 11.5, cy = hy + 2;
      if (mood === 'joy' || blink) { g.strokeStyle = '#2b2238'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy + 3, 5.5, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
      else if (mood === 'sleep') { g.strokeStyle = '#2b2238'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy - 1, 5.5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
      else { const w = mood === 'wow' ? 1.15 : 1; this.ellipse(g, cx, cy, 5.6 * w, 6.9 * w, '#2b2238'); this.ellipse(g, cx, cy + 0.9, 4.4 * w, 5.4 * w, '#2fa37f'); this.ellipse(g, cx, cy + 1.3, 2.2 * w, 2.9 * w, '#2b2238'); this.circle(g, cx - 1.8, cy - 2.4, 2.3, '#fff'); this.circle(g, cx + 2, cy + 2.8, 1, 'rgba(255,255,255,.9)'); }
    }
    g.fillStyle = '#ff6b8a'; g.beginPath(); g.moveTo(-2.2, hy + 9.5); g.lineTo(2.2, hy + 9.5); g.lineTo(0, hy + 12); g.closePath(); g.fill();
    g.strokeStyle = '#5a2a2a'; g.lineWidth = 1.6;
    if (mood === 'wow') this.ellipse(g, 0, hy + 16, 2.6, 3.2, '#c2415c', '#5a2a2a', 1.2);
    else if (mood === 'sad') { g.beginPath(); g.arc(0, hy + 18.5, 4, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else { g.beginPath(); g.arc(-2.6, hy + 13, 2.6, 0.1 * Math.PI, 0.95 * Math.PI); g.stroke(); g.beginPath(); g.arc(2.6, hy + 13, 2.6, 0.05 * Math.PI, 0.9 * Math.PI); g.stroke(); }
    g.globalAlpha = 0.6; this.ellipse(g, -19, hy + 11, 4.6, 2.8, '#ff9fb5'); this.ellipse(g, 19, hy + 11, 4.6, 2.8, '#ff9fb5'); g.globalAlpha = 1;
    // 頭盔玻璃和外框
    this.circle(g, 0, hy, 35, null, '#ffffff', 5); this.circle(g, 0, hy, 37.5, null, line, 1.6);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3.5; g.beginPath(); g.arc(0, hy, 28.5, 1.08 * Math.PI, 1.38 * Math.PI); g.stroke();
    this.rr(g, -14, 3, 28, 7, 3.5); g.fillStyle = trim; g.fill(); g.strokeStyle = '#d9578f'; g.lineWidth = 1.5; g.stroke();
    // 天線
    g.strokeStyle = line; g.lineWidth = 2.5; g.beginPath(); g.moveTo(22, hy - 29); g.lineTo(29, hy - 43); g.stroke();
    this.circle(g, 29.5, hy - 45, 4.5, '#ffd43b', '#e3a400', 1.5);
    g.restore();
  },

  /* ---------- 火箭、石頭、雲、手 ---------- */
  rocket(g, x, y, s, rot = 0, flame = 0, t = 0, o = {}) {
    const k = s / 100;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.lineJoin = 'round';
    if (flame > 0) {
      const f = flame * (1 + 0.18 * Math.sin(t * 40));
      g.fillStyle = '#ff7b1c'; g.beginPath(); g.moveTo(-13, 44); g.quadraticCurveTo(0, 44 + 70 * f, 13, 44); g.closePath(); g.fill();
      g.fillStyle = '#ffd43b'; g.beginPath(); g.moveTo(-8, 44); g.quadraticCurveTo(0, 44 + 44 * f, 8, 44); g.closePath(); g.fill();
      g.fillStyle = '#fff7d1'; g.beginPath(); g.moveTo(-4, 44); g.quadraticCurveTo(0, 44 + 22 * f, 4, 44); g.closePath(); g.fill();
    }
    g.fillStyle = '#ff6b6b'; g.strokeStyle = '#c92a2a'; g.lineWidth = 2.5;
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 15, 14); g.quadraticCurveTo(sx * 36, 30, sx * 32, 50); g.lineTo(sx * 15, 40); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(26, -26, 23, 22, 15, 44); g.lineTo(-15, 44); g.bezierCurveTo(-23, 22, -26, -26, 0, -52); g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#8ea3c7'; g.stroke();
    g.save(); g.clip(); g.fillStyle = '#ff6b6b'; g.fillRect(-30, -56, 60, 28); g.fillStyle = 'rgba(120,140,190,.22)'; g.fillRect(4, -60, 30, 110); g.restore();
    g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(26, -26, 23, 22, 15, 44); g.lineTo(-15, 44); g.bezierCurveTo(-23, 22, -26, -26, 0, -52); g.closePath(); g.strokeStyle = '#8ea3c7'; g.stroke();
    this.circle(g, 0, -4, 10.5, '#8fd9ff', '#3b6fb8', 3);
    if (o.cat !== false) { this.circle(g, 0, -2, 6.5, '#ffb54d'); this.circle(g, -2.4, -3, 1.3, '#2b2238'); this.circle(g, 2.4, -3, 1.3, '#2b2238'); }
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(0, -4, 7.5, 1.1 * Math.PI, 1.45 * Math.PI); g.stroke();
    this.rr(g, -12, 40, 24, 7, 3); g.fillStyle = '#7f8fb3'; g.fill();
    g.restore();
  },
  rock(g, x, y, r, seed = 1, c = '#9a8f86', d = '#6e645d') {
    const R = seeded(seed * 977 + 13), n = 9; g.save(); g.translate(x, y); g.beginPath();
    for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (0.78 + R() * 0.3); i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = c; g.lineJoin = 'round'; g.fill(); g.strokeStyle = d; g.lineWidth = Math.max(1.5, r * 0.1); g.stroke();
    this.circle(g, -r * 0.25, -r * 0.2, r * 0.2, d); this.circle(g, r * 0.3, r * 0.22, r * 0.14, d);
    g.restore();
  },
  cloud(g, x, y, s, c = '#fff') {
    g.fillStyle = c; for (const [a, b, r] of [[-0.5, 0.1, 0.32], [-0.15, -0.14, 0.42], [0.3, -0.02, 0.36], [0.6, 0.14, 0.26], [0, 0.18, 0.4]]) { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, TAU); g.fill(); }
  },
  // 提示用的小手（指尖在 x,y）
  hand(g, x, y, s = 44, press = 0) {
    const k = s / 44;
    g.save(); g.translate(x, y + press * 4); g.scale(k, k); g.rotate(-0.35); g.lineJoin = 'round';
    g.fillStyle = '#fff'; g.strokeStyle = '#3b2f6b'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(-7, -3, 0, -3); g.quadraticCurveTo(7, -3, 6, 4); g.lineTo(6, 20);
    g.quadraticCurveTo(20, 19, 21, 30); g.lineTo(21, 40); g.quadraticCurveTo(21, 52, 8, 52); g.lineTo(-2, 52); g.quadraticCurveTo(-13, 52, -14, 40); g.lineTo(-15, 30); g.quadraticCurveTo(-15, 24, -6, 26); g.closePath(); g.fill(); g.stroke();
    g.restore();
    if (press > 0.5) { g.save(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14 * k, 0, TAU); g.stroke(); g.restore(); }
  },
  // 彗星：頭在 x,y，尾巴往 ang 的方向噴
  comet(g, x, y, r, ang, len, t = 0, o = {}) {
    if (len > 2) {
      g.save(); g.translate(x, y); g.rotate(ang);
      const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(190,235,255,.95)'); gr.addColorStop(1, 'rgba(190,235,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -r * 0.9); g.quadraticCurveTo(len * 0.5, -r * 1.5, len, -r * (0.3 + 0.25 * Math.sin(t * 5))); g.lineTo(len * 0.86, r * 0.5 * Math.sin(t * 4)); g.lineTo(len, r * (0.35 + 0.2 * Math.cos(t * 6))); g.quadraticCurveTo(len * 0.5, r * 1.5, 0, r * 0.9); g.closePath(); g.fill();
      const g2 = g.createLinearGradient(0, 0, len * 0.6, 0); g2.addColorStop(0, 'rgba(255,255,255,.9)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = g2; g.beginPath(); g.moveTo(0, -r * 0.45); g.lineTo(len * 0.6, 0); g.lineTo(0, r * 0.45); g.closePath(); g.fill();
      g.restore();
    }
    this.glow(g, x, y, r * 2.2, 'rgba(190,235,255,.6)');
    this.rock(g, x, y, r, 5, '#cfe9f7', '#8fb6cf');
    if (o.face && r > 9) this.face(g, x, y, r * 0.95, { mood: o.mood || 'happy', t });
  },
  blackhole(g, x, y, r, t = 0) {
    g.save();
    for (let i = 3; i >= 0; i--) { this.glow(g, x, y, r * (2.4 + i * 0.7), ['rgba(255,170,60,.5)', 'rgba(255,110,90,.3)', 'rgba(190,90,255,.22)', 'rgba(110,80,255,.14)'][i]); }
    g.translate(x, y);
    for (let i = 0; i < 3; i++) {
      g.save(); g.rotate(t * (0.7 - i * 0.15) + i * 2.1); g.scale(1, 0.42);
      const rr = r * (1.55 + i * 0.36);
      g.strokeStyle = ['#ffd27a', '#ff9f5a', '#d48cff'][i]; g.lineWidth = r * (0.2 - i * 0.04); g.globalAlpha = 0.9 - i * 0.2;
      g.beginPath(); g.arc(0, 0, rr, 0.2, Math.PI * 1.5); g.stroke(); g.restore();
    }
    g.restore();
    this.circle(g, x, y, r, '#05030f', '#ffcf8a', Math.max(2, r * 0.07));
  },

  /* ---------- 小圖示（任務圖示、選項圖示共用），畫在 s×s 的方框裡 ---------- */
  icon(g, key, s, t = 0) {
    const f = this.ICONS[key]; g.save();
    try { if (f) f.call(this, g, s, t); else this.star5(g, s / 2, s / 2, s * 0.36); } finally { g.restore(); }
  },
  ICONS: {
    earth(g, s, t) { this.earth(g, s / 2, s / 2, s * 0.36, t * 0.5, { face: true, t }); },
    earthspin(g, s, t) { this.earth(g, s / 2, s / 2, s * 0.3, t, { face: true, t }); this.arcArrow(g, s / 2, s / 2, s * 0.42, -2.4, -0.5, '#ffd43b', s * 0.05); this.arcArrow(g, s / 2, s / 2, s * 0.42, 0.75, 2.6, '#ffd43b', s * 0.05); },
    cloudsun(g, s, t) { this.sun(g, s * 0.58, s * 0.4, s * 0.24, t, { face: false }); this.cloud(g, s * 0.45, s * 0.62, s * 0.42, '#eef4ff'); this.face(g, s * 0.45, s * 0.62, s * 0.2, { t }); },
    sunsleep(g, s, t) { this.sun(g, s * 0.46, s * 0.56, s * 0.28, 0, { mood: 'sleep' }); this.text(g, 'z', s * 0.78, s * 0.3, s * 0.2, '#fff'); this.text(g, 'Z', s * 0.88, s * 0.16, s * 0.24, '#fff'); },
    sun(g, s, t) { this.sun(g, s / 2, s / 2, s * 0.27, t); },
    minisun(g, s, t) { this.sun(g, s / 2, s / 2, s * 0.24, t); },
    moon(g, s, t) { this.moon(g, s / 2, s / 2, s * 0.34, { face: true, t }); },
    moonphase(g, s) { this.moonPhase(g, s * 0.5, s * 0.5, s * 0.34, 0.3, true); this.sparkle(g, s * 0.82, s * 0.22, s * 0.1, '#ffe8a3'); },
    moonsun(g, s, t) { this.sun(g, s * 0.22, s * 0.26, s * 0.13, t, { face: false }); this.arrow(g, s * 0.34, s * 0.36, s * 0.5, s * 0.5, '#ffd43b', s * 0.045); this.moon(g, s * 0.64, s * 0.62, s * 0.27, { face: true, t }); },
    bulb(g, s) { this.glow(g, s / 2, s * 0.42, s * 0.42, 'rgba(255,230,120,.7)'); this.circle(g, s / 2, s * 0.42, s * 0.24, '#ffe066', '#e3a400', s * 0.03); this.rr(g, s * 0.4, s * 0.64, s * 0.2, s * 0.16, s * 0.03); g.fillStyle = '#9aa7c7'; g.fill(); g.strokeStyle = '#5c6b94'; g.lineWidth = s * 0.02; g.stroke(); g.strokeStyle = '#e3a400'; g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(s * 0.44, s * 0.5); g.lineTo(s * 0.47, s * 0.4); g.lineTo(s * 0.53, s * 0.4); g.lineTo(s * 0.56, s * 0.5); g.stroke(); },
    darkcloud(g, s, t) { this.cloud(g, s * 0.48, s * 0.5, s * 0.5, '#7d8aa8'); this.face(g, s * 0.48, s * 0.52, s * 0.22, { mood: 'sad', t }); },
    star(g, s, t) { this.star5(g, s / 2, s * 0.52, s * 0.34, '#ffd43b', 0, '#e3a400'); this.face(g, s / 2, s * 0.55, s * 0.2, { t }); },
    starBlue(g, s, t) { this.glow(g, s / 2, s / 2, s * 0.5, 'rgba(120,170,255,.8)'); this.circle(g, s / 2, s / 2, s * 0.26, '#9cc4ff', '#4c7df0', s * 0.03); this.face(g, s / 2, s / 2, s * 0.24, { t }); },
    starRed(g, s, t) { this.glow(g, s / 2, s / 2, s * 0.5, 'rgba(255,110,90,.8)'); this.circle(g, s / 2, s / 2, s * 0.26, '#ff8a70', '#d9482b', s * 0.03); this.face(g, s / 2, s / 2, s * 0.24, { t }); },
    starYellow(g, s, t) { this.glow(g, s / 2, s / 2, s * 0.5, 'rgba(255,220,100,.8)'); this.circle(g, s / 2, s / 2, s * 0.26, '#ffe066', '#e3a400', s * 0.03); this.face(g, s / 2, s / 2, s * 0.24, { t }); },
    mercury(g, s, t) { this.planet(g, 'mercury', s / 2, s / 2, s * 0.32, t, { face: true }); },
    venus(g, s, t) { this.planet(g, 'venus', s / 2, s / 2, s * 0.32, t, { face: true }); },
    mars(g, s, t) { this.planet(g, 'mars', s / 2, s / 2, s * 0.32, t, { face: true }); },
    jupiter(g, s, t) { this.planet(g, 'jupiter', s / 2, s / 2, s * 0.36, t, { face: true }); },
    saturn(g, s, t) { this.planet(g, 'saturn', s / 2, s / 2, s * 0.24, t, { face: true }); },
    order(g, s, t) { this.sun(g, s * 0.1, s * 0.5, s * 0.16, t, { face: false }); const n = ['mercury', 'earth', 'jupiter', 'saturn'], x = [0.36, 0.52, 0.7, 0.9], r = [0.05, 0.07, 0.11, 0.07]; n.forEach((p, i) => this.planet(g, p, s * x[i], s * (0.5 + (i % 2 ? 0.1 : -0.1)), s * r[i], t)); },
    race(g, s, t) { this.sun(g, s / 2, s / 2, s * 0.12, t, { face: false }); this.dashRing(g, s / 2, s / 2, s * 0.25, 'rgba(255,255,255,.5)', s * 0.015); this.dashRing(g, s / 2, s / 2, s * 0.4, 'rgba(255,255,255,.5)', s * 0.015); this.planet(g, 'mercury', s / 2 + Math.cos(t * 2) * s * 0.25, s / 2 + Math.sin(t * 2) * s * 0.25, s * 0.06, t); this.planet(g, 'earth', s / 2 + Math.cos(t * 0.8 + 2) * s * 0.4, s / 2 + Math.sin(t * 0.8 + 2) * s * 0.4, s * 0.08, t); },
    sizes(g, s, t) { this.planet(g, 'jupiter', s * 0.38, s * 0.48, s * 0.3, t, { face: true }); this.earth(g, s * 0.82, s * 0.72, s * 0.09, t, { glow: false }); },
    comet(g, s, t) { this.comet(g, s * 0.34, s * 0.62, s * 0.13, -0.6, s * 0.56, t, { face: true }); },
    tailAway(g, s, t) { this.sun(g, s * 0.2, s * 0.5, s * 0.14, t, { face: false }); this.comet(g, s * 0.5, s * 0.5, s * 0.08, 0, s * 0.42, t); },
    tailToward(g, s, t) { this.sun(g, s * 0.2, s * 0.5, s * 0.14, t, { face: false }); this.comet(g, s * 0.86, s * 0.5, s * 0.08, Math.PI, s * 0.42, t); },
    tailDown(g, s, t) { this.sun(g, s * 0.2, s * 0.3, s * 0.14, t, { face: false }); this.comet(g, s * 0.62, s * 0.3, s * 0.08, Math.PI / 2, s * 0.5, t); },
    starheat(g, s, t) { this.glow(g, s * 0.42, s * 0.52, s * 0.46, 'rgba(120,170,255,.8)'); this.circle(g, s * 0.42, s * 0.52, s * 0.25, '#9cc4ff', '#4c7df0', s * 0.03); this.face(g, s * 0.42, s * 0.52, s * 0.23, { t }); this.rr(g, s * 0.8, s * 0.16, s * 0.1, s * 0.6, s * 0.05); g.fillStyle = '#fff'; g.fill(); this.rr(g, s * 0.825, s * 0.36, s * 0.05, s * 0.38, s * 0.025); g.fillStyle = '#ff6b6b'; g.fill(); this.circle(g, s * 0.85, s * 0.8, s * 0.085, '#ff6b6b', '#fff', s * 0.02); },
    dipper(g, s) { const P = [[0.12, 0.3], [0.28, 0.36], [0.42, 0.46], [0.56, 0.56], [0.6, 0.76], [0.84, 0.8], [0.86, 0.58]]; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = s * 0.025; g.lineJoin = 'round'; g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a * s, b * s) : g.moveTo(a * s, b * s)); g.lineTo(P[3][0] * s, P[3][1] * s); g.stroke(); P.forEach(([a, b]) => this.star5(g, a * s, b * s, s * 0.075, '#ffe066')); },
    compassN(g, s) { this.circle(g, s / 2, s / 2, s * 0.36, '#fff', '#3b2f6b', s * 0.03); g.fillStyle = '#ff6b6b'; g.beginPath(); g.moveTo(s * 0.5, s * 0.2); g.lineTo(s * 0.58, s * 0.5); g.lineTo(s * 0.42, s * 0.5); g.closePath(); g.fill(); g.fillStyle = '#9aa7c7'; g.beginPath(); g.moveTo(s * 0.5, s * 0.8); g.lineTo(s * 0.58, s * 0.5); g.lineTo(s * 0.42, s * 0.5); g.closePath(); g.fill(); this.text(g, '北', s * 0.5, s * 0.09, s * 0.17, '#fff'); },
    compassS(g, s) { this.circle(g, s / 2, s / 2, s * 0.36, '#fff', '#3b2f6b', s * 0.03); g.fillStyle = '#ff6b6b'; g.beginPath(); g.moveTo(s * 0.5, s * 0.8); g.lineTo(s * 0.58, s * 0.5); g.lineTo(s * 0.42, s * 0.5); g.closePath(); g.fill(); g.fillStyle = '#9aa7c7'; g.beginPath(); g.moveTo(s * 0.5, s * 0.2); g.lineTo(s * 0.58, s * 0.5); g.lineTo(s * 0.42, s * 0.5); g.closePath(); g.fill(); this.text(g, '南', s * 0.5, s * 0.92, s * 0.17, '#fff'); },
    arrowDown(g, s) { this.arrow(g, s / 2, s * 0.18, s / 2, s * 0.82, '#ffd43b', s * 0.09); },
    arrowUp(g, s) { this.arrow(g, s / 2, s * 0.82, s / 2, s * 0.18, '#ffd43b', s * 0.09); },
    starNear(g, s, t) { this.sun(g, s * 0.42, s * 0.56, s * 0.24, t); this.sparkle(g, s * 0.82, s * 0.2, s * 0.09, '#fff'); this.sparkle(g, s * 0.9, s * 0.5, s * 0.06, '#fff'); this.sparkle(g, s * 0.7, s * 0.12, s * 0.05, '#fff'); },
    shipaway(g, s, t) { this.sun(g, s * 0.2, s * 0.72, s * 0.16, t, { face: false }); this.rocket(g, s * 0.64, s * 0.38, s * 0.5, 0.9, 0.7, t); },
    meteor(g, s, t) { g.save(); g.translate(s * 0.68, s * 0.7); g.rotate(-2.3); const gr = g.createLinearGradient(0, 0, s * 0.66, 0); gr.addColorStop(0, 'rgba(255,220,120,.95)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -s * 0.07); g.lineTo(s * 0.66, 0); g.lineTo(0, s * 0.07); g.closePath(); g.fill(); g.restore(); this.glow(g, s * 0.68, s * 0.7, s * 0.2, 'rgba(255,240,170,.9)'); this.rock(g, s * 0.68, s * 0.7, s * 0.08, 3, '#ffe9a8', '#e3a400'); },
    fallstar(g, s, t) { this.star5(g, s / 2, s * 0.56, s * 0.28, '#ffd43b', 0.3, '#e3a400'); this.face(g, s / 2, s * 0.58, s * 0.17, { mood: 'wow', t }); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = s * 0.03; g.lineCap = 'round'; for (const x of [0.3, 0.5, 0.7]) { g.beginPath(); g.moveTo(s * x, s * 0.08); g.lineTo(s * x, s * 0.2); g.stroke(); } },
    plane(g, s) { g.save(); g.translate(s / 2, s / 2); g.rotate(-0.3); g.fillStyle = '#fff'; g.strokeStyle = '#8ea3c7'; g.lineWidth = s * 0.025; g.lineJoin = 'round'; this.rr(g, -s * 0.36, -s * 0.07, s * 0.72, s * 0.14, s * 0.07); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-s * 0.06, 0); g.lineTo(-s * 0.2, -s * 0.3); g.lineTo(-s * 0.06, -s * 0.3); g.lineTo(s * 0.12, 0); g.lineTo(-s * 0.06, s * 0.3); g.lineTo(-s * 0.2, s * 0.3); g.closePath(); g.fillStyle = '#4dabf7'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-s * 0.3, -s * 0.05); g.lineTo(-s * 0.4, -s * 0.2); g.lineTo(-s * 0.3, -s * 0.2); g.lineTo(-s * 0.22, -s * 0.05); g.closePath(); g.fill(); g.stroke(); this.circle(g, s * 0.24, 0, s * 0.035, '#ffd43b'); g.restore(); },
    rocket(g, s, t) { this.rocket(g, s / 2, s * 0.44, s * 0.62, 0, 0.6, t); },
    rocketJet(g, s, t) { this.rocket(g, s * 0.5, s * 0.34, s * 0.5, 0, 0.9, t); this.arrow(g, s * 0.84, s * 0.5, s * 0.84, s * 0.16, '#69db7c', s * 0.05); this.arrow(g, s * 0.16, s * 0.6, s * 0.16, s * 0.92, '#ffd43b', s * 0.05); },
    bird(g, s) { g.strokeStyle = '#fff'; g.lineWidth = s * 0.06; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(s * 0.1, s * 0.42); g.quadraticCurveTo(s * 0.3, s * 0.2, s * 0.5, s * 0.5); g.quadraticCurveTo(s * 0.7, s * 0.2, s * 0.9, s * 0.42); g.stroke(); this.circle(g, s * 0.5, s * 0.56, s * 0.1, '#ffd43b', '#e3a400', s * 0.02); },
    handUp(g, s) { g.strokeStyle = '#ffe3cf'; g.lineWidth = s * 0.03; g.setLineDash([s * 0.05, s * 0.04]); g.beginPath(); g.moveTo(s / 2, s * 0.36); g.lineTo(s / 2, s * 0.6); g.stroke(); g.setLineDash([]); this.hand(g, s * 0.5, s * 0.02, s * 0.36); this.rocket(g, s * 0.5, s * 0.76, s * 0.34, 0, 0, 0, { cat: false }); },
    jumphigh(g, s, t) { this.cat(g, s * 0.42, s * 0.42, s * 0.56, { pose: 'jump', t, mood: 'joy' }); this.arrow(g, s * 0.84, s * 0.86, s * 0.84, s * 0.14, '#69db7c', s * 0.06); },
    nojump(g, s, t) { this.cat(g, s * 0.5, s * 0.52, s * 0.56, { pose: 'stand', t, mood: 'sad' }); g.fillStyle = '#9aa7c7'; g.fillRect(s * 0.14, s * 0.84, s * 0.72, s * 0.05); },
    equal(g, s) { g.fillStyle = '#ffd43b'; this.rr(g, s * 0.22, s * 0.34, s * 0.56, s * 0.1, s * 0.05); g.fill(); this.rr(g, s * 0.22, s * 0.56, s * 0.56, s * 0.1, s * 0.05); g.fill(); },
    moonjump(g, s, t) { g.fillStyle = '#d9d4c2'; g.beginPath(); g.ellipse(s / 2, s * 1.02, s * 0.6, s * 0.26, 0, 0, TAU); g.fill(); this.cat(g, s * 0.5, s * 0.4 - Math.abs(Math.sin(t * 1.5)) * s * 0.08, s * 0.5, { pose: 'jump', t, mood: 'joy' }); },
    eclipse(g, s) { this.glow(g, s / 2, s / 2, s * 0.5, 'rgba(255,240,200,.85)'); this.circle(g, s / 2, s / 2, s * 0.27, '#ffd23f'); this.circle(g, s * 0.53, s * 0.5, s * 0.26, '#1a1740'); },
    calYear(g, s) { Art._cal(g, s, '一年', '#ff6b6b'); }, calDay(g, s) { Art._cal(g, s, '一天', '#4dabf7'); }, calMonth(g, s) { Art._cal(g, s, '一個月', '#b197fc'); },
    waterball(g, s, t) { for (const [x, y, r] of [[0.42, 0.5, 0.24], [0.76, 0.3, 0.1], [0.78, 0.72, 0.07]]) { this.circle(g, s * x, s * y + Math.sin(t * 2 + x * 9) * s * 0.02, s * r, 'rgba(120,200,255,.75)', '#e0f4ff', s * 0.02); this.circle(g, s * (x - r * 0.35), s * (y - r * 0.35), s * r * 0.25, 'rgba(255,255,255,.9)'); } },
    puddle(g, s) { g.fillStyle = '#9aa7c7'; g.fillRect(s * 0.08, s * 0.72, s * 0.84, s * 0.06); this.ellipse(g, s / 2, s * 0.7, s * 0.34, s * 0.07, '#6fc3ff'); g.fillStyle = '#6fc3ff'; g.beginPath(); g.moveTo(s * 0.5, s * 0.2); g.quadraticCurveTo(s * 0.62, s * 0.42, s * 0.5, s * 0.5); g.quadraticCurveTo(s * 0.38, s * 0.42, s * 0.5, s * 0.2); g.fill(); },
    ice(g, s) { g.save(); g.translate(s / 2, s / 2); g.rotate(0.2); this.rr(g, -s * 0.25, -s * 0.25, s * 0.5, s * 0.5, s * 0.07); g.fillStyle = '#d8f3ff'; g.fill(); g.strokeStyle = '#8fcff0'; g.lineWidth = s * 0.03; g.stroke(); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-s * 0.15, -s * 0.05); g.lineTo(-s * 0.05, -s * 0.15); g.stroke(); g.restore(); },
    float(g, s, t) { this.cat(g, s * 0.46, s * 0.52, s * 0.6, { t, mood: 'joy' }); this.circle(g, s * 0.84, s * 0.26, s * 0.08, 'rgba(120,200,255,.75)', '#e0f4ff', s * 0.02); },
    rockhit(g, s) { g.fillStyle = '#d9d4c2'; g.fillRect(0, s * 0.72, s, s * 0.28); this.ellipse(g, s * 0.5, s * 0.74, s * 0.24, s * 0.07, '#a8a38f'); this.rock(g, s * 0.5, s * 0.46, s * 0.13, 4); g.strokeStyle = '#ffd43b'; g.lineWidth = s * 0.035; g.lineCap = 'round'; for (const dx of [-0.16, 0, 0.16]) { g.beginPath(); g.moveTo(s * (0.5 + dx), s * 0.1); g.lineTo(s * (0.5 + dx), s * 0.24); g.stroke(); } },
    rabbit(g, s, t) { for (const sx of [-1, 1]) this.ellipse(g, s * (0.5 + sx * 0.1), s * 0.26, s * 0.065, s * 0.2, '#fff', '#c7b8d9', s * 0.02, sx * 0.15); this.circle(g, s / 2, s * 0.6, s * 0.26, '#fff', '#c7b8d9', s * 0.025); this.face(g, s / 2, s * 0.6, s * 0.24, { t }); },
    rain(g, s) { this.cloud(g, s * 0.48, s * 0.36, s * 0.48, '#c9d4ec'); g.strokeStyle = '#6fc3ff'; g.lineWidth = s * 0.04; g.lineCap = 'round'; for (const x of [0.28, 0.46, 0.64]) { g.beginPath(); g.moveTo(s * x, s * 0.62); g.lineTo(s * (x - 0.05), s * 0.82); g.stroke(); } },
    crater(g, s) { this.moon(g, s / 2, s / 2, s * 0.36, { glow: false }); this.rock(g, s * 0.78, s * 0.2, s * 0.08, 2); },
    blackhole(g, s, t) { this.blackhole(g, s / 2, s / 2, s * 0.15, t); },
    light(g, s) { g.fillStyle = 'rgba(255,240,150,.85)'; g.beginPath(); g.moveTo(s * 0.4, s * 0.42); g.lineTo(s * 0.94, s * 0.18); g.lineTo(s * 0.94, s * 0.82); g.lineTo(s * 0.4, s * 0.58); g.closePath(); g.fill(); this.rr(g, s * 0.08, s * 0.4, s * 0.3, s * 0.2, s * 0.04); g.fillStyle = '#ff8fbf'; g.fill(); g.strokeStyle = '#d9578f'; g.lineWidth = s * 0.025; g.stroke(); this.rr(g, s * 0.36, s * 0.34, s * 0.08, s * 0.32, s * 0.03); g.fillStyle = '#fff'; g.fill(); g.stroke(); },
    gallery(g, s, t) { this.planet(g, 'saturn', s * 0.5, s * 0.5, s * 0.22, t, { face: true }); this.sparkle(g, s * 0.16, s * 0.2, s * 0.08, '#fff'); this.sparkle(g, s * 0.86, s * 0.82, s * 0.07, '#ffe8a3'); },
    cat(g, s, t) { this.cat(g, s / 2, s * 0.6, s * 0.78, { t, pose: 'wave' }); },
  },
  _cal(g, s, txt, c) {
    this.rr(g, s * 0.14, s * 0.2, s * 0.72, s * 0.64, s * 0.09); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#3b2f6b'; g.lineWidth = s * 0.03; g.stroke();
    g.save(); this.rr(g, s * 0.14, s * 0.2, s * 0.72, s * 0.64, s * 0.09); g.clip(); g.fillStyle = c; g.fillRect(s * 0.14, s * 0.2, s * 0.72, s * 0.2); g.restore();
    this.circle(g, s * 0.32, s * 0.2, s * 0.035, '#3b2f6b'); this.circle(g, s * 0.68, s * 0.2, s * 0.035, '#3b2f6b');
    this.text(g, txt, s / 2, s * 0.63, txt.length > 2 ? s * 0.19 : s * 0.25, '#3b2f6b');
  },
};
