// 環境生態館自動檢查：用多種螢幕尺寸截圖，把 12 個展品都自動玩到完成，記錄 3D 的每秒張數與錯誤。
// 用法：node tools/eco-shots.mjs http://127.0.0.1:8080/3d-museum-games/ shots
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.argv[2], out = process.argv[3] || 'shots';
fs.mkdirSync(out, { recursive: true });
const log = []; const say = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });

const sizes = [
  ['desktop', 1280, 720], ['phone', 390, 844], ['phone-land', 844, 390], ['ipad-port', 768, 1024], ['ipad-land', 1024, 768], ['small', 360, 640],
];
const ids = ['island', 'foodchain', 'balance', 'watercycle', 'river', 'airquiz', 'recycle', 'bag', 'wastequiz', 'greentown', 'energy', 'earthquiz'];
let bad = 0;

async function page(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 900 });
  await ctx.addInitScript(() => { if (!localStorage.getItem('eco-hall-v1')) localStorage.setItem('eco-hall-v1', JSON.stringify({ settings: { voice: false, sfx: false } })); });
  const p = await ctx.newPage();
  p.on('pageerror', e => { bad++; say('  PAGEERROR', e.message); });
  p.on('console', m => { if (m.type() === 'error') { bad++; say('  CONSOLE', m.text()); } });
  return p;
}
const overflow = p => p.evaluate(() => {
  const r = [];
  if (document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1) r.push('page scrolls');
  for (const el of document.querySelectorAll('.screen.active *')) {
    const b = el.getBoundingClientRect(); if (!b.width || getComputedStyle(el).position === 'fixed') continue;
    if (el.closest('.tags,.confetti,.river-water,.title-bg')) continue;
    if (b.right > innerWidth + 2 || b.bottom > innerHeight + 2 || b.left < -2) { r.push((el.className.baseVal ?? el.className) + ' ' + Math.round(b.left) + ',' + Math.round(b.bottom)); if (r.length > 4) break; }
  }
  return r;
});

// 遮擋檢查：展品裡可以點的東西不可以被量表、進度點蓋住，也不可以跑出展示框
const covered = p => p.evaluate(() => {
  const r = [], stage = document.querySelector('#stage-wrap'); if (!stage) return r;
  const sb = stage.getBoundingClientRect();
  const covers = [...document.querySelectorAll('#stage .air-meter, #stage .river-meter, #stage .house-meter, #dots')].map(e => [e, e.getBoundingClientRect()]);
  for (const el of document.querySelectorAll('#stage button, #stage .thing, #stage .tag')) {
    const b = el.getBoundingClientRect(); if (!b.width || getComputedStyle(el).visibility === 'hidden') continue;
    const nm = (el.className.baseVal ?? el.className) + ' "' + (el.textContent || '').trim().slice(0, 6) + '"';
    if (b.left < sb.left - 2 || b.right > sb.right + 2 || b.top < sb.top - 2 || b.bottom > sb.bottom + 2) r.push('outside ' + nm);
    for (const [c, cb] of covers) { if (c.contains(el)) continue; const ix = Math.min(b.right, cb.right) - Math.max(b.left, cb.left), iy = Math.min(b.bottom, cb.bottom) - Math.max(b.top, cb.top); if (ix > 4 && iy > 4) r.push('under ' + (c.id || c.className) + ': ' + nm); }
    if (r.length > 5) break;
  }
  return r;
});

for (const [name, w, h] of sizes) {
  say(`== ${name} ${w}x${h}`);
  const p = await page(w, h);
  await p.goto(base + 'ecology/'); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/${name}-0-title.png` });
  let o = await overflow(p); if (o.length) { bad++; say('  OVERFLOW title', o.join(' | ')); }
  await p.click('#btn-start'); await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/${name}-1-map.png` });
  o = await overflow(p); if (o.length) { bad++; say('  OVERFLOW map', o.join(' | ')); }
  const full = name === 'desktop' || name === 'phone';
  for (const id of (full ? ids : ['island', 'river', 'airquiz', 'greentown', 'bag', 'energy', 'recycle', 'foodchain', 'watercycle'])) {
    await p.goto(base + 'ecology/?ex=' + id); await p.waitForTimeout(500);
    await p.click('[data-a=go]');
    await p.waitForTimeout(id === 'island' || id === 'watercycle' || id === 'recycle' || id === 'greentown' ? 3500 : 1200);
    await p.screenshot({ path: `${out}/${name}-ex-${id}.png` });
    o = await overflow(p); if (o.length) { bad++; say('  OVERFLOW', id, o.join(' | ')); }
    o = await covered(p); if (o.length) { bad++; say('  COVERED', id, o.join(' | ')); }
    if (!full) continue;
    const t0 = Date.now();
    try {
      await p.evaluate(() => window.__eco.ctx().auto());
      await p.waitForSelector('.card.win', { timeout: 30000 });
      const st = await p.evaluate(() => { const E = window.__eco.ctx() && window.__eco.ctx().E; return E ? E.stats() : null; });
      say(`  ${id} done in ${((Date.now() - t0) / 1000).toFixed(1)}s` + (st ? ` fps=${st.fps.toFixed(1)} ratio=${st.ratio}` : ''));
      await p.waitForTimeout(900);
      if (name === 'desktop' || ['island', 'greentown'].includes(id)) await p.screenshot({ path: `${out}/${name}-win-${id}.png` });
    } catch (e) { bad++; say(`  FAIL ${id}: ${e.message.split('\n')[0]}`); await p.screenshot({ path: `${out}/${name}-fail-${id}.png` }); }
  }
  if (full) { await p.goto(base + 'ecology/'); await p.waitForTimeout(400); await p.click('#btn-book-title'); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/${name}-2-book.png` }); }
  await p.context().close();
}

// 大廳：卡片要看得到，點下去要能打開生態館
for (const [name, w, h] of [['hub-desktop', 1280, 720], ['hub-phone', 390, 844], ['hub-ipad', 1024, 768]]) {
  const p = await page(w, h);
  await p.goto(base); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/${name}.png` });
  const card = p.locator('.card[data-game="ecology"]');
  await card.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${out}/${name}-card.png` });
  await card.click();
  try { await p.waitForFunction(() => !document.getElementById('veil').classList.contains('on'), null, { timeout: 15000 }); say(`${name}: hall opened from hub`); }
  catch { bad++; say(`${name}: FAIL hall did not report ready`); }
  await p.waitForTimeout(800); await p.screenshot({ path: `${out}/${name}-open.png` });
  await p.context().close();
}
await browser.close();
say(`problems: ${bad}`);
fs.writeFileSync(`${out}/report.txt`, log.join('\n') + '\n');
