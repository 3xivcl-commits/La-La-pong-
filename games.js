/* La La Party : les cinq jeux solo. Chargé avant le script principal de index.html, dont il utilise
   (dans ses fonctions seulement) la voix, le dessin et les menus : voice, guideSing, beep, g, W, H, T, menu... */
let game = null, G = null; // jeu choisi, état de la partie en cours
let run = { kind: 'solo' }; // solo, daily (défi du jour), duel (lien reçu) ou party (à plusieurs)
let poster = false;         // vrai quand on dessine une affiche : ni score, ni consignes
// Hasard reproductible : la même graine donne le même parcours sur tous les téléphones.
let rngState = 1;
function R() { rngState = rngState + 0x6D2B79F5 | 0; let t = Math.imul(rngState ^ rngState >>> 15, 1 | rngState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const LINE = '#1b1033', SUN = '#ffd23f', PEACH = '#ffd8c4', ICE_SKIN = '#c9dcff';

/* ---------- Outils de dessin ---------- */
const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const oval = (x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const shape = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const back = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
function hills(c, base, amp, len, shift) {
  g.fillStyle = c; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, base + Math.sin((x + shift) / len) * amp + Math.sin((x + shift) / len / 2.3) * amp * .6);
  g.lineTo(W, H); g.fill();
}
// Le petit chanteur : même famille que les raquettes de La La Pong, avec volume, joues et accessoire.
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function buddy(x, y, w, h, skin, open = 0, { tilt = 0, look = [1, 0], shut = false, hat = '' } = {}) {
  g.save(); g.translate(x, y); g.rotate(tilt);
  const body = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  body.addColorStop(0, shade(skin, .28)); body.addColorStop(.45, skin); body.addColorStop(1, shade(skin, -.24));
  g.fillStyle = 'rgba(27,16,51,.25)'; pill(-w / 2 + w * .06, -h / 2 + h * .06, w, h, w * .48);
  g.fillStyle = body; pill(-w / 2, -h / 2, w, h, w * .48);
  oval(-w * .24, -h * .34, w * .13, h * .06, 'rgba(255,255,255,.55)', -.6);
  const lx = look[0] * w * .06;
  for (const k of [-1, 1]) {
    const ex = k * w * .2 + lx, ey = -h * .12;
    oval(k * w * .33 + lx * .6, h * .07, w * .1, w * .065, 'rgba(244,68,90,.38)');
    if (shut) { g.strokeStyle = LINE; g.lineWidth = Math.max(2, w * .05); g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey, w * .11, .3, 2.84); g.stroke(); continue; }
    oval(ex, ey, w * .155, w * .18, '#fff'); const px = ex + look[0] * w * .055, py = ey + look[1] * w * .06;
    disc(px, py, w * .095, LINE); disc(px - w * .03, py - w * .04, w * .035, '#fff');
    g.strokeStyle = shade(skin, -.5); g.lineWidth = Math.max(1.5, w * .04); g.lineCap = 'round'; g.beginPath();
    g.moveTo(ex - w * .1, ey - w * (.24 + open * .07) + (k > 0 ? 0 : w * .02)); g.lineTo(ex + w * .1, ey - w * (.24 + open * .07) + (k > 0 ? w * .02 : 0)); g.stroke();
  }
  const mw = w * (.16 + open * .07), mh = Math.max(w * .035, open * h * .17), my = h * .17;
  if (open < .12) { g.strokeStyle = LINE; g.lineWidth = Math.max(2, w * .055); g.lineCap = 'round'; g.beginPath(); g.arc(lx, my - w * .06, w * .12, .45, 2.7); g.stroke(); }
  else {
    oval(lx, my, mw, mh, '#5a0f2e');
    g.save(); g.beginPath(); g.ellipse(lx, my, mw, mh, 0, 0, 7); g.clip();
    oval(lx, my + mh * .85, mw * .8, mh * .6, '#ff6b7d'); g.fillStyle = '#fff'; g.fillRect(lx - mw * .6, my - mh, mw * 1.2, mh * .38); g.restore();
  }
  if (hat) HATS[hat](w, h, skin);
  g.restore();
}
const HATS = {
  party(w, h) { shape('#ff4f7b', [[-w * .27, -h * .42], [w * .05, -h * .98], [w * .29, -h * .4]]); g.save(); g.beginPath(); g.moveTo(-w * .27, -h * .42); g.lineTo(w * .05, -h * .98); g.lineTo(w * .29, -h * .4); g.clip(); g.strokeStyle = SUN; g.lineWidth = w * .07; for (const k of [.5, .66, .82]) { g.beginPath(); g.moveTo(-w * .4, -h * k); g.lineTo(w * .4, -h * (k + .07)); g.stroke(); } g.restore(); disc(w * .05, -h * .98, w * .09, '#fff'); },
  bow(w, h) { for (const k of [-1, 1]) shape(k < 0 ? '#ff4f7b' : '#e23a66', [[w * .16, -h * .45], [w * .16 + k * w * .27, -h * .59], [w * .16 + k * w * .25, -h * .32]]); disc(w * .16, -h * .45, w * .08, '#ff86a5'); },
  phones(w, h) { g.strokeStyle = '#2b2350'; g.lineWidth = w * .09; g.beginPath(); g.arc(0, -h * .12, w * .53, Math.PI * 1.04, Math.PI * 1.96); g.stroke(); for (const k of [-1, 1]) { g.fillStyle = '#ff4f7b'; pill(k * w * .54 - w * .1, -h * .24, w * .2, h * .3, w * .1); } },
  cap(w, h) { g.fillStyle = '#2a3fd6'; g.beginPath(); g.arc(0, -h * .28, w * .47, Math.PI, 0); g.fill(); g.fillStyle = '#1d2ea8'; pill(-w * .02, -h * .32, w * .76, h * .08, h * .04); disc(0, -h * .28 - w * .47, w * .06, SUN); },
  tuft(w, h, skin) { g.strokeStyle = shade(skin, -.45); g.lineWidth = w * .08; g.lineCap = 'round'; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(0, -h * .46); g.quadraticCurveTo(k * w * .1, -h * .62, k * w * .24, -h * (.68 - Math.abs(k) * .06)); g.stroke(); } },
};
function heart(x, y, s, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * .9);
  g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .3);
  g.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); g.fill();
}
function hud(color = '#fff') {
  if (poster) return;
  text(G.score, 22, 38, 40, color, 'left');
  if (G.lives !== undefined) for (let i = 0; i < G.max; i++) heart(W - 26 - i * 30, 34, 11, i < G.lives ? '#f4442e' : 'rgba(27,16,51,.25)');
}
const big = (s, y, color = '#fff', max = W * .8) => poster || text(s, W / 2, y, clamp(W * .09, 28, 52), color, 'center', max);
const mouthNow = () => G.mouth += ((voice.loud ? Math.max(.4, voice.power) : 0) - G.mouth) * .35;
const rnd = (a, b) => a + R() * (b - a);
function hurt() { G.flash = .5; navigator.vibrate?.(120); beep(150, .2); if (--G.lives <= 0) gameEnd(); }

/* ---------- La La Fly : voler à travers une mélodie ---------- */
// Airs du domaine public, en demi-tons depuis leur note la plus basse.
const TUNES = [
  [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 2, 2, 4, 2, 7],          // Jingle Bells
  [0, 2, 4, 0, 0, 2, 4, 0, 4, 5, 7, 4, 5, 7, 7, 9, 7, 5, 4, 0],                       // Frère Jacques
  [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2],                                      // Ode à la joie
  [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0],                                         // Ah ! vous dirai-je, maman
  [0, 0, 0, 2, 4, 2, 0, 4, 2, 2, 0],                                                  // Au clair de la lune
];
const fly = {
  name: 'La La Fly', color: '#1f9ee8', how: 'howFly', pitch: true,
  start() {
    // En décembre, on commence par un air de Noël ; un parcours partagé ne dépend que de sa graine.
    const xmas = run.kind === 'solo' && new Date().getMonth() === 11; run.xmas = xmas; const pick = Math.floor(R() * 5);
    return { lives: 3, y: .4, rings: [], gap: 1.25, tune: xmas || run.xmasSeed ? 0 : pick, level: 0, end: 2, sung: [] };
  },
  fill() {
    while (G.end < G.t + 6) {
      const notes = TUNES[G.tune], shift = (12 - Math.max(...notes)) / 2;
      notes.forEach((n, i) => { G.end += G.gap; G.rings.push({ at: G.end, t: (n + shift) / 12, last: i === notes.length - 1 }); });
      G.end += 1.6; G.gap = Math.max(.8, G.gap * .92); G.tune = (G.tune + 1) % TUNES.length;
    }
  },
  tick(dt) {
    this.fill();
    if (voice.on) G.y += (clamp((voice.midi - players[0].low) / 12, -.04, 1.04) - G.y) * (1 - Math.exp(-dt * 16));
    else G.y = Math.max(0, G.y - dt * .05);
    for (const r of G.rings) if (!r.done && G.t >= r.at) {
      r.done = true; r.ok = Math.abs(G.y - r.t) < 1.75 / 12;
      if (r.ok) { G.score++; if (voice.on) G.sung.push(voice.midi); } else { hurt(); if (mode !== 'game') return; }
      if (r.last) { G.level++; G.lives = Math.min(G.max, G.lives + 1); }
    }
    G.rings = G.rings.filter(r => r.at > G.t - 2);
  },
  // En fin de partie, on rejoue la mélodie telle que le joueur l'a vraiment chantée.
  over() { if (G.sung.length > 2) guideSing(G.sung.slice(-14), .3, .5); },
  draw() {
    const y = t => H * (.84 - t * .66), bx = W * .24, pps = clamp(W * .3, 110, 260), s = clamp(Math.min(W, H) * .11, 34, 58);
    back(['#1f9ee8', '#ff8a5c', '#17305e', '#e95f8e'][G.level % 4]);
    disc(W * .78, H * .2, s * .9, '#ffe9a8');
    for (let i = 0; i < 5; i++) { const x = W * 1.2 - ((G.t * 22 + i * W * .37) % (W * 1.5)), cy = H * (.16 + (i * .17) % .5); g.globalAlpha = .5; for (const [a, b, r] of [[0, 0, 22], [24, 5, 17], [-24, 6, 15]]) disc(x + a, cy + b, r, '#fff'); g.globalAlpha = 1; }
    hills('rgba(27,16,51,.18)', H * .9, 12, 70, G.t * 40); hills('rgba(27,16,51,.3)', H * .95, 9, 45, G.t * 80);
    const path = G.rings.filter(r => r.at > G.t - 1);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath();
    path.forEach((r, i) => { const x = bx + (r.at - G.t) * pps; i ? g.lineTo(x, y(r.t)) : g.moveTo(x, y(r.t)); }); g.stroke(); g.setLineDash([]);
    const ry = H * .66 * 1.75 / 12, rings = side => { for (const r of G.rings) {
      const x = bx + (r.at - G.t) * pps; if (x > W + 60 || x < -60) continue;
      g.strokeStyle = r.done ? (r.ok ? '#7dffb0' : 'rgba(27,16,51,.4)') : SUN; g.lineWidth = 8;
      g.beginPath(); g.ellipse(x, y(r.t), ry * .42, ry, 0, side ? -Math.PI / 2 : Math.PI / 2, side ? Math.PI / 2 : Math.PI * 1.5); g.stroke();
      if (side && !poster && !r.done && players[0].low !== null) text(noteName(players[0].low + r.t * 12), x, y(r.t) - ry - 16, 16, '#fff');
    } };
    rings(0);
    const by = y(G.y), flap = Math.sin(G.t * 14) * s * .3;
    oval(bx - s * .45, by + s * .1, s * .5, s * .2, '#fff', -.4 - flap / s);
    buddy(bx, by, s, s * 1.15, PEACH, G.mouth, { tilt: .12 });
    oval(bx - s * .2, by + s * .22, s * .42, s * .17, '#ffb79a', -.5 + flap / s);
    rings(1); hud();
  },
};

/* ---------- La La Dragon : un, deux, trois, silence ---------- */
const dragon = {
  name: 'La La Dragon', color: '#3b2a7a', how: 'howDragon',
  start: () => ({ lives: 3, x: 0, round: 0, phase: 'sleep', left: 2.5, noisy: 0, eye: 0 }),
  tick(dt) {
    G.left -= dt;
    if (G.left <= 0) {
      if (G.phase === 'sleep') { G.phase = 'warn'; G.left = Math.max(.42, .75 - G.round * .05); }
      else if (G.phase === 'warn') { G.phase = 'awake'; G.left = rnd(1.1, 2.3); G.noisy = 0; navigator.vibrate?.(30); }
      else { G.phase = 'sleep'; G.left = rnd(1.1, 3.4 - Math.min(1.4, G.round * .2)); }
    }
    G.eye += ((G.phase === 'awake' || G.phase === 'fire' ? 1 : G.phase === 'warn' ? .35 : 0) - G.eye) * (1 - Math.exp(-dt * 14));
    if (G.phase === 'sleep' || G.phase === 'warn') { if (voice.loud) G.x += dt * (.09 + .13 * voice.power); }
    else if (G.phase === 'awake') {
      G.noisy = voice.loud ? G.noisy + dt : Math.max(0, G.noisy - dt * 2);
      if (G.noisy > .15) { G.phase = 'fire'; G.left = 1; hurt(); G.x = Math.max(0, G.x - .3); }
    }
    G.score = Math.max(G.score, Math.floor((G.round + Math.min(1, G.x)) * 10));
    if (G.x >= 1) { G.round++; G.x = 0; G.phase = 'sleep'; G.left = 2.2; G.gold = 1.2; beep(880, .12); navigator.vibrate?.([30, 40, 30]); }
    if (G.gold) G.gold = Math.max(0, G.gold - dt);
  },
  draw() {
    const k = Math.min(W / 390, H / 520), gy = H * .84, dx = W * .56, dy = gy - 70 * k, breathe = Math.sin(G.t * 2) * 5 * k, awake = G.eye;
    back('#3b2a7a'); disc(W * .2, H * .2, 34 * k + 10, '#ffe9a8'); disc(W * .2 + 14, H * .2 - 8, 30 * k + 8, '#3b2a7a');
    for (let i = 0; i < 18; i++) disc((i * 97) % W, (i * 53) % (H * .5), 1.6, 'rgba(255,255,255,.7)');
    hills('#2e2063', H * .62, 26, 90, 40);
    g.fillStyle = '#21174a'; g.fillRect(0, gy, W, H - gy);
    // trésor
    for (let i = 0; i < 14; i++) disc(W * .93 - (i % 5) * 11 * k, gy - Math.floor(i / 5) * 9 * k - 4, 8 * k, i % 2 ? '#ffd23f' : '#f0a500');
    // dragon : queue, corps, aile, cou, tête
    const G1 = '#23b27b', G2 = '#178a5f', G3 = '#7be0b4';
    g.strokeStyle = G2; g.lineCap = 'round'; g.lineWidth = 24 * k; g.beginPath(); g.moveTo(dx + 90 * k, dy + 20 * k); g.quadraticCurveTo(dx + 190 * k, dy + 40 * k, dx + 150 * k, dy - 40 * k); g.stroke();
    oval(dx + 45 * k, dy, 92 * k, 56 * k + breathe, G1); oval(dx + 30 * k, dy + 22 * k, 62 * k, 30 * k, G3);
    for (let i = 0; i < 5; i++) shape('#ffb52e', [[dx - 10 * k + i * 28 * k, dy - 48 * k - breathe + Math.abs(i - 2) * 7 * k], [dx + 4 * k + i * 28 * k, dy - 76 * k - breathe + Math.abs(i - 2) * 7 * k], [dx + 18 * k + i * 28 * k, dy - 46 * k - breathe + Math.abs(i - 2) * 7 * k]]);
    shape(G2, [[dx + 40 * k, dy - 20 * k], [dx + 150 * k, dy - 110 * k - breathe * 2], [dx + 120 * k, dy - 50 * k], [dx + 135 * k, dy - 12 * k]]);
    const hx = dx - 62 * k, hy = dy + 12 * k - awake * 66 * k;
    g.strokeStyle = G1; g.lineWidth = 40 * k; g.beginPath(); g.moveTo(dx - 10 * k, dy + 8 * k); g.quadraticCurveTo(dx - 30 * k, hy + 10 * k, hx + 10 * k, hy); g.stroke();
    shape('#ffe9a8', [[hx + 12 * k, hy - 22 * k], [hx + 34 * k, hy - 54 * k], [hx + 30 * k, hy - 14 * k]]);
    oval(hx, hy, 40 * k, 30 * k, G1); oval(hx - 30 * k, hy + 9 * k, 28 * k, 18 * k, G1); disc(hx - 48 * k, hy + 2 * k, 3.5 * k, LINE);
    if (awake > .12) { oval(hx - 4 * k, hy - 12 * k, 12 * k, 13 * k * awake, '#fff'); oval(hx - 8 * k, hy - 11 * k, 4 * k, 9 * k * awake, '#f4442e'); }
    else { g.strokeStyle = LINE; g.lineWidth = 3; g.beginPath(); g.arc(hx - 4 * k, hy - 14 * k, 9 * k, .3, 2.8); g.stroke(); }
    if (G.phase === 'sleep') for (let i = 0; i < 3; i++) { const p = (G.t * .5 + i / 3) % 1; g.globalAlpha = 1 - p; text('z', hx - 20 * k - p * 30 * k, hy - 40 * k - p * 80 * k, (16 + p * 20) * k + 6, '#fff'); g.globalAlpha = 1; }
    // chanteur, au premier plan
    const w = 40 * k, px = W * .08 + clamp(G.x, 0, 1) * W * .82, py = gy + 34 * k;
    const moves = voice.loud && (G.phase === 'sleep' || G.phase === 'warn') && mode === 'game';
    if (G.phase === 'fire') for (let i = 0; i < 9; i++) { const p = (i / 9 + G.t * 2) % 1; disc(hx - 58 * k + (px - hx + 58 * k) * p, hy + 14 * k + (py - hy) * p, (6 + p * 22) * k, ['#ffd23f', '#ff8a2e', '#f4442e'][i % 3]); }
    if (!poster) buddy(px, py - (moves ? Math.abs(Math.sin(G.t * 12)) * 8 * k : 0), w, w * 1.25, G.phase === 'fire' ? '#8a6a5e' : PEACH, G.mouth, { look: G.phase === 'awake' ? [.8, -1] : [1, 0] });
    g.fillStyle = 'rgba(255,255,255,.2)'; pill(W * .08, H - 18, W * .84, 6, 3); g.fillStyle = SUN; pill(W * .08, H - 18, Math.max(6, W * .84 * clamp(G.x, 0, 1)), 6, 3);
    hud(); if (G.phase === 'awake') big('Shhh!', H * .3, SUN); else if (G.gold) big('+10', H * .3, SUN);
    else if (mode === 'game' && G.phase === 'sleep' && !voice.loud) big(T.sing, H * .3);
  },
};

/* ---------- La La Hop : sauter au son ---------- */
const hop = {
  name: 'La La Hop', color: '#ff9f1c', how: 'howHop',
  start: () => ({ lives: 3, h: 0, v: 0, hold: 0, quiet: 1, blocks: [], next: 2.2, speed: .5, safe: 0 }),
  unit: () => Math.min(H * .95, W * 1.25),
  tick(dt) {
    G.speed = Math.min(.95, .5 + G.score * .012); G.safe = Math.max(0, G.safe - dt);
    // Un nouveau son déclenche le saut ; le tenir allège la chute, donc monte plus haut.
    if (voice.loud) { if (G.quiet > .06 && G.h === 0) { G.v = .98; G.hold = .3; } G.quiet = 0; } else { G.quiet += dt; G.hold = 0; }
    if (G.h > 0 || G.v > 0) {
      G.v -= (G.hold > 0 ? .8 : 3.4) * dt; G.hold -= dt; G.h += G.v * dt;
      if (G.h <= 0) { G.h = 0; G.v = 0; G.hold = 0; }
    }
    G.next -= dt;
    if (G.next <= 0) {
      const roll = R(), tall = G.score > 2 && roll < .4;
      G.blocks.push({ x: W * .8 / this.unit() + .1, h: tall ? .19 : .075, w: tall ? .055 : .08, tall }); G.next = rnd(1.5, 2.5) * .5 / G.speed + .35;
    }
    for (const b of G.blocks) {
      b.x -= G.speed * dt;
      if (!G.safe && !b.done && Math.abs(b.x) < b.w / 2 + .03 && G.h < b.h * .85) { b.done = b.hit = true; G.safe = 1.1; hurt(); if (mode !== 'game') return; }
      if (!b.done && b.x < -b.w) { b.done = true; G.score++; }
    }
    G.blocks = G.blocks.filter(b => b.x > -1); G.run = (G.run || 0) + G.speed * dt;
  },
  draw() {
    const U = this.unit(), x0 = W * .22, gy = H * .76, run = (G.run || 0) * U, s = U * .09;
    back('#ff9f1c'); disc(W * .72, H * .3, U * .13, '#ffe08a'); hills('#ff7f3f', H * .62, 24, 100, run * .2); hills('#e85d2f', H * .7, 16, 60, run * .45);
    g.fillStyle = '#7a2b3d'; g.fillRect(0, gy, W, H - gy); g.fillStyle = '#5e1f33';
    for (let x = -(run % 70); x < W; x += 70) pill(x, gy + 22, 34, 8, 4); for (let x = -((run + 30) % 110); x < W; x += 110) pill(x, gy + 56, 52, 8, 4);
    g.fillStyle = '#c0432f'; g.fillRect(0, gy, W, 8);
    for (const b of G.blocks) {
      const x = x0 + b.x * U, w = b.w * U, h = b.h * U, c = b.hit ? '#5e8f6c' : '#1c9c6b';
      g.fillStyle = c;
      if (b.tall) { pill(x - w / 2, gy - h, w, h + 6, w / 2); pill(x - w * 1.15, gy - h * .75, w * .5, h * .38, w * .25); pill(x - w * 1.1, gy - h * .5, w, w * .5, w * .25); pill(x + w * .65, gy - h * .85, w * .5, h * .36, w * .25); pill(x + w * .1, gy - h * .62, w, w * .5, w * .25); }
      else for (const d of [-.5, 0, .5]) shape(d ? '#8f3b4c' : '#b04a5a', [[x + d * w - w * .38, gy + 2], [x + d * w, gy - h * (d ? .75 : 1)], [x + d * w + w * .38, gy + 2]]);
    }
    oval(x0, gy + 5, s * .5, 5, 'rgba(27,16,51,.3)');
    const step = G.h === 0 && mode === 'game' ? Math.sin(G.t * 16) : .6;
    for (const d of [-1, 1]) oval(x0 + d * step * s * .3, gy - G.h * U - 3, s * .2, s * .12, LINE);
    if (!G.safe || Math.floor(G.t * 12) % 2) buddy(x0, gy - G.h * U - s * .7 - Math.abs(step) * 3, s, s * 1.2, PEACH, G.mouth, { tilt: G.h ? -.12 : .06 });
    hud(); if (mode === 'game' && G.t < 2.4) big('Pa!', H * .3);
  },
};

/* ---------- La La Zen : tenir la note sur un fil ---------- */
const zen = {
  name: 'La La Zen', color: '#ff6f91', how: 'howZen',
  start: () => ({ target: null, buf: [], tilt: 0, err: 0, d: 0, side: 1, fall: 0 }),
  tick(dt) {
    if (G.fall) { G.fall += dt; if (G.fall > 1) gameEnd(); return; }
    if (G.target === null) {
      if (!voice.on) { G.buf = []; return; }
      G.buf.push([G.t, voice.midi]); G.buf = G.buf.filter(b => G.t - b[0] < .6);
      const v = G.buf.map(b => b[1]).sort((a, b) => a - b);
      if (v[v.length - 1] - v[0] > 1.5) G.buf = G.buf.slice(-2); else if (G.t - G.buf[0][0] > .5) { G.target = v[v.length >> 1]; navigator.vibrate?.(40); }
      return;
    }
    const hard = 1 + G.d / 60;
    if (voice.on) { G.err = voice.midi - G.target; G.side = G.err < 0 ? -1 : 1; G.d += dt * 2; } else G.err += (0 - G.err) * .1;
    // Note juste : l'équilibre revient. Note fausse ou silence : on bascule, de plus en plus vite.
    G.tilt += (voice.on ? clamp(G.err, -4, 4) * .95 * hard : G.side * .75 * hard) * dt;
    if (voice.on) G.tilt *= Math.exp(-dt * 1.3);
    G.score = Math.floor(G.d);
    if (Math.abs(G.tilt) > 1) { G.fall = .01; navigator.vibrate?.(200); beep(150, .3); }
  },
  draw() {
    const k = clamp(Math.min(W / 390, H / 480), .6, 1.5), wy = H * .66, x = W / 2, s = 46 * k, m = G.d * 26 * k, f = G.fall * G.fall * H * .9;
    back('#ff6f91'); disc(x, H * .4, 120 * k, '#ff93a9'); disc(x, H * .4, 80 * k, '#ffb3bd');
    g.fillStyle = '#c93f6d'; for (let i = -1; i < 9; i++) { const bx = i * 90 * k - (m * .3 % (90 * k)), n = Math.abs(i + Math.floor(m * .3 / (90 * k))); g.fillRect(bx, H * (.72 + (n * 37 % 17) / 100), 64 * k, H); }
    g.fillStyle = '#8f2a57'; for (let i = -1; i < 7; i++) { const bx = i * 130 * k - (m * .7 % (130 * k)), n = Math.abs(i + Math.floor(m * .7 / (130 * k))); g.fillRect(bx, H * (.84 + (n * 29 % 11) / 100), 96 * k, H); }
    g.strokeStyle = LINE; g.lineWidth = 4; g.beginPath(); g.moveTo(0, wy - 14); g.quadraticCurveTo(x, wy + 12, W, wy - 14); g.stroke();
    const a = G.tilt * .75 + (G.fall ? G.fall * 4 * Math.sign(G.tilt) : 0);
    g.save(); g.translate(x, wy + f); g.rotate(a);
    g.strokeStyle = '#fff'; g.lineWidth = 6 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(-110 * k, -s * .55); g.quadraticCurveTo(0, -s * .85, 110 * k, -s * .55); g.stroke();
    disc(-110 * k, -s * .55, 9 * k, SUN); disc(110 * k, -s * .55, 9 * k, SUN);
    buddy(0, -s * .75, s, s * 1.3, ICE_SKIN, G.mouth, { look: [clamp(-G.tilt * 2, -1, 1), .4] }); g.restore();
    const top = Math.max(H * .17, 84);
    if (!poster) text(G.score + ' m', 22, 38, 40, '#fff', 'left');
    if (mode === 'game' && G.target === null) big(T.sing, top + 14);
    if (G.target !== null && !G.fall) {
      text(noteName(G.target), x, top, 44, '#fff');
      // Où est ta voix par rapport à la note : au centre, c'est juste.
      g.fillStyle = 'rgba(27,16,51,.25)'; pill(x - 100 * k, top + 32, 200 * k, 12, 6); g.fillStyle = '#7dffb0'; pill(x - 18 * k, top + 32, 36 * k, 12, 6);
      if (voice.on) disc(x + clamp(G.err / 3, -1, 1) * 100 * k, top + 38, 11, '#fff');
    }
  },
};

/* ---------- La La Echo : répéter la mélodie des oiseaux ---------- */
const STEPS = [.5, 4, 8, 11.5], BIRDS = ['#f4442e', '#ffb52e', '#2a3fd6', '#e95fb0'];
const echo = {
  name: 'La La Echo', color: '#0f9b6c', how: 'howEcho', pitch: true,
  start() { const s = { lives: 3, seq: [], phase: 'play', i: 0, left: 1, lit: -1, zone: -1, held: 0, last: -1 }; this.grow(s); this.grow(s); return s; },
  grow(s) { let n; do n = Math.floor(R() * 4); while (n === s.seq[s.seq.length - 1]); s.seq.push(n); },
  replay(wait) { G.phase = 'play'; G.i = 0; G.left = wait; G.last = G.zone = -1; G.held = 0; },
  tick(dt, now) {
    if (G.phase === 'play') {
      G.left -= dt; if (G.left < .12) G.lit = -1;
      if (G.left > 0) return;
      if (G.i < G.seq.length) { G.lit = G.seq[G.i++]; G.left = Math.max(.5, .8 - G.seq.length * .02); guideSing([players[0].low + STEPS[G.lit]], G.left - .1); }
      else { G.phase = 'turn'; G.i = 0; G.lit = G.last = -1; }
      return;
    }
    if (now < muteUntil) return;
    if (!voice.on) { G.held = 0; G.zone = -1; G.lit = -1; return; }
    const p = voice.midi - players[0].low, z = STEPS.reduce((b, s, i) => Math.abs(p - s) < Math.abs(p - STEPS[b]) ? i : b, 0);
    G.lit = z; if (z !== G.zone) { G.zone = z; G.held = 0; } G.held += dt;
    if (z === G.last) return; // on quitte la note précédente
    if (z === G.seq[G.i]) {
      if (G.held > .28) { G.last = z; G.held = 0; G.i++; navigator.vibrate?.(25); if (G.i === G.seq.length) { G.score = G.seq.length; this.grow(G); this.replay(1.3); G.bravo = 1; } }
    } else if (G.held > .6) { hurt(); if (mode === 'game') this.replay(1.2); }
  },
  draw() {
    back('#0f9b6c'); disc(W * .5, H * .5, Math.min(W, H) * .42, '#17ae7b'); hills('#0a7a54', H * .88, 14, 60, 0); hills('#07603f', H * .94, 9, 40, 90);
    const s = clamp(Math.min(W * .17, H * .15), 40, 84);
    STEPS.forEach((st, i) => {
      const x = W * (i + .5) / 4, on = G.lit === i, y = H * (.74 - st / 12 * .42) - (on ? 8 : 0);
      g.strokeStyle = '#5a3417'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * .6, H * (.74 - st / 12 * .42) + s * .62); g.lineTo(x + s * .6, H * (.74 - st / 12 * .42) + s * .58); g.stroke();
      if (on) disc(x, y, s * .95, 'rgba(255,255,255,.3)');
      shape(SUN, [[x - s * .1, y - s * .55], [x, y - s * .85], [x + s * .14, y - s * .55]]);
      buddy(x, y, s, s * 1.15, BIRDS[i], on ? .8 : 0, { look: [0, on ? -.4 : .2] });
      oval(x - s * .48, y + s * .12, s * .15, s * .34, 'rgba(27,16,51,.25)', .25);
      if (!poster && players[0].low !== null) text(noteName(players[0].low + st), x, H * (.74 - st / 12 * .42) + s * .95, 17, '#fff');
    });
    G.seq.forEach((n, i) => { const x = W / 2 + (i - (G.seq.length - 1) / 2) * Math.min(26, W * .8 / G.seq.length); disc(x, Math.max(H * .24, 122), 8, G.phase === 'turn' && i < G.i ? SUN : 'rgba(27,16,51,.3)'); });
    hud(); if (mode === 'game') big(G.phase === 'play' ? (G.i === 0 && G.score && G.left > .5 ? '★' : T.listen) : T.sing, Math.max(H * .17, 88));
  },
};

const GAMES = { fly, dragon, hop, zen, echo };

/* ---------- Déroulement commun ---------- */
const bestOf = id => +store.get('best-' + id) || 0, fill = (key, v) => T[key].replace(/\{\w\}/, v);
const newSeed = () => 1 + Math.floor(Math.random() * 2e9);
function newRound() {
  rngState = run.seed; G = Object.assign({ t: 0, score: 0, mouth: 0, flash: 0, max: run.mod === 'oneLife' ? 1 : 3 }, game.start());
  if (G.lives) G.lives = G.max;
}
function hub() {
  netClose(); stopGuide(); if (party) endParty(); solo = false; nameSides(); game = G = null; run = { kind: 'solo' };
  mode = 'hub'; show('hub'); refreshHub(); clearTimeout(hub.rest); hub.rest = setTimeout(() => { if (mode === 'hub') closeMic(); }, 60000);
}
function pickGame(id) { game = GAMES[id]; game.id = id; }
function openGame(id) {
  pickGame(id); run = { kind: 'solo', seed: newSeed() }; newRound(); introGame();
}
function extra(label, action) { $('extra').hidden = false; $('extra').textContent = label; $('extra').onclick = action; }
function introGame(note) {
  if (party) { partyTurn(note); return; }
  const how = T[game.how];
  if (run.kind === 'daily') { menu('gready', T.daily, note || `${game.name}${run.mod ? ` · ${T[run.mod]}` : ''}\n${how}\n${fill('tries', dailyState().tries)}`, T.play); return; }
  menu('gready', game.name, note || (run.kind === 'duel' ? `${fill('beat', run.target)} ${how}` : how), T.play);
  if (run.kind === 'solo') extra(T.multi, () => partySetup([game.id]));
}
async function gameGo() {
  if (mode === 'gpause') { mode = 'game'; show(); return; }
  if (mode === 'gover' && party) { partyNext(); return; }
  const now = game; $('go').disabled = true;
  try { await openMic(); keepAwake(); } catch (e) { if (game === now) $('md').textContent = micError(e); $('go').disabled = false; return; }
  $('go').disabled = false; if (game !== now) return;
  if (game.pitch && players[0].low === null) calibrate(0); else playGame();
}
function playGame() {
  stopGuide();
  if (run.kind === 'daily') { const d = dailyState(); if (d.tries < 1) { hub(); return; } d.tries--; saveDaily(d); }
  if (party) { run.seed = newSeed(); voice.peak = .05; if (game.pitch) party.low[who()] = players[0].low; }
  else if (run.kind === 'solo') run = { kind: 'solo', seed: newSeed() };
  newRound(); mode = 'game'; show();
}
function gameEnd() {
  G.flash = 0; const s = G.score, old = bestOf(game.id);
  if (party) { partyScore(s); return; }
  if (!run.mod && s > old) store.set('best-' + game.id, s);
  if (run.kind === 'daily') dailyEnd(s);
  else if (run.kind === 'duel') {
    if (s > run.target) party_confetti();
    menu('gover', s > run.target ? T.won : T.lost, `${s} / ${run.target}`, T.replay); extra(T.challenge, () => shareScore(s));
  } else {
    menu('gover', `${T.score} ${s}`, s > old ? `★ ${T.best} ${s} ★` : `${T.best} ${old}`, T.replay);
    if (s) extra(T.challenge, () => shareScore(s));
  }
  game.over?.();
}
function gameTick(dt, now) { if (run.mod === 'turbo') dt *= 1.25; G.t += dt; G.flash = Math.max(0, G.flash - dt); mouthNow(); game.tick(dt, now); }
function gameDraw() { game.draw(); if (G.flash) { g.fillStyle = `rgba(244,68,46,${G.flash * .7})`; g.fillRect(0, 0, W, H); } drawConfetti(); }

let confetti = null;
function party_confetti() {
  if (calm) return;
  confetti = { t: performance.now(), bits: Array.from({ length: 90 }, () => [Math.random(), Math.random() * .8 - .9, Math.random() * 6, .25 + Math.random() * .3, ['#ffd23f', '#ff4f7b', '#5b8cff', '#43d19e', '#fff'][Math.floor(Math.random() * 5)]]) };
}
function drawConfetti() {
  if (!confetti) return; const t = (performance.now() - confetti.t) / 1000; if (t > 6) { confetti = null; return; }
  for (const [x, y, a, v, c] of confetti.bits) { g.save(); g.translate(W * x + Math.sin(t * 2 + a) * 18, H * (y + t * v)); g.rotate(a + t * 4); g.fillStyle = c; g.fillRect(-5, -3, 10, 6 * Math.abs(Math.cos(t * 5 + a)) + 1); g.restore(); }
}

/* ---------- Défier un ami : un lien avec le parcours et le score à battre ---------- */
const WEB = 'https://3xivcl-commits.github.io/La-La-pong-/', siteURL = () => window.claude && !location.hostname.endsWith('github.io') ? WEB : location.href.split('#')[0];
async function shareOut(text, hash) {
  const url = siteURL() + hash, b = $('extra'), label = b.textContent;
  try {
    if (navigator.share) await navigator.share({ title: 'La La Party', text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = T.copied; setTimeout(() => { if (b.textContent === T.copied) b.textContent = label; }, 2000); }
  } catch {}
}
function shareScore(s) { shareOut(`${game.name} : ${s} ★`, `#duel-${game.id}-${run.seed.toString(36)}${run.xmas || run.xmasSeed ? 'x' : ''}-${s}`); }
function specialHash() {
  const h = location.hash.slice(1);
  if (h === 'defi') { openDaily(); return true; }
  const m = h.match(/^duel-(\w+)-([0-9a-z]{1,8}?)(x?)-(\d{1,5})$/);
  if (!m || !Object.hasOwn(GAMES, m[1])) return h.startsWith('duel-');
  pickGame(m[1]); run = { kind: 'duel', seed: parseInt(m[2], 36) || 1, xmasSeed: !!m[3], target: +m[4] }; newRound(); introGame(); return true;
}

/* ---------- Défi du jour : même jeu, même parcours pour tout le monde ---------- */
const STARS = { fly: [8, 18, 32], dragon: [10, 25, 45], hop: [8, 18, 32], zen: [20, 40, 70], echo: [4, 6, 9] };
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
function dailyInfo(day = today()) {
  const ids = Object.keys(GAMES), id = ids[day % ids.length], mods = id === 'zen' ? ['', 'turbo'] : ['', 'turbo', 'oneLife'];
  return { day, id, mod: mods[Math.floor(day / ids.length) % mods.length], seed: day * 7919 };
}
function dailyState() {
  let d = {}; try { d = JSON.parse(store.get('daily')) || {}; } catch {}
  const day = today(); if (d.day === day) return d;
  return { day, tries: 3, best: 0, played: false, streak: d.played && d.day === day - 1 ? d.streak : 0 };
}
const saveDaily = d => store.set('daily', JSON.stringify(d));
const starCount = (id, s) => STARS[id].filter(x => s >= x).length, starText = n => '★★★'.slice(0, n) + '☆☆☆'.slice(n);
function openDaily() {
  const i = dailyInfo(); pickGame(i.id); run = { kind: 'daily', ...i }; newRound();
  if (dailyState().tries > 0) introGame(); else dailyCard(dailyState());
}
function dailyEnd(s) {
  const d = dailyState(); if (!d.played) { d.played = true; d.streak++; }
  if (s > d.best) d.best = s; saveDaily(d); if (starCount(run.id, s) === 3) party_confetti(); dailyCard(d, s);
}
function dailyCard(d, s) {
  const n = starCount(run.id, d.best), goal = STARS[run.id][n];
  menu('gover', starText(n), `${s === undefined ? '' : `${T.score} ${s} · `}${T.best} ${d.best}${goal ? ` · ${starText(n + 1)} = ${goal}` : ''}\n${fill('streak', d.streak)}\n${d.tries ? fill('tries', d.tries) : T.tomorrow}`, d.tries ? T.replay : '');
  extra(T.challenge, () => shareOut(`La La Party · ${T.daily} · ${game.name} ${starText(n)} ${d.best}`, '#defi'));
}

/* ---------- À plusieurs : chacun son tour sur le même téléphone ---------- */
const CREW = ['#ff6b57', '#5b8cff', '#ffc145', '#43d19e', '#ff8fc7', '#b48cff'];
let party = null, crewSize = 2, partyGames = [];
const who = () => (party.turn + party.round) % party.names.length;
function partySetup(ids) {
  partyGames = ids; let saved = []; try { saved = JSON.parse(store.get('crew')) || []; } catch {}
  crewSize = clamp(saved.length || 2, 2, 6); mode = 'gsetup'; $('partyTitle').textContent = ids.length > 1 ? T.party : GAMES[ids[0]].name;
  if (!game) { pickGame(ids[0]); run = { kind: 'solo', seed: newSeed() }; newRound(); }
  $('crew').replaceChildren(...CREW.map((c, i) => { const e = document.createElement('input'); e.id = 'crew' + i; e.maxLength = 10; e.autocomplete = 'off'; e.placeholder = `${T.player} ${i + 1}`; e.setAttribute('aria-label', e.placeholder); e.style.borderColor = c; if (typeof saved[i] === 'string') e.value = saved[i].slice(0, 10); return e; }));
  crewShow(0); show('party');
}
function crewShow(d) { crewSize = clamp(crewSize + d, 2, 6); [...$('crew').children].forEach((e, i) => e.hidden = i >= crewSize); $('crewN').textContent = crewSize; $('less').disabled = crewSize === 2; $('more').disabled = crewSize === 6; }
function partyStart() {
  const inputs = [...$('crew').children].slice(0, crewSize); store.set('crew', JSON.stringify(inputs.map(e => e.value.trim())));
  party = { names: inputs.map(e => e.value.trim() || e.placeholder), games: partyGames, round: 0, turn: 0, scores: [], total: inputs.map(() => 0), low: inputs.map(() => null), mine: players[0].low };
  run = { kind: 'party', seed: newSeed() }; partyTurn();
}
function endParty() { players[0].low = party.mine; party = null; }
function partyTurn(note) {
  pickGame(party.games[party.round]); players[0].low = party.low[who()]; newRound();
  menu('gready', T.passTo.replace('{p}', party.names[who()]), note || `${game.name}. ${T[game.how]}`, T.play);
}
function partyScore(s) { party.scores[who()] = s; menu('gover', `${party.names[who()]} : ${s}`, game.name, T.next); game.over?.(); }
function partyNext() {
  const n = party.names.length;
  if (party.done) { const ids = party.games; endParty(); party = null; partySetup(ids); return; }
  if (party.board) { party.board = false; party.round++; party.turn = 0; party.scores = []; partyTurn(); return; }
  if (++party.turn < n) { partyTurn(); return; }
  // Fin d'une manche : un point par joueur battu, plus un pour les premiers.
  const sc = party.scores, top = Math.max(...sc), several = party.games.length > 1;
  sc.forEach((s, i) => party.total[i] += several ? sc.filter(o => o < s).length + (s === top ? 1 : 0) : s);
  party.done = party.round === party.games.length - 1; party.board = !party.done; party.turn = n - 1;
  const best = Math.max(...party.total), winners = party.names.filter((_, i) => party.total[i] === best);
  if (party.done) party_confetti();
  menu('gover', party.done ? T.wins.replace('{p}', winners.join(' + ')) : T.ranking, several ? `${game.name} (${party.round + 1}/${party.games.length})` : game.name, party.done ? T.replay : T.next);
  const rows = party.names.map((name, i) => [name, several ? `+${sc.filter(o => o < sc[i]).length + (sc[i] === top ? 1 : 0)}` : '', party.total[i], CREW[i]]).sort((a, b) => b[2] - a[2]);
  $('board').hidden = false;
  $('board').replaceChildren(...rows.map(([name, add, total, c]) => { const li = document.createElement('li'); for (const [tag, v] of [['i', ''], ['span', name], ['small', add], ['b', total]]) { const e = document.createElement(tag); e.textContent = v; if (tag === 'i') e.style.background = c; li.append(e); } return li; }));
}

/* ---------- Menu principal ---------- */
// Dessine avec les outils des jeux dans un autre canevas que l'écran de jeu.
function paintOn(canvas, w, h, vw, vh, fn) {
  const k = Math.min(devicePixelRatio || 1, 2), keep = [g, W, H, G]; canvas.width = w * k; canvas.height = h * k;
  g = canvas.getContext('2d'); W = vw; H = vh; const s = Math.max(w / vw, h / vh) * k; g.setTransform(s, 0, 0, s, (w * k - vw * s) / 2, (h * k - vh * s) / 2); poster = true;
  try { fn(); } finally { poster = false; [g, W, H, G] = keep; }
}
const SCENES = {
  pong() {
    g.fillStyle = '#f4442e'; g.fillRect(0, 0, W / 2, H); g.fillStyle = '#2a3fd6'; g.fillRect(W / 2, 0, W / 2, H);
    g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 1; i < 9; i++) g.fillRect(0, H * i / 9, W / 2, 1.5);
    g.fillStyle = 'rgba(255,255,255,.8)'; for (let y = 6; y < H; y += 26) g.fillRect(W / 2 - 2, y, 4, 14);
    for (let i = 0; i < 12; i++) disc(W * .72 - i * 9, H * .3 + i * 7, 15 - i, `rgba(255,210,63,${.35 - i * .028})`);
    disc(W * .72 + 3, H * .3 + 5, 17, 'rgba(27,16,51,.3)'); disc(W * .72, H * .3, 17, SUN); disc(W * .72 - 5, H * .3 - 6, 5, '#fff3bd');
    buddy(W * .17, H * .6, 74, 128, '#ff9d7e', .9); buddy(W * .85, H * .4, 74, 128, '#8fb0ff', .05, { look: [-1, -.2] });
  },
  fly: { t: 3, y: .56, rings: [{ at: 2.95, t: .56 }, { at: 3.75, t: .72 }, { at: 4.5, t: .4 }], mouth: .9, level: 1 },
  dragon: { t: 1, x: .14, phase: 'awake', eye: 1, mouth: .02, round: 0 },
  hop: { t: .1, h: .24, run: .5, safe: 0, blocks: [{ x: .015, h: .19, w: .055, tall: true }, { x: .42, h: .075, w: .08 }], mouth: 1 },
  zen: { t: 1, tilt: .42, d: 12, target: null, fall: 0, mouth: .9 },
  echo: { t: 0, lit: 2, seq: [], phase: 'play', i: 1 },
};
// Cadrage des affiches : largeur, hauteur, zoom, centre horizontal et vertical.
const VIEW = { pong: [330, 290, 1, .5, .5], fly: [390, 340, 1.75, .36, .54], dragon: [390, 340, 1.5, .44, .66], hop: [330, 290, 1.9, .34, .62], zen: [330, 290, 1.7, .5, .62], echo: [330, 270, 1.05, .5, .52] };
function paintScene(canvas, id) {
  const b = canvas.getBoundingClientRect(); if (!b.width) return;
  paintOn(canvas, b.width, b.height, ...VIEW[id].slice(0, 2), () => { const [, , z, fx, fy] = VIEW[id]; g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-fx * W, -fy * H); const s = SCENES[id]; if (typeof s === 'function') s(); else { G = Object.assign({ score: 0 }, s); GAMES[id].draw(); } });
}
const TILES = [['pong', 'La La Pong'], ...Object.entries(GAMES).map(([id, x]) => [id, x.name])];
const tilesHTML = () => TILES.map(([id, name]) => `<button class="tile" data-game="${id}"><canvas data-scene="${id}"></canvas><b>${name}</b><small data-best="${id}"></small></button>`).join('');
function refreshHub() {
  for (const e of document.querySelectorAll('[data-best]')) { const b = bestOf(e.dataset.best); e.textContent = b ? `★ ${b}` : ''; }
  const i = dailyInfo(), d = dailyState();
  $('dailyGame').textContent = `${GAMES[i.id].name}${i.mod ? ` · ${T[i.mod]}` : ''}`; $('dailyStars').textContent = starText(d.played ? starCount(i.id, d.best) : 0);
  $('dailyInfo').textContent = [d.tries ? fill('tries', d.tries) : T.tomorrow, d.streak ? fill('streak', d.streak) : ''].filter(Boolean).join(' · ');
  $('dailyArt').dataset.scene = i.id; if (!$('hub').hidden) paintHub();
}
function paintHub() { for (const c of document.querySelectorAll('#hub [data-scene]')) paintScene(c, c.dataset.scene); paintCrew(); heroAt = 0; }
function paintCrew() { const c = $('partyArt'), b = c.getBoundingClientRect(); if (b.width) paintOn(c, b.width, b.height, 150, 110, () => { back('#ff4f7b'); disc(75, 60, 62, '#ff7295'); buddy(34, 78, 42, 56, CREW[1], .7, { hat: 'cap' }); buddy(116, 78, 42, 56, CREW[3], .7, { hat: 'bow', look: [-1, 0] }); buddy(75, 70, 50, 68, CREW[2], 1, { hat: 'party', look: [0, 0] }); }); }
// Scène de concert animée, en haut du menu.
const CHOIR = [[-2, 56, '#43d19e', 'cap'], [2, 56, '#ff8fc7', 'bow'], [-1, 72, '#5b8cff', 'phones'], [1, 72, '#ffc145', 'party'], [0, 86, '#ff6b57', 'tuft']];
let heroAt = 0;
function heroTick(now) {
  if (now - heroAt < (calm ? 1e9 : 33) && heroAt) return; heroAt = now;
  const c = $('hero'), b = c.getBoundingClientRect(); if (!b.width || b.bottom < 0) return;
  const vh = 330, vw = Math.max(340, vh * b.width / b.height); paintOn(c, b.width, b.height, vw, vw * b.height / b.width, () => heroDraw(now / 1000));
}
function heroDraw(t) {
  const cx = W / 2, fy = H * .8, sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2b0f3f'); sky.addColorStop(1, '#7a1f56'); back(sky);
  // projecteurs
  [[.16, '#ffd23f', 0], [.38, '#ff8fc7', 2], [.62, '#8fb0ff', 4], [.84, '#ffd23f', 1]].forEach(([x, c, p]) => {
    const a = Math.sin(t * .7 + p) * .16 + (.5 - x) * .5, L = H * 1.05, sx = W * x; g.save(); g.translate(sx, -10); g.rotate(-a);
    const l = g.createLinearGradient(0, 0, 0, L); l.addColorStop(0, c); l.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = .3; shape(l, [[-6, 0], [6, 0], [62, L], [-62, L]]); g.restore();
  });
  // plancher
  const wood = g.createLinearGradient(0, fy - 24, 0, H); wood.addColorStop(0, '#e89a55'); wood.addColorStop(1, '#a4522f'); g.fillStyle = wood; g.fillRect(0, fy - 24, W, H);
  g.strokeStyle = 'rgba(90,30,30,.35)'; g.lineWidth = 1.5; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(cx + i * 22, fy - 24); g.lineTo(cx + i * 58, H); g.stroke(); }
  oval(cx, fy + 8, 170, 22, 'rgba(255,240,190,.28)');
  // chorale
  CHOIR.forEach(([i, w, c, hat], n) => {
    const x = cx + i * 56, sing = Math.max(0, Math.sin(t * 3.2 - i * .9)), y = fy - w * .62 + (Math.abs(i) === 2 ? -10 : 0) - sing * 7;
    oval(x, fy + 4 + (Math.abs(i) === 2 ? -10 : 0), w * .5, 7, 'rgba(60,10,30,.35)'); buddy(x, y, w, w * 1.32, c, sing, { hat, tilt: Math.sin(t * 1.6 + i) * .06, look: [-i * .4, -.1] });
  });
  // notes qui s'envolent
  for (let i = 0; i < 6; i++) { const p = (t * .22 + i / 6) % 1, x = cx + Math.sin(i * 2.4) * 150 + Math.sin(t + i) * 10, y = fy - 90 - p * H * .55; g.globalAlpha = Math.min(1, (1 - p) * 1.6) * .9; g.fillStyle = i % 2 ? SUN : '#fff'; oval(x, y, 6, 4.6, g.fillStyle, -.35); g.fillRect(x + 4, y - 20, 2.4, 20); shape(g.fillStyle, [[x + 4, y - 20], [x + 15, y - 14], [x + 14, y - 9], [x + 5, y - 14]]); g.globalAlpha = 1; }
  // rideaux
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) {
    const w = 17, sway = Math.sin(t * .9 + i * .6) * 2, x = k < 0 ? i * w - 8 : W - i * w - w + 8, f = g.createLinearGradient(x, 0, x + w, 0); f.addColorStop(0, '#8e1030'); f.addColorStop(.5, '#e02a4c'); f.addColorStop(1, '#8e1030');
    g.fillStyle = f; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.quadraticCurveTo(x + w + sway - k * i * 2, H * .5, x + w + sway, fy + 14 - i * 5); g.quadraticCurveTo(x + w / 2 + sway, fy + 22 - i * 5, x + sway, fy + 14 - i * 5); g.quadraticCurveTo(x + sway - k * i * 2, H * .5, x, 0); g.fill();
  }
  // public
  g.fillStyle = '#1b1033'; for (let i = 0; i * 30 < W + 30; i++) { const x = i * 30 + (i % 2) * 6, y = H - 4 + Math.sin(t * 3.2 + i * 1.7) * 3; g.beginPath(); g.arc(x, y, 14 + i * 7 % 5, 0, 7); g.fill(); if (i % 3 === 1) { g.lineWidth = 7; g.lineCap = 'round'; g.strokeStyle = '#1b1033'; g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 15 + Math.sin(t * 3.2 + i) * 4, y - 30); g.stroke(); } }
}
