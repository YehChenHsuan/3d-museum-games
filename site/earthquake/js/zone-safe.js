/* 地震探險館 — 展區四：地震來了（趴下掩護穩住、找找危險角落、緊急避難包、海嘯往高處跑） */
'use strict';

// 房間背景
function roomBg(g, floorY, wall = '#fff3d6') {
  S('rect', { width: 800, height: 500, fill: wall }, g);
  for (let x = 40; x < 800; x += 80) S('path', { d: `M${x} 0 V${floorY}`, stroke: '#ffe9bd', 'stroke-width': 14 }, g);
  S('rect', { x: -20, y: floorY, width: 840, height: 520 - floorY, fill: '#e0b98a', stroke: OL, 'stroke-width': 4 }, g);
  S('path', { d: `M0 ${floorY + 40} H800 M0 ${floorY + 76} H800`, stroke: '#cfa574', 'stroke-width': 3 }, g);
}

/* ================= 13. 趴下、掩護、穩住 ================= */
defineExhibit({
  id: 'dch', zone: 'safe', title: '趴下、掩護、穩住', icon: 'table',
  goal: '地震來了！用三個動作保護自己！',
  recap: '地震來了：趴下、掩護、穩住。',
  build(ctx) {
    const g = ctx.g, FY = 400;
    roomBg(g, FY);
    S('rect', { x: 70, y: 90, width: 150, height: 120, rx: 8, fill: '#bfe6ff', stroke: OL, 'stroke-width': 4 }, g); S('path', { d: 'M145 90 V210 M70 150 H220', stroke: OL, 'stroke-width': 4 }, g);
    // 書櫃和書
    S('rect', { x: 640, y: 150, width: 120, height: 250, rx: 6, fill: '#d9a066', stroke: OL, 'stroke-width': 4 }, g); S('path', { d: 'M640 235 H760 M640 318 H760', stroke: OL, 'stroke-width': 4 }, g);
    const books = [['#f0674f', 656, 176], ['#5b8def', 684, 170], ['#2bb673', 714, 180], ['#ffd23f', 664, 262], ['#b04fd8', 700, 256]].map(([c, x, y]) => ({ el: S('rect', { x, y, width: 22, height: 235 - y > 80 ? 318 - y - 2 : 235 - y - 2, rx: 3, fill: c, stroke: OL, 'stroke-width': 2.5 }, g), x, y, tx: rand(470, 610), r: rand(60, 110) }));
    // 吊燈
    const lamp = S('g', { transform: 'translate(560 0)' }, g); S('path', { d: 'M0 0 V70', stroke: OL, 'stroke-width': 4 }, lamp); S('path', { d: 'M-34 104 Q0 50 34 104Z', fill: '#ffd23f', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, lamp);
    // 桌子
    S('path', { d: `M216 300 V${FY} M424 300 V${FY}`, stroke: OL, 'stroke-width': 16, 'stroke-linecap': 'round' }, g); S('path', { d: `M216 300 V${FY} M424 300 V${FY}`, stroke: '#c98a5a', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
    S('rect', { x: 190, y: 284, width: 260, height: 20, rx: 8, fill: '#c98a5a', stroke: OL, 'stroke-width': 4 }, g);
    const kid = S('g', {}, g), arm = S('g', {}, g);
    const O = { shirt: '#ffb347' };
    function setKid(pose) {
      arm.innerHTML = '';
      if (pose === 'stand' || pose === 'dizzy' || pose === 'wow') kid.innerHTML = `<g transform="translate(${560 - 70} ${FY - 134}) scale(1.4)">${Art.kidMarkup(Object.assign({ mood: pose === 'stand' ? 'smile' : pose }, O))}</g>`;
      else if (pose === 'crouch') kid.innerHTML = `<g transform="translate(${530 - 65} ${FY - 86}) scale(1.3)">${Art.kidCrouchMarkup(O)}</g>`;
      else { kid.innerHTML = `<g transform="translate(250 ${FY - 76}) scale(1.15)">${Art.kidCrouchMarkup(O)}</g>`; if (pose === 'hold') { S('path', { d: `M272 ${FY - 34} Q240 ${FY - 30} 222 ${FY - 48}`, stroke: OL, 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round' }, arm); S('path', { d: `M272 ${FY - 34} Q240 ${FY - 30} 222 ${FY - 48}`, stroke: '#ffe0c2', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, arm); S('circle', { cx: 218, cy: FY - 50, r: 9, fill: '#ffe0c2', stroke: OL, 'stroke-width': 3 }, arm); } }
    }
    setKid('stand');
    const steps = [
      { id: 'crouch', label: '趴下', ico: 'crouch', pose: 'crouch', say: '趴下！身體壓低，才不會跌倒。下一個動作是什麼？' },
      { id: 'cover', label: '掩護', ico: 'desk', pose: 'cover', say: '掩護！躲到桌子下面，保護頭和脖子。最後一個動作呢？' },
      { id: 'hold', label: '穩住', ico: 'grip', pose: 'hold', say: '穩住！抓緊桌腳，等搖晃停下來！' },
    ];
    const num = S('g', {}, g);
    let step = 0, over = false;
    function act(id) {
      if (over) return;
      if (id === 'run') { over = true; setKid('dizzy'); ctx.fail('搖晃的時候用跑的，會跌倒，還會被掉下來的東西打到', '地震的時候不要跑。先趴下、掩護、穩住'); return; }
      const s = steps[step];
      if (id !== s.id) { ctx.miss(step === 0 ? '還站著會跌倒喔！第一個動作是什麼？' : step === 1 ? '還沒躲好！趴下以後，要先做什麼？' : '已經躲好了，最後要抓緊桌腳！', { max: 3, failText: '順序弄錯三次了', why: '順序是：趴下、掩護、穩住', keep: true }); return; }
      Sfx.pop(); setKid(s.pose); ctx.enable(id, false); ctx.btns[id].classList.add('sel');
      pill(num, 250 + step * 150, 60, `${step + 1} ${s.label}`, { size: 28, fill: '#d9f6e7', w: 136 });
      step++;
      if (step < 3) ctx.say(s.say, { mood: 'happy' }); else finale(s.say);
    }
    async function finale(text) {
      over = true; ctx.lock(true);
      ctx.say(text, { mood: 'happy' });
      await ctx.wait(700);
      ctx.quake(1); Sfx.crash();
      ctx.tween(900, k => lamp.setAttribute('transform', `translate(560 ${k * (FY - 108)}) rotate(${k * 24} 0 90)`), Ease.in).then(() => Sfx.crash());
      books.forEach((b, i) => ctx.wait(200 + i * 160).then(() => ctx.tween(650, k => b.el.setAttribute('transform', `translate(${(b.tx - b.x) * k} ${(FY - 26 - b.y) * k * k}) rotate(${b.r * k} ${b.x + 11} ${b.y + 30})`), Ease.linear)));
      await ctx.wait(2600); ctx.quake(0);
      ctx.success('東西掉了一地，可是你躲在桌子下，一點事都沒有');
    }
    ctx.controls(shuffle([...steps.map(s => ({ id: s.id, label: s.label, ico: s.ico, fn: () => act(s.id) })), { id: 'run', label: '跑出去', ico: 'run', fn: () => act('run') }]));
    if (!ctx.preview) { ctx.quake(.3); Sfx.alarm(); ctx.loop((dt, t) => { if (over) return false; lamp.setAttribute('transform', `translate(560 0) rotate(${Math.sin(t * 5) * 9})`); }); }
    ctx.say('地震來了！照順序做三個動作，保護自己。第一個動作是什麼？', { mood: 'wow' });
    ctx.hint(() => { const s = steps[step]; if (!s) return; ctx.pointBtn(s.id); ctx.say(['第一個動作：趴下！', '第二個動作：掩護！躲到桌子下面。', '第三個動作：穩住！抓緊桌腳。'][step]); });
    ctx.auto = () => steps.forEach(s => act(s.id));
    ctx.autoFail = () => act('run');
  },
  quiz: { q: '地震來了，要先做什麼？', options: [{ t: '趴下、掩護、穩住', i: 'desk', ok: true }, { t: '趕快跑出去', i: 'run' }, { t: '搭電梯下樓', i: 'elevator' }] },
  explain: '地震來了，記住三個動作。趴下，身體壓低才不會跌倒。掩護，躲到桌子下面，保護頭和脖子。穩住，抓緊桌腳，等搖晃停下來。搖的時候不要跑，也不可以搭電梯。',
  keys: ['趴下', '掩護', '穩住'],
  fact: '旁邊沒有桌子的時候，就蹲低，用手或書包保護頭和脖子，離窗戶和櫃子遠一點。', factKey: '沒有桌子怎麼辦',
  anim(g, a) {
    const names = ['趴下', '掩護', '穩住'];
    names.forEach((n, i) => {
      const x = 70 + i * 130, c = S('g', {}, g);
      S('rect', { x: x - 56, y: 50, width: 112, height: 130, rx: 16, fill: '#fff', stroke: OL, 'stroke-width': 3 }, c);
      if (i > 0) { S('rect', { x: x - 44, y: 96, width: 88, height: 9, rx: 3, fill: '#c98a5a', stroke: OL, 'stroke-width': 2.5 }, c); S('path', { d: `M${x - 38} 105 V166 M${x + 38} 105 V166`, stroke: OL, 'stroke-width': 6, 'stroke-linecap': 'round' }, c); }
      S('g', { transform: `translate(${x - 30} ${i ? 118 : 108}) scale(.66)`, html: Art.kidCrouchMarkup({ shirt: '#ffb347' }) }, c);
      if (i === 2) S('circle', { cx: x - 38, cy: 136, r: 7, fill: '#ffe0c2', stroke: OL, 'stroke-width': 2.5 }, c);
      S('circle', { cx: x - 44, cy: 54, r: 15, fill: '#2bb673', stroke: OL, 'stroke-width': 2.5 }, c); S('text', { x: x - 44, y: 61, text: i + 1, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 900, fill: '#fff' }, c);
      aText(g, x, 212, n, { size: 24 }); c.id = ''; c.dataset.i = i;
    });
    const cs = Array.from(g.querySelectorAll('g[data-i]'));
    a.loop((dt, t) => { const k = Math.floor(t / 1.3) % 3; cs.forEach((c, i) => c.setAttribute('transform', i === k ? `translate(0 ${-6 + Math.sin(t * 30) * 1.5})` : '')); });
  },
});

/* ================= 14. 找找危險角落 ================= */
defineExhibit({
  id: 'hazard', zone: 'safe', title: '找找危險角落', icon: 'shelf',
  goal: '找出房間裡四個危險的地方，把它們變安全！',
  recap: '重的放下面，櫃子要固定，床邊和門口不放會倒的東西。',
  home: '回家和爸爸媽媽一起找找看，家裡有沒有危險角落！',
  build(ctx) {
    const g = ctx.g, FY = 410;
    roomBg(g, FY, '#e6f4ff');
    // 門
    const door = S('g', {}, g); S('rect', { x: 690, y: 190, width: 84, height: 220, rx: 6, fill: '#c98a5a', stroke: OL, 'stroke-width': 4 }, door); S('circle', { cx: 706, cy: 305, r: 6, fill: '#ffd23f', stroke: OL, 'stroke-width': 2 }, door);
    const doorX = S('path', { d: 'M704 250 l56 100 m0 -100 l-56 100', stroke: '#e8362a', 'stroke-width': 12, 'stroke-linecap': 'round', opacity: 0 }, g);
    // 書櫃
    S('rect', { x: 50, y: 150, width: 112, height: 260, rx: 6, fill: '#d9a066', stroke: OL, 'stroke-width': 4 }, g); S('path', { d: 'M50 236 H162 M50 322 H162', stroke: OL, 'stroke-width': 4 }, g);
    [[62, 180, '#f0674f'], [86, 174, '#5b8def'], [112, 184, '#2bb673'], [66, 262, '#ffd23f'], [96, 268, '#b04fd8']].forEach(([x, y, c]) => S('rect', { x, y, width: 20, height: (y < 240 ? 236 : 322) - y - 2, rx: 3, fill: c, stroke: OL, 'stroke-width': 2.5 }, g));
    // 床和小熊
    S('rect', { x: 270, y: 350, width: 240, height: 60, rx: 10, fill: '#8fd0ff', stroke: OL, 'stroke-width': 4 }, g); S('rect', { x: 262, y: 300, width: 18, height: 110, rx: 6, fill: '#c98a5a', stroke: OL, 'stroke-width': 4 }, g);
    S('rect', { x: 284, y: 332, width: 74, height: 30, rx: 12, fill: '#fff', stroke: OL, 'stroke-width': 3.5 }, g);
    const bear = S('g', { transform: 'translate(322 318)' }, g); S('circle', { cx: -20, cy: -22, r: 10, fill: '#c98a5a', stroke: OL, 'stroke-width': 3 }, bear); S('circle', { cx: 20, cy: -22, r: 10, fill: '#c98a5a', stroke: OL, 'stroke-width': 3 }, bear); S('circle', { r: 28, fill: '#d9a066', stroke: OL, 'stroke-width': 3.5 }, bear); const bFace = Art.face(bear, 0, 2, .7, 'sleep');
    S('path', { d: 'M350 352 H510 V400 Q430 410 350 400Z', fill: '#ffb7c0', stroke: OL, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
    const count = pill(g, 400, 40, '', { size: 26, fill: '#fff3a6', w: 220 });
    // 四個危險
    const mk = () => S('g', {}, g);
    const pot = mk(); S('path', { d: 'M-30 0 Q-40 -30 -22 -52 H22 Q40 -30 30 0Z', fill: '#8a94a8', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, pot); S('text', { y: -16, text: '重', 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 900, fill: '#fff' }, pot); S('rect', { x: -48, y: -70, width: 96, height: 90, fill: 'transparent' }, pot);
    const frame = mk(); S('path', { d: 'M0 -44 L-30 -30 M0 -44 L30 -30', stroke: OL, 'stroke-width': 2.5 }, frame); S('rect', { x: -46, y: -32, width: 92, height: 68, rx: 4, fill: '#fff', stroke: '#8a5a2a', 'stroke-width': 8 }, frame); S('path', { d: 'M-34 26 L-10 -6 L6 12 L18 0 L36 26Z', fill: '#7cc95a' }, frame); S('circle', { cx: 22, cy: -14, r: 8, fill: '#ffd23f' }, frame); S('rect', { x: -52, y: -50, width: 104, height: 96, fill: 'transparent' }, frame);
    const ward = mk(); S('rect', { x: 0, y: -240, width: 92, height: 240, rx: 6, fill: '#b98a5a', stroke: OL, 'stroke-width': 4 }, ward); S('path', { d: 'M46 -234 V-6', stroke: OL, 'stroke-width': 3 }, ward); S('circle', { cx: 36, cy: -120, r: 5, fill: '#ffd23f', stroke: OL, 'stroke-width': 2 }, ward); S('circle', { cx: 56, cy: -120, r: 5, fill: '#ffd23f', stroke: OL, 'stroke-width': 2 }, ward);
    const bracket = S('path', { d: 'M30 -240 V-258 H62 V-240', stroke: '#5b6ef0', 'stroke-width': 9, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }, ward);
    const boxes = mk(); S('rect', { x: -40, y: -66, width: 80, height: 66, rx: 4, fill: '#e3b77a', stroke: OL, 'stroke-width': 4 }, boxes); S('rect', { x: -28, y: -122, width: 60, height: 56, rx: 4, fill: '#f0c98a', stroke: OL, 'stroke-width': 4 }, boxes); S('path', { d: 'M-40 -40 H40 M-28 -98 H32', stroke: '#b98a5a', 'stroke-width': 5 }, boxes);
    const HZ = [
      { id: 'pot', el: pot, at: [106, 150], to: [106, 408], say: '重重的東西放在最上面，會掉下來砸到人。把它搬到最下面！', set(k, f) { const y = lerp(this.at[1], this.to[1], k); pot.setAttribute('transform', `translate(${106 + f * 96} ${y + f * f * 252}) rotate(${f * 150})`); } },
      { id: 'frame', el: frame, at: [392, 170], to: [215, 250], say: '床的上面掛著畫，掉下來會砸到睡覺的人。把它掛到別的地方！', set(k, f) { frame.setAttribute('transform', `translate(${lerp(392, 215, k)} ${lerp(170, 250, k) + f * f * 150}) rotate(${f * 24})`); } },
      { id: 'ward', el: ward, at: [530, FY], to: [530, FY], say: '高高的衣櫃沒有固定，一搖就會倒。用鐵片把它固定在牆上！', set(k, f) { bracket.setAttribute('opacity', k > .5 ? 1 : 0); ward.setAttribute('transform', `translate(530 ${FY}) rotate(${-72 * f * f})`); } },
      { id: 'boxes', el: boxes, at: [684, FY], to: [214, FY], say: '門口堆了箱子，地震以後會擋住門，逃不出去。把箱子搬走！', set(k, f) { boxes.setAttribute('transform', `translate(${lerp(684, 214, k) + f * 34} ${FY}) rotate(${f * 38})`); doorX.setAttribute('opacity', f > .6 ? 1 : 0); } },
    ];
    let running = false;
    const left = () => HZ.filter(h => !h.fixed).length;
    const refresh = () => count.set(`危險還有 ${left()} 個`);
    HZ.forEach(h => { h.set(0, 0); ctx.tap(h.el, () => fix(h)); });
    refresh();
    function fix(h, quiet) {
      if (running) return;
      if (h.fixed) { Sfx.pop(); ctx.toast('這裡已經安全了！', 'good'); return; }
      h.fixed = true; Sfx.snap(); refresh();
      if (quiet) h.set(1, 0); else ctx.tween(450, k => h.set(k, 0), Ease.out);
      if (quiet) return;
      const n = left();
      ctx.say(h.say + (n ? '' : '四個都找到了！按「搖搖看」！'), { mood: 'happy' });
    }
    [door, bear].forEach(el => ctx.tap(el, () => { Sfx.pop(); ctx.toast('這裡沒問題！再找找別的地方！'); }));
    async function shake() {
      if (running) return; running = true; ctx.lock(true); ctx.clearPoint();
      const bad = HZ.filter(h => !h.fixed);
      ctx.quake(.8); bFace.setMood(bad.length ? 'wow' : 'sleep');
      ctx.say('地震來了！', { mood: 'wow', speak: false });
      if (bad.length) { await ctx.wait(700); Sfx.crash(); await ctx.tween(800, k => bad.forEach(h => h.set(0, k)), Ease.in); if (bad.some(h => h.id === 'frame' || h.id === 'ward')) bFace.setMood('dizzy'); await ctx.wait(900); }
      else await ctx.wait(2600);
      ctx.quake(0);
      if (!bad.length) { bFace.setMood('happy'); ctx.success('地震搖完了，東西都沒有倒，房間很安全'); }
      else ctx.fail(`還有 ${bad.length} 個危險的地方沒處理，東西倒下來了`, '重的東西放下面，高櫃子要固定，床邊和門口不要放會倒的東西', { keep: true, onRetry() { running = false; bad.forEach(h => h.set(0, 0)); bFace.setMood('sleep'); } });
    }
    ctx.controls([{ id: 'go', label: '搖搖看！', cls: 'go', fn: shake }]);
    ctx.say('小熊的房間裡，藏著四個危險的地方。找到了就點一下，把它變安全！都弄好了再按「搖搖看」。');
    ctx.hint(() => {
      const h = HZ.find(x => !x.fixed);
      if (h) { const p = { pot: [106, 120], frame: [392, 170], ward: [576, 290], boxes: [684, 350] }[h.id]; ctx.point(p[0], p[1]); ctx.say('點點看這裡！地震的時候，它會掉下來或倒下來。'); }
      else { ctx.pointBtn('go'); ctx.say('四個危險都處理好了，按「搖搖看」！'); }
    });
    ctx.auto = () => { HZ.forEach(h => fix(h, true)); shake(); };
    ctx.autoFail = () => shake();
  },
  quiz: { q: '重重的東西，應該放在櫃子的哪裡？', options: [{ t: '最下面', i: 'lowshelf', ok: true }, { t: '最上面', i: 'highshelf' }, { t: '床的旁邊', i: 'bed' }] },
  explain: '地震的時候，高高的櫃子會倒，上面的東西會掉下來。所以重的東西要放在下面，櫃子要固定在牆上。床的旁邊和門口，不要放會倒、會掉的東西。',
  keys: [['重的放下面', '重的東西要放在下面'], ['固定', '固定在牆上'], ['床邊', '床的旁邊'], '門口'],
  anim(g, a) {
    const mk = (x, lab, col) => { S('rect', { x: x - 44, y: 60, width: 88, height: 150, rx: 5, fill: '#d9a066', stroke: OL, 'stroke-width': 3 }, g); S('path', { d: `M${x - 44} 110 H${x + 44} M${x - 44} 160 H${x + 44}`, stroke: OL, 'stroke-width': 3 }, g); aText(g, x, 232, lab, { size: 18, fill: col }); return S('g', {}, g); };
    const p1 = mk(110, '會掉下來', '#c2473d'), p2 = mk(290, '很安全', '#168a52');
    [p1, p2].forEach(p => { S('path', { d: 'M-20 0 Q-26 -20 -14 -34 H14 Q26 -20 20 0Z', fill: '#8a94a8', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, p); S('text', { y: -10, text: '重', 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#fff' }, p); });
    p2.setAttribute('transform', 'translate(290 208)');
    a.loop((dt, t) => { const c = t % 3.2, k = clamp((c - 1.2) / .7, 0, 1); p1.setAttribute('transform', `translate(${110 + (c < 1.2 ? Math.sin(t * 34) * 3 : k * 70)} ${60 + k * k * 150}) rotate(${k * 120})`); });
  },
});

/* ================= 15. 緊急避難包 ================= */
defineExhibit({
  id: 'kit', zone: 'safe', title: '緊急避難包', icon: 'bag',
  goal: '幫忙準備避難包，把最需要的東西放進去！',
  recap: '避難包放水、餅乾、手電筒、急救包和哨子。',
  home: '回家看看，家裡的避難包放在哪裡？',
  build(ctx) {
    const g = ctx.g;
    S('rect', { width: 800, height: 500, fill: '#e3f6ea' }, g);
    S('ellipse', { cx: 400, cy: 440, rx: 190, ry: 26, fill: '#c9ead6' }, g);
    // 背包
    const bag = S('g', { transform: 'translate(400 300)' }, g);
    S('path', { d: 'M-50 -110 Q-50 -168 0 -168 Q50 -168 50 -110', stroke: OL, 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' }, bag);
    S('path', { d: 'M-104 -90 Q-110 -120 -70 -120 H70 Q110 -120 104 -90 L116 110 Q118 140 86 140 H-86 Q-118 140 -116 110Z', fill: '#f0674f', stroke: OL, 'stroke-width': 5, 'stroke-linejoin': 'round' }, bag);
    S('ellipse', { cx: 0, cy: -104, rx: 86, ry: 20, fill: '#7a2f24', stroke: OL, 'stroke-width': 4 }, bag);
    S('rect', { x: -66, y: 20, width: 132, height: 84, rx: 16, fill: '#ff8f7a', stroke: OL, 'stroke-width': 4 }, bag);
    const bFace = Art.face(bag, 0, -30, 1.3, 'smile');
    const cnt = S('text', { x: 0, y: 76, text: '0 / 5', 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 900, fill: '#fff' }, bag);
    const ITEMS = [
      { id: 'water', n: '水', ok: 1, say: '水！沒有水喝，人撐不了幾天。放進去！' },
      { id: 'cracker', n: '餅乾', ok: 1, say: '餅乾！不用煮就能吃，也不容易壞。放進去！' },
      { id: 'torch', n: '手電筒', ok: 1, say: '手電筒！停電的時候，可以照亮路。放進去！' },
      { id: 'whistle', n: '哨子', ok: 1, say: '哨子！吹一下，別人就知道你在哪裡。放進去！' },
      { id: 'firstaid', n: '急救包', ok: 1, say: '急救包！受傷的時候可以擦藥、包紮。放進去！' },
      { id: 'icecream', n: '冰淇淋', say: '冰淇淋一下子就融化了，不能放喔！' },
      { id: 'gamepad', n: '電動玩具', say: '電動玩具不能吃也不能喝，沒電就不能玩了，先不帶！' },
      { id: 'tv', n: '電視機', say: '電視機太大太重了，背不動啦！' },
    ];
    const POS = shuffle([[110, 100], [110, 250], [110, 400], [690, 100], [690, 250], [690, 400], [270, 80], [530, 80]]);
    let got = 0, over = false;
    ITEMS.forEach((it, i) => {
      const [x, y] = POS[i], ig = S('g', { transform: `translate(${x} ${y})` }, g);
      S('circle', { r: 62, fill: '#fff', stroke: OL, 'stroke-width': 4 }, ig);
      S('g', { transform: 'translate(-40 -46) scale(.8)', html: ICON[it.id] }, ig);
      label(ig, 0, 56, it.n, { size: 22 });
      it.x = x; it.y = y; it.g = ig;
      ctx.tap(ig, () => pick(it));
    });
    function pick(it, quiet) {
      if (over || it.in) return;
      if (it.ok) {
        it.in = true; got++; Sfx.pop(); bFace.setMood('happy'); it.g.style.pointerEvents = 'none';
        const fin = () => { it.g.setAttribute('opacity', 0); cnt.textContent = `${got} / 5`; Sfx.drop(); };
        if (quiet) fin(); else ctx.tween(480, k => it.g.setAttribute('transform', `translate(${lerp(it.x, 400, k)} ${lerp(it.y, 200, k) - Math.sin(k * Math.PI) * 60}) scale(${1 - k * .65})`), Ease.inOut).then(fin);
        if (got === 5) { over = true; ctx.lock(true); if (!quiet) ctx.say(it.say, { mood: 'happy' }); ctx.wait(quiet ? 100 : 1700).then(() => ctx.success('水、餅乾、手電筒、哨子、急救包，避難包準備好了')); }
        else if (!quiet) ctx.say(it.say, { mood: 'happy' });
      } else {
        bFace.setMood('sad');
        ctx.tween(400, k => it.g.setAttribute('transform', `translate(${it.x + Math.sin(k * Math.PI * 4) * 12} ${it.y})`), Ease.linear);
        ctx.miss(it.say, { max: 3, failText: '放錯三樣東西了', why: '避難包只放最需要、放很久也不會壞的東西：水、餅乾、手電筒、哨子、急救包', keep: true });
      }
    }
    ctx.controls([]);
    ctx.say('地震以後，可能會停水、停電。點一點，把五樣最需要的東西放進避難包！');
    ctx.hint(() => { const it = ITEMS.find(x => x.ok && !x.in); if (!it) return; ctx.point(it.x, it.y); ctx.say(`${it.n}很重要，點一下放進去！`); });
    ctx.auto = () => ITEMS.filter(x => x.ok).forEach(x => pick(x, true));
    ctx.autoFail = () => ITEMS.filter(x => !x.ok).forEach(x => pick(x, true));
  },
  quiz: { q: '被困住的時候，怎麼求救最省力，聲音又大？', options: [{ t: '吹哨子', i: 'whistle', ok: true }, { t: '一直大聲喊', i: 'shout' }, { t: '睡覺等別人來', i: 'sleepy' }] },
  explain: '緊急避難包，要放在門口容易拿的地方。裡面有水、餅乾、手電筒、急救包和哨子。被困住的時候，一直大聲喊，很快就沒力氣了。吹哨子又大聲又省力，救難人員很快就能找到你。',
  keys: ['避難包', '水', '手電筒', '哨子'],
  fact: '水和餅乾會過期，每半年要檢查一次，換成新的。', factKey: '半年檢查一次',
  anim(g, a) {
    S('g', { transform: 'translate(40 60) scale(1.3)', html: ICON.whistle }, g);
    const w = [0, 1, 2].map(i => S('path', { d: `M${190 + i * 34} ${90 - i * 14} q${20 + i * 6} ${34 + i * 14} 0 ${68 + i * 28}`, stroke: '#ff9f1c', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, g));
    S('g', { transform: 'translate(300 86) scale(.8)', html: Art.kidMarkup({ shirt: '#5b8def', mood: 'happy' }) }, g);
    aText(g, 340, 196, '聽到了！', { size: 20, fill: '#168a52' }); aText(g, 100, 216, '嗶——', { size: 24, fill: '#e8590c' });
    a.loop((dt, t) => w.forEach((p, i) => p.setAttribute('opacity', (Math.floor(t * 4) % 4) > i ? 1 : .12)));
  },
});

/* ================= 16. 海嘯往高處跑 ================= */
defineExhibit({
  id: 'tsunami', zone: 'safe', title: '海嘯來了往高處跑', icon: 'tsunami',
  goal: '海邊地震了！快帶大家到安全的地方！',
  recap: '海邊遇到大地震，馬上往高的地方跑。',
  build(ctx) {
    const g = ctx.g;
    S('rect', { width: 800, height: 500, fill: '#cdeeff' }, g); Art.cloud(g, 300, 60, 1); Art.cloud(g, 520, 110, .8);
    // 高山和沙灘
    S('path', { d: 'M470 500 V392 Q520 380 560 300 Q600 200 650 190 H820 V500Z', fill: '#7cc95a', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    S('path', { d: 'M-20 500 V380 Q200 352 480 392 V500Z', fill: '#f2d79a', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    Art.tree(g, 770, 190, 1.2);
    S('path', { d: 'M690 190 V120', stroke: OL, 'stroke-width': 5 }, g); S('rect', { x: 650, y: 84, width: 80, height: 44, rx: 6, fill: '#2bb673', stroke: OL, 'stroke-width': 3.5 }, g); S('path', { d: 'M664 118 L682 96 L694 108 L704 98 L718 118Z', fill: '#fff' }, g);
    S('rect', { x: 560, y: 60, width: 250, height: 150, fill: 'transparent' }, g);
    const sea = S('path', { fill: '#5bb8f5', stroke: '#2f8fd8', 'stroke-width': 4, 'stroke-linejoin': 'round', 'pointer-events': 'none' }, g);
    const drawSea = (edge, lvl, wave = 0) => sea.setAttribute('d', `M-20 500 V${lvl} Q${edge * .3} ${lvl - 8 - wave * .5} ${edge * .62} ${lvl - wave} Q${edge * .9} ${lvl - wave * 1.5} ${edge} ${lvl + 16 - wave * .2} Q${edge + 20} ${lvl + 60} ${edge - 10} 500Z`);
    drawSea(250, 372);
    const bar = gauge(g, 250, 22, 300, 28, '#5bb8f5', '海嘯'); bar.setAttribute('opacity', 0);
    const SAFE = [[640, 190], [705, 190], [585, 262]];
    const who = [
      { x: 300, mk: m => Art.kidMarkup({ girl: true, shirt: '#ff8fbf', mood: m }) },
      { x: 380, mk: m => Art.kidMarkup({ shirt: '#5b8def', hair: '#3b2a2a', mood: m }) },
      { x: 450, mk: m => Art.mooMarkup(m === 'dizzy' ? 'sad' : m) },
    ].map((c, i) => {
      const cg = S('g', {}, g), inner = S('g', {}, cg);
      S('rect', { x: -44, y: -104, width: 88, height: 112, fill: 'transparent' }, cg);
      const o = Object.assign(c, { cg, safe: false, y: 384 - Math.abs(c.x - 380) * .04 });
      o.mood = m => { inner.innerHTML = `<g transform="translate(-45 -86) scale(.9)">${c.mk(m)}</g>`; };
      o.put = (x, y) => { o.px = x; o.py = y; cg.setAttribute('transform', `translate(${x} ${y})`); };
      o.mood('smile'); o.put(c.x, o.y);
      ctx.drag(cg, {
        can: () => !over && started && !o.safe,
        start(p) { Sfx.pick(); g.appendChild(cg); },
        move(p) { o.put(clamp(p.x, 30, 770), clamp(p.y + 30, 80, 470)); },
        end(p) { if (p.x > 548 && p.y < 300) rescue(o); else { Sfx.drop(); const x = clamp(p.x, 270, 470); o.put(x, 384); ctx.toast('這裡太低了！要到高高的山上！'); } },
      });
      return o;
    });
    let over = false, started = false, tLeft = 16;
    function rescue(o, quiet) {
      if (o.safe) return; o.safe = true; Sfx.snap(); o.mood('happy');
      const s = SAFE[who.filter(w => w.safe).length - 1]; o.put(s[0], s[1]);
      const n = who.filter(w => !w.safe).length;
      if (!quiet && n) ctx.say(`安全了！還有 ${n} 個，快！`, { mood: 'happy', speak: false });
      if (!n) tLeft = Math.min(tLeft, .8);
    }
    async function begin() {
      ctx.lock(true); ctx.quake(.8); Sfx.crack(); who.forEach(w => w.mood('wow'));
      ctx.say('大地震！', { mood: 'wow', speak: false });
      await ctx.wait(1500); ctx.quake(0);
      await ctx.tween(1600, k => drawSea(lerp(250, 70, k), lerp(372, 392, k)), Ease.inOut);
      ctx.lock(false); started = true; bar.setAttribute('opacity', 1);
      ctx.say('海水突然退得好遠，海嘯要來了！快把大家拖到高高的山上！', { mood: 'wow' });
      ctx.loop(dt => {
        if (over) return false;
        tLeft -= dt; bar.set(1 - tLeft / 16);
        if (tLeft <= 0) { wave(); return false; }
      });
    }
    async function wave() {
      over = true; ctx.lock(true); ctx.clearPoint(); Sfx.whoosh(); Sfx.rumble(.7);
      const lost = who.filter(w => !w.safe);
      await ctx.tween(1700, k => { drawSea(lerp(70, 560, k), lerp(392, 330, k), Math.sin(k * Math.PI) * 90); lost.forEach(w => { if (lerp(70, 560, k) > w.px - 20) { w.mood('dizzy'); w.put(w.px + 1.5, w.py - .6); } }); }, Ease.in);
      Sfx.splash(); Sfx.rumble(0);
      await ctx.wait(700);
      if (lost.length) ctx.fail('海嘯來了，還有人留在海邊，被海浪沖到了', '海水突然退得很遠，就是海嘯要來了。要馬上把大家帶到高高的山上');
      else ctx.success('海嘯把沙灘都淹沒了，還好大家都在高高的山上');
    }
    ctx.controls([]);
    ctx.say('大家在海邊玩。突然，大地震來了！', { mood: 'wow' });
    if (!ctx.preview) begin();
    ctx.hint(() => { const o = who.find(w => !w.safe); if (!o || !started) return; ctx.swipe(o.px, o.py - 40, 650, 170); ctx.say('按住他，拖到右邊高高的山上！每一個都要帶上去！'); });
    ctx.auto = () => { started = true; who.forEach(w => rescue(w, true)); if (over) return; tLeft = .3; ctx.loop(dt => { if (over) return false; tLeft -= dt; if (tLeft <= 0) { wave(); return false; } }); };
    ctx.autoFail = () => { tLeft = .3; };
  },
  quiz: { q: '在海邊遇到大地震，要怎麼做？', options: [{ t: '趕快往高的地方跑', i: 'hill', ok: true }, { t: '去海邊看海浪', i: 'seawatch' }, { t: '留在沙灘繼續玩', i: 'beach' }] },
  explain: '海底發生大地震，會把海水整個推起來，變成海嘯。海嘯來以前，海水有時候會突然退得好遠。這時候千萬不要去看，要趕快往高的地方跑，越高越好！',
  keys: ['海底', '海嘯', ['退得好遠', '突然退得好遠'], ['往高處跑', '往高的地方跑']],
  fact: '海嘯在大海裡，跑得跟噴射機一樣快！', factKey: '跟噴射機一樣快',
  anim(g, a) {
    S('path', { d: 'M250 240 V180 Q300 170 330 110 Q350 70 400 66 V240Z', fill: '#7cc95a', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    S('path', { d: 'M0 240 V190 Q130 176 256 190 V240Z', fill: '#f2d79a', stroke: OL, 'stroke-width': 3 }, g);
    const sea = S('path', { fill: '#5bb8f5', stroke: '#2f8fd8', 'stroke-width': 3 }, g), k = S('g', {}, g), ar = Art.arrow(g, 250, 150, 320, 80, '#ff6b4a', 8);
    k.innerHTML = `<g transform="scale(.5)">${Art.kidMarkup({ shirt: '#ff8fbf', girl: true, mood: 'brave' })}</g>`;
    a.loop((dt, t) => { const c = t % 5, p = clamp(c / 2.6, 0, 1), w = clamp((c - 2.4) / 1.8, 0, 1), e = c < 2.4 ? lerp(120, 40, p) : lerp(40, 262, w); sea.setAttribute('d', `M0 240 V${196 - w * 20} Q${e * .5} ${188 - w * 60} ${e} ${200 - w * 16} L${e - 6} 240Z`); k.setAttribute('transform', `translate(${lerp(170, 330, p)} ${lerp(142, 26, Ease.inOut(p))})`); ar.setAttribute('opacity', p < 1 ? 1 : .2); });
  },
});
