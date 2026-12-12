/* 地震探險館 — 展區三：防震蓋房子（搖搖桌蓋高塔、101 大金球、土壤液化、隔震墊） */
'use strict';

/* ================= 9. 搖搖桌蓋高塔 ================= */
defineExhibit({
  id: 'brace', zone: 'build', title: '搖搖桌蓋高塔', icon: 'tower',
  goal: '蓋一座地震搖不倒的高塔！',
  recap: '加上斜撐變成三角形，高塔就不會歪。',
  build(ctx) {
    const g = ctx.g, BY = 410, XL = 310, XR = 490, SH = 100, N = 3;
    Art.sky(g, 452, { clouds: true });
    const table = S('g', {}, g);
    S('rect', { x: 190, y: BY, width: 420, height: 26, rx: 8, fill: '#8a94a8', stroke: OL, 'stroke-width': 4 }, table);
    [230, 330, 470, 570].forEach(x => S('circle', { cx: x, cy: BY + 36, r: 11, fill: '#4a3320' }, table));
    label(table, 400, BY + 21, '搖搖桌', { size: 18, stroke: 'none', fill: '#fff' });
    const tower = S('g', {}, g);
    const braced = [false, false, false], st = { h: [SH, SH, SH], s: [0, 0, 0], tx: 0 };
    const bays = [], braces = [], cols = [], beams = [];
    for (let i = 0; i < N; i++) {
      bays.push(S('path', { fill: '#fff', 'fill-opacity': .5, stroke: 'none' }, tower));
      braces.push(S('path', { stroke: '#ff9f1c', 'stroke-width': 12, 'stroke-linecap': 'round', opacity: 0, 'pointer-events': 'none' }, tower));
    }
    const plus = braces.map((b, i) => S('g', { 'pointer-events': 'none', html: '<circle r="24" fill="#fff" stroke="#ff9f1c" stroke-width="4" stroke-dasharray="7 6"/><path d="M-11 0 H11 M0 -11 V11" stroke="#ff9f1c" stroke-width="6" stroke-linecap="round"/>' }, tower));
    for (let i = 0; i < N; i++) cols.push(S('path', { stroke: '#7a5a3c', 'stroke-width': 14, 'stroke-linecap': 'round', fill: 'none', 'pointer-events': 'none' }, tower));
    for (let i = 0; i <= N; i++) beams.push(S('path', { stroke: '#5a3a22', 'stroke-width': 14, 'stroke-linecap': 'round', 'pointer-events': 'none' }, tower));
    const roof = S('g', { 'pointer-events': 'none' }, tower);
    S('path', { d: 'M-112 0 L0 -66 L112 0Z', fill: '#f0674f', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, roof);
    const face = Art.face(roof, 0, -24, .9, 'smile');
    function draw() {
      const X = [st.tx], Y = [BY];
      for (let i = 0; i < N; i++) { X.push(X[i] + st.s[i]); Y.push(Y[i] - st.h[i]); }
      table.setAttribute('transform', `translate(${st.tx} 0)`);
      for (let i = 0; i < N; i++) {
        const a = [XL + X[i], Y[i]], b = [XR + X[i], Y[i]], c = [XR + X[i + 1], Y[i + 1]], d = [XL + X[i + 1], Y[i + 1]];
        bays[i].setAttribute('d', `M${a} L${b} L${c} L${d}Z`.replace(/,/g, ' '));
        cols[i].setAttribute('d', `M${a[0]} ${a[1]} L${d[0]} ${d[1]} M${b[0]} ${b[1]} L${c[0]} ${c[1]}`);
        braces[i].setAttribute('d', `M${a[0]} ${a[1]} L${c[0]} ${c[1]}`); braces[i].setAttribute('opacity', braced[i] ? 1 : 0);
        plus[i].setAttribute('transform', `translate(${(a[0] + c[0]) / 2} ${(a[1] + c[1]) / 2})`); plus[i].setAttribute('opacity', braced[i] || running ? 0 : 1);
      }
      for (let i = 0; i <= N; i++) beams[i].setAttribute('d', `M${XL + X[i] - 8} ${Y[i]} H${XR + X[i] + 8}`);
      roof.setAttribute('transform', `translate(${400 + X[N]} ${Y[N] - 6})`);
    }
    let running = false;
    function toggle(i) {
      if (running) return;
      braced[i] = !braced[i]; if (braced[i]) Sfx.snap(); else Sfx.drop(); draw();
      const n = braced.filter(Boolean).length;
      ctx.say(n === N ? '三層都加上斜撐了！按「搖搖看」！' : braced[i] ? '加上一根斜斜的柱子！變成三角形了！' : '拿掉了。', { mood: n === N ? 'happy' : 'smile', speak: n === N || n === 1 });
    }
    bays.forEach((b, i) => ctx.tap(b, () => toggle(i)));
    async function shake() {
      if (running) return; running = true; ctx.lock(true); ctx.clearPoint();
      const weak = braced.indexOf(false);
      Sfx.rumble(.8); Sfx.buzz(300); face.setMood('wow');
      ctx.say('搖搖桌開始搖了！', { mood: 'wow', speak: false });
      const T = weak < 0 ? 3.4 : 2.3;
      await new Promise(done => ctx.loop((dt, t) => {
        const env = Math.min(1, t / .4);
        st.tx = Math.sin(t * 10) * 16 * env;
        for (let i = 0; i < N; i++) st.s[i] = braced[i] ? 0 : Math.sin(t * 10 - 1.2) * Math.min(1, t / 2) * 40;
        draw();
        if (t >= T) { done(); return false; }
      }));
      if (weak < 0) {
        await ctx.tween(300, k => { st.tx *= (1 - k); draw(); });
        Sfx.rumble(0); st.tx = 0; draw(); face.setMood('happy');
        ctx.success('每一層都有斜撐，高塔站得穩穩的');
      } else {
        Sfx.crash(); face.setMood('dizzy');
        const s0 = st.s.slice(), tx0 = st.tx;
        await ctx.tween(600, k => { st.tx = tx0 * (1 - k); for (let i = 0; i < N; i++) if (!braced[i]) { st.s[i] = lerp(s0[i], 84, k); st.h[i] = lerp(SH, 22, k); } draw(); }, Ease.in);
        Sfx.rumble(0);
        ctx.fail('沒有斜撐的那一層歪掉，垮下來了', '四方形一推就歪。每一層都要加上斜斜的柱子，變成三角形', { keep: true, onRetry() { running = false; st.h = [SH, SH, SH]; st.s = [0, 0, 0]; st.tx = 0; face.setMood('smile'); draw(); } });
      }
    }
    ctx.controls([{ id: 'go', label: '搖搖看！', cls: 'go', fn: shake }]);
    draw();
    ctx.say('這座高塔有三層。點一點格子，可以加上斜斜的柱子。蓋好了就按「搖搖看」！');
    ctx.hint(() => {
      const i = braced.indexOf(false);
      if (i >= 0) { ctx.point(400, BY - SH * i - SH / 2); ctx.say('點一下這一層，加上斜斜的柱子。三層都要加喔！'); }
      else { ctx.pointBtn('go'); ctx.say('三層都加好了，按「搖搖看」！'); }
    });
    ctx.auto = () => { braced.forEach((b, i) => { if (!b) toggle(i); }); shake(); };
    ctx.autoFail = () => { shake(); };
  },
  quiz: { q: '哪一種形狀最穩，不容易被推歪？', options: [{ t: '三角形', i: 'triangle', ok: true }, { t: '正方形', i: 'square' }, { t: '歪歪的四邊形', i: 'slanted' }] },
  explain: '四方形的框框，一推就歪掉。加上一根斜斜的柱子，變成兩個三角形，就推不歪了。三角形是最穩的形狀，所以高樓和鐵塔裡面，藏著很多三角形！',
  keys: ['四方形', '斜斜的柱子', '三角形', ['最穩', '最穩的形狀']],
  fact: '下次看到大橋和高高的電塔，找找看上面有幾個三角形！', factKey: '找找三角形',
  anim(g, a) {
    const sq = S('path', { fill: '#cdeeff', stroke: OL, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g), tr = S('path', { fill: '#fff3a6', stroke: OL, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g), br = S('path', { stroke: '#ff9f1c', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
    const ar1 = Art.arrow(g, 20, 80, 52, 80, '#ff6b4a', 7), ar2 = Art.arrow(g, 220, 80, 252, 80, '#ff6b4a', 7);
    const t1 = aText(g, 110, 222, '歪掉了', { size: 20, fill: '#c2473d' }); aText(g, 310, 222, '穩穩的', { size: 20, fill: '#168a52' });
    a.loop((dt, t) => {
      const s = Math.max(0, Math.sin(t * 2.2)) * 44, p = Math.max(0, Math.sin(t * 2.2)) * 6;
      sq.setAttribute('d', `M60 190 H160 L${160 + s} 70 H${60 + s}Z`); tr.setAttribute('d', 'M260 190 H360 V70 H260Z'); br.setAttribute('d', 'M260 190 L360 70');
      ar1.setAttribute('transform', `translate(${p} 0)`); ar2.setAttribute('transform', `translate(${p} 0)`); t1.setAttribute('opacity', s > 20 ? 1 : .2);
    });
  },
});

/* ================= 10. 101 大金球 ================= */
defineExhibit({
  id: 'damper', zone: 'build', title: '101 大金球', icon: 'ball101',
  goal: '在高樓裡掛一顆球，讓大樓不要搖得太厲害！',
  recap: '大樓往右搖，大金球往左擺，把大樓拉回來。',
  build(ctx) {
    const g = ctx.g, GY = 440;
    Art.sky(g, GY);
    Art.house(g, 110, GY - 2, 90, 60, { face: false }); Art.house(g, 700, GY - 2, 100, 70, { face: false, roof: '#5b8def' }); Art.tree(g, 210, GY - 2, 1.2); Art.tree(g, 600, GY - 2, 1.1);
    const b = S('g', {}, g);
    // 一節一節的高樓
    S('rect', { x: -70, y: -40, width: 140, height: 40, fill: '#9fc7d8', stroke: OL, 'stroke-width': 4 }, b);
    for (let i = 0; i < 4; i++) { const y = -40 - i * 52; S('path', { d: `M-48 ${y} L-60 ${y - 52} H60 L48 ${y}Z`, fill: i % 2 ? '#8fd0c8' : '#a8e0d6', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, b); S('path', { d: `M-30 ${y - 14} H30 M-34 ${y - 32} H34`, stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .7 }, b); }
    S('path', { d: 'M-52 -248 L-64 -338 H64 L52 -248Z', fill: '#bfeee6', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, b);
    S('path', { d: 'M-22 -338 H22 L10 -370 H-10Z', fill: '#8fd0c8', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, b); S('path', { d: 'M0 -370 V-420', stroke: OL, 'stroke-width': 6, 'stroke-linecap': 'round' }, b);
    S('circle', { cx: 0, cy: -292, r: 38, fill: '#24346e', stroke: OL, 'stroke-width': 4 }, b);
    const ball = S('g', {}, b);
    const f1 = Art.face(b, -34, -224, .5, 'smile'), f2 = Art.face(b, 34, -224, .5, 'smile');
    let kind = null, running = false;
    function drawBall(off = 0) {
      ball.innerHTML = '';
      if (kind === 'gold') { S('path', { d: `M-12 -328 L${off} -292 M12 -328 L${off} -292`, stroke: '#cfd8ea', 'stroke-width': 3 }, ball); S('circle', { cx: off, cy: -286, r: 24, fill: '#ffd23f', stroke: '#c98a00', 'stroke-width': 3.5 }, ball); S('path', { d: `M${off - 22} -286 H${off + 22} M${off - 18} -298 H${off + 18} M${off - 18} -274 H${off + 18}`, stroke: '#c98a00', 'stroke-width': 2.5 }, ball); }
      else if (kind === 'balloon') { S('path', { d: `M0 -328 L${off} -302`, stroke: '#cfd8ea', 'stroke-width': 2.5 }, ball); S('ellipse', { cx: off, cy: -286, rx: 14, ry: 17, fill: '#ff8fbf', stroke: OL, 'stroke-width': 3 }, ball); }
      else label(ball, 0, -280, '?', { size: 34, fill: '#fff', stroke: 'none' });
    }
    const pose = (deg, off) => { b.setAttribute('transform', `translate(400 ${GY}) rotate(${deg})`); drawBall(off); };
    pose(0, 0);
    async function shake(id) {
      if (running) return; running = true; ctx.lock(true);
      const A = id === 'gold' ? 2 : 8.5;
      ctx.quake(.5); f1.setMood('wow'); f2.setMood('wow');
      ctx.say('地震來了！大樓開始搖了！', { mood: 'wow', speak: false });
      await new Promise(done => ctx.loop((dt, t) => {
        const env = Math.min(1, t / .8) * Math.min(1, Math.max(0, (4.4 - t) / .7)), s = Math.sin(t * 3.4);
        pose(s * A * env, id === 'gold' ? -s * 13 * env : s * 9 * env);
        if (id !== 'gold' && t > 1.4) { f1.setMood('dizzy'); f2.setMood('dizzy'); }
        if (t >= 4.4) { pose(0, 0); done(); return false; }
      }));
      ctx.quake(0);
      if (id === 'gold') { f1.setMood('happy'); f2.setMood('happy'); ctx.success('大樓往右搖，大金球就往左擺，把大樓拉回來了'); }
      else ctx.fail('大樓搖得好厲害，裡面的人頭都暈了', '氣球太輕了，拉不住大樓。要掛重重的大金球');
    }
    const pg = pickAndGo(ctx, [{ id: 'gold', label: '重重的大金球', ico: 'ball101' }, { id: 'balloon', label: '輕輕的氣球', ico: 'balloon' }], '搖一搖！',
      id => { kind = id; pose(0, 0); Sfx.pick(); ctx.say(id === 'gold' ? '掛上重重的大金球！按「搖一搖」試試看！' : '掛上輕輕的氣球！按「搖一搖」試試看！'); }, shake);
    ctx.say('高樓的頂樓要掛什麼，大樓才不會搖得太厲害？選一個，再搖一搖！');
    ctx.hint(() => { if (pg.cur !== 'gold') { ctx.pointBtn('gold'); ctx.say('選重重的大金球！要夠重，才拉得住大樓。'); } else { ctx.pointBtn('go'); ctx.say('按「搖一搖」！'); } });
    ctx.auto = () => { pg.pick('gold'); pg.go(); };
    ctx.autoFail = () => { pg.pick('balloon'); pg.go(); };
  },
  quiz: { q: '大樓往右搖的時候，大金球會往哪邊擺？', options: [{ t: '相反的左邊', i: 'opposite', ok: true }, { t: '一樣的右邊', i: 'sameway' }, { t: '完全不動', i: 'still' }] },
  explain: '台北 101 大樓裡面，掛著一顆超級重的大金球，叫做阻尼器。大樓往右搖，大金球就往左擺，把大樓拉回來。這樣大樓就不會搖得太厲害。',
  keys: ['大金球', '阻尼器', ['相反', '往左擺'], '拉回來'],
  fact: '這顆大金球有六百六十公噸，跟一百多隻大象一樣重！它掛在八十七樓到九十二樓之間。', factKey: '跟一百多隻大象一樣重',
  anim(g, a) {
    S('path', { d: 'M40 222 H360', stroke: OL, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    const b = S('g', {}, g); S('path', { d: 'M-34 0 L-44 -170 H44 L34 0Z', fill: '#a8e0d6', stroke: OL, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, b); S('circle', { cx: 0, cy: -128, r: 30, fill: '#24346e', stroke: OL, 'stroke-width': 3 }, b);
    const ball = S('circle', { cy: -124, r: 15, fill: '#ffd23f', stroke: '#c98a00', 'stroke-width': 3 }, b), st = S('path', { stroke: '#cfd8ea', 'stroke-width': 2.5 }, b);
    const a1 = S('g', {}, g), a2 = S('g', {}, g); Art.arrow(a1, 250, 60, 310, 60, '#5b8def', 8); Art.arrow(a2, 150, 60, 90, 60, '#ff9f1c', 8);
    aText(g, 290, 40, '大樓', { size: 17, fill: '#1f6fc2' }); aText(g, 110, 40, '金球', { size: 17, fill: '#c98a00' });
    a.loop((dt, t) => { const s = Math.sin(t * 2.6); b.setAttribute('transform', `translate(200 220) rotate(${s * 5})`); ball.setAttribute('cx', -s * 12); st.setAttribute('d', `M0 -156 L${-s * 12} -124`); a1.setAttribute('opacity', s > .15 ? 1 : .15); a2.setAttribute('opacity', s > .15 ? 1 : .15); });
  },
});

/* ================= 11. 土壤液化 ================= */
defineExhibit({
  id: 'liquefy', zone: 'build', title: '軟軟的地會下沉', icon: 'sink',
  goal: '幫房子選一塊地震也不怕的地！',
  recap: '濕沙地一搖就變得像泥巴，房子會歪掉下沉。',
  build(ctx) {
    const g = ctx.g, GY = 260;
    S('rect', { width: 800, height: 500, fill: '#cdeeff' }, g); Art.cloud(g, 90, 60, 1); Art.cloud(g, 600, 50, .9);
    const ground = S('g', {}, g), piles = S('g', {}, g), hg = S('g', {}, g), water = S('g', { 'pointer-events': 'none' }, g);
    const house = Art.house(hg, 0, 0, 170, 120, { roof: '#f0674f' });
    let kind = null, running = false, dots = [];
    const pose = (sink, tilt) => hg.setAttribute('transform', `translate(400 ${GY + sink}) rotate(${tilt} 60 0)`);
    function drawGround() {
      ground.innerHTML = ''; piles.innerHTML = ''; water.innerHTML = ''; dots = [];
      S('rect', { x: 0, y: 440, width: 800, height: 60, fill: '#9aa3b5' }, ground);
      S('path', { d: 'M40 468 l30 -12 l24 14 M300 478 l36 -16 l30 10 M560 462 l40 14 l34 -12', stroke: '#6b7488', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, ground);
      label(ground, 720, 482, '硬地層', { size: 20 });
      if (kind === 'rock') {
        S('rect', { x: 0, y: GY, width: 800, height: 182, fill: '#b9bfd0', stroke: OL, 'stroke-width': 4 }, ground);
        S('path', { d: 'M60 300 l50 30 l40 -20 M240 380 l60 -30 l50 24 M520 320 l40 34 l60 -20 M640 400 l50 -20', stroke: '#8a94a8', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ground);
      } else {
        S('rect', { x: 0, y: GY, width: 800, height: 182, fill: '#ecd29a', stroke: OL, 'stroke-width': 4 }, ground);
        if (kind) {
          for (let i = 0; i < 70; i++) S('circle', { cx: rand(10, 790), cy: rand(GY + 12, 432), r: rand(4, 8), fill: '#d9b46a' }, ground);
          for (let i = 0; i < 34; i++) { const d = S('circle', { cx: rand(20, 780), cy: rand(GY + 40, 430), r: rand(4, 7), fill: '#5bb8f5', opacity: .85 }, water); dots.push({ el: d, y: +d.getAttribute('cy'), v: rand(30, 60) }); }
        }
        if (kind === 'pile') [-60, 60].forEach(x => { S('rect', { x: 400 + x - 9, y: GY - 2, width: 18, height: 200, fill: '#8a94a8', stroke: OL, 'stroke-width': 3 }, piles); S('path', { d: `M${400 + x - 9} ${GY + 198} h18 l-9 16Z`, fill: '#8a94a8', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, piles); });
      }
      S('path', { d: `M0 ${GY} H800`, stroke: kind === 'rock' ? OL : '#8fd65e', 'stroke-width': kind === 'rock' ? 4 : 10 }, ground);
    }
    drawGround(); pose(0, 0);
    async function shake(id) {
      if (running) return; running = true; ctx.lock(true);
      ctx.quake(.8); house.face.setMood('wow');
      ctx.say('地震來了！', { mood: 'wow', speak: false });
      const mud = id !== 'rock' ? S('rect', { x: 0, y: GY, width: 800, height: 182, fill: '#a9824e', opacity: 0, 'pointer-events': 'none' }, ground) : null;
      await new Promise(done => ctx.loop((dt, t) => {
        const p = Math.min(1, t / 3);
        if (id !== 'rock') { dots.forEach(d => { d.y = Math.max(GY + 6, d.y - d.v * dt); d.el.setAttribute('cy', d.y); }); mud.setAttribute('opacity', p * .55); }
        if (id === 'wet') { pose(p * p * 56, p * p * 15); if (p > .5) house.face.setMood('dizzy'); }
        if (t >= 3.4) { done(); return false; }
      }));
      ctx.quake(0);
      if (id === 'wet') ctx.fail('沙地變得像泥巴水一樣軟，房子歪掉、沉下去了', '房子要蓋在硬硬的地上，或是把長長的樁打到硬地層');
      else { house.face.setMood('happy'); ctx.success(id === 'rock' ? '硬硬的岩石地搖不軟，房子站得穩穩的' : '長長的樁插到硬地層，沙子變軟了房子也不會倒'); }
    }
    const pg = pickAndGo(ctx, [{ id: 'wet', label: '濕濕的沙地', ico: 'mud' }, { id: 'rock', label: '硬硬的岩石地', ico: 'stone' }, { id: 'pile', label: '沙地加長樁', ico: 'pile' }], '搖一搖！',
      id => { kind = id; drawGround(); Sfx.pick(); ctx.say({ wet: '濕濕的沙地，沙子中間有好多水！', rock: '硬硬的岩石地！', pile: '在沙地打兩根長長的樁，一直插到下面的硬地層！' }[id] + '按「搖一搖」試試看！'); }, shake);
    ctx.say('房子要蓋在哪一種地上，地震來了才不怕？選一個，再搖一搖！');
    ctx.hint(() => { if (!pg.cur || pg.cur === 'wet') { ctx.pointBtn('rock'); ctx.say('選硬硬的岩石地！硬硬的地，搖了也不會變軟。'); } else { ctx.pointBtn('go'); ctx.say('按「搖一搖」！'); } });
    ctx.auto = () => { pg.pick('rock'); pg.go(); };
    ctx.autoFail = () => { pg.pick('wet'); pg.go(); };
  },
  quiz: { q: '濕濕的沙地，地震一搖會變成什麼樣子？', options: [{ t: '像泥巴水一樣軟', i: 'mud', ok: true }, { t: '像石頭一樣硬', i: 'stone' }, { t: '像冰塊一樣冰', i: 'ice' }] },
  explain: '沙子和沙子的中間，藏著很多水。平常沙子互相靠著，可以撐住房子。地震一搖，沙子散開了，泡在水裡，地面就變得像泥巴水一樣軟，房子就會歪掉、沉下去。這叫做土壤液化。',
  keys: ['沙子', '水', '泥巴水', '土壤液化'],
  fact: '蓋房子以前，工程師會先檢查地底下是什麼土，還會把長長的樁打到硬硬的地層。', factKey: '先檢查地底下',
  anim(g, a) {
    S('rect', { x: 0, y: 130, width: 400, height: 110, fill: '#ecd29a' }, g);
    const grains = [], drops = [];
    for (let i = 0; i < 36; i++) { const x = 22 + (i % 12) * 32, y = 150 + Math.floor(i / 12) * 30; grains.push({ el: S('circle', { cx: x, cy: y, r: 13, fill: '#d9b46a', stroke: OL, 'stroke-width': 2 }, g), x, y, p: rand(0, 6) }); }
    for (let i = 0; i < 22; i++) { const x = 38 + (i % 11) * 32, y = 165 + Math.floor(i / 11) * 30; drops.push({ el: S('circle', { cx: x, cy: y, r: 5, fill: '#5bb8f5' }, g), x, y }); }
    const h = S('g', {}, g); Art.house(h, 0, 0, 80, 60); const tx = aText(g, 320, 50, '', { size: 20, fill: '#c2473d' });
    a.loop((dt, t) => { const c = t % 6, k = clamp((c - 1.5) / 2.5, 0, 1), sh = c > 1.5 && c < 5 ? 1 : 0; grains.forEach(q => { q.el.setAttribute('cx', q.x + Math.sin(t * 20 + q.p) * 5 * sh * k); q.el.setAttribute('cy', q.y + Math.cos(t * 17 + q.p) * 4 * sh * k + k * 6); }); drops.forEach(d => d.el.setAttribute('cy', d.y - k * 34)); h.setAttribute('transform', `translate(200 ${132 + k * 30}) rotate(${k * 12})`); tx.textContent = k > .5 ? '變軟了！' : ''; });
  },
});

/* ================= 12. 隔震墊 ================= */
defineExhibit({
  id: 'isolate', zone: 'build', title: '房子穿軟鞋', icon: 'spring',
  goal: '在房子下面墊個東西，讓地震搖不到房子！',
  recap: '軟軟的隔震墊，把搖晃擋在房子下面。',
  build(ctx) {
    const g = ctx.g, GY = 410, FY = 366;
    S('rect', { width: 800, height: 500, fill: '#cdeeff' }, g); Art.cloud(g, 80, 60, 1); Art.cloud(g, 620, 70, .9);
    const ground = S('g', {}, g);
    S('rect', { x: -60, y: GY, width: 920, height: 120, fill: '#c98f5a', stroke: OL, 'stroke-width': 4 }, ground);
    S('rect', { x: -60, y: GY - 8, width: 920, height: 16, fill: '#8fd65e', stroke: '#5fae3a', 'stroke-width': 3 }, ground);
    Art.tree(ground, 110, GY - 4, 1.3); Art.tree(ground, 700, GY - 4, 1.2);
    const pads = S('g', {}, g), hg = S('g', {}, g);
    // 房子（剖面）
    S('rect', { x: 270, y: 170, width: 260, height: FY - 170, rx: 8, fill: '#fff8e6', stroke: OL, 'stroke-width': 4 }, hg);
    S('path', { d: 'M250 174 L400 84 L550 174Z', fill: '#5b8def', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, hg);
    S('rect', { x: 262, y: FY - 6, width: 276, height: 14, rx: 5, fill: '#8a94a8', stroke: OL, 'stroke-width': 3.5 }, hg);
    S('rect', { x: 420, y: 296, width: 90, height: 12, rx: 4, fill: '#c98a5a', stroke: OL, 'stroke-width': 3 }, hg); S('path', { d: 'M430 308 V358 M500 308 V358', stroke: OL, 'stroke-width': 7, 'stroke-linecap': 'round' }, hg);
    const vase = S('g', {}, hg); S('path', { d: 'M-10 0 Q-18 -18 -6 -30 V-40 H6 V-30 Q18 -18 10 0Z', fill: '#ff8fbf', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, vase); S('circle', { cx: 0, cy: -50, r: 9, fill: '#ffd23f', stroke: OL, 'stroke-width': 2.5 }, vase);
    const kid = S('g', {}, hg);
    const setKid = m => { kid.innerHTML = `<g transform="translate(286 230) scale(1.3)">${Art.kidMarkup({ girl: true, shirt: '#8fd65e', mood: m })}</g>`; };
    setKid('smile'); vase.setAttribute('transform', 'translate(465 296)');
    let kind = null, running = false;
    function drawPads(gx = 0, hx = 0) {
      pads.innerHTML = '';
      const top = FY + 8, bot = GY - 8;
      [300, 400, 500].forEach(x => {
        if (kind === 'rubber') for (let i = 0; i < 3; i++) { const k0 = i / 3, k1 = (i + 1) / 3, y0 = lerp(top, bot, k0), y1 = lerp(top, bot, k1), x0 = x + lerp(hx, gx, k0), x1 = x + lerp(hx, gx, k1); S('path', { d: `M${x0 - 26} ${y0} H${x0 + 26} L${x1 + 26} ${y1} H${x1 - 26}Z`, fill: i % 2 ? '#3b3b4a' : '#6b6b7c', stroke: OL, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, pads); }
        else if (kind === 'stone') S('path', { d: `M${x + gx - 30} ${bot} L${x + gx - 24} ${top} H${x + gx + 24} L${x + gx + 30} ${bot}Z`, fill: '#b9bfd0', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, pads);
        else if (kind === 'glue') S('path', { d: `M${x + gx - 30} ${bot} Q${x + gx - 22} ${top + 6} ${x + gx - 12} ${top} H${x + gx + 12} Q${x + gx + 22} ${top + 6} ${x + gx + 30} ${bot}Z`, fill: '#fff3a6', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, pads);
        else { S('rect', { x: x - 26, y: top, width: 52, height: bot - top, rx: 6, fill: 'none', stroke: OL, 'stroke-width': 3, 'stroke-dasharray': '7 7' }, pads); label(pads, x, bot - 8, '?', { size: 26 }); }
      });
    }
    const pose = (gx, hx, rot = 0) => { ground.setAttribute('transform', `translate(${gx} 0)`); hg.setAttribute('transform', `translate(${hx} 0) rotate(${rot} 400 ${FY})`); drawPads(gx, hx); };
    pose(0, 0);
    async function shake(id) {
      if (running) return; running = true; ctx.lock(true);
      const soft = id === 'rubber'; let fell = false;
      Sfx.rumble(.8); Sfx.buzz(300); setKid('wow');
      ctx.say('地震來了！地面搖得好大！', { mood: 'wow', speak: false });
      await new Promise(done => ctx.loop((dt, t) => {
        const env = Math.min(1, t / .5) * Math.min(1, Math.max(0, (4 - t) / .5)), gx = Math.sin(t * 9) * 34 * env;
        pose(gx, soft ? gx * .12 : gx, soft ? 0 : Math.sin(t * 18) * 2.4 * env);
        if (!soft && t > 1.3 && !fell) { fell = true; Sfx.crash(); setKid('dizzy'); ctx.tween(500, k => vase.setAttribute('transform', `translate(${lerp(465, 396, k)} ${lerp(296, 362, k * k)}) rotate(${-110 * k})`), Ease.linear); }
        if (t >= 4) { pose(0, 0); done(); return false; }
      }));
      Sfx.rumble(0);
      if (soft) { setKid('happy'); ctx.success('地面搖得很大，可是墊子上面的房子只有輕輕動'); }
      else ctx.fail('房子跟著地面一起大搖，花瓶摔下來了', id === 'stone' ? '石頭硬硬的，搖晃全部傳到房子上。要墊軟軟的橡皮墊' : '黏在地上，房子就跟地面一起搖。要墊軟軟的橡皮墊');
    }
    const pg = pickAndGo(ctx, [{ id: 'rubber', label: '軟軟的橡皮墊', ico: 'rubber' }, { id: 'stone', label: '硬硬的大石頭', ico: 'stone' }, { id: 'glue', label: '用膠水黏住', ico: 'glue' }], '搖一搖！',
      id => { kind = id; pose(0, 0); Sfx.pick(); ctx.say({ rubber: '墊上軟軟的橡皮墊！', stone: '墊上硬硬的大石頭！', glue: '用膠水把房子黏在地上！' }[id] + '按「搖一搖」試試看！'); }, shake);
    ctx.say('房子和地面的中間，要墊什麼，地震才搖不到房子？選一個，再搖一搖！');
    ctx.hint(() => { if (pg.cur !== 'rubber') { ctx.pointBtn('rubber'); ctx.say('選軟軟的橡皮墊！軟軟的墊子會扭來扭去，把搖晃擋下來。'); } else { ctx.pointBtn('go'); ctx.say('按「搖一搖」！'); } });
    ctx.auto = () => { pg.pick('rubber'); pg.go(); };
    ctx.autoFail = () => { pg.pick('stone'); pg.go(); };
  },
  quiz: { q: '隔震墊是用什麼做的，可以把搖晃擋下來？', options: [{ t: '軟軟的橡皮', i: 'rubber', ok: true }, { t: '硬硬的石頭', i: 'stone' }, { t: '黏黏的膠水', i: 'glue' }] },
  explain: '房子直接蓋在地上，地面一搖，房子就跟著大搖。在房子和地面的中間，放上軟軟的橡皮隔震墊。地震來的時候，地面搖，墊子跟著扭來扭去，上面的房子只會輕輕動。',
  keys: ['隔震墊', ['軟軟的', '軟軟的橡皮'], '地面搖', '輕輕動'],
  fact: '有些醫院的房子下面也有隔震墊，地震的時候，醫生還是可以繼續救人。', factKey: '醫院也在用',
  anim(g, a) {
    const gr = S('g', {}, g); S('rect', { x: -40, y: 190, width: 480, height: 60, fill: '#c98f5a', stroke: OL, 'stroke-width': 3 }, gr);
    const pd = S('g', {}, g), h = S('g', {}, g); Art.house(h, 0, 0, 110, 80, { roof: '#5b8def', mood: 'happy' });
    const a1 = aText(g, 330, 222, '地面：大大搖', { size: 16, fill: '#c2473d' }); aText(g, 200, 34, '房子：輕輕動', { size: 16, fill: '#168a52' });
    a.loop((dt, t) => { const gx = Math.sin(t * 5) * 30, hx = gx * .12; gr.setAttribute('transform', `translate(${gx} 0)`); h.setAttribute('transform', `translate(${200 + hx} 160)`); pd.innerHTML = ''; [160, 240].forEach(x => S('path', { d: `M${x + hx - 16} 160 H${x + hx + 16} L${x + gx + 16} 190 H${x + gx - 16}Z`, fill: '#4b4b5a', stroke: OL, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, pd)); a1.setAttribute('x', 330 + gx * .3); });
  },
});
