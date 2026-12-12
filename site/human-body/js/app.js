/* 人體探險館 — 主程式：畫面切換、身體地圖、探險站流程（任務 → 猜猜看 → 動畫解說 → 星星貼紙）、貼紙簿、設定 */
'use strict';

const App = { screen: 'title', st: null, ctx: null, run: null, cardReplay: null, greeted: false };
const ZONE = Object.fromEntries(ZONES.map(z => [z.id, z]));
const ST = () => STATIONS;
const stById = id => STATIONS.find(s => s.id === id);
const NUM = ['一', '二', '三', '四'];

/* ================= 自然博物館大廳 =================
   這個展館放在博物館網站的 human-body/ 資料夾：
   - 被首頁用內嵌畫面打開時，載入完成要通知首頁收起讀取畫面，按「回博物館」請首頁切回大廳。
   - 直接打開展館網址時，博物館首頁就在上一層。 */
const Museum = {
  embedded: (() => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } })(),
  tell(type) { try { window.parent.postMessage({ type }, location.origin); } catch (e) { } },
  back() {
    Sfx.click(); Voice.stop();
    if (this.embedded) this.tell('museum:hub'); else location.href = '../';
  },
  init() {
    const b = $('#btn-museum');
    b.hidden = false;
    b.addEventListener('click', () => this.back());
    if (this.embedded) document.body.classList.add('in-museum');
  },
};
// 離開頁面或切到背景時把還在唸的語音停掉
window.addEventListener('pagehide', () => { try { speechSynthesis.cancel(); } catch (e) { } });
document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });

/* ================= 畫面切換 ================= */
function show(id) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + id));
  App.screen = id;
}

/* ================= 語音開關（每個畫面右上角都有） ================= */
function syncVoiceButtons() {
  const on = Voice.active;
  $$('.voice-toggle').forEach(b => {
    b.textContent = on ? '🔊' : '🔇';
    b.classList.toggle('off', !on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = !Voice.supported ? '這個瀏覽器沒有語音功能' : on ? '語音：開（點一下關掉）' : '語音：關（點一下打開）';
  });
}
function toggleVoice() {
  Sfx.unlock(); Sfx.click();
  if (!Voice.supported) { toast('這個瀏覽器沒有語音功能'); return; }
  Store.settings.voice = !Store.settings.voice; Store.save();
  if (!Store.settings.voice) { Voice.stop(); toast('🔇 語音關掉了'); }
  else { toast('🔊 語音打開了'); Voice.speak('語音打開了！'); }
  syncVoiceButtons();
}
let toastTimer = 0;
function toast(text) {
  let t = $('#toast');
  if (!t) t = H('div', { id: 'toast', class: 'toast' }, $('#app'));
  t.textContent = text; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 1800);
}

/* ================= 標題 ================= */
function initTitle() {
  $('#title-art').innerHTML = `<div class="ta-kid">${Art.kid()}</div><div class="ta-cat">${Art.mascot()}</div>`;
  $$('#title-art .organ').forEach(g => g.classList.add('done'));
  $('#guide-cat').innerHTML = Art.mascot();
  $('#btn-start').addEventListener('click', () => { Sfx.unlock(); Sfx.pick(); openMap(); });
  $('#btn-book-title').addEventListener('click', () => { Sfx.unlock(); Sfx.click(); openBook('title'); });
  $('#btn-settings-title').addEventListener('click', () => { Sfx.unlock(); Sfx.click(); openSettings(); });
}

/* ================= 身體地圖 ================= */
function openMap() {
  ANIM_EPOCH++; Voice.stop(); closeCard(); renderMap(); show('map');
  const left = ST().filter(s => !Store.starsOf(s.id)).length;
  if (!App.greeted) { App.greeted = true; Voice.speak(left === ST().length ? '歡迎來到人體探險館！點一個圓圓的按鈕，出發去探險吧！' : left ? '歡迎回來！還有新的地方可以探險喔！' : '歡迎回來！你已經把全身都探險完了，好厲害！'); }
}
function renderMap() {
  $('#map-stars').textContent = '⭐ ' + Store.totalStars();
  const fig = $('#map-fig');
  fig.innerHTML = Art.kid();
  $$('.organ', fig).forEach(g => {
    const st = stById(g.dataset.st); if (!st) return;
    g.classList.toggle('done', Store.starsOf(st.id) > 0);
    g.addEventListener('click', () => { Sfx.unlock(); Sfx.pick(); openStation(st); });
  });
  const col = z => {
    const list = ST().filter(s => s.zone === z.id);
    return `<div class="zone" style="--c:${z.color};--d:${z.dark}"><div class="zone-name">${z.name}</div>` + list.map(s => {
      const n = Store.starsOf(s.id);
      return `<button class="pin${n ? ' done' : ''}" data-st="${s.id}" aria-label="${s.title}（${s.organ}）">
        <span class="pin-ico">${Art.icon(s.id)}</span>
        <span class="pin-name">${s.title}</span>
        <span class="pin-stars">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>
      </button>`;
    }).join('') + '</div>';
  };
  $('#pins-left').innerHTML = ZONES.slice(0, 2).map(col).join('');
  $('#pins-right').innerHTML = ZONES.slice(2).map(col).join('');
  $$('#screen-map .pin').forEach(b => {
    const st = stById(b.dataset.st);
    const hot = on => { const g = $(`.organ[data-st="${st.id}"]`, fig); if (g) g.classList.toggle('hot', on); };
    b.addEventListener('pointerenter', () => hot(true));
    b.addEventListener('pointerleave', () => hot(false));
    b.addEventListener('focus', () => hot(true));
    b.addEventListener('blur', () => hot(false));
    b.addEventListener('click', () => { Sfx.unlock(); Sfx.pick(); openStation(st); });
  });
}

/* ================= 探險站 ================= */
const stage = $('#stage');
const controls = $('#controls');
let cleanups = [];

function setBubble(text) { $('#guide-text').textContent = text || ''; }
function makeCtx(st) {
  const ctx = {
    st, svg: stage, controls,
    done: false, hintUsed: false, fails: 0, hintFn: null, lastSay: '',
    alive() { return App.ctx === ctx; },
    // voice：要唸的話；bubble：對話框裡的短字（不給就不換）
    say(voice, bubble) { if (bubble !== undefined) setBubble(bubble); ctx.lastSay = voice; return Voice.speak(voice); },
    bubble(text) { setBubble(text); },
    // 做錯了：音效、喵博士搖頭、說明哪裡不對；錯兩次以上提示按鈕會閃
    fail(voice, bubble) {
      if (ctx.done) return;
      ctx.fails++; Sfx.fail();
      const cat = $('#guide-cat'); cat.classList.remove('oops'); void cat.offsetWidth; cat.classList.add('oops');
      ctx.say(voice, bubble === undefined ? '再試一次！' : bubble);
      if (ctx.fails >= 2 && !ctx.hintUsed) $('#btn-hint').classList.add('nudge');
    },
    // 做對一步
    good(voice, bubble) { Sfx.correct(); if (voice) ctx.say(voice, bubble); else if (bubble !== undefined) setBubble(bubble); },
    progress(n, total) { $('#pips').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); },
    onHint(fn) { ctx.hintFn = fn; },
    clearHint() { $$('.finger,.hint-ring', stage).forEach(e => e.remove()); $$('.hint-glow').forEach(e => e.classList.remove('hint-glow')); },
    // 用小手和光圈指出下一步
    point(x, y, r = 46) { ctx.clearHint(); Art.ring(stage, x, y, r); Art.finger(stage, x + 6, y + 10); },
    on(target, type, fn, opt) { target.addEventListener(type, fn, opt); cleanups.push(() => target.removeEventListener(type, fn, opt)); },
    cleanup(fn) { cleanups.push(fn); },
    async success(voice) {
      if (ctx.done) return;
      ctx.done = true; ctx.clearHint(); $('#btn-hint').classList.remove('nudge');
      Sfx.success(); confetti();
      const epoch = ANIM_EPOCH;
      const t0 = performance.now();
      await ctx.say(voice || '成功了！', '成功了！');
      const rest = 1500 - (performance.now() - t0); if (rest > 0) await wait(rest);
      if (epoch !== ANIM_EPOCH || !ctx.alive()) return;
      successCard(st);
    },
  };
  return ctx;
}
function clearStage() {
  cleanups.forEach(f => { try { f(); } catch (e) { } }); cleanups = [];
  stage.innerHTML = ''; controls.innerHTML = ''; $('#pips').innerHTML = '';
  $('#btn-hint').classList.remove('nudge');
}
function openStation(st) {
  App.st = st;
  const z = ZONE[st.zone];
  const scr = $('#screen-play'); scr.style.setProperty('--c', z.color); scr.style.setProperty('--d', z.dark);
  $('#play-title').innerHTML = `<span class="tt-ico">${Art.icon(st.id)}</span><span>${st.title}</span>`;
  show('play');
  startStation(st);
}
function startStation(st) {
  ANIM_EPOCH++; Voice.stop(); closeCard(); clearStage(); $('#confetti').innerHTML = '';
  App.run = { quizOk: false };
  const ctx = App.ctx = makeCtx(st);
  try { st.setup(ctx); } catch (e) { console.error(e); }
  ctx.say(st.intro, st.goal);
}
function leaveStation() { ANIM_EPOCH++; App.ctx = null; Voice.stop(); closeCard(); clearStage(); openMap(); }

function useHint() {
  const ctx = App.ctx; if (!ctx || ctx.done) return;
  Sfx.unlock(); Sfx.pop();
  ctx.hintUsed = true; $('#btn-hint').classList.remove('nudge');
  const said = ctx.hintFn ? ctx.hintFn() : null;
  if (said !== false) ctx.say(typeof said === 'string' ? said : ctx.st.hint, '💡 ' + (ctx.st.hintShort || '跟著小手做！'));
}
function replay() {
  Sfx.unlock(); Sfx.click();
  if (!$('#overlay').hidden && App.cardReplay) return App.cardReplay();
  const ctx = App.ctx; if (ctx && ctx.lastSay) Voice.speak(ctx.lastSay);
}

/* ---------- 卡片 ---------- */
function card(html, o = {}) {
  const c = $('#card');
  c.className = 'card ' + (o.cls || '');
  c.innerHTML = html;
  c.scrollTop = 0;
  $('#overlay').hidden = false;
  App.cardReplay = o.say ? () => Voice.speak(o.say) : null;
  if (o.say) Voice.speak(o.say);
  return c;
}
function closeCard() { $('#overlay').hidden = true; $('#card').innerHTML = ''; $$('.quiz-confirm').forEach(e => e.remove()); App.cardReplay = null; }
function cardBtn(c, sel, fn) { const b = c.querySelector(sel); if (b) b.addEventListener('click', () => { Sfx.unlock(); Sfx.click(); fn(); }); }
function confetti() {
  const box = $('#confetti'), colors = ['#ff6b8a', '#ffd23f', '#51cf66', '#4dabf7', '#ff9f43', '#b197fc'];
  for (let i = 0; i < 34; i++) {
    const p = H('i', { style: { left: rand(4, 96) + '%', background: colors[i % colors.length], animationDelay: rand(0, .35) + 's', animationDuration: rand(1.3, 2.1) + 's', transform: `rotate(${rand(0, 360)}deg)` } }, box);
    setTimeout(() => p.remove(), 2600);
  }
}
const optIcon = o => o.i ? Art.icon(o.i) : o.s ? `<svg viewBox="0 0 100 100" class="icon" aria-hidden="true">${o.s}</svg>` : `<span class="emo">${o.e || ''}</span>`;

function successCard(st) {
  const c = card(`
    <div class="hero-cat happy">${Art.mascot()}</div>
    <h2>任務成功！</h2>
    <p class="card-sub">接下來，猜猜看！</p>
    <div class="card-actions"><button class="btn btn-big btn-primary" data-a="quiz"><span class="ico">▶</span><span>猜猜看</span></button></div>`,
    { say: '太棒了！任務成功！接下來，猜猜看！', cls: 'success' });
  cardBtn(c, '[data-a=quiz]', () => quizCard(st));
}

/* ---------- 猜猜看：點選項先唸出來，再按 ✔ / ✘ 決定 ---------- */
function quizCard(st) {
  const q = st.quiz;
  const opts = shuffle(q.options);
  const optSay = (o, k) => `第${NUM[k]}個，${o.t}`;
  const c = card(`
    <div class="quiz-head"><div class="hero-cat small">${Art.mascot()}</div><p class="quiz-q">${q.q}</p><button class="icon-btn quiz-listen" data-a="listen" aria-label="再聽一次題目">🔊</button></div>
    <div class="quiz-opts">${opts.map((o, k) => `
      <button class="quiz-opt" data-k="${k}"><span class="abc">${k + 1}</span><span class="e">${optIcon(o)}</span><span class="t">${o.t}</span></button>`).join('')}
    </div>
    <p class="quiz-tip">點一個答案聽聽看，再按 ✔ 決定</p>`, { cls: 'quiz' });
  let answered = false, readTok = 0, confirmBox = null;
  const btns = $$('.quiz-opt', c);
  const clearReading = () => btns.forEach(r => r.classList.remove('reading'));
  // 依序唸題目和每個選項，唸到哪個選項就把它亮起來
  const readAll = async () => {
    const my = ++readTok; clearReading();
    if (!Voice.active) return;
    await Voice.speak(q.q);
    for (let k = 0; k < opts.length; k++) {
      if (my !== readTok || answered || confirmBox) return;
      btns[k].classList.add('reading');
      await Voice.speak(optSay(opts[k], k));
      btns[k].classList.remove('reading');
    }
    if (my === readTok && !answered && !confirmBox) Voice.speak('你覺得是哪一個呢？點一下答案聽聽看！');
  };
  App.cardReplay = () => { if (confirmBox) Voice.speak(confirmBox.dataset.say); else readAll(); };
  readAll();
  cardBtn(c, '[data-a=listen]', () => { if (!answered) readAll(); });

  const closeConfirm = () => { if (confirmBox) { confirmBox.remove(); confirmBox = null; } clearReading(); };
  const commit = k => {
    if (answered) return; answered = true;
    closeConfirm(); Voice.stop();
    const o = opts[k];
    App.run.quizOk = !!o.ok;
    btns.forEach(x => {
      const ox = opts[+x.dataset.k];
      if (ox.ok) x.classList.add('right'); else if (+x.dataset.k === k) x.classList.add('wrong'); else x.classList.add('dim');
    });
    if (o.ok) Sfx.correct(); else Sfx.wrong();
    const epoch = ANIM_EPOCH;
    setTimeout(() => { if (epoch === ANIM_EPOCH) explainCard(st, o); }, 1100);
  };
  const ask = k => {
    if (answered) return;
    readTok++; closeConfirm();
    const o = opts[k];
    btns[k].classList.add('reading');
    const say = `${optSay(o, k)}。要選這個嗎？`;
    confirmBox = H('div', { class: 'quiz-confirm', role: 'dialog', 'aria-label': '確定要選這個答案嗎？' }, $('#overlay'));
    confirmBox.dataset.say = say;
    confirmBox.innerHTML = `
      <div class="qc-panel">
        <div class="qc-opt"><span class="abc">${k + 1}</span><span class="e">${optIcon(o)}</span><span class="t">${o.t}</span></div>
        <button class="icon-btn qc-listen" aria-label="再聽一次">🔊</button>
        <p class="qc-ask">要選這個嗎？</p>
        <div class="qc-btns">
          <button class="qc-no" aria-label="不要，再想想">✘</button>
          <button class="qc-yes" aria-label="就選這個">✔</button>
        </div>
      </div>`;
    confirmBox.querySelector('.qc-yes').addEventListener('click', () => commit(k));
    confirmBox.querySelector('.qc-no').addEventListener('click', () => { Sfx.click(); Voice.stop(); closeConfirm(); });
    confirmBox.querySelector('.qc-listen').addEventListener('click', () => { Sfx.click(); Voice.speak(say); });
    Sfx.click();
    Voice.speak(say);
  };
  btns.forEach(b => b.addEventListener('click', () => { Sfx.unlock(); ask(+b.dataset.k); }));
}

/* ---------- 動畫解說：語音 + 動畫 + 幾個關鍵詞，全文收在「給大人」 ---------- */
function explainCard(st, chosen) {
  const right = st.quiz.options.find(o => o.ok);
  const head = chosen.ok ? '答對了！你好厲害！' : '差一點點！沒關係，我們一起來看看。';
  const ans = chosen.ok ? '' : `答案是：${right.t}。`;
  const keys = (st.keys || []).map(k => Array.isArray(k) ? { t: k[0], m: k[1] } : { t: k, m: k });
  const c = card(`
    <div class="ex-head"><span class="ex-emo">${chosen.ok ? '🥳' : '💡'}</span><h2>${chosen.ok ? '答對了！' : '差一點點！'}</h2>
      <div class="ex-ans"><b>✔</b><span class="e">${optIcon(right)}</span><span class="t">${right.t}</span></div></div>
    <div class="ex-main">
      <div class="ex-stage-wrap"><svg class="ex-stage" viewBox="0 0 400 240" role="img" aria-label="${st.title}的原理動畫"></svg></div>
      <div class="ex-side">
        <div class="ex-keys">${keys.map((k, i) => `<span class="ex-key" data-i="${i}">${k.t}</span>`).join('')}${st.fact ? `<span class="ex-key ex-life" data-life="1">⭐ ${st.factKey || '你知道嗎'}</span>` : ''}</div>
        <div class="card-actions">
          <button class="btn btn-soft" data-a="again"><span class="ico">🔊</span><span>再聽一次</span></button>
          <button class="btn btn-big btn-green" data-a="ok"><span>我懂了</span><span class="ico">👍</span></button>
        </div>
      </div>
    </div>
    <button class="ex-text-toggle" data-a="text">📄 文字說明（給大人）</button>
    <div class="ex-text" hidden><p>${st.explain}</p>${st.fact ? `<p>⭐ ${st.fact}</p>` : ''}</div>`, { cls: 'explain' });
  const exStage = c.querySelector('.ex-stage');
  try { playExplainAnim(st.id, exStage); } catch (e) { console.error(e); }
  const chips = $$('.ex-key', c);
  const split = s => (String(s).match(/[^。！？!?]+[。！？!?]*/g) || []).map(x => x.trim()).filter(Boolean);
  const lines = [...split(head + ans).map(t => ({ t })), ...split(st.explain).map(t => ({ t })), ...split(st.fact || '').map(t => ({ t, life: true }))];
  let tok = 0;
  const light = line => chips.forEach(ch => {
    const hit = ch.dataset.life ? !!line.life : line.t.includes(keys[+ch.dataset.i].m);
    ch.classList.toggle('now', hit);
    if (hit) ch.classList.add('seen');
  });
  const narrate = async () => {
    const my = ++tok;
    chips.forEach(ch => ch.classList.remove('now', 'seen'));
    if (!Voice.active) { chips.forEach(ch => ch.classList.add('seen')); return; }
    for (const line of lines) {
      if (my !== tok || !exStage.isConnected) return;
      light(line);
      await Voice.speak(line.t);
    }
    if (my === tok) chips.forEach(ch => { ch.classList.remove('now'); ch.classList.add('seen'); });
  };
  App.cardReplay = narrate;
  narrate();
  cardBtn(c, '[data-a=again]', narrate);
  cardBtn(c, '[data-a=text]', () => { const t = c.querySelector('.ex-text'); t.hidden = !t.hidden; if (!t.hidden) t.scrollIntoView({ block: 'nearest' }); });
  cardBtn(c, '[data-a=ok]', () => { tok++; Voice.stop(); finishCard(st); });
}

function finishCard(st) {
  const stars = 1 + (App.run.quizOk ? 1 : 0) + 1;
  const before = Store.starsOf(st.id);
  Store.setStars(st.id, stars);
  const list = ST(), idx = list.indexOf(st);
  const next = list.slice(idx + 1).find(e => !Store.starsOf(e.id)) || list.find(e => !Store.starsOf(e.id)) || list[(idx + 1) % list.length];
  const zone = ZONE[st.zone];
  const zoneDone = list.filter(e => e.zone === st.zone).every(e => Store.starsOf(e.id) > 0);
  const newBadge = zoneDone && before === 0;
  const allDone = list.every(e => Store.starsOf(e.id) > 0) && before === 0;
  let say = `你得到了 ${stars} 顆星星！` + (before === 0 ? `還拿到${st.organ}貼紙！` : '');
  if (newBadge) say += `${zone.name}全部完成，你是${zone.badge}！`;
  if (allDone) say += '全身都探險完了，你是人體小博士！';
  const c = card(`
    <h2>${allDone ? '全部完成！' : '探險完成！'}</h2>
    <div class="stars-big">${[1, 2, 3].map((n, i) => `<span class="${n <= stars ? '' : 'off'}" style="animation-delay:${i * 0.25}s">★</span>`).join('')}</div>
    <div class="sticker-new" style="--c:${zone.color}">${Art.icon(st.id)}<b>${before === 0 ? '新貼紙！' : st.organ}</b></div>
    ${newBadge ? `<p class="goal">🏅 ${zone.badge}</p>` : ''}
    <div class="card-actions">
      <button class="btn btn-soft" data-a="map"><span class="ico">🗺️</span><span>身體地圖</span></button>
      <button class="btn btn-soft" data-a="again"><span class="ico">🔄</span><span>再玩一次</span></button>
      <button class="btn btn-big btn-primary" data-a="next"><span class="tt-ico">${Art.icon(next.id)}</span><span>下一站</span><span class="ico">▶</span></button>
    </div>`, { say, cls: 'success finish' });
  [0, 1, 2].forEach(i => { if (i < stars) setTimeout(() => Sfx.star(), 250 * i + 100); });
  if (newBadge) setTimeout(() => { Sfx.fanfare(); confetti(); }, 900);
  cardBtn(c, '[data-a=map]', () => leaveStation());
  cardBtn(c, '[data-a=again]', () => openStation(st));
  cardBtn(c, '[data-a=next]', () => openStation(next));
}

/* ================= 貼紙簿 ================= */
let bookFrom = 'map';
function openBook(from) {
  if (from) bookFrom = from;
  Voice.stop();
  const list = ST();
  $('#book-count').textContent = `${Store.doneCount()} / ${list.length}`;
  $('#badge-row').innerHTML = ZONES.map(z => {
    const got = list.filter(e => e.zone === z.id).every(e => Store.starsOf(e.id) > 0);
    return `<div class="badge${got ? ' got' : ''}" style="--c:${z.color};--d:${z.dark}"><span class="badge-ico">${got ? '🏅' : '🔒'}</span><span>${got ? z.badge : z.name}</span></div>`;
  }).join('');
  $('#book-grid').innerHTML = list.map(s => {
    const n = Store.starsOf(s.id), z = ZONE[s.zone];
    return `<button class="sticker${n ? ' got' : ''}" data-st="${s.id}" style="--c:${z.color};--d:${z.dark}" aria-label="${s.organ}${n ? '' : '（還沒拿到）'}">
      <span class="sticker-ico">${Art.icon(s.id)}</span><span class="sticker-name">${n ? s.organ : '？'}</span>
      <span class="pin-stars">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span></button>`;
  }).join('');
  const note = $('#book-note'); note.hidden = true;
  $$('#book-grid .sticker').forEach(b => b.addEventListener('click', () => {
    Sfx.unlock(); Sfx.click();
    const s = stById(b.dataset.st);
    $$('#book-grid .sticker').forEach(x => x.classList.toggle('sel', x === b));
    note.hidden = false;
    if (Store.starsOf(s.id)) {
      note.innerHTML = `<span class="note-ico">${Art.icon(s.id)}</span><div><b>${s.organ}</b><p>${s.fact}</p></div><button class="btn btn-primary" data-a="go"><span class="ico">▶</span><span>再玩</span></button>`;
      Voice.speak(`${s.organ}。${s.fact}`);
    } else {
      note.innerHTML = `<span class="note-ico locked">${Art.icon(s.id)}</span><div><b>還沒拿到</b><p>去探險就能拿到這張貼紙！</p></div><button class="btn btn-primary" data-a="go"><span class="ico">▶</span><span>出發</span></button>`;
      Voice.speak('這張貼紙還沒拿到，去探險就有了！');
    }
    note.querySelector('[data-a=go]').addEventListener('click', () => { Sfx.pick(); openStation(s); });
  }));
  show('book');
}

/* ================= 設定 ================= */
function openModal(html) { $('#modal-card').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; }
function openSettings() {
  const s = Store.settings;
  const sw = (key, label, ico) => `<button class="set-row" data-k="${key}" role="switch" aria-checked="${s[key]}"><span class="ico">${ico}</span><span class="grow">${label}</span><span class="switch"><i></i></span></button>`;
  openModal(`
    <div class="modal-head"><h2>⚙️ 設定</h2><button class="icon-btn" data-a="close" aria-label="關閉">✕</button></div>
    ${Voice.supported ? sw('voice', '語音講解', '🔊') : '<p class="set-note">這個瀏覽器沒有語音功能，會用文字和動畫說明。</p>'}
    ${sw('sfx', '音效', '🎵')}
    <div class="set-row static"><span class="ico">🐢</span><span class="grow">說話速度</span>
      <span class="seg" id="seg-rate">${[[0.8, '慢'], [1, '正常'], [1.2, '快']].map(([v, t]) => `<button data-v="${v}" class="${Math.abs(s.rate - v) < .01 ? 'on' : ''}">${t}</button>`).join('')}</span></div>
    <button class="set-row danger" data-a="reset"><span class="ico">🗑️</span><span class="grow">重新開始（清除星星和貼紙）</span></button>
    <details class="parents"><summary>👨‍👩‍👧 給大人的說明</summary>
      <p>人體探險館有 12 個探險站，每一站都是「動手任務 → 先猜猜看 → 動畫解說」。任務可能失敗，按「💡 提示」照著做一定會成功。</p>
      <p>題目和選項都會唸出來：點選項會先唸一次，再按 ✔ 才算作答，不識字也能玩。解說以語音和動畫為主，完整文字收在「文字說明（給大人）」。</p>
      <p>語音使用裝置內建的中文語音，不需要網路錄音；右上角的 🔊 可以隨時關掉。進度只存在這台裝置的瀏覽器裡。</p>
      <p>內容是給 6 歲以上小朋友的入門知識，數字多為大約值。</p></details>`);
  const m = $('#modal-card');
  m.querySelector('[data-a=close]').addEventListener('click', () => { Sfx.click(); closeModal(); });
  $$('.set-row[data-k]', m).forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.k; s[k] = !s[k]; Store.save();
    b.setAttribute('aria-checked', s[k]);
    if (k === 'voice') { if (!s.voice) Voice.stop(); else Voice.speak('語音打開了！'); syncVoiceButtons(); }
    if (k === 'sfx' && s.sfx) { Sfx.unlock(); Sfx.pick(); }
  }));
  $$('#seg-rate button', m).forEach(b => b.addEventListener('click', () => {
    s.rate = +b.dataset.v; Store.save();
    $$('#seg-rate button', m).forEach(x => x.classList.toggle('on', x === b));
    Sfx.click(); Voice.speak('我會這樣說話！');
  }));
  const reset = m.querySelector('[data-a=reset]');
  reset.addEventListener('click', () => {
    if (!reset.classList.contains('sure')) { reset.classList.add('sure'); reset.querySelector('.grow').textContent = '真的要清除嗎？再按一次就清除'; Sfx.click(); return; }
    Store.reset(); Sfx.drop(); closeModal(); toast('已經重新開始');
    if (App.screen === 'map') renderMap(); else if (App.screen === 'book') openBook();
  });
}

/* ================= 啟動 ================= */
function boot() {
  initTitle();
  Museum.init();
  syncVoiceButtons();
  $$('.voice-toggle').forEach(b => b.addEventListener('click', toggleVoice));
  $('#btn-map-home').addEventListener('click', () => { Sfx.click(); Voice.stop(); show('title'); });
  $('#btn-book').addEventListener('click', () => { Sfx.click(); openBook('map'); });
  $('#btn-settings').addEventListener('click', () => { Sfx.click(); openSettings(); });
  $('#btn-play-back').addEventListener('click', () => { Sfx.click(); leaveStation(); });
  $('#btn-play-reset').addEventListener('click', () => { Sfx.click(); if (App.st) startStation(App.st); });
  $('#btn-hint').addEventListener('click', useHint);
  $('#btn-replay').addEventListener('click', replay);
  $('#btn-book-back').addEventListener('click', () => { Sfx.click(); Voice.stop(); if (bookFrom === 'title') show('title'); else openMap(); });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  Voice.onSpeaking(on => $$('.guide-cat,.hero-cat').forEach(c => c.classList.toggle('talk', on)));
  document.addEventListener('pointerdown', () => Sfx.unlock(), { passive: true });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#modal').hidden) return closeModal();
    if ($('.quiz-confirm')) return $('.quiz-confirm .qc-no').click();
    if (App.screen === 'play') leaveStation(); else if (App.screen === 'book') $('#btn-book-back').click(); else if (App.screen === 'map') show('title');
  });
  // 不讓雙指縮放和長按選單打斷遊戲
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('contextmenu', e => { if (e.target.closest('#app')) e.preventDefault(); });
  // 測試用：?st=bones 直接進某一站
  const qs = new URLSearchParams(location.search);
  if (qs.get('st') && stById(qs.get('st'))) openStation(stById(qs.get('st')));
  Museum.tell('museum:ready');
}
boot();
