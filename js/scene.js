'use strict';
// Backgrounds, props, floating effects and tiny synthesized sounds.
(function () {
  // a stroke preset with a different width (SVG must not repeat an attribute)
  const sw = (preset, w) => preset.replace(/stroke-width="[^"]*"/, `stroke-width="${w}"`);
  const O ='stroke="#5b3a29" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  function skyColor(h) {
    if (h >= 6 && h < 8) return '#FFD3A5';
    if (h >= 8 && h < 18) return '#AEDCFF';
    if (h >= 18 && h < 20) return '#FFB38A';
    return '#2B2F5C';
  }

  // ---- Christmas bits (December) ----
  const BULBS = ['#E8637A', '#F6C945', '#7FCB84', '#85B7EB', '#F4A6B4'];
  // fairy-light bulbs hanging from a wire; yAt(x) gives the wire height
  const bulbs = (xs, yAt) => xs.map((x, i) => {
    const col = BULBS[i % BULBS.length];
    return `<g transform="translate(${x} ${yAt(x).toFixed(1)}) rotate(${i % 2 ? 10 : -10})">` +
      `<circle cy="11" r="10" fill="${col}" opacity=".35" class="xl" style="animation-delay:${(-(i % 4) * 0.55).toFixed(2)}s"/>` +
      `<rect x="-3" y="-1" width="6" height="5" rx="1.5" fill="#4E9A55" stroke="#5b3a29" stroke-width="1.5"/>` +
      `<ellipse cy="10" rx="4.5" ry="6.5" fill="${col}" stroke="#5b3a29" stroke-width="2"/><ellipse cx="-1.5" cy="7.5" rx="1.2" ry="2.2" fill="#fff" opacity=".75"/></g>`;
  }).join('');
  // falling snow: [x, y, r] spread over the area; CSS moves each flake up and down by `span`
  const flakes = (pts, cls = '') => `<g class="snow ${cls}">${pts.map(([x, y, r], i) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" style="--d:${(7 + (i % 5) * 1.6).toFixed(1)}s;animation-delay:${(-(i * 2.3) % 11).toFixed(1)}s"/>`).join('')}</g>`;
  // a simple scatter of snowflakes inside a box, the same every time (no flicker between redraws)
  const scatter = (n, x0, y0, w, h, rMin = 1.6, rMax = 3.4) => [...Array(n)].map((_, i) => {
    const a = (i * 0.618034) % 1, b = (i * 0.414214 + 0.3) % 1;
    return [Math.round(x0 + a * w), Math.round(y0 + b * h), +(rMin + ((i * 0.7548) % 1) * (rMax - rMin)).toFixed(1)];
  });
  const STAR = 'M0 -12 L3.4 -4.2 L11.4 -3.7 L5.3 1.6 L7.1 9.7 L0 5.4 L-7.1 9.7 L-5.3 1.6 L-11.4 -3.7 L-3.4 -4.2 Z';
  // a holly sprig: two leaves and three berries
  const holly = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 Q-6 -8 -16 -6 Q-13 -2 -15 2 Q-8 4 0 0 Z" fill="#4E9A55" stroke="#5b3a29" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 0 Q8 -6 16 -2 Q12 1 14 5 Q6 6 0 0 Z" fill="#6FBF73" stroke="#5b3a29" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-2" cy="-3" r="3" fill="#E24B4A" stroke="#5b3a29" stroke-width="1.4"/><circle cx="3" cy="-1" r="3" fill="#E24B4A" stroke="#5b3a29" stroke-width="1.4"/><circle cx="0" cy="2.5" r="3" fill="#E24B4A" stroke="#5b3a29" stroke-width="1.4"/></g>`;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Our photos: two random ones hang on the room wall, a new pair each visit.
  let photoPair = null;
  function pickPhotos() {
    const all = G.photos.urls;
    if (all.length < 2) { photoPair = null; return [all[0], all[0]]; }
    const pool = all.length > 3 ? all.filter((p) => !(photoPair || []).includes(p)) : all.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    photoPair = pool.slice(0, 2);
    return photoPair;
  }
  function photoFrames() {
    if (!photoPair || !G.photos.urls.includes(photoPair[0])) pickPhotos();
    const [a, b] = photoPair || [];
    const W = `stroke="#5b3a29" stroke-width="3" stroke-linejoin="round"`;
    // Locked (or no photos yet): a pink card with a heart and a little lock instead of the picture.
    const secret = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#FFD0D8"/>` +
      `<g transform="translate(${x + w / 2} ${y + h / 2})"><path d="M0 9 C-11 1 -12 -5 -7 -8 C-4 -10 0 -7 0 -4 C0 -7 4 -10 7 -8 C12 -5 11 1 0 9 Z" fill="#E8637A" ${sw(W, 2)}/>` +
      (G.photos.status === 'locked' ? `<g transform="translate(9 3)"><path d="M-3 -1 v-3 a3 3 0 0 1 6 0 v3" fill="none" stroke="#5b3a29" stroke-width="1.8"/><rect x="-4.5" y="-1" width="9" height="7" rx="1.5" fill="#F6C945" stroke="#5b3a29" stroke-width="1.8"/></g>` : '') + `</g>`;
    const pic = (src, x, y, w, h, clip) => src ? `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>` : secret(x, y, w, h);
    return `<defs><clipPath id="ph1"><rect x="187" y="115" width="56" height="42" rx="2"/></clipPath><clipPath id="ph2"><rect x="273" y="203" width="72" height="54" rx="3"/></clipPath></defs>
      <g class="wall-photo" data-photo="${a || ''}" transform="rotate(-5 215 142)">
        <rect x="181" y="109" width="68" height="64" rx="3" fill="#fff" ${W}/>
        ${pic(a, 187, 115, 56, 42, 'ph1')}
        <rect x="187" y="115" width="56" height="42" rx="2" fill="none" stroke="#5b3a29" stroke-width="1.5" opacity=".5"/>
        <path d="M215 169 C209 165 209 161 212 160.5 C213.5 160 215 161.5 215 162.5 C215 161.5 216.5 160 218 160.5 C221 161 221 165 215 169 Z" fill="#F2848C"/>
        <rect x="203" y="102" width="24" height="10" fill="#9FE1CB" opacity=".85" transform="rotate(4 215 107)"/>
      </g>
      <g class="wall-photo" data-photo="${b || ''}">
        <path d="M309 186 L276 201 M309 186 L342 201" stroke="#5b3a29" stroke-width="2" fill="none"/><circle cx="309" cy="186" r="3.5" fill="#E0A92E" ${sw(W, 2)}/>
        <rect x="266" y="196" width="86" height="68" rx="6" fill="#C98B5E" ${W}/>
        <rect x="269" y="199" width="80" height="62" rx="4" fill="none" stroke="#E3AD7E" stroke-width="2"/>
        ${pic(b, 273, 203, 72, 54, 'ph2')}
        <rect x="273" y="203" width="72" height="54" rx="3" fill="none" ${sw(W, 2)}/>
        <g transform="translate(345 256) rotate(15)"><path d="M0 7 C-8 1 -9 -4 -5 -6 C-3 -7 0 -5 0 -3 C0 -5 3 -7 5 -6 C9 -4 8 1 0 7 Z" fill="#E8637A" ${sw(W, 2)}/></g>
      </g>`;
  }

  // Soft sky, clouds, hills and floating paws behind the onboarding screens.
  function onboardBg() {
    const paw = (x, y, s, r, d) => `<g class="ob-float" style="--d:${d}s" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g fill="#fff" opacity=".7"><ellipse cx="0" cy="6" rx="8" ry="6.5"/><circle cx="-9" cy="-4" r="3.6"/><circle cx="-3" cy="-9" r="3.6"/><circle cx="4" cy="-9" r="3.6"/><circle cx="10" cy="-3" r="3.6"/></g></g>`;
    const heart = (x, y, s, d) => `<g class="ob-float" style="--d:${d}s" transform="translate(${x} ${y}) scale(${s})"><path d="M0 8 C-9 1 -10 -4 -6 -7 C-3 -9 0 -7 0 -4 C0 -7 3 -9 6 -7 C10 -4 9 1 0 8 Z" fill="#F4A6B4" opacity=".75"/></g>`;
    return `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      <defs><linearGradient id="obSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE9FF"/><stop offset=".55" stop-color="#FFF1DE"/><stop offset="1" stop-color="#FFE0C4"/></linearGradient>
      <radialGradient id="obSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6C8"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="800" fill="url(#obSky)"/>
      <circle cx="330" cy="90" r="120" fill="url(#obSun)"/><circle cx="330" cy="90" r="34" fill="#FFE58A"/>
      <g class="drift" fill="#fff"><ellipse cx="70" cy="110" rx="46" ry="16"/><ellipse cx="92" cy="96" rx="26" ry="18"/><ellipse cx="56" cy="100" rx="18" ry="12"/></g>
      <g class="drift slow" fill="#fff" opacity=".85"><ellipse cx="250" cy="200" rx="40" ry="13"/><ellipse cx="268" cy="189" rx="22" ry="15"/></g>
      ${paw(40, 300, 1.4, -20, 0)}${paw(360, 340, 1.1, 25, 1.2)}${paw(330, 560, 1.3, -10, 2.1)}${paw(60, 600, 1, 15, 0.6)}${paw(200, 70, 0.9, 5, 1.7)}
      ${heart(110, 210, 1.3, 0.4)}${heart(300, 470, 1, 1.5)}${heart(30, 470, 0.9, 2.4)}${heart(370, 660, 1.2, 0.9)}
      <path d="M0 690 Q100 640 200 670 T400 650 V800 H0 Z" fill="#CDEBC8"/>
      <path d="M0 730 Q120 690 240 720 T400 710 V800 H0 Z" fill="#B4DEAE"/>
      <g fill="#fff"><circle cx="60" cy="735" r="4"/><circle cx="160" cy="760" r="3.5"/><circle cx="300" cy="745" r="4"/><circle cx="360" cy="775" r="3.5"/></g>
      <g fill="#F6C945"><circle cx="60" cy="735" r="1.6"/><circle cx="160" cy="760" r="1.4"/><circle cx="300" cy="745" r="1.6"/><circle cx="360" cy="775" r="1.4"/></g>
    </svg>`;
  }

  // opt.xmas: December decorations; opt.name: the pet's name (on the sign above the bed)
  function room(hour, opt = {}) {
    const xmas = !!opt.xmas;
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

    // floor planks in perspective: rows get deeper towards the front and the seams fan out from the middle
    const rows = [[390, 20, '#E3B180'], [410, 24, '#EABD8F'], [434, 29, '#E6B788'], [463, 39, '#EDC197']];
    const fan = (x, y) => 200 + (x - 200) * (1 + (y - 390) / 220);
    const planks = rows.map(([y, h, c], i) => `<rect x="0" y="${y}" width="400" height="${h}" fill="${c}"/>` +
      [0, 1, 2, 3, 4].map((k) => { const x = ((k * 96 + i * 47) % 400) + 4; return `<path d="M${fan(x, y + 3).toFixed(1)} ${y + 3} L${fan(x, y + h - 3).toFixed(1)} ${y + h - 3}" stroke="#D29E6E" stroke-width="2"/>`; }).join('') +
      `<path d="M0 ${y + h} H400" stroke="#D29E6E" stroke-width="2"/>`).join('');
    // the sun (or moon) shining through the window lands on the rug as a window-shaped patch
    const patch = `<g opacity="${night ? 0.35 : golden ? 0.7 : 0.8}"><path d="M150 414 L246 414 L292 470 L168 470 Z" fill="${beam}"/>` +
      `<path d="M198 414 L230 470 M158 442 L269 442" stroke="${night ? '#9AA6D8' : '#E6B788'}" stroke-width="5" opacity=".45"/></g>`;
    // a little wooden sign with the pet's name, hung above the bed
    const name = String(opt.name || '').trim();
    const nameLen = [...name].length;
    const sign = name ? `<g transform="translate(74 322)"><path d="M0 0 L-30 13 M0 0 L30 13" stroke="#5b3a29" stroke-width="1.8" fill="none"/><circle r="2.6" fill="#E0A92E" stroke="#5b3a29" stroke-width="1.6"/>` +
      `<rect x="-40" y="11" width="80" height="24" rx="7" fill="#C98B5E" ${sw(W, 2.5)}/><rect x="-36" y="14" width="72" height="18" rx="5" fill="none" stroke="#E3AD7E" stroke-width="1.6"/>` +
      `<text x="0" y="28" text-anchor="middle" font-size="${nameLen > 7 ? Math.max(8, Math.round(84 / nameLen)) : 13}" font-weight="700" fill="#FFF6E9" font-family="Fredoka, 'Baloo 2', ui-rounded, sans-serif">${esc(name)}</text>` +
      (xmas ? holly(-36, 13, 0.6) : `<path d="M34 12 C30 9 29.5 6.5 31.5 5.8 C32.6 5.4 34 6.4 34 7.4 C34 6.4 35.4 5.4 36.5 5.8 C38.5 6.5 38 9 34 12 Z" fill="#E8637A" stroke="#5b3a29" stroke-width="1.3"/>`) + '</g>' : '';
    // evening warmth / night coolness over the whole room (the pet stays bright on top)
    const tint = night ? '<rect width="400" height="500" fill="#2B2F5C" opacity=".14"/>' : golden ? '<rect width="400" height="500" fill="#FF9F6B" opacity=".12"/>' : '';

    const winterWindow = `<g clip-path="url(#winClip)">${flakes(scatter(14, 44, 114, 112, 116, 1.4, 2.8), 'win')}</g>` +
      `<path d="M40 234 V226 Q58 216 76 222 Q96 214 116 221 Q138 213 160 224 V234 Z" fill="${night ? '#C9D4F2' : '#fff'}"/>`;
    // our two red stockings from home: one with Santa, one with a reindeer
    const stocking = (x, art) => `<g transform="translate(${x} 241) scale(1.15)"><path d="M0 0 V6" stroke="#5b3a29" stroke-width="2"/>` +
      `<path d="M-13 10 H13 V34 Q13 40 20 42 Q30 45 29 53 Q27 60 17 58 L-3 51 Q-13 47 -13 38 Z" fill="#D93B3E" ${W}/>` +
      `<path d="M19 42.5 Q30 45 29 53 Q27 60 17 58 Q21 52 19 42.5 Z" fill="#FFF6E9" ${sw(W, 1.8)}/>` +
      `<path d="M9 12 V36" stroke="#B82E31" stroke-width="3" stroke-linecap="round" opacity=".55"/>${art}` +
      `<path d="M-16 5 Q-12 2 -8 5 Q-4 2 0 5 Q4 2 8 5 Q12 2 16 5 V13 Q12 16 8 13 Q4 16 0 13 Q-4 16 -8 13 Q-12 16 -16 13 Z" fill="#FFF6E9" ${sw(W, 2)}/></g>`;
    const santa = `<g transform="translate(-1 0)"><circle cx="0" cy="27" r="6.5" fill="#F8CBA8" stroke="#5b3a29" stroke-width="1.4"/>` +
      `<path d="M-7.5 26 Q-9 37 0 39 Q9 37 7.5 26 Q6 31 0 31.5 Q-6 31 -7.5 26 Z" fill="#fff" stroke="#5b3a29" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<ellipse cx="-2.6" cy="30.6" rx="2.8" ry="1.5" fill="#fff" stroke="#5b3a29" stroke-width="1"/><ellipse cx="2.6" cy="30.6" rx="2.8" ry="1.5" fill="#fff" stroke="#5b3a29" stroke-width="1"/>` +
      `<circle cx="-2.4" cy="25.6" r="1" fill="#2e1c12"/><circle cx="2.4" cy="25.6" r="1" fill="#2e1c12"/><circle cx="0" cy="28.4" r="1.3" fill="#E8806E"/>` +
      `<ellipse cx="-4.4" cy="28" rx="1.4" ry=".9" fill="#F28C8C" opacity=".8"/><ellipse cx="4.4" cy="28" rx="1.4" ry=".9" fill="#F28C8C" opacity=".8"/>` +
      `<path d="M-7 21 Q-5 12.5 2 12 Q8.5 12 10.5 18 Q7 16 4.5 17 Q6 19 7 21 Z" fill="#F0525A" stroke="#5b3a29" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<rect x="-8" y="20" width="16" height="4" rx="2" fill="#fff" stroke="#5b3a29" stroke-width="1.2"/><circle cx="11" cy="18.6" r="2.3" fill="#fff" stroke="#5b3a29" stroke-width="1.2"/></g>`;
    const reindeer = `<g transform="translate(-1 0)"><path d="M-3 22 Q-6 16 -9.5 13 M-6.4 17.5 Q-9.5 18 -11.5 16 M3 22 Q6 16 9.5 13 M6.4 17.5 Q9.5 18 11.5 16" fill="none" stroke="#5b3a29" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M-3 22 Q-6 16 -9.5 13 M-6.4 17.5 Q-9.5 18 -11.5 16 M3 22 Q6 16 9.5 13 M6.4 17.5 Q9.5 18 11.5 16" fill="none" stroke="#E9C79A" stroke-width="1.8" stroke-linecap="round"/>` +
      `<ellipse cx="-7.4" cy="24.5" rx="3.4" ry="1.8" fill="#A0703F" stroke="#5b3a29" stroke-width="1.2" transform="rotate(-25 -7.4 24.5)"/><ellipse cx="7.4" cy="24.5" rx="3.4" ry="1.8" fill="#A0703F" stroke="#5b3a29" stroke-width="1.2" transform="rotate(25 7.4 24.5)"/>` +
      `<path d="M-6 26 Q-6.5 20 0 20 Q6.5 20 6 26 L5 33 Q4 37.5 0 37.5 Q-4 37.5 -5 33 Z" fill="#A0703F" stroke="#5b3a29" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="33.5" rx="4.2" ry="3.4" fill="#D9A877"/><circle cx="-2.6" cy="26" r="1.1" fill="#2e1c12"/><circle cx="2.6" cy="26" r="1.1" fill="#2e1c12"/>` +
      `<circle cx="-2.2" cy="25.6" r=".4" fill="#fff"/><circle cx="3" cy="25.6" r=".4" fill="#fff"/>` +
      `<circle cx="0" cy="31.6" r="2.6" fill="#FF5F5F" stroke="#5b3a29" stroke-width="1.2"/><circle cx="-.8" cy="30.8" r=".8" fill="#fff" opacity=".9"/></g>`;
    const stockings = stocking(64, santa) + stocking(128, reindeer);
    const xmasTree = `<g transform="translate(262 392)">
        <ellipse cx="0" cy="1" rx="52" ry="6" fill="#5b3a29" opacity=".15"/>
        <rect x="-5" y="-30" width="10" height="14" fill="#B07A50" ${W}/>
        <path d="M-13 0 L13 0 L16 -18 L-16 -18 Z" fill="#E8637A" ${W}/><path d="M-15 -10 H15" stroke="#fff" stroke-width="2.5" opacity=".7"/>
        <path d="M0 -80 L46 -28 Q23 -21 0 -25 Q-23 -21 -46 -28 Z" fill="#4E9A55" ${W}/>
        <path d="M0 -102 L37 -58 Q18 -51 0 -55 Q-18 -51 -37 -58 Z" fill="#4E9A55" ${W}/>
        <path d="M0 -122 L27 -86 Q13 -80 0 -83 Q-13 -80 -27 -86 Z" fill="#4E9A55" ${W}/>
        <path d="M-8 -72 L-34 -34 M-6 -95 L-27 -63 M-4 -114 L-18 -90" stroke="#6FBF73" stroke-width="4" stroke-linecap="round" opacity=".8"/>
        <path d="M-34 -38 Q0 -26 32 -44 M-26 -64 Q2 -56 26 -70" fill="none" stroke="#F6C945" stroke-width="2.5" stroke-linecap="round"/>
        ${[[-22, -36, '#E8637A'], [10, -33, '#85B7EB'], [30, -42, '#F6C945'], [-14, -60, '#F6C945'], [14, -62, '#E8637A'], [-4, -84, '#85B7EB'], [12, -90, '#F4A6B4']].map(([x, y, col]) => `<circle cx="${x}" cy="${y}" r="5" fill="${col}" ${sw(W, 2)}/><circle cx="${x - 1.6}" cy="${y - 1.6}" r="1.4" fill="#fff" opacity=".8"/>`).join('')}
        <circle cy="-124" r="16" fill="#FFE9A8" opacity=".5" class="xl"/><path d="${STAR}" transform="translate(0 -124)" fill="#FFE27A" ${sw(W, 2)}/>
        <g transform="translate(-46 -22)"><rect x="0" y="0" width="26" height="22" rx="3" fill="#85B7EB" ${sw(W, 2)}/><path d="M13 0 V22 M0 9 H26" stroke="#F4A6B4" stroke-width="4"/><path d="M13 0 q-9 -9 -11 -2 q2 4 11 2 q9 -9 11 -2 q-2 4 -11 2" fill="#F4A6B4" ${sw(W, 1.6)}/></g>
        <g transform="translate(14 -15)"><rect x="0" y="0" width="24" height="15" rx="3" fill="#E24B4A" ${sw(W, 2)}/><path d="M12 0 V15" stroke="#F6C945" stroke-width="4"/><path d="M12 0 q-7 -7 -9 -1 q2 3 9 1 q7 -7 9 -1 q-2 3 -9 1" fill="#F6C945" ${sw(W, 1.6)}/></g>
      </g>`;

    // ---- our keepsakes ----
    // dancesport trophies on the windowsill: a gold cup with a medal, a dancing couple on a column, a silver cup
    const thin = (w) => `stroke="#5b3a29" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const cup = (x, k, gold) => {
      const [c, hi, lo] = gold ? ['#F6C945', '#FFF1B8', '#E0A92E'] : ['#D5DBE8', '#FFFFFF', '#A9B2C6'];
      return `<g transform="translate(${x} 232) scale(${k})"><rect x="-8" y="-6" width="16" height="6" rx="1.5" fill="#B07A50" ${thin(1.6)}/>` +
        `<path d="M-2.5 -6 L-1.5 -12 H1.5 L2.5 -6 Z M-5 -6 H5" fill="${c}" ${thin(1.6)}/>` +
        `<path d="M-9 -16 Q-15 -26 -8 -27 M9 -16 Q15 -26 8 -27" fill="none" ${thin(1.8)}/><path d="M-9 -16 Q-15 -26 -8 -27 M9 -16 Q15 -26 8 -27" fill="none" stroke="${c}" stroke-width=".9" stroke-linecap="round"/>` +
        `<path d="M-9 -29 H9 Q9 -13 0 -12 Q-9 -13 -9 -29 Z" fill="${c}" ${thin(1.6)}/><ellipse cx="0" cy="-29" rx="9" ry="2" fill="${lo}" ${thin(1.4)}/>` +
        `<path d="M-5.5 -25 Q-5.5 -17 -2 -15" fill="none" stroke="${hi}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    };
    // a medal on a ribbon, leaning on the gold cup
    const medal = `<g transform="translate(86 232)"><path d="M-3 -16 L-1 -6 M3 -16 L1 -6" stroke="#4F86C6" stroke-width="2.4" stroke-linecap="round"/><path d="M0 -16 L0 -6" stroke="#E8637A" stroke-width="1.6"/>` +
      `<circle cx="0" cy="-4" r="3.6" fill="#F6C945" ${thin(1.3)}/><path d="M-1 -5 l1 -1 l1 1" fill="none" stroke="#FFF1B8" stroke-width=".9"/></g>`;
    // the tallest one: a wooden base, a gold column and a ballroom couple on top (he holds her, her skirt flies out)
    const dancers = `<g transform="translate(98 232)"><rect x="-8" y="-7" width="16" height="7" rx="1.5" fill="#B07A50" ${thin(1.6)}/><rect x="-5" y="-11" width="10" height="4" rx="1" fill="#8E5A36" ${thin(1.4)}/>` +
      `<rect x="-3" y="-27" width="6" height="16" rx="1" fill="#F6C945" ${thin(1.5)}/><path d="M-1.2 -25 V-13" stroke="#FFF1B8" stroke-width="1.1" stroke-linecap="round"/><rect x="-5.5" y="-29" width="11" height="2.6" rx="1" fill="#E0A92E" ${thin(1.3)}/>` +
      `<g fill="#F6C945" ${thin(1.2)}><circle cx="-3.2" cy="-42" r="1.9"/><path d="M-4.6 -39.6 L-1.8 -39.6 L-1.6 -34 L-1 -29 L-2.6 -29 L-3.2 -33.6 L-3.8 -29 L-5.4 -29 L-4.8 -34 Z"/>` +
      `<circle cx="3" cy="-43" r="1.8"/><path d="M1.8 -40.8 L3.8 -40.8 L4.4 -36 Q8 -32 10 -29.6 Q4 -30.4 -0.6 -29.6 Q1 -33 1.8 -36 Z"/>` +
      `<path d="M-1.8 -38.6 L2 -38.4 M3.8 -40 L6.6 -44.6 M-4.6 -38.8 L-6.6 -43.6" fill="none"/></g></g>`;
    const trophies = `<g opacity=".14" fill="#5b3a29"><ellipse cx="80" cy="232" rx="10" ry="1.6"/><ellipse cx="99" cy="232" rx="10" ry="1.6"/><ellipse cx="113" cy="232" rx="7" ry="1.4"/></g>` +
      cup(79, 0.92, true) + medal + dancers + cup(113, 0.7, false) +
      `<path d="M71 197 l1 2.4 l2.4 1 l-2.4 1 l-1 2.4 l-1 -2.4 l-2.4 -1 l2.4 -1 Z" fill="#FFF6C2" class="tw"/>`;

    // the Puli string puppet: a cross of wood on a nail, two long strings, and a black corded Puli made of strings
    const fringe = (x0, x1, y, h) => { let d = ''; for (let x = x1; x > x0 + 0.1; x -= 3) d += ` Q${x - 1.5} ${y + h} ${x - 3} ${y}`; return d; };
    const puppet = `<g transform="translate(222 186)">
        <path d="M0 0 L-7 9 M0 0 L7 9" stroke="#5b3a29" stroke-width="1.2" fill="none"/><circle r="2.4" fill="#C9CFE3" ${thin(1.4)}/>
        <path d="M-15 10 H15" stroke="#5b3a29" stroke-width="6" stroke-linecap="round"/><path d="M-15 10 H15" stroke="#D9A06B" stroke-width="3" stroke-linecap="round"/>
        <path d="M0 3 V17" stroke="#5b3a29" stroke-width="6" stroke-linecap="round"/><path d="M0 3 V17" stroke="#D9A06B" stroke-width="3" stroke-linecap="round"/>
        <path d="M-13 10 Q-16 28 -15 44 M13 10 Q13 30 11 48" fill="none" stroke="#8a6f5c" stroke-width="1.1"/>
        <ellipse cx="0" cy="84" rx="26" ry="3" fill="#7a4a2c" opacity=".12"/>
        <g transform="rotate(-3 0 64)">
          <path d="M17 52 q10 -9 13 -2 q2 6 -5 6" fill="none" stroke="#5b3a29" stroke-width="6" stroke-linecap="round"/><path d="M17 52 q10 -9 13 -2 q2 6 -5 6" fill="none" stroke="#2E2622" stroke-width="3.4" stroke-linecap="round"/>
          ${[[-1, 70, 11], [7, 71, 10], [15, 70, 11], [21, 69, 10]].map(([x, y, h]) => `<path d="M${x - 3} ${y - 6} H${x + 3} V${y + h - 6}${fringe(x - 3, x + 3, y + h - 6, 3)} Z" fill="#2E2622" ${thin(1.4)}/>`).join('')}
          <path d="M-10 52 Q0 45 14 48 Q26 51 25 64 L25 68${fringe(-10, 25, 68, 6)} Z" fill="#2E2622" ${thin(1.8)}/>
          <path d="M-28 54 Q-28 43 -17 42 Q-6 42 -5 53 L-5 63${fringe(-28, -5, 63, 6)} Z" fill="#2E2622" ${thin(1.8)}/>
          <path d="M-4 52 q2 8 0 15 M2 50 q2 9 0 18 M8 49 q2 9 0 19 M14 49 q2 9 0 19 M20 51 q2 9 0 17 M-24 47 q1 8 -1 15 M-18 45 q1 9 -1 18 M-12 45 q1 9 -1 18" fill="none" stroke="#54463f" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M-25 46 Q-18 41.5 -9 45 M-2 48.5 Q8 45.5 17 48.5" fill="none" stroke="#8a7a70" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-29.5 57 q-2.2 0 -2.2 -2 q0 -2.2 2.4 -2" fill="#1d1613" ${thin(1.2)}/>
          <path d="M-27 60 q1.2 3.6 3.4 1.4" fill="#F28CB1" stroke="#5b3a29" stroke-width="1"/>
        </g>
        <circle cx="-15" cy="44" r="1.3" fill="#8a6f5c"/><circle cx="11" cy="48" r="1.3" fill="#8a6f5c"/>
      </g>`;

    // the grey wingback armchair, with the yellow bear pillow on the seat
    const bear = `<g transform="translate(0 -60)">
        <circle cx="-13" cy="-15" r="6.5" fill="#A0703F" ${thin(2)}/><circle cx="13" cy="-15" r="6.5" fill="#A0703F" ${thin(2)}/>
        <circle cx="-13" cy="-15" r="3" fill="#D9A877"/><circle cx="13" cy="-15" r="3" fill="#D9A877"/>
        <path d="M-12 -17 Q0 -18.5 12 -17 Q20 -16 20.5 -8 Q21.5 0 20.5 8 Q20 16 12 17 Q0 18.5 -12 17 Q-20 16 -20.5 8 Q-21.5 0 -20.5 -8 Q-20 -16 -12 -17 Z" fill="#FFD45C" ${thin(2.2)}/>
        <path d="M-15 -11 Q-4 -9 6 -10.5" fill="none" stroke="#FFF1B8" stroke-width="2" stroke-linecap="round" opacity=".9"/>
        <ellipse cx="0" cy="4" rx="7" ry="5" fill="#FFF1B8" ${thin(1.4)}/>
        <circle cx="-6.5" cy="-2" r="1.6" fill="#3a2418"/><circle cx="6.5" cy="-2" r="1.6" fill="#3a2418"/><circle cx="-6" cy="-2.6" r=".5" fill="#fff"/><circle cx="7" cy="-2.6" r=".5" fill="#fff"/>
        <path d="M-1.8 2 h3.6 l-1.8 2 Z" fill="#7a4a2c" stroke="#5b3a29" stroke-width="1" stroke-linejoin="round"/><path d="M-2.4 5.8 q1.2 1.4 2.4 0 q1.2 1.4 2.4 0" fill="none" stroke="#5b3a29" stroke-width="1" stroke-linecap="round"/>
        <ellipse cx="-12" cy="2" rx="2.4" ry="1.4" fill="#F4A6B4" opacity=".9"/><ellipse cx="12" cy="2" rx="2.4" ry="1.4" fill="#F4A6B4" opacity=".9"/>
        <g fill="#F6C945" stroke="#5b3a29" stroke-width="1.3"><ellipse cx="-11" cy="11" rx="4.4" ry="3.4" transform="rotate(-20 -11 11)"/><ellipse cx="11" cy="11" rx="4.4" ry="3.4" transform="rotate(20 11 11)"/></g>
        <path d="M-12.6 10 v2 M-10.2 9.6 v2 M10.2 9.6 v2 M12.6 10 v2" stroke="#C99A2E" stroke-width=".9" stroke-linecap="round"/>
      </g>`;
    const chair = (x, y) => `<g transform="translate(${x} ${y}) scale(.92)">
        <ellipse cx="2" cy="1" rx="48" ry="6" fill="#5b3a29" opacity=".15"/>
        <path d="M-30 -10 L-31 0 M30 -10 L31 0" stroke="#5b3a29" stroke-width="6" stroke-linecap="round"/><path d="M-30 -10 L-31 0 M30 -10 L31 0" stroke="#8E5A36" stroke-width="3" stroke-linecap="round"/>
        <path d="M-30 -40 L-32 -86 Q-30 -98 0 -99 Q30 -98 32 -86 L30 -40 Z" fill="#A9AEB8" ${W}/>
        <path d="M-31 -84 Q-46 -82 -46 -66 Q-44 -52 -34 -46 L-31 -48 Z" fill="#B9BEC7" ${W}/><path d="M31 -84 Q46 -82 46 -66 Q44 -52 34 -46 L31 -48 Z" fill="#9CA1AC" ${W}/>
        <path d="M-24 -88 Q0 -95 24 -88" fill="none" stroke="#C9CDD5" stroke-width="3" stroke-linecap="round"/>
        <g fill="#8C919C">${[[-14, -80], [0, -82], [14, -80], [-7, -70], [7, -70]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.6"/>`).join('')}</g>
        <path d="M-32 -42 Q0 -48 32 -42 L33 -30 Q0 -34 -33 -30 Z" fill="#B9BEC7" ${W}/>
        ${bear}
        <path d="M-44 -50 Q-44 -58 -36 -58 Q-28 -58 -28 -50 L-28 -14 H-44 Z" fill="#B9BEC7" ${W}/><path d="M44 -50 Q44 -58 36 -58 Q28 -58 28 -50 L28 -14 H44 Z" fill="#9CA1AC" ${W}/>
        <circle cx="-36" cy="-50" r="4.5" fill="none" stroke="#8C919C" stroke-width="2"/><circle cx="36" cy="-50" r="4.5" fill="none" stroke="#83888F" stroke-width="2"/>
        <path d="M-40 -55 Q-36 -57 -32 -55" fill="none" stroke="#D7DAE0" stroke-width="2" stroke-linecap="round"/>
        <path d="M-44 -30 H44 V-12 Q0 -8 -44 -12 Z" fill="#A9AEB8" ${W}/><path d="M-40 -24 H40" stroke="#C9CDD5" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      </g>`;

    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" class="bg-svg">
      <defs>
        <clipPath id="winClip"><rect x="40" y="114" width="120" height="120" rx="12"/></clipPath>
        <pattern id="wp" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3" fill="#FFDDBD"/><path d="M24 20 l1.6 3.4 l3.4 1.6 l-3.4 1.6 l-1.6 3.4 l-1.6 -3.4 l-3.4 -1.6 l3.4 -1.6 Z" fill="#FFE3C7"/></pattern>
        <radialGradient id="glow"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
        <radialGradient id="vig" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#7a4a2c" stop-opacity="0"/><stop offset="1" stop-color="#7a4a2c" stop-opacity=".22"/></radialGradient>
        <linearGradient id="fshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a2c" stop-opacity=".28"/><stop offset="1" stop-color="#7a4a2c" stop-opacity="0"/></linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${beam}" stop-opacity=".55"/><stop offset="1" stop-color="${beam}" stop-opacity="0"/></linearGradient>
      </defs>

      <!-- wall -->
      <rect width="400" height="500" fill="#FFEBD6"/><rect width="400" height="300" fill="url(#wp)"/>
      <path d="M0 18 Q100 46 200 18 Q300 46 400 18" fill="none" stroke="${xmas ? '#2F5A3A' : '#C98B5E'}" stroke-width="2.5"/>${xmas ? bulbs([14, 44, 74, 104, 134, 164, 194, 224, 254, 284, 314, 344, 374], (x) => { const t = (x % 200) / 200; return 18 + 56 * t * (1 - t); }) : bunting}

      <!-- wainscoting -->
      <rect y="300" width="400" height="86" fill="#FFDCC0"/>
      <rect y="303" width="400" height="8" fill="url(#fshade)" opacity=".7"/>
      ${[0, 1, 2, 3, 4].map((i) => { const x = 12 + i * 78; return `<rect x="${x}" y="314" width="64" height="58" rx="6" fill="#FFD3B3"/><path d="M${x + 2} 370 V322 Q${x + 2} 316 ${x + 8} 316 H${x + 62}" fill="none" stroke="#EDB48D" stroke-width="3" stroke-linecap="round"/><path d="M${x + 62} 318 V364 Q${x + 62} 370 ${x + 56} 370 H${x + 4}" fill="none" stroke="#FFE9D6" stroke-width="3" stroke-linecap="round"/>`; }).join('')}
      <rect x="-4" y="294" width="408" height="9" rx="3" fill="#F6C9A6" ${W}/>

      <!-- window -->
      <rect x="18" y="98" width="164" height="8" rx="4" fill="#C98B5E" ${W}/><circle cx="18" cy="102" r="7" fill="#C98B5E" ${W}/><circle cx="182" cy="102" r="7" fill="#C98B5E" ${W}/>
      <rect x="40" y="114" width="120" height="120" rx="12" fill="${sky}"/>${skyArt}${xmas ? winterWindow : ''}
      <rect x="40" y="114" width="120" height="120" rx="12" fill="none" stroke="#5b3a29" stroke-width="5"/>
      <path d="M100 114 V234 M40 174 H160" stroke="#5b3a29" stroke-width="4"/>
      <path d="M26 106 Q58 108 62 150 Q50 168 44 196 Q36 228 26 246 Q18 200 22 150 Z" fill="#F4A6B4" ${W}/>
      <path d="M174 106 Q142 108 138 150 Q150 168 156 196 Q164 228 174 246 Q182 200 178 150 Z" fill="#F4A6B4" ${W}/>
      <rect x="36" y="186" width="14" height="8" rx="4" fill="#E8637A" ${W}/><rect x="150" y="186" width="14" height="8" rx="4" fill="#E8637A" ${W}/>
      <rect x="30" y="232" width="140" height="11" rx="4" fill="#C98B5E" ${W}/>
      <g transform="translate(130 204)"><path d="M-10 28 L10 28 L8 12 L-8 12 Z" fill="#D9784E" ${W}/><rect x="-5" y="-6" width="10" height="20" rx="5" fill="#7BBF6A" ${W}/><path d="M-5 4 h-5 v-8" fill="none" stroke="#5b3a29" stroke-width="2.5" stroke-linecap="round"/><path d="M5 0 h5 v-7" fill="none" stroke="#5b3a29" stroke-width="2.5" stroke-linecap="round"/><circle cx="0" cy="-8" r="3" fill="#F4A6B4"/></g>
      <g transform="translate(58 214)"><rect x="-9" y="0" width="18" height="18" rx="3" fill="#85B7EB" ${W}/><circle cx="0" cy="-6" r="8" fill="#FFE27A" ${W}/><circle cx="0" cy="-6" r="3" fill="#E8637A"/></g>
      ${trophies}

      <rect x="30" y="243" width="140" height="6" rx="3" fill="#7a4a2c" opacity=".12"/>
      <!-- polaroid + shelf + picture (with soft shadows on the wall) -->
      <g fill="#7a4a2c" opacity=".12"><rect x="185" y="114" width="68" height="64" rx="3" transform="rotate(-5 215 142)"/><rect x="270" y="201" width="86" height="68" rx="6"/><rect x="254" y="166" width="116" height="7" rx="3"/></g>
${photoFrames()}${xmas ? holly(268, 198) : ''}
      <g transform="translate(252 112)"><rect x="0" y="44" width="116" height="10" rx="4" fill="#C98B5E" ${W}/><path d="M14 54 l6 12 M102 54 l-6 12" stroke="#5b3a29" stroke-width="3" stroke-linecap="round"/>
        <path d="M10 44 L14 22 L34 22 L38 44 Z" fill="#E8637A" ${W}/><path d="M24 22 Q12 4 18 -4 Q26 6 24 22 Q28 0 40 0 Q36 16 24 22" fill="#6FBF73" ${W}/>
        <circle cx="66" cy="27" r="16" fill="#FFF6E9" ${W}/><path d="M66 17 V27 L73 31" fill="none" stroke="#5b3a29" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="88" y="20" width="8" height="24" rx="2" fill="#85B7EB" ${W}/><rect x="96" y="24" width="8" height="20" rx="2" fill="#FFE27A" ${W}/><rect x="104" y="18" width="7" height="26" rx="2" fill="#AFA9EC" ${W} transform="rotate(8 108 44)"/></g>
      ${puppet}

      <!-- floor -->
      ${planks}
      <rect y="392" width="400" height="22" fill="url(#fshade)"/>
      <rect x="-4" y="380" width="408" height="12" rx="3" fill="#FFF6E9" ${W}/>
      <rect x="-4" y="386" width="408" height="2.5" fill="#EBD3B8"/>
      <polygon points="44,236 156,236 246,414 150,414" fill="url(#beam)"/>${xmas ? stockings : ''}

      <!-- floor lamp -->
      ${lampOn ? '<circle cx="356" cy="196" r="78" fill="url(#glow)"/><ellipse cx="350" cy="404" rx="70" ry="18" fill="url(#glow)" opacity=".8"/>' : ''}
      <ellipse cx="360" cy="392" rx="24" ry="5" fill="#5b3a29" opacity=".14"/>
      <path d="M356 212 V388" stroke="#5b3a29" stroke-width="4"/><ellipse cx="356" cy="390" rx="18" ry="5" fill="#C98B5E" ${W}/>
      <path d="M330 216 L382 216 L370 174 L342 174 Z" fill="${lampOn ? '#FFF0B8' : '#FFE7A0'}" ${W}/><path d="M334 206 H378" stroke="#F6C945" stroke-width="3"/>

      <!-- rug -->
      <ellipse cx="203" cy="462" rx="166" ry="34" fill="#7a4a2c" opacity=".14"/>
      <ellipse cx="200" cy="456" rx="164" ry="34" fill="#BFE8D6" ${W}/>
      <ellipse cx="200" cy="456" rx="136" ry="25" fill="#A8DEC6"/>
      <ellipse cx="200" cy="456" rx="108" ry="17" fill="#BFE8D6"/>
      <ellipse cx="200" cy="456" rx="80" ry="10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" opacity=".8"/>
      ${patch}

      <!-- dog bed with a toy bone, and the name sign above it -->
      ${sign}
      <ellipse cx="58" cy="444" rx="52" ry="10" fill="#5b3a29" opacity=".14"/>
      <g transform="translate(6 404)"><ellipse cx="48" cy="34" rx="50" ry="21" fill="#85B7EB" ${W}/><ellipse cx="48" cy="29" rx="38" ry="12" fill="#E6F1FB"/>
        <path d="M34 28 q-6 -4 -2 -7 q3 -2 5 2 h14 q2 -4 5 -2 q4 3 -2 7 q6 4 2 7 q-3 2 -5 -2 h-14 q-2 4 -5 2 q-4 -3 2 -7 Z" fill="#fff" ${sw(W, 2)}/>
        <path d="M2 34 Q48 62 94 34" fill="none" stroke="#5b3a29" stroke-width="2.5" opacity=".35"/></g>

      ${xmas ? xmasTree : ''}
      <!-- toy basket -->
      <g transform="translate(98 364) scale(.9)"><circle cx="14" cy="6" r="11" fill="#D7E86A" ${W}/><path d="M5 0 Q14 6 5 13 M23 0 Q14 6 23 13" fill="none" stroke="#fff" stroke-width="2"/>
        <path d="M30 6 q6 -14 14 -6" fill="none" stroke="#E8637A" stroke-width="5" stroke-linecap="round"/>
        <path d="M0 10 L50 10 L45 38 L5 38 Z" fill="#D9A06B" ${W}/><path d="M4 20 H46 M6 29 H44" stroke="#B07A50" stroke-width="2.5"/><path d="M15 10 V38 M25 10 V38 M35 10 V38" stroke="#B07A50" stroke-width="2"/></g>

      <!-- the reading corner: armchair under the lamp -->
      ${chair(322, 404)}

      <!-- bowls -->
      <ellipse cx="342" cy="451" rx="24" ry="4" fill="#5b3a29" opacity=".14"/><ellipse cx="372" cy="465" rx="20" ry="3.5" fill="#5b3a29" opacity=".14"/>
      <g transform="translate(318 428)"><path d="M0 0 L44 0 L38 22 L6 22 Z" fill="#E8637A" ${W}/><ellipse cx="22" cy="0" rx="22" ry="5" fill="#C98B5E" ${W}/><path d="M12 12 h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
      <g transform="translate(352 446)"><path d="M0 0 L36 0 L31 18 L5 18 Z" fill="#85B7EB" ${W}/><ellipse cx="18" cy="0" rx="18" ry="4.5" fill="#CFEFFF" ${W}/></g>
      <rect width="400" height="500" fill="url(#vig)"/>${tint}
    </svg>`;
  }

  function garden(hour, opt = {}) {
    const xmas = !!opt.xmas;
    const sky = skyColor(hour);
    const night = sky === '#2B2F5C';
    const golden = (hour >= 6 && hour < 8) || (hour >= 18 && hour < 20);
    const c = (day, nite) => (night ? nite : day);
    // snowy colour in December, the usual one otherwise
    const g = (day, nite, snowDay, snowNite) => (xmas ? c(snowDay, snowNite) : c(day, nite));
    const SNOW = c('#fff', '#C9D4F2');
    const W = 'stroke="#5b3a29" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

    const skyArt = night
      ? `${[[30, 60, 1.6], [90, 40, 1.2], [150, 80, 1.8], [210, 50, 1.3], [260, 100, 1.5], [370, 60, 1.6], [60, 140, 1.3], [180, 160, 1.6], [380, 180, 1.2], [120, 220, 1.4]].map(([x, y, r]) => `<circle class="tw" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
         <circle cx="316" cy="120" r="22" fill="#FFF3C4"/><circle cx="306" cy="113" r="20" fill="${sky}"/>`
      : `${golden ? '<rect y="230" width="400" height="110" fill="#FFC9A3" opacity=".55"/><circle cx="316" cy="250" r="26" fill="#FF9F6B"/>' : '<circle cx="316" cy="116" r="28" fill="#FFE27A"/><circle cx="316" cy="116" r="38" fill="#FFE27A" opacity=".3"/>'}
         <g class="drift"><ellipse cx="90" cy="112" rx="34" ry="12" fill="#fff"/><ellipse cx="104" cy="102" rx="18" ry="12" fill="#fff"/></g>
         <g class="drift d2"><ellipse cx="226" cy="166" rx="26" ry="9" fill="#fff"/><ellipse cx="236" cy="159" rx="13" ry="9" fill="#fff"/></g>
         ${xmas ? '' : '<path d="M150 86 q6 -6 12 0 q6 -6 12 0 M184 104 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#5b3a29" stroke-width="2" stroke-linecap="round"/>'}`;

    const fence = [...Array(13)].map((_, i) => { const x = i * 34 - 6; return `<path d="M${x} 388 V346 L${x + 10} 334 L${x + 20} 346 V388 Z" fill="${c('#FFF6E9', '#C9CFE3')}" ${W}/>` +
      (xmas ? `<path d="M${x - 1} 345 L${x + 10} 332 L${x + 21} 345 Q${x + 10} 341 ${x - 1} 345 Z" fill="${SNOW}" ${sw(W, 2)}/>` : ''); }).join('');

    const tulip = (x, y, col) => `<path d="M${x} ${y} V${y - 18}" stroke="#4E9A55" stroke-width="3"/><path d="M${x} ${y - 6} q-8 -2 -9 -10" fill="none" stroke="#4E9A55" stroke-width="3" stroke-linecap="round"/><path d="M${x - 7} ${y - 26} L${x - 7} ${y - 16} Q${x} ${y - 11} ${x + 7} ${y - 16} L${x + 7} ${y - 26} L${x + 3.5} ${y - 21} L${x} ${y - 27} L${x - 3.5} ${y - 21} Z" fill="${col}" ${sw(W, 2)}/>`;
    const daisy = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V14" stroke="#4E9A55" stroke-width="3"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-7" rx="3.5" ry="6" fill="#fff" stroke="#5b3a29" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="#F6C945" stroke="#5b3a29" stroke-width="1.5"/></g>`;
    const tuft = (x, y) => `<path d="M${x} ${y} l3 -9 l3 9 l3 -7 l2 7" fill="none" stroke="${c('#7FBF6A', '#3f7a4d')}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const butterfly = (x, y, col, cls) => `<g class="flutter ${cls}" transform="translate(${x} ${y})"><g class="wings"><ellipse cx="-6" cy="-3" rx="6" ry="8" fill="${col}" stroke="#5b3a29" stroke-width="1.5"/><ellipse cx="6" cy="-3" rx="6" ry="8" fill="${col}" stroke="#5b3a29" stroke-width="1.5"/><ellipse cx="-5" cy="6" rx="4" ry="5" fill="${col}" stroke="#5b3a29" stroke-width="1.5"/><ellipse cx="5" cy="6" rx="4" ry="5" fill="${col}" stroke="#5b3a29" stroke-width="1.5"/></g><path d="M0 -8 V10" stroke="#5b3a29" stroke-width="2.5" stroke-linecap="round"/></g>`;

    const snowman = `<g transform="translate(338 0)">
        <ellipse cx="0" cy="462" rx="26" ry="6" fill="#5b3a29" opacity=".12"/>
        <path d="M-14 412 L-32 396 M-26 401 L-32 404 M14 412 L32 394 M26 400 L30 392" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="0" cy="441" r="21" fill="${SNOW}" ${W}/><circle cx="0" cy="412" r="15" fill="${SNOW}" ${W}/><circle cx="0" cy="387" r="11.5" fill="${SNOW}" ${W}/>
        <circle cx="0" cy="410" r="2" fill="#5b3a29"/><circle cx="0" cy="419" r="2" fill="#5b3a29"/><circle cx="0" cy="436" r="2.2" fill="#5b3a29"/>
        <circle cx="-4" cy="384" r="1.8" fill="#2e1c12"/><circle cx="4" cy="384" r="1.8" fill="#2e1c12"/><path d="M0 388 L-11 391 L0 391.5 Z" fill="#F0A45B" ${sw(W, 1.5)}/>
        <path d="M-4 393 q4 2.5 8 0" fill="none" stroke="#5b3a29" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="-7" cy="389" rx="2.5" ry="1.5" fill="#F7A8A0" opacity=".8"/><ellipse cx="7" cy="389" rx="2.5" ry="1.5" fill="#F7A8A0" opacity=".8"/>
        <path d="M-12 398 Q0 403 12 398 L12 403 Q0 408 -12 403 Z" fill="#E24B4A" ${sw(W, 2)}/><path d="M5 403 L9 418 L3 419 L1 404 Z" fill="#E24B4A" ${sw(W, 2)}/>
        <path d="M-11 377 Q0 372 11 377 L10 380 Q0 376 -10 380 Z" fill="#5b3a29"/><rect x="-7" y="363" width="14" height="15" rx="2" fill="#5b3a29"/><rect x="-7" y="371" width="14" height="3" fill="#E24B4A"/>${holly(5, 371, 0.45)}
      </g>`;

    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" class="bg-svg">
      <rect width="400" height="500" fill="${sky}"/>${skyArt}

      <!-- far hills with a distant tree line, softened by haze -->
      <defs><linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c('#fff', '#2B2F5C')}" stop-opacity="0"/><stop offset="1" stop-color="${c('#fff', '#2B2F5C')}" stop-opacity=".45"/></linearGradient>
      <linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g('#3d6650', '#1e2f2a', '#7d8db8', '#2B2F5C')}" stop-opacity="0"/><stop offset="1" stop-color="${g('#3d6650', '#1e2f2a', '#7d8db8', '#2B2F5C')}" stop-opacity=".16"/></linearGradient></defs>
      <path d="M0 262 Q60 238 130 252 Q200 228 270 248 Q340 230 400 244 V340 H0 Z" fill="${g('#CFE9C3', '#30524a', '#EAF1F9', '#5B6896')}"/>
      ${[[8, 254], [22, 250], [36, 248], [52, 247], [150, 247], [166, 243], [182, 240], [196, 238], [212, 239], [228, 242], [300, 240], [318, 238], [334, 237], [350, 238]].map(([x, y], i) => xmas
        ? `<path d="M${x} ${y - 12 - (i % 3) * 2} L${x + 7} ${y + 4} H${x - 7} Z" fill="${c('#B8C8DA', '#4c5886')}"/>`
        : `<circle cx="${x}" cy="${y - (i % 3) * 2}" r="${8 + (i % 3) * 1.5}" fill="${c('#A9D49E', '#2a473f')}"/>`).join('')}
      <rect y="200" width="400" height="80" fill="url(#haze)"/>

      <!-- hills -->
      <path d="M0 300 Q70 252 150 290 Q230 240 310 284 Q360 262 400 278 V420 H0 Z" fill="${g('#BCE5AB', '#3d6650', '#E3EEF8', '#6E7DAA')}"/>
      ${[[60, 276], [96, 284], [250, 268], [372, 272]].map(([x, y]) => xmas
        ? `<path d="M${x} ${y + 12} V${y + 4}" stroke="${c('#8a6a4a', '#2f3f39')}" stroke-width="2"/><path d="M${x} ${y - 14} L${x + 8} ${y + 5} H${x - 8} Z" fill="${c('#4E9A55', '#2f5a45')}"/><path d="M${x} ${y - 14} L${x + 4} ${y - 5} Q${x} ${y - 7} ${x - 4} ${y - 5} Z" fill="${SNOW}"/>`
        : `<path d="M${x} ${y + 12} V${y}" stroke="${c('#8a6a4a', '#2f3f39')}" stroke-width="2"/><circle cx="${x}" cy="${y - 4}" r="7" fill="${c('#86C98A', '#335a45')}"/>`).join('')}
      <path d="M0 340 Q120 304 240 334 Q330 312 400 328 V500 H0 Z" fill="${g('#9BD48A', '#4b7a5a', '#EEF5FB', '#8190BC')}"/>

      <!-- fence -->
      <rect x="-4" y="352" width="408" height="8" rx="3" fill="${c('#FFF6E9', '#C9CFE3')}" ${W}/>
      <rect x="-4" y="372" width="408" height="8" rx="3" fill="${c('#FFF6E9', '#C9CFE3')}" ${W}/>
      ${fence}
      ${xmas
        ? `<path d="M-4 352 Q100 346 200 351 Q300 345 404 352 Q300 349 200 354 Q100 349 -4 355 Z" fill="${SNOW}" ${sw(W, 2)}/>` + bulbs([24, 58, 92, 126, 160, 194, 228, 262, 296, 330, 364], () => 360)
        : [[150, '#E8637A'], [176, '#F6C945'], [254, '#AFA9EC'], [280, '#E8637A'], [112, '#F4A6B4'], [204, '#85B7EB'], [304, '#F6C945']].map(([x, col]) => tulip(x, 392, col)).join('') +
          [128, 192, 226, 268, 322].map((x, i) => daisy(x, 396 - (i % 2) * 3, 0.55)).join('')}

      <!-- lawn -->
      <path d="M0 386 Q100 378 200 386 Q300 394 400 384 V500 H0 Z" fill="${g('#B6E3A0', '#5e9468', '#F7FBFF', '#A3AFD4')}"/>
      <path d="M0 386 Q100 378 200 386 Q300 394 400 384" fill="none" stroke="#5b3a29" stroke-width="3"/>
      <path d="M-10 430 Q200 410 410 432 L410 452 Q200 432 -10 452 Z" fill="${g('#C3E9AE', '#66a070', '#E4EEF8', '#8F9CC6')}" opacity=".8"/>
      <path d="M-10 476 Q200 456 410 478 L410 494 Q200 476 -10 496 Z" fill="${g('#C3E9AE', '#66a070', '#E4EEF8', '#8F9CC6')}" opacity=".8"/>

      <!-- a path winding to the doghouse, with stepping stones -->
      <path d="M182 502 Q168 474 122 460 Q86 450 60 434 L86 431 Q112 442 150 450 Q222 464 282 502 Z" fill="${g('#F1DDB5', '#8f8a7c', '#DCE6F1', '#7783AE')}" stroke="${g('#D9B98A', '#6f6a5e', '#B9C7DA', '#5E6A96')}" stroke-width="2.5" stroke-linejoin="round"/>
      <rect y="420" width="400" height="80" fill="url(#near)"/>
      ${[[196, 484, 17], [160, 462, 15], [128, 444, 13], [100, 428, 11]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.5}" fill="${g('#EDE5D6', '#a9aab8', '#D6DFEA', '#7F8BB4')}" ${sw(W, 2)}/>`).join('')}
      ${xmas ? [[232, 492, -18], [214, 476, -28], [244, 470, -22], [222, 456, -34], [196, 446, -40], [206, 432, -46]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.7)" fill="${c('#B9C7DA', '#6C79A3')}"><ellipse cx="0" cy="3" rx="5" ry="4"/><circle cx="-5" cy="-4" r="2.2"/><circle cx="-1.6" cy="-7" r="2.2"/><circle cx="2.2" cy="-7" r="2.2"/><circle cx="5.4" cy="-3.6" r="2.2"/></g>`).join('') : ''}

      <!-- doghouse -->
      <ellipse cx="74" cy="432" rx="60" ry="7" fill="#5b3a29" opacity=".14"/>
      <g transform="translate(22 330)">
        <rect x="6" y="38" width="88" height="62" rx="4" fill="${c('#F4A6B4', '#b67c8b')}" ${W}/>
        <path d="M18 50 H82 M18 64 H82 M18 78 H82" stroke="${c('#E58A9C', '#9c6676')}" stroke-width="2"/>
        <path d="M-4 44 L50 0 L104 44 L94 48 L50 12 L6 48 Z" fill="${c('#C0614A', '#8a4637')}" ${W}/>
        <path d="M34 100 V72 A16 16 0 0 1 66 72 V100 Z" fill="#5b3a29"/>
        ${xmas ? `<path d="M-6 44 L50 -3 L106 44 Q100 50 92 44 Q84 52 76 34 L50 13 L24 34 Q16 52 8 44 Q0 50 -6 44 Z" fill="${SNOW}" ${sw(W, 2)}/>` : ''}
        <g transform="translate(50 30)"><rect x="-14" y="-6" width="28" height="12" rx="4" fill="#FFF6E9" ${sw(W, 2)}/><path d="M-6 0 h12" stroke="#C98B5E" stroke-width="3" stroke-linecap="round"/></g>
        ${xmas ? holly(50, 26, 0.8) : ''}
        <ellipse cx="88" cy="104" rx="12" ry="4" fill="#5b3a29" opacity=".15"/>
        <g transform="translate(86 96)"><path d="M-10 0 L10 0 L7 8 L-7 8 Z" fill="#E8637A" ${sw(W, 2)}/><ellipse cy="0" rx="10" ry="3" fill="#C98B5E" ${sw(W, 2)}/></g>
      </g>

      <!-- tree -->
      <g transform="translate(-14 0)">
        <ellipse cx="334" cy="401" rx="38" ry="6" fill="#5b3a29" opacity=".14"/>
        <path d="M318 400 Q322 330 316 250 L344 250 Q338 330 346 400 Q332 396 318 400 Z" fill="${c('#B07A50', '#6e5240')}" ${W}/>
        <path d="M330 300 q10 -6 8 -16" fill="none" stroke="#5b3a29" stroke-width="2" stroke-linecap="round"/>
        <circle cx="296" cy="236" r="40" fill="${c('#6FBF73', '#3e7a4f')}" ${W}/><circle cx="364" cy="240" r="38" fill="${c('#6FBF73', '#3e7a4f')}" ${W}/>
        <circle cx="330" cy="196" r="46" fill="${c('#6FBF73', '#3e7a4f')}" ${W}/><circle cx="330" cy="250" r="34" fill="${c('#6FBF73', '#3e7a4f')}"/>
        <circle cx="316" cy="182" r="14" fill="${c('#8ED08F', '#4f8d5f')}"/><circle cx="282" cy="226" r="10" fill="${c('#8ED08F', '#4f8d5f')}"/><circle cx="356" cy="226" r="12" fill="${c('#8ED08F', '#4f8d5f')}"/>
        ${xmas ? [[296, 236, 40], [364, 240, 38], [330, 196, 46]].map(([x, y, r]) => `<path d="M${x - r * 0.86} ${y - r * 0.5} Q${x - r * 0.5} ${y - r * 1.02} ${x} ${y - r} Q${x + r * 0.5} ${y - r * 1.02} ${x + r * 0.86} ${y - r * 0.5} Q${x + r * 0.5} ${y - r * 0.62} ${x + r * 0.2} ${y - r * 0.5} Q${x - r * 0.1} ${y - r * 0.68} ${x - r * 0.4} ${y - r * 0.5} Q${x - r * 0.62} ${y - r * 0.6} ${x - r * 0.86} ${y - r * 0.5} Z" fill="${SNOW}"/>`).join('') : ''}
        ${[[300, 252], [346, 210], [370, 258], [318, 226], [286, 210]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${xmas ? BULBS[i] : '#E8637A'}" stroke="#5b3a29" stroke-width="2"/>${xmas ? `<rect x="${x - 2}" y="${y - 8}" width="4" height="3" fill="#F6C945"/>` : ''}`).join('')}
        ${xmas ? '' : '<circle cx="356" cy="404" r="6" fill="#E8637A" stroke="#5b3a29" stroke-width="2"/>'}
      </g>

      <!-- hydrant: the classic potty spot -->
      <g transform="translate(232 372)">
        <ellipse cx="0" cy="44" rx="16" ry="4" fill="#5b3a29" opacity=".15"/>
        <rect x="-10" y="6" width="20" height="38" rx="4" fill="#E24B4A" ${W}/><rect x="-16" y="16" width="32" height="9" rx="4" fill="#E24B4A" ${W}/>
        <path d="M-12 6 Q0 -10 12 6 Z" fill="#E24B4A" ${W}/><rect x="-14" y="2" width="28" height="6" rx="3" fill="#C23A39" ${W}/>
        <circle cx="0" cy="-4" r="3" fill="#C23A39" stroke="#5b3a29" stroke-width="2"/><path d="M-5 32 h10" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>
        ${xmas ? `<path d="M-13 0 Q-14 -12 0 -11 Q14 -12 13 0 Q6 -3 0 0 Q-6 -3 -13 0 Z" fill="${SNOW}" ${sw(W, 2)}/>` : ''}
      </g>

      ${xmas ? snowman : ''}
      <!-- front flowers, bush, mushroom, grass (not in winter) -->
      <g${xmas ? ' display="none"' : ''}>
      <g transform="translate(150 380)"><ellipse cx="0" cy="12" rx="26" ry="16" fill="${c('#5FAF6A', '#3a7048')}" ${W}/><ellipse cx="-8" cy="6" rx="9" ry="6" fill="${c('#7FCB84', '#4f8d5f')}"/><circle cx="10" cy="4" r="3" fill="#F4A6B4"/><circle cx="-12" cy="16" r="3" fill="#F4A6B4"/></g>
      ${daisy(36, 456)}${daisy(70, 484, 0.8)}${daisy(276, 470)}${daisy(386, 452, 0.9)}${daisy(300, 492, 0.75)}
      ${tulip(240, 494, '#F6C945')}${tulip(370, 494, '#E8637A')}
      <g transform="translate(112 480)"><rect x="-3" y="-4" width="6" height="10" rx="2" fill="#FFF6E9" ${sw(W, 2)}/><path d="M-11 -2 Q0 -18 11 -2 Z" fill="#E8637A" ${sw(W, 2)}/><circle cx="-4" cy="-7" r="2" fill="#fff"/><circle cx="4" cy="-5" r="1.6" fill="#fff"/></g>
      ${[[20, 420], [84, 404], [190, 420], [250, 440], [330, 430], [380, 414], [140, 496], [214, 470], [60, 440]].map(([x, y]) => tuft(x, y)).join('')}
      </g>

      ${xmas ? flakes(scatter(42, 0, 0, 400, 500)) : night
        ? [[60, 320], [130, 360], [200, 300], [270, 350], [360, 330], [100, 450], [310, 460], [220, 410]].map(([x, y], i) => `<g class="ff" style="animation-delay:${(i * 0.37).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="7" fill="#FFF3A0" opacity=".35"/><circle cx="${x}" cy="${y}" r="2.5" fill="#FFF3A0"/></g>`).join('')
        : butterfly(118, 300, '#F4A6B4', '') + butterfly(262, 262, '#85B7EB', 'f2')}
    </svg>`;
  }

  // ---- hand-drawn UI icons (same ink outline as the art), used instead of emoji so they look the same on every phone ----
  const U = 'stroke="#5b3a29" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const uiSvg = (body) => `<svg viewBox="0 0 40 40" class="ui-ico" aria-hidden="true">${body}</svg>`;
  const bowlIcon = (n) => `<path d="M5 18 L9.5 31 Q20 35.5 30.5 31 L35 18 Z" fill="#E8637A" ${U}/><path d="M11 25.5 H29" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>` +
    `<ellipse cx="20" cy="18" rx="15" ry="4.6" fill="#F9E1C8" ${U}/>` +
    [[14, 16.5], [20, 15], [26, 16.5], [17, 12.5], [23, 12.5]].slice(0, n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.3" fill="#B06E3A" stroke="#5b3a29" stroke-width="1.8"/><circle cx="${x - 1}" cy="${y - 1}" r="1" fill="#E0A26E"/>`).join('');
  const ui = {
    food: uiSvg(bowlIcon(3)),
    meal: uiSvg(bowlIcon(5)),
    play: uiSvg(`<circle cx="20" cy="20" r="14" fill="#D7E86A" ${U}/><path d="M8.5 13 Q19 20 8.5 28 M31.5 12 Q21 20 31.5 28" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="14.5" cy="12" rx="3" ry="1.8" fill="#fff" opacity=".7" transform="rotate(-30 14.5 12)"/>`),
    energy: uiSvg(`<path d="M24 3.5 L8.5 23 H18.5 L15.5 36.5 L31.5 16 H21.5 Z" fill="#FFE27A" ${U}/><path d="M20.5 9 L14 18" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`),
    clean: uiSvg(`<rect x="4" y="18" width="24" height="14" rx="5" fill="#FFE27A" ${U}/><path d="M5.5 23 H26.5" stroke="#9FD8C0" stroke-width="3.6"/><circle cx="11" cy="28" r="1.4" fill="#E0A92E"/><circle cx="20" cy="28.5" r="1.2" fill="#E0A92E"/>` +
      `<g fill="#E6F7FF" stroke="#4f86c6" stroke-width="2"><circle cx="30" cy="12" r="6"/><circle cx="21" cy="9" r="3.8"/><circle cx="34" cy="24" r="3.4"/></g><path d="M27.5 10 q1 -2 3 -2.4" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`),
    potty: uiSvg(`<path d="M17 24 L16 36 H24 L23 24" fill="#B07A50" ${U}/><path d="M11 26 Q3.5 25 5 17.5 Q5.5 10.5 12.5 10 Q14.5 3 21.5 3.5 Q29 4 30 11 Q36.5 13 35.5 20 Q34 27 27 26 Q20 29 11 26 Z" fill="#6FBF73" ${U}/>` +
      `<circle cx="15" cy="13" r="3" fill="#8ED08F"/><circle cx="12" cy="20" r="2.2" fill="#E8637A" stroke="#5b3a29" stroke-width="1.5"/><circle cx="27" cy="17" r="2.2" fill="#E8637A" stroke="#5b3a29" stroke-width="1.5"/>`),
    sleep: uiSvg(`<path d="M21 6 A14.5 14.5 0 1 0 33.5 28 A12 12 0 0 1 21 6 Z" fill="#FFE27A" ${U}/><circle cx="14" cy="17" r="2" fill="#F6C945"/><circle cx="18" cy="27" r="1.5" fill="#F6C945"/>` +
      `<path d="M26 5 h6 l-6 7 h6 M32.5 15 h4 l-4 4.5 h4" fill="none" stroke="#5b3a29" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`),
    medicine: uiSvg(`<g transform="rotate(-35 20 20)"><rect x="5" y="13" width="30" height="14" rx="7" fill="#fff" ${U}/><path d="M20 13 h8 a7 7 0 0 1 0 14 h-8 Z" fill="#85B7EB" ${U}/><path d="M9 17 q2 -2 5 -2" stroke="#E6F1FB" stroke-width="2" stroke-linecap="round" fill="none"/></g>`),
    treat: uiSvg(`<g fill="#F9E1C8" ${U}><circle cx="9" cy="15" r="5.2"/><circle cx="9" cy="25" r="5.2"/><circle cx="31" cy="15" r="5.2"/><circle cx="31" cy="25" r="5.2"/></g>` +
      `<rect x="8" y="14.5" width="24" height="11" fill="#F9E1C8"/><path d="M9 14.2 H31 M9 25.8 H31" stroke="#5b3a29" stroke-width="2.6" stroke-linecap="round"/><path d="M12 18 H25" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`),
    bath: uiSvg(`<g fill="#fff" stroke="#4f86c6" stroke-width="2"><circle cx="11" cy="14" r="5"/><circle cx="19" cy="11" r="6"/><circle cx="28" cy="13" r="5"/></g>` +
      `<path d="M3.5 19 H36.5 Q35.5 31 27 32.5 H13 Q4.5 31 3.5 19 Z" fill="#fff" ${U}/><path d="M6 21.5 H34" stroke="#B5D4F4" stroke-width="3.5" stroke-linecap="round"/><path d="M11 32 l-2 4 M29 32 l2 4" ${U}/>`),
    scoop: uiSvg(`<path d="M24 21 L35 6" stroke="#5b3a29" stroke-width="6" stroke-linecap="round"/><path d="M24 21 L35 6" stroke="#B07A50" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M5 19 H25 L27.5 34 H7.5 Z" fill="#85B7EB" ${U}/><path d="M9 24 H25" stroke="#fff" stroke-width="2.2" opacity=".6"/><path d="M10.5 32.5 Q9.5 29 13 28.5 Q12.5 25.5 16 24.5 Q19.5 25.5 18.5 28.5 Q22 29 21 32.5 Z" fill="#A0703F" stroke="#5b3a29" stroke-width="1.6" stroke-linejoin="round"/>`),
    wake: uiSvg(`<g stroke="#5b3a29" stroke-width="2.6" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M20 3.5 V8" transform="rotate(${a} 20 20)"/>`).join('')}</g>` +
      `<circle cx="20" cy="20" r="9.5" fill="#FFD45C" ${U}/><circle cx="16.5" cy="16.5" r="2.6" fill="#fff" opacity=".75"/>`),
    bow: uiSvg(`<path d="M20 20 L6 10 Q2.5 20 6 30 Z M20 20 L34 10 Q37.5 20 34 30 Z" fill="#F4A6B4" ${U}/><path d="M18 22 L13 36 L17 34 L20 37 M22 22 L27 36" fill="none" ${U}/><circle cx="20" cy="20" r="4.5" fill="#E8637A" ${U}/><path d="M8.5 15 q2 -1.5 4 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`),
    sausage: uiSvg(`<path d="M4 17 Q2 23 7 25 Q20 29 33 25 Q38 23 36 17 Q35 14 31 15 Q20 18 9 15 Q5 14 4 17 Z" fill="#F2B544" ${U}/><path d="M6 19 Q20 23.5 34 19 Q34.5 13 31 12.5 Q20 15.5 9 12.5 Q5.5 13 6 19 Z" fill="#C0583A" ${U}/><path d="M11 16.5 q4 1 6 -0.5 q3 1.5 6 0 q3 1.5 6 -0.5" stroke="#FFE27A" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
    yarn: uiSvg(`<circle cx="19" cy="20" r="13" fill="#B9A6E8" ${U}/><path d="M9 12 Q19 18 15 32 M12 8.5 Q25 15 23 32.5 M7 22 Q18 20 29 28 M16 7.5 Q28 12 31 22" fill="none" stroke="#5b3a29" stroke-width="1.8" stroke-linecap="round"/><path d="M30 29 Q36 30 35 36" fill="none" ${U}/>`),
    spring: uiSvg(`<ellipse cx="20" cy="28" rx="16" ry="7" fill="#9FD8F0" ${U}/><ellipse cx="20" cy="27" rx="9" ry="3" fill="#E6F7FF"/><path d="M13 19 q-3 -4 0 -8 q3 -4 0 -8 M20 18 q-3 -4 0 -8 q3 -4 0 -8 M27 19 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke="#E8637A" stroke-width="2.4" stroke-linecap="round"/>`),
    leaf: uiSvg(`<path d="M8 33 Q5 12 31 6 Q36 30 8 33 Z" fill="#8ED08F" ${U}/><path d="M8 33 Q16 20 27 12" fill="none" stroke="#5b3a29" stroke-width="2.2" stroke-linecap="round"/><path d="M13 22 q2 -6 8 -10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`),
    star: uiSvg(`<path d="M20 4 L24.5 14.5 L35.5 15.5 L27 23 L29.5 34 L20 28 L10.5 34 L13 23 L4.5 15.5 L15.5 14.5 Z" fill="#FFD45C" ${U}/><path d="M15 18 l2 -3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`),
    die: uiSvg(`<rect x="5" y="5" width="30" height="30" rx="8" fill="#fff" ${U}/><path d="M9 9.5 q3 -2.5 8 -2.5" stroke="#E6F1FB" stroke-width="2.4" fill="none" stroke-linecap="round"/><g fill="#E8637A" stroke="#5b3a29" stroke-width="1.4"><circle cx="13" cy="13" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="27" cy="27" r="3"/></g>`),
    prev: uiSvg(`<path d="M24 9 L13 20 L24 31" fill="none" stroke="#5b3a29" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
    next: uiSvg(`<path d="M16 9 L27 20 L16 31" fill="none" stroke="#5b3a29" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
    speaker: uiSvg(`<path d="M5 15 H12 L21 7 V33 L12 25 H5 Z" fill="#85B7EB" ${U}/><path d="M26 14 Q30 20 26 26 M30.5 10 Q37 20 30.5 30" fill="none" ${U}/><path d="M8 18 H11" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`),
    bandana: uiSvg(`<path d="M4 11 Q20 16 36 11 L20 34 Z" fill="#E8637A" ${U}/><g fill="#fff"><circle cx="14" cy="17" r="1.8"/><circle cx="24" cy="18" r="1.8"/><circle cx="19" cy="25" r="1.8"/></g><path d="M4 11 Q20 16 36 11" fill="none" stroke="#5b3a29" stroke-width="4.5" stroke-linecap="round"/>`),
    crown: uiSvg(`<path d="M5 30 L3.5 12 L13 20 L20 7 L27 20 L36.5 12 L35 30 Z" fill="#FFD45C" ${U}/><path d="M5.5 30 H34.5" stroke="#5b3a29" stroke-width="2.6"/><g fill="#E8637A" stroke="#5b3a29" stroke-width="1.5"><circle cx="20" cy="23" r="2.6"/></g><g fill="#85B7EB" stroke="#5b3a29" stroke-width="1.5"><circle cx="11.5" cy="25" r="2"/><circle cx="28.5" cy="25" r="2"/></g>`),
    letter: uiSvg(`<rect x="3.5" y="9" width="33" height="23" rx="4" fill="#fff" ${U}/><path d="M4.5 11 L20 23 L35.5 11" fill="none" ${U}/><path d="M4.5 30.5 L15 20.5 M35.5 30.5 L25 20.5" fill="none" stroke="#5b3a29" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M20 30 C14 26 13.5 22.5 15.5 20.5 a3 3 0 0 1 4.5 .5 a3 3 0 0 1 4.5 -.5 c2 2 1.5 5.5 -4.5 9.5 Z" fill="#E8637A" stroke="#5b3a29" stroke-width="2" stroke-linejoin="round"/>`),
    lock: uiSvg(`<path d="M12.5 18 V13 a7.5 7.5 0 0 1 15 0 V18" fill="none" stroke="#5b3a29" stroke-width="3.2" stroke-linecap="round"/><path d="M12.5 18 V13 a7.5 7.5 0 0 1 15 0 V18" fill="none" stroke="#C9CDD6" stroke-width="1.2" stroke-linecap="round"/>` +
      `<rect x="7" y="17" width="26" height="19" rx="5" fill="#F6C945" ${U}/><path d="M20 23.5 v5" stroke="#5b3a29" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="23.5" r="2.6" fill="#5b3a29"/><path d="M10.5 21 h6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`),
    tree: uiSvg(`<path d="M17 31 h6 v6 h-6 Z" fill="#B07A50" ${U}/><path d="M20 4 L31 16 H26 L34 26 H27 L35 32 H5 L13 26 H6 L14 16 H9 Z" fill="#5DB37A" ${U}/><circle cx="16" cy="21" r="2" fill="#E8637A"/><circle cx="24" cy="27" r="2" fill="#FFD45C"/><circle cx="22" cy="14" r="1.8" fill="#85B7EB"/>`),
    gift: uiSvg(`<rect x="5" y="16" width="30" height="20" rx="3" fill="#E8637A" ${U}/><rect x="3.5" y="11" width="33" height="7" rx="2.5" fill="#F4A6B4" ${U}/><path d="M20 11 V36" stroke="#5b3a29" stroke-width="7"/><path d="M20 11 V36" stroke="#FFD45C" stroke-width="2.8"/>` +
      `<path d="M20 11 C14 2 7 6 11 10.5 Q14 12 20 11 C26 2 33 6 29 10.5 Q26 12 20 11 Z" fill="#FFD45C" ${U}/>`),
    sparkle: uiSvg(`<path d="M17 4 Q19 15 29 17 Q19 19 17 30 Q15 19 5 17 Q15 15 17 4 Z" fill="#FFE27A" ${U}/><path d="M30 24 Q31 29 36 30 Q31 31 30 36 Q29 31 24 30 Q29 29 30 24 Z" fill="#FFD0D8" stroke="#5b3a29" stroke-width="2" stroke-linejoin="round"/><circle cx="31" cy="8" r="2.4" fill="#85B7EB" stroke="#5b3a29" stroke-width="1.6"/>`),
    trophy: uiSvg(`<path d="M11 7 C4 7 4 18 13 19 M29 7 C36 7 36 18 27 19" fill="none" ${U}/><path d="M10 4.5 H30 V12 Q30 23 20 24 Q10 23 10 12 Z" fill="#FFD45C" ${U}/><path d="M17 24 h6 v5 h-6 Z" fill="#F6C945" ${U}/><rect x="11" y="29" width="18" height="7" rx="2" fill="#B07A50" ${U}/><path d="M14 9 v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`),
    party: uiSvg(`<path d="M5 35 L13 13 L27 27 Z" fill="#AFA9EC" ${U}/><path d="M8.5 25.5 L15 31.5 M11 18.5 L21.5 28.5" stroke="#FFD45C" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M18 11 Q20 6 17 3 M26 17 Q31 15 36 18" fill="none" stroke="#E8637A" stroke-width="2.4" stroke-linecap="round"/><circle cx="25" cy="8" r="2.2" fill="#5DCAA5" stroke="#5b3a29" stroke-width="1.4"/><circle cx="32" cy="10" r="1.8" fill="#FFD45C" stroke="#5b3a29" stroke-width="1.4"/><circle cx="31" cy="26" r="1.8" fill="#85B7EB" stroke="#5b3a29" stroke-width="1.4"/>`),
    bubbles: uiSvg(`<g fill="#E6F7FF" stroke="#4f86c6" stroke-width="2.4"><circle cx="15" cy="23" r="10"/><circle cx="29" cy="13" r="6.5"/><circle cx="30" cy="30" r="4.5"/></g><path d="M10 19 q2 -3.5 6 -4 M26 10.5 q1.5 -2 3.5 -2" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
    cards: uiSvg(`<rect x="4" y="9" width="18" height="25" rx="4" fill="#B9A6E8" ${U} transform="rotate(-12 13 21.5)"/><rect x="17" y="6" width="18" height="25" rx="4" fill="#fff" ${U} transform="rotate(8 26 18.5)"/>` +
      `<path d="M26.5 24 C22.5 21 22 18.5 23.3 17 a2.2 2.2 0 0 1 3.2 .3 a2.2 2.2 0 0 1 3.2 -.3 c1.3 1.5 .8 4 -3.2 7 Z" fill="#E8637A" stroke="#5b3a29" stroke-width="1.6" stroke-linejoin="round" transform="rotate(8 26 18.5)"/>`),
    hoop: uiSvg(`<ellipse cx="20" cy="19" rx="14" ry="13" fill="none" stroke="#5b3a29" stroke-width="7"/><ellipse cx="20" cy="19" rx="14" ry="13" fill="none" stroke="#E8637A" stroke-width="3.4" stroke-dasharray="6 5"/><ellipse cx="20" cy="19" rx="14" ry="13" fill="none" stroke="#fff" stroke-width="3.4" stroke-dasharray="5 6" stroke-dashoffset="5.5"/>` +
      `<path d="M14 32 L11 38 M26 32 L29 38" stroke="#5b3a29" stroke-width="2.6" stroke-linecap="round"/><path d="M33 4 l1.2 2.8 l2.8 1.2 l-2.8 1.2 l-1.2 2.8 l-1.2 -2.8 l-2.8 -1.2 l2.8 -1.2 Z" fill="#FFD45C" stroke="#5b3a29" stroke-width="1.3" stroke-linejoin="round"/>`),
    yuzu: uiSvg(`<circle cx="20" cy="22" r="13" fill="#F6C945" ${U}/><circle cx="15.5" cy="17.5" r="3.6" fill="#FFE98F"/><g fill="#E0A92E"><circle cx="23" cy="26" r="1"/><circle cx="27" cy="21" r="1"/><circle cx="19" cy="29" r="1"/></g><path d="M20 9 Q29 1 35 7 Q27 12 20 9 Z" fill="#7BBF6A" ${U}/>`),
    snowman: uiSvg(`<circle cx="20" cy="28" r="10" fill="#fff" ${U}/><circle cx="20" cy="14.5" r="7" fill="#fff" ${U}/><path d="M13 8.5 H27 M15.5 8.5 V2.5 H24.5 V8.5" fill="#5b3a29" stroke="#5b3a29" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M20 15.5 L26 17" stroke="#F08A3C" stroke-width="2.6" stroke-linecap="round"/><g fill="#5b3a29"><circle cx="17.5" cy="13" r="1.1"/><circle cx="22.5" cy="13" r="1.1"/><circle cx="20" cy="25" r="1.1"/><circle cx="20" cy="29.5" r="1.1"/></g><path d="M13 20.5 Q20 24 27 20.5" stroke="#E8637A" stroke-width="3.4" fill="none" stroke-linecap="round"/>`),
    tspin: uiSvg(`<path d="M31 21 A11 11 0 1 1 25 9.5" fill="none" stroke="#5b3a29" stroke-width="7" stroke-linecap="round"/><path d="M31 21 A11 11 0 1 1 25 9.5" fill="none" stroke="#85B7EB" stroke-width="3.2" stroke-linecap="round"/><path d="M21 4 L29 8.5 L22.5 15 Z" fill="#85B7EB" ${U}/>`),
    tjump: uiSvg(`<path d="M20 4 L32 17 H25 V27 H15 V17 H8 Z" fill="#5DCAA5" ${U}/><path d="M11 32 H29 M15 37 H25" stroke="#5b3a29" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 9 L14 14" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`),
    tdance: uiSvg(`<path d="M15 29 V8 L32 4 V25" fill="none" stroke="#5b3a29" stroke-width="3" stroke-linejoin="round"/><path d="M15 12 L32 8" stroke="#5b3a29" stroke-width="3"/><ellipse cx="11" cy="29.5" rx="5.5" ry="4.5" fill="#AFA9EC" ${U}/><ellipse cx="28" cy="25.5" rx="5.5" ry="4.5" fill="#AFA9EC" ${U}/>`),
    tspeak: uiSvg(`<path d="M5 8 Q5 4 9 4 H31 Q35 4 35 8 V22 Q35 26 31 26 H17 L9 34 L10.5 26 H9 Q5 26 5 22 Z" fill="#FFD45C" ${U}/><path d="M11 12 q2 3 4 0 q2 3 4 0 M23 12 h6 M11 19 h18" fill="none" stroke="#5b3a29" stroke-width="2.2" stroke-linecap="round"/>`),
    gear: uiSvg(`<g fill="#FFE7A0" ${U}>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="16.5" y="3.5" width="7" height="9" rx="2.2" transform="rotate(${a} 20 20)"/>`).join('')}</g>` +
      `<circle cx="20" cy="20" r="11.5" fill="#FFE7A0" ${U}/><circle cx="20" cy="20" r="4.5" fill="#fff" ${U}/>`),
    heart: uiSvg(`<path d="M20 34 C7 25.5 4 18.5 4 13.5 a8 8 0 0 1 16 -2.5 a8 8 0 0 1 16 2.5 c0 5 -3 12 -16 20.5 Z" fill="#E8637A" ${U}/><ellipse cx="11.5" cy="13" rx="3" ry="2" fill="#fff" opacity=".75" transform="rotate(-30 11.5 13)"/>`),
    paw: uiSvg(`<g fill="#5b3a29"><ellipse cx="20" cy="26" rx="9" ry="7.5"/><circle cx="8.5" cy="16" r="4"/><circle cx="15" cy="9" r="4"/><circle cx="25" cy="9" r="4"/><circle cx="31.5" cy="16" r="4"/></g>`),
  };

  const props = {
    bowl: (food) => {
      const n = food === true ? 5 : food === false ? 0 : food;
      const k = [[40, 16, '#B06E3A'], [80, 16, '#B06E3A'], [60, 14, '#C27B45'], [50, 8, '#C27B45'], [70, 8, '#B06E3A']].slice(0, n)
        .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#5b3a29" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#E0A26E"/>`).join('');
      return `<svg viewBox="0 0 120 60" class="prop prop-bowl"><ellipse cx="60" cy="18" rx="46" ry="12" fill="${n ? '#C98B5E' : '#F9E1C8'}" ${O}/>${k}<path d="M14 18 L24 52 L96 52 L106 18" fill="#E8637A" ${O}/><path d="M30 36 h60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M52 44 q4 -6 8 0 q4 -6 8 0 q-8 8 -8 8 q0 0 -8 -8 Z" fill="#fff" opacity=".8"/></svg>`;
    },
    treat: () => `<svg viewBox="0 0 60 30" class="prop"><path d="M14 8 q-10 -6 -10 4 q-6 6 4 10 q2 8 10 2 h24 q8 6 10 -2 q10 -4 4 -10 q0 -10 -10 -4 Z" fill="#E9B65C" ${O}/></svg>`,
    tub: () => `<svg viewBox="0 0 220 90" class="prop prop-tub"><path d="M6 18 H214 Q210 74 160 80 H60 Q10 74 6 18 Z" fill="#fff" ${O}/><ellipse cx="110" cy="18" rx="104" ry="10" fill="#B5D4F4" ${O}/><g fill="#fff" ${sw(O, 2)}><circle cx="40" cy="12" r="12"/><circle cx="64" cy="8" r="10"/><circle cx="150" cy="10" r="12"/><circle cx="176" cy="12" r="9"/><circle cx="96" cy="6" r="8"/></g><path d="M50 80 l-6 10 M170 80 l6 10" ${O}/></svg>`,
    pool: () => `<svg viewBox="0 0 240 80" class="prop prop-pool"><ellipse cx="120" cy="34" rx="116" ry="30" fill="#9FE1CB" ${O}/><ellipse cx="120" cy="30" rx="96" ry="18" fill="#C6F0E0"/><g fill="#B8B2A8" ${sw(O, 2.5)}><ellipse cx="14" cy="44" rx="16" ry="12"/><ellipse cx="226" cy="44" rx="16" ry="12"/><ellipse cx="60" cy="62" rx="18" ry="11"/><ellipse cx="180" cy="62" rx="18" ry="11"/><ellipse cx="120" cy="68" rx="20" ry="10"/></g></svg>`,
    sponge: () => `<svg viewBox="0 0 60 40"><rect x="4" y="8" width="52" height="26" rx="9" fill="#FFE27A" ${O}/><path d="M6 16 H54" stroke="#9FD8C0" stroke-width="7"/><circle cx="18" cy="26" r="2.5" fill="#F6C945"/><circle cx="34" cy="28" r="2" fill="#F6C945"/><circle cx="44" cy="24" r="2.5" fill="#F6C945"/></svg>`,
    spoon: () => `<svg viewBox="0 0 90 40"><path d="M36 20 L88 16" stroke="#C9CFE3" stroke-width="7" stroke-linecap="round"/><path d="M36 20 L88 16" ${sw(O, 1.5)} fill="none" opacity=".4"/><ellipse cx="22" cy="20" rx="20" ry="13" fill="#E6EAF5" ${O}/><ellipse cx="22" cy="19" rx="14" ry="8" fill="#F28CB1"/><ellipse cx="17" cy="16" rx="4" ry="2" fill="#fff" opacity=".7"/></svg>`,
    pan: () => `<svg viewBox="0 0 80 60"><path d="M50 30 L78 4" stroke="#B07A50" stroke-width="7" stroke-linecap="round"/><path d="M4 22 L44 22 L48 54 L8 54 Z" fill="#85B7EB" ${O}/><path d="M10 30 H44" stroke="#fff" stroke-width="3" opacity=".6"/></svg>`,
    foam: () => `<svg viewBox="0 0 80 40"><g fill="#fff" stroke="#85B7EB" stroke-width="2.5"><circle cx="16" cy="26" r="12"/><circle cx="36" cy="18" r="15"/><circle cx="58" cy="24" r="13"/><circle cx="46" cy="30" r="10"/><circle cx="26" cy="32" r="8"/></g><circle cx="32" cy="12" r="4" fill="#E6F1FB"/></svg>`,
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
    leaf: '<svg viewBox="0 0 24 24"><path d="M4 20 Q4 6 20 4 Q20 18 4 20 Z" fill="#7FCB84" stroke="#5b3a29" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 19 L15 9" stroke="#5b3a29" stroke-width="1.2"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2 L14.8 8.6 L22 9.2 L16.5 13.9 L18.2 21 L12 17.2 L5.8 21 L7.5 13.9 L2 9.2 L9.2 8.6 Z" fill="#FFE27A" stroke="#5b3a29" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    bigheart: '<svg viewBox="0 0 24 24"><path d="M12 21 C4 15 2 11 2 8 a5 5 0 0 1 10 -1 a5 5 0 0 1 10 1 c0 3 -2 7 -10 13 Z" fill="#E8637A" stroke="#5b3a29" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="7.5" cy="8" rx="2" ry="1.3" fill="#fff" opacity=".7"/></svg>',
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
    if (opt.vars) for (const [k, v] of Object.entries(opt.vars)) el.style.setProperty('--' + k, v);
    if (opt.w) { el.style.width = opt.w + 'px'; el.style.height = 'auto'; }
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), (opt.life || 2600) + (opt.delay || 0) * 1000);
    return el;
  }
  function burst(name, x, y, n = 5, spread = 14, cls) {
    for (let i = 0; i < n; i++) {
      fx(name, x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread * 0.6,
        { delay: i * 0.08, dx: (Math.random() - 0.5) * 60, cls });
    }
  }
  const CONFETTI = ['#E8637A', '#F6C945', '#5DCAA5', '#85B7EB', '#AFA9EC', '#F4A6B4'];
  function confetti(n = 40) {
    for (let i = 0; i < n; i++) {
      const c = CONFETTI[i % CONFETTI.length];
      const shape = i % 3 === 0 ? `<i style="display:block;width:100%;height:100%;border-radius:50%;background:${c}"></i>` : `<i style="display:block;width:100%;height:60%;background:${c};border-radius:2px"></i>`;
      fx(shape, Math.random() * 100, -4, { cls: 'fx-confetti', size: 8 + Math.random() * 6, delay: Math.random() * 0.8, dx: (Math.random() - 0.5) * 120, life: 3200,
        vars: { dur: (1.8 + Math.random() * 1.2).toFixed(2) + 's', rot: Math.round(360 + Math.random() * 720) + 'deg' } });
    }
  }
  function rings(x, y, color = '#9FE1CB', n = 3) {
    for (let i = 0; i < n; i++) fx(`<i style="display:block;width:100%;height:100%;border-radius:50%;border:4px solid ${color}"></i>`, x, y, { cls: 'fx-ring', size: 60, delay: i * 0.25 });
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
    crunch: [[220, 0.04], [0, 0.04], [260, 0.04], [0, 0.05], [240, 0.04]], whoosh: [[600, 0.05], [500, 0.05], [400, 0.06]], splash: [[900, 0.04], [700, 0.04], [1100, 0.05], [800, 0.06]],
    yawn: [[330, 0.15], [262, 0.3]], ding: [[1568, 0.08], [2093, 0.2]], yuck: [[200, 0.12], [170, 0.18]],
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

  // message text with drawn icons: ':heart:' etc. Everything else is escaped (pet names are typed by the player).
  const rich = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
    .replace(/:([a-z]+):/g, (m, k) => (ui[k] ? `<i class="msg-ico">${ui[k]}</i>` : m));

  G.scene = { ui, rich, pickPhotos, onboardBg, room, garden, props, icons, fx, burst, label, sfx, confetti, rings };
})();
