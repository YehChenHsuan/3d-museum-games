/* 第 1 本：小貓郵差的星星信（順序：先做什麼、再做什麼） */
(function () {
'use strict';
const HB = window.HB, A = HB.A, S = HB.S, { P, L, C, E, B, G: g, R, lg, rg, dk, lt, solid, ball, oval, box, actor } = A, put = HB.put;
const cap = () => solid('M-64,14C-66,-46 -36,-66 0,-66C36,-66 66,-46 64,14Q0,34 -64,14Z', '#3f73c4', { s: .5 }) + solid('M-74,10Q0,-8 74,10Q62,38 0,40Q-62,38 -74,10Z', '#2c5599', { s: .3 }) + C(0, -20, 15, '#ffd34d') + P(S.starPath(0, -20, 10), '#fff');
const strap = () => L('M-62,-186Q20,-150 74,-70', '#8a5231', 15) + L('M-62,-189Q20,-153 74,-73', '#c07f4e', 6);
const bag = (o = 0) => g('translate(84,-58)', solid(A.rrect(-46, -34, 92, 76, 18), '#a9683c', { s: .5 }), o ? '' : solid('M-48,-34H48V-4Q0,34 -48,-4Z', '#c8854f', { s: .5 }), C(0, 6, 7, '#ffd76a'));
const socks = () => [-44, 44].map(x => A.oval(x, -14, 43, 25, '#ff8f7a') + B(x - 30, -54, 60, 30, 13, '#ff8f7a') + B(x - 30, -47, 60, 8, 3, '#fff') + B(x - 30, -32, 60, 7, 3, '#fff')).join('');
const shoes = () => [-44, 44].map(x => solid(`M${x - 40},-34h64q34,6 34,34H${x - 46}q-4,-20 6,-34Z`.replace('q34,6 34,34', 'q26,8 26,34'), '#3f73c4', { s: .4 }) + B(x - 48, -8, 98, 13, 6, '#fff')).join('');
const mochi = p => { const o = Object.assign({ kind: 'cat', c: '#f2a45c', belly: '#fff3df', stripes: 1 }, p); if (p.uniform !== 0) { o.hat = cap(); o.wear = strap() + (p.wear || '') + (p.nobag ? '' : bag(p.bagOpen)); } o.front = (p.sock ? socks() : '') + (p.shoe ? shoes() : '') + (p.sockOver ? socks() : '') + (p.front || ''); return A.critter(o); };
const star = p => { const m = p.mood || 'open', c = p.off ? '#8f90bd' : '#ffd85a'; return (p.off ? '' : A.glow(0, -70, 190, '#fff0a0', .75)) + g({ 'stroke-linejoin': 'round' }, P(S.starPath(0, -66, 62, .56), dk(c, .22), { stroke: dk(c, .22), 'stroke-width': 34 }), P(S.starPath(0, -70, 61, .56), A.vol(c, .8), { stroke: c, 'stroke-width': 28 }), P(S.starPath(0, -78, 40, .56), lt(c, .55), { opacity: .7 })) + A.eye(-20, -70, 10, 13, m === 'sad' ? 'open' : m, [0, 0], '#4a2c14') + A.eye(20, -70, 10, 13, m === 'sad' ? 'open' : m, [0, 0], '#4a2c14') + (m === 'sad' ? L('M-34,-92q12,-10 22,-8M34,-92q-12,-10 -22,-8', '#a8691c', 5) + E(-26, -44, 6, 9, '#8fd3ff') : '') + E(-38, -52, 11, 7, '#ff8f6a', { opacity: .6 }) + E(38, -52, 11, 7, '#ff8f6a', { opacity: .6 }) + A.mouth(0, -52, 24, p.mouth || (m === 'sad' ? 'sad' : 'smile')); };
const letter = (c, icon) => box(-56, -38, 112, 76, 10, '#fffaf0', { k: .5 }) + L('M-50,-30L0,8L50,-30', '#e0cda8', 5) + g('translate(0,6)', box(-24, -22, 48, 48, 8, c, { k: .5 }), icon);
const icons = { fish: () => P('M-17,4Q0,-16 12,4Q0,22 -17,4ZM9,4l14,-11v22Z', '#ffd34d', { stroke: '#2c5599', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }) + C(-7, 2, 2.6, '#234'), carrot: () => P('M-8,-6Q0,-12 8,-6Q6,12 0,20Q-6,12 -8,-6Z', '#ff9a3d') + P('M0,-8q-8,-10 -10,-6q4,2 10,6q2,-12 8,-8q-2,4 -8,8Z', '#4fa843'), acorn: () => E(0, 6, 9, 12, '#b9713a') + P('M-12,0Q0,-16 12,0Q0,5 -12,0Z', '#7a4a2c') };
const mailbox = (c, ic) => A.shadow(0, 0, 60, 12) + B(-9, -110, 18, 110, 6, '#8a5a3c') + solid('M-62,-108V-176Q-62,-226 0,-226Q62,-226 62,-176V-108Z', c, { s: .5 }) + B(-40, -186, 80, 12, 6, dk(c, .5)) + C(0, -146, 26, '#fff8e6') + g('translate(0,-148) scale(1.05)', ic) + B(60, -196, 8, 44, 4, '#c9402f') + B(60, -196, 32, 20, 4, '#e2513d');
const nightSky = (y = 1000) => S.sky(['#141b52', '#33408f', '#7a6bb8', '#e8a9a0'], y);
/* 城鎮 */
const town = () => S.sky(['#8cc9ee', '#dff0ee', '#ffeccb'], 760) + S.sun(220, 170, 52) + S.cloud(640, 130, .8) + S.cloud(1280, 190, 1) + S.hill(S.wave(560, 26, 4, 1), '#a7d0b0', { y: 540, n: 40 }) + S.forest(610, 18, .42, '#6bab74', '#cfe6e0', .4) + S.hill(S.wave(640, 16, 3, 2), '#8fca6d', { y: 640 }) + S.house(270, 730, 1.35, { roof: '#5b8fd0', wall: '#fff0d2' }) + S.house(800, 716, 1.35, { roof: '#ef8a4c', wall: '#ffe3e0', wins: [[-78, -140], [80, -140]] }) + S.house(1330, 730, 1.35, { roof: '#6fae4a', wall: '#f7e2ba' }) + S.tree(545, 726, .8, '#7dbb52') + S.tree(1070, 726, .85, '#e8a04a') + B(-20, 726, 1640, 300, 0, lg(['#e9cfa4', '#cfa877'])) + Array.from({ length: 80 }, () => E(R(1600), R(740, 1000), R(24, 50), R(8, 15), A.pick(['#f4dfba', '#d9b685', '#c9a06c']), { opacity: .5 })).join('');

/* 房間 */
const bedroom = lit => S.room('#9fb4e0', '#b07a56', { stripe: '#b5c6ea', y: 700 }) + S.window(1080, 110, 330, 330, S.sky(lit ? ['#6e8fd8', '#ffc9a0', '#ffe9c4'] : ['#1c2560', '#5561ae', '#c08db8'], 480) + (lit ? '' : S.stars(26, 100, 380, '#fff', 2)) + S.hill('M1000,380Q1240,310 1500,390V500H1000Z', '#54729e', { n: 0 })) + S.curtain(1030, 70, 150, 470, '#f0906f', 1) + S.curtain(1462, 70, 150, 470, '#f0906f', -1) + S.rug(860, 890, 520, 90, '#ef9a6b', '#ffe2bd');
const door = () => box(0, 0, 220, 470, 24, '#c98552', { s: .8 }) + box(26, 36, 168, 180, 16, '#e0a470') + box(26, 246, 168, 190, 16, '#e0a470') + C(188, 250, 13, '#ffd76a');

/* 圖卡 */
const cSock = () => g('translate(0,6) scale(1.1)', solid('M-26,-66H24V8Q26,22 42,30Q62,44 44,60Q20,70 -10,52Q-28,40 -26,14Z', '#ff8f7a', { s: .5 }), B(-26, -66, 50, 20, 8, '#fff'), B(-26, -26, 50, 11, 3, '#fff'), B(-26, -4, 50, 11, 3, '#fff'));
const cShoe = () => solid('M-66,-24Q-62,-38 -40,-34L-8,-26Q8,-4 46,2Q72,10 70,34H-66Z', '#3f73c4', { s: .5 }) + B(-72, 28, 146, 20, 10, '#fff') + L('M-14,-18l18,-10M2,-6l18,-10', '#fff', 6);
const cDoor = () => g('translate(-48,-76) scale(.44,.33)', door()) + g('translate(58,20)', L('M-22,0H18M4,-16L22,0L4,16', '#4fc26d', 11));
const stick = () => L('M0,-64V64M-52,-14H52', '#8a5231', 14) + L('M-3,-64V64M-52,-17H52', '#c07f4e', 5);
const kite = (o = {}) => (o.tail ? L('M0,92q-26,30 0,58t0,56', '#e2694f', 6) + [116, 150, 186].map((y, i) => P(`M${i % 2 ? 6 : -8},${y}l-22,-12v24ZM${i % 2 ? 6 : -8},${y}l22,-12v24Z`, ['#6ec6ff', '#ffd34d', '#8cc56a'][i])).join('') : '') + (o.cloth === 0 ? '' : solid('M0,-108L82,-16L0,96L-82,-16Z', '#ef6f5e', { s: .6, inner: P('M0,-108L82,-16H0Z', '#ffd34d') + P('M0,96L-82,-16H0Z', '#6ec6ff') })) + (o.cloth === 0 ? L('M0,-108V96M-82,-16H82', '#8a5231', 11) + L('M-2,-108V96M-82,-18H82', '#c98a5a', 4) : L('M0,-104V92M-78,-16H78', '#fff', 4, { opacity: .7 }));
const cStick = () => g('scale(.76)', kite({ cloth: 0 })), cCloth = () => solid('M-60,-50Q-30,-64 0,-50T62,-54L56,44Q30,58 0,46T-58,50Z', '#ef6f5e', { s: .5, inner: P('M0,-70H80V0H0Z', '#ffd34d') + P('M0,0V80H-80V0Z', '#6ec6ff') });
const spool = () => box(-34, -48, 68, 16, 7, '#c98552') + box(-34, 34, 68, 16, 7, '#c98552') + box(-26, -36, 52, 74, 8, '#fff3dc') + [-24, -10, 4, 18].map(y => L(`M-26,${y}L26,${y + 8}`, '#d8c09a', 4)).join('') + L('M26,20q34,10 30,40', '#d8c09a', 5);
const cFly = () => g('translate(26,-22) rotate(18) scale(.52)', kite({ tail: 1 })) + L('M10,10Q-20,50 -60,64', '#8a6f55', 4) + L('M-70,-40q24,-12 44,0M-74,-14q18,-9 32,0', '#6ec6ff', 7);

HB.book({
  id: 'star-letter', cat: 'dream', title: '小貓郵差的|星星信', color: '#2f3f93', intro: '小貓郵差的信包裡，<br>有一封會發光的信。', bye: '星星回家了，你也得到一顆星星。',
  music: { key: 60, bpm: 88, prog: [0, 5, 3, 4], seed: 11 },
  adult: { what: '排順序：先穿襪子再穿鞋、先做骨架再綁線。排錯時角色會演出來，孩子可以自己發現哪裡怪怪的，再改一次。這就是寫程式時的「順序」和「除錯」。', talk: ['早上出門前，你會先做什麼？再做什麼？', '如果先穿鞋子、再穿襪子，會怎麼樣？', '你想寄一封信給誰？信裡要畫什麼？'] },
  cast: {
    mochi: { draw: mochi, o: {}, voice: { pitch: 1.3 }, fx: 'meow' }, star: { draw: star, o: {}, voice: { pitch: 1.6 }, fx: 'magic' },
    owl: { o: { kind: 'owl', c: '#a97c5c', belly: '#f7e2c2' }, voice: { pitch: .8 }, fx: 'hoot' }, hedge: { o: { kind: 'hedgehog', c: '#ecc9a0' }, voice: { pitch: 1.2 }, fx: 'squeak' }, mouse: { o: { kind: 'mouse', c: '#b3bccf' }, voice: { pitch: 1.5 }, fx: 'squeak' },
    rabbit: { o: { kind: 'rabbit', c: '#f6e7da' }, fx: 'squeak' }, squirrel: { o: { kind: 'squirrel', c: '#c9713f' }, fx: 'squeak' }, cat: { o: { kind: 'cat', c: '#8e97ad', belly: '#eef0f6' }, fx: 'meow' }
  },
  cover: () => B(-20, -20, 1300, 1600, 0, lg(['#141b52', '#3b479c', '#8a74bf', '#f0b09c'])) + g('scale(.75,1)', S.stars(90, 60, 900, '#fff', 8)) + S.moon(960, 480, 90) + g('translate(-200,500)', S.hill('M0,700Q500,520 1000,640T1700,600V1100H0Z', '#5a7a9e', { y: 640 }), S.hill('M0,820Q700,680 1700,800V1100H0Z', '#47688a', { y: 760 })) + S.pine(150, 1240, 1.3, '#355a72') + S.pine(1070, 1270, 1.5, '#355a72') + S.house(960, 1180, .8, { lit: 1, wall: '#d9c3b8', roof: '#8a5a86' }) + g('translate(560,1400) scale(1.72)', mochi({ mood: 'happy', mouth: 'open', arms: [[-104, -84], [96, -196]], armsFront: 1 })) + g('translate(745,1090) scale(1.25)', star({ mood: 'happy' })) + S.vignette(.2),
  pages: [
  { /* 1 鬧鐘 */
    bg: () => bedroom(0) + S.vignette(.5) + S.paper(.4),
    act: () => actor('table', 330, 800, 1, A.shadow(0, 0, 130, 18) + box(-110, -150, 220, 26, 12, '#c98552') + box(-84, -126, 26, 126, 8, '#a9683c') + box(58, -126, 26, 126, 8, '#a9683c'), 'data-fx="knock"') +
      actor('clock', 330, 652, 1.25, '<g id="clk">' + L('M-30,-6L-44,14M30,-6L44,14', '#a83a34', 12) + A.ball(-34, -88, 20, '#ffd34d') + A.ball(34, -88, 20, '#ffd34d') + A.ball(0, -46, 54, '#ea5f52') + C(0, -46, 41, '#fffaf0') + L('M0,-46V-72M0,-46L18,-36', '#4a3320', 7) + C(0, -46, 5, '#ea5f52') + '</g>') +
      actor('bed', 860, 860, 1, A.shadow(0, 0, 470, 34) + box(-430, -330, 60, 340, 26, '#b87446') + box(370, -210, 60, 220, 26, '#b87446') + solid('M-380,-150Q-380,-190 -330,-190H330Q380,-190 380,-150V-110H-380Z', '#fff6e6') + A.oval(-250, -210, 130, 52, '#ffffff', { k: .6 })) +
      put('mochi', 640, 860, .98, { uniform: 0, mood: 'closed', noShadow: 1, tilt: -10 }) + actor('quilt', 900, 860, 1, solid('M-330,-150C-300,-250 -120,-240 0,-230C160,-222 330,-236 372,-160L384,-60Q200,-20 0,-34T-356,-50Z', '#6e8fe0', { inner: [0, 1, 2, 3, 4, 5, 6, 7].map(i => P(S.starPath(-270 + i * 90, -110 - (i % 2) * 60, 24), '#ffe28a')).join('') }), 'data-fx="snore"') + actor('board', 860, 860, 1, box(-410, -96, 820, 92, 24, '#c98552'), 'data-fx="knock"'),
    async run(a) {
      a.set('mochi', { x: 610, y: 852 }); let ring = true; const stop = a.loop(t => { if (ring) a.set('clock', { r: Math.sin(t / 28) * 7 }); });
      await a.say('天還沒亮，小貓郵差麻糬睡得好香。'); a.sfx('snore'); await a.wait(500);
      a.sfx('alarm'); a.ask('鈴鈴鈴！鬧鐘響了，幫他按一下。'); await a.tap('clock'); ring = false; stop(); a.set('clock', { r: 0 }); a.sfx('ding');
      a.to('quilt', { x: 1010 }, 600); a.face('mochi', { mood: 'sleepy', tilt: 0 }); a.sfx('yawn'); await a.to('mochi', { y: 850 }, 600, 'back'); await a.wait(600);
      a.face('mochi', { mood: 'happy', arms: [[-130, -240], [130, -240]] }); a.hop('mochi', 36); await a.say('「早安！今天也要去送信囉。」', 'mochi');
    } },
  { /* 2 穿襪子、穿鞋子、出門 */
    bg: () => bedroom(1) + g('translate(170,238)', B(-24, -24, 268, 500, 30, '#7a4a30') + `<g ${A.clip(B(0, 0, 220, 470, 20))}>` + B(0, 0, 220, 300, 0, lg(['#8fc6ef', '#ffe9c4'])) + S.cloud(120, 90, .5) + P('M0,280Q110,230 220,280V470H0Z', '#8cc56a') + P('M80,470Q130,380 96,280H124Q190,390 170,470Z', '#e9cfa4') + '</g>') + S.vignette(.35) + S.paper(.4),
    act: () => actor('door', 170, 238, 1, door(), 'data-fx="knock"') + put('mochi', 800, 880, 1.2, { mood: 'happy' }),
    async run(a) {
      await a.say('麻糬戴好帽子，背上信包。'); a.ask('出門以前，要先做什麼？再做什麼？排排看。');
      const O = {}; await a.order({ size: 180, slots: [[560, 150], [790, 150], [1020, 150]], go: [1250, 150], answer: ['sock', 'shoe', 'door'], cards: [{ id: 'door', x: 1180, y: 660, art: cDoor, c: '#c9ecd0' }, { id: 'sock', x: 1400, y: 560, art: cSock, c: '#ffe0d6' }, { id: 'shoe', x: 1400, y: 800, art: cShoe, c: '#d5e4fb' }],
        step: async (id, i, ok) => { if (id === 'sock') { O.sock = 1; a.face('mochi', ok ? { sock: 1, mood: 'happy' } : { sockOver: 1, mood: 'wow' }); await a.hop('mochi', 40); } if (id === 'shoe') { a.face('mochi', { shoe: 1, mood: ok ? 'happy' : 'wow' }); await a.hop('mochi', 40); await a.wait(400); } if (id === 'door') { a.sfx('door'); await a.to('door', { sx: .25 }, 400); if (!ok) { await a.walk('mochi', 560, null, 700); a.sfx('wind'); a.face('mochi', { mood: 'closed', mouth: 'wavy', arms: [[-60, -120], [60, -120]] }); await a.shake('mochi', 5); } } },
        oops: async (id, i) => { if (id === 'door') { await a.say(O.sock ? '「好冰喔！我還沒穿鞋子。」' : '「好冰喔！我的腳光光的。」', 'mochi'); a.to('door', { sx: 1 }, 300); a.to('mochi', { x: 800 }, 500); } else if (id === 'shoe') await a.say('「咦？襪子要穿在哪裡呢？」', 'mochi'); else await a.say('「襪子跑到鞋子外面了！」', 'mochi'); O.sock = 0; a.face('mochi', { sock: 0, shoe: 0, sockOver: 0, mood: 'open', arms: null, mouth: undefined }); } });
      a.fxs('mochi', -200, 'star'); a.say('襪子、鞋子、開門，準備好了！'); await a.walk('mochi', 290, 860, 1500); await a.to('mochi', { o: 0, s: .9 }, 400); await a.wait(1400);
    } },
  { /* 3 送信 */
    bg: () => town() + S.fgLeaves(1, '#5f9a4a', .8) + S.vignette(.25) + S.paper(.4),
    act: () => actor('bxF', 480, 800, .95, mailbox('#5b8fd0', icons.fish()), 'data-fx="knock"') + actor('bxC', 1000, 800, .95, mailbox('#ef8a4c', icons.carrot()), 'data-fx="knock"') + actor('bxA', 1500, 800, .95, mailbox('#6fae4a', icons.acorn()), 'data-fx="knock"') + put('cat', 270, 770, .55, {}) + put('rabbit', 800, 756, .55, {}) + put('squirrel', 1330, 770, .55, {}) + put('mochi', -200, 960, .78, { shoe: 1, sock: 1 }) + actor('l1', 880, 915, 1.1, letter('#ef8a4c', icons.carrot())) + actor('l2', 1070, 925, 1.1, letter('#6fae4a', icons.acorn())) + actor('l3', 1260, 915, 1.1, letter('#5b8fd0', icons.fish())),
    async run(a) {
      for (const n of ['cat', 'rabbit', 'squirrel']) a.set(n, { o: 0 }); for (const n of ['l1', 'l2', 'l3']) a.set(n, { o: 0 }); a.say('街上靜悄悄，麻糬來送信了。'); await a.walk('mochi', 650, 965, 2000); for (const n of ['l1', 'l2', 'l3']) { a.sfx('pop'); await a.show(n, 260); } await a.wait(900);
      a.ask('看看信上的圖，要送到哪一個信箱？'); const who = { bxF: 'cat', bxC: 'rabbit', bxA: 'squirrel' };
      await a.drag({ l1: 'bxC', l2: 'bxA', l3: 'bxF' }, { place: () => ({ s: .3 }), on: async (n, t) => { a.hide(n, 150); a.hop(t, 20, 260); const w = who[t]; a.set(w, { o: 1, s: .2 }); a.face(w, { mood: 'happy', mouth: 'open', arms: [[-120, -210], [104, -84]] }); a.fxs(t, -150, 'heart', 8); await a.to(w, { s: .62, y: a.s(w).y + 18 }, 420, 'back'); } });
      a.face('mochi', { mood: 'happy' }); await a.wait(400); await a.say('送到了！大家都好開心。');
    } },
  { /* 4 信包裡的星星 */
    bg: () => S.sky(['#4b5bb0', '#b48ac2', '#ffc3a0', '#ffe5bd'], 800) + S.sun(1330, 560, 70, '#ffe9c0', '#ff9f6b') + S.cloud(300, 180, 1, '#ffe6e0', '#c79fc6') + S.cloud(1050, 130, .8, '#ffe6e0', '#c79fc6') + S.hill(S.wave(600, 34, 3, .6), '#9a94bf', { y: 600, n: 40 }) + S.forest(650, 14, .5, '#6f8f8a', '#c9a0b4', .45) + S.hill(S.wave(700, 24, 3, 2), '#8fae6a', { y: 690 }) + S.path('M1000,1040C940,900 700,860 640,760S760,700 820,690', '#e9cfa4', 120) + S.tree(1390, 830, 1.5, '#d98a4a') + S.bush(180, 850, 1.1, '#7fa653', '#ff9fb6') + S.grass(420, 990, 420, 90, '#7fa653', 26) + S.fgLeaves(-1, '#5a7a4a') + S.vignette(.35) + S.paper(.4),
    act: () => put('mochi', 800, 900, 1.35, { shoe: 1, sock: 1 }) + actor('hitbag', 913, 822, 1.35, '<g class="hit">' + B(-60, -46, 120, 104, 20, '#fff', { opacity: 0.001 }) + '</g>', 'data-nopoke="1"') + put('star', 913, 790, .2, { mood: 'sad' }),
    async run(a) {
      a.set('star', { o: 0 }); await a.say('天快黑了，信包裡還有東西在動。'); a.face('mochi', { mood: 'wow', look: [1, 1] }); a.ask('是什麼呢？敲敲信包三下。');
      await a.tap('hitbag', { n: 3, fx: 'knock', on: async (n, i) => { a.fxs(913, 790, 'star', 5 + i * 4); await a.shake('mochi', 3); } });
      a.face('mochi', { bagOpen: 1, mood: 'wow' }); a.sfx('magic'); a.set('star', { o: 1 }); a.fxs(913, 760, 'star', 24); await a.to('star', { x: 1130, y: 640, s: 1.7 }, 1100, 'out'); a.q('star').querySelector('.in').classList.add('float'); await a.wait(300);
      await a.say('「我從天上掉下來，回不了家……」', 'star'); a.face('mochi', { mood: 'open', arms: [[-104, -84], [120, -190]], armsFront: 1 }); await a.say('「別怕！我是郵差，我送你回家。」', 'mochi'); a.face('star', { mood: 'happy' }); a.face('mochi', { mood: 'happy' }); a.fxs('star', -80, 'heart', 10); a.sfx('giggle'); await a.wait(700);
    } },
  { /* 5 過河 */
    bg: () => nightSky(620) + S.stars(60, 10, 380) + S.moon(1240, 170, 62, 1) + S.hill(S.wave(470, 40, 4, 2), '#5d6aa6', { y: 470, n: 30 }) + S.forest(540, 18, .48, '#4a6b86', '#7a7fb8', .4) + S.water(560, '#3f5aa6', '#24346f', { n: 90, o: .28 }) + [0, 1, 2, 3, 4, 5, 6].map(i => E(1240 + (i % 2) * 26, 590 + i * i * 9, 60 + i * 9, 5 + i, '#fff1b8', { opacity: .3 })).join('') + P('M-40,640C120,630 230,690 250,780S190,960 260,1040H-40Z', lg(['#6b9464', '#3f6650'])) + P('M1640,640C1480,630 1380,700 1370,790S1420,960 1360,1040H1640Z', lg(['#6b9464', '#3f6650'])) + S.grass(90, 700, 200, 80, '#5f8a5c', 16) + S.grass(1530, 710, 200, 80, '#5f8a5c', 16) + S.pine(1530, 720, 1.2, '#3a6470') + S.vignette(.45) + S.paper(.4),
    act: () => [[400, 850], [590, 770], [790, 850], [990, 770], [1190, 840]].map((q, i) => actor('st' + i, q[0], q[1], 1, E(0, 22, 104, 26, '#cfe0ff', { opacity: .22, class: 'glowp' }) + solid(`M-86,0C-90,-34 -40,-50 0,-48C44,-50 92,-34 86,0C70,34 -70,34 -86,0Z`, '#8d93b5', { s: .5, inner: E(-10, -30, 56, 14, '#b9bfda', { opacity: .7 }) }) + Array.from({ length: i + 1 }, (_, k) => C((k - i / 2) * 22, -20, 7, '#fff6c9')).join(''), 'data-fx="splash" data-pf="drop"')).join('') + put('mochi', 130, 850, .8, { shoe: 1, sock: 1 }) + put('star', 230, 640, 1, { mood: 'open' }),
    async run(a) {
      a.q('star').querySelector('.in').classList.add('float'); await a.say('前面有一條河，河水嘩啦啦。'); a.ask('幫麻糬踩石頭，一顆一顆跳過去。');
      const jump = async (x, y) => { const s = a.s('mochi'); a.to('star', { x: x + 90, y: y - 210 }, 620); a.face('mochi', { mood: 'happy', arms: [[-130, -200], [130, -200]] }); await a.to('mochi', { x: (s.x + x) / 2, y: Math.min(s.y, y) - 130 }, 240, 'out'); await a.to('mochi', { x, y }, 240, 'in'); a.sfx('step'); a.fxs(x, y + 10, 'drop', 8, { r: 9, v: 200 }); };
      await a.tap(['st0', 'st1', 'st2', 'st3', 'st4'], { seq: 1, fx: 'tap', on: (n, i) => (a.jq = (a.jq || Promise.resolve()).then(() => { const s = a.s(n); return jump(s.x, s.y - 24); })), wrong: () => a.shake('mochi', 5) });
      await a.jq; await jump(1450, 850); a.sfx('good'); await a.say('一、二、三、四、五，過河了！');
    } },
  { /* 6 黑森林 */
    bg: () => S.sky(['#1a2358', '#3a4a86', '#4d6f7f'], 760) + S.forest(640, 14, .8, '#4f7f78', '#3f5a86', .4) + S.hill(S.wave(700, 20, 3, 1), '#4f7f5c', { y: 700 }) + S.path('M760,1040C740,930 900,880 860,790S700,740 720,700', '#b79c78', 120) + S.tree(120, 860, 1.9, '#4f8a5a', '#6b4a3c') + S.tree(1480, 880, 2, '#4a8263', '#6b4a3c') + S.pine(560, 780, 1.4, '#3f7268') + S.pine(1100, 790, 1.5, '#3f7268') + S.bush(420, 890, 1.2, '#5a9058') + S.bush(1160, 930, 1.2, '#5a9058') + S.grass(800, 990, 1500, 80, '#5a9058', 70) + S.vignette(.4) + S.paper(.4),
    act: () => L('M1130,430Q1300,400 1440,440', '#6b4a3c', 30) + put('owl', 1240, 436, .62, { mood: 'open', noShadow: 1 }) + put('hedge', 330, 900, .62, {}) + put('mouse', 960, 890, .5, {}) + put('mochi', 640, 960, .95, { shoe: 1, sock: 1, mood: 'wow' }) + put('star', 800, 640, 1.1, { mood: 'happy' }),
    async run(a) {
      const T = { owl: '貓頭鷹送他兩根木棍。', hedge: '刺蝟送他一塊花布。', mouse: '老鼠送他一捲線。' }; let line = Promise.resolve();
      a.say('森林好黑，還好有星星的光。'); a.ask2 = 1; const p = a.light(['owl', 'hedge', 'mouse'], { x: 800, y: 560, r: 230, on: (n, left) => { a.to('star', { x: a.bb(n).cx, y: a.bb(n).cy - 40 }, 300); a.sfx(n === 'owl' ? 'hoot' : 'squeak'); a.face(n, { mood: 'happy', mouth: 'open', arms: [[-120, -210], [120, -210]] }); a.hop(n, 24); line = line.then(() => a.say(T[n])); return left ? 0 : line; } });
      a.wait(3600).then(() => { if (a.task && a.task.type === 'light') a.ask('用手指移動亮光，找找躲起來的朋友。'); }); await p;
      a.face('mochi', { mood: 'happy' }); a.to('star', { x: 800, y: 640 }, 600); await a.say('木棍、花布、線，可以做什麼呢？');
    } },
  { /* 7 做風箏 */
    bg: () => nightSky(900) + S.stars(100, 10, 520) + S.moon(1330, 190, 80) + S.cloud(300, 520, .8, '#c9c6ee', '#7a78b8', .7) + S.cloud(1220, 560, 1, '#c9c6ee', '#7a78b8', .6) + S.hill('M-40,860C240,740 560,700 800,700S1400,760 1640,880V1040H-40Z', '#6d9a68', { y: 740 }) + S.grass(200, 900, 300, 70, '#5f8f5c', 20) + S.grass(1400, 900, 300, 70, '#5f8f5c', 20) + S.flower(1160, 830, 60, '#fff') + S.flower(1230, 850, 70, '#ffb3c6') + S.vignette(.4) + S.paper(.4),
    act: () => put('mochi', 560, 900, 1.05, { shoe: 1, sock: 1 }) + put('star', 330, 700, 1, { mood: 'happy' }) + actor('kite', 880, 700, 1.3, '') + actor('dummy', -400, 0, 1, ''),
    async run(a) {
      a.q('star').querySelector('.in').classList.add('float'); a.q('mochi').setAttribute('data-noflip', 1); const reset = () => { a.html('kite', () => ''); a.set('kite', { x: 880, y: 700, r: 0, o: 1 }); a.face('mochi', { mood: 'open', arms: null }); };
      a.say('麻糬爬上最高的山，要做一個風箏。'); await a.wait(2600); a.ask('先做什麼？再做什麼？把圖卡排好。'); const D = { stick: 0, cloth: 0, line: 0 };
      await a.order({ size: 176, slots: [[430, 140], [650, 140], [870, 140], [1090, 140]], go: [1310, 140], answer: ['stick', 'cloth', 'line', 'fly'], cards: [{ id: 'line', x: 1130, y: 430, art: spool, c: '#fff0cf' }, { id: 'fly', x: 1360, y: 430, art: cFly, c: '#d5ecfb' }, { id: 'stick', x: 1360, y: 660, art: cStick, c: '#eedcc4' }, { id: 'cloth', x: 1130, y: 660, art: cCloth, c: '#ffdcd6' }],
        step: async (id, i, ok) => { a.face('mochi', { arms: [[-110, -120], [150, -170]], mood: ok ? 'happy' : 'wow' }); a.sfx('zip'); if (id === 'fly' && !ok) { a.sfx('whoosh'); if (i) await a.to('kite', { y: 520, r: 20 }, 500, 'out'); else a.hop('mochi', 90); await a.wait(300); await a.to('kite', { y: 830, r: 100 }, 500, 'in'); return; } if (ok) D[id] = 1; a.html('kite', () => id === 'stick' ? kite({ cloth: 0 }) : id === 'cloth' ? (ok ? kite({}) : cCloth()) : id === 'line' ? (ok ? kite({ tail: 1 }) : spool()) : kite({ tail: 1 })); await a.pulse('kite'); if (!ok) { await a.to('kite', { y: 850, r: 70 }, 500, 'in'); } await a.wait(350); if (id === 'fly') { a.sfx('whoosh'); await a.to('kite', { y: 470, r: 12 }, 900, 'out'); } },
        oops: async (id, i) => { await a.say(id === 'cloth' ? '「花布軟軟的，站不起來。要先有骨架。」' : id === 'line' ? '「線要綁在哪裡呢？風箏還沒做好。」' : id === 'fly' ? '「哎呀，飛不起來！還少了東西。」' : '「再排一次看看！」', 'mochi'); reset(); } });
      a.face('mochi', { mood: 'happy', mouth: 'open', arms: [[-130, -230], [150, -230]] }); a.fxs('kite', 0, 'star', 20); await a.say('木棍、花布、綁上線，風箏做好了！');
    } },
  { /* 8 飛上天 */
    bg: () => nightSky(1300) + S.stars(150, 10, 760, '#fff', 9) + S.moon(1240, 190, 110) + S.cloud(260, 640, 1.2, '#d5d0f5', '#7d7abd', .8) + S.cloud(1380, 730, 1.3, '#d5d0f5', '#7d7abd', .8) + S.cloud(760, 860, 1, '#d5d0f5', '#7d7abd', .6) + S.hill('M-40,960Q800,860 1640,960V1040H-40Z', '#4e6f78', { y: 900 }) + S.vignette(.35) + S.paper(.4),
    act: () => L('M0,0', '#fff', 3).replace('<path', '<path id="string"') + actor('kite', 900, 760, 1.1, kite({ tail: 1 }), 'data-fx="whoosh"') + put('star', 900, 720, .8, { mood: 'happy' }) + put('mochi', 420, 950, .62, { shoe: 1, sock: 1, arms: [[-104, -84], [120, -220]] }),
    async run(a) {
      const str = () => { const k = a.s('kite'); a.q('string').setAttribute('d', `M494,816Q${(494 + k.x) / 2},${(816 + k.y) / 2 + 90} ${k.x},${k.y + 60}`); }; const st = a.loop(t => { if (!a.fly) a.set('kite', { r: 12 + Math.sin(t / 500) * 5 }); const k = a.s('kite'); a.set('star', { x: k.x + 6, y: k.y + 60, r: k.r }); str(); });
      await a.say('星星坐上風箏，抓得緊緊的。'); a.ask('按住風箏不要放，讓風把它吹高高！');
      await a.hold('kite', { ms: 3200, keep: 1, fx: 'wind', on: (p, on) => { a.set('kite', { x: 900 + p * 60 + Math.sin(p * 14) * 50, y: 760 - p * 480 }); if (on && Math.random() < .12) a.fxs('kite', 60, 'puff', 2, { r: 9, v: 90 }); } });
      a.sfx('magic'); a.face('mochi', { mood: 'happy', mouth: 'open', arms: [[-130, -230], [120, -230]] }); a.fxs('kite', 0, 'star', 22); await a.say('風箏越飛越高，碰到月亮了！');
    } },
  { /* 9 星星一家 */
    bg: () => S.sky(['#0f1546', '#2a357f', '#5b55a8', '#a27fc4'], 1100) + S.stars(170, 10, 980, '#fff', 8) + E(800, 420, 900, 170, rg([[0, '#c9b8ff', .35], [1, '#c9b8ff', 0]]), { transform: 'rotate(-14,800,420)' }) + S.cloud(240, 900, 1.6, '#e6dcfb', '#8f86cc') + S.cloud(1400, 910, 1.7, '#e6dcfb', '#8f86cc') + S.cloud(820, 960, 1.8, '#f0e8ff', '#9a90d2') + S.vignette(.35) + S.paper(.4),
    act: () => [[230, 520], [470, 300], [800, 210], [1130, 300], [1370, 520]].map((q, i) => put('star_' + i, q[0], q[1], 1.05, { off: 1, mood: 'closed' })).join('') + put('star_ma', 960, 760, 2, { mood: 'sad' }) + put('star', 330, 860, 1.05, { mood: 'open' }),
    async run(a) {
      a.set('star_ma', { x: 1010, y: 770 }); a.say('天上的星星一家，正在找小星星。'); await a.wait(1800); a.ask('點亮每一顆星星，幫媽媽看清楚。'); const mel = [72, 76, 79, 83, 84];
      await a.tap([0, 1, 2, 3, 4].map(i => 'star_' + i), { all: 1, fx: 'tap', on: (n, i) => { a.sfx('pluck', mel[i]); a.face(n, { off: 0, mood: 'happy' }); a.fxs(n, -70, 'star', 12); return a.hop(n, 26); } });
      a.face('star_ma', { mood: 'wow', mouth: 'open' }); await a.say('「媽媽！我在這裡！」', 'star'); a.to('star', { x: 800, y: 790 }, 700, 'back'); a.face('star_ma', { mood: 'happy' }); await a.wait(600); a.fxs(900, 640, 'heart', 26); a.sfx('win'); a.face('star', { mood: 'happy' }); await a.say('媽媽把小星星抱得好緊、好緊。');
    } },
  { /* 10 星星的回信 */
    bg: () => S.sky(['#7cc4ef', '#d3eef4', '#ffeccb'], 800) + S.sun(1310, 200, 70) + S.rays(1310, 200, 7, 1300) + S.cloud(360, 170, 1.1) + S.hill(S.wave(560, 26, 4, 1), '#a7d0b0', { y: 540, n: 40 }) + S.forest(620, 12, .5, '#6bab74', '#cfe6e0', .4) + S.hill(S.wave(700, 18, 3, 2), '#8fca6d', { y: 690 }) + S.house(420, 790, 1.8, { roof: '#ef8a4c', wall: '#fff0d2' }) + S.path('M560,1040C600,940 460,860 440,796', '#e9cfa4', 100) + S.bush(130, 860, 1.2, '#6fae4a', '#ff9fb6') + S.tree(1440, 830, 1.5, '#7dbb52') + [0, 1, 2, 3, 4, 5].map(i => S.flower(1180 + i * 60, 940 + R(30), 90, A.pick(['#ff8fab', '#fff', '#9a8cf0', '#ffb347']))).join('') + S.vignette(.22) + S.paper(.4),
    act: () => actor('box', 1050, 880, 1.5, mailbox('#ea5f52', P(S.starPath(0, 0, 16), '#ffd34d')), 'data-fx="knock"') + actor('mail', 1050, 660, .3, A.glow(0, 0, 200, '#fff0a0', .8) + box(-120, -84, 240, 168, 18, '#fffaf0', { k: .5 }) + S.star(-52, 0, 38, '#ffd34d') + S.star(54, 20, 24, '#ffd34d') + g('translate(58,-34) scale(.9)', P('M0,14C-26,-4 -16,-26 0,-12C16,-26 26,-4 0,14Z', '#ff6f8f')), 'data-fx="magic"') + put('mochi', 720, 940, 1.15, { shoe: 1, sock: 1 }),
    async run(a) {
      a.set('mail', { o: 0 }); await a.say('天亮了，麻糬的信箱亮亮的。'); a.face('mochi', { mood: 'wow', look: [1, 0] }); a.ask('打開信箱，看看是誰寄來的。'); await a.tap('box', { fx: 'door' });
      a.set('mail', { o: 1 }); a.sfx('magic'); a.fxs(1050, 620, 'star', 26); await a.to('mail', { x: 1060, y: 400, s: 1.5 }, 900, 'back'); a.q('mail').querySelector('.in').classList.add('float'); a.face('mochi', { mood: 'happy', mouth: 'open', arms: [[-130, -230], [130, -230]] }); a.hop('mochi', 50, 420, 2);
      await a.say('「謝謝你，麻糬！愛你的小星星。」', 'mochi'); await a.say('你也想寄一封信嗎？要寄給誰呢？');
    } }
  ]
});
})();
