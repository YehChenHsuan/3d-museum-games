// 檢查人體探險館：各種螢幕尺寸的版面，並照著「提示」把 12 個探險站都玩到成功（任務 → 猜猜看 → 動畫解說 → 星星），最後從大廳首頁打開再回大廳。
// 用法：node tools/body-shots.mjs http://127.0.0.1:8080/3d-museum-games/ shots
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const [base = 'http://127.0.0.1:8080/3d-museum-games/', out = 'shots'] = process.argv.slice(2);
const only = process.env.VIEWS ? process.env.VIEWS.split(',') : null;
await mkdir(out + '/raw', {recursive: true});
const views = [['desktop', 1440, 900], ['laptop', 1280, 720], ['ipad-land', 1024, 768], ['ipad', 768, 1024], ['phone', 390, 844], ['phone-s', 360, 640], ['phone-land', 844, 390], ['phone-land-s', 667, 375]].filter(v => !only || only.includes(v[0]));
const errors = [], notes = [];
const fail = m => { errors.push(m); console.error('FAIL', m); };
const browser = await chromium.launch();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IDS = ['bones', 'muscle', 'brain', 'heart', 'lungs', 'digest', 'eye', 'ear', 'senses', 'teeth', 'blood', 'kidney'];

async function run([n, w, h]) {
  const mobile = !/desktop|laptop/.test(n);
  const ctx = await browser.newContext({viewport: {width: w, height: h}, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1});
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('museum-body-v1')) localStorage.setItem('museum-body-v1', JSON.stringify({stars: {}, settings: {voice: false, sfx: true, rate: 1}})); } catch (e) {} });
  const page = await ctx.newPage();
  page.on('pageerror', e => fail(`[${n}] pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) fail(`[${n}] console: ${m.text()}`); });
  const shots = {play: [], quiz: [], explain: [], cards: []};
  const shot = async (group, name) => { const f = `raw/${n}-${name}.jpg`; await page.screenshot({path: `${out}/${f}`, type: 'jpeg', quality: 62}); shots[group].push(f); };
  const P = (x, y) => page.evaluate(([x, y]) => { const m = document.getElementById('stage').getScreenCTM(); return [m.a * x + m.e, m.d * y + m.f]; }, [x, y]);
  const click = async (x, y) => { const [cx, cy] = await P(x, y); await page.mouse.click(cx, cy); };
  const drag = async (a, b, scrub = 0) => {
    const [ax, ay] = await P(...a), [bx, by] = await P(...b);
    await page.mouse.move(ax, ay); await page.mouse.down(); await page.mouse.move((ax + bx) / 2, (ay + by) / 2, {steps: 6}); await page.mouse.move(bx, by, {steps: 6});
    const k = (bx - (await P(b[0] - 1, b[1]))[0]);
    for (let i = 0; i < scrub; i++) await page.mouse.move(bx + (i % 2 ? -26 : 26) * k, by + (i % 3 - 1) * 8 * k, {steps: 3});
    await page.mouse.up();
  };
  // 用真的滑鼠點在元素正中央，順便確認沒有別的東西蓋在上面
  const tap = async sel => {
    const r = await page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({block: 'nearest'}); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y); return {x, y, ok: !!top && (top === e || e.contains(top) || top.contains(e)), top: top ? top.tagName + '.' + top.className : 'none'}; }, sel);
    if (!r) throw new Error('missing ' + sel);
    if (!r.ok) fail(`[${n}] ${sel} is covered by ${r.top}`);
    await page.mouse.click(r.x, r.y);
  };
  const hintBtn = () => page.evaluate(() => document.getElementById('btn-hint').click());
  const hint = () => page.evaluate(() => { const r = document.querySelector('#stage .hint-ring'), f = document.querySelector('#stage .finger'); return {ring: r ? [+r.getAttribute('cx'), +r.getAttribute('cy')] : null, finger: f ? [f._x, f._y] : null}; });
  const done = () => page.evaluate(() => !App.ctx || App.ctx.done);
  const ringAfterHint = async (tries = 20) => { for (let i = 0; i < tries; i++) { await hintBtn(); const hh = await hint(); if (hh.ring) return hh; if (await done()) return null; await sleep(400); } return null; };
  const bots = {
    async bones() { for (let i = 0; i < 7; i++) { await hintBtn(); const hh = await hint(); if (!hh.ring) break; await drag([hh.finger[0] - 4, hh.finger[1] - 8], hh.ring); await sleep(450); } },
    async muscle() {
      await click(228, 372); await sleep(300);
      const t = await page.evaluate(() => document.getElementById('guide-text').textContent); if (!/上面/.test(t)) fail(`[${n}] muscle: wrong tap did not explain (${t})`);
      for (let i = 0; i < 8 && !(await done()); i++) { await hintBtn(); const hh = await hint(); if (!hh.ring) break; await click(...hh.ring); await sleep(800); }
    },
    async brain() {
      await hintBtn();
      for (let i = 0; i < 3; i++) { await page.waitForFunction(() => !!document.querySelector('#stage polygon[fill="#ffd23f"]'), null, {timeout: 15000}); await sleep(120); await click(300, 530); await sleep(1200); }
    },
    async heart() {
      await hintBtn(); for (let i = 0; i < 20 && !(await done()); i++) { await click(300, 318); await sleep(270); } await sleep(1200);
      // 連續快點以後，心臟要回到原本的大小
      const big = await page.evaluate(() => [...document.querySelectorAll('#stage g.tap')].map(g => g._s || 1).filter(v => v > 1.05 || v < .95));
      if (big.length) fail(`[${n}] heart: scale stuck after fast taps (${big.join(',')})`);
    },
    async lungs() {
      await hintBtn();
      for (let i = 0; i < 3; i++) { const [x, y] = await P(300, 556); await page.mouse.move(x, y); await page.mouse.down(); await sleep(1500); await page.mouse.up(); await sleep(2300); }
    },
    async digest() { for (let i = 0; i < 5; i++) { const hh = await ringAfterHint(); if (!hh) break; await click(...hh.ring); await sleep(1100); } await sleep(1500); },
    async eye() {
      for (let i = 0; i < 3; i++) {
        let hh = await ringAfterHint(); if (!hh) break;
        if (Math.abs(hh.ring[0] - 546) > 30) { await drag([hh.finger[0] - 6, hh.finger[1] - 12], hh.ring); await sleep(200); }
        await click(546, 510); await sleep(2300);
      }
    },
    async ear() { await sleep(5200); for (let i = 0; i < 9; i++) { const hh = await ringAfterHint(30); if (!hh) break; await click(...hh.ring); await sleep(900); } },
    async senses() { for (let i = 0; i < 5; i++) { await hintBtn(); const hh = await hint(); if (!hh.ring) break; await drag([hh.finger[0] - 6, hh.finger[1] - 14], hh.ring); await sleep(450); } },
    async teeth() {
      const early = await P(540, 540); await page.mouse.click(...early); await sleep(200);
      const t = await page.evaluate(() => document.getElementById('guide-text').textContent); if (!/沒刷/.test(t)) fail(`[${n}] teeth: early finish did not explain (${t})`);
      for (let i = 0; i < 16 && !(await done()); i++) { await hintBtn(); const hh = await hint(); if (!hh.ring) break; await drag([hh.finger[0] - 4, hh.finger[1] - 6], [hh.ring[0] + 16, hh.ring[1] + 22], 12); await sleep(150); }
    },
    async blood() {
      const [x, y0] = await P(300, 300), [, y1] = await P(300, 135), [, y2] = await P(300, 465);
      await page.mouse.move(x, y0); await page.mouse.down();
      const t0 = Date.now();
      while (!(await done()) && Date.now() - t0 < 60000) { await page.mouse.move(x, y1, {steps: 8}); await page.mouse.move(x, y2, {steps: 16}); await page.mouse.move(x, y0, {steps: 8}); }
      await page.mouse.up();
    },
    async kidney() {
      await click(...(await page.evaluate(() => { const g = [...document.querySelectorAll('#stage g.tap')].filter(e => e.firstChild && e.firstChild.getAttribute('r') === '30' && e._x > 60 && e._x < 540)[0]; return [g._x + 6, g._y]; }))); await sleep(300);
      const t = await page.evaluate(() => document.getElementById('guide-text').textContent); if (!/紅血球/.test(t)) fail(`[${n}] kidney: tapping a red cell did not explain (${t})`);
      for (let i = 0; i < 14 && !(await done()); i++) { await hintBtn(); await sleep(60); const hh = await hint(); if (hh.ring) await click(...hh.ring); await sleep(1100); }
    },
  };

  await page.goto(base + 'human-body/'); await page.waitForTimeout(1500);
  await shot('play', '00-title');
  const tov = await page.evaluate(() => { const r = e => e.getBoundingClientRect(); const bad = []; for (const s of ['#btn-start', '#btn-book-title', '.game-title', '#title-art', '#btn-museum']) { const b = r(document.querySelector(s)); if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.width < 20) bad.push(s + ' ' + [b.left, b.top, b.right, b.bottom].map(Math.round)); } return bad; });
  if (tov.length) fail(`[${n}] title elements outside the screen: ${tov.join(' | ')}`);
  await tap('#btn-start'); await page.waitForTimeout(700);
  await shot('play', '01-map');
  const mv = await page.evaluate(() => { const bad = []; for (const e of document.querySelectorAll('#screen-map .pin, #map-fig, #screen-map .zone-name')) { const b = e.getBoundingClientRect(); if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.width < 30 || b.height < (e.classList.contains('zone-name') ? 11 : 44)) bad.push((e.dataset.st || e.className || e.id) + ' ' + [b.left, b.top, b.right, b.bottom].map(Math.round)); } for (const e of document.querySelectorAll('#screen-map .pin-name')) if (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().width > e.parentElement.clientWidth + 1 || e.getBoundingClientRect().height > 2.6 * parseFloat(getComputedStyle(e).fontSize)) bad.push('name does not fit: ' + e.textContent); return bad; });
  if (mv.length) fail(`[${n}] map: ${mv.join(' | ')}`);

  for (const id of IDS) {
    await page.evaluate(id => openStation(stById(id)), id); await page.waitForTimeout(700);
    await shot('play', `10-${id}-play`);
    const lay = await page.evaluate(() => { const r = e => e.getBoundingClientRect(); const s = r(document.getElementById('stage-wrap')), bad = []; if (s.width < 240 || s.height < 240) bad.push(`stage only ${Math.round(s.width)}x${Math.round(s.height)}`); for (const q of ['#btn-hint', '#btn-replay', '#guide-bubble', '#stage-wrap']) { const b = r(document.querySelector(q)); if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) bad.push(q + ' outside ' + [b.left, b.top, b.right, b.bottom].map(Math.round)); } const hb = r(document.getElementById('btn-hint')); if (hb.height < 40) bad.push('hint button too small'); return bad; });
    if (lay.length) fail(`[${n}] ${id}: ${lay.join(' | ')}`);
    const t0 = Date.now();
    try { await bots[id](); } catch (e) { fail(`[${n}] ${id}: bot error ${e.message.split('\n')[0]}`); }
    let ok = true;
    try { await page.waitForSelector('#card [data-a=quiz]', {timeout: 9000}); } catch (e) { ok = false; fail(`[${n}] ${id}: following the hint did not finish the task`); await shot('cards', `11-${id}-STUCK`); await page.evaluate(() => App.ctx && App.ctx.success('完成了！')); await page.waitForSelector('#card [data-a=quiz]', {timeout: 6000}).catch(() => {}); }
    notes.push(`[${n}] ${id}: ${ok ? 'ok' : 'STUCK'} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    if (id === 'bones') await shot('cards', `20-${id}-success`);
    await tap('#card [data-a=quiz]'); await page.waitForTimeout(500);
    await shot('quiz', `30-${id}-quiz`);
    const qo = await page.evaluate(() => { const bad = []; for (const e of document.querySelectorAll('#card .quiz-opt')) { const b = e.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth || b.width < 60 || b.height < 44) bad.push(e.textContent.trim()); } const c = document.getElementById('card'); if (c.scrollHeight > c.clientHeight + 2) bad.push('quiz card scrolls ' + c.scrollHeight + '>' + c.clientHeight); return bad; });
    if (qo.length) fail(`[${n}] ${id} quiz: ${qo.join(' | ')}`);
    await tap('#card .quiz-opt'); await page.waitForTimeout(350);
    if (id === 'bones' || id === 'digest') await shot('cards', `40-${id}-confirm`);
    const qc = await page.evaluate(() => { const b = document.querySelector('.quiz-confirm .qc-yes').getBoundingClientRect(), p = document.querySelector('.qc-panel').getBoundingClientRect(); return (b.bottom > innerHeight || p.top < 0 || p.bottom > innerHeight) ? `confirm outside ${Math.round(p.top)}..${Math.round(p.bottom)}` : ''; });
    if (qc) fail(`[${n}] ${id}: ${qc}`);
    await tap('.quiz-confirm .qc-yes'); await page.waitForTimeout(2400);
    await shot('explain', `50-${id}-explain`);
    const ex = await page.evaluate(() => { const c = document.getElementById('card'), ok = c.querySelector('[data-a=ok]'); if (!ok) return 'no explain card'; const b = ok.getBoundingClientRect(), s = c.querySelector('.ex-stage').getBoundingClientRect(); const bad = []; if (s.width < 200) bad.push('animation only ' + Math.round(s.width) + 'px wide'); if (b.bottom > innerHeight + 1) bad.push('"我懂了" below the screen (' + Math.round(b.bottom) + ')'); if (!c.querySelector('.ex-stage').children.length) bad.push('empty animation'); return bad.join(' | '); });
    if (ex) fail(`[${n}] ${id} explain: ${ex}`);
    await tap('#card [data-a=ok]'); await page.waitForTimeout(1300);
    if (id === 'bones' || id === 'kidney') await shot('cards', `60-${id}-finish`);
    const fin = await page.evaluate(() => { const b = document.querySelector('#card [data-a=next]'); if (!b) return 'no finish card'; const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 1 || r.right > innerWidth + 1 ? 'next button outside the screen' : ''; });
    if (fin) fail(`[${n}] ${id}: ${fin}`);
  }
  await page.evaluate(() => leaveStation()); await page.waitForTimeout(500);
  await shot('cards', '70-map-done');
  const st = await page.evaluate(() => [Store.doneCount(), Store.totalStars()]);
  if (st[0] !== 12) fail(`[${n}] finished ${st[0]} of 12 stations`);
  await tap('#btn-book'); await page.waitForTimeout(400);
  await tap('#book-grid .sticker:nth-child(4)'); await page.waitForTimeout(300);
  await shot('cards', '71-book');
  await tap('#btn-book-back'); await page.waitForTimeout(300);
  await tap('#btn-settings'); await page.waitForTimeout(300);
  await shot('cards', '72-settings');
  // 語音可以關掉、再打開
  const v = await page.evaluate(() => { const b = document.querySelector('#modal-card [data-k=voice]'); if (!b) return 'no voice switch'; b.click(); const on = Store.settings.voice; b.click(); return on === Store.settings.voice ? 'voice switch does nothing' : ''; });
  if (v && v !== 'no voice switch') fail(`[${n}] ${v}`);

  // 從大廳首頁打開，再回大廳
  await page.goto(base); await page.waitForTimeout(1500);
  await shot('cards', '80-hub');
  const hub = await page.evaluate(() => { const cards = [...document.querySelectorAll('.card')]; const h = document.getElementById('hub'); const sc = getComputedStyle(h).overflowY; const scrolls = sc === 'auto' || sc === 'scroll'; const bad = []; for (const c of cards) { const b = c.getBoundingClientRect(); if (b.left < -1 || b.right > innerWidth + 1) bad.push('card sideways ' + c.className); if (!scrolls && (b.top < -1 || b.bottom > innerHeight + 1)) bad.push('card cut off ' + c.className + ' ' + Math.round(b.top) + '..' + Math.round(b.bottom)); if (b.width < 120 || b.height < 60) bad.push('card tiny ' + c.className + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); } for (const e of document.querySelectorAll('.card h2,.card .meter,.card .en')) if (e.scrollWidth > e.clientWidth + 1) bad.push('overflow ' + e.textContent); return {n: cards.length, mine: !!document.querySelector('.card[data-game="human-body"]'), bad, scrolls}; });
  notes.push(`[${n}] hub cards ${hub.n} scrolls ${hub.scrolls}`);
  if (hub.bad.length) fail(`[${n}] hub: ${hub.bad.join(' | ')}`);
  if (hub.scrolls) { await page.evaluate(() => { const h = document.getElementById('hub'); h.scrollTop = h.scrollHeight; }); await page.waitForTimeout(200); await shot('cards', '81-hub-bottom'); }
  if (hub.mine) {
    const prog = await page.evaluate(() => [...document.querySelectorAll('.card[data-game="human-body"] .meter')].map(e => e.textContent.trim()).join(' / '));
    if (!/12\s*\/\s*12/.test(prog.replace(/\s+/g, ' ')) && !/12\/12/.test(prog)) fail(`[${n}] hub progress for the body hall shows "${prog}"`);
    await tap('.card[data-game="human-body"]');
    await page.waitForFunction(() => !document.getElementById('veil').classList.contains('on') && document.getElementById('stage').classList.contains('on'), null, {timeout: 20000}).catch(() => fail(`[${n}] hall never reported ready to the hub`));
    await page.waitForTimeout(700);
    await shot('cards', '82-hub-hall');
    const fr = page.frames().find(f => f.url().includes('human-body'));
    if (!fr) fail(`[${n}] hall frame not found`);
    else {
      await fr.locator('#btn-museum').click({force: true});
      await page.waitForFunction(() => !document.getElementById('hub').classList.contains('off') && !document.getElementById('veil').classList.contains('on'), null, {timeout: 8000}).catch(() => fail(`[${n}] did not return to the hub`));
    }
  } else notes.push(`[${n}] hub has no body-hall card yet`);
  await ctx.close();
  return shots;
}

const all = {};
await Promise.all(views.map(async v => { try { all[v[0]] = await run(v); } catch (e) { fail(`[${v[0]}] crashed: ${e.message.split('\n')[0]}`); } }));

// 把截圖排成一張張總覽圖，方便一次看完
const sheetCtx = await browser.newContext({deviceScaleFactor: 1});
for (const [n, w, h] of views) {
  const groups = all[n]; if (!groups) continue;
  for (const [g, files] of Object.entries(groups)) {
    if (!files.length) continue;
    const land = w > h, tw = land ? Math.min(w, 520) : Math.min(w, 300), cols = land ? 4 : 7;
    const html = `<body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:6px;padding:6px;width:max-content">${files.map(f => `<img src="file://${resolve(out, f)}" style="width:${tw}px;display:block">`).join('')}</body>`;
    const p = await sheetCtx.newPage(); await p.setViewportSize({width: cols * (tw + 6) + 6, height: 800});
    await writeFile(`${out}/_sheet.html`, html); await p.goto('file://' + resolve(out, '_sheet.html')); await p.waitForTimeout(300);
    await p.screenshot({path: `${out}/sheet-${n}-${g}.jpg`, type: 'jpeg', quality: 72, fullPage: true}); await p.close();
  }
}
await browser.close();
await writeFile(`${out}/report.txt`, [`errors: ${errors.length}`, ...errors, '', ...notes.sort()].join('\n') + '\n');
console.log(notes.sort().join('\n'));
if (errors.length) { console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log('all good');
