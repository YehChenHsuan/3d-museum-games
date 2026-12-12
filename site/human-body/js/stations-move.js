/* 人體探險館 — 動起來：骨頭、肌肉、大腦與神經 */
'use strict';

/* ---------- 各站共用的小工具 ---------- */
function stageBg(svg, fill, extra = '') {
  const g = S('g', { class: 'stage-bg' }, svg);
  g.innerHTML = `<rect width="600" height="600" fill="${fill}"/>${extra}`;
  return g;
}
// 把貼紙圖示放到舞台上（中心點 x,y，邊長 size）
function iconAt(parent, id, x, y, size) {
  const s = S('svg', { x: x - size / 2, y: y - size / 2, width: size, height: size, viewBox: '0 0 100 100', overflow: 'visible' }, parent);
  s.innerHTML = Art.icons[id]();
  return s;
}
function svgAt(parent, markup, x, y, size) {
  const s = S('svg', { x: x - size / 2, y: y - size / 2, width: size, height: size, viewBox: '0 0 100 100', overflow: 'visible' }, parent);
  s.innerHTML = markup;
  return s;
}
// 路徑上離 (x,y) 最近的位置（回傳長度）
function nearestLen(path, x, y) {
  const L = path.getTotalLength(); let best = 0, bd = 1e9;
  for (let i = 0; i <= 300; i++) { const p = path.getPointAtLength(L * i / 300), d = dist(p.x, p.y, x, y); if (d < bd) { bd = d; best = L * i / 300; } }
  return best;
}
// 讓 el 沿著路徑從 a 走到 b（長度）
function runAlong(path, el, a, b, dur, ease = Ease.inOut) {
  return tween(dur, t => { const p = path.getPointAtLength(lerp(a, b, t)); setPos(el, p.x, p.y, el._s || 1, el._r || 0); }, ease);
}
// 透明的大點擊範圍
function hitCircle(parent, x, y, r) { return S('circle', { cx: x, cy: y, r, fill: 'transparent', class: 'hit' }, parent); }

/* ================= 1. 拼骨頭 ================= */
(function () {
  const BONE = '#fffaf0', LINE = '#bfae90';
  const longBone = len => {
    const h = len / 2;
    return `<circle cx="-7" cy="${-h}" r="9.500" fill="${BONE}" stroke="${LINE}" stroke-width="3"/><circle cx="7" cy="${-h}" r="9.500" fill="${BONE}" stroke="${LINE}" stroke-width="3"/><circle cx="-7" cy="${h}" r="9.500" fill="${BONE}" stroke="${LINE}" stroke-width="3"/><circle cx="7" cy="${h}" r="9.500" fill="${BONE}" stroke="${LINE}" stroke-width="3"/><rect x="-8" y="${-h}" width="16" height="${len}" rx="6" fill="${BONE}" stroke="${LINE}" stroke-width="3"/><rect x="-6.500" y="${-h - 4}" width="13" height="${len + 8}" fill="${BONE}"/>`;
  };
  const ART = {
    skull: `<path d="M-42 -8 C-42 -42 -22 -54 0 -54 C22 -54 42 -42 42 -8 C42 10 34 20 27 24 L25 40 Q0 50 -25 40 L-27 24 C-34 20 -42 10 -42 -8Z" fill="${BONE}" stroke="${LINE}" stroke-width="3.500" stroke-linejoin="round"/><ellipse cx="-17" cy="-8" rx="11" ry="13" fill="#6b5a4a"/><ellipse cx="17" cy="-8" rx="11" ry="13" fill="#6b5a4a"/><path d="M0 8 l-5.500 10 h11z" fill="#6b5a4a"/><path d="M-17 31 h34 M-9 26 v10 M0 26 v11 M9 26 v10" stroke="${LINE}" stroke-width="2.600" stroke-linecap="round"/>`,
    ribs: [0, 1, 2, 3].map(i => { const y = -36 + i * 23, w = 50 - i * 2; return `<path d="M0 ${y} C${-w} ${y - 12} ${-w - 8} ${y + 16} -26 ${y + 19} M0 ${y} C${w} ${y - 12} ${w + 8} ${y + 16} 26 ${y + 19}" fill="none" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/><path d="M0 ${y} C${-w} ${y - 12} ${-w - 8} ${y + 16} -26 ${y + 19} M0 ${y} C${w} ${y - 12} ${w + 8} ${y + 16} 26 ${y + 19}" fill="none" stroke="${BONE}" stroke-width="7" stroke-linecap="round"/>`; }).join('') + `<rect x="-7" y="-50" width="14" height="100" rx="7" fill="${BONE}" stroke="${LINE}" stroke-width="3"/>`,
    pelvis: `<path d="M-54 -16 C-58 -32 -22 -32 -9 -12 L9 -12 C22 -32 58 -32 54 -16 C52 8 32 28 13 25 Q0 14 -13 25 C-32 28 -52 8 -54 -16Z" fill="${BONE}" stroke="${LINE}" stroke-width="3.500" stroke-linejoin="round"/><ellipse cx="-23" cy="5" rx="9" ry="8" fill="#d9ecfb" stroke="${LINE}" stroke-width="2"/><ellipse cx="23" cy="5" rx="9" ry="8" fill="#d9ecfb" stroke="${LINE}" stroke-width="2"/>`,
    arm: longBone(112),
    leg: longBone(136),
  };
  const NAME = { skull: '頭骨', ribs: '肋骨', pelvis: '骨盆', arm: '手臂的骨頭', leg: '腿的骨頭' };

  defineStation({
    id: 'bones', zone: 'move', title: '拼骨頭', organ: '骨頭',
    intro: '骨頭散開了！把每一塊骨頭，拖回身體裡對的位置。', goal: '把骨頭拖回身體裡！',
    hint: '看發亮的地方，把小手指的那塊骨頭拖過去。', hintShort: '拖到發亮的地方！',
    setup(ctx) {
      const svg = ctx.svg;
      stageBg(svg, '#e6f4ff', `<rect x="14" y="14" width="120" height="572" rx="26" fill="#fff" opacity=".7"/><rect x="466" y="14" width="120" height="572" rx="26" fill="#fff" opacity=".7"/>`);
      // 身體的影子
      const sil = S('g', { fill: '#bcdcf5', stroke: '#8fbfe6', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      sil.innerHTML = `<rect x="179" y="218" width="42" height="150" rx="21" transform="rotate(14 200 230)"/><rect x="379" y="218" width="42" height="150" rx="21" transform="rotate(-14 400 230)"/><rect x="244" y="380" width="48" height="186" rx="24"/><rect x="308" y="380" width="48" height="186" rx="24"/><rect x="226" y="196" width="148" height="206" rx="50"/><circle cx="300" cy="118" r="78"/>`;
      const slots = [
        { type: 'skull', x: 300, y: 122, r: 0 }, { type: 'ribs', x: 300, y: 262, r: 0 }, { type: 'pelvis', x: 300, y: 362, r: 0 },
        { type: 'arm', x: 190, y: 292, r: 14 }, { type: 'arm', x: 410, y: 292, r: -14 },
        { type: 'leg', x: 268, y: 474, r: 0 }, { type: 'leg', x: 332, y: 474, r: 0 },
      ];
      slots.forEach(s => { s.ghost = G(svg, s.x, s.y, 1, s.r, { opacity: .3, class: 'ghost' }); s.ghost.innerHTML = ART[s.type]; });
      const tray = [['ribs', 74, 84], ['leg', 74, 240], ['skull', 74, 410], ['arm', 74, 528], ['pelvis', 526, 72], ['arm', 526, 204], ['leg', 526, 384]];
      let placed = 0;
      const pieces = tray.map(([type, x, y]) => {
        const g = G(svg, x, y, .8, 0, { class: 'piece' });
        g.innerHTML = `<circle r="62" fill="transparent"/>` + ART[type];
        const p = { type, g, placed: false };
        draggable(svg, g, {
          enabled: () => !p.placed && !ctx.done,
          onStart: () => { ctx.say(NAME[type], NAME[type]); },
          onDrop: (px, py) => {
            const free = slots.filter(s => !s.filled);
            const mine = free.filter(s => s.type === type).sort((a, b) => dist(px, py, a.x, a.y) - dist(px, py, b.x, b.y))[0];
            if (mine && dist(px, py, mine.x, mine.y) < 78) {
              mine.filled = true; p.placed = true; placed++;
              mine.ghost.remove(); ctx.clearHint(); g.classList.remove('grab');
              const fx = g._x, fy = g._y;
              tween(220, t => setPos(g, lerp(fx, mine.x, t), lerp(fy, mine.y, t), lerp(.8, 1, t), mine.r * t), Ease.out).then(() => bounce(g, 1.12, 260));
              Sfx.snap(); ctx.progress(placed, slots.length);
              if (placed === slots.length) later(500, () => ctx.success('骨頭都回家了！身體又可以站得直直的了！'));
              else ctx.say(NAME[type] + '，放對了！', '放對了！');
              return true;
            }
            if (free.some(s => dist(px, py, s.x, s.y) < 62)) ctx.fail('這塊骨頭不是放這裡喔！看看形狀，再試一次。', '形狀不一樣喔！');
            return false;
          },
        });
        return p;
      });
      ctx.progress(0, slots.length);
      ctx.onHint(() => {
        const p = pieces.find(q => !q.placed); if (!p) return false;
        const s = slots.find(q => !q.filled && q.type === p.type);
        ctx.clearHint(); Art.ring(svg, s.x, s.y, 56); Art.finger(svg, p.g._x + 4, p.g._y + 8);
        return `把${NAME[p.type]}，拖到發亮的地方。`;
      });
    },
    quiz: {
      q: '頭骨最重要的工作是什麼？',
      options: [{ t: '保護大腦', i: 'brain', ok: true }, { t: '讓頭變重', e: '🏋️' }, { t: '幫忙咬東西', i: 'teeth' }],
    },
    explain: '骨頭像房子的柱子，把身體撐起來。硬硬的頭骨像安全帽，保護裡面軟軟的大腦。肋骨像籠子，保護心臟和肺。',
    keys: [['撐起身體', '撐起來'], ['頭骨保護大腦', '頭骨'], ['肋骨保護心臟', '肋骨']],
    fact: '大人的身體裡，一共有 206 塊骨頭喔！', factKey: '206 塊骨頭',
  });
})();

/* ================= 2. 大力士手臂（肌肉） ================= */
defineStation({
  id: 'muscle', zone: 'move', title: '大力士', organ: '肌肉',
  intro: '手臂裡有兩條肌肉。點一點肌肉，把啞鈴舉起來三次！', goal: '點肌肉，舉啞鈴 3 次！',
  hint: '點發亮的那條肌肉。', hintShort: '點發亮的肌肉！',
  setup(ctx) {
    const svg = ctx.svg, EX = 330, EY = 330;
    const SK = '#ffd9b8', SKD = '#d99a5b', MAXA = 100;
    stageBg(svg, '#fff1dc', `<rect y="490" width="600" height="110" fill="#ffe0b8"/>
      <path d="M-30 280 Q-30 244 24 244 H104 Q172 244 172 312 V610 H-30Z" fill="#7cc6f2" stroke="#3d95c9" stroke-width="4"/>
      <circle cx="78" cy="160" r="70" fill="${SK}" stroke="${SKD}" stroke-width="4"/>
      <path d="M10 152 C2 92 48 74 82 82 C122 70 156 102 148 154 C132 130 108 118 82 118 C54 118 28 128 10 152Z" fill="#7a4a2a"/>
      ${Art.face(80, 172, 2.3, 'smile')}`);
    const g = S('g', {}, svg);
    // 上臂
    S('path', { d: `M120 ${EY} L${EX} ${EY}`, stroke: SKD, 'stroke-width': 104, 'stroke-linecap': 'round' }, g);
    const bump = S('ellipse', { cx: 228, cy: 300, rx: 84, ry: 26, fill: SK, stroke: SKD, 'stroke-width': 4 }, g);
    S('path', { d: `M120 ${EY} L${EX} ${EY}`, stroke: SK, 'stroke-width': 96, 'stroke-linecap': 'round' }, g);
    // 短袖
    S('path', { d: `M112 ${EY - 60} H138 Q150 ${EY} 138 ${EY + 60} H112 Q60 ${EY + 60} 60 ${EY} Q60 ${EY - 60} 112 ${EY - 60}Z`, fill: '#7cc6f2', stroke: '#3d95c9', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    // 前臂（繞著手肘轉）
    const fore = S('g', {}, g);
    fore.innerHTML = `<path d="M${EX} ${EY} L500 ${EY}" stroke="${SKD}" stroke-width="80" stroke-linecap="round"/><path d="M${EX} ${EY} L500 ${EY}" stroke="${SK}" stroke-width="72" stroke-linecap="round"/>
      <rect x="452" y="${EY - 62}" width="24" height="124" rx="8" fill="#4a5a8a" stroke="#2b3760" stroke-width="3"/><rect x="544" y="${EY - 62}" width="24" height="124" rx="8" fill="#4a5a8a" stroke="#2b3760" stroke-width="3"/><rect x="470" y="${EY - 9}" width="80" height="18" rx="6" fill="#aab4cf" stroke="#2b3760" stroke-width="3"/>
      <circle cx="510" cy="${EY}" r="36" fill="${SK}" stroke="${SKD}" stroke-width="4"/><path d="M492 ${EY - 14} h34 M490 ${EY} h38 M492 ${EY + 14} h34" stroke="${SKD}" stroke-width="3" stroke-linecap="round"/>`;
    S('circle', { cx: EX, cy: EY, r: 40, fill: SK }, g);
    // 肌肉
    const bi = S('ellipse', { cx: 228, cy: 304, rx: 78, ry: 17, fill: '#ff7b7b', stroke: '#d94a55', 'stroke-width': 4, class: 'muscle' }, g);
    const tri = S('ellipse', { cx: 228, cy: 360, rx: 64, ry: 19, fill: '#f0606e', stroke: '#b93a48', 'stroke-width': 4, class: 'muscle' }, g);
    const biFace = S('g', {}, g), triFace = S('g', {}, g);
    const tagA = T('上面的肌肉', 214, 232, 22, svg, { fill: '#d94a55' }), tagB = T('下面的肌肉', 214, 424, 22, svg, { fill: '#b93a48' });
    const biHit = S('ellipse', { cx: 228, cy: 290, rx: 96, ry: 44, fill: 'transparent', class: 'hit' }, svg);
    const triHit = S('ellipse', { cx: 228, cy: 372, rx: 96, ry: 38, fill: 'transparent', class: 'hit' }, svg);
    let angle = 0, bent = false, busy = false, lifts = 0;
    const draw = a => {
      angle = a; const t = a / MAXA;
      fore.setAttribute('transform', `rotate(${-a} ${EX} ${EY})`);
      const brx = lerp(78, 58, t), bry = lerp(17, 36, t), bcy = lerp(304, 286, t);
      bi.setAttribute('rx', brx); bi.setAttribute('ry', bry); bi.setAttribute('cy', bcy);
      bump.setAttribute('rx', brx + 8); bump.setAttribute('ry', bry + 9); bump.setAttribute('cy', bcy);
      tri.setAttribute('rx', lerp(64, 82, t)); tri.setAttribute('ry', lerp(19, 12, t));
      biFace.innerHTML = Art.face(228, bcy - 1, lerp(.9, 1.5, t), t > .5 ? 'open' : 'smile');
      triFace.innerHTML = t > .5 ? '' : Art.face(228, 359, .9);
      tagA.setAttribute('y', lerp(256, 222, t));
    };
    draw(0); ctx.progress(0, 3);
    const move = (to, dur) => { busy = true; const from = angle; return tween(dur, t => draw(lerp(from, to, t)), Ease.back).then(() => { busy = false; }); };
    tappable(biHit, async () => {
      if (ctx.done || busy) return;
      if (bent) return ctx.fail('手臂已經彎起來了！要放下來，請下面的肌肉幫忙。', '點下面的肌肉！');
      ctx.clearHint(); Sfx.pick(); await move(MAXA, 520); bent = true; lifts++; ctx.progress(lifts, 3); Sfx.star();
      if (lifts >= 3) ctx.success('三次都舉起來了！你是大力士！');
      else ctx.say('舉起來了！上面的肌肉縮短，變得鼓鼓的。現在放下來。', '舉起來了！再放下來');
    });
    tappable(triHit, async () => {
      if (ctx.done || busy) return;
      if (!bent) return ctx.fail('手臂已經伸直了！要舉起來，請上面的肌肉幫忙。', '點上面的肌肉！');
      ctx.clearHint(); Sfx.drop(); await move(0, 460); bent = false;
      ctx.say('放下來了！再舉一次。', '再舉一次！');
    });
    ctx.onHint(() => {
      if (bent) { ctx.point(228, 372, 50); return '點下面這條肌肉，它一縮短，手臂就伸直了。'; }
      ctx.point(228, 296, 50); return '點上面這條肌肉，它一縮短，手臂就彎起來了。';
    });
  },
  quiz: {
    q: '手臂彎起來的時候，上面的肌肉會怎麼樣？',
    options: [{ t: '縮短，鼓起來', e: '💪', ok: true }, { t: '變長，扁扁的', e: '📏' }, { t: '不見了', e: '👻' }],
  },
  explain: '肌肉只會拉，不會推。上面的肌肉縮短，就把手臂拉彎。下面的肌肉縮短，就把手臂拉直。它們兩個是好搭檔，輪流工作。',
  keys: [['肌肉只會拉', '只會拉'], ['縮短就拉彎', '拉彎'], ['縮短就拉直', '拉直'], ['好搭檔', '好搭檔']],
  fact: '全身有六百多條肌肉，連笑的時候，也要用到臉上的肌肉喔！', factKey: '600 多條肌肉',
});

/* ================= 3. 反應快遞（大腦與神經） ================= */
defineStation({
  id: 'brain', zone: 'move', title: '反應快遞', organ: '大腦',
  intro: '星星一亮起來，就趕快按下面的大按鈕，把它拍下來！要拍到三次喔。', goal: '星星亮了就拍！',
  hint: '我來幫你數，三、二、一，星星亮了就按大按鈕！', hintShort: '數到 1 就拍！',
  setup(ctx) {
    const svg = ctx.svg;
    stageBg(svg, '#eaf0ff', `<circle cx="470" cy="130" r="96" fill="#fff" opacity=".6"/>`);
    const SK = '#ffe3cf', SKD = '#d99a5b';
    // 身體和頭
    const body = S('g', {}, svg);
    body.innerHTML = `<rect x="70" y="300" width="170" height="330" rx="60" fill="#7ed957" stroke="#46a82b" stroke-width="4"/>
      <ellipse cx="155" cy="190" rx="106" ry="98" fill="${SK}" stroke="${SKD}" stroke-width="4"/>
      <path d="M50 190 C44 110 100 76 155 76 C210 76 266 110 260 190 C250 160 232 146 210 148 C190 128 130 126 112 148 C86 146 62 162 50 190Z" fill="#7a4a2c" stroke="#5a3520" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="155" cy="104" rx="58" ry="26" fill="#eaf6ff" stroke="#9cc4e8" stroke-width="2.500" stroke-dasharray="6 5"/>
      <path d="M155 86 c-9 -9 -29 -4 -29 8 c-12 3 -12 18 0 21 c3 10 21 12 29 4 c8 8 26 6 29 -4 c12 -3 12 -18 0 -21 c0 -12 -20 -17 -29 -8z" fill="#ffb3c7" stroke="#e27a98" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="118" cy="204" rx="15" ry="19" fill="#3a2a22"/><ellipse cx="118" cy="206" rx="11.500" ry="15" fill="#4dabf7"/><ellipse cx="118" cy="207" rx="6" ry="8" fill="#22252f"/><circle cx="113" cy="197" r="5.500" fill="#fff"/>
      <ellipse cx="192" cy="204" rx="15" ry="19" fill="#3a2a22"/><ellipse cx="192" cy="206" rx="11.500" ry="15" fill="#4dabf7"/><ellipse cx="192" cy="207" rx="6" ry="8" fill="#22252f"/><circle cx="187" cy="197" r="5.500" fill="#fff"/>
      <path d="M140 244 q15 13 30 0" stroke="#5a2a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="92" cy="234" rx="13" ry="8" fill="#ff9fb5" opacity=".6"/><ellipse cx="218" cy="234" rx="13" ry="8" fill="#ff9fb5" opacity=".6"/>`;
    // 神經：星星 → 眼睛 → 大腦 → 脊髓 → 手
    const pSee = S('path', { d: 'M470 130 L205 198 Q190 150 160 108', fill: 'none', stroke: '#ffd23f', 'stroke-width': 4, 'stroke-dasharray': '3 9', 'stroke-linecap': 'round', opacity: .8 }, svg);
    const armLine = S('line', { x1: 222, y1: 350, x2: 430, y2: 440, stroke: SKD, 'stroke-width': 46, 'stroke-linecap': 'round' }, svg);
    const armSkin = S('line', { x1: 222, y1: 350, x2: 430, y2: 440, stroke: SK, 'stroke-width': 38, 'stroke-linecap': 'round' }, svg);
    const pAct = S('path', { d: 'M155 112 L155 300 Q165 345 222 350 L430 440', fill: 'none', stroke: '#ff9f43', 'stroke-width': 6, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round' }, svg);
    const hand = S('circle', { cx: 430, cy: 440, r: 30, fill: SK, stroke: SKD, 'stroke-width': 4 }, svg);
    const setHand = (x, y) => { for (const l of [armLine, armSkin]) { l.setAttribute('x2', x); l.setAttribute('y2', y); } hand.setAttribute('cx', x); hand.setAttribute('cy', y); pAct.setAttribute('d', `M155 112 L155 300 Q165 345 222 350 L${x} ${y}`); };
    // 星星
    const starG = G(svg, 470, 130);
    const glow = S('circle', { r: 70, fill: '#fff7c2', opacity: 0 }, starG);
    const star = Art.star(starG, 0, 0, 52, '#cfd6e6'); star.setAttribute('stroke', '#9aa6c2');
    const num = T('', 470, 250, 64, svg, { fill: '#ff6b8a' });
    const timeText = T('', 470, 250, 30, svg, { fill: '#2b7fc4' });
    const spark = S('circle', { r: 11, fill: '#fff', stroke: '#ffb400', 'stroke-width': 5, opacity: 0 }, svg);
    // 大按鈕
    const btn = G(svg, 300, 530, 1, 0, { class: 'bigbtn' });
    btn.innerHTML = `<ellipse cy="8" rx="78" ry="52" fill="#d43d60"/><ellipse rx="78" ry="52" fill="#ff6b8a" stroke="#fff" stroke-width="6" class="cap"/>`;
    svgAt(btn, Art.icons.senses(), 0, -2, 78);
    let state = 'idle', t0 = 0, hits = 0, easy = false, timer = 0, round = 0;
    const lit = on => { star.setAttribute('fill', on ? '#ffd23f' : '#cfd6e6'); star.setAttribute('stroke', on ? '#e3a400' : '#9aa6c2'); glow.setAttribute('opacity', on ? .9 : 0); };
    const fly = async (path, dur, rev) => {
      const L = path.getTotalLength(); spark.setAttribute('opacity', 1);
      await tween(dur, t => { const p = path.getPointAtLength(L * (rev ? 1 - t : t)); spark.setAttribute('cx', p.x); spark.setAttribute('cy', p.y); }, Ease.linear);
      spark.setAttribute('opacity', 0);
    };
    const arm = () => {
      if (ctx.done) return;
      const my = ++round; state = 'wait'; lit(false); timeText.textContent = ''; num.textContent = '';
      clearTimeout(timer);
      const go = () => {
        if (my !== round || ctx.done) return;
        num.textContent = ''; state = 'lit'; t0 = performance.now(); lit(true); Sfx.zap(); fly(pSee, 260);
        if (!easy) timer = later(3200, () => { if (my !== round || state !== 'lit') return; state = 'idle'; lit(false); ctx.fail('太慢了，星星暗掉了！看到亮，就趕快按。', '看到亮就按！'); later(2600, arm); });
      };
      if (easy) { let n = 3; const tick = () => { if (my !== round || ctx.done) return; if (n === 0) return go(); num.textContent = n; Sfx.click(); n--; timer = later(750, tick); }; timer = later(600, tick); }
      else timer = later(rand(1300, 3000), go);
    };
    tappable(btn, async () => {
      if (ctx.done) return;
      bounce(btn, .92, 160);
      if (state === 'wait') { round++; clearTimeout(timer); state = 'idle'; num.textContent = ''; ctx.fail('太早了！要等星星亮起來，再按。', '等星星亮起來！'); later(2400, arm); return; }
      if (state !== 'lit') return;
      const rt = (performance.now() - t0) / 1000; state = 'busy'; clearTimeout(timer);
      await fly(pAct, 240);
      await tween(160, t => setHand(lerp(430, 470, t), lerp(440, 150, t)), Ease.out);
      Sfx.pop(); Sfx.star(); lit(false); bounce(starG, 1.4, 300);
      timeText.textContent = rt.toFixed(2) + ' 秒';
      hits++; ctx.progress(hits, 3);
      await wait(500);
      await tween(260, t => setHand(lerp(470, 430, t), lerp(150, 440, t)));
      if (hits >= 3) return ctx.success('三次都拍到了！你的神經傳得好快！');
      ctx.say(`拍到了！只用了 ${rt.toFixed(1)} 秒。再來一次！`, '拍到了！再來一次');
      later(1800, arm);
    });
    ctx.progress(0, 3);
    ctx.onHint(() => { easy = true; round++; clearTimeout(timer); state = 'idle'; lit(false); num.textContent = ''; later(3600, arm); ctx.point(300, 530, 70); });
    later(3800, arm);
  },
  quiz: {
    q: '是誰指揮手去拍星星的？',
    options: [{ t: '大腦', i: 'brain', ok: true }, { t: '心臟', i: 'heart' }, { t: '胃', i: 'digest' }],
  },
  explain: '眼睛看到星星亮了，神經就像電話線，把消息送給大腦。大腦馬上決定：快拍！再用神經通知手的肌肉。全部加起來，不到一秒鐘。',
  keys: [['眼睛看到', '眼睛看到'], ['神經像電話線', '電話線'], ['大腦決定', '大腦馬上決定'], ['通知肌肉', '通知手']],
  fact: '神經傳消息非常快，最快的時候，比高鐵還要快！', factKey: '比高鐵還快',
});
