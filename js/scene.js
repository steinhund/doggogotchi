'use strict';
// Backgrounds, props, floating effects and tiny synthesized sounds.
(function () {
  const O = 'stroke="#5b3a29" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  function skyColor(h) {
    if (h >= 6 && h < 8) return '#FFD3A5';
    if (h >= 8 && h < 18) return '#AEDCFF';
    if (h >= 18 && h < 20) return '#FFB38A';
    return '#2B2F5C';
  }

  function room(hour) {
    const sky = skyColor(hour);
    const night = sky === '#2B2F5C';
    const golden = hour >= 6 && hour < 8 ? 'dawn' : hour >= 18 && hour < 20 ? 'dusk' : '';
    const lampOn = night || !!golden;
    const beam = night ? '#C9D4FF' : golden ? '#FFC58A' : '#FFF1B8';
    const W = 'stroke="#5b3a29" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

    const skyArt = night
      ? `<circle cx="132" cy="146" r="14" fill="#FFF3C4"/><circle cx="125" cy="141" r="13" fill="${sky}"/>
         ${[[58, 132, 2], [84, 160, 1.6], [112, 196, 1.8], [62, 206, 1.4], [148, 214, 1.6], [96, 128, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
         <path d="M72 180 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#FFF3C4"/>`
      : golden
        ? `<circle cx="${golden === 'dawn' ? 70 : 130}" cy="214" r="18" fill="#FF9F6B"/><rect x="42" y="214" width="116" height="20" fill="#F7A07A" opacity=".6"/><ellipse cx="92" cy="150" rx="24" ry="7" fill="#FFD6E0"/><ellipse cx="128" cy="172" rx="16" ry="5" fill="#FFD6E0"/>`
        : `<circle cx="134" cy="142" r="15" fill="#FFE27A"/><ellipse cx="78" cy="160" rx="22" ry="8" fill="#fff"/><ellipse cx="92" cy="154" rx="12" ry="8" fill="#fff"/><ellipse cx="128" cy="196" rx="16" ry="6" fill="#fff" opacity=".9"/>
           <path d="M60 196 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#5b3a29" stroke-width="1.6" stroke-linecap="round"/>`;

    const bunting = [[30, '#F4A6B4'], [80, '#FFE27A'], [130, '#BFE8D6'], [175, '#AEDCFF'], [225, '#F4A6B4'], [270, '#FFE27A'], [320, '#BFE8D6'], [370, '#AEDCFF']]
      .map(([x, c]) => { const y = 18 + 28.5 * Math.sin(Math.PI * ((x % 200) / 200)); return `<path d="M${x - 11} ${y - 2} L${x + 11} ${y - 2} L${x} ${y + 20} Z" fill="${c}" ${W}/>`; }).join('');

    // floor planks: alternating shades, staggered seams
    const rows = [[390, '#EDC197'], [418, '#E6B788'], [446, '#EDC197'], [474, '#E6B788']];
    const planks = rows.map(([y, c], i) => `<rect x="0" y="${y}" width="400" height="28" fill="${c}"/>` +
      [0, 1, 2, 3].map((k) => { const x = ((k * 120 + i * 55) % 400) + 20; return `<path d="M${x} ${y + 3} V${y + 25}" stroke="#D29E6E" stroke-width="2"/>`; }).join('') +
      `<path d="M0 ${y + 28} H400" stroke="#D29E6E" stroke-width="2"/>`).join('');

    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" class="bg-svg">
      <defs>
        <pattern id="wp" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3" fill="#FFDDBD"/><path d="M24 20 l1.6 3.4 l3.4 1.6 l-3.4 1.6 l-1.6 3.4 l-1.6 -3.4 l-3.4 -1.6 l3.4 -1.6 Z" fill="#FFE3C7"/></pattern>
        <radialGradient id="glow"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${beam}" stop-opacity=".55"/><stop offset="1" stop-color="${beam}" stop-opacity="0"/></linearGradient>
      </defs>

      <!-- wall -->
      <rect width="400" height="500" fill="#FFEBD6"/><rect width="400" height="300" fill="url(#wp)"/>
      <path d="M0 18 Q100 46 200 18 Q300 46 400 18" fill="none" stroke="#C98B5E" stroke-width="2.5"/>${bunting}

      <!-- wainscoting -->
      <rect y="300" width="400" height="86" fill="#FFDCC0"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${12 + i * 78}" y="314" width="64" height="58" rx="6" fill="none" stroke="#F2BF9B" stroke-width="3"/>`).join('')}
      <rect x="-4" y="294" width="408" height="9" rx="3" fill="#F6C9A6" ${W}/>

      <!-- window -->
      <rect x="18" y="98" width="164" height="8" rx="4" fill="#C98B5E" ${W}/><circle cx="18" cy="102" r="7" fill="#C98B5E" ${W}/><circle cx="182" cy="102" r="7" fill="#C98B5E" ${W}/>
      <rect x="40" y="114" width="120" height="120" rx="12" fill="${sky}"/>${skyArt}
      <rect x="40" y="114" width="120" height="120" rx="12" fill="none" stroke="#5b3a29" stroke-width="5"/>
      <path d="M100 114 V234 M40 174 H160" stroke="#5b3a29" stroke-width="4"/>
      <path d="M26 106 Q58 108 62 150 Q50 168 44 196 Q36 228 26 246 Q18 200 22 150 Z" fill="#F4A6B4" ${W}/>
      <path d="M174 106 Q142 108 138 150 Q150 168 156 196 Q164 228 174 246 Q182 200 178 150 Z" fill="#F4A6B4" ${W}/>
      <rect x="36" y="186" width="14" height="8" rx="4" fill="#E8637A" ${W}/><rect x="150" y="186" width="14" height="8" rx="4" fill="#E8637A" ${W}/>
      <rect x="30" y="232" width="140" height="11" rx="4" fill="#C98B5E" ${W}/>
      <g transform="translate(130 204)"><path d="M-10 28 L10 28 L8 12 L-8 12 Z" fill="#D9784E" ${W}/><rect x="-5" y="-6" width="10" height="20" rx="5" fill="#7BBF6A" ${W}/><path d="M-5 4 h-5 v-8" fill="none" stroke="#5b3a29" stroke-width="2.5" stroke-linecap="round"/><path d="M5 0 h5 v-7" fill="none" stroke="#5b3a29" stroke-width="2.5" stroke-linecap="round"/><circle cx="0" cy="-8" r="3" fill="#F4A6B4"/></g>
      <g transform="translate(58 214)"><rect x="-9" y="0" width="18" height="18" rx="3" fill="#85B7EB" ${W}/><circle cx="0" cy="-6" r="8" fill="#FFE27A" ${W}/><circle cx="0" cy="-6" r="3" fill="#E8637A"/></g>

      <!-- polaroid + shelf + picture -->
      <g transform="rotate(6 212 140)"><rect x="190" y="116" width="44" height="52" rx="3" fill="#fff" ${W}/><rect x="196" y="122" width="32" height="30" fill="#BFE8D6"/><path d="M212 146 C202 139 202 131 207 130 C210 129 212 132 212 134 C212 132 214 129 217 130 C222 131 222 139 212 146 Z" fill="#F2848C"/><circle cx="212" cy="114" r="3" fill="#E8637A" ${W}/></g>
      <g transform="translate(252 112)"><rect x="0" y="44" width="116" height="10" rx="4" fill="#C98B5E" ${W}/><path d="M14 54 l6 12 M102 54 l-6 12" stroke="#5b3a29" stroke-width="3" stroke-linecap="round"/>
        <path d="M10 44 L14 22 L34 22 L38 44 Z" fill="#E8637A" ${W}/><path d="M24 22 Q12 4 18 -4 Q26 6 24 22 Q28 0 40 0 Q36 16 24 22" fill="#6FBF73" ${W}/>
        <circle cx="66" cy="27" r="16" fill="#FFF6E9" ${W}/><path d="M66 17 V27 L73 31" fill="none" stroke="#5b3a29" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="88" y="20" width="8" height="24" rx="2" fill="#85B7EB" ${W}/><rect x="96" y="24" width="8" height="20" rx="2" fill="#FFE27A" ${W}/><rect x="104" y="18" width="7" height="26" rx="2" fill="#AFA9EC" ${W} transform="rotate(8 108 44)"/></g>
      <g transform="translate(268 200)"><rect width="72" height="58" rx="6" fill="#FFF6E9" ${W}/><rect x="6" y="6" width="60" height="46" rx="3" fill="#FFE7A0"/>
        <ellipse cx="36" cy="34" rx="9" ry="7" fill="#C98B5E"/><circle cx="24" cy="24" r="4" fill="#C98B5E"/><circle cx="31" cy="18" r="4" fill="#C98B5E"/><circle cx="41" cy="18" r="4" fill="#C98B5E"/><circle cx="48" cy="24" r="4" fill="#C98B5E"/></g>

      <!-- floor -->
      ${planks}
      <rect x="-4" y="380" width="408" height="12" rx="3" fill="#FFF6E9" ${W}/>
      <polygon points="44,236 156,236 330,500 80,500" fill="url(#beam)"/>

      <!-- floor lamp -->
      ${lampOn ? '<circle cx="356" cy="196" r="78" fill="url(#glow)"/>' : ''}
      <path d="M356 212 V388" stroke="#5b3a29" stroke-width="4"/><ellipse cx="356" cy="390" rx="18" ry="5" fill="#C98B5E" ${W}/>
      <path d="M330 216 L382 216 L370 174 L342 174 Z" fill="${lampOn ? '#FFF0B8' : '#FFE7A0'}" ${W}/><path d="M334 206 H378" stroke="#F6C945" stroke-width="3"/>

      <!-- rug -->
      <ellipse cx="200" cy="456" rx="164" ry="34" fill="#BFE8D6" ${W}/>
      <ellipse cx="200" cy="456" rx="136" ry="25" fill="#A8DEC6"/>
      <ellipse cx="200" cy="456" rx="108" ry="17" fill="#BFE8D6"/>
      <ellipse cx="200" cy="456" rx="80" ry="10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" opacity=".8"/>

      <!-- dog bed with a toy bone -->
      <g transform="translate(6 404)"><ellipse cx="48" cy="34" rx="50" ry="21" fill="#85B7EB" ${W}/><ellipse cx="48" cy="29" rx="38" ry="12" fill="#E6F1FB"/>
        <path d="M34 28 q-6 -4 -2 -7 q3 -2 5 2 h14 q2 -4 5 -2 q4 3 -2 7 q6 4 2 7 q-3 2 -5 -2 h-14 q-2 4 -5 2 q-4 -3 2 -7 Z" fill="#fff" ${W} stroke-width="2"/>
        <path d="M2 34 Q48 62 94 34" fill="none" stroke="#5b3a29" stroke-width="2.5" opacity=".35"/></g>

      <!-- toy basket -->
      <g transform="translate(300 352)"><circle cx="14" cy="6" r="11" fill="#D7E86A" ${W}/><path d="M5 0 Q14 6 5 13 M23 0 Q14 6 23 13" fill="none" stroke="#fff" stroke-width="2"/>
        <path d="M30 6 q6 -14 14 -6" fill="none" stroke="#E8637A" stroke-width="5" stroke-linecap="round"/>
        <path d="M0 10 L50 10 L45 38 L5 38 Z" fill="#D9A06B" ${W}/><path d="M4 20 H46 M6 29 H44" stroke="#B07A50" stroke-width="2.5"/><path d="M15 10 V38 M25 10 V38 M35 10 V38" stroke="#B07A50" stroke-width="2"/></g>

      <!-- bowls -->
      <g transform="translate(318 428)"><path d="M0 0 L44 0 L38 22 L6 22 Z" fill="#E8637A" ${W}/><ellipse cx="22" cy="0" rx="22" ry="5" fill="#C98B5E" ${W}/><path d="M12 12 h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
      <g transform="translate(352 446)"><path d="M0 0 L36 0 L31 18 L5 18 Z" fill="#85B7EB" ${W}/><ellipse cx="18" cy="0" rx="18" ry="4.5" fill="#CFEFFF" ${W}/></g>
    </svg>`;
  }

  function garden(hour) {
    const sky = skyColor(hour);
    const night = sky === '#2B2F5C';
    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" class="bg-svg">
      <rect width="400" height="500" fill="${sky}"/><g transform="translate(0 100)">
      ${night ? '<circle cx="320" cy="70" r="18" fill="#FFF3C4"/>' : '<circle cx="320" cy="70" r="22" fill="#FFE27A"/><ellipse cx="110" cy="80" rx="34" ry="12" fill="#fff"/><ellipse cx="240" cy="120" rx="26" ry="9" fill="#fff"/>'}
      <path d="M0 260 Q100 200 200 250 Q300 205 400 250 V400 H0 Z" fill="${night ? '#4b7a5a' : '#9BD48A'}"/>
      <path d="M0 290 H400 V400 H0 Z" fill="${night ? '#5e9468' : '#B6E3A0'}"/><path d="M0 290 H400" ${O}/>
      <g ${O} fill="#F6E7CF">${[20, 70, 120, 170, 220].map((x) => `<rect x="${x}" y="240" width="16" height="56" rx="3"/>`).join('')}<rect x="10" y="254" width="236" height="9" rx="3"/></g>
      <g transform="translate(300 160)"><rect x="18" y="60" width="22" height="80" rx="6" fill="#B07A50" ${O}/><circle cx="29" cy="40" r="46" fill="#6FBF73" ${O}/><circle cx="12" cy="30" r="5" fill="#E8637A"/><circle cx="44" cy="52" r="5" fill="#E8637A"/></g>
      <g transform="translate(226 262)"><ellipse cx="30" cy="28" rx="40" ry="26" fill="#5FAF6A" ${O}/><ellipse cx="14" cy="20" rx="12" ry="9" fill="#7FCB84"/></g>
      ${[40, 130, 190, 280, 360].map((x) => `<path d="M${x} 330 l4 -10 l4 10" fill="none" stroke="#7FBF6A" stroke-width="3" stroke-linecap="round"/>`).join('')}
    </g></svg>`;
  }

  const props = {
    bowl: (food) => `<svg viewBox="0 0 120 60" class="prop prop-bowl"><ellipse cx="60" cy="18" rx="46" ry="12" fill="${food ? '#C98B5E' : '#F9E1C8'}" ${O}/>${food ? '<circle cx="44" cy="14" r="7" fill="#B06E3A" stroke="#5b3a29" stroke-width="2"/><circle cx="60" cy="10" r="7" fill="#C27B45" stroke="#5b3a29" stroke-width="2"/><circle cx="76" cy="14" r="7" fill="#B06E3A" stroke="#5b3a29" stroke-width="2"/>' : ''}<path d="M14 18 L24 52 L96 52 L106 18" fill="#E8637A" ${O}/><path d="M30 36 h60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>`,
    treat: () => `<svg viewBox="0 0 60 30" class="prop"><path d="M14 8 q-10 -6 -10 4 q-6 6 4 10 q2 8 10 2 h24 q8 6 10 -2 q10 -4 4 -10 q0 -10 -10 -4 Z" fill="#E9B65C" ${O}/></svg>`,
    tub: () => `<svg viewBox="0 0 220 90" class="prop prop-tub"><path d="M6 18 H214 Q210 74 160 80 H60 Q10 74 6 18 Z" fill="#fff" ${O}/><ellipse cx="110" cy="18" rx="104" ry="10" fill="#B5D4F4" ${O}/><g fill="#fff" ${O} stroke-width="2"><circle cx="40" cy="12" r="12"/><circle cx="64" cy="8" r="10"/><circle cx="150" cy="10" r="12"/><circle cx="176" cy="12" r="9"/><circle cx="96" cy="6" r="8"/></g><path d="M50 80 l-6 10 M170 80 l6 10" ${O}/></svg>`,
    pool: () => `<svg viewBox="0 0 240 80" class="prop prop-pool"><ellipse cx="120" cy="34" rx="116" ry="30" fill="#9FE1CB" ${O}/><ellipse cx="120" cy="30" rx="96" ry="18" fill="#C6F0E0"/><g fill="#B8B2A8" ${O} stroke-width="2.5"><ellipse cx="14" cy="44" rx="16" ry="12"/><ellipse cx="226" cy="44" rx="16" ry="12"/><ellipse cx="60" cy="62" rx="18" ry="11"/><ellipse cx="180" cy="62" rx="18" ry="11"/><ellipse cx="120" cy="68" rx="20" ry="10"/></g></svg>`,
    pill: () => `<svg viewBox="0 0 50 26" class="prop"><rect x="3" y="3" width="44" height="20" rx="10" fill="#fff" ${O}/><path d="M25 3 h12 a10 10 0 0 1 0 20 h-12 Z" fill="#85B7EB" ${O}/></svg>`,
    poop: () => `<svg viewBox="0 0 60 52" class="poop-svg"><path d="M8 46 Q2 46 4 38 Q6 32 14 32 Q10 24 18 20 Q20 12 30 6 Q32 14 40 18 Q48 22 44 30 Q54 32 54 40 Q54 46 48 46 Z" fill="#A0703F" ${O}/><circle cx="23" cy="34" r="3" fill="#3a2418"/><circle cx="36" cy="34" r="3" fill="#3a2418"/><path d="M25 40 q4 3 8 0" fill="none" stroke="#3a2418" stroke-width="2" stroke-linecap="round"/></svg>`,
    ball: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#D7E86A" ${O}/><path d="M6 12 Q20 20 6 30 M34 10 Q20 20 34 30" fill="none" stroke="#fff" stroke-width="3"/></svg>`,
    bubble: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#E6F7FF" fill-opacity=".7" stroke="#85B7EB" stroke-width="3"/><path d="M11 14 q3 -5 8 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`,
  };

  const icons = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21 C4 15 2 11 2 8 a5 5 0 0 1 10 -1 a5 5 0 0 1 10 1 c0 3 -2 7 -10 13 Z" fill="#F2848C" stroke="#5b3a29" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24"><path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FFE27A" stroke="#5b3a29" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    bubble: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff" fill-opacity=".85" stroke="#85B7EB" stroke-width="2"/><path d="M7 9 q2 -3 5 -3" fill="none" stroke="#B5D4F4" stroke-width="2" stroke-linecap="round"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 2 Q20 12 20 16 a8 8 0 0 1 -16 0 Q4 12 12 2 Z" fill="#B5D4F4" stroke="#3a6ea5" stroke-width="1.5"/></svg>',
    crumb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#C27B45" stroke="#5b3a29" stroke-width="1.5"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M9 18 V5 L19 3 V16" fill="none" stroke="#7F77DD" stroke-width="2.5" stroke-linecap="round"/><circle cx="7" cy="18" r="3" fill="#7F77DD"/><circle cx="17" cy="16" r="3" fill="#7F77DD"/></svg>',
  };

  // ---- floating effects ----
  let fxLayer;
  function fx(html, x, y, opt = {}) {
    fxLayer = fxLayer || document.getElementById('fx');
    const el = document.createElement('div');
    el.className = 'fx ' + (opt.cls || 'fx-up');
    el.innerHTML = icons[html] || html;
    el.style.left = x + '%';
    el.style.top = y + '%';
    if (opt.size) el.style.width = el.style.height = opt.size + 'px';
    if (opt.delay) el.style.animationDelay = opt.delay + 's';
    if (opt.dx != null) el.style.setProperty('--dx', opt.dx + 'px');
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 2600 + (opt.delay || 0) * 1000);
    return el;
  }
  function burst(name, x, y, n = 5, spread = 14, cls) {
    for (let i = 0; i < n; i++) {
      fx(name, x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread * 0.6,
        { delay: i * 0.08, dx: (Math.random() - 0.5) * 60, cls });
    }
  }
  function label(text, x, y) {
    const el = fx(`<span class="fx-label">${text}</span>`, x, y, { cls: 'fx-up fx-text' });
    el.style.width = 'auto';
  }

  // ---- sounds (tiny synthesized blips, no files) ----
  let ctx;
  const SOUNDS = {
    tap: [[660, 0.06]], pop: [[880, 0.05], [1320, 0.05]], eat: [[330, 0.07], [0, 0.05], [330, 0.07], [0, 0.05], [392, 0.08]],
    happy: [[523, 0.08], [659, 0.08], [784, 0.12]], sad: [[392, 0.12], [330, 0.18]], sparkle: [[1047, 0.06], [1319, 0.06], [1568, 0.1]],
    grow: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.25]], snore: [[180, 0.3]],
  };
  function sfx(name) {
    if (!G.state || !G.state.settings.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      let t = ctx.currentTime;
      for (const [f, d] of SOUNDS[name] || []) {
        if (f) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          o.connect(g).connect(ctx.destination);
          o.start(t); o.stop(t + d + 0.02);
        }
        t += d;
      }
    } catch (e) { /* audio not available */ }
  }

  G.scene = { room, garden, props, icons, fx, burst, label, sfx };
})();
