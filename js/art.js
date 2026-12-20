'use strict';
// Builds the pet as an SVG string from species + stage + mood + pose.
// All species share one "rig" so animations (head, tail, eyes) work the same for every pet.
(function () {
  const O = 'stroke="#5b3a29" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const mir = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;

  const SP = {
    corgi: {
      fur: '#F0A45B', cream: '#FFF4E6', bw: 52, legTop: 170, pointy: 1,
      back: `<path d="M62 64 L46 8 Q72 20 92 48 Z" fill="#F0A45B" ${O}/><path d="M64 54 L54 22 Q70 30 84 48 Z" fill="#F7B7B0"/>`,
      hx: `<path d="M95 44 Q100 40 105 44 L110 90 L90 90 Z" fill="#FFF4E6"/>`,
      tailLie: '',
    },
    shiba: {
      fur: '#E8893A', cream: '#FFF1DC', bw: 48, legTop: 146, pointy: 1, mz: [32, 21],
      back: `<path d="M60 60 L56 20 Q78 28 90 46 Z" fill="#E8893A" ${O}/><path d="M63 52 L61 30 Q74 36 82 46 Z" fill="#FFF1DC"/>`,
      hx: `<ellipse cx="80" cy="64" rx="5" ry="3" fill="#FFF1DC"/><ellipse cx="120" cy="64" rx="5" ry="3" fill="#FFF1DC"/>`,
      tail: `<g class="wag"><ellipse cx="152" cy="120" rx="20" ry="18" fill="#E8893A" ${O}/><ellipse cx="150" cy="122" rx="9" ry="8" fill="#FFF1DC"/></g>`,
      tailLie: `<ellipse cx="166" cy="168" rx="18" ry="15" fill="#E8893A" ${O}/><ellipse cx="166" cy="169" rx="8" ry="7" fill="#FFF1DC"/>`,
    },
    dachshund: {
      fur: '#8B4A2B', cream: '#D9A06B', bw: 54, legTop: 172, mz: [22, 20], long: 1,
      front: `<path d="M60 58 Q32 62 38 122 Q44 140 60 130 Q64 100 74 64 Z" fill="#6E3820" ${O}/>`,
      hx: `<ellipse cx="80" cy="66" rx="5" ry="3" fill="#D9A06B"/><ellipse cx="120" cy="66" rx="5" ry="3" fill="#D9A06B"/>`,
      tail: `<g class="wag"><path d="M140 180 Q172 178 182 150" fill="none" stroke="#5b3a29" stroke-width="11" stroke-linecap="round"/><path d="M140 180 Q172 178 182 150" fill="none" stroke="#8B4A2B" stroke-width="5" stroke-linecap="round"/></g>`,
      tailLie: `<path d="M170 180 Q192 182 196 166" fill="none" stroke="#5b3a29" stroke-width="11" stroke-linecap="round"/><path d="M170 180 Q192 182 196 166" fill="none" stroke="#8B4A2B" stroke-width="5" stroke-linecap="round"/>`,
    },
    golden: {
      fur: '#E9B65C', cream: '#F8DE9E', bw: 50, legTop: 146, hry: 46,
      front: `<path d="M58 56 Q32 60 36 100 Q38 112 46 106 Q44 118 56 112 Q62 90 70 62 Z" fill="#D99E43" ${O}/>`,
      chest: `<path d="M78 120 L85 130 L92 121 L100 134 L108 121 L115 130 L122 120 L120 160 L80 160 Z" fill="#F8DE9E"/>`,
      tail: `<g class="wag"><path d="M140 178 Q190 172 186 128 Q178 132 176 142 Q170 136 166 146 Q156 160 140 164 Z" fill="#E9B65C" ${O}/></g>`,
      tailLie: `<path d="M168 184 Q200 186 198 160 Q192 164 190 170 Q184 166 182 174 Q176 178 168 176 Z" fill="#E9B65C" ${O}/>`,
    },
    capybara: {
      fur: '#A97B55', cream: '#BE916B', paw: '#8A6040', bw: 58, legTop: 172, capy: 1,
      back: `<ellipse cx="62" cy="50" rx="10" ry="9" fill="#A97B55" ${O}/><ellipse cx="62" cy="51" rx="5" ry="4" fill="#7A5236"/>`,
      tailLie: '',
    },
  };

  const STG = {
    baby: { hs: 1.12, bs: 0.8, dy: 8, e: 1.3 },
    kid: { hs: 1, bs: 0.92, dy: 0, e: 1 },
    adult: { hs: 0.9, bs: 1.05, dy: -4, e: 0.95 },
  };

  function face(s, st, mood) {
    const c = s.capy ? { ex: 24, ey: 72, er: 5.5, my: 114 } : { ex: 22, ey: 80, er: 7, my: 102 };
    const r = c.er * STG[st].e, L = 100 - c.ex, R = 100 + c.ex, ey = c.ey, my = c.my;
    let o = '';
    const eye = (x) => `<circle cx="${x}" cy="${ey}" r="${r}" fill="#3a2418"/><circle cx="${x + r * 0.35}" cy="${ey - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
    const lid = (x, cover = 0) => `<path d="M${x - r - 1} ${ey + cover} A${r + 1} ${r + 1} 0 0 1 ${x + r + 1} ${ey + cover} Z" fill="${s.fur}"/><path d="M${x - r - 1} ${ey + cover} L${x + r + 1} ${ey + cover}" ${O}/>`;
    const closed = (x) => `<path d="M${x - 7} ${ey} Q${x} ${ey + 6} ${x + 7} ${ey}" fill="none" ${O}/>`;
    const caret = (x) => `<path d="M${x - 7} ${ey + 3} Q${x} ${ey - 7} ${x + 7} ${ey + 3}" fill="none" ${O}/>`;
    const open = () => `<g class="blink">${eye(L)}${eye(R)}</g>` + (s.capy ? lid(L) + lid(R) : '');

    if (mood === 'happy' || mood === 'meh' || mood === 'sad') o += open();
    if (mood === 'joy' || mood === 'eat') o += caret(L) + caret(R);
    if (mood === 'asleep') o += closed(L) + closed(R);
    if (mood === 'sleepy' || mood === 'sick') o += eye(L) + eye(R) + lid(L, 1) + lid(R, 1);
    if (mood === 'yuck') o += `<path d="M${L - 7} ${ey - 4} L${L + 6} ${ey} L${L - 7} ${ey + 4}" fill="none" ${O}/><path d="M${R + 7} ${ey - 4} L${R - 6} ${ey} L${R + 7} ${ey + 4}" fill="none" ${O}/>`;

    if (mood === 'sad') o += `<path d="M${L - 9} ${ey - 12} L${L + 7} ${ey - 17}" ${O}/><path d="M${R + 9} ${ey - 12} L${R - 7} ${ey - 17}" ${O}/><path class="tear" d="M${R + 2} ${ey + 8} q-5 8 0 11 q5 -3 0 -11 Z" fill="#85B7EB" stroke="#3a6ea5" stroke-width="1.5"/>`;
    if (mood === 'sick') o += `<path d="M${R + 16} ${ey - 14} q-4 7 0 9 q4 -2 0 -9 Z" fill="#B5D4F4" stroke="#3a6ea5" stroke-width="1.5"/>`;

    const ck = mood === 'sick' ? '#9FD39A' : '#F7A8A0';
    o += `<ellipse cx="${L - 12}" cy="${ey + 16}" rx="7" ry="4" fill="${ck}" opacity=".8"/><ellipse cx="${R + 12}" cy="${ey + 16}" rx="7" ry="4" fill="${ck}" opacity=".8"/>`;

    if (mood === 'happy') o += (s.capy ? '' : `<path d="M95 ${my + 3} Q100 ${my + 15} 105 ${my + 3} Z" fill="#F2848C" ${O}/>`) + `<path d="M90 ${my} Q95 ${my + 7} 100 ${my} Q105 ${my + 7} 110 ${my}" fill="none" ${O}/>`;
    if (mood === 'joy') o += `<path d="M88 ${my} Q100 ${my + 22} 112 ${my} Z" fill="#7a2e2e" ${O}/><path d="M94 ${my + 9} Q100 ${my + 18} 106 ${my + 9} Q100 ${my + 6} 94 ${my + 9} Z" fill="#F2848C"/>`;
    if (mood === 'meh') o += `<path d="M93 ${my + 5} L107 ${my + 5}" ${O}/>`;
    if (mood === 'sad') o += `<path d="M92 ${my + 8} Q100 ${my + 1} 108 ${my + 8}" fill="none" ${O}/>`;
    if (mood === 'sleepy') o += `<ellipse cx="100" cy="${my + 5}" rx="4" ry="5" fill="#7a2e2e" ${O}/>`;
    if (mood === 'asleep') o += `<path d="M95 ${my + 4} Q100 ${my + 8} 105 ${my + 4}" fill="none" ${O}/>`;
    if (mood === 'eat') o += `<g class="chomp"><ellipse cx="100" cy="${my + 6}" rx="9" ry="7" fill="#7a2e2e" ${O}/></g>`;
    if (mood === 'yuck') o += `<path d="M90 ${my + 6} q5 -5 10 0 q5 5 10 0" fill="none" ${O}/><path d="M100 ${my + 6} q2 9 7 6" fill="#9FD39A" ${O}/>`;
    if (mood === 'sick') o += `<g transform="rotate(-15 104 ${my + 4})"><rect x="102" y="${my + 1}" width="30" height="7" rx="3.5" fill="#fff" ${O}/><circle cx="132" cy="${my + 4.5}" r="4.5" fill="#E24B4A" ${O}/></g><path d="M90 ${my + 5} q5 -4 10 0" fill="none" ${O}/>`;
    return o;
  }

  function crown(capy) {
    const t = capy ? 'translate(-34 8) rotate(-18 100 30)' : 'translate(0 -2)';
    return `<g transform="${t}"><path d="M82 40 L80 20 L91 30 L100 16 L109 30 L120 20 L118 40 Z" fill="#F6C945" ${O}/><circle cx="100" cy="16" r="3" fill="#E8637A"/></g>`;
  }

  /**
   * opt: { pose: 'sit'|'lie', chubby, dirty, buddy, scarf }
   */
  function build(species, stage, mood, opt = {}) {
    const s = SP[species], g = STG[stage], F = s.fur;
    const lie = opt.pose === 'lie';
    const bw = s.bw + (opt.chubby ? 9 : 0);

    // --- body ---
    let b = '';
    if (!lie) {
      b += s.tail || '';
      b += mir(`<ellipse cx="${100 - bw + 10}" cy="176" rx="24" ry="18" fill="${F}" ${O}/>`);
      b += `<ellipse cx="100" cy="148" rx="${bw}" ry="40" fill="${F}" ${O}/>`;
      b += s.chest || `<ellipse cx="100" cy="146" rx="${bw * 0.45}" ry="28" fill="${s.cream}"/>`;
      b += mir(`<rect x="71" y="${s.legTop}" width="18" height="${194 - s.legTop}" rx="9" fill="${F}" ${O}/><ellipse cx="80" cy="192" rx="12" ry="7" fill="${s.paw || s.cream}" ${O}/>`);
    } else {
      const lw = bw + (s.long ? 30 : 16);
      b += s.tailLie || '';
      b += `<ellipse cx="100" cy="172" rx="${lw}" ry="24" fill="${F}" ${O}/>`;
      b += `<ellipse cx="100" cy="182" rx="${lw * 0.55}" ry="10" fill="${s.cream}" opacity=".7"/>`;
      b += mir(`<ellipse cx="74" cy="192" rx="15" ry="8" fill="${F}" ${O}/><ellipse cx="68" cy="193" rx="7" ry="5" fill="${s.paw || s.cream}"/>`);
    }
    if (opt.dirty) {
      b += `<g opacity=".55"><circle cx="72" cy="${lie ? 168 : 138}" r="6" fill="#8a6a4a"/><circle cx="128" cy="${lie ? 176 : 160}" r="7" fill="#8a6a4a"/><circle cx="118" cy="${lie ? 164 : 130}" r="4" fill="#8a6a4a"/></g>`;
    }

    // --- accessories at the neck ---
    let acc = '';
    if (stage === 'kid') acc = `<rect x="70" y="124" width="60" height="9" rx="4.5" fill="#5DCAA5" ${O}/><circle cx="100" cy="139" r="5" fill="#F6C945" ${O}/>`;
    if (stage === 'adult') {
      const c = opt.scarf || '#E8637A';
      acc = `<path d="M68 118 L132 118 L100 152 Z" fill="${c}" ${O}/><circle cx="92" cy="130" r="2.5" fill="#fff"/><circle cx="107" cy="127" r="2.5" fill="#fff"/><circle cx="100" cy="140" r="2.5" fill="#fff"/>`;
    }

    // --- head ---
    let earRot = 0;
    if (s.pointy) {
      if (stage === 'baby') earRot = -40;
      else if (['sad', 'sick', 'sleepy', 'asleep'].includes(mood)) earRot = -22;
    }
    const back = s.back ? (earRot ? `<g transform="rotate(${earRot} 74 56)">${s.back}</g>` : s.back) : '';
    let h = back ? mir(back) : '';
    if (s.capy) {
      h += `<rect x="50" y="42" width="100" height="90" rx="42" fill="${F}" ${O}/><rect x="64" y="86" width="72" height="44" rx="22" fill="#96694A" ${O}/><ellipse cx="89" cy="98" rx="4" ry="3" fill="#3a2418"/><ellipse cx="111" cy="98" rx="4" ry="3" fill="#3a2418"/>`;
    } else {
      const mz = s.mz || [26, 18];
      h += `<ellipse cx="100" cy="84" rx="50" ry="${s.hry || 44}" fill="${F}" ${O}/>${s.hx || ''}<ellipse cx="100" cy="102" rx="${mz[0]}" ry="${mz[1]}" fill="${s.cream}"/><ellipse cx="100" cy="94" rx="8" ry="5.5" fill="#3a2418"/><ellipse cx="97" cy="92.5" rx="2.5" ry="1.5" fill="#fff" opacity=".7"/>`;
    }
    h += face(s, stage, mood) + (s.front ? mir(s.front) : '');
    if (s.capy && stage !== 'baby') h += `<circle cx="100" cy="36" r="12" fill="#F6C945" ${O}/><path d="M100 24 Q108 15 115 21 Q107 26 100 24 Z" fill="#7BBF6A" ${O}/>`;
    if (opt.buddy) h += crown(s.capy);

    const hdy = g.dy + (lie ? 40 : 0);
    const tilt = lie ? ' rotate(-8 100 120)' : '';
    const stink = opt.dirty ? `<g class="stink" fill="none" stroke="#8fbf6a" stroke-width="3" stroke-linecap="round"><path d="M52 40 q-6 -8 0 -16 q6 -8 0 -16"/><path d="M150 36 q-6 -8 0 -16 q6 -8 0 -16"/></g>` : '';

    return `<svg viewBox="0 0 200 200" class="pet-svg" role="img" aria-label="${species}, ${mood}">` +
      `<g class="p-all"><g transform="translate(100 195) scale(${g.bs}) translate(-100 -195)"><ellipse cx="100" cy="194" rx="${lie ? bw + 34 : bw + 10}" ry="7" fill="#5b3a29" opacity=".13"/><g class="p-body">${b}</g></g>` +
      `<g transform="translate(0 ${hdy})">${lie ? '' : acc}</g>` +
      `<g transform="translate(0 ${hdy}) translate(100 120) scale(${g.hs}) translate(-100 -120)${tilt}"><g class="p-head">${h}</g></g></g>` +
      stink + `</svg>`;
  }

  G.art = { build, SP };
})();
