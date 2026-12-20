'use strict';
// Game rules, time simulation and save/load. No DOM access here.
const G = (window.G = window.G || {});

G.HOUR = 3600e3;
G.DAY = 24 * G.HOUR;
G.KEY = 'doggogotchi.v1';
G.FLOOR = 10; // time alone never pushes a stat below this
G.LOW = 30; // below this a need is "urgent"
G.events = []; // transient events produced by the simulation, consumed by the UI

G.debugOffset = Number(localStorage.getItem('doggogotchi.debugOffset') || 0);
G.now = () => Date.now() + G.debugOffset;

G.SPECIES = {
  corgi: {
    name: 'Corgi', blurb: 'Big ears, tiny legs, loves treats.',
    mods: { hunger: 1.2 }, treatFun: 1.6,
    names: ['Biscuit', 'Waffles', 'Peanut', 'Nugget', 'Toast', 'Butter'],
  },
  cocker: {
    name: 'Cocker Spaniel', blurb: 'Silky ears, waggy tail, all cuddles.',
    mods: {}, cuddly: true,
    names: ['Rosie', 'Toffee', 'Cookie', 'Bailey', 'Ginger', 'Muffin'],
  },
  dachshund: {
    name: 'Dachshund', blurb: 'Long body, sleepy soul.',
    mods: { energy: 1.3 },
    names: ['Frank', 'Pretzel', 'Noodle', 'Otto', 'Bean', 'Schnitzel'],
  },
  golden: {
    name: 'Golden Retriever', blurb: 'The most playful pup ever.',
    mods: { fun: 1.2, energy: 1.1 }, playBoost: 1.3,
    names: ['Sunny', 'Honey', 'Maple', 'Buddy', 'Goldie', 'Teddy'],
  },
  puli: {
    name: 'Puli', blurb: 'A happy black mop from Hungary.',
    mods: { hygiene: 1.25 }, bathFun: 1,
    names: ['Bogyó', 'Morzsa', 'Füge', 'Pötyi', 'Bundás', 'Csoki'],
  },
  capybara: {
    name: 'Capybara', blurb: 'Super chill. Loves hot springs.',
    mods: { hunger: 0.8, fun: 0.8, energy: 0.8, hygiene: 0.8, bladder: 0.8 }, chill: true,
    names: ['Yuzu', 'Kapi', 'Pebble', 'Bao', 'Coco', 'Tofu'],
  },
};

// Points per hour.
G.RATES = { hunger: 6, fun: 5, energy: 4, energySleep: 14, hygiene: 3, bladder: 5 };

G.STAGES = { baby: 'Baby', kid: 'Kid', adult: 'Adult' };

G.defaultSettings = () => ({ sound: false, nightStart: 22, nightEnd: 7, scarf: '#E8637A' });

G.newState = (species, name) => {
  const t = G.now();
  return {
    version: 1,
    pet: {
      species, name, bornAt: t, stage: 'baby',
      stats: { hunger: 70, fun: 75, energy: 90, hygiene: 90, bladder: 10, bond: 0 },
      flags: { asleep: false, sick: false, medicine: false, lonely: false },
      poops: [], treats: [], chubbyUntil: 0, carePoints: 0,
      sickTimer: 0, healTimer: 0, lonelyCare: 0,
      lastInteractionAt: t,
    },
    settings: G.defaultSettings(),
    lastTickAt: t,
  };
};

G.migrate = (st) => {
  if (st && st.pet && st.pet.species === 'shiba') st.pet.species = 'cocker'; // the Shiba Inu was replaced by the Cocker Spaniel
  if (!st || !st.pet || !G.SPECIES[st.pet.species]) return null;
  const fresh = G.newState(st.pet.species, st.pet.name);
  st.settings = Object.assign(fresh.settings, st.settings);
  st.pet = Object.assign(fresh.pet, st.pet);
  st.pet.stats = Object.assign(fresh.pet.stats, st.pet.stats);
  st.pet.flags = Object.assign(fresh.pet.flags, st.pet.flags);
  st.version = 1;
  return st;
};

G.load = () => {
  try {
    const raw = localStorage.getItem(G.KEY);
    return raw ? G.migrate(JSON.parse(raw)) : null;
  } catch (e) {
    console.warn('Could not load save', e);
    return null;
  }
};

G.save = () => {
  if (!G.state) return;
  try { localStorage.setItem(G.KEY, JSON.stringify(G.state)); } catch (e) { /* storage full or blocked */ }
};

G.isNight = (ts, settings) => {
  const h = new Date(ts).getHours();
  const s = settings.nightStart, e = settings.nightEnd;
  return s > e ? h >= s || h < e : h >= s && h < e;
};

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
G.clamp = clamp;

G.accident = (state, t) => {
  const p = state.pet;
  p.stats.bladder = 15;
  if (p.poops.length < 4) p.poops.push({ id: t + Math.random(), x: 0.12 + Math.random() * 0.76 });
  p.stats.hygiene = clamp(p.stats.hygiene - 10, G.FLOOR);
  G.events.push('accident');
};

G.fallAsleep = (p) => { p.flags.asleep = true; };
G.wakeUp = (p) => { p.flags.asleep = false; };

// Advance the simulation by dtH hours, ending at time t.
G.step = (state, t, dtH) => {
  const p = state.pet, s = p.stats, m = G.SPECIES[p.species].mods;
  const away = (t - p.lastInteractionAt) / G.HOUR;
  const cap = away > 12 ? 0.1 : 1; // long absences barely hurt
  const night = G.isNight(t, state.settings);
  const slow = p.flags.asleep ? (night ? 0.25 : 0.5) : 1;
  const sickMul = p.flags.sick ? 1.5 : 1;

  const dec = (k, rate) => {
    if (s[k] > G.FLOOR) s[k] = Math.max(G.FLOOR, s[k] - rate * (m[k] || 1) * dtH * cap);
  };
  dec('hunger', G.RATES.hunger * slow);
  dec('fun', G.RATES.fun * slow * sickMul);
  dec('hygiene', G.RATES.hygiene * slow + 2 * p.poops.length);
  if (p.flags.asleep) s.energy = clamp(s.energy + G.RATES.energySleep * dtH);
  else dec('energy', G.RATES.energy * sickMul);

  s.bladder = clamp(s.bladder + G.RATES.bladder * (m.bladder || 1) * dtH * cap * slow);
  if (s.bladder >= 100) G.accident(state, t);

  // Sickness: only from staying dirty for a while. Never gets worse than "sick".
  if (!p.flags.sick) {
    const dirty = s.hygiene < 20 || p.poops.length >= 2;
    p.sickTimer = dirty ? p.sickTimer + dtH : Math.max(0, p.sickTimer - dtH);
    if (p.sickTimer >= 1.5) {
      p.flags.sick = true; p.flags.medicine = false; p.sickTimer = 0; p.healTimer = 0;
      G.events.push('sick');
    }
  } else if (p.flags.medicine) {
    p.healTimer += dtH * (p.flags.asleep ? 3 : 1); // rest heals faster
    if (p.healTimer >= 0.5) {
      p.flags.sick = false; p.flags.medicine = false; p.healTimer = 0;
      G.events.push('cured');
    }
  }

  // Sleeping by itself and waking up.
  if (!p.flags.asleep) {
    if (s.energy <= 12 || (night && away > 0.5)) { G.fallAsleep(p); G.events.push('dozed'); }
  } else if (!night && s.energy >= 98) {
    G.wakeUp(p); G.events.push('woke');
  }

  if (away > 8 && !p.flags.lonely) { p.flags.lonely = true; p.lonelyCare = 0; }
};

// Run the simulation from the last tick up to `to`, in 5-minute chunks.
G.catchUp = (state, to) => {
  const CHUNK = 5 * 60e3;
  let t = state.lastTickAt;
  if (to <= t) { state.lastTickAt = Math.max(t, to); return; }
  while (t < to) {
    const d = Math.min(CHUNK, to - t);
    t += d;
    G.step(state, t, d / G.HOUR);
  }
  state.lastTickAt = to;
};

// ---- Growth ----
G.ageDays = (p) => (G.now() - p.bornAt) / G.DAY;
G.stageOf = (p) => {
  const a = G.ageDays(p) + Math.min(0.5, p.carePoints * 0.01); // good care helps a little
  return a >= 3 ? 'adult' : a >= 1 ? 'kid' : 'baby';
};
G.isBestBuddy = (p) => p.stage === 'adult' && p.stats.bond >= 70;
G.isChubby = (p) => p.chubbyUntil > G.now();

// ---- Moods ----
G.needs = (p) => {
  const s = p.stats, n = [];
  if (s.hunger < G.LOW) n.push('hunger');
  if (s.bladder > 75) n.push('bladder');
  if (s.energy < G.LOW) n.push('energy');
  if (s.hygiene < G.LOW) n.push('hygiene');
  if (s.fun < G.LOW) n.push('fun');
  return n;
};

G.mood = (p) => {
  if (p.flags.asleep) return 'asleep';
  if (p.flags.sick) return 'sick';
  const n = G.needs(p);
  if (p.flags.lonely || n.length >= 2) return G.SPECIES[p.species].chill ? 'meh' : 'sad';
  if (n.length === 1) return n[0] === 'energy' ? 'sleepy' : 'meh';
  return 'happy';
};

G.NEED_TEXT = {
  hunger: "I'm hungry!",
  bladder: 'I need to go out!',
  energy: 'So sleepy…',
  hygiene: 'I feel stinky…',
  fun: "I'm bored… play?",
};

G.bubbleText = (p) => {
  if (p.flags.asleep) return '';
  if (p.flags.sick) return p.flags.medicine ? 'Feeling a bit better…' : "I don't feel well…";
  if (p.flags.lonely) return 'I missed you!';
  const n = G.needs(p);
  if (n.length) return G.NEED_TEXT[n[0]];
  if (p.poops.length) return 'Eww, a mess!';
  return '';
};

// Called on every caring interaction.
G.interact = (p, care = 1) => {
  p.lastInteractionAt = G.now();
  p.stats.bond = clamp(p.stats.bond + 0.6 * care);
  p.carePoints += care;
  if (p.flags.lonely) {
    p.lonelyCare += 1;
    if (p.lonelyCare >= 3) { p.flags.lonely = false; G.events.push('cheered'); }
  }
};
