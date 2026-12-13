/* 環境生態館 — 動手玩（每區一個）：食物鏈排排站、河川清潔隊、減塑背包、節能小偵探 */
'use strict';

/* ---------- 森林生態：食物鏈排排站 ---------- */
defineExhibit({
  id: 'foodchain', zone: 'life', kind: 'play', icon: '🔗', title: '食物鏈排排站', sub: '誰吃誰？排排看',
  goal: '從「被吃的」開始，一個一個點，把食物鏈排好！',
  learn: '能量從植物傳給動物，一個吃一個，連成食物鏈',
  start(ctx) {
    const rounds = [
      { name: '森林', list: [['🌿', '草'], ['🦗', '蚱蜢'], ['🐸', '青蛙'], ['🐍', '蛇'], ['🦅', '老鷹']] },
      { name: '海洋', list: [['🌱', '海藻'], ['🦐', '小蝦'], ['🐟', '小魚'], ['🦈', '鯊魚']] },
    ];
    let r = 0;
    const play = () => {
      const R = rounds[r]; let step = 0;
      ctx.dots(rounds.length, r);
      ctx.host.innerHTML = '';
      const wrap = H('div', { class: 'chain' }, ctx.host);
      H('div', { class: 'chain-title', text: `${R.name}的食物鏈` }, wrap);
      const row = H('div', { class: 'chain-row' }, wrap);
      const slots = R.list.map((_, k) => {
        if (k) H('span', { class: 'chain-arrow', text: '➜' }, row);
        return H('div', { class: 'chain-slot', html: `<b>${k + 1}</b>` }, row);
      });
      const pool = H('div', { class: 'chain-pool' }, wrap);
      // 依展示框大小決定格子和卡片大小，橫式手機也排得下
      const n = R.list.length, fitChain = () => {
        const W = wrap.clientWidth - 24, Ht = wrap.clientHeight - 30 - 40;
        if (W <= 0 || Ht <= 0) return;
        const arrow = Math.max(16, Math.min(32, W * 0.03));
        const slot = Math.max(36, Math.min(120, (W - (n - 1) * (arrow + 8)) / n, Ht * 0.36));
        const perRow = Math.min(n, Math.max(1, Math.floor((W + 10) / (Math.min(130, Ht * 0.42) + 10))));
        const card = Math.max(52, Math.min(130, Ht * (perRow < n ? 0.27 : 0.42), (W - (perRow - 1) * 10) / perRow));
        wrap.style.setProperty('--slot', slot + 'px'); wrap.style.setProperty('--arrow', arrow + 'px'); wrap.style.setProperty('--card', card + 'px');
      };
      fitChain(); requestAnimationFrame(fitChain);
      const items = shuffle(R.list.map((x, k) => ({ e: x[0], n: x[1], k })));
      const btns = items.map(it => {
        const b = H('button', { class: 'chain-card', html: `<span class="ce">${it.e}</span><span class="cn">${it.n}</span>` }, pool);
        b.addEventListener('click', () => {
          if (b.classList.contains('used') || ctx.done) return;
          if (it.k === step) {
            Sfx.snap(); b.classList.add('used');
            const s = slots[step]; s.classList.add('fill'); s.innerHTML = `<span class="ce">${it.e}</span><span class="cn">${it.n}</span>`;
            const prev = R.list[step - 1];
            if (step === 0) ctx.say(`${it.n}是生產者，用陽光長大。下一個是誰吃${it.n}呢？`, 'happy');
            else ctx.say(step < R.list.length - 1 ? `${it.n}吃${prev[1]}！接下來，誰吃${it.n}？` : `${it.n}吃${prev[1]}！`, 'happy');
            step++;
            if (step === R.list.length) {
              ctx.wait(1600).then(() => {
                $$('.chain-arrow', row).forEach((a, j) => a.style.animationDelay = j * .2 + 's');
                row.classList.add('flow');
                ctx.say(`排好了！能量從${R.list[0][1]}一路傳到${R.list[R.list.length - 1][1]}。`, 'happy');
                return ctx.wait(3200);
              }).then(ok => { if (!ok) return; r++; if (r < rounds.length) play(); else ctx.win('食物鏈排好了！'); });
            }
          } else {
            b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500);
            ctx.miss(step === 0 ? `${it.n}要吃別的東西才能活喔。先找會用陽光長大的植物！` : `${it.n}不吃${R.list[step - 1][1]}喔，再想想看！`);
          }
        });
        return b;
      });
      ctx.say(r === 0 ? '先找最下面的：哪一個是會用陽光長大的植物？' : `換到${R.name}了！一樣從植物開始排。`);
      ctx.hint(() => { const it = items.find(x => x.k === step); ctx.pointEl(btns[items.indexOf(it)]); ctx.say(step === 0 ? '植物是第一個喔！' : `誰會吃${R.list[step - 1][1]}？試試看這個！`, 'think'); });
    };
    ctx.controls([]);
    ctx.auto = async () => {
      for (const R of rounds) {
        await until(() => $('.chain-title', ctx.host) && $('.chain-title', ctx.host).textContent.startsWith(R.name) && !$('.chain-slot.fill', ctx.host));
        for (const [, n] of R.list) { $$('.chain-card', ctx.host).find(b => b.textContent.includes(n)).click(); await sleep(250); }
      }
    };
    play();
  },
});

/* ---------- 水與空氣：河川清潔隊 ---------- */
defineExhibit({
  id: 'river', zone: 'water', kind: 'play', icon: '🎣', title: '河川清潔隊', sub: '撈垃圾救小魚', easy: true,
  goal: '河裡有好多垃圾！點垃圾把它撈起來，但是不要撈到小魚喔！',
  learn: '垃圾不亂丟，河川乾淨，魚和鳥才有家',
  start(ctx) {
    ctx.host.innerHTML = '';
    const river = H('div', { class: 'river' }, ctx.host);
    H('div', { class: 'river-bank top' }, river); H('div', { class: 'river-bank bottom' }, river);
    const water = H('div', { class: 'river-water' }, river);
    const meter = H('div', { class: 'river-meter', html: '<span>河水乾淨度</span><b><i></i></b>' }, river);
    const trashKinds = ['🧴', '🛍️', '🥫', '🥤', '🧃', '👟', '🧴', '🛍️'];
    const fishKinds = ['🐟', '🐠', '🦆', '🐢'];
    const things = [];
    const add = (e, trash, k) => {
      const el = H('button', { class: 'drift ' + (trash ? 'trash' : 'fish'), text: e, 'aria-label': trash ? '垃圾' : '小動物' }, water);
      const t = { el, trash, x: rand(5, 90), y: 12 + (k * 37) % 72, v: rand(3, 7) * (Math.random() < .5 ? 1 : -1), p: rand(0, 6), gone: false };
      if (!trash) t.el.classList.add('hide-fish');
      el.addEventListener('pointerdown', e2 => {
        e2.preventDefault(); if (t.gone || ctx.done) return;
        if (trash) {
          t.gone = true; Sfx.splash(); el.classList.add('caught'); left--;
          setTimeout(() => el.remove(), 600);
          const clean = 1 - left / trashKinds.length;
          meter.querySelector('i').style.width = clean * 100 + '%';
          water.style.setProperty('--clean', clean);
          if (left === 4) { $$('.fish', water).forEach(f => f.classList.remove('hide-fish')); ctx.say('河水變乾淨了一點，小魚游回來了！繼續撈，小心別撈到牠們喔！', 'happy'); }
          else if (left > 0) ctx.good(['撈到了！', '好棒！', '河水更乾淨了！'][left % 3]);
          else { ctx.say('河川乾淨了！小魚、小鴨和烏龜都回家了！', 'happy'); ctx.wait(1800).then(ok => ok && ctx.win('河川變乾淨了！')); }
        } else { ctx.miss('那是小動物，不是垃圾！輕輕放牠回去。'); el.classList.add('bonk'); setTimeout(() => el.classList.remove('bonk'), 500); }
      });
      things.push(t);
    };
    let left = trashKinds.length;
    trashKinds.forEach((e, k) => add(e, true, k));
    fishKinds.forEach((e, k) => add(e, false, k + 3));
    water.style.setProperty('--clean', 0);
    ctx.loop((dt, time) => {
      const W = water.clientWidth / 100, Hh = water.clientHeight / 100;
      for (const t of things) {
        if (t.gone) continue;
        t.x += t.v * dt * (t.trash ? .6 : 1.4);
        const mx = Math.max(2, 99 - t.el.offsetWidth / W), my = Math.max(4, 97 - t.el.offsetHeight / Hh - 1.6);
        if (t.x > mx) { t.x = mx; t.v = -Math.abs(t.v); } if (t.x < 1) { t.x = 1; t.v = Math.abs(t.v); }
        if (t.y > my) t.y = my;
        const bob = Math.sin(time * 1.6 + t.p) * 1.6;
        t.el.style.transform = `translate(${(t.x * W).toFixed(1)}px, ${((t.y + bob) * Hh).toFixed(1)}px) scaleX(${!t.trash && t.v > 0 ? -1 : 1})`;
      }
    });
    ctx.controls([]);
    ctx.auto = async () => { for (const t of things.filter(x => x.trash)) { t.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await sleep(300); } };
    ctx.dots(0, 0);
    ctx.say('河裡漂著好多垃圾，小魚都躲起來了。點垃圾，把它撈起來！');
    ctx.hint(() => { const t = things.find(x => x.trash && !x.gone); if (t) { ctx.pointEl(t.el); ctx.say('看！這個是垃圾，點它！', 'think'); } });
  },
});

/* ---------- 垃圾變黃金：減塑小背包（拖曳） ---------- */
defineExhibit({
  id: 'bag', zone: 'waste', kind: 'play', icon: '🎒', title: '減塑小背包', sub: '出門帶什麼？',
  goal: '綠綠要出門了！把可以重複使用的東西拖進背包裡。',
  learn: '自備環保杯、購物袋、餐具和水壺，就能少用一次性塑膠',
  start(ctx) {
    const rounds = [
      { why: '去買飲料', good: ['🫙', '環保杯'], bad: ['🥤', '塑膠杯'], say: '環保杯洗一洗可以用好幾百次！' },
      { why: '去市場買菜', good: ['👜', '購物袋'], bad: ['🛍️', '塑膠袋'], say: '帶購物袋，就不用拿塑膠袋了。' },
      { why: '在外面吃便當', good: ['🥢', '自己的餐具'], bad: ['🍴', '免洗餐具'], say: '自備餐具，少丟好多垃圾。' },
      { why: '去公園玩', good: ['🚰', '水壺'], bad: ['🧴', '瓶裝水'], say: '水壺裝水，不用買寶特瓶。' },
    ];
    let r = 0;
    ctx.host.innerHTML = '';
    const room = H('div', { class: 'pack' }, ctx.host);
    const ask = H('div', { class: 'pack-ask' }, room);
    const table = H('div', { class: 'pack-table' }, room);
    const bag = H('div', { class: 'pack-bag', html: '<span class="pb-ico">🎒</span><span class="pb-in"></span><span class="pb-l">綠綠的背包</span>' }, room);
    const round = () => {
      const R = rounds[r]; ctx.dots(rounds.length, r);
      ask.innerHTML = `<span>${r + 1}</span>${R.why}，要帶哪一個？`;
      table.innerHTML = '';
      shuffle([[R.good, true], [R.bad, false]]).forEach(([it, ok]) => {
        const el = H('div', { class: 'pack-item', html: `<span class="pi">${it[0]}</span><span class="pn">${it[1]}</span>` }, table);
        el.addEventListener('click', () => { if (!moved) Voice.speak(it[1]); });
        let moved = false, sx = 0, sy = 0;
        el.addEventListener('pointerdown', e => {
          if (ctx.done) return;
          e.preventDefault(); moved = false; sx = e.clientX; sy = e.clientY; ctx.clearPoint();
          try { el.setPointerCapture(e.pointerId); } catch (er) { }
          el.classList.add('drag'); Sfx.pick();
          const mv = ev => { const dx = ev.clientX - sx, dy = ev.clientY - sy; if (Math.hypot(dx, dy) > 6) moved = true; el.style.transform = `translate(${dx}px,${dy}px) scale(1.1)`; const br = bag.getBoundingClientRect(); bag.classList.toggle('over', ev.clientX > br.left && ev.clientX < br.right && ev.clientY > br.top && ev.clientY < br.bottom); };
          const up = ev => {
            el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
            el.classList.remove('drag'); bag.classList.remove('over');
            const br = bag.getBoundingClientRect(); const inBag = ev.clientX > br.left && ev.clientX < br.right && ev.clientY > br.top && ev.clientY < br.bottom;
            el.style.transform = '';
            if (!inBag) { if (moved) Sfx.drop(); return; }
            if (ok) {
              Sfx.correct(); el.remove(); bag.querySelector('.pb-in').textContent += it[0];
              bag.classList.add('gulp'); setTimeout(() => bag.classList.remove('gulp'), 500);
              ctx.say(R.say, 'happy');
              r++; ctx.wait(2200).then(okk => { if (!okk) return; if (r < rounds.length) round(); else { ctx.dots(rounds.length, rounds.length); ctx.win('背包準備好了！'); } });
            } else { ctx.miss(`${it[1]}用一次就丟掉了，換一個可以一直用的！`); }
          };
          el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        });
      });
      ctx.say(`${R.why}，要帶哪一個？按住它，拖進背包！`);
    };
    ctx.hint(() => { const el = $$('.pack-item', table).find(x => x.textContent.includes(rounds[r].good[1])); ctx.pointEl(el); bag.classList.add('hint-pulse'); ctx.say(`把${rounds[r].good[1]}拖到背包裡！`, 'think'); });
    ctx.controls([]);
    // 測試：用拖曳事件把正確的東西拖進背包
    ctx.auto = async () => {
      for (let n = 0; n < rounds.length; n++) {
        await until(() => r === n && $$('.pack-item', table).length === 2); await sleep(300);
        const el = $$('.pack-item', table).find(x => x.textContent.includes(rounds[n].good[1]));
        const a = el.getBoundingClientRect(), b = bag.getBoundingClientRect();
        const ev = (t, x, y) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerId: 1 }));
        ev('pointerdown', a.x + a.width / 2, a.y + a.height / 2); ev('pointermove', b.x + b.width / 2, b.y + b.height / 2); ev('pointerup', b.x + b.width / 2, b.y + b.height / 2);
        await sleep(300);
      }
    };
    round();
  },
});

/* ---------- 守護地球：節能小偵探 ---------- */
defineExhibit({
  id: 'energy', zone: 'earth', kind: 'play', icon: '🔍', title: '節能小偵探', sub: '找出浪費的地方', easy: true,
  goal: '綠綠家有 6 個地方在浪費電和水！找出來，點一下把它關掉。',
  learn: '隨手關燈、關水、關電器，就是在幫地球省能源',
  start(ctx) {
    const rooms = [
      { n: '客廳', items: [{ e: '📺', off: '⬛', w: '電視開著，可是沒有人在看', fix: '電視關掉了！' }, { e: '🛋️' }, { e: '🪴' }] },
      { n: '廚房', items: [{ e: '🧊', off: '🚪', w: '冰箱門沒關好，冷氣都跑出來了', fix: '冰箱門關好了！' }, { e: '🍎' }, { e: '🍳' }] },
      { n: '浴室', items: [{ e: '🚿', off: '🚿', w: '水龍頭一直流水', fix: '水關掉了！', cls: 'tap' }, { e: '🧼' }, { e: '🪥' }] },
      { n: '臥室', items: [{ e: '💡', off: '🌑', w: '沒人在房間，燈還開著', fix: '燈關掉了！' }, { e: '❄️', off: '🪟', w: '冷氣開著，窗戶也開著', fix: '窗戶關上，冷氣就不浪費了！', cls: 'ac' }, { e: '🔌', off: '🔌', w: '充電器充飽了還插著', fix: '拔掉插頭了！', cls: 'plug' }, { e: '🧸' }] },
    ];
    const total = rooms.reduce((a, r) => a + r.items.filter(i => i.w).length, 0);
    let found = 0;
    ctx.host.innerHTML = '';
    const house = H('div', { class: 'house' }, ctx.host);
    H('div', { class: 'roof', html: '<span>綠綠的家</span>' }, house);
    const grid = H('div', { class: 'rooms' }, house);
    const wasteEls = [];
    rooms.forEach(rm => {
      const box = H('div', { class: 'room', html: `<span class="rn">${rm.n}</span>` }, grid);
      const things = H('div', { class: 'things' }, box);
      rm.items.forEach(it => {
        const b = H('button', { class: 'thing' + (it.w ? ' waste ' + (it.cls || '') : ''), html: `<span>${it.e}</span>` }, things);
        if (it.w) wasteEls.push(b);
        b.addEventListener('click', () => {
          if (ctx.done || b.classList.contains('fixed')) return;
          if (it.w) {
            b.classList.add('fixed'); b.innerHTML = `<span>${it.off}</span><i class="ok">✔</i>`; found++; Sfx.correct();
            ctx.dots(total, found);
            ctx.say(`${it.w}。${it.fix}`, 'happy');
            meter.querySelector('i').style.width = found / total * 100 + '%';
            if (found === total) ctx.wait(2600).then(ok => ok && ctx.win('全部找到了！'));
          } else { ctx.miss('這個沒有在浪費喔，再找找看！'); }
        });
      });
    });
    const meter = H('div', { class: 'house-meter', html: '<span>🌏 地球開心度</span><b><i></i></b>' }, house);
    // 依房間大小排物件、決定圖示大小，手機字體放大也不會擠出房間
    const fit = () => grid.querySelectorAll('.things').forEach(t => {
      const n = t.children.length, w = t.clientWidth - 8, h = t.clientHeight - 24;
      if (w <= 0 || h <= 0) return;
      let best = 0, bc = 1;
      for (let c = 1; c <= n; c++) { const cell = Math.min(w / c, h / Math.ceil(n / c)); if (cell > best) { best = cell; bc = c; } }
      t.style.gridTemplateColumns = `repeat(${bc}, 1fr)`;
      t.style.setProperty('--ts', Math.max(18, Math.min(60, best * 0.58)) + 'px');
    });
    const ro = new ResizeObserver(fit); ro.observe(grid); fit(); ctx.onLeave(() => ro.disconnect());
    ctx.controls([]);
    ctx.auto = async () => { for (const el of wasteEls) { el.click(); await sleep(300); } };
    ctx.dots(total, 0);
    ctx.say('綠綠家有 6 個地方在浪費電和水。小偵探，快把它們找出來！');
    ctx.hint(() => { const el = wasteEls.find(x => !x.classList.contains('fixed')); ctx.pointEl(el); ctx.say('看看這裡，是不是在浪費？', 'think'); });
  },
});
