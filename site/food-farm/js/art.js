/* 食農教育館 — 角色與背景圖（全部用程式畫，不用下載圖片） */
'use strict';

/* 小農夫「芽芽」：圓圓的豆子臉、頭上冒出兩片嫩葉、戴草帽 */
function mascotSVG(mood = 'happy') {
  const mouth = {
    happy: '<path d="M84 128q16 16 32 0" stroke="#5a3a1a" stroke-width="5" fill="#ff8a7a" stroke-linecap="round" stroke-linejoin="round"/>',
    talk: '<ellipse cx="100" cy="132" rx="11" ry="9" fill="#ff8a7a" stroke="#5a3a1a" stroke-width="4"/>',
    wow: '<ellipse cx="100" cy="134" rx="9" ry="12" fill="#ff8a7a" stroke="#5a3a1a" stroke-width="4"/>',
    think: '<path d="M88 134h24" stroke="#5a3a1a" stroke-width="5" stroke-linecap="round"/>',
  }[mood] || '';
  const eyes = mood === 'happy'
    ? '<path d="M68 104q10-10 20 0M112 104q10-10 20 0" stroke="#3a2410" stroke-width="6" fill="none" stroke-linecap="round"/>'
    : '<ellipse cx="78" cy="104" rx="8" ry="10" fill="#3a2410"/><ellipse cx="122" cy="104" rx="8" ry="10" fill="#3a2410"/><circle cx="81" cy="100" r="3" fill="#fff"/><circle cx="125" cy="100" r="3" fill="#fff"/>';
  return `<svg viewBox="0 0 200 220" class="mascot" aria-hidden="true">
  <ellipse cx="100" cy="212" rx="58" ry="7" fill="#0002"/>
  <g class="m-leaf"><path d="M100 30C100 10 116 0 138 2c-2 22-18 30-38 28z" fill="#6fd14f" stroke="#2f8a24" stroke-width="4" stroke-linejoin="round"/><path d="M100 30C100 12 86 2 64 4c2 20 18 28 36 26z" fill="#8be064" stroke="#2f8a24" stroke-width="4" stroke-linejoin="round"/><path d="M100 30v22" stroke="#2f8a24" stroke-width="5" stroke-linecap="round"/></g>
  <path d="M60 168q-4 30 10 40h60q14-10 10-40z" fill="#5aa9e6" stroke="#2c6fa6" stroke-width="4" stroke-linejoin="round"/>
  <path d="M74 168v30M126 168v30" stroke="#2c6fa6" stroke-width="4"/><circle cx="76" cy="186" r="4" fill="#ffd23f"/><circle cx="124" cy="186" r="4" fill="#ffd23f"/>
  <ellipse cx="100" cy="110" rx="62" ry="58" fill="#c9ef8c" stroke="#5f9a2e" stroke-width="5"/>
  <path d="M30 78q70-34 140 0q-10 8-140 0z" fill="#f4cf6a" stroke="#b78a22" stroke-width="4" stroke-linejoin="round"/>
  <path d="M58 74q4-30 42-32q38 2 42 32z" fill="#ffdf7e" stroke="#b78a22" stroke-width="4" stroke-linejoin="round"/>
  <path d="M60 70q40 8 80 0" stroke="#e2574c" stroke-width="7" fill="none"/>
  ${eyes}
  <ellipse cx="62" cy="126" rx="11" ry="7" fill="#ff9e9e" opacity=".7"/><ellipse cx="138" cy="126" rx="11" ry="7" fill="#ff9e9e" opacity=".7"/>
  ${mouth}
</svg>`;
}

/* 標題畫面背景：田、稻田、果樹、太陽 */
function drawTitleBG(svg) {
  svg.innerHTML = `
  <defs>
    <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ff"/><stop offset=".7" stop-color="#e2f7ff"/></linearGradient>
    <linearGradient id="tfield" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be26b"/><stop offset="1" stop-color="#5fb83a"/></linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#tsky)"/>
  <g class="sun"><circle cx="1120" cy="110" r="64" fill="#ffe066"/><circle cx="1120" cy="110" r="90" fill="#ffe06633"/></g>
  <g class="cloud c1" fill="#fff"><circle cx="0" cy="0" r="34"/><circle cx="40" cy="-12" r="42"/><circle cx="84" cy="0" r="32"/></g>
  <g class="cloud c2" fill="#fff"><circle cx="0" cy="0" r="26"/><circle cx="32" cy="-10" r="34"/><circle cx="66" cy="0" r="24"/></g>
  <path d="M0 420q200-90 420-40t420-20 440 30V720H0z" fill="#b6e88f"/>
  <path d="M0 470q260-60 560-20t720-10V720H0z" fill="url(#tfield)"/>
  <g stroke="#3f8f22" stroke-width="5" stroke-linecap="round" opacity=".55">
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${-80 + i * 160} 720 L ${560 + (i - 4) * 40} 470"/>`).join('')}
  </g>
  <g transform="translate(140 400)"><rect x="-10" y="-10" width="20" height="70" rx="6" fill="#9a6232"/><circle cx="0" cy="-40" r="56" fill="#4cae3a"/><circle cx="-26" cy="-50" r="9" fill="#ff6b4a"/><circle cx="20" cy="-30" r="9" fill="#ff6b4a"/><circle cx="8" cy="-66" r="9" fill="#ff6b4a"/></g>
  <g transform="translate(320 430)"><path d="M-60 0h120v-60l-60-40-60 40z" fill="#fff4dc" stroke="#9a6232" stroke-width="5" stroke-linejoin="round"/><path d="M-72 -56l72-52 72 52" fill="none" stroke="#e2574c" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><rect x="-16" y="-38" width="32" height="38" fill="#c98a4a"/></g>
  <g class="sway" transform="translate(980 520)">${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 22 - 150} 40q4-40 ${i % 2 ? 10 : -6}-70" stroke="#e4b43a" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="${i * 22 - 150 + (i % 2 ? 10 : -6)}" cy="-34" rx="7" ry="14" fill="#f2c84b"/>`).join('')}</g>
  <g transform="translate(700 600)">${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${i * 70 - 210} ${Math.sin(i) * 6})"><ellipse cx="0" cy="8" rx="26" ry="8" fill="#0002"/><circle cx="0" cy="-6" r="18" fill="#7fd35a"/><circle cx="-12" cy="-2" r="14" fill="#6cc24a"/><circle cx="12" cy="-2" r="14" fill="#8be064"/></g>`).join('')}</g>
  <g class="bee" transform="translate(860 300)"><ellipse rx="16" ry="12" fill="#ffd23f" stroke="#5a3a1a" stroke-width="3"/><path d="M-4 -11v22M6 -10v20" stroke="#5a3a1a" stroke-width="5"/><ellipse cx="-4" cy="-16" rx="9" ry="7" fill="#fff" opacity=".85"/><ellipse cx="8" cy="-16" rx="9" ry="7" fill="#fff" opacity=".85"/></g>`;
}

/* 展品卡的小插圖（emoji 組合） */
const CARD_ICON = {};
