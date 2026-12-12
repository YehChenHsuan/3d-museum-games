/* 宇宙探索館 — 第三區：星星的世界（星星的顏色、星座連連看、太陽也是星星、流星） */
'use strict';

const STAR_COLS = [[255, 90, 60], [255, 154, 60], [255, 224, 102], [255, 255, 255], [143, 184, 255]];
const starColor = k => { k = clamp(k, 0, 1) * 4; const i = Math.min(3, Math.floor(k)); return rgbMix(STAR_COLS[i], STAR_COLS[i + 1], k - i); };
function drawStarBall(g, x, y, r, k, t, o = {}) {
  const c = starColor(k);
  Art.glow(g, x, y, r * 2.4, c, 0.75);
  g.save(); g.translate(x, y); g.rotate(t * 0.3); g.fillStyle = c; g.globalAlpha = 0.85;
  for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); const q = 1 + 0.1 * Math.sin(t * 4 + i * 2); g.beginPath(); g.moveTo(-r * 0.16, -r * 0.96); g.quadraticCurveTo(0, -r * (1.3 + 0.25 * k) * q, r * 0.16, -r * 0.96); g.closePath(); g.fill(); }
  g.restore();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.7, c); gr.addColorStop(1, c);
  Art.circle(g, x, y, r, gr, 'rgba(60,40,120,.35)', Math.max(2, r * 0.04));
  if (o.face !== false) Art.face(g, x, y, r, { t, mood: o.mood || 'happy' });
}

/* ================= 9. 星星的顏色 ================= */
defineMission({
  id: 'starcolor', zone: 'stars', title: '星星的顏色', icon: 'starheat',
  goal: '幫星星加熱，看它變顏色！先變成黃色，再變成最熱的顏色。',
  hint: '按住「加熱」不放，看右邊溫度計的指針。指針走進框框裡，就按「好了」。',
  win: '星星越熱，顏色就從紅色變成黃色、白色，最熱的是藍色！',
  setup(api) {
    const s = { temp: 0.06, step: 0, nudge: '' };
    const goal = () => { const g0 = s.step === 0 ? [0.4, 0.6] : [0.88, 1.01], pad = api.assist ? 0.06 : 0; return [g0[0] - pad, g0[1] + pad]; };
    const ok = () => { const [a, b] = goal(); return s.temp >= a && s.temp <= b; };
    let hot, cold, done;
    const nudge = () => {
      if (!api.assist || api.ended) return;
      const [a] = goal(), want = ok() ? 'done' : s.temp < a ? 'hot' : 'cold';
      if (want !== s.nudge) { s.nudge = want; api.pointBtn(want === 'done' ? done : want === 'hot' ? hot : cold); }
    };
    const check = () => {
      s.nudge = ''; api.pointBtn(null);
      const [a] = goal();
      if (s.step === 0) {
        if (ok()) { s.step = 1; api.sfx.twinkle(); api.say('黃色的星星，就像我們的太陽！再繼續加熱，把它變成最熱的顏色，然後按「好了」。'); }
        else api.fail(s.temp < a ? '星星還不夠熱，還沒變成黃色！' : '太熱了，已經不是黃色了！', '看溫度計，讓指針停在黃色的框框裡。', { keep: true });
      } else if (ok()) api.success();
      else api.fail('這還不是最熱的顏色！', '繼續按住「加熱」，讓指針跑到溫度計的最上面。', { keep: true });
    };
    hot = api.holdButton('加熱', () => api.sfx.tone(300, 0.2, 'sawtooth', 0.05, 0, 600));
    cold = api.holdButton('降溫', () => api.sfx.tone(600, 0.2, 'sine', 0.06, 0, 300), null, { kind: 'soft' });
    done = api.button('好了', check, { kind: 'go' });
    api.say('按住「加熱」，把紅色的星星變成黃色，再按「好了」。');
    return {
      draw(g, t, dt) {
        const { W, H } = api, u = SS(api), cx = W * 0.4, cy = H * (api.P ? 0.46 : 0.5), tx = W * (api.P ? 0.84 : 0.8), y0 = H * 0.16, y1 = H * 0.84, bw = Math.min(46, W * 0.08);
        if (!api.ended) { if (hot.held) s.temp += dt * 0.26; if (cold.held) s.temp -= dt * 0.26; s.temp = clamp(s.temp, 0.02, 1); nudge(); }
        drawStarBall(g, cx, cy, u * (0.13 + 0.06 * s.temp), s.temp, t, { mood: s.temp > 0.9 ? 'wow' : s.temp > 0.45 ? 'joy' : 'happy' });
        if (hot.held) for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; Art.sparkle(g, cx + Math.cos(a) * u * 0.28, cy + Math.sin(a) * u * 0.28, 9, '#fff', 0.8); }
        // 溫度計
        Art.rr(g, tx - bw / 2 - 6, y0 - 6, bw + 12, y1 - y0 + 12, 18); g.fillStyle = '#fff'; g.fill();
        const gr = g.createLinearGradient(0, y1, 0, y0); for (let i = 0; i <= 4; i++) gr.addColorStop(i / 4, `rgb(${STAR_COLS[i].join(',')})`);
        Art.rr(g, tx - bw / 2, y0, bw, y1 - y0, 13); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(60,40,120,.3)'; g.lineWidth = 2; g.stroke();
        const [a, b] = goal(), ya = y1 - (y1 - y0) * a, yb = y1 - (y1 - y0) * Math.min(1, b);
        g.save(); g.setLineDash([8, 6]); g.lineDashOffset = -t * 20; Art.rr(g, tx - bw / 2 - 11, yb - 3, bw + 22, ya - yb + 6, 12); g.strokeStyle = ok() ? '#69db7c' : '#ffe066'; g.lineWidth = 5; g.stroke(); g.restore();
        const py = y1 - (y1 - y0) * s.temp;
        g.fillStyle = '#3b2f6b'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(tx - bw / 2 - 30, py - 14); g.lineTo(tx - bw / 2 - 4, py); g.lineTo(tx - bw / 2 - 30, py + 14); g.closePath(); g.fill(); g.stroke();
        Art.text(g, '熱', tx, y0 - 24, 20, '#fff'); Art.text(g, '冷', tx, y1 + 26, 20, '#fff');
      },
      hint() { s.nudge = ''; nudge(); },
      auto() { s.temp = 0.5; check(); api.after(0.2, () => { s.temp = 0.96; check(); }); },
    };
  },
  quiz: { q: '哪一種顏色的星星最熱？', opts: [{ t: '藍色的星星', i: 'starBlue', ok: true }, { t: '紅色的星星', i: 'starRed' }, { t: '黃色的星星', i: 'starYellow' }] },
  explain: {
    lines: [['星星是一大團很熱很熱的氣體，自己會發光。', '自己會發光'], ['紅色的星星溫度比較低。黃色的星星比較熱，就像我們的太陽。', '紅色到黃色'], ['藍色的星星最熱！跟水龍頭不一樣，星星是越藍越熱喔。', '藍色最熱']],
    fact: '恆星的顏色反映表面溫度：紅色約 3,000°C、黃色（像太陽）約 5,500°C、藍色可以超過 10,000°C。',
    draw(g, { t, i }) {
      if (i === 0) drawStarBall(g, 200, 120, 56, 0.5, t, { mood: 'joy' });
      else {
        const xs = [80, 200, 320], ks = [0.02, 0.5, 1], hi = i === 1 ? [0, 1] : [2];
        xs.forEach((x, k) => { g.save(); g.globalAlpha = hi.includes(k) ? 1 : 0.35; drawStarBall(g, x, 116 + (hi.includes(k) ? Math.sin(t * 3 + k) * 5 : 0), hi.includes(k) ? 38 : 30, ks[k], t); g.restore(); });
        Art.arrow(g, 50, 206, 350, 206, '#ffe066', 5); Art.text(g, '冷', 30, 206, 18, '#fff'); Art.text(g, '熱', 372, 206, 18, '#fff');
        if (i === 2) Art.label(g, '最熱', 320, 40, 17, { bg: '#ffe066', color: '#6b4a00' });
      }
    },
  },
});

/* ================= 10. 星座連連看 ================= */
defineMission({
  id: 'constellation', zone: 'stars', title: '星座連連看', icon: 'dipper',
  goal: '把七顆星星連起來，變成北斗七星，再用它找出北極星！',
  hint: '先照著發亮的順序，一顆一顆點星星。連好以後，從勺子口的兩顆星星直直往前找，最遠的那顆就是北極星。',
  win: '找到北極星了！它永遠在北方，可以幫我們認方向。',
  setup(api) {
    const D = [[0.06, 1.12], [0.22, 1.0], [0.36, 0.98], [0.5, 1.0], [0.54, 1.18], [0.74, 1.2], [0.76, 1.0]];   // 勺子的柄 → 勺子口
    const C = [[0.86, 0.0], [0.3, 0.1], [0.52, 0.4], [0.08, 0.55], [1.0, 0.55], [0.6, -0.04]];                 // 第 0 顆是北極星
    const s = { n: 0, step: 0, miss: 0, bad: [], won: false };
    // 直放：照原樣；橫放：整個星空順時針轉 90 度（星座的形狀不變）
    const P = ([x, y]) => {
      const { W, H } = api;
      if (api.P) { const sc = Math.min(W * 0.84 / 1.05, H * 0.84 / 1.36); return [W / 2 + (x - 0.53) * sc, H / 2 + (y - 0.6) * sc]; }
      const sc = Math.min(W * 0.84 / 1.36, H * 0.8 / 1.05); return [W / 2 + (0.6 - y) * sc, H / 2 + (x - 0.5) * sc];
    };
    const hint = () => {
      if (s.step === 0) api.point(() => P(D[s.n]));
      else api.point(() => P(C[0]));
    };
    const tapD = i => {
      if (s.step !== 0 || i !== s.n) { api.sfx.blip(); return; }
      s.n++; api.sfx.tone(523 + i * 70, 0.25, 'triangle', 0.15); const [x, y] = P(D[i]); api.burst(x, y, { n: 8, size: 0.7 });
      if (s.n >= 7) { s.step = 1; api.sfx.twinkle(); api.say('北斗七星連好了，像一支大勺子！順著勺子口那兩顆星星往前找，點出北極星！'); }
      if (api.assist) hint();
    };
    const tapC = i => {
      if (s.step !== 1 || s.won || s.bad.includes(i)) return;
      if (i === 0) { s.won = true; api.pointOff(); api.sfx.twinkle(); const [x, y] = P(C[0]); api.burst(x, y, { n: 22 }); api.after(0.8, () => api.success()); }
      else { s.bad.push(i); s.miss++; api.sfx.wrong(); if (s.miss >= 2) api.fail('這顆不是北極星喔！', '從勺子口的兩顆星星，直直往前走大約五倍遠，那一顆才是北極星。', { keep: true }); }
    };
    api.say('照著發亮的順序，一顆一顆點星星，把它們連起來！');
    return {
      retry() { s.miss = 0; s.bad = []; },
      draw(g, t) {
        // 其他星星
        C.forEach((c, i) => {
          const [x, y] = P(c), bad = s.bad.includes(i);
          g.save(); g.globalAlpha = bad ? 0.3 : 1;
          if (i === 0 && s.won) { Art.glow(g, x, y, 60, 'rgba(255,240,170,.9)'); Art.star5(g, x, y, 24, '#ffe066', Math.sin(t * 2) * 0.15, '#e3a400'); }
          else { Art.glow(g, x, y, 22, 'rgba(255,255,255,.5)'); Art.sparkle(g, x, y, 13 + Math.sin(t * 3 + i) * 2, '#fff'); if (s.step === 1 && !bad) ring(g, x, y, 22, t, 'rgba(255,255,255,.55)'); }
          g.restore();
        });
        if (s.won) { const [x, y] = P(C[0]); Art.label(g, '北極星', x, y + 40, 17, { bg: '#ffe066', color: '#6b4a00' }); }
        // 連線
        g.save(); g.strokeStyle = '#bcd7ff'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
        for (let i = 0; i < s.n; i++) { const [x, y] = P(D[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
        if (s.n >= 7) { const [x, y] = P(D[3]); g.lineTo(x, y); }
        g.stroke(); g.restore();
        // 往北極星的箭頭
        if (s.step === 1) {
          const [ax, ay] = P(D[5]), [bx, by] = P(D[6]), [px, py] = P(C[0]), k = (api.assist || s.won) ? 0.9 : 0.32;
          g.save(); g.globalAlpha = 0.9; g.setLineDash([9, 9]); g.lineDashOffset = -t * 30; Art.arrow(g, lerp(ax, bx, 0.3), lerp(ay, by, 0.3), lerp(bx, px, k), lerp(by, py, k), '#ffe066', 5); g.restore();
        }
        D.forEach((d, i) => {
          const [x, y] = P(d), lit = i < s.n, next = i === s.n && s.step === 0;
          if (next) { Art.glow(g, x, y, 34 + Math.sin(t * 5) * 6, 'rgba(255,224,102,.8)'); ring(g, x, y, 24, t); }
          Art.glow(g, x, y, lit ? 26 : 16, lit ? 'rgba(255,240,170,.8)' : 'rgba(255,255,255,.4)');
          Art.star5(g, x, y, lit ? 15 : 10, lit ? '#ffe066' : '#dfe6ff', 0, lit ? '#e3a400' : null);
        });
        if (s.n >= 7) { const [x, y] = P([0.3, 1.26]); Art.label(g, '北斗七星', x, y + (api.P ? 6 : 0), 16); }
      },
      down(x, y) {
        if (s.step === 0) { let b = -1, bd = 1e9; D.forEach((d, i) => { const [px, py] = P(d), q = dist(x, y, px, py); if (q < bd) { bd = q; b = i; } }); if (bd < 46) tapD(b); }
        else { let b = -1, bd = 1e9; C.forEach((c, i) => { const [px, py] = P(c), q = dist(x, y, px, py); if (q < bd) { bd = q; b = i; } }); if (bd < 48) tapC(b); }
      },
      hint,
      auto() { for (let i = 0; i < 7; i++) tapD(i); tapC(0); },
    };
  },
  quiz: { q: '找到北極星，就知道哪一邊是什麼方向？', opts: [{ t: '北方', i: 'compassN', ok: true }, { t: '南方', i: 'compassS' }, { t: '下面', i: 'arrowDown' }] },
  explain: {
    lines: [['很久以前的人，把天上的星星連起來，想像成各種圖案，這就是星座。', '星座'], ['北斗七星像一支大勺子。順著勺子口的兩顆星星往前找，就會找到北極星。', '北斗七星'], ['北極星永遠在北方。迷路的時候，可以靠它找方向。', '北極星在北方']],
    fact: '北斗七星是大熊座的一部分。把勺口兩顆星的連線延長約 5 倍，就能找到北極星。北極星幾乎正對地球自轉軸的北端，所以整晚的位置幾乎不動。',
    draw(g, { t, i, lt }) {
      const P = ([x, y]) => [70 + (1.25 - y) * 215, 36 + x * 190], D = [[0.06, 1.12], [0.22, 1.0], [0.36, 0.98], [0.5, 1.0], [0.54, 1.18], [0.74, 1.2], [0.76, 1.0]], pol = P([0.86, 0]);
      const n = i === 0 ? Math.min(8, Math.floor(lt * 3)) : 8;
      g.save(); g.strokeStyle = '#bcd7ff'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath();
      for (let k = 0; k < Math.min(n, 7); k++) { const [x, y] = P(D[k]); k ? g.lineTo(x, y) : g.moveTo(x, y); }
      if (n >= 8) { const [x, y] = P(D[3]); g.lineTo(x, y); } g.stroke(); g.restore();
      D.forEach(d => { const [x, y] = P(d); Art.glow(g, x, y, 16, 'rgba(255,240,170,.7)'); Art.star5(g, x, y, 9, '#ffe066'); });
      Art.sparkle(g, pol[0], pol[1], 12, '#fff');
      if (i >= 1) {
        const a = P(D[5]), b = P(D[6]), k = i === 1 ? clamp(lt / 2, 0, 0.9) : 0.9;
        g.save(); g.setLineDash([7, 7]); g.lineDashOffset = -t * 30; Art.arrow(g, a[0], a[1], lerp(b[0], pol[0], k), lerp(b[1], pol[1], k), '#ffe066', 4); g.restore();
        if (k >= 0.9) { Art.glow(g, pol[0], pol[1], 34, 'rgba(255,240,170,.9)'); Art.star5(g, pol[0], pol[1], 14, '#ffe066', 0, '#e3a400'); }
      }
      if (i === 2) { Art.label(g, '北', pol[0], pol[1] - 34, 20, { bg: '#ff6b6b', color: '#fff' }); g.save(); g.translate(8, 150); Art.icon(g, 'compassN', 80, t); g.restore(); }
    },
  },
});

/* ================= 11. 太陽也是星星 ================= */
defineMission({
  id: 'sunstar', zone: 'stars', title: '太陽也是星星', icon: 'starNear',
  goal: '坐火箭離開太陽，越飛越遠！飛到太陽看起來像一顆小星星為止。',
  hint: '一直按住「往前飛」不要放，等太陽變成一個小亮點，再按「好了」。',
  win: '飛得好遠！太陽看起來，就跟其他星星一樣，只是一個小亮點。',
  setup(api) {
    const s = { d: 0, nudge: '', told: false }, R = seeded(77), far = Array.from({ length: 16 }, () => ({ x: R(), y: R(), r: 4 + R() * 5, p: R() * 6 }));
    let fly, done;
    const nudge = () => { if (!api.assist || api.ended) return; const want = s.d >= 0.9 ? 'done' : 'fly'; if (want !== s.nudge) { s.nudge = want; api.pointBtn(want === 'done' ? done : fly); } };
    const check = () => {
      s.nudge = ''; api.pointBtn(null);
      if (s.d >= 0.9) api.success();
      else api.fail('太陽看起來還很大！', '再飛遠一點，一直飛到太陽變成一個小亮點。', { keep: true });
    };
    fly = api.holdButton('往前飛', () => api.sfx.whoosh());
    done = api.button('好了', check, { kind: 'go' });
    api.say('按住「往前飛」，坐火箭離開太陽。飛到太陽變成小星星，再按「好了」。');
    return {
      draw(g, t, dt) {
        const { W, H } = api, u = SS(api), cx = W / 2, cy = H * 0.42, v = api.view;
        if (!api.ended && fly.held) { s.d = Math.min(1, s.d + dt * (api.assist ? 0.3 : 0.24)); if (Math.random() < dt * 4) api.sfx.tone(180 + s.d * 200, 0.12, 'sawtooth', 0.03); }
        if (s.d >= 0.9 && !s.told && !api.ended) { s.told = true; api.sfx.star(); api.say('太陽變成一個小亮點了！按「好了」。'); api.pointBtn(done); }
        nudge();
        // 遠方的星星：飛得越遠，看得越清楚
        const al = clamp(0.2 + s.d * 0.9, 0, 1);
        for (const f of far) { const x = v.x0 + f.x * (v.x1 - v.x0), y = v.y0 + f.y * (H * 0.72 - v.y0); if (dist(x, y, cx, cy) > u * 0.09) Art.sparkle(g, x, y, f.r * (0.8 + 0.2 * Math.sin(t * 3 + f.p)), '#fff', al); }
        // 飛行時往外衝的線
        if (fly.held && !api.ended) { g.save(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i * 0.449 + 0.3, r0 = u * (0.2 + ((t * 0.9 + i * 0.37) % 1) * 0.5); g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (r0 + 26), cy + Math.sin(a) * (r0 + 26)); g.stroke(); } g.restore(); }
        const r = u * 0.24 * Math.pow(1 - Math.min(s.d, 1) * 0.97, 1.6);   // 飛到九成遠，太陽才會小到變成一個亮點
        if (r > 7) Art.sun(g, cx, cy, r, t, { face: r > 22 });
        else { Art.glow(g, cx, cy, 16, 'rgba(255,240,170,.8)'); Art.sparkle(g, cx, cy, 7 + Math.sin(t * 3) * 1.5, '#fff6cf'); }
        if (s.d >= 0.9) ring(g, cx, cy, 24, t, '#ffe066');
        Art.label(g, '從火箭上回頭看太陽', cx, H * 0.07, 16);
        // 下面：飛了多遠
        const x0 = W * 0.12, x1 = W * 0.88, by = H * 0.87, rx = lerp(x0, x1, s.d);
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, by); g.lineTo(x1, by); g.stroke();
        g.strokeStyle = '#ffe066'; g.beginPath(); g.moveTo(x0, by); g.lineTo(rx, by); g.stroke();
        Art.sun(g, x0, by, 13, t, { face: false }); Art.sparkle(g, x1, by, 11, '#fff');
        Art.text(g, '太陽', x0, by + 28, 14, '#fff'); Art.text(g, '很遠很遠', x1, by + 28, 14, '#fff', { align: 'right' });
        Art.rocket(g, rx, by - 4, 46, Math.PI / 2, fly.held ? 0.8 : 0, t);
      },
      hint() { s.nudge = ''; nudge(); },
      auto() { s.d = 1; check(); },
    };
  },
  quiz: { q: '太陽是什麼？', opts: [{ t: '一顆星星', i: 'star', ok: true }, { t: '一顆行星', i: 'earth' }, { t: '一盞大燈泡', i: 'bulb' }] },
  explain: {
    lines: [['太陽是一顆自己會發光的星星，而且是離我們最近的一顆。', '太陽是星星'], ['因為太陽離我們很近，所以看起來又大又亮。', '很近，所以又大又亮'], ['晚上的星星，其實也是很遠很遠的太陽，所以看起來只有一個小亮點。', '很遠，所以小小的']],
    fact: '太陽是一顆恆星，距離地球約 1 億 5 千萬公里，陽光大約 8 分鐘到達地球。離太陽最近的其他恆星，光要走 4 年多才會到。',
    draw(g, { t, i, lt }) {
      if (i === 0) { Art.sun(g, 200, 120, 60, t); Art.sparkle(g, 60, 50, 9, '#fff'); Art.sparkle(g, 340, 190, 8, '#fff'); Art.sparkle(g, 330, 44, 6, '#ffe8a3'); }
      else if (i === 1) { Art.sun(g, 110, 110, 52, t); Art.earth(g, 320, 150, 26, t, { face: true, t }); sunRays(g, 150, 118, 290, 146, t, { n: 3, spread: 12, from: 1 }); }
      else {
        const k = Ease.inOut(clamp(lt / 4, 0, 1)), r = 52 / (1 + k * 30);
        for (let q = 0; q < 9; q++) Art.sparkle(g, 40 + (q * 97) % 340, 30 + (q * 53) % 180, 6 + (q % 3) * 2, '#fff', 0.3 + 0.7 * k);
        if (r > 6) Art.sun(g, 200, 120, r, t, { face: r > 20 }); else Art.sparkle(g, 200, 120, 8, '#fff6cf');
        if (k >= 1) ring(g, 200, 120, 20, t);
      }
    },
  },
});

/* ================= 12. 流星 ================= */
defineMission({
  id: 'meteor', zone: 'stars', title: '流星', icon: 'meteor',
  goal: '太空裡有好多石頭。點小石頭，讓它衝進地球的空氣裡，變成流星！做出三顆流星。',
  hint: '點小顆的石頭。大石頭燒不完，會掉到地上。',
  win: '流星就是小石頭衝進空氣裡，燒起來發出的光！',
  setup(api) {
    const R = seeded(31);
    const mk = (i, big) => ({ i, big, fx: 0.08 + 0.84 * ((i + 0.5) / 7), fy: 0.1 + R() * 0.2, r: big ? 24 : 9 + R() * 3, st: 'float', x: 0, y: 0, k: 1, heat: 0, ph: R() * 6 });
    const order = shuffle([0, 1, 2, 3, 4, 5, 6]);
    const s = { rocks: order.map((slot, n) => mk(slot, n >= 5)), n: 0, craters: [] };
    const L = () => { const { W, H } = api; return { atm: H * 0.44, gy: H * 0.84 }; };
    const rpos = (r, t) => (r.st === 'float' ? [api.W * r.fx + Math.sin(t * 0.6 + r.ph) * 10, api.H * r.fy + Math.cos(t * 0.8 + r.ph) * 6] : [r.x, r.y]);
    const tap = r => {
      if (r.st !== 'float') return;
      const [x, y] = rpos(r, api.t); r.st = 'fall'; r.x = x; r.y = y; api.sfx.pick(); api.pointOff();
    };
    const hint = () => { const r = s.rocks.find(q => !q.big && q.st === 'float'); if (r) api.point(() => rpos(r, api.t)); };
    api.say('點小石頭，讓它掉進地球的空氣裡，變成流星！');
    return {
      retry() { for (const r of s.rocks) if (r.big && r.st !== 'float') { r.st = 'float'; r.k = 1; r.heat = 0; } },
      draw(g, t, dt) {
        const { W, H } = api, l = L(), v = api.view, Rg = Math.max(W, H) * 1.7, gcy = l.gy + Rg;
        // 大氣層
        const gr = g.createRadialGradient(W / 2, gcy, Rg, W / 2, gcy, Rg + (l.gy - l.atm) * 1.15);
        gr.addColorStop(0, 'rgba(120,200,255,.75)'); gr.addColorStop(0.7, 'rgba(110,170,255,.3)'); gr.addColorStop(1, 'rgba(110,170,255,0)');
        g.fillStyle = gr; g.fillRect(v.x0, l.atm - 40, v.x1 - v.x0, v.y1 - l.atm + 40);
        Art.label(g, '空氣（大氣層）', W * 0.5, l.atm + 26, 15, { bg: 'rgba(255,255,255,.85)' });
        for (const r of s.rocks) {
          if (r.st === 'gone') continue;
          if (r.st === 'fall') {
            r.x -= dt * 70; r.y += dt * 250;
            if (r.y > l.atm) {
              if (r.heat === 0) api.sfx.whoosh();
              r.heat = Math.min(1, r.heat + dt * 3);
              r.k = r.big ? Math.max(0.55, 1 - (r.y - l.atm) / (l.gy - l.atm) * 0.45) : Math.max(0, 1 - (r.y - l.atm) / ((l.gy - l.atm) * 0.62));
            }
            if (!r.big && r.k <= 0) { r.st = 'gone'; s.n++; api.sfx.star(); api.burst(r.x, r.y, { n: 12, colors: ['#fff', '#ffe066', '#ffb02e'] }); if (s.n >= 3) api.after(0.7, () => api.success()); else if (api.assist) hint(); continue; }
            if (r.big && r.y >= l.gy - 6) { r.st = 'gone'; s.craters.push(r.x); api.sfx.boom(); api.shake(10, 0.5); api.burst(r.x, l.gy, { n: 22, colors: ['#c9b8a0', '#fff', '#ffb02e'], gravity: 300 }); api.fail('大石頭沒有燒完，掉到地上變成隕石了！', '流星是小小的石頭。點小顆的石頭試試看。', { keep: true, delay: 900 }); continue; }
          }
          const [x, y] = rpos(r, t), rr = r.r * r.k;
          if (r.heat > 0) {
            g.save(); g.translate(x, y); g.rotate(Math.atan2(-250, 70)); const len = (r.big ? 150 : 110) * r.heat, tg = g.createLinearGradient(0, 0, len, 0);
            tg.addColorStop(0, 'rgba(255,240,170,.95)'); tg.addColorStop(0.4, 'rgba(255,170,60,.6)'); tg.addColorStop(1, 'rgba(255,120,60,0)');
            g.fillStyle = tg; g.beginPath(); g.moveTo(0, -rr * 1.1); g.lineTo(len, 0); g.lineTo(0, rr * 1.1); g.closePath(); g.fill(); g.restore();
            Art.glow(g, x, y, rr * 3 + 10, 'rgba(255,220,120,.9)');
          }
          if (r.st === 'float') { if (api.assist && !r.big) Art.glow(g, x, y, 30, 'rgba(255,224,102,.7)'); ring(g, x, y, r.r + 10, t, 'rgba(255,255,255,.5)'); }
          Art.rock(g, x, y, Math.max(2, rr), r.i + 2, r.heat > 0.5 ? '#ffd9a0' : '#9a8f86', r.heat > 0.5 ? '#e8590c' : '#6e645d');
        }
        // 地面
        Art.circle(g, W / 2, gcy, Rg, '#2f9e63', '#237a4b', 5);
        for (const cx of s.craters) { Art.ellipse(g, cx, l.gy + 8, 34, 10, '#5b4636', '#3d2f24', 3); Art.rock(g, cx, l.gy + 2, 13, 4, '#7d6f66', '#4a403a'); }
        Art.cat(g, W * 0.78, l.gy - 24, 64, { t, pose: s.n > 0 ? 'wave' : 'stand', mood: s.n > 0 ? 'joy' : 'happy' });
        drawHouse(g, W * 0.2, l.gy + 6, 34, -0.04, true);
        for (let i = 0; i < 3; i++) Art.star5(g, W / 2 - 34 + i * 34, H * 0.05, 13, i < s.n ? '#ffd43b' : 'rgba(255,255,255,.25)', 0, i < s.n ? '#e3a400' : null);
      },
      down(x, y) {
        let best = null, bd = 1e9;
        for (const r of s.rocks) { if (r.st !== 'float') continue; const [px, py] = rpos(r, api.t), d = dist(x, y, px, py) - r.r; if (d < bd) { bd = d; best = r; } }
        if (best && bd < 34) tap(best);
      },
      hint,
      auto() { s.rocks.filter(r => !r.big).slice(0, 3).forEach(tap); },
    };
  },
  quiz: { q: '流星是什麼？', opts: [{ t: '燒起來的小石頭', i: 'meteor', ok: true }, { t: '從天上掉下來的星星', i: 'fallstar' }, { t: '飛得很快的飛機', i: 'plane' }] },
  explain: {
    lines: [['太空裡有很多小石頭和灰塵。', '太空小石頭'], ['小石頭用很快的速度衝進地球的空氣裡，被空氣擠得又熱又燙，燒起來發光，這就是流星。', '燒起來發光'], ['流星不是星星掉下來喔。如果石頭太大沒有燒完，掉到地上，就叫做隕石。', '掉到地上是隕石']],
    fact: '流星體高速衝進大氣層時，前方的空氣被急速壓縮而變得非常熱，讓它燒起來發光，這就是流星；沒有燒完、落到地面的叫做隕石。',
    draw(g, { t, i, lt }) {
      if (i === 0) { for (let k = 0; k < 6; k++) Art.rock(g, 50 + k * 60 + Math.sin(t + k) * 6, 70 + (k % 3) * 50 + Math.cos(t * 0.8 + k) * 5, 8 + (k % 3) * 4, k + 1); return; }
      const gr = g.createLinearGradient(0, 90, 0, 240); gr.addColorStop(0, 'rgba(120,200,255,0)'); gr.addColorStop(1, 'rgba(120,200,255,.7)'); g.fillStyle = gr; g.fillRect(0, 90, 400, 150);
      Art.ellipse(g, 200, 330, 380, 120, '#2f9e63', '#237a4b', 4);
      const k = (lt % 2.4) / 1.6, x = 330 - k * 150, y = 20 + k * 190;
      if (i === 1) {
        if (k < 1) { const heat = clamp((y - 90) / 60, 0, 1), rr = 9 * clamp(1 - (y - 90) / 110, 0, 1);
          if (heat > 0) { g.save(); g.translate(x, y); g.rotate(Math.atan2(-190, 150)); const tg = g.createLinearGradient(0, 0, 100 * heat, 0); tg.addColorStop(0, 'rgba(255,240,170,.95)'); tg.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = tg; g.beginPath(); g.moveTo(0, -8); g.lineTo(100 * heat, 0); g.lineTo(0, 8); g.closePath(); g.fill(); g.restore(); Art.glow(g, x, y, 26, 'rgba(255,220,120,.9)'); }
          if (rr > 1) Art.rock(g, x, y, rr, 3); }
        Art.cat(g, 80, 196, 60, { t, pose: 'wave', mood: 'joy' });
      } else {
        const kk = Math.min(1, lt / 1.4), bx = 300 - kk * 100, by = 20 + kk * 196;
        if (kk < 1) { Art.glow(g, bx, by, 44, 'rgba(255,220,120,.9)'); Art.rock(g, bx, by, 20 - kk * 8, 2, '#ffd9a0', '#e8590c'); }
        else { Art.ellipse(g, 200, 222, 40, 11, '#5b4636', '#3d2f24', 3); Art.rock(g, 200, 214, 13, 4, '#7d6f66', '#4a403a'); Art.label(g, '隕石', 200, 180, 17, { bg: '#ffe066', color: '#6b4a00' }); }
      }
    },
  },
});
