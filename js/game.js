'use strict';
// UI, actions, mini-game, onboarding, settings and the game loop.
(function () {
  const $ = (id) => document.getElementById(id);
  const S = G.scene;
  const clamp = G.clamp;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const pet = () => G.state.pet;

  const ui = {
    busy: false, override: null, pose: null, outside: false,
    lastKey: '', lastBg: '', bubbleText: '', bubbleUntil: 0,
    lastZ: 0, lastPetTap: 0, loop: null, saveCount: 0, joyT: 0,
  };

  const GAUGES = [
    ['hunger', 'food', 'Food'], ['fun', 'play', 'Fun'], ['energy', 'energy', 'Energy'],
    ['hygiene', 'clean', 'Clean'], ['bladder', 'potty', 'Potty'],
  ];
  const NEED_EMOJI = { hunger: '🍖', fun: '🎾', energy: '💤', hygiene: '🛁', bladder: '🌳' };

  // ================= boot =================
  function boot() {
    // hand-drawn icons instead of emoji (the emoji in the HTML are only a fallback)
    document.querySelectorAll('[data-ico]').forEach((el) => { if (S.ui[el.dataset.ico]) el.innerHTML = S.ui[el.dataset.ico]; });
    if (new URLSearchParams(location.search).has('debug')) setupDebug();
    G.state = G.load();
    if (!G.state) return showOnboarding();
    G.catchUp(G.state, G.now());
    G.events.length = 0; // offline events are summarised below instead of replayed
    startGame(true);
  }

  function startGame(returning) {
    $('onboard').hidden = true;
    $('game').hidden = false;
    buildHud();
    G.photos.init().then(() => { S.pickPhotos(); ui.lastBg = ''; render(); });
    ui.lastKey = ''; ui.lastBg = '';
    render();
    if (!ui.loop) ui.loop = setInterval(tick, 1000);
    const p = pet();
    if (returning && p.flags.lonely) {
      say('I missed you!', 4000);
      petAnim('anim-jump', 900);
      toast(`${p.name} missed you! Some cuddles and care will cheer them up.`);
    } else if (returning && p.poops.length) {
      toast('Oops, there was an accident while you were away.');
    }
    xmasHello(p, returning && (p.flags.lonely || p.poops.length));
  }

  // December: snow, fairy lights, a tree and a Santa hat. ?xmas=1 / ?xmas=0 forces it on or off.
  function isXmas() {
    const q = location.search.match(/[?&]xmas=([01])/);
    return q ? q[1] === '1' : new Date(G.now()).getMonth() === 11;
  }
  // a little greeting once a day on 24-26 December
  function xmasHello(p, busy) {
    const d = new Date(G.now()), day = d.getDate();
    if (d.getMonth() !== 11 || day < 24 || day > 26) return;
    const k = 'doggogotchi.xmasHello', today = d.toDateString();
    try { if (localStorage.getItem(k) === today) return; localStorage.setItem(k, today); } catch (e) { /* private mode: just greet */ }
    setTimeout(() => {
      toast(`:tree: Merry Christmas from ${p.name}! :gift:`, 5000);
      S.confetti();
      petAnim('anim-jump', 900);
    }, busy ? 4800 : 900);
  }

  function tick() {
    if (!G.state) return;
    G.catchUp(G.state, G.now());
    const st = G.stageOf(pet()), order = ['baby', 'kid', 'adult'];
    if (order.indexOf(st) > order.indexOf(pet().stage)) { pet().stage = st; G.events.push('grew'); }
    handleEvents();
    render();
    if (++ui.saveCount % 30 === 0) G.save();
  }

  function handleEvents() {
    if (ui.busy || !G.events.length) return;
    const evs = G.events.splice(0);
    const p = pet();
    for (const e of new Set(evs)) {
      if (e === 'accident') { S.sfx('sad'); say('Oops… sorry!', 3000); if (!pet().flags.asleep) petAnim('anim-shiver', 600); }
      if (e === 'sick') toast(`${p.name} isn't feeling well. Some medicine :medicine: will help.`);
      if (e === 'cured') { S.sfx('sparkle'); S.burst('sparkle', 50, 50, 8, 30); toast(`${p.name} feels all better! :sparkle:`); }
      if (e === 'woke') { say('Good morning!', 3000); petAnim('anim-stretch', 900); }
      if (e === 'cheered') { S.burst('heart', 50, 45, 6, 24); say("Yay, you're here!", 3000); }
      if (e === 'grew') celebrate();
    }
  }

  // ================= rendering =================
  function buildHud() {
    $('hud').innerHTML = GAUGES.map(([k, icon, label]) =>
      `<div class="gauge" id="g-${k}" title="${label}"><div class="ring"><span>${S.ui[icon]}</span></div><small>${label}</small></div>`
    ).join('');
  }

  function render() {
    const p = pet(), s = p.stats;
    $('petName').textContent = p.name;
    $('stageBadge').textContent = `${G.STAGES[p.stage]} · day ${Math.floor(G.ageDays(p)) + 1}`;
    $('bond').innerHTML = `${S.ui.heart}<b>${Math.round(s.bond)}</b>`;

    for (const [k] of GAUGES) {
      const v = Math.round(k === 'bladder' ? 100 - s.bladder : s[k]);
      const el = $('g-' + k);
      el.style.setProperty('--v', v);
      el.classList.toggle('low', v < G.LOW);
      el.classList.toggle('mid', v >= G.LOW && v < 60);
    }

    const hour = new Date(G.now()).getHours();
    const xmas = isXmas();
    const bgKey = (ui.outside ? 'g' : 'r') + hour + (xmas ? 'x' + p.name : '');
    if (bgKey !== ui.lastBg) {
      const bgOpt = { xmas, name: p.name };
      $('bg').innerHTML = ui.outside ? S.garden(hour, bgOpt) : S.room(hour, bgOpt);
      ui.lastBg = bgKey;
    }
    $('scene').classList.toggle('lights-off', p.flags.asleep && !ui.outside);
    $('scene').classList.toggle('outside', ui.outside);

    const mood = ui.override || G.mood(p);
    const opt = {
      pose: ui.pose || (p.flags.asleep ? 'lie' : 'sit'),
      chubby: G.isChubby(p),
      dirty: s.hygiene < G.LOW,
      buddy: G.isBestBuddy(p),
      scarf: G.state.settings.scarf,
      santa: xmas,
    };
    opt.blanket = opt.pose === 'lie' && p.flags.asleep;
    const key = [p.species, p.stage, mood, opt.pose, opt.chubby, opt.dirty, opt.buddy, opt.scarf, opt.blanket, opt.santa].join('|');
    if (key !== ui.lastKey) {
      $('pet').innerHTML = G.art.build(p.species, p.stage, mood, opt);
      $('petWrap').dataset.mood = mood;
      ui.lastKey = key;
    }

    renderPoops();

    // speech bubble
    let text = Date.now() < ui.bubbleUntil ? ui.bubbleText : G.bubbleText(p);
    if (ui.outside || (p.flags.asleep && Date.now() >= ui.bubbleUntil) || (ui.busy && Date.now() >= ui.bubbleUntil)) text = '';
    const b = $('bubble');
    if (b.dataset.text !== text) { b.dataset.text = text; b.innerHTML = S.rich(text); }
    b.classList.toggle('show', !!text);

    // floating Zzz while asleep
    if (p.flags.asleep && !ui.busy && Date.now() - ui.lastZ > 1500) {
      ui.lastZ = Date.now();
      S.fx('<span class="fx-z">z</span>', 58 + Math.random() * 6, 58, { cls: 'fx-zz' });
    }

    // action bar
    $('btnMedicine').hidden = !(p.flags.sick && !p.flags.medicine);
    const sIco = p.flags.asleep ? 'wake' : 'sleep';
    const ico = $('btnSleep').querySelector('.ico');
    if (ico.dataset.ico !== sIco) { ico.dataset.ico = sIco; ico.innerHTML = S.ui[sIco]; }
    $('btnSleep').querySelector('.lbl').textContent = p.flags.asleep ? 'Wake' : 'Sleep';
    $('actions').classList.toggle('asleep', p.flags.asleep);

    // tab title
    const need = G.needs(p)[0];
    const title = p.flags.sick ? `🤒 ${p.name} feels sick` : need ? `${NEED_EMOJI[need]} ${p.name} needs you` : `${p.name} · Doggogotchi`;
    if (document.title !== title) document.title = title;
  }

  function renderPoops() {
    const layer = $('poops'), p = pet();
    const ids = new Set(p.poops.map((x) => String(x.id)));
    for (const el of [...layer.children]) if (!ids.has(el.dataset.id) && !el.classList.contains('gone')) el.remove();
    for (const poop of p.poops) {
      if (layer.querySelector(`[data-id="${poop.id}"]`)) continue;
      const el = document.createElement('button');
      el.className = 'poop';
      el.dataset.id = poop.id;
      el.setAttribute('aria-label', 'Clean up the mess');
      el.style.left = poop.x * 100 + '%';
      el.style.bottom = 4 + ((poop.x * 1000) % 7) + '%';
      el.innerHTML = S.props.poop();
      el.addEventListener('click', () => scoop(poop.id));
      layer.appendChild(el);
    }
  }

  // ================= helpers =================
  function say(text, ms = 2500) {
    ui.bubbleText = text;
    ui.bubbleUntil = Date.now() + ms;
    if (G.state) render();
  }
  let toastT;
  function toast(text, ms = 3200) {
    const t = $('toast');
    t.innerHTML = S.rich(text);
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), ms);
  }
  function setMood(m) { ui.override = m; render(); }
  function petAnim(cls, ms) {
    const w = $('petWrap');
    w.classList.remove(cls);
    void w.offsetWidth; // restart the animation
    w.classList.add(cls);
    return wait(ms).then(() => w.classList.remove(cls));
  }
  async function run(fn) {
    ui.busy = true;
    document.body.classList.add('busy');
    try { await fn(); } finally {
      ui.busy = false; ui.override = null; ui.pose = null;
      document.body.classList.remove('busy');
      render(); G.save();
    }
  }
  function front(html, cls) {
    const f = $('front');
    f.innerHTML = html || '';
    f.className = 'front' + (cls ? ' show ' + cls : '');
  }
  function add(k, v) { const s = pet().stats; s[k] = clamp(s[k] + v); }

  // ================= actions =================
  const ACTIONS = {
    feed: () => openSheet(`<h3>Feed ${esc(pet().name)}</h3>
      <div class="choices">
        <button class="choice" data-feed="meal"><span class="big">${S.ui.meal}</span>Meal<small>Fills the tummy</small></button>
        <button class="choice" data-feed="treat"><span class="big">${S.ui.treat}</span>Treat<small>A little snack, +fun</small></button>
      </div>`),
    play: doPlay,
    potty: doPotty,
    clean: () => {
      const n = pet().poops.length;
      openSheet(`<h3>Clean up</h3>
      <div class="choices">
        <button class="choice" data-clean="bath"><span class="big">${S.ui.bath}</span>Bath<small>Squeaky clean</small></button>
        <button class="choice" data-clean="scoop" ${n ? '' : 'data-empty="1"'}><span class="big">${S.ui.scoop}</span>Scoop<small>${n ? `${n} mess${n > 1 ? 'es' : ''} to clean` : 'All tidy'}</small></button>
      </div>`);
    },
    sleep: doSleep,
    medicine: doMedicine,
  };

  function onAction(name) {
    if (ui.busy) return;
    const p = pet();
    S.sfx('tap');
    if (p.flags.asleep && name !== 'sleep') {
      toast(`Shh… ${p.name} is sleeping. Wake them up first.`);
      return;
    }
    ACTIONS[name]();
  }

  // Point on the pet (in its 200x200 drawing) as % of the scene.
  function petPt(x, y) {
    const r = $('petWrap').getBoundingClientRect(), s = $('scene').getBoundingClientRect();
    return [((r.left + (r.width * x) / 200 - s.left) / s.width) * 100, ((r.top + (r.height * y) / 200 - s.top) / s.height) * 100];
  }
  const MOUTH = () => petPt(100, pet().stage === 'baby' ? 118 : 108);
  // Throw something from off-screen left into the pet's mouth.
  function toss(html, size, ms = 700) {
    const [mx, my] = MOUTH();
    S.fx(html, 0, 0, { cls: 'fx-toss', size, life: ms + 100, vars: { x0: '4%', y0: '48%', x1: mx + '%', y1: my + '%', dur: ms + 'ms' } });
  }

  async function feed(kind) {
    const p = pet(), s = p.stats, sp = G.SPECIES[p.species];
    if (kind === 'meal' && s.hunger >= 92) { say("I'm full!"); petAnim('anim-no', 700); return; }
    await run(async () => {
      const need = s.hunger < 60;
      const w = $('petWrap');
      if (kind === 'meal') {
        front(S.props.bowl(5), 'bowl slide');
        S.sfx('whoosh');
        setMood('wow');
        await wait(550);
        setMood('eat');
        w.classList.add('anim-eat');
        for (let n = 4; n >= 0; n--) {
          S.sfx('crunch');
          const [mx, my] = MOUTH();
          S.burst('crumb', mx, my + 6, 2, 16, 'fx-crumb');
          await wait(330);
          front(S.props.bowl(n), 'bowl');
        }
        w.classList.remove('anim-eat');
        add('hunger', 40); add('bladder', 15);
        setMood('lick');
        S.label('+40 🍖', 58, 38);
        await wait(700);
      } else {
        setMood('wow');
        toss(S.props.treat(), 54);
        S.sfx('whoosh');
        await wait(560);
        petAnim('anim-catch', 450);
        await wait(160);
        setMood('eat');
        w.classList.add('anim-eat');
        S.sfx('crunch');
        const [mx, my] = MOUTH();
        S.burst('crumb', mx, my + 6, 5, 22, 'fx-crumb');
        await wait(700);
        w.classList.remove('anim-eat');
        const t = G.now();
        p.treats = p.treats.filter((x) => t - x < 6 * G.HOUR).concat(t);
        add('hunger', 12); add('fun', Math.round(10 * (sp.treatFun || 1))); add('bladder', 5);
        setMood('lick');
        S.label('+fun 🦴', 58, 38);
        await wait(600);
        if (p.treats.length >= 4 && !G.isChubby(p)) {
          p.chubbyUntil = t + 6 * G.HOUR;
          toast(`${p.name} is a bit chubby from all those treats! (It wears off.)`);
        }
      }
      setMood('joy'); S.sfx('happy');
      const [hx, hy] = petPt(100, 40);
      S.burst('heart', hx, hy, 3, 16);
      petAnim('anim-wiggle', 500);
      G.interact(p, need ? 1 : 0.3);
      await wait(700);
      if (kind === 'meal') { front(S.props.bowl(0), 'bowl slide-out'); await wait(400); }
      front();
    });
  }

  // ================= play: game picker + mini games =================
  const GAMES = {
    catch: { ico: (c) => (c ? 'bubbles' : 'play'), title: (c) => (c ? 'Bubbles' : 'Catch'), desc: (c) => (c ? 'Pop them in the pool' : 'Catch the ball'), unit: ' / 5' },
    memory: { ico: () => 'cards', title: () => 'Memory', desc: () => (G.photos.status === 'ready' ? 'Find pairs of us' : 'Find the pairs'), unit: ' moves', low: true },
    tricks: { ico: () => 'hoop', title: () => 'Tricks', desc: () => 'Copy the tricks', unit: ' tricks' },
    yuzu: { ico: () => 'yuzu', title: () => 'Yuzu stack', desc: () => 'Balance them high', unit: ' yuzu', only: (sp) => !!sp.chill },
    snow: { ico: () => 'snowman', title: () => 'Snowballs', desc: () => 'Hit the snowman', unit: ' / 6', only: () => isXmas() },
  };
  const bests = () => (G.state.best = G.state.best || {});
  // keeps the best score; returns true when it is a new record
  function keepBest(k, v) {
    const b = bests(), old = b[k];
    if (old == null || (GAMES[k].low ? v < old : v > old)) { b[k] = v; return old != null; }
    return false;
  }

  async function doPlay() {
    const p = pet(), sp = G.SPECIES[p.species], capy = !!sp.chill;
    if (p.flags.sick) { say("I'm too sick to play…"); return; }
    if (p.stats.energy < 15) { say('Too tired… nap first?'); petAnim('anim-no', 700); return; }
    const b = bests();
    const cards = Object.entries(GAMES).filter(([, g]) => !g.only || g.only(sp)).map(([k, g]) =>
      `<button class="choice game-card" data-game="${k}"><span class="big">${S.ui[g.ico(capy)]}</span>${g.title(capy)}<small>${g.desc(capy)}</small>` +
      `<em class="best">${b[k] != null ? `<i class="msg-ico">${S.ui.trophy}</i>${b[k]}${g.unit}` : 'New!'}</em></button>`).join('');
    openSheet(`<h3>Play with ${esc(p.name)}</h3><div class="choices games">${cards}</div>`);
  }
  async function playGame(k) {
    const sp = G.SPECIES[pet().species];
    const fn = { catch: minigame, memory: memoryGame, tricks: trickGame, yuzu: yuzuGame, snow: snowGame }[k];
    if (fn) await run(() => fn(sp));
  }

  // shared bits for every game
  function miniOpen(icon, title, score) {
    const mini = $('mini');
    mini.className = 'mini on';
    mini.innerHTML = `<div class="mini-hud"><span class="mini-title"><i class="msg-ico">${S.ui[icon]}</i>${title}<b id="miniScore">${score}</b></span><button id="miniQuit">Done</button></div>`;
    return mini;
  }
  function miniScore(t) { const e = $('miniScore'); if (e) e.textContent = t; }
  function miniClose() { const m = $('mini'); m.className = 'mini'; m.innerHTML = ''; }
  function banner(text, ms = 1100) {
    const m = $('mini'); if (!m) return;
    m.querySelectorAll('.mini-banner').forEach((b) => b.remove());
    const b = document.createElement('div');
    b.className = 'mini-banner'; b.innerHTML = S.rich(text);
    m.appendChild(b);
    if (ms) setTimeout(() => b.remove(), ms);
  }
  function reward({ fun, energy, bond = 0, played, icon, msg, perfect, best }) {
    const p = pet();
    add('fun', fun); add('energy', -energy); add('hunger', -3);
    if (bond) add('bond', bond);
    G.interact(p, played ? 1 : 0);
    S.label(`+${fun} <i class="msg-ico">${S.ui[icon]}</i>`, 50, 38);
    setMood('joy'); S.sfx('happy');
    if (!played) return;
    if (perfect) { S.confetti(36); S.sfx('grow'); petAnim('anim-spin', 900); }
    toast(best ? `:trophy: New best! ${msg}` : msg);
  }
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // a point on the scene in %, from a client rect
  function scenePct(r) {
    const s = $('scene').getBoundingClientRect();
    return [((r.left + r.width / 2 - s.left) / s.width) * 100, ((r.top + r.height / 2 - s.top) / s.height) * 100];
  }

  // ---- Memory pairs: drawn icons, or our photos once the wall is unlocked ----
  function memoryGame() {
    return new Promise((resolve) => {
      const photos = G.photos.status === 'ready' ? shuffle(G.photos.urls.slice()) : [];
      const icons = shuffle(['treat', 'play', 'bow', 'yarn', 'heart', 'star', 'leaf', 'gift', 'sparkle', 'bandana', 'yuzu', 'bath']);
      const faces = Array.from({ length: 6 }, (_, i) => (photos[i] ? `<img src="${esc(photos[i])}" alt="">` : S.ui[icons[i]]));
      const deck = shuffle([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]);
      const mini = miniOpen('cards', photos.length ? 'Find us!' : 'Find the pairs!', '0 moves');
      mini.classList.add('board-game');
      const board = document.createElement('div');
      board.className = 'mem-board';
      board.innerHTML = deck.map((f, i) => `<button class="mem-card" data-i="${i}" aria-label="Card"><span class="mem-inner"><span class="mem-back">${S.ui.paw}</span><span class="mem-face">${faces[f]}</span></span></button>`).join('');
      mini.appendChild(board);
      let open = [], moves = 0, pairs = 0, lock = false, finished = false;
      setMood('wow');
      $('miniQuit').onclick = () => finish(false);
      board.addEventListener('click', (e) => {
        const c = e.target.closest('.mem-card');
        if (!c || lock || finished || c.classList.contains('up')) return;
        c.classList.add('up'); S.sfx('tap');
        open.push(c);
        if (open.length < 2) return;
        moves++; miniScore(`${moves} move${moves === 1 ? '' : 's'}`);
        const [a, b] = open; open = [];
        if (deck[a.dataset.i] === deck[b.dataset.i]) {
          pairs++;
          a.classList.add('done'); b.classList.add('done');
          const [x, y] = scenePct(b.getBoundingClientRect());
          S.burst('sparkle', x, y, 4, 10); S.sfx('sparkle');
          setMood('joy'); petAnim('anim-hop', 600);
          if (pairs === 6) setTimeout(() => finish(true), 700);
          else setTimeout(() => { if (!finished) { ui.override = null; setMood('wow'); } }, 700);
        } else {
          lock = true;
          setMood('meh');
          setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); lock = false; if (!finished) setMood('wow'); }, 850);
        }
      });
      function finish(done) {
        if (finished) return;
        finished = true;
        board.classList.add('out');
        setTimeout(() => {
          miniClose();
          const best = done && keepBest('memory', moves);
          reward({ fun: done ? Math.max(12, 36 - (moves - 6) * 2) : 4 + pairs * 4, energy: 6, played: moves > 0, icon: 'cards',
            perfect: done && moves <= 9, best, msg: done ? `All pairs in ${moves} moves!` : `${pairs} of 6 pairs. Good fun!` });
          setTimeout(resolve, 1100);
        }, 300);
      }
    });
  }

  // ---- Trick training: watch the tricks, then repeat them ----
  const TRICKS = [
    { k: 'spin', ico: 'tspin', name: 'Spin', anim: 'anim-spin', ms: 900 },
    { k: 'jump', ico: 'tjump', name: 'Jump', anim: 'anim-jump', ms: 900 },
    { k: 'dance', ico: 'tdance', name: 'Dance', anim: 'anim-wiggle', ms: 600 },
    { k: 'speak', ico: 'tspeak', name: 'Speak', anim: 'anim-bob', ms: 600 },
  ];
  function trickGame(sp) {
    return new Promise((resolve) => {
      const MAX = 8, seq = [];
      let input = 0, turn = false, finished = false, busyTrick = false;
      const mini = miniOpen('hoop', 'Copy me!', 'Level 1');
      const bar = document.createElement('div');
      bar.className = 'trick-bar';
      bar.innerHTML = TRICKS.map((t) => `<button class="trick t-${t.k}" data-k="${t.k}" disabled><i>${S.ui[t.ico]}</i>${t.name}</button>`).join('');
      mini.appendChild(bar);
      $('miniQuit').onclick = () => finish();
      setMood('wow');
      setTimeout(nextRound, 600);

      async function perform(k) {
        const t = TRICKS.find((x) => x.k === k);
        const btn = bar.querySelector(`[data-k="${k}"]`);
        btn.classList.add('lit');
        setMood('joy');
        if (k === 'speak') {
          const [mx, my] = MOUTH();
          S.label(sp.chill ? 'Squeak!' : 'Woof!', mx + 6, my - 8); S.sfx('pop');
        } else S.sfx('tap');
        await petAnim(t.anim, t.ms);
        btn.classList.remove('lit');
      }
      async function nextRound() {
        if (finished) return;
        seq.push(TRICKS[Math.floor(Math.random() * TRICKS.length)].k);
        miniScore(`Level ${seq.length}`);
        turn = false; bar.querySelectorAll('button').forEach((b) => (b.disabled = true));
        banner('Watch me!', 900);
        await wait(900);
        for (const k of seq) { if (finished) return; await perform(k); await wait(220); }
        if (finished) return;
        banner('Your turn!', 900);
        ui.override = null; setMood('wow');
        input = 0; turn = true;
        bar.querySelectorAll('button').forEach((b) => (b.disabled = false));
      }
      bar.addEventListener('click', async (e) => {
        const b = e.target.closest('.trick');
        if (!b || !turn || busyTrick || finished) return;
        const k = b.dataset.k;
        if (k !== seq[input]) {
          turn = false;
          b.classList.add('wrong'); S.sfx('sad');
          setMood('meh'); petAnim('anim-no', 700);
          banner('Oops! :heart:', 1000);
          setTimeout(() => finish(), 1100);
          return;
        }
        busyTrick = true;
        await perform(k);
        busyTrick = false;
        input++;
        if (input < seq.length) return;
        turn = false;
        const [x, y] = petPt(100, 60);
        S.burst('heart', x, y, 3, 16); S.sfx('sparkle');
        if (seq.length >= MAX) { banner('Trick master!', 0); setTimeout(() => finish(), 900); return; }
        banner(['Good dog!', 'Clever!', 'Yes!', 'Wow!'][seq.length % 4], 800);
        setTimeout(nextRound, 900);
      });
      function finish() {
        if (finished) return;
        finished = true;
        const done = seq.length - (input < seq.length ? 1 : 0);
        setTimeout(() => {
          miniClose();
          const best = done > 0 && keepBest('tricks', done);
          reward({ fun: 8 + done * 4, energy: 4 + done, bond: Math.min(6, done), played: seq.length > 0, icon: 'hoop',
            perfect: done >= MAX, best, msg: done >= MAX ? `All ${MAX} tricks! What a star.` : `${done} trick${done === 1 ? '' : 's'} in a row!` });
          setTimeout(resolve, 1100);
        }, 300);
      }
    });
  }

  // ---- Yuzu balance (capybara): drop yuzu onto the pile on its head ----
  function yuzuGame() {
    return new Promise((resolve) => {
      const MAX = 8;
      const mini = miniOpen('yuzu', 'Stack the yuzu!', '0 yuzu');
      mini.classList.add('tap-game');
      const sr = $('scene').getBoundingClientRect(), wr = $('petWrap').getBoundingClientRect();
      const own = [...$('pet').querySelectorAll('circle')].find((c) => c.getAttribute('fill') === '#F6C945' && c.getAttribute('r') === '12');
      // stacked yuzu match the one the capybara already wears
      // (the fruit fills about 65% of its icon box)
      const size = Math.round(own ? own.getBoundingClientRect().width / 0.62 : wr.width * 0.2), step = size * 0.6;
      const hr = (own || $('pet').querySelector('.p-head') || $('pet')).getBoundingClientRect();
      const baseX = hr.left + hr.width / 2 - sr.left, baseY = hr.top - sr.top + (own ? 2 : 6);
      const pile = document.createElement('div');
      pile.className = 'yuzu-pile';
      pile.style.cssText = `left:${baseX}px;top:${baseY}px`;
      mini.appendChild(pile);
      const mover = document.createElement('div');
      mover.className = 'yuzu-mover';
      mover.style.width = mover.style.height = size + 'px';
      mover.innerHTML = S.ui.yuzu;
      mini.appendChild(mover);
      const lives = () => `<span class="lives">${S.ui.heart.repeat(hearts)}</span>`;
      let stack = [], hearts = 3, dropping = false, finished = false, t0 = performance.now(), raf;
      const topY = () => baseY - stack.length * step;
      const lastX = () => (stack.length ? stack[stack.length - 1] : 0);
      const amp = Math.min(sr.width * 0.36, 150);
      function hud() { const s = $('miniScore'); if (s) s.innerHTML = `${stack.length} yuzu ${lives()}`; }
      hud();
      setMood('wow');
      function tick(now) {
        if (finished) return;
        if (!dropping) {
          const speed = 1.6 + stack.length * 0.35;
          const x = baseX + Math.sin(((now - t0) / 1000) * speed) * amp;
          mover.style.left = x - size / 2 + 'px';
          mover.style.top = topY() - size * 1.6 + 'px';
          mover.dataset.x = x;
        }
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
      $('miniQuit').onclick = (e) => { e.stopPropagation(); finish(); };
      mini.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button') || dropping || finished) return;
        dropping = true;
        const x = Number(mover.dataset.x), off = x - baseX;
        const ok = Math.abs(off - lastX()) < size * 0.45;
        mover.style.transition = 'top 0.28s cubic-bezier(0.5, 0, 1, 1)';
        mover.style.top = topY() - size * (ok ? 1 : 0.4) + 'px';
        S.sfx('tap');
        setTimeout(() => {
          mover.style.transition = '';
          if (ok) {
            stack.push(off);
            const y = document.createElement('i');
            y.className = 'yuzu-in';
            y.style.cssText = `width:${size}px;height:${size}px;left:${off - size / 2}px;top:${-stack.length * step - size * 0.28}px`;
            y.innerHTML = S.ui.yuzu;
            pile.appendChild(y);
            const lean = stack.reduce((a, v) => a + v, 0) / stack.length / size;
            pile.style.rotate = Math.max(-10, Math.min(10, lean * 7)) + 'deg';
            S.sfx('pop'); setMood('joy'); petAnim('anim-bob', 600);
            const [lx, ly] = scenePct(y.getBoundingClientRect());
            S.label(['Nice!', 'Steady…', 'Wow!', 'So high!'][stack.length % 4], lx, ly - 6);
            hud();
            if (stack.length >= MAX) { banner('Yuzu tower!', 0); return finish(); }
          } else {
            hearts--;
            const f = document.createElement('i');
            f.className = 'yuzu-fall' + (off > lastX() ? ' right' : '');
            f.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${topY() - size * 1.4}px`;
            f.innerHTML = S.ui.yuzu;
            mini.appendChild(f);
            setTimeout(() => f.remove(), 900);
            S.sfx('sad'); setMood('meh'); petAnim('anim-no', 600);
            hud();
            if (hearts <= 0) return finish();
          }
          setTimeout(() => { dropping = false; if (!finished) { ui.override = null; setMood('wow'); } }, 250);
        }, 300);
      });
      function finish() {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        mover.remove();
        const n = stack.length;
        setTimeout(() => {
          miniClose();
          const best = n > 0 && keepBest('yuzu', n);
          reward({ fun: 8 + n * 4, energy: 5, played: n > 0 || hearts < 3, icon: 'yuzu', perfect: n >= MAX, best,
            msg: n >= MAX ? `A tower of ${MAX} yuzu!` : `${n} yuzu balanced. So chill.` });
          setTimeout(resolve, 1100);
        }, n >= MAX ? 1200 : 500);
      }
    });
  }

  // ---- Snowball toss (December): tap to throw at the sliding snowman ----
  function snowGame() {
    return new Promise(async (resolve) => {
      const TOTAL = 6, w = $('petWrap');
      setMood('wow');
      $('scene').classList.add('fade');
      await wait(300);
      ui.outside = true; render();
      w.style.setProperty('--walk', '-30%');
      $('scene').classList.remove('fade');
      await wait(400);
      const mini = miniOpen('snowman', 'Hit the snowman!', `0 / ${TOTAL}`);
      mini.classList.add('tap-game');
      const target = document.createElement('div');
      target.className = 'snow-target';
      target.innerHTML = S.ui.snowman;
      mini.appendChild(target);
      let thrown = 0, hits = 0, flying = false, finished = false, t0 = performance.now(), raf;
      function tick(now) {
        if (finished) return;
        const sp = 0.7 + hits * 0.18;
        target.style.left = 50 + Math.sin(((now - t0) / 1000) * sp) * 32 + '%';
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
      banner('Tap to throw!', 1200);
      $('miniQuit').onclick = (e) => { e.stopPropagation(); finish(); };
      mini.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button') || flying || finished) return;
        flying = true; thrown++;
        const sr = $('scene').getBoundingClientRect();
        const tx = ((e.clientX - sr.left) / sr.width) * 100, ty = ((e.clientY - sr.top) / sr.height) * 100;
        const ball = document.createElement('i');
        ball.className = 'snowball';
        mini.appendChild(ball);
        S.sfx('tap');
        requestAnimationFrame(() => { ball.style.left = tx + '%'; ball.style.top = ty + '%'; ball.classList.add('go'); });
        setTimeout(() => {
          ball.remove();
          const tr = target.getBoundingClientRect();
          const cx = tr.left + tr.width / 2, cy = tr.top + tr.height / 2;
          const hit = Math.hypot(e.clientX - cx, e.clientY - cy) < tr.width * 0.85;
          S.fx(`<span class="splat"></span>`, tx, ty, { cls: 'fx-pop', size: 46 });
          if (hit) {
            hits++;
            target.classList.remove('hit'); void target.offsetWidth; target.classList.add('hit');
            S.sfx('pop'); S.burst('sparkle', tx, ty - 4, 3, 10);
            S.label(['Bonk!', 'Got him!', 'Splat!', 'Bullseye!'][hits % 4], tx, ty - 10);
            setMood('joy'); petAnim('anim-jump', 900);
          } else {
            S.label('missed!', tx, ty - 8);
            setMood('meh');
          }
          miniScore(`${hits} / ${TOTAL}`);
          setTimeout(() => { flying = false; if (!finished) { ui.override = null; setMood('wow'); } if (thrown >= TOTAL) finish(); }, 450);
        }, 400);
      });
      async function finish() {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        await wait(300);
        miniClose();
        const best = thrown > 0 && keepBest('snow', hits);
        reward({ fun: 6 + hits * 5, energy: 6, played: thrown > 0, icon: 'snowman', perfect: hits === TOTAL, best,
          msg: hits === TOTAL ? 'Every single snowball!' : `${hits} of ${thrown} hits. Brrr, fun!` });
        await wait(1300);
        $('scene').classList.add('fade');
        await wait(300);
        w.style.setProperty('--walk', '0%');
        ui.outside = false; S.pickPhotos(); render();
        $('scene').classList.remove('fade');
        resolve();
      }
    });
  }

  function minigame(sp) {
    return new Promise((resolve) => {
      const capy = !!sp.chill, total = 5, mini = $('mini');
      let round = 0, caught = 0, finished = false;
      miniOpen(capy ? 'bubbles' : 'play', capy ? 'Pop the bubbles!' : 'Catch the ball!', `0 / ${total}`);
      if (capy) {
        front(S.props.pool(), 'pool');
        $('scene').classList.add('spa');
        S.sfx('splash');
        const [cx, cy] = petPt(100, 170);
        S.burst('drop', cx, cy, 6, 30, 'fx-splash');
      }
      setMood('wow');
      $('miniQuit').onclick = finish;
      setTimeout(next, 600);

      function next() {
        if (finished) return;
        if (round >= total) return finish();
        round++;
        setMood('wow');
        spawn();
      }
      function spawn() {
        const el = document.createElement('button');
        el.className = 'target ' + (capy ? 't-bubble' : 't-ball');
        el.setAttribute('aria-label', capy ? 'Bubble' : 'Ball');
        el.innerHTML = (capy ? S.props.bubble() : S.props.ball()) + '<i class="target-shadow"></i>';
        const x = 10 + Math.random() * 72;
        el.style.left = x + '%';
        el.style.animationDuration = Math.max(1.3, 2.3 - round * 0.18) + 's';
        let hit = false;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (hit || finished) return;
          hit = true; caught++;
          el.style.top = getComputedStyle(el).top; // freeze where it was caught
          el.style.animationDuration = '';
          el.classList.add('hit');
          S.sfx('pop');
          $('miniScore').textContent = `${caught} / ${total}`;
          const r = el.getBoundingClientRect(), sr = $('scene').getBoundingClientRect();
          const fy = ((r.top + r.height / 2 - sr.top) / sr.height) * 100;
          if (capy) {
            S.burst('drop', x + 3, fy, 6, 14, 'fx-splash');
            S.burst('bubble', x + 3, fy, 3, 10);
          } else {
            S.burst('star', x + 3, fy, 4, 12);
          }
          S.label(['Nice!', 'Got it!', 'Wow!', 'Yay!'][caught % 4], x + 2, fy - 6);
          setMood('joy');
          $('petWrap').style.setProperty('--tx', (x - 46) * 1.2 + '%');
          petAnim(capy ? 'anim-bob' : 'anim-hop', 650);
          setTimeout(() => { el.remove(); ui.override = null; render(); next(); }, 550);
        });
        el.addEventListener('animationend', (e) => {
          if (hit || e.target !== el) return;
          el.remove();
          if (finished) return;
          S.label(capy ? 'floated away' : 'missed!', x, 74);
          setMood('meh');
          petAnim('anim-no', 500);
          setTimeout(() => { ui.override = null; next(); }, 450);
        });
        mini.appendChild(el);
      }
      function finish() {
        if (finished) return;
        finished = true;
        mini.querySelectorAll('.target').forEach((t) => t.remove());
        miniClose();
        const best = round > 0 && keepBest('catch', caught);
        reward({ fun: Math.round((caught * 7 + 5) * (sp.playBoost || 1)), energy: 4 + round * 2, played: round > 0, icon: capy ? 'bubbles' : 'play',
          perfect: caught === total, best, msg: caught === total ? 'Perfect game!' : `${caught} of ${total}. Good fun!` });
        setTimeout(() => {
          $('scene').classList.remove('spa');
          front();
          resolve();
        }, 1100);
      }
    });
  }

  async function doPotty() {
    await run(async () => {
      const p = pet(), w = $('petWrap');
      const need = p.stats.bladder > 50;
      setMood('wow');
      say(need ? 'Finally! Outside!' : 'A walk? Yay!', 1200);
      await petAnim('anim-jump', 450);
      $('scene').classList.add('fade');
      await wait(300);
      ui.outside = true; render();
      $('scene').classList.remove('fade');
      setMood('joy');
      await wait(250);
      w.classList.add('walking');
      w.style.setProperty('--walk', '42%');
      await wait(1000);
      w.classList.remove('walking');
      ui.override = null; setMood('meh');
      await petAnim('anim-sniff', 900);
      await petAnim('anim-squat', 900);
      setMood('joy');
      const [px, py] = petPt(100, 190);
      S.burst('leaf', px - 6, py, 6, 14, 'fx-kick');
      S.burst('sparkle', px, py - 20, 4, 16);
      S.label('Ahh, relief!', px - 4, py - 46);
      S.sfx('sparkle');
      p.stats.bladder = 0; add('fun', 5);
      G.interact(p, need ? 1 : 0.3);
      await wait(900);
      w.classList.add('walking');
      w.style.setProperty('--walk', '0%');
      await wait(1000);
      w.classList.remove('walking');
      $('scene').classList.add('fade');
      await wait(300);
      ui.outside = false; S.pickPhotos(); render();
      $('scene').classList.remove('fade');
    });
  }

  function scoop(id) {
    if (ui.busy) return;
    const p = pet();
    const i = p.poops.findIndex((x) => x.id === id);
    if (i < 0) return;
    const poop = p.poops[i];
    p.poops.splice(i, 1);
    const el = $('poops').querySelector(`[data-id="${id}"]`);
    const sr = $('scene').getBoundingClientRect();
    let px = poop.x * 100, py = 88;
    if (el) {
      const r = el.getBoundingClientRect();
      py = ((r.top + r.height / 2 - sr.top) / sr.height) * 100;
      el.classList.add('scooped');
      setTimeout(() => el.remove(), 900);
    }
    S.fx(S.props.pan(), px, py, { cls: 'fx-pan', w: 64, life: 1000 });
    S.sfx('whoosh');
    setTimeout(() => { S.burst('sparkle', px, py - 4, 5, 12); S.sfx('ding'); }, 450);
    add('hygiene', 5);
    G.interact(p, 0.5);
    if (!p.poops.length) setTimeout(() => { say('Thank you!'); petAnim('anim-wiggle', 500); }, 500);
    render(); G.save();
  }

  async function scoopAll() {
    const ids = pet().poops.map((x) => x.id);
    if (!ids.length) { say('All tidy already!'); return; }
    for (const id of ids) { scoop(id); await wait(450); }
  }

  async function bath() {
    await run(async () => {
      const p = pet();
      const need = p.stats.hygiene < 60;
      front(S.props.tub(), 'tub slide-up');
      S.sfx('splash');
      await wait(350);
      $('scene').classList.add('in-tub');
      const [cx, cy] = petPt(100, 160);
      S.burst('drop', cx, cy, 6, 30, 'fx-splash');
      setMood('wow');
      await wait(400);
      // scrub-a-dub
      setMood('joy');
      const [bx, by] = petPt(100, 135);
      S.fx(S.props.sponge(), bx, by, { cls: 'fx-scrub', w: 56, life: 2000 });
      const [hx, hy] = petPt(100, 44);
      const foam = S.fx(S.props.foam(), hx, hy, { cls: 'fx-foam', w: 90, life: 3400 });
      for (let i = 0; i < 16; i++) {
        S.fx('bubble', 24 + Math.random() * 52, 46 + Math.random() * 22, { cls: 'fx-bubble', delay: i * 0.11, size: 14 + Math.random() * 18 });
        if (i % 4 === 0) setTimeout(() => S.sfx('pop'), i * 110);
      }
      await wait(1900);
      // rinse
      setMood('lick');
      for (let i = 0; i < 18; i++) S.fx('drop', 30 + Math.random() * 40, 2 + Math.random() * 10, { cls: 'fx-rain', size: 12, delay: i * 0.05 });
      S.sfx('splash');
      await wait(700);
      foam.classList.add('fx-fade');
      p.stats.hygiene = 100;
      front(S.props.tub(), 'tub slide-down');
      $('scene').classList.remove('in-tub');
      render();
      await wait(350);
      front();
      setMood('meh');
      S.burst('drop', 50, 52, 10, 44, 'fx-splash');
      S.sfx('splash');
      await petAnim('anim-shake', 800);
      setMood('joy');
      const [sx, sy] = petPt(70, 60);
      S.fx('star', sx, sy, { cls: 'fx-ding', size: 30 });
      S.burst('sparkle', 50, 45, 6, 34);
      S.label('Squeaky clean!', 50, 34);
      if (G.SPECIES[p.species].bathFun) { add('fun', 15); setTimeout(() => S.label('+fun 🛁', 58, 26), 500); } // Pulis love bath time
      S.sfx('ding');
      G.interact(p, need ? 1 : 0.3);
      await wait(800);
    });
  }

  async function doSleep() {
    const p = pet();
    if (!p.flags.asleep) {
      await run(async () => {
        setMood('sleepy');
        S.sfx('yawn');
        await petAnim('anim-yawn', 900);
        S.fx('<span class="fx-z">z</span>', ...petPt(140, 50), { cls: 'fx-zz' });
        await wait(300);
        G.fallAsleep(p);
        ui.pose = 'lie';
        setMood('asleep');
        G.interact(p, p.stats.energy < 60 ? 1 : 0.3);
        await wait(700);
      });
    } else {
      await run(async () => {
        G.wakeUp(p);
        p.lastInteractionAt = G.now();
        $('scene').classList.add('sunrise');
        setMood('sleepy');
        await wait(300);
        S.sfx('yawn');
        await petAnim('anim-stretch', 1000);
        setMood('joy');
        const [hx, hy] = petPt(100, 30);
        S.burst('sparkle', hx, hy, 5, 26);
        S.sfx('happy');
        say(G.isNight(G.now(), G.state.settings) ? 'Is it morning yet?' : 'Good morning!');
        await petAnim('anim-wiggle', 500);
        $('scene').classList.remove('sunrise');
      });
    }
  }

  async function doMedicine() {
    await run(async () => {
      const p = pet();
      const [mx, my] = MOUTH();
      setMood('sick');
      S.fx(S.props.spoon(), mx, my, { cls: 'fx-spoon', w: 78, life: 1500 });
      S.sfx('whoosh');
      await wait(700);
      setMood('yuck'); S.sfx('yuck');
      await petAnim('anim-shiver', 800);
      p.flags.medicine = true;
      const [cx, cy] = petPt(100, 120);
      S.rings(cx, cy, '#9FE1CB', 3);
      S.burst('sparkle', cx, cy - 10, 6, 34);
      S.sfx('sparkle');
      await wait(500);
      setMood('joy');
      say('Yuck! …thank you.', 3000);
      toast('Now let them rest a little :sleep:');
      G.interact(p, 1);
      await wait(800);
    });
  }

  function onPetTap(e) {
    if (ui.busy || !G.state) return;
    const p = pet();
    const r = $('scene').getBoundingClientRect(), wr = $('petWrap').getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    if (p.flags.asleep) {
      S.fx('<span class="fx-z">z</span>', x, y, { cls: 'fx-zz' });
      say('Zzz… five more minutes…', 2000);
      return;
    }
    const now = Date.now();
    ui.tapStreak = now - (ui.lastTapAt || 0) < 900 ? (ui.tapStreak || 0) + 1 : 1;
    ui.lastTapAt = now;
    if (ui.tapStreak % 5 === 0) {
      S.fx('bigheart', x, y - 6, { cls: 'fx-bigheart', size: 64 });
      S.burst('heart', x, y - 4, 6, 26);
      S.sfx('happy');
    } else {
      S.burst('heart', x, y - 4, 3, 10);
      S.sfx('tap');
    }
    setMood('joy');
    clearTimeout(ui.joyT);
    ui.joyT = setTimeout(() => { if (!ui.busy) { ui.override = null; render(); } }, 900);
    const side = e.clientX < wr.left + wr.width / 2 ? -1 : 1;
    $('petWrap').style.setProperty('--lean', side * 7 + 'deg');
    petAnim('anim-lean', 600);
    const t = G.now();
    if (t - ui.lastPetTap > 1500) {
      const cuddly = G.SPECIES[p.species].cuddly; // Cocker Spaniels love cuddles: petting counts double
      add('fun', cuddly ? 6 : 3); G.interact(p, cuddly ? 1 : 0.5);
    }
    ui.lastPetTap = t;
  }

  async function celebrate() {
    await run(async () => {
      const p = pet();
      S.sfx('grow');
      const w = $('petWrap');
      const rays = document.createElement('div');
      rays.className = 'rays';
      w.prepend(rays);
      $('scene').classList.add('flash');
      setMood('wow');
      await wait(500);
      ui.lastKey = '';
      setMood('joy');
      S.confetti(50);
      S.burst('star', 50, 40, 8, 60);
      await petAnim('anim-spin', 1000);
      toast(`:party: ${p.name} grew up! Now ${/^[AEIOU]/.test(G.STAGES[p.stage]) ? 'an' : 'a'} ${G.STAGES[p.stage]}.`, 4500);
      await petAnim('anim-jump', 900);
      await wait(600);
      rays.remove();
      $('scene').classList.remove('flash');
    });
  }

  function openPhoto(src) {
    if (ui.busy) return;
    S.sfx('tap');
    openSheet(`<div class="photo-view"><img src="${esc(src)}" alt="Us"></div>
      <div class="choices"><button data-photo-close>Close</button><button class="primary" data-photo-next>Another one <span class="btn-ico">${S.ui.heart}</span></button></div>`);
  }

  function openUnlock() {
    if (ui.busy) return;
    S.sfx('tap');
    openSheet(`<div class="unlock-head"><span class="unlock-letter">${S.ui.letter}</span><h3>A little secret</h3></div>
      <p class="unlock-text">These photos are just for you. Type our secret word to unlock them.</p>
      ${G.photos.hint ? `<p class="unlock-hint"><i class="set-ico">${S.ui.heart}</i><span><b>Hint:</b> ${esc(G.photos.hint)}</span></p>` : ''}
      <div class="secret-wrap"><i class="secret-lock">${S.ui.lock}</i><input id="secretWord" class="secret-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Secret word" aria-label="Secret word"></div>
      <p id="secretErr" class="error"></p>
      <div class="choices"><button data-photo-close>Not now</button><button class="primary" data-unlock>Unlock <span class="btn-ico">${S.ui.heart}</span></button></div>`);
    setTimeout(() => $('secretWord') && $('secretWord').focus(), 300);
  }
  async function tryUnlock() {
    const inp = $('secretWord');
    if (!inp || ui.unlocking) return;
    ui.unlocking = true;
    $('secretErr').textContent = '';
    const ok = await G.photos.unlock(inp.value).catch(() => false);
    ui.unlocking = false;
    if (!ok) {
      $('secretErr').textContent = inp.value.trim() ? "That's not it… try again" : 'Type the secret word first.';
      inp.classList.remove('nope'); void inp.offsetWidth; inp.classList.add('nope');
      S.sfx('sad');
      return;
    }
    closeSheet();
    S.pickPhotos(); ui.lastBg = ''; render();
    S.sfx('grow');
    S.confetti(40);
    say("Look, it's you two! :heart:", 3500);
    petAnim('anim-jump', 900);
  }

  // ================= sheet (menus + settings) =================
  function openSheet(html) {
    $('sheetBody').innerHTML = html;
    $('sheet').classList.add('open');
  }
  function closeSheet() { $('sheet').classList.remove('open'); }
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const SCARVES = ['#E8637A', '#5DCAA5', '#85B7EB', '#AFA9EC', '#F6C945'];

  function openSettings() {
    const p = pet(), st = G.state.settings;
    const hours = (sel) => Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === sel ? 'selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('');
    const best = G.isBestBuddy(p);
    const buddy = best ? 'Best Buddy!' : p.stage === 'adult' ? `Bond ${Math.round(p.stats.bond)} / 70 for Best Buddy` : p.stage === 'kid' ? 'Becomes an adult around day 4' : 'Becomes a kid around day 2';
    const goal = best ? 100 : p.stage === 'adult' ? Math.min(100, (p.stats.bond / 70) * 100) : Math.min(100, (G.ageDays(p) / (p.stage === 'kid' ? 3 : 1)) * 100);
    const row = (ico, label) => `<span class="set-lbl"><i class="set-ico">${S.ui[ico]}</i><span>${label}</span></span>`;
    openSheet(`<h3>Settings</h3>
      <div class="pet-card">
        <div class="pet-card-art">${G.art.build(p.species, p.stage, 'happy', { pose: 'sit', scarf: st.scarf })}</div>
        <div class="pet-card-txt"><b>${esc(p.name)}</b><span>${G.SPECIES[p.species].name} · ${G.STAGES[p.stage]} · day ${Math.floor(G.ageDays(p)) + 1}</span>
          <small><i class="set-ico">${S.ui[best ? 'crown' : 'star']}</i>${buddy}</small>
          <span class="goal"><span style="width:${goal.toFixed(0)}%"></span></span></div>
      </div>
      <div class="set-group">
      <label class="row-set">${row('speaker', 'Sound')}<input type="checkbox" class="switch" id="setSound" ${st.sound ? 'checked' : ''}></label>
      <div class="row-set">${row('sleep', 'Night time')}<span class="night"><select id="setNs">${hours(st.nightStart)}</select> to <select id="setNe">${hours(st.nightEnd)}</select></span></div>
      <div class="row-set">${row('bandana', 'Bandana<br><small>Worn by adults</small>')}<span class="swatches">${SCARVES.map((c) => `<button class="sw ${c === st.scarf ? 'on' : ''}" data-scarf="${c}" style="background-color:${c}" aria-label="Colour ${c}"></button>`).join('')}</span></div>
      <div class="row-set">${row('paw', 'Name')}<span class="name-row"><input id="setName" maxlength="14" value="${esc(p.name)}"><button id="setNameSave">Save</button></span></div>
      </div>
      <p class="error" id="setErr"></p>
      <button class="danger" id="setAdopt">Adopt a new pet…</button>`);
  }

  function onSheetClick(e) {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.photoClose != null) { closeSheet(); return; }
    if (t.dataset.unlock != null) { tryUnlock(); return; }
    if (t.dataset.photoNext != null) {
      const cur = $('sheetBody').querySelector('.photo-view img').getAttribute('src');
      const [a, b] = S.pickPhotos(); ui.lastBg = ''; render();
      const img = $('sheetBody').querySelector('.photo-view img');
      img.src = a === cur ? b : a;
      const v = img.parentElement; v.classList.remove('flip'); void v.offsetWidth; v.classList.add('flip');
      S.sfx('pop');
      return;
    }
    if (t.dataset.game) { closeSheet(); playGame(t.dataset.game); return; }
    if (t.dataset.feed) { closeSheet(); feed(t.dataset.feed); }
    else if (t.dataset.clean) {
      closeSheet();
      if (t.dataset.clean === 'bath') bath();
      else scoopAll();
    } else if (t.dataset.scarf) {
      G.state.settings.scarf = t.dataset.scarf;
      document.querySelectorAll('.sw').forEach((s) => s.classList.toggle('on', s === t));
      ui.lastKey = ''; render(); G.save();
      const art = $('sheetBody').querySelector('.pet-card-art');
      if (art) { const p = pet(); art.innerHTML = G.art.build(p.species, p.stage, 'happy', { pose: 'sit', scarf: t.dataset.scarf }); }
    } else if (t.id === 'setNameSave') {
      const v = $('setName').value.trim();
      if (!v) { $('setErr').textContent = 'Give your pet a name.'; return; }
      pet().name = v; G.save(); render(); toast('Name saved');
      $('setErr').textContent = '';
    } else if (t.id === 'setAdopt') {
      openSheet(`<h3>Adopt a new pet?</h3>
        <p>${esc(pet().name)} will move in with grandma, where they'll be spoiled forever. You'll start again with a new baby. This can't be undone.</p>
        <div class="choices"><button id="adoptNo">Keep ${esc(pet().name)}</button><button class="danger" id="adoptYes">Adopt new pet</button></div>`);
    } else if (t.id === 'adoptNo') closeSheet();
    else if (t.id === 'adoptYes') {
      localStorage.removeItem(G.KEY);
      G.state = null;
      closeSheet();
      showOnboarding();
    }
  }
  function onSheetChange(e) {
    const st = G.state.settings;
    if (e.target.id === 'setSound') { st.sound = e.target.checked; S.sfx('happy'); }
    if (e.target.id === 'setNs') st.nightStart = Number(e.target.value);
    if (e.target.id === 'setNe') st.nightEnd = Number(e.target.value);
    G.save();
  }

  // ================= onboarding =================
  let chosen = 'corgi';
  const TRAITS = {
    // tags: [icon from G.scene.ui, text]
    corgi: { bg: '#FFE3C2', tags: [['treat', 'Treat lover'], ['food', 'Always hungry']] },
    cocker: { bg: '#FFDCC8', tags: [['heart', 'Cuddle bug'], ['bow', 'Silky ears']] },
    dachshund: { bg: '#F2D3C0', tags: [['sleep', 'Sleepy'], ['sausage', 'Extra long']] },
    golden: { bg: '#FFEFC2', tags: [['play', 'Super playful'], ['star', 'Friendly']] },
    puli: { bg: '#DCD8EA', tags: [['yarn', 'Dreadlocks'], ['bath', 'Loves baths']] },
    capybara: { bg: '#E6DCCB', tags: [['spring', 'Hot springs'], ['leaf', 'Very chill']] },
  };
  const SPECIES_KEYS = () => Object.keys(G.SPECIES);

  function obBurst(kind, n, x = 50, y = 45) {
    const layer = $('obFx');
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      el.className = 'ob-p ob-' + kind;
      el.style.left = x + (Math.random() - 0.5) * 30 + '%';
      el.style.top = y + (Math.random() - 0.5) * 10 + '%';
      el.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
      el.style.setProperty('--dy', -(60 + Math.random() * 120) + 'px');
      el.style.setProperty('--r', (Math.random() - 0.5) * 120 + 'deg');
      el.style.animationDelay = Math.random() * 0.25 + 's';
      if (kind === 'confetti') el.style.background = ['#E8637A', '#F6C945', '#5DCAA5', '#85B7EB', '#AFA9EC'][i % 5];
      else el.innerHTML = S.icons[kind] || '';
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  function showOnboarding() {
    $('game').hidden = true;
    $('onboard').hidden = false;
    document.title = 'Doggogotchi';
    $('obBg').innerHTML = S.onboardBg();
    $('logo').innerHTML = [...'Doggogotchi'].map((c, i) => `<span class="lt ${i >= 5 ? 'alt' : ''}" style="--i:${i}">${c}</span>`).join('') +
      `<svg class="logo-paw" viewBox="0 0 40 40" aria-hidden="true"><g fill="#E8637A" stroke="#5b3a29" stroke-width="2.5"><ellipse cx="20" cy="27" rx="10" ry="8"/><circle cx="9" cy="15" r="4.5"/><circle cx="17" cy="9" r="4.5"/><circle cx="26" cy="10" r="4.5"/><circle cx="33" cy="17" r="4.5"/></g></svg>`;
    showStep('obPick');
    $('carousel').innerHTML = SPECIES_KEYS().map((k) => {
      const sp = G.SPECIES[k], t = TRAITS[k];
      return `<button class="pick" data-sp="${k}" style="--card:${t.bg}" aria-label="${sp.name}">
        <div class="pick-art"><div class="pick-sun"></div><div class="pick-svg"></div></div>
        <b>${sp.name}</b><small>${sp.blurb}</small>
        <div class="chips">${t.tags.map(([i, x]) => `<span><i>${S.ui[i]}</i>${x}</span>`).join('')}</div></button>`;
    }).join('');
    $('obDots').innerHTML = SPECIES_KEYS().map((k) => `<button class="dot" data-sp="${k}" aria-label="${G.SPECIES[k].name}"></button>`).join('');
    selectPet(chosen, false);
    requestAnimationFrame(() => centerCard(chosen, 'instant'));
  }
  function showStep(id) {
    ['obPick', 'obName'].forEach((x) => { $(x).hidden = x !== id; });
    $(id).classList.remove('enter'); void $(id).offsetWidth; $(id).classList.add('enter');
  }
  function selectPet(k, sound = true) {
    if (!G.SPECIES[k]) return;
    const changed = k !== chosen;
    chosen = k;
    document.querySelectorAll('.pick').forEach((x) => {
      const on = x.dataset.sp === k;
      const want = on ? 'joy' : 'happy';
      if (x.classList.contains('on') !== on || !x.dataset.mood) {
        x.querySelector('.pick-svg').innerHTML = G.art.build(x.dataset.sp, 'baby', want);
        x.dataset.mood = want;
      }
      x.classList.toggle('on', on);
    });
    document.querySelectorAll('.dot').forEach((d) => d.classList.toggle('on', d.dataset.sp === k));
    if (changed && sound) S.sfx('tap');
  }
  function centerCard(k, behavior = 'smooth') {
    const c = $('carousel'), card = c.querySelector(`[data-sp="${k}"]`);
    if (card) c.scrollTo({ left: card.offsetLeft - (c.clientWidth - card.offsetWidth) / 2, behavior });
  }
  function onCarouselScroll() {
    clearTimeout(ui.obScrollT);
    ui.obScrollT = setTimeout(() => {
      const c = $('carousel'), mid = c.scrollLeft + c.clientWidth / 2;
      let best = null, bd = 1e9;
      c.querySelectorAll('.pick').forEach((x) => { const d = Math.abs(x.offsetLeft + x.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = x; } });
      if (best) selectPet(best.dataset.sp);
    }, 90);
  }
  function stepPet(dir) {
    const ks = SPECIES_KEYS(), i = (ks.indexOf(chosen) + dir + ks.length) % ks.length;
    selectPet(ks[i]); centerCard(ks[i]);
  }
  function onPick(e) {
    const b = e.target.closest('.pick, .dot');
    if (!b) return;
    if (b.classList.contains('pick') && b.dataset.sp === chosen) { toNaming(); return; }
    selectPet(b.dataset.sp); centerCard(b.dataset.sp);
  }
  function obPetMood(mood, ms) {
    $('obPet').innerHTML = G.art.build(chosen, 'baby', mood);
    clearTimeout(ui.obMoodT);
    if (ms) ui.obMoodT = setTimeout(() => { $('obPet').innerHTML = G.art.build(chosen, 'baby', 'happy'); }, ms);
  }
  function obHop() {
    const el = $('obPet');
    el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
  }
  function toNaming() {
    S.sfx('happy');
    showStep('obName');
    $('obName').style.setProperty('--card', TRAITS[chosen].bg);
    obPetMood('joy', 1200);
    $('obBreed').textContent = G.SPECIES[chosen].name;
    $('nameInput').value = '';
    $('nameErr').textContent = '';
    randomName(true);
  }
  function updateTag() {
    const v = $('nameInput').value.trim();
    $('obTag').textContent = v || '…';
    const t = $('obTag').parentElement;
    t.classList.remove('swing'); void t.offsetWidth; t.classList.add('swing');
  }
  function randomName(quiet) {
    const names = G.SPECIES[chosen].names;
    let n;
    do { n = names[Math.floor(Math.random() * names.length)]; } while (names.length > 1 && n === $('nameInput').value);
    $('nameInput').value = n;
    $('nameErr').textContent = '';
    updateTag();
    if (quiet === true) return;
    const d = $('dice');
    d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll');
    S.sfx('pop');
    obPetMood('wow', 700);
    obHop();
    obBurst('heart', 3, 50, 38);
  }
  async function adopt() {
    const name = $('nameInput').value.trim();
    if (!name) {
      $('nameErr').textContent = 'Give your pet a name.';
      obPetMood('meh', 900);
      const r = $('nameInput'); r.classList.remove('nope'); void r.offsetWidth; r.classList.add('nope');
      return;
    }
    if (ui.adopting) return;
    ui.adopting = true;
    obPetMood('joy');
    obHop();
    S.sfx('grow');
    obBurst('confetti', 30, 50, 40);
    obBurst('heart', 6, 50, 38);
    await wait(1100);
    $('onboard').classList.add('leaving');
    await wait(350);
    $('onboard').classList.remove('leaving');
    ui.adopting = false;
    G.state = G.newState(chosen, name);
    G.save();
    startGame(false);
    setTimeout(() => {
      say(`Hi! I'm ${name}! Tap me!`, 4500);
      toast('Use the buttons below to look after my needs.', 4500);
    }, 400);
  }

  // ================= debug panel (?debug=1) =================
  function setupDebug() {
    const d = $('debug');
    d.hidden = false;
    d.innerHTML = `<b>Debug</b>
      <button data-d="h1">+1 h</button><button data-d="h6">+6 h</button><button data-d="d1">+1 day</button>
      <button data-d="full">Fill stats</button><button data-d="low">Low stats</button>
      <button data-d="sick">Make sick</button><button data-d="poop">Add poop</button><button data-d="bond">Bond 100</button>
      <button data-d="reset">Reset time</button>`;
    d.addEventListener('click', (e) => {
      const a = e.target.dataset.d;
      if (!a || !G.state) return;
      const p = pet(), s = p.stats;
      const skip = (ms) => { G.debugOffset += ms; localStorage.setItem('doggogotchi.debugOffset', G.debugOffset); };
      if (a === 'h1') skip(G.HOUR);
      if (a === 'h6') skip(6 * G.HOUR);
      if (a === 'd1') skip(G.DAY);
      if (a === 'full') Object.assign(s, { hunger: 100, fun: 100, energy: 100, hygiene: 100, bladder: 0 });
      if (a === 'low') Object.assign(s, { hunger: 20, fun: 20, energy: 25, hygiene: 20, bladder: 80 });
      if (a === 'sick') { p.flags.sick = true; p.flags.medicine = false; G.events.push('sick'); }
      if (a === 'poop') G.accident(G.state, G.now());
      if (a === 'bond') s.bond = 100;
      if (a === 'reset') { G.debugOffset = 0; localStorage.removeItem('doggogotchi.debugOffset'); G.state.lastTickAt = Math.min(G.state.lastTickAt, G.now()); }
      ui.lastKey = '';
      tick();
      G.save();
    });
  }

  // ================= wiring =================
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-action]').forEach((b) => b.addEventListener('click', () => onAction(b.dataset.action)));
    $('pet').addEventListener('pointerdown', onPetTap);
    $('scene').addEventListener('click', (e) => {
      if (ui.outside || ui.busy) return;
      const hits = document.elementsFromPoint(e.clientX, e.clientY);
      if (hits.some((h) => h.closest && h.closest('#pet, .target, .poop, button'))) return;
      const ph = hits.map((h) => h.closest && h.closest('[data-photo]')).find(Boolean);
      if (!ph) return;
      if (G.photos.status === 'locked') openUnlock();
      else if (ph.getAttribute('data-photo')) openPhoto(ph.getAttribute('data-photo'));
    });
    $('btnSettings').addEventListener('click', () => !ui.busy && openSettings());
    $('sheetBackdrop').addEventListener('click', closeSheet);
    $('sheetBody').addEventListener('click', onSheetClick);
    $('sheetBody').addEventListener('change', onSheetChange);
    $('sheetBody').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'secretWord') tryUnlock(); });
    $('carousel').addEventListener('click', onPick);
    $('obDots').addEventListener('click', onPick);
    $('carousel').addEventListener('scroll', onCarouselScroll, { passive: true });
    $('obPrev').addEventListener('click', () => stepPet(-1));
    $('obNextPet').addEventListener('click', () => stepPet(1));
    $('obNext').addEventListener('click', toNaming);
    $('obBack').addEventListener('click', () => { S.sfx('tap'); showOnboarding(); });
    $('dice').addEventListener('click', randomName);
    $('obAdopt').addEventListener('click', adopt);
    $('obPet').addEventListener('click', () => { obPetMood('joy', 800); obHop(); obBurst('heart', 3, 50, 38); S.sfx('tap'); });
    $('nameInput').addEventListener('input', () => {
      $('nameErr').textContent = '';
      updateTag();
      if ($('obPet').firstChild && !/wow/.test($('obPet').innerHTML.slice(0, 200))) obPetMood('wow', 600);
    });
    $('nameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') adopt(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) G.save();
      else tick();
    });
    window.addEventListener('pagehide', G.save);
    boot();
  });
})();
