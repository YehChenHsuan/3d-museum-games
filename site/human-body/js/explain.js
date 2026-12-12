/* 人體探險館 — 解說小動畫（400×240，會一直重播） */
'use strict';
(function () {
  const R = 'repeatCount="indefinite"';
  const an = (attr, values, dur, extra = '') => `<animate attributeName="${attr}" values="${values}" dur="${dur}s" ${R} ${extra}/>`;
  const tf = (type, values, dur, extra = '') => `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}s" ${R} ${extra}/>`;
  const mo = (path, dur, extra = '') => `<animateMotion path="${path}" dur="${dur}s" ${R} ${extra}/>`;
  // 以 (x,y) 為中心的貼紙圖示
  const ic = (id, x, y, size) => `<svg x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible">${Art.icons[id]()}</svg>`;
  const bg = (fill, extra = '') => `<rect width="400" height="240" rx="18" fill="${fill}"/>${extra}`;
  const arrow = (d, color = '#ff9f43', w = 6) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const BONE = '#fffaf0', BL = '#bfae90';

  const A = {
    bones: () => bg('#e6f4ff') + `
      <g transform="translate(112 128)">
        <path d="M-58 -10 C-58 -62 -30 -78 0 -78 C30 -78 58 -62 58 -10 C58 14 46 28 38 32 L34 56 Q0 68 -34 56 L-38 32 C-46 28 -58 14 -58 -10Z" fill="${BONE}" stroke="${BL}" stroke-width="5" stroke-linejoin="round"/>
        <g>${tf('scale', '1;1.08;1', 1.2)}${ic('brain', 0, -26, 74)}</g>
        <path d="M-22 44 h44 M-11 38 v12 M0 38 v13 M11 38 v12" stroke="${BL}" stroke-width="3" stroke-linecap="round"/>
        <path d="M-74 -18 C-74 -84 -36 -100 0 -100 C36 -100 74 -84 74 -18" fill="none" stroke="#ffb400" stroke-width="12" stroke-linecap="round" opacity="0">${an('opacity', '0;1;1;0', 2.4)}</path>
      </g>
      <g transform="translate(292 124)">
        ${[0, 1, 2, 3].map(i => { const y = -58 + i * 34, w = 66 - i * 3; return `<path d="M0 ${y} C${-w} ${y - 16} ${-w - 10} ${y + 22} -32 ${y + 26} M0 ${y} C${w} ${y - 16} ${w + 10} ${y + 22} 32 ${y + 26}" fill="none" stroke="${BL}" stroke-width="15" stroke-linecap="round"/><path d="M0 ${y} C${-w} ${y - 16} ${-w - 10} ${y + 22} -32 ${y + 26} M0 ${y} C${w} ${y - 16} ${w + 10} ${y + 22} 32 ${y + 26}" fill="none" stroke="${BONE}" stroke-width="9" stroke-linecap="round"/>`; }).join('')}
        <g>${tf('scale', '1;1.2;1;1.12;1', 1)}${ic('heart', 0, 6, 62)}</g>
        <rect x="-8" y="-74" width="16" height="50" rx="8" fill="${BONE}" stroke="${BL}" stroke-width="3"/>
      </g>`,

    muscle: () => bg('#fff1dc') + `
      <path d="M70 150 L210 150" stroke="#d99a5b" stroke-width="64" stroke-linecap="round"/><path d="M70 150 L210 150" stroke="#ffd9b8" stroke-width="56" stroke-linecap="round"/>
      <g>${tf('rotate', '0 210 150;-100 210 150;-100 210 150;0 210 150;0 210 150', 4, 'keyTimes="0;.3;.5;.8;1"')}
        <path d="M210 150 L330 150" stroke="#d99a5b" stroke-width="50" stroke-linecap="round"/><path d="M210 150 L330 150" stroke="#ffd9b8" stroke-width="42" stroke-linecap="round"/>
        <rect x="312" y="112" width="14" height="76" rx="5" fill="#4a5a8a"/><rect x="364" y="112" width="14" height="76" rx="5" fill="#4a5a8a"/><rect x="322" y="144" width="48" height="12" rx="4" fill="#aab4cf"/>
        <circle cx="344" cy="150" r="22" fill="#ffd9b8" stroke="#d99a5b" stroke-width="3"/></g>
      <circle cx="210" cy="150" r="26" fill="#ffd9b8"/>
      <ellipse cx="140" cy="132" rx="52" ry="11" fill="#ff7b7b" stroke="#d94a55" stroke-width="3">${an('rx', '52;38;38;52;52', 4, 'keyTimes="0;.3;.5;.8;1"')}${an('ry', '11;24;24;11;11', 4, 'keyTimes="0;.3;.5;.8;1"')}${an('cy', '132;120;120;132;132', 4, 'keyTimes="0;.3;.5;.8;1"')}</ellipse>
      <ellipse cx="140" cy="170" rx="40" ry="13" fill="#f0606e" stroke="#b93a48" stroke-width="3">${an('rx', '40;54;54;40;40', 4, 'keyTimes="0;.3;.5;.8;1"')}${an('ry', '13;8;8;13;13', 4, 'keyTimes="0;.3;.5;.8;1"')}</ellipse>
      <g opacity="0">${an('opacity', '1;1;0;0;0', 4, 'keyTimes="0;.3;.34;.99;1"')}${arrow('M176 92 L104 92 M120 80 L104 92 L120 104 M104 92', '#d94a55')}</g>
      <g opacity="0">${an('opacity', '0;0;1;1;0;0', 4, 'keyTimes="0;.5;.54;.8;.84;1"')}${arrow('M176 208 L104 208 M120 196 L104 208 L120 220', '#b93a48')}</g>`,

    brain: () => bg('#eaf0ff') + `
      <polygon points="44,92 51,112 72,112 55,125 61,146 44,133 27,146 33,125 16,112 37,112" fill="#ffd23f" stroke="#e3a400" stroke-width="3" stroke-linejoin="round">${an('fill', '#cfd6e6;#ffd23f;#ffd23f;#cfd6e6', 2.4, 'keyTimes="0;.1;.8;1"')}</polygon>
      <path d="M72 120 L112 120" stroke="#ffd23f" stroke-width="5" stroke-dasharray="3 8" stroke-linecap="round"/>
      ${ic('eye', 140, 120, 62)}
      <path d="M160 100 L214 64 M262 78 L318 150" fill="none" stroke="#ffb400" stroke-width="7" stroke-dasharray="2 11" stroke-linecap="round"/>
      ${ic('brain', 238, 58, 92)}
      <g transform="translate(332 176)"><g>${tf('scale', '1;1;1.25;1;1', 2.4, 'keyTimes="0;.62;.74;.86;1"')}${ic('senses', 0, 0, 80)}</g></g>
      <circle r="10" fill="#fff" stroke="#ff9f43" stroke-width="5">${mo('M60 120 L140 120 L226 62 L262 78 L326 166', 2.4, 'keyTimes="0;.75;1" keyPoints="0;1;1" calcMode="linear"')}${an('opacity', '0;1;1;0;0', 2.4, 'keyTimes="0;.08;.72;.76;1"')}</circle>`,

    heart: () => {
      const P = 'M200 120 C310 120 330 222 200 222 C70 222 90 120 200 120 C310 120 330 18 200 18 C70 18 90 120 200 120';
      const cell = b => `<g><ellipse rx="13" ry="11" fill="#ff5f6b" stroke="#8a2a3a" stroke-width="2">${an('fill', '#ff5f6b;#ff5f6b;#7d9cf0;#7d9cf0;#ff5f6b;#ff5f6b', 6, `keyTimes="0;.22;.28;.72;.78;1" begin="${b}s"`)}</ellipse>${mo(P, 6, `begin="${b}s"`)}</g>`;
      return bg('#ffeef2') + `<path d="${P}" fill="none" stroke="#f3a6b4" stroke-width="20"/><path d="${P}" fill="none" stroke="#ffe1e6" stroke-width="12"/>
        ${ic('lungs', 200, 24, 62)}
        <g transform="translate(200 214)"><circle r="26" fill="#fff" stroke="#ff9db0" stroke-width="3"/>${ic('muscle', 0, 0, 40)}</g>
        ${cell(-0)}${cell(-1.5)}${cell(-3)}${cell(-4.5)}
        <g transform="translate(200 120)"><g>${tf('scale', '1;1.22;1;1.12;1', .9)}${ic('heart', 0, 0, 78)}</g></g>`;
    },

    lungs: () => bg('#e8f7ff') + `
      <path d="M200 6 V70 M200 70 L176 92 M200 70 L224 92" stroke="#8fb8e8" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="translate(200 128)"><g>${tf('scale', '.82;1.12;1.12;.82;.82', 5, 'keyTimes="0;.4;.5;.9;1"')}
        <path d="M-10 -60 C-52 -66 -84 -14 -78 46 C-52 68 -14 58 -10 22Z" fill="#ffa3b5" stroke="#e0708a" stroke-width="4" stroke-linejoin="round"/>
        <path d="M10 -60 C52 -66 84 -14 78 46 C52 68 14 58 10 22Z" fill="#ffa3b5" stroke="#e0708a" stroke-width="4" stroke-linejoin="round"/>${Art.face(-42, 6, 1.1)}${Art.face(42, 6, 1.1)}</g></g>
      <path d="M96 196 Q200 160 304 196" stroke="#c96a4a" stroke-width="10" fill="none" stroke-linecap="round">${an('d', 'M96 196 Q200 160 304 196;M96 214 Q200 210 304 214;M96 214 Q200 210 304 214;M96 196 Q200 160 304 196;M96 196 Q200 160 304 196', 5, 'keyTimes="0;.4;.5;.9;1"')}</path>
      ${[0, .5, 1].map(b => `<circle cx="200" r="6" fill="#fff" stroke="#4dabf7" stroke-width="3">${an('cy', '4;74;74;4;4', 5, `keyTimes="0;.4;.5;.9;1" begin="${-b * .5}s"`)}</circle>`).join('')}
      <g>${an('opacity', '1;1;0;0;0', 5, 'keyTimes="0;.4;.42;.99;1"')}${arrow('M250 14 V58 M238 46 L250 58 L262 46', '#4dabf7')}</g>
      <g opacity="0">${an('opacity', '0;0;1;1;0;0', 5, 'keyTimes="0;.5;.52;.9;.92;1"')}${arrow('M250 58 V14 M238 26 L250 14 L262 26', '#ff9f43')}</g>`,

    digest: () => {
      const P = 'M30 52 L84 52 Q116 54 126 96 Q150 150 186 118 Q200 76 216 118 Q232 162 248 118 Q264 76 280 118 Q296 176 340 160 L384 160';
      return bg('#fff6e0') + `<path d="${P}" fill="none" stroke="#e0963a" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="${P}" fill="none" stroke="#ffd9a0" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M300 152 Q320 170 340 160 L384 160" fill="none" stroke="#f0b08a" stroke-width="22" stroke-linecap="round"/>
        ${ic('teeth', 34, 26, 44)}
        <g transform="translate(128 110)"><g>${tf('rotate', '-6;6;-6', .8)}<ellipse rx="38" ry="30" fill="#ffb3a0" stroke="#d9705c" stroke-width="4"/>${Art.face(0, 0, 1.1)}</g></g>
        ${[0, 1, 2].map(i => `<g>${Art.sparkle(206 + i * 32, 80, 8)}${an('opacity', '0;0;1;0;0', 6, `keyTimes="0;${.44 + i * .06};${.5 + i * .06};${.62 + i * .06};1"`)}${tf('translate', '0 0;0 0;0 -46;0 -46', 6, `keyTimes="0;${.44 + i * .06};${.62 + i * .06};1"`)}</g>`).join('')}
        <circle r="12" fill="#ff5f5f" stroke="#7a3a2a" stroke-width="3">${an('fill', '#ff5f5f;#ff5f5f;#ffc94d;#ffc94d;#9b6a3c;#9b6a3c', 6, 'keyTimes="0;.2;.3;.7;.8;1"')}${an('r', '13;13;10;10;8;8', 6, 'keyTimes="0;.2;.3;.7;.8;1"')}${mo(P, 6)}</circle>`;
    },

    eye: () => `<rect width="400" height="240" rx="18" fill="#fff3b8">${an('fill', '#fff3b8;#fff3b8;#27305a;#27305a;#fff3b8', 6, 'keyTimes="0;.4;.5;.9;1"')}</rect>
      <g>${an('opacity', '1;1;0;0;1', 6, 'keyTimes="0;.4;.5;.9;1"')}<circle cx="56" cy="50" r="26" fill="#ffd23f" stroke="#ffb400" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4; return `<line x1="${56 + Math.cos(a) * 34}" y1="${50 + Math.sin(a) * 34}" x2="${56 + Math.cos(a) * 44}" y2="${50 + Math.sin(a) * 44}" stroke="#ffb400" stroke-width="5" stroke-linecap="round"/>`; }).join('')}</g>
      <g opacity="0">${an('opacity', '0;0;1;1;0', 6, 'keyTimes="0;.4;.5;.9;1"')}<path d="M350 28 a26 26 0 1 0 14 40 a21 21 0 0 1 -14 -40z" fill="#ffe9a8" stroke="#e3c34d" stroke-width="3"/>${Art.sparkle(300, 40, 6, '#fff')}${Art.sparkle(40, 60, 6, '#fff')}${Art.sparkle(70, 190, 5, '#fff')}</g>
      <path d="M70 126 Q200 16 330 126 Q200 232 70 126Z" fill="#fff" stroke="#4a3320" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="200" cy="126" r="62" fill="#4dabf7" stroke="#2b7fc4" stroke-width="4"/>
      <circle cx="200" cy="126" r="14" fill="#1c1f2b">${an('r', '14;14;50;50;14', 6, 'keyTimes="0;.4;.5;.9;1"')}</circle>
      <circle cx="176" cy="98" r="10" fill="#fff" opacity=".9"/>
      <path d="M70 126 Q200 16 330 126" fill="none" stroke="#4a3320" stroke-width="9" stroke-linecap="round"/>`,

    ear: () => {
      let sp = 'M-34 -4'; for (let i = 0; i <= 44; i++) { const a = Math.PI + i / 44 * Math.PI * 4.2, r = 33 - i * .62; sp += ` L${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r * .9).toFixed(1)}`; }
      return bg('#dff3ff', '<path d="M96 0 H400 V240 H96 C86 180 86 60 96 0Z" fill="#ffe9d6"/>') + `
        <text x="40" y="132" font-size="44" text-anchor="middle">🔔</text>
        ${[0, 1, 2].map(i => `<path d="M72 96 Q92 124 72 152" fill="none" stroke="#4dabf7" stroke-width="5" stroke-linecap="round">${tf('translate', '0 0;56 0', 1.2, `begin="${-i * .4}s"`)}${an('opacity', '1;0', 1.2, `begin="${-i * .4}s"`)}</path>`).join('')}
        <path d="M96 100 H150 V148 H96Z" fill="#f2b98a"/>
        <g>${tf('translate', '-3 0;3 0;-3 0', .16)}<ellipse cx="152" cy="124" rx="6" ry="28" fill="#ffb38a" stroke="#c96a4a" stroke-width="3"/></g>
        <g>${tf('translate', '-2 0;3 0;-2 0', .16, 'begin="-.05s"')}<path d="M162 126 L180 108 L188 134 M184 110 L206 116 L210 132 L228 126" fill="none" stroke="${BL}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M162 126 L180 108 L188 134 M184 110 L206 116 L210 132 L228 126" fill="none" stroke="${BONE}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
        <g transform="translate(272 132)"><path d="${sp}" fill="none" stroke="#7b5bd6" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="${sp}" fill="none" stroke="#b7a1f5" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">${an('stroke', '#b7a1f5;#efe8ff;#b7a1f5', .6)}</path></g>
        <path d="M290 100 C310 76 316 66 330 58" fill="none" stroke="#ffc94d" stroke-width="6" stroke-dasharray="2 10" stroke-linecap="round"/>
        <circle r="7" fill="#fff" stroke="#ff9f43" stroke-width="4">${mo('M290 100 C310 76 316 66 330 58', 1)}</circle>
        ${ic('brain', 352, 46, 74)}`;
    },

    senses: () => {
      const src = [[44, 170, 'eye'], [120, 196, 'ear'], [200, 206, null], [280, 196, null], [356, 170, 'senses']];
      const NOSE = `<path d="M50 12 C44 40 24 58 24 72 C24 86 40 88 50 82 C60 88 76 86 76 72 C76 58 56 40 50 12Z" fill="#ffcf9f" stroke="#d99a5b" stroke-width="3.200" stroke-linejoin="round"/><ellipse cx="40" cy="74" rx="5.500" ry="4.500" fill="#b97a4a"/><ellipse cx="60" cy="74" rx="5.500" ry="4.500" fill="#b97a4a"/>`;
      const TONGUE = `<path d="M10 32 Q50 14 90 32 Q84 58 50 58 Q16 58 10 32Z" fill="#b5423f" stroke="#7a2a2a" stroke-width="3" stroke-linejoin="round"/><path d="M30 44 Q30 92 50 92 Q70 92 70 44Z" fill="#ff8fa3" stroke="#d9607a" stroke-width="3" stroke-linejoin="round"/>`;
      const art = [Art.icons.eye(), Art.icons.ear(), NOSE, TONGUE, Art.icons.senses()];
      return bg('#eaf6ff') + src.map(([x, y], i) => `<path d="M${x} ${y - 24} L200 70" stroke="#ffc94d" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>
        <circle cx="${x}" cy="${y}" r="30" fill="#fff" stroke="#4dabf7" stroke-width="3"/><svg x="${x - 22}" y="${y - 22}" width="44" height="44" viewBox="0 0 100 100" overflow="visible">${art[i]}</svg>
        <circle r="7" fill="#fff" stroke="#ff9f43" stroke-width="4" opacity="0">${mo(`M${x} ${y - 24} L200 70`, 5, `keyTimes="0;${i * .2};${i * .2 + .18};1" keyPoints="0;0;1;1" calcMode="linear"`)}${an('opacity', '0;0;1;1;0;0', 5, `keyTimes="0;${Math.max(.001, i * .2 - .001)};${i * .2 + .001};${i * .2 + .17};${i * .2 + .19};1"`)}</circle>`).join('')
        + `<g transform="translate(200 52)"><g>${tf('scale', '1;1.12;1', 1)}${ic('brain', 0, 0, 96)}</g></g>`;
    },

    teeth: () => bg('#eafaf1') + `
      <g transform="translate(200 122)">
        <path d="M-56 -76 C-30 -100 -14 -76 0 -76 C14 -76 30 -100 56 -76 C86 -46 70 -6 60 24 C54 54 50 96 30 96 C10 96 20 40 0 40 C-20 40 -10 96 -30 96 C-50 96 -54 54 -60 24 C-70 -6 -86 -46 -56 -76Z" fill="#fff" stroke="#9db8d6" stroke-width="6" stroke-linejoin="round"/>
        ${Art.face(0, -22, 2)}
        <g>${an('opacity', '1;1;0;0', 7, 'keyTimes="0;.62;.7;1"')}
          <circle cx="-34" cy="-48" r="9" fill="#ff8fb5"/><circle cx="30" cy="-56" r="7" fill="#ffd23f"/><circle cx="40" cy="-10" r="8" fill="#ff8fb5"/>
          <circle cx="-30" cy="8" r="0" fill="#5a4030">${an('r', '0;0;13;13', 7, 'keyTimes="0;.25;.5;1"')}</circle>
          ${[0, 1].map(i => `<path d="M0 0 q-5 8 0 12 q5 -4 0 -12z" fill="#b7e34d" stroke="#7a9a1a" stroke-width="1.500" transform="translate(${-62 + i * 14} ${-20 + i * 8})">${an('opacity', '0;1;0', 1, `begin="${i * .4}s"`)}</path>`).join('')}
          <g transform="translate(-86 -20)"><g>${tf('rotate', '-10;10;-10', .5)}<path d="M0 -17 l3 -7 l4 8 l8 -4 l-1 9 l9 0 l-5 7 l7 5 l-9 3 l3 9 l-9 -3 l-3 9 l-7 -6 l-7 6 l-3 -9 l-9 3 l3 -9 l-9 -3 l7 -5 l-5 -7 l9 0 l-1 -9 l8 4z" fill="#7ac74f" stroke="#3a6a1a" stroke-width="2" stroke-linejoin="round"/><circle cx="-5" cy="-2" r="3" fill="#fff"/><circle cx="6" cy="-2" r="3" fill="#fff"/><circle cx="-4" cy="-1" r="1.500" fill="#222"/><circle cx="7" cy="-1" r="1.500" fill="#222"/><path d="M-5 7 q5 5 10 0" stroke="#222" stroke-width="2" fill="none" stroke-linecap="round"/></g></g>
        </g>
        <g opacity="0">${an('opacity', '0;0;1;1;0;0', 7, 'keyTimes="0;.56;.6;.8;.84;1"')}<g>${tf('translate', '-120 -30;-120 -30;90 -30;-90 10;90 10;90 10', 7, 'keyTimes="0;.58;.66;.72;.8;1"')}
          <rect x="-8" y="-6" width="110" height="16" rx="8" fill="#4dabf7" stroke="#2b7fc4" stroke-width="3"/><rect x="-36" y="-8" width="46" height="20" rx="6" fill="#4dabf7" stroke="#2b7fc4" stroke-width="3"/><path d="M-32 -8 v-14 M-22 -8 v-16 M-12 -8 v-14 M-2 -8 v-16" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g></g>
        <g opacity="0">${an('opacity', '0;0;1;1;0', 7, 'keyTimes="0;.82;.86;.97;1"')}${Art.sparkle(64, -70, 14, '#ffd23f')}${Art.sparkle(-70, 30, 10, '#ffd23f')}${Art.sparkle(74, 40, 9, '#ffd23f')}</g>
      </g>`,

    blood: () => bg('#ffd9dc', '<rect y="26" width="400" height="188" fill="#ffb3b8"/><rect y="20" width="400" height="10" fill="#e0606c"/><rect y="210" width="400" height="10" fill="#e0606c"/><rect x="306" y="18" width="34" height="14" fill="#ffd9dc"/>') + `
      <g>${tf('translate', '20 96;110 96;20 96', 4)}<ellipse rx="30" ry="25" fill="#ff5f6b" stroke="#c93a47" stroke-width="3"/><ellipse rx="14" ry="11" fill="#e94a58"/>${Art.face(0, 0, 1)}
        <g transform="translate(24 -26)"><circle r="15" fill="#7cc6f2" stroke="#2b7fc4" stroke-width="3"/><text y="5" font-size="14" font-weight="900" text-anchor="middle" fill="#fff">O₂</text></g></g>
      <g transform="translate(200 150)">
        <g>${tf('translate', '-50 0;-6 0;-6 0;-50 0', 3, 'keyTimes="0;.5;.8;1"')}<path d="M-4 -30 C8 -34 14 -24 20 -22 C32 -18 32 -8 28 0 C34 10 24 20 16 20 C10 28 -2 30 -10 22 C-20 24 -28 16 -24 6 C-32 -2 -28 -14 -20 -16 C-18 -24 -12 -32 -4 -30Z" fill="#f6f8ff" stroke="#9aa9d8" stroke-width="3" stroke-linejoin="round"/>${Art.face(0, -3, 1)}</g>
        <g transform="translate(40 0)"><g>${tf('scale', '1;1;0;0', 3, 'keyTimes="0;.45;.6;1"')}<path d="M0 -17 l3 -7 l4 8 l8 -4 l-1 9 l9 0 l-5 7 l7 5 l-9 3 l3 9 l-9 -3 l-3 9 l-7 -6 l-7 6 l-3 -9 l-9 3 l3 -9 l-9 -3 l7 -5 l-5 -7 l9 0 l-1 -9 l8 4z" fill="#9b6bff" stroke="#4a2f8a" stroke-width="2" stroke-linejoin="round"/><circle cx="-5" cy="-2" r="3" fill="#fff"/><circle cx="6" cy="-2" r="3" fill="#fff"/></g></g>
      </g>
      ${[[-30, 40], [30, 52], [-12, 70], [16, 84], [0, 44]].map(([dx, dy], i) => `<circle r="7" fill="#ffd23f" stroke="#c99a00" stroke-width="2">${an('cx', `${323 + dx};${311 + (i % 3) * 12};${311 + (i % 3) * 12};${323 + dx}`, 4, 'keyTimes="0;.5;.9;1"')}${an('cy', `${30 + dy};${24 + (i > 2 ? 9 : 0)};${24 + (i > 2 ? 9 : 0)};${30 + dy}`, 4, 'keyTimes="0;.5;.9;1"')}</circle>`).join('')}`,

    kidney: () => bg('#fdeee6') + `
      <path d="M20 84 H150 M250 84 H384" stroke="#ffc9c4" stroke-width="34" stroke-linecap="round"/>
      <path d="M200 150 V190" stroke="#fff3bf" stroke-width="18"/><path d="M190 150 V190 M210 150 V190" stroke="#c9a23a" stroke-width="3"/>
      <defs><clipPath id="ex-bl"><path d="M200 184 C160 184 150 214 162 228 C174 240 226 240 238 228 C250 214 240 184 200 184Z"/></clipPath></defs>
      <path d="M200 184 C160 184 150 214 162 228 C174 240 226 240 238 228 C250 214 240 184 200 184Z" fill="#fff8dc"/>
      <rect x="140" y="236" width="120" height="70" fill="#ffd84d" clip-path="url(#ex-bl)">${an('y', '236;190;190;236', 8, 'keyTimes="0;.8;.92;1"')}</rect>
      <path d="M200 184 C160 184 150 214 162 228 C174 240 226 240 238 228 C250 214 240 184 200 184Z" fill="none" stroke="#c9a23a" stroke-width="4"/>
      <g transform="translate(200 92)"><g>${tf('scale', '1;1.05;1', 1.4)}${ic('kidney', 0, 0, 132)}</g></g>
      ${[0, 1, 2, 3].map(i => `<circle r="9" fill="#ff5f6b" stroke="#c93a47" stroke-width="2">${mo('M10 84 L390 84', 4, `begin="${-i}s"`)}</circle>`).join('')}
      ${[0, 1, 2, 3].map(i => `<circle r="7" fill="#e6d23a" stroke="#a8961a" stroke-width="2">${mo('M10 76 L170 76 Q200 80 200 120 L200 214', 4, `begin="${-i - .5}s"`)}</circle>`).join('')}`,
  };

  window.playExplainAnim = function (id, svg) {
    svg.innerHTML = (A[id] || (() => bg('#fff')))();
  };
})();
