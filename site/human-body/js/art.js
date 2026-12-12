/* 人體探險館 — 插圖：喵博士、小朋友身體圖、器官貼紙、小道具（Q 版日系，全部用 SVG 畫） */
'use strict';

const Art = {
  // 圓圓的可愛臉：兩顆眼睛、小嘴、腮紅。s 是大小倍率。
  face(cx, cy, s = 1, mood = 'smile') {
    const e = 9 * s, ey = cy - 2 * s;
    const mouth = mood === 'open'
      ? `<ellipse cx="${cx}" cy="${cy + 7 * s}" rx="${3.6 * s}" ry="${4.4 * s}" fill="#7a2f3a"/>`
      : mood === 'sad'
        ? `<path d="M${cx - 4 * s} ${cy + 8 * s} Q${cx} ${cy + 4 * s} ${cx + 4 * s} ${cy + 8 * s}" stroke="#4a3320" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round"/>`
        : `<path d="M${cx - 4.5 * s} ${cy + 5 * s} Q${cx} ${cy + 10 * s} ${cx + 4.5 * s} ${cy + 5 * s}" stroke="#4a3320" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round"/>`;
    return `<g class="face"><ellipse cx="${cx - e}" cy="${ey}" rx="${2.8 * s}" ry="${3.6 * s}" fill="#3a2a22"/><ellipse cx="${cx + e}" cy="${ey}" rx="${2.8 * s}" ry="${3.6 * s}" fill="#3a2a22"/>`
      + `<circle cx="${cx - e - 0.9 * s}" cy="${ey - 1.3 * s}" r="${1.1 * s}" fill="#fff"/><circle cx="${cx + e - 0.9 * s}" cy="${ey - 1.3 * s}" r="${1.1 * s}" fill="#fff"/>`
      + mouth
      + `<ellipse cx="${cx - e - 5 * s}" cy="${cy + 4 * s}" rx="${3.6 * s}" ry="${2.2 * s}" fill="#ff8fa8" opacity=".55"/><ellipse cx="${cx + e + 5 * s}" cy="${cy + 4 * s}" rx="${3.6 * s}" ry="${2.2 * s}" fill="#ff8fa8" opacity=".55"/></g>`;
  },
  sparkle(x, y, r = 6, fill = '#ffd23f') {
    return `<path d="M${x} ${y - r} Q${x + r * .18} ${y - r * .18} ${x + r} ${y} Q${x + r * .18} ${y + r * .18} ${x} ${y + r} Q${x - r * .18} ${y + r * .18} ${x - r} ${y} Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${fill}"/>`;
  },

  /* ---------- 喵博士（和博物館首頁、科學實驗室同一位） ---------- */
  mascotInner: `<ellipse cx="50" cy="96.5" rx="27" ry="3.6" fill="#28385a" opacity=".16"/><path d="M74 86 Q92 84 90 68 Q89 60 83 62" stroke="#c46a1c" stroke-width="8.5" fill="none" stroke-linecap="round"/><path d="M74 86 Q92 84 90 68 Q89 60 83 62" stroke="#ffb54d" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M30 96 Q28 76 38 70 L62 70 Q72 76 70 96 Z" fill="#ffffff" stroke="#a9b8d0" stroke-width="2"/><path d="M61 72 Q69 78 69 96 L60 96 Q62 84 61 72Z" fill="#dfe7f3"/><path d="M50 72 L50 96" stroke="#a9b8d0" stroke-width="1.8"/><path d="M42 70 L50 80 L58 70" fill="#ffe3cf" stroke="#a9b8d0" stroke-width="1.6" stroke-linejoin="round"/><path d="M47 76 L50 80 L53 76 L50 74Z" fill="#ff6b8a"/><rect x="54.5" y="84" width="9" height="7" rx="1.5" fill="#e8f0fb" stroke="#a9b8d0" stroke-width="1.2"/><path d="M57 84 L57 79.5 M60 84 L60 78" stroke="#4dabf7" stroke-width="2" stroke-linecap="round"/><ellipse cx="34.5" cy="88" rx="5.5" ry="4.5" fill="#ffc97a" stroke="#c46a1c" stroke-width="1.6"/><path d="M15 32 L19 2 L43 20 Z" fill="#ffb54d" stroke="#c46a1c" stroke-width="2" stroke-linejoin="round"/><path d="M85 32 L81 2 L57 20 Z" fill="#f2992f" stroke="#c46a1c" stroke-width="2" stroke-linejoin="round"/><path d="M21 25 L22.5 11 L34 20 Z" fill="#ffc9d6"/><path d="M79 25 L77.5 11 L66 20 Z" fill="#f4b0c2"/><ellipse cx="50" cy="44" rx="37" ry="30" fill="#ffb54d" stroke="#c46a1c" stroke-width="2"/><path d="M72 20 Q92 42 78 66 Q68 74 52 74 Q80 56 72 20Z" fill="#f2992f"/><path d="M13 46 Q19 44 23 48 M87 46 Q81 44 77 48" stroke="#d9771f" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="59" rx="16" ry="10.5" fill="#fff4e4"/><path d="M17 26 Q50 12 83 26" stroke="#3b5bdb" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="37" cy="20" r="9" fill="#cfe9ff" stroke="#3b5bdb" stroke-width="3"/><circle cx="63" cy="20" r="9" fill="#cfe9ff" stroke="#3b5bdb" stroke-width="3"/><path d="M32.5 16.5 Q35 13.5 39 14 M58.5 16.5 Q61 13.5 65 14" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="36" cy="44" rx="7.2" ry="8.8" fill="#2b2238"/><ellipse cx="36" cy="45.2" rx="5.8" ry="7" fill="#2fa37f"/><ellipse cx="36" cy="45.8" rx="2.9" ry="3.7" fill="#2b2238" opacity=".85"/><ellipse cx="33.8" cy="41.2" rx="3" ry="3" fill="#fff"/><circle cx="38.7" cy="47.7" r="1.4" fill="#fff" opacity=".9"/><path d="M27.6 39.6 Q36 33.3 44.4 39.6" stroke="#2b2238" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="64" cy="44" rx="7.2" ry="8.8" fill="#2b2238"/><ellipse cx="64" cy="45.2" rx="5.8" ry="7" fill="#2fa37f"/><ellipse cx="64" cy="45.8" rx="2.9" ry="3.7" fill="#2b2238" opacity=".85"/><ellipse cx="61.8" cy="41.2" rx="3" ry="3" fill="#fff"/><circle cx="66.7" cy="47.7" r="1.4" fill="#fff" opacity=".9"/><path d="M55.6 39.6 Q64 33.3 72.4 39.6" stroke="#2b2238" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M47.3 54.5 L52.7 54.5 L50 57.4 Z" fill="#ff6b8a" stroke="#d94a6b" stroke-width="1" stroke-linejoin="round"/><path d="M44.5 59.5 Q47.3 63.5 50 59.6 Q52.7 63.5 55.5 59.5" stroke="#5a2a2a" stroke-width="1.8" fill="#ff9fb2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 54 L24 56 M9 61 L24 60 M92 54 L76 56 M91 61 L76 60" stroke="#b5641c" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="24" cy="56" rx="6" ry="3.4" fill="#ff9fb5" opacity=".62"/><ellipse cx="76" cy="56" rx="6" ry="3.4" fill="#ff9fb5" opacity=".62"/><ellipse cx="65.5" cy="88" rx="5.5" ry="4.5" fill="#f2b05c" stroke="#c46a1c" stroke-width="1.6"/>`,
  mascot() { return `<svg viewBox="0 0 100 100" class="mascot" aria-hidden="true">${this.mascotInner}</svg>`; },

  /* ---------- 器官貼紙（100×100） ---------- */
  icons: {
    bones: () => `<g transform="rotate(-38 50 50)"><rect x="18" y="41" width="64" height="18" rx="9" fill="#fffaf0" stroke="#c9b79a" stroke-width="3"/><circle cx="18" cy="40" r="11" fill="#fffaf0" stroke="#c9b79a" stroke-width="3"/><circle cx="18" cy="60" r="11" fill="#fffaf0" stroke="#c9b79a" stroke-width="3"/><circle cx="82" cy="40" r="11" fill="#fffaf0" stroke="#c9b79a" stroke-width="3"/><circle cx="82" cy="60" r="11" fill="#fffaf0" stroke="#c9b79a" stroke-width="3"/><rect x="16" y="43.5" width="68" height="13" rx="6" fill="#fffaf0"/></g>${Art.face(50, 50, .95)}`,
    muscle: () => `<path d="M20 74 L56 74 L66 30" stroke="#d99a5b" stroke-width="27" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 74 L56 74 L66 30" stroke="#ffcf9f" stroke-width="21" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="67" cy="24" r="13" fill="#ffcf9f" stroke="#d99a5b" stroke-width="3"/><path d="M60 21h14M61 27h12" stroke="#d99a5b" stroke-width="2" stroke-linecap="round"/><ellipse cx="38" cy="62" rx="18" ry="12" fill="#ff7b7b" stroke="#d94a55" stroke-width="3"/>${Art.face(38, 61, .7)}${Art.sparkle(86, 50, 7)}${Art.sparkle(14, 40, 5)}`,
    brain: () => `<path d="M50 20 C40 10 22 16 22 30 C10 34 10 54 22 58 C22 74 40 80 50 72 C60 80 78 74 78 58 C90 54 90 34 78 30 C78 16 60 10 50 20Z" fill="#ffb3c7" stroke="#e27a98" stroke-width="3" stroke-linejoin="round"/><path d="M50 22 V70 M34 26 Q28 34 36 38 M66 26 Q72 34 64 38 M30 60 Q36 66 42 60 M70 60 Q64 66 58 60" stroke="#e27a98" stroke-width="2.4" fill="none" stroke-linecap="round"/>${Art.face(50, 46, .95)}${Art.sparkle(86, 18, 7)}`,
    heart: () => `<path d="M50 86 C8 58 10 20 34 20 C44 20 50 28 50 34 C50 28 56 20 66 20 C90 20 92 58 50 86Z" fill="#ff5f7e" stroke="#d43d60" stroke-width="3.2" stroke-linejoin="round"/><path d="M26 34 Q28 26 36 26" stroke="#ffc1cf" stroke-width="4" fill="none" stroke-linecap="round"/>${Art.face(50, 48, 1)}`,
    lungs: () => `<path d="M50 10 V40 M50 40 L38 50 M50 40 L62 50" stroke="#8fb8e8" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 32 C22 30 12 58 16 84 C30 92 46 84 46 66Z" fill="#ffa3b5" stroke="#e0708a" stroke-width="3" stroke-linejoin="round"/><path d="M56 32 C78 30 88 58 84 84 C70 92 54 84 54 66Z" fill="#ffa3b5" stroke="#e0708a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="31" cy="60" rx="2.8" ry="3.6" fill="#3a2a22"/><ellipse cx="69" cy="60" rx="2.8" ry="3.6" fill="#3a2a22"/><circle cx="30.2" cy="58.7" r="1.1" fill="#fff"/><circle cx="68.2" cy="58.7" r="1.1" fill="#fff"/><ellipse cx="25" cy="67" rx="4" ry="2.4" fill="#ff7d9a" opacity=".6"/><ellipse cx="75" cy="67" rx="4" ry="2.4" fill="#ff7d9a" opacity=".6"/>`,
    digest: () => `<path d="M38 8 C40 26 30 32 26 50 C22 76 50 90 70 78 C88 66 84 42 68 40 C58 39 54 28 54 8" fill="#ffc078" stroke="#e8963a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 54 Q44 48 52 56" stroke="#ffe0b0" stroke-width="4" fill="none" stroke-linecap="round"/>${Art.face(52, 60, .95)}`,
    eye: () => `<path d="M6 52 Q50 12 94 52 Q50 90 6 52Z" fill="#fff" stroke="#4a3320" stroke-width="3.4" stroke-linejoin="round"/><circle cx="50" cy="51" r="21" fill="#4dabf7" stroke="#2b7fc4" stroke-width="2.5"/><circle cx="50" cy="51" r="10.5" fill="#22252f"/><circle cx="43" cy="44" r="5" fill="#fff"/><circle cx="56" cy="57" r="2.2" fill="#fff" opacity=".9"/><path d="M22 30 L16 20 M38 22 L35 10 M62 22 L65 10 M78 30 L84 20" stroke="#4a3320" stroke-width="3" stroke-linecap="round"/>`,
    ear: () => `<path d="M58 10 C32 10 22 32 26 54 C28 66 40 70 42 82 C44 94 64 94 66 78 C68 62 84 56 84 34 C84 20 72 10 58 10Z" fill="#ffcf9f" stroke="#d99a5b" stroke-width="3.2" stroke-linejoin="round"/><path d="M40 44 C38 28 50 22 60 24 C72 26 74 40 66 48 C60 54 56 58 56 68" stroke="#d99a5b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 36 Q6 50 14 64 M6 28 Q-6 50 6 72" stroke="#4dabf7" stroke-width="3.4" fill="none" stroke-linecap="round" transform="translate(4 0)"/>`,
    senses: () => `<path d="M30 52 V28 a6 6 0 0 1 12 0 V20 a6 6 0 0 1 12 0 V24 a6 6 0 0 1 12 0 V34 a6 6 0 0 1 12 0 V62 C78 82 66 92 50 92 C38 92 30 84 24 72 L14 54 a6.5 6.5 0 0 1 11 -6Z" fill="#ffcf9f" stroke="#d99a5b" stroke-width="3" stroke-linejoin="round"/>${Art.face(52, 64, .85)}${Art.sparkle(88, 18, 8)}${Art.sparkle(14, 22, 6, '#ff8fbf')}${Art.sparkle(90, 78, 5, '#4dabf7')}`,
    teeth: () => `<path d="M28 20 C38 10 44 20 50 20 C56 20 62 10 72 20 C84 32 78 48 74 60 C72 72 70 88 62 88 C54 88 58 66 50 66 C42 66 46 88 38 88 C30 88 28 72 26 60 C22 48 16 32 28 20Z" fill="#ffffff" stroke="#9db8d6" stroke-width="3.2" stroke-linejoin="round"/><path d="M30 30 Q32 24 38 24" stroke="#dcebfa" stroke-width="4" fill="none" stroke-linecap="round"/>${Art.face(50, 42, .95)}${Art.sparkle(86, 20, 8, '#7fd4ff')}${Art.sparkle(12, 70, 5, '#7fd4ff')}`,
    blood: () => `<circle cx="74" cy="72" r="19" fill="#ff5f6b" stroke="#c93a47" stroke-width="3"/><ellipse cx="74" cy="72" rx="9" ry="8" fill="#e94a58"/><path d="M42 12 C52 8 58 16 66 18 C78 22 80 34 76 42 C82 54 72 66 62 66 C56 76 42 78 34 70 C22 72 12 62 16 50 C8 42 12 28 22 26 C24 16 34 10 42 12Z" fill="#f6f8ff" stroke="#9aa9d8" stroke-width="3" stroke-linejoin="round"/>${Art.face(45, 42, 1)}`,
    kidney: () => `<path d="M40 10 C16 12 10 46 20 70 C28 90 56 90 62 74 C66 62 52 60 52 48 C52 38 66 34 62 22 C58 12 50 9 40 10Z" fill="#d9817a" stroke="#a8514b" stroke-width="3.2" stroke-linejoin="round"/><path d="M26 30 Q24 22 32 20" stroke="#f0aea8" stroke-width="4" fill="none" stroke-linecap="round"/>${Art.face(36, 48, .9)}<path d="M80 52 C80 52 68 68 68 77 a12 12 0 0 0 24 0 C92 68 80 52 80 52Z" fill="#ffd95a" stroke="#d9a400" stroke-width="3" stroke-linejoin="round"/>`,
  },
  icon(id, cls = '') { return `<svg viewBox="0 0 100 100" class="icon ${cls}" aria-hidden="true">${(this.icons[id] || (() => ''))()}</svg>`; },

  /* ---------- 身體地圖上的小朋友（320×560） ---------- */
  kid() {
    const organ = (id, inner) => `<g class="organ" data-st="${id}">${inner}</g>`;
    return `<svg viewBox="0 0 320 560" class="kid" role="img" aria-label="小朋友的身體地圖">
  <ellipse cx="160" cy="540" rx="96" ry="12" fill="#3d5a80" opacity=".14"/>
  <!-- 腿 -->
  <rect x="116" y="372" width="38" height="150" rx="19" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/>
  <rect x="166" y="372" width="38" height="150" rx="19" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/>
  <path d="M106 516 q0 -16 20 -16 h22 q10 0 10 14 v10 q0 6 -6 6 h-40 q-6 0 -6 -6z" fill="#ff8fbf" stroke="#d94a8a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M214 516 q0 -16 -20 -16 h-22 q-10 0 -10 14 v10 q0 6 6 6 h40 q6 0 6 -6z" fill="#ff8fbf" stroke="#d94a8a" stroke-width="3" stroke-linejoin="round"/>
  ${organ('bones', `<rect x="124" y="420" width="22" height="78" rx="11" fill="#eaf6ff" stroke="#9cc4e8" stroke-width="2" stroke-dasharray="5 4"/><rect x="131" y="430" width="8" height="58" rx="4" fill="#fff" stroke="#c9b79a" stroke-width="2"/><circle cx="131.500" cy="430" r="5" fill="#fff" stroke="#c9b79a" stroke-width="2"/><circle cx="138.500" cy="430" r="5" fill="#fff" stroke="#c9b79a" stroke-width="2"/><circle cx="131.500" cy="488" r="5" fill="#fff" stroke="#c9b79a" stroke-width="2"/><circle cx="138.500" cy="488" r="5" fill="#fff" stroke="#c9b79a" stroke-width="2"/><rect x="132.500" y="431" width="5" height="56" fill="#fff"/>`)}
  ${organ('blood', `<rect x="172" y="436" width="26" height="14" rx="5" fill="#ffe9c9" stroke="#d9a066" stroke-width="2" transform="rotate(-12 185 443)"/><rect x="181" y="438" width="8" height="10" rx="2" fill="#fff6e6" transform="rotate(-12 185 443)"/><circle cx="190" cy="470" r="11" fill="#f6f8ff" stroke="#9aa9d8" stroke-width="2.2"/><circle cx="186.500" cy="468.500" r="1.600" fill="#3a2a22"/><circle cx="193.500" cy="468.500" r="1.600" fill="#3a2a22"/><path d="M187.500 473 q2.500 2.500 5 0" stroke="#3a2a22" stroke-width="1.300" fill="none" stroke-linecap="round"/>`)}
  <!-- 手臂 -->
  <path d="M214 222 Q246 262 250 306" stroke="#d99a5b" stroke-width="34" fill="none" stroke-linecap="round"/>
  <path d="M214 222 Q246 262 250 306" stroke="#ffd9b8" stroke-width="28" fill="none" stroke-linecap="round"/>
  <path d="M108 226 L58 236 L50 176" stroke="#d99a5b" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M108 226 L58 236 L50 176" stroke="#ffd9b8" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="49" cy="166" r="17" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/>
  ${organ('muscle', `<ellipse cx="84" cy="224" rx="21" ry="13" fill="#ff7b7b" stroke="#d94a55" stroke-width="2.600" transform="rotate(-10 84 224)"/><path d="M72 220 Q78 214 88 216" stroke="#ffb3b3" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
  ${organ('senses', `<circle cx="252" cy="318" r="18" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/>${Art.sparkle(278, 296, 9)}${Art.sparkle(276, 338, 6, '#ff8fbf')}${Art.sparkle(228, 344, 5, '#4dabf7')}`)}
  <!-- 身體 -->
  <rect x="98" y="196" width="124" height="190" rx="42" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/>
  <rect x="108" y="208" width="104" height="150" rx="34" fill="#fff6ee" stroke="#f0c9a0" stroke-width="2" stroke-dasharray="6 5"/>
  <path d="M98 352 h124 v26 q0 22 -22 22 h-12 l-6 -18 h-44 l-6 18 h-12 q-22 0 -22 -22z" fill="#5fa8f5" stroke="#2b7fc4" stroke-width="3" stroke-linejoin="round"/>
  ${organ('kidney', `<path d="M122 296 c-8 0 -10 14 -6 24 c3 8 12 7 13 0 c1 -5 -4 -6 -4 -11 c0 -4 4 -6 3 -10 c-1 -3 -3 -3 -6 -3z" fill="#d9817a" stroke="#a8514b" stroke-width="2"/><path d="M198 296 c8 0 10 14 6 24 c-3 8 -12 7 -13 0 c-1 -5 4 -6 4 -11 c0 -4 -4 -6 -3 -10 c1 -3 3 -3 6 -3z" fill="#d9817a" stroke="#a8514b" stroke-width="2"/>`)}
  ${organ('digest', `<path d="M160 214 V282" stroke="#e8963a" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="M162 280 c14 -4 26 4 24 18 c-2 12 -18 16 -28 10 c-8 -5 -8 -18 4 -28z" fill="#ffc078" stroke="#e8963a" stroke-width="2.400"/><path d="M134 318 h52 a8 8 0 0 1 0 16 h-44 a7 7 0 0 0 0 14 h40" stroke="#e8963a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M134 318 h52 a8 8 0 0 1 0 16 h-44 a7 7 0 0 0 0 14 h40" stroke="#ffd8a8" stroke-width="5.500" fill="none" stroke-linecap="round"/>`)}
  ${organ('lungs', `<path d="M154 222 c-18 -2 -28 22 -26 46 c10 8 26 2 26 -12z" fill="#ffa3b5" stroke="#e0708a" stroke-width="2.400" stroke-linejoin="round"/><path d="M166 222 c18 -2 28 22 26 46 c-10 8 -26 2 -26 -12z" fill="#ffa3b5" stroke="#e0708a" stroke-width="2.400" stroke-linejoin="round"/>`)}
  ${organ('heart', `<path d="M168 272 c-18 -12 -17 -28 -7 -28 c4 0 7 3.500 7 6 c0 -2.500 3 -6 7 -6 c10 0 11 16 -7 28z" fill="#ff5f7e" stroke="#d43d60" stroke-width="2.400" stroke-linejoin="round"/>`)}
  <!-- 頭 -->
  ${organ('ear', `<ellipse cx="72" cy="122" rx="14" ry="17" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/><path d="M68 114 q8 6 2 16" stroke="#d99a5b" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M44 108 q-8 14 0 28 M34 100 q-12 22 0 44" stroke="#4dabf7" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
  <ellipse cx="248" cy="122" rx="14" ry="17" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/>
  <ellipse cx="160" cy="112" rx="88" ry="80" fill="#ffe3cf" stroke="#d99a5b" stroke-width="3"/>
  <path d="M72 112 C64 40 116 18 160 18 C204 18 256 40 248 112 C240 84 222 70 200 72 C186 54 150 50 138 70 C112 64 84 82 72 112Z" fill="#7a4a2c" stroke="#5a3520" stroke-width="3" stroke-linejoin="round"/>
  <path d="M150 20 q10 -18 26 -8 q-12 2 -12 10z" fill="#7a4a2c" stroke="#5a3520" stroke-width="3" stroke-linejoin="round"/>
  ${organ('brain', `<ellipse cx="160" cy="48" rx="44" ry="22" fill="#eaf6ff" stroke="#9cc4e8" stroke-width="2" stroke-dasharray="5 4"/><path d="M160 34 c-7 -7 -22 -3 -22 6 c-9 2 -9 14 0 16 c2 8 16 9 22 3 c6 6 20 5 22 -3 c9 -2 9 -14 0 -16 c0 -9 -15 -13 -22 -6z" fill="#ffb3c7" stroke="#e27a98" stroke-width="2.200" stroke-linejoin="round"/><path d="M160 35 v24 M148 40 q-4 5 2 8 M172 40 q4 5 -2 8" stroke="#e27a98" stroke-width="1.800" fill="none" stroke-linecap="round"/>`)}
  ${organ('eye', `<ellipse cx="126" cy="124" rx="14" ry="17" fill="#3a2a22"/><ellipse cx="126" cy="126" rx="11" ry="13.500" fill="#4dabf7"/><ellipse cx="126" cy="127" rx="5.500" ry="7" fill="#22252f"/><circle cx="121.500" cy="118.500" r="5" fill="#fff"/><circle cx="131" cy="131" r="2.200" fill="#fff"/><ellipse cx="194" cy="124" rx="14" ry="17" fill="#3a2a22"/><ellipse cx="194" cy="126" rx="11" ry="13.500" fill="#4dabf7"/><ellipse cx="194" cy="127" rx="5.500" ry="7" fill="#22252f"/><circle cx="189.500" cy="118.500" r="5" fill="#fff"/><circle cx="199" cy="131" r="2.200" fill="#fff"/><path d="M110 104 q14 -9 30 -2 M180 102 q16 -7 30 2" stroke="#5a3520" stroke-width="3" fill="none" stroke-linecap="round"/>`)}
  <path d="M157 142 q3 3 6 0" stroke="#d99a5b" stroke-width="2.400" fill="none" stroke-linecap="round"/>
  <ellipse cx="104" cy="148" rx="12" ry="7" fill="#ff9fb5" opacity=".6"/><ellipse cx="216" cy="148" rx="12" ry="7" fill="#ff9fb5" opacity=".6"/>
  ${organ('teeth', `<path d="M136 154 q24 30 48 0z" fill="#8a2f3d" stroke="#5a2a2a" stroke-width="2.600" stroke-linejoin="round"/><path d="M141 155 h38 q-2 7 -6 8 h-26 q-4 -1 -6 -8z" fill="#fff"/><path d="M150 155 v8 M160 155 v8 M170 155 v8" stroke="#c9d8ea" stroke-width="1.400"/><path d="M150 173 q10 6 20 0 q-10 -6 -20 0z" fill="#ff8fa8"/>`)}
</svg>`;
  },

  /* ---------- 舞台小道具 ---------- */
  // 指著目標的小手（提示用）
  finger(parent, x, y) {
    const g = S('g', { class: 'finger', 'pointer-events': 'none' }, parent);
    g.innerHTML = `<g class="finger-bob"><path d="M0 0 l-7 22 q-10 4 -10 16 v10 q0 14 16 14 h10 q16 0 16 -16 v-14 q0 -8 -8 -8 q-2 -6 -9 -5 l-2 -19 q-1 -6 -6 0z" fill="#fff" stroke="#4a3320" stroke-width="3" stroke-linejoin="round"/></g>`;
    setPos(g, x, y);
    return g;
  },
  // 發光圈（提示用）
  ring(parent, x, y, r = 46) {
    const c = S('circle', { cx: x, cy: y, r, class: 'hint-ring', 'pointer-events': 'none' }, parent);
    return c;
  },
  germ(parent, x, y, s = 1, color = '#9b6bff') {
    const g = G(parent, x, y, s);
    g.innerHTML = `<path d="M0 -20 l4 -8 l4 9 l9 -5 l-1 10 l10 0 l-6 8 l8 6 l-10 3 l3 10 l-10 -3 l-3 10 l-8 -7 l-8 7 l-3 -10 l-10 3 l3 -10 l-10 -3 l8 -6 l-6 -8 l10 0 l-1 -10 l9 5z" fill="${color}" stroke="#4a2f8a" stroke-width="2.500" stroke-linejoin="round"/><ellipse cx="-7" cy="-3" rx="4.500" ry="5.500" fill="#fff"/><ellipse cx="7" cy="-3" rx="4.500" ry="5.500" fill="#fff"/><circle cx="-6" cy="-2" r="2.200" fill="#2b2238"/><circle cx="8" cy="-2" r="2.200" fill="#2b2238"/><path d="M-13 -11 l8 4 M13 -11 l-8 4" stroke="#2b2238" stroke-width="2.200" stroke-linecap="round"/><path d="M-6 9 q6 -5 12 0" stroke="#2b2238" stroke-width="2.200" fill="none" stroke-linecap="round"/>`;
    return g;
  },
  redCell(parent, x, y, s = 1, blue = false) {
    const g = G(parent, x, y, s);
    g.innerHTML = `<ellipse rx="20" ry="17" fill="${blue ? '#7d9cf0' : '#ff5f6b'}" stroke="${blue ? '#4a66c4' : '#c93a47'}" stroke-width="2.500" class="cell-body"/><ellipse rx="10" ry="8" fill="${blue ? '#6a88e0' : '#e94a58'}" class="cell-dip"/><circle cx="-6" cy="-2" r="2" fill="#3a2a22"/><circle cx="6" cy="-2" r="2" fill="#3a2a22"/><path d="M-3 4 q3 3 6 0" stroke="#3a2a22" stroke-width="1.600" fill="none" stroke-linecap="round"/>`;
    return g;
  },
  whiteCell(parent, x, y, s = 1) {
    const g = G(parent, x, y, s);
    g.innerHTML = `<path d="M-4 -34 C8 -38 14 -28 22 -26 C34 -22 36 -10 32 -2 C38 10 28 22 18 22 C12 32 -2 34 -10 26 C-22 28 -32 18 -28 6 C-36 -2 -32 -16 -22 -18 C-20 -28 -12 -36 -4 -34Z" fill="#f6f8ff" stroke="#9aa9d8" stroke-width="3" stroke-linejoin="round"/>${Art.face(0, -4, 1.15)}`;
    return g;
  },
  star(parent, x, y, r = 30, fill = '#ffd23f') {
    const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .46 : r; pts.push((x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1)); }
    return S('polygon', { points: pts.join(' '), fill, stroke: '#e3a400', 'stroke-width': 3, 'stroke-linejoin': 'round' }, parent);
  },
};
