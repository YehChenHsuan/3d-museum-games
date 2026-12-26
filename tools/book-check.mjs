// 互動繪本館檢查：用真的瀏覽器把每一本書從頭玩到尾（先故意排錯，再排對），並截圖。
// 用法：node tools/book-check.mjs 網址 輸出資料夾 [書的代號,...]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [,, base, out, only] = process.argv; mkdirSync(out, { recursive: true });
const rep = []; const say = s => { rep.push(s); console.log(s); }; let bad = 0; const fail = s => { bad++; say('✗ ' + s); };
const b = await chromium.launch({ channel: 'chrome' }); const url = base + 'picture-books/index.html';
const open = async (w, h, q = '', hash = '', o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...o }); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) p.errs.push(m.text()); }); await p.goto(url + q + hash); await p.waitForFunction(() => window.HB && HB.ready, null, { timeout: 20000 }); return p; };
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 72 });
const doG = async (p, g) => { const P = g.pts; if (g.k === 'tap') { await p.mouse.click(P[0][0], P[0][1]); return; } await p.mouse.move(P[0][0], P[0][1]); await p.mouse.down(); if (g.k === 'hold') await p.waitForTimeout(g.ms + 120); else for (let i = 1; i < P.length; i++) await p.mouse.move(P[i][0], P[i][1], { steps: P.length > 8 ? 2 : 9 }); await p.waitForTimeout(25); await p.mouse.up(); };
const play = async (id, w, h, tag, wrongs) => {
  const p = await open(w, h, '?fast=1', '#' + id); await p.waitForTimeout(700); if (tag === 'main') await shot(p, `${id}-00`); await p.click('.go', { force: true }); let last = -1, n = 0, wr = 0, same = 0, t0 = Date.now(), log = []; const N = await p.evaluate(i => HB.books[i].pages.length, id);
  while (Date.now() - t0 < 100000) { let s = await p.evaluate(() => HB.probe()); if (s.end) break; if (s.err) { fail(`${id} 第 ${s.i + 1} 頁程式錯誤：${s.err}`); break; }
    if (s.i !== undefined && s.i !== last) { last = s.i; n = 0; wr = 0; same = Date.now(); await p.waitForTimeout(90); if (tag !== 'main') { /* 換頁後的第一張 */ } }
    if (s.done) { const k = String(s.i + 1).padStart(2, '0'); await p.waitForTimeout(tag === 'main' ? 450 : 60); if (tag === 'main') await shot(p, `${id}-${k}b`); else if (s.i % 4 === 1) await shot(p, `${id}-${k}-${tag}`); log.push(k + ':' + n); await p.click('#next', { force: true }); await p.waitForTimeout(70); continue; }
    if (!s.type) { await p.waitForTimeout(25); if (Date.now() - same > 20000) { fail(`${id} 第 ${last + 1} 頁卡住（沒有互動也沒有結束）`); break; } continue; }
    if (s.nog) { await p.waitForTimeout(30); continue; }
    if (n === 0 && tag === 'main') { await p.waitForTimeout(550); await shot(p, `${id}-${String(s.i + 1).padStart(2, '0')}a`); s = await p.evaluate(() => HB.probe()); if (!s.g) continue; }
    const g = s.g; if (g.pts.some(q => q[0] < 0 || q[1] < 0 || q[0] > w || q[1] > h)) fail(`${id} 第 ${s.i + 1} 頁的目標跑到畫面外 ${JSON.stringify(g.pts.slice(0, 2))}`);
    if (wrongs && s.hasWrong && wr < (s.type === 'order' ? 5 : 1)) { const x = await p.evaluate(() => HB.probe(true)); wr++; if (x.g) { await doG(p, x.g); n++; await p.waitForTimeout(s.type === 'order' ? 60 : 120); if (s.type === 'order' && wr >= 2) { const m = await p.evaluate(() => HB.probe(true)); if (m.nog) await p.waitForTimeout(600); } continue; } }
    await doG(p, g); n++; await p.waitForTimeout(45); if (n > 160) { fail(`${id} 第 ${s.i + 1} 頁做了 ${n} 次還沒過`); break; } }
  await p.waitForTimeout(300); const e = await p.evaluate(() => HB.probe()); if (!e.end) fail(`${id}（${tag}）沒有走到最後，停在第 ${last + 1}／${N} 頁`); else say(`✓ ${id}（${tag} ${w}×${h}）走完 ${N} 頁，每頁手勢數 ${log.join(' ')}，${((Date.now() - t0) / 1000).toFixed(0)} 秒`); if (tag === 'main') await shot(p, `${id}-99`); if (p.errs.length) fail(`${id}（${tag}）主控台錯誤：${p.errs.slice(0, 3).join(' | ')}`); await p.context().close(); };
const p0 = await open(1024, 768); const ids = await p0.evaluate(() => HB.BOOKS.map(b => b.id)); await p0.waitForTimeout(1500); await shot(p0, '_shelf-ipad'); if (p0.errs.length) fail('書架錯誤：' + p0.errs[0]); await p0.context().close();
const list = only ? ids.filter(i => only.split(/[\s,]+/).includes(i)) : ids; if (!list.length) { console.log('沒有找到要測的書'); writeFileSync(out + '/report.txt', '沒有找到要測的書\n'); process.exit(1); } const jobs = [];
for (const id of list) jobs.push(() => play(id, 1024, 768, 'main', true), () => play(id, 844, 390, 'phone', false), () => play(id, 390, 844, 'port', false));
for (const [n, w, h] of [['desk', 1440, 900], ['phone', 844, 390], ['port', 390, 844], ['padport', 820, 1180]]) jobs.push(async () => { const p = await open(w, h); await p.waitForTimeout(1500); await shot(p, '_shelf-' + n); const over = await p.evaluate(() => [...document.querySelectorAll('.spage:first-child .bk')].some(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; })); if (over) fail('書架在 ' + n + ' 有書超出畫面'); await p.context().close(); const q = await open(w, h, '', '#' + list[0]); await q.waitForTimeout(900); await shot(q, '_cover-' + n); await q.context().close(); });
let k = 0; await Promise.all(Array.from({ length: 3 }, async () => { while (k < jobs.length) { const j = jobs[k++]; try { await j(); } catch (e) { fail('測試中斷：' + String(e).slice(0, 300)); } } }));
say(bad ? `共 ${bad} 個問題` : '全部通過'); writeFileSync(out + '/report.txt', rep.join('\n') + '\n'); await b.close(); process.exit(bad ? 1 : 0);
