/* 展區四：珍惜食物 */
'use strict';

/* ---------- 10. 廚餘變肥料（3D） ---------- */
defineStation({
  id: 'compost', zone: 'save', icon: '🪱', title: '廚餘變肥料', sub: '3D 堆肥桶：果皮變成土', is3D: true,
  intro: '果皮菜葉不要丟！放進堆肥桶，它們會慢慢變成肥沃的土。',
  async build(ctx) {
    const w = await ctx.three({ bg: '#dff3d6', fogColor: '#dff3d6', target: [0.8, 1.0, 0.3], dist: 11, pitch: 0.52, yaw: 0.5 });
    if (!w) return;
    const { THREE, root, toon } = w; const low = w.lib.lowSphere;
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.5, 28), toon('#8ed35f')); ground.position.y = -0.25; root.add(ground);
    // 堆肥桶
    const bin = new THREE.Group(); root.add(bin);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.15, 2, 20, 1, true), toon('#3d9a4a', { side: THREE.DoubleSide })); wall.position.y = 1; bin.add(wall);
    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 20), toon('#2f7a3a')); bottom.position.y = 0.04; bin.add(bottom);
    for (let i = 0; i < 3; i++) { const band = new THREE.Mesh(new THREE.TorusGeometry(1.24 - i * 0.05, 0.05, 4, 24), toon('#2f7a3a')); band.rotation.x = Math.PI / 2; band.position.y = 0.4 + i * 0.65; bin.add(band); }
    const lid = new THREE.Group(); lid.position.set(-1.3, 2.0, 0); bin.add(lid);
    const lidM = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.12, 20), toon('#4cb63c')); lidM.position.x = 1.3; lid.add(lidM);
    const knob = new THREE.Mesh(low(0.14, 1), toon('#2f7a3a')); knob.position.set(1.3, 0.12, 0); lid.add(knob);
    lid.rotation.z = 1.25; // 打開
    w.blob(1.5, bin);
    const sign = textSpriteSave(THREE, '堆肥桶 ♻️'); sign.position.set(0, 2.9, 0); bin.add(sign);
    // 桶內的「內容物」高度
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.1, 1, 20), toon('#b98a4e').clone()); fill.scale.y = 0.001; fill.position.y = 0.08; bin.add(fill);
    const pieces = new THREE.Group(); bin.add(pieces);
    // 旁邊的花盆
    const pot = new THREE.Group(); pot.position.set(2.6, 0, 0.8); root.add(pot);
    const potM = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.7, 14), toon('#d9774a')); potM.position.y = 0.35; pot.add(potM);
    const potSoil = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 14), toon('#a88a6a')); potSoil.position.y = 0.66; pot.add(potSoil);
    w.blob(0.6, pot);
    const sprout = new THREE.Group(); sprout.position.y = 0.66; sprout.scale.setScalar(0.001); pot.add(sprout);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 5), toon('#4cb63c')); stem.position.y = 0.4; sprout.add(stem);
    [[-1, 0.62], [1, 0.75], [-1, 0.85]].forEach(([s, y]) => { const lf = new THREE.Mesh(low(0.16, 1), toon('#52c23f')); lf.scale.set(1.6, 0.35, 0.8); lf.position.set(s * 0.18, y, 0); lf.rotation.z = s * -0.4; sprout.add(lf); });
    const flower = new THREE.Mesh(low(0.14, 1), toon('#ff7ab0')); flower.position.y = 0.92; flower.scale.setScalar(0.001); sprout.add(flower);
    // 蚯蚓
    const worms = [];
    for (let i = 0; i < 3; i++) {
      const wm = new THREE.Group();
      for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(low(0.07, 0), toon('#f08a8a')); s.position.x = j * 0.1; wm.add(s); }
      wm.visible = false; wm.position.set(-0.5 + i * 0.45, 0, -0.3 + i * 0.3); wm.rotation.y = i * 2; bin.add(wm); worms.push(wm);
    }

    const pieceLook = {
      peel: ['#ffd23f', 0.22, [2.2, 0.4, 0.8]], leaf: ['#5cc04a', 0.24, [1.6, 0.25, 1.4]],
      egg: ['#fff4e0', 0.16, [1.2, 0.6, 1.2]], tea: ['#6b8a3a', 0.08, [1, 1, 1]],
    };
    const items = shuffle([
      { id: 'peel', icon: '🍌', label: '香蕉皮', ok: true, say: '香蕉皮可以堆肥！' },
      { id: 'leaf', icon: '🥬', label: '菜葉', ok: true, say: '吃不完的菜葉，也可以堆肥。' },
      { id: 'egg', icon: '🥚', label: '蛋殼', ok: true, say: '蛋殼壓碎放進去，可以讓土更營養。' },
      { id: 'tea', icon: '🍵', label: '茶葉渣', ok: true, say: '茶葉渣也是很好的堆肥材料。' },
      { id: 'bag', icon: '🛍️', label: '塑膠袋', ok: false, say: '塑膠袋不會被分解，放進去就一直是塑膠！它要拿去回收或丟垃圾。' },
      { id: 'can', icon: '🥫', label: '鋁罐', ok: false, say: '鋁罐不會變成土，它要洗乾淨拿去資源回收。' },
      { id: 'bat', icon: '🔋', label: '電池', ok: false, say: '電池有害物質，絕對不能放進堆肥！要拿到電池回收筒。' },
    ]);
    let need = 4, busy = false; const btns = {};
    ctx.layout('grid3');
    items.forEach(it => { btns[it.id] = ctx.button(it.label, () => put(it), { icon: it.icon, cls: 'tool' }); });
    ctx.say('哪些東西可以放進堆肥桶？點右邊的東西放進去。小心，有些不行喔！');
    ctx.onHint(() => {
      const it = items.find(i => i.ok && !btns[i.id].disabled);
      if (it) { btns[it.id].classList.add('pulse'); ctx.say(`提示：試試「${it.label}」，吃剩的果皮菜葉都可以。`); }
      else ctx.say('提示：按下面的按鈕繼續。');
    });

    async function put(it) {
      if (busy || !ctx.alive()) return;
      const b = btns[it.id];
      if (!it.ok) {
        ctx.mistake(); Sfx.wrong(); b.classList.add('wrong'); b.disabled = true;
        // 東西彈出來
        const bad = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.3), toon(it.id === 'bat' ? '#444' : it.id === 'can' ? '#c0c8d0' : '#e8e8ff'));
        bad.position.set(0, 3.2, 0); root.add(bad);
        busy = true;
        await w.tween(0.9, k => { bad.position.set(k * 2.4, 3.2 - k * 1.6 + Math.sin(k * Math.PI) * 1.2, k * 1.5); bad.rotation.z = k * 6; });
        root.remove(bad); bad.geometry.dispose(); busy = false;
        await ctx.say(it.say, 'think'); return;
      }
      busy = true; b.classList.add('done'); b.disabled = true; Sfx.drop();
      const [col, r, sc] = pieceLook[it.id];
      const n = it.id === 'tea' ? 8 : 3;
      const level = 0.08 + (4 - need) * 0.25;
      for (let i = 0; i < n; i++) {
        const p = new THREE.Mesh(low(r, 0), toon(col)); p.scale.set(...sc);
        const tx = rand(-0.7, 0.7), tz = rand(-0.7, 0.7);
        p.position.set(tx, 3.3, tz); p.rotation.set(rand(0, 3), rand(0, 3), 0); pieces.add(p);
        w.tween(0.6 + i * 0.05, k => { p.position.y = 3.3 - (3.3 - level - 0.2) * Ease.bounce(k); });
      }
      await w.tween(0.7, k => { fill.scale.y = Math.max(0.001, lerp(level - 0.08, level + 0.17, k)); fill.position.y = 0.08 + fill.scale.y / 2; });
      need--;
      await ctx.say(it.say + (need ? `還有${need}樣可以放喔。` : ''), 'happy');
      busy = false;
      if (!need) stir();
    }

    async function stir() {
      items.forEach(i => { btns[i.id].disabled = true; });
      ctx.clearControls(); ctx.layout('');
      await ctx.say('都放進去了！蓋上蓋子，再攪一攪，讓空氣跑進去。');
      await new Promise(res => ctx.button('蓋上並攪一攪', async b => {
        b.disabled = true; Sfx.click();
        await w.tween(0.6, k => { lid.rotation.z = 1.25 * (1 - k); });
        Sfx.dig();
        await w.tween(1.2, k => { bin.rotation.y = Math.sin(k * Math.PI * 4) * 0.12; });
        res();
      }, { icon: '🥄', cls: 'big' }));
      if (!ctx.alive()) return;
      ctx.clearControls();
      await ctx.say('接下來要等一等。蚯蚓和看不見的小小微生物，會慢慢把它們吃掉、分解。');
      await new Promise(res => ctx.button('過了兩個月', async b => {
        b.disabled = true; Sfx.grow();
        w.moveCam({ pitch: 0.9, dist: 6.5 }, 1);
        await w.tween(0.6, k => { lid.rotation.z = 1.25 * k; });
        const soil = new THREE.Color('#5a3a22'), start = fill.material.color.clone();
        worms.forEach(x => { x.visible = true; x.position.y = fill.position.y + fill.scale.y / 2 + 0.03; });
        await w.tween(2.2, k => {
          fill.material.color.copy(start).lerp(soil, k);
          pieces.children.forEach(p => p.scale.multiplyScalar(0.985));
          fill.scale.y = Math.max(0.6, fill.scale.y * 0.997); fill.position.y = 0.08 + fill.scale.y / 2;
          worms.forEach((x, i) => { x.rotation.y += 0.02 * (i + 1); x.position.y = fill.position.y + fill.scale.y / 2 + 0.03; });
        });
        pieces.visible = false;
        res();
      }, { icon: '📅', cls: 'big' }));
      if (!ctx.alive()) return;
      ctx.clearControls();
      await ctx.say('哇！廚餘變成黑黑香香的堆肥土了。把它加進花盆試試看！', 'wow');
      await new Promise(res => ctx.button('把堆肥加進花盆', async b => {
        b.disabled = true; Sfx.water();
        w.moveCam({ target: [1.6, 0.8, 0.5], dist: 5.5, pitch: 0.45 }, 1.1);
        potSoil.material = toon('#5a3a22');
        await w.tween(1.8, k => { sprout.scale.setScalar(Math.max(0.001, Ease.out ? Ease.out(k) : k)); });
        Sfx.grow();
        await w.tween(0.6, k => { flower.scale.setScalar(Math.max(0.001, k)); });
        res();
      }, { icon: '🪴', cls: 'big' }));
      if (!ctx.alive()) return;
      await ctx.say('小苗長得好有精神！吃剩的果皮，又回到土裡幫助植物長大。', 'happy');
      w.orbit.auto = 0.15;
      ctx.finish({
        title: '廚餘回到土裡',
        art: '<div style="font-size:46px;line-height:1.4;text-align:center">🍌🥬🥚<br>⬇️🪱<br>🟫➡️🌱</div>',
        points: [
          { icon: '🍌', text: '<b>果皮、菜葉、蛋殼、茶葉渣</b>可以做成堆肥。' },
          { icon: '🪱', text: '蚯蚓和微生物會把它們<b>分解</b>，變成肥沃的<b>堆肥土</b>。' },
          { icon: '🔋', text: '塑膠、鋁罐、電池<b>不能</b>放進去，要好好<b>回收</b>。' },
        ],
        keywords: ['堆肥', '分解', '廚餘'],
      });
    }
  },
});

function textSpriteSave(THREE, text) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const font = '900 56px Huninn, "Microsoft JhengHei", "PingFang TC", sans-serif';
  g.font = font; const tw = Math.ceil(g.measureText(text).width);
  c.width = tw + 60; c.height = 90;
  g.fillStyle = '#ffffff'; g.strokeStyle = '#2f7a3a'; g.lineWidth = 6;
  g.beginPath(); g.roundRect ? g.roundRect(3, 3, c.width - 6, c.height - 6, 40) : g.rect(3, 3, c.width - 6, c.height - 6); g.fill(); g.stroke();
  g.font = font; g.fillStyle = '#2f7a3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  sp.scale.set(c.width / c.height * 0.5, 0.5, 1); sp.renderOrder = 5;
  return sp;
}

/* ---------- 11. 冰箱收納（2D） ---------- */
defineStation({
  id: 'fridge', zone: 'save', icon: '🧊', title: '冰箱收納', sub: '放對地方，食物不會壞',
  intro: '買回來的食物要放哪裡？冷凍、冷藏，還是常溫？',
  async build(ctx) {
    const svg = ctx.svg('0 0 800 500');
    S('rect', { width: 800, height: 500, fill: '#eef8ff' }, svg);
    S('rect', { y: 420, width: 800, height: 80, fill: '#e6d3b3' }, svg);
    // 冰箱
    const fr = S('g', { transform: 'translate(60 30)' }, svg);
    S('rect', { width: 250, height: 400, rx: 26, fill: '#f7fbff', stroke: '#9cc6e6', 'stroke-width': 7 }, fr);
    S('line', { x1: 0, y1: 140, x2: 250, y2: 140, stroke: '#9cc6e6', 'stroke-width': 7 }, fr);
    S('rect', { x: 222, y: 40, width: 10, height: 60, rx: 5, fill: '#9cc6e6' }, fr);
    S('rect', { x: 222, y: 180, width: 10, height: 80, rx: 5, fill: '#9cc6e6' }, fr);
    // 常溫櫃子
    const cab = S('g', { transform: 'translate(360 220)' }, svg);
    S('rect', { width: 170, height: 200, rx: 18, fill: '#f1c58a', stroke: '#c98a4a', 'stroke-width': 7 }, cab);
    S('line', { x1: 10, y1: 100, x2: 160, y2: 100, stroke: '#c98a4a', 'stroke-width': 6 }, cab);
    const mk = (id, name, x, y, w2, h2, fill, ic) => {
      const g = S('g', { class: 'hot' }, svg);
      const box = S('rect', { x: x - w2 / 2, y: y - h2 / 2, width: w2, height: h2, rx: 16, fill, stroke: '#fff', 'stroke-width': 6 }, g);
      label(g, x, y - h2 / 2 + 26, `${ic} ${name}`, { size: 22, fill: '#2c5a80' });
      const tray = S('g', {}, g); at(tray, x, y + 14);
      return { id, name, x, y, g, tray, n: 0, hl: on => box.setAttribute('stroke', on ? '#ff9f43' : '#fff') };
    };
    const zones = [
      mk('freeze', '冷凍', 185, 100, 226, 118, '#cde8ff', '❄️'),
      mk('chill', '冷藏', 185, 300, 226, 230, '#e2f3ff', '🧊'),
      mk('room', '常溫', 445, 320, 156, 186, '#ffe3bb', '🏠'),
    ];
    S('rect', { x: 572, y: 40, width: 200, height: 380, rx: 30, fill: '#fff', stroke: '#d6e6f2', 'stroke-width': 5 }, svg);
    label(svg, 672, 78, '🛒 剛買回來', { size: 22 });
    const items = shuffle([
      { e: '🍦', n: '冰淇淋', ok: ['freeze'], why: '冰淇淋放冷凍，才不會融化。' },
      { e: '🥟', n: '冷凍水餃', ok: ['freeze'], why: '冷凍水餃要放冷凍庫。' },
      { e: '🥛', n: '鮮奶', ok: ['chill'], no: '鮮奶放外面很快就會壞掉喔！要放涼涼的地方，但不用結冰。', why: '鮮奶要放冷藏。' },
      { e: '🥬', n: '青菜', ok: ['chill'], why: '青菜放冷藏，可以保持新鮮。' },
      { e: '🥚', n: '雞蛋', ok: ['chill'], why: '雞蛋放冷藏比較不容易壞。' },
      { e: '🍚', n: '白米', ok: ['room'], no: '白米乾乾的，不必冰，放在陰涼的櫃子裡就好，記得蓋緊。', why: '白米放常溫的櫃子，記得密封。' },
      { e: '🍌', n: '香蕉', ok: ['room'], no: '香蕉冰了，皮會變黑喔！放在常溫就好。', why: '香蕉怕冷，放常溫就好。' },
      { e: '🥫', n: '罐頭', ok: ['room'], why: '還沒打開的罐頭，可以放常溫。' },
    ]);
    await sortGame(ctx, {
      svg, zones, items, home: { x: 672, y: 240 }, radius: 110, tokenR: 58,
      ask: it => `${it.n}要放在哪裡？`,
      tray: (z, it) => { const n = z.n++; const per = z.id === 'chill' ? 3 : 3; emoji(z.tray, -60 + (n % per) * 60, (z.id === 'freeze' ? 4 : 10) + Math.floor(n / per) * 56, it.e, 42); },
    });
    if (!ctx.alive()) return;
    // 先進先出
    await ctx.say('冰箱裡有兩瓶鮮奶，一瓶明天到期，一瓶下星期才到期。', 'think');
    const pop = S('g', {}, svg);
    S('rect', { x: 150, y: 120, width: 500, height: 240, rx: 30, fill: '#fff', stroke: '#ffd166', 'stroke-width': 8 }, pop);
    [[290, '明天到期', '#ff7a45'], [510, '下週到期', '#2bb3a3']].forEach(([x, t, c]) => {
      emoji(pop, x, 215, '🥛', 90);
      S('rect', { x: x - 80, y: 280, width: 160, height: 46, rx: 23, fill: c }, pop);
      label(pop, x, 312, t, { size: 24, fill: '#fff', stroke: c });
    });
    await ctx.choice({
      question: '要先喝哪一瓶呢',
      options: [
        { label: '先喝明天到期的', icon: '⏰', ok: true },
        { label: '先喝下週到期的', icon: '📅', why: '這樣明天到期的那瓶，可能來不及喝就過期，只好丟掉了。' },
      ],
    });
    if (!ctx.alive()) return;
    await ctx.say('答對了！快到期的先吃，這叫做「先進先出」，食物就不會被浪費。', 'happy');
    ctx.finish({
      title: '冰箱收納小撇步',
      art: '<div style="font-size:46px;line-height:1.4;text-align:center">❄️🍦<br>🧊🥛🥬<br>🏠🍌🍚</div>',
      points: [
        { icon: '❄️', text: '冰淇淋、冷凍食品放<b>冷凍</b>；鮮奶、青菜、雞蛋放<b>冷藏</b>。' },
        { icon: '🍌', text: '白米、香蕉、沒打開的罐頭，放<b>常溫</b>陰涼處就好。' },
        { icon: '⏰', text: '快到期的放前面、先吃掉，叫做<b>先進先出</b>。' },
      ],
      keywords: ['保存食物', '先進先出'],
    });
  },
});

/* ---------- 12. 不浪費小達人（2D 情境題） ---------- */
defineStation({
  id: 'no-waste', zone: 'save', icon: '🍱', title: '不浪費小達人', sub: '四個生活小情境',
  intro: '吃飯的時候，怎麼做才不會浪費食物？一起來想想看！',
  async build(ctx) {
    const svg = ctx.svg('0 0 800 500');
    const bg = S('rect', { width: 800, height: 500, fill: '#fff6e8' }, svg);
    const scene = S('g', {}, svg);
    const rounds = [
      {
        bg: '#fff6e8', draw: g => {
          S('rect', { x: 120, y: 300, width: 560, height: 40, rx: 20, fill: '#d9a066' }, g);
          ['🍗', '🍝', '🥗', '🍤', '🍰'].forEach((e, i) => emoji(g, 190 + i * 105, 260, e, 70));
          emoji(g, 400, 120, '🧒', 110); label(g, 400, 410, '自助餐好多菜！', { size: 30 });
        },
        q: '自助餐有好多好吃的，要怎麼拿呢',
        opts: [
          { label: '吃多少拿多少，不夠再拿', icon: '👍', ok: true },
          { label: '每一樣都先拿一大盤', icon: '🍽️', why: '拿太多吃不完，剩下的就只能丟掉了。' },
        ],
        good: '對！先拿一點，吃完不夠再去拿，就不會剩下。',
      },
      {
        bg: '#eef8ff', draw: g => {
          S('ellipse', { cx: 400, cy: 290, rx: 230, ry: 70, fill: '#fff', stroke: '#e1d8c8', 'stroke-width': 6 }, g);
          emoji(g, 340, 260, '🍛', 90); emoji(g, 470, 262, '🥦', 64);
          label(g, 400, 410, '晚餐吃不完……', { size: 30 }); emoji(g, 400, 110, '😋', 90);
        },
        q: '晚餐煮太多吃不完，怎麼辦',
        opts: [
          { label: '直接倒掉', icon: '🗑️', why: '倒掉好可惜！農夫辛苦種出來的食物就浪費了。' },
          { label: '蓋好放冰箱，明天吃', icon: '🧊', ok: true },
        ],
        good: '沒錯！剩菜蓋好冰起來，下一餐熱一熱又是一道菜。在外面吃不完，也可以打包回家。',
      },
      {
        bg: '#f2fbea', draw: g => {
          S('rect', { x: 170, y: 250, width: 460, height: 120, rx: 20, fill: '#c98a4a' }, g);
          emoji(g, 270, 230, '🥕', 80, { transform: 'rotate(40 270 230)' }); emoji(g, 400, 230, '🍎', 80); emoji(g, 530, 230, '🥒', 80, { transform: 'rotate(-30 530 230)' });
          label(g, 400, 330, '長得歪歪的', { size: 30, fill: '#fff', stroke: '#8a5a2e' });
          emoji(g, 400, 110, '🤔', 90);
        },
        q: '市場有長得歪歪醜醜的蔬果，它們的營養呢',
        opts: [
          { label: '一樣營養，也一樣好吃', icon: '💪', ok: true },
          { label: '比較沒營養，不要買', icon: '🙅', why: '長相不會影響營養喔！醜醜的蔬果常常被丟掉，好可惜。' },
        ],
        good: '答對了！「醜蔬果」一樣營養，選它們也是在幫忙減少浪費。',
      },
      {
        bg: '#fff0f3', draw: g => {
          emoji(g, 260, 250, '🍞', 110); emoji(g, 380, 250, '🍞', 110); emoji(g, 500, 250, '🍞', 110);
          S('rect', { x: 210, y: 330, width: 380, height: 50, rx: 25, fill: '#ff7a45' }, g);
          label(g, 400, 364, '買太多吐司了！', { size: 28, fill: '#fff', stroke: '#ff7a45' });
          emoji(g, 600, 120, '📅', 70);
        },
        q: '家裡吐司太多，快要吃不完了，怎麼辦',
        opts: [
          { label: '放到發霉再丟', icon: '🦠', why: '發霉了就不能吃了，一定要丟掉，太浪費了。' },
          { label: '分給家人朋友，或先冰冷凍', icon: '🤝', ok: true },
        ],
        good: '好主意！分享給別人，或冰進冷凍庫，想吃的時候烤一烤就好。',
      },
    ];
    for (let i = 0; i < rounds.length; i++) {
      const R = rounds[i];
      scene.innerHTML = ''; bg.setAttribute('fill', R.bg);
      label(scene, 60, 50, `${i + 1} / ${rounds.length}`, { size: 24, anchor: 'start', fill: '#8a5a2e' });
      R.draw(scene);
      scene.style.opacity = 0;
      await ctx.tween(300, k => { scene.style.opacity = k; });
      await ctx.choice({ question: R.q, options: shuffle(R.opts.slice()) });
      if (!ctx.alive()) return;
      emoji(scene, 690, 110, '⭐', 70); Sfx.grow();
      await ctx.say(R.good, 'happy');
      if (!ctx.alive()) return;
      await ctx.wait(400);
    }
    ctx.finish({
      title: '不浪費小達人',
      art: '<div style="font-size:46px;line-height:1.4;text-align:center">🍽️👍<br>🧊🥕🤝</div>',
      points: [
        { icon: '🍽️', text: '<b>吃多少、拿多少</b>，不夠再拿。' },
        { icon: '🧊', text: '吃不完的蓋好冰起來，或<b>打包</b>回家。' },
        { icon: '🥕', text: '<b>醜蔬果</b>一樣營養；食物多了可以<b>分享</b>或冷凍。' },
      ],
      keywords: ['惜食', '減少浪費'],
    });
  },
});
