/* 展區二：蜜蜂與季節 */
'use strict';

/* ---------- 4. 小蜜蜂授粉（3D 草莓園） ---------- */
defineStation({
  id: 'bee-pollinate', zone: 'bee', icon: '🐝', title: '小蜜蜂授粉', sub: '3D 草莓園：幫花結出草莓', is3D: true,
  intro: '點一朵草莓花，小蜜蜂就會飛過去。把花粉帶到每一朵花！',
  async build(ctx) {
    const w = await ctx.three({ bg: '#d6f0ff', target: [0, 0.3, 0], dist: 8.6, pitch: 0.7, yaw: 0.35, yawMin: -1.2, yawMax: 1.4, fogFar: 46 });
    if (!w) return;
    const { THREE, root, toon } = w;
    const ground = new THREE.Mesh(new THREE.BoxGeometry(12, 0.6, 9), toon('#8ed35f')); ground.position.y = -0.3; root.add(ground);
    // 溫室骨架
    const frameMat = toon('#ffffff');
    for (let i = -2; i <= 2; i++) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.05, 4, 20, Math.PI), frameMat); arch.position.set(0, 0, i * 2); root.add(arch);
    }
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8.2), frameMat); ridge.position.y = 4.2; root.add(ridge);
    // 兩排高架床
    [-1.3, 1.3].forEach(z => { const bed = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.5, 1.0), toon('#9a6232')); bed.position.set(0, 0.25, z); root.add(bed);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.06, 0.86), toon('#6b4424')); soil.position.set(0, 0.52, z); root.add(soil); });
    // 蜂箱
    const hive = new THREE.Group(); hive.position.set(-4.4, 0, 2.6); root.add(hive);
    { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.7), toon('#ffd23f')); b.position.y = 0.35; hive.add(b);
      const r = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.8), toon('#e2574c')); r.position.y = 0.76; hive.add(r);
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.05), toon('#5a3a1a')); d.position.set(0, 0.2, 0.36); hive.add(d); w.blob(0.7, hive); }

    // 草莓株
    const flowers = [];
    const spots = [[-2.2, -1.3], [0, -1.3], [2.2, -1.3], [-2.2, 1.3], [0, 1.3], [2.2, 1.3]];
    spots.forEach(([x, z], idx) => {
      const g = new THREE.Group(); g.position.set(x, 0.55, z); root.add(g);
      for (let i = 0; i < 5; i++) { const lf = new THREE.Mesh(w.lib.lowSphere(0.24, 1), toon(i % 2 ? '#3fa52c' : '#52b83a')); lf.scale.set(1.2, 0.3, 0.9); const a = i * 1.26; lf.position.set(Math.cos(a) * 0.28, 0.08, Math.sin(a) * 0.28); lf.rotation.y = -a; g.add(lf); }
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.55, 5), toon('#4c9a2a')); stem.position.y = 0.3; g.add(stem);
      const head = new THREE.Group(); head.position.y = 0.6; g.add(head);
      const petals = new THREE.Group(); head.add(petals);
      for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(w.lib.lowSphere(0.13, 1), toon('#ffffff')); p.scale.set(1, 0.3, 1); const a = i * 1.2566; p.position.set(Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15); petals.add(p); }
      const center = new THREE.Mesh(w.lib.lowSphere(0.1, 1), toon('#ffd23f')); center.position.y = 0.04; head.add(center);
      // 草莓（之後才長出來）
      const berry = new THREE.Group(); berry.position.y = 0.42; berry.scale.setScalar(0.001); g.add(berry);
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 9), toon('#ff3b3b')); fr.rotation.x = Math.PI; berry.add(fr);
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.06, 6), toon('#2f8a24')); top.position.y = 0.2; berry.add(top);
      // 已授粉的光圈
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 4, 18), w.basic('#ffe066')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.62; ring.visible = false; g.add(ring);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.5, 6, 4), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.5; g.add(hit);
      hit.userData.flower = idx;
      flowers.push({ g, head, petals, center, berry, ring, hit, pollinated: false, visited: false });
    });
    w.onFrame((dt, t) => flowers.forEach((f, i) => { f.head.rotation.z = Math.sin(t * 1.5 + i) * 0.08; if (f.ring.visible) f.ring.rotation.z += dt * 1.5; }));

    // 蜜蜂
    const bee = new THREE.Group(); root.add(bee);
    const body = new THREE.Mesh(w.lib.lowSphere(0.22, 1), toon('#ffd23f')); body.scale.set(1.35, 1, 1); bee.add(body);
    [-0.08, 0.1].forEach(x => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.06, 12), toon('#3a2410')); s.rotation.z = Math.PI / 2; s.position.x = x; s.scale.set(1, 1, 0.98); bee.add(s); });
    const headB = new THREE.Mesh(w.lib.lowSphere(0.13, 1), toon('#3a2410')); headB.position.x = 0.32; bee.add(headB);
    const wingMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const wings = [-1, 1].map(s => { const wg = new THREE.Mesh(new THREE.CircleGeometry(0.18, 10), wingMat); wg.scale.set(1.3, 0.8, 1); wg.position.set(0, 0.2, s * 0.14); bee.add(wg); wg.userData.s = s; return wg; });
    const pollen = [-1, 1].map(s => { const p = new THREE.Mesh(w.lib.lowSphere(0.07, 0), toon('#ffb400')); p.position.set(0.02, -0.17, s * 0.12); p.visible = false; bee.add(p); return p; });
    const home = new THREE.Vector3(-4.4, 1.3, 2.6);
    bee.position.copy(home);
    let hover = true;
    w.onFrame((dt, t) => {
      wings.forEach(wg => { wg.rotation.x = wg.userData.s * (0.4 + Math.sin(t * 50) * 0.5); });
      if (hover) bee.position.y += Math.sin(t * 4) * 0.004;
    });

    let carrying = -1, busy = false, count = 0;
    const panel = { };
    ctx.layout('');
    const info = ctx.button('已授粉 0 / 6 朵', () => { ctx.say('點一下 3D 畫面裡的白色草莓花，小蜜蜂就會飛過去。'); }, { icon: '🌼', cls: 'big' });
    const pollenBtn = ctx.button('蜜蜂身上：還沒有花粉', () => { }, { icon: '🐝' });
    pollenBtn.disabled = true;
    ctx.say('這是草莓園的溫室。點一朵白色的草莓花，小蜜蜂就會飛過去採花蜜，順便沾上花粉！');

    function flyTo(to, dur = 1.1) {
      const from = bee.position.clone();
      const mid = from.clone().lerp(to, 0.5); mid.y += 1.4;
      hover = false; Sfx.buzzBee();
      const dir = new THREE.Vector3();
      return w.tween(dur, k => {
        const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const a = from.clone().lerp(mid, e), b = mid.clone().lerp(to, e);
        const p = a.lerp(b, e);
        dir.subVectors(p, bee.position); if (dir.lengthSq() > 1e-6) bee.rotation.y = Math.atan2(-dir.z, dir.x);
        bee.position.copy(p);
      }).then(() => { hover = true; });
    }

    w.onTap(e => {
      if (busy) return;
      const hit = w.pick(e.clientX, e.clientY, flowers.map(f => f.hit), false)[0];
      if (!hit) { Sfx.nope(); ctx.toast('點白色的草莓花喔'); return; }
      visit(hit.object.userData.flower);
    });

    async function visit(i) {
      const f = flowers[i];
      busy = true;
      const tgt = new THREE.Vector3(); f.head.getWorldPosition(tgt); tgt.y += 0.28;
      await flyTo(tgt);
      if (!ctx.alive()) return;
      Sfx.pop();
      await w.tween(0.5, k => { f.head.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.25); });
      if (carrying === -1) {
        carrying = i; pollen.forEach(p => p.visible = true);
        pollenBtn.querySelector('.ctl-text').textContent = '蜜蜂身上：沾滿花粉了！';
        ctx.say('小蜜蜂採花蜜的時候，腳上沾到了黃黃的花粉。現在飛去另一朵花吧！', 'wow');
      } else if (carrying === i && !f.pollinated) {
        ctx.say('這朵花的花粉，要帶到「別的花」才有用喔。換一朵花試試看！', 'think');
      } else {
        if (!f.pollinated) {
          f.pollinated = true; f.ring.visible = true; count++; Sfx.correct();
          info.querySelector('.ctl-text').textContent = `已授粉 ${count} / 6 朵`;
          const lines = ['花粉送到了！這朵花授粉成功！', '又一朵！蜜蜂真是好幫手。', '太棒了，繼續飛！', '快完成了！'];
          ctx.say(lines[Math.min(lines.length - 1, count - 1)], 'happy');
        } else { ctx.say('這朵已經授粉了，換一朵還沒有光圈的花吧！', 'think'); }
        carrying = i; // 又沾上這朵花的花粉
      }
      busy = false;
      if (count >= flowers.length) finishUp();
    }

    ctx.onHint(() => {
      const target = flowers.findIndex((f, i) => !f.pollinated && i !== carrying);
      if (target < 0) return;
      const f = flowers[target];
      f.ring.visible = true; f.ring.material = w.basic('#ff8fbf');
      setTimeout(() => { if (!f.pollinated) f.ring.visible = false; f.ring.material = w.basic('#ffe066'); }, 2400);
      ctx.say(carrying === -1 ? '提示：隨便點一朵花，先讓蜜蜂沾上花粉。' : '提示：粉紅色光圈那一朵，還沒有授粉喔。');
    });

    async function finishUp() {
      busy = true;
      await ctx.wait(600);
      await flyTo(home, 1.4);
      pollen.forEach(p => p.visible = false);
      ctx.say('過了幾天，花瓣掉了，花的中間慢慢長成草莓！');
      await w.moveCam({ yaw: 0.2, pitch: 0.5, dist: 6.5 }, 1);
      Sfx.grow();
      await w.tween(2.6, k => flowers.forEach((f, i) => {
        const a = clamp(k * 2 - i * 0.1, 0, 1), b = clamp(k * 1.6 - 0.5 - i * 0.05, 0, 1);
        f.petals.scale.setScalar(Math.max(0.001, 1 - a)); f.ring.visible = a < 0.5;
        f.center.material = b > 0.2 ? w.toon('#7fd35a') : f.center.material;
        f.berry.scale.setScalar(Math.max(0.001, b)); f.head.position.y = 0.6 - b * 0.12;
      }));
      w.orbit.auto = 0.12;
      await ctx.wait(700);
      if (!ctx.alive()) return;
      await ctx.choice({
        question: '如果都沒有蜜蜂來幫忙，草莓花會怎麼樣',
        options: [
          { label: '比較難結出好草莓', icon: '🍓', ok: true },
          { label: '會長出更多草莓', icon: '➕', why: '剛好相反喔！沒有授粉，花很難變成飽滿的草莓。' },
          { label: '會變成蜜蜂', icon: '🐝', why: '哈哈，花不會變成蜜蜂啦！再想想看。' },
        ],
      });
      ctx.finish({
        title: '花粉搭蜜蜂的便車',
        art: '<div style="font-size:52px;line-height:1.4;text-align:center">🌼🐝🌼<br>➡️🍓</div>',
        points: [
          { icon: '🐝', text: '蜜蜂採花蜜時，身上會沾到<b>花粉</b>，再帶到別的花上，這叫做<b>授粉</b>。' },
          { icon: '🍓', text: '花授粉以後，才能長出<b>飽滿的果實</b>。很多草莓園會請蜜蜂來幫忙。' },
          { icon: '💛', text: '保護蜜蜂，少用會傷害牠們的農藥，我們才有好吃的水果。' },
        ],
        keywords: ['授粉', '花粉', '保護蜜蜂'],
      });
    }
  },
});

/* ---------- 5. 當季水果（2D 分類） ---------- */
defineStation({
  id: 'season-fruit', zone: 'bee', icon: '🍉', title: '當季水果', sub: '台灣什麼季節吃什麼水果？',
  intro: '台灣一年四季都有好吃的水果！把水果拖到它最好吃的季節。',
  async build(ctx) {
    const svg = ctx.svg('0 0 800 500');
    S('rect', { width: 800, height: 500, fill: '#fffaf0' }, svg);
    const seasons = [
      { id: 'spring', name: '春天', icon: '🌸', x: 130, y: 125, c: '#ffd6e7', d: '#e2578f', months: '3–5月' },
      { id: 'summer', name: '夏天', icon: '☀️', x: 370, y: 125, c: '#fff1b8', d: '#c98a00', months: '6–8月' },
      { id: 'autumn', name: '秋天', icon: '🍁', x: 130, y: 372, c: '#ffe0c2', d: '#d9531f', months: '9–11月' },
      { id: 'winter', name: '冬天', icon: '⛄', x: 370, y: 372, c: '#dcefff', d: '#2c6fa6', months: '12–2月' },
    ];
    const zones = seasons.map(s => {
      const g = S('g', { class: 'hot' }, svg); at(g, s.x, s.y);
      const r = S('rect', { x: -110, y: -105, width: 220, height: 210, rx: 30, fill: s.c, stroke: '#fff', 'stroke-width': 8 }, g);
      emoji(g, -60, -58, s.icon, 46);
      label(g, 20, -48, s.name, { size: 32, fill: s.d });
      label(g, 20, -16, s.months, { size: 18, fill: '#8a6f55' });
      const tray = S('g', {}, g);
      return { id: s.id, name: s.name, x: s.x, y: s.y, g, tray, n: 0, hl: on => r.setAttribute('stroke', on ? s.d : '#fff') };
    });
    S('rect', { x: 520, y: 40, width: 250, height: 420, rx: 34, fill: '#fff', stroke: '#f1e4c8', 'stroke-width': 5 }, svg);
    const items = shuffle([
      { e: '🍉', n: '西瓜', ok: ['summer'], why: '西瓜在熱熱的夏天最多、最甜，吃起來好消暑！' },
      { e: '🥭', n: '芒果', ok: ['summer'], why: '台灣的芒果，夏天是盛產季節。' },
      { e: '🍑', n: '水蜜桃', ok: ['summer'], why: '台灣山上的水蜜桃，大多在夏天採收。' },
      { e: '🍍', n: '鳳梨', ok: ['spring', 'summer'], why: '台灣鳳梨春天到夏天最好吃。' },
      { e: '🍓', n: '草莓', ok: ['winter', 'spring'], why: '台灣的草莓喜歡涼涼的天氣，冬天到春天才吃得到！' },
      { e: '🍊', n: '橘子', ok: ['autumn', 'winter'], why: '橘子在秋天到冬天成熟，過年常常看到它。' },
      { e: '🍐', n: '梨子', ok: ['summer', 'autumn'], why: '台灣的梨子大多在夏天到秋天採收。' },
    ]);
    await sortGame(ctx, {
      svg, zones, items, home: { x: 645, y: 230 }, radius: 140, tokenR: 64,
      ask: it => `${it.n}，在哪個季節最好吃？`,
      tray: (z, it) => { const n = z.n++; emoji(z.tray, -70 + (n % 4) * 46, 44 + Math.floor(n / 4) * 46, it.e, 40); },
    });
    if (!ctx.alive()) return;
    ctx.finish({
      title: '吃當季，最新鮮！',
      art: '<div style="font-size:48px;line-height:1.5;text-align:center">🌸🍍 ☀️🍉<br>🍁🍊 ⛄🍓</div>',
      points: [
        { icon: '🗓️', text: '每種水果都有自己的<b>季節</b>，那時候長得最好，叫做<b>當季</b>。' },
        { icon: '😋', text: '當季的水果<b>新鮮、好吃</b>，也比較便宜。' },
        { icon: '🇹🇼', text: '選台灣<b>在地</b>的當季水果，運送的路比較短，對地球比較好。' },
      ],
      keywords: ['當季', '在地', '新鮮'],
    });
  },
});

/* ---------- 6. 食物的旅程（2D 動畫比較） ---------- */
defineStation({
  id: 'food-miles', zone: 'bee', icon: '🚚', title: '食物的旅程', sub: '近的農場，還是很遠的國家？',
  intro: '食物從農場到我們家，要走多遠的路？幫芽芽選一選！',
  async build(ctx) {
    const svg = ctx.svg('0 0 800 500');
    S('rect', { width: 800, height: 500, fill: '#9edcff' }, svg);
    S('path', { d: 'M0 300q200-20 400 0t400 0V500H0z', fill: '#5fb4e8' }, svg);
    // 左邊：台灣（家和農場）
    S('path', { d: 'M150 120q40-30 70 10q20 60 0 130q-20 90-60 130q-30-30-40-110q-10-90 30-160z', fill: '#8ed35f', stroke: '#fff', 'stroke-width': 6 }, svg);
    label(svg, 175, 100, '台灣', { size: 24, fill: '#2f8a24' });
    const houseG = S('g', {}, svg); at(houseG, 190, 330); emoji(houseG, 0, 0, '🏠', 44); label(houseG, 0, 42, '芽芽家', { size: 18 });
    const farmG = S('g', {}, svg); at(farmG, 170, 200); emoji(farmG, 0, 0, '🧑‍🌾', 40); label(farmG, 0, 40, '附近農場', { size: 18 });
    // 右邊：遠方的國家
    S('path', { d: 'M620 80q90-20 160 20v190q-80 30-170 0q-30-100 10-210z', fill: '#e8cf8a', stroke: '#fff', 'stroke-width': 6 }, svg);
    label(svg, 690, 70, '很遠的國家', { size: 22, fill: '#9a6232' });
    const farFarm = S('g', {}, svg); at(farFarm, 690, 180); emoji(farFarm, 0, 0, '🏭', 40);
    const truckPath = S('path', { d: 'M170 220q30 50 20 110', stroke: '#fff', 'stroke-width': 5, fill: 'none', 'stroke-dasharray': '8 8', opacity: 0 }, svg);
    const planePath = S('path', { d: 'M690 170Q470 -30 200 320', stroke: '#fff', 'stroke-width': 5, fill: 'none', 'stroke-dasharray': '10 10', opacity: 0 }, svg);
    const mover = S('g', {}, svg); const moverE = emoji(mover, 0, 0, '🚚', 44); mover.style.display = 'none';
    const smokes = S('g', {}, svg);
    // 下方：二氧化碳量表
    const meter = S('g', { transform: 'translate(260 420)' }, svg);
    S('rect', { x: 0, y: 0, width: 520, height: 64, rx: 20, fill: '#fffdf6', stroke: '#fff', 'stroke-width': 5 }, meter);
    label(meter, 92, 40, '排放的廢氣', { size: 20, fill: '#8a6f55' });
    const bars = S('g', {}, meter);
    const roundT = label(svg, 400, 40, '', { size: 24, fill: '#2c6fa6' });

    async function travel(path, icon, puffs, dur) {
      path.setAttribute('opacity', 1);
      mover.style.display = ''; moverE.textContent = icon;
      const L = path.getTotalLength();
      smokes.innerHTML = '';
      let made = 0;
      await ctx.tween(dur, k => {
        const p = path.getPointAtLength(L * k); at(mover, p.x, p.y);
        if (k * puffs > made && made < puffs) { made++; const s = S('g', {}, smokes); at(s, p.x + 10, p.y - 20); S('circle', { r: 14, fill: '#7d8794', opacity: .75 }, s); S('circle', { cx: 12, cy: -6, r: 11, fill: '#8d97a4', opacity: .75 }, s); }
      }, Ease.inOut);
      mover.style.display = 'none';
    }
    function showBars(a, b) {
      bars.innerHTML = '';
      const row = (x, n, ic) => { emoji(bars, x, 32, ic, 30); for (let i = 0; i < n; i++) { const c = S('circle', { cx: x + 34 + i * 26, cy: 32, r: 11, fill: '#7d8794' }, bars); } };
      row(200, a, '🚚'); row(320, b, '✈️');
    }

    const rounds = [
      { food: '🍓', name: '草莓', local: '附近農場的草莓，坐卡車來', far: '很遠國家的草莓，坐飛機來' },
      { food: '🥬', name: '高麗菜', local: '台灣產的高麗菜，坐卡車來', far: '國外的高麗菜，坐飛機來' },
      { food: '🍌', name: '香蕉', local: '台灣的香蕉，坐卡車來', far: '很遠國家的香蕉，坐飛機來' },
    ];
    for (let r = 0; r < rounds.length; r++) {
      if (!ctx.alive()) return;
      const R = rounds[r];
      roundT.textContent = `第 ${r + 1} 題：芽芽想買${R.name} ${R.food}`;
      const opts = shuffle([
        { label: R.local, icon: '🚚', ok: true },
        { label: R.far, icon: '✈️', why: '飛機要飛好遠，會燒很多油、排出很多廢氣。也可以選近一點的喔！' },
      ]);
      await ctx.choice({ question: `芽芽想買${R.name}，選哪一個比較好呢`, options: opts });
      if (!ctx.alive()) return;
      if (r === 0) {
        ctx.say('我們來比比看！先看卡車從附近農場出發……');
        await travel(truckPath, '🚚', 1, 1600); showBars(1, 0);
        ctx.say('再看飛機從很遠的國家飛過來……');
        await travel(planePath, '✈️', 6, 2800); showBars(1, 6);
        await ctx.say('飛機的路好長，排出的廢氣也多很多！', 'wow');
      } else {
        await travel(truckPath, '🚚', 1, 1200);
        await ctx.say(['答對了！近的食物，路比較短，也比較新鮮。', '沒錯！選在地的，地球會謝謝你！'][r - 1], 'happy');
      }
    }
    ctx.finish({
      title: '食物也要旅行',
      art: '<div style="font-size:52px;line-height:1.4;text-align:center">🧑‍🌾🚚🏠<br>🏭✈️✈️✈️</div>',
      points: [
        { icon: '🗺️', text: '食物從產地送到我們家走的路程，叫做<b>食物里程</b>。' },
        { icon: '✈️', text: '從很遠的地方用<b>飛機</b>運來，要用很多油，排出很多<b>廢氣</b>。' },
        { icon: '🚚', text: '選<b>在地</b>、<b>當季</b>的食物，路程短、比較新鮮，也幫助附近的農夫。' },
      ],
      keywords: ['食物里程', '在地', '減少廢氣'],
    });
  },
});
