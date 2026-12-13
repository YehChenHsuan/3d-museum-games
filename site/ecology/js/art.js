/* 環境生態館 — 圖：小樹蛙綠綠（帶表情）、標題的小樹 */
'use strict';

const Art = {
  // mood: smile / happy / wow / sad / think
  frogSVG(mood = 'smile') {
    const eyes = {
      smile: '<circle cx="70" cy="46" r="8" fill="#2b2b2b"/><circle cx="130" cy="46" r="8" fill="#2b2b2b"/><circle cx="73" cy="43" r="3" fill="#fff"/><circle cx="133" cy="43" r="3" fill="#fff"/>',
      happy: '<path d="M60 48 q10 -12 20 0" stroke="#2b2b2b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M120 48 q10 -12 20 0" stroke="#2b2b2b" stroke-width="6" fill="none" stroke-linecap="round"/>',
      wow: '<circle cx="70" cy="46" r="10" fill="#2b2b2b"/><circle cx="130" cy="46" r="10" fill="#2b2b2b"/><circle cx="74" cy="42" r="4" fill="#fff"/><circle cx="134" cy="42" r="4" fill="#fff"/>',
      sad: '<circle cx="70" cy="48" r="7" fill="#2b2b2b"/><circle cx="130" cy="48" r="7" fill="#2b2b2b"/><path d="M58 34 l20 6" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/><path d="M142 34 l-20 6" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/>',
      think: '<circle cx="72" cy="44" r="7" fill="#2b2b2b"/><circle cx="132" cy="44" r="7" fill="#2b2b2b"/><circle cx="74" cy="41" r="2.5" fill="#fff"/><circle cx="134" cy="41" r="2.5" fill="#fff"/>',
    }[mood] || '';
    const mouth = {
      smile: '<path d="M78 96 q22 18 44 0" stroke="#24803a" stroke-width="6" fill="none" stroke-linecap="round"/>',
      happy: '<path d="M72 92 q28 34 56 0 z" fill="#e2566b" stroke="#24803a" stroke-width="5" stroke-linejoin="round"/>',
      wow: '<ellipse cx="100" cy="100" rx="12" ry="14" fill="#e2566b" stroke="#24803a" stroke-width="5"/>',
      sad: '<path d="M80 106 q20 -14 40 0" stroke="#24803a" stroke-width="6" fill="none" stroke-linecap="round"/>',
      think: '<path d="M84 100 h30" stroke="#24803a" stroke-width="6" stroke-linecap="round"/><circle cx="152" cy="96" r="5" fill="#fff" opacity=".8"/><circle cx="164" cy="82" r="7" fill="#fff" opacity=".8"/>',
    }[mood] || '';
    return `<svg viewBox="0 0 200 190" class="frog frog-${mood}" aria-hidden="true">
      <ellipse cx="100" cy="182" rx="62" ry="8" fill="#0002"/>
      <path d="M36 170 q-20 6 -26 -4 q10 -6 26 -10z M164 170 q20 6 26 -4 q-10 -6 -26 -10z" fill="#ff9e3d"/>
      <ellipse cx="100" cy="128" rx="66" ry="52" fill="#4cc05a"/>
      <ellipse cx="100" cy="140" rx="42" ry="34" fill="#dff7b6"/>
      <path d="M44 152 q-14 10 -6 22 q10 4 22 -4 M156 152 q14 10 6 22 q-10 4 -22 -4" fill="#4cc05a"/>
      <circle cx="44" cy="172" r="7" fill="#ff9e3d"/><circle cx="156" cy="172" r="7" fill="#ff9e3d"/>
      <ellipse cx="100" cy="80" rx="76" ry="46" fill="#4cc05a"/>
      <circle cx="70" cy="46" r="24" fill="#4cc05a"/><circle cx="130" cy="46" r="24" fill="#4cc05a"/>
      <circle cx="70" cy="46" r="17" fill="#fff"/><circle cx="130" cy="46" r="17" fill="#fff"/>
      ${eyes}
      <ellipse cx="52" cy="92" rx="11" ry="7" fill="#ff8fa3" opacity=".6"/><ellipse cx="148" cy="92" rx="11" ry="7" fill="#ff8fa3" opacity=".6"/>
      ${mouth}
      <path d="M96 22 q4 -22 26 -24 q-6 18 -26 24z" fill="#9be15d" stroke="#24803a" stroke-width="3" stroke-linejoin="round"/>
    </svg>`;
  },
  tree(x, h, c = '#3fae4a') {
    return `<svg viewBox="0 0 60 100" style="left:${x}%;height:${h}%" aria-hidden="true"><rect x="26" y="60" width="8" height="40" rx="3" fill="#8a5a33"/><circle cx="30" cy="40" r="26" fill="${c}"/><circle cx="18" cy="52" r="14" fill="${c}"/><circle cx="42" cy="52" r="14" fill="${c}"/></svg>`;
  },
};
