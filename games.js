/* La La Party : les cinq jeux solo. Chargé avant le script principal de index.html, dont il utilise
   (dans ses fonctions seulement) la voix, le dessin et les menus : voice, guideSing, beep, g, W, H, T, menu... */
let game = null, G = null; // jeu choisi, état de la partie en cours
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
// Le petit chanteur : même famille que les raquettes de La La Pong.
function buddy(x, y, w, h, skin, open = 0, { tilt = 0, look = [1, 0], shut = false } = {}) {
  g.save(); g.translate(x, y); g.rotate(tilt);
  g.fillStyle = 'rgba(27,16,51,.28)'; pill(-w / 2 + 3, -h / 2 + 5, w, h, w * .48);
  g.fillStyle = skin; pill(-w / 2, -h / 2, w, h, w * .48);
  for (const k of [-1, 1]) {
    const ex = k * w * .2 + look[0] * w * .06, ey = -h * .16;
    if (shut) { g.fillStyle = LINE; g.fillRect(ex - w * .12, ey, w * .24, 3); continue; }
    disc(ex, ey, w * .15, '#fff'); disc(ex + look[0] * w * .06, ey + look[1] * w * .06, w * .08, LINE);
  }
  oval(look[0] * w * .06, h * .16, w * (.17 + open * .06), 2 + open * h * .15, LINE);
  if (open > .3) oval(look[0] * w * .06, h * .16 + open * h * .08, w * .12, open * h * .055, '#f4442e');
  g.restore();
}
function heart(x, y, s, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * .9);
  g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .3);
  g.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); g.fill();
}
function hud(color = '#fff') {
  text(G.score, 22, 38, 40, color, 'left');
  if (G.lives !== undefined) for (let i = 0; i < 3; i++) heart(W - 26 - i * 30, 34, 11, i < G.lives ? '#f4442e' : 'rgba(27,16,51,.25)');
}
const big = (s, y, color = '#fff', max = W * .8) => text(s, W / 2, y, clamp(W * .09, 28, 52), color, 'center', max);
const mouthNow = () => G.mouth += ((voice.loud ? Math.max(.4, voice.power) : 0) - G.mouth) * .35;
const rnd = (a, b) => a + Math.random() * (b - a);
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
    const month = new Date().getMonth();
    return { lives: 3, y: .4, rings: [], gap: 1.25, tune: month === 11 ? 0 : 1 + Math.floor(Math.random() * 4), level: 0, end: 2, sung: [] };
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
      if (r.last) { G.level++; G.lives = Math.min(3, G.lives + 1); }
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
      if (side && !r.done && players[0].low !== null) text(noteName(players[0].low + r.t * 12), x, y(r.t) - ry - 16, 16, '#fff');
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
    buddy(px, py - (moves ? Math.abs(Math.sin(G.t * 12)) * 8 * k : 0), w, w * 1.25, G.phase === 'fire' ? '#8a6a5e' : PEACH, G.mouth, { look: G.phase === 'awake' ? [.8, -1] : [1, 0] });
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
      const tall = G.score > 2 && Math.random() < .4;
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
    text(G.score + ' m', 22, 38, 40, '#fff', 'left');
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
  grow(s) { let n; do n = Math.floor(Math.random() * 4); while (n === s.seq[s.seq.length - 1]); s.seq.push(n); },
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
      if (players[0].low !== null) text(noteName(players[0].low + st), x, H * (.74 - st / 12 * .42) + s * .95, 17, '#fff');
    });
    G.seq.forEach((n, i) => { const x = W / 2 + (i - (G.seq.length - 1) / 2) * Math.min(26, W * .8 / G.seq.length); disc(x, Math.max(H * .24, 122), 8, G.phase === 'turn' && i < G.i ? SUN : 'rgba(27,16,51,.3)'); });
    hud(); if (mode === 'game') big(G.phase === 'play' ? (G.i === 0 && G.score && G.left > .5 ? '★' : T.listen) : T.sing, Math.max(H * .17, 88));
  },
};

const GAMES = { fly, dragon, hop, zen, echo };

/* ---------- Déroulement commun ---------- */
const bestOf = id => +store.get('best-' + id) || 0;
function newRound() { G = Object.assign({ t: 0, score: 0, mouth: 0, flash: 0 }, game.start()); }
function hub() { netClose(); stopGuide(); solo = false; nameSides(); game = G = null; mode = 'hub'; show('hub'); refreshHub(); clearTimeout(hub.rest); hub.rest = setTimeout(() => { if (mode === 'hub') closeMic(); }, 60000); }
function refreshHub() { for (const e of document.querySelectorAll('[data-best]')) { const b = bestOf(e.dataset.best); e.textContent = b ? `${T.best} ${b}` : ''; } }
function openGame(id) { game = GAMES[id]; game.id = id; newRound(); introGame(); }
function introGame(note) { menu('gready', game.name, note || T[game.how], T.play); }
async function gameGo() {
  if (mode === 'gpause') { mode = 'game'; show(); return; }
  const now = game; $('go').disabled = true;
  try { await openMic(); keepAwake(); } catch (e) { if (game === now) $('md').textContent = micError(e); $('go').disabled = false; return; }
  $('go').disabled = false; if (game !== now) return;
  if (game.pitch && players[0].low === null) calibrate(0); else playGame();
}
function playGame() { stopGuide(); newRound(); mode = 'game'; show(); }
function gameEnd() {
  G.flash = 0;
  const old = bestOf(game.id), s = G.score; if (s > old) store.set('best-' + game.id, s);
  menu('gover', `${T.score} ${s}`, s > old ? `★ ${T.best} ${s} ★` : `${T.best} ${old}`, T.replay); game.over?.();
}
function gameTick(dt, now) { G.t += dt; G.flash = Math.max(0, G.flash - dt); mouthNow(); game.tick(dt, now); }
function gameDraw() { game.draw(); if (G.flash) { g.fillStyle = `rgba(244,68,46,${G.flash * .7})`; g.fillRect(0, 0, W, H); } }

/* ---------- Vignettes du menu ---------- */
const sv = (skin, x, y, s, mouth = 7) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="-25" width="40" height="50" rx="19" fill="${skin}"/><circle cx="-7" cy="-8" r="6" fill="#fff"/><circle cx="9" cy="-8" r="6" fill="#fff"/><circle cx="-5" cy="-8" r="3.2" fill="#1b1033"/><circle cx="11" cy="-8" r="3.2" fill="#1b1033"/><ellipse cx="2" cy="9" rx="7" ry="${mouth}" fill="#1b1033"/></g>`;
const ART = {
  pong: `<rect x="60" width="60" height="100" fill="#2a3fd6"/><path d="M60 0v100" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>${sv(PEACH, 18, 58, .85)}${sv(ICE_SKIN, 102, 42, .85, 2)}<circle cx="66" cy="50" r="7" fill="#ffd23f"/>`,
  fly: `<circle cx="98" cy="20" r="11" fill="#ffe9a8"/><g fill="none" stroke="#ffd23f" stroke-width="5"><ellipse cx="78" cy="44" rx="7" ry="17"/><ellipse cx="106" cy="62" rx="7" ry="17"/></g><ellipse cx="20" cy="60" rx="15" ry="6" fill="#fff" transform="rotate(-25 20 60)"/>${sv(PEACH, 38, 56, .85)}`,
  dragon: `<circle cx="22" cy="20" r="10" fill="#ffe9a8"/><ellipse cx="88" cy="66" rx="36" ry="24" fill="#23b27b"/><path d="M66 48l6-14 8 12 6-14 8 13 7-12 5 16z" fill="#ffb52e"/><ellipse cx="54" cy="58" rx="19" ry="15" fill="#23b27b"/><ellipse cx="50" cy="52" rx="6" ry="7" fill="#fff"/><ellipse cx="48" cy="53" rx="2.2" ry="5" fill="#f4442e"/><rect y="86" width="120" height="14" fill="#21174a"/>${sv(PEACH, 18, 74, .6, 2)}`,
  hop: `<circle cx="92" cy="26" r="13" fill="#ffe08a"/><rect y="78" width="120" height="22" fill="#7a2b3d"/><rect x="74" y="42" width="12" height="38" rx="6" fill="#1c9c6b"/><rect x="62" y="52" width="7" height="14" rx="3.5" fill="#1c9c6b"/><rect x="64" y="61" width="14" height="6" rx="3" fill="#1c9c6b"/>${sv(PEACH, 36, 38, .8)}`,
  zen: `<circle cx="60" cy="42" r="36" fill="#ff93a9"/><path d="M0 76q60 12 120 0" fill="none" stroke="#1b1033" stroke-width="3"/><g transform="rotate(8 60 80)"><path d="M14 58q46-14 92 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="14" cy="58" r="5" fill="#ffd23f"/><circle cx="106" cy="58" r="5" fill="#ffd23f"/>${sv(ICE_SKIN, 60, 56, .9)}</g>`,
  echo: `<path d="M6 88h30M34 72h30M60 56h30M88 40h28" stroke="#5a3417" stroke-width="5" stroke-linecap="round"/>${sv(BIRDS[0], 21, 70, .6, 2)}${sv(BIRDS[1], 49, 54, .6)}${sv(BIRDS[2], 75, 38, .6, 2)}${sv(BIRDS[3], 102, 22, .6, 2)}`,
};
const TILES = [['pong', 'La La Pong', '#f4442e'], ...Object.entries(GAMES).map(([id, x]) => [id, x.name, x.color])];
const tilesHTML = () => TILES.map(([id, name, c]) => `<button class="tile" data-game="${id}" style="background:${c}"><svg viewBox="0 0 120 100" aria-hidden="true">${ART[id]}</svg><b>${name}</b><small data-best="${id}"></small></button>`).join('');
