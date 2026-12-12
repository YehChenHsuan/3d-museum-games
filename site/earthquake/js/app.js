/* 地震探險館 — 主程式：畫面切換、展品流程（玩 → 猜 → 看動畫聽原理 → 蓋章）、集章冊、設定 */
'use strict';

const App = { screen: 'title', zone: 'earth', current: null, ctx: null, run: null, locked: false, cardReplay: null };
const playClock = makeClock(); // 展品互動用的動畫
const cardClock = makeClock(); // 卡片（原理動畫）用的動畫
const exOf = id => EXHIBITS.find(e => e.id === id);
const exList = () => ZONES.flatMap(z => EXHIBITS.filter(e => e.zone === z.id));

/* ================= 自然博物館大廳 =================
   地震館是「自然博物館」的一個展館，放在大廳網址底下的 earthquake/ 資料夾。
   被大廳用內嵌畫面打開時：載入完成通知大廳收起讀取畫面，按「回博物館」請大廳切回首頁。
   直接打開展館網址時：大廳就在上一層資料夾。 */
const Museum = {
  embedded: (() => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } })(),
  tell(type) { try { window.parent.postMessage({ type }, location.origin); } catch (e) { } },
  back() {
    Sfx.click(); Voice.stop();
    if (this.embedded) this.tell('museum:hub'); else location.href = '../';
  },
};
window.addEventListener('pagehide', () => { try { speechSynthesis.cancel(); } catch (e) { } Sfx.rumble(0); });

/* ================= 畫面切換 ================= */
function show(id, push = true) {
  if (App.screen === 'play' && id !== 'play') leavePlay();
  Voice.stop();
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + id));
  App.screen = id;
  if (push) { try { history.pushState({ s: id }, ''); } catch (e) { } }
}
window.addEventListener('popstate', e => {
  if (!$('#modal').hidden) { closeModal(); return; }
  const s = (e.state && e.state.s) || 'title';
  if (s === 'play') { // 展品畫面不能靠「上一頁」回來，改回展區
    renderMap(); show('map', false); return;
  }
  if (s === 'map') renderMap();
  if (s === 'book') renderBook();
  show(s, false);
});
function goBack(fallback) {
  Sfx.click();
  if (history.state && history.state.s === App.screen) history.back(); else { if (fallback === 'map') renderMap(); show(fallback, false); }
}

/* ================= 語音開關（每個畫面右上角都有） ================= */
function refreshVoiceButtons() {
  const on = Store.settings.voice;
  $$('[data-voice-toggle]').forEach(b => { b.textContent = on ? '🔊' : '🔇'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = on ? '語音：開（點一下關閉）' : '語音：關（點一下打開）'; });
  document.body.classList.toggle('voice-off', !on);
}
function toggleVoice() {
  Store.settings.voice = !Store.settings.voice; Store.save();
  Sfx.click();
  if (!Store.settings.voice) Voice.stop();
  refreshVoiceButtons();
  if (Store.settings.voice) { if (App.screen === 'play') replay(); else Voice.speak('語音打開了！'); }
}
// 再聽一次：有卡片就重唸卡片，不然重唸哞哞現在說的話
function replay() {
  if (!$('#overlay').hidden) { if (App.cardReplay) App.cardReplay(); else Voice.speak($('#card').dataset.say || ''); }
  else if (App.ctx) Voice.speak(App.ctx.stepText);
}

/* ================= 標題 ================= */
function initTitle() {
  $('#title-mascot').innerHTML = Art.mooSVG('happy');
  $('#btn-start').addEventListener('click', () => { Sfx.click(); openMap(); Voice.speak('歡迎來到地震探險館！選一個展品，點點看！'); });
  $('#btn-book-title').addEventListener('click', () => { Sfx.click(); openBook(); });
  $('#btn-settings-title').addEventListener('click', () => { Sfx.click(); openSettings(); });
  $('#btn-parents').addEventListener('click', () => { Sfx.click(); openParents(); });
  $('#btn-museum').addEventListener('click', () => Museum.back());
  $('#title-mascot').addEventListener('click', () => { Sfx.boing(); Voice.speak('哞！我是地牛哞哞。以前的人說，地震是地牛翻身。真的是這樣嗎？進來看看就知道！'); });
  if (Museum.embedded) document.body.classList.add('in-museum');
}

/* ================= 展區地圖 ================= */
function openMap() { renderMap(); show('map'); }
function starsMarkup(n) { return [1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join(''); }
function renderMap() {
  const tabs = $('#zone-tabs'); tabs.innerHTML = '';
  ZONES.forEach(z => {
    const list = EXHIBITS.filter(e => e.zone === z.id), done = list.filter(e => Store.starsOf(e.id) > 0).length;
    const b = H('button', { class: 'zone-tab' + (z.id === App.zone ? ' on' : '') + (done === list.length ? ' full' : ''), style: `--c:${z.color};--d:${z.dark};--s:${z.soft}`, 'aria-label': z.name, html: `${icon(z.icon)}<span class="zn">${z.name}</span><span class="zc">${done}/${list.length}</span>` }, tabs);
    b.addEventListener('click', () => { if (App.zone === z.id) return; Sfx.click(); App.zone = z.id; renderMap(); Voice.speak(z.name); });
  });
  const z = ZONE[App.zone];
  const list = EXHIBITS.filter(e => e.zone === z.id), done = list.filter(e => Store.starsOf(e.id) > 0).length;
  $('#screen-map').style.setProperty('--c', z.color); $('#screen-map').style.setProperty('--d', z.dark); $('#screen-map').style.setProperty('--s', z.soft);
  $('#zone-banner').innerHTML = `<span class="zb-ico">${icon(z.icon)}</span><span class="zb-name">${z.name}</span><span class="zb-bar"><i style="width:${done / list.length * 100}%"></i></span><span class="zb-badge${done === list.length ? ' got' : ''}">🏅 ${z.badge}</span>`;
  const grid = $('#ex-grid'); grid.innerHTML = '';
  list.forEach((ex, i) => {
    const st = Store.starsOf(ex.id);
    const b = H('button', { class: 'ex-card' + (st ? ' done' : ''), 'data-id': ex.id, style: `animation-delay:${i * 0.06}s`, html: `<span class="ex-no">${i + 1}</span><span class="ex-ico">${icon(ex.icon)}</span><span class="ex-name">${ex.title}</span><span class="ex-stars">${starsMarkup(st)}</span>${st ? '<span class="ex-stamp">✔</span>' : ''}` }, grid);
    b.addEventListener('click', () => { Sfx.pick(); openExhibit(ex); });
  });
  $('#map-stars').textContent = '⭐ ' + Store.totalStars();
}

/* ================= 展品互動 ================= */
function setGuide(text, mood) {
  $('#guide-text').textContent = text;
  if (mood) setMoo(mood);
  const b = $('#guide'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
function setMoo(mood) { $('#guide-moo').innerHTML = Art.mooSVG(mood); }

function makeCtx(ex) {
  const svg = $('#stage');
  svg.innerHTML = '';
  const world = S('g', {}, svg), g = S('g', {}, world), fx = S('g', { 'pointer-events': 'none' }, svg);
  let pointer = null, toastTimer = 0, shake = 0;
  const ctx = {
    ex, svg, g, world, fx, stepText: '', done: false, misses: 0, hintFn: null, auto: null,
    say(text, o = {}) { ctx.stepText = text; setGuide(text, o.mood || 'smile'); return o.speak === false ? Promise.resolve() : Voice.speak(text); },
    mood(m) { setMoo(m); },
    lock(b) { App.locked = b; },
    tween: (d, f, e) => playClock.tween(d, f, e), loop: f => playClock.loop(f), wait: ms => playClock.wait(ms),
    pt: e => svgPoint(svg, e),
    // 按鈕列：[{id,label,ico,fn,cls}]，回傳 {id: 按鈕}
    controls(list) {
      const box = $('#controls'); box.innerHTML = ''; const map = {};
      list.forEach(c => {
        const b = H('button', { class: 'btn ctl ' + (c.cls || ''), 'data-id': c.id, html: (c.ico ? icon(c.ico) : '') + `<span>${c.label}</span>` }, box);
        b.addEventListener('click', () => { if (App.locked || b.classList.contains('disabled')) return; ctx.clearPoint(); Sfx.click(); c.fn(b); });
        map[c.id] = b;
      });
      ctx.btns = map; return map;
    },
    enable(id, on = true) { const b = ctx.btns && ctx.btns[id]; if (b) b.classList.toggle('disabled', !on); },
    select(id, group) { (group || Object.keys(ctx.btns)).forEach(k => ctx.btns[k] && ctx.btns[k].classList.toggle('sel', k === id)); },
    tap(el, fn) {
      el.style.cursor = 'pointer';
      el.addEventListener('click', e => { if (App.locked) return; ctx.clearPoint(); fn(ctx.pt(e), e); });
      return el;
    },
    drag(el, h) {
      el.style.cursor = 'grab'; el.style.touchAction = 'none';
      el.addEventListener('pointerdown', e => {
        if (App.locked || (h.can && !h.can())) return;
        e.preventDefault(); ctx.clearPoint();
        try { el.setPointerCapture(e.pointerId); } catch (err) { }
        const p0 = ctx.pt(e); h.start && h.start(p0, e);
        const mv = ev => { h.move && h.move(ctx.pt(ev), p0, ev); };
        const up = ev => {
          el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          h.end && h.end(ctx.pt(ev), p0, ev);
        };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
      return el;
    },
    toast(text, kind = '') {
      const t = $('#toast'); t.textContent = text; t.className = 'toast ' + kind; t.hidden = false;
      clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
    },
    // 小失誤：先提醒，累積到 max 次就算失敗（跳出失敗卡，可以再試或看提示）
    miss(text, o = {}) {
      if (ctx.done) return;
      ctx.misses++; Sfx.nope(); ctx.toast(text, 'bad'); setMoo('sad');
      if (ctx.misses >= (o.max || 3)) { ctx.fail(o.failText || text, o.why || '', { keep: o.keep !== false, onRetry: o.onRetry }); return; }
      ctx.stepText = text; setGuide(text, 'sad'); Voice.speak(text);
    },
    success(text) { if (ctx.done) return; ctx.done = true; ctx.quake(0); onSuccess(text); },
    fail(text, why, o = {}) { if (ctx.done) return; ctx.quake(0); ctx.misses = 0; onFail(text, why, o); },
    hint(fn) { ctx.hintFn = fn; },
    // 提示用的手指：指著畫面上的位置
    point(x, y) {
      ctx.clearPoint();
      pointer = S('g', { class: 'hand', transform: `translate(${x} ${y})`, html: '<g class="hand-in"><circle r="26" fill="none" stroke="#ffb400" stroke-width="5" class="hand-ring"/><path d="M0 0 L6 34 L15 25 L25 44 L33 40 L23 21 L36 20 Z" fill="#fff" stroke="#4a3320" stroke-width="3.5" stroke-linejoin="round"/></g>' }, fx);
      return pointer;
    },
    // 提示用的手指：從 A 滑到 B（示範拖曳的方向）
    swipe(x1, y1, x2, y2) {
      const h = ctx.point(x1, y1);
      playClock.loop((dt, t) => {
        if (pointer !== h) return false;
        const p = Ease.inOut(Math.min(1, (t % 1.6) / 1.1));
        h.setAttribute('transform', `translate(${lerp(x1, x2, p)} ${lerp(y1, y2, p)})`);
      });
    },
    // 按住不放的按鈕（按鈕列裡的 id）
    hold(id, down, up) {
      const b = ctx.btns[id]; let on = false;
      const start = e => { if (on || App.locked || b.classList.contains('disabled')) return; on = true; ctx.clearPoint(); b.classList.add('sel'); try { e.pointerId !== undefined && b.setPointerCapture(e.pointerId); } catch (err) { } down(); };
      const stop = () => { if (!on) return; on = false; b.classList.remove('sel'); up && up(); };
      b.style.touchAction = 'none';
      b.addEventListener('pointerdown', start); b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('lostpointercapture', stop);
      b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(e); } });
      b.addEventListener('keyup', stop); b.addEventListener('blur', stop);
    },
    pointBtn(id) { ctx.clearPoint(); const b = ctx.btns && ctx.btns[id]; if (b) b.classList.add('hint-pulse'); },
    clearPoint() { if (pointer) { pointer.remove(); pointer = null; } $$('#controls .hint-pulse').forEach(b => b.classList.remove('hint-pulse')); },
    // 整個畫面搖晃（0 = 停）
    quake(power) {
      const was = shake; shake = power; Sfx.rumble(power);
      if (power > 0 && was <= 0) {
        Sfx.buzz(200);
        playClock.loop((dt, t) => {
          if (shake <= 0) { world.removeAttribute('transform'); return false; }
          const a = 7 * shake;
          world.setAttribute('transform', `translate(${(Math.sin(t * 47) * a + Math.sin(t * 29) * a * 0.5).toFixed(1)} ${(Math.sin(t * 38) * a * 0.35).toFixed(1)})`);
        });
      }
      if (power <= 0) world.removeAttribute('transform');
    },
  };
  return ctx;
}

function clearPlay() {
  playClock.reset(); cardClock.reset();
  Sfx.rumble(0);
  $('#stage').innerHTML = ''; $('#controls').innerHTML = ''; $('#toast').hidden = true;
  $$('.confetti').forEach(c => c.remove());
  App.locked = false;
}
function openExhibit(ex) {
  App.current = ex; App.zone = ex.zone;
  const z = ZONE[ex.zone], sc = $('#screen-play');
  sc.style.setProperty('--c', z.color); sc.style.setProperty('--d', z.dark); sc.style.setProperty('--s', z.soft);
  $('#play-title').textContent = ex.title;
  if (App.screen !== 'play') show('play');
  startExhibit(ex, false, true);
  introCard(ex);
}
function startExhibit(ex, isRetry, preview = false) {
  clearPlay(); closeCard(true);
  App.run = App.run && isRetry ? App.run : { quizOk: false, hinted: false };
  const ctx = App.ctx = makeCtx(ex);
  ctx.preview = preview; // 說明卡後面的預覽畫面：不要自己開始倒數或搖晃
  setMoo('smile'); $('#guide-text').textContent = '';
  if (preview) { const sp = Voice.speak; Voice.speak = () => Promise.resolve(); try { ex.build(ctx); } finally { Voice.speak = sp; } ctx.lock(true); }
  else { ctx.lock(false); ex.build(ctx); }
}
function leavePlay() { Voice.stop(); clearPlay(); closeCard(true); App.ctx = null; App.current = null; }

/* ================= 卡片 ================= */
function card(html, o = {}) {
  cardClock.reset();
  $$('.quiz-confirm').forEach(x => x.remove());
  const ov = $('#overlay'), c = $('#card');
  c.className = 'card ' + (o.cls || '');
  c.innerHTML = html;
  c.dataset.say = o.say || '';
  App.cardReplay = null;
  c.scrollTop = 0;
  ov.hidden = false;
  if (o.say) Voice.speak(o.say);
  return c;
}
function closeCard(silent) { cardClock.reset(); $$('.quiz-confirm').forEach(x => x.remove()); $('#overlay').hidden = true; $('#card').innerHTML = ''; App.cardReplay = null; }
function cardBtn(c, sel, fn) { const b = c.querySelector(sel); if (b) b.addEventListener('click', () => { Sfx.click(); fn(); }); }

function introCard(ex) {
  const z = ZONE[ex.zone];
  const say = `${ex.title}。${ex.goal}`;
  const c = card(`
    <span class="tag">${icon(z.icon)}${z.name}</span>
    <div class="big-ico">${icon(ex.icon)}</div>
    <h2>${ex.title}</h2>
    <p class="goal">${ex.goal}</p>
    <div class="card-actions">
      <button class="btn btn-big btn-primary" data-a="go">開始 ▶</button>
    </div>`, { say, cls: 'intro' });
  cardBtn(c, '[data-a=go]', () => startExhibit(ex, false));
}

function confetti() {
  const box = H('div', { class: 'confetti' }, $('#screen-play'));
  const cols = ['#ffcf3f', '#ff6b8a', '#5b8def', '#3fbf7f', '#9b5de5', '#ff9f43'];
  for (let i = 0; i < 46; i++) H('i', { style: { left: rand(0, 100) + '%', background: cols[i % cols.length], animationDelay: rand(0, .6) + 's', transform: `rotate(${rand(0, 180)}deg)` } }, box);
  setTimeout(() => box.remove(), 2600);
}

function onFail(text, why, o) {
  const ctx = App.ctx;
  ctx.lock(true); Sfx.fail(); setMoo('sad');
  const say = `哎呀，沒有成功！${text}。${why ? why + '。' : ''}沒關係，再試一次吧！`;
  playClock.wait(o.delay === undefined ? 600 : o.delay).then(() => {
    const c = card(`
      <div class="card-moo">${Art.mooSVG('sad')}</div>
      <h2>哎呀！沒有成功</h2>
      <p class="lead">${text}</p>
      ${why ? `<p class="why">${why}</p>` : ''}
      <div class="card-actions">
        <button class="btn btn-primary" data-a="retry">🔄 再試一次</button>
        <button class="btn btn-hint2" data-a="hint">💡 看提示</button>
      </div>`, { cls: 'fail', say });
    const retry = thenHint => {
      closeCard();
      if (o.keep) { ctx.lock(false); setMoo('smile'); o.onRetry && o.onRetry(); }
      else startExhibit(App.current, true);
      if (thenHint) setTimeout(() => $('#btn-hint').click(), 300);
      else if (o.keep) Voice.speak(App.ctx.stepText);
    };
    cardBtn(c, '[data-a=retry]', () => retry(false));
    cardBtn(c, '[data-a=hint]', () => retry(true));
  });
}

function onSuccess(text) {
  const ctx = App.ctx, ex = App.current;
  ctx.lock(true); ctx.clearPoint();
  Sfx.success(); confetti(); setMoo('happy');
  playClock.wait(1000).then(() => {
    const say = `成功了！${text}。哞哞想問你一個問題喔！`;
    const c = card(`
      <div class="card-moo">${Art.mooSVG('happy')}</div>
      <h2>成功了！</h2>
      <p class="lead">${text}</p>
      <div class="card-actions"><button class="btn btn-big btn-primary" data-a="quiz">猜猜看 ❓</button></div>`, { cls: 'success', say });
    cardBtn(c, '[data-a=quiz]', () => quizCard(ex));
  });
}

function quizCard(ex) {
  const q = ex.quiz;
  const opts = shuffle(q.options.map(o => Object.assign({}, o)));
  const letters = ['A', 'B', 'C', 'D'];
  const optSay = (o, k) => `${letters[k]}，${o.t}`;
  const optHtml = (o, k) => `<span class="abc">${letters[k]}</span>${o.i ? `<span class="oi">${icon(o.i)}</span>` : ''}<span class="ot">${o.t}</span>`;
  const c = card(`
    <div class="quiz-head"><span class="quiz-moo">${Art.mooSVG('wow')}</span><p class="quiz-q">${q.q}</p><button class="icon-btn quiz-listen" data-a="listen" aria-label="再聽一次題目">🔊</button></div>
    <div class="quiz-opts">${opts.map((o, k) => `<button class="quiz-opt" data-k="${k}">${optHtml(o, k)}</button>`).join('')}</div>
    <p class="quiz-tip">點答案先聽聽看，再按 <b class="ok">✔</b> 決定</p>`, { cls: 'quiz' });
  c.dataset.say = `${q.q}。` + opts.map((o, k) => optSay(o, k) + '。').join('') + '你覺得是哪一個呢？';
  let answered = false, readTok = 0, confirmBox = null;
  const rows = $$('.quiz-opt', c);
  const clearReading = () => rows.forEach(r => r.classList.remove('reading'));
  // 依序唸題目和每個選項，唸到哪個就亮哪個
  const readAll = async () => {
    const my = ++readTok; clearReading();
    if (!Voice.on) return;
    await Voice.speak(q.q);
    for (let k = 0; k < opts.length; k++) {
      if (my !== readTok || answered || confirmBox) return;
      rows[k].classList.add('reading');
      await Voice.speak(optSay(opts[k], k));
      rows[k].classList.remove('reading');
    }
    if (my === readTok && !answered && !confirmBox) Voice.speak('你覺得是哪一個呢？點一下答案聽聽看！');
  };
  App.cardReplay = () => { if (confirmBox) Voice.speak(confirmBox.dataset.say); else readAll(); };
  readAll();
  cardBtn(c, '[data-a=listen]', () => { if (!answered) { closeConfirm(); readAll(); } });

  const closeConfirm = () => { if (confirmBox) { confirmBox.remove(); confirmBox = null; } clearReading(); };
  const commit = k => {
    if (answered) return; answered = true;
    closeConfirm(); Voice.stop();
    const o = opts[k];
    App.run.quizOk = !!o.ok;
    rows.forEach(x => {
      const ox = opts[+x.dataset.k];
      if (ox.ok) x.classList.add('right'); else if (+x.dataset.k === k) x.classList.add('wrong'); else x.classList.add('dim');
    });
    if (o.ok) Sfx.correct(); else Sfx.wrong();
    cardClock.wait(1100).then(() => explainCard(ex, o));
  };
  // 第一次點選項：先唸出來，再跳出 ✔ / ✘ 讓小朋友確定
  const ask = k => {
    if (answered) return;
    readTok++; closeConfirm();
    const o = opts[k];
    rows[k].classList.add('reading');
    const say = `${optSay(o, k)}。要選這個嗎？`;
    confirmBox = H('div', { class: 'quiz-confirm', role: 'dialog', 'aria-label': '確定要選這個答案嗎？' }, $('#overlay'));
    confirmBox.dataset.say = say;
    confirmBox.innerHTML = `
      <div class="qc-panel">
        <div class="qc-opt">${optHtml(o, k)}</div>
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
    confirmBox.addEventListener('click', e => { if (e.target === confirmBox) { Voice.stop(); closeConfirm(); } });
    Sfx.click();
    Voice.speak(say);
  };
  rows.forEach(b => b.addEventListener('click', () => ask(+b.dataset.k)));
}

/* 解說：主要靠語音＋動畫，畫面上只留幾個關鍵詞；完整文字收在「文字說明（給大人）」 */
function explainCard(ex, chosen) {
  const right = ex.quiz.options.find(o => o.ok);
  const head = chosen.ok ? '答對了！你好厲害！' : '差一點點！沒關係，我們一起來看看。';
  const ans = chosen.ok ? '' : `答案是：${right.t}。`;
  const keys = (ex.keys || []).map(k => Array.isArray(k) ? { t: k[0], m: k[1] } : { t: k, m: k });
  const c = card(`
    <div class="ex-head"><span class="ex-moo">${Art.mooSVG(chosen.ok ? 'happy' : 'smile')}</span><h2>${chosen.ok ? '答對了！' : '差一點點！'}</h2></div>
    ${ans ? `<div class="ex-ans"><b>✔</b>${right.i ? `<span class="oi">${icon(right.i)}</span>` : ''}<span>${right.t}</span></div>` : ''}
    <div class="ex-stage-wrap"><svg class="ex-stage" viewBox="0 0 400 240" role="img" aria-label="${ex.title}的原理動畫"></svg></div>
    <div class="ex-keys">${keys.map((k, i) => `<span class="ex-key" data-i="${i}">${k.t}</span>`).join('')}${ex.fact ? `<span class="ex-key ex-life" data-life="1">🌏 ${ex.factKey || '小知識'}</span>` : ''}</div>
    <div class="card-actions">
      <button class="btn" data-a="again">🔊 再聽一次</button>
      <button class="btn btn-big btn-green" data-a="ok">我懂了 👍</button>
    </div>
    <button class="ex-text-toggle" data-a="text">📄 文字說明（給大人）</button>
    <div class="ex-text" hidden><p>${ex.explain}</p>${ex.fact ? `<p>🌏 ${ex.fact}</p>` : ''}</div>`, { cls: 'explain' });
  c.dataset.say = `${head}${ans}${ex.explain}${ex.fact || ''}`;
  const stage = c.querySelector('.ex-stage');
  S('rect', { width: 400, height: 240, rx: 18, fill: '#f4f9ff' }, stage);
  try { ex.anim && ex.anim(S('g', {}, stage), { loop: f => cardClock.loop(f), tween: (d, f, e) => cardClock.tween(d, f, e), wait: ms => cardClock.wait(ms) }); } catch (e) { console.error(e); }
  const chips = $$('.ex-key', c);
  const split = s => (String(s).match(/[^。！？!?]+[。！？!?]*/g) || []).map(x => x.trim()).filter(Boolean);
  const lines = [...split(head + ans).map(t => ({ t })), ...split(ex.explain).map(t => ({ t })), ...split(ex.fact || '').map(t => ({ t, life: true }))];
  let tok = 0;
  const light = line => chips.forEach(ch => {
    const hit = ch.dataset.life ? !!line.life : line.t.includes(keys[+ch.dataset.i].m);
    ch.classList.toggle('now', hit);
    if (hit) ch.classList.add('seen');
  });
  const narrate = async () => {
    const my = ++tok;
    chips.forEach(ch => ch.classList.remove('now', 'seen'));
    if (!Voice.on) { chips.forEach(ch => ch.classList.add('seen')); return; }
    for (const line of lines) {
      if (my !== tok || !stage.isConnected) return;
      light(line);
      await Voice.speak(line.t);
    }
    if (my === tok) chips.forEach(ch => { ch.classList.remove('now'); ch.classList.add('seen'); });
  };
  App.cardReplay = narrate;
  narrate();
  cardBtn(c, '[data-a=again]', narrate);
  cardBtn(c, '[data-a=text]', () => { const t = c.querySelector('.ex-text'); t.hidden = !t.hidden; if (!t.hidden) t.scrollIntoView({ block: 'nearest' }); });
  cardBtn(c, '[data-a=ok]', () => { tok++; Voice.stop(); finishCard(ex); });
}

function finishCard(ex) {
  const stars = 1 + (App.run.quizOk ? 1 : 0) + 1;
  const before = Store.starsOf(ex.id);
  const wasAll = Store.doneCount() >= EXHIBITS.length;
  Store.setStars(ex.id, stars);
  const list = exList(), idx = list.indexOf(ex);
  const next = list.slice(idx + 1).find(e => !Store.starsOf(e.id)) || list.find(e => !Store.starsOf(e.id)) || list[(idx + 1) % list.length];
  const z = ZONE[ex.zone];
  const zoneDone = list.filter(e => e.zone === ex.zone).every(e => Store.starsOf(e.id) > 0);
  const newBadge = zoneDone && before === 0;
  const allDone = !wasAll && Store.doneCount() >= EXHIBITS.length;
  let say = `你得到 ${stars} 顆星星，還蓋了一個章！`;
  if (newBadge) say += `${z.name}展區全部完成，你是${z.badge}！`;
  if (allDone) say += '哇！整個地震探險館都逛完了，你是小小防震專家！';
  else if (ex.home) say += ex.home;
  const c = card(`
    <div class="fin-stamp">${icon(ex.icon)}<span>✔</span></div>
    <h2>蓋章完成！</h2>
    <div class="stars-big">${[1, 2, 3].map((n, i) => `<span class="${n <= stars ? '' : 'off'}" style="animation-delay:${i * 0.25}s">★</span>`).join('')}</div>
    ${newBadge ? `<p class="goal">🏅 新徽章：<b>${z.badge}</b></p>` : ''}
    ${allDone ? '<p class="goal">🎓 你是<b>小小防震專家</b>！</p>' : ''}
    ${ex.home ? `<p class="fact">🏠 ${ex.home}</p>` : ''}
    <div class="card-actions">
      <button class="btn" data-a="map"><span class="bi">🗺️</span>展區</button>
      <button class="btn" data-a="again"><span class="bi">🔄</span>再玩</button>
      <button class="btn btn-primary btn-next" data-a="next">${icon(next.icon)}<span>下一個 ▶</span></button>
    </div>`, { say, cls: 'finish' });
  [0, 1, 2].forEach(i => { if (i < stars) setTimeout(() => Sfx.star(), 250 * i + 100); });
  Sfx.stamp();
  if (newBadge || allDone) setTimeout(() => { Sfx.fanfare(); confetti(); }, 900);
  cardBtn(c, '[data-a=map]', () => goBack('map'));
  cardBtn(c, '[data-a=again]', () => openExhibit(ex));
  cardBtn(c, '[data-a=next]', () => openExhibit(next));
}

/* ================= 集章冊 ================= */
function openBook() { renderBook(); show('book'); Voice.speak(`你已經蓋了 ${Store.doneCount()} 個章！`); }
function renderBook() {
  const done = Store.doneCount();
  $('#book-count').textContent = `${done} / ${EXHIBITS.length}`;
  const br = $('#badge-row'); br.innerHTML = '';
  ZONES.forEach(z => {
    const list = EXHIBITS.filter(e => e.zone === z.id), got = list.every(e => Store.starsOf(e.id) > 0);
    H('div', { class: 'badge' + (got ? ' got' : ''), style: `--c:${z.color};--d:${z.dark}`, html: `<span class="badge-ico">${icon(z.icon)}</span><span class="badge-name">${z.badge}</span>` }, br);
  });
  H('div', { class: 'badge master' + (done >= EXHIBITS.length ? ' got' : ''), style: '--c:#ffbf1f;--d:#c98a00', html: `<span class="badge-ico">${Art.mooSVG('happy')}</span><span class="badge-name">小小防震專家</span>` }, br);
  const grid = $('#book-grid'); grid.innerHTML = '';
  exList().forEach(ex => {
    const st = Store.starsOf(ex.id), z = ZONE[ex.zone];
    const b = H('button', { class: 'stamp' + (st ? ' got' : ''), style: `--c:${z.color};--d:${z.dark};--s:${z.soft}`, html: `<span class="stamp-ico">${icon(ex.icon)}</span><span class="stamp-name">${ex.title}</span><span class="ex-stars">${starsMarkup(st)}</span>` }, grid);
    b.addEventListener('click', () => { Sfx.pick(); if (st) Voice.speak(`${ex.title}。${ex.recap || ex.goal}`); else Voice.speak(`${ex.title}，還沒蓋章，去玩玩看吧！`); });
  });
}

/* ================= 設定 / 給大人 ================= */
function openModal(html) { $('#modal-card').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal-card').innerHTML = ''; }
function openSettings() {
  const s = Store.settings;
  openModal(`
    <h2>⚙️ 設定</h2>
    <div class="set-row"><span>🔊 語音講解</span><button class="switch ${s.voice ? 'on' : ''}" data-k="voice" role="switch" aria-checked="${s.voice}" aria-label="語音講解"><i></i></button></div>
    <div class="set-row"><span>🎵 音效和震動</span><button class="switch ${s.sfx ? 'on' : ''}" data-k="sfx" role="switch" aria-checked="${s.sfx}" aria-label="音效和震動"><i></i></button></div>
    <div class="set-row"><span>🐢 說話速度</span><div class="seg" id="seg-rate">${[[0.8, '慢'], [1, '普通'], [1.2, '快']].map(([v, t]) => `<button data-v="${v}" class="${Math.abs(s.rate - v) < 0.01 ? 'on' : ''}">${t}</button>`).join('')}</div></div>
    ${Voice.supported ? '' : '<p class="note">這個瀏覽器沒有語音功能，畫面上還是會有文字和動畫。</p>'}
    <div class="set-row"><span>🧹 重新集章</span><button class="btn btn-small" id="btn-reset">清除紀錄</button></div>
    <div class="card-actions"><button class="btn btn-primary" id="btn-modal-close">好了</button></div>`);
  $$('#modal-card .switch').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.k; Store.settings[k] = !Store.settings[k]; Store.save();
    b.classList.toggle('on', Store.settings[k]); b.setAttribute('aria-checked', Store.settings[k]);
    if (k === 'voice') { refreshVoiceButtons(); if (Store.settings.voice) Voice.speak('語音打開了！'); else Voice.stop(); }
    if (k === 'sfx') { Sfx.unlock(); Sfx.click(); }
  }));
  $$('#seg-rate button').forEach(b => b.addEventListener('click', () => {
    Store.settings.rate = +b.dataset.v; Store.save();
    $$('#seg-rate button').forEach(x => x.classList.toggle('on', x === b));
    Sfx.click(); Voice.speak('哞哞這樣說話可以嗎？');
  }));
  $('#btn-reset').addEventListener('click', () => {
    const b = $('#btn-reset');
    if (b.dataset.sure) { Store.reset(); Sfx.drop(); b.textContent = '已清除'; b.disabled = true; if (App.screen === 'map') renderMap(); }
    else { b.dataset.sure = '1'; b.textContent = '再按一次確定'; Voice.speak('再按一次，就會把星星和章清掉喔。'); }
  });
  $('#btn-modal-close').addEventListener('click', () => { Sfx.click(); closeModal(); });
}
function openParents() {
  openModal(`
    <h2>👨‍👩‍👧 給大人的話</h2>
    <div class="parents">
      <p>地震探險館是「自然博物館」的展館，有 4 個展區、16 個互動展品，適合 6 歲以上的小朋友；還不太認得字的孩子，可以靠語音和動畫參觀。</p>
      <p><b>每個展品的流程：</b>動手玩（可能失敗，按 💡 提示一定能成功）→ 猜猜看（點選項會先唸出來，再按 ✔ 決定）→ 看動畫聽原理 → 蓋章拿星星。</p>
      <p><b>語音：</b>右上角的 🔊 可以隨時關閉或打開，設定裡可以調整說話速度。語音用的是裝置內建的中文語音，不同裝置聲音會不一樣。</p>
      <p><b>內容說明：</b>為了讓小朋友容易懂，展品做了簡化，例如板塊形狀、地震波速度和建築模型都是示意。臺灣的震度分級、「趴下、掩護、穩住」等防災動作，依中央氣象署與內政部消防署公開的防災教育資料編寫。</p>
      <p><b>一起做：</b>逛完「地震來了」展區，可以陪孩子檢查家裡的櫃子有沒有固定、準備一個緊急避難包，並約好家人的集合地點。</p>
      <p class="note">紀錄只存在這台裝置的瀏覽器裡，不會上傳。</p>
    </div>
    <div class="card-actions"><button class="btn btn-primary" id="btn-modal-close">知道了</button></div>`);
  $('#btn-modal-close').addEventListener('click', () => { Sfx.click(); closeModal(); });
}

/* ================= 啟動 ================= */
function boot() {
  initTitle();
  refreshVoiceButtons();
  $$('[data-voice-toggle]').forEach(b => b.addEventListener('click', toggleVoice));
  $('#btn-map-home').addEventListener('click', () => goBack('title'));
  $('#btn-book').addEventListener('click', () => { Sfx.click(); openBook(); });
  $('#btn-book-back').addEventListener('click', () => goBack('title'));
  $('#btn-play-back').addEventListener('click', () => goBack('map'));
  $('#btn-play-reset').addEventListener('click', () => { if (!App.current) return; Sfx.click(); Voice.stop(); startExhibit(App.current, false); });
  $('#guide').addEventListener('click', () => { Sfx.click(); replay(); });
  $('#btn-hint').addEventListener('click', () => {
    const ctx = App.ctx; if (!ctx || App.locked || ctx.done) return;
    Sfx.pick(); App.run.hinted = true;
    if (ctx.hintFn) ctx.hintFn(); else ctx.say(ctx.stepText);
  });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  // 第一次觸碰畫面時解鎖聲音（瀏覽器規定要有使用者操作）
  const unlock = () => { Sfx.unlock(); };
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('keydown', e => { unlock(); if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else $$('.quiz-confirm').forEach(x => x.remove()); } });
  // 防止雙指縮放和長按選單（像 App 一樣）
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  try { history.replaceState({ s: 'title' }, ''); } catch (e) { }
  window.__quakeReady = true;
  if (Museum.embedded) Museum.tell('museum:ready');
}
