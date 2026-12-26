/* La La Pong : le décor en 3D. Un petit théâtre vu de face ; la hauteur à l'écran reste exactement
   celle du jeu (plan z = 0). Lit l'état de index.html (mode, players, ball, turn...) sans jamais le modifier. */
function makeScene(canvas) {
  const T3 = THREE, HOT = ['#ff5238', '#3552f2'], BODY = ['#ffa184', '#93b1ff'], YELLOW = '#ffc91f', INKY = '#1b1033';
  const gl = new T3.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T3.PCFShadowMap; gl.toneMapping = T3.NeutralToneMapping; gl.toneMappingExposure = 1;
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, 1, 80), pm = new T3.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new T3.RoomEnvironment(), .04).texture; scene.environmentIntensity = .42; pm.dispose();
  scene.add(new T3.HemisphereLight('#fff4e4', '#7a4a8a', .9));
  const sun = new T3.DirectionalLight('#fff2dc', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  const clay = (color, o) => new T3.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .35, clearcoatRoughness: .35, ...o });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const m = new T3.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const ball1 = new T3.SphereGeometry(1, 32, 24), lerp = (a, b, k) => a + (b - a) * k, lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const DEEP = -4.5, TOP = 5.25, BARS = 5;
  let vw = 10, wide = false, pixel = 0;

  /* Salle : chaque moitié a sa couleur, assombrie quand ce n'est pas son tour. */
  const box = new T3.BoxGeometry(1, 1, 1), barGeo = new T3.RoundedBoxGeometry(1, 6, 1, 4, .3);
  const halves = [0, 1].map(i => {
    const wall = new T3.MeshStandardMaterial({ roughness: .85, envMapIntensity: .55 }), floor = new T3.MeshStandardMaterial({ roughness: .6 }), bar = clay('#fff');
    return { wall, floor, bar, back: add(scene, box, wall), low: add(scene, box, floor), high: add(scene, box, wall), side: add(scene, box, wall),
      bars: Array.from({ length: BARS }, () => add(scene, barGeo, bar)), lit: 1, tint: new T3.Color(HOT[i]) };
  });
  for (const h of halves) for (const m of [h.back, h.low, h.high, h.side]) m.castShadow = false;

  /* Filet de billes, lignes des douze notes. */
  const net3 = new T3.InstancedMesh(new T3.CapsuleGeometry(.07, .26, 4, 12), clay('#ffffff'), 13), put = new T3.Object3D(); net3.castShadow = true; scene.add(net3);
  for (let i = 0; i < 13; i++) { put.position.set(0, (i - 6) * .8, 0); put.updateMatrix(); net3.setMatrixAt(i, put.matrix); }
  const rungs = Array.from({ length: 13 }, (_, k) => { const m = add(scene, box, new T3.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: k % 12 ? .3 : .85, depthWrite: false }), 0, 0, -.05); m.castShadow = m.receiveShadow = false; return m; });

  /* Scores géants accrochés au mur du fond. */
  const boards = [0, 1].map(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new T3.CanvasTexture(c); tex.colorSpace = T3.SRGBColorSpace;
    const m = add(scene, new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), 0, 0, DEEP + .1); m.castShadow = m.receiveShadow = false; return { c, tex, m, now: '' };
  });
  function paintScore(b, n, i) {
    const key = n + document.fonts.status; if (b.now === key) return; b.now = key;
    const x = b.c.getContext('2d'); x.clearRect(0, 0, 256, 256); x.font = '400 210px "Lilita One",Rubik,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = i ? '#16248a' : '#a51f10'; for (let k = 14; k > 0; k--) x.fillText(n, 124 + k * .7, 134 + k);
    x.fillStyle = '#fff'; x.fillText(n, 124, 134); b.tex.needsUpdate = true;
  }

  /* Les deux chanteurs, en pâte à modeler. */
  const dark = clay(INKY, { roughness: .25 }), white = clay('#ffffff', { roughness: .2 }), mouthMat = new T3.MeshStandardMaterial({ color: '#4a0b26', roughness: .8 }), tongue = clay('#ff5b78');
  const capsule = new T3.CapsuleGeometry(.55, 1.4, 14, 36), smileGeo = new T3.TorusGeometry(.17, .035, 10, 24, 2.3), browGeo = new T3.CapsuleGeometry(.032, .17, 4, 10);
  const singers = [0, 1].map(i => {
    const root = new T3.Group(), skin = clay(BODY[i]), edge = clay(i ? '#6a8cf5' : '#f47b5c'), blush = new T3.MeshStandardMaterial({ color: i ? '#ff9fcf' : '#ff5f6d', roughness: .8 });
    scene.add(root); add(root, capsule, skin);
    const eyes = [-1, 1].map(k => { const e = new T3.Group(); e.position.set(k * .235, .36, .44); root.add(e); add(e, ball1, white, 0, 0, 0, .205, .235, .13); const p = add(e, ball1, dark, 0, 0, .1, .11, .13, .05); add(p, ball1, new T3.MeshBasicMaterial({ color: '#fff' }), -.35, .4, .75, .3); return { e, p }; });
    const brows = [-1, 1].map(k => { const b = add(root, browGeo, edge, k * .24, .69, .5); b.rotation.z = Math.PI / 2 - k * .12; return b; });
    for (const k of [-1, 1]) add(root, ball1, blush, k * .37, .05, .385, .1, .065, .05).castShadow = false;
    const mouth = add(root, ball1, mouthMat, 0, -.16, .5, .2, .1, .09), tong = add(root, ball1, tongue, 0, -.2, .535, .12, .05, .065), smile = add(root, smileGeo, dark, 0, -.02, .535);
    smile.rotation.z = Math.PI + (Math.PI - 2.3) / 2;
    const hands = [-1, 1].map(k => add(root, ball1, edge, k * .74, -.35, .22, .17));
    if (i) { // bonnet à pompon
      const wool = clay('#ff5fa2', { roughness: .9, clearcoat: 0 }); add(root, new T3.SphereGeometry(.585, 32, 16, 0, 7, 0, 1.35), wool, 0, .76, 0); const cuff = add(root, new T3.TorusGeometry(.56, .1, 14, 36), clay('#ffd9ec', { roughness: .9, clearcoat: 0 }), 0, .89, 0); cuff.rotation.x = Math.PI / 2; add(root, ball1, white, 0, 1.42, 0, .18);
      for (const b of brows) b.position.y = .665;
    } else { // casque
      const gold = clay(YELLOW), arc = add(root, new T3.TorusGeometry(.63, .075, 14, 40, Math.PI), dark, 0, .68, 0); arc.scale.y = 1.05;
      for (const k of [-1, 1]) { const cup = add(root, new T3.CapsuleGeometry(.2, .1, 8, 20), gold, k * .62, .52, 0); cup.rotation.z = Math.PI / 2; add(root, ball1, dark, k * .8, .52, 0, .06, .12, .12); }
    }
    return { root, skin, eyes, brows, mouth, tong, smile, hands, x: 0, y: 0, z: 0, s: 1, w: 1, turn: 0, vy: 0, squash: 0, blink: 2 + i, joy: 0, show: 1 };
  });

  /* Balle, traînée, éclats. */
  const orb = add(scene, ball1, clay(YELLOW, { roughness: .22, clearcoat: 1, emissive: '#ff9d00', emissiveIntensity: .18 }));
  const trail = Array.from({ length: 9 }, (_, k) => { const m = add(scene, ball1, new T3.MeshBasicMaterial({ color: '#ffd84d', transparent: true, opacity: .05 + k * .035, depthWrite: false })); m.castShadow = false; return m; });
  const BITS = 90, bits = new T3.InstancedMesh(new T3.RoundedBoxGeometry(.2, .2, .08, 2, .035), clay('#fff'), BITS), pool = Array.from({ length: BITS }, () => ({ life: 0 })); let nextBit = 0; bits.castShadow = true; bits.frustumCulled = false; scene.add(bits);
  const PAINT = ['#ffc91f', '#ffffff', '#ff5fa2', '#4fd6a8', '#93b1ff'].map(c => new T3.Color(c)); for (let i = 0; i < BITS; i++) bits.setColorAt(i, PAINT[i % 5]);
  function burst(x, y, n, dir, power) {
    if (calm) return;
    for (let k = 0; k < n; k++) Object.assign(pool[nextBit++ % BITS], { life: 1, x, y, z: .2, vx: dir * power * Math.random() + (Math.random() - .5) * power, vy: (Math.random() - .2) * power * 1.3, vz: (Math.random() - .4) * power * .6, r: Math.random() * 6 });
  }

  const wx = x => (x - .5) * vw, wy = y => (.5 - y) * 10, v3 = new T3.Vector3(), tmp = new T3.Color(), CREAM = new T3.Color('#fff'), NIGHT = new T3.Color('#1a0c38');
  let clock = 0, wasTurn = 0, wasMode = '', wasScore = 0, shake = 0, slow = 0, level = 0;

  function layout() {
    wide = W > H; pixel = Math.min(devicePixelRatio || 1, slow > 1 ? 1 : 2); gl.setPixelRatio(pixel); gl.setSize(W, H, false);
    vw = 10 * W / H; cam.aspect = W / H; cam.updateProjectionMatrix();
    const hw = vw / 2 + .3, long = 14, mid = DEEP + long / 2;
    halves.forEach((h, i) => {
      const s = i ? 1 : -1, set = (m, x, y, z, a, b, c) => { m.position.set(x, y, z); m.scale.set(a, b, c); };
      set(h.back, s * hw / 2, 0, DEEP - .5, hw, 12, 1); set(h.low, s * hw / 2, -TOP - .5, mid, hw, 1, long); set(h.high, s * hw / 2, TOP + .5, mid, hw, 1, long); set(h.side, s * (hw + .5), 0, mid, 1, 12, long);
      const step = hw / BARS; h.bars.forEach((b, k) => { b.position.x = s * step * (k + .5); b.position.z = DEEP + .75; b.scale.set(step * .74, 1, .9); });
      const size = Math.min(3.6, hw * .92); boards[i].m.scale.set(size, size, 1); boards[i].m.position.set(s * hw * .52, 2.55, DEEP + .1);
    });
    sun.position.set(-3.5, 8, 13); const c = sun.shadow.camera; c.left = -hw - 3; c.right = hw + 3; c.top = 9; c.bottom = -9; c.near = 1; c.far = 34; c.updateProjectionMatrix();
  }

  function pose(i) {
    const P = players[i], s = i ? 1 : -1, home3 = mode === 'home' || mode === 'online' || mode === 'wait';
    // Accueil : les deux chanteurs côte à côte, face au joueur. En jeu : chacun sur sa ligne.
    if (home3) return wide ? { x: -vw * .235 + s * Math.min(1.45, vw * .085), y: -.9, z: 1, s: Math.min(1.75, vw * .085), w: 1, turn: -s * .22 } : { x: s * Math.min(1.12, vw * .24), y: $('home').hidden ? 2.15 : -.38, z: 1, s: Math.min(1.36, vw * .3), w: 1, turn: -s * .2 };
    const w = lim(vw * .1, .74, 1.45) / 1.1, line = s * (.5 - PX) * vw;
    return { x: line + s * .5 * w, y: wy(P.y), z: 0, s: 1, w, turn: -s * .5 };
  }

  function step(dt, now) {
    clock += dt; const inGame = mode === 'play' || mode === 'pause', calib = mode === 'calib', home3 = mode === 'home' || mode === 'online' || mode === 'wait', k = 1 - Math.exp(-dt * 9);
    // Événements déduits de l'état du jeu.
    const total = players[0].score + players[1].score;
    if (mode === 'play' && wasMode === 'play') {
      if (turn !== wasTurn && total === wasScore && serve <= 0) { singers[wasTurn].squash = 1; shake = .12; burst(wx(ball.x), wy(ball.y), 10, wasTurn ? -1 : 1, 5); }
      if (total > wasScore) { shake = .35; burst(wx(turn ? .97 : .03), 0, 22, turn ? -1 : 1, 8); }
    }
    if (mode === 'over' && wasMode !== 'over') for (let i = 0; i < 3; i++) burst(wx(.25 + i * .25), -2, 26, 0, 13);
    wasTurn = turn; wasMode = mode; wasScore = total;
    const lead = players[1].score > players[0].score ? 1 : 0;

    level = lerp(level, inGame || calib ? Math.max(players[0].mouth, players[1].mouth) : .55, k);
    halves.forEach((h, i) => {
      h.lit = lerp(h.lit, inGame && i !== turn ? .42 : 1, k * .6); tmp.set(HOT[calib ? cal.p : i]); h.tint.lerp(tmp, k * .7);
      h.wall.color.copy(NIGHT).lerp(h.tint, h.lit); h.floor.color.copy(h.wall.color).lerp(CREAM, .1 * h.lit); h.bar.color.copy(h.wall.color).lerp(CREAM, .2 * h.lit);
      // L'égaliseur du fond danse avec la voix de celui qui chante.
      h.bars.forEach((b, n) => { const live = home3 || calib || i === turn ? level : .1, p = calm ? .5 : .5 + .5 * Math.sin(clock * (3.1 + n * .7) + n * 2.1 + i); b.position.y = lerp(b.position.y, -TOP - 3 + .45 + (n % 2 ? .5 : 0) + p * (.5 + live * 2.1), k); });
      boards[i].m.visible = !home3 && !calib; if (boards[i].m.visible) paintScore(boards[i], players[i].score, i);
      boards[i].m.material.opacity = .45 + .55 * h.lit;
    });
    net3.visible = !calib && !home3;
    const ladderOn = calib || inGame; rungs.forEach((m, n) => { m.visible = ladderOn; if (!ladderOn) return; m.position.set(calib ? 0 : (turn ? 1 : -1) * vw / 4, wy(yOf(n / 12)), -.05); m.scale.set(calib ? vw : vw / 2, n % 12 ? .025 : .055, .02); });

    singers.forEach((c, i) => {
      const P = players[i], to = pose(i), fast = mode === wasMode && inGame || calib, q = fast ? 1 - Math.exp(-dt * 40) : 1 - Math.exp(-dt * 6), y0 = c.y;
      const hide = calib && cal.p !== i;
      c.x = lerp(c.x, to.x, fast ? k : q); c.y = lerp(c.y, to.y, q); c.z = lerp(c.z, to.z, k); c.s = lerp(c.s, to.s, k); c.w = lerp(c.w, to.w, k); c.turn = lerp(c.turn, to.turn, k); c.show = lerp(c.show, hide ? 0 : 1, k);
      const v = dt ? (c.y - y0) / dt : 0; c.vy = lerp(c.vy, fast ? v : 0, .25); c.squash = Math.max(0, c.squash - dt * 4);
      c.joy = lerp(c.joy, mode === 'over' && i === lead ? 1 : 0, k);
      const open = home3 ? Math.max(0, Math.sin(clock * 3 + i * 2.6)) * .85 : mode === 'over' && i === lead ? .8 : P.mouth, bob = calm ? 0 : home3 ? Math.abs(Math.sin(clock * 3 + i * 1.3)) * .16 : c.joy * Math.abs(Math.sin(clock * 7)) * .7;
      const st = lim(Math.abs(c.vy) * .008, 0, .1), sq = Math.sin(c.squash * Math.PI) * .22, S = c.s * Math.max(.001, c.show);
      c.root.visible = c.show > .02; c.root.position.set(c.x + (i ? 1 : -1) * sq * .6, c.y + bob, c.z);
      c.root.scale.set(S * c.w * (1 - st - sq), S * (1 + st * .5 + sq * .3), S * c.w * (1 - st)); c.root.rotation.set(lim(-c.vy * .012, -.2, .2), c.turn, home3 && !calm ? Math.sin(clock * 1.7 + i * 2) * .05 : 0);
      // Regard : la balle en jeu, le joueur à l'accueil.
      const lx = calib ? 0 : lim((wx(ball.x) - c.x) * .3, -1, 1) * (home3 ? .35 : .55) + (home3 || calib ? 0 : (i ? -.3 : .3)), ly = calib ? 0 : lim((wy(ball.y) - c.y) * .3, -1, 1);
      c.blink -= dt; if (c.blink < -.13) c.blink = 2 + Math.random() * 3;
      for (const { e, p } of c.eyes) { e.scale.y = lerp(e.scale.y, c.blink < 0 ? .08 : 1, .6); p.position.x = lerp(p.position.x, lx * .075, .3); p.position.y = lerp(p.position.y, ly * .085, .3); }
      c.brows.forEach((b, n) => { b.position.y = (i ? .665 : .69) + open * .05; b.rotation.z = Math.PI / 2 - (n ? 1 : -1) * (mode === 'over' && i !== lead ? .5 : .12); });
      const sings = open > .14; c.mouth.visible = c.tong.visible = sings; c.smile.visible = !sings; const sad = mode === 'over' && i !== lead;
      c.smile.rotation.z = sad ? (Math.PI - 2.3) / 2 : Math.PI + (Math.PI - 2.3) / 2; c.smile.position.y = sad ? -.26 : -.02;
      c.mouth.scale.set(.17 + open * .06, .05 + open * .23, .09); c.tong.position.y = -.17 - open * .13; c.tong.scale.set(.12, .03 + open * .07, .055);
      c.hands.forEach((h, n) => { const g3 = n ? 1 : -1; h.position.y = -.35 + (c.joy ? c.joy * .8 : 0) + (sings && !calm ? Math.sin(clock * 9 + n * 2) * .07 + open * .16 : 0); h.position.x = g3 * (.74 + open * .05); });
      c.skin.color.set(BODY[i]).lerp(NIGHT, (1 - halves[i].lit) * .35);
    });

    const showBall = home3 || inGame, r = lim(Math.min(vw, 10) * .042, .24, .36);
    orb.visible = showBall;
    if (home3) { // à l'accueil, la balle saute d'une tête à l'autre
      const p = calm ? .5 : (clock * .55) % 2, u = p < 1 ? p : 2 - p, a = singers[0], b = singers[1], top = Math.max(a.y, b.y) + 1.62 * a.s; orb.position.set(lerp(a.x, b.x, u), top + Math.sin((p % 1) * Math.PI) * .42, 1.1); orb.scale.setScalar(.3);
    } else { orb.position.set(wx(ball.x), wy(ball.y), 0); const sp = Math.min(.25, Math.hypot(ball.vx, ball.vy) * .12); orb.rotation.z = Math.atan2(-ball.vy * 10, ball.vx * vw || 1e-6); orb.scale.set(r * (1 + sp), r * (1 - sp * .6), r * (1 - sp * .6)); }
    trail.forEach((m, n) => { const L = ball.trail.length, p = ball.trail[L - trail.length + n]; m.visible = !home3 && !calm && mode === 'play' && !!p; if (m.visible) { m.position.set(wx(p[0]), wy(p[1]), -.08); m.scale.setScalar(r * (.25 + .7 * n / trail.length)); } });

    pool.forEach((b, n) => {
      if (b.life > 0) { b.life -= dt * .75; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < -TOP + .1) { b.y = -TOP + .1; b.vy *= -.4; b.vx *= .7; b.vz *= .7; } b.z = Math.max(DEEP + 1.4, b.z); put.position.set(b.x, b.y, b.z); put.rotation.set(b.r + clock * 5, b.r * 2, clock * 4 + b.r); put.scale.setScalar(Math.min(1, b.life * 2.5)); } else put.scale.setScalar(0);
      put.updateMatrix(); bits.setMatrixAt(n, put.matrix);
    });
    bits.instanceMatrix.needsUpdate = true;

    shake = Math.max(0, shake - dt * 1.4); const j = calm ? 0 : shake;
    cam.position.set((calm ? 0 : Math.sin(clock * .5) * (home3 ? .5 : .12)) + Math.sin(clock * 71) * j * .5, .5 + Math.cos(clock * 83) * j * .4, 5.2 / Math.tan(Math.PI / 12)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  }

  let last = performance.now(), lag = 0, frames = 0;
  return {
    layout,
    draw(now) {
      const gap = now - last, dt = Math.min(.05, gap / 1000); last = now; step(dt, now); gl.render(scene, cam);
      // Téléphone trop lent : moins de pixels, puis plus d'ombres.
      frames++; if (gap < 600) lag = lag * .97 + gap * .03; if (lag > 26 && slow < 3 && frames > 60) { slow++; frames = 0; lag = 14; if (slow > 2) { gl.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } layout(); }
      return !(slow === 3 && frames > 60 && lag > 60); // faux : vraiment trop lent, on repasse au dessin à plat
    },
    at(x, y) { v3.set(wx(x), wy(y), 0).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; },
  };
}
