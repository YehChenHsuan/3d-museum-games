/* 宇宙探索館 — 太陽系展示廳（自由參觀：點一點，聽太陽和行星自我介紹） */
'use strict';

const GALLERY = {
  id: 'gallery', free: true, zone: 'solar', title: '太陽系展示廳', icon: 'gallery',
  goal: '左右滑一滑，或是點下面的小圖，聽太陽和行星自我介紹！',
  bodies: [
    { id: 'sun', name: '太陽', r: 0.25, chips: ['星星', '會發光', '超級大'], say: '我是太陽，是一顆自己會發光的星星。我好大好大，可以裝下一百多萬個地球！' },
    { id: 'mercury', name: '水星', r: 0.11, chips: ['最小', '離太陽最近', '跑最快'], say: '我是水星，是最小的行星，離太陽最近。我繞太陽跑得最快，八十八天就跑完一圈。' },
    { id: 'venus', name: '金星', r: 0.15, chips: ['最熱', '厚厚的雲', '最亮'], say: '我是金星，是最熱的行星！我身上包著厚厚的雲，把熱氣都關在裡面。在天空中，我是最亮的行星。' },
    { id: 'earth', name: '地球', r: 0.16, chips: ['我們的家', '有水', '有空氣'], say: '我是地球，是我們的家。我有水，也有空氣，所以有好多動物和植物住在這裡。' },
    { id: 'moon', name: '月球', r: 0.1, chips: ['繞著地球', '不會發光', '有坑洞'], say: '我是月球，繞著地球轉。我自己不會發光，是太陽把我照亮的。我身上有好多坑洞。' },
    { id: 'mars', name: '火星', r: 0.13, chips: ['紅色', '最高的火山', '探測車'], say: '我是火星，全身紅紅的，因為我的土裡有很多鐵鏽。我有太陽系最高的火山，還有機器人探測車在我身上探險。' },
    { id: 'jupiter', name: '木星', r: 0.22, chips: ['最大', '氣體', '大紅斑'], say: '我是木星，是最大的行星！我是氣體做的，沒有地面可以站。我身上的大紅斑，是一個吹了好幾百年的大風暴。' },
    { id: 'saturn', name: '土星', r: 0.17, chips: ['漂亮的環', '冰塊和石頭', '衛星最多'], say: '我是土星，有漂亮的環。我的環是好多好多冰塊和石頭組成的。我的衛星，是太陽系裡最多的。' },
    { id: 'uranus', name: '天王星', r: 0.15, chips: ['躺著轉', '很冷', '藍綠色'], say: '我是天王星，我是躺著轉的！我離太陽很遠，所以非常非常冷。我是藍綠色的。' },
    { id: 'neptune', name: '海王星', r: 0.15, chips: ['最遠', '風最強', '深藍色'], say: '我是海王星，是離太陽最遠的行星。我這裡的風，是太陽系裡最強的。我是深藍色的。' },
  ],
  setup(api) {
    const B = GALLERY.bodies, n = B.length;
    const s = { i: 0, from: 0, slide: 0, dir: 1, downX: null, downY: 0, pop: 0, cheer: 0 };
    const first = B.findIndex(b => !Store.data.seen.includes(b.id)); if (first > 0) s.i = first;
    const L = () => { const { W, H } = api, u = SS(api); return { u, cx: W / 2, cy: H * (api.P ? 0.4 : 0.42), ty: H * (api.P ? 0.92 : 0.9), gap: Math.min(64, W * 0.094), tr: Math.min(20, W * 0.036) }; };
    const thumbX = (k, l) => l.cx + (k - (n - 1) / 2) * l.gap;
    const visit = (k, quiet) => {
      k = (k + n) % n; if (k !== s.i) { s.dir = ((k - s.i + n) % n) <= n / 2 ? 1 : -1; s.from = s.i; s.slide = 1; s.i = k; api.sfx.whoosh(); }
      s.pop = 1; const b = B[k], fresh = api.seen(b.id), all = Store.data.seen.length >= n;
      if (fresh && all) { s.cheer = 3; api.sfx.fanfare(); const l = L(); api.burst(l.cx, l.cy, { n: 36, colors: ['#ffd43b', '#ff8fbf', '#74c0fc', '#69db7c'], speed: 1.6 }); api.say(b.say + '太棒了！十個都認識了，你是太陽系小導遊！', { quiet }); }
      else api.say(b.say, { quiet });
    };
    api.button('上一個', () => visit(s.i - 1), { kind: 'soft' });
    api.button('下一個', () => visit(s.i + 1));
    visit(s.i);
    const drawBody = (g, b, x, y, R, t, big) => {
      if (b.id === 'sun') Art.sun(g, x, y, R * 0.72, t, { face: big, mood: 'joy' });
      else Art.planet(g, b.id, x, y, R, t, { face: big, mood: 'happy', glow: false });
    };
    return {
      draw(g, t, dt) {
        const { W, H } = api, l = L(), b = B[s.i];
        s.slide = Math.max(0, s.slide - dt * 3.2); s.pop = Math.max(0, s.pop - dt * 2.5); s.cheer = Math.max(0, s.cheer - dt);
        const e = Ease.out(1 - s.slide), off = (1 - e) * W * 0.9 * s.dir, bob = Math.sin(t * 1.5) * 6;
        if (s.slide > 0) { const p = B[s.from]; g.save(); g.globalAlpha = 1 - e; drawBody(g, p, l.cx - e * W * 0.9 * s.dir, l.cy + bob, l.u * p.r, t, true); g.restore(); }
        const R = l.u * b.r * (1 + 0.08 * Ease.out(s.pop) * Math.sin(s.pop * Math.PI));
        if (b.id === 'moon') { Art.earth(g, l.cx + off - l.u * 0.3, l.cy - l.u * 0.16, l.u * 0.05, t * 0.2, {}); Art.dashRing(g, l.cx + off - l.u * 0.3, l.cy - l.u * 0.16, l.u * 0.33, 'rgba(255,255,255,.25)', 2); }
        drawBody(g, b, l.cx + off, l.cy + bob, R, t, true);
        // 名字
        Art.text(g, b.name, l.cx, H * (api.P ? 0.1 : 0.09), api.P ? 40 : 36, '#fff', { stroke: 'rgba(40,30,90,.75)', strokeW: 7 });
        Art.text(g, `${s.i + 1} / ${n}`, l.cx, H * (api.P ? 0.1 : 0.09) + 34, 15, 'rgba(255,255,255,.8)');
        // 三個重點
        const cyc = l.cy + l.u * 0.25 + 58, cols = ['#ffe066', '#a5d8ff', '#b2f2bb'];
        b.chips.forEach((c, k) => {
          const a = clamp((1 - s.slide) * 3 - k * 0.5, 0, 1); if (a <= 0) return;
          g.save(); g.globalAlpha = a;
          if (api.P) Art.label(g, c, l.cx + (k - 1) * W * 0.31, cyc + (1 - a) * 10, 17, { bg: cols[k], color: '#3b2f6b' });
          else Art.label(g, c, l.cx + (k - 1) * Math.min(190, W * 0.24), cyc + (1 - a) * 10, 18, { bg: cols[k], color: '#3b2f6b' });
          g.restore();
        });
        // 左右箭頭
        g.save(); g.globalAlpha = 0.55 + 0.2 * Math.sin(t * 3);
        Art.arrow(g, W * 0.1, l.cy, W * 0.04, l.cy, '#fff', 6); Art.arrow(g, W * 0.9, l.cy, W * 0.96, l.cy, '#fff', 6); g.restore();
        // 下面的小圖
        for (let k = 0; k < n; k++) {
          const x = thumbX(k, l), on = k === s.i, seen = Store.data.seen.includes(B[k].id);
          Art.circle(g, x, l.ty, l.tr + 5, on ? 'rgba(255,224,102,.95)' : 'rgba(255,255,255,.16)', on ? '#fff' : 'rgba(255,255,255,.4)', 2);
          g.save(); if (!seen && !on) g.globalAlpha = 0.55;
          if (B[k].id === 'sun') Art.sun(g, x, l.ty, l.tr * 0.62, t, { face: false }); else Art.planet(g, B[k].id, x, l.ty, B[k].id === 'saturn' ? l.tr * 0.56 : l.tr * 0.8, t, { glow: false });
          g.restore();
          if (seen) Art.star5(g, x + l.tr * 0.8, l.ty - l.tr * 0.8, 6.5, '#ffd43b', 0, '#e3a400');
        }
        if (s.cheer > 0) { g.save(); g.globalAlpha = Math.min(1, s.cheer); Art.label(g, '★ 太陽系小導遊', l.cx, Math.max(H * (api.P ? 0.1 : 0.09) + 66, l.cy - l.u * 0.3), 22, { bg: '#ffd43b', color: '#6b4a00', border: '#fff' }); g.restore(); }
      },
      down(x, y) { s.downX = x; s.downY = y; },
      up(x, y) {
        if (s.downX === null) return; const dx = x - s.downX, l = L(); s.downX = null;
        if (Math.abs(dx) > 46) { visit(s.i + (dx < 0 ? 1 : -1)); return; }
        if (Math.abs(y - l.ty) < l.tr + 16) { for (let k = 0; k < n; k++) if (Math.abs(x - thumbX(k, l)) < l.gap / 2) { visit(k); return; } }
        if (x < api.W * 0.16 && Math.abs(y - l.cy) < 70) { visit(s.i - 1); return; }
        if (x > api.W * 0.84 && Math.abs(y - l.cy) < 70) { visit(s.i + 1); return; }
        if (dist(x, y, l.cx, l.cy) < l.u * 0.3) { api.sfx.boing(); visit(s.i); }
      },
      auto() { for (let k = 0; k < n; k++) visit(k, true); },
    };
  },
};
