// Patang Wars – prototype v0.1
// Pure Canvas 2D, koi external library nahi.
(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = (id) => document.getElementById(id);

  const ui = {
    hud: $('hud'), time: $('hudTime'), score: $('hudScore'), lives: $('hudLives'), wind: $('windArrow'),
    pech: $('pech'), barYou: $('barYou'), barEnemy: $('barEnemy'), barTension: $('barTension'), pechHint: $('pechHint'),
    banner: $('banner'), menu: $('menu'), over: $('over'),
    overTitle: $('overTitle'), overScore: $('overScore'), overMsg: $('overMsg'),
  };

  // ---------- Config ----------
  const ROUND_TIME = 90;
  const MAX_LIVES = 3;
  const WIND_CHANGE = 15;
  const KITE_COLORS = ['#e8436b', '#1f9e8f', '#7b3fe4', '#2d6cdf', '#3aa845', '#d94f1e'];

  // ---------- State ----------
  let W = 0, H = 0, DPR = 1, groundY = 0;
  let state = 'menu'; // menu | play | over
  let player, enemies = [], particles = [], clouds = [], roofs = [];
  let timeLeft, score, lives, wind, windTimer, pech, elapsed, bannerTimer = 0;
  const pointer = { down: false, x: 0, y: 0 };

  // ---------- Audio (Web Audio, synthesized) ----------
  let actx = null;
  function audio() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function beep(freq, dur, type = 'sine', vol = 0.08, slide = 0) {
    const a = actx; if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  }
  const sfx = {
    pull: () => beep(300 + Math.random() * 120, 0.06, 'triangle', 0.05, -120),
    pech: () => { beep(520, 0.12, 'square', 0.04); setTimeout(() => beep(660, 0.12, 'square', 0.04), 90); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'triangle', 0.08), i * 90)); },
    lose: () => beep(300, 0.5, 'sawtooth', 0.05, -220),
    dhol: () => { beep(90, 0.18, 'sine', 0.18, -40); },
  };

  // ---------- Helpers ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  function segIntersect(p1, p2, p3, p4) {
    const d = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x);
    if (Math.abs(d) < 1e-6) return null;
    const t = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / d;
    const u = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / d;
    if (t > 0.05 && t < 0.97 && u > 0.05 && u < 0.97) return { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
    return null;
  }

  // Dor ko sag ke saath curve banao (anchor → kite)
  function stringPoints(k, n = 10) {
    const ax = k.ax, ay = k.ay, bx = k.x, by = k.y + 10;
    const len = dist(ax, ay, bx, by);
    const sag = Math.min(60, len * 0.12) + wind.x * 10;
    const cx = (ax + bx) / 2 + wind.x * 25, cy = (ay + by) / 2 + sag;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, it = 1 - t;
      pts.push({ x: it * it * ax + 2 * it * t * cx + t * t * bx, y: it * it * ay + 2 * it * t * cy + t * t * by });
    }
    return pts;
  }

  function stringsCross(a, b) {
    const pa = stringPoints(a, 8), pb = stringPoints(b, 8);
    for (let i = 0; i < pa.length - 1; i++)
      for (let j = 0; j < pb.length - 1; j++) {
        const hit = segIntersect(pa[i], pa[i + 1], pb[j], pb[j + 1]);
        if (hit) return hit;
      }
    return null;
  }

  // ---------- World setup ----------
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    groundY = H * 0.82;
    buildRoofs();
    if (player) { player.ax = W * 0.5; player.ay = roofTop(W * 0.5) - 26; }
    enemies.forEach((e) => { e.ax = clamp(e.ax, 20, W - 20); e.ay = roofTop(e.ax) - 24; });
  }

  function buildRoofs() {
    roofs = [];
    let x = -20;
    while (x < W + 40) {
      const w = rand(70, 130);
      roofs.push({ x, w, h: rand(H * 0.12, H * 0.24), tank: Math.random() < 0.35, color: Math.random() < 0.5 ? '#c4744a' : '#b8653d' });
      x += w + rand(-6, 4);
    }
    clouds = Array.from({ length: 6 }, () => ({ x: rand(0, W), y: rand(H * 0.05, H * 0.45), s: rand(0.6, 1.4), v: rand(4, 12) }));
  }
  function roofTop(x) {
    const r = roofs.find((r) => x >= r.x && x <= r.x + r.w);
    return r ? H - r.h : groundY;
  }

  function makeKite(ax, color, isPlayer) {
    const ay = roofTop(ax) - (isPlayer ? 26 : 24);
    return {
      ax, ay, x: ax + rand(-20, 20), y: ay - 120, vx: 0, vy: 0,
      color, isPlayer, alive: true, falling: false, rot: 0, vr: 0,
      maxLen: Math.min(H * 0.78, 620), tailPhase: rand(0, 6),
      ai: isPlayer ? null : { tx: 0, ty: 0, timer: 0, aggro: rand(0.4, 0.9) },
      respawn: 0,
    };
  }

  function spawnEnemy() {
    const side = Math.random() < 0.5 ? rand(W * 0.06, W * 0.36) : rand(W * 0.64, W * 0.94);
    const used = new Set(enemies.map((e) => e.color));
    const color = KITE_COLORS.find((c) => !used.has(c)) || KITE_COLORS[0];
    const e = makeKite(side, color, false);
    e.y = e.ay - rand(150, 260);
    enemies.push(e);
  }

  function difficulty() { return 1 + score * 0.12 + elapsed / 60; }

  function startGame() {
    audio(); sfx.dhol();
    state = 'play';
    timeLeft = ROUND_TIME; score = 0; lives = MAX_LIVES; elapsed = 0;
    wind = { x: rand(0.4, 1) * (Math.random() < 0.5 ? -1 : 1) };
    windTimer = WIND_CHANGE;
    pech = null; particles = []; enemies = [];
    player = makeKite(W * 0.5, '#ffc43d', true);
    player.y = player.ay - 200;
    spawnEnemy(); spawnEnemy();
    ui.menu.hidden = true; ui.over.hidden = true; ui.hud.hidden = false; ui.pech.hidden = true;
    updateHud();
    showBanner('Udao!', false, 900);
  }

  function endGame() {
    state = 'over';
    pech = null; ui.pech.hidden = true; ui.hud.hidden = true;
    ui.overTitle.textContent = lives <= 0 ? 'Dor Khatam' : 'Samay Khatam';
    ui.overScore.textContent = score;
    const rank = score >= 12 ? 'Aasmaan ka Raja' : score >= 8 ? 'Ustaad' : score >= 5 ? 'Patangbaaz' : score >= 2 ? 'Shaukeen' : 'Naya Khiladi';
    ui.overMsg.textContent = `patang kaati · Rank: ${rank}`;
    ui.over.hidden = false;
  }

  // ---------- Banner ----------
  function showBanner(text, bad, ms = 1100) {
    ui.banner.textContent = text;
    ui.banner.classList.toggle('bad', !!bad);
    ui.banner.classList.add('show');
    bannerTimer = ms / 1000;
  }

  function updateHud() {
    ui.time.textContent = Math.ceil(timeLeft);
    ui.score.textContent = score;
    ui.lives.textContent = '♦'.repeat(Math.max(0, lives)) || '0';
    ui.wind.style.transform = `scaleX(${wind.x >= 0 ? 1 : -1}) scale(${0.8 + Math.abs(wind.x) * 0.5})`;
  }

  // ---------- Input ----------
  function setPointer(e) {
    const t = e.touches ? e.touches[0] : e;
    if (!t) return;
    pointer.x = t.clientX; pointer.y = t.clientY;
  }
  function onDown(e) {
    if (state !== 'play') return;
    if (e.cancelable) e.preventDefault();
    audio();
    setPointer(e);
    pointer.down = true;
    if (pech) pullTap();
  }
  function onMove(e) { if (state === 'play') { if (e.cancelable) e.preventDefault(); setPointer(e); } }
  function onUp() { pointer.down = false; }
  canvas.addEventListener('touchstart', onDown, { passive: false });
  canvas.addEventListener('touchmove', onMove, { passive: false });
  canvas.addEventListener('touchend', onUp);
  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  window.addEventListener('keydown', (e) => { if (e.code === 'Space' && state === 'play' && pech) { e.preventDefault(); pullTap(); } });
  $('startBtn').addEventListener('click', startGame);
  $('againBtn').addEventListener('click', startGame);
  window.addEventListener('resize', resize);

  // ---------- Pech (fight) ----------
  function startPech(enemy, at) {
    pech = { enemy, you: 0, them: 0, tension: 20, at, t: 0 };
    ui.pech.hidden = false;
    sfx.pech();
    showBanner('PECH!', false, 700);
  }

  function pullTap() {
    if (!pech) return;
    const heightBonus = player.y < pech.enemy.y - 15 ? 1.3 : 1;
    pech.you += 6.5 * heightBonus;
    pech.tension += 11;
    sfx.pull();
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
  }

  function updatePech(dt) {
    const p = pech;
    p.t += dt;
    p.tension = Math.max(0, p.tension - 32 * dt);
    const rate = 9 + difficulty() * 4.5;
    const enemyHeight = pech.enemy.y < player.y - 15 ? 1.25 : 1;
    p.them += rate * enemyHeight * dt * (0.7 + Math.random() * 0.6);
    ui.barYou.style.width = Math.min(100, p.you) + '%';
    ui.barEnemy.style.width = Math.min(100, p.them) + '%';
    ui.barTension.style.width = Math.min(100, p.tension) + '%';
    ui.barTension.style.background = p.tension > 80 ? 'var(--rose)' : p.tension > 55 ? 'var(--marigold)' : 'var(--teal)';
    ui.pechHint.textContent = p.tension > 80 ? 'Ruko! Dor tootne wali hai' : player.y < p.enemy.y - 15 ? 'Height bonus mil raha hai' : 'Zyada tezi = dor tootegi. Laal se bacho.';

    if (p.tension >= 100) return resolvePech(false, 'Dor Tooti!');
    if (p.you >= 100) return resolvePech(true);
    if (p.them >= 100) return resolvePech(false, 'Kat Gayi!');
  }

  function resolvePech(won, msg) {
    const enemy = pech.enemy, at = pech.at;
    pech = null; ui.pech.hidden = true;
    if (won) {
      score++;
      cutKite(enemy, at);
      showBanner('BO KATA!');
      sfx.win();
      burst(at.x, at.y, 36);
      setTimeout(() => { if (state === 'play' && enemies.filter((e) => e.alive).length < maxEnemies()) spawnEnemy(); }, 1200);
    } else {
      lives--;
      cutKite(player, at);
      player.respawn = 1.6;
      showBanner(msg, true);
      sfx.lose();
      if (lives <= 0) setTimeout(() => state === 'play' && endGame(), 1300);
    }
    updateHud();
  }

  function maxEnemies() { return Math.min(4, 2 + Math.floor(score / 3)); }

  function cutKite(k, at) {
    k.alive = false; k.falling = true; k.vx = wind.x * 40 + rand(-30, 30); k.vy = -40; k.vr = rand(-3, 3);
    k.cutAt = { x: at.x, y: at.y };
  }

  function burst(x, y, n) {
    const cols = ['#ffc43d', '#ff8a1f', '#e8436b', '#fff6e6', '#1f9e8f'];
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), s = rand(60, 260);
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rand(0.8, 1.5), c: cols[i % cols.length], r: rand(2, 5) });
    }
  }

  // ---------- Update ----------
  function constrain(k) {
    const d = dist(k.ax, k.ay, k.x, k.y);
    if (d > k.maxLen) { const f = k.maxLen / d; k.x = k.ax + (k.x - k.ax) * f; k.y = k.ay + (k.y - k.ay) * f; }
    k.x = clamp(k.x, 16, W - 16);
    k.y = clamp(k.y, 56, k.ay - 40);
  }

  function updateKiteFlight(k, tx, ty, steering, dt, power) {
    if (steering) {
      k.vx += (tx - k.x) * power * dt;
      k.vy += (ty - k.y) * power * dt;
    } else {
      k.vy += 55 * dt; // dheere neeche
    }
    k.vx += wind.x * 38 * dt;
    k.vx *= Math.pow(0.12, dt); k.vy *= Math.pow(0.12, dt);
    k.x += k.vx * dt; k.y += k.vy * dt;
    constrain(k);
    k.tailPhase += dt * 6;
  }

  function updateFalling(k, dt) {
    k.vy += 60 * dt; k.vy = Math.min(k.vy, 90);
    k.vx += (wind.x * 50 - k.vx) * dt;
    k.x += k.vx * dt + Math.sin(k.tailPhase) * 20 * dt; k.y += k.vy * dt;
    k.rot += k.vr * dt; k.tailPhase += dt * 4;
  }

  function updateAI(e, dt) {
    const ai = e.ai;
    ai.timer -= dt;
    if (ai.timer <= 0) {
      ai.timer = rand(1.2, 2.6);
      if (player.alive && Math.random() < ai.aggro) {
        // player ki dor ke beech ke paas jao taaki cross ho
        const sp = stringPoints(player, 6);
        const p = sp[Math.floor(rand(2, 5))];
        ai.tx = p.x + rand(-90, 90) + (e.ax < player.ax ? 70 : -70);
        ai.ty = Math.min(p.y, player.y) - rand(0, 80);
      } else {
        ai.tx = e.ax + rand(-W * 0.3, W * 0.3); ai.ty = rand(H * 0.12, H * 0.45);
      }
    }
    updateKiteFlight(e, ai.tx, ai.ty, true, dt, 0.9 + difficulty() * 0.15);
  }

  let pechCooldown = 0;
  function update(dt) {
    clouds.forEach((c) => { c.x += c.v * Math.sign(wind ? wind.x || 1 : 1) * dt; if (c.x > W + 120) c.x = -120; if (c.x < -120) c.x = W + 120; });
    if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) ui.banner.classList.remove('show'); }
    particles.forEach((p) => { p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter((p) => p.life > 0);

    if (state !== 'play') { idleMenu(dt); return; }

    elapsed += dt;
    timeLeft -= dt;
    windTimer -= dt;
    if (windTimer <= 0) {
      windTimer = WIND_CHANGE;
      const old = Math.sign(wind.x);
      wind.x = rand(0.3, 1) * (Math.random() < 0.6 ? -old : old);
      showBanner('Hawa badli', false, 800);
    }
    if (timeLeft <= 0) { timeLeft = 0; updateHud(); endGame(); return; }

    // Player
    if (player.alive) {
      if (pech) { player.vx *= 0.9; player.vy *= 0.9; player.x += Math.sin(elapsed * 20) * 0.6; constrain(player); }
      else updateKiteFlight(player, pointer.x, pointer.y - 30, pointer.down, dt, 3.2);
    } else {
      updateFalling(player, dt);
      player.respawn -= dt;
      if (player.respawn <= 0 && lives > 0) {
        const fresh = makeKite(W * 0.5, '#ffc43d', true);
        fresh.y = fresh.ay - 140;
        player = fresh;
        showBanner('Nayi patang', false, 700);
      }
    }

    // Enemies
    enemies.forEach((e) => {
      if (e.alive) { if (pech && pech.enemy === e) { e.vx *= 0.9; e.vy *= 0.9; } else updateAI(e, dt); }
      else updateFalling(e, dt);
    });
    enemies = enemies.filter((e) => e.alive || e.y < H + 60);
    if (enemies.filter((e) => e.alive).length < maxEnemies() && Math.random() < dt * 0.25) spawnEnemy();

    // Pech detection
    pechCooldown -= dt;
    if (pech) updatePech(dt);
    else if (player.alive && pechCooldown <= 0) {
      for (const e of enemies) {
        if (!e.alive) continue;
        const hit = stringsCross(player, e);
        if (hit) { startPech(e, hit); pechCooldown = 0.8; break; }
      }
    }

    if (Math.floor(timeLeft) !== Math.floor(timeLeft + dt)) updateHud();
  }

  // Menu background: patangein apne aap udti hain
  let menuKites = [];
  function idleMenu(dt) {
    if (!wind) wind = { x: 0.6 };
    if (!menuKites.length) {
      menuKites = [0.2, 0.5, 0.8].map((f, i) => { const k = makeKite(W * f, ['#ffc43d', '#e8436b', '#1f9e8f'][i], i === 1); k.ai = { tx: 0, ty: 0, timer: 0, aggro: 0 }; return k; });
    }
    menuKites.forEach((k) => {
      k.ai.timer -= dt;
      if (k.ai.timer <= 0) { k.ai.timer = rand(1.5, 3); k.ai.tx = k.ax + rand(-120, 120); k.ai.ty = rand(H * 0.12, H * 0.4); }
      updateKiteFlight(k, k.ai.tx, k.ai.ty, true, dt, 0.8);
    });
  }

  // ---------- Render ----------
  function drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#6fa8dc');
    g.addColorStop(0.45, '#f6c48a');
    g.addColorStop(0.8, '#f4955a');
    g.addColorStop(1, '#e0743f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Sooraj
    const sx = W * 0.78, sy = H * 0.58;
    const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 140);
    sg.addColorStop(0, 'rgba(255,240,190,1)'); sg.addColorStop(0.3, 'rgba(255,214,140,.7)'); sg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 140, 0, Math.PI * 2); ctx.fill();
    // Baadal
    ctx.fillStyle = 'rgba(255,246,230,.55)';
    clouds.forEach((c) => {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 50 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 28 * c.s, c.y - 8 * c.s, 30 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCity() {
    // door ki skyline
    ctx.fillStyle = 'rgba(150,80,60,.35)';
    for (let i = 0; i < W; i += 46) {
      const h = 40 + ((i * 37) % 70);
      ctx.fillRect(i, H - roofs[0].h - h * 0.6 - 30, 40, h + 200);
      if (i % 184 === 0) { ctx.beginPath(); ctx.arc(i + 20, H - roofs[0].h - h * 0.6 - 30, 16, Math.PI, 0); ctx.fill(); }
    }
    // chhatein
    roofs.forEach((r) => {
      const top = H - r.h;
      ctx.fillStyle = r.color; ctx.fillRect(r.x, top, r.w, r.h);
      ctx.fillStyle = 'rgba(43,26,18,.25)'; ctx.fillRect(r.x, top, r.w, 6);
      ctx.fillStyle = 'rgba(255,230,190,.35)';
      for (let wy = top + 22; wy < H - 10; wy += 30) for (let wx = r.x + 12; wx < r.x + r.w - 16; wx += 26) ctx.fillRect(wx, wy, 10, 14);
      if (r.tank) { ctx.fillStyle = '#2b1a12'; ctx.fillRect(r.x + r.w - 34, top - 22, 24, 22); }
    });
  }

  function drawFlyer(k) {
    if (k.falling) return;
    ctx.fillStyle = '#2b1a12';
    const x = k.ax, y = k.ay;
    ctx.beginPath(); ctx.arc(x, y - 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 4, y - 8, 8, 22);
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + (k.x > x ? 8 : -8), y - 12); ctx.stroke();
    if (k.isPlayer) { ctx.fillStyle = k.color; ctx.beginPath(); ctx.arc(x, y - 20, 3, 0, Math.PI * 2); ctx.fill(); }
  }

  function drawString(k) {
    ctx.lineWidth = k.isPlayer ? 1.6 : 1.2;
    ctx.strokeStyle = k.isPlayer ? 'rgba(255,255,255,.9)' : 'rgba(43,26,18,.55)';
    ctx.beginPath();
    if (k.falling) {
      if (k.cutAt) { ctx.moveTo(k.x, k.y + 10); ctx.quadraticCurveTo(k.x + 10, k.y + 40, k.x - 6, k.y + 70); }
    } else {
      const pts = stringPoints(k, 16);
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
  }

  function drawKite(k) {
    const s = k.isPlayer ? 1.1 : 1;
    ctx.save();
    ctx.translate(k.x, k.y);
    const tilt = k.falling ? k.rot : clamp(k.vx * 0.004, -0.4, 0.4) + Math.sin(k.tailPhase * 0.7) * 0.05;
    ctx.rotate(tilt);
    ctx.scale(s, s);
    // poonch
    ctx.strokeStyle = k.color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 26);
    for (let i = 1; i <= 6; i++) ctx.lineTo(Math.sin(k.tailPhase + i) * 6, 26 + i * 6);
    ctx.stroke();
    // body (diamond)
    ctx.fillStyle = k.color;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(22, 0); ctx.lineTo(0, 26); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(22, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(43,26,18,.18)';
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(-22, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    // kaanp (spine)
    ctx.strokeStyle = 'rgba(43,26,18,.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 26); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, -12, 22, 0); ctx.stroke();
    // chhota phool design
    ctx.fillStyle = k.isPlayer ? '#e8436b' : '#fff6e6';
    ctx.beginPath(); ctx.arc(0, 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (k.isPlayer && !k.falling) {
      ctx.strokeStyle = 'rgba(255,246,230,.8)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.arc(k.x, k.y, 34, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  function drawPechSpark() {
    if (!pech) return;
    const { x, y } = pech.at;
    const r = 8 + Math.sin(pech.t * 30) * 3;
    ctx.fillStyle = 'rgba(255,240,180,.9)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,138,31,.9)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = pech.t * 6 + i;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); ctx.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); ctx.stroke();
    }
  }

  function render() {
    drawSky();
    drawCity();
    const kites = state === 'play' ? [...enemies, player] : menuKites;
    kites.forEach(drawFlyer);
    kites.forEach(drawString);
    if (pech) { const h = stringsCross(player, pech.enemy); if (h) pech.at = h; }
    kites.forEach(drawKite);
    drawPechSpark();
    particles.forEach((p) => { ctx.globalAlpha = clamp(p.life, 0, 1); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.r, p.r * 1.6); });
    ctx.globalAlpha = 1;
  }

  // ---------- Loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  // Testing ke liye chhota hook
  window.__patang = {
    get state() { return state; },
    get score() { return score; },
    get lives() { return lives; },
    get pech() { return !!pech; },
    start: startGame,
    tap: pullTap,
  };

  resize();
  requestAnimationFrame(frame);
})();
