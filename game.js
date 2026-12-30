// Patang Wars – v0.4 (8 shehar, dukaan, music, save, 2-4 khiladi online, leaderboard)
// Pure Canvas 2D + Web Audio, koi external library nahi.
(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = (id) => document.getElementById(id);

  const ui = {
    hud: $('hud'), time: $('hudTime'), score: $('hudScore'), lives: $('hudLives'), wind: $('windArrow'), city: $('hudCity'),
    pech: $('pech'), pechTitle: $('pechTitle'), enemyName: $('enemyName'),
    barYou: $('barYou'), barEnemy: $('barEnemy'), barTension: $('barTension'), pechHint: $('pechHint'),
    banner: $('banner'),
    screens: { menu: $('menu'), map: $('map'), shop: $('shop'), over: $('over'), duel: $('duel'), board: $('board') },
    startBtn: $('startBtn'), playerList: $('playerList'), nameInput: $('nameInput'), boardBody: $('boardBody'),
    scoreLbl: $('hudScoreLbl'), livesLbl: $('hudLivesLbl'), roomCode: $('roomCode'), lobbyStatus: $('lobbyStatus'), joinInput: $('joinInput'), mapBtn: $('mapBtn'), againBtn: $('againBtn'),
    overTitle: $('overTitle'), overStars: $('overStars'), overScore: $('overScore'), overMsg: $('overMsg'), overCoins: $('overCoins'),
    nextBtn: $('nextBtn'), cities: $('cities'), shopItems: $('shopItems'), menuCoins: $('menuCoins'),
  };

  // ---------- Data ----------
  const KITES = [
    { id: 'guddi', name: 'Guddi', color: '#ffc43d', accent: '#e8436b', price: 0, control: 3.2, power: 1.0, lift: 1.0, pattern: 'dot' },
    { id: 'tukkal', name: 'Tukkal', color: '#ff7a1f', accent: '#fff6e6', price: 150, control: 3.7, power: 1.1, lift: 1.1, pattern: 'band' },
    { id: 'chil', name: 'Chil', color: '#2d6cdf', accent: '#ffc43d', price: 400, control: 4.3, power: 1.18, lift: 1.2, pattern: 'eye' },
    { id: 'pari', name: 'Pari', color: '#d63384', accent: '#fff6e6', price: 800, control: 4.8, power: 1.28, lift: 1.3, pattern: 'phulkari' },
    { id: 'shahi', name: 'Shahi Basant', color: '#f2c200', accent: '#1f6b3a', price: 1500, control: 5.4, power: 1.4, lift: 1.45, pattern: 'phulkari' },
  ];
  const MANJHA = [
    { id: 'sooti', name: 'Sooti Dor', color: '#ffffff', price: 0, sharp: 6.5, strength: 100, decay: 32 },
    { id: 'bareilly', name: 'Bareilly Cotton', color: '#ffd27a', price: 250, sharp: 7.6, strength: 115, decay: 36 },
    { id: 'panda', name: 'Panda Dhaga', color: '#ff9ec0', price: 600, sharp: 8.6, strength: 130, decay: 40 },
    { id: 'ustaad', name: 'Ustaad Special', color: '#9ef0d8', price: 1200, sharp: 9.8, strength: 148, decay: 46 },
  ];
  const CITIES = [
    { name: 'Ludhiana', note: 'Lohri ki shaam, apni gali se shuruaat', boss: 'Ustaad Gurpreet', sky: ['#6fa8dc', '#f6c48a', '#f4955a', '#e0743f'], roofs: ['#c4744a', '#b8653d'], far: 'rgba(150,80,60,.35)', sun: [0.78, 0.58] },
    { name: 'Amritsar', note: 'Sunehri subah, tez hawa', boss: 'Ustaad Harjeet', sky: ['#8ec5e8', '#fde3a7', '#f9c66a', '#e8a54a'], roofs: ['#d9a35b', '#c98f48'], far: 'rgba(170,120,60,.32)', sun: [0.22, 0.4] },
    { name: 'Jaipur', note: 'Gulabi shehar ki chhatein', boss: 'Ustaad Rathore', sky: ['#7fb3e0', '#f7c6c7', '#f29a9a', '#d9707a'], roofs: ['#e0918a', '#cf7c76'], far: 'rgba(170,80,90,.3)', sun: [0.7, 0.45] },
    { name: 'Ahmedabad', note: 'Uttarayan, aasmaan patangon se bhara', boss: 'Ustaad Patel', sky: ['#3d8fd6', '#8cc9f0', '#cde9f7', '#f2dcb0'], roofs: ['#c9a27a', '#b88f66'], far: 'rgba(90,110,140,.3)', sun: [0.5, 0.2] },
    { name: 'Delhi', note: 'Purani Dilli, sabse bade khiladi', boss: 'Badshah Mirza', sky: ['#3b3f7a', '#8a5a9e', '#e08a7a', '#f2a65a'], roofs: ['#7a4a5a', '#6a3f4e'], far: 'rgba(60,40,80,.4)', sun: [0.3, 0.62] },
    { name: 'Lucknow', note: 'Nawabon ka shehar, Jamghat ki patangbazi', boss: 'Nawab Mirza', sky: ['#4a5d9e', '#c9a0c9', '#f0c08a', '#e89a5a'], roofs: ['#d8b98a', '#c6a576'], far: 'rgba(110,80,110,.38)', sun: [0.62, 0.55], mark: 'imambara' },
    { name: 'Hyderabad', note: 'Sankranti ki dopahar, Charminar ke paas', boss: 'Ustaad Hashmi', sky: ['#2f86c9', '#7cc0e8', '#f5d9a8', '#f0b070'], roofs: ['#c9a98a', '#b89676'], far: 'rgba(120,100,90,.36)', sun: [0.25, 0.3], mark: 'charminar' },
    { name: 'Varanasi', note: 'Ghaton par subah, aakhri imtihaan', boss: 'Maha Ustaad Shastri', sky: ['#f7b267', '#f9d3a1', '#f4a261', '#e76f51'], roofs: ['#d9a066', '#c88d55'], far: 'rgba(140,70,40,.36)', sun: [0.5, 0.62], mark: 'ghat' },
  ];
  const LEVELS = [];
  CITIES.forEach((c, ci) => {
    for (let li = 0; li < 3; li++) {
      LEVELS.push({
        city: ci, idx: li, boss: li === 2,
        target: 2 + Math.min(ci, 5) + li,
        time: 80 + Math.min(ci, 6) * 5 + (li === 2 ? 15 : 0),
        diff: 1 + ci * 0.4 + li * 0.18,
        maxEnemies: Math.min(4, 2 + Math.floor((ci + li) / 2)),
      });
    }
  });

  // ---------- Config ----------
  const MAX_LIVES = 3;
  const WIND_CHANGE = 15;
  const ENEMY_COLORS = ['#e8436b', '#1f9e8f', '#7b3fe4', '#2d6cdf', '#3aa845', '#d94f1e'];

  // ---------- Save state (session memory) ----------
  const save = {
    coins: 100,
    owned: { kites: ['guddi'], manjha: ['sooti'] },
    equipped: { kite: 'guddi', manjha: 'sooti' },
    stars: new Array(LEVELS.length).fill(0),
    unlocked: 1,
    name: '',
    stats: { cuts: 0, onlinePlayed: 0, onlineWins: 0 },
  };
  const STORE = window.PatangStore && window.PatangStore.available ? window.PatangStore : null;
  function persist() { if (STORE) STORE.save(save); }
  (function loadSave() {
    if (!STORE) return;
    const d = STORE.load();
    if (!d || typeof d !== 'object') return;
    if (typeof d.coins === 'number' && d.coins >= 0) save.coins = Math.floor(d.coins);
    const okK = (id) => KITES.some((k) => k.id === id), okM = (id) => MANJHA.some((m) => m.id === id);
    if (d.owned && Array.isArray(d.owned.kites)) save.owned.kites = ['guddi', ...d.owned.kites.filter((id) => okK(id) && id !== 'guddi')];
    if (d.owned && Array.isArray(d.owned.manjha)) save.owned.manjha = ['sooti', ...d.owned.manjha.filter((id) => okM(id) && id !== 'sooti')];
    if (d.equipped && save.owned.kites.includes(d.equipped.kite)) save.equipped.kite = d.equipped.kite;
    if (d.equipped && save.owned.manjha.includes(d.equipped.manjha)) save.equipped.manjha = d.equipped.manjha;
    if (Array.isArray(d.stars)) d.stars.forEach((v, i) => { if (i < save.stars.length) save.stars[i] = Math.max(0, Math.min(3, v | 0)); });
    if (typeof d.name === 'string') save.name = d.name.slice(0, 12);
    if (d.stats && typeof d.stats === 'object') ['cuts', 'onlinePlayed', 'onlineWins'].forEach((k) => { if (typeof d.stats[k] === 'number' && d.stats[k] >= 0) save.stats[k] = Math.floor(d.stats[k]); });
    if (typeof d.unlocked === 'number') save.unlocked = Math.max(1, Math.min(LEVELS.length, d.unlocked | 0));
  })();
  const kiteDef = () => KITES.find((k) => k.id === save.equipped.kite);
  const manjhaDef = () => MANJHA.find((m) => m.id === save.equipped.manjha);

  // ---------- Runtime state ----------
  let W = 0, H = 0, DPR = 1, groundY = 0;
  let state = 'menu'; // menu | play | over
  let level = LEVELS[0], levelIndex = 0, theme = CITIES[0];
  let player, enemies = [], particles = [], clouds = [], roofs = [];
  let timeLeft, score, lives, wind = { x: 0.6 }, windTimer, pech = null, elapsed, bannerTimer = 0;
  let earned = 0, bossSpawned = false, bossCut = false, shopReturn = 'menu', shopTab = 'kites';
  const pointer = { down: false, x: 0, y: 0 };
  let mode = 'career'; // career | online
  let pechCooldown = 0;
  let net = {};

  // ---------- Audio ----------
  const audio = { ctx: null, master: null, music: null, sfx: null, muted: false, timer: null, step: 0, nextTime: 0, playing: false };
  function initAudio() {
    if (!audio.ctx) {
      try {
        const a = new (window.AudioContext || window.webkitAudioContext)();
        audio.ctx = a;
        audio.master = a.createGain(); audio.master.gain.value = audio.muted ? 0 : 1; audio.master.connect(a.destination);
        audio.music = a.createGain(); audio.music.gain.value = 0.35; audio.music.connect(audio.master);
        audio.sfx = a.createGain(); audio.sfx.gain.value = 0.9; audio.sfx.connect(audio.master);
        const len = a.sampleRate * 0.5, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        audio.noise = buf;
      } catch (e) { audio.ctx = null; }
    }
    if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
    if (audio.ctx && !audio.playing) startMusic();
  }
  function tone(freq, dur, { type = 'sine', vol = 0.08, slide = 0, at = 0, out } = {}) {
    const a = audio.ctx; if (!a) return;
    const t = (at || a.currentTime);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out || audio.sfx); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, { vol = 0.1, freq = 1200, q = 1, type = 'bandpass', at = 0, out } = {}) {
    const a = audio.ctx; if (!a || !audio.noise) return;
    const t = at || a.currentTime;
    const s = a.createBufferSource(); s.buffer = audio.noise;
    const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out || audio.sfx); s.start(t); s.stop(t + dur + 0.02);
  }

  // Bhangra-style dhol + tumbi loop (16 steps, 2 bars alternating)
  const BPM = 104, STEP = 60 / BPM / 4;
  const DHOL_LOW = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0];
  const DHOL_HIGH = [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1];
  const SCALE = [392, 440, 494, 587, 659, 784]; // G major pentatonic-ish
  const TUMBI = [0, -1, 2, -1, 3, -1, 2, 1, 0, -1, 4, -1, 3, 2, 1, -1, 5, -1, 4, -1, 3, -1, 2, -1, 1, 2, 3, -1, 2, -1, 0, -1];
  function startMusic() {
    audio.playing = true;
    audio.nextTime = audio.ctx.currentTime + 0.1;
    audio.timer = setInterval(scheduleMusic, 40);
  }
  function scheduleMusic() {
    const a = audio.ctx; if (!a) return;
    while (audio.nextTime < a.currentTime + 0.15) {
      const s = audio.step % 16, bar = Math.floor(audio.step / 16) % 2;
      const t = audio.nextTime, intense = state === 'play';
      if (DHOL_LOW[s]) tone(110, 0.22, { vol: 0.5, slide: -60, at: t, out: audio.music });
      if (DHOL_HIGH[s] && (intense || s % 4 === 2)) noise(0.06, { vol: 0.22, freq: 2400, q: 2, at: t, out: audio.music });
      const n = TUMBI[bar * 16 + s];
      if (intense && n >= 0) tone(SCALE[n], 0.14, { type: 'square', vol: 0.045, slide: 8, at: t, out: audio.music });
      if (!intense && s % 8 === 0) tone(SCALE[(bar * 2 + s / 8) % SCALE.length] / 2, 0.5, { type: 'triangle', vol: 0.05, at: t, out: audio.music });
      audio.nextTime += STEP; audio.step++;
    }
  }
  function say(text) {
    if (audio.muted || !('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'hi-IN'; u.rate = 1.05; u.pitch = 1.1; u.volume = 1;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  const sfx = {
    click: () => tone(660, 0.05, { type: 'triangle', vol: 0.06 }),
    pull: () => { noise(0.07, { vol: 0.08, freq: 1800 + Math.random() * 800, q: 6 }); tone(260 + Math.random() * 80, 0.05, { type: 'triangle', vol: 0.03, slide: -90 }); },
    pech: () => { noise(0.35, { vol: 0.12, freq: 900, q: 0.8, type: 'lowpass' }); tone(520, 0.1, { type: 'square', vol: 0.04 }); setTimeout(() => tone(700, 0.12, { type: 'square', vol: 0.04 }), 90); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.2, { type: 'triangle', vol: 0.09 }), i * 80)); noise(0.8, { vol: 0.05, freq: 1500, q: 0.4 }); say('Bo Kaata!'); },
    snap: () => { noise(0.12, { vol: 0.25, freq: 4000, type: 'highpass' }); tone(300, 0.5, { type: 'sawtooth', vol: 0.05, slide: -220 }); },
    boss: () => { [196, 233, 196, 262].forEach((f, i) => setTimeout(() => tone(f, 0.25, { type: 'sawtooth', vol: 0.06 }), i * 160)); },
    levelWin: () => { [523, 659, 784, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, { type: 'triangle', vol: 0.09 }), i * 110)); setTimeout(() => say('Shabaash!'), 300); },
    levelLose: () => { [392, 349, 311, 262].forEach((f, i) => setTimeout(() => tone(f, 0.3, { type: 'triangle', vol: 0.07 }), i * 160)); },
    coin: () => { tone(988, 0.07, { type: 'square', vol: 0.04 }); setTimeout(() => tone(1319, 0.12, { type: 'square', vol: 0.04 }), 60); },
  };
  function setMuted(m) {
    audio.muted = m;
    if (audio.master) audio.master.gain.value = m ? 0 : 1;
    if (m && 'speechSynthesis' in window) try { window.speechSynthesis.cancel(); } catch (e) {}
    $('muteWaves').style.display = m ? 'none' : '';
    $('muteX').style.display = m ? '' : 'none';
    $('muteBtn').setAttribute('aria-label', m ? 'Aawaz chalu karo' : 'Aawaz band karo');
  }
  $('muteBtn').addEventListener('click', (e) => { e.stopPropagation(); initAudio(); setMuted(!audio.muted); });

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

  // ---------- World ----------
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    groundY = H * 0.82;
    buildRoofs();
    if (player) { player.ax = W * (player.fx || 0.5); player.ay = roofTop(player.ax) - 26; }
    if (typeof others === 'object') Object.values(others).forEach((o) => { o.ax = W * o.fx; o.ay = roofTop(o.ax) - 24; });
    enemies.forEach((e) => { e.ax = clamp(e.ax, 20, W - 20); e.ay = roofTop(e.ax) - 24; });
    menuKites = [];
  }
  function buildRoofs() {
    roofs = [];
    let x = -20;
    while (x < W + 40) {
      const w = rand(70, 130);
      roofs.push({ x, w, h: rand(H * 0.12, H * 0.24), tank: Math.random() < 0.35, shade: Math.random() < 0.5 ? 0 : 1 });
      x += w + rand(-6, 4);
    }
    clouds = Array.from({ length: 6 }, () => ({ x: rand(0, W), y: rand(H * 0.05, H * 0.45), s: rand(0.6, 1.4), v: rand(4, 12) }));
  }
  function roofTop(x) {
    const r = roofs.find((r) => x >= r.x && x <= r.x + r.w);
    return r ? H - r.h : groundY;
  }

  function makeKite(ax, opts) {
    const isPlayer = !!opts.isPlayer;
    const ay = roofTop(ax) - (isPlayer ? 26 : 24);
    return {
      ax, ay, x: ax + rand(-20, 20), y: ay - 120, vx: 0, vy: 0,
      color: opts.color, accent: opts.accent || '#fff6e6', pattern: opts.pattern || 'dot', size: opts.size || 1,
      isPlayer, isBoss: !!opts.isBoss, name: opts.name || 'Dushman',
      alive: true, falling: false, rot: 0, vr: 0,
      maxLen: Math.min(H * 0.78, 620), tailPhase: rand(0, 6),
      ai: isPlayer ? null : { tx: 0, ty: 0, timer: 0, aggro: opts.aggro || rand(0.4, 0.9) },
      respawn: 0,
    };
  }
  function makePlayer(fx = 0.5) {
    const d = kiteDef();
    const p = makeKite(W * fx, { isPlayer: true, color: d.color, accent: d.accent, pattern: d.pattern, size: 1.1 });
    p.y = p.ay - 180; p.fx = fx;
    return p;
  }
  function spawnEnemy(boss) {
    const side = Math.random() < 0.5 ? rand(W * 0.06, W * 0.36) : rand(W * 0.64, W * 0.94);
    const used = new Set(enemies.filter((e) => e.alive).map((e) => e.color));
    const color = boss ? '#2b1a12' : ENEMY_COLORS.find((c) => !used.has(c)) || ENEMY_COLORS[0];
    const e = makeKite(side, boss
      ? { color, accent: '#ffc43d', pattern: 'eye', size: 1.45, isBoss: true, name: theme.boss, aggro: 0.95 }
      : { color, accent: '#fff6e6', pattern: Math.random() < 0.5 ? 'dot' : 'band' });
    e.y = e.ay - rand(150, 260);
    enemies.push(e);
    return e;
  }
  const difficulty = () => level.diff + elapsed / 120;
  const regularsNeeded = () => (level.boss ? level.target - 1 : level.target);

  // ---------- Screens ----------
  function show(name) {
    Object.entries(ui.screens).forEach(([k, el]) => { el.hidden = k !== name; });
    if (name === 'map') renderMap();
    if (name === 'shop') renderShop();
    if (name === 'board') renderBoard();
    refreshCoins();
  }
  function hideScreens() { Object.values(ui.screens).forEach((el) => { el.hidden = true; }); }
  function refreshCoins() {
    ui.menuCoins.textContent = save.coins;
    document.querySelectorAll('.coinsVal').forEach((el) => { el.textContent = save.coins; });
  }

  function starsText(n) { return '★'.repeat(n) + '<span class="off">' + '★'.repeat(3 - n) + '</span>'; }

  function renderMap() {
    ui.cities.innerHTML = '';
    CITIES.forEach((c, ci) => {
      const first = ci * 3;
      const locked = first >= save.unlocked;
      const card = document.createElement('div');
      card.className = 'city-card' + (locked ? ' locked' : '');
      card.style.background = `linear-gradient(135deg, ${c.sky[1]}55, ${c.sky[3]}aa), rgba(43,26,18,.4)`;
      card.innerHTML = `<h3>${ci + 1}. ${c.name}</h3><p>${locked ? 'Pichhla shehar jeeto to khulega' : c.note}</p><div class="lvls"></div>`;
      const grid = card.querySelector('.lvls');
      for (let li = 0; li < 3; li++) {
        const idx = first + li, L = LEVELS[idx];
        const b = document.createElement('button');
        b.className = 'lvl' + (L.boss ? ' boss' : '');
        const open = idx < save.unlocked;
        b.disabled = !open;
        b.innerHTML = `<b>${L.boss ? 'Boss' : li + 1}</b><small>${open ? L.target + ' patang' : 'Band'}</small><span class="s">${open ? starsText(save.stars[idx]) : ''}</span>`;
        b.setAttribute('aria-label', `${c.name} level ${li + 1}${open ? '' : ' band hai'}`);
        b.addEventListener('click', () => { sfx.click(); startLevel(idx); });
        grid.appendChild(b);
      }
      ui.cities.appendChild(card);
    });
  }

  function renderBoard() {
    const starsTotal = save.stars.reduce((a, b) => a + b, 0);
    const citiesWon = CITIES.filter((c, ci) => save.stars[ci * 3 + 2] > 0).length;
    const winRate = save.stats.onlinePlayed ? Math.round((save.stats.onlineWins / save.stats.onlinePlayed) * 100) : 0;
    const rows = [
      ['Kul patang kaati', save.stats.cuts],
      ['Star', `${starsTotal}/${LEVELS.length * 3}`],
      ['Shehar jeete', `${citiesWon}/${CITIES.length}`],
      ['Online muqable', save.stats.onlinePlayed],
      ['Online jeet', `${save.stats.onlineWins}${save.stats.onlinePlayed ? ` (${winRate}%)` : ''}`],
      ['Sikke', save.coins],
    ];
    let html = '<h3 class="board-h">Mere records</h3><div class="records">' + rows.map(([k, v]) => `<div class="rec"><span>${k}</span><b>${v}</b></div>`).join('') + '</div>';
    html += '<h3 class="board-h">Shehar ke star</h3><div class="city-stars">' + CITIES.map((c, ci) => {
      const s = save.stars.slice(ci * 3, ci * 3 + 3).reduce((a, b) => a + b, 0);
      return `<div class="cs"><span>${c.name}</span><b>${s}/9</b><div class="bar"><div class="fill" style="width:${(s / 9) * 100}%"></div></div></div>`;
    }).join('') + '</div>';
    html += '<h3 class="board-h">Room leaderboard</h3>';
    if (lastRoom) {
      const ranked = lastRoom.standings.slice().sort((a, b) => (lastRoom.wins[b.slot] || 0) - (lastRoom.wins[a.slot] || 0));
      html += '<ol class="standings">' + ranked.map((s) => `<li class="${s.slot === me ? 'me' : ''}"><span class="dot" style="background:${SLOT_COLORS[s.slot]}"></span><b>${esc(s.name)}</b><span>pichhla: ${s.cuts} kaati</span><span class="w">${lastRoom.wins[s.slot] || 0} jeet</span></li>`).join('') + '</ol>';
    } else html += '<p class="board-empty">Dosto ke saath online muqabla khelo, yahan room ki ranking dikhegi.</p>';
    ui.boardBody.innerHTML = html;
  }
  function kiteIcon(def) {
    const c = document.createElement('canvas');
    c.width = 104; c.height = 104;
    const g = c.getContext('2d');
    g.scale(2, 2); g.translate(26, 24);
    drawKiteShape(g, { color: def.color, accent: def.accent, pattern: def.pattern, tailPhase: 1, isPlayer: false }, 0.85);
    return c;
  }
  function manjhaIcon(def) {
    const c = document.createElement('canvas');
    c.width = 104; c.height = 104;
    const g = c.getContext('2d');
    g.scale(2, 2);
    g.fillStyle = '#8a5a3c'; g.beginPath(); g.ellipse(26, 26, 18, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = def.color; g.beginPath(); g.ellipse(26, 26, 14, 8, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(43,26,18,.35)'; g.lineWidth = 1;
    for (let i = -10; i <= 10; i += 4) { g.beginPath(); g.moveTo(26 + i, 19); g.lineTo(26 + i + 3, 33); g.stroke(); }
    g.fillStyle = '#5a3a26'; g.fillRect(6, 24, 6, 4); g.fillRect(40, 24, 6, 4);
    return c;
  }
  function statRow(label, v) { return `<div class="stat"><span>${label}</span><div class="bar"><div class="fill" style="width:${Math.round(clamp(v, 0.05, 1) * 100)}%"></div></div></div>`; }

  function renderShop() {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === shopTab));
    ui.shopItems.innerHTML = '';
    const list = shopTab === 'kites' ? KITES : MANJHA;
    const ownedList = shopTab === 'kites' ? save.owned.kites : save.owned.manjha;
    const eqId = shopTab === 'kites' ? save.equipped.kite : save.equipped.manjha;
    list.forEach((it) => {
      const owned = ownedList.includes(it.id), eq = eqId === it.id;
      const row = document.createElement('div');
      row.className = 'item' + (eq ? ' on' : '');
      const sw = document.createElement('div'); sw.className = 'swatch';
      sw.appendChild(shopTab === 'kites' ? kiteIcon(it) : manjhaIcon(it));
      const info = document.createElement('div');
      info.innerHTML = `<h4>${it.name}</h4>` + (shopTab === 'kites'
        ? statRow('Control', (it.control - 2.5) / 3) + statRow('Taakat', (it.power - 0.85) / 0.6) + statRow('Lift', (it.lift - 0.85) / 0.65)
        : statRow('Kaat', (it.sharp - 5) / 5) + statRow('Mazbooti', (it.strength - 80) / 75) + statRow('Aaram', (it.decay - 25) / 25));
      const btn = document.createElement('button');
      btn.className = 'buy' + (eq ? ' equipped' : owned ? ' equip' : '');
      btn.textContent = eq ? 'Laga hai' : owned ? 'Lagao' : `${it.price} sikke`;
      btn.disabled = eq || (!owned && save.coins < it.price);
      btn.addEventListener('click', () => buyOrEquip(shopTab, it.id));
      row.append(sw, info, btn);
      ui.shopItems.appendChild(row);
    });
  }
  function buyOrEquip(tab, id) {
    const list = tab === 'kites' ? KITES : MANJHA;
    const owned = tab === 'kites' ? save.owned.kites : save.owned.manjha;
    const it = list.find((x) => x.id === id);
    if (!owned.includes(id)) {
      if (save.coins < it.price) return false;
      save.coins -= it.price; owned.push(id); sfx.coin();
    } else sfx.click();
    if (tab === 'kites') save.equipped.kite = id; else save.equipped.manjha = id;
    renderShop(); refreshCoins(); persist();
    return true;
  }
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => { sfx.click(); shopTab = t.dataset.tab; renderShop(); }));

  // ---------- Level flow ----------
  function startLevel(idx) {
    initAudio();
    if (mode === 'online') closeNet();
    mode = 'career'; others = {};
    levelIndex = idx; level = LEVELS[idx]; theme = CITIES[level.city];
    state = 'play';
    timeLeft = level.time; score = 0; lives = MAX_LIVES; elapsed = 0; earned = 0;
    bossSpawned = false; bossCut = false;
    wind = { x: rand(0.4, 1) * (Math.random() < 0.5 ? -1 : 1) };
    windTimer = WIND_CHANGE;
    pech = null; particles = []; enemies = [];
    buildRoofs();
    player = makePlayer();
    for (let i = 0; i < Math.min(2, level.maxEnemies); i++) spawnEnemy(false);
    hideScreens(); ui.hud.hidden = false; ui.pech.hidden = true;
    ui.city.textContent = `${theme.name} ${level.boss ? 'Boss' : level.idx + 1}`;
    updateHud();
    showBanner(level.boss ? 'Boss Level' : `${theme.name}`, false, 1000);
  }

  function endLevel(won) {
    state = 'over';
    pech = null; ui.pech.hidden = true; ui.hud.hidden = true;
    let stars = 0;
    if (won) {
      stars = lives >= 3 ? 3 : lives === 2 ? 2 : 1;
      const clearBonus = 40 + level.city * 20 + (level.boss ? 60 : 0);
      const firstTime = save.stars[levelIndex] === 0;
      earned += clearBonus + stars * 10 + (firstTime ? 30 : 0);
      save.stars[levelIndex] = Math.max(save.stars[levelIndex], stars);
      if (levelIndex + 1 < LEVELS.length) save.unlocked = Math.max(save.unlocked, levelIndex + 2);
      sfx.levelWin();
    } else sfx.levelLose();
    save.coins += earned;
    persist();

    const last = levelIndex === LEVELS.length - 1;
    ui.overTitle.textContent = won ? (last ? 'Aasmaan ke Raja!' : level.boss ? `${theme.name} Jeet Liya!` : 'Level Paar!') : lives <= 0 ? 'Dor Khatam' : 'Samay Khatam';
    ui.overStars.innerHTML = starsText(stars);
    ui.overScore.textContent = `${score}/${level.target}`;
    ui.overMsg.textContent = won
      ? (level.boss ? `${theme.boss} ki patang kaat di` : 'patang kaati')
      : `Zaroorat thi ${level.target} ki. Dukaan se behtar patang ya manjha lo.`;
    ui.overCoins.textContent = `+${earned} sikke · Kul ${save.coins}`;
    ui.nextBtn.hidden = !(won && !last);
    ui.mapBtn.textContent = 'Naksha'; ui.againBtn.textContent = 'Dobara';
    ui.nextBtn.textContent = level.boss ? 'Agla Shehar' : 'Agla Level';
    show('over');
  }

  // ---------- Banner / HUD ----------
  function showBanner(text, bad, ms = 1100) {
    ui.banner.textContent = text;
    ui.banner.classList.toggle('bad', !!bad);
    ui.banner.classList.add('show');
    bannerTimer = ms / 1000;
  }
  function updateHud() {
    ui.time.textContent = Math.ceil(timeLeft);
    if (mode === 'online') {
      ui.scoreLbl.textContent = 'Kaati'; ui.livesLbl.textContent = 'Jaan';
      ui.score.textContent = String(score); ui.lives.textContent = '♦'.repeat(Math.max(0, lives)) || '0';
      ui.city.textContent = `Bache ${aliveCount()}/${mp.length}`;
    } else {
      ui.scoreLbl.textContent = 'Bo Kata'; ui.livesLbl.textContent = 'Jaan';
      ui.score.textContent = `${score}/${level.target}`;
      ui.lives.textContent = '♦'.repeat(Math.max(0, lives)) || '0';
    }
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
    initAudio(); setPointer(e); pointer.down = true;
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

  $('playBtn').addEventListener('click', () => { initAudio(); sfx.click(); show('map'); });
  $('shopBtn').addEventListener('click', () => { initAudio(); sfx.click(); shopReturn = 'menu'; show('shop'); });
  $('overShopBtn').addEventListener('click', () => { sfx.click(); shopReturn = 'over'; show('shop'); });
  $('shopBack').addEventListener('click', () => { sfx.click(); show(shopReturn); });
  $('mapBtn').addEventListener('click', () => { sfx.click(); if (mode === 'online') { closeNet(); mode = 'career'; others = {}; show('menu'); } else show('map'); });
  $('againBtn').addEventListener('click', () => { sfx.click(); if (mode === 'online') requestRematch(); else startLevel(levelIndex); });
  $('startBtn').addEventListener('click', () => { sfx.click(); hostStart(); });
  $('boardBtn').addEventListener('click', () => { initAudio(); sfx.click(); show('board'); });
  $('boardBack').addEventListener('click', () => { sfx.click(); show('menu'); });
  $('duelBtn').addEventListener('click', () => { initAudio(); sfx.click(); resetLobby(); show('duel'); });
  $('duelBack').addEventListener('click', () => { sfx.click(); closeNet(); show('menu'); });
  $('hostBtn').addEventListener('click', () => { sfx.click(); hostRoom(); });
  $('joinBtn').addEventListener('click', () => { sfx.click(); joinRoom(ui.joinInput.value); });
  ui.nameInput.addEventListener('change', () => myName());
  ui.joinInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') joinRoom(ui.joinInput.value); });
  $('nextBtn').addEventListener('click', () => { sfx.click(); startLevel(levelIndex + 1); });
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { sfx.click(); show(b.dataset.go); }));
  window.addEventListener('resize', resize);

  // ---------- Pech ----------
  function startPech(enemy, at) {
    pech = { enemy, you: 0, them: 0, tension: 20, at, t: 0 };
    ui.pech.hidden = false;
    ui.enemyName.textContent = mode === 'online' ? 'Dost' : enemy.isBoss ? 'Ustaad' : 'Dushman';
    pech.tb = 20; pech.them = 0;
    ui.pechTitle.textContent = mode === 'online' ? 'Dost se PECH! Tap tap karo' : enemy.isBoss ? `${enemy.name} se PECH!` : 'PECH! Tap tap karke kheencho';
    sfx.pech();
    showBanner('PECH!', false, 700);
  }
  function pullTap() {
    if (!pech) return;
    if (mode === 'online') { if (net.role === 'guest') send({ t: 'tap' }); else hostTap(me); sfx.pull(); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {} return; }
    const k = kiteDef(), m = manjhaDef();
    const heightBonus = player.y < pech.enemy.y - 15 ? 1.3 : 1;
    pech.you += m.sharp * k.power * heightBonus * (pech.enemy.isBoss ? 0.8 : 1);
    pech.tension += 11;
    sfx.pull();
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
  }
  function updatePech(dt) {
    if (mode === 'online') return updatePechOnline(dt);
    const p = pech, m = manjhaDef();
    p.t += dt;
    p.tension = Math.max(0, p.tension - m.decay * dt);
    const rate = (9 + difficulty() * 4.5) * (p.enemy.isBoss ? 1.35 : 1);
    const enemyHeight = p.enemy.y < player.y - 15 ? 1.25 : 1;
    p.them += rate * enemyHeight * dt * (0.7 + Math.random() * 0.6);
    const tPct = (p.tension / m.strength) * 100;
    ui.barYou.style.width = Math.min(100, p.you) + '%';
    ui.barEnemy.style.width = Math.min(100, p.them) + '%';
    ui.barTension.style.width = Math.min(100, tPct) + '%';
    ui.barTension.style.background = tPct > 80 ? 'var(--rose)' : tPct > 55 ? 'var(--marigold)' : 'var(--teal)';
    ui.pechHint.textContent = tPct > 80 ? 'Ruko! Dor tootne wali hai' : player.y < p.enemy.y - 15 ? 'Height bonus mil raha hai' : 'Zyada tezi = dor tootegi. Laal se bacho.';
    if (p.tension >= m.strength) return resolvePech(false, 'Dor Tooti!');
    if (p.you >= 100) return resolvePech(true);
    if (p.them >= 100) return resolvePech(false, 'Kat Gayi!');
  }
  function resolvePech(won, msg) {
    const enemy = pech.enemy, at = pech.at;
    pech = null; ui.pech.hidden = true;
    if (won) {
      score++; save.stats.cuts++;
      earned += enemy.isBoss ? 40 : 10 + level.city * 2;
      if (enemy.isBoss) bossCut = true;
      cutKite(enemy, at);
      showBanner('BO KATA!');
      sfx.win();
      burst(at.x, at.y, enemy.isBoss ? 70 : 36);
      if (score >= level.target && (!level.boss || bossCut)) { setTimeout(() => state === 'play' && endLevel(true), 1400); }
      else setTimeout(() => { if (state === 'play') maybeSpawn(); }, 1200);
    } else {
      lives--;
      cutKite(player, at);
      player.respawn = 1.6;
      showBanner(msg, true);
      sfx.snap();
      if (lives <= 0) setTimeout(() => state === 'play' && endLevel(false), 1300);
    }
    updateHud();
  }
  function maybeSpawn() {
    const alive = enemies.filter((e) => e.alive);
    if (level.boss && !bossSpawned && score >= regularsNeeded()) {
      bossSpawned = true;
      if (pech) { pech = null; ui.pech.hidden = true; }
      enemies.filter((e) => e.alive).forEach((e) => { e.alive = false; e.falling = true; e.vx = (e.x < W / 2 ? -1 : 1) * 120; e.vy = -60; e.vr = rand(-2, 2); e.cutAt = null; });
      spawnEnemy(true);
      sfx.boss(); showBanner(`${theme.boss} aa gaye!`, true, 1500);
      return;
    }
    if (level.boss && bossSpawned) return;
    if (alive.length < level.maxEnemies) spawnEnemy(false);
  }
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

  // ---------- Online Muqabla, 2-4 khiladi (PeerJS / WebRTC, host-authoritative star network) ----------
  const PEER_PREFIX = 'patangwars26-';
  const MP_MAX = 4, MP_LIVES = 3, MP_TIME = 150;
  const MP_LEVEL = { city: 3, idx: 0, boss: false, target: 0, time: MP_TIME, diff: 1.5, maxEnemies: 0 };
  const SLOT_COLORS = ['#ffc43d', '#1f9e8f', '#e8436b', '#7b3fe4'];
  const FX = { 2: [0.3, 0.7], 3: [0.18, 0.5, 0.82], 4: [0.13, 0.38, 0.62, 0.87] };
  // host: lobby[] = {slot, name, kite, manjha, conn}; everyone: mp[] = per-slot match info
  let lobby = [], mp = [], me = 0, others = {}, hostPechs = [], mpOver = false, sendT = 0, bcastT = 0, puT = 0, roomWins = {};
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cleanName = (s) => (String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 12) || 'Khiladi');

  function setLobby(text, bad) { ui.lobbyStatus.textContent = text; ui.lobbyStatus.classList.toggle('bad', !!bad); }
  function resetLobby() {
    ui.roomCode.hidden = true; ui.roomCode.textContent = ''; setLobby('');
    $('hostBtn').disabled = false; $('joinBtn').disabled = false;
    ui.startBtn.hidden = true; ui.playerList.innerHTML = '';
    ui.nameInput.value = save.name || '';
  }
  function myName() { const n = cleanName(ui.nameInput.value); save.name = n; persist(); return n; }
  function loadPeer() {
    return new Promise((res, rej) => {
      if (window.Peer) return res();
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
      s.onload = () => res(); s.onerror = () => rej(new Error('peerjs'));
      document.head.appendChild(s);
    });
  }
  function genCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 5; i++) c += A[Math.floor(Math.random() * A.length)]; return c; }
  function closeNet() {
    const n = net; net = {}; lobby = []; roomWins = {};
    try { n.conn && n.conn.close(); } catch (e) {}
    try { (n.conns ? Object.values(n.conns) : []).forEach((c) => c.close()); } catch (e) {}
    try { n.peer && n.peer.destroy(); } catch (e) {}
  }
  // guest -> host
  function send(m) { try { if (net.conn && net.conn.open) net.conn.send(m); } catch (e) {} }
  // host -> all guests
  function broadcast(m) { if (!net.conns) return; Object.values(net.conns).forEach((c) => { try { if (c.open) c.send(m); } catch (e) {} }); }
  function sendTo(slot, m) { const c = net.conns && net.conns[slot]; try { if (c && c.open) c.send(m); } catch (e) {} }

  function renderPlayerList(list, mySlot) {
    ui.playerList.innerHTML = list.map((p) => `<li><span class="dot" style="background:${SLOT_COLORS[p.slot]}"></span>${esc(p.name)}${p.slot === 0 ? ' <small>(room wala)</small>' : ''}${p.slot === mySlot ? ' <small>· aap</small>' : ''}</li>`).join('');
  }
  function hostLobbyChanged() {
    const list = lobby.map((p) => ({ slot: p.slot, name: p.name }));
    renderPlayerList(list, 0);
    lobby.forEach((p) => { if (p.slot !== 0) sendTo(p.slot, { t: 'lobby', players: list, you: p.slot }); });
    ui.startBtn.hidden = false;
    ui.startBtn.disabled = lobby.length < 2;
    setLobby(lobby.length < 2 ? 'Code dosto ko bhejo. Kam se kam 1 dost chahiye.' : `${lobby.length} khiladi taiyaar. ${lobby.length < MP_MAX ? 'Aur aa sakte hain, ya ' : ''}"Muqabla shuru karo" dabao.`);
  }

  async function hostRoom(attempt = 0) {
    const name = myName();
    closeNet(); resetLobby(); ui.nameInput.value = name;
    $('hostBtn').disabled = true; $('joinBtn').disabled = true;
    setLobby('Room ban raha hai...');
    try { await loadPeer(); } catch (e) { $('hostBtn').disabled = false; $('joinBtn').disabled = false; return setLobby('Online service load nahi hui. Internet check karo.', true); }
    const code = genCode();
    const peer = new window.Peer(PEER_PREFIX + code);
    net = { peer, role: 'host', code, conns: {} };
    lobby = [{ slot: 0, name, kite: save.equipped.kite, manjha: save.equipped.manjha, conn: null }];
    peer.on('open', () => { ui.roomCode.textContent = code; ui.roomCode.hidden = false; hostLobbyChanged(); });
    peer.on('connection', (c) => {
      c.on('open', () => {
        const used = new Set(lobby.map((p) => p.slot));
        const slot = [1, 2, 3].find((s) => !used.has(s));
        if (state === 'play' || slot === undefined) { try { c.send({ t: 'full', playing: state === 'play' }); } catch (e) {} setTimeout(() => c.close(), 400); return; }
        net.conns[slot] = c;
        lobby.push({ slot, name: 'Khiladi ' + (slot + 1), kite: 'guddi', manjha: 'sooti', conn: c });
        c.on('data', (m) => hostOnData(slot, m));
        c.on('close', () => hostLost(slot));
        c.on('error', () => hostLost(slot));
        hostLobbyChanged();
      });
    });
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id' && attempt < 3) return hostRoom(attempt + 1);
      $('hostBtn').disabled = false; $('joinBtn').disabled = false;
      setLobby('Room nahi bana (' + e.type + '). Dobara try karo.', true);
    });
  }
  async function joinRoom(raw) {
    const code = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 5) return setLobby('5 akshar ka code daalo.', true);
    const name = myName();
    closeNet(); ui.roomCode.hidden = true; ui.startBtn.hidden = true;
    $('joinBtn').disabled = true; $('hostBtn').disabled = true;
    setLobby('Room se jud rahe hain...');
    try { await loadPeer(); } catch (e) { $('joinBtn').disabled = false; $('hostBtn').disabled = false; return setLobby('Online service load nahi hui. Internet check karo.', true); }
    const peer = new window.Peer();
    net = { peer, role: 'guest', code };
    peer.on('open', () => {
      const c = peer.connect(PEER_PREFIX + code, { reliable: true });
      net.conn = c;
      c.on('open', () => { setLobby('Jud gaye! Room wale ke shuru karne ka intezaar...'); c.send({ t: 'hello', name, kite: save.equipped.kite, manjha: save.equipped.manjha }); });
      c.on('data', guestOnData);
      c.on('close', guestLost);
      c.on('error', guestLost);
    });
    peer.on('error', (e) => {
      $('joinBtn').disabled = false; $('hostBtn').disabled = false;
      setLobby(e.type === 'peer-unavailable' ? 'Ye room nahi mila. Code dobara check karo.' : 'Judne mein dikkat (' + e.type + ').', true);
    });
  }

  function hostLost(slot) {
    if (!net.conns || !net.conns[slot]) return;
    delete net.conns[slot];
    lobby = lobby.filter((p) => p.slot !== slot);
    if (mode === 'online' && state === 'play') {
      const p = mp.find((q) => q.slot === slot);
      if (p) { p.left = true; p.lives = 0; }
      hostPechs = hostPechs.filter((h) => h.a !== slot && h.b !== slot);
      if (pech && pech.opp === slot) { pech = null; ui.pech.hidden = true; }
      broadcast({ t: 'left', slot });
      onLeft(slot);
      hostCheckEnd();
    } else if (state !== 'play') hostLobbyChanged();
  }
  function guestLost() {
    if (!net.conn) return;
    net.conn = null;
    if (mode === 'online' && state === 'play') showOnlineResult(null, 'Room wale ka connection toot gaya');
    else if (!ui.screens.duel.hidden) { setLobby('Connection toot gaya. Dobara judo ya naya room banao.', true); $('hostBtn').disabled = false; $('joinBtn').disabled = false; }
    else if (mode === 'online') ui.overMsg.textContent = 'Room band ho gaya. Menu par jao.';
  }

  function hostStart() {
    if (lobby.length < 2) return;
    const n = lobby.length, fx = FX[n];
    const list = lobby.slice().sort((a, b) => a.slot - b.slot).map((p, i) => ({ slot: p.slot, name: p.name, kite: p.kite, manjha: p.manjha, fx: fx[i], wins: roomWins[p.slot] || 0 }));
    const w = rand(0.4, 1) * (Math.random() < 0.5 ? -1 : 1);
    broadcast({ t: 'start', list, wind: w });
    startOnline(list, w, 0);
  }
  function requestRematch() {
    if (net.role === 'host') {
      if (lobby.length < 2) { ui.overMsg.textContent = 'Room mein koi dost nahi bacha. Menu par jao.'; return; }
      hostStart();
    } else if (net.conn) { send({ t: 'rematch' }); ui.overMsg.textContent = 'Room wale ko dobara khelne ka sandesh bheja...'; }
    else { closeNet(); mode = 'career'; resetLobby(); show('duel'); }
  }

  function lookFor(p) {
    const d = KITES.find((k) => k.id === p.kite) || KITES[0];
    const clash = mp.some((q) => q.slot !== p.slot && q.kite === p.kite && q.slot < p.slot) || (p.slot !== me && p.kite === save.equipped.kite);
    return clash ? { color: SLOT_COLORS[p.slot] === kiteDef().color ? '#d94f1e' : SLOT_COLORS[p.slot], accent: '#fff6e6', pattern: d.pattern } : d;
  }
  function makeOther(p) {
    const d = lookFor(p);
    const r = makeKite(W * p.fx, { color: d.color, accent: d.accent, pattern: d.pattern, size: 1.1, name: p.name });
    r.ai = null; r.isRemote = true; r.fx = p.fx; r.slot = p.slot; r.tx = r.x; r.ty = r.ay - 180; r.y = r.ty;
    return r;
  }
  const kiteOf = (slot) => (slot === me ? player : others[slot]);
  const mpOf = (slot) => mp.find((p) => p.slot === slot);
  const statsOf = (slot) => { const p = mpOf(slot) || {}; return { k: KITES.find((k) => k.id === p.kite) || KITES[0], m: MANJHA.find((m) => m.id === p.manjha) || MANJHA[0] }; };
  const aliveCount = () => mp.filter((p) => p.lives > 0 && !p.left).length;

  function startOnline(list, windX, mySlot) {
    initAudio();
    mode = 'online'; state = 'play'; level = MP_LEVEL; theme = CITIES[MP_LEVEL.city];
    me = mySlot;
    timeLeft = MP_TIME; score = 0; lives = MP_LIVES; elapsed = 0; earned = 0;
    mp = list.map((p) => ({ ...p, lives: MP_LIVES, cuts: 0, left: false, respawn: 0 }));
    mpOver = false; sendT = 0; bcastT = 0; puT = 0; hostPechs = [];
    wind = { x: windX }; windTimer = WIND_CHANGE;
    pech = null; particles = []; enemies = [];
    buildRoofs();
    player = makePlayer(mpOf(me).fx);
    others = {};
    mp.forEach((p) => { if (p.slot !== me) others[p.slot] = makeOther(p); });
    hideScreens(); ui.hud.hidden = false; ui.pech.hidden = true;
    updateHud();
    showBanner(mp.length > 2 ? 'Chhat Battle!' : 'Muqabla!', false, 1100);
  }

  // ----- host message handling -----
  function hostOnData(slot, m) {
    if (!m || typeof m !== 'object') return;
    const lp = lobby.find((p) => p.slot === slot);
    switch (m.t) {
      case 'hello':
        if (lp) { lp.name = cleanName(m.name); if (KITES.some((k) => k.id === m.kite)) lp.kite = m.kite; if (MANJHA.some((x) => x.id === m.manjha)) lp.manjha = m.manjha; }
        if (state !== 'play') hostLobbyChanged();
        break;
      case 's': {
        const k = others[slot];
        if (k && mode === 'online' && typeof m.x === 'number' && typeof m.y === 'number') { k.tx = clamp(m.x, 0, 1) * W; k.ty = clamp(m.y, 0, 1) * H; }
        break;
      }
      case 'tap': hostTap(slot); break;
      case 'rematch': if (state === 'over' && mode === 'online') hostStart(); break;
    }
  }
  function hostTap(slot) {
    const hp = hostPechs.find((h) => h.a === slot || h.b === slot);
    if (!hp) return;
    const other = hp.a === slot ? hp.b : hp.a;
    const s = statsOf(slot), ks = kiteOf(slot), ko = kiteOf(other);
    const hb = ks && ko && ks.y < ko.y - 15 ? 1.3 : 1;
    if (hp.a === slot) { hp.pa += s.m.sharp * s.k.power * hb; hp.ta += 11; } else { hp.pb += s.m.sharp * s.k.power * hb; hp.tb += 11; }
  }
  function hostUpdate(dt) {
    // detect new pechs between any two flying kites
    const flying = mp.filter((p) => p.lives > 0 && !p.left && kiteOf(p.slot) && kiteOf(p.slot).alive).map((p) => p.slot);
    const busy = new Set(hostPechs.flatMap((h) => [h.a, h.b]));
    pechCooldown -= dt;
    if (pechCooldown <= 0) {
      for (let i = 0; i < flying.length; i++) for (let j = i + 1; j < flying.length; j++) {
        const a = flying[i], b = flying[j];
        if (busy.has(a) || busy.has(b)) continue;
        const hit = stringsCross(kiteOf(a), kiteOf(b));
        if (hit) {
          hostPechs.push({ a, b, pa: 0, pb: 0, ta: 20, tb: 20, at: hit });
          busy.add(a); busy.add(b);
          broadcast({ t: 'pech', a, b, x: hit.x / W, y: hit.y / H });
          onPech(a, b, hit);
          pechCooldown = 0.3;
        }
      }
    }
    // progress
    puT -= dt;
    const sendPu = puT <= 0; if (sendPu) puT = 0.066;
    for (const hp of hostPechs.slice()) {
      const sa = statsOf(hp.a), sb = statsOf(hp.b);
      hp.ta = Math.max(0, hp.ta - sa.m.decay * dt);
      hp.tb = Math.max(0, hp.tb - sb.m.decay * dt);
      const pctA = (hp.ta / sa.m.strength) * 100, pctB = (hp.tb / sb.m.strength) * 100;
      if (sendPu) broadcast({ t: 'pu', a: hp.a, b: hp.b, pa: hp.pa, pb: hp.pb, ta: pctA, tb: pctB });
      onPu(hp.a, hp.b, hp.pa, hp.pb, pctA, pctB);
      let loser = null, reason = 'kati';
      if (pctA >= 100) { loser = hp.a; reason = 'tooti'; }
      else if (pctB >= 100) { loser = hp.b; reason = 'tooti'; }
      else if (hp.pa >= 100) loser = hp.b;
      else if (hp.pb >= 100) loser = hp.a;
      if (loser !== null) {
        const winner = loser === hp.a ? hp.b : hp.a;
        hostPechs.splice(hostPechs.indexOf(hp), 1);
        const msg = { t: 'cut', loser, winner, reason, x: hp.at.x / W, y: hp.at.y / H };
        broadcast(msg);
        onCut(msg);
        hostCheckEnd();
      }
    }
    // wind
    windTimer -= dt;
    if (windTimer <= 0) {
      windTimer = WIND_CHANGE;
      const old = Math.sign(wind.x);
      wind.x = rand(0.3, 1) * (Math.random() < 0.6 ? -old : old);
      broadcast({ t: 'wind', x: wind.x });
      showBanner('Hawa badli', false, 800); updateHud();
    }
    // positions to everyone
    bcastT -= dt;
    if (bcastT <= 0) {
      bcastT = 0.05;
      const p = {};
      mp.forEach((q) => { const k = kiteOf(q.slot); if (k) p[q.slot] = q.slot === me ? [k.x / W, k.y / H] : [k.tx / W, k.ty / H]; });
      broadcast({ t: 'S', p });
    }
    if (timeLeft <= 0) hostCheckEnd(true);
  }
  function hostCheckEnd(timeUp) {
    if (mpOver || mode !== 'online') return;
    if (!timeUp && aliveCount() > 1) return;
    mpOver = true;
    const standings = mp.slice().sort((a, b) => (b.lives - a.lives) || (b.cuts - a.cuts) || (a.slot - b.slot)).map((p) => ({ slot: p.slot, name: p.name, lives: p.lives, cuts: p.cuts, left: p.left }));
    const top = standings[0], second = standings[1];
    const tie = second && top.lives === second.lives && top.cuts === second.cuts;
    if (!tie) roomWins[top.slot] = (roomWins[top.slot] || 0) + 1;
    const wins = { ...roomWins };
    setTimeout(() => {
      broadcast({ t: 'end', standings, tie: !!tie, wins });
      showOnlineResult({ standings, tie: !!tie, wins });
    }, 1200);
  }

  // ----- guest message handling -----
  function guestOnData(m) {
    if (!m || typeof m !== 'object') return;
    switch (m.t) {
      case 'full': setLobby(m.playing ? 'Is room mein muqabla chal raha hai. Thodi der baad judo.' : 'Room bhara hua hai (4 khiladi).', true); $('joinBtn').disabled = false; $('hostBtn').disabled = false; break;
      case 'lobby': me = m.you; renderPlayerList(m.players, m.you); setLobby(`${m.players.length} khiladi room mein. Room wale ke shuru karne ka intezaar...`); break;
      case 'start': startOnline(m.list, m.wind, me); break;
      case 'S':
        if (mode !== 'online') break;
        Object.entries(m.p || {}).forEach(([s, xy]) => { const k = others[s]; if (k) { k.tx = xy[0] * W; k.ty = xy[1] * H; } });
        break;
      case 'wind': wind.x = m.x; showBanner('Hawa badli', false, 800); updateHud(); break;
      case 'pech': if (mode === 'online' && state === 'play') onPech(m.a, m.b, { x: m.x * W, y: m.y * H }); break;
      case 'pu': onPu(m.a, m.b, m.pa, m.pb, m.ta, m.tb); break;
      case 'cut': onCut(m); break;
      case 'left': { const p = mpOf(m.slot); if (p) { p.left = true; p.lives = 0; } onLeft(m.slot); break; }
      case 'end': mpOver = true; setTimeout(() => showOnlineResult(m), 0); break;
    }
  }

  // ----- shared event handlers (host + guest) -----
  function onPech(a, b, at) {
    if (me !== a && me !== b) { sparks.push({ x: at.x, y: at.y, t: 0, a, b }); return; }
    if (pech) return;
    const opp = me === a ? b : a;
    const k = kiteOf(opp); if (!k) return;
    startPech(k, at);
    pech.opp = opp;
    ui.enemyName.textContent = (mpOf(opp) || {}).name || 'Dost';
    ui.pechTitle.textContent = `${(mpOf(opp) || {}).name || 'Dost'} se PECH!`;
  }
  function onPu(a, b, pa, pb, ta, tb) {
    const sp = sparks.find((s) => s.a === a && s.b === b); if (sp) sp.t = 0;
    if (!pech || (me !== a && me !== b)) return;
    if (me === a) { pech.you = pa; pech.them = pb; pech.tension = ta; } else { pech.you = pb; pech.them = pa; pech.tension = tb; }
  }
  function onCut(m) {
    if (mode !== 'online') return;
    sparks = sparks.filter((s) => !(s.a === Math.min(m.loser, m.winner) && s.b === Math.max(m.loser, m.winner)) && !(s.a === m.loser || s.b === m.loser));
    const L = mpOf(m.loser), Wn = mpOf(m.winner);
    if (L) L.lives = Math.max(0, L.lives - 1);
    if (Wn) Wn.cuts++;
    const at = { x: m.x * W, y: m.y * H };
    if (pech && (pech.opp === m.loser || pech.opp === m.winner) && (me === m.loser || me === m.winner)) { pech = null; ui.pech.hidden = true; }
    const k = kiteOf(m.loser);
    if (k && k.alive) { cutKite(k, at); k.respawn = L && L.lives > 0 ? 1.6 : Infinity; }
    if (m.loser === me) {
      lives = L ? L.lives : 0;
      showBanner(lives > 0 ? (m.reason === 'tooti' ? 'Dor Tooti!' : 'Kat Gayi!') : 'Aap Bahar!', true, lives > 0 ? 1100 : 1800);
      sfx.snap();
    } else if (m.winner === me) {
      score++; earned += 15; save.stats.cuts++;
      showBanner('BO KATA!'); sfx.win(); burst(at.x, at.y, 40);
    } else {
      showBanner(`${(Wn || {}).name || ''} ne kaati`, false, 900);
      burst(at.x, at.y, 16);
    }
    updateHud();
  }
  function onLeft(slot) {
    const k = others[slot];
    if (k && k.alive) { cutKite(k, { x: k.x, y: k.y }); k.respawn = Infinity; }
    showBanner(`${(mpOf(slot) || {}).name || 'Khiladi'} chala gaya`, true, 1100);
    updateHud();
  }
  function updatePechOnline(dt) {
    const p = pech; p.t += dt;
    const tPct = p.tension;
    ui.barYou.style.width = Math.min(100, p.you) + '%';
    ui.barEnemy.style.width = Math.min(100, p.them) + '%';
    ui.barTension.style.width = Math.min(100, tPct) + '%';
    ui.barTension.style.background = tPct > 80 ? 'var(--rose)' : tPct > 55 ? 'var(--marigold)' : 'var(--teal)';
    ui.pechHint.textContent = tPct > 80 ? 'Ruko! Dor tootne wali hai' : player.y < p.enemy.y - 15 ? 'Height bonus mil raha hai' : 'Zyada tezi = dor tootegi. Laal se bacho.';
  }
  function showOnlineResult(res, reason) {
    if (state === 'over' && ui.screens.over.hidden === false && !res && !reason) return;
    state = 'over'; pech = null; ui.pech.hidden = true; ui.hud.hidden = true;
    let rank = 0, won = false;
    if (res) {
      rank = res.standings.findIndex((s) => s.slot === me) + 1;
      won = rank === 1 && !res.tie;
      if (won) earned += 30 + 10 * (res.standings.length - 1);
      save.stats.onlinePlayed++; if (won) save.stats.onlineWins++;
      lastRoom = { standings: res.standings, wins: res.wins || {}, code: net.code };
    }
    save.coins += earned; persist();
    if (won) sfx.levelWin(); else sfx.levelLose();
    ui.overTitle.textContent = reason ? 'Muqabla Ruka' : won ? 'Aap Jeete!' : res && res.tie && rank <= 2 ? 'Barabar!' : `${rank}. Sthaan`;
    ui.overStars.innerHTML = '';
    ui.overScore.textContent = res ? `#${rank}` : '–';
    ui.overMsg.innerHTML = reason ? esc(reason) : roomBoardHtml(res.standings, res.wins || {});
    ui.overCoins.textContent = `+${earned} sikke · Kul ${save.coins}`;
    ui.nextBtn.hidden = true;
    ui.againBtn.textContent = net.role === 'host' ? 'Dobara khelo' : 'Dobara khelne ko kaho';
    ui.mapBtn.textContent = 'Menu';
    show('over');
  }
  function roomBoardHtml(standings, wins) {
    return '<ol class="standings">' + standings.map((s) => `<li class="${s.slot === me ? 'me' : ''}"><span class="dot" style="background:${SLOT_COLORS[s.slot]}"></span><b>${esc(s.name)}</b><span>${s.left ? 'chala gaya' : `${s.lives} jaan · ${s.cuts} kaati`}</span><span class="w">${wins[s.slot] || 0} jeet</span></li>`).join('') + '</ol>';
  }
  function updateOnline(dt) {
    elapsed += dt; timeLeft = Math.max(0, timeLeft - dt);
    const k = kiteDef();
    const meP = mpOf(me);
    if (player.alive) {
      if (pech) { player.vx *= 0.9; player.vy *= 0.9; constrain(player); }
      else updateKiteFlight(player, pointer.x, pointer.y - 30, pointer.down, dt, k.control, k.lift);
    } else {
      updateFalling(player, dt);
      player.respawn -= dt;
      if (player.respawn <= 0 && meP && meP.lives > 0) { player = makePlayer(player.fx); player.y = player.ay - 140; }
    }
    Object.values(others).forEach((o) => {
      if (o.alive) {
        const f = Math.min(1, dt * 12);
        o.vx = (o.tx - o.x) * 2;
        o.x += (o.tx - o.x) * f; o.y += (o.ty - o.y) * f; o.tailPhase += dt * 6;
      } else {
        updateFalling(o, dt);
        o.respawn -= dt;
        if (o.respawn <= 0) { const p = mpOf(o.slot); const n = makeOther(p); n.x = o.tx; n.y = o.ty; others[o.slot] = n; }
      }
    });
    sparks.forEach((s) => { s.t += dt; }); sparks = sparks.filter((s) => s.t < 1.5);
    if (net.role === 'guest') {
      sendT -= dt;
      if (sendT <= 0) { sendT = 0.05; send({ t: 's', x: player.x / W, y: player.y / H }); }
    } else hostUpdate(dt);
    if (pech) updatePechOnline(dt);
    if (Math.floor(timeLeft) !== Math.floor(timeLeft + dt)) updateHud();
  }
  let sparks = [], lastRoom = null;

  // ---------- Update ----------
  function constrain(k) {
    const d = dist(k.ax, k.ay, k.x, k.y);
    if (d > k.maxLen) { const f = k.maxLen / d; k.x = k.ax + (k.x - k.ax) * f; k.y = k.ay + (k.y - k.ay) * f; }
    k.x = clamp(k.x, 16, W - 16);
    k.y = clamp(k.y, 96, k.ay - 40);
  }
  function updateKiteFlight(k, tx, ty, steering, dt, power, lift = 1) {
    if (steering) { k.vx += (tx - k.x) * power * dt; k.vy += (ty - k.y) * power * dt; }
    else k.vy += (55 / lift) * dt;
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
      ai.timer = rand(1.2, 2.6) / (e.isBoss ? 1.4 : 1);
      if (player.alive && Math.random() < ai.aggro) {
        const sp = stringPoints(player, 6);
        const p = sp[Math.floor(rand(2, 5))];
        ai.tx = p.x + rand(-90, 90) + (e.ax < player.ax ? 70 : -70);
        ai.ty = Math.min(p.y, player.y) - rand(0, e.isBoss ? 120 : 80);
      } else { ai.tx = e.ax + rand(-W * 0.3, W * 0.3); ai.ty = rand(H * 0.15, H * 0.45); }
    }
    updateKiteFlight(e, ai.tx, ai.ty, true, dt, (0.9 + difficulty() * 0.15) * (e.isBoss ? 1.3 : 1));
  }

  function update(dt) {
    clouds.forEach((c) => { c.x += c.v * Math.sign(wind.x || 1) * dt; if (c.x > W + 120) c.x = -120; if (c.x < -120) c.x = W + 120; });
    if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) ui.banner.classList.remove('show'); }
    particles.forEach((p) => { p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter((p) => p.life > 0);

    if (state !== 'play') { idleMenu(dt); return; }
    if (mode === 'online') { updateOnline(dt); return; }

    elapsed += dt; timeLeft -= dt; windTimer -= dt;
    if (windTimer <= 0) {
      windTimer = WIND_CHANGE;
      const old = Math.sign(wind.x);
      wind.x = rand(0.3, 1) * (Math.random() < 0.6 ? -old : old) * (1 + level.city * 0.08);
      showBanner('Hawa badli', false, 800);
      noise(1.2, { vol: 0.06, freq: 500, q: 0.5, type: 'lowpass' });
    }
    if (timeLeft <= 0) { timeLeft = 0; updateHud(); endLevel(false); return; }

    const k = kiteDef();
    if (player.alive) {
      if (pech) { player.vx *= 0.9; player.vy *= 0.9; player.x += Math.sin(elapsed * 20) * 0.6; constrain(player); }
      else updateKiteFlight(player, pointer.x, pointer.y - 30, pointer.down, dt, k.control, k.lift);
    } else {
      updateFalling(player, dt);
      player.respawn -= dt;
      if (player.respawn <= 0 && lives > 0) { player = makePlayer(); player.y = player.ay - 140; showBanner('Nayi patang', false, 700); }
    }

    enemies.forEach((e) => {
      if (e.alive) { if (pech && pech.enemy === e) { e.vx *= 0.9; e.vy *= 0.9; } else updateAI(e, dt); }
      else updateFalling(e, dt);
    });
    enemies = enemies.filter((e) => e.alive || e.y < H + 60);
    if (!(level.boss && bossSpawned) && enemies.filter((e) => e.alive).length < level.maxEnemies && Math.random() < dt * 0.25) maybeSpawn();
    if (level.boss && !bossSpawned && score >= regularsNeeded()) maybeSpawn();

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

  let menuKites = [];
  function idleMenu(dt) {
    if (!menuKites.length) {
      menuKites = [0.2, 0.5, 0.8].map((f, i) => {
        const d = i === 1 ? kiteDef() : { color: ['#e8436b', '', '#1f9e8f'][i], accent: '#fff6e6', pattern: 'dot' };
        const k = makeKite(W * f, { color: d.color, accent: d.accent, pattern: d.pattern });
        k.ai = { tx: 0, ty: 0, timer: 0, aggro: 0 };
        return k;
      });
    }
    const d = kiteDef();
    menuKites[1].color = d.color; menuKites[1].accent = d.accent; menuKites[1].pattern = d.pattern;
    menuKites.forEach((k) => {
      k.ai.timer -= dt;
      if (k.ai.timer <= 0) { k.ai.timer = rand(1.5, 3); k.ai.tx = k.ax + rand(-120, 120); k.ai.ty = rand(H * 0.12, H * 0.4); }
      updateKiteFlight(k, k.ai.tx, k.ai.ty, true, dt, 0.8);
    });
  }

  // ---------- Render ----------
  function drawSky() {
    const s = theme.sky;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, s[0]); g.addColorStop(0.45, s[1]); g.addColorStop(0.8, s[2]); g.addColorStop(1, s[3]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sx = W * theme.sun[0], sy = H * theme.sun[1];
    const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 140);
    sg.addColorStop(0, 'rgba(255,240,190,1)'); sg.addColorStop(0.3, 'rgba(255,214,140,.7)'); sg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 140, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,230,.55)';
    clouds.forEach((c) => {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 50 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 28 * c.s, c.y - 8 * c.s, 30 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  function drawCity() {
    ctx.fillStyle = theme.far;
    const base = roofs.length ? roofs[0].h : H * 0.18;
    for (let i = 0; i < W; i += 46) {
      const h = 40 + ((i * 37) % 70);
      ctx.fillRect(i, H - base - h * 0.6 - 30, 40, h + 200);
      if (i % 184 === 0) { ctx.beginPath(); ctx.arc(i + 20, H - base - h * 0.6 - 30, 16, Math.PI, 0); ctx.fill(); }
    }
    if (theme.mark) drawLandmark(theme.mark, H - base - 30);
    roofs.forEach((r) => {
      const top = H - r.h;
      ctx.fillStyle = theme.roofs[r.shade]; ctx.fillRect(r.x, top, r.w, r.h);
      ctx.fillStyle = 'rgba(43,26,18,.25)'; ctx.fillRect(r.x, top, r.w, 6);
      ctx.fillStyle = 'rgba(255,230,190,.35)';
      for (let wy = top + 22; wy < H - 10; wy += 30) for (let wx = r.x + 12; wx < r.x + r.w - 16; wx += 26) ctx.fillRect(wx, wy, 10, 14);
      if (r.tank) { ctx.fillStyle = '#2b1a12'; ctx.fillRect(r.x + r.w - 34, top - 22, 24, 22); }
    });
  }
  function drawLandmark(type, baseY) {
    ctx.save();
    ctx.fillStyle = theme.far.replace(/[\d.]+\)$/, '0.55)');
    const cx = W * 0.5, u = Math.min(W, 700) / 700;
    if (type === 'charminar') {
      const w = 150 * u, h = 90 * u;
      ctx.fillRect(cx - w / 2, baseY - h, w, h + 60);
      for (const dx of [-w / 2, w / 2 - 14 * u]) { ctx.fillRect(cx + dx, baseY - h - 90 * u, 14 * u, 90 * u); ctx.beginPath(); ctx.arc(cx + dx + 7 * u, baseY - h - 90 * u, 9 * u, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = theme.sky[2]; ctx.beginPath(); ctx.arc(cx, baseY - 18 * u, 28 * u, Math.PI, 0); ctx.fillRect(cx - 28 * u, baseY - 18 * u, 56 * u, 40 * u); ctx.fill();
    } else if (type === 'imambara') {
      const w = 260 * u;
      ctx.fillRect(cx - w / 2, baseY - 50 * u, w, 110 * u);
      [[-80, 26], [0, 42], [80, 26]].forEach(([dx, r]) => { ctx.beginPath(); ctx.arc(cx + dx * u, baseY - 50 * u, r * u, Math.PI, 0); ctx.fill(); ctx.fillRect(cx + dx * u - 2, baseY - 50 * u - r * u - 14 * u, 4, 14 * u); });
      for (const dx of [-w / 2, w / 2 - 10 * u]) ctx.fillRect(cx + dx, baseY - 110 * u, 10 * u, 60 * u);
    } else if (type === 'ghat') {
      const x0 = W * 0.3;
      ctx.beginPath(); ctx.moveTo(x0 - 50 * u, baseY); ctx.quadraticCurveTo(x0 - 40 * u, baseY - 120 * u, x0, baseY - 170 * u); ctx.quadraticCurveTo(x0 + 40 * u, baseY - 120 * u, x0 + 50 * u, baseY); ctx.closePath(); ctx.fill();
      ctx.fillRect(x0 - 1, baseY - 200 * u, 2, 32 * u);
      ctx.fillStyle = '#e76f51'; ctx.beginPath(); ctx.moveTo(x0 + 1, baseY - 200 * u); ctx.lineTo(x0 + 18 * u, baseY - 193 * u); ctx.lineTo(x0 + 1, baseY - 186 * u); ctx.fill();
    }
    ctx.restore();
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
    if (k.isBoss) { ctx.fillStyle = '#ffc43d'; ctx.fillRect(x - 7, y - 24, 14, 4); }
  }
  function drawString(k) {
    ctx.lineWidth = k.isPlayer ? 1.8 : k.isBoss ? 1.6 : 1.2;
    ctx.strokeStyle = k.isPlayer ? manjhaDef().color : k.isBoss ? 'rgba(43,26,18,.85)' : 'rgba(43,26,18,.55)';
    ctx.globalAlpha = k.isPlayer ? 0.92 : 1;
    ctx.beginPath();
    if (k.falling) {
      if (k.cutAt) { ctx.moveTo(k.x, k.y + 10); ctx.quadraticCurveTo(k.x + 10, k.y + 40, k.x - 6, k.y + 70); }
    } else {
      const pts = stringPoints(k, 16);
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  function drawKiteShape(g, k, s) {
    g.save(); g.scale(s, s);
    g.strokeStyle = k.color === '#2b1a12' ? k.accent : k.color; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 26);
    for (let i = 1; i <= 6; i++) g.lineTo(Math.sin(k.tailPhase + i) * 6, 26 + i * 6);
    g.stroke();
    g.fillStyle = k.color;
    g.beginPath(); g.moveTo(0, -26); g.lineTo(22, 0); g.lineTo(0, 26); g.lineTo(-22, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.beginPath(); g.moveTo(0, -26); g.lineTo(22, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(43,26,18,.18)';
    g.beginPath(); g.moveTo(0, 26); g.lineTo(-22, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    g.fillStyle = k.accent;
    if (k.pattern === 'band') { g.beginPath(); g.moveTo(-11, -13); g.lineTo(11, -13); g.lineTo(16, -6); g.lineTo(-16, -6); g.closePath(); g.fill(); }
    else if (k.pattern === 'eye') { g.beginPath(); g.ellipse(0, 2, 9, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = k.color; g.beginPath(); g.arc(0, 2, 2.5, 0, Math.PI * 2); g.fill(); }
    else if (k.pattern === 'phulkari') {
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; g.beginPath(); g.moveTo(0, 2); g.lineTo(Math.cos(a) * 10, 2 + Math.sin(a) * 10); g.lineTo(Math.cos(a + 0.4) * 5, 2 + Math.sin(a + 0.4) * 5); g.closePath(); g.fill(); }
    } else { g.beginPath(); g.arc(0, 4, 4, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = 'rgba(43,26,18,.6)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 26); g.moveTo(-22, 0); g.quadraticCurveTo(0, -12, 22, 0); g.stroke();
    g.restore();
  }
  function drawKite(k) {
    ctx.save();
    ctx.translate(k.x, k.y);
    const tilt = k.falling ? k.rot : clamp(k.vx * 0.004, -0.4, 0.4) + Math.sin(k.tailPhase * 0.7) * 0.05;
    ctx.rotate(tilt);
    drawKiteShape(ctx, k, k.size);
    ctx.restore();
    if (k.isPlayer && !k.falling && state === 'play') {
      ctx.strokeStyle = 'rgba(255,246,230,.8)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.arc(k.x, k.y, 34, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    if ((k.isBoss || k.isRemote) && !k.falling) {
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(43,26,18,.75)';
      const w = ctx.measureText(k.name).width + 12;
      ctx.fillRect(k.x - w / 2, k.y - 58, w, 18);
      ctx.fillStyle = '#ffc43d'; ctx.fillText(k.name, k.x, k.y - 45);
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
    drawSky(); drawCity();
    const kites = state === 'play' ? (mode === 'online' ? [...Object.values(others), player] : [...enemies, player]) : menuKites;
    kites.forEach(drawFlyer);
    kites.forEach(drawString);
    if (pech) { const h = stringsCross(player, pech.enemy); if (h) pech.at = h; }
    kites.forEach(drawKite);
    drawPechSpark();
    if (mode === 'online' && state === 'play') sparks.forEach((s) => { ctx.fillStyle = 'rgba(255,240,180,.85)'; ctx.beginPath(); ctx.arc(s.x, s.y, 6 + Math.sin(s.t * 30) * 2, 0, Math.PI * 2); ctx.fill(); });
    particles.forEach((p) => { ctx.globalAlpha = clamp(p.life, 0, 1); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.r, p.r * 1.6); });
    ctx.globalAlpha = 1;
  }

  // ---------- Loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt); render();
    requestAnimationFrame(frame);
  }

  // Testing hook
  window.__patang = {
    get state() { return state; }, get score() { return score; }, get lives() { return lives; },
    get pech() { return !!pech; }, get coins() { return save.coins; }, get unlocked() { return save.unlocked; },
    get level() { return levelIndex; }, get bossSpawned() { return bossSpawned; },
    get mode() { return mode; }, get role() { return net.role; }, get me() { return me; }, get mp() { return mp; }, get lobbySize() { return lobby.length; },
    tap: pullTap, startLevel, addCoins: (n) => { save.coins += n; refreshCoins(); },
  };

  $('saveNote').textContent = STORE ? 'Aapki progress isi phone ke browser mein save hoti hai.' : 'Is preview mein progress save nahi hoti. GitHub Pages wale link par hoti hai.';
  resize();
  refreshCoins();
  requestAnimationFrame(frame);
})();
