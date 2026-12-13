/* 環境生態館 — 主程式：畫面切換（像 App 一樣一頁一頁換，不用上下捲動）、展品流程、問答、集章冊、設定 */
'use strict';

const App = { screen: 'title', zone: 'life', current: null, ctx: null };
const playClock = makeClock();
const exList = () => ZONES.flatMap(z => EXHIBITS.filter(e => e.zone === z.id));
Store.data.settings = Object.assign({ quality: 'auto' }, Store.data.settings);

/* ================= 自然博物館大廳 =================
   放在大廳網址底下的 ecology/ 資料夾。被大廳用內嵌畫面打開時，載入完成通知大廳，按「回博物館」請大廳切回首頁。 */
const Museum = {
  embedded: (() => { try { return window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { return false; } })(),
  tell(type) { try { window.parent.postMessage({ type }, location.origin); } catch (e) { } },
  back() { Sfx.click(); Voice.stop(); if (this.embedded) this.tell('museum:hub'); else location.href = '../'; },
};
window.addEventListener('pagehide', () => { try { speechSynthesis.cancel(); } catch (e) { } });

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
  let s = (e.state && e.state.s) || 'title';
  if (s === 'play') s = 'map';
  if (s === 'map') renderMap();
  if (s === 'book') renderBook();
  show(s, false);
});
function goBack(fallback) {
  Sfx.click();
  if (history.state && history.state.s === App.screen) history.back(); else { if (fallback === 'map') renderMap(); show(fallback, false); }
}

/* ================= 語音開關 ================= */
function refreshVoiceButtons() {
  const on = Store.settings.voice;
  $$('[data-voice-toggle]').forEach(b => { b.textContent = on ? '🔊' : '🔇'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = on ? '語音：開（點一下關閉）' : '語音：關（點一下打開）'; });
  document.body.classList.toggle('voice-off', !on);
}
function toggleVoice() {
  Store.settings.voice = !Store.settings.voice; Store.save(); Sfx.click();
  if (!Store.settings.voice) Voice.stop();
  refreshVoiceButtons();
  if (Store.settings.voice) { if (App.screen === 'play') replay(); else Voice.speak('語音打開了！'); }
}
function replay() {
  if (!$('#overlay').hidden) Voice.speak($('#card').dataset.say || '');
  else if (App.ctx) Voice.speak(App.ctx.stepText);
}

/* ================= 標題 ================= */
function initTitle() {
  $('#title-mascot').innerHTML = Art.frogSVG('happy');
  $('.title-trees').innerHTML = Art.tree(4, 34) + Art.tree(12, 24, '#57c25e') + Art.tree(82, 30, '#2f9a44') + Art.tree(90, 22);
  $('#btn-start').addEventListener('click', () => { Sfx.click(); openMap(); Voice.speak('歡迎來到環境生態館！上面有四個展區，選一個展品點點看！'); });
  $('#btn-book-title').addEventListener('click', () => { Sfx.click(); openBook(); });
  $('#btn-settings-title').addEventListener('click', () => { Sfx.click(); openSettings(); });
  $('#btn-parents').addEventListener('click', () => { Sfx.click(); openParents(); });
  $('#btn-museum').addEventListener('click', () => Museum.back());
  $('#title-mascot').addEventListener('click', () => { Sfx.boing(); Voice.speak('呱！我是小樹蛙綠綠，住在台灣的森林裡。森林、河流和空氣都是我的家，一起來保護它們吧！'); });
  if (Museum.embedded) document.body.classList.add('in-museum');
}

/* ================= 展區地圖（分頁切換，不捲動） ================= */
function openMap() { renderMap(); show('map'); }
const starsMarkup = n => [1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('');
function renderMap() {
  const tabs = $('#zone-tabs'); tabs.innerHTML = '';
  ZONES.forEach(z => {
    const list = EXHIBITS.filter(e => e.zone === z.id), done = list.filter(e => Store.starsOf(e.id) > 0).length;
    const b = H('button', { class: 'zone-tab' + (z.id === App.zone ? ' on' : '') + (done === list.length ? ' full' : ''), style: `--c:${z.color};--d:${z.dark};--s:${z.soft}`, html: `<span class="zi">${z.icon}</span><span class="zn">${z.name}</span><span class="zc">${done}/${list.length}</span>` }, tabs);
    b.addEventListener('click', () => { if (App.zone === z.id) return; Sfx.click(); App.zone = z.id; renderMap(); Voice.speak(z.name); });
  });
  const z = ZONE[App.zone], list = EXHIBITS.filter(e => e.zone === z.id), done = list.filter(e => Store.starsOf(e.id) > 0).length;
  const m = $('#screen-map'); m.style.setProperty('--c', z.color); m.style.setProperty('--d', z.dark); m.style.setProperty('--s', z.soft);
  $('#zone-banner').innerHTML = `<span class="zb-ico">${z.icon}</span><span class="zb-name">${z.name}</span><span class="zb-bar"><i style="width:${done / list.length * 100}%"></i></span><span class="zb-badge${done === list.length ? ' got' : ''}">🏅 ${z.badge}</span>`;
  const grid = $('#ex-grid'); grid.innerHTML = '';
  list.forEach((ex, i) => {
    const st = Store.starsOf(ex.id);
    const kind = ex.kind === '3d' ? '<span class="ex-kind k3d">3D 遊戲</span>' : ex.kind === 'quiz' ? '<span class="ex-kind kq">猜猜看</span>' : '<span class="ex-kind kp">動手玩</span>';
    const b = H('button', { class: 'ex-card' + (st ? ' done' : '') + (ex.kind === '3d' ? ' is3d' : ''), style: `animation-delay:${i * 0.07}s`, html: `${kind}<span class="ex-ico">${ex.icon}</span><span class="ex-name">${ex.title}</span><span class="ex-sub">${ex.sub}</span><span class="ex-stars">${starsMarkup(st)}</span>${st ? '<span class="ex-stamp">✔</span>' : ''}` }, grid);
    b.addEventListener('click', () => { Sfx.pick(); openExhibit(ex); });
  });
  $('#map-stars').textContent = '⭐ ' + Store.totalStars();
  // 3D 引擎趁空檔先下載，進展品時就不用等
  if (EXHIBITS.some(e => e.kind === '3d')) setTimeout(() => Eco3D && Eco3D.preload && Eco3D.preload(), 600);
}

/* ================= 展品 ================= */
function setGuide(text, mood) {
  $('#guide-text').textContent = text;
  if (mood) $('#guide-frog').innerHTML = Art.frogSVG(mood);
  const b = $('#guide'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}

function makeCtx(ex) {
  const host = $('#stage');
  host.innerHTML = ''; host.className = 'stage';
  let toastTimer = 0;
  const cleanups = [];
  const ctx = {
    ex, host, stepText: '', done: false, misses: 0, hintFn: null, alive: true,
    say(text, mood = 'smile', speak = true) { ctx.stepText = text; setGuide(text, mood); return speak ? Voice.speak(text) : Promise.resolve(); },
    mood(m) { $('#guide-frog').innerHTML = Art.frogSVG(m); },
    tween: (d, f, e) => playClock.tween(d, f, e), loop: f => playClock.loop(f), wait: ms => playClock.wait(ms),
    svg(viewBox = '0 0 800 500') { const s = S('svg', { viewBox, preserveAspectRatio: 'xMidYMid meet', class: 'stage-svg' }, host); return s; },
    controls(list) {
      const box = $('#controls'); box.innerHTML = ''; const map = {};
      list.forEach(c => {
        const b = H('button', { class: 'btn ctl ' + (c.cls || ''), html: (c.ico ? `<span class="ci">${c.ico}</span>` : '') + `<span>${c.label}</span>` }, box);
        b.addEventListener('click', () => { if (b.classList.contains('disabled')) return; ctx.clearPoint(); Sfx.click(); c.fn(b); });
        map[c.id] = b;
      });
      ctx.btns = map; return map;
    },
    enable(id, on = true) { const b = ctx.btns && ctx.btns[id]; if (b) b.classList.toggle('disabled', !on); },
    toast(text, kind = '') {
      const t = $('#toast'); t.textContent = text; t.className = 'toast ' + kind; t.hidden = false;
      clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2400);
    },
    good(text) { Sfx.correct(); ctx.toast(text, 'good'); },
    miss(text) { if (ctx.done) return; ctx.misses++; Sfx.nope(); ctx.toast(text, 'bad'); ctx.say(text, 'sad'); },
    dots(n, i) { $('#dots').innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'on' : k === i ? 'cur' : ''}"></i>`).join(''); },
    hint(fn) { ctx.hintFn = fn; },
    pointEl(el) { ctx.clearPoint(); if (el) el.classList.add('hint-pulse'); },
    clearPoint() { $$('.hint-pulse').forEach(b => b.classList.remove('hint-pulse')); },
    loading(on) { $('#loading3d').hidden = !on; },
    onLeave(fn) { cleanups.push(fn); },
    cleanup() { ctx.alive = false; cleanups.splice(0).forEach(f => { try { f(); } catch (e) { console.warn(e); } }); },
    win(text) { if (ctx.done) return; ctx.done = true; onWin(ex, text); },
  };
  return ctx;
}
function clearPlay() {
  playClock.reset();
  if (App.ctx) App.ctx.cleanup();
  $('#controls').innerHTML = ''; $('#dots').innerHTML = ''; $('#toast').hidden = true; $('#loading3d').hidden = true;
}
function openExhibit(ex) { App.current = ex; App.zone = ex.zone; $('#play-title').textContent = ex.title; $('#badge3d').hidden = ex.kind !== '3d'; show('play'); introCard(ex); }
function startExhibit(ex) {
  clearPlay(); closeCard();
  const z = ZONE[ex.zone]; const p = $('#screen-play'); p.style.setProperty('--c', z.color); p.style.setProperty('--d', z.dark); p.style.setProperty('--s', z.soft);
  App.ctx = makeCtx(ex);
  setGuide('', 'smile');
  Promise.resolve(ex.start(App.ctx)).catch(err => { console.error(err); if (App.ctx) App.ctx.say('這個展品現在打不開，換一個試試看吧！', 'sad'); });
}
function leavePlay() { Voice.stop(); clearPlay(); closeCard(); App.ctx = null; App.current = null; }

/* ---------- 卡片（開場、完成） ---------- */
function card(html, say, cls = '') {
  const c = $('#card'); c.className = 'card ' + cls; c.innerHTML = html; c.dataset.say = say || '';
  $('#overlay').hidden = false; if (say) Voice.speak(say); return c;
}
function closeCard() { $('#overlay').hidden = true; $('#card').innerHTML = ''; }
function introCard(ex) {
  clearPlay(); $('#stage').innerHTML = ''; setGuide('', 'smile');
  const c = card(`
    <div class="ic-ico">${ex.icon}</div>
    <h2>${ex.title}</h2>
    <p class="ic-goal">${ex.goal}</p>
    ${ex.kind === '3d' ? '<p class="ic-tip">🖐️ 這是 3D 展品：用手指拖一拖可以轉動畫面</p>' : ''}
    <div class="card-btns"><button class="btn btn-big btn-primary" data-a="go">▶ 開始</button></div>`, ex.goal, 'intro');
  c.querySelector('[data-a=go]').addEventListener('click', () => { Sfx.click(); Sfx.unlock(); startExhibit(ex); });
}
function confetti() {
  const box = H('div', { class: 'confetti' }, $('#overlay'));
  const cols = ['#ffd23f', '#3fae4a', '#2f95e0', '#f0902c', '#ff6f8f'];
  for (let i = 0; i < 36; i++) H('i', { style: `left:${rand(5, 95)}%;background:${cols[i % 5]};animation-delay:${rand(0, .5)}s;transform:rotate(${rand(0, 360)}deg)` }, box);
  setTimeout(() => box.remove(), 2600);
}
function onWin(ex, text) {
  const ctx = App.ctx; const m = ctx ? ctx.misses : 0;
  const stars = m <= (ex.easy ? 1 : 0) ? 3 : m <= (ex.easy ? 3 : 2) ? 2 : 1;
  const first = Store.starsOf(ex.id) === 0;
  Store.setStars(ex.id, stars);
  Sfx.fanfare(); setTimeout(() => Sfx.stamp(), 600);
  const list = exList(), idx = list.indexOf(ex), next = list[idx + 1];
  const say = `${text || '完成了！'}你學到了：${ex.learn}。${first ? '集章冊多了一個新的章！' : ''}`;
  const c = card(`
    <div class="win-stars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * .18}s">★</i>`).join('')}</div>
    <h2>${text || '完成了！'}</h2>
    <div class="learn"><span class="lk">🌱 我學到了</span><p>${ex.learn}</p></div>
    <div class="stamp-pop"><span>${ex.icon}</span></div>
    <div class="card-btns">
      <button class="btn btn-soft" data-a="again">🔄 再玩一次</button>
      <button class="btn btn-soft" data-a="map">🗺️ 回展區</button>
      ${next ? '<button class="btn btn-primary" data-a="next">下一個 ▶</button>' : ''}
    </div>`, say, 'win');
  confetti();
  c.querySelector('[data-a=again]').addEventListener('click', () => { Sfx.click(); introCard(ex); });
  c.querySelector('[data-a=map]').addEventListener('click', () => goBack('map'));
  if (next) c.querySelector('[data-a=next]').addEventListener('click', () => { Sfx.click(); App.current = next; App.zone = next.zone; $('#play-title').textContent = next.title; $('#badge3d').hidden = next.kind !== '3d'; introCard(next); });
}

/* ================= 問答（題目和選項都會唸；點選項先唸，再按 ✔ 確定） ================= */
function runQuiz(ctx, questions) {
  const letters = ['A', 'B', 'C', 'D'];
  let qi = 0;
  const ask = () => {
    if (!ctx.alive) return;
    const q = questions[qi];
    ctx.dots(questions.length, qi);
    ctx.host.innerHTML = '';
    const opts = shuffle(q.opts.map((o, k) => Object.assign({ ok: k === q.a }, o)));
    const box = H('div', { class: 'quiz' }, ctx.host);
    H('div', { class: 'quiz-q', html: `<span class="qn">第 ${qi + 1} 題</span><p>${q.q}</p><button class="icon-btn q-listen" aria-label="再聽一次題目">🔊</button>` }, box);
    const grid = H('div', { class: 'quiz-opts n' + opts.length }, box);
    const rows = opts.map((o, k) => H('button', { class: 'quiz-opt', html: `<span class="abc">${letters[k]}</span><span class="oi">${o.i}</span><span class="ot">${o.t}</span>` }, grid));
    const bar = H('div', { class: 'quiz-confirm', hidden: '' }, box);
    let answered = false, pick = -1, tok = 0;
    const optSay = k => `${letters[k]}，${opts[k].t}`;
    const readAll = async () => {
      const my = ++tok; rows.forEach(r => r.classList.remove('reading'));
      await Voice.speak(q.q);
      for (let k = 0; k < opts.length; k++) {
        if (my !== tok || answered || pick >= 0 || !Voice.on) return;
        rows[k].classList.add('reading'); await Voice.speak(optSay(k)); rows[k].classList.remove('reading');
      }
      if (my === tok && !answered && pick < 0) Voice.speak('你覺得是哪一個？點一下答案聽聽看！');
    };
    ctx.stepText = q.q + '。' + opts.map((o, k) => optSay(k) + '。').join('');
    setGuide('點答案先聽聽看，再按 ✔ 決定！', 'think');
    readAll();
    box.querySelector('.q-listen').addEventListener('click', () => { Sfx.click(); readAll(); });
    const choose = k => {
      if (answered) return;
      tok++; pick = k; Sfx.click();
      rows.forEach((r, j) => r.classList.toggle('sel', j === k));
      bar.hidden = false;
      bar.innerHTML = `<span class="qc-ask">選 <b>${letters[k]}</b> 嗎？</span><button class="qc-no" aria-label="再想想">✘</button><button class="qc-yes" aria-label="就選這個">✔</button>`;
      bar.querySelector('.qc-no').addEventListener('click', () => { Sfx.click(); Voice.stop(); pick = -1; bar.hidden = true; rows.forEach(r => r.classList.remove('sel')); });
      bar.querySelector('.qc-yes').addEventListener('click', () => commit(k));
      Voice.speak(optSay(k) + '。要選這個嗎？');
    };
    rows.forEach((r, k) => r.addEventListener('click', () => choose(k)));
    ctx.quizNow = { opts, rows, bar };
    const commit = k => {
      if (answered) return; answered = true; Voice.stop(); bar.hidden = true;
      const ok = opts[k].ok;
      rows.forEach((r, j) => r.classList.add(opts[j].ok ? 'right' : j === k ? 'wrong' : 'dim'));
      if (ok) Sfx.correct(); else { Sfx.wrong(); ctx.misses++; }
      ctx.wait(900).then(() => explain(ok));
    };
    const explain = ok => {
      const right = opts.find(o => o.ok);
      const ex = H('div', { class: 'quiz-explain ' + (ok ? 'ok' : 'no') }, ctx.host);
      ex.innerHTML = `
        <div class="qe-head">${ok ? '✔ 答對了！' : '再想想，答案是：'}</div>
        ${ok ? '' : `<div class="qe-ans"><span>${right.i}</span>${right.t}</div>`}
        <div class="qe-anim">${(q.fx || right.i).split(' ').map((e, j) => `<span style="animation-delay:${j * .35}s">${e}</span>`).join('')}</div>
        <div class="qe-keys">${(q.keys || []).map(k => `<b>${k}</b>`).join('')}</div>
        <button class="btn btn-primary qe-next">${qi < questions.length - 1 ? '下一題 ▶' : '完成 ✔'}</button>`;
      const say = (ok ? '答對了！' : `答案是${right.t}。`) + q.why;
      ctx.say(say, ok ? 'happy' : 'smile');
      ex.querySelector('.qe-next').addEventListener('click', () => {
        Sfx.click(); Voice.stop();
        qi++; if (qi < questions.length) ask(); else { ctx.dots(questions.length, questions.length); ctx.win(ctx.misses === 0 ? '全部答對！' : '問答完成！'); }
      });
    };
    ctx.hint(() => { const k = opts.findIndex(o => o.ok); ctx.say(q.hint || '想一想，哪一個對大自然最好呢？', 'think'); rows.forEach((r, j) => { if (j !== k && !r.classList.contains('dim') && Math.random() < .6) r.classList.add('dim'); }); });
  };
  ctx.controls([]);
  ctx.auto = async () => {
    for (let n = 0; n < questions.length; n++) {
      await until(() => ctx.quizNow && !$('.quiz-explain', ctx.host) && $('.quiz-opt', ctx.host));
      const { opts, rows, bar } = ctx.quizNow; rows[opts.findIndex(o => o.ok)].click(); await sleep(200);
      bar.querySelector('.qc-yes').click();
      await until(() => $('.qe-next', ctx.host)); await sleep(400);
      ctx.quizNow = null; $('.qe-next', ctx.host).click(); await sleep(200);
    }
  };
  ask();
}

/* ================= 集章冊 ================= */
function openBook() { renderBook(); show('book'); Voice.speak(`你已經蓋了 ${Store.doneCount()} 個章！`); }
function renderBook() {
  $('#book-count').textContent = `${Store.doneCount()} / ${EXHIBITS.length}`;
  $('#badge-row').innerHTML = ZONES.map(z => {
    const list = EXHIBITS.filter(e => e.zone === z.id), got = list.every(e => Store.starsOf(e.id) > 0);
    return `<div class="badge${got ? ' got' : ''}" style="--c:${z.color}"><span>${z.icon}</span><b>${z.badge}</b></div>`;
  }).join('');
  const grid = $('#book-grid'); grid.innerHTML = '';
  exList().forEach(ex => {
    const st = Store.starsOf(ex.id), z = ZONE[ex.zone];
    const b = H('button', { class: 'stamp' + (st ? ' got' : ''), style: `--c:${z.color}`, html: `<span class="si">${st ? ex.icon : '❔'}</span><span class="sn">${ex.title}</span><span class="ss">${starsMarkup(st)}</span>` }, grid);
    b.addEventListener('click', () => { Sfx.click(); if (st) Voice.speak(`${ex.title}。${ex.learn}`); else openExhibit(ex); });
  });
}

/* ================= 設定、給大人 ================= */
function openModal(html) { $('#modal-card').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal-card').innerHTML = ''; }
function openSettings() {
  const s = Store.settings;
  const seg = (key, opts) => `<div class="seg" data-k="${key}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(s[key]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  openModal(`<h2>⚙️ 設定</h2>
    <div class="set-row"><span>語音說明</span>${seg('voice', [[true, '開'], [false, '關']])}</div>
    <div class="set-row"><span>音效</span>${seg('sfx', [[true, '開'], [false, '關']])}</div>
    <div class="set-row"><span>說話速度</span>${seg('rate', [[0.8, '慢'], [1, '中'], [1.2, '快']])}</div>
    <div class="set-row"><span>3D 畫質</span>${seg('quality', [['auto', '自動'], ['low', '省電'], ['high', '清晰']])}</div>
    <p class="set-note">「自動」會依照裝置的速度自己調整，舊平板也能順順玩。</p>
    <div class="card-btns"><button class="btn btn-soft" data-a="reset">🗑️ 清除進度</button><button class="btn btn-primary" data-a="ok">好了</button></div>`);
  $$('#modal .seg').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = g.dataset.k; let v = b.dataset.v; v = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v;
    s[k] = v; Store.save(); Sfx.click();
    $$('button', g).forEach(x => x.classList.toggle('on', x === b));
    if (k === 'voice') { refreshVoiceButtons(); if (!v) Voice.stop(); }
    if (k === 'rate' && s.voice) Voice.speak('這是現在的說話速度。');
  }));
  $('#modal [data-a=ok]').addEventListener('click', () => { Sfx.click(); closeModal(); });
  $('#modal [data-a=reset]').addEventListener('click', () => { if (confirm('確定要清除所有星星和印章嗎？')) { Store.reset(); closeModal(); if (App.screen === 'map') renderMap(); } });
}
function openParents() {
  openModal(`<h2>👨‍👩‍👧 給大人</h2>
    <div class="parents">
      <p><b>適合年齡：</b>5～10 歲。每個展品 2～5 分鐘，題目與選項都有語音，不識字也能玩。</p>
      <p><b>四個展區：</b>森林生態（生產者、消費者、食物鏈、生態平衡）、水與空氣（水循環、河川保護、空氣汙染）、垃圾變黃金（台灣的垃圾分類、減塑、資源循環）、守護地球（再生能源、節約能源、全球暖化與保育）。</p>
      <p><b>玩法：</b>每區有 1 個 3D 小遊戲、1 個動手玩、1 個猜猜看。完成就能蓋章、收集徽章。</p>
      <p><b>聊一聊：</b>玩完可以問孩子「我們家可以做哪一件事？」把展品裡學到的變成生活習慣。</p>
      <p><b>裝置：</b>3D 畫面會依裝置速度自動降低解析度，舊手機、平板也能順暢執行；也可以在「設定」選省電模式。</p>
    </div>
    <div class="card-btns"><button class="btn btn-primary" data-a="ok">知道了</button></div>`);
  $('#modal [data-a=ok]').addEventListener('click', () => { Sfx.click(); closeModal(); });
}

/* ================= 開機 ================= */
function boot() {
  initTitle(); refreshVoiceButtons();
  $$('[data-voice-toggle]').forEach(b => b.addEventListener('click', toggleVoice));
  $('#btn-map-home').addEventListener('click', () => goBack('title'));
  $('#btn-book').addEventListener('click', () => { Sfx.click(); openBook(); });
  $('#btn-book-back').addEventListener('click', () => goBack('title'));
  $('#btn-play-back').addEventListener('click', () => goBack('map'));
  $('#btn-play-reset').addEventListener('click', () => { Sfx.click(); if (App.current) introCard(App.current); });
  $('#guide').addEventListener('click', () => { Sfx.click(); replay(); });
  $('#btn-hint').addEventListener('click', () => { Sfx.click(); if (App.ctx && App.ctx.hintFn && $('#overlay').hidden) App.ctx.hintFn(); });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('pointerdown', () => Sfx.unlock(), { once: false, passive: true });
  try { history.replaceState({ s: 'title' }, ''); } catch (e) { }
  // 測試用：網址加 ?ex=展品代號 直接打開那個展品
  const qs = new URLSearchParams(location.search);
  if (qs.get('ex')) { const ex = EXHIBITS.find(e => e.id === qs.get('ex')); if (ex) { renderMap(); show('map'); openExhibit(ex); } }
  else if (qs.has('map')) openMap();
  if (Museum.embedded) Museum.tell('museum:ready');
}
// 自動測試用：讓測試程式可以一步一步把展品玩完
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (cond, ms = 20000) => { const t0 = Date.now(); while (!cond()) { if (Date.now() - t0 > ms) throw new Error('timeout'); await sleep(80); } };
window.__eco = { ctx: () => App.ctx, app: App };
