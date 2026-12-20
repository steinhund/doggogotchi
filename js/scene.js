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
    const skyExtras = night
      ? `<circle cx="118" cy="92" r="12" fill="#FFF3C4"/><circle cx="112" cy="88" r="11" fill="${sky}"/><circle cx="66" cy="84" r="2" fill="#fff"/><circle cx="90" cy="124" r="1.6" fill="#fff"/><circle cx="130" cy="130" r="1.8" fill="#fff"/>`
      : `<circle cx="120" cy="92" r="13" fill="#FFE27A"/><ellipse cx="78" cy="122" rx="20" ry="8" fill="#fff" opacity=".9"/>`;
    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" class="bg-svg">
      <defs><pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="#FFDDBD"/><circle cx="20" cy="20" r="3" fill="#FFDDBD"/></pattern></defs>
      <rect width="400" height="500" fill="#FFEBD6"/><rect width="400" height="390" fill="url(#dots)"/>
      <path d="M0 18 Q100 48 200 18 Q300 48 400 18" fill="none" stroke="#C98B5E" stroke-width="2.5"/>
      ${[[30, '#F4A6B4'], [80, '#FFE27A'], [130, '#BFE8D6'], [175, '#AEDCFF'], [225, '#F4A6B4'], [270, '#FFE27A'], [320, '#BFE8D6'], [370, '#AEDCFF']].map(([x, c]) => { const y = 18 + 30 * Math.sin(Math.PI * ((x % 200) / 200)) * 0.95; return `<path d="M${x - 11} ${y - 2} L${x + 11} ${y - 2} L${x} ${y + 20} Z" fill="${c}" ${O} stroke-width="2"/>`; }).join('')}
      <g transform="translate(250 92)"><rect x="0" y="34" width="110" height="10" rx="4" fill="#C98B5E" ${O}/><path d="M18 34 L22 12 L42 12 L46 34 Z" fill="#E8637A" ${O}/><path d="M32 12 Q20 -6 26 -14 Q34 -4 32 12 Q36 -10 48 -10 Q44 6 32 12" fill="#6FBF73" ${O} stroke-width="2.5"/><circle cx="82" cy="18" r="16" fill="#FFF6E9" ${O}/><path d="M82 8 V18 L90 22" fill="none" ${O} stroke-width="2.5"/></g>
      <g transform="translate(0 100)">
      <rect x="44" y="64" width="112" height="96" rx="10" fill="${sky}"/>${skyExtras}
      <rect x="44" y="64" width="112" height="96" rx="10" fill="none" ${O} stroke-width="5"/>
      <path d="M100 64 V160 M44 112 H156" ${O} stroke-width="4"/>
      <path d="M34 56 Q60 60 62 112 Q50 150 30 168 Z" fill="#F4A6B4" ${O}/><path d="M166 56 Q140 60 138 112 Q150 150 170 168 Z" fill="#F4A6B4" ${O}/>
      <rect x="28" y="50" width="144" height="10" rx="5" fill="#C98B5E" ${O}/>
      <rect x="270" y="80" width="74" height="58" rx="6" fill="#FFF6E9" ${O}/><path d="M290 110 q-8 -8 0 -12 q6 -2 6 6 h18 q0 -8 6 -6 q8 4 0 12 q8 8 0 12 q-6 2 -6 -6 h-18 q0 8 -6 6 q-8 -4 0 -12 Z" fill="#fff" ${O} stroke-width="2.5"/>
      <rect y="286" width="400" height="114" fill="#EDC197"/><path d="M0 286 H400" ${O} stroke-width="4"/>
      <path d="M0 322 H400 M0 362 H400 M80 286 V322 M220 286 V322 M340 286 V322 M150 322 V362 M290 322 V362 M60 362 V400 M200 362 V400 M330 362 V400" stroke="#D9A97B" stroke-width="2"/>
      <ellipse cx="200" cy="360" rx="150" ry="30" fill="#BFE8D6" ${O}/><ellipse cx="200" cy="360" rx="118" ry="20" fill="none" stroke="#9FD8C0" stroke-width="3" stroke-dasharray="6 7"/>
      <g transform="translate(18 300)"><ellipse cx="40" cy="34" rx="44" ry="18" fill="#B5D4F4" ${O}/><ellipse cx="40" cy="28" rx="32" ry="10" fill="#E6F1FB"/></g>
      <g transform="translate(320 318)"><path d="M0 0 L44 0 L38 22 L6 22 Z" fill="#E8637A" ${O}/><ellipse cx="22" cy="0" rx="22" ry="5" fill="#C98B5E" ${O}/></g>
    </g></svg>`;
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
