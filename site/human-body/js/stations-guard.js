/* 人體探險館 — 保健隊：牙齒、血液、腎臟 */
'use strict';

/* ================= 10. 刷牙小隊 ================= */
defineStation({
  id: 'teeth', zone: 'guard', title: '刷牙小隊', organ: '牙齒',
  intro: '牙齒上黏了好多髒東西！拖著牙刷，把每一顆牙齒都刷得亮晶晶。', goal: '把每一顆牙都刷乾淨！',
  hint: '把牙刷拖到發亮的牙齒上，來回刷一刷。', hintShort: '刷發亮的那顆牙！',
  setup(ctx) {
    const svg = ctx.svg;
    stageBg(svg, '#ffe3cf', `<ellipse cx="70" cy="150" rx="60" ry="34" fill="#ff9fb5" opacity=".5"/><ellipse cx="530" cy="150" rx="60" ry="34" fill="#ff9fb5" opacity=".5"/>
      <path d="M40 150 Q300 60 560 150 Q590 300 520 400 Q300 520 80 400 Q10 300 40 150Z" fill="#a8323a" stroke="#7a2a2a" stroke-width="6" stroke-linejoin="round"/>
      <path d="M150 400 Q300 300 450 400 Q300 480 150 400Z" fill="#ff8fa3" stroke="#d9607a" stroke-width="4"/><path d="M300 352 V440" stroke="#d9607a" stroke-width="3" stroke-linecap="round"/>`);
    const teeth = [];
    const row = (n, y, up) => { for (let i = 0; i < n; i++) { const x = 300 + (i - (n - 1) / 2) * 70, yy = y + (up ? 1 : -1) * Math.abs(i - (n - 1) / 2) * 7; teeth.push({ x, y: yy, up, dirt: 1 }); } };
    row(6, 178, true); row(6, 356, false);
    teeth.forEach((t, i) => {
      t.g = G(svg, t.x, t.y);
      t.g.innerHTML = `<path d="${t.up ? 'M-30 -40 H30 V16 Q30 42 0 42 Q-30 42 -30 16Z' : 'M-30 40 H30 V-16 Q30 -42 0 -42 Q-30 -42 -30 -16Z'}" fill="#fff" stroke="#9db8d6" stroke-width="4" stroke-linejoin="round"/>`;
      t.dirtG = S('g', {}, t.g);
      const sx = i % 2 ? -1 : 1;
      t.dirtG.innerHTML = `<path d="M-22 ${-18 * sx} q10 -10 20 0 q12 6 22 -4 v26 q-14 12 -26 4 q-12 6 -18 -4z" fill="#e8c84a" opacity=".85"/><circle cx="${-10 * sx}" cy="12" r="7" fill="#b89a2a"/><circle cx="${12 * sx}" cy="-12" r="5" fill="#8a6a3a"/>`;
      t.face = S('g', { opacity: 0 }, t.g); t.face.innerHTML = Art.face(0, t.up ? 4 : -4, 1.1);
    });
    // 小蛀蟲
    const bugs = [teeth[1], teeth[4], teeth[8], teeth[10]].map(t => Art.germ(svg, t.x + 6, t.y + (t.up ? 8 : -8), .7, '#7ac74f'));
    const foam = S('g', { 'pointer-events': 'none' }, svg);
    const okBtn = G(svg, 540, 540, 1, 0, { class: 'bigbtn' });
    okBtn.innerHTML = `<circle cy="5" r="42" fill="#2f9e44"/><circle r="42" fill="#51cf66" stroke="#fff" stroke-width="5"/><path d="M-17 0 l12 13 l22 -26" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const brush = G(svg, 300, 540, 1, -20);
    brush.innerHTML = `<circle cx="0" cy="0" r="56" fill="transparent"/><rect x="-10" y="-6" width="170" height="20" rx="10" fill="#4dabf7" stroke="#2b7fc4" stroke-width="4"/><rect x="-44" y="-10" width="60" height="24" rx="8" fill="#4dabf7" stroke="#2b7fc4" stroke-width="4"/>
      <path d="M-40 -10 v-18 M-30 -10 v-20 M-20 -10 v-18 M-10 -10 v-20 M0 -10 v-18 M10 -10 v-20" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M-40 -24 h50" stroke="#bfe3ff" stroke-width="6" stroke-linecap="round"/>`;
    let rate = 1, clean = 0, sfxT = 0;
    ctx.progress(0, teeth.length);
    const paint = t => { t.dirtG.setAttribute('opacity', t.dirt); };
    const finish = t => {
      t.dirt = 0; paint(t); t.face.setAttribute('opacity', 1); clean++; Sfx.star(); bounce(t.g, 1.15, 260); ctx.progress(clean, teeth.length); ctx.clearHint();
      const sp = S('g', { 'pointer-events': 'none' }, svg); sp.innerHTML = Art.sparkle(t.x + 20, t.y - 22, 12, '#fff'); later(900, () => sp.remove());
      bugs.forEach(b => { if (!b._gone && dist(b._x, b._y, t.x, t.y) < 30) { b._gone = true; tween(400, k => setPos(b, b._x, b._y - 3, .7 * (1 - k), k * 200), Ease.in).then(() => b.remove()); } });
      if (clean === teeth.length) later(300, () => ctx.success('每一顆牙齒都亮晶晶了！細菌都被刷跑了！'));
      else if (clean === 6) ctx.say('刷好一半了！繼續加油。', '刷好一半了！');
    };
    draggable(svg, brush, {
      enabled: () => !ctx.done, snapBack: false, bounds: { x1: 40, y1: 80, x2: 560, y2: 570 },
      onMove: (x, y, step) => {
        const hx = x - 16, hy = y - 22;
        const now = performance.now(); if (step > 1 && now - sfxT > 90) { sfxT = now; Sfx.brush(); }
        teeth.forEach(t => {
          if (t.dirt <= 0 || dist(hx, hy, t.x, t.y) > 50) return;
          t.dirt -= step / 190 * rate; paint(t);
          if (Math.random() < .25) { const b = S('circle', { cx: hx + rand(-24, 24), cy: hy + rand(-20, 20), r: rand(4, 9), fill: '#fff', opacity: .9 }, foam); tween(600, k => { b.setAttribute('opacity', .9 * (1 - k)); b.setAttribute('r', +b.getAttribute('r') + .15); }, Ease.linear).then(() => b.remove()); }
          if (t.dirt <= 0) finish(t);
        });
      },
      onDrop: () => true,
    });
    tappable(okBtn, () => {
      if (ctx.done) return; bounce(okBtn, .9, 160);
      const left = teeth.filter(t => t.dirt > 0);
      if (left.length) { left.forEach(t => shake(t.g, 5, 400)); ctx.fail(`還有 ${left.length} 顆牙齒髒髒的！每一顆都要刷到喔。`, '還有牙齒沒刷！'); }
    });
    ctx.onHint(() => {
      const t = teeth.find(q => q.dirt > 0); if (!t) return false;
      rate = 2.2; ctx.clearHint(); Art.ring(svg, t.x, t.y, 44); Art.finger(svg, brush._x + 4, brush._y + 6);
    });
  },
  quiz: {
    q: '吃完糖果不刷牙，牙齒會怎麼樣？',
    options: [{ t: '容易蛀牙', e: '🦠', ok: true }, { t: '變得更白', e: '✨' }, { t: '馬上長新牙', e: '🌱' }],
  },
  explain: '吃完東西，食物渣渣會黏在牙齒上。嘴巴裡的細菌最愛吃糖，吃飽了就吐出酸酸的東西，把牙齒蛀出小洞。刷牙可以把渣渣和細菌刷掉，所以早上和睡覺前都要刷牙。',
  keys: [['食物渣渣', '渣渣'], ['細菌愛吃糖', '最愛吃糖'], ['酸會蛀牙', '酸酸的'], ['刷牙刷掉', '刷掉'], ['早晚刷牙', '睡覺前']],
  fact: '小朋友有 20 顆乳牙。牙齒最外面那一層，是全身最硬的地方，比骨頭還要硬！', factKey: '20 顆乳牙',
});

/* ================= 11. 白血球保衛戰 ================= */
defineStation({
  id: 'blood', zone: 'guard', title: '白血球保衛戰', organ: '血液',
  intro: '細菌跑進血管裡了！拖著白白的白血球去碰細菌，把八隻細菌通通吃掉！', goal: '拖白血球，吃掉 8 隻細菌！',
  hint: '把白血球拖到細菌上面，碰到就會吃掉。', hintShort: '拖白血球去碰細菌！',
  setup(ctx) {
    const svg = ctx.svg;
    stageBg(svg, '#ffd9dc', `<rect y="70" width="600" height="460" fill="#ff8f98"/><rect y="70" width="600" height="18" fill="#e0606c"/><rect y="512" width="600" height="18" fill="#e0606c"/><rect y="88" width="600" height="424" fill="#ffb3b8"/>`);
    const back = S('g', { opacity: .75 }, svg), mid = S('g', {}, svg);
    const reds = Array.from({ length: 9 }, (_, i) => { const c = Art.redCell(back, rand(0, 600), 120 + (i * 43) % 360 + rand(-10, 10), rand(.7, 1.1)); c._v = rand(26, 50); return c; });
    const NEED = 8; let eaten = 0, escaped = 0, spawnT = 1.2, speed = 1, germs = [];
    const count = T('', 300, 36, 26, svg, { fill: '#b93a48' });
    const wc = Art.whiteCell(svg, 300, 300, 1.25);
    const hitPad = S('circle', { r: 46, fill: 'transparent' }, wc); wc.insertBefore(hitPad, wc.firstChild);
    draggable(svg, wc, { enabled: () => !ctx.done, snapBack: false, bounds: { x1: 40, y1: 110, x2: 560, y2: 490 }, onStart: () => ctx.clearHint(), onDrop: () => true });
    const show = () => { ctx.progress(eaten, NEED); count.textContent = `${eaten} / ${NEED}`; };
    show();
    const COLORS = ['#9b6bff', '#51cf66', '#ffa94d'];
    ctx.cleanup(loop((dt, el) => {
      if (ctx.done) return false;
      reds.forEach(c => { let x = c._x + c._v * dt; if (x > 640) x = -40; setPos(c, x, c._y, c._s); });
      spawnT -= dt;
      if (spawnT <= 0 && germs.length < 3) { spawnT = rand(1.3, 2.2); const g = Art.germ(mid, -30, rand(140, 460), 1, COLORS[Math.floor(rand(0, 3))]); g._v = rand(55, 85); g._ph = rand(0, 6); g._by = g._y; germs.push(g); }
      germs = germs.filter(g => {
        const x = g._x + g._v * speed * dt, y = clamp(g._by + Math.sin(el * 2 + g._ph) * 22, 120, 480);
        setPos(g, x, y, 1, Math.sin(el * 5 + g._ph) * 8);
        if (dist(x, y, wc._x, wc._y) < 58) {
          Sfx.chomp(); eaten++; show();
          const fx = x, fy = y; tween(220, t => setPos(g, lerp(fx, wc._x, t), lerp(fy, wc._y, t), 1 - t), Ease.in).then(() => g.remove());
          if (eaten >= NEED) later(200, () => ctx.success('八隻細菌都被吃掉了！身體安全了！'));
          else if (eaten === 4) ctx.say('吃掉一半了！白血球好厲害。', '還有 4 隻！');
          return false;
        }
        if (x > 640) {
          g.remove(); escaped++;
          if (escaped % 3 === 0) { speed = Math.max(.55, speed - .2); ctx.fail('有細菌溜走了！快把白血球拖過去，擋住牠們。', '別讓細菌溜走！'); }
          return false;
        }
        return true;
      });
    }));
    ctx.onHint(() => {
      speed = .35; ctx.clearHint(); Art.finger(svg, wc._x + 8, wc._y + 14);
      const g = germs[0]; if (g) Art.ring(svg, g._x + 30, g._y, 40);
    });
  },
  quiz: {
    q: '身體裡負責抓細菌的小警察是誰？',
    options: [{ t: '白血球', e: '🛡️', ok: true }, { t: '紅血球', e: '🔴' }, { t: '骨頭', i: 'bones' }],
  },
  explain: '血液裡住著三種小幫手。紅血球最多，負責運送氧氣。白血球是小警察，會把壞細菌吃掉。血小板在受傷的時候，會擠在一起，把傷口堵起來。',
  keys: [['紅血球送氧氣', '紅血球'], ['白血球抓細菌', '白血球'], ['血小板堵傷口', '血小板']],
  fact: '一小滴血裡面，就有上億個紅血球，多到數不完！', factKey: '一滴血有上億個紅血球',
});

/* ================= 12. 尿尿工廠 ================= */
defineStation({
  id: 'kidney', zone: 'guard', title: '尿尿工廠', organ: '腎臟',
  intro: '血液流進腎臟了！點一點黃黃的廢物，把它們濾出來。紅血球是好朋友，不要點喔。', goal: '點黃色廢物，不要點紅血球！',
  hint: '點發亮的黃色廢物。紅色的紅血球不要點。', hintShort: '只點黃色的廢物！',
  setup(ctx) {
    const svg = ctx.svg;
    stageBg(svg, '#fdeee6', `<path d="M300 86 C120 70 30 150 50 262 C66 352 170 392 250 376 C280 370 290 392 300 392 C310 392 320 370 350 376 C430 392 534 352 550 262 C570 150 480 70 300 86Z" fill="#d9817a" stroke="#a8514b" stroke-width="6" stroke-linejoin="round"/>
      <rect x="0" y="176" width="600" height="130" fill="#ffc9c4"/><rect x="0" y="170" width="600" height="8" fill="#a8514b" opacity=".5"/><rect x="0" y="304" width="600" height="8" fill="#a8514b" opacity=".5"/>
      <path d="M284 380 V470 M316 380 V470" stroke="#c9a23a" stroke-width="5"/><rect x="286" y="380" width="28" height="92" fill="#fff3bf"/>`);
    T('腎臟', 300, 126, 26, svg, { fill: '#fff' });
    // 膀胱
    S('defs', { html: '<clipPath id="bladder-clip"><path d="M300 462 C230 462 214 520 232 556 C250 590 350 590 368 556 C386 520 370 462 300 462Z"/></clipPath>' }, svg);
    S('path', { d: 'M300 462 C230 462 214 520 232 556 C250 590 350 590 368 556 C386 520 370 462 300 462Z', fill: '#fff8dc' }, svg);
    const pee = S('rect', { x: 200, y: 590, width: 200, height: 140, fill: '#ffd84d', 'clip-path': 'url(#bladder-clip)' }, svg);
    S('path', { d: 'M300 462 C230 462 214 520 232 556 C250 590 350 590 368 556 C386 520 370 462 300 462Z', fill: 'none', stroke: '#c9a23a', 'stroke-width': 6, 'stroke-linejoin': 'round' }, svg);
    const bFace = S('g', {}, svg); bFace.innerHTML = Art.face(300, 530, 1.4);
    T('膀胱', 420, 540, 24, svg, { fill: '#a8842a' });
    const layer = S('g', {}, svg);
    const NEED = 8; let got = 0, speed = 1, parts = [];
    ctx.progress(0, NEED);
    const waste = (x, y) => {
      const g = G(layer, x, y, 1, 0, { class: 'tap' });
      g.innerHTML = `<circle r="34" fill="transparent"/><path d="M0 -20 C14 -22 22 -10 20 2 C24 14 10 22 0 20 C-12 24 -24 12 -20 0 C-24 -12 -12 -22 0 -20Z" fill="#e6d23a" stroke="#a8961a" stroke-width="3" stroke-linejoin="round"/><path d="M-10 -6 l6 4 M10 -6 l-6 4" stroke="#5a4a10" stroke-width="2.500" stroke-linecap="round"/><circle cx="-6" cy="0" r="2" fill="#5a4a10"/><circle cx="6" cy="0" r="2" fill="#5a4a10"/><path d="M-5 9 q5 -4 10 0" stroke="#5a4a10" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      return g;
    };
    const add = (kind, x) => {
      const y = rand(206, 276);
      const g = kind === 'w' ? waste(x, y) : Art.redCell(layer, x, y, 1.25);
      if (kind === 'r') { g.classList.add('tap'); const pad = S('circle', { r: 30, fill: 'transparent' }, g); g.insertBefore(pad, g.firstChild); }
      const p = { kind, g, v: rand(42, 62), by: y, ph: rand(0, 6), out: false };
      tappable(g, () => {
        if (ctx.done || p.out) return;
        if (kind === 'r') { shake(g, 7, 360); return ctx.fail('那是紅血球，是好朋友，要留在血液裡！只點黃色的廢物。', '紅血球要留下來！'); }
        p.out = true; ctx.clearHint(); Sfx.pop(); got++; ctx.progress(got, NEED);
        const fx = g._x, fy = g._y;
        tween(380, t => setPos(g, lerp(fx, 300, t), lerp(fy, 384, t), lerp(1, .6, t)), Ease.inOut)
          .then(() => tween(420, t => setPos(g, 300, lerp(384, 520, t), .6), Ease.in))
          .then(() => {
            g.remove(); Sfx.bubble();
            const lv = got / NEED; pee.setAttribute('y', lerp(590, 462, lv));
            if (got >= NEED) { bFace.innerHTML = Art.face(300, 530, 1.4, 'open'); later(500, () => { Sfx.flush(); ctx.success('膀胱裝滿了，該去尿尿了！血液變得好乾淨！'); }); }
            else if (got === 4) ctx.say('濾出一半了！膀胱慢慢裝滿了。', '再濾 4 個！');
          });
      });
      parts.push(p); return p;
    };
    ['w', 'r', 'w', 'r', 'w', 'r', 'w'].forEach((k, i) => add(k, 40 + i * 92));
    ctx.cleanup(loop((dt, el) => {
      if (ctx.done) return false;
      parts = parts.filter(p => !p.out || p.g.isConnected);
      parts.forEach(p => {
        if (p.out) return;
        let x = p.g._x + p.v * speed * dt; if (x > 650) x = -50;
        setPos(p.g, x, p.by + Math.sin(el * 1.6 + p.ph) * 10, p.g._s || 1);
      });
      // 補上新的廢物
      const live = parts.filter(p => !p.out && p.kind === 'w').length;
      if (live < Math.min(4, NEED - got)) add('w', -50 - rand(0, 80));
    }));
    ctx.onHint(() => {
      speed = .4;
      const p = parts.filter(q => !q.out && q.kind === 'w' && q.g._x > 30 && q.g._x < 520).sort((a, b) => a.g._x - b.g._x)[0] || parts.find(q => !q.out && q.kind === 'w');
      if (!p) return false;
      ctx.clearHint();
      const ring = Art.ring(svg, p.g._x, p.g._y, 38), fin = Art.finger(svg, p.g._x + 6, p.g._y + 12);
      ctx.cleanup(loop(() => { if (!ring.isConnected || p.out) return false; ring.setAttribute('cx', p.g._x); ring.setAttribute('cy', p.g._y); setPos(fin, p.g._x + 6, p.g._y + 12); }));
    });
  },
  quiz: {
    q: '多喝水，可以幫腎臟做什麼？',
    options: [{ t: '把廢物沖出去', e: '🚿', ok: true }, { t: '讓牙齒變白', i: 'teeth' }, { t: '讓耳朵變大', i: 'ear' }],
  },
  explain: '血液流過全身，會帶著身體不要的廢物。腎臟像濾網，把廢物和多餘的水濾出來，變成尿，存在膀胱裡。乾淨的血，再流回身體。多喝水，腎臟就更容易把廢物沖出去。',
  keys: [['腎臟像濾網', '濾網'], ['廢物變成尿', '變成尿'], ['存在膀胱', '膀胱'], ['多喝水', '多喝水']],
  fact: '我們有兩顆腎臟，形狀像蠶豆，住在腰的後面，一顆大約像拳頭那麼大。', factKey: '兩顆腎臟像蠶豆',
});
