/* 環境生態館 — 3D 展品（three.js）
   為了讓普通平板、舊手機也順：
   - three.js 只在第一次進 3D 展品時才下載（在展區頁面閒置時先預先下載）
   - 全館只建立一個 WebGL 畫布，換展品時重複使用，不會一直開新的
   - 只用便宜的 Lambert 材質、不算即時陰影（用圓形假影子），物件數量很少
   - 解析度依裝置速度自動調整（太慢就降、很順再升），設定裡也能選「省電」
   - 分頁看不到或離開展品時，畫面就停止繪製 */
'use strict';

const Eco3D = {
  lib: null, loading: null, renderer: null, failed: false,
  preload() {
    if (this.lib || this.loading || this.failed) return this.loading;
    this.loading = import(new URL('../vendor/three/three.module.min.js', document.baseURI).href).then(m => (this.lib = m)).catch(e => { this.failed = true; this.loading = null; throw e; });
    return this.loading;
  },
  supportsGL() {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  },
  async mount(ctx, opt = {}) {
    if (!this.supportsGL()) throw new Error('no-webgl');
    ctx.loading(true);
    const THREE = this.lib || await this.preload();
    if (!ctx.alive) throw new Error('left');
    ctx.loading(false);
    const dpr = window.devicePixelRatio || 1;
    if (!this.renderer) {
      this.renderer = new THREE.WebGLRenderer({ antialias: dpr < 2, powerPreference: 'high-performance', alpha: false });
      this.renderer.domElement.className = 'gl';
    }
    const R = this.renderer;
    const host = ctx.host; host.innerHTML = ''; host.classList.add('is3d');
    host.appendChild(R.domElement);
    const tagLayer = H('div', { class: 'tags' }, host);

    // ---------- 畫質（解析度）----------
    const q = Store.settings.quality;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3;
    const cap = q === 'high' ? Math.min(dpr, 2) : q === 'low' ? Math.min(dpr, 1) * 0.7 : Math.min(dpr, weak ? 1 : 1.5);
    let ratio = cap;
    R.setPixelRatio(ratio);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(opt.sky || '#bfe9ff');
    scene.fog = new THREE.Fog(opt.sky || '#bfe9ff', opt.fogNear || 30, opt.fogFar || 70);
    const camera = new THREE.PerspectiveCamera(opt.fov || 40, 1, 0.5, 200);
    scene.add(new THREE.HemisphereLight('#fffbe8', '#6b8f4e', 1.6));
    const sun = new THREE.DirectionalLight('#fff3d6', 1.8); sun.position.set(8, 14, 6); scene.add(sun);

    // ---------- 鏡頭：拖一拖轉動 ----------
    const orbit = Object.assign({ yaw: 0.6, pitch: 0.55, dist: 22, target: new THREE.Vector3(0, 0, 0), minPitch: 0.25, maxPitch: 1.1, yawRange: null, auto: 0.05, drag: true }, opt.orbit || {});
    if (Array.isArray(orbit.target)) orbit.target = new THREE.Vector3(...orbit.target);
    let tyaw = orbit.yaw, tpitch = orbit.pitch, lastTouch = 0;
    const placeCam = () => {
      orbit.yaw += (tyaw - orbit.yaw) * 0.15; orbit.pitch += (tpitch - orbit.pitch) * 0.15;
      const t = orbit.target, cp = Math.cos(orbit.pitch);
      camera.position.set(t.x + orbit.dist * cp * Math.sin(orbit.yaw), t.y + orbit.dist * Math.sin(orbit.pitch), t.z + orbit.dist * cp * Math.cos(orbit.yaw));
      camera.lookAt(t);
    };
    const resize = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      R.setSize(w, h, false); camera.aspect = w / h;
      // 直式畫面比較窄：鏡頭拉遠一點，整個場景才看得到
      const a = w / h, f0 = opt.fov || 40;
      if (opt.fitWidth && a < 1.25) {
        // 橫向排開的場景（輸送帶、山和海）：直式時保持左右看得到的寬度
        const hh = Math.tan(f0 * Math.PI / 360) * 1.25;
        camera.fov = Math.min(95, 2 * Math.atan(hh / a) * 180 / Math.PI);
      } else camera.fov = f0 * (a < 1 ? Math.min(1.6, 1.15 / a ** 0.6) : 1);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(host); resize();

    // ---------- 點選與拖曳 ----------
    const el = R.domElement; el.style.touchAction = 'none';
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const pickers = []; let down = null;
    const onDown = e => { down = { x: e.clientX, y: e.clientY, yaw: tyaw, pitch: tpitch, t: performance.now(), moved: false }; try { el.setPointerCapture(e.pointerId); } catch (er) { } lastTouch = performance.now(); };
    const onMove = e => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.hypot(dx, dy) > 8) down.moved = true;
      if (down.moved && orbit.drag) {
        tyaw = down.yaw - dx * 0.008; tpitch = clamp(down.pitch + dy * 0.006, orbit.minPitch, orbit.maxPitch);
        if (orbit.yawRange) tyaw = clamp(tyaw, orbit.yawRange[0], orbit.yawRange[1]);
      }
      lastTouch = performance.now();
    };
    const onUp = e => {
      const d = down; down = null; if (!d || d.moved) return;
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      for (const p of pickers) {
        const hits = ray.intersectObjects(p.list.filter(o => o.visible), true);
        if (hits.length) {
          let o = hits[0].object; while (o && !p.list.includes(o)) o = o.parent;
          if (o) { p.cb(o, hits[0].point); return; }
        }
      }
      if (api.onMissTap) api.onMissTap();
    };
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', () => { down = null; });

    // ---------- 小幫手：材質、形狀、emoji 貼圖、文字標籤 ----------
    const mats = {}, geos = [], texs = [];
    const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o))); };
    const mesh = (geo, c, o) => { geos.push(geo); return new THREE.Mesh(geo, typeof c === 'string' ? mat(c, o) : c); };
    const emojiTex = {};
    const emoji = (ch, size = 2) => {
      let tex = emojiTex[ch];
      if (!tex) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128;
        const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '100px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(ch, 64, 70);
        tex = emojiTex[ch] = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; texs.push(tex);
      }
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
      s.scale.set(size, size, 1); return s;
    };
    const shadowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); texs.push(t); return t; })();
    const blob = (r = 1) => { const m = mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m; };
    const tags = [];
    const tag = (obj, html, cls = '', dy = 1.2) => { const d = H('div', { class: 'tag ' + cls, html }, tagLayer); const t = { obj, d, dy }; tags.push(t); return t; };
    const untag = t => { const i = tags.indexOf(t); if (i >= 0) tags.splice(i, 1); t.d.remove(); };
    const v3 = new THREE.Vector3();
    const placeTags = () => {
      const w = host.clientWidth, h = host.clientHeight;
      for (const t of tags) {
        if (!t.obj.visible) { t.d.style.display = 'none'; continue; }
        t.obj.getWorldPosition(v3); v3.y += t.dy; v3.project(camera);
        if (v3.z > 1) { t.d.style.display = 'none'; continue; }
        t.d.style.display = '';
        // 標籤保持在展示框裡，也不跑到上方進度點下面
        const tw = t.d.offsetWidth, th = t.d.offsetHeight;
        const x = clamp((v3.x + 1) / 2 * w, tw / 2 + 6, Math.max(tw / 2 + 6, w - tw / 2 - 6));
        const y = clamp((1 - v3.y) / 2 * h, th + 36, Math.max(th + 36, h - 6));
        t.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
      }
    };

    // ---------- 畫面更新（太慢就自動降解析度） ----------
    const ticks = []; let raf = 0, last = performance.now(), running = true, time = 0;
    let acc = 0, frames = 0, tuneAt = 0, lastFps = 0;
    const frame = now => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
      if (orbit.auto && now - lastTouch > 4000 && !down) tyaw += orbit.auto * dt;
      placeCam();
      for (const f of ticks.slice()) f(dt, time);
      R.render(scene, camera);
      placeTags();
      if (q === 'auto') {
        acc += dt; frames++;
        if (acc > 1.5) {
          const fps = frames / acc; lastFps = fps; acc = 0; frames = 0;
          if (fps < 40 && ratio > 0.6 && now > tuneAt) { ratio = Math.max(0.6, ratio - 0.25); R.setPixelRatio(ratio); resize(); tuneAt = now + 1500; }
          else if (fps > 58 && ratio < cap && now > tuneAt + 6000) { ratio = Math.min(cap, ratio + 0.25); R.setPixelRatio(ratio); resize(); tuneAt = now; }
        }
      }
    };
    raf = requestAnimationFrame(frame);

    const api = {
      THREE, scene, camera, renderer: R, orbit, mat, mesh, emoji, blob, tag, untag,
      tick(f) { ticks.push(f); return () => { const i = ticks.indexOf(f); if (i >= 0) ticks.splice(i, 1); }; },
      pick(list, cb) { pickers.push({ list, cb }); },
      onMissTap: null,
      testTap(o) { const p = pickers.find(p => p.list.includes(o)); if (p) p.cb(o, o.position); },
      stats: () => ({ ratio, fps: lastFps }),
      spin(yaw, pitch) { tyaw = yaw; if (pitch !== undefined) tpitch = pitch; lastTouch = performance.now(); },
      get yaw() { return tyaw; },
      // 小動畫：數值從 0 到 1（跟著這個展品一起停止）
      anim(dur, fn, ease = Ease.inOut) { return ctx.tween(dur, fn, ease); },
    };
    ctx.onLeave(() => {
      running = false; cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', onUp);
      scene.traverse(o => { if (o.isSprite) o.material.dispose(); });
      geos.forEach(g => g.dispose()); Object.values(mats).forEach(m => m.dispose()); texs.forEach(t => t.dispose());
      R.renderLists.dispose(); el.remove(); host.classList.remove('is3d');
    });
    return api;
  },
};

// 每個 3D 展品都先準備引擎；打不開時告訴小朋友換一個
async function with3D(ctx, opt) {
  try { return await Eco3D.mount(ctx, opt); }
  catch (e) {
    ctx.loading(false);
    if (e.message === 'left') return null;
    ctx.host.innerHTML = '<div class="no3d">😢<p>這台裝置現在打不開 3D 畫面。<br>可以先玩其他展品，或換一台平板、電腦試試看！</p></div>';
    ctx.say('這台裝置現在打不開 3D 畫面，先玩其他展品吧！', 'sad');
    return null;
  }
}
// 樹（低多邊形）
function tree3D(E, x, z, s = 1, c = '#3fae4a') {
  const { THREE } = E, g = new THREE.Group();
  const trunk = E.mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 1.2 * s, 6), '#8a5a33'); trunk.position.y = 0.6 * s; g.add(trunk);
  const a = E.mesh(new THREE.ConeGeometry(1.1 * s, 1.8 * s, 7), c); a.position.y = 1.8 * s; g.add(a);
  const b = E.mesh(new THREE.ConeGeometry(0.8 * s, 1.4 * s, 7), c); b.position.y = 2.6 * s; g.add(b);
  g.add(E.blob(1.1 * s)); g.position.set(x, 0, z); E.scene.add(g); return g;
}
function cloud3D(E, s = 1) {
  const { THREE } = E, g = new THREE.Group();
  [[0, 0, 0, 1], [1, -0.2, 0.2, 0.8], [-1, -0.2, 0, 0.75], [0.4, 0.4, -0.3, 0.7]].forEach(([x, y, z, r]) => {
    const m = E.mesh(new THREE.IcosahedronGeometry(r * s, 1), '#ffffff'); m.position.set(x * s, y * s, z * s); g.add(m);
  });
  E.scene.add(g); return g;
}

/* =========================================================
   森林生態：森林生態島（轉一轉，找出躲起來的動物）
   ========================================================= */
defineExhibit({
  id: 'island', zone: 'life', kind: '3d', icon: '🏝️', title: '森林生態島', sub: '轉一轉，找動物', easy: true,
  goal: '小島上躲著 6 種動物。用手指拖一拖轉動小島，找到牠們就點一下！',
  learn: '森林裡有生產者、吃植物的、吃動物的，還有分解者，大家一起生活',
  async start(ctx) {
    ctx.controls([]);
    const E = await with3D(ctx, { sky: '#bfe9ff', orbit: { dist: 21, pitch: 0.6 } });
    if (!E) return;
    const { THREE, scene } = E;
    // 島
    const ground = E.mesh(new THREE.CylinderGeometry(8, 7, 1.4, 18), '#6cc24a'); ground.position.y = -0.7; scene.add(ground);
    const dirt = E.mesh(new THREE.CylinderGeometry(7, 5.5, 2, 18), '#a7744a'); dirt.position.y = -2.3; scene.add(dirt);
    const sea = E.mesh(new THREE.CircleGeometry(40, 32), '#5ab0e8'); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.5; scene.add(sea);
    const pond = E.mesh(new THREE.CircleGeometry(2, 20), '#4aa3df'); pond.rotation.x = -Math.PI / 2; pond.position.set(2.8, 0.03, 2.2); scene.add(pond);
    const lily = E.mesh(new THREE.CircleGeometry(0.5, 10), '#2f9a44'); lily.rotation.x = -Math.PI / 2; lily.position.set(3.2, 0.06, 2.6); scene.add(lily);
    const hill = E.mesh(new THREE.ConeGeometry(2.6, 2.2, 8), '#58b244'); hill.position.set(-3.6, 1.1, -2.6); scene.add(hill);
    const rock = E.mesh(new THREE.DodecahedronGeometry(1, 0), '#9a9a9a'); rock.position.set(-1.4, 0.5, 4.6); rock.scale.set(1.3, 0.8, 1); scene.add(rock);
    const log = E.mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.6, 8), '#8a5a33'); log.rotation.z = Math.PI / 2; log.rotation.y = 0.5; log.position.set(4.2, 0.4, -2.6); scene.add(log);
    [[-1, -1, 1.1], [1.5, -3.8, 1], [-5, 1.5, 0.9], [-2.6, 2.2, 1.2], [4.8, 0.6, 0.85], [0.2, -5.4, 0.8], [-5.5, -1.8, 0.8], [2.6, -1.6, 0.9], [-4, 4, 0.75]]
      .forEach(([x, z, s], i) => tree3D(E, x, z, s, i % 3 ? '#3fae4a' : '#2f9a44'));
    ['🌼', '🌸', '🌼', '🌷'].forEach((f, i) => { const s = E.emoji(f, 0.8); s.position.set(-0.5 + i * 0.7, 0.4, 2.4 + (i % 2) * 0.6); scene.add(s); });
    // 動物（emoji 立牌，躲在不同方向）
    const animals = [
      { e: '🐸', n: '青蛙', p: [3.2, 0.55, 2.6], s: 1.1, say: '找到青蛙！牠住在池塘邊，最愛吃蚊子和小蟲，是吃動物的消費者。' },
      { e: '🐿️', n: '松鼠', p: [-2.6, 3.6, 2.8], s: 1.1, say: '找到松鼠！牠住在樹上，吃果實和種子，是吃植物的消費者。' },
      { e: '🦉', n: '貓頭鷹', p: [1.5, 3.3, -3.4], s: 1.2, say: '找到貓頭鷹！牠晚上出來抓老鼠，是食物鏈上面的獵人。' },
      { e: '🐌', n: '蝸牛', p: [-1.6, 0.6, 5.6], s: 0.9, say: '找到蝸牛！牠躲在石頭旁邊，吃植物的葉子。下雨天最常出來喔。' },
      { e: '🍄', n: '香菇', p: [4.6, 0.95, -2.2], s: 0.9, say: '找到香菇！它長在枯木上，會把木頭分解成土壤的養分，是分解者。' },
      { e: '🦋', n: '蝴蝶', p: [-4.4, 3.2, -2.4], s: 0.9, fly: true, say: '找到蝴蝶！牠喝花蜜，還會幫花傳花粉，讓植物結出果實。' },
    ];
    const sprites = animals.map(a => { const s = E.emoji(a.e, a.s); s.position.set(...a.p); s.userData = a; scene.add(s); return s; });
    let found = 0;
    ctx.dots(animals.length, 0);
    E.tick((dt, t) => {
      sprites.forEach((s, i) => {
        const a = s.userData;
        if (a.fly && !a.got) { s.position.x = a.p[0] + Math.sin(t * 0.8) * 1.2; s.position.y = a.p[1] + Math.sin(t * 2.3) * 0.4; }
        if (!a.got) s.material.rotation = Math.sin(t * 2 + i) * 0.08;
      });
      sea.position.y = -1.5 + Math.sin(t) * 0.05;
    });
    E.pick(sprites, s => {
      const a = s.userData; if (a.got || ctx.done) return;
      a.got = true; found++; Sfx.pop(); ctx.dots(animals.length, found);
      E.tag(s, `${a.e} ${a.n}`, 'got', a.s * 0.6);
      const y0 = s.position.y, sc = a.s;
      E.anim(600, p => { s.position.y = y0 + Math.sin(p * Math.PI) * 1.2; s.scale.setScalar(sc * (1 + Math.sin(p * Math.PI) * 0.5)); });
      const said = ctx.say(a.say, 'happy');
      if (found === animals.length) Promise.all([said, ctx.wait(2500)]).then(() => ctx.wait(600)).then(ok => ok && ctx.win('全部找到了！'));
    });
    ctx.E = E; ctx.auto = async () => { for (const s of sprites) { E.testTap(s); await sleep(400); } };
    E.onMissTap = () => { if (!ctx.done) ctx.toast('那裡沒有動物，轉一轉再找找看！'); };
    ctx.say('小島上躲著 6 種動物。拖一拖轉動小島，找到就點一下！');
    ctx.hint(() => {
      const s = sprites.find(x => !x.userData.got); if (!s) return;
      ctx.misses++;
      E.spin(Math.atan2(s.position.x, s.position.z), 0.6);
      const t = E.tag(s, '👆 在這裡', 'hint', s.userData.s * 0.7); setTimeout(() => E.untag(t), 2500);
      ctx.say(`${s.userData.n}躲在這邊，找找看！`, 'think');
    });
  },
});

/* =========================================================
   水與空氣：水循環小世界（照順序點，讓水轉一圈）
   ========================================================= */
defineExhibit({
  id: 'watercycle', zone: 'water', kind: '3d', icon: '🌧️', title: '水循環小世界', sub: '水的大旅行',
  goal: '水會在大海、天空和陸地之間旅行。照著綠綠說的順序點一點，讓水轉一圈！',
  learn: '水會蒸發、變成雲、下雨、流回大海，一直循環',
  async start(ctx) {
    ctx.controls([]);
    const E = await with3D(ctx, { sky: '#cfeeff', fogFar: 90, fitWidth: true, orbit: { dist: 24, yaw: 0, pitch: 0.38, auto: 0, yawRange: [-0.7, 0.7], minPitch: 0.2, maxPitch: 0.8, target: [0, 2.5, 0] } });
    if (!E) return;
    const { THREE, scene } = E;
    const sea = E.mesh(new THREE.BoxGeometry(10, 1, 9), '#3d9be9'); sea.position.set(-5, -0.5, 0); scene.add(sea);
    const land = E.mesh(new THREE.BoxGeometry(10, 1.2, 9), '#6cc24a'); land.position.set(5, -0.4, 0); scene.add(land);
    const base = E.mesh(new THREE.BoxGeometry(20, 2, 9), '#a7744a'); base.position.set(0, -2, 0); scene.add(base);
    const mtn = E.mesh(new THREE.ConeGeometry(3.4, 6, 7), '#5aa84a'); mtn.position.set(6, 3, -1.2); scene.add(mtn);
    const snow = E.mesh(new THREE.ConeGeometry(1.2, 2, 7), '#ffffff'); snow.position.set(6, 5.1, -1.2); scene.add(snow);
    tree3D(E, 2.6, 2.8, 0.8); tree3D(E, 8.4, 2.6, 0.9); tree3D(E, 3.4, -3, 0.7);
    // 河（從山腳流到海，水量 0~1）
    const river = E.mesh(new THREE.BoxGeometry(7, 0.12, 1.2), '#4aa3df', { transparent: true, opacity: 0.9 }); river.position.set(2.5, 0.22, 1.6); river.scale.x = 0.001; scene.add(river);
    const sun = E.emoji('☀️', 3.4); sun.position.set(-7, 9, -2); scene.add(sun);
    const cloud = cloud3D(E, 1); cloud.position.set(-4, 7.5, 0); cloud.scale.setScalar(0.35);
    const cloudMat = cloud.children[0].material;
    // 水蒸氣小點
    const vap = []; for (let i = 0; i < 14; i++) { const m = E.mesh(new THREE.SphereGeometry(0.14, 6, 4), '#ffffff', { transparent: true, opacity: 0.8 }); m.visible = false; m.userData.o = Math.random(); m.position.set(rand(-8, -2), 0, rand(-3, 3)); scene.add(m); vap.push(m); }
    // 雨滴
    const rain = []; for (let i = 0; i < 26; i++) { const m = E.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 4), '#3d8fe0'); m.visible = false; m.userData.o = Math.random(); scene.add(m); rain.push(m); }
    const steps = [
      { obj: sun, label: '☀️ 點太陽', ask: '第一步：太陽出來曬大海。點一下太陽！', wrong: '先點太陽，讓它曬曬大海！' },
      { obj: cloud, label: '☁️ 點天上的小雲', ask: '水蒸氣飛到天上，遇到冷空氣會變成小水滴。點一下天上的雲！', wrong: '水蒸氣在天上，點點看小雲！' },
      { obj: cloud, label: '☁️ 再點一次雲', ask: '雲越來越大、越來越重。再點一次雲，讓風把它吹到山上！', wrong: '點那朵又大又重的雲！' },
      { obj: mtn, label: '⛰️ 點高山', ask: '雨水落在山上了。點一下高山，看看水流去哪裡！', wrong: '點那座高高的山！' },
    ];
    let step = 0, phase = 'idle', askTag = null;
    const showAsk = i => { const st = steps[i]; askTag = E.tag(st.obj, st.label, 'ask', st.obj === mtn ? 3.5 : st.obj === sun ? -1.6 : 2); };
    showAsk(0);
    const words = H('div', { class: 'cycle-word' }, ctx.host);
    const showWord = w => { words.textContent = w; words.classList.remove('on'); void words.offsetWidth; words.classList.add('on'); };
    ctx.dots(4, 0);
    E.tick((dt, t) => {
      sun.material.rotation = t * 0.2;
      if (phase === 'evap' || phase === 'gather') vap.forEach(m => {
        m.visible = true; m.userData.o = (m.userData.o + dt * 0.35) % 1; const o = m.userData.o;
        if (phase === 'gather') { m.position.lerp(cloud.position, dt * 1.5); } else m.position.y = o * 7;
        m.material.opacity = 0.9 - o * 0.5;
      });
      if (phase === 'rain' || phase === 'flow') rain.forEach(m => {
        m.visible = phase === 'rain'; m.userData.o = (m.userData.o + dt * 1.4) % 1;
        m.position.set(cloud.position.x + (m.userData.o * 97 % 1 - 0.5) * 4, cloud.position.y - 1 - m.userData.o * 4.5, cloud.position.z + (m.userData.o * 31 % 1 - 0.5) * 2.5);
      });
      if (phase === 'flow') { river.scale.x = Math.min(1, river.scale.x + dt * 0.5); river.position.x = 6 - 3.5 * river.scale.x; }
      cloud.position.y += Math.sin(t * 1.2) * 0.003;
    });
    const advance = () => {
      const s = steps[step];
      if (step === 0) {
        phase = 'evap'; Sfx.whoosh(); showWord('蒸發');
        E.anim(900, p => sea.material.color.setRGB(0.24 + p * 0.1, 0.61 - p * 0.02, 0.91 - p * 0.1));
        ctx.say('太陽把海水曬熱，水變成看不見的水蒸氣，往天上飛。這叫做「蒸發」。', 'happy');
      } else if (step === 1) {
        phase = 'gather'; Sfx.pop(); showWord('凝結');
        E.anim(1800, p => cloud.scale.setScalar(0.35 + p * 0.75));
        ctx.say('水蒸氣在天上遇冷，變成好多小水滴，聚在一起就是雲。這叫做「凝結」。', 'happy');
      } else if (step === 2) {
        vap.forEach(m => (m.visible = false));
        Sfx.whoosh(); showWord('降水');
        E.anim(2200, p => { cloud.position.x = -4 + p * 10; cloudMat.color.setRGB(1 - p * 0.35, 1 - p * 0.35, 1 - p * 0.3); }).then(ok => { if (ok) { phase = 'rain'; Sfx.splash(); } });
        ctx.say('風把雲吹到山上，雲裡的水滴太重了，就變成雨落下來。這叫做「降水」。', 'happy');
      } else {
        phase = 'flow'; Sfx.splash(); showWord('匯流');
        ctx.say('雨水沿著山坡流進小河，小河再流回大海。水又回到大海，可以再旅行一次！', 'happy');
        ctx.wait(4200).then(ok => { if (!ok) return; phase = 'idle'; showWord('一直循環！'); return ctx.say('蒸發、凝結、降水、匯流，水就這樣一直循環。所以水很珍貴，我們要保持它乾淨！', 'happy'); })
          .then(() => ctx.wait(800)).then(ok => ok && ctx.win('水完成大旅行了！'));
      }
      step++; ctx.dots(4, step);
      if (step < steps.length) ctx.wait(step === 3 ? 3800 : 2600).then(ok => { if (!ok) return; showAsk(step); ctx.say(steps[step].ask); });
    };
    let busy = false;
    E.pick([sun, cloud, mtn, sea], o => {
      if (ctx.done || busy || step >= steps.length) return;
      // 等上一個動畫和提示出現才能點下一步
      if (!askTag) return;
      if (o === steps[step].obj) { busy = true; E.untag(askTag); askTag = null; advance(); setTimeout(() => (busy = false), 600); }
      else ctx.miss(steps[step].wrong);
    });
    ctx.E = E; ctx.auto = async () => { for (let n = 0; n < steps.length; n++) { await until(() => askTag && step === n); await sleep(200); E.testTap(steps[n].obj); } };
    ctx.say(steps[0].ask);
    ctx.hint(() => { const s = steps[step]; if (!s) return; E.spin(0, 0.38); ctx.say(s.ask, 'think'); });
  },
});

/* =========================================================
   垃圾變黃金：回收分類大挑戰（輸送帶送來垃圾，點正確的回收桶）
   ========================================================= */
defineExhibit({
  id: 'recycle', zone: 'waste', kind: '3d', icon: '🗑️', title: '回收分類大挑戰', sub: '丟進對的回收桶',
  goal: '輸送帶會送來垃圾。看看它是什麼，再點正確的回收桶，把它丟進去！',
  learn: '紙類、塑膠、鐵鋁罐、廚餘分開丟，資源才能再利用',
  async start(ctx) {
    ctx.controls([]);
    const E = await with3D(ctx, { sky: '#ffe9cf', fogFar: 80, fitWidth: true, orbit: { dist: 15.5, yaw: 0, pitch: 0.55, auto: 0, yawRange: [-0.5, 0.5], minPitch: 0.35, maxPitch: 0.9, target: [0, 1.1, 0.3] } });
    if (!E) return;
    const { THREE, scene } = E;
    const floor = E.mesh(new THREE.BoxGeometry(30, 0.4, 16), '#e9d8b8'); floor.position.y = -0.2; scene.add(floor);
    // 輸送帶在前面（靠近小朋友），回收桶在後面
    const belt = E.mesh(new THREE.BoxGeometry(16, 0.5, 2.2), '#4a4f5a'); belt.position.set(0, 0.75, 2.6); scene.add(belt);
    const legs = [-7, -2.5, 2.5, 7].map(x => { const l = E.mesh(new THREE.BoxGeometry(0.4, 0.5, 0.4), '#7a808c'); l.position.set(x, 0.25, 2.6); scene.add(l); return l; });
    const stripes = []; for (let i = 0; i < 12; i++) { const s = E.mesh(new THREE.BoxGeometry(0.2, 0.52, 2.22), '#5d6370'); s.position.set(-8 + i * 1.4, 0.75, 2.6); scene.add(s); stripes.push(s); }
    const bins = [
      { k: 'paper', n: '紙類', e: '📄', c: '#2f7fe0', x: -5.1 },
      { k: 'plastic', n: '塑膠', e: '🧴', c: '#f2c230', x: -1.7 },
      { k: 'metal', n: '鐵鋁罐', e: '🥫', c: '#e05a4a', x: 1.7 },
      { k: 'food', n: '廚餘', e: '🍌', c: '#3fae4a', x: 5.1 },
    ].map(b => {
      const g = new THREE.Group();
      const body = E.mesh(new THREE.CylinderGeometry(1.25, 1.05, 2.6, 12, 1, true), b.c, { side: THREE.DoubleSide }); body.position.y = 1.3; g.add(body);
      const bottom = E.mesh(new THREE.CircleGeometry(1.05, 12), b.c); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.05; g.add(bottom);
      const rim = E.mesh(new THREE.TorusGeometry(1.25, 0.12, 6, 16), '#ffffff'); rim.rotation.x = Math.PI / 2; rim.position.y = 2.6; g.add(rim);
      const ic = E.emoji(b.e, 1.3); ic.position.set(0, 1.4, 1.3); g.add(ic);
      g.add(E.blob(1.5)); g.position.set(b.x, 0, -2); scene.add(g);
      g.userData = b; E.tag(g, `<b style="background:${b.c}">${b.n}</b>`, 'bin', 3.2);
      return g;
    });
    const items = shuffle([
      ['📰', '舊報紙', 'paper', '報紙是紙類，回收後可以做成新的紙。'],
      ['📦', '紙箱', 'paper', '紙箱要壓扁，放進紙類回收。'],
      ['🧴', '寶特瓶', 'plastic', '寶特瓶要倒乾淨、壓扁，放進塑膠回收。'],
      ['🛍️', '乾淨的塑膠袋', 'plastic', '乾淨的塑膠袋可以放進塑膠回收。'],
      ['🥫', '罐頭', 'metal', '罐頭沖一沖，放進鐵鋁罐回收，可以熔掉做成新的金屬。'],
      ['🍌', '香蕉皮', 'food', '香蕉皮是廚餘，可以做成堆肥，讓植物長大。'],
      ['🍎', '蘋果核', 'food', '果皮果核是廚餘，可以變成肥料。'],
      ['🥬', '菜葉', 'food', '菜葉是廚餘，不要和一般垃圾混在一起喔。'],
    ]).slice(0, 6);
    let idx = 0, cur = null, moving = false, curTag = null;
    ctx.dots(items.length, 0);
    const nextItem = () => {
      const it = items[idx];
      cur = E.emoji(it[0], 1.8); cur.position.set(-9, 1.9, 2.6); cur.userData = it; scene.add(cur);
      moving = true; const sp = cur;
      E.anim(1600, p => { sp.position.x = -9 + p * 9; }, Ease.out).then(ok => {
        if (!ok) return; moving = false;
        curTag = E.tag(sp, it[1], 'item', -1.3);
        ctx.say(`這是${it[1]}。要丟進哪一個回收桶？`);
      });
    };
    E.tick((dt, t) => {
      if (moving) stripes.forEach(s => { s.position.x += dt * 5.6; if (s.position.x > 8) s.position.x -= 16.8; });
      if (cur && !moving) cur.material.rotation = Math.sin(t * 3) * 0.1;
    });
    E.pick(bins, g => {
      if (ctx.done || !cur || moving) return;
      const b = g.userData, it = cur.userData;
      if (b.k === it[2]) {
        moving = true; Sfx.whoosh();
        if (curTag) { E.untag(curTag); curTag = null; }
        const sp = cur, x0 = sp.position.x, z0 = sp.position.z;
        E.anim(800, p => { sp.position.set(lerp(x0, b.x, p), 1.9 + Math.sin(p * Math.PI) * 3.4 + p * 0.4, lerp(z0, -2, p)); sp.scale.setScalar(1.8 * (1 - p * 0.5)); }, Ease.linear).then(ok => {
          if (!ok) return; sp.visible = false; Sfx.correct();
          E.anim(300, p => g.scale.set(1 + Math.sin(p * Math.PI) * 0.12, 1 - Math.sin(p * Math.PI) * 0.1, 1 + Math.sin(p * Math.PI) * 0.12));
          ctx.say(it[3], 'happy');
          idx++; ctx.dots(items.length, idx);
          return ctx.wait(2600);
        }).then(ok => { if (!ok) return; if (idx < items.length) nextItem(); else ctx.win('分類全部正確！'); });
      } else {
        E.anim(400, p => { g.rotation.z = Math.sin(p * Math.PI * 4) * 0.12; });
        ctx.miss(`${it[1]}不是${b.n}喔，再想想看！`);
      }
    });
    ctx.E = E; ctx.auto = async () => { for (let n = 0; n < items.length; n++) { await until(() => idx === n && cur && !moving); await sleep(200); E.testTap(bins.find(g => g.userData.k === cur.userData[2])); } };
    ctx.say('回收工廠開工了！看看輸送帶送來什麼。');
    ctx.wait(1200).then(ok => ok && nextItem());
    ctx.hint(() => { if (!cur || moving) return; const b = bins.find(g => g.userData.k === cur.userData[2]); const t = E.tag(b, '👇', 'hint', 4.2); setTimeout(() => E.untag(t), 2400); ctx.say(`${cur.userData[1]}要丟進${b.userData.n}。`, 'think'); });
  },
});

/* =========================================================
   守護地球：綠能小鎮（選對的建設，讓灰灰的天空變藍）
   ========================================================= */
defineExhibit({
  id: 'greentown', zone: 'earth', kind: '3d', icon: '🏙️', title: '綠能小鎮', sub: '讓天空變藍',
  goal: '小鎮的空氣灰灰的。點發亮的空地，選一個對地球好的建設，讓天空變藍！',
  learn: '太陽能、風力、多種樹和騎腳踏車，可以讓空氣變乾淨',
  async start(ctx) {
    ctx.controls([]);
    const E = await with3D(ctx, { sky: '#9aa3a8', fogNear: 18, fogFar: 55, orbit: { dist: 23, pitch: 0.62, auto: 0.04 } });
    if (!E) return;
    const { THREE, scene } = E;
    const skyDirty = new THREE.Color('#9aa3a8'), skyClean = new THREE.Color('#8fd3ff');
    const ground = E.mesh(new THREE.CylinderGeometry(10, 10, 0.8, 24), '#7cc35a'); ground.position.y = -0.4; scene.add(ground);
    const road = E.mesh(new THREE.TorusGeometry(6.4, 0.6, 3, 40), '#6a6f78'); road.rotation.x = Math.PI / 2; road.scale.z = 0.05; road.position.y = 0.02; scene.add(road);
    const house = (x, z, c, r = 0) => {
      const g = new THREE.Group();
      const b = E.mesh(new THREE.BoxGeometry(1.8, 1.4, 1.6), c); b.position.y = 0.7; g.add(b);
      const roof = E.mesh(new THREE.ConeGeometry(1.5, 1, 4), '#c9573f'); roof.position.y = 1.9; roof.rotation.y = Math.PI / 4; g.add(roof);
      g.add(E.blob(1.3)); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g); return g;
    };
    house(-2.6, -1.6, '#fff3d6', 0.3); house(2.4, 2.6, '#ffe1e1', -0.4); house(-1.2, 3.0, '#e3f1ff', 0.1);
    // 工廠
    const fac = new THREE.Group();
    const fb = E.mesh(new THREE.BoxGeometry(3, 2, 2.2), '#b9b2a8'); fb.position.y = 1; fac.add(fb);
    const chim = E.mesh(new THREE.CylinderGeometry(0.35, 0.45, 3, 8), '#8a7f74'); chim.position.set(0.9, 2.5, 0); fac.add(chim);
    fac.position.set(2.8, 0, -2.6); scene.add(fac);
    // 汽車沿著馬路跑
    const cars = ['🚗', '🚙', '🚕'].map((e, i) => { const s = E.emoji(e, 1.3); s.position.y = 0.7; s.userData.a = i * 2.1; scene.add(s); return s; });
    // 煙霧
    const smokeTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(90,90,90,.9)'); gr.addColorStop(1, 'rgba(90,90,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
    ctx.onLeave(() => smokeTex.dispose());
    const smoke = []; for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false })); s.userData.o = i / 18; scene.add(s); smoke.push(s); }
    let dirt = 1; // 1 = 很髒，0 = 乾淨
    const meter = H('div', { class: 'air-meter', html: '<span>空氣乾淨度</span><b><i></i></b>' }, ctx.host);
    const spots = [
      { p: [-2.6, 2.7, -1.6], q: '屋頂上可以裝什麼來發電？', ok: ['☀️', '太陽能板', '太陽能板用陽光發電，不會冒黑煙！'], no: ['🔥', '燒煤的發電機', '燒煤會冒出很多黑煙，讓空氣變髒。'], build: 'solar' },
      { p: [-6.5, 0.4, -3.4], q: '山坡上風很大，要蓋什麼？', ok: ['🌬️', '風力發電機', '風車轉呀轉，用風就能發電！'], no: ['🛢️', '燒油的發電廠', '燒油會排出廢氣和二氧化碳。'], build: 'wind' },
      { p: [5.4, 0.4, 3.6], q: '這塊空地要做什麼？', ok: ['🌳', '種一片樹林', '樹會吸二氧化碳、吐出氧氣，還能遮陽！'], no: ['🅿️', '蓋大停車場', '停車場會吸引更多汽車，空氣更髒。'], build: 'trees' },
      { p: [0, 0.4, 6.4], q: '大家要怎麼出門？', ok: ['🚲', '腳踏車道和公車', '騎腳踏車、坐公車，路上的廢氣就少了！'], no: ['🚗', '每個人都開車', '每個人都開車，廢氣會越來越多。'], build: 'bike' },
    ];
    const rings = spots.map(s => {
      const g = new THREE.Group();
      const ring = E.mesh(new THREE.TorusGeometry(0.9, 0.14, 6, 20), '#ffd23f', { emissive: '#ffb400', emissiveIntensity: 0.6 }); ring.rotation.x = Math.PI / 2; g.add(ring);
      const hit = E.mesh(new THREE.CylinderGeometry(1, 1, 1.6, 8), '#ffffff', { transparent: true, opacity: 0 }); hit.position.y = 0.8; g.add(hit);
      g.position.set(...s.p); g.userData = s; scene.add(g);
      s.tag = E.tag(g, '❓', 'q', 1.6);
      return g;
    });
    let built = 0, open = null, blades = null;
    const buildIt = s => {
      const { THREE: T } = E, g = new T.Group(); g.position.set(...s.p); scene.add(g);
      if (s.build === 'solar') { for (let i = 0; i < 2; i++) { const p = E.mesh(new T.BoxGeometry(0.7, 0.06, 0.9), '#2b5fb8'); p.position.set(-0.4 + i * 0.8, 0.1, 0); p.rotation.x = -0.4; g.add(p); } g.position.y -= 0.2; }
      if (s.build === 'wind') { const m = E.mesh(new T.CylinderGeometry(0.12, 0.2, 4.2, 6), '#ffffff'); m.position.y = 2.1; g.add(m); blades = new T.Group(); blades.position.set(0, 4.2, 0.25); for (let i = 0; i < 3; i++) { const b = E.mesh(new T.BoxGeometry(0.22, 1.9, 0.06), '#ffffff'); b.position.y = 0.95; const piv = new T.Group(); piv.rotation.z = i * Math.PI * 2 / 3; piv.add(b); blades.add(piv); } g.add(blades); }
      if (s.build === 'trees') { [[0, 0], [1.2, 0.6], [-1, 0.8], [0.4, -1.1]].forEach(([x, z]) => { const t = tree3D(E, 0, 0, 0.7, '#2f9a44'); scene.remove(t); t.position.set(x, 0, z); g.add(t); }); }
      if (s.build === 'bike') { cars.forEach((c, i) => { const n = E.emoji(['🚲', '🚌', '🚲'][i], 1.3); n.position.copy(c.position); n.userData.a = c.userData.a; scene.add(n); scene.remove(c); cars[i] = n; }); }
      g.scale.setScalar(0.01); E.anim(700, p => g.scale.setScalar(Math.max(0.01, p)), Ease.back);
    };
    const choose = (s, good) => {
      if (!good) { ctx.miss(s.no[2] + '換一個對地球好的！'); return; }
      Sfx.success(); ctx.controls([]);
      const ring = rings.find(r => r.userData === s); ring.visible = false; E.untag(s.tag);
      buildIt(s); built++; open = null;
      const from = dirt, to = 1 - built / spots.length;
      E.anim(1500, p => { dirt = lerp(from, to, p); });
      ctx.dots(spots.length, built);
      if (built < spots.length) ctx.say(s.ok[2] + '天空變藍一點了！再找下一個發亮的空地。', 'happy');
      else Promise.all([ctx.say(s.ok[2] + '工廠也改用綠色電力了，天空變得好藍！', 'happy'), ctx.wait(2500)]).then(() => ctx.wait(600)).then(ok => ok && ctx.win('小鎮變乾淨了！'));
    };
    E.pick(rings, g => {
      if (ctx.done) return;
      const s = g.userData; open = s; Sfx.pick();
      E.spin(Math.atan2(s.p[0], s.p[2]));
      const opts = shuffle([[s.ok, true], [s.no, false]]);
      ctx.controls(opts.map(([o, good], k) => ({ id: 'o' + k, ico: o[0], label: o[1], cls: 'choice', fn: () => choose(s, good) })));
      ctx.say(s.q + '從下面選一個！', 'think');
    });
    E.tick((dt, t) => {
      cars.forEach(c => { c.userData.a += dt * 0.5; c.position.x = Math.cos(c.userData.a) * 6.4; c.position.z = Math.sin(c.userData.a) * 6.4; });
      smoke.forEach((s, i) => {
        s.userData.o = (s.userData.o + dt * 0.12) % 1; const o = s.userData.o;
        const fromCar = i % 3 === 0 && cars[i % 3];
        if (fromCar && built < spots.length) { s.position.set(cars[i % 3].position.x, 0.8 + o * 2, cars[i % 3].position.z); }
        else s.position.set(3.7 + Math.sin(o * 5 + i) * o * 1.2, 4 + o * 6, -2.6 + Math.cos(i) * o);
        const sz = 1 + o * 3; s.scale.set(sz, sz, 1);
        s.material.opacity = (1 - o) * 0.75 * dirt;
      });
      rings.forEach((r, i) => { r.children[0].position.y = 0.15 + Math.sin(t * 3 + i) * 0.12; });
      if (blades) blades.rotation.z -= dt * 3;
      E.scene.background.copy(skyDirty).lerp(skyClean, 1 - dirt); E.scene.fog.color.copy(E.scene.background);
      E.scene.fog.near = 18 + (1 - dirt) * 30; E.scene.fog.far = 55 + (1 - dirt) * 40;
      meter.querySelector('i').style.width = (1 - dirt) * 100 + '%';
    });
    ctx.E = E; ctx.auto = async () => { for (const r of rings) { await sleep(300); E.testTap(r); await sleep(200); const k = Object.keys(ctx.btns).find(id => ctx.btns[id].textContent.includes(r.userData.ok[1])); ctx.btns[k].click(); await sleep(1700); } };
    ctx.dots(spots.length, 0);
    ctx.say('小鎮的天空灰灰的，好多黑煙。點一下發亮的空地，蓋一個對地球好的建設！');
    ctx.hint(() => {
      if (open) { const k = Object.keys(ctx.btns).find(id => ctx.btns[id].textContent.includes(open.ok[1])); ctx.pointEl(ctx.btns[k]); ctx.say('哪一個不會冒黑煙？', 'think'); return; }
      const r = rings.find(x => x.visible); if (!r) return; E.spin(Math.atan2(r.position.x, r.position.z)); ctx.say('看！這裡有一塊發亮的空地，點它！', 'think');
    });
  },
});
