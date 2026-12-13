/* 食農教育館 — 3D 小舞台
 * 為了讓普通平板、筆電也順：
 *  - 整個館只建立一個 WebGL 畫布，換展品時重複使用（不會一直建新的 GPU 環境）
 *  - 不用即時陰影，改用貼在地上的柔和圓影；材質用卡通著色，三角面很少
 *  - 解析度依裝置表現自動調整：連續卡頓就降低，順了再慢慢升回去
 *  - 分頁切走或離開展品就停止繪製
 */
import * as THREE from '../vendor/three.module.min.js';
export { THREE };

let renderer = null;
let current = null;          // 目前使用畫布的 world
const MAX_PR = Math.min(window.devicePixelRatio || 1, 1.5);

function quality() {
  try { return (JSON.parse(localStorage.getItem('farm-hall-v1')) || {}).settings?.quality || 'auto'; } catch (e) { return 'auto'; }
}

function getRenderer() {
  if (renderer) return renderer;
  const canvas = document.createElement('canvas');
  canvas.className = 'gl';
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 2 || quality() === 'low';
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowEnd && MAX_PR < 1.4, alpha: false, powerPreference: 'default', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = false;
  renderer.__pr = lowEnd ? 1 : MAX_PR;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); }, false);
  return renderer;
}

export function supported() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

/* 卡通著色的三階明暗 */
let toonRamp = null;
function ramp() {
  if (toonRamp) return toonRamp;
  const d = new Uint8Array([110, 190, 255]);
  toonRamp = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter; toonRamp.needsUpdate = true;
  return toonRamp;
}
let shadowTex = null;
function blobTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(40,30,10,0.55)'); gr.addColorStop(1, 'rgba(40,30,10,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}

export function makeWorld(host, opts = {}) {
  const r = getRenderer();
  if (current && current !== null) current.dispose();
  const canvas = r.domElement;
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(opts.bg || '#bfe8ff');
  if (opts.fog !== false) scene.fog = new THREE.Fog(opts.fogColor || opts.bg || '#bfe8ff', opts.fogNear || 18, opts.fogFar || 42);
  const camera = new THREE.PerspectiveCamera(opts.fov || 40, 1.6, 0.1, 120);
  const hemi = new THREE.HemisphereLight('#fffbe8', '#7aa05a', 1.7); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4d6', 1.6); sun.position.set(5, 10, 6); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);

  const target = new THREE.Vector3(...(opts.target || [0, 0.6, 0]));
  const orbit = { yaw: opts.yaw ?? 0.5, pitch: opts.pitch ?? 0.55, dist: opts.dist ?? 9, minPitch: 0.18, maxPitch: 1.15, yawMin: opts.yawMin ?? -Infinity, yawMax: opts.yawMax ?? Infinity, auto: opts.autoSpin ?? 0, enabled: opts.orbit !== false };
  function placeCamera() {
    const cp = Math.cos(orbit.pitch);
    camera.position.set(target.x + Math.sin(orbit.yaw) * cp * orbit.dist, target.y + Math.sin(orbit.pitch) * orbit.dist, target.z + Math.cos(orbit.yaw) * cp * orbit.dist);
    camera.lookAt(target);
  }
  placeCamera();

  const mats = new Map();
  const toon = (color, extra = {}) => {
    const key = color + JSON.stringify(extra);
    if (!mats.has(key)) mats.set(key, new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: ramp() }, extra)));
    return mats.get(key);
  };
  const basic = (color, extra = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, extra));
  function blob(radius = 0.6, parent = root) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.renderOrder = -1; parent.add(m); return m;
  }

  /* 尺寸：畫布跟著容器（容器可能被整體縮放，所以用實際顯示大小） */
  let W = 1, H = 1;
  function resize() {
    const b = host.getBoundingClientRect();
    const w = Math.max(1, b.width), h = Math.max(1, b.height);
    const pr = r.__pr;
    W = w; H = h;
    r.setPixelRatio(1);
    r.setSize(Math.round(w * pr), Math.round(h * pr), false);
    canvas.style.width = '100%'; canvas.style.height = '100%';
    camera.aspect = w / h;
    // 直式畫面視野變窄時把鏡頭拉遠一點，主角不會被切掉
    camera.fov = (opts.fov || 40) * (w / h < 1.2 ? 1.25 : 1);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  /* 點擊與拖曳轉動視角 */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const tapHandlers = [];
  function pick(clientX, clientY, objects, recursive = true) {
    const b = canvas.getBoundingClientRect();
    ndc.set(((clientX - b.left) / b.width) * 2 - 1, -((clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(objects || root.children, recursive);
  }
  let drag = null;
  const down = e => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    try { canvas.setPointerCapture(e.pointerId); } catch (er) { }
  };
  const move = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true;
    if (drag.moved && orbit.enabled) {
      orbit.yaw = Math.max(orbit.yawMin, Math.min(orbit.yawMax, orbit.yaw - dx * 0.008));
      orbit.pitch = Math.max(orbit.minPitch, Math.min(orbit.maxPitch, orbit.pitch + dy * 0.006));
      orbit.auto = 0; placeCamera();
    }
  };
  const up = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const wasTap = !drag.moved; drag = null;
    if (wasTap) for (const h of tapHandlers) h(e);
  };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { drag = null; });

  /* 繪製迴圈 + 自動畫質 */
  const frameFns = [];
  let raf = 0, last = performance.now(), t = 0, alive = true, slow = 0, fast = 0, acc = 0, n = 0;
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (orbit.auto && !drag) { orbit.yaw += orbit.auto * dt; placeCamera(); }
    for (const f of frameFns) f(dt, t);
    r.render(scene, camera);
    if (quality() === 'auto') {
      acc += dt; n++;
      if (n >= 45) {
        const avg = acc / n; acc = 0; n = 0;
        if (avg > 0.028) { slow++; fast = 0; } else if (avg < 0.019) { fast++; slow = 0; } else { slow = fast = 0; }
        if (slow >= 2 && r.__pr > 0.75) { r.__pr = Math.max(0.75, r.__pr - 0.25); slow = 0; resize(); }
        if (fast >= 6 && r.__pr < MAX_PR) { r.__pr = Math.min(MAX_PR, r.__pr + 0.25); fast = 0; resize(); }
      }
    }
  }
  raf = requestAnimationFrame(frame);

  const world = {
    THREE, scene, camera, root, target, orbit, toon, basic, blob, pick,
    get size() { return { w: W, h: H }; },
    onFrame(fn) { frameFns.push(fn); return () => { const i = frameFns.indexOf(fn); if (i >= 0) frameFns.splice(i, 1); }; },
    onTap(fn) { tapHandlers.push(fn); },
    look() { placeCamera(); },
    // 平滑移動鏡頭
    moveCam(to, dur = 1.2) {
      const from = { yaw: orbit.yaw, pitch: orbit.pitch, dist: orbit.dist, x: target.x, y: target.y, z: target.z };
      let k = 0;
      return new Promise(res => {
        const off = world.onFrame(dt => {
          k = Math.min(1, k + dt / dur); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          for (const key of ['yaw', 'pitch', 'dist']) if (to[key] !== undefined) orbit[key] = from[key] + (to[key] - from[key]) * e;
          if (to.target) { target.set(from.x + (to.target[0] - from.x) * e, from.y + (to.target[1] - from.y) * e, from.z + (to.target[2] - from.z) * e); }
          placeCamera();
          if (k >= 1) { off(); res(); }
        });
      });
    },
    tween(dur, fn) {
      let k = 0;
      return new Promise(res => {
        const off = world.onFrame(dt => {
          k = Math.min(1, k + dt / dur); fn(k);
          if (k >= 1) { off(); res(); }
        });
      });
    },
    dispose() {
      if (!alive) return;
      alive = false; cancelAnimationFrame(raf); ro.disconnect();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up);
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map && m.map !== shadowTex) m.map.dispose(); m.dispose(); });
      });
      mats.forEach(m => m.dispose());
      r.renderLists.dispose();
      if (canvas.parentNode === host) host.removeChild(canvas);
      if (current === world) current = null;
    },
  };
  current = world;
  return world;
}

/* ---------- 常用的小模型（低面數） ---------- */
export function lowSphere(r = 1, detail = 1) { return new THREE.IcosahedronGeometry(r, detail); }
export function cyl(rt, rb, h, seg = 10) { return new THREE.CylinderGeometry(rt, rb, h, seg); }
