/* 宇宙探索館 — 第二區：太陽系（行星排排站、行星賽跑、行星比大小、彗星的尾巴） */
'use strict';

/* ================= 5. 行星排排站 ================= */
defineMission({
  id: 'planetorder', zone: 'solar', title: '行星排排站', icon: 'order',
  goal: '八顆行星要排隊！從離太陽最近的開始，一顆一顆點，把它們送回位子上。',
  hint: '跟著小手指，一顆一顆點：水星、金星、地球、火星、木星、土星、天王星、海王星。',
  win: '排好了！水星、金星、地球、火星、木星、土星、天王星、海王星。',
  setup(api) {
    const N = Art.ORDER, RAD = { mercury: 13, venus: 18, earth: 19, mars: 15, jupiter: 32, saturn: 25, uranus: 22, neptune: 21 };
    const pool = shuffle(N.map((_, i) => i));        // pool[j] = 第 j 個位置放哪一顆
    const s = { next: 0, miss: 0, items: N.map((n, i) => ({ n, i, placed: false, k: 0, shake: 0, j: pool.indexOf(i) })) };
    const sc = () => (api.P ? Math.min(1, api.H / 760) * 0.92 : Math.min(1, api.W / 860));
    const sun = () => (api.P ? [api.W * 0.27, api.H * 0.02, api.W * 0.1] : [api.W * 0.03, api.H * 0.36, api.H * 0.14]);
    const slot = i => (api.P ? [api.W * 0.27, api.H * (0.2 + 0.74 * i / 7)] : [api.W * (0.2 + 0.75 * i / 7), api.H * 0.36]);
    const home = j => (api.P ? [api.W * (0.62 + 0.24 * (j % 2)), api.H * (0.26 + 0.19 * Math.floor(j / 2))] : [api.W * (0.09 + 0.82 * (j + 0.5) / 8), api.H * (0.78 + (j % 2 ? 0.06 : -0.05))]);
    const pos = it => { const a = home(it.j), b = slot(it.i), k = Ease.inOut(it.k); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
    const hint = () => { const it = s.items[s.next]; if (it) api.point(() => pos(it)); };
    const tap = it => {
      if (it.placed) return;
      if (it.i === s.next) {
        it.placed = true; s.next++; api.sfx.pick(); api.sfx.tone(392 + it.i * 60, 0.2, 'triangle', 0.14, 0.05);
        if (s.next >= N.length) { api.pointOff(); api.after(0.9, () => api.success()); }
        else if (api.assist) hint();
      } else {
        it.shake = 0.5; s.miss++; api.sfx.wrong();
        if (s.miss >= 3) api.fail('順序不對喔！', '按「提示」，跟著小手指，從離太陽最近的開始點。');
      }
    };
    api.say('從離太陽最近的行星開始，一顆一顆點！第一顆是小小的水星。');
    return {
      draw(g, t, dt) {
        const [sx, sy, sr] = sun(), k = sc();
        for (let i = 0; i < 8; i++) { const [x, y] = slot(i); g.save(); g.beginPath(); g.rect(api.view.x0, api.view.y0, api.view.x1 - api.view.x0, api.view.y1 - api.view.y0); g.clip(); Art.dashRing(g, sx, sy, dist(sx, sy, x, y), 'rgba(255,255,255,.2)', 2); g.restore(); if (i >= s.next) Art.circle(g, x, y, 9 * k + 3, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.5)', 2); }
        Art.sun(g, sx, sy, sr, t);
        for (const it of s.items) {
          if (it.placed && it.k < 1) it.k = Math.min(1, it.k + dt * 1.6);
          if (it.shake > 0) it.shake -= dt;
          const [x, y] = pos(it), r = RAD[it.n] * k * (it.placed ? 1 : 1.12), sh = it.shake > 0 ? Math.sin(it.shake * 50) * 6 : 0, bob = it.placed ? 0 : Math.sin(t * 1.6 + it.i) * 4;
          if (api.assist && it.i === s.next && !api.ended) Art.glow(g, x, y, r * 2.4, 'rgba(255,224,102,.7)');
          Art.planet(g, it.n, x + sh, y + bob, r, t, { face: r > 15, mood: it.shake > 0 ? 'dizzy' : 'happy' });
          if (it.k >= 1) Art.text(g, Art.PLANETS[it.n].zh, api.P ? x + 34 * k + 14 : x, y + (api.P ? 0 : RAD.jupiter * k + 26), 15, '#fff', { align: api.P ? 'left' : 'center', stroke: 'rgba(10,5,50,.6)' });
        }
      },
      down(x, y) {
        let best = null, bd = 1e9;
        for (const it of s.items) { if (it.placed) continue; const [px, py] = pos(it), d = dist(x, y, px, py); if (d < bd) { bd = d; best = it; } }
        if (best && bd < Math.max(46, RAD[best.n] * sc() * 1.8)) tap(best);
      },
      hint,
      auto() { for (let i = 0; i < 8; i++) tap(s.items[i]); },
    };
  },
  quiz: { q: '哪一顆行星離太陽最近？', opts: [{ t: '水星', i: 'mercury', ok: true }, { t: '地球', i: 'earth' }, { t: '木星', i: 'jupiter' }] },
  explain: {
    lines: [['太陽系有八顆行星，全部繞著太陽轉。', '八顆行星'], ['離太陽最近的是水星，再來是金星、地球和火星。', '水、金、地、火'], ['外面還有木星、土星、天王星和海王星。海王星離太陽最遠。', '木、土、天王、海王']],
    fact: '行星由近到遠：水星、金星、地球、火星、木星、土星、天王星、海王星。冥王星在 2006 年被重新分類為矮行星。畫面中的大小和距離是示意，不是真實比例。',
    draw(g, { t, i }) {
      const R = [9, 11, 12, 10, 20, 16, 13, 13];
      Art.sun(g, 6, 120, 44, t, { face: false });
      Art.ORDER.forEach((n, k) => {
        const x = 78 + k * 43, on = i === 0 || (i === 1 ? k < 4 : k >= 4), y = 120 + Math.sin(t * 2 + k) * (on ? 6 : 0);
        g.save(); g.globalAlpha = on ? 1 : 0.3; Art.planet(g, n, x, y, R[k], t, { face: false });
        if (on && i > 0) Art.text(g, Art.PLANETS[n].zh.replace('星', ''), x, 176, 15, '#fff'); g.restore();
      });
      if (i === 0) Art.arcArrow(g, 6, 120, 200, -0.5, 0.5, 'rgba(255,224,102,.8)', 5);
    },
  },
});

/* ================= 6. 行星賽跑 ================= */
defineMission({
  id: 'orbitrace', zone: 'solar', title: '行星賽跑', icon: 'race',
  goal: '水星、地球、火星要比賽繞太陽跑一圈。猜猜看誰最快？點它！',
  hint: '離太陽最近的那一顆，要跑的路最短。點最裡面那顆小小的水星。',
  win: '水星最快！離太陽越近，繞一圈越快。',
  setup(api) {
    const RUN = [{ n: 'mercury', days: 88, r: 0.36, pr: 0.062 }, { n: 'earth', days: 365, r: 0.66, pr: 0.085 }, { n: 'mars', days: 687, r: 0.95, pr: 0.07 }];
    const s = { mode: 'pick', pick: -1, rt: 0, done: false };
    const L = () => { const { W, H } = api; return { cx: W / 2, cy: H * 0.52, R: Math.min(W * 0.46, H * 0.44) }; };
    const LAP = 3.2;   // 水星跑一圈的秒數；其他行星照真實的天數比例變慢
    const ang = (p, rt) => -Math.PI / 2 - rt / (LAP * p.days / 88) * TAU;
    const pos = (p, rt) => { const l = L(), a = ang(p, rt); return [l.cx + Math.cos(a) * l.R * p.r, l.cy + Math.sin(a) * l.R * p.r]; };
    const pick = i => {
      if (s.mode !== 'pick') return;
      s.pick = i; s.mode = 'race'; s.rt = 0; api.pointOff(); api.sfx.whoosh();
      api.say(`你選了${Art.PLANETS[RUN[i].n].zh}。預備，開始！`);
    };
    api.say('猜猜看，誰繞太陽一圈最快？點一顆行星！');
    return {
      draw(g, t, dt) {
        const l = L();
        if (s.mode === 'race') {
          s.rt += dt;
          if (!s.done && s.rt >= LAP) {
            s.done = true; api.sfx.twinkle(); const [x, y] = pos(RUN[0], LAP); api.burst(x, y, { n: 18 });
            api.after(1.1, () => { if (s.pick === 0) api.success(); else api.fail('水星先跑完一圈了！', '離太陽越近的行星，要跑的路越短，也跑得越快。'); });
          }
        }
        const rt = s.mode === 'race' ? s.rt : 0;
        for (const p of RUN) Art.dashRing(g, l.cx, l.cy, l.R * p.r, 'rgba(255,255,255,.4)', 2.5);
        // 起跑線
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(l.cx, l.cy - l.R * 0.26); g.lineTo(l.cx, l.cy - l.R * 1.04); g.stroke(); g.setLineDash([]);
        Art.sun(g, l.cx, l.cy, l.R * 0.16, t);
        RUN.forEach((p, i) => {
          const a = ang(p, rt), [x, y] = pos(p, s.done && i === 0 ? LAP : rt), r = l.R * p.pr * 1.25;
          if (rt > 0) { g.save(); g.strokeStyle = Art.PLANETS[p.n].c; g.globalAlpha = 0.6; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(l.cx, l.cy, l.R * p.r, -Math.PI / 2, Math.max(a, -Math.PI / 2 - TAU), true); g.stroke(); g.restore(); }
          if (s.mode === 'pick') { if (api.assist && i === 0) Art.glow(g, x, y, r * 3, 'rgba(255,224,102,.75)'); ring(g, x, y, r + 9 + Math.sin(t * 4 + i) * 2, t, 'rgba(255,255,255,.8)'); }
          Art.planet(g, p.n, x, y, r, t, { face: true, mood: s.done ? (i === 0 ? 'joy' : 'wow') : 'happy' });
          if (s.pick === i) { g.fillStyle = '#ff6b8a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - r - 4); g.lineTo(x, y - r - 30); g.lineTo(x + 20, y - r - 23); g.lineTo(x, y - r - 16); g.closePath(); g.fill(); g.stroke(); }
          if (s.mode === 'pick') Art.label(g, Art.PLANETS[p.n].zh, x + r + 36, y, 15);
          if (s.done && i === 0) Art.label(g, '第一名', x, y - r - 46, 17, { bg: '#ffe066', color: '#6b4a00' });
        });
      },
      down(x, y) {
        if (s.mode !== 'pick') return;
        let b = -1, bd = 1e9; RUN.forEach((p, i) => { const [px, py] = pos(p, 0), d = dist(x, y, px, py); if (d < bd) { bd = d; b = i; } });
        if (bd < 60) pick(b);
      },
      hint() { if (s.mode === 'pick') api.point(() => pos(RUN[0], 0)); },
      auto() { pick(0); },
    };
  },
  quiz: { q: '地球繞太陽一圈，要多久？', opts: [{ t: '一年', i: 'calYear', ok: true }, { t: '一天', i: 'calDay' }, { t: '一個月', i: 'calMonth' }] },
  explain: {
    lines: [['離太陽越近的行星，要跑的路越短，也跑得越快。', '越近越快'], ['水星只要八十八天，就繞太陽一圈。', '水星 88 天'], ['地球繞太陽一圈要三百六十五天，就是一年。每過一年，你就長大一歲！', '地球一年']],
    fact: '公轉週期：水星約 88 天、地球約 365 天、火星約 687 天，最遠的海王星要約 165 年。',
    draw(g, { t, i }) {
      const cx = 200, cy = 120;
      for (const r of [42, 76, 106]) Art.dashRing(g, cx, cy, r, 'rgba(255,255,255,.35)', 2);
      Art.sun(g, cx, cy, 18, t, { face: false });
      const a1 = -t * 2.4, a2 = -t * 2.4 * 88 / 365, a3 = -t * 2.4 * 88 / 687;
      if (i === 1) Art.glow(g, cx + Math.cos(a1) * 42, cy + Math.sin(a1) * 42, 30, 'rgba(255,224,102,.8)');
      if (i === 2) Art.glow(g, cx + Math.cos(a2) * 76, cy + Math.sin(a2) * 76, 36, 'rgba(255,224,102,.8)');
      Art.planet(g, 'mercury', cx + Math.cos(a1) * 42, cy + Math.sin(a1) * 42, 9, t);
      Art.planet(g, 'earth', cx + Math.cos(a2) * 76, cy + Math.sin(a2) * 76, 13, t);
      Art.planet(g, 'mars', cx + Math.cos(a3) * 106, cy + Math.sin(a3) * 106, 11, t);
      if (i === 1) Art.label(g, '88 天', 346, 40, 17, { bg: '#ffe066', color: '#6b4a00' });
      if (i === 2) Art.label(g, '365 天 = 1 年', 326, 40, 16, { bg: '#ffe066', color: '#6b4a00' });
    },
  },
});

/* ================= 7. 行星比大小 ================= */
defineMission({
  id: 'planetsize', zone: 'solar', title: '行星比大小', icon: 'sizes',
  goal: '月球、地球、木星和太陽，誰小誰大？從最小的開始，一個一個點！',
  hint: '跟著小手指點：最小的是月球，再來是地球、木星，最大的是太陽。',
  win: '月球最小，再來是地球、木星，太陽最大！',
  setup(api) {
    const B = [{ n: 'moon', zh: '月球', r: 0.016 }, { n: 'earth', zh: '地球', r: 0.042 }, { n: 'jupiter', zh: '木星', r: 0.12 }, { n: 'sun', zh: '太陽', r: 0.34 }];
    const order = shuffle([0, 1, 2, 3]);
    const s = { next: 0, miss: 0, items: B.map((b, i) => ({ ...b, i, j: order.indexOf(i), placed: false, k: 0, shake: 0 })) };
    const home = j => (api.P ? [api.W * (0.28 + 0.44 * (j % 2)), api.H * (0.13 + 0.17 * Math.floor(j / 2))] : [api.W * (0.2 + 0.2 * j), api.H * 0.2]);
    const hr = () => SS(api) * 0.085;
    const line = i => { const u = SS(api), by = api.H * (api.P ? 0.74 : 0.7); return [[api.W * 0.08, by], [api.W * 0.2, by], [api.W * 0.42, by], [api.W * 0.5 + u * 0.56, by]][i]; };
    const pos = it => { const a = home(it.j), b = line(it.i), k = Ease.inOut(it.k); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(hr(), SS(api) * it.r, k)]; };
    const hint = () => { const it = s.items[s.next]; if (it) api.point(() => pos(it)); };
    const tap = it => {
      if (it.placed) return;
      if (it.i === s.next) {
        it.placed = true; s.next++; api.sfx.pick(); api.sfx.tone(330 + it.i * 110, 0.25, 'triangle', 0.14, 0.05);
        if (s.next >= 4) { api.pointOff(); api.shake(6, 0.5); api.sfx.rumble(0.8); api.after(1.3, () => api.success()); }
        else if (api.assist) hint();
      } else {
        it.shake = 0.5; s.miss++; api.sfx.wrong();
        if (s.miss >= 2) api.fail('大小順序不對喔！', '從最小的開始：月球、地球、木星、太陽。按「提示」跟著小手指點。');
      }
    };
    api.say('誰最小？從最小的開始，一個一個點！');
    return {
      draw(g, t, dt) {
        const by = line(0)[1];
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(api.view.x0, by + SS(api) * 0.14); g.lineTo(api.view.x1, by + SS(api) * 0.14); g.stroke(); g.setLineDash([]);
        Art.text(g, '小', api.W * 0.06, by + SS(api) * 0.2, 20, '#fff'); Art.arrow(g, api.W * 0.12, by + SS(api) * 0.2, api.W * 0.56, by + SS(api) * 0.2, '#ffe066', 5); Art.text(g, '大', api.W * 0.62, by + SS(api) * 0.2, 26, '#fff');
        const draw = it => {
          if (it.placed && it.k < 1) it.k = Math.min(1, it.k + dt * 1.3);
          if (it.shake > 0) it.shake -= dt;
          const [x, y, r] = pos(it), sh = it.shake > 0 ? Math.sin(it.shake * 50) * 6 : 0, bob = it.placed ? 0 : Math.sin(t * 1.5 + it.i * 2) * 5;
          if (!it.placed) { if (api.assist && it.i === s.next) Art.glow(g, x, y, r * 2.6, 'rgba(255,224,102,.75)'); Art.circle(g, x + sh, y + bob, r * 1.5, 'rgba(255,255,255,.1)', 'rgba(255,255,255,.55)', 3); }
          Art.planet(g, it.n, x + sh, y + bob, it.n === 'sun' ? r / (it.placed ? 1 : 1.35) : r, t, { face: r > 14, mood: it.shake > 0 ? 'dizzy' : 'happy', glow: false });
          if (!it.placed) Art.label(g, it.zh, x, y + bob + r * 1.5 + 16, 16);
          else if (it.k >= 1) Art.label(g, it.zh, it.n === 'sun' ? Math.min(x, api.view.x1 - 50) - (api.P ? 30 : 0) : x, by - (it.n === 'sun' ? 0 : Math.max(r, 12) + 22), 15);
        };
        for (const it of [...s.items].sort((a, b) => b.i - a.i)) draw(it);
      },
      down(x, y) {
        let best = null, bd = 1e9;
        for (const it of s.items) { if (it.placed) continue; const [px, py, r] = pos(it), d = dist(x, y, px, py); if (d < bd) { bd = d; best = it; } }
        if (best && bd < hr() * 2) tap(best);
      },
      hint,
      auto() { for (let i = 0; i < 4; i++) tap(s.items[i]); },
    };
  },
  quiz: { q: '太陽系裡，最大的行星是誰？', opts: [{ t: '木星', i: 'jupiter', ok: true }, { t: '地球', i: 'earth' }, { t: '火星', i: 'mars' }] },
  explain: {
    lines: [['地球比月球大，差不多四個月球排一排，才跟地球一樣寬。', '地球比月球大'], ['木星是最大的行星，肚子裡可以裝下一千多個地球。', '木星是最大的行星'], ['太陽更大，可以裝下一百萬個地球！不過太陽是恆星，不是行星。', '太陽超級大']],
    fact: '直徑：月球約 3,500 公里、地球約 12,700 公里、木星約 14 萬公里、太陽約 139 萬公里。木星的體積約為地球的 1,300 倍，太陽約為地球的 130 萬倍。',
    draw(g, { t, i, lt }) {
      if (i === 0) {
        Art.earth(g, 200, 96, 62, t * 0.4, { face: true, t });
        for (let k = 0; k < 4; k++) { const on = lt > 0.5 + k * 0.5; g.save(); g.globalAlpha = on ? 1 : 0.2; Art.moon(g, 153.5 + k * 31, 200, 15.5, { glow: false }); g.restore(); }
        g.strokeStyle = '#ffe066'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(138, 96); g.lineTo(138, 216); g.moveTo(262, 96); g.lineTo(262, 216); g.stroke(); g.setLineDash([]);
      } else if (i === 1) {
        Art.planet(g, 'jupiter', 170, 120, 96, t, { face: true });
        const n = Math.min(14, Math.floor(lt * 5));
        for (let k = 0; k < n; k++) { const a = k * 2.4, rr = 20 + (k * 37) % 60; Art.earth(g, 170 + Math.cos(a) * rr, 120 + Math.sin(a) * rr * 0.9, 8, t, { glow: false }); }
        Art.earth(g, 340, 120, 9, t, { glow: false }); Art.label(g, '地球', 340, 152, 14);
      } else {
        Art.sun(g, 130, 150, 150, t, { rays: false, face: true });
        Art.planet(g, 'jupiter', 322, 120, 15, t); Art.label(g, '木星', 322, 152, 14);
        Art.circle(g, 370, 120, 1.6, '#8fd9ff'); Art.label(g, '地球', 370, 96, 14);
      }
    },
  },
});

/* ================= 8. 彗星的尾巴 ================= */
defineMission({
  id: 'comet', zone: 'solar', title: '彗星的尾巴', icon: 'comet',
  goal: '拖著彗星繞太陽飛一圈，收集三顆星星。小心，不要撞到太陽！',
  hint: '按住彗星，沿著虛線繞著太陽慢慢拖，一顆一顆碰到星星。注意看它的尾巴！',
  win: '你發現了嗎？彗星的尾巴一直背對著太陽！',
  setup(api) {
    const L = () => { const { W, H } = api, u = SS(api); return { cx: W / 2, cy: H * 0.5, sr: u * 0.1, orb: u * 0.33, cr: u * 0.034 }; };
    const SA = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6];
    const l0 = L();
    const s = { x: l0.cx - l0.orb * 1.2, y: l0.cy + l0.orb * 0.72, tx: 0, ty: 0, drag: false, got: [false, false, false], dead: false };
    s.tx = s.x; s.ty = s.y;
    const star = i => { const l = L(); return [l.cx + Math.cos(SA[i]) * l.orb, l.cy + Math.sin(SA[i]) * l.orb]; };
    const nextStar = () => { const l = L(); let b = -1, bd = 1e9; SA.forEach((a, i) => { if (s.got[i]) return; const [x, y] = star(i), d = dist(s.x, s.y, x, y); if (d < bd) { bd = d; b = i; } }); return b; };
    const hint = () => { api.pointDrag(() => { const i = nextStar(); if (i < 0) return null; const [x, y] = star(i); return [s.x, s.y, x, y]; }); };
    const collect = () => {
      const l = L();
      SA.forEach((a, i) => { if (s.got[i]) return; const [x, y] = star(i); if (dist(s.x, s.y, x, y) < l.cr + 24) { s.got[i] = true; api.sfx.star(); api.burst(x, y, { n: 14 }); } });
      if (s.got.every(Boolean) && !api.ended) { api.pointOff(); api.after(0.6, () => api.success()); }
    };
    api.say('按住彗星，拖著它繞太陽飛，收集三顆星星！不要撞到太陽喔。');
    return {
      draw(g, t, dt) {
        const l = L();
        if (!s.dead && !api.ended) {
          const k = Math.min(1, dt * 12); s.x = lerp(s.x, s.tx, k); s.y = lerp(s.y, s.ty, k);
          let d = dist(s.x, s.y, l.cx, l.cy);
          if (api.assist && d < l.sr + l.cr * 2.2) { const a = Math.atan2(s.y - l.cy, s.x - l.cx); s.x = l.cx + Math.cos(a) * (l.sr + l.cr * 2.2); s.y = l.cy + Math.sin(a) * (l.sr + l.cr * 2.2); d = l.sr + l.cr * 2.2; }
          if (d < l.sr + l.cr * 0.5) { s.dead = true; s.drag = false; api.sfx.boom(); api.shake(8, 0.4); api.burst(s.x, s.y, { n: 20, colors: ['#bfeaff', '#fff', '#ffd43b'] }); api.fail('彗星撞到太陽，融化了！', '繞著太陽外面走，不要太靠近它。'); }
          else collect();
        }
        Art.dashRing(g, l.cx, l.cy, l.orb, api.assist ? 'rgba(255,224,102,.75)' : 'rgba(255,255,255,.28)', api.assist ? 4 : 2.5, [8, 10]);
        Art.sun(g, l.cx, l.cy, l.sr, t, { mood: s.dead ? 'wow' : 'happy' });
        SA.forEach((a, i) => { if (s.got[i]) return; const [x, y] = star(i); Art.glow(g, x, y, 30, 'rgba(255,224,102,.55)'); Art.star5(g, x, y, 17 + Math.sin(t * 4 + i) * 2, '#ffd43b', Math.sin(t * 2 + i) * 0.2, '#e3a400'); });
        if (!s.dead) {
          const d = dist(s.x, s.y, l.cx, l.cy), away = Math.atan2(s.y - l.cy, s.x - l.cx), near = clamp(1 - (d - l.sr) / (SS(api) * 0.5), 0, 1);
          Art.comet(g, s.x, s.y, l.cr, away, SS(api) * (0.06 + 0.3 * near), t, { face: true, mood: near > 0.75 ? 'wow' : 'happy' });
          if (!s.drag && !api.ended) ring(g, s.x, s.y, l.cr * 2, t, 'rgba(255,255,255,.75)');
        }
        // 收集進度
        for (let i = 0; i < 3; i++) Art.star5(g, api.W / 2 - 34 + i * 34, api.H * 0.06, 13, s.got[i] ? '#ffd43b' : 'rgba(255,255,255,.25)', 0, s.got[i] ? '#e3a400' : null);
      },
      down(x, y) { if (s.dead) return; if (dist(x, y, s.x, s.y) < 90) { s.drag = true; s.tx = x; s.ty = y; api.sfx.pick(); } },
      move(x, y) { if (s.drag) { s.tx = clamp(x, api.view.x0 + 20, api.view.x1 - 20); s.ty = clamp(y, api.view.y0 + 20, api.view.y1 - 20); } },
      up() { s.drag = false; if (api.assist && !api.ended) hint(); },
      hint,
      auto() { [0, 1, 2].forEach(i => api.after(0.05 + i * 0.1, () => { const [x, y] = star(i); s.x = s.tx = x; s.y = s.ty = y; collect(); })); },
    };
  },
  quiz: { q: '彗星的尾巴，朝著哪一邊？', opts: [{ t: '背對太陽的那一邊', i: 'tailAway', ok: true }, { t: '朝著太陽', i: 'tailToward' }, { t: '永遠朝下面', i: 'tailDown' }] },
  explain: {
    lines: [['彗星是一顆髒髒的大冰球，裡面有冰，也有灰塵。', '髒髒的大冰球'], ['靠近太陽的時候，冰被曬成氣體噴出來，變成一條長長的尾巴。', '靠近太陽長出尾巴'], ['太陽會吹出太陽風，把尾巴吹到後面，所以尾巴永遠背對太陽。', '尾巴背對太陽']],
    fact: '彗核由冰和塵埃組成。接近太陽時，冰昇華形成彗髮和彗尾；太陽風和陽光的壓力讓彗尾指向背對太陽的方向。',
    draw(g, { t, i }) {
      if (i === 0) { Art.comet(g, 200, 120, 46, 0, 0, t, { face: true }); for (let k = 0; k < 5; k++) Art.sparkle(g, 120 + k * 40, 50 + (k % 2) * 140, 7, '#bfeaff', 0.5 + 0.5 * Math.sin(t * 3 + k)); }
      else {
        const a = t * 0.7, cx = 200, cy = 120, x = cx + Math.cos(a) * 130, y = cy + Math.sin(a) * 78, d = dist(x, y, cx, cy), away = Math.atan2(y - cy, x - cx);
        Art.sun(g, cx, cy, 30, t);
        if (i === 2) for (let k = 0; k < 8; k++) { const b = k / 8 * TAU, r0 = 44 + ((t * 40 + k * 9) % 40); Art.arrow(g, cx + Math.cos(b) * r0, cy + Math.sin(b) * r0, cx + Math.cos(b) * (r0 + 16), cy + Math.sin(b) * (r0 + 16), 'rgba(255,224,102,.6)', 3); }
        Art.comet(g, x, y, 11, away, 30 + (150 - d) * 0.9, t);
      }
    },
  },
});
