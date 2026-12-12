/* 宇宙探索館 — 第四區：太空探險（火箭升空、太空站漂浮、月球坑洞、黑洞） */
'use strict';

/* ================= 13. 火箭升空 ================= */
defineMission({
  id: 'rocket', zone: 'explore', title: '火箭升空', icon: 'rocket',
  goal: '幫火箭加滿燃料，再按「發射」，把太空喵博士送上太空！',
  hint: '按住「加燃料」不放，等燃料加到綠色的地方，再按「發射」。',
  win: '發射成功！火箭往下噴氣，就把自己往上推，飛上太空了！',
  setup(api) {
    const s = { fuel: 0.12, st: 'pad', alt: 0, v: 0, burn: 0, nudge: '' };
    let add, go;
    const nudge = () => { if (!api.assist || api.ended || s.st !== 'pad') return; const want = s.fuel >= 0.72 ? 'go' : 'add'; if (want !== s.nudge) { s.nudge = want; api.pointBtn(want === 'go' ? go : add); } };
    const launch = () => {
      if (s.st !== 'pad') return;
      s.nudge = ''; api.pointBtn(null); s.st = 'up'; s.ok = s.fuel >= 0.7; s.burn = s.ok ? 99 : 0.5 + s.fuel * 1.2; api.sfx.rumble(); api.shake(5, 0.8);
      api.say(s.ok ? '三、二、一，發射！' : '三、二、一，發射！咦？', { quiet: true });
    };
    add = api.holdButton('加燃料', () => api.sfx.tone(240, 0.15, 'square', 0.04, 0, 420));
    go = api.button('發射！', launch, { kind: 'go' });
    api.say('按住「加燃料」，把燃料加到綠色的地方，再按「發射」！');
    return {
      retry() { s.st = 'pad'; s.alt = 0; s.v = 0; s.fuel = 0.12; s.nudge = ''; nudge(); },
      draw(g, t, dt) {
        const { W, H } = api, v = api.view, u = SS(api), gy = H * 0.86, cx = W * (api.P ? 0.42 : 0.45);
        if (s.st === 'pad' && !api.ended) { if (add.held) { s.fuel = Math.min(1, s.fuel + dt * 0.3); if (Math.random() < dt * 8) api.sfx.blip(); } nudge(); }
        if (s.st === 'up') {
          s.burn -= dt;
          if (s.burn > 0) { s.v += dt * 0.5; s.fuel = Math.max(0, s.fuel - dt * (s.ok ? 0.12 : 0.5)); } else s.v -= dt * 0.9;
          s.alt += s.v * dt;
          if (s.ok && s.alt > 1.5) { s.st = 'space'; api.success(); }
          if (!s.ok && s.alt <= 0 && s.v < 0) { s.alt = 0; s.v = 0; s.st = 'down'; api.sfx.boing(); api.shake(6, 0.3); api.mood('dizzy'); api.fail('燃料不夠，火箭飛不上太空，又掉回來了！', '按住「加燃料」，把燃料加到綠色的地方，再按「發射」。', { keep: true, delay: 700 }); }
        }
        const cam = Math.max(0, s.alt - 0.36) * H, ry = gy - s.alt * H + cam, wy = gy + cam;   // 火箭飛高以後，地面往下退
        // 天空（越高越淡）
        const sk = g.createLinearGradient(0, wy - H * 1.1, 0, wy); sk.addColorStop(0, 'rgba(110,190,255,0)'); sk.addColorStop(0.55, 'rgba(110,190,255,.55)'); sk.addColorStop(1, 'rgba(160,220,255,.95)');
        g.fillStyle = sk; g.fillRect(v.x0, wy - H * 1.1, v.x1 - v.x0, H * 1.1 + 4);
        Art.cloud(g, W * 0.16, wy - H * 0.34, 46); Art.cloud(g, W * 0.82, wy - H * 0.52, 38); Art.cloud(g, W * 0.7, wy - H * 0.2, 30);
        // 地面和發射台
        g.fillStyle = '#69c779'; g.fillRect(v.x0, wy, v.x1 - v.x0, v.y1 - wy + cam + 4); g.fillStyle = '#4fae62'; g.fillRect(v.x0, wy, v.x1 - v.x0, 8);
        Art.rr(g, cx - 62, wy - 12, 124, 16, 6); g.fillStyle = '#8a93a6'; g.fill();
        g.fillStyle = '#b6bdcc'; g.fillRect(cx + 50, wy - u * 0.3, 10, u * 0.3 - 10); for (let i = 0; i < 4; i++) g.fillRect(cx + 34, wy - u * 0.3 + i * u * 0.07, 22, 5);
        // 噴出來的煙
        const fl = s.st === 'up' && s.burn > 0 ? 1 : 0;
        if (fl && s.alt < 0.5) for (let i = 0; i < 7; i++) { const k = (t * 1.6 + i / 7) % 1; g.globalAlpha = (1 - k) * 0.8; Art.circle(g, cx + (i - 3) * 16 * (0.6 + k * 2), wy - 6 - k * 14, 12 + k * 24, '#fff'); g.globalAlpha = 1; }
        const rs = u * 0.3;
        Art.rocket(g, cx + (fl ? Math.sin(t * 60) * 1.5 : 0), ry - rs * 0.52, rs, s.st === 'down' ? 0.12 : 0, fl, t, { cat: true });
        if (fl) { g.save(); g.globalAlpha = 0.9; Art.arrow(g, cx - rs * 0.6, ry - rs * 0.1, cx - rs * 0.6, ry + rs * 0.36, '#ff9f43', 6); Art.arrow(g, cx + rs * 0.6, ry - rs * 0.25, cx + rs * 0.6, ry - rs * 0.75, '#69db7c', 6); g.restore(); }
        // 燃料表
        const fx = W * (api.P ? 0.86 : 0.84), y0 = H * 0.2, y1 = H * 0.78, bw = Math.min(44, W * 0.08), fy = y1 - (y1 - y0) * s.fuel, gz = y1 - (y1 - y0) * 0.7;
        Art.rr(g, fx - bw / 2 - 6, y0 - 6, bw + 12, y1 - y0 + 12, 18); g.fillStyle = '#fff'; g.fill();
        Art.rr(g, fx - bw / 2, y0, bw, y1 - y0, 13); g.fillStyle = '#e7ecf7'; g.fill();
        g.save(); Art.rr(g, fx - bw / 2, y0, bw, y1 - y0, 13); g.clip();
        g.fillStyle = 'rgba(105,219,124,.35)'; g.fillRect(fx - bw / 2, y0, bw, gz - y0);
        g.fillStyle = s.fuel >= 0.7 ? '#40c057' : '#ff9f43'; g.fillRect(fx - bw / 2, fy + Math.sin(t * 5) * 1.5, bw, y1 - fy + 4); g.restore();
        g.save(); g.setLineDash([6, 5]); g.strokeStyle = '#2f9e44'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx - bw / 2 - 12, gz); g.lineTo(fx + bw / 2 + 12, gz); g.stroke(); g.restore();
        Art.text(g, '燃料', fx, y0 - 26, 18, '#fff', { stroke: 'rgba(40,30,90,.6)', strokeW: 4 });
        Art.label(g, '夠了', fx, gz - 20, 14, { bg: '#40c057', color: '#fff' });
      },
      hint() { s.nudge = ''; nudge(); },
      auto() { s.fuel = 0.95; launch(); s.alt = 1.6; },
    };
  },
  quiz: { q: '火箭是怎麼飛上去的？', opts: [{ t: '往下噴氣，把自己往上推', i: 'rocketJet', ok: true }, { t: '像小鳥一樣拍翅膀', i: 'bird' }, { t: '有人在上面拉它', i: 'handUp' }] },
  explain: {
    lines: [['把吹飽的氣球放開，空氣往後噴，氣球就往前飛。', '氣球'], ['火箭也一樣！它用力往下噴出很熱的氣體，就把自己往上推。', '往下噴，往上飛'], ['火箭要飛得非常非常快，才能繞著地球飛，不會掉下來。', '非常快']],
    fact: '火箭往下噴出高速氣體，氣體反過來把火箭往上推（牛頓第三運動定律：作用力與反作用力）。要繞著地球飛，速度要達到每秒大約 8 公里。',
    draw(g, { t, i, lt }) {
      if (i === 0) {
        const x = 110 + ((lt * 70) % 240), y = 120 + Math.sin(lt * 7) * 10;
        Art.ellipse(g, x, y, 34, 26, '#ff8fbf', '#d6508d', 3); g.fillStyle = '#d6508d'; g.beginPath(); g.moveTo(x - 33, y); g.lineTo(x - 44, y - 8); g.lineTo(x - 44, y + 8); g.closePath(); g.fill();
        for (let k = 0; k < 4; k++) { const q = (t * 2 + k / 4) % 1; g.globalAlpha = 1 - q; Art.circle(g, x - 50 - q * 46, y + Math.sin(k * 2.3) * 6, 4 + q * 5, '#fff'); } g.globalAlpha = 1;
        Art.arrow(g, x - 50, y + 46, x - 100, y + 46, '#ff9f43', 5); Art.arrow(g, x - 10, y - 46, x + 40, y - 46, '#69db7c', 5);
      } else if (i === 1) {
        const y = 150 - Math.min(60, lt * 12);
        Art.rocket(g, 200, y, 110, 0, 1, t, { cat: true });
        Art.arrow(g, 120, y + 30, 120, y + 84, '#ff9f43', 6); Art.arrow(g, 280, y + 20, 280, y - 40, '#69db7c', 6);
        Art.label(g, '噴氣', 120, y + 10, 15, { bg: '#ff9f43', color: '#fff' }); Art.label(g, '往上', 280, y + 42, 15, { bg: '#40c057', color: '#fff' });
      } else {
        Art.earth(g, 200, 124, 50, t * 0.3, { face: true, t }); Art.dashRing(g, 200, 124, 92, 'rgba(255,255,255,.5)', 2);
        const a = lt * 1.6; Art.rocket(g, 200 + Math.cos(a) * 92, 124 + Math.sin(a) * 92, 44, a + Math.PI, 0.6, t);
      }
    },
  },
});

/* ================= 14. 太空站漂浮 ================= */
defineMission({
  id: 'float', zone: 'explore', title: '太空站漂浮', icon: 'float',
  goal: '太空站裡的水變成水球，飄來飄去！把三顆水球拖到太空喵博士的嘴巴，讓牠喝水。',
  hint: '用手指按住一顆水球，慢慢拖到太空喵博士的嘴巴再放開。',
  win: '喝到了！在太空站裡，水不會流下來，會變成水球飄在空中。',
  setup(api) {
    const s = { balls: [], n: 0, lost: 0, grab: null, gulp: 0 };
    const cat = () => [api.W * (api.P ? 0.5 : 0.76), api.H * (api.P ? 0.7 : 0.54)];
    const spawn = k => { const { W, H } = api; return { x: W * (api.P ? 0.22 + 0.28 * k : 0.14 + 0.16 * k), y: H * (api.P ? 0.2 + 0.07 * (k % 2) : 0.26 + 0.2 * (k % 2) + 0.1 * (k === 2)), vx: rand(-16, 16), vy: rand(-14, 14), r: 22, ph: rand(0, 6), st: 'float' }; };
    for (let k = 0; k < 3; k++) s.balls.push(spawn(k));
    const eat = b => { b.st = 'gone'; s.n++; s.gulp = 1; api.sfx.pop(); api.mood('joy'); const [cx, cy] = cat(); api.burst(cx, cy - 20, { n: 10, colors: ['#74c0fc', '#d0ebff', '#fff'] }); if (s.n >= 3) api.after(0.7, () => api.success()); else if (api.assist) hint(); };
    const hint = () => { const b = s.balls.find(q => q.st === 'float'); if (b) api.pointDrag(() => { if (b.st !== 'float' || s.grab === b) return null; const [cx, cy] = cat(); return [b.x, b.y, cx, cy - 20]; }); };
    api.say('把飄在空中的水球，拖到太空喵博士的嘴巴！');
    return {
      retry() { s.lost = 0; s.balls = s.balls.filter(b => b.st === 'float'); let k = 0; while (s.balls.length + s.n < 3) s.balls.push(spawn(k++)); },
      draw(g, t, dt) {
        const { W, H } = api, v = api.view, [cx, cy] = cat();
        // 太空站的牆壁和窗戶
        g.fillStyle = 'rgba(214,222,240,.92)'; g.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
        g.strokeStyle = 'rgba(150,165,200,.6)'; g.lineWidth = 2; for (let x = Math.floor(v.x0 / 90) * 90; x < v.x1; x += 90) { g.beginPath(); g.moveTo(x, v.y0); g.lineTo(x, v.y1); g.stroke(); }
        const wx = W * (api.P ? 0.5 : 0.3), wy = H * (api.P ? 0.4 : 0.52), wr = SS(api) * (api.P ? 0.2 : 0.24);
        g.save(); g.beginPath(); g.arc(wx, wy, wr, 0, TAU); g.clip(); g.fillStyle = '#12104a'; g.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
        Art.starfield(g, wx - wr, wy - wr, wr * 2, wr * 2, t, {}); Art.earth(g, wx + wr * 0.25, wy + wr * 1.15, wr * 1.1, t * 0.05, { glow: true }); g.restore();
        g.strokeStyle = '#8fa0c4'; g.lineWidth = 10; g.beginPath(); g.arc(wx, wy, wr, 0, TAU); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(wx, wy, wr + 6, 0, TAU); g.stroke();
        // 飄在空中的小東西
        g.save(); g.translate(W * 0.1 + Math.sin(t * 0.5) * 8, H * 0.82 + Math.cos(t * 0.7) * 6); g.rotate(t * 0.4); Art.rr(g, -5, -22, 10, 44, 4); g.fillStyle = '#ffa94d'; g.fill(); g.fillStyle = '#495057'; g.beginPath(); g.moveTo(-5, -22); g.lineTo(0, -32); g.lineTo(5, -22); g.closePath(); g.fill(); g.restore();
        s.gulp = Math.max(0, s.gulp - dt * 2);
        Art.cat(g, cx, cy, 150 + s.gulp * 10, { t, pose: 'float', mood: s.grab ? 'wow' : s.n ? 'joy' : 'happy' });
        ring(g, cx, cy - 20, 40, t, 'rgba(77,171,247,.8)');
        for (const b of s.balls) {
          if (b.st !== 'float') continue;
          if (b !== s.grab) {
            const sp = api.assist ? 0.5 : 1; b.x += b.vx * dt * sp; b.y += b.vy * dt * sp;
            if (api.assist) { if (b.x < v.x0 + 30 && b.vx < 0 || b.x > v.x1 - 30 && b.vx > 0) b.vx *= -1; if (b.y < v.y0 + 30 && b.vy < 0 || b.y > v.y1 - 30 && b.vy > 0) b.vy *= -1; }
            else if (b.x < v.x0 - 40 || b.x > v.x1 + 40 || b.y < v.y0 - 40 || b.y > v.y1 + 40) {
              b.st = 'lost'; s.lost++; api.sfx.blip();
              if (s.lost >= 2) api.fail('水球飄走了！', '在太空站裡，東西不會乖乖待著。快一點把水球拖到嘴巴喔。', { keep: true });
              else { const nb = spawn(s.balls.length % 3); nb.x = W * 0.5; nb.y = v.y0 + 40; nb.vy = 14; s.balls.push(nb); }
              continue;
            }
          }
          const wob = 1 + 0.06 * Math.sin(t * 4 + b.ph), R = b.r * (b === s.grab ? 1.15 : 1);
          const gr = g.createRadialGradient(b.x - R * 0.3, b.y - R * 0.3, 2, b.x, b.y, R); gr.addColorStop(0, '#e7f5ff'); gr.addColorStop(1, '#4dabf7');
          Art.ellipse(g, b.x, b.y, R * wob, R / wob, gr, '#1c7ed6', 2.5); Art.ellipse(g, b.x - R * 0.35, b.y - R * 0.38, R * 0.22, R * 0.13, 'rgba(255,255,255,.9)', null, 0, -0.6);
        }
        for (let i = 0; i < 3; i++) { const x = W / 2 - 34 + i * 34, y = H * 0.06, on = i < s.n; Art.ellipse(g, x, y, 11, 12, on ? '#4dabf7' : 'rgba(60,60,110,.2)', on ? '#1c7ed6' : null, 2); }
      },
      down(x, y) { let best = null, bd = 60; for (const b of s.balls) { if (b.st !== 'float') continue; const d = dist(x, y, b.x, b.y); if (d < bd) { bd = d; best = b; } } if (best) { s.grab = best; api.sfx.pick(); best.px = x; best.py = y; best.vx = best.vy = 0; } },
      move(x, y) { const b = s.grab; if (!b) return; b.vx = (x - b.px) * 2; b.vy = (y - b.py) * 2; b.px = x; b.py = y; b.x = x; b.y = y; },
      up() {
        const b = s.grab; if (!b) return; s.grab = null; const [cx, cy] = cat();
        if (dist(b.x, b.y, cx, cy - 20) < 62) eat(b);
        else { b.vx = clamp(b.vx, -40, 40) || rand(-12, 12); b.vy = clamp(b.vy, -40, 40) || rand(-12, 12); api.sfx.drop(); if (api.assist) hint(); }
      },
      hint,
      auto() { s.balls.filter(b => b.st === 'float').slice(0, 3).forEach(eat); },
    };
  },
  quiz: { q: '在太空站裡，把水倒出來，水會怎麼樣？', opts: [{ t: '變成水球，飄在空中', i: 'waterball', ok: true }, { t: '掉到地上', i: 'puddle' }, { t: '馬上結成冰', i: 'ice' }] },
  explain: {
    lines: [['在太空站裡，人和東西都會飄起來。', '飄起來'], ['因為太空站和裡面的人，一起繞著地球一直飛、一直往下掉，所以感覺不到重量。', '一起繞著地球飛'], ['水不會流下來，會變成圓圓的水球。太空人睡覺，也要把自己綁好喔！', '水變成水球']],
    fact: '在太空站的高度，地球重力仍有地面的大約 90%。太空人會飄，不是因為沒有重力，而是太空站和人一起繞著地球做自由落體，大約 90 分鐘繞地球一圈。',
    draw(g, { t, i, lt }) {
      if (i === 0) { Art.cat(g, 130, 120, 130, { t, pose: 'float', mood: 'joy' }); g.save(); g.translate(280, 90 + Math.sin(t) * 10); g.rotate(t * 0.6); Art.rr(g, -6, -26, 12, 52, 4); g.fillStyle = '#ffa94d'; g.fill(); g.restore(); Art.ellipse(g, 300, 180 + Math.cos(t * 1.2) * 8, 16, 15, '#4dabf7', '#1c7ed6', 2); }
      else if (i === 1) {
        Art.earth(g, 200, 128, 46, t * 0.3, { face: true, t }); Art.dashRing(g, 200, 128, 90, 'rgba(255,255,255,.5)', 2);
        const a = lt * 1.2, x = 200 + Math.cos(a) * 90, y = 128 + Math.sin(a) * 90;
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); Art.rr(g, -16, -9, 32, 18, 5); g.fillStyle = '#e7ecf7'; g.fill(); g.strokeStyle = '#8fa0c4'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#4dabf7'; g.fillRect(-36, -6, 18, 12); g.fillRect(18, -6, 18, 12); g.restore();
        Art.arcArrow(g, 200, 128, 112, a + 0.3, a + 1.1, '#ffe066', 4);
      } else {
        const wob = 1 + 0.08 * Math.sin(t * 4);
        Art.ellipse(g, 120, 110 + Math.sin(t * 1.4) * 8, 38 * wob, 38 / wob, '#4dabf7', '#1c7ed6', 3); Art.ellipse(g, 108, 96 + Math.sin(t * 1.4) * 8, 9, 5, 'rgba(255,255,255,.9)', null, 0, -0.6);
        Art.rr(g, 236, 60, 110, 130, 16); g.fillStyle = '#9775fa'; g.fill(); g.strokeStyle = '#6741d9'; g.lineWidth = 3; g.stroke();
        Art.cat(g, 291, 104, 86, { t: 0, pose: 'stand', mood: 'sleep' }); g.strokeStyle = '#ffe066'; g.lineWidth = 6; g.beginPath(); g.moveTo(236, 150); g.lineTo(346, 150); g.stroke();
        Art.text(g, 'Z', 352, 60 - (t * 10 % 20), 18, '#fff'); Art.text(g, 'z', 366, 44 - (t * 10 % 20), 14, '#fff');
      }
    },
  },
});

/* ================= 15. 月球坑洞 ================= */
defineMission({
  id: 'crater', zone: 'explore', title: '月球坑洞', icon: 'crater',
  goal: '月球上有圓圓的坑洞。選一顆大小剛剛好的石頭丟下去，撞出跟虛線一樣大的坑洞！',
  hint: '虛線的圈圈很大，就選大石頭；圈圈很小，就選小石頭。',
  win: '撞出來了！石頭越大，撞出來的坑洞就越大。',
  setup(api) {
    const SIZES = [0.045, 0.08, 0.125], RR = [10, 17, 27];   // 坑洞寬度（佔畫面寬度）、石頭大小
    const s = { round: 0, want: [2, 0], craters: [], fall: null };
    const L = () => { const { W, H } = api; return { gy: H * 0.66, tx: [W * 0.32, W * 0.7], rx: i => W * (0.25 + 0.25 * i), ry: H * 0.14 }; };
    const hint = () => { const l = L(); api.point(l.rx(s.want[s.round]), l.ry); };
    const drop = i => {
      if (s.fall || api.ended) return; const l = L();
      s.fall = { i, x: l.rx(i), y: l.ry, x0: l.rx(i), y0: l.ry, k: 0 }; api.sfx.pick(); api.pointOff();
    };
    const land = () => {
      const f = s.fall, l = L(), ok = f.i === s.want[s.round]; s.fall = null;
      s.craters.push({ round: s.round, i: f.i, ok }); api.sfx.boom(); api.shake(4 + f.i * 4, 0.4); api.burst(l.tx[s.round], l.gy + 14, { n: 12 + f.i * 6, colors: ['#cfd3dc', '#fff', '#9aa0ad'], gravity: 260 });
      if (!ok) { api.fail(f.i < s.want[s.round] ? '石頭太小，坑洞比虛線小！' : '石頭太大，坑洞比虛線大！', f.i < s.want[s.round] ? '換一顆大一點的石頭試試看。' : '換一顆小一點的石頭試試看。', { keep: true, delay: 700 }); return; }
      if (s.round === 0) { s.round = 1; api.sfx.twinkle(); api.say('答對了！再來一個：這次的圈圈比較小，要選哪一顆石頭呢？'); if (api.assist) hint(); }
      else api.after(0.6, () => api.success());
    };
    api.say('看看虛線的圈圈有多大，再點一顆大小剛好的石頭！');
    return {
      retry() { s.craters = s.craters.filter(c => c.ok); },
      draw(g, t, dt) {
        const { W, H } = api, v = api.view, l = L();
        Art.earth(g, W * 0.88, H * 0.34, SS(api) * 0.05, t * 0.1, { glow: true });
        // 月球表面
        g.fillStyle = '#cfd3dc'; g.beginPath(); g.moveTo(v.x0, l.gy + 10); g.quadraticCurveTo(W / 2, l.gy - 26, v.x1, l.gy + 10); g.lineTo(v.x1, v.y1); g.lineTo(v.x0, v.y1); g.closePath(); g.fill();
        g.strokeStyle = '#9aa0ad'; g.lineWidth = 4; g.beginPath(); g.moveTo(v.x0, l.gy + 10); g.quadraticCurveTo(W / 2, l.gy - 26, v.x1, l.gy + 10); g.stroke();
        Art.ellipse(g, W * 0.08, l.gy + H * 0.2, 26, 8, '#b4b9c6'); Art.ellipse(g, W * 0.52, l.gy + H * 0.24, 20, 6, '#b4b9c6'); Art.ellipse(g, W * 0.93, l.gy + H * 0.16, 18, 6, '#b4b9c6');
        // 已經撞出來的坑洞
        for (const c of s.craters) { const w = W * SIZES[c.i], x = l.tx[c.round], y = l.gy + 16; Art.ellipse(g, x, y, w, w * 0.3, '#8d93a3', '#6c7283', 3); Art.ellipse(g, x, y + w * 0.06, w * 0.72, w * 0.18, '#777d8d'); Art.rock(g, x, y - 2, RR[c.i] * 0.5, 3); if (c.ok) Art.star5(g, x, y - w * 0.3 - 26, 13, '#ffd43b', 0, '#e3a400'); }
        // 目標虛線
        if (!api.ended && !s.craters.some(c => c.round === s.round && c.ok)) { const w = W * SIZES[s.want[s.round]], x = l.tx[s.round], y = l.gy + 16; g.save(); g.setLineDash([9, 7]); g.lineDashOffset = -t * 20; Art.ellipse(g, x, y, w + 4, (w + 4) * 0.3, null, '#ffe066', 4); g.restore(); Art.arrow(g, x, y - w * 0.3 - 44, x, y - w * 0.3 - 12, '#ffe066', 5); }
        // 上面的三顆石頭
        for (let i = 0; i < 3; i++) {
          if (s.fall && s.fall.i === i) continue;
          const x = l.rx(i), y = l.ry + Math.sin(t * 1.5 + i * 2) * 5;
          Art.circle(g, x, y, 40, 'rgba(255,255,255,.14)', 'rgba(255,255,255,.5)', 2);
          if (api.assist && i === s.want[s.round]) ring(g, x, y, 46, t);
          Art.rock(g, x, y, RR[i], i + 5);
          Art.text(g, ['小', '中', '大'][i], x, y + 58, 17, '#fff', { stroke: 'rgba(40,30,90,.6)', strokeW: 4 });
        }
        if (s.fall) {
          const f = s.fall; f.k = Math.min(1, f.k + dt * 1.5); const e = f.k * f.k, tx = l.tx[s.round], ty = l.gy + 8;
          f.x = lerp(f.x0, tx, f.k); f.y = lerp(f.y0, ty, e);
          Art.glow(g, f.x, f.y, RR[f.i] * 2.2, 'rgba(255,255,255,.5)'); Art.rock(g, f.x, f.y, RR[f.i], f.i + 5);
          if (f.k >= 1) land();
        }
        Art.cat(g, W * 0.5, l.gy + H * 0.14, 78, { t, pose: 'stand', mood: s.fall ? 'wow' : 'happy' });
      },
      down(x, y) { const l = L(); for (let i = 0; i < 3; i++) if (dist(x, y, l.rx(i), l.ry) < 50) { drop(i); return; } },
      hint,
      auto() { const run = () => { drop(s.want[s.round]); if (s.fall) { s.fall.k = 1; land(); } }; run(); run(); },
    };
  },
  quiz: { q: '月球上的坑洞，是怎麼來的？', opts: [{ t: '被太空的石頭撞出來的', i: 'rockhit', ok: true }, { t: '月亮上的兔子挖的', i: 'rabbit' }, { t: '下雨打出來的', i: 'rain' }] },
  explain: {
    lines: [['月球上有很多圓圓的坑洞。', '坑洞'], ['它們是太空的石頭撞到月球，撞出來的。石頭越大，坑洞就越大。', '石頭撞出來的'], ['月球沒有空氣，也沒有風和雨，所以坑洞一直留著，不會消失。', '沒有風和雨']],
    fact: '月球表面的坑洞叫做隕石坑（撞擊坑）。月球沒有大氣、風雨和板塊活動來抹平它們，所以幾十億年前撞出來的坑洞，到現在還看得到。',
    draw(g, { t, i, lt }) {
      if (i === 0) { Art.moon(g, 200, 120, 84, { face: true, t }); return; }
      g.fillStyle = '#cfd3dc'; g.beginPath(); g.moveTo(0, 176); g.quadraticCurveTo(200, 150, 400, 176); g.lineTo(400, 240); g.lineTo(0, 240); g.closePath(); g.fill();
      if (i === 1) {
        const k = (lt % 2.6) / 1.2, hit = k >= 1;
        Art.ellipse(g, 110, 190, 22, 7, '#8d93a3', '#6c7283', 2);
        if (!hit) { Art.rock(g, 330 - k * 60, 20 + k * k * 150, 20, 6); Art.rock(g, 150 - k * 40, 30 + k * k * 150, 8, 5); }
        else { Art.ellipse(g, 270, 186, 56, 16, '#8d93a3', '#6c7283', 3); Art.ellipse(g, 110, 190, 22, 7, '#8d93a3', '#6c7283', 2); const q = Math.min(1, (k - 1) * 3); g.globalAlpha = 1 - q; Art.sparkle(g, 270, 170 - q * 30, 24, '#fff'); g.globalAlpha = 1; }
      } else {
        Art.ellipse(g, 110, 190, 30, 9, '#8d93a3', '#6c7283', 2); Art.ellipse(g, 270, 186, 56, 16, '#8d93a3', '#6c7283', 3);
        g.save(); g.globalAlpha = 0.9; Art.cloud(g, 120, 70, 44); g.strokeStyle = '#74c0fc'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(100 + k * 20, 96); g.lineTo(94 + k * 20, 112); g.stroke(); }
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(240, 56 + k * 18); g.quadraticCurveTo(280, 46 + k * 18, 320, 58 + k * 18); g.stroke(); } g.restore();
        g.strokeStyle = '#ff6b6b'; g.lineWidth = 7; g.lineCap = 'round';
        for (const [x, y] of [[120, 82], [280, 74]]) { g.beginPath(); g.moveTo(x - 30, y - 30); g.lineTo(x + 30, y + 30); g.moveTo(x + 30, y - 30); g.lineTo(x - 30, y + 30); g.stroke(); }
      }
    },
  },
});

/* ================= 16. 黑洞 ================= */
defineMission({
  id: 'blackhole', zone: 'explore', title: '黑洞', icon: 'blackhole',
  goal: '前面有一個黑洞！用手指帶著太空船繞過去，飛到對面的太空站。不要靠黑洞太近喔！',
  hint: '手指按在畫面上，太空船就會跟著手指飛。沿著虛線繞一大圈，離黑洞遠遠的。',
  win: '安全通過！離黑洞遠遠的，就不會被吸進去。',
  setup(api) {
    const s = { x: 0, y: 0, vx: 0, vy: 0, ang: 0, tx: null, ty: null, started: false, sucked: 0, done: false };
    const L = () => { const { W, H } = api, R = SS(api) * 0.085; return api.P ? { R, hx: W / 2, hy: H * 0.5, sx: W * 0.5, sy: H * 0.9, gx: W * 0.5, gy: H * 0.1 } : { R, hx: W / 2, hy: H * 0.5, sx: W * 0.08, sy: H * 0.5, gx: W * 0.92, gy: H * 0.5 }; };
    const reset = () => { const l = L(); s.x = l.sx; s.y = l.sy; s.vx = s.vy = 0; s.tx = s.ty = null; s.started = false; s.sucked = 0; s.failed = false; s.ang = Math.atan2(l.gy - l.sy, l.gx - l.sx); };
    reset();
    // 安全的路線：繞著黑洞的半圈
    const path = k => { const l = L(), rad = Math.min(SS(api) * 0.36, (api.P ? api.W : api.H) * 0.42), a0 = Math.atan2(l.sy - l.hy, l.sx - l.hx), a = a0 + Math.PI * Ease.inOut(clamp((k - 0.15) / 0.7, 0, 1)), e = k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1, sx = lerp(l.sx, l.gx, k), sy = lerp(l.sy, l.gy, k); return [lerp(sx, l.hx + Math.cos(a) * rad, e), lerp(sy, l.hy + Math.sin(a) * rad, e)]; };
    const hint = () => api.pointDrag(() => { if (s.started && s.tx !== null) return null; const a = path(0.06), b = path(0.5); return [a[0], a[1], b[0], b[1]]; });
    const win = () => { if (s.done) return; s.done = true; api.sfx.twinkle(); const l = L(); api.burst(l.gx, l.gy, { n: 20 }); api.after(0.5, () => api.success()); };
    api.say('手指按在畫面上，帶著太空船繞過黑洞，飛到太空站！');
    return {
      retry() { reset(); },
      draw(g, t, dt) {
        const { W, H } = api, l = L(), v = api.view;
        // 被吸過去的小星塵
        for (let i = 0; i < 16; i++) { const k = (t * 0.22 + i / 16) % 1, a = i * 2.4 + k * 5, r = l.R * (1.1 + (1 - k) * (1 - k) * 4.2); g.globalAlpha = 0.25 + 0.6 * k; Art.circle(g, l.hx + Math.cos(a) * r, l.hy + Math.sin(a) * r * 0.9, 2 + 2.5 * (1 - k), i % 3 ? '#ffd8a8' : '#d0bfff'); } g.globalAlpha = 1;
        Art.dashRing(g, l.hx, l.hy, l.R * 2.1, 'rgba(255,107,107,.8)', 3, [8, 8]);
        Art.blackhole(g, l.hx, l.hy, l.R, t);
        if (api.assist && !s.done) { g.save(); g.setLineDash([10, 10]); g.lineDashOffset = -t * 30; g.strokeStyle = '#69db7c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k <= 40; k++) { const [x, y] = path(k / 40); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); }
        // 太空站（終點）
        g.save(); g.translate(l.gx, l.gy); ring(g, 0, 0, 34 + Math.sin(t * 3) * 3, t, '#69db7c'); g.rotate(Math.sin(t * 0.6) * 0.1);
        g.fillStyle = '#4dabf7'; g.fillRect(-36, -8, 20, 16); g.fillRect(16, -8, 20, 16); Art.rr(g, -15, -12, 30, 24, 7); g.fillStyle = '#e7ecf7'; g.fill(); g.strokeStyle = '#8fa0c4'; g.lineWidth = 2.5; g.stroke(); Art.circle(g, 0, 0, 6, '#74c0fc', '#1c7ed6', 2); g.restore();
        // 太空船
        if (!api.ended && !s.done && !s.sucked) {
          const dx = l.hx - s.x, dy = l.hy - s.y, d = Math.max(20, Math.hypot(dx, dy));
          if (s.started) { const pull = (api.assist ? 0.5 : 1) * 6 * Math.pow(SS(api) * 0.6 / d, 2); s.vx += dx / d * pull * dt; s.vy += dy / d * pull * dt; }
          if (s.tx !== null) { s.vx += clamp((s.tx - s.x) * 7, -700, 700) * dt; s.vy += clamp((s.ty - s.y) * 7, -700, 700) * dt; }
          const damp = Math.exp(-2.4 * dt); s.vx *= damp; s.vy *= damp; s.x += s.vx * dt; s.y += s.vy * dt;
          s.x = clamp(s.x, v.x0 + 16, v.x1 - 16); s.y = clamp(s.y, v.y0 + 16, v.y1 - 16);
          if (Math.hypot(s.vx, s.vy) > 14) s.ang = Math.atan2(s.vy, s.vx);
          if (d < l.R * 1.45) { s.sucked = 0.001; s.tx = null; api.sfx.suck(); api.mood('dizzy'); }
          else if (dist(s.x, s.y, l.gx, l.gy) < 36) win();
          else if (d < l.R * 2.1 && Math.random() < dt * 5) api.shake(2, 0.1);
        }
        if (s.sucked) {
          s.sucked = Math.min(1, s.sucked + dt * 1.1); const a = Math.atan2(s.y - l.hy, s.x - l.hx) + dt * 7, r = Math.hypot(s.x - l.hx, s.y - l.hy) * (1 - dt * 2.4);
          s.x = l.hx + Math.cos(a) * r; s.y = l.hy + Math.sin(a) * r; s.ang += dt * 9;
          if (s.sucked >= 1 && !s.failed) { s.failed = true; api.fail('太靠近黑洞，被吸進去了！', '黑洞的吸力很強。帶太空船繞一大圈，離紅色的圈圈遠遠的。', { keep: true }); }
        }
        if (s.sucked < 1) { const sc = 54 * (1 - s.sucked * 0.85); Art.rocket(g, s.x, s.y, sc, s.ang + Math.PI / 2, s.tx !== null ? 0.7 : 0, t, { cat: true }); }
        if (s.tx !== null && !s.sucked) { g.save(); g.globalAlpha = 0.5; Art.circle(g, s.tx, s.ty, 16, null, '#fff', 3); g.restore(); }
      },
      down(x, y) { if (s.sucked || s.done) return; s.started = true; s.tx = x; s.ty = y; },
      move(x, y) { if (s.tx !== null) { s.tx = x; s.ty = y; } },
      up() { s.tx = s.ty = null; },
      hint,
      auto() { const l = L(); s.x = l.gx; s.y = l.gy; win(); },
    };
  },
  quiz: { q: '什麼東西可以從黑洞裡面逃出來？', opts: [{ t: '什麼都逃不出來，連光也不行', i: 'blackhole', ok: true }, { t: '飛得很快的火箭', i: 'rocket' }, { t: '跑得最快的光', i: 'light' }] },
  explain: {
    lines: [['黑洞的吸力超級超級強，靠得太近的東西，都會被吸進去。', '吸力超強'], ['連跑得最快的光，也逃不出來，所以黑洞看起來黑黑的。', '光也逃不掉'], ['別擔心！黑洞都離我們很遠很遠，不會吸到地球。', '離我們很遠']],
    fact: '黑洞是重力強到連光都無法逃脫的天體，所以我們看不到它本身，只能看到它周圍發亮的物質。目前已知離地球最近的黑洞，大約在 1,500 多光年之外。',
    draw(g, { t, i, lt }) {
      if (i === 0) {
        Art.blackhole(g, 200, 120, 34, t);
        for (let k = 0; k < 5; k++) { const q = (lt * 0.3 + k / 5) % 1, a = k * 1.9 + q * 6, r = 34 + (1 - q) * (1 - q) * 130; Art.rock(g, 200 + Math.cos(a) * r, 120 + Math.sin(a) * r * 0.7, 9 * (1 - q * 0.7), k + 1); }
      } else if (i === 1) {
        Art.blackhole(g, 250, 120, 34, t);
        const q = (lt % 2.4) / 2.4; g.save(); g.strokeStyle = '#ffe066'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
        for (let k = 0; k <= 30; k++) { const u = k / 30 * q, x = 20 + u * 200, y = 60 + u * u * 60, bend = Math.max(0, u - 0.55) * 2.2; const px = lerp(x, 250, bend), py = lerp(y, 120, bend); k ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.stroke(); g.restore(); g.save(); g.translate(4, 28); Art.icon(g, 'light', 54, t); g.restore();
      } else {
        Art.earth(g, 70, 150, 34, t * 0.3, { face: true, t, mood: 'joy' }); Art.blackhole(g, 350, 70, 14, t);
        g.save(); g.setLineDash([4, 10]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(112, 136); g.lineTo(326, 78); g.stroke(); g.restore();
        Art.label(g, '很遠很遠', 215, 86, 16, { bg: '#fff' });
      }
    },
  },
});
