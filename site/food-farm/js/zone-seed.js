/* 展區一：種子長大 */
'use strict';

/* ---------- 1. 種一顆種子（3D） ---------- */
defineStation({
  id: 'seed-grow', zone: 'seed', icon: '🌱', title: '種一顆種子', sub: '3D 菜園：挖洞、播種、澆水', is3D: true,
  intro: '我們來種番茄！照順序用右邊的工具，把種子種下去。',
  async build(ctx) {
    const w = await ctx.three({ bg: '#bfe8ff', target: [0, 0.6, 0], dist: 8.2, pitch: 0.52, yaw: 0.6, autoSpin: 0.06 });
    if (!w) return;
    const { THREE, root, toon } = w;

    /* 小島＋菜圃 */
    const island = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.6, 0.9, 28), toon('#78c850'));
    island.position.y = -0.45; root.add(island);
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(4.62, 4.0, 1.1, 28), toon('#b8814a')); cliff.position.y = -1.4; root.add(cliff);
    const soilMat = new THREE.MeshToonMaterial({ color: '#a8703e', gradientMap: w.toon('#fff').gradientMap });
    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 2.2), soilMat); bed.position.y = 0.18; root.add(bed);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.28, 2.5), toon('#8a5a2e')); rim.position.y = 0.1; root.add(rim);
    for (let i = 0; i < 10; i++) { // 圍籬
      const a = i / 10 * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.16), toon('#e9c48a'));
      post.position.set(Math.cos(a) * 4.3, 0.3, Math.sin(a) * 4.3); root.add(post);
    }
    const tree = (x, z, s = 1) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); root.add(g);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1, 7), toon('#9a6232')); t.position.y = 0.5; g.add(t);
      const c = new THREE.Mesh(w.lib.lowSphere(0.75, 1), toon('#4cae3a')); c.position.y = 1.35; g.add(c);
      w.blob(0.8, g);
    };
    tree(-3.2, -1.6, 1.1); tree(3.0, -2.2, 0.9); tree(2.6, 2.4, 0.8);
    const sunGroup = new THREE.Group(); root.add(sunGroup);
    const sunBall = new THREE.Mesh(w.lib.lowSphere(0.55, 2), w.basic('#ffd84a')); sunGroup.add(sunBall);
    sunGroup.position.set(-4, -1, -5);
    for (let i = 0; i < 3; i++) { // 雲
      const c = new THREE.Group(); c.position.set(-5 + i * 4.5, 4 + i * 0.4, -6);
      [[0, 0, .7], [.7, .1, .55], [-.7, 0, .5]].forEach(([x, y, r]) => { const m = new THREE.Mesh(w.lib.lowSphere(r, 1), w.basic('#ffffff')); m.position.set(x, y, 0); c.add(m); });
      root.add(c); w.onFrame((dt, t) => { c.position.x = -6 + ((t * 0.25 + i * 4.5) % 13); });
    }

    /* 會變化的物件 */
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.05, 16), toon('#4a2c14')); hole.position.y = 0.37; hole.scale.set(0.01, 1, 0.01); root.add(hole);
    const pile = new THREE.Mesh(w.lib.lowSphere(0.3, 1), toon('#8a5a2e')); pile.scale.set(1, 0.5, 1); pile.position.set(0.8, 0.36, 0.4); pile.visible = false; root.add(pile);
    const seed = new THREE.Mesh(w.lib.lowSphere(0.12, 1), toon('#f0dc9a')); seed.scale.set(1, 0.7, 0.8); seed.position.set(0, 2.5, 0); seed.visible = false; root.add(seed);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), soilMat); mound.position.y = 0.36; mound.scale.set(0.01, 0.01, 0.01); root.add(mound);
    const drops = []; for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(w.lib.lowSphere(0.06, 0), w.basic('#5cc8ff')); d.visible = false; root.add(d); drops.push(d); }
    const can = new THREE.Group(); can.visible = false; root.add(can);
    { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.5, 12), toon('#5aa9e6')); can.add(body);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.7, 6), toon('#5aa9e6')); spout.position.set(0.42, 0.1, 0); spout.rotation.z = -1.0; can.add(spout); }
    can.position.set(-0.9, 1.5, 0);

    /* 番茄苗（一開始藏起來） */
    const plant = new THREE.Group(); plant.position.y = 0.4; root.add(plant);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1, 7), toon('#4c9a2a')); stem.position.y = 0.5; plant.add(stem);
    const leaves = [];
    for (let i = 0; i < 6; i++) {
      const lf = new THREE.Mesh(w.lib.lowSphere(0.26, 1), toon(i % 2 ? '#5cbf38' : '#6fd14f')); lf.scale.set(1.3, 0.25, 0.7);
      const h = 0.25 + i * 0.22, a = i * 2.3; lf.position.set(Math.cos(a) * 0.3, h, Math.sin(a) * 0.3); lf.rotation.y = -a; lf.userData.h = h;
      plant.add(lf); leaves.push(lf);
    }
    const flowers = [], fruits = [];
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.5, h = 0.75 + (i % 2) * 0.35;
      const f = new THREE.Mesh(w.lib.lowSphere(0.09, 1), toon('#ffd23f')); f.position.set(Math.cos(a) * 0.28, h, Math.sin(a) * 0.28); plant.add(f); flowers.push(f);
      const fr = new THREE.Mesh(w.lib.lowSphere(0.17, 1), toon('#ff4a3a')); fr.position.copy(f.position); fr.position.y -= 0.08; plant.add(fr); fruits.push(fr);
    }
    const grow = (stage) => { // stage 0..1 平滑長大
      const s = Math.max(0.001, stage);
      stem.scale.set(1, Math.min(1, s * 1.3) * 1.2 + 0.001, 1); stem.position.y = stem.scale.y * 0.5;
      leaves.forEach((lf, i) => { const k = clamp((s * 1.3 - i * 0.13) * 3, 0, 1); lf.scale.set(1.3 * k + 0.001, 0.25 * k + 0.001, 0.7 * k + 0.001); });
    };
    grow(0); flowers.forEach(f => f.scale.setScalar(0.001)); fruits.forEach(f => f.scale.setScalar(0.001));
    w.onFrame((dt, t) => { plant.rotation.z = Math.sin(t * 1.6) * 0.03; });

    /* 工具與順序 */
    const steps = [
      { id: 'dig', icon: '🪏', label: '挖一個洞', say: '先用鏟子挖一個小洞。' },
      { id: 'seed', icon: '🌰', label: '放進種子', say: '把種子輕輕放進洞裡。' },
      { id: 'cover', icon: '🟫', label: '蓋上薄土', say: '蓋上一層薄薄的土。' },
      { id: 'water', icon: '💧', label: '澆水', say: '澆一點水，讓土濕濕的。' },
      { id: 'sun', icon: '☀️', label: '等太陽', say: '接下來，交給陽光和時間！' },
    ];
    let next = 0, busy = false;
    ctx.layout('grid2');
    const order = shuffle(steps.slice());
    const btns = {};
    order.forEach(s => { btns[s.id] = ctx.button(s.label, () => tryStep(s), { icon: s.icon, cls: 'tool' }); });
    ctx.onHint(() => { const s = steps[next]; if (!s) return; btns[s.id].classList.add('pulse'); ctx.say(`提示：下一步是「${s.label}」。`, 'talk'); });
    ctx.say('我們來種番茄！先想一想，種種子的第一步是什麼？照順序按右邊的工具。');

    async function tryStep(s) {
      if (busy) return;
      const want = steps[next];
      if (s.id !== want.id) {
        ctx.mistake(); Sfx.nope(); btns[s.id].classList.add('shake'); setTimeout(() => btns[s.id].classList.remove('shake'), 400);
        const why = { seed: '還沒有洞可以放種子喔！', cover: '要先有種子，才能蓋土喔。', water: '先把種子種好，再來澆水。', sun: '種子還沒種下去呢！', dig: '洞已經挖好了。' }[s.id];
        ctx.say(why || '順序不對，再想想看！', 'think'); return;
      }
      busy = true; Sfx.unlock(); btns[s.id].classList.remove('pulse'); btns[s.id].classList.add('done'); btns[s.id].disabled = true;
      ctx.say(s.say);
      if (s.id === 'dig') { Sfx.dig(); pile.visible = true; await w.tween(0.7, k => { hole.scale.set(k + 0.01, 1, k + 0.01); pile.scale.set(k, k * 0.5, k); }); }
      if (s.id === 'seed') { seed.visible = true; Sfx.pop(); await w.tween(0.8, k => { seed.position.y = 2.5 - 2.12 * Ease.bounce(k); seed.rotation.z = k * 3; }); }
      if (s.id === 'cover') { Sfx.dig(); await w.tween(0.7, k => { mound.scale.set(k + 0.01, k * 0.6 + 0.01, k + 0.01); pile.scale.setScalar(Math.max(0.01, 1 - k)); hole.scale.set(Math.max(0.01, 1 - k), 1, Math.max(0.01, 1 - k)); }); seed.visible = false; pile.visible = false; }
      if (s.id === 'water') {
        can.visible = true; Sfx.water();
        await w.tween(0.4, k => { can.rotation.z = -0.6 * k; });
        drops.forEach((d, i) => { d.userData.t = -i * 0.08; d.visible = true; });
        const wet = new THREE.Color('#7a4a24'), dry = new THREE.Color('#a8703e');
        await w.tween(1.6, k => {
          drops.forEach(d => { const tt = ((k * 1.6 + d.userData.t) % 0.5) / 0.5; d.position.set(0.18 + Math.sin(d.id) * 0.1, 1.3 - tt * 0.95, Math.cos(d.id) * 0.1); d.visible = tt > 0 && k < 0.95; });
          soilMat.color.copy(dry).lerp(wet, k);
        });
        drops.forEach(d => d.visible = false);
        await w.tween(0.3, k => { can.rotation.z = -0.6 * (1 - k); }); can.visible = false;
      }
      if (s.id === 'sun') {
        await w.moveCam({ yaw: 0.2, pitch: 0.35, dist: 6.2, target: [0, 1.0, 0] }, 1.2);
        // 太陽升起、天色變亮；一天一天過去，苗慢慢長大
        Sfx.grow();
        await w.tween(1.4, k => { sunGroup.position.set(-4 + k * 3, -1 + k * 7, -5); });
        ctx.say('一天、兩天……種子喝了水，有了空氣和溫暖，冒出小芽了！');
        await w.tween(3.2, k => { grow(k * 0.55); mound.scale.y = Math.max(0.2, 0.6 - k * 0.3); });
        ctx.say('有陽光，葉子就能自己做養分，越長越高。');
        await w.tween(3.0, k => { grow(0.55 + k * 0.45); });
        Sfx.pop(); ctx.say('開花了！');
        await w.tween(1.2, k => flowers.forEach((f, i) => f.scale.setScalar(Math.max(0.001, clamp(k * 1.5 - i * 0.15, 0, 1)))));
        await ctx.wait(700); Sfx.grow();
        ctx.say('花謝了以後，結出紅通通的番茄！');
        await w.tween(1.6, k => { flowers.forEach(f => f.scale.setScalar(Math.max(0.001, 1 - k))); fruits.forEach((f, i) => f.scale.setScalar(Math.max(0.001, clamp(k * 1.4 - i * 0.12, 0, 1)))); });
        w.orbit.auto = 0.12;
      }
      next++; busy = false;
      if (next < steps.length) { if (next === 1) ctx.say('很好！下一步呢？', 'happy'); }
      else quiz();
    }

    async function quiz() {
      await ctx.wait(1200);
      if (!ctx.alive()) return;
      ctx.clearControls();
      await ctx.choice({
        question: '種子要「發芽」，最需要哪些東西',
        options: [
          { label: '水、空氣、溫暖', icon: '💧', ok: true },
          { label: '只要有糖', icon: '🍬', why: '種子不吃糖喔！種子自己帶著一點養分，發芽要靠水、空氣和溫暖。' },
          { label: '只要很多肥料', icon: '🧴', why: '肥料太多反而會傷到小芽。發芽最需要的是水、空氣和溫暖。' },
        ],
      });
      ctx.finish({
        title: '種子怎麼長成番茄？',
        art: '<div style="font-size:54px;line-height:1.4;text-align:center">🌰➡️🌱<br>➡️🌼➡️🍅</div>',
        points: [
          { icon: '💧', text: '種子要<b>發芽</b>，需要<b>水、空氣</b>和<b>適當的溫度</b>。' },
          { icon: '☀️', text: '長出葉子後，植物靠<b>陽光</b>在葉子裡做養分，才會長大。' },
          { icon: '🍅', text: '植物先<b>開花</b>，花謝了才<b>結果實</b>，果實裡又有新的種子。' },
        ],
        keywords: ['發芽', '陽光', '開花結果'],
      });
    }
  },
});

/* ---------- 2. 我們吃植物的哪裡（2D 拖曳） ---------- */
defineStation({
  id: 'plant-parts', zone: 'seed', icon: '🥕', title: '吃植物的哪裡？', sub: '根、莖、葉、花、果實、種子',
  intro: '我們吃的蔬菜，是植物的哪個部位？把食物拖到對的地方！',
  async build(ctx) {
    const svg = ctx.svg('0 0 800 500');
    // 背景與植物
    S('rect', { width: 800, height: 500, fill: '#eaf7ff' }, svg);
    S('rect', { y: 330, width: 800, height: 170, fill: '#c78a52' }, svg);
    S('path', { d: 'M0 330h800', stroke: '#7cc65a', 'stroke-width': 10 }, svg);
    const P = S('g', {}, svg);
    S('path', { d: 'M250 330q-6 40-30 70M250 330q4 50 -6 92M250 330q14 36 40 64M232 372q-20 4-34 20M276 372q16 8 26 26', stroke: '#e6c9a0', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, P);
    S('path', { d: 'M250 332V110', stroke: '#4c9a2a', 'stroke-width': 12, 'stroke-linecap': 'round' }, P);
    [[250, 280, -1], [250, 230, 1], [250, 180, -1]].forEach(([x, y, s]) => S('path', { d: `M${x} ${y}q${s * 50}-40 ${s * 96}-14q${-s * 40} 36 ${-s * 96} 14z`, fill: '#6fd14f', stroke: '#2f8a24', 'stroke-width': 4 }, P));
    S('path', { d: 'M250 150q-30-10-42-40', stroke: '#4c9a2a', 'stroke-width': 7, fill: 'none' }, P);
    const fl = S('g', { transform: 'translate(204 104)' }, P);
    for (let i = 0; i < 5; i++) S('ellipse', { cx: 0, cy: -14, rx: 9, ry: 15, fill: '#ffe066', stroke: '#e3a400', 'stroke-width': 2, transform: `rotate(${i * 72})` }, fl);
    S('circle', { r: 8, fill: '#ff9f43' }, fl);
    S('path', { d: 'M250 200q34 6 52 30', stroke: '#4c9a2a', 'stroke-width': 7, fill: 'none' }, P);
    S('circle', { cx: 308, cy: 250, r: 30, fill: '#ff4a3a', stroke: '#c0392b', 'stroke-width': 4 }, P);
    S('path', { d: 'M296 222l12 8 12-8', stroke: '#2f8a24', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, P);
    // 切開的果實，看得到種子
    const cut = S('g', { transform: 'translate(392 214)' }, P);
    S('circle', { r: 28, fill: '#ff6b5a', stroke: '#c0392b', 'stroke-width': 4 }, cut);
    S('circle', { r: 18, fill: '#ffb3a6' }, cut);
    [[-8, -6], [6, -8], [-2, 8], [10, 4], [-10, 6]].forEach(([x, y]) => S('ellipse', { cx: x, cy: y, rx: 3.5, ry: 5, fill: '#fff6c8', stroke: '#c9a24a', 'stroke-width': 1 }, cut));
    S('path', { d: 'M338 246l26-20', stroke: '#c0392b', 'stroke-width': 3, 'stroke-dasharray': '5 5' }, P);

    const parts = [
      { id: 'root', name: '根', x: 120, y: 420 },
      { id: 'stem', name: '莖', x: 120, y: 300 },
      { id: 'leaf', name: '葉', x: 430, y: 100 },
      { id: 'flower', name: '花', x: 100, y: 120 },
      { id: 'fruit', name: '果實', x: 330, y: 330 },
      { id: 'seed', name: '種子', x: 480, y: 280 },
    ];
    const lines = { root: [250, 400], stem: [250, 300], leaf: [320, 180], flower: [204, 104], fruit: [308, 266], seed: [400, 230] };
    const zones = {};
    parts.forEach(p => {
      const [lx, ly] = lines[p.id];
      S('path', { d: `M${p.x} ${p.y}L${lx} ${ly}`, stroke: '#ffffffcc', 'stroke-width': 4, 'stroke-dasharray': '6 6' }, svg);
      const g = S('g', { class: 'hot' }, svg); at(g, p.x, p.y);
      const c = S('circle', { r: 46, fill: '#fff', stroke: ctx.zone.color, 'stroke-width': 6 }, g);
      label(g, 0, 9, p.name, { size: p.name.length > 1 ? 26 : 32, fill: ctx.zone.dark });
      const tray = S('g', {}, g);
      zones[p.id] = { g, c, tray, n: 0, ...p };
      g.addEventListener('click', () => answer(p.id));
    });

    // 右邊的「今天的食物」
    const panel = S('g', { transform: 'translate(650 250)' }, svg);
    S('rect', { x: -130, y: -150, width: 260, height: 300, rx: 30, fill: '#fffdf6', stroke: '#fff', 'stroke-width': 8 }, panel);
    label(panel, 0, -112, '拖我到對的部位', { size: 20, fill: '#8a6f55' });
    const tok = S('g', { class: 'tok' }, svg);
    const tokBg = S('circle', { r: 62, fill: '#fff6cf', stroke: '#ffb400', 'stroke-width': 5 }, tok);
    const tokE = emoji(tok, 0, -4, '🥕', 74);
    const tokName = label(panel, 0, 118, '', { size: 30 });
    const countT = label(svg, 650, 40, '', { size: 22, fill: '#8a6f55' });

    const foods = shuffle([
      { e: '🥕', n: '紅蘿蔔', a: 'root', why: '紅蘿蔔是又粗又長的「根」，把養分存在裡面。' },
      { e: '🍠', n: '地瓜', a: 'root', why: '地瓜是根長胖了，叫做「塊根」。' },
      { e: '🥔', n: '馬鈴薯', a: 'stem', why: '想不到吧！馬鈴薯長在土裡，卻是「莖」喔，它的芽眼會長出新芽。' },
      { e: '🥬', n: '高麗菜', a: 'leaf', why: '高麗菜是一層一層包起來的「葉子」。' },
      { e: '🥦', n: '青花菜', a: 'flower', why: '青花菜一粒一粒的，是還沒開的「花」苞。' },
      { e: '🍅', n: '番茄', a: 'fruit', why: '番茄是花謝了以後長出來的「果實」。' },
      { e: '🌽', n: '玉米粒', a: 'seed', why: '一顆一顆的玉米粒，都是玉米的「種子」。' },
    ]);
    let i = 0, lock = false;
    const home = { x: 650, y: 245 };
    const place = (x, y) => at(tok, x, y);
    function showFood() {
      const f = foods[i];
      tokE.textContent = f.e; tokName.textContent = f.n; countT.textContent = `第 ${i + 1} / ${foods.length} 個`;
      place(home.x, home.y); tok.style.opacity = 1;
      ctx.say(`${f.n}，是植物的哪個部位？`);
    }
    function nearest(p) {
      let best = null, bd = 1e9;
      for (const z of Object.values(zones)) { const d = dist(p.x, p.y, z.x, z.y); if (d < bd) { bd = d; best = z; } }
      return bd < 80 ? best : null;
    }
    draggable(tok, svg, {
      onStart: p => { if (lock) return; tok.classList.add('dragging'); Sfx.pick(); return { x: p.x - home.x, y: p.y - home.y }; },
      onMove: p => { if (!lock) place(p.x, p.y); Object.values(zones).forEach(z => z.c.setAttribute('fill', nearest(p) === z ? ctx.zone.soft : '#fff')); },
      onEnd: p => { tok.classList.remove('dragging'); Object.values(zones).forEach(z => z.c.setAttribute('fill', '#fff')); if (lock) return; const z = nearest(p); if (z) answer(z.id, true); else { Sfx.drop(); ctx.tween(260, k => place(lerp(p.x, home.x, k), lerp(p.y, home.y, k))); } },
    });
    ctx.onHint(() => { const z = zones[foods[i].a]; z.c.classList.add('glow'); setTimeout(() => z.c.classList.remove('glow'), 2600); ctx.say(`提示：看看發亮的圈圈「${z.name}」。`); });

    async function answer(id, dragged) {
      if (lock || i >= foods.length) return;
      const f = foods[i], z = zones[id];
      if (f.a !== id) {
        ctx.mistake(); Sfx.wrong();
        z.g.classList.add('shake'); setTimeout(() => z.g.classList.remove('shake'), 400);
        if (dragged) ctx.tween(260, k => place(lerp(z.x, home.x, k), lerp(z.y, home.y, k)));
        ctx.say(`${f.n}不是${z.name}喔，再想想看！`, 'think');
        return;
      }
      lock = true; Sfx.correct();
      const from = { x: dragged ? z.x : home.x, y: dragged ? z.y : home.y };
      await ctx.tween(300, k => { place(lerp(from.x, z.x, k), lerp(from.y, z.y, k)); tok.style.opacity = 1 - k * 0.8; });
      // 放進那個部位的小托盤
      const n = z.n++;
      emoji(z.tray, -30 + (n % 3) * 30, 62 + Math.floor(n / 3) * 26, f.e, 28);
      await ctx.say(f.why, 'wow');
      i++; lock = false;
      if (i < foods.length) showFood();
      else {
        tok.style.display = 'none'; tokName.textContent = '全部分好了！'; countT.textContent = '';
        ctx.finish({
          title: '我們吃植物的很多部位',
          art: '<div style="font-size:46px;line-height:1.5;text-align:center">🥕🍠 根<br>🥔 莖　🥬 葉<br>🥦 花　🍅 果實</div>',
          points: [
            { icon: '🌱', text: '植物有<b>根、莖、葉、花、果實、種子</b>，每個部位都可能是我們的食物。' },
            { icon: '🥔', text: '長在土裡的不一定是根：<b>馬鈴薯</b>其實是<b>莖</b>，<b>地瓜</b>才是<b>根</b>。' },
            { icon: '🍽️', text: '吃飯的時候，可以猜猜看盤子裡的菜，是植物的哪個部位！' },
          ],
          keywords: ['根莖葉', '花果實', '種子'],
        });
      }
    }
    showFood();
  },
});

/* ---------- 3. 一粒米的旅行（3D 稻田） ---------- */
defineStation({
  id: 'rice-journey', zone: 'seed', icon: '🌾', title: '一粒米的旅行', sub: '3D 稻田：從插秧到白米飯', is3D: true,
  intro: '一碗白米飯，是怎麼來的？照順序按下農夫的工作，看稻田怎麼變化！',
  async build(ctx) {
    const w = await ctx.three({ bg: '#c9ecff', target: [0, 0, 0.3], dist: 10.5, pitch: 0.62, yaw: 0.45, yawMin: -1.3, yawMax: 1.6 });
    if (!w) return;
    const { THREE, root, toon } = w;
    const ground = new THREE.Mesh(new THREE.BoxGeometry(14, 0.6, 11), toon('#86cc5a')); ground.position.y = -0.4; root.add(ground);
    const soilMat = new THREE.MeshToonMaterial({ color: '#b07a46', gradientMap: w.toon('#fff').gradientMap });
    const paddy = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 4.8), soilMat); paddy.position.set(-0.6, -0.05, 0); root.add(paddy);
    [[-0.6, 2.55, 6.8, 0.3], [-0.6, -2.55, 6.8, 0.3]].forEach(([x, z, a, b]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, 0.3, b), toon('#6fbf45')); m.position.set(x, 0.05, z); root.add(m); });
    [[-3.95, 0], [2.75, 0]].forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 5.4), toon('#6fbf45')); m.position.set(x, 0.05, z); root.add(m); });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.8), new THREE.MeshBasicMaterial({ color: '#7fd4ff', transparent: true, opacity: 0.0, depthWrite: false }));
    water.rotation.x = -Math.PI / 2; water.position.set(-0.6, 0.08, 0); root.add(water);
    // 農舍、曬穀場
    const yard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 3.2), toon('#e9dcc2')); yard.position.set(4.6, -0.05, 1.0); root.add(yard);
    const house = new THREE.Group(); house.position.set(4.6, 0, -2.6); root.add(house);
    { const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 1.4), toon('#fff4dc')); b.position.y = 0.55; house.add(b);
      const r = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.8, 4), toon('#e2574c')); r.position.y = 1.5; r.rotation.y = Math.PI / 4; house.add(r); w.blob(1.3, house); }

    // 稻子：用「實例化」一次畫出整片，比一株一株畫省很多
    const cols = 11, rows = 8, N = cols * rows;
    const blade = new THREE.ConeGeometry(0.09, 0.7, 5); blade.translate(0, 0.35, 0);
    const plants = new THREE.InstancedMesh(blade, new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: w.toon('#fff').gradientMap }), N);
    const grainGeo = new THREE.IcosahedronGeometry(0.09, 0); grainGeo.scale(0.8, 1.6, 0.8);
    const grains = new THREE.InstancedMesh(grainGeo, new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: w.toon('#fff').gradientMap }), N);
    plants.frustumCulled = grains.frustumCulled = false; root.add(plants); root.add(grains);
    const pos = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-0.6 - 2.8 + c * 0.56 + (r % 2) * 0.1, -2.0 + r * 0.57]);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), E = new THREE.Euler();
    const green = new THREE.Color('#5cbf38'), young = new THREE.Color('#8be064'), gold = new THREE.Color('#e8b93a');
    const state = { h: 0, gold: 0, cut: -1, grain: 0, sway: 0 };
    function update(t = 0) {
      for (let i = 0; i < N; i++) {
        const [x, z] = pos[i];
        const isCut = state.cut >= 0 && x < state.cut;
        const h = isCut ? 0.12 : state.h;
        E.set(Math.sin(t * 1.4 + x) * 0.06 * state.sway, 0, Math.sin(t * 1.2 + z) * 0.08 * state.sway + (state.gold * 0.25 * (isCut ? 0 : 1)));
        Q.setFromEuler(E); V.set(x, 0.05, z); Sc.set(1 + state.h * 0.6, Math.max(0.001, h * 1.6), 1 + state.h * 0.6);
        M.compose(V, Q, Sc); plants.setMatrixAt(i, M);
        const col = young.clone().lerp(green, Math.min(1, state.h * 1.5)).lerp(gold, state.gold);
        plants.setColorAt(i, col);
        const gs = isCut ? 0.001 : Math.max(0.001, state.grain);
        V.set(x + 0.12, 0.05 + h * 1.12, z); Sc.set(gs, gs, gs); E.set(0, 0, -0.7); Q.setFromEuler(E);
        M.compose(V, Q, Sc); grains.setMatrixAt(i, M); grains.setColorAt(i, gold);
      }
      plants.instanceMatrix.needsUpdate = true; grains.instanceMatrix.needsUpdate = true;
      if (plants.instanceColor) plants.instanceColor.needsUpdate = true; if (grains.instanceColor) grains.instanceColor.needsUpdate = true;
    }
    update();
    w.onFrame((dt, t) => { if (state.sway) update(t); });

    // 收割機
    const harvester = new THREE.Group(); harvester.visible = false; root.add(harvester);
    { const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 1.4), toon('#ff7a45')); body.position.y = 0.55; harvester.add(body);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), toon('#cfefff')); cab.position.set(0.1, 1.1, 0.2); harvester.add(cab);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 1.8), toon('#ffd23f')); head.position.set(0.6, 0.3, 0); harvester.add(head);
      [-0.5, 0.5].forEach(z => { const tr = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.25), toon('#444')); tr.position.set(0, 0.15, z); harvester.add(tr); });
      w.blob(1.0, harvester); }
    // 曬穀的穀堆、碗
    const piles = []; for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.3, 10), toon('#e8b93a')); p.position.set(4.0 + (i % 2) * 1.1, 0.12, 0.2 + Math.floor(i / 2) * 1.4); p.scale.setScalar(0.001); root.add(p); piles.push(p); }
    const bowl = new THREE.Group(); bowl.position.set(0, 0.2, 0.6); bowl.scale.setScalar(0.001); root.add(bowl);
    { const b = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon('#5aa9e6', { side: THREE.DoubleSide })); b.position.y = 1.0; bowl.add(b);
      const rice = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), toon('#fffaf0')); rice.position.y = 0.95; rice.scale.y = 0.7; bowl.add(rice);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.15, 16), toon('#5aa9e6')); foot.position.y = 0.05; bowl.add(foot);
      const steam = []; for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(w.lib.lowSphere(0.16, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 })); bowl.add(s); steam.push(s); }
      w.onFrame((dt, t) => steam.forEach((s, i) => { const k = (t * 0.5 + i / 3) % 1; s.position.set(Math.sin(k * 6 + i) * 0.25 - 0.3 + i * 0.3, 1.7 + k * 1.4, 0); s.material.opacity = 0.6 * (1 - k); s.scale.setScalar(0.6 + k); })); }

    const steps = [
      { id: 'water', icon: '🚜', label: '整地、放水', say: '先把土翻鬆、整平，再把水引進稻田。' },
      { id: 'plant', icon: '🌱', label: '插秧', say: '把小小的秧苗，一排一排插進水田裡。' },
      { id: 'care', icon: '💧', label: '照顧稻田', say: '每天巡田、顧水、除草，稻子慢慢長高，結出稻穗。' },
      { id: 'harvest', icon: '🌾', label: '收割', say: '稻穗變成金黃色，彎下腰了，可以收割囉！' },
      { id: 'dry', icon: '☀️', label: '曬穀', say: '把穀子曬乾，比較不會壞掉。' },
      { id: 'mill', icon: '🍚', label: '碾米', say: '把穀子的外殼去掉，就是白米！煮一煮，就是香噴噴的白飯。' },
    ];
    let next = 0, busy = false;
    ctx.layout('grid2');
    const btns = {};
    shuffle(steps.slice()).forEach(s => { btns[s.id] = ctx.button(s.label, () => tryStep(s), { icon: s.icon, cls: 'tool' }); });
    ctx.onHint(() => { const s = steps[next]; if (!s) return; btns[s.id].classList.add('pulse'); ctx.say(`提示：下一步是「${s.label}」。`); });
    ctx.say('一碗白米飯是怎麼來的？照順序按下農夫的工作！第一步是什麼呢？');

    async function tryStep(s) {
      if (busy) return;
      const want = steps[next];
      if (s.id !== want.id) { ctx.mistake(); Sfx.nope(); ctx.say(`還不是「${s.label}」的時候喔，現在稻田的樣子，應該先做什麼呢？`, 'think'); return; }
      busy = true; btns[s.id].classList.remove('pulse'); btns[s.id].classList.add('done'); btns[s.id].disabled = true;
      ctx.say(s.say);
      if (s.id === 'water') { Sfx.splash(); const dry = new THREE.Color('#b07a46'), wet = new THREE.Color('#7a5230'); await w.tween(1.6, k => { water.material.opacity = 0.55 * k; soilMat.color.copy(dry).lerp(wet, k); }); }
      if (s.id === 'plant') { Sfx.pop(); state.sway = 1; await w.tween(2.0, k => { state.h = 0.18 * k; update(); }); }
      if (s.id === 'care') { await w.moveCam({ yaw: 0.1, pitch: 0.42, dist: 8 }, 1); Sfx.grow(); await w.tween(3.4, k => { state.h = 0.18 + 0.82 * k; state.grain = clamp((k - 0.6) / 0.4, 0, 1) * 0.9; }); }
      if (s.id === 'harvest') {
        await w.tween(1.6, k => { state.gold = k; water.material.opacity = 0.55 * (1 - k); });
        harvester.visible = true; Sfx.whoosh();
        await w.tween(3.4, k => { const x = -4.4 + k * 7.8; harvester.position.set(x, 0, 0); state.cut = x + 0.2; harvester.position.z = Math.sin(k * 30) * 0.03; });
        harvester.visible = false; state.sway = 0; update();
      }
      if (s.id === 'dry') { await w.moveCam({ yaw: 0.9, pitch: 0.55, dist: 8.5, target: [2.6, 0, 0.6] }, 1.2); Sfx.pop(); await w.tween(1.4, k => piles.forEach((p, i) => p.scale.setScalar(Math.max(0.001, clamp(k * 1.6 - i * 0.2, 0, 1))))); }
      if (s.id === 'mill') { await w.moveCam({ yaw: 0.3, pitch: 0.5, dist: 7, target: [0, 1, 0.6] }, 1.2); Sfx.grow(); await w.tween(1.2, k => { bowl.scale.setScalar(Math.max(0.001, Ease.back(k))); piles.forEach(p => p.scale.setScalar(Math.max(0.001, 1 - k))); }); w.orbit.auto = 0.15; }
      next++; busy = false;
      if (next >= steps.length) {
        await ctx.wait(2200);
        ctx.finish({
          title: '一碗飯，要種好久！',
          art: '<div style="font-size:44px;line-height:1.5;text-align:center">🌱➡️🌾<br>➡️☀️➡️🍚</div>',
          points: [
            { icon: '🌾', text: '稻子從<b>插秧</b>到<b>收割</b>，大約要<b>四個月</b>，農夫每天都要照顧。' },
            { icon: '🗓️', text: '台灣很多地方，一年可以種<b>兩次稻</b>，叫做一期稻作和二期稻作。' },
            { icon: '🍚', text: '穀子曬乾、去殼才變成白米。吃飯時把飯吃完，就是謝謝農夫！' },
          ],
          keywords: ['插秧', '收割', '碾米'],
        });
      }
    }
  },
});
