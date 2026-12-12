/* 地震探險館 — Q 版插畫：角色、表情、圖示、場景零件（全部用 SVG 畫，不用下載圖片） */
'use strict';

const OL = '#5a3a22'; // 插畫共用的描邊顏色

const Art = {
  /* ---------- 表情：放在任何東西上都會變可愛 ---------- */
  faceMarkup(mood = 'smile') {
    const blush = '<ellipse cx="-22" cy="9" rx="6" ry="3.5" fill="#ff8fa8" opacity=".6"/><ellipse cx="22" cy="9" rx="6" ry="3.5" fill="#ff8fa8" opacity=".6"/>';
    const eye = (x, r = 1) => `<ellipse cx="${x}" cy="0" rx="${5 * r}" ry="${6.5 * r}" fill="#3b2a2a"/><circle cx="${x - 1.8}" cy="-2.6" r="${2.1 * r}" fill="#fff"/><circle cx="${x + 2}" cy="2.6" r="${1 * r}" fill="#fff"/>`;
    const arc = x => `<path d="M${x - 6} 1 Q${x} -7 ${x + 6} 1" stroke="#3b2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const cross = x => `<path d="M${x - 5} -5 L${x + 5} 5 M${x + 5} -5 L${x - 5} 5" stroke="#3b2a2a" stroke-width="3" stroke-linecap="round"/>`;
    const line = x => `<path d="M${x - 6} 0 H${x + 6}" stroke="#3b2a2a" stroke-width="3" stroke-linecap="round"/>`;
    switch (mood) {
      case 'happy': return blush + arc(-13) + arc(13) + '<path d="M-6 7 Q0 15 6 7 Z" fill="#c2473d" stroke="#3b2a2a" stroke-width="2" stroke-linejoin="round"/>';
      case 'wow': return blush + eye(-13, 1.15) + eye(13, 1.15) + '<ellipse cx="0" cy="11" rx="4" ry="5" fill="#c2473d" stroke="#3b2a2a" stroke-width="2"/>';
      case 'sad': return blush + eye(-13) + eye(13) + '<path d="M-6 13 Q0 7 6 13" stroke="#3b2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-20 -9 L-9 -6 M20 -9 L9 -6" stroke="#3b2a2a" stroke-width="2.4" stroke-linecap="round"/>';
      case 'dizzy': return blush + cross(-13) + cross(13) + '<path d="M-7 11 q3.5 -5 7 0 t7 0" stroke="#3b2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      case 'sleep': return blush + line(-13) + line(13) + '<ellipse cx="0" cy="10" rx="3" ry="2" fill="#3b2a2a"/>';
      case 'brave': return blush + eye(-13) + eye(13) + '<path d="M-21 -11 L-8 -8 M21 -11 L8 -8" stroke="#3b2a2a" stroke-width="2.6" stroke-linecap="round"/><path d="M-6 8 Q0 13 6 8" stroke="#3b2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      default: return blush + eye(-13) + eye(13) + '<path d="M-5 8 Q0 13 5 8" stroke="#3b2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }
  },
  face(parent, x, y, s = 1, mood = 'smile') {
    const g = S('g', { transform: `translate(${x} ${y}) scale(${s})`, html: Art.faceMarkup(mood), 'pointer-events': 'none' }, parent);
    g.mood = mood;
    g.setMood = m => { if (g.mood !== m) { g.mood = m; g.innerHTML = Art.faceMarkup(m); } };
    return g;
  },

  /* ---------- 導覽員：地牛哞哞（100×100） ---------- */
  mooMarkup(mood = 'smile') {
    const eyes = {
      smile: '<ellipse cx="33" cy="45" rx="6" ry="7.5" fill="#3b2a2a"/><circle cx="31" cy="42" r="2.5" fill="#fff"/><circle cx="35.4" cy="48" r="1.2" fill="#fff"/><ellipse cx="67" cy="45" rx="6" ry="7.5" fill="#3b2a2a"/><circle cx="65" cy="42" r="2.5" fill="#fff"/><circle cx="69.4" cy="48" r="1.2" fill="#fff"/>',
      happy: '<path d="M26 47 Q33 37 40 47 M60 47 Q67 37 74 47" stroke="#3b2a2a" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
      wow: '<ellipse cx="33" cy="45" rx="7" ry="8.5" fill="#3b2a2a"/><circle cx="31" cy="41.5" r="3" fill="#fff"/><ellipse cx="67" cy="45" rx="7" ry="8.5" fill="#3b2a2a"/><circle cx="65" cy="41.5" r="3" fill="#fff"/>',
      sad: '<ellipse cx="33" cy="46" rx="5.5" ry="7" fill="#3b2a2a"/><circle cx="31.4" cy="43.4" r="2.2" fill="#fff"/><ellipse cx="67" cy="46" rx="5.5" ry="7" fill="#3b2a2a"/><circle cx="65.4" cy="43.4" r="2.2" fill="#fff"/><path d="M24 36 L38 39 M76 36 L62 39" stroke="#3b2a2a" stroke-width="2.6" stroke-linecap="round"/>',
    };
    const mouth = {
      smile: '<path d="M44 66 Q50 71 56 66" stroke="#8a4f1e" stroke-width="2" fill="none" stroke-linecap="round"/>',
      happy: '<path d="M43 65 Q50 75 57 65 Z" fill="#c2473d" stroke="#8a4f1e" stroke-width="1.6" stroke-linejoin="round"/>',
      wow: '<ellipse cx="50" cy="67.5" rx="3.6" ry="3.2" fill="#c2473d" stroke="#8a4f1e" stroke-width="1.4"/>',
      sad: '<path d="M44 69 Q50 64 56 69" stroke="#8a4f1e" stroke-width="2" fill="none" stroke-linecap="round"/>',
    };
    const m = eyes[mood] ? mood : 'smile';
    return `
<ellipse cx="50" cy="96" rx="25" ry="3.6" fill="#3a2a1a" opacity=".16"/>
<path d="M68 86 Q84 84 82 70" stroke="#a8642c" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="82" cy="67.5" r="4.6" fill="#6b3d1a"/>
<ellipse cx="41" cy="94" rx="7.5" ry="4" fill="#6b3d1a"/><ellipse cx="59" cy="94" rx="7.5" ry="4" fill="#6b3d1a"/>
<path d="M32 93 Q30 74 40 68 L60 68 Q70 74 68 93 Z" fill="#e3a05a" stroke="#8a4f1e" stroke-width="2" stroke-linejoin="round"/>
<ellipse cx="50" cy="86" rx="10" ry="7.5" fill="#fff0da"/>
<path d="M36 70 Q50 80 64 70 L64 75 Q50 85 36 75 Z" fill="#2bb673" stroke="#168a52" stroke-width="1.4" stroke-linejoin="round"/>
<ellipse cx="30.5" cy="81" rx="5" ry="7" fill="#e3a05a" stroke="#8a4f1e" stroke-width="2" transform="rotate(18 30.5 81)"/>
<ellipse cx="69.5" cy="81" rx="5" ry="7" fill="#e3a05a" stroke="#8a4f1e" stroke-width="2" transform="rotate(-18 69.5 81)"/>
<g transform="rotate(-22 12 44)"><ellipse cx="12" cy="44" rx="9.5" ry="6" fill="#e3a05a" stroke="#8a4f1e" stroke-width="2"/><ellipse cx="12" cy="44.5" rx="5.5" ry="3" fill="#ffb7c0"/></g>
<g transform="rotate(22 88 44)"><ellipse cx="88" cy="44" rx="9.5" ry="6" fill="#e3a05a" stroke="#8a4f1e" stroke-width="2"/><ellipse cx="88" cy="44.5" rx="5.5" ry="3" fill="#ffb7c0"/></g>
<path d="M24 27 Q11 20 15 6 Q25 12 32 22 Z" fill="#fff3d6" stroke="#8a4f1e" stroke-width="2" stroke-linejoin="round"/>
<path d="M76 27 Q89 20 85 6 Q75 12 68 22 Z" fill="#fff3d6" stroke="#8a4f1e" stroke-width="2" stroke-linejoin="round"/>
<ellipse cx="50" cy="47" rx="36" ry="28.5" fill="#e3a05a" stroke="#8a4f1e" stroke-width="2"/>
<path d="M70 26 Q88 44 76 64 Q68 72 56 74 Q78 58 70 26Z" fill="#d18a44" opacity=".75"/>
<ellipse cx="50" cy="62" rx="19" ry="11.5" fill="#fff0da" stroke="#8a4f1e" stroke-width="1.6"/>
<ellipse cx="43.5" cy="59.5" rx="2.8" ry="3.6" fill="#d98a9a"/><ellipse cx="56.5" cy="59.5" rx="2.8" ry="3.6" fill="#d98a9a"/>
${mouth[m]}${eyes[m]}
<ellipse cx="22" cy="56" rx="6" ry="3.4" fill="#ff8fa8" opacity=".62"/><ellipse cx="78" cy="56" rx="6" ry="3.4" fill="#ff8fa8" opacity=".62"/>
<path d="M17 31 Q19 5 50 5 Q81 5 83 31 Z" fill="#ffd23f" stroke="#c98a00" stroke-width="2" stroke-linejoin="round"/>
<path d="M44 6 Q50 3.5 56 6 L56 28 L44 28 Z" fill="#ffe680"/>
<path d="M12.5 31 Q50 22 87.5 31 Q88 36.5 83 36 Q50 28.5 17 36 Q12 36.5 12.5 31Z" fill="#ffbf1f" stroke="#c98a00" stroke-width="2" stroke-linejoin="round"/>
<path d="M44 16 H56 M50 10 V22" stroke="#2bb673" stroke-width="3.6" stroke-linecap="round"/>
<path d="M25 16 Q30 9 38 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
  },
  mooSVG(mood = 'smile', cls = '') { return `<svg viewBox="0 0 100 100" class="moo ${cls}" aria-hidden="true">${Art.mooMarkup(mood)}</svg>`; },
  moo(parent, x, y, s = 1, mood = 'smile') {
    const g = S('g', { transform: `translate(${x - 50 * s} ${y - 96 * s}) scale(${s})`, html: Art.mooMarkup(mood), 'pointer-events': 'none' }, parent);
    g.setMood = m => { g.innerHTML = Art.mooMarkup(m); };
    return g;
  },

  /* ---------- 小朋友（100×100，腳底在 y=96） ---------- */
  kidMarkup(o = {}) {
    const hair = o.hair || '#5a3a22', shirt = o.shirt || '#ff8fbf', pants = o.pants || '#4d7cc9', mood = o.mood || 'smile';
    const girl = o.girl ? `<circle cx="20" cy="42" r="8" fill="${hair}"/><circle cx="80" cy="42" r="8" fill="${hair}"/><circle cx="24" cy="34" r="3.4" fill="#ffd23f"/><circle cx="76" cy="34" r="3.4" fill="#ffd23f"/>` : '';
    return `
<ellipse cx="50" cy="96" rx="20" ry="3.4" fill="#3a2a1a" opacity=".16"/>
<rect x="40" y="82" width="8.5" height="13" rx="4" fill="${pants}"/><rect x="51.5" y="82" width="8.5" height="13" rx="4" fill="${pants}"/>
<ellipse cx="43.5" cy="95" rx="6.5" ry="3.4" fill="#fff" stroke="${OL}" stroke-width="1.4"/><ellipse cx="56.5" cy="95" rx="6.5" ry="3.4" fill="#fff" stroke="${OL}" stroke-width="1.4"/>
<path d="M35 86 Q33 70 41 66 L59 66 Q67 70 65 86 Z" fill="${shirt}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
<ellipse cx="32.5" cy="77" rx="4.6" ry="7" fill="#ffe0c2" stroke="${OL}" stroke-width="1.8" transform="rotate(16 32.5 77)"/>
<ellipse cx="67.5" cy="77" rx="4.6" ry="7" fill="#ffe0c2" stroke="${OL}" stroke-width="1.8" transform="rotate(-16 67.5 77)"/>
${girl}
<ellipse cx="50" cy="42" rx="30" ry="27" fill="#ffe0c2" stroke="${OL}" stroke-width="2"/>
<path d="M20 42 Q16 12 50 12 Q84 12 80 42 Q74 28 60 25 Q52 32 36 30 Q26 32 20 42Z" fill="${hair}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
<g transform="translate(50 47)">${Art.faceMarkup(mood)}</g>`;
  },
  kid(parent, x, y, s = 1, o = {}) {
    const g = S('g', { transform: `translate(${x - 50 * s} ${y - 96 * s}) scale(${s})`, html: Art.kidMarkup(o) }, parent);
    g.opts = o;
    g.setMood = m => { g.innerHTML = Art.kidMarkup(Object.assign({}, o, { mood: m })); };
    return g;
  },
  // 蹲低抱頭的小朋友（100×70，底在 y=66）
  kidCrouchMarkup(o = {}) {
    const hair = o.hair || '#5a3a22', shirt = o.shirt || '#ff8fbf', pants = o.pants || '#4d7cc9';
    return `
<ellipse cx="50" cy="66" rx="30" ry="3.4" fill="#3a2a1a" opacity=".16"/>
<path d="M44 64 Q40 40 62 38 Q84 38 82 64 Z" fill="${shirt}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
<path d="M64 64 Q64 54 76 54 Q88 54 86 64 Z" fill="${pants}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
<ellipse cx="38" cy="44" rx="22" ry="20" fill="#ffe0c2" stroke="${OL}" stroke-width="2"/>
<path d="M17 42 Q14 22 38 22 Q62 22 59 42 Q52 31 40 31 Q26 31 17 42Z" fill="${hair}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
<g transform="translate(36 49) scale(.72)">${Art.faceMarkup(o.mood || 'brave')}</g>
<path d="M58 50 Q52 30 34 24" stroke="${OL}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M58 50 Q52 30 34 24" stroke="#ffe0c2" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M20 52 Q12 36 26 24" stroke="${OL}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M20 52 Q12 36 26 24" stroke="#ffe0c2" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  },

  /* ---------- 場景零件 ---------- */
  // 房子：底邊中點在 (x,y)
  house(parent, x, y, w = 90, h = 70, o = {}) {
    const g = S('g', { transform: `translate(${x} ${y})` }, parent);
    const wall = o.wall || '#fff3d6', roof = o.roof || '#f0674f';
    S('rect', { x: -w / 2, y: -h, width: w, height: h, rx: 6, fill: wall, stroke: OL, 'stroke-width': 3 }, g);
    S('path', { d: `M${-w / 2 - 10} ${-h + 4} L0 ${-h - w * 0.42} L${w / 2 + 10} ${-h + 4} Z`, fill: roof, stroke: OL, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    if (o.face !== false) g.face = Art.face(g, 0, -h * 0.58, Math.min(w, h) / 80, o.mood || 'smile');
    S('rect', { x: -w * 0.12, y: -h * 0.3, width: w * 0.24, height: h * 0.3, rx: 4, fill: '#c98a5a', stroke: OL, 'stroke-width': 2.4 }, g);
    return g;
  },
  cloud(parent, x, y, s = 1) {
    return S('g', { transform: `translate(${x} ${y}) scale(${s})`, html: '<g fill="#fff" opacity=".95"><circle cx="0" cy="0" r="18"/><circle cx="22" cy="-8" r="22"/><circle cx="46" cy="0" r="17"/><rect x="0" y="0" width="46" height="18" rx="9"/></g>' }, parent);
  },
  tree(parent, x, y, s = 1) {
    return S('g', { transform: `translate(${x} ${y}) scale(${s})`, html: `<rect x="-5" y="-26" width="10" height="26" rx="3" fill="#a8642c" stroke="${OL}" stroke-width="2"/><circle cx="0" cy="-44" r="24" fill="#6cc24a" stroke="${OL}" stroke-width="2.4"/><circle cx="-8" cy="-50" r="5" fill="#9fe07a"/>` }, parent);
  },
  star(parent, x, y, r = 14, fill = '#ffd23f') {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); }
    return S('path', { d: d + 'Z', fill, stroke: '#c98a00', 'stroke-width': 2, 'stroke-linejoin': 'round' }, parent);
  },
  // 震波圈圈（從震源往外擴散）
  rings(parent, x, y, color = '#ff6b4a') {
    const g = S('g', { 'pointer-events': 'none' }, parent);
    const cs = [0, 1, 2].map(() => S('circle', { cx: x, cy: y, r: 1, fill: 'none', stroke: color, 'stroke-width': 4, opacity: 0 }, g));
    g.update = (t, maxR = 120) => cs.forEach((c, i) => { const p = ((t * 0.6 + i / 3) % 1); c.setAttribute('r', 6 + p * maxR); c.setAttribute('opacity', (1 - p) * 0.8); });
    return g;
  },
  // 箭頭
  arrow(parent, x1, y1, x2, y2, color = '#ff6b4a', w = 8) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.2;
    const bx = x2 - Math.cos(a) * h, by = y2 - Math.sin(a) * h;
    const g = S('g', { 'pointer-events': 'none' }, parent);
    S('path', { d: `M${x1} ${y1} L${bx} ${by}`, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    S('path', { d: `M${x2} ${y2} L${bx + Math.cos(a + Math.PI / 2) * h * 0.7} ${by + Math.sin(a + Math.PI / 2) * h * 0.7} L${bx + Math.cos(a - Math.PI / 2) * h * 0.7} ${by + Math.sin(a - Math.PI / 2) * h * 0.7} Z`, fill: color, stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
    return g;
  },
  // 藍天＋草地背景（groundY 以下是土）
  sky(parent, groundY = 380, o = {}) {
    const g = S('g', {}, parent);
    S('rect', { x: 0, y: 0, width: 800, height: 500, fill: o.sky || '#cdeeff' }, g);
    if (o.clouds !== false) { Art.cloud(g, 90, 70, 1.1); Art.cloud(g, 560, 50, 0.9); }
    S('rect', { x: -40, y: groundY, width: 880, height: 520 - groundY, fill: o.soil || '#c98f5a' }, g);
    S('path', { d: `M-40 ${groundY + 14} V${groundY - 4} Q400 ${groundY - 14} 840 ${groundY - 4} V${groundY + 14} Z`, fill: o.grass || '#8fd65e', stroke: '#5fae3a', 'stroke-width': 3 }, g);
    return g;
  },
};

/* ---------- 圖示（100×100）：展品卡片、題目選項、集章冊 ---------- */
const ICON = {
  earth: `<circle cx="50" cy="50" r="40" fill="#6fc3f7" stroke="${OL}" stroke-width="3"/><path d="M24 38 Q30 22 46 24 Q52 34 42 42 Q34 52 26 48Z M58 54 Q72 46 80 58 Q78 74 64 78 Q54 68 58 54Z M60 20 Q70 18 76 26 Q70 32 62 28Z" fill="#8fd65e" stroke="#5fae3a" stroke-width="2"/><g transform="translate(50 54) scale(.8)">${Art.faceMarkup('smile')}</g>`,
  layers: `<circle cx="50" cy="50" r="40" fill="#6fc3f7" stroke="${OL}" stroke-width="3"/><path d="M22 36 Q30 20 44 26 Q40 40 28 44Z" fill="#8fd65e" stroke="#5fae3a" stroke-width="2"/><path d="M50 50 L90 50 A40 40 0 0 1 50 90 Z" fill="#a8642c" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M50 50 L85 50 A35 35 0 0 1 50 85 Z" fill="#ff8a3d"/><path d="M50 50 L72 50 A22 22 0 0 1 50 72 Z" fill="#ffd23f"/><path d="M50 50 L61 50 A11 11 0 0 1 50 61 Z" fill="#fff6c9"/>`,
  puzzle: `<circle cx="50" cy="50" r="40" fill="#6fc3f7" stroke="${OL}" stroke-width="3"/><path d="M22 34 Q34 18 50 22 L46 44 L26 52Z" fill="#8fd65e"/><path d="M56 24 Q76 26 84 44 L62 50 L52 42Z" fill="#ffd23f"/><path d="M28 58 L48 50 L60 56 L56 84 Q36 84 26 66Z" fill="#ff9f6b"/><path d="M66 56 L86 50 Q88 70 70 82 L62 80Z" fill="#c9a3ff"/><path d="M50 12 L46 44 L26 52 L12 56 M46 44 L62 50 L88 44 M48 50 L60 56 L56 88 M62 52 L66 56" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
  push: `<rect x="8" y="34" width="36" height="34" rx="6" fill="#f0a35a" stroke="${OL}" stroke-width="3"/><rect x="56" y="34" width="36" height="34" rx="6" fill="#8fc2e8" stroke="${OL}" stroke-width="3"/><path d="M44 30 l6 8 l-6 6 l8 8 l-6 8 l6 10" stroke="#ff4d4d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 82 H34 M28 76 l8 6 l-8 6 M86 82 H66 M72 76 l-8 6 l8 6" stroke="#ff6b4a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 20 l4 -8 M50 18 v-9 M60 20 l-4 -8" stroke="#ffb400" stroke-width="4" stroke-linecap="round"/>`,
  mountain: `<path d="M6 80 Q50 62 94 80 V92 H6Z" fill="#6fc3f7" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M22 78 L42 34 L52 50 L62 26 L80 78 Z" fill="#6cc24a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M57 38 L62 26 L67 40 L62 37Z M38 43 L42 34 L46 41 L42 40Z" fill="#fff"/><path d="M6 56 H20 M14 50 l8 6 l-8 6 M94 56 H80 M86 50 l-8 6 l8 6" stroke="#ff6b4a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  wave: `<rect x="8" y="14" width="84" height="72" rx="16" fill="#eaf6ff" stroke="${OL}" stroke-width="3"/><path d="M14 50 H26 L31 36 L38 66 L46 22 L54 78 L62 30 L68 60 L73 46 L78 50 H88" stroke="#ff4d4d" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  race: `<path d="M8 32 q8 -12 16 0 t16 0 t16 0" stroke="#ff9f1c" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="72" cy="30" r="15" fill="#ffd23f" stroke="${OL}" stroke-width="3"/><text x="72" y="37" text-anchor="middle" font-size="20" font-weight="900" fill="${OL}">P</text><path d="M8 72 q6 -18 12 0 t12 0" stroke="#3d9bf0" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="70" r="15" fill="#8fd0ff" stroke="${OL}" stroke-width="3"/><text x="50" y="77" text-anchor="middle" font-size="20" font-weight="900" fill="${OL}">S</text><path d="M84 54 V92 M84 56 h10 l-3 5 l3 5 h-10" stroke="${OL}" stroke-width="3" fill="#ff6b4a" stroke-linejoin="round"/>`,
  seismo: `<path d="M14 88 H86 M22 88 V16 H66" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 16 V44" stroke="${OL}" stroke-width="2.5"/><circle cx="58" cy="52" r="11" fill="#8a8fa8" stroke="${OL}" stroke-width="3"/><path d="M58 63 V70" stroke="#ff4d4d" stroke-width="4" stroke-linecap="round"/><rect x="34" y="70" width="52" height="14" rx="4" fill="#fff" stroke="${OL}" stroke-width="3"/><path d="M38 77 h8 l3 -4 l4 8 l4 -8 l4 8 l3 -4 h14" stroke="#ff4d4d" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`,
  rings: `<circle cx="34" cy="62" r="30" fill="none" stroke="#ffb199" stroke-width="4"/><circle cx="34" cy="62" r="19" fill="none" stroke="#ff8a6b" stroke-width="4"/><circle cx="34" cy="62" r="8" fill="#ff4d4d" stroke="${OL}" stroke-width="2.4"/><rect x="66" y="40" width="24" height="20" rx="3" fill="#fff3d6" stroke="${OL}" stroke-width="3"/><path d="M62 42 L78 26 L94 42Z" fill="#f0674f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`,
  pin: `<circle cx="30" cy="34" r="20" fill="none" stroke="#8fd0ff" stroke-width="3.5"/><circle cx="68" cy="38" r="22" fill="none" stroke="#ffd23f" stroke-width="3.5"/><circle cx="46" cy="70" r="20" fill="none" stroke="#b9f09a" stroke-width="3.5"/><path d="M50 62 Q36 44 38 36 Q40 24 50 24 Q60 24 62 36 Q64 44 50 62Z" fill="#ff4d4d" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="38" r="5" fill="#fff"/>`,
  tower: `<path d="M12 90 H88" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M30 90 V14 H70 V90 M30 40 H70 M30 65 H70" stroke="#c98a5a" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M30 90 V14 H70 V90 M30 40 H70 M30 65 H70" stroke="${OL}" stroke-width="1.5" fill="none"/><path d="M30 14 L70 40 M70 40 L30 65 M30 65 L70 90" stroke="#ff6b4a" stroke-width="5" stroke-linecap="round"/>`,
  ball101: `<path d="M12 92 H88" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M38 92 L34 62 H66 L62 92Z M36 62 L32 36 H68 L64 62Z" fill="#8fd6c9" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M34 36 L38 20 H62 L66 36Z" fill="#b6ece2" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M50 20 V4" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M50 36 V46" stroke="${OL}" stroke-width="2"/><circle cx="50" cy="52" r="8.5" fill="#ffd23f" stroke="#c98a00" stroke-width="2.6"/><circle cx="47" cy="49" r="2.4" fill="#fff"/>`,
  sink: `<path d="M4 64 H96 V94 H4Z" fill="#e8c98a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><g transform="rotate(-14 50 60)"><rect x="32" y="34" width="38" height="34" rx="4" fill="#fff3d6" stroke="${OL}" stroke-width="3"/><path d="M26 36 L51 14 L76 36Z" fill="#f0674f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><g transform="translate(51 50) scale(.55)">${Art.faceMarkup('wow')}</g></g><path d="M14 80 q4 -8 8 0 q-4 6 -8 0 M80 82 q4 -8 8 0 q-4 6 -8 0 M46 86 q4 -8 8 0 q-4 6 -8 0" fill="#6fc3f7" stroke="#3d9bf0" stroke-width="1.6"/>`,
  spring: `<path d="M6 92 H94" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><rect x="26" y="34" width="48" height="34" rx="4" fill="#fff3d6" stroke="${OL}" stroke-width="3"/><path d="M20 36 L50 12 L80 36Z" fill="#8a6cf0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><g transform="translate(50 50) scale(.6)">${Art.faceMarkup('happy')}</g><g fill="#3d3d4a" stroke="${OL}" stroke-width="2"><rect x="28" y="70" width="16" height="6" rx="2"/><rect x="28" y="78" width="16" height="6" rx="2"/><rect x="28" y="86" width="16" height="5" rx="2"/><rect x="56" y="70" width="16" height="6" rx="2"/><rect x="56" y="78" width="16" height="6" rx="2"/><rect x="56" y="86" width="16" height="5" rx="2"/></g>`,
  table: `<rect x="10" y="26" width="80" height="12" rx="5" fill="#c98a5a" stroke="${OL}" stroke-width="3"/><path d="M18 38 V90 M82 38 V90" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M18 38 V90 M82 38 V90" stroke="#c98a5a" stroke-width="5" stroke-linecap="round"/><g transform="translate(22 42) scale(.56 .72)">${Art.kidCrouchMarkup({ shirt: '#ffd23f' })}</g>`,
  shelf: `<rect x="24" y="10" width="46" height="82" rx="4" fill="#d9a066" stroke="${OL}" stroke-width="3"/><path d="M24 36 H70 M24 62 H70" stroke="${OL}" stroke-width="3"/><rect x="30" y="16" width="8" height="18" fill="#ff6b6b" stroke="${OL}" stroke-width="1.6"/><rect x="40" y="20" width="8" height="14" fill="#6fc3f7" stroke="${OL}" stroke-width="1.6"/><rect x="50" y="14" width="10" height="20" fill="#8fd65e" stroke="${OL}" stroke-width="1.6"/><rect x="32" y="44" width="10" height="16" fill="#ffd23f" stroke="${OL}" stroke-width="1.6"/><rect x="46" y="42" width="8" height="18" fill="#c9a3ff" stroke="${OL}" stroke-width="1.6"/><path d="M78 30 L94 58 H62Z" fill="#ffd23f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M78 39 V48" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><circle cx="78" cy="53" r="2.2" fill="${OL}"/>`,
  bag: `<path d="M34 26 Q34 10 50 10 Q66 10 66 26" stroke="${OL}" stroke-width="5" fill="none"/><rect x="20" y="24" width="60" height="68" rx="16" fill="#ff6b4a" stroke="${OL}" stroke-width="3"/><rect x="30" y="52" width="40" height="28" rx="8" fill="#ff9478" stroke="${OL}" stroke-width="3"/><path d="M20 44 H80" stroke="${OL}" stroke-width="3"/><path d="M44 34 H56 M50 28 V40" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="66" r="3" fill="#ffd23f" stroke="${OL}" stroke-width="1.6"/>`,
  tsunami: `<path d="M4 92 V50 Q18 16 46 22 Q62 26 60 42 Q50 34 40 42 Q34 54 46 62 Q60 68 70 92Z" fill="#3d9bf0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M46 22 Q62 26 60 42 Q52 32 42 38" fill="#fff" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M62 92 Q78 60 96 58 V92Z" fill="#6cc24a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M84 58 V40 h10 l-3 4 l3 4 h-10" stroke="${OL}" stroke-width="2.6" fill="#ff6b4a" stroke-linejoin="round"/>`,
  helmet: `<path d="M16 62 Q18 20 50 20 Q82 20 84 62 Z" fill="#ffd23f" stroke="#c98a00" stroke-width="3" stroke-linejoin="round"/><path d="M42 22 Q50 18 58 22 V58 H42Z" fill="#ffe680"/><path d="M8 62 Q50 50 92 62 Q93 72 86 71 Q50 60 14 71 Q7 72 8 62Z" fill="#ffbf1f" stroke="#c98a00" stroke-width="3" stroke-linejoin="round"/><path d="M40 38 H60 M50 28 V48" stroke="#2bb673" stroke-width="6" stroke-linecap="round"/>`,
  /* --- 題目選項用 --- */
  ironball: `<circle cx="50" cy="52" r="34" fill="#ffb347" stroke="${OL}" stroke-width="3"/><circle cx="50" cy="52" r="20" fill="#fff0a8"/><path d="M30 14 q-5 -8 0 -12 M50 10 q-5 -8 0 -12 M70 14 q-5 -8 0 -12" stroke="#ff6b4a" stroke-width="4" fill="none" stroke-linecap="round" transform="translate(0 6)"/><g transform="translate(50 54) scale(.7)">${Art.faceMarkup('brave')}</g>`,
  drop: `<path d="M50 10 Q78 46 78 62 A28 28 0 0 1 22 62 Q22 46 50 10Z" fill="#6fc3f7" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M36 60 Q36 72 46 76" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><g transform="translate(52 58) scale(.6)">${Art.faceMarkup('smile')}</g>`,
  hole: `<circle cx="50" cy="50" r="38" fill="#cfd4e6" stroke="${OL}" stroke-width="3"/><circle cx="50" cy="50" r="24" fill="#3d3d4a"/><path d="M36 42 Q50 30 64 42" stroke="#6b6b80" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  ox: Art.mooMarkup('happy'),
  wind: `<path d="M10 36 H60 Q74 36 72 24 Q70 14 60 18 M10 54 H78 Q92 54 90 66 Q88 76 78 72 M10 72 H46 Q56 72 54 82" stroke="#6fc3f7" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  rain: `<g fill="#cfd8ea" stroke="${OL}" stroke-width="3"><path d="M26 50 Q10 50 12 36 Q14 24 28 26 Q34 10 52 14 Q66 8 72 24 Q90 24 88 40 Q86 50 74 50Z" stroke-linejoin="round"/></g><path d="M30 62 l-5 14 M48 62 l-5 14 M66 62 l-5 14 M38 78 l-4 12 M58 78 l-4 12" stroke="#3d9bf0" stroke-width="5" stroke-linecap="round"/>`,
  people: `<g transform="translate(-4 14) scale(.56)">${Art.kidMarkup({ shirt: '#6fc3f7' })}</g><g transform="translate(46 14) scale(.56)">${Art.kidMarkup({ shirt: '#ffd23f', hair: '#3b2a2a', girl: true })}</g><g transform="translate(20 34) scale(.6)">${Art.kidMarkup({ shirt: '#ff8fbf', hair: '#8a4f1e' })}</g>`,
  letterP: `<circle cx="50" cy="50" r="38" fill="#ffd23f" stroke="${OL}" stroke-width="3"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="900" fill="${OL}">P</text>`,
  letterS: `<circle cx="50" cy="50" r="38" fill="#8fd0ff" stroke="${OL}" stroke-width="3"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="900" fill="${OL}">S</text>`,
  same: `<rect x="10" y="20" width="80" height="60" rx="16" fill="#fff" stroke="${OL}" stroke-width="3"/><path d="M30 42 H70 M30 60 H70" stroke="#8a6cf0" stroke-width="8" stroke-linecap="round"/>`,
  weight: `<path d="M50 6 V34" stroke="${OL}" stroke-width="3"/><path d="M30 34 H70 L80 86 H20Z" fill="#8a8fa8" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><g transform="translate(50 62) scale(.7)">${Art.faceMarkup('sleep')}</g>`,
  paper: `<rect x="18" y="14" width="64" height="72" rx="6" fill="#fff" stroke="${OL}" stroke-width="3"/><path d="M28 34 H72 M28 50 H72 M28 66 H56" stroke="#b9c2d8" stroke-width="4" stroke-linecap="round"/>`,
  desk: `<rect x="10" y="30" width="80" height="12" rx="5" fill="#c98a5a" stroke="${OL}" stroke-width="3"/><path d="M20 42 V88 M80 42 V88" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M20 42 V88 M80 42 V88" stroke="#c98a5a" stroke-width="5" stroke-linecap="round"/>`,
  small: `<circle cx="50" cy="56" r="14" fill="#b9f09a" stroke="${OL}" stroke-width="3"/><path d="M26 30 l-8 -8 M74 30 l8 -8" stroke="#8fd65e" stroke-width="5" stroke-linecap="round"/><g transform="translate(50 57) scale(.42)">${Art.faceMarkup('happy')}</g>`,
  big: `<circle cx="50" cy="52" r="30" fill="#ff8a6b" stroke="${OL}" stroke-width="3"/><path d="M12 22 l-6 -10 M24 12 l-3 -10 M88 22 l6 -10 M76 12 l3 -10 M8 60 H0 M92 60 H100" stroke="#ff4d4d" stroke-width="5" stroke-linecap="round"/><g transform="translate(50 54) scale(.8)">${Art.faceMarkup('wow')}</g>`,
  num1: `<circle cx="50" cy="50" r="38" fill="#ffe9a6" stroke="${OL}" stroke-width="3"/><text x="50" y="68" text-anchor="middle" font-size="52" font-weight="900" fill="${OL}">1</text>`,
  num2: `<circle cx="50" cy="50" r="38" fill="#cdeeff" stroke="${OL}" stroke-width="3"/><text x="50" y="68" text-anchor="middle" font-size="52" font-weight="900" fill="${OL}">2</text>`,
  num3: `<circle cx="50" cy="50" r="38" fill="#d9f6c8" stroke="${OL}" stroke-width="3"/><text x="50" y="68" text-anchor="middle" font-size="52" font-weight="900" fill="${OL}">3</text>`,
  triangle: `<path d="M50 12 L90 84 H10Z" fill="#ffd23f" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><g transform="translate(50 62) scale(.7)">${Art.faceMarkup('brave')}</g>`,
  square: `<rect x="16" y="16" width="68" height="68" rx="4" fill="#8fd0ff" stroke="${OL}" stroke-width="4"/><g transform="translate(50 52) scale(.7)">${Art.faceMarkup('smile')}</g>`,
  slanted: `<path d="M30 18 H90 L70 82 H10Z" fill="#ffb7c0" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><g transform="translate(50 52) scale(.7)">${Art.faceMarkup('dizzy')}</g>`,
  opposite: `<path d="M48 34 H14 M24 24 l-12 10 l12 10" stroke="#ff9f1c" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 68 H86 M76 58 l12 10 l-12 10" stroke="#3d9bf0" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  sameway: `<path d="M20 34 H78 M66 24 l12 10 l-12 10" stroke="#ff9f1c" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 68 H78 M66 58 l12 10 l-12 10" stroke="#3d9bf0" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  still: `<circle cx="50" cy="50" r="30" fill="#ffd23f" stroke="#c98a00" stroke-width="3"/><g transform="translate(50 52) scale(.8)">${Art.faceMarkup('sleep')}</g><text x="78" y="26" font-size="20" font-weight="900" fill="#8a8fa8">z</text>`,
  mud: `<path d="M8 60 Q20 46 34 58 Q50 44 66 58 Q80 46 92 60 V88 H8Z" fill="#b98a5a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M20 72 q8 -6 16 0 M52 76 q8 -6 16 0" stroke="#8a5f38" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="36" r="6" fill="#b98a5a" stroke="${OL}" stroke-width="2"/><circle cx="62" cy="30" r="4.5" fill="#b98a5a" stroke="${OL}" stroke-width="2"/>`,
  stone: `<path d="M14 78 L22 38 L46 22 L76 30 L88 62 L78 82Z" fill="#b9bfd0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M46 22 L52 48 L88 62 M52 48 L22 38" stroke="#8a8fa8" stroke-width="2.5" fill="none"/>`,
  ice: `<path d="M18 30 L60 20 L84 34 V74 L44 86 L18 72Z" fill="#cdeeff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M18 30 L44 42 L84 34 M44 42 V86" stroke="#8fc2e8" stroke-width="2.5" fill="none"/><path d="M26 44 l6 3 M26 54 l10 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  rubber: `<g stroke="${OL}" stroke-width="3"><rect x="18" y="62" width="64" height="12" rx="4" fill="#3d3d4a"/><rect x="18" y="46" width="64" height="12" rx="4" fill="#3d3d4a"/><rect x="18" y="30" width="64" height="12" rx="4" fill="#3d3d4a"/><rect x="12" y="76" width="76" height="10" rx="3" fill="#b9bfd0"/><rect x="12" y="18" width="76" height="10" rx="3" fill="#b9bfd0"/></g>`,
  glue: `<path d="M38 12 H62 L58 30 H42Z" fill="#ff6b4a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><rect x="30" y="30" width="40" height="56" rx="8" fill="#fff" stroke="${OL}" stroke-width="3"/><rect x="30" y="46" width="40" height="22" fill="#ffd23f" stroke="${OL}" stroke-width="2"/>`,
  jump: `<rect x="30" y="20" width="40" height="30" rx="4" fill="#fff3d6" stroke="${OL}" stroke-width="3"/><path d="M24 22 L50 2 L76 22Z" fill="#f0674f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M36 60 v14 M50 58 v18 M64 60 v14" stroke="#8a6cf0" stroke-width="5" stroke-linecap="round"/><path d="M14 92 H86" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`,
  run: `<g transform="translate(8 6) scale(.8) rotate(-10 50 60)">${Art.kidMarkup({ shirt: '#6fc3f7', mood: 'wow' })}</g><path d="M78 30 h16 M74 46 h20 M78 62 h16" stroke="#b9c2d8" stroke-width="5" stroke-linecap="round"/>`,
  elevator: `<rect x="18" y="12" width="64" height="78" rx="6" fill="#cfd8ea" stroke="${OL}" stroke-width="3"/><rect x="26" y="24" width="23" height="62" fill="#eef3fb" stroke="${OL}" stroke-width="2.4"/><rect x="51" y="24" width="23" height="62" fill="#eef3fb" stroke="${OL}" stroke-width="2.4"/><path d="M44 14 l6 -8 l6 8Z" fill="#ff6b4a"/>`,
  lowshelf: `<rect x="22" y="10" width="56" height="82" rx="4" fill="#d9a066" stroke="${OL}" stroke-width="3"/><path d="M22 36 H78 M22 62 H78" stroke="${OL}" stroke-width="3"/><circle cx="50" cy="78" r="11" fill="#8a8fa8" stroke="${OL}" stroke-width="3"/><path d="M50 40 V56 M43 50 l7 7 l7 -7" stroke="#2bb673" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  highshelf: `<rect x="22" y="22" width="56" height="70" rx="4" fill="#d9a066" stroke="${OL}" stroke-width="3"/><path d="M22 46 H78 M22 68 H78" stroke="${OL}" stroke-width="3"/><circle cx="50" cy="12" r="11" fill="#8a8fa8" stroke="${OL}" stroke-width="3"/>`,
  bed: `<rect x="8" y="52" width="84" height="24" rx="6" fill="#8fd0ff" stroke="${OL}" stroke-width="3"/><rect x="12" y="42" width="26" height="16" rx="6" fill="#fff" stroke="${OL}" stroke-width="3"/><path d="M10 76 V88 M90 76 V88" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><circle cx="62" cy="22" r="11" fill="#8a8fa8" stroke="${OL}" stroke-width="3"/><path d="M62 34 v8" stroke="#ff4d4d" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 5"/>`,
  whistle: `<path d="M12 34 H56 Q84 34 84 58 Q84 82 60 82 Q36 82 36 58 V50 H12Z" fill="#ffd23f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="58" r="9" fill="#fff" stroke="${OL}" stroke-width="3"/><path d="M74 22 l6 -10 M86 30 l10 -6 M62 20 l-2 -11" stroke="#ff6b4a" stroke-width="4" stroke-linecap="round"/>`,
  shout: `<g transform="translate(-6 8) scale(.84)">${Art.kidMarkup({ shirt: '#8fd65e', mood: 'wow' })}</g><path d="M76 32 l14 -8 M80 46 h16 M76 60 l14 8" stroke="#ff6b4a" stroke-width="5" stroke-linecap="round"/>`,
  sleepy: `<g transform="translate(4 8) scale(.84)">${Art.kidMarkup({ shirt: '#c9a3ff', mood: 'sleep' })}</g><text x="72" y="30" font-size="22" font-weight="900" fill="#8a8fa8">Z</text><text x="84" y="16" font-size="14" font-weight="900" fill="#8a8fa8">z</text>`,
  hill: `<path d="M4 90 Q30 20 60 18 Q84 20 96 90Z" fill="#6cc24a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M58 20 V2 h14 l-4 5 l4 5 h-14" stroke="${OL}" stroke-width="2.6" fill="#ff6b4a" stroke-linejoin="round"/><path d="M30 78 L48 46 M40 46 h9 v9" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  seawatch: `<path d="M4 92 V60 Q16 44 30 54 Q40 62 52 54 Q66 44 78 56 Q88 64 96 58 V92Z" fill="#3d9bf0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="28" rx="26" ry="15" fill="#fff" stroke="${OL}" stroke-width="3"/><circle cx="50" cy="28" r="9" fill="#3b2a2a"/><circle cx="47" cy="25" r="3" fill="#fff"/>`,
  beach: `<path d="M4 92 V70 Q50 58 96 70 V92Z" fill="#f2d79a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M50 70 V26" stroke="${OL}" stroke-width="4"/><path d="M18 34 Q50 4 82 34 Q66 28 50 34 Q34 28 18 34Z" fill="#ff6b4a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="72" cy="76" rx="12" ry="5" fill="#8fd0ff" stroke="${OL}" stroke-width="2.4"/>`,
  thunder: `<g fill="#cfd8ea" stroke="${OL}" stroke-width="3"><path d="M26 46 Q10 46 12 32 Q14 20 28 22 Q34 6 52 10 Q66 4 72 20 Q90 20 88 36 Q86 46 74 46Z" stroke-linejoin="round"/></g><path d="M52 46 L38 68 H50 L42 92 L66 62 H54 L62 46Z" fill="#ffd23f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`,
  check: `<circle cx="50" cy="50" r="38" fill="#2bb673" stroke="#168a52" stroke-width="3"/><path d="M30 52 L44 66 L72 34" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const icon = (name, cls = '') => `<svg viewBox="0 0 100 100" class="ico ${cls}" aria-hidden="true">${ICON[name] || ''}</svg>`;
// 把圖示畫到場景裡：中心在 (x,y)，邊長 size
function iconAt(parent, name, x, y, size = 60) {
  return S('g', { transform: `translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})`, html: ICON[name] || '' }, parent);
}
