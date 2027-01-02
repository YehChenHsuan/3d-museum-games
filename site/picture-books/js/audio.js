/* 互動繪本館 — 聲音：旁白用裝置內建的中文語音，音效和音樂用程式合成 */
(function () {
'use strict';
const HB = window.HB, AU = HB.AU = { ctx: null, set: { voice: true, music: true, sfx: true } };
let master, mus, rev, musOn = null;
AU.unlock = () => {
  if (!AU.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { AU.ctx = new AC(); } catch (e) { return; }
    const c = AU.ctx; master = c.createGain(); master.gain.value = .85;
    const comp = c.createDynamicsCompressor(); master.connect(comp); comp.connect(c.destination);
    mus = c.createGain(); mus.gain.value = 0; mus.connect(master);
    rev = c.createConvolver(); const n = c.sampleRate * 1.6, b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    rev.buffer = b; const rg = c.createGain(); rg.gain.value = .22; rev.connect(rg); rg.connect(master);
  }
  if (AU.ctx.state !== 'running') AU.ctx.resume && AU.ctx.resume().catch(() => {});
};
const tone = (f, dur, o = {}) => {
  const c = AU.ctx; if (!c) return; const t = c.currentTime + (o.at || 0), os = c.createOscillator(), g = c.createGain();
  os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur * (o.toT || 1));
  if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = f * .03; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur); }
  const v = o.v || .2; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  let out = g; if (o.lp) { const q = c.createBiquadFilter(); q.type = o.ft || 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lpTo) q.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur); q.Q.value = o.q || 1; g.connect(q); out = q; }
  os.connect(g); out.connect(o.bus || master); if (o.rev !== 0) out.connect(rev); os.start(t); os.stop(t + dur + .05);
};
const noise = (dur, o = {}) => {
  const c = AU.ctx; if (!c) return; const t = c.currentTime + (o.at || 0), n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = o.ft || 'bandpass'; q.frequency.setValueAtTime(o.f || 1000, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + dur); q.Q.value = o.q || 1;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v || .2, t + (o.a || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(q); q.connect(g); g.connect(master); if (o.rev) g.connect(rev); s.start(t);
};
const N = m => 440 * Math.pow(2, (m - 69) / 12);
const bellT = (m, at = 0, v = .16, d = .9) => { tone(N(m), d, { at, v }); tone(N(m) * 2.01, d * .5, { at, v: v * .35 }); tone(N(m) * 3.9, d * .2, { at, v: v * .14 }); };
const FX = {
  tap: () => tone(620, .12, { to: 880, v: .16 }), pop: () => { tone(300, .11, { to: 1100, v: .26 }); }, boing: () => { tone(170, .45, { to: 420, type: 'triangle', v: .28, vib: 18 }); },
  ding: () => bellT(84), good: () => [76, 79, 84].forEach((m, i) => bellT(m, i * .09)), win: () => [72, 76, 79, 84, 88, 91].forEach((m, i) => bellT(m, i * .1, .17, 1.2)),
  sparkle: () => [91, 98, 95, 103].forEach((m, i) => bellT(m, i * .07, .07, .5)), steam: () => noise(.9, { f: 2600, to: 900, v: .2, a: .05, q: .5 }), dig: () => [0, .18].forEach(t => noise(.13, { at: t, f: 500, to: 260, v: .3, q: .7 })),
  cow: () => tone(150, .95, { type: 'sawtooth', to: 118, v: .24, lp: 620, vib: 5 }), elephant: () => tone(420, .8, { type: 'sawtooth', to: 700, v: .13, lp: 1800, vib: 26 }),
  oops: () => { tone(330, .18, { to: 260, type: 'triangle', v: .2 }); tone(247, .28, { at: .17, to: 190, type: 'triangle', v: .2 }); },
  whoosh: () => noise(.45, { f: 400, to: 2400, v: .22, a: .15 }), swish: () => noise(.22, { f: 1800, to: 700, v: .16, a: .04 }), splash: () => { noise(.6, { f: 1400, to: 300, v: .35, q: .6 }); [0, .08, .15].forEach(t => tone(500 + Math.random() * 500, .09, { at: t, to: 1300, v: .1 })); },
  drop: () => tone(900, .13, { to: 1700, v: .2 }), bubble: () => tone(260 + Math.random() * 260, .16, { to: 900 + Math.random() * 500, v: .2 }), step: () => noise(.07, { f: 320, v: .3, q: .8 }), snow: () => noise(.12, { f: 2600, v: .1, q: .7 }),
  bell: () => { bellT(79, 0, .22, 1.6); bellT(86, .02, .1, 1.2); }, magic: () => [79, 83, 86, 91, 95, 98].forEach((m, i) => bellT(m, i * .055, .1, .7)), alarm: () => { for (let i = 0; i < 8; i++) tone(i % 2 ? 1480 : 1180, .07, { at: i * .08, type: 'triangle', v: .16 }); },
  meow: () => { tone(520, .5, { type: 'sawtooth', to: 380, v: .16, lp: 900, lpTo: 2000, ft: 'bandpass', q: 2.4, a: .08 }); tone(700, .3, { type: 'triangle', to: 860, v: .07, a: .05 }); }, squeak: () => { tone(1500, .1, { to: 2300, v: .12 }); tone(1700, .12, { at: .12, to: 2500, v: .12 }); },
  bark: () => [0, .2].forEach(t => tone(260, .13, { at: t, type: 'sawtooth', to: 150, v: .3, lp: 1100 })), growl: () => tone(110, .5, { type: 'sawtooth', to: 80, v: .26, lp: 500, vib: 22 }), croak: () => [0, .16].forEach(t => tone(150, .13, { at: t, type: 'sawtooth', to: 230, v: .24, lp: 800, vib: 40 })), hoot: () => [0, .32].forEach((t, i) => tone(i ? 330 : 380, .28, { at: t, to: 320, v: .24, a: .05 })),
  tweet: () => [0, .1, .2].forEach(t => tone(2200 + Math.random() * 600, .08, { at: t, to: 3000, v: .09 })), quack: () => [0, .19].forEach(t => tone(420, .14, { at: t, type: 'sawtooth', to: 330, v: .2, lp: 1300, ft: 'bandpass', q: 3 })), baa: () => tone(330, .6, { type: 'sawtooth', to: 290, v: .17, lp: 1100, vib: 13, ft: 'bandpass', q: 1.5 }), toot: () => { tone(300, .5, { type: 'sawtooth', to: 480, v: .18, lp: 1500, a: .05 }); },
  yawn: () => tone(300, 1, { type: 'triangle', to: 170, v: .18, a: .3 }), snore: () => { noise(.7, { f: 240, to: 160, v: .3, a: .3, q: 3 }); }, eat: () => [0, .16, .32].forEach(t => noise(.08, { at: t, f: 1500, v: .24 })), giggle: () => [0, .1, .2, .3].forEach((t, i) => tone(720 + (i % 2) * 130, .08, { at: t, to: 980, v: .12, type: 'triangle' })),
  knock: () => [0, .18, .36].forEach(t => tone(200, .08, { at: t, to: 110, v: .4, type: 'triangle' })), door: () => { noise(.35, { f: 300, to: 700, v: .1, q: 6 }); tone(130, .15, { at: .33, to: 70, v: .3 }); }, train: () => { [349, 440, 523].forEach(f => tone(f, .55, { type: 'sawtooth', v: .07, lp: 1400, a: .04 })); [349, 440, 523].forEach(f => tone(f, .8, { at: .62, type: 'sawtooth', v: .07, lp: 1400, a: .04 })); }, chug: () => noise(.13, { f: 700, v: .2, q: .8 }), horn: () => [0, .22].forEach(t => tone(392, .16, { at: t, type: 'square', v: .09, lp: 1200 })),
  thunder: () => { noise(1.3, { f: 160, to: 60, v: .55, ft: 'lowpass', a: .05 }); }, rain: () => noise(1.6, { f: 3000, v: .07, a: .4, q: .5 }), wind: () => noise(1.8, { f: 350, to: 750, v: .2, a: .8, q: 2 }), zip: () => tone(300, .25, { type: 'sawtooth', to: 1600, v: .07, lp: 2500 }), buzz: () => [0, .28, .56].forEach((t, i) => tone([190, 215, 180][i], .3, { type: 'sawtooth', to: [215, 180, 205][i], v: .05, lp: 900, at: t })), click: () => tone(1400, .03, { type: 'square', v: .06 }), robot: () => [0, .1, .2].forEach((t, i) => tone([660, 880, 740][i], .08, { at: t, type: 'square', v: .06, lp: 2400 })), beep: () => tone(988, .1, { type: 'square', v: .06, lp: 2600 }),
  oink: () => [0, .22].forEach(t => tone(170, .17, { at: t, type: 'sawtooth', to: 250, v: .2, lp: 900, vib: 34 })), rooster: () => { [[0, 620, 700, .16], [.18, 760, 800, .16], [.36, 900, 940, .3], [.7, 1000, 560, .75]].forEach(q => tone(q[1], q[3], { at: q[0], type: 'sawtooth', to: q[2], v: .13, lp: 2400, vib: 9 })); },
  drum: () => { tone(150, .28, { to: 55, v: .5 }); noise(.06, { f: 900, v: .14 }); }, clap: () => [0, .012, .026].forEach(t => noise(.1, { at: t, f: 1500, v: .22 })), rumble: () => noise(1.1, { f: 90, v: .55, ft: 'lowpass', a: .2 }), blow: () => noise(.9, { f: 900, to: 1300, v: .16, a: .25, q: .7 }), pluck: m => bellT(m || 76, 0, .22, 1), note: m => { tone(N(m || 72), .5, { type: 'triangle', v: .22 }); tone(N((m || 72) + 12), .3, { v: .07 }); }, balloon: () => tone(180, .5, { to: 320, v: .14, type: 'triangle', a: .1 }), firework: () => { tone(400, .5, { to: 1700, v: .07 }); noise(.8, { at: .5, f: 1800, to: 400, v: .24 }); [84, 88, 91].forEach((m, i) => bellT(m, .52 + i * .05, .08)); }, heart: () => [0, .2].forEach(t => tone(80, .14, { at: t, to: 50, v: .5 })), page: () => noise(.32, { f: 2600, to: 900, v: .16, a: .1, q: .6 })
};
AU.fx = (n, x) => { if (!AU.set.sfx || !AU.ctx || HB.fast) return; try { (FX[n] || FX.tap)(x); } catch (e) { /* 沒有聲音也能玩 */ } };
AU.names = Object.keys(FX);
/* 背景音樂：音樂盒，每本書有自己的調和速度 */
AU.music = o => {
  AU.stopMusic(); if (!o || !AU.ctx || HB.fast) return; const c = AU.ctx, st = musOn = { on: true };
  const prog = o.prog || [0, 5, 3, 4], sc = o.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], key = o.key || 60, beat = 60 / (o.bpm || 84), sp = o.three ? 3 : 4; let sd = o.seed || 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const deg = d => key + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7]; const mot = [0, 1].map(() => prog.map(() => Array.from({ length: sp }, (_, i) => i === 0 || rnd() < .55 ? [0, 2, 4, 7][Math.floor(rnd() * 4)] : null)));
  let bar = 0, next = c.currentTime + .15; mus.gain.cancelScheduledValues(c.currentTime); mus.gain.setTargetAtTime(AU.set.music ? .5 : 0, c.currentTime, .6);
  const tick = () => { if (!st.on) return; if (c.state === 'running') { if (next < c.currentTime) next = c.currentTime + .05; while (next < c.currentTime + .7) { const ci = bar % prog.length, ch = prog[ci], m = mot[[0, 0, 1, 0][Math.floor(bar / prog.length) % 4]][ci]; const at = next - c.currentTime; tone(N(deg(ch) - 12), beat * sp * .95, { at, v: .12, type: 'triangle', a: .03, bus: mus, lp: 700 }); for (let i = 0; i < sp; i++) { tone(N(deg(ch + [0, 2, 4, 2][i % 4])), beat * 1.3, { at: at + i * beat, v: .055, a: .01, bus: mus }); if (m[i] !== null) { const f = N(deg(ch + m[i]) + 12); tone(f, beat * 1.7, { at: at + i * beat, v: .085, bus: mus }); tone(f * 2, beat * .7, { at: at + i * beat, v: .022, bus: mus }); } } next += beat * sp; bar++; } } st.t = setTimeout(tick, 220); };
  tick();
};
AU.stopMusic = () => { if (musOn) { musOn.on = false; clearTimeout(musOn.t); musOn = null; } if (mus) { mus.gain.cancelScheduledValues(AU.ctx.currentTime); mus.gain.setTargetAtTime(0, AU.ctx.currentTime, .15); } };
AU.duck = d => { if (mus && musOn) mus.gain.setTargetAtTime(AU.set.music ? (d ? .2 : .5) : 0, AU.ctx.currentTime, .25); };

/* 旁白 */
const syn = window.speechSynthesis; let voice = null, bad = 0;
const findVoice = () => { if (!syn) return; const vs = syn.getVoices() || []; const sc = v => { const l = v.lang.replace('_', '-').toLowerCase(), n = v.name; return (l === 'zh-tw' ? 100 : l.startsWith('zh-hant') ? 80 : l === 'zh-cn' ? 30 : l.startsWith('zh') && l !== 'zh-hk' ? 20 : -999) + (/HsiaoChen|曉臻|HsiaoYu|曉雨|美佳|Mei-?Jia/i.test(n) ? 12 : 0) + (/Google/.test(n) ? 8 : 0) + (/Natural|Premium|Enhanced/i.test(n) ? 6 : 0); }; voice = vs.filter(v => sc(v) > 0).sort((a, b) => sc(b) - sc(a))[0] || null; };
if (syn) { findVoice(); try { syn.addEventListener('voiceschanged', findVoice); } catch (e) { syn.onvoiceschanged = findVoice; } }
AU.hasVoice = () => { findVoice(); return !!voice; };
let cur = null;
AU.hush = () => { if (cur) { const c = cur; cur = null; c.done(); } if (syn) try { syn.cancel(); } catch (e) { /* */ } };
/* 唸一句，on(字數) 會隨著聲音更新；沒有語音時用算的時間慢慢亮字 */
AU.say = (text, o = {}) => new Promise(res => {
  AU.hush(); const clean = text.replace(/[「」『』]/g, ''), per = 235 / (o.rate || 1), n = text.length, t0 = performance.now(); let ended = false, spoke = false, off = 0, raf = 0, guard = 0, start = t0;
  const me = { done: () => { if (ended) return; ended = true; clearInterval(raf); clearTimeout(guard); AU.duck(false); o.on && o.on(n); if (cur === me) cur = null; res(); } }; cur = me;
  if (HB.fast) { setTimeout(me.done, 12); return; }
  const wantV = AU.set.voice && syn && bad < 3 && (findVoice(), voice); AU.duck(!!wantV);
  raf = setInterval(() => { const t = performance.now(); if (wantV && !spoke) return; const k = Math.max(off, Math.floor((t - start) / per)); o.on && o.on(Math.min(n, k)); if (!wantV && k >= n + 2) me.done(); }, 60);
  if (wantV) { let u; try { u = new SpeechSynthesisUtterance(clean); u.voice = voice; u.lang = voice.lang; u.rate = (o.rate || 1) * .88; u.pitch = o.pitch || 1.08; u.volume = 1; u.onstart = () => { spoke = true; start = performance.now(); bad = 0; }; u.onboundary = e => { if (e.charIndex) { off = e.charIndex; start = performance.now() - off * per; } }; u.onend = () => me.done(); u.onerror = () => { if (!ended && cur === me) { bad++; me.done(); } }; me.u = u; setTimeout(() => { if (!ended) { try { syn.resume(); syn.speak(u); } catch (e) { me.done(); } } }, 40); } catch (e) { me.done(); }
    guard = setTimeout(() => { if (!spoke) { bad++; try { syn.cancel(); } catch (e) { /* */ } spoke = true; start = performance.now(); guard = setTimeout(me.done, n * per); } else guard = setTimeout(me.done, n * per * 2.2 + 2500); }, 2600); }
});
})();
