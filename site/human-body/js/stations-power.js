/* 人體探險館 — 能量站：心臟、肺、消化 */
'use strict';

/* ================= 4. 幫心臟打氣 ================= */
defineStation({
  id: 'heart', zone: 'power', title: '心臟打氣', organ: '心臟',
  intro: '點一點心臟，讓它撲通撲通跳，把血送到頭、手和腳。不可以停下來喔！', goal: '一直點心臟，把血送出去！',
  hint: '跟著光圈的節奏，一下一下點心臟，不要停。', hintShort: '一下一下點心臟！',
  setup(ctx) {
    const svg = ctx.svg, HX = 300, HY = 318;
    stageBg(svg, '#ffeef2', `<circle cx="300" cy="318" r="230" fill="#fff" opacity=".55"/>`);
    const targets = [
      { name: '頭', x: 300, y: 82, d: `M${HX} ${HY - 60} L300 130`, icon: 'brain' },
      { name: '手', x: 514, y: 318, d: `M${HX + 62} ${HY} L466 318`, icon: 'senses' },
      { name: '腳', x: 300, y: 540, d: `M${HX} ${HY + 66} L300 494`, icon: 'foot' },
    ];
    const FOOT = `<path d="M34 14 h26 v40 h16 c14 0 20 10 20 20 v8 h-70 c-6 0 -10 -4 -10 -10 v-40 c0 -10 8 -18 18 -18z" fill="#6ec1ff" stroke="#2b7fc4" stroke-width="3.500" stroke-linejoin="round"/><path d="M26 70 h70" stroke="#fff" stroke-width="5"/><path d="M58 46 l14 6 M58 34 l10 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    targets.forEach(t => {
      S('path', { d: t.d, stroke: '#f3a6b4', 'stroke-width': 30, 'stroke-linecap': 'round', fill: 'none' }, svg);
      t.path = S('path', { d: t.d, stroke: '#ffd5dc', 'stroke-width': 20, 'stroke-linecap': 'round', fill: 'none' }, svg);
      t.len = t.path.getTotalLength(); t.got = 0; t.sent = 0;
    });
    const cellLayer = S('g', {}, svg);
    targets.forEach(t => {
      t.badge = G(svg, t.x, t.y);
      t.badge.innerHTML = `<circle r="56" fill="#fff" stroke="#ff9db0" stroke-width="5"/>`;
      svgAt(t.badge, t.icon === 'foot' ? FOOT : Art.icons[t.icon](), 0, -4, 70);
      t.dots = [0, 1, 2].map(i => S('circle', { cx: -22 + i * 22, cy: 44, r: 8, fill: '#fff', stroke: '#d94a6b', 'stroke-width': 3 }, t.badge));
    });
    // 心臟
    const heart = G(svg, HX, HY, 1, 0, { class: 'tap' });
    heart.innerHTML = `<path d="M0 96 C-126 18 -112 -92 -48 -92 C-18 -92 0 -70 0 -52 C0 -70 18 -92 48 -92 C112 -92 126 18 0 96Z" fill="#ff5f7e" stroke="#d43d60" stroke-width="6" stroke-linejoin="round"/><path d="M-70 -50 Q-64 -72 -42 -72" stroke="#ffc1cf" stroke-width="9" fill="none" stroke-linecap="round"/>${Art.face(0, -12, 2.6)}`;
    const beatRing = S('circle', { cx: HX, cy: HY, r: 120, fill: 'none', stroke: '#ffd23f', 'stroke-width': 8, opacity: 0, 'pointer-events': 'none' }, svg);
    const sum = () => targets.reduce((a, t) => a + t.got, 0);
    const draw = () => { targets.forEach(t => t.dots.forEach((d, i) => d.setAttribute('fill', i < t.got ? '#ff5f7e' : '#fff'))); ctx.progress(sum(), 9); };
    draw();
    let last = performance.now(), lastBeat = 0, easy = false, turn = 0;
    const send = t => {
      t.sent++;
      const c = Art.redCell(cellLayer, HX, HY, .9);
      runAlong(t.path, c, 0, t.len, 800, Ease.inOut).then(ok => {
        if (!ok || ctx.done) return c.remove();
        if (t.got < 3) { t.got++; Sfx.bubble(); bounce(t.badge, 1.12, 240); draw(); }
        c.remove();
        const b = Art.redCell(cellLayer, t.x, t.y, .8, true);
        runAlong(t.path, b, t.len, 0, 900, Ease.inOut).then(() => b.remove());
        if (sum() >= 9) return ctx.success('血送到全身了！頭、手、腳都有力氣了！');
        if (t.got === 3 && t.sent === 3) ctx.say(`${t.name}的血送到了！繼續跳！`, '繼續點心臟！');
      });
    };
    tappable(heart, () => {
      if (ctx.done) return;
      const now = performance.now(); if (now - lastBeat < 260) return;
      lastBeat = last = now; Sfx.beat(); bounce(heart, 1.14, 220);
      const open = targets.filter(t => t.sent < 3); if (!open.length) return;
      send(open[turn++ % open.length]);
    });
    // 停太久，血就流不動
    ctx.cleanup(loop(() => {
      if (ctx.done || easy) return;
      const now = performance.now();
      if (now - last > 4800 && sum() > 0) {
        last = now;
        targets.forEach(t => { if (t.got > 0 && t.got < 3) { t.got--; t.sent = Math.max(t.got, t.sent - 1); } });
        draw(); ctx.fail('心臟停下來，血就送不到了！要一直跳、一直跳。', '不要停！一直點');
      }
    }));
    ctx.onHint(() => {
      easy = true; ctx.clearHint(); Art.finger(svg, HX + 30, HY + 40);
      ctx.cleanup(loop((dt, el) => { if (ctx.done) return false; const p = (el % .8) / .8; beatRing.setAttribute('r', lerp(150, 100, p)); beatRing.setAttribute('opacity', p < .85 ? .9 : 0); }));
    });
  },
  quiz: {
    q: '跑步以後，心跳會怎麼樣？',
    options: [{ t: '跳得更快', e: '🏃', ok: true }, { t: '跳得更慢', e: '🐢' }, { t: '停下來休息', e: '😴' }],
  },
  explain: '心臟是很有力氣的幫浦。每跳一下，就把血推出去。血帶著氧氣和營養，送到全身。運動的時候，身體需要更多氧氣，心臟就跳得更快。',
  keys: [['心臟是幫浦', '幫浦'], ['血帶著氧氣', '帶著氧氣'], ['送到全身', '送到全身'], ['運動跳更快', '跳得更快']],
  fact: '你的心臟，大約和你的拳頭一樣大。它一天要跳十萬次左右，都不休息！', factKey: '像拳頭一樣大',
});

/* ================= 5. 深呼吸 ================= */
defineStation({
  id: 'lungs', zone: 'power', title: '深呼吸', organ: '肺',
  intro: '按住下面的按鈕，吸一大口氣，把肺裝滿。再放開，把風車吹起來！要吹三次喔。', goal: '按住吸氣，放開吹風車！',
  hint: '按住按鈕不要放，等肺變成亮亮的綠色，再放開。', hintShort: '按住，變綠再放開！',
  setup(ctx) {
    const svg = ctx.svg;
    stageBg(svg, '#e8f7ff', `<rect y="440" width="600" height="160" fill="#d3efff"/>`);
    const SK = '#ffe3cf', SKD = '#d99a5b';
    const body = S('g', {}, svg);
    body.innerHTML = `<rect x="80" y="150" width="320" height="330" rx="90" fill="${SK}" stroke="${SKD}" stroke-width="4"/>
      <ellipse cx="240" cy="78" rx="78" ry="70" fill="${SK}" stroke="${SKD}" stroke-width="4"/>
      <path d="M164 70 C160 18 210 6 240 6 C270 6 320 18 316 70 C300 44 276 40 258 42 C240 30 200 34 190 46 C176 46 168 56 164 70Z" fill="#7a4a2c" stroke="#5a3520" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="212" cy="84" rx="9" ry="12" fill="#3a2a22"/><circle cx="209" cy="80" r="3.500" fill="#fff"/><ellipse cx="268" cy="84" rx="9" ry="12" fill="#3a2a22"/><circle cx="265" cy="80" r="3.500" fill="#fff"/>
      <ellipse cx="190" cy="106" rx="11" ry="7" fill="#ff9fb5" opacity=".6"/><ellipse cx="290" cy="106" rx="11" ry="7" fill="#ff9fb5" opacity=".6"/>`;
    const mouth = S('ellipse', { cx: 240, cy: 118, rx: 9, ry: 5, fill: '#b5423f' }, svg);
    S('path', { d: 'M240 132 V214 M240 214 L196 250 M240 214 L284 250', stroke: '#8fb8e8', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    S('path', { d: 'M240 132 V214 M240 214 L196 250 M240 214 L284 250', stroke: '#cfe5fb', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    const lungs = S('g', {}, svg);
    const LUNG = 'M-14 -86 C-70 -92 -112 -20 -104 62 C-70 92 -18 78 -14 30Z';
    const lL = S('path', { d: LUNG, fill: '#ffa3b5', stroke: '#e0708a', 'stroke-width': 5, 'stroke-linejoin': 'round' }, lungs);
    const lR = S('path', { d: LUNG, fill: '#ffa3b5', stroke: '#e0708a', 'stroke-width': 5, 'stroke-linejoin': 'round', transform: 'scale(-1 1)' }, lungs);
    const lface = S('g', {}, lungs);
    const dia = S('path', { d: '', stroke: '#c96a4a', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' }, svg);
    T('橫膈膜', 240, 462, 20, svg, { fill: '#c96a4a' });
    // 風車
    S('rect', { x: 484, y: 190, width: 12, height: 260, rx: 6, fill: '#c98a4b' }, svg);
    const wheel = S('g', {}, svg);
    wheel.innerHTML = ['#ff6b8a', '#ffd23f', '#51cf66', '#4dabf7'].map((c, i) => `<path d="M0 0 C10 -40 50 -60 70 -40 C50 -34 30 -16 0 0Z" fill="${c}" stroke="#fff" stroke-width="3" transform="rotate(${i * 90})"/>`).join('') + `<circle r="10" fill="#fff" stroke="#c98a4b" stroke-width="4"/>`;
    const airLayer = S('g', { 'pointer-events': 'none' }, svg);
    // 空氣量
    S('rect', { x: 130, y: 492, width: 340, height: 24, rx: 12, fill: '#fff', stroke: '#9cc4e8', 'stroke-width': 4 }, svg);
    const bar = S('rect', { x: 134, y: 496, width: 0, height: 16, rx: 8, fill: '#4dabf7' }, svg);
    const mark = S('path', { d: '', stroke: '#2f9e44', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    const btn = G(svg, 300, 556, 1, 0, { class: 'bigbtn tap' });
    btn.innerHTML = `<rect x="-120" y="-30" width="240" height="64" rx="32" fill="#d94a6b"/><rect x="-120" y="-36" width="240" height="64" rx="32" fill="#ff6b8a" stroke="#fff" stroke-width="5"/>`;
    const btnText = T('按住吸氣', 0, -4, 28, btn, { fill: '#fff', 'pointer-events': 'none' });
    btn.style.touchAction = 'none';
    let air = 0, holding = false, blowing = false, need = .7, rate = 1 / 1.9, spin = 0, ang = 0, blows = 0, puff = 0;
    const draw = () => {
      const s = lerp(.82, 1.14, air);
      lungs.setAttribute('transform', `translate(240 300) scale(${s.toFixed(3)})`);
      const full = air >= need;
      for (const l of [lL, lR]) { l.setAttribute('fill', full ? '#8be39a' : '#ffa3b5'); l.setAttribute('stroke', full ? '#2f9e44' : '#e0708a'); }
      const mood = holding ? 'open' : 'smile'; if (mood !== lface._m) { lface._m = mood; lface.innerHTML = Art.face(-58, 4, 1.5, mood) + Art.face(58, 4, 1.5, mood); }
      const dy = lerp(400, 436, air);
      dia.setAttribute('d', `M110 ${dy + 14} Q240 ${dy - 34 + air * 26} 370 ${dy + 14}`);
      bar.setAttribute('width', 332 * air); bar.setAttribute('fill', full ? '#51cf66' : '#4dabf7');
      const mx = 134 + 332 * need; mark.setAttribute('d', `M${mx} 486 V522`);
      mouth.setAttribute('rx', blowing ? 7 : holding ? 12 : 9); mouth.setAttribute('ry', blowing ? 7 : holding ? 11 : 5);
    };
    draw(); ctx.progress(0, 3); setPos(wheel, 490, 190);
    const particle = out => {
      const c = S('circle', { r: rand(4, 7), fill: '#fff', stroke: '#9cc4e8', 'stroke-width': 2, opacity: .9 }, airLayer);
      const y0 = 118 + rand(-10, 10);
      const from = out ? [256, y0] : [rand(330, 420), rand(40, 200)], to = out ? [470, 190 + rand(-34, 34)] : [250, 118];
      tween(out ? 420 : 620, t => { c.setAttribute('cx', lerp(from[0], to[0], t)); c.setAttribute('cy', lerp(from[1], to[1], t)); c.setAttribute('opacity', out ? 1 - t * .6 : .3 + t * .6); }, Ease.linear).then(() => c.remove());
    };
    ctx.cleanup(loop(dt => {
      if (holding) { air = Math.min(1, air + dt * rate); puff += dt; if (puff > .12) { puff = 0; particle(false); } }
      else if (blowing) {
        air = Math.max(0, air - dt / .9); spin = Math.min(900, spin + dt * 2600); puff += dt; if (puff > .06) { puff = 0; particle(true); }
        if (air <= 0) {
          blowing = false; blows++; ctx.progress(blows, 3); Sfx.star();
          if (blows >= 3) ctx.success('風車轉了三次！你的肺好有力氣！');
          else ctx.say('風車轉起來了！再吸一大口氣。', '再來一次！');
        }
      } else if (air > 0) air = Math.max(0, air - dt / .5);
      spin *= Math.pow(.35, dt); ang += spin * dt; setPos(wheel, 490, 190, 1, ang % 360);
      draw();
    }));
    const down = e => {
      if (ctx.done || blowing) return; e.preventDefault(); Sfx.unlock();
      holding = true; btnText.textContent = '放開吹氣'; ctx.clearHint(); Sfx.whoosh();
    };
    const up = () => {
      if (!holding) return; holding = false; btnText.textContent = '按住吸氣';
      if (ctx.done) return;
      if (air >= need) { blowing = true; Sfx.blow(); }
      else ctx.fail('吸得太少，風車轉不動！按久一點，把肺吸得飽飽的。', '按久一點再放開！');
    };
    ctx.on(btn, 'pointerdown', down);
    ctx.on(window, 'pointerup', up); ctx.on(window, 'pointercancel', up);
    ctx.on(btn, 'contextmenu', e => e.preventDefault());
    ctx.onHint(() => { need = .45; rate = 1 / 1.1; ctx.point(300, 552, 60); });
  },
  quiz: {
    q: '吸氣的時候，肺會怎麼樣？',
    options: [{ t: '變大', e: '🎈', ok: true }, { t: '變小', e: '🥜' }, { t: '都不會動', e: '🧱' }],
  },
  explain: '吸氣的時候，肺下面的橫膈膜往下拉，肺就變大，空氣被吸進來。吐氣的時候，肺變小，空氣就跑出去。肺把空氣裡的氧氣，交給血液帶走。',
  keys: [['橫膈膜往下', '橫膈膜'], ['肺變大', '肺就變大'], ['肺變小', '肺變小'], ['氧氣交給血液', '氧氣']],
  fact: '你一天大約要呼吸兩萬多次，連睡覺的時候也不會停喔！', factKey: '一天兩萬多次',
});

/* ================= 6. 食物大冒險 ================= */
defineStation({
  id: 'digest', zone: 'power', title: '食物大冒險', organ: '消化',
  intro: '蘋果要去旅行了！照著順序，點一點它要去的地方。先從嘴巴開始。', goal: '照順序點，送食物去旅行！',
  hint: '點發亮的地方，食物就會往下走。', hintShort: '點發亮的地方！',
  setup(ctx) {
    const svg = ctx.svg;
    const SK = '#ffe3cf', SKD = '#d99a5b';
    stageBg(svg, '#fff6e0', `<rect x="120" y="112" width="360" height="520" rx="110" fill="${SK}" stroke="${SKD}" stroke-width="4"/><ellipse cx="300" cy="60" rx="82" ry="72" fill="${SK}" stroke="${SKD}" stroke-width="4"/>
      <path d="M220 52 C216 0 266 -10 300 -10 C334 -10 384 0 380 52 C364 26 340 22 322 24 C300 12 262 16 252 28 C236 28 226 38 220 52Z" fill="#7a4a2c" stroke="#5a3520" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="270" cy="60" rx="8" ry="11" fill="#3a2a22"/><circle cx="267" cy="56" r="3" fill="#fff"/><ellipse cx="330" cy="60" rx="8" ry="11" fill="#3a2a22"/><circle cx="327" cy="56" r="3" fill="#fff"/>`);
    const part = (d, color, dark, w) => { const g = S('g', { opacity: .5 }, svg); S('path', { d, stroke: dark, 'stroke-width': w + 8, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); S('path', { d, stroke: color, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); return g; };
    const D_ESO = 'M300 112 L300 200';
    const D_LARGE = 'M222 506 L196 506 Q172 506 172 482 L172 372 Q172 348 196 348 L404 348 Q428 348 428 372 L428 506 Q428 536 398 536 L326 536 Q300 536 300 560 L300 592';
    const D_SMALL = 'M262 316 C236 344 232 384 300 384 C340 384 376 386 376 408 C376 430 340 432 300 432 C260 432 224 434 224 456 C224 478 260 480 300 480 C340 480 362 486 340 506 L222 506';
    const gLarge = part(D_LARGE, '#f0b08a', '#c9794f', 26);
    const gEso = part(D_ESO, '#ffb3a0', '#d9705c', 20);
    const gStomach = S('g', { opacity: .5 }, svg);
    gStomach.innerHTML = `<path d="M288 196 C288 222 298 232 322 228 C374 216 414 238 404 278 C396 314 340 324 306 306 C290 298 276 308 268 322 L250 312 C258 288 272 272 284 252 C288 238 280 216 280 196Z" fill="#ffb3a0" stroke="#d9705c" stroke-width="4" stroke-linejoin="round"/>`;
    const stFace = S('g', {}, gStomach); stFace.innerHTML = Art.face(346, 268, 1.5);
    const gSmall = part(D_SMALL, '#ffd08a', '#e0963a', 20);
    const gMouth = S('g', { opacity: .5 }, svg);
    gMouth.innerHTML = `<ellipse cx="300" cy="96" rx="26" ry="15" fill="#b5423f" stroke="#7a2a2a" stroke-width="3"/><path d="M280 88 h40 v7 h-40z" fill="#fff"/>`;
    const labels = [['嘴巴', 428, 100], ['食道', 356, 156], ['胃', 448, 262], ['小腸', 300, 408], ['大腸', 384, 568]].map(([s, x, y]) => T(s, x, y, 22, svg, { fill: '#a8663a', opacity: .5, stroke: '#fff6e0', 'stroke-width': 5, 'paint-order': 'stroke' }));
    const route = S('path', { d: 'M300 96 L300 200 C300 236 318 262 346 264 C330 300 290 296 262 316 ' + D_SMALL.slice(D_SMALL.indexOf('C')) + ' ' + D_LARGE.slice(D_LARGE.indexOf('L')), fill: 'none', stroke: 'none' }, svg);
    const food = G(svg, 486, 64);
    const paint = (kind) => {
      food.innerHTML = kind === 'apple' ? `<path d="M0 -12 C-18 -22 -26 0 -18 14 C-12 24 -4 22 0 18 C4 22 12 24 18 14 C26 0 18 -22 0 -12Z" fill="#ff5f5f" stroke="#c93a3a" stroke-width="3" stroke-linejoin="round"/><path d="M0 -12 q2 -10 8 -12" stroke="#7a4a2c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M6 -22 q10 -6 14 2 q-10 4 -14 -2z" fill="#51cf66"/>`
        : kind === 'bits' ? `<circle cx="-8" cy="-4" r="7" fill="#ff7b6b" stroke="#c93a3a" stroke-width="2"/><circle cx="7" cy="-6" r="6" fill="#ffe08a" stroke="#d9a53a" stroke-width="2"/><circle cx="1" cy="7" r="7" fill="#ff7b6b" stroke="#c93a3a" stroke-width="2"/>`
          : kind === 'mush' ? `<path d="M-14 0 C-16 -12 -4 -14 2 -10 C12 -14 18 -4 12 4 C16 12 2 16 -4 10 C-12 14 -18 8 -14 0Z" fill="#ffc94d" stroke="#d9963a" stroke-width="2.500" stroke-linejoin="round"/>`
            : `<path d="M-12 8 C-16 0 -8 -4 -6 -4 C-8 -12 4 -14 4 -8 C12 -10 14 0 10 4 C16 8 10 14 2 12 C-4 16 -12 14 -12 8Z" fill="#9b6a3c" stroke="#6b4423" stroke-width="2.500" stroke-linejoin="round"/>`;
    };
    paint('apple');
    const L = route.getTotalLength();
    const at = (x, y) => nearestLen(route, x, y);
    const steps = [
      { g: gMouth, hit: [300, 92, 46], len: 0, say: '嘴巴！牙齒把蘋果咬得碎碎的。', bub: '咬碎！', kind: 'bits', sfx: 'chomp' },
      { g: gEso, hit: [300, 160, 40], len: at(300, 172), say: '食道！咕嚕一聲，滑下去了。', bub: '滑下去！', kind: 'bits', sfx: 'gulp' },
      { g: gStomach, hit: [340, 262, 66], len: at(346, 264), say: '胃！胃像攪拌機，把食物攪成糊糊的。', bub: '攪一攪！', kind: 'mush', sfx: 'bubble' },
      { g: gSmall, hit: [300, 432, 84], len: at(300, 432), say: '小腸！長長的小腸，把營養吸收進身體裡。', bub: '吸收營養！', kind: 'mush', sfx: 'star' },
      { g: gLarge, hit: null, len: at(428, 440), say: '大腸！把水分吸回來，剩下的就變成便便。', bub: '變成便便！', kind: 'poop', sfx: 'drop' },
    ];
    // 點擊範圍（大腸在最下層）
    const largeHit = S('path', { d: D_LARGE, stroke: 'transparent', 'stroke-width': 52, fill: 'none', 'pointer-events': 'stroke', class: 'hit tap' }, svg);
    const hits = steps.map((s, i) => s.hit ? S('circle', { cx: s.hit[0], cy: s.hit[1], r: s.hit[2], fill: 'transparent', class: 'hit' }, svg) : largeHit);
    svg.appendChild(food);
    let idx = 0, busy = false, cur = 0;
    ctx.progress(0, 5);
    const go = async i => {
      const s = steps[i]; busy = true; ctx.clearHint();
      s.g.setAttribute('opacity', 1); labels[i].setAttribute('opacity', 1);
      if (i === 0) await tween(520, t => setPos(food, lerp(486, 300, t), lerp(64, 96, t) - Math.sin(t * Math.PI) * 30), Ease.inOut);
      else { await runAlong(route, food, cur, s.len, i === 3 || i === 4 ? 1500 : 800); cur = s.len; }
      if (!ctx.alive()) return;
      Sfx[s.sfx](); paint(s.kind); bounce(food, 1.3, 260);
      if (i === 2) { for (let k = 0; k < 4; k++) later(k * 200, () => Sfx.bubble()); tween(900, t => gStomach.setAttribute('transform', `rotate(${Math.sin(t * Math.PI * 6) * 4} 340 262)`), Ease.linear); }
      if (i === 3) for (let k = 0; k < 6; k++) { const sp = S('g', { 'pointer-events': 'none' }, svg); sp.innerHTML = Art.sparkle(0, 0, 9); const a = k * Math.PI / 3; tween(900, t => setPos(sp, 300 + Math.cos(a) * (20 + t * 110), 432 + Math.sin(a) * (10 + t * 60), 1 - t * .5), Ease.out).then(() => sp.remove()); }
      idx = i + 1; ctx.progress(idx, 5);
      await Promise.all([ctx.say(s.say, s.bub), wait(900)]);
      if (!ctx.alive()) return;
      if (idx === 5) {
        await runAlong(route, food, cur, L, 900, Ease.in);
        Sfx.toot(); later(250, () => Sfx.flush()); food.setAttribute('opacity', 0);
        return ctx.success('噗！便便出來了。食物的大冒險完成了！');
      }
      busy = false;
    };
    hits.forEach((h, i) => tappable(h, () => {
      if (ctx.done || busy) return;
      if (i === idx) return go(i);
      if (i < idx) return ctx.fail('這裡已經走過了！食物要繼續往下走。', '往下走！');
      ctx.fail('還沒輪到這裡喔！食物要照順序，一站一站走。', '照順序走！');
    }));
    ctx.onHint(() => {
      if (busy || idx > 4) return false;
      const p = [[300, 92], [300, 160], [340, 262], [300, 432], [428, 440]][idx];
      ctx.point(p[0], p[1], 48);
      return ['先點嘴巴。', '再點食道。', '再點胃。', '再點中間彎彎的小腸。', '最後點外面一圈的大腸。'][idx];
    });
  },
  quiz: {
    q: '食物的營養，主要是在哪裡被吸收的？',
    options: [{ t: '小腸', e: '🌀', ok: true }, { t: '牙齒', i: 'teeth' }, { t: '頭髮', e: '💇' }],
  },
  explain: '食物從嘴巴進去，牙齒先把它咬碎。滑過食道，掉進胃裡，攪成糊糊。長長的小腸把營養吸收起來，交給血液。大腸吸收水分，剩下的變成便便。',
  keys: [['牙齒咬碎', '咬碎'], ['胃攪成糊', '攪成糊糊'], ['小腸吸收營養', '小腸'], ['大腸吸收水分', '大腸']],
  fact: '大人的小腸拉直了，大約有六公尺長，差不多是兩層樓那麼高！', factKey: '小腸約 6 公尺',
});
