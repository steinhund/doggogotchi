'use strict';
// Builds the pet as an SVG string from species + stage + mood + pose.
// All species share one "rig" so animations (head, tail, eyes) work the same for every pet.
(function () {
  // a stroke preset with a different width (SVG must not repeat an attribute)
  const sw = (preset, w) => preset.replace(/stroke-width="[^"]*"/, `stroke-width="${w}"`);
  const INK = '#5b3a29';
  const O = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const T = `stroke="${INK}" stroke-width="1.8" stroke-linecap="round" fill="none"`; // thin detail line
  const mir = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  // little "v" fur marks
  const furMarks = (pts, col) => pts.map(([x, y]) => `<path d="M${x - 3} ${y - 2} Q${x} ${y + 3} ${x + 3} ${y - 2}" stroke="${col}" stroke-width="2" stroke-linecap="round" fill="none"/>`).join('');

  // Puli cords: each is a thick wavy strand with an outline and a soft sheen.
  const PULI = { fur: '#2E2D35', sheen: '#5C5A69', line: '#18171D', rim: '#9A97AD' };
  const cords = (list, w = 7) => list.map(([x, y, len, bend = 0]) => {
    const d = `M${x} ${y} q${bend - 3} ${len * 0.35} ${bend} ${len * 0.6} q${3 - bend} ${len * 0.25} ${bend * 0.4} ${len * 0.4}`;
    return `<path d="${d}" stroke="${PULI.line}" stroke-width="${w + 3.5}" stroke-linecap="round" fill="none"/>` +
      `<path d="${d}" stroke="${PULI.fur}" stroke-width="${w}" stroke-linecap="round" fill="none"/>` +
      `<path d="M${x - w * 0.18} ${y + 2} q${bend - 3} ${len * 0.3} ${bend} ${len * 0.5}" stroke="${PULI.sheen}" stroke-width="1.6" stroke-linecap="round" fill="none"/>` +
      // rim light on the outer cords, so the black silhouette doesn't melt into the outline
      (Math.abs(x - 100) > 22 ? `<path d="M${x + Math.sign(x - 100) * w * 0.3} ${y + 3} q${bend - 3} ${len * 0.35} ${bend} ${len * 0.6} q${3 - bend} ${len * 0.25} ${bend * 0.4} ${len * 0.3}" stroke="${PULI.rim}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".9"/>` : '');
  }).join('');

  const SP = {
    corgi: {
      fur: '#F0A45B', cream: '#FFF4E6', shade: '#D98A3F', light: '#F8C28A', bw: 45, bw0: 52, legTop: 170, pointy: 1, tuft: 1,
      back: `<path d="M62 64 L46 8 Q72 20 92 48 Z" fill="#F0A45B" ${O}/><path d="M64 54 L54 22 Q70 30 84 48 Z" fill="#F7B7B0"/>` +
        `<path d="M62 50 l6 -2 M60 42 l6 -1 M58 34 l5 0" stroke="#FFF4E6" stroke-width="2.4" stroke-linecap="round"/>`,
      hx: `<path d="M95 44 Q100 40 105 44 L110 90 L90 90 Z" fill="#FFF4E6"/>`,
      neck: `<path d="M62 118 Q100 136 138 118 L138 128 Q100 146 62 128 Z" fill="#FFF4E6"/>`,
      tailLie: '',
    },
    cocker: {
      // blue roan: slate grey ticked with black and white, black ears and topknot, light roan muzzle
      fur: '#66717F', cream: '#C9D1DB', shade: '#454E5B', light: '#8C97A5', paw: '#C9D1DB', rim: '#A7B2C2', bw: 38, bw0: 48, legTop: 146, mz: [24, 19], hry: 46, feathers: 1, roan: 1,
      front: `<path d="M62 54 Q36 56 34 82 Q26 94 35 104 Q26 114 36 124 Q30 136 44 140 Q58 144 64 130 Q72 98 74 62 Z" fill="#2F343D" ${O}/>` +
        `<path d="M44 84 q-5 4 0 8 M42 104 q-5 4 0 8 M46 122 q-5 4 0 8 M56 94 q-4 4 0 8 M56 114 q-4 4 0 8" stroke="#56606E" stroke-width="2.2" stroke-linecap="round" fill="none"/>` +
        `<path d="M62 66 Q52 96 54 130" stroke="#4A525F" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/>` +
        `<path d="M58 59 Q40 60 38.5 82 Q31.5 94 39.5 104 Q31.5 114 40.5 124 Q36 133 45 136.5" stroke="#A7B2C2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".85"/>`,
      // dark cap over the top of the head with a curly black topknot, light brow dots
      hx: `<path d="M52 76 Q54 44 100 40 Q146 44 148 76 Q138 62 122 62 Q112 56 100 66 Q88 56 78 62 Q62 62 52 76 Z" fill="#3B424D"/>` +
        `<path d="M80 54 Q80 44 88 45 Q90 36 99 39 Q105 33 112 39 Q121 40 120 50 Q116 58 108 54 Q100 60 92 54 Q84 60 80 54 Z" fill="#2F343D" ${O}/>` +
        `<path d="M87 50 q-1 -4 3 -5 M98 47 q-1 -4 3 -5 M109 49 q-1 -4 3 -5" stroke="#5D6776" stroke-width="2.2" stroke-linecap="round" fill="none"/>` +
        `<ellipse cx="80" cy="67" rx="5" ry="3" fill="#C9D1DB"/><ellipse cx="120" cy="67" rx="5" ry="3" fill="#C9D1DB"/>`,
      // light roan chest bib
      chest: (bw) => `<path d="M${100 - bw * 0.42} 122 Q100 114 ${100 + bw * 0.42} 122 L${100 + bw * 0.36} 150 Q${100 + bw * 0.26} 158 ${100 + bw * 0.18} 152 Q${100 + bw * 0.1} 164 100 156 Q${100 - bw * 0.1} 164 ${100 - bw * 0.18} 152 Q${100 - bw * 0.26} 158 ${100 - bw * 0.36} 150 Z" fill="#A9B3C0"/>` +
        `<path d="M90 130 q-3 5 1 9 M100 134 q-3 5 1 9 M110 130 q-3 5 1 9" stroke="#66717F" stroke-width="2" stroke-linecap="round" fill="none"/>`,
      tail: `<g class="wag"><path d="M138 156 Q156 150 164 132 Q170 134 168 142 Q174 142 170 150 Q164 162 140 168 Z" fill="#3B424D" ${O}/><path d="M146 158 Q158 152 163 142" stroke="#66717F" stroke-width="2.5" stroke-linecap="round" fill="none"/></g>`,
      tlx: -10, // lying tail: shift in to meet the leaner body
      tailLie: `<path d="M168 178 Q186 176 192 162 Q198 166 194 172 Q198 176 192 182 Q182 188 168 186 Z" fill="#3B424D" ${O}/>`,
    },
    dachshund: {
      fur: '#8B4A2B', cream: '#D9A06B', shade: '#6E3820', light: '#B06A42', bw: 39, bw0: 54, legTop: 172, mz: [22, 20], long: 1, shiny: 1,
      front: `<path d="M60 58 Q32 62 38 122 Q44 140 60 130 Q64 100 74 64 Z" fill="#6E3820" ${O}/>` +
        `<path d="M52 74 Q44 96 48 120" stroke="#8B4A2B" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>`,
      hx: `<ellipse cx="80" cy="66" rx="5" ry="3" fill="#D9A06B"/><ellipse cx="120" cy="66" rx="5" ry="3" fill="#D9A06B"/>`,
      chest: (bw) => `<path d="M${100 - bw * 0.32} 122 Q100 112 ${100 + bw * 0.32} 122 Q${100 + bw * 0.36} 160 100 172 Q${100 - bw * 0.36} 160 ${100 - bw * 0.32} 122 Z" fill="#D9A06B"/>`,
      tail: `<g class="wag"><path d="M140 180 Q172 178 182 150" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M140 180 Q172 178 182 150" fill="none" stroke="#8B4A2B" stroke-width="5" stroke-linecap="round"/></g>`,
      tailLie: `<path d="M170 180 Q192 182 196 166" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M170 180 Q192 182 196 166" fill="none" stroke="#8B4A2B" stroke-width="5" stroke-linecap="round"/>`,
    },
    golden: {
      fur: '#E9B65C', cream: '#F8DE9E', shade: '#D39D45', light: '#F6D58F', bw: 40, bw0: 50, legTop: 144, hry: 46, fluff: 1, tuft: 1, feathers: 1,
      front: `<path d="M58 56 Q32 60 36 100 Q38 112 46 106 Q44 118 56 112 Q62 90 70 62 Z" fill="#D99E43" ${O}/>` +
        `<path d="M54 68 Q46 80 46 96 M60 72 Q54 86 54 100" stroke="#C4863A" stroke-width="2" stroke-linecap="round" fill="none"/>`,
      chest: () => `<path d="M78 120 L85 130 L92 121 L100 134 L108 121 L115 130 L122 120 L120 160 L80 160 Z" fill="#F8DE9E"/>` +
        `<path d="M90 140 q4 5 8 0 M102 146 q4 5 8 0 M94 154 q4 4 8 0" stroke="#E7C37A" stroke-width="2" stroke-linecap="round" fill="none"/>`,
      tail: `<g class="wag"><path d="M140 178 Q190 172 186 128 Q178 132 176 142 Q170 136 166 146 Q156 160 140 164 Z" fill="#E9B65C" ${O}/><path d="M150 166 Q172 160 178 140" stroke="#F8DE9E" stroke-width="3" stroke-linecap="round" fill="none"/></g>`,
      tailLie: `<path d="M168 184 Q200 186 198 160 Q192 164 190 170 Q184 166 182 174 Q176 178 168 176 Z" fill="#E9B65C" ${O}/>`,
    },
    puli: {
      // black corded coat; a soft grey "window" keeps the eyes and muzzle readable
      fur: PULI.fur, cream: '#5A5865', shade: '#1F1E25', light: '#4A4856', paw: '#6A6877', rim: PULI.rim, bw: 42, bw0: 52, legTop: 178, mz: [23, 17], hry: 46, puli: 1,
      hx: `<ellipse cx="78" cy="81" rx="14" ry="12" fill="#45434F"/><ellipse cx="122" cy="81" rx="14" ry="12" fill="#45434F"/>`,
      // cords hanging from the sides of the head like ears, and a fringe that stops just above the eyes
      front: cords([[56, 64, 62, -2], [48, 74, 56, -3], [64, 70, 64, 1], [42, 86, 46, -2]], 8) +
        cords([[62, 44, 22, -2], [72, 40, 26, 0], [82, 38, 28, 1], [92, 37, 29, 0]], 7.5),
      chest: (bw) => cords([[66, 118, 64, -2], [78, 122, 66, 1], [90, 124, 66, -1], [100, 125, 64, 1], [110, 124, 66, -1], [122, 122, 66, 1], [134, 118, 64, 2],
        [58, 132, 52, -3], [142, 132, 52, 3]].map(([x, ...r]) => [+(100 + (x - 100) * bw / 52).toFixed(1), ...r]), 8),
      tail: `<g class="wag">${cords([[148, 120, 34, 4], [156, 114, 36, 5], [162, 122, 30, 3], [142, 128, 30, 2]], 8)}</g>`,
      tlx: -10,
      tailLie: cords([[176, 160, 26, 4], [184, 156, 30, 5], [168, 164, 24, 3]], 8),
      bodyLie: (lw) => cords(Array.from({ length: 9 }, (_, i) => [100 - lw + 16 + i * ((2 * lw - 32) / 8), 156 + Math.abs(i - 4) * 2, 34 - Math.abs(i - 4) * 2, i % 2 ? 1 : -1]), 8),
    },
    capybara: {
      fur: '#A97B55', cream: '#BE916B', shade: '#8E6442', light: '#C69C74', paw: '#8A6040', bw: 53, bw0: 58, legTop: 172, capy: 1,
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
    // Glossy eye: dark iris, warm lower reflection, a big and a small shine.
    const eye = (x) => `<circle cx="${x}" cy="${ey}" r="${r}" fill="#2e1c12"/>` +
      `<path d="M${x - r * 0.75} ${ey + r * 0.25} A${r * 0.8} ${r * 0.8} 0 0 0 ${x + r * 0.75} ${ey + r * 0.25} Q${x} ${ey + r * 0.6} ${x - r * 0.75} ${ey + r * 0.25} Z" fill="#7a4a2c" opacity=".75"/>` +
      `<circle cx="${x + r * 0.33}" cy="${ey - r * 0.36}" r="${r * 0.4}" fill="#fff"/><circle cx="${x - r * 0.38}" cy="${ey + r * 0.3}" r="${r * 0.17}" fill="#fff" opacity=".9"/>`;
    const lid = (x, cover = 0) => `<path d="M${x - r - 1} ${ey + cover} A${r + 1} ${r + 1} 0 0 1 ${x + r + 1} ${ey + cover} Z" fill="${s.fur}"/><path d="M${x - r - 1} ${ey + cover} L${x + r + 1} ${ey + cover}" ${O}/>`;
    const closed = (x) => `<path d="M${x - 7} ${ey} Q${x} ${ey + 6} ${x + 7} ${ey}" fill="none" ${O}/>`;
    const caret = (x) => `<path d="M${x - 7} ${ey + 3} Q${x} ${ey - 7} ${x + 7} ${ey + 3}" fill="none" ${O}/>`;
    const lashes = (x, side) => `<path d="M${x + side * (r + 1)} ${ey - r * 0.5} l${side * 4} -3" stroke="${INK}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    const open = () => `<g class="blink">${eye(L)}${eye(R)}${s.capy ? '' : lashes(L, -1) + lashes(R, 1)}</g>` + (s.capy ? lid(L) + lid(R) : '');

    if (mood === 'happy' || mood === 'meh' || mood === 'sad') o += open();
    if (mood === 'joy' || mood === 'eat' || mood === 'lick') o += caret(L) + caret(R);
    if (mood === 'wow') o += eye(L) + eye(R) + `<circle cx="${L - r * 0.4}" cy="${ey - r * 0.5}" r="${r * 0.2}" fill="#fff"/><circle cx="${R - r * 0.4}" cy="${ey - r * 0.5}" r="${r * 0.2}" fill="#fff"/>`;
    if (mood === 'asleep') o += closed(L) + closed(R);
    if (mood === 'sleepy' || mood === 'sick') o += eye(L) + eye(R) + lid(L, 1) + lid(R, 1);
    if (mood === 'yuck') o += `<path d="M${L - 7} ${ey - 4} L${L + 6} ${ey} L${L - 7} ${ey + 4}" fill="none" ${O}/><path d="M${R + 7} ${ey - 4} L${R - 6} ${ey} L${R + 7} ${ey + 4}" fill="none" ${O}/>`;

    if (mood === 'sad') o += `<path d="M${L - 9} ${ey - 12} L${L + 7} ${ey - 17}" ${O}/><path d="M${R + 9} ${ey - 12} L${R - 7} ${ey - 17}" ${O}/><path class="tear" d="M${R + 2} ${ey + 8} q-5 8 0 11 q5 -3 0 -11 Z" fill="#85B7EB" stroke="#3a6ea5" stroke-width="1.5"/>`;
    if (mood === 'sick') o += `<path d="M${R + 16} ${ey - 14} q-4 7 0 9 q4 -2 0 -9 Z" fill="#B5D4F4" stroke="#3a6ea5" stroke-width="1.5"/>`;

    const ck = mood === 'sick' ? '#9FD39A' : '#F7A8A0';
    o += `<ellipse cx="${L - 12}" cy="${ey + 16}" rx="7.5" ry="4.5" fill="${ck}" opacity=".75"/><ellipse cx="${R + 12}" cy="${ey + 16}" rx="7.5" ry="4.5" fill="${ck}" opacity=".75"/>`;
    if (mood !== 'sick') o += `<path d="M${L - 15} ${ey + 15} l2 -2 M${L - 10} ${ey + 15} l2 -2 M${R + 9} ${ey + 15} l2 -2 M${R + 14} ${ey + 15} l2 -2" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`;

    if (mood === 'happy') o += (s.capy ? '' : `<path d="M95 ${my + 3} Q100 ${my + 15} 105 ${my + 3} Z" fill="#F2848C" ${O}/><path d="M100 ${my + 4} V${my + 9}" stroke="#D9606C" stroke-width="1.5" stroke-linecap="round"/>`) + `<path d="M90 ${my} Q95 ${my + 7} 100 ${my} Q105 ${my + 7} 110 ${my}" fill="none" ${O}/>`;
    if (mood === 'joy') o += `<path d="M88 ${my} Q100 ${my + 22} 112 ${my} Z" fill="#7a2e2e" ${O}/><path d="M94 ${my + 9} Q100 ${my + 18} 106 ${my + 9} Q100 ${my + 6} 94 ${my + 9} Z" fill="#F2848C"/>`;
    if (mood === 'meh') o += `<path d="M93 ${my + 5} L107 ${my + 5}" ${O}/>`;
    if (mood === 'lick') o += `<path d="M101 ${my + 2} Q104 ${my + 16} 113 ${my + 9} Q111 ${my + 3} 106 ${my + 2} Z" fill="#F2848C" ${O}/><path d="M90 ${my} Q95 ${my + 6} 100 ${my} Q105 ${my + 6} 110 ${my}" fill="none" ${O}/>`;
    if (mood === 'wow') o += `<ellipse cx="100" cy="${my + 6}" rx="5" ry="6" fill="#7a2e2e" ${O}/>`;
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
    return `<g transform="${t}"><path d="M82 40 L80 20 L91 30 L100 16 L109 30 L120 20 L118 40 Z" fill="#F6C945" ${O}/><path d="M84 34 H116" stroke="#E0A92E" stroke-width="2"/><circle cx="100" cy="16" r="3" fill="#E8637A"/><circle cx="91" cy="34" r="2" fill="#85B7EB"/><circle cx="109" cy="34" r="2" fill="#85B7EB"/></g>`;
  }

  // Roan ticking: little dark and white flecks.
  const speckles = (pts, k = 1, light = '#E6EBF1') => pts.map(([x, y], i) =>
    `<circle cx="${x}" cy="${y}" r="${(i % 3 === 0 ? 2.4 : 1.7) * k}" fill="${i % 2 ? light : '#2F343D'}" opacity=".85"/>` +
    `<circle cx="${x + 5 * k}" cy="${y + 3 * k}" r="${1.3 * k}" fill="${i % 2 ? '#2F343D' : light}" opacity=".75"/>`).join('');

  // part of an ellipse's edge, inset a little: used for rim light on dark coats (angles in degrees, 180 = left, 270 = top)
  const arc = (cx, cy, rx, ry, a0, a1) => {
    const p = (a) => [cx + rx * Math.cos(a * Math.PI / 180), cy + ry * Math.sin(a * Math.PI / 180)].map((v) => v.toFixed(1)).join(' ');
    return `M${p(a0)} A${rx} ${ry} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`;
  };
  const rimLine = (d, col, w = 3, op = 0.9) => `<path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${op}"/>`;
  // a sitting dog seen from the front: narrower at the shoulders, wider at the hips
  const torso = (w) => {
    const t = w * 0.74;
    return `M${100 - t} 118 Q${100 - t} 100 100 100 Q${100 + t} 100 ${100 + t} 118 C${100 + w} 136 ${100 + w + 3} 168 ${100 + w - 6} 184 Q100 192 ${100 - w + 6} 184 C${100 - w - 3} 168 ${100 - w} 136 ${100 - t} 118 Z`;
  };
  // lying down the body stays long; only the height is leaner
  const lieW = (s, bw) => bw + (s.long ? 40 : 24);

  // A paw with two toe lines.
  const paw = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${O}/><path d="M${cx - rx * 0.33} ${cy - ry * 0.55} v${ry * 0.8} M${cx + rx * 0.33} ${cy - ry * 0.55} v${ry * 0.8}" ${T}/>`;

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
      // the tail art was drawn for the old, rounder body: move it in with the body's side
      if (s.tail) b += `<g transform="translate(${bw - (s.bw0 || bw)} 0)">${s.tail}</g>`;
      // haunches with a soft shade
      const hx = 100 - bw + 11;
      b += mir(`<ellipse cx="${hx}" cy="177" rx="21" ry="17" fill="${F}" ${O}/><ellipse cx="${hx - 2}" cy="183" rx="14" ry="8" fill="${s.shade}" opacity=".45"/>` +
        (s.rim ? rimLine(arc(hx, 177, 17.5, 13.5, 150, 235), s.rim, 2.6) : ''));
      b += `<path d="${torso(bw)}" fill="${F}" ${O}/>`;
      b += `<ellipse cx="100" cy="164" rx="${bw - 8}" ry="22" fill="${s.shade}" opacity=".35"/>`;
      if (s.rim) b += rimLine(`M${100 - bw * 0.74 + 3.5} 122 C${100 - bw + 3.5} 138 ${100 - bw + 0.5} 166 ${100 - bw + 8} 180`, s.rim) +
        rimLine(`M${100 + bw * 0.74 - 3.5} 124 C${100 + bw - 3.5} 140 ${100 + bw - 0.5} 166 ${100 + bw - 8} 180`, s.rim, 2.2, 0.45);
      b += `<ellipse cx="${100 - bw * 0.55}" cy="132" rx="${bw * 0.22}" ry="9" fill="${s.light}" opacity=".7" transform="rotate(-25 ${100 - bw * 0.55} 132)"/>`;
      if (s.shiny) b += `<path d="M${100 + bw * 0.45} 124 Q${100 + bw * 0.75} 136 ${100 + bw * 0.8} 156" stroke="${s.light}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`;
      b += typeof s.chest === 'function' ? s.chest(bw) : `<ellipse cx="100" cy="146" rx="${bw * 0.45}" ry="28" fill="${s.cream}"/>`;
      // markings were placed for the old widths: squeeze them in with the body
      const sx = (pts, w0) => pts.map(([x, y]) => [+(100 + (x - 100) * bw / w0).toFixed(1), y]);
      if (s.capy) b += furMarks(sx([[70, 136], [80, 156], [128, 140], [122, 162], [100, 128], [64, 160], [138, 158]], 58), s.shade);
      if (s.roan) b += speckles(sx([[62, 140], [70, 158], [78, 132], [130, 136], [136, 156], [124, 168], [58, 176], [144, 178], [66, 186], [140, 190], [90, 170], [114, 172]], 48));
      else b += furMarks([[100 - bw + 14, 150], [100 + bw - 14, 150]], s.shade);
      // front legs, closer together on a leaner chest (golden and cocker get feathered fur at the back of the legs)
      const lx = 100 - Math.min(20, bw * 0.46), x0 = lx - 9;
      const leg = `<rect x="${x0}" y="${s.legTop}" width="18" height="${194 - s.legTop}" rx="9" fill="${F}" ${O}/>` +
        (s.feathers ? `<path d="M${x0} ${s.legTop + 14} l-6 4 l6 3 l-5 5 l5 2" fill="${F}" ${sw(O, 2)}/>` : '') +
        (s.legTop < 160 ? `<path d="M${x0 + 5} ${s.legTop + 8} V${184}" stroke="${s.rim || s.light}" stroke-width="3" stroke-linecap="round" opacity=".8"/>` : '');
      b += mir(leg + paw(lx, 192, 12, 7, s.paw || s.cream));
    } else {
      const lw = lieW(s, bw);
      if (s.tailLie) b += s.tlx ? `<g transform="translate(${s.tlx} 0)">${s.tailLie}</g>` : s.tailLie;
      b += `<ellipse cx="100" cy="174" rx="${lw}" ry="21" fill="${F}" ${O}/>`;
      b += `<ellipse cx="100" cy="167" rx="${lw * 0.8}" ry="8.5" fill="${s.light}" opacity=".55"/>`;
      b += `<ellipse cx="100" cy="183" rx="${lw * 0.55}" ry="8.5" fill="${s.cream}" opacity=".7"/>`;
      if (s.rim) b += rimLine(arc(100, 174, lw - 3.5, 17.5, 195, 300), s.rim);
      if (s.capy) b += furMarks([[60, 168], [140, 170], [78, 160], [124, 158]], s.shade);
      if (s.roan) b += speckles([[50, 170], [66, 162], [84, 176], [118, 164], [136, 176], [152, 166], [100, 184]]);
      if (s.bodyLie) b += s.bodyLie(lw);
      if (!opt.blanket) b += mir(`<ellipse cx="74" cy="192" rx="15" ry="8" fill="${F}" ${O}/>` + paw(66, 193, 8, 5.5, s.paw || s.cream));
    }
    if (opt.dirty) {
      b += `<g opacity=".55"><circle cx="72" cy="${lie ? 168 : 138}" r="6" fill="#8a6a4a"/><circle cx="128" cy="${lie ? 176 : 160}" r="7" fill="#8a6a4a"/><circle cx="118" cy="${lie ? 164 : 130}" r="4" fill="#8a6a4a"/><circle cx="84" cy="${lie ? 180 : 170}" r="3" fill="#8a6a4a"/></g>`;
    }

    // --- accessories at the neck ---
    let acc = '';
    if (stage === 'kid') {
      acc = `<rect x="70" y="124" width="60" height="9" rx="4.5" fill="#5DCAA5" ${O}/><path d="M76 128.5 H124" stroke="#9FE1CB" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round"/>` +
        `<path d="M100 133 v2" stroke="${INK}" stroke-width="2"/><circle cx="100" cy="140" r="5.5" fill="#F6C945" ${O}/><path d="M98 139 l2 2 l3 -4" stroke="#E0A92E" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    }
    if (stage === 'adult') {
      const c = opt.scarf || '#E8637A';
      acc = `<path d="M68 118 L132 118 L100 152 Z" fill="${c}" ${O}/><path d="M72 121 H128" stroke="#fff" stroke-width="2" opacity=".5"/>` +
        `<circle cx="92" cy="130" r="2.5" fill="#fff"/><circle cx="107" cy="127" r="2.5" fill="#fff"/><circle cx="100" cy="140" r="2.5" fill="#fff"/><circle cx="84" cy="123" r="2" fill="#fff"/><circle cx="116" cy="123" r="2" fill="#fff"/>`;
    }

    // --- head ---
    let earRot = 0;
    if (s.pointy) {
      if (stage === 'baby') earRot = -40;
      else if (['sad', 'sick', 'sleepy', 'asleep'].includes(mood)) earRot = -22;
    }
    const back = s.back ? (earRot ? `<g transform="rotate(${earRot} 74 56)">${s.back}</g>` : s.back) : '';
    let h = back ? mir(back) : '';
    if (s.fluff) h += mir(`<path d="M56 86 L44 92 L54 98 L44 106 L56 108 L50 116 L64 114 Z" fill="${F}" ${O}/>`);
    if (s.capy) {
      h += `<rect x="50" y="42" width="100" height="90" rx="42" fill="${F}" ${O}/>`;
      h += `<ellipse cx="80" cy="56" rx="18" ry="7" fill="${s.light}" opacity=".7" transform="rotate(-12 80 56)"/>`;
      h += furMarks([[66, 62], [134, 64], [100, 52], [58, 84], [142, 82]], s.shade);
      h += `<rect x="64" y="86" width="72" height="44" rx="22" fill="#96694A" ${O}/><path d="M74 92 Q100 84 126 92" stroke="#B0805A" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      h += `<ellipse cx="89" cy="98" rx="4" ry="3" fill="#3a2418"/><ellipse cx="111" cy="98" rx="4" ry="3" fill="#3a2418"/>`;
      h += mir(`<circle cx="76" cy="106" r="1.4" fill="#5b3a29"/><circle cx="72" cy="112" r="1.4" fill="#5b3a29"/><circle cx="78" cy="116" r="1.4" fill="#5b3a29"/>`);
    } else {
      const mz = s.mz || [26, 18];
      h += `<ellipse cx="100" cy="84" rx="50" ry="${s.hry || 44}" fill="${F}" ${O}/>`;
      h += `<ellipse cx="78" cy="56" rx="16" ry="7" fill="${s.light}" opacity=".75" transform="rotate(-20 78 56)"/>`;
      if (s.tuft) h += `<path d="M91 46 Q92 32 106 33 Q97 37 99 46 Z" fill="${F}" ${O}/>`;
      h += s.hx || '';
      if (s.rim) h += rimLine(arc(100, 84, 46.5, (s.hry || 44) - 3.5, 150, 262), s.rim) + rimLine(arc(100, 84, 46.5, (s.hry || 44) - 3.5, 290, 345), s.rim, 2.2, 0.45);
      if (s.roan) h += speckles([[64, 84], [136, 84], [70, 96], [130, 96], [74, 74], [126, 74]], 0.8) + speckles([[90, 112], [110, 112], [84, 104], [116, 104]], 0.6, '#8C97A5');
      h += `<ellipse cx="100" cy="102" rx="${mz[0]}" ry="${mz[1]}" fill="${s.cream}"/>`;
      h += mir(`<circle cx="${100 - mz[0] * 0.62}" cy="101" r="1.3" fill="${s.shade}"/><circle cx="${100 - mz[0] * 0.75}" cy="106" r="1.3" fill="${s.shade}"/><circle cx="${100 - mz[0] * 0.5}" cy="107" r="1.3" fill="${s.shade}"/>`);
      h += `<path d="M92 91 Q100 86 108 91 Q108 97 100 99.5 Q92 97 92 91 Z" fill="#2e1c12"/><ellipse cx="97" cy="91" rx="3" ry="1.6" fill="#fff" opacity=".75"/><path d="M100 99.5 V102" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    }
    h += face(s, stage, mood) + (s.front ? mir(s.front) : '');
    // nightcap when tucked in; in December a red Santa hat instead (and also while awake, unless wearing the crown)
    const santa = opt.santa && !s.capy && (opt.blanket || !opt.buddy);
    if ((opt.blanket || santa) && !s.capy) h += `<g class="nightcap"><path d="M64 50 Q92 14 134 42 Q152 40 164 62 Q148 54 134 50 Q100 40 64 50 Z" fill="${santa ? '#E24B4A' : '#85B7EB'}" ${O}/><path d="M84 34 Q96 30 110 34 M118 40 Q128 42 136 48" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/><path d="M60 52 Q98 36 138 52" stroke="#5b3a29" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M60 52 Q98 36 138 52" stroke="#FFF6E9" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="165" cy="64" r="8" fill="#fff" ${O}/></g>`;
    if (s.capy && stage !== 'baby') h += `<circle cx="100" cy="36" r="12" fill="#F6C945" ${O}/><circle cx="96" cy="32" r="3" fill="#FFE98F"/><path d="M100 24 Q108 15 115 21 Q107 26 100 24 Z" fill="#7BBF6A" ${O}/>`;
    if (opt.buddy) h += crown(s.capy);

    const hdy = g.dy + (lie ? 40 : 0);
    const tilt = lie ? ' rotate(-8 100 120)' : '';
    let quilt = '';
    if (lie && opt.blanket) {
      const W = lieW(s, bw) * g.bs + 8, top = 158 + g.dy * 0.6, L = 100 - W, R = 100 + W;
      const edge = `Q${L + W * 0.5} ${top - 2} 100 ${top + 2} Q${100 + W * 0.5} ${top - 16} ${R - 8} ${top + 6}`;
      const hem = `M${L + 6} ${top + 10} ${edge}`;
      const star = (x, y) => `<path d="M${x} ${y - 5} l1.6 3.4 l3.4 1.6 l-3.4 1.6 l-1.6 3.4 l-1.6 -3.4 l-3.4 -1.6 l3.4 -1.6 Z" fill="#FFE27A"/>`;
      quilt = `<g class="blanket">` +
        `<path d="M${L + 6} 196 Q${L - 6} 194 ${L - 2} ${top + 22} Q${L} ${top + 12} ${L + 6} ${top + 10} ${edge} Q${R + 8} ${top + 16} ${R + 2} 188 Q${R} 196 ${R - 8} 196 Z" fill="#AFA9EC" ${O}/>` +
        `<path d="${hem}" stroke="${INK}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="${hem}" stroke="#FFF6E9" stroke-width="9" stroke-linecap="round" fill="none"/>` +
        `<path d="M${L + 2} 186 Q100 ${top + 26} ${R - 2} 186" stroke="#8F87D6" stroke-width="2.5" stroke-dasharray="5 6" stroke-linecap="round" fill="none"/>` +
        star(100 - W * 0.6, top + 26) + star(100 - W * 0.15, top + 22) + star(100 + W * 0.4, top + 14) + star(100 + W * 0.75, top + 28) + star(100 - W * 0.38, 186) + star(100 + W * 0.12, 188) +
        mir(paw(78, top + 4, 9, 6, s.paw || s.cream)) + `</g>`;
    }
    const stink = opt.dirty ? `<g class="stink" fill="none" stroke="#8fbf6a" stroke-width="3" stroke-linecap="round"><path d="M52 40 q-6 -8 0 -16 q6 -8 0 -16"/><path d="M150 36 q-6 -8 0 -16 q6 -8 0 -16"/></g>` : '';

    return `<svg viewBox="0 0 200 200" class="pet-svg" role="img" aria-label="${species}, ${mood}">` +
      `<g class="p-all"><g transform="translate(100 195) scale(${g.bs}) translate(-100 -195)"><ellipse cx="100" cy="194" rx="${lie ? bw + 34 : bw + 10}" ry="7" fill="${INK}" opacity=".13"/><g class="p-body">${b}</g></g>` +
      `<g transform="translate(0 ${hdy})">${lie ? '' : (s.neck || '') + acc}</g>` +
      `<g transform="translate(0 ${hdy}) translate(100 120) scale(${g.hs}) translate(-100 -120)${tilt}"><g class="p-head">${h}</g></g>${quilt}</g>` +
      stink + `</svg>`;
  }

  G.art = { build, SP };
})();
