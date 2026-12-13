/* 食農教育館 — 主程式：畫面縮放、分頁切換、展品流程、集章冊、設定 */
'use strict';

/* 嵌在博物館大廳裡時，用訊息告訴大廳「準備好了 / 要回大廳」 */
const Museum = {
  embedded: (() => { try { return window.parent !== window; } catch (e) { return true; } })(),
  tell(type) { try { window.parent.postMessage({ type }, location.origin); } catch (e) { } },
  back() { Voice.stop(); if (this.embedded) this.tell('museum:hub'); else location.href = '../'; },
};

/* ---------- 整體縮放：固定的設計尺寸等比放大縮小，任何螢幕都不用捲動 ---------- */
const View = { W: 1280, H: 720, s: 1, port: false };
function fit() {
  const app = $('#app');
  const vw = window.innerWidth, vh = window.innerHeight;
  const port = vh > vw * 1.05;
  let W, H;
  if (!port) { H = 720; W = clamp(Math.round(vw / vh * 720), 1024, 1440); }
  else { W = 720; H = clamp(Math.round(vh / vw * 720), 1000, 1500); }
  const s = Math.min(vw / W, vh / H);
  Object.assign(View, { W, H, s, port });
  app.style.width = W + 'px'; app.style.height = H + 'px';
  app.style.transform = `translate(-50%, -50%) scale(${s})`;
  app.classList.toggle('port', port); app.classList.toggle('land', !port);
}

/* ---------- 畫面切換（淡入淡出，像 App 換頁） ---------- */
let currentScreen = 'title';
function show(name) {
  if (name === currentScreen) return;
  const from = $('#screen-' + currentScreen), to = $('#screen-' + name);
  from.classList.remove('active'); from.classList.add('leaving');
  setTimeout(() => from.classList.remove('leaving'), 360);
  to.classList.add('active');
  currentScreen = name;
}

/* ---------- 語音開關按鈕 ---------- */
function refreshVoiceButtons() {
  $$('[data-voice-toggle]').forEach(b => {
    const on = Store.settings.voice;
    b.textContent = on ? '🔊' : '🔇';
    b.classList.toggle('off', !on);
    b.setAttribute('aria-label', on ? '語音：開（按一下關閉）' : '語音：關（按一下打開）');
    if (!Voice.supported) b.title = '這個瀏覽器不支援語音';
  });
}
function toggleVoice() {
  Store.settings.voice = !Store.settings.voice; Store.save();
  if (!Store.settings.voice) Voice.stop(); else Voice.speak('語音打開了');
  refreshVoiceButtons(); Sfx.click();
}

/* ---------- 展區頁（每個展區一頁，左右切換） ---------- */
let zoneIndex = 0;
function renderTabs() {
  const tabs = $('#zone-tabs'); tabs.innerHTML = '';
  ZONES.forEach((z, i) => {
    const list = STATIONS.filter(s => s.zone === z.id);
    const done = list.filter(s => Store.starsOf(s.id) > 0).length;
    const b = H('button', { class: 'zone-tab' + (i === zoneIndex ? ' on' : ''), style: { '--c': z.color, '--d': z.dark, '--s': z.soft }, 'aria-label': z.name },
      tabs);
    H('span', { class: 'zt-icon', text: z.icon }, b);
    H('span', { class: 'zt-name', text: z.name }, b);
    H('span', { class: 'zt-count', text: `${done}/${list.length}` }, b);
    b.onclick = () => { if (i !== zoneIndex) goZone(i); };
  });
  const dots = $('#page-dots'); dots.innerHTML = '';
  ZONES.forEach((z, i) => H('i', { class: i === zoneIndex ? 'on' : '', style: { '--c': z.color } }, dots));
  $('#map-stars').textContent = '⭐ ' + Store.totalStars();
}
function renderZonePage(dir = 0) {
  const z = ZONES[zoneIndex];
  const page = $('#zone-page');
  const fresh = H('div', { class: 'zone-page-inner', style: { '--c': z.color, '--d': z.dark, '--s': z.soft } });
  const banner = H('div', { class: 'zone-banner' }, fresh);
  H('span', { class: 'zb-icon', text: z.icon }, banner);
  const bt = H('div', { class: 'zb-text' }, banner);
  H('b', { text: z.name }, bt); H('span', { text: z.desc }, bt);
  const grid = H('div', { class: 'st-grid' }, fresh);
  STATIONS.filter(s => s.zone === z.id).forEach((st, k) => {
    const stars = Store.starsOf(st.id);
    const c = H('button', { class: 'st-card' + (stars ? ' done' : ''), 'aria-label': st.title }, grid);
    const art = H('div', { class: 'st-art' }, c);
    H('span', { class: 'st-emoji', text: st.icon }, art);
    if (st.is3D) H('span', { class: 'st-3d', text: '3D' }, art);
    H('span', { class: 'st-num', text: k + 1 }, art);
    const info = H('div', { class: 'st-info' }, c);
    H('b', { text: st.title }, info);
    H('span', { class: 'st-sub', text: st.sub }, info);
    H('span', { class: 'st-stars', html: [1, 2, 3].map(n => `<i class="${n <= stars ? 'on' : ''}">★</i>`).join('') }, info);
    c.onclick = () => { Sfx.click(); openStation(st); };
  });
  const old = page.firstChild;
  if (old && dir) {
    old.classList.add(dir > 0 ? 'out-left' : 'out-right');
    fresh.classList.add(dir > 0 ? 'in-right' : 'in-left');
    page.appendChild(fresh);
    requestAnimationFrame(() => requestAnimationFrame(() => fresh.classList.remove('in-right', 'in-left')));
    setTimeout(() => old.remove(), 420);
  } else { page.innerHTML = ''; page.appendChild(fresh); }
  renderTabs();
}
function goZone(i) {
  const dir = i > zoneIndex ? 1 : -1;
  zoneIndex = (i + ZONES.length) % ZONES.length;
  Sfx.page(); renderZonePage(dir);
  const z = ZONES[zoneIndex];
  Voice.speak(`${z.name}。${z.desc}`);
}
function openMap() {
  Voice.stop();
  renderZonePage(0);
  show('map');
  // 在大家看展區頁的時候，先在背景把 3D 程式載進來，等一下開 3D 展品就不用等
  if (!window.__prefetched3D) { window.__prefetched3D = true; setTimeout(() => { import('./stage3d.js').catch(() => { }); }, 1200); }
}

/* ---------- 展品流程 ---------- */
const Play = { st: null, run: 0, clock: makeClock(), cleanups: [], mistakes: 0, hinted: false, hintFn: null, busy: false };

function setGuide(text, mood = 'talk') {
  $('#guide-text').innerHTML = text;
  $('#guide-face').innerHTML = mascotSVG(mood);
  $('#guide').dataset.say = text;
}
Voice.onSpeaking(on => $('#guide').classList.toggle('speaking', on));

function toast(text, kind = '') {
  const t = $('#toast');
  t.textContent = text; t.className = 'toast ' + kind; t.hidden = false;
  clearTimeout(toast.tm); toast.tm = setTimeout(() => { t.hidden = true; }, 1800);
}

function stopStation() {
  Play.run++;
  Play.clock.reset();
  Play.cleanups.splice(0).forEach(f => { try { f(); } catch (e) { console.warn(e); } });
  Voice.stop();
  $('#stage').innerHTML = ''; $('#controls').innerHTML = '';
  $('#overlay').hidden = true; $('#badge3d').hidden = true; $('#loading3d').hidden = true; $('#toast').hidden = true;
}

function makeCtx(st) {
  const run = Play.run;
  const alive = () => run === Play.run;
  const ctx = {
    st, zone: ZONE[st.zone], stage: $('#stage'), controls: $('#controls'), clock: Play.clock, alive,
    svg(viewBox = '0 0 800 500') {
      return S('svg', { viewBox, preserveAspectRatio: 'xMidYMid meet', class: 'stage-svg' }, ctx.stage);
    },
    say(text, mood = 'talk') {
      if (!alive()) return Promise.resolve();
      setGuide(text, mood);
      return Voice.speak(text);
    },
    toast,
    clearControls() { ctx.controls.innerHTML = ''; ctx.controls.className = 'controls'; },
    layout(cls) { ctx.controls.className = 'controls ' + (cls || ''); },
    button(text, onClick, o = {}) {
      const b = H('button', { class: 'ctl ' + (o.cls || ''), 'aria-label': o.aria || null }, ctx.controls);
      if (o.icon) H('span', { class: 'ctl-icon', text: o.icon }, b);
      H('span', { class: 'ctl-text', text }, b);
      b.onclick = () => { if (!alive() || b.disabled) return; Sfx.unlock(); onClick(b); };
      return b;
    },
    mistake() { Play.mistakes++; },
    onHint(fn) { Play.hintFn = fn; },
    cleanup(fn) { Play.cleanups.push(fn); },
    wait: ms => Play.clock.wait(ms),
    tween: (d, f, e) => Play.clock.tween(d, f, e),
    loop: f => Play.clock.loop(f),
    async three(opts = {}) {
      $('#loading3d').hidden = false;
      let mod;
      try { mod = await import('./stage3d.js'); } catch (e) { mod = null; }
      if (!alive()) return null;
      $('#loading3d').hidden = true;
      if (!mod || !mod.supported()) {
        H('div', { class: 'no3d', html: '這台裝置的瀏覽器沒辦法顯示 3D 畫面 😢<br>可以換 Chrome 或 Edge 再試試看。' }, ctx.stage);
        return null;
      }
      const host = H('div', { class: 'gl-host' }, ctx.stage);
      const world = mod.makeWorld(host, opts);
      world.lib = mod;
      Play.cleanups.push(() => world.dispose());
      $('#badge3d').hidden = opts.orbit === false;
      return world;
    },
    /* 選擇題：點選項會先唸出來，再按 ✔ 確定；答錯會說明再試一次 */
    choice({ question, options, cols = 1 }) {
      return new Promise(resolve => {
        ctx.clearControls(); ctx.layout('choice cols' + cols);
        let selected = null;
        const btns = options.map(o => {
          const b = ctx.button(o.label, () => {
            selected = o; btns.forEach(x => x.classList.toggle('sel', x === b));
            Sfx.pick(); Voice.speak(o.label); bar.classList.add('ready');
          }, { icon: o.icon, cls: 'opt' });
          return b;
        });
        const bar = H('div', { class: 'confirm-bar' }, ctx.controls);
        const no = H('button', { class: 'cf-no', text: '✘', 'aria-label': '取消' }, bar);
        const yes = H('button', { class: 'cf-yes', text: '✔ 確定', 'aria-label': '確定' }, bar);
        no.onclick = () => { selected = null; btns.forEach(x => x.classList.remove('sel')); bar.classList.remove('ready'); Sfx.click(); };
        yes.onclick = async () => {
          if (!selected || !alive()) { if (!selected) toast('先選一個答案喔', 'warn'); return; }
          const o = selected;
          if (o.ok) {
            btns.forEach(x => x.disabled = true); yes.disabled = no.disabled = true;
            btns[options.indexOf(o)].classList.add('right'); Sfx.correct();
            resolve(o);
          } else {
            ctx.mistake(); Sfx.wrong();
            const b = btns[options.indexOf(o)]; b.classList.add('wrong'); b.disabled = true; b.classList.remove('sel');
            selected = null; bar.classList.remove('ready');
            await ctx.say(o.why || '再想一想，換一個試試看！', 'think');
          }
        };
        if (question) ctx.say(question + '。' + options.map(o => o.label).join('、'), 'talk');
      });
    },
    /* 學習卡＋得星 */
    async finish(learn) {
      if (!alive()) return;
      await ctx.wait(500);
      if (learn) await showLearn(learn, ctx);
      if (!alive()) return;
      showResult(st);
    },
  };
  return ctx;
}

async function openStation(st, again = false) {
  stopStation();
  Play.st = st; Play.mistakes = 0; Play.hinted = false; Play.hintFn = null;
  $('#play-title').textContent = `${st.icon} ${st.title}`;
  const z = ZONE[st.zone];
  $('#screen-play').style.setProperty('--c', z.color); $('#screen-play').style.setProperty('--d', z.dark); $('#screen-play').style.setProperty('--s', z.soft);
  if (!again) show('play');
  setGuide(st.intro, 'talk');
  const ctx = makeCtx(st);
  try { await st.build(ctx); } catch (e) { console.error(e); toast('這個展品出了點問題，按 🔄 再試一次', 'warn'); }
}

function useHint() {
  if (!Play.st) return;
  Sfx.unlock();
  if (Play.hintFn) { Play.hinted = true; Sfx.pop(); Play.hintFn(); }
  else toast('這一步不需要提示，試試看吧！');
}

/* 學習卡：一點一點唸出來，同時把那一句亮起來 */
function showLearn(learn, ctx) {
  return new Promise(async resolve => {
    const run = Play.run;
    const ov = $('#overlay'), card = $('#card');
    card.className = 'card learn';
    card.innerHTML = '';
    const head = H('div', { class: 'learn-head' }, card);
    H('span', { class: 'learn-tag', text: '💡 為什麼？' }, head);
    H('h2', { text: learn.title }, head);
    const body = H('div', { class: 'learn-body' }, card);
    if (learn.art) H('div', { class: 'learn-art', html: learn.art }, body);
    const ul = H('ul', { class: 'learn-points' }, body);
    const lis = learn.points.map(p => { const li = H('li', {}, ul); H('span', { class: 'lp-icon', text: p.icon || '•' }, li); H('span', { html: p.text }, li); return li; });
    if (learn.keywords) { const kw = H('div', { class: 'keywords' }, card); learn.keywords.forEach(k => H('span', { text: k }, kw)); }
    const row = H('div', { class: 'card-row' }, card);
    const again = H('button', { class: 'btn btn-soft', text: '🔊 再聽一次' }, row);
    const ok = H('button', { class: 'btn btn-primary', text: '我懂了 ✔' }, row);
    ov.hidden = false; card.classList.add('pop');
    const read = async () => {
      const my = ++read.n;
      for (let i = 0; i < lis.length; i++) {
        if (run !== Play.run || my !== read.n) return;
        lis.forEach((l, j) => l.classList.toggle('now', j === i));
        lis[i].classList.add('seen');
        await Voice.speak(learn.points[i].text);
        if (!Store.settings.voice) await Play.clock.wait(500);
      }
      lis.forEach(l => l.classList.remove('now'));
    };
    read.n = 0;
    again.onclick = () => { Sfx.click(); read(); };
    ok.onclick = () => { Sfx.click(); Voice.stop(); read.n++; ov.hidden = true; resolve(); };
    Sfx.pop();
    read();
  });
}

function showResult(st) {
  const stars = Math.max(1, 3 - (Play.hinted ? 1 : 0) - (Play.mistakes >= 3 ? 1 : 0));
  const before = Store.starsOf(st.id);
  Store.setStars(st.id, stars);
  const ov = $('#overlay'), card = $('#card');
  card.className = 'card result'; card.innerHTML = '';
  H('div', { class: 'res-face', html: mascotSVG('happy') }, card);
  H('h2', { text: '完成了！好厲害！' }, card);
  const row = H('div', { class: 'res-stars' }, card);
  const ss = [1, 2, 3].map(() => H('i', { text: '★' }, row));
  const stampEl = H('div', { class: 'res-stamp', style: { '--c': ZONE[st.zone].color } }, card);
  H('span', { text: st.icon }, stampEl); H('small', { text: st.title }, stampEl);
  const msg = stars === 3 ? '三顆星！你是食農小專家！' : (Play.hinted ? '用了提示也沒關係，再玩一次可以拿到三顆星喔！' : '有幾次答錯沒關係，再玩一次會更厲害！');
  H('p', { class: 'res-msg', text: msg }, card);
  const btns = H('div', { class: 'card-row' }, card);
  const again = H('button', { class: 'btn btn-soft', text: '🔄 再玩一次' }, btns);
  const list = STATIONS.filter(s => s.zone === st.zone);
  const idx = STATIONS.indexOf(st), next = STATIONS[idx + 1];
  const nextBtn = H('button', { class: 'btn btn-primary', text: next ? '下一個 ▶' : '回展區 ▶' }, btns);
  ov.hidden = false; card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  Sfx.success();
  ss.forEach((s, i) => setTimeout(() => { if (i < stars) { s.classList.add('on'); Sfx.star(); } }, 500 + i * 380));
  setTimeout(() => { stampEl.classList.add('in'); Sfx.stamp(); }, 1700);
  Voice.speak(`完成了！你得到了${stars}顆星。${msg}`);
  again.onclick = () => { Sfx.click(); openStation(st, true); };
  nextBtn.onclick = () => {
    Sfx.click();
    if (next) { if (next.zone !== st.zone) zoneIndex = ZONES.findIndex(z => z.id === next.zone); openStation(next, true); }
    else { stopStation(); openMap(); }
  };
  // 一個展區全部完成：給徽章
  const zoneDone = list.every(s => Store.starsOf(s.id) > 0);
  if (zoneDone && !before && list.filter(s => s !== st).every(s => Store.starsOf(s.id) > 0)) {
    setTimeout(() => { toast(`🏅 得到徽章：${ZONE[st.zone].badge}！`, 'gold'); Sfx.fanfare(); }, 2300);
  }
}

/* ---------- 集章冊 ---------- */
function openBook(from) {
  Voice.stop();
  const br = $('#badge-row'); br.innerHTML = '';
  ZONES.forEach(z => {
    const ok = STATIONS.filter(s => s.zone === z.id).every(s => Store.starsOf(s.id) > 0);
    const b = H('div', { class: 'badge' + (ok ? ' got' : ''), style: { '--c': z.color } }, br);
    H('span', { class: 'b-icon', text: ok ? z.icon : '🔒' }, b); H('b', { text: z.badge }, b);
  });
  const g = $('#book-grid'); g.innerHTML = '';
  STATIONS.forEach(st => {
    const n = Store.starsOf(st.id);
    const c = H('button', { class: 'stamp' + (n ? ' got' : ''), style: { '--c': ZONE[st.zone].color } }, g);
    H('span', { class: 's-icon', text: st.icon }, c);
    H('b', { text: st.title }, c);
    H('span', { class: 's-stars', text: n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '還沒蓋章' }, c);
    c.onclick = () => { Sfx.click(); zoneIndex = ZONES.findIndex(z => z.id === st.zone); openStation(st); };
  });
  $('#book-count').textContent = `${Store.doneCount()} / ${STATIONS.length}`;
  $('#btn-book-back').onclick = () => { Sfx.click(); from === 'title' ? show('title') : openMap(); };
  show('book');
  Voice.speak(`集章冊。你已經蓋了${Store.doneCount()}個章。`);
}

/* ---------- 視窗：設定、給大人 ---------- */
function modal(build) {
  const m = $('#modal'), c = $('#modal-card');
  c.innerHTML = ''; build(c); m.hidden = false;
  const close = () => { m.hidden = true; Voice.stop(); };
  m.onclick = e => { if (e.target === m) close(); };
  return close;
}
function openSettings() {
  Sfx.click();
  const close = modal(c => {
    H('h2', { text: '⚙️ 設定' }, c);
    const rows = H('div', { class: 'set-rows' }, c);
    const row = (name, opts, get, set) => {
      const r = H('div', { class: 'set-row' }, rows);
      H('span', { class: 'set-name', text: name }, r);
      const g = H('div', { class: 'seg' }, r);
      opts.forEach(([v, t]) => {
        const b = H('button', { class: get() === v ? 'on' : '', text: t }, g);
        b.onclick = () => { set(v); Store.save(); $$('button', g).forEach(x => x.classList.toggle('on', x === b)); Sfx.click(); refreshVoiceButtons(); };
      });
    };
    row('語音導覽', [[true, '打開'], [false, '關閉']], () => Store.settings.voice, v => { Store.settings.voice = v; if (!v) Voice.stop(); });
    row('說話速度', [[0.8, '慢'], [1, '普通'], [1.2, '快']], () => Store.settings.rate, v => { Store.settings.rate = v; Voice.speak('這是現在的說話速度'); });
    row('音效', [[true, '打開'], [false, '關閉']], () => Store.settings.sfx, v => { Store.settings.sfx = v; });
    row('3D 畫質', [['auto', '自動'], ['low', '省電']], () => Store.settings.quality, v => { Store.settings.quality = v; });
    if (!Voice.supported) H('p', { class: 'note', text: '這個瀏覽器不支援語音，可以看文字一起玩。' }, c);
    const r = H('div', { class: 'card-row' }, c);
    const reset = H('button', { class: 'btn btn-soft', text: '🗑️ 清除集章紀錄' }, r);
    const ok = H('button', { class: 'btn btn-primary', text: '完成' }, r);
    reset.onclick = () => {
      if (reset.dataset.sure) { Store.reset(); reset.textContent = '已清除'; reset.disabled = true; Sfx.drop(); }
      else { reset.dataset.sure = 1; reset.textContent = '再按一次確定清除'; }
    };
    ok.onclick = () => { Sfx.click(); close(); };
  });
}
const PARENT_PAGES = [
  ['給大人：這個展館在玩什麼？', `<p>食農教育館有 4 個展區、12 個互動展品，給 5 到 10 歲的孩子。每個展品都是「先動手玩、再聽為什麼」，最後蓋章拿星星。</p>
   <ul><li>🌱 種子長大：種子發芽需要什麼、我們吃植物的哪個部位、稻米從田裡到碗裡</li><li>🐝 蜜蜂與季節：授粉、台灣當季水果、食物運送的距離</li><li>🍽️ 我的餐盤：國民健康署「我的餐盤」六大類食物與份量口訣</li><li>♻️ 珍惜食物：廚餘堆肥、冰箱收納、惜食好習慣</li></ul>`],
  ['操作與裝置', `<ul><li>整個館像 App 一樣用換頁的方式移動，不需要上下捲動。</li><li>標示「3D」的展品可以用手指或滑鼠拖曳轉動畫面。普通平板與筆電就能跑；如果覺得卡，可以在設定把「3D 畫質」改成「省電」。</li><li>語音用瀏覽器內建的中文語音，可以在右上角 🔊 關閉；關閉後文字仍然都在畫面上。</li><li>紀錄只存在這台裝置的瀏覽器裡，不會上傳。</li></ul>`],
  ['可以和孩子聊的話題', `<ul><li>今天的晚餐裡，有哪些是植物的根、莖、葉、花、果實或種子？</li><li>家裡的餐盤，蔬菜有沒有比水果多一點？</li><li>這個季節，市場上有哪些在地水果？</li><li>吃不完的食物，可以怎麼處理？</li></ul>`],
];
function openParents() {
  Sfx.click();
  let p = 0;
  const close = modal(c => {
    const draw = () => {
      c.innerHTML = '';
      H('h2', { text: PARENT_PAGES[p][0] }, c);
      H('div', { class: 'parent-text', html: PARENT_PAGES[p][1] }, c);
      const r = H('div', { class: 'card-row' }, c);
      const prev = H('button', { class: 'btn btn-soft', text: '‹ 上一頁' }, r); prev.disabled = p === 0;
      H('span', { class: 'pg', text: `${p + 1} / ${PARENT_PAGES.length}` }, r);
      const next = H('button', { class: 'btn btn-primary', text: p < PARENT_PAGES.length - 1 ? '下一頁 ›' : '關閉' }, r);
      prev.onclick = () => { p--; Sfx.page(); draw(); };
      next.onclick = () => { if (p < PARENT_PAGES.length - 1) { p++; Sfx.page(); draw(); } else close(); };
    };
    draw();
  });
}

/* ---------- 啟動 ---------- */
function boot() {
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 200));
  drawTitleBG($('#title-bg'));
  $('#title-mascot').innerHTML = mascotSVG('happy');
  refreshVoiceButtons();
  $$('[data-voice-toggle]').forEach(b => b.addEventListener('click', toggleVoice));
  document.addEventListener('pointerdown', () => Sfx.unlock(), { capture: true });

  $('#btn-museum').onclick = () => Museum.back();
  $('#btn-start').onclick = () => { Sfx.unlock(); Sfx.click(); openMap(); Voice.speak('歡迎來到食農教育館！我是小農夫芽芽。選一個展區，再選一個展品開始玩吧！'); };
  $('#btn-book-title').onclick = () => { Sfx.click(); openBook('title'); };
  $('#btn-book').onclick = () => { Sfx.click(); openBook('map'); };
  $('#btn-settings-title').onclick = openSettings;
  $('#btn-parents').onclick = openParents;
  $('#btn-map-home').onclick = () => { Sfx.click(); Voice.stop(); show('title'); };
  $('#zone-prev').onclick = () => goZone(zoneIndex - 1);
  $('#zone-next').onclick = () => goZone(zoneIndex + 1);
  $('#btn-play-back').onclick = () => { Sfx.click(); stopStation(); openMap(); };
  $('#btn-play-reset').onclick = () => { Sfx.click(); if (Play.st) openStation(Play.st, true); };
  $('#btn-hint').onclick = useHint;
  $('#guide').onclick = () => { const t = $('#guide').dataset.say; if (t) { Sfx.unlock(); Voice.speak(t); } };

  // 左右滑動換展區
  let sx = null;
  const vp = $('.zone-viewport');
  vp.addEventListener('pointerdown', e => { sx = e.clientX; });
  vp.addEventListener('pointerup', e => {
    if (sx === null) return; const dx = (e.clientX - sx) / View.s; sx = null;
    if (Math.abs(dx) > 80) goZone(zoneIndex + (dx < 0 ? 1 : -1));
  });

  // 鍵盤：方向鍵換展區、Esc 返回
  window.addEventListener('keydown', e => {
    if (!$('#modal').hidden) { if (e.key === 'Escape') $('#modal').hidden = true; return; }
    if (currentScreen === 'map') {
      if (e.key === 'ArrowRight') goZone(zoneIndex + 1);
      else if (e.key === 'ArrowLeft') goZone(zoneIndex - 1);
      else if (e.key === 'Escape') show('title');
    } else if (currentScreen === 'play' && e.key === 'Escape') { stopStation(); openMap(); }
    else if (currentScreen === 'book' && e.key === 'Escape') $('#btn-book-back').click();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });

  // 直接開某個展品（測試用）：?station=seed-grow
  const q = new URLSearchParams(location.search);
  const want = q.get('station');
  if (want) { const st = STATIONS.find(s => s.id === want); if (st) { zoneIndex = ZONES.findIndex(z => z.id === st.zone); renderZonePage(0); openStation(st); } }
  if (q.has('mute')) { Store.settings.voice = false; refreshVoiceButtons(); }

  if (Museum.embedded) Museum.tell('museum:ready');
  window.__farmReady = true;
}

/* ---------- 共用小遊戲：把東西拖到（或點）對的區域 ----------
 * zones: [{ id, name, x, y, g(可點的群組), hl(on) }]
 * items: [{ e(emoji), n(名稱), ok: [可接受的區域 id], why(答對後的說明), no(答錯時的說明，可省略) }]
 */
function sortGame(ctx, { svg, zones, items, home, ask, radius = 90, tray, tokenR = 62 }) {
  return new Promise(resolve => {
    const tok = S('g', { class: 'tok' }, svg);
    S('circle', { r: tokenR, fill: '#fff6cf', stroke: '#ffb400', 'stroke-width': 5 }, tok);
    const tokE = emoji(tok, 0, -2, '', tokenR * 1.18);
    const name = label(svg, home.x, home.y + tokenR + 40, '', { size: 28 });
    const count = label(svg, home.x, home.y - tokenR - 24, '', { size: 20, fill: '#8a6f55' });
    let i = 0, lock = false;
    const place = (x, y) => at(tok, x, y);
    const nearest = p => { let best = null, bd = 1e9; zones.forEach(z => { const d = dist(p.x, p.y, z.x, z.y); if (d < bd) { bd = d; best = z; } }); return bd < radius ? best : null; };
    function showItem() {
      const it = items[i];
      tokE.textContent = it.e; name.textContent = it.n; count.textContent = `第 ${i + 1} / ${items.length} 個`;
      place(home.x, home.y); tok.style.opacity = 1; tok.style.display = '';
      ctx.say(ask(it));
    }
    draggable(tok, svg, {
      onStart: p => { if (lock) return; tok.classList.add('dragging'); Sfx.pick(); return { x: p.x - home.x, y: p.y - home.y }; },
      onMove: p => { if (lock) return; place(p.x, p.y); const nz = nearest(p); zones.forEach(z => z.hl && z.hl(z === nz)); },
      onEnd: p => {
        tok.classList.remove('dragging'); zones.forEach(z => z.hl && z.hl(false)); if (lock) return;
        const z = nearest(p); if (z) answer(z, true); else { Sfx.drop(); ctx.tween(260, k => place(lerp(p.x, home.x, k), lerp(p.y, home.y, k))); }
      },
    });
    zones.forEach(z => z.g.addEventListener('click', () => answer(z, false)));
    ctx.onHint(() => {
      const it = items[i]; if (!it) return;
      const z = zones.find(z => it.ok.includes(z.id));
      z.hl && z.hl(true); setTimeout(() => z.hl && z.hl(false), 2600);
      ctx.say(`提示：試試看發亮的「${z.name}」。`);
    });
    async function answer(z, dragged) {
      if (lock || i >= items.length) return;
      const it = items[i];
      if (!it.ok.includes(z.id)) {
        ctx.mistake(); Sfx.wrong();
        z.g.classList.add('shake'); setTimeout(() => z.g.classList.remove('shake'), 400);
        if (dragged) ctx.tween(260, k => place(lerp(z.x, home.x, k), lerp(z.y, home.y, k)));
        ctx.say(it.no || `${it.n}不是放在「${z.name}」喔，再想想看！`, 'think');
        return;
      }
      lock = true; Sfx.correct();
      const from = dragged ? { x: z.x, y: z.y } : { x: home.x, y: home.y };
      await ctx.tween(300, k => { place(lerp(from.x, z.x, k), lerp(from.y, z.y, k)); tok.style.opacity = 1 - k * 0.9; });
      if (tray) tray(z, it); 
      await ctx.say(it.why, 'wow');
      if (!ctx.alive()) return;
      i++; lock = false;
      if (i < items.length) showItem();
      else { tok.style.display = 'none'; name.textContent = '全部完成！'; count.textContent = ''; resolve(); }
    }
    showItem();
  });
}
