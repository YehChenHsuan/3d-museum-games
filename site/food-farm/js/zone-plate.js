/* 展區三：我的餐盤（依國民健康署「我的餐盤」） */
'use strict';

/* 3D 裡的文字牌（用畫布畫字再貼上去） */
function textSprite(THREE, text, { color = '#4a3320', bg = '#ffffff', size = 64, scale = 1 } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const font = `900 ${size}px Huninn, "Microsoft JhengHei", "PingFang TC", sans-serif`;
  g.font = font; const tw = Math.ceil(g.measureText(text).width);
  c.width = tw + size; c.height = Math.round(size * 1.6);
  g.font = font; g.fillStyle = bg; g.strokeStyle = color; g.lineWidth = 6;
  const r = c.height / 2;
  g.beginPath(); g.moveTo(r, 3); g.lineTo(c.width - r, 3); g.arc(c.width - r, r, r - 3, -Math.PI / 2, Math.PI / 2); g.lineTo(r, c.height - 3); g.arc(r, r, r - 3, Math.PI / 2, -Math.PI / 2); g.fill(); g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sp.scale.set(c.width / c.height * 0.42 * scale, 0.42 * scale, 1); sp.renderOrder = 5;
  return sp;
}

/* ---------- 7. 我的餐盤（3D） ---------- */
defineStation({
  id: 'my-plate', zone: 'plate', icon: '🍽️', title: '我的餐盤', sub: '3D 餐盤：六句口訣排一餐', is3D: true,
  intro: '先在右邊選一種食物，再點 3D 餐盤上它該放的位置！',
  async build(ctx) {
    const w = await ctx.three({ bg: '#ffe9d6', fogColor: '#ffe9d6', target: [0.5, 0, 0.1], dist: 10.5, pitch: 0.98, yaw: 0.0, yawMin: -0.9, yawMax: 0.9 });
    if (!w) return;
    const { THREE, root, toon } = w;
    const table = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 9), toon('#e8b27a')); table.position.y = -0.3; root.add(table);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.04, 4.6), toon('#fff3d6')); mat.position.y = -0.08; root.add(mat);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.75, 0.16, 40), toon('#ffffff')); plate.position.set(-0.4, 0, 0); root.add(plate);
    w.blob(2.2).position.set(-0.4, -0.06, 0);
    // 餐盤分區（扇形）；角度從右邊開始、逆時針
    const sectors = [
      { id: 'veg', name: '蔬菜', from: 95, len: 125, color: '#c6efb0', pos: [-1.3, -0.55] },
      { id: 'grain', name: '全穀雜糧', from: 220, len: 115, color: '#f6e3b4', pos: [-0.9, 1.05] },
      { id: 'protein', name: '豆魚蛋肉', from: 335, len: 70, color: '#ffd2c4', pos: [0.75, 0.75] },
      { id: 'fruit', name: '水果', from: 45, len: 50, color: '#ffe0ef', pos: [0.55, -0.95] },
    ];
    const targets = {};
    sectors.forEach(s => {
      const geo = new THREE.CircleGeometry(1.82, 24, THREE.MathUtils.degToRad(s.from), THREE.MathUtils.degToRad(s.len));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: s.color })); m.rotation.x = -Math.PI / 2; m.position.set(-0.4, 0.085, 0); root.add(m);
      const a0 = THREE.MathUtils.degToRad(s.from);
      const line = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.03, 0.04), toon('#e9e2d4')); line.position.set(-0.4 + Math.cos(a0) * 0.91, 0.1, -Math.sin(a0) * 0.91); line.rotation.y = a0; root.add(line);
      const mid = THREE.MathUtils.degToRad(s.from + s.len / 2), rr = s.len < 80 ? 1.15 : 1.0;
      const sx = -0.4 + Math.cos(mid) * rr, sz = -Math.sin(mid) * rr;
      const tag = textSprite(THREE, s.name, { color: '#8a5a2e', size: 54, scale: 0.9 }); tag.position.set(sx, 0.75, sz); root.add(tag);
      targets[s.id] = { mesh: m, base: new THREE.Color(s.color), spot: new THREE.Vector3(sx, 0.1, sz), tag, name: s.name };
    });
    // 牛奶杯、堅果小碟
    const cup = new THREE.Group(); cup.position.set(2.5, 0, -1.0); root.add(cup);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 1.1, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 0.55; cup.add(glass);
    const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.37, 1, 18), toon('#ffffff')); milk.scale.y = 0.001; milk.position.y = 0.02; cup.add(milk);
    const cupHit = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.3, 8), new THREE.MeshBasicMaterial({ visible: false })); cupHit.position.y = 0.6; cup.add(cupHit);
    w.blob(0.6, cup);
    const cupTag = textSprite(THREE, '乳品', { color: '#2c6fa6', size: 54, scale: 0.9 }); cupTag.position.set(0, 1.5, 0); cup.add(cupTag);
    const dish = new THREE.Group(); dish.position.set(2.4, 0, 1.2); root.add(dish);
    const dishM = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.14, 20), toon('#ffd8a8')); dishM.position.y = 0.07; dish.add(dishM); w.blob(0.7, dish);
    const dishTag = textSprite(THREE, '堅果種子', { color: '#9a6232', size: 54, scale: 0.9 }); dishTag.position.set(0, 0.7, 0); dish.add(dishTag);
    targets.dairy = { mesh: cupHit, spot: new THREE.Vector3(2.5, 0, -1.0), tag: cupTag, name: '乳品（杯子）' };
    targets.nuts = { mesh: dishM, spot: new THREE.Vector3(2.4, 0.15, 1.2), tag: dishTag, name: '堅果種子（小碟子）' };

    /* 食物模型 */
    function makeFood(id) {
      const g = new THREE.Group();
      if (id === 'veg') { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.35, 6), toon('#8fd16a')); st.position.y = 0.18; g.add(st);
        [[0, .42, 0, .22], [.18, .36, .08, .17], [-.17, .36, .06, .17], [.04, .36, -.18, .17], [-.06, .5, -.05, .15]].forEach(([x, y, z, r]) => { const b = new THREE.Mesh(w.lib.lowSphere(r, 1), toon('#2f9a2a')); b.position.set(x, y, z); g.add(b); });
        const c2 = g.clone(); c2.position.set(0.5, 0, 0.3); c2.scale.setScalar(0.8); const c3 = new THREE.Mesh(w.lib.lowSphere(0.22, 1), toon('#ff8a3a')); c3.scale.set(2.2, 0.6, 0.6); c3.position.set(-0.5, 0.12, 0.35); g.add(c2); g.add(c3); }
      if (id === 'grain') { const d = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon('#f3e2bd')); d.scale.y = 0.75; g.add(d);
        for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(w.lib.lowSphere(0.05, 0), toon('#c9a26a')); const a = i * 0.7, rr = 0.2 + (i % 3) * 0.12; r.position.set(Math.cos(a) * rr, 0.38 - rr * 0.35, Math.sin(a) * rr); g.add(r); } }
      if (id === 'protein') { const body = new THREE.Mesh(w.lib.lowSphere(0.3, 1), toon('#ff9f7a')); body.scale.set(1.8, 0.5, 0.8); body.position.y = 0.16; g.add(body);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 4), toon('#ff9f7a')); tail.rotation.z = Math.PI / 2; tail.position.set(-0.62, 0.16, 0); g.add(tail);
        const egg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16), toon('#ffffff')); egg.position.set(0.15, 0.06, 0.45); g.add(egg);
        const yolk = new THREE.Mesh(w.lib.lowSphere(0.12, 1), toon('#ffc02a')); yolk.scale.y = 0.5; yolk.position.set(0.15, 0.1, 0.45); g.add(yolk); }
      if (id === 'fruit') { const ap = new THREE.Mesh(w.lib.lowSphere(0.3, 1), toon('#ff4a4a')); ap.position.y = 0.3; g.add(ap);
        const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.15, 4), toon('#7a4a24')); sm.position.y = 0.62; g.add(sm);
        const lf = new THREE.Mesh(w.lib.lowSphere(0.08, 0), toon('#4cb63c')); lf.scale.set(1.6, 0.4, 0.8); lf.position.set(0.1, 0.64, 0); g.add(lf); }
      if (id === 'nuts') { for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(w.lib.lowSphere(0.08, 0), toon(i % 2 ? '#b07a46' : '#d6a66a')); n.scale.set(1.4, 0.8, 1); n.position.set(Math.cos(i) * 0.18, 0.06 + (i % 2) * 0.05, Math.sin(i) * 0.18); g.add(n); } }
      return g;
    }

    const foods = [
      { id: 'veg', icon: '🥦', label: '青菜', motto: '菜比水果多一點！蔬菜要比水果多一些。' },
      { id: 'grain', icon: '🍚', label: '糙米飯', motto: '飯跟蔬菜一樣多！全穀雜糧和蔬菜差不多一樣多。' },
      { id: 'protein', icon: '🐟', label: '魚和蛋', motto: '豆魚蛋肉一掌心！大約是你一個手掌心的大小。' },
      { id: 'fruit', icon: '🍎', label: '蘋果', motto: '每餐水果拳頭大！大約是自己一個拳頭。' },
      { id: 'dairy', icon: '🥛', label: '牛奶', motto: '每天早晚一杯奶！' },
      { id: 'nuts', icon: '🥜', label: '堅果', motto: '堅果種子一茶匙！一小匙就夠了。' },
    ];
    let picked = null, busy = false, left = foods.length;
    ctx.layout('grid2');
    const btns = {};
    foods.forEach(f => { btns[f.id] = ctx.button(f.label, b => {
      if (busy) return; picked = f; Sfx.pick();
      Object.values(btns).forEach(x => x.classList.toggle('sel', x === b));
      ctx.say(`${f.label}要放在哪裡呢？點 3D 餐盤上的位置。`);
    }, { icon: f.icon, cls: 'tool' }); });
    ctx.say('先在右邊選一種食物，再點 3D 餐盤上它該放的位置。');

    const pickables = Object.values(targets).map(t => t.mesh);
    function flash(t, on) { if (t.base) t.mesh.material.color.set(on ? '#fff59d' : t.base); }
    w.onTap(async e => {
      if (busy) return;
      const hit = w.pick(e.clientX, e.clientY, pickables, false)[0];
      if (!hit) return;
      const id = Object.keys(targets).find(k => targets[k].mesh === hit.object);
      if (!picked) { Sfx.nope(); ctx.say('先在右邊選一種食物喔！', 'think'); return; }
      const t = targets[id];
      if (id !== picked.id) {
        ctx.mistake(); Sfx.wrong(); flash(t, true); setTimeout(() => flash(t, false), 400);
        ctx.say(`${picked.label}不是放在「${t.name}」喔，再找找看。`, 'think'); return;
      }
      busy = true; const f = picked; picked = null;
      const b = btns[f.id]; b.classList.remove('sel'); b.classList.add('done'); b.disabled = true;
      Sfx.correct();
      if (f.id === 'dairy') { Sfx.water(); await w.tween(1.0, k => { milk.scale.y = Math.max(0.001, k * 0.95); milk.position.y = 0.02 + k * 0.48; }); }
      else {
        const food = makeFood(f.id); food.position.copy(t.spot); food.position.y += 2.5; food.scale.setScalar(0.001); root.add(food);
        await w.tween(0.7, k => { food.position.y = t.spot.y + 2.5 * (1 - Ease.bounce(k)); food.scale.setScalar(Math.max(0.001, Math.min(1, k * 2))); });
        Sfx.drop();
      }
      left--;
      await ctx.say(f.motto, 'happy');
      busy = false;
      if (!left) done();
    });
    ctx.onHint(() => {
      if (!picked) { ctx.say('提示：先點右邊的一種食物，例如青菜。'); btns[foods.find(f => !btns[f.id].disabled).id].classList.add('pulse'); return; }
      const t = targets[picked.id];
      if (t.base) { flash(t, true); setTimeout(() => flash(t, false), 2000); }
      ctx.say(`提示：${picked.label}要放在「${t.name}」。`);
    });

    async function done() {
      w.orbit.auto = 0.15;
      await ctx.wait(800);
      ctx.finish({
        title: '我的餐盤六句口訣',
        art: '<div style="font-size:46px;line-height:1.5;text-align:center">🥦🍚<br>🐟🍎<br>🥛🥜</div>',
        points: [
          { icon: '🥛', text: '每天早晚一杯奶，每餐水果拳頭大。' },
          { icon: '🥦', text: '菜比水果多一點，飯跟蔬菜一樣多。' },
          { icon: '🐟', text: '豆魚蛋肉一掌心，堅果種子一茶匙。' },
        ],
        keywords: ['我的餐盤', '六大類食物', '均衡飲食'],
      });
    }
  },
});

/* ---------- 8. 六大類食物（2D 分類） ---------- */
defineStation({
  id: 'food-groups', zone: 'plate', icon: '🧺', title: '六大類食物', sub: '玉米是蔬菜嗎？考考你！',
  intro: '食物可以分成六大類。把食物放進對的籃子！',
  async build(ctx) {
    const svg = ctx.svg('0 0 800 500');
    S('rect', { width: 800, height: 500, fill: '#fff7ec' }, svg);
    const groups = [
      { id: 'grain', name: '全穀雜糧', icon: '🍚', c: '#f6e3b4' },
      { id: 'protein', name: '豆魚蛋肉', icon: '🍳', c: '#ffd2c4' },
      { id: 'dairy', name: '乳品', icon: '🥛', c: '#dcefff' },
      { id: 'veg', name: '蔬菜', icon: '🥬', c: '#d6f3c4' },
      { id: 'fruit', name: '水果', icon: '🍎', c: '#ffe0ef' },
      { id: 'fat', name: '油脂與堅果種子', icon: '🥜', c: '#f3dcc2' },
    ];
    const zones = groups.map((gp, i) => {
      const x = 95 + (i % 3) * 160, y = 135 + Math.floor(i / 3) * 230;
      const g = S('g', { class: 'hot' }, svg); at(g, x, y);
      const box = S('path', { d: 'M-70 -30h140l-14 110h-112z', fill: gp.c, stroke: '#fff', 'stroke-width': 7, 'stroke-linejoin': 'round' }, g);
      S('path', { d: 'M-70 -30q70-80 140 0', fill: 'none', stroke: '#c98a4a', 'stroke-width': 7 }, g);
      emoji(g, 0, -64, gp.icon, 36);
      label(g, 0, 104, gp.name, { size: gp.name.length > 4 ? 18 : 22, fill: '#6a4a2a' });
      const tray = S('g', {}, g);
      return { id: gp.id, name: gp.name, x, y: y + 20, g, tray, n: 0, hl: on => box.setAttribute('stroke', on ? '#ff9f43' : '#fff') };
    });
    S('rect', { x: 548, y: 40, width: 226, height: 420, rx: 34, fill: '#fff', stroke: '#f1e4c8', 'stroke-width': 5 }, svg);
    const items = shuffle([
      { e: '🍚', n: '白飯', ok: ['grain'], why: '白飯是米做的，屬於全穀雜糧類，給我們活動的力氣。' },
      { e: '🌽', n: '玉米', ok: ['grain'], no: '玉米看起來像蔬菜，但它其實不是蔬菜喔！想想看，它和米飯一樣能給我們力氣。', why: '答對了！玉米是全穀雜糧類，不是蔬菜喔！' },
      { e: '🍠', n: '地瓜', ok: ['grain'], no: '地瓜吃起來甜甜粉粉的，它和米飯是同一類喔！', why: '地瓜也是全穀雜糧類，可以代替一部分的飯。' },
      { e: '🥚', n: '雞蛋', ok: ['protein'], why: '雞蛋是豆魚蛋肉類，幫助我們長肌肉。' },
      { e: '🫘', n: '黃豆', ok: ['protein'], no: '黃豆可以做成豆漿、豆腐，它和魚、蛋是同一類喔！', why: '黃豆、豆腐、豆漿，都是豆魚蛋肉類。豆漿不是乳品喔！' },
      { e: '🥛', n: '牛奶', ok: ['dairy'], why: '牛奶是乳品，有很多鈣，讓骨頭和牙齒更健康。' },
      { e: '🥕', n: '紅蘿蔔', ok: ['veg'], why: '紅蘿蔔是蔬菜，顏色鮮豔，營養滿滿。' },
      { e: '🍌', n: '香蕉', ok: ['fruit'], why: '香蕉是水果。' },
      { e: '🥜', n: '花生', ok: ['fat'], no: '花生雖然叫「豆」，但它油油的，是另外一類喔！', why: '花生是堅果種子，屬於油脂與堅果種子類，一點點就夠了。' },
    ]);
    await sortGame(ctx, {
      svg, zones, items, home: { x: 661, y: 230 }, radius: 100, tokenR: 60,
      ask: it => `${it.n}，是哪一類食物？`,
      tray: (z, it) => { const n = z.n++; emoji(z.tray, -32 + (n % 3) * 32, 30 + Math.floor(n / 3) * 30, it.e, 30); },
    });
    if (!ctx.alive()) return;
    ctx.finish({
      title: '六大類食物',
      art: '<div style="font-size:44px;line-height:1.5;text-align:center">🍚🍳🥛<br>🥬🍎🥜</div>',
      points: [
        { icon: '🧺', text: '食物分成<b>全穀雜糧、豆魚蛋肉、乳品、蔬菜、水果、油脂與堅果種子</b>六大類。' },
        { icon: '🌽', text: '<b>玉米、地瓜</b>是全穀雜糧類；<b>豆漿、豆腐</b>是豆魚蛋肉類。' },
        { icon: '💪', text: '每一類都吃一些，身體才會<b>均衡</b>又有力氣！' },
      ],
      keywords: ['六大類食物', '均衡'],
    });
  },
});

/* ---------- 9. 彩虹蔬果盤（2D） ---------- */
defineStation({
  id: 'rainbow-plate', zone: 'plate', icon: '🌈', title: '彩虹蔬果盤', sub: '每種顏色都吃一點',
  intro: '幫芽芽排一盤彩虹！每種顏色選一樣蔬菜或水果。',
  async build(ctx) {
    const svg = ctx.svg('0 0 800 500');
    S('rect', { width: 800, height: 500, fill: '#f3fbff' }, svg);
    const colors = [
      { id: 'red', name: '紅色', c: '#ff5a5a' }, { id: 'orange', name: '橘色', c: '#ff9f43' }, { id: 'yellow', name: '黃色', c: '#ffd23f' },
      { id: 'green', name: '綠色', c: '#4cb63c' }, { id: 'purple', name: '紫色', c: '#9b6bd6' }, { id: 'white', name: '白色', c: '#d8d2c4' },
    ];
    // 盤子＋彩虹格
    const plate = S('g', { transform: 'translate(230 270)' }, svg);
    S('ellipse', { cx: 0, cy: 14, rx: 205, ry: 196, fill: '#0000001a' }, plate);
    S('circle', { r: 200, fill: '#fff', stroke: '#e9e2d4', 'stroke-width': 6 }, plate);
    S('circle', { r: 160, fill: '#fffdf6' }, plate);
    const slots = {};
    colors.forEach((c, i) => {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 6;
      const x = Math.cos(a) * 110, y = Math.sin(a) * 110;
      const g = S('g', {}, plate); at(g, x, y);
      const ring = S('circle', { r: 46, fill: c.c + '33', stroke: c.c, 'stroke-width': 6, 'stroke-dasharray': '10 7' }, g);
      label(g, 0, 8, c.name, { size: 20, fill: c.c === '#d8d2c4' ? '#8a7f6a' : c.c });
      slots[c.id] = { g, ring, filled: false, c };
    });
    const center = emoji(plate, 0, 0, '🍽️', 54);
    // 右邊食物架
    const shelf = S('g', { transform: 'translate(470 40)' }, svg);
    S('rect', { width: 310, height: 420, rx: 30, fill: '#fff', stroke: '#f1e4c8', 'stroke-width': 5 }, shelf);
    const foods = shuffle([
      { e: '🍅', n: '番茄', c: 'red' }, { e: '🍓', n: '草莓', c: 'red' },
      { e: '🥕', n: '紅蘿蔔', c: 'orange' }, { e: '🍊', n: '橘子', c: 'orange' },
      { e: '🍌', n: '香蕉', c: 'yellow' }, { e: '🍋', n: '檸檬', c: 'yellow' },
      { e: '🥦', n: '青花菜', c: 'green' }, { e: '🥒', n: '小黃瓜', c: 'green' },
      { e: '🍆', n: '茄子', c: 'purple' }, { e: '🍇', n: '葡萄', c: 'purple' },
      { e: '🧄', n: '大蒜', c: 'white' },
      { e: '🍭', n: '棒棒糖', c: null, no: '棒棒糖顏色很多，但它是糖果，不是蔬菜水果喔！' },
      { e: '🍟', n: '薯條', c: null, no: '薯條是油炸的，不算彩虹蔬果喔。選真正的蔬菜水果吧！' },
    ]).slice(0, 12);
    if (!foods.some(f => f.c === 'white')) foods[0] = { e: '🧄', n: '大蒜', c: 'white' };
    let filled = 0, busy = false;
    foods.forEach((f, i) => {
      const x = 58 + (i % 3) * 97, y = 62 + Math.floor(i / 3) * 98;
      const g = S('g', { class: 'hot' }, shelf); at(g, x, y);
      S('circle', { r: 42, fill: '#fff8e6', stroke: '#f1e4c8', 'stroke-width': 4 }, g);
      emoji(g, 0, -2, f.e, 50);
      f.g = g;
      g.addEventListener('click', () => choose(f));
    });
    ctx.say('幫芽芽排一盤彩虹！點右邊的蔬菜或水果，每種顏色都要有一樣。');
    ctx.onHint(() => {
      const need = colors.find(c => !slots[c.id].filled);
      const f = foods.find(f => f.c === need.id && f.g.style.opacity !== '0.25');
      if (f) { f.g.classList.add('glow'); setTimeout(() => f.g.classList.remove('glow'), 2400); }
      ctx.say(`提示：還缺「${need.name}」，看看發亮的那一個。`);
    });
    async function choose(f) {
      if (busy || f.used) return;
      Voice.speak(f.n);
      if (!f.c) { ctx.mistake(); Sfx.wrong(); f.g.classList.add('shake'); setTimeout(() => f.g.classList.remove('shake'), 400); ctx.say(f.no, 'think'); return; }
      const s = slots[f.c];
      if (s.filled) { Sfx.nope(); ctx.say(`盤子裡已經有${s.c.name}的了，找別的顏色吧！`, 'think'); return; }
      busy = true; f.used = true; Sfx.correct();
      f.g.style.opacity = '0.25';
      const fly = emoji(svg, 0, 0, f.e, 56);
      const sb = f.g.getBBox(); const from = { x: 470 + (58 + (foods.indexOf(f) % 3) * 97), y: 40 + (62 + Math.floor(foods.indexOf(f) / 3) * 98) };
      const a = -Math.PI / 2 + colors.findIndex(c => c.id === f.c) * Math.PI * 2 / 6;
      const to = { x: 230 + Math.cos(a) * 110, y: 270 + Math.sin(a) * 110 };
      await ctx.tween(420, k => { fly.setAttribute('x', lerp(from.x, to.x, k)); fly.setAttribute('y', lerp(from.y, to.y, k) - Math.sin(k * Math.PI) * 60); });
      fly.remove();
      s.filled = true; s.ring.setAttribute('fill', s.c.c + '88'); s.ring.removeAttribute('stroke-dasharray');
      emoji(s.g, 0, -4, f.e, 50); $$('text.lbl', s.g).forEach(t => t.setAttribute('opacity', 0));
      filled++; busy = false;
      ctx.say(`${f.n}，${s.c.name}！` + (filled < 6 ? `還差${6 - filled}種顏色。` : ''), 'happy');
      if (filled === 6) {
        center.textContent = '🌈'; Sfx.fanfare();
        await ctx.wait(1400);
        ctx.finish({
          title: '吃出一道彩虹',
          art: '<div style="font-size:42px;line-height:1.5;text-align:center">🍅🥕🍌<br>🥦🍆🧄</div>',
          points: [
            { icon: '🌈', text: '不同顏色的蔬菜水果，有<b>不同的營養</b>。' },
            { icon: '🥗', text: '每天吃<b>好幾種顏色</b>，身體就能得到更多種營養。' },
            { icon: '🍭', text: '糖果、炸薯條顏色再漂亮，也不能代替<b>蔬菜水果</b>喔！' },
          ],
          keywords: ['彩虹蔬果', '多樣化'],
        });
      }
    }
  },
});
