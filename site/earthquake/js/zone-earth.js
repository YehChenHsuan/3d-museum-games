/* 地震探險館 — 展區一：地球裡面（地球切切看、板塊拼圖、板塊推推樂、臺灣擠擠樂） */
'use strict';

/* ---------- 題目和道具用的圖示（補充） ---------- */
Object.assign(ICON, {
  nail: `<path d="M32 94 V46 Q32 14 50 14 Q68 14 68 46 V94Z" fill="#ffe0c2" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M39 46 Q39 22 50 22 Q61 22 61 46 V54 H39Z" fill="#ffc1cc" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M39 30 Q50 24 61 30" stroke="#fff" stroke-width="3" fill="none"/><path d="M82 60 V28 M74 38 l8 -10 l8 10" stroke="#ff9f1c" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  car: `<path d="M10 64 Q10 50 24 48 L34 30 Q36 26 42 26 H64 Q70 26 73 31 L82 48 Q92 50 92 62 V72 H10Z" fill="#ff6b6b" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M38 34 H52 V48 H31Z M58 34 H66 L74 48 H58Z" fill="#cdeeff" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="30" cy="74" r="10" fill="#4a3320"/><circle cx="30" cy="74" r="4" fill="#fff"/><circle cx="72" cy="74" r="10" fill="#4a3320"/><circle cx="72" cy="74" r="4" fill="#fff"/>`,
  rocket: `<path d="M50 6 Q72 28 68 66 H32 Q28 28 50 6Z" fill="#fff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M50 6 Q62 18 66 34 H34 Q38 18 50 6Z" fill="#ff6b6b" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="46" r="8" fill="#8fd0ff" stroke="${OL}" stroke-width="2.6"/><path d="M32 52 L16 74 H32Z M68 52 L84 74 H68Z" fill="#ff6b6b" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M40 68 Q50 96 60 68Z" fill="#ffb347" stroke="#e8590c" stroke-width="2.4" stroke-linejoin="round"/>`,
  feather: `<path d="M18 86 Q24 34 80 12 Q80 62 32 80Z" fill="#fff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M14 90 L66 30 M34 66 L52 66 M44 54 L62 52 M36 62 L38 46 M48 50 L52 36" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  balloon: `<path d="M50 70 Q46 82 52 94" stroke="${OL}" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="40" rx="27" ry="31" fill="#ff8fbf" stroke="${OL}" stroke-width="3"/><path d="M46 70 L54 70 L50 76Z" fill="#ff8fbf" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 30 Q38 18 48 16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  pile: `<path d="M4 46 H96 V96 H4Z" fill="#e8c98a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M4 80 H96 V96 H4Z" fill="#b9bfd0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><rect x="28" y="44" width="9" height="42" fill="#8a94a8" stroke="${OL}" stroke-width="2.4"/><rect x="63" y="44" width="9" height="42" fill="#8a94a8" stroke="${OL}" stroke-width="2.4"/><rect x="22" y="18" width="56" height="28" rx="4" fill="#fff3d6" stroke="${OL}" stroke-width="3"/><path d="M16 20 L50 2 L84 20Z" fill="#f0674f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`,
  crouch: `<g transform="translate(6 22) scale(.9)">${Art.kidCrouchMarkup({ shirt: '#ffb347' })}</g>`,
  grip: `<rect x="56" y="6" width="14" height="88" rx="4" fill="#c98a5a" stroke="${OL}" stroke-width="3"/><path d="M8 56 Q30 40 52 46 Q62 34 76 38 Q82 46 76 54 Q82 58 78 66 Q80 74 70 76 Q50 84 30 72 Q16 72 8 76Z" fill="#ffe0c2" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M58 50 H74 M58 60 H76 M58 69 H72" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`,
  water: `<rect x="40" y="6" width="20" height="12" rx="3" fill="#5b8def" stroke="${OL}" stroke-width="3"/><path d="M36 18 H64 Q72 26 72 38 V84 Q72 94 62 94 H38 Q28 94 28 84 V38 Q28 26 36 18Z" fill="#cdeeff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M28 50 Q39 44 50 50 T72 50 V84 Q72 94 62 94 H38 Q28 94 28 84Z" fill="#6fc3f7"/><path d="M36 18 H64 Q72 26 72 38 V84 Q72 94 62 94 H38 Q28 94 28 84 V38 Q28 26 36 18Z" fill="none" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`,
  cracker: `<rect x="14" y="14" width="72" height="72" rx="12" fill="#f5c97a" stroke="${OL}" stroke-width="3"/><g fill="#c98a3a"><circle cx="34" cy="34" r="4"/><circle cx="66" cy="34" r="4"/><circle cx="50" cy="50" r="4"/><circle cx="34" cy="66" r="4"/><circle cx="66" cy="66" r="4"/></g>`,
  torch: `<path d="M8 38 H44 L58 26 H80 Q90 26 90 36 V64 Q90 74 80 74 H58 L44 62 H8Z" fill="#ff6b6b" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><rect x="66" y="26" width="10" height="48" fill="#ffd23f" stroke="${OL}" stroke-width="2.4"/><rect x="20" y="44" width="16" height="10" rx="4" fill="#fff" stroke="${OL}" stroke-width="2.2"/>`,
  firstaid: `<path d="M38 22 V14 Q38 8 44 8 H56 Q62 8 62 14 V22" stroke="${OL}" stroke-width="4" fill="none"/><rect x="10" y="22" width="80" height="64" rx="10" fill="#fff" stroke="${OL}" stroke-width="3"/><path d="M42 36 H58 V46 H68 V62 H58 V72 H42 V62 H32 V46 H42Z" fill="#f0674f" stroke="#c2473d" stroke-width="2" stroke-linejoin="round"/>`,
  icecream: `<path d="M30 46 L50 96 L70 46Z" fill="#f5c97a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M36 56 L62 66 M42 72 L58 78" stroke="#c98a3a" stroke-width="2.2"/><circle cx="50" cy="32" r="24" fill="#ffb7c0" stroke="${OL}" stroke-width="3"/><path d="M34 26 Q40 16 50 14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 48 Q32 60 36 50 Z M62 50 Q66 62 68 48Z" fill="#ffb7c0" stroke="${OL}" stroke-width="2"/>`,
  gamepad: `<path d="M20 30 H80 Q94 30 94 50 Q96 76 82 76 Q74 76 68 64 H32 Q26 76 18 76 Q4 76 6 50 Q6 30 20 30Z" fill="#8a6cf0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M22 50 H38 M30 42 V58" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="44" r="5" fill="#ffd23f"/><circle cx="76" cy="54" r="5" fill="#ff8fbf"/>`,
  tv: `<path d="M36 8 L50 22 L64 8" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="8" y="22" width="84" height="60" rx="10" fill="#8a94a8" stroke="${OL}" stroke-width="3"/><rect x="16" y="30" width="56" height="44" rx="6" fill="#cdeeff" stroke="${OL}" stroke-width="2.4"/><circle cx="82" cy="40" r="4" fill="#ffd23f"/><circle cx="82" cy="54" r="4" fill="#fff"/><path d="M26 90 H74" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`,
});

/* ---------- 展品共用的小工具 ---------- */
// 選一個 → 按「開始」：choices [{id,label,ico}]，回傳 {cur, pick(id), go()}
function pickAndGo(ctx, choices, goLabel, onPick, onGo) {
  let cur = null;
  const ids = choices.map(c => c.id);
  const list = choices.map(c => ({ id: c.id, label: c.label, ico: c.ico, fn: () => { cur = c.id; ctx.select(c.id, ids); ctx.enable('go', true); onPick && onPick(c.id); } }));
  list.push({ id: 'go', label: goLabel, cls: 'go', fn: () => { if (cur) onGo(cur); } });
  ctx.controls(list); ctx.enable('go', false);
  return { get cur() { return cur; }, pick(id) { ctx.btns[id].click(); }, go() { ctx.btns.go.click(); } };
}
// 圓角標籤
function pill(parent, x, y, text, o = {}) {
  const size = o.size || 24, w = o.w || (String(text).length * size * 1.05 + 28), h = size * 1.6;
  const g = S('g', { transform: `translate(${x} ${y})`, 'pointer-events': 'none' }, parent);
  g.box = S('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: o.fill || '#fff', stroke: o.stroke || OL, 'stroke-width': 3 }, g);
  g.txt = S('text', { x: 0, y: size * 0.36, text, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 900, fill: o.color || '#4a3320' }, g);
  g.set = t => { g.txt.textContent = t; };
  return g;
}
// 橫條量表：set(0..1)
function gauge(parent, x, y, w, h, color, text) {
  const g = S('g', { transform: `translate(${x} ${y})`, 'pointer-events': 'none' }, parent);
  if (text) label(g, -10, h * 0.78, text, { anchor: 'end', size: h * 0.9 });
  S('rect', { x: 0, y: 0, width: w, height: h, rx: h / 2, fill: '#fff', stroke: OL, 'stroke-width': 3 }, g);
  const bar = S('rect', { x: 3, y: 3, width: 0, height: h - 6, rx: (h - 6) / 2, fill: color }, g);
  g.set = p => bar.setAttribute('width', Math.max(0, (w - 6) * clamp(p, 0, 1)));
  return g;
}
// 爆炸星（震源）
function burst(parent, x, y, r = 30, fill = '#ff6b4a') {
  let d = '';
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r * 0.55 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); }
  return S('path', { d: d + 'Z', fill, stroke: '#c2473d', 'stroke-width': 3, 'stroke-linejoin': 'round' }, parent);
}
// 說完一句話（至少停留 ms）才繼續；中途被別的話打斷就不繼續
async function sayWait(ctx, text, ms = 1500, o) {
  const mine = ctx.sayTok = (ctx.sayTok || 0) + 1;
  await Promise.all([ctx.say(text, o), ctx.wait(ms)]);
  return mine === ctx.sayTok;
}
// 原理動畫用：文字
const aText = (g, x, y, t, o = {}) => S('text', { x, y, text: t, 'text-anchor': o.anchor || 'middle', 'font-size': o.size || 17, 'font-weight': 900, fill: o.fill || '#4a3320', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);

/* ================= 1. 地球切切看 ================= */
defineExhibit({
  id: 'layers', zone: 'earth', title: '地球切切看', icon: 'layers',
  goal: '把地球切開，看看裡面有什麼！',
  recap: '地球像水煮蛋，有地殼、地函、外核、內核。',
  build(ctx) {
    const g = ctx.g, cx = 320, cy = 255, R = 190;
    S('rect', { width: 800, height: 500, fill: '#24346e' }, g);
    for (let i = 0; i < 46; i++) S('circle', { cx: rand(0, 800), cy: rand(0, 500), r: rand(1, 3), fill: '#fff', opacity: rand(.4, 1) }, g);
    const LAYERS = [
      { id: 'crust', name: '地殼', r: R, r0: 150, fill: '#b98a5a', ly: 88, say: '地殼。薄薄的一層，像蛋殼一樣。我們就住在這上面！' },
      { id: 'mantle', name: '地函', r: 150, r0: 100, fill: '#f08a3c', ly: 190, say: '地函。厚厚的、熱熱的石頭，會很慢很慢地流動。' },
      { id: 'outer', name: '外核', r: 100, r0: 52, fill: '#ffc23f', ly: 292, say: '外核。熱到熔化的金屬，像濃濃的湯。' },
      { id: 'inner', name: '內核', r: 52, r0: 0, fill: '#fff3a6', ly: 394, say: '內核。地球的正中心，是一顆又熱又硬的大鐵球！' },
    ];
    const sec = S('g', {}, g);
    LAYERS.forEach(L => { L.el = S('circle', { cx, cy, r: L.r, fill: L.fill, stroke: OL, 'stroke-width': 3 }, sec); });
    S('circle', { cx: cx - 16, cy: cy - 16, r: 12, fill: '#fff', opacity: .7 }, sec);
    // 地球表面（切開以後只留左半邊）
    const defs = S('defs', {}, g), clip = S('clipPath', { id: 'clip-earth-surface' }, defs);
    const clipRect = S('rect', { x: cx - R - 10, y: cy - R - 10, width: 2 * R + 20, height: 2 * R + 20 }, clip);
    const surf = S('g', { 'clip-path': 'url(#clip-earth-surface)' }, g);
    S('circle', { cx, cy, r: R, fill: '#6fc3f7', stroke: OL, 'stroke-width': 4 }, surf);
    S('path', { d: `M${cx - 150} ${cy - 60} q30 -50 80 -40 q30 10 10 40 q-10 30 -50 30 q-30 0 -40 -30Z M${cx - 110} ${cy + 50} q40 -20 70 10 q10 40 -30 60 q-40 0 -40 -70Z M${cx + 30} ${cy - 130} q60 -10 90 40 q10 40 -30 50 q-50 0 -60 -40 q-10 -30 0 -50Z M${cx + 50} ${cy + 40} q50 -10 70 30 q0 50 -50 60 q-40 -20 -20 -90Z`, fill: '#8fd65e', stroke: '#5fae3a', 'stroke-width': 3, 'stroke-linejoin': 'round' }, surf);
    S('path', { d: `M${cx - 120} ${cy - 110} q40 -40 90 -46`, stroke: '#fff', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', opacity: .6 }, surf);
    const face = Art.face(surf, cx - 96, cy + 4, 1.5, 'smile');
    const knife = S('path', { d: '', stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '4 12', 'stroke-linecap': 'round', fill: 'none', 'pointer-events': 'none' }, ctx.fx);
    const labels = S('g', {}, g);
    let mode = 'cut';

    function cut() {
      if (mode !== 'cut') return;
      mode = 'explore'; Sfx.crack(); knife.setAttribute('d', ''); face.setMood('wow');
      swipeArea.remove();
      ctx.tween(700, k => clipRect.setAttribute('width', lerp(2 * R + 20, R + 10, k)), Ease.out);
      S('path', { d: `M${cx} ${cy - R} V${cy + R}`, stroke: OL, 'stroke-width': 4 }, g);
      ctx.say('哇！切開了！點點看每一層，聽聽它叫什麼名字！', { mood: 'wow' });
    }
    function hear(L, quiet) {
      if (mode === 'cut') return;
      if (!L.heard) {
        L.heard = true; Sfx.pop();
        S('path', { d: `M${cx + (L.r0 + L.r) / 2} ${cy + (L.ly - cy) * 0.25} L560 ${L.ly}`, stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'pointer-events': 'none' }, labels);
        S('circle', { cx: cx + (L.r0 + L.r) / 2, cy: cy + (L.ly - cy) * 0.25, r: 7, fill: '#fff', stroke: OL, 'stroke-width': 2.5, 'pointer-events': 'none' }, labels);
        pill(labels, 650, L.ly, L.name, { size: 34, fill: L.fill, w: 150 });
      }
      L.el.setAttribute('stroke-width', 7); setTimeout(() => L.el.setAttribute('stroke-width', 3), 500);
      if (quiet) return;
      const all = LAYERS.every(l => l.heard);
      sayWait(ctx, L.say, 1800).then(ok => { if (ok && all && mode === 'explore') ask(); });
    }
    function ask() { mode = 'ask'; ctx.say('四層都認識了！考考你：我們住在哪一層？點點看！', { mood: 'wow' }); }
    function answer(L) {
      if (L.id === 'crust') { face.setMood('happy'); ctx.success('我們住在最外面、薄薄的地殼上'); }
      else ctx.fail(`${L.name}在地球裡面，太熱了，不能住人`, '我們住在最外面、薄薄的地殼上', { keep: true });
    }
    const layerAt = p => { const d = dist(p.x, p.y, cx, cy); return d > R + 26 ? null : LAYERS.find(L => d >= (L.id === 'crust' ? 140 : L.r0)) || LAYERS[3]; };
    // 點切面
    const hit = S('rect', { x: cx - R - 30, y: cy - R - 30, width: 2 * R + 60, height: 2 * R + 60, fill: 'transparent' }, g);
    ctx.tap(hit, p => {
      if (mode === 'cut') return;
      if (p.x < cx - 4) { if (dist(p.x, p.y, cx, cy) < R) { Sfx.boing(); ctx.toast('這邊是地球的外面，點切開的那一邊！'); } return; }
      const L = layerAt(p); if (!L) return;
      if (mode === 'ask') answer(L); else hear(L);
    });
    // 用手指劃過地球
    const swipeArea = S('rect', { width: 800, height: 500, fill: 'transparent' }, g);
    let sp = null;
    ctx.drag(swipeArea, {
      start(p) { sp = p; },
      move(p) { if (sp) knife.setAttribute('d', `M${sp.x} ${sp.y} L${p.x} ${p.y}`); },
      end(p) {
        knife.setAttribute('d', '');
        if (!sp) return;
        const len = dist(sp.x, sp.y, p.x, p.y), near = dist((sp.x + p.x) / 2, (sp.y + p.y) / 2, cx, cy) < R + 40;
        sp = null;
        if (len > 70 && near) cut(); else { Sfx.nope(); ctx.toast('用手指劃過地球，把它切開！'); }
      },
    });
    ctx.controls([]);
    ctx.say('用手指劃過地球，把它切開，看看裡面有什麼！');
    ctx.hint(() => {
      if (mode === 'cut') { ctx.swipe(cx, cy - 170, cx, cy + 170); ctx.say('用手指從地球的上面，劃到下面，把它切開！'); }
      else if (mode === 'explore') { const L = LAYERS.find(l => !l.heard) || LAYERS[0]; ctx.point(cx + (L.r0 + L.r) / 2, cy); ctx.say('點點看這一層，聽聽它的名字！'); }
      else { ctx.point(cx + 170, cy); ctx.say('我們住在最外面、薄薄的那一層。點點看！'); }
    });
    ctx.auto = () => { cut(); LAYERS.forEach(L => hear(L, true)); answer(LAYERS[0]); };
    ctx.autoFail = () => { cut(); LAYERS.forEach(L => hear(L, true)); answer(LAYERS[3]); };
  },
  quiz: { q: '地球最裡面的內核，是什麼樣子？', options: [{ t: '又熱又硬的大鐵球', i: 'ironball', ok: true }, { t: '一大池水', i: 'drop' }, { t: '空空的大洞', i: 'hole' }] },
  explain: '地球像一顆水煮蛋，有好幾層。最外面是薄薄的地殼，我們就住在上面。下面是厚厚的地函，再裡面是外核和內核。內核是一顆又熱又硬的大鐵球！',
  keys: ['地殼', '地函', '外核', '內核'],
  fact: '地球正中心的溫度，跟太陽的表面差不多熱！', factKey: '跟太陽一樣熱',
  anim(g, a) {
    const cx = 150, cy = 122, L = [[100, '#b98a5a', '地殼'], [84, '#f08a3c', '地函'], [56, '#ffc23f', '外核'], [28, '#fff3a6', '內核']];
    const els = L.map(([r, f, n], i) => { const c = S('circle', { cx, cy, r, fill: f, stroke: OL, 'stroke-width': 2.5 }, g); const t = aText(g, 320, 50 + i * 48, n, { size: 22 }); const l = S('path', { d: `M${cx + (r + (L[i + 1] ? L[i + 1][0] : 0)) / 2} ${cy} L288 ${44 + i * 48}`, stroke: OL, 'stroke-width': 2, 'stroke-dasharray': '4 5' }, g); return { c, t, l }; });
    Art.face(g, cx, cy + 2, .55, 'happy');
    a.loop((dt, t) => { const k = Math.floor(t / 1.1) % 5; els.forEach((e, i) => { const on = i === k; e.c.setAttribute('stroke-width', on ? 6 : 2.5); e.t.setAttribute('font-size', on ? 28 : 22); e.t.setAttribute('fill', on ? '#e8590c' : '#4a3320'); }); });
  },
});

/* ================= 2. 板塊拼圖 ================= */
defineExhibit({
  id: 'plates', zone: 'earth', title: '板塊拼圖', icon: 'puzzle',
  goal: '地球的殼裂成好幾塊，把它們拼回去！',
  recap: '地球的殼裂成一塊一塊的板塊，會慢慢地動。',
  build(ctx) {
    const g = ctx.g, cx = 275, cy = 255, R = 182;
    S('rect', { width: 800, height: 500, fill: '#24346e' }, g);
    for (let i = 0; i < 40; i++) S('circle', { cx: rand(0, 800), cy: rand(0, 500), r: rand(1, 3), fill: '#fff', opacity: rand(.4, 1) }, g);
    S('rect', { x: 500, y: 20, width: 285, height: 460, rx: 26, fill: '#fff', opacity: .14 }, g);
    S('circle', { cx, cy, r: R + 6, fill: '#4a5fa8', stroke: OL, 'stroke-width': 4 }, g);
    const rad = d => d * Math.PI / 180, P = (r, d) => [cx + Math.cos(rad(d)) * r, cy + Math.sin(rad(d)) * r];
    const ANG = [-82, -8, 58, 132, 204, 278], COL = ['#ffd27a', '#9ee0a0', '#8fd0ff', '#ffb0b0', '#c9b3ff'];
    const TRAY = shuffle([[572, 110], [712, 110], [572, 250], [712, 250], [642, 390]]);
    const edge = d => [P(62, d + 16), P(128, d - 9), P(R, d)];
    const slots = S('g', {}, g), top = S('g', {}, g);
    const pieces = COL.map((col, i) => {
      const a0 = ANG[i], a1 = ANG[i + 1], e0 = edge(a0), e1 = edge(a1), f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
      const d = `M${cx} ${cy} L${f(e0[0])} L${f(e0[1])} L${f(e0[2])} A${R} ${R} 0 0 1 ${f(e1[2])} L${f(e1[1])} L${f(e1[0])} Z`;
      const mid = (a0 + a1) / 2, c = P(108, mid);
      S('path', { d, fill: col, opacity: .22, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '8 8', 'stroke-linejoin': 'round' }, slots);
      const pg = S('g', {}, top);
      S('path', { d, fill: col, stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, pg);
      const lc = P(118, mid + 4);
      S('ellipse', { cx: lc[0], cy: lc[1], rx: 40, ry: 24, fill: '#8fd65e', stroke: '#5fae3a', 'stroke-width': 3, transform: `rotate(${mid + 90} ${lc[0]} ${lc[1]})` }, pg);
      const fc = P(70, mid);
      const face = Art.face(pg, fc[0], fc[1], .8, 'sleep');
      const pc = { i, pg, c, face, placed: false, home: TRAY[i], pos: null };
      pc.set = (x, y, s) => { pc.pos = [x, y, s]; pg.setAttribute('transform', `translate(${x} ${y}) scale(${s}) translate(${-c[0]} ${-c[1]})`); };
      pc.set(pc.home[0], pc.home[1], .42);
      ctx.drag(pg, {
        can: () => !pc.placed,
        start(p) { top.appendChild(pg); Sfx.pick(); pc.set(p.x, p.y, .8); },
        move(p) { pc.set(p.x, p.y, .8); },
        end(p) {
          const near = pieces.map(q => ({ q, d: dist(p.x, p.y, q.c[0], q.c[1]) })).sort((x, y) => x.d - y.d)[0];
          if (near.d < 105 && near.q === pc) place(pc);
          else { back(pc); if (near.d < 105 && !near.q.placed) ctx.miss('形狀不一樣喔！再找找看！', { max: 3, failText: '放錯三次了', why: '每一塊板塊的形狀都不一樣，要放到一樣形狀、一樣顏色的格子裡', keep: true }); }
        },
      });
      return pc;
    });
    function back(pc) { const [x0, y0, s0] = pc.pos; Sfx.drop(); ctx.tween(260, k => pc.set(lerp(x0, pc.home[0], k), lerp(y0, pc.home[1], k), lerp(s0, .42, k)), Ease.out); }
    function place(pc) {
      if (pc.placed) return;
      pc.placed = true; pc.pg.style.cursor = 'default'; Sfx.snap(); pc.face.setMood('happy');
      const [x0, y0, s0] = pc.pos;
      ctx.tween(220, k => pc.set(lerp(x0, pc.c[0], k), lerp(y0, pc.c[1], k), lerp(s0, 1, k)), Ease.out);
      const n = pieces.filter(q => q.placed).length;
      if (n === pieces.length) finish(); else ctx.say(`拼好 ${n} 塊了！還有 ${pieces.length - n} 塊！`, { mood: 'happy', speak: n === 1 || n === 3 });
    }
    async function finish() {
      ctx.lock(true);
      await ctx.wait(350);
      ctx.say('拼好了！這些一塊一塊的殼，叫做板塊。它們會慢慢地動喔！', { mood: 'happy' });
      // 板塊輕輕地互相擠來擠去
      ctx.loop((dt, t) => { pieces.forEach(pc => { const a = rad((ANG[pc.i] + ANG[pc.i + 1]) / 2), w = Math.sin(t * 2.4 + pc.i * 1.3) * 5; pc.set(pc.c[0] + Math.cos(a) * w, pc.c[1] + Math.sin(a) * w, 1); }); });
      await ctx.wait(2300);
      ctx.success('地球的殼，是一塊一塊的板塊拼起來的');
    }
    ctx.controls([]);
    ctx.say('地球的殼裂成了五塊！把每一塊拖回一樣形狀的格子裡！');
    ctx.hint(() => {
      const pc = pieces.find(q => !q.placed); if (!pc) return;
      ctx.swipe(pc.home[0], pc.home[1], pc.c[0], pc.c[1]);
      ctx.say('把這一塊，拖到一樣顏色、一樣形狀的格子裡！');
    });
    ctx.auto = () => pieces.forEach(place);
    ctx.autoFail = () => { for (let i = 0; i < 3; i++) ctx.miss('形狀不一樣喔！再找找看！', { max: 3, failText: '放錯三次了', why: '每一塊板塊的形狀都不一樣，要放到一樣形狀、一樣顏色的格子裡', keep: true }); };
  },
  quiz: { q: '板塊移動的速度，跟什麼差不多？', options: [{ t: '跟指甲長長一樣慢', i: 'nail', ok: true }, { t: '跟汽車一樣快', i: 'car' }, { t: '跟火箭一樣快', i: 'rocket' }] },
  explain: '地球的殼不是一整片，它像敲破的蛋殼，裂成一塊一塊的，叫做板塊。板塊會慢慢地動，慢得跟指甲長長差不多。板塊和板塊擠來擠去，就會有地震。',
  keys: ['板塊', '慢慢地動', '擠來擠去'],
  fact: '地球上有十幾塊大大小小的板塊。', factKey: '十幾塊',
  anim(g, a) {
    S('ellipse', { cx: 200, cy: 124, rx: 96, ry: 106, fill: '#fff3d6', stroke: OL, 'stroke-width': 3 }, g);
    S('path', { d: 'M200 18 L186 60 L214 96 L190 136 L212 176 L198 230 M106 110 L150 124 L190 136 M294 96 L250 108 L214 96', stroke: OL, 'stroke-width': 3.5, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
    Art.face(g, 150, 170, .7, 'wow');
    const l = S('g', {}, g), r = S('g', {}, g);
    Art.arrow(l, 120, 76, 168, 76, '#ff6b4a', 7); Art.arrow(r, 284, 150, 236, 150, '#ff6b4a', 7);
    aText(g, 200, 26, '板塊', { size: 22, fill: '#e8590c' });
    a.loop((dt, t) => { const w = Math.sin(t * 2) * 8; l.setAttribute('transform', `translate(${w} 0)`); r.setAttribute('transform', `translate(${-w} 0)`); });
  },
});

/* ================= 3. 板塊推推樂 ================= */
defineExhibit({
  id: 'stickslip', zone: 'earth', title: '板塊推推樂', icon: 'push',
  goal: '推推看板塊，做出一個小地震！',
  recap: '板塊卡住，力量存夠了突然滑動，就是地震。',
  build(ctx) {
    const g = ctx.g;
    S('rect', { width: 800, height: 500, fill: '#bfe6ff' }, g);
    const FX = 400, T0 = 70, B0 = 430;
    let surface = null, strain = 0, off = 0, holding = false, over = false;
    const right = S('g', {}, g), left = S('g', {}, g), faultG = S('g', {}, g);
    // 右邊的板塊（不動）
    S('rect', { x: FX, y: T0, width: 330, height: B0 - T0, rx: 10, fill: '#d9a066', stroke: OL, 'stroke-width': 4 }, right);
    S('path', { d: `M${FX} 250 H730`, stroke: '#8a94a8', 'stroke-width': 30 }, right);
    S('path', { d: `M${FX} 250 H730`, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '16 14' }, right);
    Art.house(right, 600, 215, 70, 54); Art.tree(right, 680, 330, 1.2); Art.tree(right, 480, 160, 1);
    const rFace = Art.face(right, 560, 360, 1.3, 'smile');
    // 左邊的板塊（被推）
    const lBody = S('path', { fill: '#f0c27a', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, left);
    const lRoad = S('path', { stroke: '#8a94a8', 'stroke-width': 30, fill: 'none' }, left), lDash = S('path', { stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '16 14', fill: 'none' }, left);
    const lHouse = Art.house(left, 0, 0, 70, 54, { roof: '#5b8def' }), lTree = Art.tree(left, 0, 0, 1.2), lFaceG = S('g', {}, left), lFace = Art.face(lFaceG, 0, 0, 1.3, 'smile');
    const arrow = S('g', {}, g); Art.arrow(arrow, 235, 492, 235, 446, '#ff6b4a', 12);
    const en = gauge(g, 560, 22, 210, 30, '#ff6b4a', '力量');
    // 板塊上某個位置的位移：離斷層越遠，被推得越多（卡住的時候）
    const dy = x => -(off + strain * (1 - clamp((x - 70) / 320, 0, 1) ** 2) * 1.0);
    function draw() {
      const yl = dy(70), yr = dy(FX - 4);
      lBody.setAttribute('d', `M70 ${T0 + yl} L${FX - 4} ${T0 + yr} L${FX - 4} ${B0 + yr} L70 ${B0 + yl} Z`);
      let d = ''; for (let i = 0; i <= 10; i++) { const x = 70 + (FX - 74) * i / 10; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (250 + dy(x)).toFixed(1); }
      lRoad.setAttribute('d', d); lDash.setAttribute('d', d);
      lHouse.setAttribute('transform', `translate(190 ${215 + dy(190)})`); lTree.setAttribute('transform', `translate(120 ${370 + dy(120)}) scale(1.2)`);
      lFaceG.setAttribute('transform', `translate(260 ${350 + dy(260)})`);
      arrow.setAttribute('transform', `translate(0 ${holding ? -8 : 0})`); arrow.setAttribute('opacity', surface ? 1 : .3);
      en.set(strain / 60);
    }
    function drawFault() {
      faultG.innerHTML = '';
      if (surface === 'ice') S('rect', { x: FX - 9, y: T0 - 6, width: 18, height: B0 - T0 + 12, rx: 9, fill: '#dff4ff', stroke: '#8fd0ff', 'stroke-width': 3 }, faultG);
      else { let d = `M${FX} ${T0 - 6}`; for (let y = T0; y <= B0; y += 18) d += ` L${FX + ((y - T0) / 18 % 2 ? 9 : -9)} ${y}`; S('path', { d, stroke: OL, 'stroke-width': 7, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, faultG); }
    }
    function choose(id) { if (over || strain > 0 || off > 0) return; surface = id; drawFault(); ctx.select(id, ['stone', 'ice']); ctx.enable('push', true); draw(); ctx.say(id === 'stone' ? '粗粗的石頭！按住「用力推」，不要放開！' : '滑滑的冰！按住「用力推」，看看會怎樣！'); }
    async function snap() {
      over = true; holding = false; ctx.lock(true);
      Sfx.crack(); lFace.setMood('wow'); rFace.setMood('wow'); ctx.quake(1);
      const s0 = strain, o0 = off;
      await ctx.tween(260, k => { strain = s0 * (1 - k); off = o0 + s0 * k; draw(); }, Ease.out);
      ctx.say('啪！卡住的板塊突然滑動，地震了！', { mood: 'wow' });
      await ctx.wait(1900); ctx.quake(0); lFace.setMood('dizzy'); rFace.setMood('dizzy');
      ctx.success('板塊卡住、存滿力量，突然一滑，就地震了');
    }
    function slipAway() {
      over = true; holding = false;
      ctx.fail('板塊滑過去了，可是沒有地震', '滑滑的不會卡住，存不到力量。要選粗粗的石頭，板塊才會卡住');
    }
    ctx.controls([
      { id: 'stone', label: '粗粗的石頭', ico: 'stone', fn: () => choose('stone') },
      { id: 'ice', label: '滑滑的冰', ico: 'ice', fn: () => choose('ice') },
      { id: 'push', label: '按住，用力推！', ico: 'push', cls: 'go', fn: () => { } },
    ]);
    ctx.enable('push', false);
    ctx.hold('push', () => { if (!over && surface) { holding = true; Sfx.pick(); ctx.enable('stone', false); ctx.enable('ice', false); } }, () => { holding = false; if (!over && surface === 'stone' && strain > 0 && strain < 60) ctx.say('力量還沒存滿！再按住，繼續推！'); });
    ctx.loop(dt => {
      if (over) return false;
      if (holding && surface === 'stone') { strain = Math.min(60, strain + dt * 27); lFace.setMood(strain > 30 ? 'brave' : 'smile'); if (Math.random() < .08) Sfx.tone(70 + strain, .08, 'sawtooth', .04); if (strain >= 60) snap(); }
      if (holding && surface === 'ice') { off = Math.min(110, off + dt * 70); if (off >= 110) slipAway(); }
      draw();
    });
    drawFault(); faultG.innerHTML = ''; draw();
    label(g, 235, 54, '板塊', { size: 26 }); label(g, 565, 54, '板塊', { size: 26 });
    ctx.say('兩塊板塊的中間，要放粗粗的石頭，還是滑滑的冰？選一個，再用力推！');
    ctx.hint(() => {
      if (!surface || surface === 'ice' && strain === 0 && off === 0) { ctx.pointBtn('stone'); ctx.say('選粗粗的石頭，板塊才會卡住！'); }
      else { ctx.pointBtn('push'); ctx.say('按住「用力推」不要放開，把力量存滿！'); }
    });
    ctx.auto = () => { choose('stone'); holding = true; };
    ctx.autoFail = () => { choose('ice'); holding = true; };
  },
  quiz: { q: '地震是怎麼來的？', options: [{ t: '板塊卡住，又突然滑動', i: 'push', ok: true }, { t: '地牛在翻身', i: 'ox' }, { t: '風吹得太大', i: 'wind' }] },
  explain: '板塊一直互相推，可是邊邊粗粗的，卡住了動不了。力量越存越多，最後啪的一聲，突然滑動，地面就搖起來，這就是地震。古時候的人以為是地牛在翻身，其實是板塊在動喔！',
  keys: ['卡住', '力量', '突然滑動', '地震'],
  fact: '板塊卡住的那條裂縫，叫做斷層。', factKey: '斷層',
  anim(g, a) {
    const L = S('g', {}, g), R = S('g', {}, g);
    S('rect', { x: 40, y: 70, width: 160, height: 110, rx: 8, fill: '#f0c27a', stroke: OL, 'stroke-width': 3 }, L); const lf = Art.face(L, 120, 125, .9, 'brave');
    S('rect', { x: 200, y: 70, width: 160, height: 110, rx: 8, fill: '#d9a066', stroke: OL, 'stroke-width': 3 }, R); Art.face(R, 280, 125, .9, 'smile');
    const ar = Art.arrow(g, 20, 210, 20, 170, '#ff6b4a', 8), rings = Art.rings(g, 200, 125, '#ff6b4a'), tx = aText(g, 200, 40, '卡住…', { size: 24, fill: '#e8590c' });
    a.loop((dt, t) => {
      const c = t % 3.6, stuck = c < 2.2;
      const y = stuck ? -c * 5 + Math.sin(t * 40) * (c > 1.4 ? 1.5 : 0) : -44 + Math.sin(t * 50) * Math.max(0, 3 - (c - 2.2) * 3);
      L.setAttribute('transform', `translate(0 ${stuck ? y * 0.3 : y})`); ar.setAttribute('transform', `translate(60 ${stuck ? -c * 3 : 0})`);
      tx.textContent = stuck ? (c > 1.2 ? '力量越來越多…' : '卡住…') : '啪！地震！'; lf.setMood(stuck ? 'brave' : 'wow');
      if (stuck) rings.update(0, 0); else rings.update(c - 2.2, 150); rings.setAttribute('opacity', stuck ? 0 : 1);
    });
  },
});

/* ================= 4. 臺灣擠擠樂 ================= */
defineExhibit({
  id: 'taiwan', zone: 'earth', title: '臺灣擠擠樂', icon: 'mountain',
  goal: '推推板塊，把臺灣的高山擠出來！',
  recap: '臺灣在兩塊板塊中間，被擠成高山，所以常常地震。',
  build(ctx) {
    const g = ctx.g, SEA = 310;
    S('rect', { width: 800, height: 500, fill: '#cdeeff' }, g);
    Art.cloud(g, 80, 60, 1); Art.cloud(g, 600, 44, .8);
    S('rect', { x: 0, y: SEA, width: 800, height: 190, fill: '#6fc3f7' }, g);
    S('path', { d: `M0 ${SEA} q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`, stroke: '#fff', 'stroke-width': 4, fill: 'none', opacity: .8 }, g);
    // 目標：玉山的高度
    const TOP = 96;
    S('path', { d: `M250 ${TOP} H560`, stroke: '#ff6b4a', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, g);
    pill(g, 650, TOP, '玉山這麼高！', { size: 22, fill: '#fff3a6', w: 170 });
    const mtn = S('path', { fill: '#7cc95a', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g), snow = S('path', { fill: '#fff', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    const mFaceG = S('g', {}, g), mFace = Art.face(mFaceG, 0, 0, 1.1, 'sleep');
    const tw = label(g, 400, 0, '臺灣', { size: 28 });
    // 左：歐亞板塊；右：菲律賓海板塊（可以拖）
    const leftP = S('g', {}, g);
    S('path', { d: `M-20 ${SEA - 14} H300 Q340 ${SEA - 10} 350 ${SEA + 30} L330 500 H-20Z`, fill: '#e3b77a', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, leftP);
    S('path', { d: `M-20 ${SEA - 14} H300 Q330 ${SEA - 12} 342 ${SEA + 8} H-20Z`, fill: '#8fd65e', stroke: '#5fae3a', 'stroke-width': 3 }, leftP);
    Art.face(leftP, 150, 400, 1.3, 'smile'); label(leftP, 150, 468, '歐亞板塊', { size: 26 });
    const rightP = S('g', {}, g);
    S('path', { d: `M470 ${SEA + 44} Q480 ${SEA + 22} 520 ${SEA + 20} H900 V500 H490Z`, fill: '#9aa7c7', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, rightP);
    const rFace = Art.face(rightP, 650, 405, 1.3, 'smile'); label(rightP, 650, 468, '菲律賓海板塊', { size: 26 });
    const grip = S('g', {}, rightP); Art.arrow(grip, 620, 368, 540, 368, '#ff6b4a', 10);
    S('rect', { x: 470, y: SEA + 10, width: 430, height: 200, fill: 'transparent' }, rightP);
    let dx = 0, over = false, stage = 0;
    function draw() {
      const p = clamp(-dx / 150, 0, 1), h = 26 + (SEA - TOP - 26) * p, x0 = 318, x1 = 486 + dx, mx = (x0 + x1) / 2 - 6, py = SEA - h;
      mtn.setAttribute('d', `M${x0} ${SEA + 30} Q${mx - 44} ${SEA - h * 0.45} ${mx - 16} ${py + 16} Q${mx} ${py - 6} ${mx + 16} ${py + 16} Q${mx + 44} ${SEA - h * 0.45} ${x1} ${SEA + 44} Z`);
      snow.setAttribute('d', p > .75 ? `M${mx - 16} ${py + 16} Q${mx} ${py - 6} ${mx + 16} ${py + 16} L${mx + 6} ${py + 24} L${mx} ${py + 16} L${mx - 7} ${py + 25}Z` : '');
      mFaceG.setAttribute('transform', `translate(${mx} ${SEA - h * 0.3})`); mFaceG.setAttribute('opacity', p > .12 ? 1 : 0);
      tw.setAttribute('x', mx); tw.setAttribute('y', Math.max(40, py - 22));
      rightP.setAttribute('transform', `translate(${dx} 0)`); grip.setAttribute('opacity', over ? 0 : 1);
      return p;
    }
    function setDx(v) {
      if (over) return;
      dx = clamp(v, -150, 90);
      const p = draw();
      if (p >= .34 && stage < 1) { stage = 1; bump('擠一下，山就長高一點！還會地震喔！'); }
      if (p >= .68 && stage < 2) { stage = 2; bump('越來越高了！繼續推！'); }
      if (p >= 1) { over = true; ctx.lock(true); Sfx.success(); mFace.setMood('happy'); draw(); ctx.quake(.7); ctx.wait(900).then(() => { ctx.quake(0); ctx.success('兩塊板塊擠在一起，把臺灣擠成高高的山'); }); }
      if (dx >= 90) { over = true; ctx.fail('板塊分開了，山擠不出來', '要把右邊的板塊，往左邊的臺灣推過去'); }
    }
    function bump(text) { Sfx.thud(); mFace.setMood('wow'); ctx.quake(.5); ctx.wait(450).then(() => { if (!over) ctx.quake(0); }); ctx.say(text, { mood: 'wow' }); }
    let d0 = 0;
    ctx.drag(rightP, { can: () => !over, start() { d0 = dx; rFace.setMood('brave'); }, move(p, p0) { setDx(d0 + (p.x - p0.x)); }, end() { if (!over) rFace.setMood('smile'); } });
    ctx.controls([]);
    draw();
    ctx.say('臺灣在兩塊板塊的中間。把右邊的菲律賓海板塊，往左邊推推看！');
    ctx.hint(() => { ctx.swipe(640 + dx, 380, 500 + dx, 380); ctx.say('按住右邊灰色的板塊，往左邊一直推，推到山跟紅線一樣高！'); });
    ctx.auto = () => setDx(-150);
    ctx.autoFail = () => setDx(90);
  },
  quiz: { q: '臺灣為什麼常常有地震？', options: [{ t: '在兩塊板塊擠來擠去的地方', i: 'mountain', ok: true }, { t: '因為常常下雨', i: 'rain' }, { t: '因為住了很多人', i: 'people' }] },
  explain: '臺灣剛好在兩塊板塊的中間。菲律賓海板塊一直往歐亞板塊擠過來，把臺灣擠得高高的，變成高山。兩塊板塊擠來擠去，所以臺灣常常有地震。',
  keys: ['兩塊板塊', ['擠', '擠'], '高山', '常常有地震'],
  fact: '菲律賓海板塊每年往臺灣擠大約七、八公分，臺灣的山到現在還在慢慢長高！', factKey: '每年七、八公分',
  anim(g, a) {
    S('rect', { x: 0, y: 150, width: 400, height: 90, fill: '#6fc3f7' }, g);
    const m = S('path', { fill: '#7cc95a', stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g), f = Art.face(g, 196, 0, .7, 'happy');
    S('path', { d: 'M0 150 H150 Q170 154 172 176 L160 240 H0Z', fill: '#e3b77a', stroke: OL, 'stroke-width': 3 }, g);
    const r = S('g', {}, g); S('path', { d: 'M232 190 Q240 172 262 170 H460 V240 H240Z', fill: '#9aa7c7', stroke: OL, 'stroke-width': 3 }, r); Art.arrow(r, 330, 205, 280, 205, '#ff6b4a', 8);
    aText(g, 80, 212, '歐亞板塊', { size: 15 }); const rt = aText(r, 372, 228, '菲律賓海板塊', { size: 15 });
    a.loop((dt, t) => { const p = (Math.sin(t * 1.4 - 1.5) + 1) / 2, h = 24 + 96 * p, x1 = 242 - 30 * p, mx = (160 + x1) / 2; m.setAttribute('d', `M160 170 Q${mx - 24} ${150 - h * .5} ${mx} ${150 - h} Q${mx + 24} ${150 - h * .5} ${x1} 180Z`); f.setAttribute('transform', `translate(${mx} ${150 - h * .35}) scale(.7)`); r.setAttribute('transform', `translate(${-30 * p} 0)`); });
  },
});
