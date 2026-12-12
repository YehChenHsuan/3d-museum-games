/* 地震探險館 — 展區二：地震波（P波S波賽跑、自己做地震儀、規模和震度、找震央） */
'use strict';

/* ================= 5. P 波 S 波賽跑 ================= */
defineExhibit({
  id: 'waves', zone: 'waves', title: 'P 波 S 波賽跑', icon: 'race',
  goal: '看看哪一種地震波先到，搶在大搖晃前面躲好！',
  recap: 'P 波先到、小小搖；S 波後到、大大搖。',
  build(ctx) {
    const g = ctx.g, GY = 300;
    Art.sky(g, GY, { soil: '#d9a066' });
    S('path', { d: `M-40 380 Q200 360 400 390 T840 380 V520 H-40Z`, fill: '#c2824a' }, g);
    const F = { x: 100, y: 430 }, H = { x: 600, y: GY + 6 };
    burst(g, F.x, F.y, 34); label(g, F.x, F.y + 62, '地震從這裡開始', { size: 20 });
    // 房間（剖面）
    const house = S('g', {}, g);
    S('rect', { x: 520, y: 120, width: 240, height: 180, rx: 8, fill: '#fff8e6', stroke: OL, 'stroke-width': 4 }, house);
    S('path', { d: 'M500 124 L640 40 L780 124Z', fill: '#f0674f', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, house);
    const lamp = S('g', { transform: 'translate(640 124)' }, house); S('path', { d: 'M0 0 V34', stroke: OL, 'stroke-width': 3 }, lamp); S('path', { d: 'M-18 52 Q0 22 18 52Z', fill: '#ffd23f', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, lamp);
    S('rect', { x: 660, y: 228, width: 86, height: 12, rx: 4, fill: '#c98a5a', stroke: OL, 'stroke-width': 3 }, house); S('path', { d: 'M670 240 V298 M736 240 V298', stroke: OL, 'stroke-width': 7, 'stroke-linecap': 'round' }, house);
    const book = S('rect', { x: 690, y: 212, width: 30, height: 16, rx: 3, fill: '#5b8def', stroke: OL, 'stroke-width': 2.5 }, house);
    const kidG = S('g', {}, house);
    const setKid = pose => { kidG.innerHTML = pose === 'hide' ? `<g transform="translate(662 240) scale(.84)">${Art.kidCrouchMarkup({ shirt: '#ffb347' })}</g>` : `<g transform="translate(540 172) scale(1.3)">${Art.kidMarkup({ shirt: '#ffb347', mood: pose })}</g>`; };
    setKid('smile');
    const alarm = pill(g, 640, 30, '', { size: 24, fill: '#fff3a6', w: 300 }); alarm.setAttribute('opacity', 0);
    // 兩種地震波
    const trail = S('g', {}, g);
    const mk = (name, fill, r) => { const w = S('g', {}, g); S('circle', { r, fill, stroke: OL, 'stroke-width': 3.5 }, w); S('text', { y: r * .36, text: name, 'text-anchor': 'middle', 'font-size': r * 1.1, 'font-weight': 900, fill: '#4a3320' }, w); w.setAttribute('opacity', 0); return w; };
    const pW = mk('P', '#ffd23f', 24), sW = mk('S', '#8fd0ff', 24);
    const pT = S('path', { stroke: '#ffb400', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, trail), sT = S('path', { stroke: '#3d9bf0', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, trail);
    const L = dist(F.x, F.y, H.x, H.y), ang = Math.atan2(H.y - F.y, H.x - F.x), ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    const PT = 2.8, ST = 6.2;
    let phase = 'idle', hid = false;
    function place(w, tr, p, wig, t) {
      const d = L * p, o = wig ? Math.sin(t * 14) * 12 : 0;
      w.setAttribute('transform', `translate(${F.x + ux * d + nx * o} ${F.y + uy * d + ny * o})`); w.setAttribute('opacity', 1);
      let s = '';
      if (wig) { for (let q = 0; q <= d; q += 8) { const oo = Math.sin(q * .09 - t * 6) * 11; s += (q ? 'L' : 'M') + (F.x + ux * q + nx * oo).toFixed(1) + ' ' + (F.y + uy * q + ny * oo).toFixed(1); } }
      else { for (let q = 14; q < d; q += 22 + Math.sin(q * .05 - t * 8) * 8) { s += `M${(F.x + ux * q + nx * 12).toFixed(1)} ${(F.y + uy * q + ny * 12).toFixed(1)}L${(F.x + ux * q - nx * 12).toFixed(1)} ${(F.y + uy * q - ny * 12).toFixed(1)}`; } }
      tr.setAttribute('d', s);
    }
    function start() {
      if (phase !== 'idle') return;
      phase = 'run'; ctx.enable('go', false); ctx.enable('hide', true); Sfx.crack(); ctx.quake(.12);
      ctx.say('地震波出發了！黃色的 P 波和藍色的 S 波，誰會先到？', { mood: 'wow' });
      ctx.loop((dt, t) => {
        if (phase === 'done') return false;
        place(pW, pT, Math.min(1, t / PT), false, t); place(sW, sT, Math.min(1, t / ST), true, t);
        if (t >= PT && phase === 'run') pArrive();
        if (phase === 'p' || phase === 'safe') { house.setAttribute('transform', `translate(${Math.sin(t * 30) * 2} 0)`); lamp.setAttribute('transform', `translate(640 124) rotate(${Math.sin(t * 9) * 6})`); }
        if (t >= ST) { sArrive(); return false; }
      });
    }
    function pArrive() {
      phase = 'p'; Sfx.alarm(); ctx.quake(.3); setKid('wow');
      alarm.set('P 波到了！小小搖'); alarm.setAttribute('opacity', 1);
      ctx.pointBtn('hide');
      ctx.say('P 波先到了！房子小小搖。快按「躲到桌下」！', { mood: 'wow' });
    }
    function hide() {
      if (phase === 'run' || phase === 'idle') { Sfx.nope(); ctx.toast('地震波還沒到喔！等房子小小搖，再躲！'); return; }
      if (phase !== 'p') return;
      phase = 'safe'; hid = true; Sfx.pop(); setKid('hide'); ctx.clearPoint(); ctx.enable('hide', false);
      ctx.say('躲好了！S 波快到了，抓緊！', { mood: 'smile', speak: false });
    }
    async function sArrive() {
      phase = 'done'; ctx.lock(true); ctx.clearPoint(); ctx.quake(1); Sfx.crash();
      alarm.set('S 波到了！大大搖'); alarm.box.setAttribute('fill', '#ffd0c4');
      if (!hid) setKid('dizzy');
      ctx.loop((dt, t) => { if (t > 2.2) { house.removeAttribute('transform'); return false; } house.setAttribute('transform', `translate(${Math.sin(t * 34) * 9} 0)`); lamp.setAttribute('transform', `translate(640 124) rotate(${Math.sin(t * 11) * 28})`); });
      ctx.tween(700, k => { book.setAttribute('y', lerp(212, 284, k)); book.setAttribute('x', lerp(690, 620, k)); book.setAttribute('transform', `rotate(${k * 200} ${lerp(705, 635, k)} ${lerp(220, 292, k)})`); }, Ease.in);
      await ctx.wait(2300); ctx.quake(0);
      if (hid) ctx.success('P 波先到、小小搖；S 波後到、大大搖。你搶先躲好了');
      else ctx.fail('S 波到了才要躲，來不及了', 'P 波一到、房子小小搖的時候，就要趕快躲到桌子下');
    }
    ctx.controls([
      { id: 'go', label: '地震開始！', cls: 'go', fn: start },
      { id: 'hide', label: '躲到桌下', ico: 'desk', fn: hide },
    ]);
    ctx.enable('hide', false);
    ctx.say('地震會送出兩種波：P 波和 S 波。按「地震開始」，看看誰先跑到房子！');
    ctx.hint(() => {
      if (phase === 'idle') { ctx.pointBtn('go'); ctx.say('先按「地震開始」。等黃色的 P 波一到、房子小小搖，就馬上按「躲到桌下」！'); }
      else { ctx.pointBtn('hide'); ctx.say('黃色的 P 波一到、房子小小搖，就馬上按「躲到桌下」！'); }
    });
    ctx.auto = () => { start(); ctx.wait(PT * 1000 + 500).then(hide); };
    ctx.autoFail = () => { start(); };
  },
  quiz: { q: '哪一種地震波跑得比較快，會先到？', options: [{ t: 'P 波', i: 'letterP', ok: true }, { t: 'S 波', i: 'letterS' }, { t: '兩個一樣快', i: 'same' }] },
  explain: '地震的時候，有兩種波一起出發。P 波跑得快，先到，房子小小地搖。S 波跑得慢，後到，可是搖得比較大。P 波一到就趕快躲好，S 波來了也不怕！',
  keys: ['P 波', '先到', 'S 波', '搖得比較大'],
  fact: '手機的地震警報，就是搶在大搖晃到來以前，趕快通知大家！', factKey: '地震警報',
  anim(g, a) {
    S('path', { d: 'M40 80 H360 M40 170 H360', stroke: '#d8cbb6', 'stroke-width': 26, 'stroke-linecap': 'round' }, g);
    S('path', { d: 'M350 50 V200', stroke: OL, 'stroke-width': 4, 'stroke-dasharray': '8 6' }, g); aText(g, 350, 36, '終點', { size: 16 });
    const mk = (y, n, f) => { const w = S('g', {}, g); S('circle', { r: 20, fill: f, stroke: OL, 'stroke-width': 3 }, w); S('text', { y: 8, text: n, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 900, fill: '#4a3320' }, w); return w; };
    const p = mk(80, 'P', '#ffd23f'), s = mk(170, 'S', '#8fd0ff'), t1 = aText(g, 200, 124, '', { size: 20, fill: '#e8590c' }), t2 = aText(g, 200, 220, '', { size: 20, fill: '#1f6fc2' });
    a.loop((dt, t) => { const c = t % 5, pp = Math.min(1, c / 1.8), sp = Math.min(1, c / 3.6); p.setAttribute('transform', `translate(${50 + 290 * pp} 80)`); s.setAttribute('transform', `translate(${50 + 290 * sp} ${170 + Math.sin(t * 16) * (sp < 1 ? 9 : 0)})`); t1.textContent = pp >= 1 ? '先到！小小搖' : ''; t2.textContent = sp >= 1 ? '後到！大大搖' : ''; });
  },
});

/* ================= 6. 自己做地震儀 ================= */
defineExhibit({
  id: 'seismo', zone: 'waves', title: '自己做地震儀', icon: 'seismo',
  goal: '做一台地震儀，把地震的搖晃畫下來！',
  recap: '地震儀裡重重的球留在原地，筆就畫出搖晃。',
  build(ctx) {
    const g = ctx.g;
    S('rect', { width: 800, height: 500, fill: '#e8f4ff' }, g);
    const frame = S('g', {}, g);
    S('rect', { x: 60, y: 250, width: 680, height: 250, rx: 16, fill: '#d9a066', stroke: OL, 'stroke-width': 4 }, frame);
    S('rect', { x: 330, y: 262, width: 200, height: 250, fill: '#fff', stroke: OL, 'stroke-width': 3 }, frame);
    for (let y = 290; y < 500; y += 28) S('path', { d: `M330 ${y} H530`, stroke: '#dbe7f5', 'stroke-width': 2 }, frame);
    label(frame, 600, 420, '紙', { size: 30 });
    S('rect', { x: 120, y: 214, width: 80, height: 40, rx: 8, fill: '#8a94a8', stroke: OL, 'stroke-width': 4 }, frame);
    S('path', { d: 'M160 216 V70 H432', stroke: OL, 'stroke-width': 16, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, frame);
    S('path', { d: 'M160 216 V70 H432', stroke: '#b9c2d6', 'stroke-width': 9, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, frame);
    const trace = S('polyline', { fill: 'none', stroke: '#e8362a', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, frame);
    const string = S('path', { stroke: OL, 'stroke-width': 3.5 }, g);
    const bob = S('g', {}, g);
    let kind = null, running = false;
    function drawBob() {
      bob.innerHTML = '';
      if (!kind) { S('circle', { cx: 0, cy: 0, r: 26, fill: 'none', stroke: OL, 'stroke-width': 3, 'stroke-dasharray': '7 7' }, bob); label(bob, 0, 10, '?', { size: 30 }); return; }
      if (kind === 'heavy') { S('path', { d: 'M-30 -30 H30 L44 34 H-44Z', fill: '#7d889e', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, bob); bob.face = Art.face(bob, 0, 4, .85, 'sleep'); }
      else { S('g', { transform: 'translate(-34 -40) scale(.68)', html: ICON.feather }, bob); bob.face = null; }
      S('path', { d: 'M-5 34 H5 L0 62Z', fill: '#e8362a', stroke: OL, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, bob);
    }
    const pose = (gx, wx) => { frame.setAttribute('transform', `translate(${gx} 0)`); string.setAttribute('d', `M${430 + gx} 74 L${430 + wx} ${kind === 'heavy' ? 170 : 176}`); bob.setAttribute('transform', `translate(${430 + wx} 200)`); };
    drawBob(); pose(0, 0);
    async function shake(id) {
      if (running) return; running = true; ctx.lock(true);
      Sfx.rumble(.8); Sfx.buzz(300);
      ctx.say('地震來了！看看筆畫出了什麼？', { mood: 'wow', speak: false });
      const hist = []; let wx = 0;
      await new Promise(done => ctx.loop((dt, t) => {
        const env = Math.min(1, t / .5) * Math.min(1, Math.max(0, (4.2 - t) / .6));
        const gx = (Math.sin(t * 9) * 24 + Math.sin(t * 23) * 10) * env;
        wx = id === 'heavy' ? gx * 0.06 : gx * 0.93 + Math.sin(t * 5) * 3 * env;
        pose(gx, wx);
        hist.unshift(wx - gx); if (hist.length > 190) hist.pop();
        trace.setAttribute('points', hist.map((v, i) => `${(430 + v).toFixed(1)},${(264 + i * 1.25).toFixed(1)}`).join(' '));
        if (t >= 4.2) { pose(0, 0); done(); return false; }
      }));
      Sfx.rumble(0);
      if (id === 'heavy') { bob.face && bob.face.setMood('happy'); ctx.success('重重的球幾乎不動，筆就把地震的搖晃畫下來了'); }
      else ctx.fail('羽毛跟著一起搖，紙上只畫出一條直直的線', '要掛重重的東西，它才會留在原地不動');
    }
    const pg = pickAndGo(ctx, [{ id: 'heavy', label: '重重的鐵塊', ico: 'weight' }, { id: 'light', label: '輕輕的羽毛', ico: 'feather' }], '搖一搖！',
      id => { kind = id; drawBob(); pose(0, 0); Sfx.pick(); ctx.say(id === 'heavy' ? '掛上重重的鐵塊！按「搖一搖」試試看！' : '掛上輕輕的羽毛！按「搖一搖」試試看！'); }, shake);
    ctx.say('地震儀的線上，要掛重重的鐵塊，還是輕輕的羽毛？選一個，再搖一搖！');
    ctx.hint(() => { if (pg.cur !== 'heavy') { ctx.pointBtn('heavy'); ctx.say('選重重的鐵塊！重的東西懶得動，會留在原地。'); } else { ctx.pointBtn('go'); ctx.say('按「搖一搖」！'); } });
    ctx.auto = () => { pg.pick('heavy'); pg.go(); };
    ctx.autoFail = () => { pg.pick('light'); pg.go(); };
  },
  quiz: { q: '地震的時候，地震儀裡重重的球會怎麼樣？', options: [{ t: '留在原地，幾乎不動', i: 'still', ok: true }, { t: '跟著地面一起搖', i: 'wave' }, { t: '飛到天上去', i: 'rocket' }] },
  explain: '地震儀裡面，掛著一顆重重的球。地震來的時候，桌子和紙跟著地面搖，可是重重的球懶得動，留在原地。球上的筆，就在紙上畫出彎彎曲曲的線。線搖得越大，地震就越大！',
  keys: ['重重的球', '留在原地', '彎彎曲曲的線'],
  fact: '快要兩千年前，中國的張衡就發明了會吐珠子的地動儀！', factKey: '兩千年前就有',
  anim(g, a) {
    const fr = S('g', {}, g);
    S('rect', { x: 70, y: 150, width: 260, height: 70, rx: 8, fill: '#d9a066', stroke: OL, 'stroke-width': 3 }, fr);
    S('rect', { x: 150, y: 150, width: 100, height: 70, fill: '#fff', stroke: OL, 'stroke-width': 2.5 }, fr);
    S('path', { d: 'M100 150 V40 H202', stroke: '#8a94a8', 'stroke-width': 8, fill: 'none', 'stroke-linejoin': 'round' }, fr);
    const tr = S('polyline', { fill: 'none', stroke: '#e8362a', 'stroke-width': 3 }, fr), st = S('path', { stroke: OL, 'stroke-width': 2.5 }, g), b = S('g', {}, g);
    S('path', { d: 'M-18 -18 H18 L26 20 H-26Z', fill: '#7d889e', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, b); S('path', { d: 'M-4 20 H4 L0 40Z', fill: '#e8362a' }, b); Art.face(b, 0, 2, .5, 'sleep');
    const h = []; aText(g, 320, 60, '不動', { size: 20, fill: '#1f6fc2' }); S('path', { d: 'M290 66 L232 96', stroke: '#1f6fc2', 'stroke-width': 3, 'stroke-dasharray': '5 4' }, g);
    a.loop((dt, t) => { const gx = Math.sin(t * 8) * 14 + Math.sin(t * 19) * 5; fr.setAttribute('transform', `translate(${gx} 0)`); st.setAttribute('d', `M${200 + gx} 42 L200 92`); b.setAttribute('transform', 'translate(200 110)'); h.unshift(-gx); if (h.length > 54) h.pop(); tr.setAttribute('points', h.map((v, i) => `${200 + v},${152 + i * 1.25}`).join(' ')); });
  },
});

/* ================= 7. 規模和震度 ================= */
defineExhibit({
  id: 'scale', zone: 'waves', title: '離遠一點比較小', icon: 'rings',
  goal: '幫小屋找一個搖得最小的地方！',
  recap: '同一個地震，離震央越遠，震度越小。',
  build(ctx) {
    const g = ctx.g, GY = 330, EX = 100;
    Art.sky(g, GY);
    burst(g, EX, GY + 80, 36); label(g, EX, GY + 150, '震央', { size: 28, fill: '#c2473d' });
    S('path', { d: `M${EX} ${GY - 4} V${GY - 60}`, stroke: OL, 'stroke-width': 4 }, g); S('path', { d: `M${EX} ${GY - 60} h44 l-12 14 l12 14 h-44Z`, fill: '#f0674f', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    const rings = Art.rings(g, EX, GY + 80, '#ff6b4a'); rings.setAttribute('opacity', 0);
    Art.tree(g, 760, GY - 2, 1.3);
    const COLS = ['#7cc95a', '#b6d94a', '#ffd23f', '#ffb347', '#ff8a4a', '#f0674f', '#c2473d'];
    const levelAt = x => clamp(Math.round(7 - (x - EX) / 95), 1, 7);
    const hg = S('g', {}, g), house = Art.house(hg, 0, 0, 96, 74, { roof: '#5b8def' });
    S('rect', { x: -70, y: -150, width: 140, height: 170, fill: 'transparent' }, hg);
    const tag = pill(hg, 0, -150, '', { size: 26, w: 150 }); tag.setAttribute('opacity', 0);
    let hx = 300, running = false;
    const put = x => { hx = clamp(x, 210, 700); hg.setAttribute('transform', `translate(${hx} ${GY - 2})`); };
    put(300);
    ctx.drag(hg, { can: () => !running, start() { Sfx.pick(); tag.setAttribute('opacity', 0); house.face.setMood('smile'); }, move(p) { put(p.x); }, end() { Sfx.drop(); ctx.say('放好了！按「地震來了」，看看這裡搖得多大！', { speak: false }); } });
    S('path', { d: `M210 ${GY + 44} H700 M210 ${GY + 44} l14 -10 v20Z M700 ${GY + 44} l-14 -10 v20Z`, stroke: '#fff', 'stroke-width': 4, fill: '#fff', 'stroke-linejoin': 'round', opacity: .8 }, g);
    label(g, 455, GY + 84, '← 近　　　遠 →', { size: 24, fill: '#fff', stroke: '#8a5a2a' });
    async function quake() {
      if (running) return; running = true; ctx.lock(true);
      const lv = levelAt(hx), arrive = (hx - EX) / 260;
      Sfx.crack(); rings.setAttribute('opacity', 1); ctx.quake(.25);
      ctx.say('地震來了！', { mood: 'wow', speak: false });
      await new Promise(done => ctx.loop((dt, t) => {
        rings.update(t * .7, 640);
        if (t > arrive) {
          const k = Math.min(1, (t - arrive) / .3) * Math.max(0, 1 - (t - arrive - 2) / .6), amp = lv * lv * .32;
          hg.setAttribute('transform', `translate(${hx + Math.sin(t * 36) * amp * k} ${GY - 2}) rotate(${Math.sin(t * 27) * lv * .7 * k})`);
          if (tag.getAttribute('opacity') === '0') { tag.set(`震度 ${lv} 級`); tag.box.setAttribute('fill', COLS[lv - 1]); tag.setAttribute('opacity', 1); house.face.setMood(lv >= 5 ? 'dizzy' : lv >= 3 ? 'wow' : 'happy'); if (lv >= 5) Sfx.crash(); else if (lv >= 3) Sfx.thud(); }
        }
        if (t > arrive + 2.7) { done(); return false; }
      }));
      ctx.quake(0); rings.setAttribute('opacity', 0); put(hx);
      if (lv <= 2) ctx.success(`離震央很遠，震度只有 ${lv} 級，小屋輕輕搖一下就沒事了`);
      else ctx.fail(`小屋搖得好厲害，震度 ${lv} 級`, '離震央越遠，搖得越小。把小屋拖到最遠的地方試試看', { keep: true, onRetry() { running = false; tag.setAttribute('opacity', 0); house.face.setMood('smile'); } });
    }
    ctx.controls([{ id: 'go', label: '地震來了！', cls: 'go', fn: quake }]);
    ctx.say('紅色旗子下面是震央，地震從那裡開始。把小屋拖到你覺得搖得最小的地方，再按「地震來了」！');
    ctx.hint(() => { if (levelAt(hx) > 2) { ctx.swipe(hx, GY - 40, 690, GY - 40); ctx.say('把小屋拖到最右邊，離震央最遠的地方！'); } else { ctx.pointBtn('go'); ctx.say('按「地震來了」！'); } });
    ctx.auto = () => { put(690); quake(); };
    ctx.autoFail = () => { put(230); quake(); };
  },
  quiz: { q: '同一個地震，離震央越遠，會搖得怎麼樣？', options: [{ t: '搖得越小', i: 'small', ok: true }, { t: '搖得越大', i: 'big' }, { t: '到處都一樣', i: 'same' }] },
  explain: '地震有兩個數字。規模，是說這個地震本身有多大。震度，是說你站的地方搖得多厲害。離震央越近，震度越大。離震央越遠，震度越小。',
  keys: ['規模', '震度', ['越遠', '離震央越遠'], ['越小', '震度越小']],
  fact: '臺灣的震度從零級到七級，五級和六級還分成弱和強，一共有十個等級。', factKey: '震度有十級',
  anim(g, a) {
    S('rect', { x: 0, y: 170, width: 400, height: 70, fill: '#c98f5a' }, g); S('rect', { x: 0, y: 164, width: 400, height: 12, fill: '#8fd65e' }, g);
    burst(g, 50, 200, 20); const r = Art.rings(g, 50, 200, '#ff6b4a');
    const hs = [[130, 6, '#f0674f', '大'], [230, 3, '#ffb347', '中'], [330, 1, '#7cc95a', '小']].map(([x, lv, c, n]) => { const hg = S('g', {}, g); Art.house(hg, 0, 0, 56, 44); const p = pill(g, x, 60, n, { size: 22, fill: c, w: 52 }); return { hg, x, lv, p }; });
    aText(g, 50, 150, '震央', { size: 17, fill: '#c2473d' });
    a.loop((dt, t) => { r.update(t * .6, 330); hs.forEach(h => h.hg.setAttribute('transform', `translate(${h.x + Math.sin(t * 30 + h.x) * h.lv * 1.1} 166) rotate(${Math.sin(t * 22) * h.lv * .9})`)); });
  },
});

/* ================= 8. 找震央 ================= */
defineExhibit({
  id: 'locate', zone: 'waves', title: '找找震央', icon: 'pin',
  goal: '用三個測站畫圈圈，找出地震從哪裡來！',
  recap: '三個測站畫三個圈，碰在一起的地方就是震央。',
  build(ctx) {
    const g = ctx.g;
    S('rect', { width: 800, height: 500, fill: '#8fd0ff' }, g);
    for (let i = 0; i < 9; i++) S('path', { d: `M${rand(20, 740)} ${rand(20, 480)} q10 -8 20 0 t20 0`, stroke: '#fff', 'stroke-width': 3, fill: 'none', opacity: .6 }, g);
    S('path', { d: 'M120 250 Q90 110 250 70 Q420 20 580 70 Q730 110 720 260 Q716 400 560 440 Q380 490 220 440 Q130 400 120 250Z', fill: '#a6e07a', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    S('path', { d: 'M300 200 l26 -44 l26 44Z M352 220 l22 -36 l22 36Z M500 330 l24 -40 l24 40Z', fill: '#7cc95a', stroke: '#5fae3a', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    const E = [[400, 262], [330, 232], [468, 292]][Math.floor(rand(0, 3))];
    const ST = [{ n: 'A', x: 190, y: 150, c: '#f0674f' }, { n: 'B', x: 632, y: 178, c: '#5b6ef0' }, { n: 'C', x: 380, y: 420, c: '#b04fd8' }];
    const circles = S('g', { 'pointer-events': 'none' }, g);
    const guess = S('rect', { width: 800, height: 500, fill: 'transparent' }, g);
    let phase = 'stations', over = false;
    ST.forEach(s => {
      const sg = S('g', { transform: `translate(${s.x} ${s.y})` }, g);
      S('circle', { r: 56, fill: 'transparent' }, sg);
      S('path', { d: 'M-30 26 H30 V-10 L0 -34 L-30 -10Z', fill: '#fff', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, sg);
      S('path', { d: 'M-22 8 h9 l4 -12 l6 22 l6 -16 l4 6 h12', stroke: s.c, 'stroke-width': 3.5, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, sg);
      S('circle', { cx: 28, cy: -30, r: 17, fill: s.c, stroke: OL, 'stroke-width': 3 }, sg); S('text', { x: 28, y: -22, text: s.n, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 900, fill: '#fff' }, sg);
      s.sg = sg;
      ctx.tap(sg, () => measure(s));
    });
    function measure(s, fast) {
      if (s.done || over) return;
      s.done = true; Sfx.whoosh();
      const r = dist(s.x, s.y, E[0], E[1]);
      const c = S('circle', { cx: s.x, cy: s.y, r: 1, fill: s.c, 'fill-opacity': .08, stroke: s.c, 'stroke-width': 5 }, circles);
      if (fast) c.setAttribute('r', r); else ctx.tween(900, k => c.setAttribute('r', r * k), Ease.out);
      const n = ST.filter(x => x.done).length;
      if (n === 1) ctx.say(`${s.n} 測站說：地震離我這麼遠，就在這個圈圈上的某個地方。再點下一個測站！`);
      else if (n === 2) ctx.say('兩個圈圈碰在兩個地方，還不知道是哪一個。再點最後一個測站！');
      else { phase = 'find'; ctx.say('三個圈圈碰在一起了！那一點就是震央，點點看！', { mood: 'wow' }); }
    }
    function tryGuess(p) {
      if (over) return;
      if (phase !== 'find') { Sfx.nope(); ctx.toast('先點測站，畫出圈圈！'); return; }
      if (dist(p.x, p.y, E[0], E[1]) < 52) {
        over = true; ctx.lock(true); Sfx.success();
        burst(g, E[0], E[1], 34); label(g, E[0], E[1] - 44, '震央', { size: 30, fill: '#c2473d' });
        const rg = Art.rings(g, E[0], E[1], '#ff6b4a'); ctx.loop((dt, t) => rg.update(t, 110));
        ctx.wait(900).then(() => ctx.success('三個圈圈碰在一起的地方，就是震央'));
      } else {
        const x = S('path', { d: `M${p.x - 12} ${p.y - 12} l24 24 m0 -24 l-24 24`, stroke: '#c2473d', 'stroke-width': 6, 'stroke-linecap': 'round', 'pointer-events': 'none' }, g); setTimeout(() => x.remove(), 900);
        ctx.miss('不是這裡喔！找找三個圈圈碰在一起的那一點！', { max: 3, failText: '點錯三次了', why: '震央在三個圈圈都碰到的那一點', keep: true });
      }
    }
    ctx.tap(guess, tryGuess);
    ctx.controls([]);
    ctx.say('地震從哪裡來的呢？點一點島上的測站，請它們幫忙畫圈圈！');
    ctx.hint(() => {
      const s = ST.find(x => !x.done);
      if (s) { ctx.point(s.x, s.y); ctx.say(`點一下 ${s.n} 測站！`); }
      else { ctx.point(E[0], E[1]); ctx.say('三個圈圈碰在一起的地方就是震央，點這裡！'); }
    });
    ctx.auto = () => { ST.forEach(s => measure(s, true)); tryGuess({ x: E[0], y: E[1] }); };
    ctx.autoFail = () => { ST.forEach(s => measure(s, true)); for (let i = 0; i < 3; i++) tryGuess({ x: 60, y: 60 }); };
  },
  quiz: { q: '要找出震央，最少需要幾個測站？', options: [{ t: '三個', i: 'num3', ok: true }, { t: '一個', i: 'num1' }, { t: '兩個', i: 'num2' }] },
  explain: '地震波傳到越遠的測站，越晚才到。所以每個測站都可以算出地震離它多遠，畫成一個圈圈。一個圈圈不夠，兩個圈圈會碰在兩個地方。三個圈圈都碰到的那一點，就是震央！',
  keys: ['測站', '圈圈', ['三個', '三個圈圈'], '震央'],
  fact: '就像看到閃電以後，數一數幾秒才聽到打雷，就知道雷離我們多遠。', factKey: '像閃電和打雷',
  anim(g, a) {
    S('ellipse', { cx: 200, cy: 122, rx: 170, ry: 100, fill: '#a6e07a', stroke: OL, 'stroke-width': 3 }, g);
    const E = [205, 125], st = [[90, 80, '#f0674f'], [320, 90, '#5b6ef0'], [200, 205, '#b04fd8']];
    const cs = st.map(([x, y, c]) => { S('rect', { x: x - 11, y: y - 11, width: 22, height: 22, rx: 5, fill: '#fff', stroke: OL, 'stroke-width': 2.5 }, g); return S('circle', { cx: x, cy: y, r: 0, fill: 'none', stroke: c, 'stroke-width': 4 }, g); });
    const b = burst(g, E[0], E[1], 16);
    a.loop((dt, t) => { const c = t % 5.5; cs.forEach((el, i) => { const [x, y] = st[i], k = clamp((c - i * 1.1) / .9, 0, 1); el.setAttribute('r', dist(x, y, E[0], E[1]) * k); }); b.setAttribute('opacity', c > 3.4 ? 1 : 0); b.setAttribute('transform', `rotate(${t * 60} ${E[0]} ${E[1]})`); });
  },
});
