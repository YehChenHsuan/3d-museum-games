/* 人體探險館 — 感覺屋：眼睛、耳朵、五感 */
'use strict';

/* ================= 7. 瞳孔變變變 ================= */
defineStation({
  id: 'eye', zone: 'sense', title: '瞳孔變變變', organ: '眼睛',
  intro: '現在是大太陽，好亮好亮！拖一拖下面的圓球，改變瞳孔的大小，把小貓看清楚，再按打勾。', goal: '調瞳孔，把小貓看清楚！',
  hint: '把圓球拖到發亮的地方，再按打勾。', hintShort: '拖到發亮處，再打勾！',
  setup(ctx) {
    const svg = ctx.svg;
    const scenes = [
      { name: '大太陽', bg: '#fff3b8', ideal: .1, say: '現在是大太陽，好亮好亮！瞳孔要變大還是變小呢？', ok: '答對了！太亮的時候，瞳孔變小，光就不會太多。' },
      { name: '房間裡', bg: '#e9e1d4', ideal: .5, say: '走進房間裡，光線剛剛好。再調調看。', ok: '答對了！光線普通，瞳孔就不大也不小。' },
      { name: '晚上', bg: '#27305a', ideal: .9, say: '晚上到了，好暗好暗！要怎麼樣才看得清楚？', ok: '答對了！暗的時候，瞳孔變大，讓更多光進來。' },
    ];
    const bg = S('rect', { width: 600, height: 600, fill: scenes[0].bg }, svg);
    const sky = S('g', {}, svg);
    // 眼睛
    const EX = 210, EY = 250;
    S('path', { d: `M26 ${EY} Q${EX} ${EY - 190} 394 ${EY} Q${EX} ${EY + 190} 26 ${EY}Z`, fill: '#fff', stroke: '#4a3320', 'stroke-width': 7, 'stroke-linejoin': 'round' }, svg);
    S('circle', { cx: EX, cy: EY, r: 104, fill: '#4dabf7', stroke: '#2b7fc4', 'stroke-width': 5 }, svg);
    const rays = S('g', { stroke: '#2b7fc4', 'stroke-width': 3, opacity: .5, 'stroke-linecap': 'round' }, svg);
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; S('line', { x1: EX + Math.cos(a) * 82, y1: EY + Math.sin(a) * 82, x2: EX + Math.cos(a) * 100, y2: EY + Math.sin(a) * 100 }, rays); }
    const pupil = S('circle', { cx: EX, cy: EY, r: 50, fill: '#1c1f2b' }, svg);
    S('circle', { cx: EX - 44, cy: EY - 50, r: 17, fill: '#fff', opacity: .9 }, svg);
    S('path', { d: `M26 ${EY} Q${EX} ${EY - 190} 394 ${EY}`, fill: 'none', stroke: '#4a3320', 'stroke-width': 12, 'stroke-linecap': 'round' }, svg);
    // 眼睛看到的畫面
    const VX = 492, VY = 250;
    S('circle', { cx: VX, cy: VY, r: 92, fill: '#bfe6ff', stroke: '#fff', 'stroke-width': 8 }, svg);
    const view = S('svg', { x: VX - 72, y: VY - 70, width: 144, height: 144, viewBox: '0 0 100 100' }, svg); view.innerHTML = Art.mascotInner;
    const veil = S('circle', { cx: VX, cy: VY, r: 88, fill: '#fff', opacity: 0, 'pointer-events': 'none' }, svg);
    S('circle', { cx: VX, cy: VY, r: 92, fill: 'none', stroke: '#fff', 'stroke-width': 8 }, svg);
    const cap = T('眼睛看到的', VX, VY + 122, 22, svg);
    const sceneText = T('', 300, 44, 30, svg);
    // 滑桿
    S('rect', { x: 70, y: 496, width: 380, height: 28, rx: 14, fill: '#fff', stroke: '#9cc4e8', 'stroke-width': 4 }, svg);
    S('circle', { cx: 50, cy: 510, r: 7, fill: '#1c1f2b' }, svg); S('circle', { cx: 478, cy: 510, r: 18, fill: '#1c1f2b' }, svg);
    const knob = G(svg, 260, 510);
    knob.innerHTML = `<circle r="44" fill="transparent"/><circle r="27" fill="#4dabf7" stroke="#fff" stroke-width="6"/><circle r="9" fill="#fff"/>`;
    const okBtn = G(svg, 546, 510, 1, 0, { class: 'bigbtn' });
    okBtn.innerHTML = `<circle cy="5" r="40" fill="#2f9e44"/><circle r="40" fill="#51cf66" stroke="#fff" stroke-width="5"/><path d="M-17 0 l12 13 l22 -26" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    let p = .5, round = 0, busy = false;
    const X1 = 90, X2 = 430;
    const draw = () => {
      pupil.setAttribute('r', lerp(18, 86, p));
      const d = p - scenes[round].ideal;
      veil.setAttribute('fill', d > 0 ? '#fff' : '#0b0f24'); veil.setAttribute('opacity', clamp(Math.abs(d) * 1.9 - .08, 0, .96));
    };
    const scene = i => {
      round = i; const s = scenes[i];
      bg.setAttribute('fill', s.bg); sceneText.textContent = s.name;
      const dark = i === 2; sceneText.setAttribute('fill', dark ? '#fff' : '#4a3320'); cap.setAttribute('fill', dark ? '#fff' : '#4a3320');
      sky.innerHTML = i === 0 ? `<circle cx="80" cy="74" r="44" fill="#ffd23f" stroke="#ffb400" stroke-width="5"/>` + Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; return `<line x1="${80 + Math.cos(a) * 56}" y1="${74 + Math.sin(a) * 56}" x2="${80 + Math.cos(a) * 72}" y2="${74 + Math.sin(a) * 72}" stroke="#ffb400" stroke-width="7" stroke-linecap="round"/>`; }).join('')
        : i === 1 ? `<path d="M80 30 v24" stroke="#8a6a4a" stroke-width="5"/><path d="M48 96 L62 54 h36 L112 96Z" fill="#ffb86b" stroke="#d9771a" stroke-width="4" stroke-linejoin="round"/><circle cx="80" cy="104" r="10" fill="#fff3b8"/>`
          : `<path d="M96 40 a40 40 0 1 0 22 62 a32 32 0 0 1 -22 -62z" fill="#ffe9a8" stroke="#e3c34d" stroke-width="4"/>` + [[180, 60], [40, 150], [560, 60], [420, 96], [300, 110], [540, 400], [30, 420]].map(([x, y]) => Art.sparkle(x, y, 7, '#fff')).join('');
      draw(); ctx.progress(i, 3);
    };
    scene(0);
    draggable(svg, knob, {
      bounds: { x1: X1, x2: X2, y1: 510, y2: 510 }, snapBack: false, raise: false,
      enabled: () => !ctx.done && !busy,
      onMove: x => { p = (x - X1) / (X2 - X1); draw(); },
      onDrop: () => { ctx.clearHint(); return true; },
    });
    setPos(knob, lerp(X1, X2, p), 510);
    tappable(okBtn, async () => {
      if (ctx.done || busy) return;
      bounce(okBtn, .9, 160);
      const s = scenes[round], d = p - s.ideal;
      if (Math.abs(d) > .16) {
        if (d > 0) return ctx.fail('光太多了，眼睛好刺，白白的看不清楚！瞳孔要變小一點。', '太亮了！瞳孔變小一點');
        return ctx.fail('光太少了，黑黑的看不清楚！瞳孔要變大一點。', '太暗了！瞳孔變大一點');
      }
      busy = true; ctx.clearHint(); Sfx.correct();
      const from = p; await tween(300, t => { p = lerp(from, s.ideal, t); setPos(knob, lerp(X1, X2, p), 510); draw(); });
      ctx.progress(round + 1, 3);
      if (round === 2) return ctx.success(s.ok + '三種光線都看清楚了！');
      await Promise.all([ctx.say(s.ok, '看清楚了！'), wait(1200)]);
      if (!ctx.alive()) return;
      scene(round + 1); busy = false;
      ctx.say(scenes[round].say, '再調調看！');
    });
    ctx.onHint(() => {
      if (busy) return false;
      const tx = lerp(X1, X2, scenes[round].ideal);
      ctx.clearHint();
      if (Math.abs(p - scenes[round].ideal) <= .1) { ctx.point(546, 510, 46); return '已經看清楚了，按綠色的打勾。'; }
      Art.ring(svg, tx, 510, 34); Art.finger(svg, knob._x + 6, knob._y + 12);
      return undefined;
    });
  },
  quiz: {
    q: '走進暗暗的房間，瞳孔會怎麼樣？',
    options: [{ t: '變大', s: '<path d="M6 50 Q50 12 94 50 Q50 88 6 50Z" fill="#fff" stroke="#3a2a22" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="24" fill="#4dabf7" stroke="#1c7ed6" stroke-width="3"/><circle cx="50" cy="50" r="17" fill="#1b1b2f"/><circle cx="42" cy="42" r="4" fill="#fff"/>', ok: true }, { t: '變小', s: '<path d="M6 50 Q50 12 94 50 Q50 88 6 50Z" fill="#fff" stroke="#3a2a22" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="24" fill="#4dabf7" stroke="#1c7ed6" stroke-width="3"/><circle cx="50" cy="50" r="6" fill="#1b1b2f"/><circle cx="42" cy="42" r="4" fill="#fff"/>' }, { t: '閉起來', e: '😑' }],
  },
  explain: '瞳孔是讓光進到眼睛裡的小洞。太亮的時候，瞳孔變小，光才不會太多。暗暗的時候，瞳孔變大，讓更多光進來，才看得清楚。',
  keys: [['瞳孔是小洞', '小洞'], ['太亮變小', '瞳孔變小'], ['太暗變大', '瞳孔變大']],
  fact: '貓咪的瞳孔在很亮的地方，會縮成一條細細的線喔！', factKey: '貓的瞳孔像一條線',
});

/* ================= 8. 聲音接力 ================= */
defineStation({
  id: 'ear', zone: 'sense', title: '聲音接力', organ: '耳朵',
  intro: '聲音跑進耳朵了！聲音球停在哪裡，就點那裡，幫它一站一站傳到大腦。', goal: '聲音球在哪，就點哪！',
  hint: '點聲音球停著的地方。', hintShort: '點聲音球那裡！',
  setup(ctx) {
    const svg = ctx.svg;
    stageBg(svg, '#dff3ff', `<path d="M170 0 H600 V600 H170 C150 470 150 130 170 0Z" fill="#ffe9d6"/><path d="M170 0 C150 130 150 470 170 600" fill="none" stroke="#e7b48a" stroke-width="5"/>`);
    // 外耳
    const outer = S('g', {}, svg);
    outer.innerHTML = `<path d="M196 180 C120 170 84 250 96 330 C104 390 150 410 160 460 C170 500 214 494 216 452 L216 200Z" fill="#ffcf9f" stroke="#d99a5b" stroke-width="5" stroke-linejoin="round"/><path d="M190 232 C150 226 128 276 138 326 C144 356 170 366 176 392" fill="none" stroke="#d99a5b" stroke-width="5" stroke-linecap="round"/>`;
    // 耳道
    S('path', { d: 'M176 300 H300 V372 H176Z', fill: '#f2b98a', stroke: '#d99a5b', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
    // 中耳的小房間
    S('rect', { x: 300, y: 276, width: 120, height: 120, rx: 26, fill: '#fff3e6', stroke: '#e7b48a', 'stroke-width': 4 }, svg);
    const drum = G(svg, 300, 336); drum.innerHTML = `<ellipse rx="9" ry="40" fill="#ffb38a" stroke="#c96a4a" stroke-width="4"/>`;
    const bonesG = G(svg, 362, 334);
    bonesG.innerHTML = `<path d="M-46 4 L-22 -18 L-14 16" fill="none" stroke="#c9b79a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M-46 4 L-22 -18 L-14 16" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-18 -16 L8 -8 L12 12" fill="none" stroke="#c9b79a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18 -16 L8 -8 L12 12" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12 8 L34 0 M34 -14 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28" fill="none" stroke="#c9b79a" stroke-width="11" stroke-linecap="round"/><path d="M12 8 L34 0 M34 -14 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>`;
    // 耳蝸（像蝸牛）
    const coch = G(svg, 482, 348);
    let sp = 'M-62 -6'; for (let i = 0; i <= 60; i++) { const a = Math.PI + i / 60 * Math.PI * 4.4, r = 60 - i * .82; sp += ` L${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r * .9).toFixed(1)}`; }
    coch.innerHTML = `<path d="${sp}" fill="none" stroke="#7b5bd6" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path d="${sp}" fill="none" stroke="#b7a1f5" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>` + Art.face(0, -2, 1.1);
    // 神經和大腦
    const nerve = S('path', { d: 'M500 296 C520 240 500 190 470 150', fill: 'none', stroke: '#ffc94d', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': '2 14' }, svg);
    const brain = iconAt(svg, 'brain', 440, 100, 130);
    const think = G(svg, 300, 96, 0);
    think.innerHTML = `<ellipse rx="70" ry="54" fill="#fff" stroke="#9cc4e8" stroke-width="4"/><circle cx="76" cy="34" r="9" fill="#fff" stroke="#9cc4e8" stroke-width="3"/>`;
    const thinkPic = T('', 0, 4, 60, think);
    const names = [['鼓膜', 300, 420], ['聽小骨', 364, 420], ['耳蝸', 484, 440]].map(([s, x, y]) => T(s, x, y, 22, svg, { fill: '#8a5a3c' }));
    const src = G(svg, 62, 336);
    src.innerHTML = `<circle r="52" fill="#fff" stroke="#9cc4e8" stroke-width="5"/>`;
    const srcPic = T('', 0, 4, 58, src);
    const ball = G(svg, 62, 336, 0); ball.setAttribute('pointer-events', 'none');
    ball.innerHTML = `<circle r="20" fill="#ffd23f" stroke="#e3a400" stroke-width="4"/><path d="M-7 -6 v12 M0 -10 v20 M7 -6 v12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    const stops = [
      { el: drum, x: 300, y: 336, r: 50, say: '鼓膜被聲音敲得抖抖抖！', bub: '鼓膜抖抖抖！' },
      { el: bonesG, x: 362, y: 334, r: 44, say: '三塊聽小骨，一個推一個！', bub: '聽小骨推推推！' },
      { el: coch, x: 482, y: 348, r: 66, say: '耳蝸把震動，變成給大腦的訊號！', bub: '變成訊號！' },
    ];
    const sounds = [{ pic: '🥁', sfx: 'drum', name: '咚咚咚，是鼓聲' }, { pic: '🔔', sfx: 'bell', name: '叮鈴鈴，是鈴鐺' }, { pic: '🐱', sfx: 'meow', name: '喵，是小貓咪' }];
    const hits = stops.map(s => hitCircle(svg, s.x, s.y, s.r));
    svg.appendChild(ball);
    let round = 0, at = -1, busy = true;
    ctx.progress(0, 3);
    const moveBall = (x, y, dur = 500) => { const fx = ball._x, fy = ball._y; return tween(dur, t => setPos(ball, lerp(fx, x, t), lerp(fy, y, t) - Math.sin(t * Math.PI) * 26, 1), Ease.inOut); };
    const start = async () => {
      busy = true; at = -1; const s = sounds[round];
      srcPic.textContent = s.pic; setPos(think, 300, 96, 0); thinkPic.textContent = '';
      setPos(ball, 62, 336, 1); Sfx[s.sfx](); bounce(src, 1.15, 300);
      for (let k = 0; k < 3; k++) { const w = S('circle', { cx: 62, cy: 336, r: 50, fill: 'none', stroke: '#4dabf7', 'stroke-width': 5, 'pointer-events': 'none' }, svg); tween(700 + k * 200, t => { w.setAttribute('r', 50 + t * 70); w.setAttribute('opacity', 1 - t); }, Ease.out).then(() => w.remove()); }
      await wait(500); if (!ctx.alive()) return;
      await moveBall(262, 336, 700);
      at = 0; busy = false;
    };
    ctx.cleanup(loop((dt, el) => { if (at >= 0 && !busy) setPos(ball, ball._x, stops[at].y + Math.sin(el * 7) * 5, 1); }));
    hits.forEach((h, i) => tappable(h, async () => {
      if (ctx.done || busy) return;
      if (i !== at) return ctx.fail(i < at ? '聲音已經走過這裡了！看看聲音球在哪裡。' : '聲音還沒傳到這裡喔！看看聲音球在哪裡。', '找找聲音球！');
      busy = true; ctx.clearHint(); const s = stops[i];
      Sfx.pop(); shake(s.el, 7, 420);
      ctx.say(s.say, s.bub);
      if (i < 2) { await moveBall(stops[i + 1].x - (i === 0 ? 20 : 0), stops[i + 1].y, 520); at = i + 1; busy = false; return; }
      // 傳到大腦
      const L = nerve.getTotalLength();
      await tween(700, t => { const p = nerve.getPointAtLength(L * t); setPos(ball, p.x, p.y, 1 - t * .4); }, Ease.inOut);
      if (!ctx.alive()) return;
      setPos(ball, 62, 336, 0); at = -1;
      const so = sounds[round]; thinkPic.textContent = so.pic; Sfx[so.sfx](); Sfx.star();
      await tween(300, t => setPos(think, 300, 96, t), Ease.back);
      round++; ctx.progress(round, 3);
      if (round >= 3) return ctx.success('大腦聽到了！' + so.name + '。三個聲音都傳到了！');
      await Promise.all([ctx.say('大腦聽到了！' + so.name + '！', '聽到了！'), wait(1500)]);
      if (!ctx.alive()) return;
      start();
    }));
    ctx.onHint(() => { if (busy || at < 0) return false; ctx.point(stops[at].x, stops[at].y, stops[at].r); return ['點鼓膜，就是耳道盡頭那片薄薄的膜。', '點中間那三塊小骨頭。', '點像蝸牛的耳蝸。'][at]; });
    later(4200, start);
  },
  quiz: {
    q: '聲音跑進耳朵，最先敲到的是什麼？',
    options: [{ t: '鼓膜', e: '🥁', ok: true }, { t: '耳蝸', e: '🐌' }, { t: '大腦', i: 'brain' }],
  },
  explain: '聲音是空氣的震動。它鑽進耳朵，先敲到鼓膜。鼓膜一抖，就推動三塊小小的聽小骨。再傳到像蝸牛的耳蝸，變成訊號，由神經送給大腦，我們就聽到了。',
  keys: [['聲音是震動', '震動'], ['鼓膜', '鼓膜'], ['聽小骨', '聽小骨'], ['耳蝸', '耳蝸'], ['大腦聽到', '送給大腦']],
  fact: '聽小骨是全身最小的骨頭，最小的那一塊，比一粒米還要小！', factKey: '最小的骨頭',
});

/* ================= 9. 五感配對 ================= */
defineStation({
  id: 'senses', zone: 'sense', title: '五感配對', organ: '五感',
  intro: '我們用哪裡看、聽、聞、嚐、摸呢？把上面的東西，拖到對的地方。', goal: '把東西拖到對的感覺！',
  hint: '把小手指的東西，拖到發亮的圈圈。', hintShort: '拖到發亮的圈圈！',
  setup(ctx) {
    const svg = ctx.svg;
    stageBg(svg, '#eaf6ff', `<rect y="380" width="600" height="220" fill="#d5ecff"/><path d="M0 380 Q150 356 300 380 T600 380" fill="#d5ecff"/>`);
    const NOSE = `<path d="M50 12 C44 40 24 58 24 72 C24 86 40 88 50 82 C60 88 76 86 76 72 C76 58 56 40 50 12Z" fill="#ffcf9f" stroke="#d99a5b" stroke-width="3.200" stroke-linejoin="round"/><ellipse cx="40" cy="74" rx="5.500" ry="4.500" fill="#b97a4a"/><ellipse cx="60" cy="74" rx="5.500" ry="4.500" fill="#b97a4a"/>`;
    const TONGUE = `<path d="M10 32 Q50 14 90 32 Q84 58 50 58 Q16 58 10 32Z" fill="#b5423f" stroke="#7a2a2a" stroke-width="3" stroke-linejoin="round"/><path d="M30 44 Q30 92 50 92 Q70 92 70 44Z" fill="#ff8fa3" stroke="#d9607a" stroke-width="3" stroke-linejoin="round"/><path d="M50 52 V80" stroke="#d9607a" stroke-width="2.500" stroke-linecap="round"/>`;
    const organs = [
      { id: 'see', name: '眼睛', verb: '看', art: Art.icons.eye() },
      { id: 'hear', name: '耳朵', verb: '聽', art: Art.icons.ear() },
      { id: 'smell', name: '鼻子', verb: '聞', art: NOSE },
      { id: 'taste', name: '舌頭', verb: '嚐', art: TONGUE },
      { id: 'touch', name: '皮膚', verb: '摸', art: Art.icons.senses() },
    ];
    organs.forEach((o, i) => {
      o.x = 64 + i * 118; o.y = 486;
      o.g = G(svg, o.x, o.y);
      o.g.innerHTML = `<circle r="54" fill="#fff" stroke="#4dabf7" stroke-width="5" stroke-dasharray="10 8"/>`;
      svgAt(o.g, o.art, 0, -4, 74);
      T(o.verb, o.x, o.y + 80, 28, svg, { fill: '#2b7fc4' });
    });
    const items = shuffle([
      { to: 'see', pic: '🌈', ask: '彩虹，顏色好漂亮！要用哪裡看？', ok: '對了！眼睛看到漂亮的顏色。' },
      { to: 'hear', pic: '🔔', ask: '鈴鐺，叮鈴叮鈴！要用哪裡聽？', ok: '對了！耳朵聽到叮鈴的聲音。', sfx: 'bell' },
      { to: 'smell', pic: '🌸', ask: '花，香香的！要用哪裡聞？', ok: '對了！鼻子聞到香香的味道。' },
      { to: 'taste', pic: '🍦', ask: '冰淇淋，甜甜的！要用哪裡嚐？', ok: '對了！舌頭嚐到甜甜的味道。' },
      { to: 'touch', pic: '🧸', ask: '小熊，摸起來軟軟的！要用哪裡摸？', ok: '對了！皮膚摸到軟軟的感覺。' },
    ]);
    const spots = [[90, 110], [300, 86], [510, 110], [190, 250], [410, 250]];
    let placed = 0; ctx.progress(0, 5);
    items.forEach((it, i) => {
      const [x, y] = spots[i];
      const g = it.g = G(svg, x, y);
      g.innerHTML = `<circle r="56" fill="#fff" stroke="#ffd23f" stroke-width="6"/>`;
      T(it.pic, 0, 4, 62, g, { 'pointer-events': 'none' });
      draggable(svg, g, {
        enabled: () => !it.placed && !ctx.done,
        onStart: () => { if (it.sfx) Sfx[it.sfx](); ctx.say(it.ask, it.ask.split('！')[0] + '！'); },
        onDrop: (px, py) => {
          const o = organs.map(q => ({ q, d: dist(px, py, q.x, q.y) })).sort((a, b) => a.d - b.d)[0];
          if (o.d > 84) return false;
          if (o.q.id !== it.to) { shake(o.q.g); ctx.fail(`${o.q.name}沒辦法喔！再想想看。` + it.ask, '再想想看！'); return false; }
          it.placed = true; placed++; ctx.clearHint(); g.classList.remove('grab');
          const fx = g._x, fy = g._y;
          tween(240, t => setPos(g, lerp(fx, o.q.x + 30, t), lerp(fy, o.q.y - 44, t), lerp(1, .5, t)), Ease.out);
          o.q.g.firstChild.setAttribute('stroke-dasharray', 'none'); o.q.g.firstChild.setAttribute('stroke', '#51cf66'); bounce(o.q.g, 1.15, 280);
          Sfx.snap(); ctx.progress(placed, 5);
          if (placed === 5) later(400, () => ctx.success('五種感覺都配對成功了！你是感覺小偵探！'));
          else ctx.say(it.ok, '配對成功！');
          return true;
        },
      });
    });
    ctx.onHint(() => {
      const it = items.find(q => !q.placed); if (!it) return false;
      const o = organs.find(q => q.id === it.to);
      ctx.clearHint(); Art.ring(svg, o.x, o.y, 60); Art.finger(svg, it.g._x + 6, it.g._y + 14);
      return `把它拖到下面發亮的${o.name}。` + it.ask.split('！')[0] + `，是用${o.name}${o.verb}的。`;
    });
  },
  quiz: {
    q: '摸小貓軟軟的毛，是用哪裡感覺的？',
    options: [{ t: '皮膚', i: 'senses', ok: true }, { t: '耳朵', i: 'ear' }, { t: '眼睛', i: 'eye' }],
  },
  explain: '我們有五種感覺。眼睛看，耳朵聽，鼻子聞，舌頭嚐，皮膚摸。它們把消息用神經送給大腦，大腦就知道外面發生了什麼事。',
  keys: [['眼睛看', '眼睛看'], ['耳朵聽', '耳朵聽'], ['鼻子聞', '鼻子聞'], ['舌頭嚐', '舌頭嚐'], ['皮膚摸', '皮膚摸']],
  fact: '皮膚是身體最大的器官，把全身都包起來，保護我們！', factKey: '皮膚是最大的器官',
});
