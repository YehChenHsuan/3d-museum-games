/* 互動繪本館 — 畫圖工具箱：所有角色和場景都是程式畫的 SVG，沒有用任何圖檔 */
(function (G) {
'use strict';
const HB = G.HB = G.HB || {};
let uid = 0, defs = [], seed = 1;
const A = HB.A = {};
const f1 = v => Math.round(v * 10) / 10;

/* ---------- 亂數（固定種子，每次畫出來都一樣） ---------- */
A.seed = s => { seed = s || 1; };
const R = A.R = (a = 1, b) => { seed = (seed * 16807 + 11) % 2147483647; const t = seed / 2147483647; return b === undefined ? t * a : a + t * (b - a); };
const pick = A.pick = arr => arr[Math.floor(R() * arr.length) % arr.length];

/* ---------- 顏色 ---------- */
const hex = c => { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); };
const mix = A.mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
A.shadeTo = '#2c1c52'; A.liteTo = '#fff6dc';
const dk = A.dk = (c, t) => mix(c, A.shadeTo, t), lt = A.lt = (c, t) => mix(c, A.liteTo, t);

/* ---------- 漸層、裁切、濾鏡 ---------- */
const stops = s => s.map((x, i) => Array.isArray(x) ? `<stop offset="${x[0]}" stop-color="${x[1]}"${x[2] !== undefined ? ` stop-opacity="${x[2]}"` : ''}/>` : `<stop offset="${f1(100 * i / (s.length - 1))}%" stop-color="${x}"/>`).join('');
const id = A.id = p => (p || 'x') + (++uid).toString(36);
const def = A.def = s => { defs.push(s); };
const lg = A.lg = (s, x1 = 0, y1 = 0, x2 = 0, y2 = 1, u) => { const i = id('l'); def(`<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${u ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops(s)}</linearGradient>`); return `url(#${i})`; };
const rg = A.rg = (s, cx = .5, cy = .5, r = .5, u) => { const i = id('r'); def(`<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}"${u ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops(s)}</radialGradient>`); return `url(#${i})`; };
const clip = A.clip = s => { const i = id('c'); def(`<clipPath id="${i}">${s}</clipPath>`); return `clip-path="url(#${i})"`; };
const blur = A.blur = n => { const i = id('b'); def(`<filter id="${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n}"/></filter>`); return `filter="url(#${i})"`; };
/* 把一段畫圖程式包起來，連同它用到的漸層一起輸出 */
A.wrap = fn => { const keep = defs; defs = []; const body = typeof fn === 'function' ? fn() : fn; const d = defs.join(''); defs = keep; return (d ? `<defs>${d}</defs>` : '') + body; };

/* ---------- 基本形狀 ---------- */
const at = o => { let s = ''; for (const k in o) if (o[k] !== undefined && o[k] !== null) s += ` ${k}="${typeof o[k] === 'number' ? f1(o[k] * 100) / 100 : o[k]}"`; return s; };
A.P = (d, fill, o) => `<path d="${d}" fill="${fill || 'none'}"${at(o)}/>`;
A.L = (d, stroke, w, o) => `<path d="${d}" fill="none"${at(Object.assign({ stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, o))}/>`;
A.C = (x, y, r, fill, o) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}"${at(o)}/>`;
A.E = (x, y, rx, ry, fill, o) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}"${at(o)}/>`;
A.B = (x, y, w, h, r, fill, o) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}"${at(o)}/>`;
A.G = (t, ...s) => `<g${typeof t === 'string' ? (t ? ` transform="${t}"` : '') : at(t)}>${s.flat(9).join('')}</g>`;
const { P, L, C, E, B, G: g } = A;
const ell = (cx, cy, rx, ry) => `M${f1(cx - rx)},${f1(cy)}a${f1(rx)},${f1(ry)} 0 1,0 ${f1(rx * 2)},0a${f1(rx)},${f1(ry)} 0 1,0 ${f1(-rx * 2)},0Z`;
A.ell = ell;
const rrect = A.rrect = (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}Z`;

/* 立體感的核心：一個形狀 → 漸層＋右下暗部＋左上亮邊 */
A.vol = (c, k = 1) => rg([[0, lt(c, .42 * k)], [.45, c], [1, dk(c, .3 * k)]], .36, .26, .86);
/* 畫風：'' 是立體卡通；'paper' 是一層一層的剪紙 */
A.mode = '';
const hatch = () => { const i = id('p'), keep = seed; seed = 97; let q = ''; for (let k = 0; k < 22; k++) { const y = k * 7 + R(-2, 2), x = R(-40, 60), l = R(60, 190); q += `<path d="M${f1(x)},${f1(y)}q${f1(l * .5)},${f1(R(-5, 5))} ${f1(l)},${f1(R(-3, 3))}" fill="none" stroke="#fff" stroke-width="${f1(R(1, 3.6))}" stroke-linecap="round" opacity="${f1(R(.2, .62) * 10) / 10}"/>`; } seed = keep; def(`<pattern id="${i}" width="200" height="154" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)">${q}</pattern>`); return `url(#${i})`; };
A.solid = (d, c, o = {}) => {
  if (A.mode === 'crayon') { const s = Math.max(.4, o.s || 1), ln = dk(c, .42); return `<g>${P(d, o.flat || c)}${P(d, hatch())}${o.inner || o.over ? `<g ${clip(P(d))}>${o.inner || ''}${o.over || ''}</g>` : ''}${L(d, ln, 6.5 * s + 1.5, { opacity: .85 })}${L(d, ln, 3 * s + .6, { opacity: .5, transform: `translate(${f1(3 * s)},${f1(-2.4 * s)})` })}</g>`; }
  if (A.mode === 'paper') { const s = Math.max(.35, o.s || 1); return `<g>${P(d, '#2c1c52', { opacity: .1, transform: `translate(${f1(7 * s)},${f1(12 * s)})` })}${P(d, '#2c1c52', { opacity: .16, transform: `translate(${f1(3 * s)},${f1(6 * s)})` })}${P(d, o.flat || c)}${o.inner || o.over ? `<g ${clip(P(d))}>${o.inner || ''}${o.over || ''}</g>` : ''}${L(d, lt(c, .5), 2.6, { opacity: .55 })}</g>`; }
  const k = o.k === undefined ? 1 : o.k, s = o.s || 1, inner = o.inner || '';
  const cl = clip(P(d));
  const sh = dk(c, .62), li = lt(c, .8);
  return `<g>${P(d, o.fill || A.vol(c, k))}<g ${cl}>${inner}` +
    g(`translate(${-9 * s},${-11 * s})`, [50, 40, 31, 23, 15, 8].map(w => L(d, sh, w * s, { opacity: .042 * k }))) +
    (o.rim === 0 ? '' : g(`translate(${6 * s},${8 * s})`, [22, 16, 11, 6].map(w => L(d, li, w * s, { opacity: .07 * k })))) +
    (o.over || '') + `</g></g>`;
};
A.ball = (x, y, r, c, o) => A.solid(ell(x, y, r, r), c, Object.assign({ s: Math.min(1, r / 70) }, o));
A.oval = (x, y, rx, ry, c, o) => A.solid(ell(x, y, rx, ry), c, Object.assign({ s: Math.min(1, Math.min(rx, ry) / 70) }, o));
A.box = (x, y, w, h, r, c, o) => A.solid(rrect(x, y, w, h, r), c, Object.assign({ s: Math.min(1, Math.min(w, h) / 160) }, o));
/* 手腳：一條胖胖的彎線，加亮面和暗面 */
A.limb = (x1, y1, cx, cy, x2, y2, w, c) => { const d = `M${f1(x1)},${f1(y1)}Q${f1(cx)},${f1(cy)} ${f1(x2)},${f1(y2)}`; if (A.mode === 'crayon') return L(d, dk(c, .42), w + 8) + L(d, c, w - 1) + L(d, '#fff', w * .5, { opacity: .3, 'stroke-dasharray': '4 9', 'stroke-linecap': 'butt' }); if (A.mode === 'paper') return L(d, '#2c1c52', w, { opacity: .16, transform: 'translate(3,6)' }) + L(d, c, w); return L(d, dk(c, .26), w) + L(d, c, w * .82, { transform: `translate(${-w * .05},${-w * .06})` }) + L(d, lt(c, .3), w * .34, { transform: `translate(${-w * .17},${-w * .2})`, opacity: .55 }); };
A.shadow = (x, y, rx, ry, o = .28, c = '#1d1440') => A.mode === 'crayon' ? L(`M${f1(x - rx * .8)},${f1(y)}q${f1(rx * .4)},${f1(ry * .5)} ${f1(rx * .8)},0t${f1(rx * .8)},0M${f1(x - rx * .6)},${f1(y + ry * .5)}q${f1(rx * .3)},${f1(ry * .4)} ${f1(rx * .6)},0t${f1(rx * .6)},0`, '#8a86a8', 6, { opacity: o * 1.2 }) : E(x, y, rx, ry, rg([[0, c, o], [.55, c, o * .6], [1, c, 0]]));
A.glow = (x, y, r, c, o = .8) => A.mode ? C(x, y, r * .62, c, { opacity: o * .16 }) + C(x, y, r * .46, c, { opacity: o * .2 }) + C(x, y, r * .32, c, { opacity: o * .26 }) : C(x, y, r, rg([[0, c, o], [.35, c, o * .45], [1, c, 0]]));

/* ---------- 眼睛、嘴巴 ---------- */
A.eye = (x, y, rx, ry, m, look = [0, 0], col = '#3a2116') => {
  const ink = '#2a1710';
  const lk = [look[0] * rx * .22, look[1] * ry * .2];
  if (m === 'happy') return L(`M${x - rx},${y + ry * .3}Q${x},${y - ry * .95} ${x + rx},${y + ry * .3}`, ink, rx * .46);
  if (m === 'closed') return L(`M${x - rx},${y}Q${x},${y + ry * .75} ${x + rx},${y}`, ink, rx * .4);
  if (A.mode) { const k = m === 'wow' ? 1.25 : 1; return `<g class="blink">${m === 'wow' ? E(x, y, rx * 1.35, ry * 1.25, '#fff') : ''}${E(x + lk[0], y + lk[1], rx * .72 * k, ry * .78 * k, ink)}${C(x + lk[0] - rx * .2, y + lk[1] - ry * .28, rx * .24, '#fff')}</g>`; }
  const R2 = m === 'wow' ? 1.18 : 1, ax = rx * R2, ay = ry * R2;
  const iris = rg([[0, mix(col, '#ffb366', .55)], [.5, col], [1, ink]], .5, .85, .75);
  let s = E(x, y, ax * 1.22, ay * 1.16, '#fff') + E(x, y + ay * .1, ax * 1.22, ay * 1.06, '#d9d3ea', { opacity: .35 });
  s = s + E(x + lk[0], y + lk[1] + 1, ax * (m === 'wow' ? .74 : .98), ay * (m === 'wow' ? .74 : .98), iris) +
    C(x + lk[0] - ax * .3, y + lk[1] - ay * .36, ax * .34, '#fff') + C(x + lk[0] + ax * .32, y + lk[1] + ay * .34, ax * .16, '#fff', { opacity: .85 });
  s = `<g class="blink">${s}${L(`M${x - ax * 1.13},${y - ay * .46}C${x - ax * .8},${y - ay * 1.3} ${x + ax * .8},${y - ay * 1.3} ${x + ax * 1.13},${y - ay * .46}`, ink, rx * .2)}</g>`;
  return s;
};
A.lid = (x, y, rx, ry, c, t) => { const yy = y - ry * 1.2 + ry * 2.4 * t, d = `M${x - rx * 1.5},${y - ry * 1.5}h${rx * 3}V${yy}Q${x},${yy + ry * .3} ${x - rx * 1.5},${yy}Z`; return `<g ${clip(E(x, y, rx * 1.3, ry * 1.24, '#000'))}>${P(d, c)}</g>` + L(`M${x - rx * 1.2},${yy + ry * .04}Q${x},${yy + ry * .34} ${x + rx * 1.2},${yy + ry * .04}`, '#2a1710', rx * .22); };
/* 毛茸茸的短線，全部併成一條路徑 */
A.fur = (cx, cy, rx, ry, c, n, len, o = .3, sd = 7) => { if (A.mode) return ''; const keep = seed; seed = sd; let d = ''; for (let i = 0; i < n; i++) { const a = R(6.283), q = Math.sqrt(R(.1, 1)), x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q, l = len * R(.6, 1.2), dx = Math.cos(a) * .55, dy = .8 + Math.sin(a) * .35; d += `M${f1(x)},${f1(y)}q${f1(dx * l * .5 + 2)},${f1(dy * l * .4)} ${f1(dx * l)},${f1(dy * l)}`; } seed = keep; return L(d, c, 2.6, { opacity: o }); };
A.mouth = (x, y, w, m) => `<g class="mouth">${mouth(x, y, w, m)}</g>`;
const mouth = (x, y, w, m) => {
  const ink = '#4a1f1c', li = w * .13;
  if (m === 'cat') return L(`M${x - w * .5},${y}Q${x - w * .25},${y + w * .34} ${x},${y}Q${x + w * .25},${y + w * .34} ${x + w * .5},${y}`, ink, li);
  if (m === 'smile') return L(`M${x - w * .5},${y}Q${x},${y + w * .5} ${x + w * .5},${y}`, ink, li);
  if (m === 'sad') return L(`M${x - w * .4},${y + w * .22}Q${x},${y - w * .12} ${x + w * .4},${y + w * .22}`, ink, li);
  if (m === 'flat') return L(`M${x - w * .34},${y + 4}H${x + w * .34}`, ink, li);
  if (m === 'wavy') return L(`M${x - w * .44},${y + 5}q${w * .15},${-w * .2} ${w * .3},0t${w * .3},0t${w * .3},0`, ink, li);
  if (m === 'o') return E(x, y + w * .16, w * .2, w * .26, ink) + E(x, y + w * .3, w * .13, w * .1, '#e8736f');
  if (m === 'yell') { const d = ell(x, y + w * .3, w * .4, w * .48); return P(d, ink) + `<g ${clip(P(d))}>${E(x, y + w * .72, w * .34, w * .3, '#e8736f')}</g>`; }
  const d = `M${x - w * .52},${y}Q${x},${y + w * .1} ${x + w * .52},${y}Q${x + w * .4},${y + w * .66} ${x},${y + w * .66}Q${x - w * .4},${y + w * .66} ${x - w * .52},${y}Z`;
  return P(d, ink) + `<g ${clip(P(d))}>${E(x, y + w * .66, w * .34, w * .27, '#ee7d78')}${B(x - w * .4, y - 4, w * .8, w * .14, 3, '#fff')}</g>`;
};

/* ---------- 動物角色 ----------
   腳底是 (0,0)，身高大約 400。kind 決定耳朵、口鼻、尾巴。 */
const KINDS = {
  cat: { ear: 'tri', muzzle: 1, tail: 'long' }, fox: { ear: 'trib', muzzle: 1, tail: 'fluff' }, bear: { ear: 'round', muzzle: 2, tail: 'nub' },
  mouse: { ear: 'big', muzzle: 1, tail: 'thin' }, rabbit: { ear: 'long', muzzle: 1, tail: 'puff' }, dog: { ear: 'flop', muzzle: 2, tail: 'up' },
  pig: { ear: 'pig', muzzle: 'snout', tail: 'curl' }, sheep: { ear: 'side', muzzle: 0, tail: 'puff' }, elephant: { ear: 'ele', muzzle: 'trunk', tail: 'thin' },
  hedgehog: { ear: 'round', muzzle: 1, tail: 0 }, badger: { ear: 'round', muzzle: 1, tail: 'nub' }, frog: { ear: 'frog', muzzle: 0, tail: 0 },
  owl: { ear: 'tuft', muzzle: 'beak', tail: 0 }, duck: { ear: 0, muzzle: 'bill', tail: 'duck' }, chick: { ear: 'chick', muzzle: 'beak', tail: 0 }, penguin: { ear: 0, muzzle: 'beak', tail: 0 },
  squirrel: { ear: 'trib', muzzle: 1, tail: 'squirrel' }, kid: { ear: 'kid', muzzle: 0, tail: 0 }, deer: { ear: 'side', muzzle: 2, tail: 'nub' }, raccoon: { ear: 'round', muzzle: 1, tail: 'ring' }
};
A.critter = (o = {}) => {
  const k = o.tail === 0 ? Object.assign({}, KINDS[o.kind || 'cat'], { tail: 0 }) : KINDS[o.kind || 'cat'], K = o.kind || 'cat', c = o.c || '#f2a45c', belly = o.belly || lt(c, .72), c2 = o.c2 || dk(c, .22);
  const look = o.look || [0, 0], fx = look[0] * 16, fy = look[1] * 9, hy = o.headY || 0, tilt = o.tilt || 0;
  const pink = '#f6a5a0', out = [];
  const sit = o.pose === 'sit', walk = o.pose === 'walk', H = -268 + hy;
  if (!o.noShadow) out.push(A.shadow(0, 2, 128, 24, .34));
  /* 尾巴 */
  const T = [];
  if (k.tail === 'long') T.push(A.limb(58, -48, 190, -30, 150, -170, 30, c), A.limb(156, -140, 158, -172, 146, -186, 28, c2));
  if (k.tail === 'thin') T.push(L('M60,-44C150,-20 150,-110 196,-96', dk(pink, .1), 12), L('M60,-46C150,-22 150,-112 194,-99', lt(pink, .3), 4));
  if (k.tail === 'fluff') T.push(A.solid('M46,-52C130,0 226,-60 196,-160C190,-196 160,-214 150,-222C154,-160 120,-120 60,-100Z', c, { over: P('M196,-160C190,-196 160,-214 150,-222C153,-190 146,-168 132,-150C150,-158 176,-150 200,-128Z', o.tip || '#fff4e2') }));
  if (k.tail === 'squirrel') T.push(A.solid('M40,-40C150,20 230,-70 206,-190C196,-300 120,-330 92,-290C70,-250 120,-240 122,-200C124,-140 80,-120 40,-104Z', c, { over: P('M206,-190C196,-300 120,-330 92,-290C130,-300 168,-240 160,-170C154,-110 120,-70 70,-60C150,-20 222,-80 206,-190Z', lt(c, .35), { opacity: .5 }) }));
  if (k.tail === 'ring') { const d = 'M46,-46C130,6 222,-56 190,-176C180,-206 144,-206 144,-172C146,-120 110,-104 56,-96Z'; T.push(A.solid(d, c, { inner: [[96, -60, 40], [156, -74, -14], [170, -132, -66]].map(q => g(`translate(${q[0]},${q[1]}) rotate(${q[2]})`, B(-13, -60, 26, 120, 8, c2))).join('') })); }
  if (k.tail === 'puff') T.push(A.ball(86, -58, 30, belly));
  if (k.tail === 'nub') T.push(A.ball(84, -58, 20, c));
  if (k.tail === 'up') T.push(A.limb(60, -60, 130, -70, 128, -140, 26, c));
  if (k.tail === 'curl') T.push(L('M74,-70c30,-6 36,-34 16,-34c-18,0 -12,30 14,24c18,-4 24,-16 26,-26', dk(c, .12), 11));
  if (k.tail === 'duck') T.push(A.solid('M56,-40C110,-30 140,-70 148,-100C120,-96 90,-104 66,-90Z', c, { s: .5 }));
  out.push(`<g class="tail">${T.join('')}</g>`);
  if (K === 'hedgehog') { let s = ''; const cc = o.spike || '#7a5238'; for (let r = 2; r >= 0; r--) for (let i = 0; i < 26; i++) { const a = Math.PI * (.62 + i * 1.76 / 25), rad = 118 + r * 26; const x = Math.cos(a) * rad * 1.02, y = -205 + Math.sin(a) * -rad * -1.12; s += P(`M${f1(x * .72 - Math.sin(a) * 15)},${f1(-205 + (y + 205) * .72 + Math.cos(a) * 15)}L${f1(x * 1.1)},${f1(-205 + (y + 205) * 1.1)}L${f1(x * .72 + Math.sin(a) * 15)},${f1(-205 + (y + 205) * .72 - Math.cos(a) * 15)}Z`, [lt(cc, .3), cc, dk(cc, .28)][r]); } out.push(s); }
  if (o.back) out.push(o.back);
  /* 腿 */
  const bird = K === 'duck' || K === 'chick' || K === 'owl' || K === 'penguin', footC = o.foot || (bird ? '#f79a3b' : c2 === c ? c : o.shoes || c);
  const fl = walk ? [[-56, -16, -14], [46, -4, 10]] : [[-44, -8, 0], [44, -8, 0]];
  if (sit) { out.push(A.oval(-74, -26, 40, 34, footC), A.oval(74, -26, 40, 34, footC)); if (!bird && !o.shoes) for (const s of [-74, 74]) out.push(E(s, -20, 17, 14, pink), C(s - 18, -40, 6.5, pink), C(s, -46, 7, pink), C(s + 18, -40, 6.5, pink)); }
  else fl.forEach((q, i) => { out.push(`<g class="leg${i}">${A.limb(q[0] * .8, -48, q[0] * .9, -30, q[0], -18 + q[1] + 8, 46, bird ? footC : c)}${g(`translate(${q[0]},${q[1] - 6}) rotate(${q[2]})`, A.oval(-4 * (i ? -1 : 1), 0, 42, 23, footC))}</g>`); });
  /* 身體 */
  const bd = o.fat ? 'M-66,-196C-130,-150 -140,-34 -84,-12C-44,2 44,2 84,-12C140,-34 130,-150 66,-196Z' : 'M-60,-192C-102,-150 -110,-32 -70,-14C-40,0 40,0 70,-14C110,-32 102,-150 60,-192Z';
  const bellyS = E(fx * .5, -78, o.fat ? 78 : 56, 66, rg([[0, lt(belly, .3)], [1, belly]], .4, .3, .8));
  let bodyInner = o.dress ? o.dress : (K === 'kid' ? '' : bellyS) + (o.stripes ? [-150, -112, -74].map(y => P(`M110,${y - 12}Q62,${y - 4} 58,${y + 4}Q80,${y + 10} 112,${y + 14}Z`, c2) + P(`M-110,${y - 12}Q-62,${y - 4} -58,${y + 4}Q-80,${y + 10} -112,${y + 14}Z`, c2)).join('') : '');
  const neck = E(0, -186, 92, 34, '#2c1c52', { opacity: .22 });
  if (K === 'sheep' && !o.bare) { let s = ''; const w = o.wool || '#fff6ea'; for (let r = 0; r < 3; r++) for (let i = 0; i < 15 - r * 4; i++) { const a = i / (15 - r * 4) * 6.283, q = 1 - r * .34; s += A.ball(Math.cos(a) * 92 * q, -104 + Math.sin(a) * 82 * q, 34, w, { k: .55 }); } out.push(`<g class="breathe">${s}</g>`); }
  else out.push(`<g class="breathe">${A.solid(bd, o.shirt || c, { inner: bodyInner, over: (['frog', 'kid', 'elephant', 'pig', 'penguin'].includes(K) || o.dress || o.shirt ? '' : A.fur(0, -90, 88, 80, dk(c, .4), 26, 14, .2) + A.fur(0, -90, 88, 80, lt(c, .7), 26, 14, .3, 5)) + neck + (o.bodyOver || '') })}</g>`);
  if (o.wear) out.push(o.wear);
  /* 手 */
  const arms = o.arms || [[-104, -84], [104, -84]], sl = o.sleeve, armC = o.armC || c;
  const arm = (i) => { const s = i ? 1 : -1, h = arms[i]; if (!h) return ''; const sx = 66 * s, sy = -166, mx = (sx + h[0]) / 2 + s * 26 - (h[1] - sy) * .02, my = (sy + h[1]) / 2 + (h[1] < sy ? 22 : 8);
    if (K === 'penguin' || K === 'duck' || K === 'chick' || K === 'owl') { const a = Math.atan2(h[1] - sy, h[0] - sx) * 180 / Math.PI; return `<g class="arm${i}">${g(`translate(${sx},${sy}) rotate(${f1(a)})`, A.solid('M-16,-24C30,-46 96,-30 112,0C96,30 30,40 -16,24Z', o.wing || dk(c, .1), { s: .5 }))}</g>`; }
    return `<g class="arm${i}">${A.limb(sx, sy, mx, my, h[0], h[1], 40, armC)}${sl ? A.limb(sx, sy, (sx + mx) / 2, (sy + my) / 2, sx + (mx - sx) * .8 + (h[0] - sx) * .1, sy + (my - sy) * .8 + (h[1] - sy) * .1, 46, sl) : ''}${A.ball(h[0], h[1], 25, o.paw || armC, { s: .3 })}</g>`; };
  const armsS = [arm(0) + (o.holdL ? g(`translate(${arms[0][0]},${arms[0][1]})`, o.holdL) : ''), arm(1) + (o.holdR ? g(`translate(${arms[1][0]},${arms[1][1]})`, o.holdR) : '')];
  if (!o.armsFront) out.push(...armsS);
  /* 頭 */
  const hd = []; const w = K === 'mouse' ? .92 : K === 'frog' ? 1.06 : 1;
  const headD = K === 'fox' || K === 'raccoon' ? `M0,${H - 104}C82,${H - 104} 146,${H - 50} 146,${H + 14}C146,${H + 40} 92,${H + 104} 0,${H + 104}C-92,${H + 104} -146,${H + 40} -146,${H + 14}C-146,${H - 50} -82,${H - 104} 0,${H - 104}Z`
    : `M0,${H - 106}C${86 * w},${H - 106} ${138 * w},${H - 56} ${138 * w},${H + 8}C${138 * w},${H + 74} ${84 * w},${H + 102} 0,${H + 102}C${-84 * w},${H + 102} ${-138 * w},${H + 74} ${-138 * w},${H + 8}C${-138 * w},${H - 56} ${-86 * w},${H - 106} 0,${H - 106}Z`;
  const inEar = o.inEar || pink;
  for (const s of [-1, 1]) {
    const q = s < 0 ? '' : 'scale(-1,1)'; let e = '';
    if (k.ear === 'tri' || k.ear === 'trib') { const u = k.ear === 'trib' ? 26 : 0; e = A.solid(`M-128,${H - 30}C-138,${H - 110 - u} -126,${H - 156 - u} -112,${H - 160 - u}C-92,${H - 162 - u} -44,${H - 112} -34,${H - 92}Z`, c, { s: .6 }) + P(`M-112,${H - 50}C-118,${H - 104 - u} -112,${H - 132 - u} -106,${H - 134 - u}C-94,${H - 134 - u} -66,${H - 104} -58,${H - 90}Z`, lg([lt(inEar, .3), inEar])); if (K === 'fox') e += P(`M-131,${H - 112 - u}C-130,${H - 150 - u} -122,${H - 160 - u} -112,${H - 160 - u}C-100,${H - 160 - u} -84,${H - 146 - u} -72,${H - 130}Q-104,${H - 126} -131,${H - 112 - u}Z`, '#5b3326'); }
    if (k.ear === 'round') e = A.ball(-96, H - 80, 44, c, { s: .5 }) + C(-94, H - 76, 25, inEar);
    if (k.ear === 'big') e = A.ball(-116, H - 86, 74, c, { s: .7 }) + C(-114, H - 82, 50, rg([lt(inEar, .35), inEar]));
    if (k.ear === 'long') { const a = o.earTilt ? o.earTilt[s < 0 ? 0 : 1] : -8; e = g(`rotate(${a},-60,${H - 80})`, A.solid(`M-96,${H - 70}C-124,${H - 180} -112,${H - 270} -74,${H - 274}C-36,${H - 270} -30,${H - 170} -28,${H - 74}Z`, c, { s: .6 }), P(`M-80,${H - 90}C-98,${H - 180} -92,${H - 244} -73,${H - 248}C-54,${H - 244} -48,${H - 170} -46,${H - 90}Z`, lg([lt(inEar, .3), inEar]))); }
    if (k.ear === 'side') e = g(`rotate(${o.earTilt ? o.earTilt[0] : 0},-120,${H - 30})`, A.solid(`M-108,${H - 50}C-160,${H - 80} -204,${H - 50} -210,${H - 24}C-190,${H - 4} -140,${H} -116,${H - 8}Z`, c, { s: .5 }), P(`M-126,${H - 40}C-160,${H - 56} -186,${H - 44} -192,${H - 28}C-174,${H - 16} -146,${H - 14} -128,${H - 20}Z`, inEar));
    if (k.ear === 'pig') e = A.solid(`M-120,${H - 40}C-150,${H - 100} -130,${H - 140} -106,${H - 136}C-70,${H - 130} -46,${H - 110} -40,${H - 92}C-70,${H - 90} -90,${H - 60} -120,${H - 40}Z`, dk(c, .08), { s: .5 });
    if (k.ear === 'ele') e = `<g class="ear">${A.solid(`M-96,${H - 70}C-170,${H - 130} -250,${H - 90} -246,${H - 10}C-244,${H + 70} -180,${H + 90} -110,${H + 40}Z`, c, { s: .8 })}${P(`M-112,${H - 52}C-166,${H - 94} -220,${H - 70} -218,${H - 8}C-216,${H + 44} -172,${H + 58} -118,${H + 24}Z`, inEar, { opacity: .75 })}</g>`;
    if (k.ear === 'tuft') e = A.solid(`M-126,${H - 40}C-140,${H - 100} -136,${H - 140} -130,${H - 150}C-100,${H - 130} -60,${H - 110} -40,${H - 96}Z`, c2, { s: .5 });
    if (k.ear === 'frog') e = A.ball(-68, H - 92, 48, c, { s: .5 });
    if (k.ear === 'kid') e = A.ball(-134, H + 14, 24, c, { s: .3 });
    if (k.ear === 'flop') { e = ''; }
    hd.push(g(q, `<g class="ear${s < 0 ? 0 : 1}">${e}</g>`));
  }
  if (k.ear === 'chick') hd.push(A.limb(0, H - 96, 4, H - 130, 22, H - 134, 14, c), A.limb(-4, H - 96, -14, H - 124, -26, H - 122, 12, c));
  if (o.hairBack) hd.push(o.hairBack);
  let inn = '';
  const belF = rg([[0, lt(belly, .3)], [1, belly]], .4, .3, .8);
  if (K === 'fox' || o.mask === 'fox') inn += P(`M-160,${H + 8}C-110,${H - 6} -60,${H + 6} ${fx * .8 - 14},${H - 10}H${fx * .8 + 14}C60,${H + 6} 110,${H - 6} 160,${H + 8}V${H + 120}H-160Z`, belF);
  else if (K === 'badger') inn += P(`M-150,${H - 120}H150V${H + 120}H-150Z`, belF) + [-1, 1].map(s => P(`M${s * 34 + fx},${H - 120}Q${s * 24 + fx},${H} ${s * 40 + fx},${H + 60}Q${s * 96 + fx},${H + 40} ${s * 92 + fx},${H - 40}L${s * 84},${H - 120}Z`, c2)).join('');
  else if (K === 'raccoon') inn += P(`M-160,${H - 4}C-90,${H - 44} -40,${H - 30} ${fx},${H - 22}C40,${H - 30} 90,${H - 44} 160,${H - 4}C130,${H + 60} 70,${H + 54} ${fx},${H + 26}C-70,${H + 54} -130,${H + 60} -160,${H - 4}Z`, c2) + E(fx, H + 84, 92, 52, belF) + [-1, 1].map(s => P(`M${s * 150},${H - 6}Q${s * 80 + fx},${H - 62} ${s * 26 + fx},${H - 30}Q${s * 80 + fx},${H - 38} ${s * 150},${H + 14}Z`, belF)).join('');
  else if (K === 'owl' || K === 'penguin') inn += [-1, 1].map(s => E(s * 48 + fx, H + 4, 62, 68, belF)).join('') + (K === 'penguin' ? E(fx, H + 60, 96, 60, belF) : '');
  else if (o.patch) inn += E(o.patch[0], H + o.patch[1], o.patch[2], o.patch[3], o.patchC || c2);
  if (o.stripes) inn += [[-36, 34], [0, 46], [36, 34]].map(q => P(`M${q[0] - 11 + fx},${H - 116}Q${q[0] + fx * 1.1},${H - 116 + q[1] * 1.9} ${q[0] + 11 + fx},${H - 116}Z`, c2)).join('') + [-1, 1].map(s => [0, 30].map(y => P(`M${s * 146},${H + 14 + y}Q${s * 104},${H + 18 + y} ${s * 98},${H + 22 + y}Q${s * 112},${H + 30 + y} ${s * 146},${H + 30 + y}Z`, c2)).join('')).join('');
  const furry = !['frog', 'kid', 'elephant', 'pig', 'penguin', 'duck', 'chick'].includes(K);
  if (furry && !o.hat && !o.hair && K !== 'sheep') hd.push(P(`M-26,${H - 98}Q-24,${H - 128} -40,${H - 134}Q-12,${H - 134} -6,${H - 116}Q0,${H - 138} 18,${H - 146}Q10,${H - 126} 16,${H - 114}Q28,${H - 126} 42,${H - 126}Q28,${H - 112} 28,${H - 96}Z`, lg([lt(c, .15), c])));
  const furS = furry ? A.fur(0, H - 14, 126, 88, dk(c, .4), 46, 15, .2) + A.fur(0, H - 20, 126, 88, lt(c, .6), 46, 15, .3, 31) : '';
  hd.push(A.solid(headD, c, { inner: inn + furS, over: A.mode ? '' : E(-52, H - 70, 60, 26, '#fff', { opacity: .13, transform: `rotate(-24,-52,${H - 70})` }) }));
  if (k.ear === 'flop') for (const s of [-1, 1]) hd.push(g(s < 0 ? '' : 'scale(-1,1)', `<g class="ear${s < 0 ? 0 : 1}">${A.solid(`M-92,${H - 92}C-150,${H - 92} -182,${H - 20} -170,${H + 40}C-162,${H + 74} -122,${H + 70} -112,${H + 30}C-106,${H - 10} -84,${H - 40} -70,${H - 70}Z`, c2, { s: .6 })}</g>`));
  if (K === 'sheep' && !o.bare) { let s = ''; for (const q of [[-92, -62, 36], [92, -62, 36], [-54, -96, 42], [54, -96, 42], [0, -108, 46], [-24, -70, 34], [26, -72, 34]]) s += A.ball(q[0], H + q[1], q[2], o.wool || '#fff6ea', { k: .55 }); hd.push(s); }
  if (o.hair) hd.push(o.hair);
  /* 五官 */
  const F = [], mood = o.mood || 'open', ex = K === 'frog' ? 68 : K === 'owl' ? 48 : 54, ey = K === 'frog' ? H - 92 : H + (k.muzzle === 'snout' ? -10 : 4), erx = o.eye || (K === 'owl' ? 27 : K === 'frog' ? 22 : 19), ery = erx * 1.28;
  if (k.muzzle === 1 && K !== 'fox' && K !== 'badger' && K !== 'raccoon') F.push(E(-24, H + 52, 34, 27, belF), E(24, H + 52, 34, 27, belF), E(0, H + 66, 26, 20, belF));
  if (k.muzzle === 2) F.push(A.oval(0, H + 50, 58, 42, belly, { k: .5 }));
  const cheek = o.cheek === 0 ? '' : [-1, 1].map(s => E(s * 92, H + 42, 25, 16, rg([[0, o.cheekC || '#ff7f7a', .55], [1, o.cheekC || '#ff7f7a', 0]]))).join('');
  F.push(cheek);
  const ec = o.eyeC || '#3a2116';
  const eyes = [[-ex, ey, 0], [ex, ey, 1]].map(q => { const m = mood === 'wink' ? (q[2] ? 'happy' : 'open') : mood === 'sad' || mood === 'angry' || mood === 'sleepy' ? 'open' : mood; return A.eye(q[0], q[1], erx, ery, m, look, ec) + (mood === 'sleepy' ? A.lid(q[0], q[1], erx, ery, dk(c, .1), .46) : ''); }).join('');
  F.push(eyes);
  const br = o.brow || dk(c, .5), by = ey - ery - 20;
  if (mood === 'sad') F.push(L(`M${-ex - 20},${by + 10}Q${-ex},${by - 4} ${-ex + 20},${by - 8}`, br, 8), L(`M${ex + 20},${by + 10}Q${ex},${by - 4} ${ex - 20},${by - 8}`, br, 8));
  if (mood === 'angry') F.push(L(`M${-ex - 22},${by - 8}L${-ex + 20},${by + 12}`, br, 10), L(`M${ex + 22},${by - 8}L${ex - 20},${by + 12}`, br, 10));
  if (mood === 'wow') F.push(L(`M${-ex - 16},${by - 8}Q${-ex},${by - 22} ${-ex + 16},${by - 8}`, br, 7), L(`M${ex + 16},${by - 8}Q${ex},${by - 22} ${ex - 16},${by - 8}`, br, 7));
  const ny = H + 36, mm = o.mouth || (mood === 'sad' ? 'sad' : k.muzzle === 1 ? 'cat' : 'smile');
  if (k.muzzle === 'snout') F.push(A.oval(0, H + 42, 44, 32, dk(c, .1), { k: .8 }), E(-15, H + 42, 7, 11, dk(c, .5)), E(15, H + 42, 7, 11, dk(c, .5)), A.mouth(0, H + 80, 42, mm));
  else if (k.muzzle === 'trunk') F.push(A.mouth(34, H + 72, 40, mm), `<g class="trunk">${A.limb(0, H + 22, 4, H + 90, o.trunk ? o.trunk[0] : -40, H + (o.trunk ? o.trunk[1] : 128), 50, c)}${[0, 1, 2].map(i => L(`M${-22 - i * 6},${H + 52 + i * 22}q22,10 42,${-2 - i * 2}`, dk(c, .3), 4, { opacity: .6 })).join('')}</g>`);
  else if (k.muzzle === 'beak') F.push(A.solid(`M-22,${H + 26}Q0,${H + 12} 22,${H + 26}Q16,${H + 58} 0,${H + 66}Q-16,${H + 58} -22,${H + 26}Z`, '#f7a03b', { s: .3 }), mm === 'open' || mm === 'yell' || mm === 'o' ? P(`M-14,${H + 60}Q0,${H + 92} 14,${H + 60}Z`, '#a8432f') : '');
  else if (k.muzzle === 'bill') F.push(mm === 'open' || mm === 'yell' || mm === 'o' ? A.solid(`M-40,${H + 48}Q0,${H + 96} 40,${H + 48}Z`, '#d9722b', { s: .3 }) : '', A.solid(`M-52,${H + 40}Q-30,${H + 18} 0,${H + 22}Q30,${H + 18} 52,${H + 40}Q34,${H + 64} 0,${H + 62}Q-34,${H + 64} -52,${H + 40}Z`, '#f9a63f', { s: .35 }), E(-10, H + 34, 3.5, 5, '#a8552a'), E(10, H + 34, 3.5, 5, '#a8552a'));
  else if (K === 'frog') F.push(L(`M-10,${H + 6}v2M10,${H + 6}v2`, dk(c, .5), 7), A.mouth(0, H + 34, mm === 'smile' ? 100 : 60, mm));
  else if (K === 'kid') F.push(L(`M-7,${H + 40}Q0,${H + 48} 8,${H + 40}`, dk(c, .4), 6), A.mouth(0, H + 60, 44, mm));
  else if (K === 'sheep') F.push(P(`M-13,${H + 34}Q0,${H + 28} 13,${H + 34}Q8,${H + 46} 0,${H + 48}Q-8,${H + 46} -13,${H + 34}Z`, '#5b3a34'), A.mouth(0, H + 54, 40, mm));
  else { const n = k.muzzle === 2 ? 1.35 : 1, nc = o.nose || (K === 'cat' || K === 'rabbit' || K === 'mouse' ? '#e56b6f' : '#3b2420'); F.push(P(`M${-15 * n},${ny - 4}Q0,${ny - 14 * n} ${15 * n},${ny - 4}Q${9 * n},${ny + 11 * n} 0,${ny + 12 * n}Q${-9 * n},${ny + 11 * n} ${-15 * n},${ny - 4}Z`, nc), E(-4 * n, ny - 4, 5 * n, 2.6 * n, '#fff', { opacity: .6 }), mm === 'cat' ? '' : L(`M0,${ny + 10}v8`, '#4a1f1c', 4), A.mouth(0, ny + (mm === 'cat' ? 15 : 20) * (n > 1 ? 1.1 : 1), 46, mm)); }
  if (K === 'rabbit' && (mm === 'open' || mm === 'smile')) F.push(B(-9, H + 57, 18, 15, 4, '#fff'));
  if (K === 'cat' || K === 'mouse' || K === 'raccoon') F.push([-1, 1].map(s => [0, 1].map(i => L(`M${s * 96},${H + 50 + i * 14}q${s * 34},${-6 + i * 8} ${s * 62},${-8 + i * 18}`, lt(c, .75), 3.4, { opacity: .8 })).join('')).join(''));
  if (o.face) F.push(o.face);
  hd.push(`<g class="face" transform="translate(${fx},${fy})">${F.join('')}</g>`);
  if (o.hat) hd.push(g(`translate(0,${H - 96})`, o.hat));
  out.push(`<g${tilt ? ` transform="rotate(${tilt},0,-180)"` : ''}><g class="head">${hd.join('')}</g></g>`);
  if (o.scarf) out.push(A.scarf(o.scarf, hy));
  if (o.armsFront) out.push(...armsS);
  if (o.front) out.push(o.front);
  return out.join('');
};
A.scarf = (c, hy = 0) => g(`translate(0,${hy})`, A.solid('M44,-176C74,-150 88,-110 80,-74C66,-66 48,-68 40,-74C44,-110 34,-140 18,-160Z', dk(c, .1), { s: .4 }), A.solid('M-92,-190C-60,-160 60,-160 92,-190C104,-172 100,-152 84,-144C40,-126 -40,-126 -84,-144C-100,-152 -104,-172 -92,-190Z', c, { s: .5 }));
/* 看不見的觸碰範圍、愛心、時鐘 */
A.hit = (w, h, y = 0, x = 0) => '<g class="hit">' + B(x - w / 2, y - h / 2, w, h, 20, '#fff', { opacity: .01 }) + '</g>';
A.heart = (c = '#ff7f8f', s = 1) => g(`scale(${s})`, A.solid('M0,60C-90,0 -70,-70 -20,-60Q-4,-56 0,-36Q4,-56 20,-60C70,-70 90,0 0,60Z', c, { s: .6 }));
A.clock = (r, h, m = 0, o = {}) => { const q = (a, l, w, c) => { const t = (a - 90) * Math.PI / 180; return L(`M0,0L${f1(Math.cos(t) * l)},${f1(Math.sin(t) * l)}`, c, w); }; return A.ball(0, 0, r, o.c || '#e8a84f', { s: Math.min(1, r / 120) }) + C(0, 0, r * .84, '#fffaf0') + Array.from({ length: 12 }, (_, i) => { const t = (i + 1) * Math.PI / 6 - Math.PI / 2, big = (i + 1) % 3 === 0; return o.dots || r < 70 ? C(Math.cos(t) * r * .68, Math.sin(t) * r * .68, r * (big ? .07 : .04), big ? '#e8604f' : '#8a7a90') : `<text x="${f1(Math.cos(t) * r * .66)}" y="${f1(Math.sin(t) * r * .66 + r * .085)}" font-size="${f1(r * .24)}" font-family="Arial,sans-serif" font-weight="700" text-anchor="middle" fill="${big ? '#e8604f' : '#6a5a78'}">${i + 1}</text>`; }).join('') + (o.nohand ? '' : q(h * 30 + m / 2, r * .42, r * .1, '#3a3458') + q(m * 6, r * .6, r * .06, '#5a78c8')) + C(0, 0, r * .08, '#e8604f'); };
/* 人類角色：t = bun 丸子頭／tail 雙馬尾／bob 短髮女孩／boy 男孩／gran 奶奶／gramp 爺爺／mom／dad；sc 衣服顏色、hc 頭髮顏色 */
A.person = (t, o = {}) => { const old = t === 'gran' || t === 'gramp', hc = o.hc || (old ? '#e8e4ee' : '#5a4038'), sc = o.sc || '#ffb84d', s1 = { s: .6, k: old ? .6 : 1 }; const H1 = { bun: () => solid0('M-136,-250C-156,-390 -70,-412 0,-412S156,-390 136,-250C126,-300 112,-326 92,-340Q30,-300 -92,-336Q-122,-306 -136,-250Z') + [-1, 1].map(d => A.ball(d * 104, -404, 42, hc)).join(''), tail: () => [-1, 1].map(s => solid0(`M${s * 120},-300C${s * 210},-330 ${s * 220},-210 ${s * 160},-180C${s * 150},-220 ${s * 130},-250 ${s * 120},-300Z`) + C(s * 134, -292, 15, o.rb || '#ff6f7f')).join('') + solid0('M-146,-256C-160,-380 -70,-404 0,-398C80,-404 164,-380 146,-256C130,-330 40,-340 -20,-352C-60,-320 -120,-320 -146,-256Z'), bob: () => solid0('M-150,-210C-176,-390 -70,-414 0,-414S176,-390 150,-210C140,-200 124,-204 118,-216C126,-280 110,-326 84,-338Q0,-318 -84,-338C-110,-326 -126,-280 -118,-216C-124,-204 -140,-200 -150,-210Z'), boy: () => solid0('M-132,-262C-150,-384 -70,-408 0,-408S150,-384 132,-262C116,-300 96,-330 60,-344Q-20,-310 -84,-336Q-112,-312 -132,-262Z'), gran: () => A.ball(0, -412, 50, hc, { k: .6 }) + solid0('M-146,-256C-160,-380 -70,-404 0,-398C80,-404 164,-380 146,-256C130,-310 90,-344 0,-344S-130,-310 -146,-256Z'), gramp: () => [-1, 1].map(s => solid0(`M${s * 130},-330C${s * 176},-320 ${s * 172},-250 ${s * 146},-226C${s * 130},-240 ${s * 124},-290 ${s * 130},-330Z`)).join('') + solid0('M-40,-366Q0,-396 40,-366Q0,-356 -40,-366Z'), mom: () => solid0('M-150,-170C-180,-390 -70,-414 0,-414S180,-390 150,-170C136,-150 112,-160 112,-190C130,-280 100,-330 40,-350C0,-320 -90,-320 -112,-280C-120,-240 -112,-200 -112,-190C-112,-160 -136,-150 -150,-170Z'), dad: () => solid0('M-134,-270C-146,-380 -70,-404 0,-404S146,-380 134,-270C124,-300 120,-320 110,-336Q20,-346 -60,-330Q-110,-320 -134,-270Z') }; const solid0 = d => A.solid(d, hc, s1); const gl = L('M-86,-262a32,32 0 1,0 64,0a32,32 0 1,0 -64,0M22,-262a32,32 0 1,0 64,0a32,32 0 1,0 -64,0M-22,-266q22,-10 44,0', '#b5793c', 6);
  return A.critter(Object.assign({ kind: 'kid', c: '#f8d3b4', shirt: sc, sleeve: sc, shoes: '#6f8fc4', hair: H1[t](), face: (old && o.glass !== 0 || o.glass ? gl : '') + (t === 'gramp' ? L('M-34,-214Q-18,-226 0,-214Q18,-226 34,-214', hc, 12) : '') }, o, o.face === null ? { face: old ? gl : '' } : {})); };
/* 放一個角色到畫面上：可以命名，之後用名字讓它走路、跳、換表情 */
A.actor = (name, x, y, s, body, extra = '') => `<g id="${name}" class="actor" data-x="${x}" data-y="${y}" data-s="${s}" ${extra} transform="translate(${x},${y}) scale(${s})"><g class="in">${body}</g></g>`;
})(typeof window !== 'undefined' ? window : globalThis);
