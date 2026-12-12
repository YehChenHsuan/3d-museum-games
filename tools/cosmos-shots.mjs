// 檢查宇宙探索館：各種螢幕尺寸的標題、地圖、16 個任務（操作、猜猜看、動畫解說）、太陽系展示廳、圖鑑和設定。
// 用法：node tools/cosmos-shots.mjs http://127.0.0.1:8080/3d-museum-games/ shots
import { chromium } from 'playwright';
import { mkdir, writeFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const [base = 'http://127.0.0.1:8080/3d-museum-games/', out = 'shots'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
// full = 每個任務都截圖；其他尺寸只截主要畫面和兩個任務（版面檢查每個任務都會跑）
const views = [['laptop', 1280, 720, true], ['tablet', 768, 1024, true], ['phone', 390, 844, true], ['phone-land', 844, 390, true],
  ['desktop', 1440, 900, false], ['tablet-land', 1024, 768, false], ['phone-s', 360, 640, false], ['phone-land-s', 667, 375, false]];
const errors = [], warns = [];
const fail = m => { errors.push(m); console.error('FAIL', m); };
const warn = m => { warns.push(m); console.log('warn', m); };
const browser = await chromium.launch();
const shot = (page, n, name) => page.screenshot({ path: `${out}/${n}-${name}.jpg`, type: 'jpeg', quality: 72 });

// 在頁面裡量版面：有沒有東西跑出螢幕、文字被切掉、按鈕太小
const measure = () => {
  const vw = innerWidth, vh = innerHeight, bad = [], info = {};
  const vis = e => { if (!e || e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const rect = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const inside = (e, name, pad = 1) => { if (!vis(e)) return; const r = rect(e); if (r[0] < -pad || r[1] < -pad || r[2] > vw + pad || r[3] > vh + pad) bad.push(`${name} outside the screen ${r}`); };
  if (document.documentElement.scrollWidth > vw + 1) bad.push(`page scrolls sideways ${document.documentElement.scrollWidth}>${vw}`);
  const scr = document.body.dataset.screen; info.screen = scr;
  const overlay = document.getElementById('overlay'), card = document.getElementById('card');
  if (scr === 'play') {
    for (const [sel, name] of [['#screen-play .topbar', 'topbar'], ['#stage-wrap', 'stage'], ['#panel', 'panel']]) inside(document.querySelector(sel), name);
    const st = document.querySelector('#stage-wrap').getBoundingClientRect(); info.stage = [Math.round(st.width), Math.round(st.height)];
    if (st.width * st.height < vw * vh * 0.34) bad.push(`stage is small: ${Math.round(st.width)}x${Math.round(st.height)}`);
    if (!vis(overlay)) {
      const gt = document.getElementById('guide-text'), gb = document.getElementById('guide-bubble');
      if (vis(gt)) { const c = getComputedStyle(gb), room = gb.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom), fs = parseFloat(getComputedStyle(gt).fontSize); info.guideFont = fs; if (gt.offsetHeight > room + 2) bad.push(`guide text clipped ${gt.offsetHeight}>${Math.round(room)}: ${gt.textContent.slice(0, 14)}`); if (fs < 13) info.smallGuide = `${fs}px: ${gt.textContent.slice(0, 14)}`; }
      const btns = [...document.querySelectorAll('#controls .btn, #btn-hint')].filter(vis);
      btns.forEach(b => { inside(b, 'button ' + b.textContent.trim()); const r = b.getBoundingClientRect(); if (r.height < 40 || r.width < 44) bad.push(`button too small ${b.textContent.trim()} ${Math.round(r.width)}x${Math.round(r.height)}`); if (b.scrollWidth > b.clientWidth + 2) bad.push('button text clipped ' + b.textContent.trim()); });
      for (let i = 0; i < btns.length; i++) for (let j = i + 1; j < btns.length; j++) { const a = btns[i].getBoundingClientRect(), b = btns[j].getBoundingClientRect(); if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(`buttons overlap ${btns[i].textContent.trim()} / ${btns[j].textContent.trim()}`); }
    }
  }
  if (vis(overlay) && vis(card)) {
    inside(card, 'card', 2);
    info.cardScroll = card.scrollHeight > card.clientHeight + 2 ? [card.scrollHeight, card.clientHeight] : 0;
    const cs = getComputedStyle(card);
    if (info.cardScroll && !/auto|scroll/.test(cs.overflowY)) bad.push(`card content cut off ${info.cardScroll}`);
    card.querySelectorAll('.quiz-opt').forEach((o, k) => { if (!info.cardScroll) inside(o, 'quiz option ' + k); const q = o.querySelector('.qt'); if (q && q.scrollWidth > q.clientWidth + 2) bad.push('quiz option text clipped: ' + q.textContent); });
    if (!info.cardScroll) card.querySelectorAll('.btn').forEach(b => { if (vis(b)) inside(b, 'card button ' + b.textContent.trim()); });
    const qp = document.querySelector('.qc-panel'); if (qp) { inside(qp, 'confirm panel'); qp.querySelectorAll('button').forEach(b => inside(b, 'confirm button')); }
    const ex = card.querySelector('.ex-stage'); if (ex) { const r = ex.getBoundingClientRect(); info.ex = [Math.round(r.width), Math.round(r.height)]; if (r.width < 200) bad.push('explain animation is small ' + info.ex); }
  }
  return { bad, info };
};
const check = async (page, n, step) => { const m = await page.evaluate(measure); for (const b of m.bad) fail(`[${n}] ${step}: ${b}`); if (m.info.cardScroll) warn(`[${n}] ${step}: card scrolls ${m.info.cardScroll}`); if (m.info.smallGuide) warn(`[${n}] ${step}: guide text is small ${m.info.smallGuide}`); return m.info; };

await Promise.all(views.map(async ([n, w, h, full]) => {
  const mobile = !/desktop|laptop/.test(n);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  const page = await ctx.newPage();
  page.on('pageerror', e => fail(`[${n}] pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) fail(`[${n}] console: ${m.text()}`); });
  page.on('requestfailed', r => { if (!/fonts\.g/.test(r.url())) fail(`[${n}] request failed: ${r.url()}`); });
  const T = ms => page.waitForTimeout(ms);
  try {
    await page.goto(base + 'cosmos/'); await T(1500);
    await shot(page, n, '01-title'); await check(page, n, 'title');
    const ids = await page.evaluate(() => MISSIONS.map(m => m.id));
    if (ids.length !== 16) fail(`[${n}] expected 16 missions, got ${ids.length}`);
    for (const sel of ['#btn-start', '#btn-gallery-title', '#btn-book-title', '#btn-settings-title', '#screen-title .voice-toggle']) {
      const r = await page.evaluate(s => { const e = document.querySelector(s); if (!e) return 'missing'; const b = e.getBoundingClientRect(); return b.width < 40 || b.height < 40 ? `small ${b.width}x${b.height}` : (b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight) ? 'outside' : ''; }, sel);
      if (r) fail(`[${n}] title ${sel}: ${r}`);
    }
    if (await page.evaluate(() => !document.getElementById('btn-museum').hidden) === false) warn(`[${n}] museum button hidden on standalone page`);
    // 語音開關
    const v0 = await page.evaluate(() => Store.settings.voice); await page.locator('#screen-title .voice-toggle').click(); await T(150);
    const v1 = await page.evaluate(() => Store.settings.voice); if (v0 === v1) fail(`[${n}] voice toggle did not change the setting`);
    await page.locator('#screen-title .voice-toggle').click(); await T(100);
    // 設定
    await page.locator('#btn-settings-title').click(); await T(400); await shot(page, n, '02-settings');
    const mm = await page.evaluate(() => { const c = document.getElementById('modal-card').getBoundingClientRect(); return c.left < -1 || c.top < -1 || c.right > innerWidth + 1 || c.bottom > innerHeight + 1 ? `modal outside ${[c.left, c.top, c.right, c.bottom].map(Math.round)}` : ''; });
    if (mm) fail(`[${n}] settings: ${mm}`);
    await page.locator('#modal-card [data-a=close]').click(); await T(300);
    // 地圖
    await page.locator('#btn-start').click(); await T(700); await shot(page, n, '03-map'); await check(page, n, 'map');
    const nodes = await page.locator('#map-body .node').count(); if (nodes !== 16) fail(`[${n}] map shows ${nodes} missions`);
    const mapScroll = await page.evaluate(() => { const b = document.getElementById('map-body'); const s = [b.scrollHeight, b.clientHeight]; b.scrollTop = b.scrollHeight; return s; });
    if (mapScroll[0] > mapScroll[1] + 2) { await T(250); await shot(page, n, '03b-map-bottom'); await page.evaluate(() => { document.getElementById('map-body').scrollTop = 0; }); }
    const nodeBad = await page.evaluate(() => [...document.querySelectorAll('#map-body .node')].filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2; }).map(e => e.textContent.trim()));
    if (nodeBad.length) fail(`[${n}] map nodes clipped: ${nodeBad.join(',')}`);

    // 16 個任務
    for (let k = 0; k < ids.length; k++) {
      const id = ids[k], tag = String(k + 1).padStart(2, '0') + '-' + id, shoot = full || k === 1 || k === 12;
      try {
        await page.evaluate(i => window.__cosmos.open(i), id); await T(500);
        if (k === 0) await shot(page, n, `m${tag}-0-intro`); await check(page, n, id + ' intro');
        await page.locator('#card [data-a=go]').click(); await T(900);
        const i1 = await check(page, n, id + ' play');
        await page.locator('#btn-hint').click(); await T(900);
        if (shoot) await shot(page, n, `m${tag}-1-play`);
        const i2 = await check(page, n, id + ' play+hint');
        if (i1.stage && i2.stage && (i1.stage[0] !== i2.stage[0] || i1.stage[1] !== i2.stage[1])) fail(`[${n}] ${id}: the stage changed size when the hint text appeared ${i1.stage} -> ${i2.stage}`);
        if (k === 0) {   // 失敗卡片
          await page.evaluate(() => window.__cosmos.App.api.fail('測試：沒有成功', '測試：這裡會說明原因', { keep: true })); await page.waitForSelector('#card [data-a=retry]', { timeout: 8000 }); await T(300);
          await shot(page, n, `m${tag}-1b-fail`); await check(page, n, id + ' fail'); await page.locator('#card [data-a=retry]').click(); await T(400);
        }
        await page.evaluate(() => window.__cosmos.auto());
        await page.waitForSelector('#card [data-a=quiz]', { timeout: 15000 }); await T(350);
        if (k === 0) await shot(page, n, `m${tag}-2-success`); await check(page, n, id + ' success');
        await page.locator('#card [data-a=quiz]').click(); await T(700);
        await check(page, n, id + ' quiz');
        if (k === 0) await shot(page, n, `m${tag}-3-quiz`);
        // 點一個答案 → 跳出 ✔ / ✘；先按 ✘ 再選一次，確認可以反悔
        await page.locator('#card .quiz-opt').nth(0).click(); await T(400);
        if (k === 0) { await page.locator('.qc-no').click(); await T(250); if (await page.locator('.quiz-confirm').count()) fail(`[${n}] ${id}: ✘ did not close the confirm box`); await page.locator('#card .quiz-opt').nth(1).click(); await T(400); }
        if (shoot) await shot(page, n, `m${tag}-3-confirm`);
        await check(page, n, id + ' confirm');
        await page.locator('.qc-yes').click();
        await page.waitForSelector('#card .ex-stage', { timeout: 8000 }); await T(2600);
        if (shoot) await shot(page, n, `m${tag}-4-explain`);
        await check(page, n, id + ' explain');
        if (k === 0 && n === 'laptop') {   // 聽完整段解說：關鍵字要一個一個亮起來
          await page.waitForFunction(() => { const c = [...document.querySelectorAll('#card .ex-key')]; return c.length && c.every(x => x.classList.contains('seen')) && !c.some(x => x.classList.contains('now')); }, null, { timeout: 90000 }).catch(() => fail(`[${n}] ${id}: explanation never finished`));
          await page.locator('#card [data-a=text]').click(); await T(300); await shot(page, n, `m${tag}-4b-explain-text`);
        }
        await page.locator('#card [data-a=ok]').click();
        await page.waitForSelector('#card [data-a=map]', { timeout: 8000 }); await T(1200);
        if (k === 0 || k === 15) await shot(page, n, `m${tag}-5-finish`); await check(page, n, id + ' finish');
        const stars = await page.evaluate(i => Store.starsOf(i), id); if (!(stars >= 1)) fail(`[${n}] ${id}: no stars saved`);
      } catch (e) { fail(`[${n}] ${id}: ${String(e.message).split('\n')[0]}`); await shot(page, n, `m${tag}-ERROR`).catch(() => { }); }
    }
    // 真的用手指／滑鼠玩：月球坑洞（點石頭）、太陽也是星星（按住按鈕）
    try {
      await page.evaluate(() => window.__cosmos.open('crater')); await T(400); await page.locator('#card [data-a=go]').click(); await T(700);
      const tap = async (fx, fy) => { const p = await page.evaluate(([fx, fy]) => { const S = window.__cosmos.Stage, r = S.cv.getBoundingClientRect(); return [r.left + S.ox + S.W * fx * S.scale, r.top + S.oy + S.H * fy * S.scale]; }, [fx, fy]); if (mobile) await page.touchscreen.tap(p[0], p[1]); else await page.mouse.click(p[0], p[1]); };
      await tap(0.75, 0.14); await page.waitForFunction(() => document.querySelector('#guide-text').textContent.includes('再來一個'), null, { timeout: 12000 }).catch(() => {}); await T(400); await tap(0.25, 0.14);
      await page.waitForSelector('#card [data-a=quiz]', { timeout: 10000 }).catch(() => fail(`[${n}] crater: real taps did not finish the mission`));
      await page.evaluate(() => window.__cosmos.open('sunstar')); await T(400); await page.locator('#card [data-a=go]').click(); await T(700);
      const hb = await page.locator('#controls .btn-hold').first().boundingBox();
      if (mobile) { const cdp = await ctx.newCDPSession(page); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: hb.x + hb.width / 2, y: hb.y + hb.height / 2 }] }); await page.waitForFunction(() => document.querySelector('#guide-text').textContent.includes('小亮點了'), null, { timeout: 30000 }).catch(() => {}); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down(); await page.waitForFunction(() => document.querySelector('#guide-text').textContent.includes('小亮點了'), null, { timeout: 30000 }).catch(() => {}); await page.mouse.up(); }
      await T(200); await shot(page, n, 'x1-sunstar-far');
      await page.locator('#controls .btn-green').click({ force: true });
      await page.waitForSelector('#card [data-a=quiz]', { timeout: 10000 }).catch(() => fail(`[${n}] sunstar: holding the button did not finish the mission`));
    } catch (e) { fail(`[${n}] real input: ${String(e.message).split('\n')[0]}`); }
    // 太陽系展示廳
    await page.evaluate(() => window.__cosmos.open('gallery')); await T(1200); await shot(page, n, 'g1-gallery'); await check(page, n, 'gallery');
    await page.locator('#controls .btn').nth(1).click(); await T(900); await page.locator('#controls .btn').nth(1).click(); await T(900);
    const seen = await page.evaluate(() => Store.data.seen.length); if (seen < 3) fail(`[${n}] gallery: next button did not visit new bodies (${seen})`);
    await page.evaluate(() => window.__cosmos.auto()); await T(1500); await shot(page, n, 'g2-gallery-all');
    // 回地圖、圖鑑
    await page.locator('#btn-play-back').click(); await T(600); await shot(page, n, '04-map-done'); await check(page, n, 'map done');
    await page.locator('#btn-book').click(); await T(700); await shot(page, n, '05-book'); await check(page, n, 'book');
    const bk = await page.evaluate(() => ({ stickers: document.querySelectorAll('#book-grid .sticker-card').length, got: document.querySelectorAll('#badge-row .badge.got').length }));
    if (bk.stickers !== 16) fail(`[${n}] book shows ${bk.stickers} stickers`); if (bk.got !== 5) fail(`[${n}] book shows ${bk.got} badges earned, expected 5`);
    await page.evaluate(() => { const g = document.querySelector('#screen-book .book-body') || document.getElementById('book-grid').parentElement; g.scrollTop = g.scrollHeight; }); await T(250); await shot(page, n, '05b-book-bottom');
    // 重新整理後進度還在
    await page.reload(); await T(900); const kept = await page.evaluate(() => Store.doneCount()); if (kept !== 16) fail(`[${n}] progress lost after reload (${kept})`);
    // 轉向：直的轉橫的，任務畫面要跟著重排
    if (mobile) { await page.evaluate(() => window.__cosmos.open('planetorder')); await T(300); await page.locator('#card [data-a=go]').click(); await T(500); await page.setViewportSize({ width: h, height: w }); await T(900); await shot(page, n, 'x2-rotated'); await check(page, n, 'rotated'); await page.setViewportSize({ width: w, height: h }); await T(500); }
    // 從博物館大廳進來（大廳有宇宙館的卡片時才檢查）
    await page.goto(base); await T(1200);
    if (await page.locator('.card.cosmos').count()) {
      await shot(page, n, 'h1-hub');
      const hub = await page.evaluate(() => { const hubEl = document.getElementById('hub'); const cs = [...document.querySelectorAll('.card')].map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }); return { n: cs.length, cs, scrolls: /auto|scroll/.test(getComputedStyle(hubEl).overflowY), sh: [hubEl.scrollHeight, hubEl.clientHeight], over: [...document.querySelectorAll('.card h2,.card .meter,.card .en')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) }; });
      console.log(n, 'hub', JSON.stringify(hub));
      for (const c of hub.cs) { if (c[0] < 0 || c[2] > w) fail(`[${n}] hub card outside the screen sideways ${c}`); if (!hub.scrolls && (c[1] < 0 || c[3] > h)) fail(`[${n}] hub card outside the screen ${c}`); }
      if (hub.over.length) fail(`[${n}] hub text overflows: ${hub.over.join(' | ')}`);
      if (hub.scrolls && hub.sh[0] > hub.sh[1] + 2) { await page.evaluate(() => { const e = document.getElementById('hub'); e.scrollTop = e.scrollHeight; }); await T(250); await shot(page, n, 'h1b-hub-bottom'); await page.evaluate(() => { const e = document.getElementById('hub'); e.scrollTop = 0; }); }
      const meter = await page.locator('.card.cosmos .meter').first().textContent(); if (!/16/.test(meter)) warn(`[${n}] hub card progress: ${meter}`);
      await page.locator('.card.cosmos').scrollIntoViewIfNeeded(); await page.locator('.card.cosmos').click();
      await page.waitForFunction(() => !document.getElementById('veil').classList.contains('on') && document.getElementById('stage').classList.contains('on'), null, { timeout: 20000 }).catch(() => fail(`[${n}] hub: cosmos hall never reported ready`));
      await T(800); await shot(page, n, 'h2-hub-cosmos');
      const fr = page.frames().find(f => /\/cosmos\//.test(f.url()));
      if (!fr) fail(`[${n}] hub: cosmos frame not found`);
      else {
        const mb = await fr.evaluate(() => { const b = document.getElementById('btn-museum'); if (b.hidden) return 'hidden'; const r = b.getBoundingClientRect(); return r.width < 40 || r.height < 40 ? 'small' : ''; }); if (mb) fail(`[${n}] hub: back-to-museum button ${mb}`);
        await fr.locator('#btn-museum').click();
        await page.waitForFunction(() => !document.getElementById('hub').classList.contains('off') && !document.getElementById('veil').classList.contains('on'), null, { timeout: 8000 }).catch(() => fail(`[${n}] hub: did not come back from the cosmos hall`));
        await T(500); await shot(page, n, 'h3-hub-back');
      }
    } else console.log(n, 'hub has no cosmos card yet');
  } catch (e) { fail(`[${n}] ${String(e.message).split('\n')[0]}`); await shot(page, n, 'ERROR').catch(() => { }); }
  await ctx.close();
}));

// 把同一個尺寸的任務截圖排成一大張，方便一次看完
const files = (await readdir(out)).filter(f => f.endsWith('.jpg')).sort();
const sheetPage = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
for (const [n, w, h, full] of views) {
  if (!full) continue;
  for (const kind of ['1-play', '3-confirm', '4-explain']) {
    const list = files.filter(f => f.startsWith(n + '-m') && f.endsWith(`-${kind}.jpg`)); if (!list.length) continue;
    const cols = w > h ? 4 : 8, tw = Math.floor(1560 / cols);
    const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:5px;padding:5px;width:max-content">${list.map(f => `<img src="file://${resolve(out, f)}" style="width:${tw}px;display:block">`).join('')}</body>`;
    await writeFile(`${out}/_sheet.html`, html); await sheetPage.goto('file://' + resolve(out, '_sheet.html')); await sheetPage.waitForTimeout(400);
    await sheetPage.screenshot({ path: `${out}/sheet-${n}-${kind}.jpg`, type: 'jpeg', quality: 80, fullPage: true });
  }
}
await browser.close();
await writeFile(`${out}/report.txt`, `errors: ${errors.length}\n${errors.join('\n')}\n\nwarnings: ${warns.length}\n${warns.join('\n')}\n`);
console.log(`\n${errors.length} errors, ${warns.length} warnings`);
if (errors.length) process.exit(1);
