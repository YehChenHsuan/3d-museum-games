/* 宇宙探索館 — 第一區：地球和月亮（白天和黑夜、月亮變變變、月球跳跳、日食） */
'use strict';

/* ---- 各區任務共用的小工具 ---- */
const SS = api => Math.min(api.W, api.H);
const rgbMix = (a, b, k) => `rgb(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))})`;
// 把圓球背對太陽的那一半塗暗（sd = 從圓球指向太陽的角度）
function shadeAway(g, x, y, r, sd, alpha = 0.62) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  g.translate(x, y); g.rotate(sd);
  g.fillStyle = `rgba(8,10,50,${alpha})`; g.fillRect(-r * 1.1, -r * 1.1, r * 1.1, r * 2.2);
  g.restore();
}
// 一束一束往前跑的陽光
function sunRays(g, x1, y1, x2, y2, t, o = {}) {
  const n = o.n || 5, sp = o.spread || 40, d = Math.atan2(y2 - y1, x2 - x1), px = -Math.sin(d), py = Math.cos(d);
  g.save(); g.strokeStyle = o.color || 'rgba(255,224,102,.42)'; g.lineWidth = o.w || 3; g.lineCap = 'round'; g.setLineDash([10, 13]); g.lineDashOffset = -t * 36;
  for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * sp; g.beginPath(); g.moveTo(x1 + px * k * (o.from === undefined ? 0.35 : o.from), y1 + py * k * (o.from === undefined ? 0.35 : o.from)); g.lineTo(x2 + px * k, y2 + py * k); g.stroke(); }
  g.restore();
}
function drawHouse(g, x, y, s, rot, lit) {
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round';
  Art.rr(g, -s * 0.42, -s * 0.5, s * 0.84, s * 0.62, s * 0.08); g.fillStyle = '#fff7e6'; g.fill(); g.strokeStyle = '#8a6a4a'; g.lineWidth = Math.max(1.5, s * 0.06); g.stroke();
  g.beginPath(); g.moveTo(-s * 0.58, -s * 0.44); g.lineTo(0, -s * 1.02); g.lineTo(s * 0.58, -s * 0.44); g.closePath(); g.fillStyle = '#ff6b6b'; g.fill(); g.strokeStyle = '#c92a2a'; g.stroke();
  Art.rr(g, -s * 0.16, -s * 0.34, s * 0.32, s * 0.3, s * 0.05); g.fillStyle = lit ? '#ffe066' : '#9ad8ff'; g.fill(); g.strokeStyle = '#8a6a4a'; g.lineWidth = Math.max(1, s * 0.04); g.stroke();
  if (lit) Art.glow(g, 0, -s * 0.2, s * 0.6, 'rgba(255,230,120,.7)');
  g.restore();
}
// 圓角的小視窗（畫「從地球上看到的樣子」）
function inset(g, x, y, w, h, fill, body) {
  g.save(); Art.rr(g, x - w / 2, y - h / 2, w, h, Math.min(w, h) * 0.16); g.fillStyle = fill; g.fill(); g.save(); g.clip(); body(); g.restore();
  Art.rr(g, x - w / 2, y - h / 2, w, h, Math.min(w, h) * 0.16); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.restore();
}
function ring(g, x, y, r, t, color = '#ffe066') { g.save(); g.setLineDash([9, 8]); g.lineDashOffset = -t * 24; g.strokeStyle = color; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.restore(); }

/* ================= 1. 白天和黑夜 ================= */
defineMission({
  id: 'daynight', zone: 'earth', title: '白天和黑夜', icon: 'earthspin',
  goal: '轉動地球，把小房子從白天轉到黑夜，再轉回白天！',
  hint: '用手指按住地球轉一轉。照不到太陽、暗暗的那一邊是黑夜；轉好了就按「好了」。',
  win: '地球轉一圈，小房子就過了一個白天和一個黑夜。',
  setup(api) {
    const L = () => { const { W, H, P } = api; return P ? { sx: W * 0.5, sy: H * 0.1, sr: W * 0.1, ex: W * 0.5, ey: H * 0.47, R: Math.min(W * 0.3, H * 0.23), ix: W * 0.5, iy: H * 0.87, iw: W * 0.5, ih: H * 0.16 } : { sx: W * 0.11, sy: H * 0.52, sr: H * 0.12, ex: W * 0.47, ey: H * 0.54, R: H * 0.29, ix: W * 0.84, iy: H * 0.3, iw: Math.min(W * 0.25, 230), ih: H * 0.3 }; };
    const sd = () => { const l = L(); return Math.atan2(l.sy - l.ey, l.sx - l.ex); };
    const s = { a: sd() + 0.45, step: 0, drag: false, off: 0 };
    const light = () => Math.cos(s.a - sd());
    const target = () => sd() + (s.step === 0 ? Math.PI : 0);
    let btn;
    const hint = () => {
      const ok = s.step === 0 ? light() < -0.25 : light() > 0.25;
      if (ok) { api.pointOff(); api.pointBtn(btn); return; }
      api.pointBtn(null);
      api.pointDrag(() => { const l = L(), ta = target(); return [l.ex + Math.cos(s.a) * l.R * 0.8, l.ey + Math.sin(s.a) * l.R * 0.8, l.ex + Math.cos(ta) * l.R * 0.8, l.ey + Math.sin(ta) * l.R * 0.8]; });
    };
    const check = () => {
      api.pointBtn(null);
      if (s.step === 0) {
        if (light() < -0.25) { s.step = 1; api.sfx.twinkle(); api.say('天黑了，星星出來了！再把小房子轉回白天，然後按「好了」。'); if (api.assist) hint(); }
        else api.fail('小房子還在白天喔！', '背對太陽、照不到光的那一邊，才是黑夜。', { keep: true });
      } else if (light() > 0.25) api.success();
      else api.fail('小房子還在黑夜喔！', '面對太陽、照得到光的那一邊，才是白天。', { keep: true });
    };
    btn = api.button('好了', check, { kind: 'go' });
    api.say('用手指轉動地球，把小房子轉到黑夜那一邊，再按「好了」。');
    return {
      draw(g, t) {
        const l = L(), d = sd(), k = clamp(light() * 2 + 0.5, 0, 1);
        sunRays(g, l.sx, l.sy, l.ex + Math.cos(d) * l.R * 1.05, l.ey + Math.sin(d) * l.R * 1.05, t, { n: 5, spread: l.R * 0.42 });
        Art.sun(g, l.sx, l.sy, l.sr, t);
        Art.earthTop(g, l.ex, l.ey, l.R, s.a);
        shadeAway(g, l.ex, l.ey, l.R, d);
        if (api.assist && !api.ended) { const ta = target(); ring(g, l.ex + Math.cos(ta) * l.R * 0.8, l.ey + Math.sin(ta) * l.R * 0.8, l.R * 0.2, t); }
        drawHouse(g, l.ex + Math.cos(s.a) * l.R * 0.74, l.ey + Math.sin(s.a) * l.R * 0.74, l.R * 0.26, s.a + Math.PI / 2, k < 0.4);
        if (!s.drag && !api.ended) { Art.arcArrow(g, l.ex, l.ey, l.R * 1.13, d + 2.1, d + 2.9, 'rgba(255,255,255,.6)', 5); Art.arcArrow(g, l.ex, l.ey, l.R * 1.13, d - 2.1, d - 2.9, 'rgba(255,255,255,.6)', 5); }
        const px = -Math.sin(d), py = Math.cos(d), sgn = api.P ? 1 : -1;
        Art.label(g, '白天', l.ex + px * sgn * l.R * 1.06 + Math.cos(d) * l.R * 0.52, l.ey + py * sgn * l.R * 1.06 + Math.sin(d) * l.R * 0.52, 17, { bg: '#ffe066', color: '#6b4a00' });
        Art.label(g, '黑夜', l.ex + px * sgn * l.R * 1.06 - Math.cos(d) * l.R * 0.52, l.ey + py * sgn * l.R * 1.06 - Math.sin(d) * l.R * 0.52, 17, { bg: '#2a2f7a', color: '#fff', border: '#8f9cff' });
        // 小視窗：小房子看到的天空
        inset(g, l.ix, l.iy, l.iw, l.ih, rgbMix([20, 26, 77], [127, 208, 255], k), () => {
          const x0 = l.ix - l.iw / 2, y0 = l.iy - l.ih / 2;
          g.globalAlpha = clamp(1 - k * 2, 0, 1); for (let i = 0; i < 7; i++) Art.sparkle(g, x0 + l.iw * (0.1 + 0.13 * i), y0 + l.ih * (0.2 + 0.22 * ((i * 7) % 3) / 2), 4 + (i % 3) * 2, '#fff', 0.6 + 0.4 * Math.sin(t * 3 + i));
          g.globalAlpha = clamp(k * 2 - 0.6, 0, 1); Art.sun(g, x0 + l.iw * 0.22, y0 + l.ih * 0.32, l.ih * 0.15, t, { face: false });
          g.globalAlpha = 1; Art.ellipse(g, l.ix, y0 + l.ih * 1.2, l.iw * 0.7, l.ih * 0.5, k > 0.5 ? '#6fd36b' : '#2f6b4f');
          drawHouse(g, l.ix + l.iw * 0.14, y0 + l.ih * 0.8, l.ih * 0.36, 0, k < 0.4);
        });
      },
      down(x, y) { const l = L(); if (dist(x, y, l.ex, l.ey) < l.R * 1.5) { s.drag = true; s.off = Math.atan2(y - l.ey, x - l.ex) - s.a; } },
      move(x, y) { if (!s.drag) return; const l = L(), na = Math.atan2(y - l.ey, x - l.ex) - s.off; if (Math.abs(angDiff(na, s.a)) > 0.5) api.sfx.blip(); s.a = na; },
      up() { s.drag = false; if (api.assist) hint(); },
      hint,
      auto() { s.a = sd() + Math.PI; check(); api.after(0.2, () => { s.a = sd(); check(); }); },
    };
  },
  quiz: { q: '為什麼會有白天和黑夜？', opts: [{ t: '地球自己在轉', i: 'earthspin', ok: true }, { t: '太陽被雲遮住了', i: 'cloudsun' }, { t: '太陽跑去睡覺了', i: 'sunsleep' }] },
  explain: {
    lines: [['地球像陀螺一樣，自己一直轉、一直轉。', '地球自己轉'], ['面對太陽的那一邊，被太陽照亮，就是白天。', '面對太陽是白天'], ['背對太陽的那一邊照不到光，就是黑夜。地球轉一圈，就是一天。', '轉一圈是一天']],
    fact: '地球自轉一圈約 24 小時。面向太陽的半球是白天，背向太陽的半球是黑夜。',
    draw(g, { t, i }) {
      sunRays(g, 62, 120, 196, 120, t, { n: 5, spread: 26 });
      Art.sun(g, 58, 120, 34, t);
      Art.earth(g, 262, 120, 62, t * 0.9, { face: true, t });
      shadeAway(g, 262, 120, 62, Math.PI, 0.55);
      if (i === 0) { Art.arcArrow(g, 262, 120, 80, -2.5, -0.7, '#ffe066', 6); Art.arcArrow(g, 262, 120, 80, 0.65, 2.45, '#ffe066', 6); }
      if (i >= 1) Art.label(g, '白天', 216, 36, 18, { bg: '#ffe066', color: '#6b4a00' });
      if (i >= 2) { Art.label(g, '黑夜', 318, 36, 18, { bg: '#2a2f7a', color: '#fff', border: '#8f9cff' }); for (let k = 0; k < 4; k++) Art.sparkle(g, 344 + (k % 2) * 30, 80 + k * 30, 6, '#fff', 0.5 + 0.5 * Math.sin(t * 3 + k)); }
    },
  },
});

/* ================= 2. 月亮變變變 ================= */
defineMission({
  id: 'moonphase', zone: 'earth', title: '月亮變變變', icon: 'moonphase',
  goal: '拖著月亮繞地球走，把它變成圓圓的滿月，再變成半個月亮！',
  hint: '滿月：把月亮拖到地球後面、離太陽最遠的地方。半個月亮：拖到地球的正旁邊。',
  win: '月亮繞著地球轉，我們看到的形狀就跟著變。',
  setup(api) {
    const L = () => { const { W, H, P } = api; return P ? { sx: W * 0.5, sy: H * 0.02, sr: W * 0.13, ex: W * 0.5, ey: H * 0.44, er: W * 0.075, orb: Math.min(W * 0.33, H * 0.25), mr: W * 0.05, ix: W * 0.5, iy: H * 0.86, ir: Math.min(W * 0.12, H * 0.085) } : { sx: W * 0.03, sy: H * 0.52, sr: H * 0.15, ex: W * 0.47, ey: H * 0.53, er: H * 0.075, orb: H * 0.33, mr: H * 0.052, ix: W * 0.86, iy: H * 0.4, ir: Math.min(H * 0.13, W * 0.09) }; };
    const sd = () => { const l = L(); return Math.atan2(l.sy - l.ey, l.sx - l.ex); };
    const s = { th: sd() - 0.7, step: 0, drag: false };
    const phi = () => angDiff(s.th, sd());
    const kOf = () => (1 - Math.cos(phi())) / 2;
    const goalK = () => (s.step === 0 ? 1 : 0.5);
    const okNow = () => (s.step === 0 ? kOf() > (api.assist ? 0.88 : 0.93) : Math.abs(kOf() - 0.5) < (api.assist ? 0.2 : 0.13));
    const targetTh = () => sd() + (s.step === 0 ? Math.PI : -Math.PI / 2);
    let btn;
    const hint = () => {
      if (okNow()) { api.pointOff(); api.pointBtn(btn); return; }
      api.pointBtn(null);
      api.pointDrag(() => { const l = L(), ta = targetTh(); return [l.ex + Math.cos(s.th) * l.orb, l.ey + Math.sin(s.th) * l.orb, l.ex + Math.cos(ta) * l.orb, l.ey + Math.sin(ta) * l.orb]; });
    };
    const check = () => {
      api.pointBtn(null);
      if (s.step === 0) {
        if (okNow()) { s.step = 1; api.sfx.twinkle(); api.say('好圓的滿月！現在把它變成半個月亮，再按「好了」。'); if (api.assist) hint(); }
        else api.fail('這還不是滿月喔！', '月亮要走到地球的另一邊，離太陽最遠的地方，才會整個亮亮的。', { keep: true });
      } else if (okNow()) api.success();
      else api.fail('這不是半個月亮喔！', '把月亮拖到地球的正旁邊，就會一半亮、一半暗。', { keep: true });
    };
    btn = api.button('好了', check, { kind: 'go' });
    api.say('拖著月亮繞地球走，把它變成圓圓的滿月，再按「好了」。');
    return {
      draw(g, t) {
        const l = L(), d = sd(), mx = l.ex + Math.cos(s.th) * l.orb, my = l.ey + Math.sin(s.th) * l.orb, k = kOf(), wax = Math.sin(phi()) < 0;
        sunRays(g, l.sx, l.sy, l.ex, l.ey, t, { n: 7, spread: l.orb * 0.36, from: 1 });
        Art.sun(g, l.sx, l.sy, l.sr, t, { face: false });
        Art.dashRing(g, l.ex, l.ey, l.orb, 'rgba(255,255,255,.4)', 2.5);
        Art.earthTop(g, l.ex, l.ey, l.er, t * 0.5); shadeAway(g, l.ex, l.ey, l.er, d, 0.5);
        if (api.assist && !api.ended) { const ta = targetTh(); ring(g, l.ex + Math.cos(ta) * l.orb, l.ey + Math.sin(ta) * l.orb, l.mr * 1.5, t); }
        Art.moon(g, mx, my, l.mr, { glow: false }); shadeAway(g, mx, my, l.mr, d, 0.72);
        if (!s.drag && !api.ended) ring(g, mx, my, l.mr * 1.45, t, 'rgba(255,255,255,.75)');
        // 視線
        g.save(); g.setLineDash([4, 7]); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(l.ex + Math.cos(s.th) * l.er, l.ey + Math.sin(s.th) * l.er); g.lineTo(mx - Math.cos(s.th) * l.mr, my - Math.sin(s.th) * l.mr); g.stroke(); g.restore();
        // 從地球看到的月亮，和目標
        const gap = l.ir * 1.5;
        Art.glow(g, l.ix - (api.P ? gap : 0), l.iy - (api.P ? 0 : 0), l.ir * 1.7, 'rgba(255,246,207,.35)', k);
        Art.moonPhase(g, l.ix - (api.P ? gap : 0), l.iy - (api.P ? 0 : gap * 0.2), l.ir, k, wax);
        Art.label(g, '我們看到的月亮', l.ix - (api.P ? gap : 0), l.iy - (api.P ? 0 : gap * 0.2) - l.ir - 20, 15);
        const tx = l.ix + (api.P ? gap : 0), ty = l.iy + (api.P ? 0 : l.ir * 2.25), tr = l.ir * 0.62;
        Art.moonPhase(g, tx, ty, tr, goalK(), true); ring(g, tx, ty, tr + 7, t, okNow() ? '#69db7c' : '#ffe066');
        Art.label(g, '目標', tx, ty - tr - 22, 14, { bg: '#ffe066', color: '#6b4a00' });
      },
      down(x, y) { const l = L(); if (Math.abs(dist(x, y, l.ex, l.ey) - l.orb) < Math.max(70, l.orb * 0.5)) { s.drag = true; this.move(x, y); api.sfx.pick(); } },
      move(x, y) { if (!s.drag) return; const l = L(); s.th = Math.atan2(y - l.ey, x - l.ex); },
      up() { s.drag = false; if (api.assist) { const ta = targetTh(); if (Math.abs(angDiff(s.th, ta)) < 0.5) s.th = ta; hint(); } },
      hint,
      auto() { s.th = sd() + Math.PI; check(); api.after(0.2, () => { s.th = sd() - Math.PI / 2; check(); }); },
    };
  },
  quiz: { q: '月亮自己會發光嗎？', opts: [{ t: '不會，是太陽把它照亮', i: 'moonsun', ok: true }, { t: '會，它像一顆燈泡', i: 'bulb' }, { t: '會，它是一顆星星', i: 'star' }] },
  explain: {
    lines: [['月亮自己不會發光，是太陽把它照亮的。', '太陽照亮月亮'], ['月亮繞著地球轉，我們看到它亮亮的地方，有時候多，有時候少。', '繞著地球轉'], ['所以月亮看起來一下圓圓的，一下彎彎的，大約一個月變一輪。', '一個月變一輪']],
    fact: '月相變化的週期約 29.5 天。月球永遠有一半被太陽照亮，月相是我們從地球看到的受光面比例。',
    draw(g, { t, i }) {
      if (i === 0) {
        sunRays(g, 70, 120, 250, 120, t, { n: 5, spread: 22 }); Art.sun(g, 62, 120, 36, t);
        Art.moon(g, 300, 120, 54, { face: true, t }); shadeAway(g, 300, 120, 54, Math.PI, 0.6);
      } else if (i === 1) {
        const th = Math.PI - t * 0.9, mx = 170 + Math.cos(th) * 78, my = 122 + Math.sin(th) * 78, ph = angDiff(th, Math.PI);
        sunRays(g, 0, 122, 150, 122, t, { n: 5, spread: 30, from: 1 }); Art.sun(g, -8, 122, 36, t, { face: false });
        Art.dashRing(g, 170, 122, 78, 'rgba(255,255,255,.4)', 2); Art.earth(g, 170, 122, 26, t, { face: true, t, glow: false });
        Art.moon(g, mx, my, 15, { glow: false }); shadeAway(g, mx, my, 15, Math.PI, 0.72);
        Art.moonPhase(g, 330, 118, 44, (1 - Math.cos(ph)) / 2, Math.sin(ph) < 0);
      } else {
        const ks = [0.06, 0.3, 0.5, 0.78, 1, 0.78, 0.5, 0.3], hi = Math.floor(t * 1.6) % 8;
        for (let k = 0; k < 8; k++) { const x = 38 + k * 46.5, y = 120 + (k === hi ? -10 : 0); if (k === hi) Art.glow(g, x, y, 40, 'rgba(255,246,207,.6)'); Art.moonPhase(g, x, y, k === hi ? 21 : 17, ks[k], k < 4 || k === 4); }
        Art.arrow(g, 60, 190, 340, 190, '#ffe066', 5);
      }
    },
  },
});

/* ================= 3. 月球跳跳 ================= */
defineMission({
  id: 'moonjump', zone: 'earth', title: '月球跳跳', icon: 'moonjump',
  goal: '喵博士要在月球上跳起來抓星星！看好力量條，按下「跳」！',
  hint: '等力量條的指針跑到上面綠色的地方，再按「跳」。',
  win: '用一樣的力氣，在月球上可以跳得比地球高六倍！',
  setup(api) {
    const s = { mode: 'aim', p: 0, jt: 0, force: null, got: false };
    const L = () => { const { W, H } = api; return { gy: H * 0.82, ex: W * 0.24, mx: W * 0.76, cs: Math.min(H * 0.2, W * 0.22), top: H * 0.56, bx: W * 0.5, by0: H * 0.2, by1: H * 0.72, bw: Math.min(34, W * 0.06) }; };
    const thr = () => (api.assist ? 0.6 : 0.72);
    const meter = t => (s.force !== null ? s.force : 0.5 - 0.5 * Math.cos(t * (api.assist ? 1.5 : 2.6)));
    let btn;
    const jump = () => {
      if (s.mode !== 'aim') return;
      s.p = meter(api.t); s.mode = 'jump'; s.jt = 0; s.got = false; api.sfx.boing(); api.pointBtn(null); btn.enable(false);
    };
    btn = api.button('跳！', jump);
    api.say('等力量條跑到綠色的地方，按下「跳」！');
    const TE = 0.34, TM = TE * 6;   // 月球重力只有六分之一：飛在空中的時間長六倍，高度也高六倍
    return {
      retry() { s.mode = 'aim'; s.force = null; btn.enable(true); },
      draw(g, t, dt) {
        const l = L(), { W, H } = api, v = api.view;
        // 左邊：地球；右邊：月球
        g.save(); g.beginPath(); g.rect(v.x0, v.y0, W / 2 - v.x0, v.y1 - v.y0); g.clip();
        const sky = g.createLinearGradient(0, 0, 0, l.gy); sky.addColorStop(0, '#4aa8f0'); sky.addColorStop(1, '#bfe6ff'); g.fillStyle = sky; g.fillRect(v.x0, v.y0, W / 2 - v.x0, v.y1 - v.y0);
        Art.cloud(g, W * 0.12, H * 0.2, 60); Art.cloud(g, W * 0.36, H * 0.34, 44); Art.sun(g, W * 0.4, H * 0.12, H * 0.055, t, { face: false });
        Art.ellipse(g, W * 0.2, l.gy + H * 0.3, W * 0.5, H * 0.32, '#6fd36b', '#3fae4a', 4);
        g.restore();
        g.save(); g.beginPath(); g.rect(W / 2, v.y0, v.x1 - W / 2, v.y1 - v.y0); g.clip();
        Art.earth(g, W * 0.9, H * 0.14, H * 0.06, t * 0.3);
        Art.ellipse(g, W * 0.8, l.gy + H * 0.3, W * 0.5, H * 0.32, '#d9d4c2', '#a8a38f', 4);
        for (const [a, b, c] of [[0.62, 0.9, 0.05], [0.9, 0.95, 0.04], [0.74, 0.99, 0.03]]) Art.ellipse(g, W * a, H * b, W * c, W * c * 0.35, '#c4bfae', '#a8a38f', 2);
        g.restore();
        g.fillStyle = '#fff'; g.fillRect(W / 2 - 2, v.y0, 4, v.y1 - v.y0);
        Art.label(g, '地球', l.ex, H * 0.07, 18); Art.label(g, '月球', l.mx, H * 0.07, 18);
        // 跳
        let he = 0, hm = 0;
        if (s.mode === 'jump') {
          s.jt += dt;
          const ke = clamp(s.jt / (TE * 2), 0, 1), km = clamp(s.jt / (TM * 2), 0, 1);
          he = 4 * ke * (1 - ke) * s.p * l.top / 6; hm = 4 * km * (1 - km) * s.p * l.top;
          if (!s.got && s.p >= thr() && km >= 0.42) { s.got = true; api.sfx.twinkle(); api.burst(l.mx, l.gy - l.cs * 0.9 - l.top * thr(), { n: 18 }); }
          if (km >= 1) { s.mode = 'done'; if (s.got) api.success(); else api.fail('沒有抓到星星！', '力量太小了。等指針跑到綠色的地方再按「跳」。', { keep: true }); }
        }
        // 星星（在月球那邊高高的地方）
        const starY = l.gy - l.cs * 0.9 - l.top * thr();
        if (!s.got) { Art.glow(g, l.mx, starY, 34, 'rgba(255,224,102,.6)'); Art.star5(g, l.mx, starY, 20 + Math.sin(t * 4) * 2, '#ffd43b', Math.sin(t * 2) * 0.2, '#e3a400'); }
        Art.cat(g, l.ex, l.gy - l.cs * 0.42 - he, l.cs, { t, pose: he > 2 ? 'jump' : 'stand', mood: 'happy' });
        Art.cat(g, l.mx, l.gy - l.cs * 0.42 - hm, l.cs, { t, pose: hm > 2 ? 'jump' : 'stand', mood: s.got ? 'joy' : 'happy' });
        if (s.got) Art.star5(g, l.mx + l.cs * 0.3, l.gy - l.cs * 0.9 - hm, 16, '#ffd43b', 0, '#e3a400');
        // 力量條
        const p = s.mode === 'aim' ? meter(t) : s.p, bh = l.by1 - l.by0;
        Art.rr(g, l.bx - l.bw / 2 - 5, l.by0 - 5, l.bw + 10, bh + 10, 14); g.fillStyle = '#fff'; g.fill();
        Art.rr(g, l.bx - l.bw / 2, l.by0, l.bw, bh, 10); g.fillStyle = '#ffd6d6'; g.fill();
        g.save(); Art.rr(g, l.bx - l.bw / 2, l.by0, l.bw, bh, 10); g.clip(); g.fillStyle = '#69db7c'; g.fillRect(l.bx - l.bw / 2, l.by0, l.bw, bh * (1 - thr())); g.restore();
        const py = l.by1 - bh * p;
        g.fillStyle = '#3b2f6b'; g.beginPath(); g.moveTo(l.bx - l.bw / 2 - 16, py - 11); g.lineTo(l.bx - l.bw / 2 + 4, py); g.lineTo(l.bx - l.bw / 2 - 16, py + 11); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(l.bx + l.bw / 2 + 16, py - 11); g.lineTo(l.bx + l.bw / 2 - 4, py); g.lineTo(l.bx + l.bw / 2 + 16, py + 11); g.closePath(); g.fill();
        g.fillRect(l.bx - l.bw / 2, py - 2.5, l.bw, 5);
      },
      hint() { api.pointBtn(btn); },
      auto() { s.force = 0.92; jump(); },
    };
  },
  quiz: { q: '在月球上跳，會怎麼樣？', opts: [{ t: '跳得比在地球上高', i: 'jumphigh', ok: true }, { t: '完全跳不起來', i: 'nojump' }, { t: '跟在地球上一樣高', i: 'equal' }] },
  explain: {
    lines: [['地球會把我們往下拉，這個看不見的力量，叫做重力。', '重力'], ['月球比地球小很多，重力只有地球的六分之一。', '月球重力比較小'], ['所以在月球上輕輕一跳，就可以跳得比在地球上高六倍！', '高六倍']],
    fact: '月球表面重力約為地球的 1/6，所以同樣的起跳速度，在月球上能跳到約 6 倍高，停在空中的時間也約 6 倍長。',
    draw(g, { t, i }) {
      const j = Math.abs(Math.sin(t * 2.2));
      if (i === 0) {
        Art.earth(g, 200, 300, 150, t * 0.2, { glow: true }); Art.cat(g, 200, 118 - j * 14, 84, { t, pose: j > 0.1 ? 'jump' : 'stand' });
        Art.arrow(g, 290, 60, 290, 130, '#ff6b6b', 10); Art.arrow(g, 110, 60, 110, 130, '#ff6b6b', 10);
      } else if (i === 1) {
        Art.earth(g, 110, 150, 78, t * 0.3); Art.arrow(g, 110, 22, 110, 66, '#ff6b6b', 12);
        Art.moon(g, 300, 150, 40); Art.arrow(g, 300, 78, 300, 104, '#ff6b6b', 5);
      } else {
        const je = Math.abs(Math.sin(t * 3)), jm = Math.abs(Math.sin(t * 0.9));
        Art.ellipse(g, 100, 300, 150, 90, '#6fd36b', '#3fae4a', 3); Art.ellipse(g, 300, 300, 150, 90, '#d9d4c2', '#a8a38f', 3);
        Art.cat(g, 100, 178 - je * 20, 70, { t, pose: 'jump' }); Art.cat(g, 300, 178 - jm * 120, 70, { t, pose: 'jump', mood: 'joy' });
        g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(198, 20, 4, 200);
      }
    },
  },
});

/* ================= 4. 日食 ================= */
defineMission({
  id: 'eclipse', zone: 'earth', title: '日食', icon: 'eclipse',
  goal: '把月亮拖到太陽和地球的正中間，讓月亮遮住太陽！',
  hint: '把月亮拖到太陽和地球中間的那條線上，看小視窗裡的太陽整個被遮住，再按「好了」。',
  win: '月亮剛好擋在太陽前面，白天突然變暗了，這就是日食！',
  setup(api) {
    // 沿著「太陽 → 地球」的方向排：橫放時左到右，直放時上到下
    const P = (u, v) => (api.P ? [api.W * v, api.H * u] : [api.W * u, api.H * v]);
    const s = { v: 0.2, drag: false };
    const tol = () => (api.assist ? 0.05 : 0.028);
    const off = () => s.v - 0.5;
    const cover = () => clamp(1 - Math.abs(off()) / 0.11, 0, 1);
    let btn;
    const hint = () => {
      if (Math.abs(off()) < tol()) { api.pointOff(); api.pointBtn(btn); return; }
      api.pointBtn(null); api.pointDrag(() => { const a = P(0.58, s.v), b = P(0.58, 0.5); return [a[0], a[1], b[0], b[1]]; });
    };
    const check = () => {
      api.pointBtn(null);
      if (Math.abs(off()) < tol()) { s.v = 0.5; api.sfx.twinkle(); api.success(); }
      else api.fail('太陽沒有被遮住！', '月亮要剛好走到太陽和地球的正中間。', { keep: true });
    };
    btn = api.button('好了', check, { kind: 'go' });
    api.say('把月亮拖到太陽和地球的中間，讓月亮遮住太陽，再按「好了」。');
    return {
      draw(g, t) {
        const u = SS(api), [sx, sy] = P(0.1, 0.5), [ex, ey] = P(0.86, 0.5), [mx, my] = P(0.58, s.v), sr = u * 0.15, er = u * 0.1, mr = u * 0.05, c = cover();
        const d = Math.atan2(ey - sy, ex - sx);
        if (api.assist && !api.ended) { const [ax, ay] = P(0.58, 0.5); ring(g, ax, ay, mr * 1.5, t); }
        // 月亮移動的軌道
        const [t0x, t0y] = P(0.58, 0.12), [t1x, t1y] = P(0.58, 0.88);
        g.save(); g.setLineDash([6, 9]); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(t0x, t0y); g.lineTo(t1x, t1y); g.stroke(); g.restore();
        sunRays(g, sx, sy, ex - Math.cos(d) * er, ey - Math.sin(d) * er, t, { n: 5, spread: er * 0.5, from: 1.4 });
        Art.sun(g, sx, sy, sr, t);
        // 月亮的影子（往背對太陽的方向）
        const sdir = Math.atan2(my - sy, mx - sx), len = dist(mx, my, ex, ey) + er;
        g.save(); g.translate(mx, my); g.rotate(sdir); const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(5,5,30,.6)'); gr.addColorStop(1, 'rgba(5,5,30,.15)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, -mr); g.lineTo(len, -mr * 0.25); g.lineTo(len, mr * 0.25); g.lineTo(0, mr); g.closePath(); g.fill(); g.restore();
        Art.earth(g, ex, ey, er, t * 0.3, { face: true, t, mood: c > 0.9 ? 'wow' : 'happy' });
        if (c > 0.02) { g.save(); g.globalAlpha = c * 0.75; Art.circle(g, ex - Math.cos(d) * er * 0.62, ey - Math.sin(d) * er * 0.62, er * 0.3, 'rgba(5,5,30,.9)'); g.restore(); }
        Art.moon(g, mx, my, mr, { glow: false }); shadeAway(g, mx, my, mr, sdir + Math.PI, 0.7);
        if (!s.drag && !api.ended) ring(g, mx, my, mr * 1.5, t, 'rgba(255,255,255,.75)');
        // 小視窗：從地球抬頭看
        const [ix, iy] = P(0.32, 0.82), ir = u * 0.13;
        inset(g, ix, iy, ir * 2.5, ir * 2.2, rgbMix([127, 208, 255], [18, 22, 70], c * c), () => {
          if (c > 0.9) { Art.glow(g, ix, iy, ir * 1.25, 'rgba(255,255,255,.9)'); for (let k = 0; k < 5; k++) Art.sparkle(g, ix - ir + k * ir * 0.5, iy - ir * 0.8 + (k % 2) * ir * 1.5, 5, '#fff', 0.5 + 0.5 * Math.sin(t * 3 + k)); }
          Art.sun(g, ix, iy, ir * 0.5, t, { face: false, rays: c < 0.9 });
          Art.circle(g, ix + off() / 0.11 * ir * 1.0, iy, ir * 0.51, '#2a2f55', '#8f8fb8', 2);
        });
        Art.label(g, '從地球看太陽', ix, iy - ir * 1.1 - 18, 15);
      },
      down(x, y) { const [mx, my] = P(0.58, s.v); if (dist(x, y, mx, my) < 90 || Math.abs((api.P ? y - my : x - mx)) < 60) { s.drag = true; api.sfx.pick(); this.move(x, y); } },
      move(x, y) { if (!s.drag) return; s.v = clamp(api.P ? x / api.W : y / api.H, 0.12, 0.88); },
      up() { s.drag = false; if (Math.abs(off()) < (api.assist ? 0.09 : 0.02)) s.v = 0.5; if (api.assist) hint(); },
      hint,
      auto() { s.v = 0.5; check(); },
    };
  },
  quiz: { q: '日食的時候，是誰遮住了太陽？', opts: [{ t: '月亮', i: 'moon', ok: true }, { t: '烏雲', i: 'darkcloud' }, { t: '太陽自己睡著了', i: 'sunsleep' }] },
  explain: {
    lines: [['月亮繞著地球轉，有時候會剛好走到太陽和地球的中間。', '月亮走到中間'], ['月亮擋住了太陽光，影子落在地球上，白天就突然變暗了，這就是日食。', '日食'], ['記得喔，不可以直接用眼睛看太陽，眼睛會受傷！', '不可以直接看太陽']],
    fact: '日食發生在新月時，月球的影子掃過地表。觀察日食一定要用合格的日食眼鏡或投影的方法，不能直接用眼睛或一般太陽眼鏡看太陽。',
    draw(g, { t, i, lt }) {
      if (i < 2) {
        const k = i === 0 ? Ease.inOut(clamp(lt / 2.5, 0, 1)) : 1, my = lerp(40, 120, k);
        sunRays(g, 60, 120, 300, 120, t, { n: 5, spread: 16, from: 1.6 }); Art.sun(g, 56, 120, 40, t);
        if (k > 0.95) { g.fillStyle = 'rgba(5,5,30,.5)'; g.beginPath(); g.moveTo(200, 106); g.lineTo(330, 116); g.lineTo(330, 124); g.lineTo(200, 134); g.closePath(); g.fill(); }
        Art.earth(g, 338, 120, 34, t * 0.4, { face: true, t, mood: k > 0.95 ? 'wow' : 'happy' });
        Art.moon(g, 200, my, 15, { glow: false }); shadeAway(g, 200, my, 15, Math.PI, 0.7);
        if (i === 1) { Art.glow(g, 200, 196, 30, 'rgba(255,255,255,.8)'); Art.circle(g, 200, 196, 15, '#2a2f55', '#fff', 2); }
      } else {
        Art.sun(g, 120, 110, 50, t); Art.cat(g, 290, 130, 110, { t, pose: 'stand', mood: 'wow' });
        g.strokeStyle = '#ff6b6b'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, 60); g.lineTo(250, 150); g.moveTo(250, 60); g.lineTo(170, 150); g.stroke();
      }
    },
  },
});
