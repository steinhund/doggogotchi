# Doggogotchi — Game Design & Plan

A cozy, Tamagotchi-like virtual pet that runs in any browser and is built for phones first.
You choose a puppy or a baby capybara, look after it day by day, and watch it grow up.
Nothing dies. A neglected pet gets sad, lonely or a little sick, and it always recovers with care.

---

## 1. Pillars

1. **Cozy, never punishing.** No death and no permanent loss. The worst outcome is a sad pet that cheers up again quickly.
2. **Quick check-ins.** A session takes 30 seconds to 2 minutes, a few times a day.
3. **Alive on screen.** The pet always moves a little (breathing, blinking, tail wag), and every action has its own short animation.
4. **Simple to build.** Static files, no backend, saved in `localStorage`.

---

## 2. Pets

You pick one at the start. Every pet shares the same body "rig" (head, body, legs, tail, ears), and each species changes its shapes and colours. This keeps the art and animation code shared.

| Pet | Look | Personality quirk (small gameplay flavour) |
|---|---|---|
| **English Cocker Spaniel** | Dark blue roan (slate grey ticked with black and white), black curly ears, curly topknot, feathered chest and legs, short merry tail | Cuddle bug: petting gives double fun and bond |
| **Hungarian Puli** | Black corded coat (dreadlocks), fringe over the eyes, curled corded tail | Coat gets dirty faster, but loves baths: a bath also gives fun |
| **Corgi** | Orange-white, huge ears, stubby legs, no tail (just a wiggle) | Gets hungry a bit faster, loves treats extra |
| **Dachshund** | Long brown body, floppy ears | Gets cold or sleepy faster, loves a blanket |
| **Golden Retriever** | Fluffy gold, feathered tail | Most playful: play fills Fun more, energy drains faster |
| **Capybara** | Round brown barrel, tiny ears, flat face | Super chill: stats decay slower and it never gets "Sad", only "Meh". Plays by taking a hot-spring bath with a yuzu on its head |

The quirks are small multipliers on decay and recovery, so balancing stays simple.

### Growth stages (visible maturing)

| Stage | When | Visual changes |
|---|---|---|
| **Baby** | Day 0–1 | Big head, tiny body, short legs, huge eyes. Corgi ears still floppy |
| **Kid** | Day 1–3 | Body longer, head relatively smaller, ears perk up, a collar appears |
| **Adult** | Day 3+ | Full proportions, calmer idle animation, a bandana or accessory in the user's chosen colour |
| *(optional)* **Best Buddy** | Adult + high bond | Small badge or crown, a unique idle trick (Cocker zoomies, capybara with a bird on its head) |

Growth depends on **age in real days**, with a small boost from good care ("care points").
Poor care never stops growth. It only delays the optional Best Buddy badge.
A celebration animation (sparkles, "Your pup grew up!") plays at each stage change.

---

## 3. Needs (stats)

Each stat runs from 0 to 100 and drops over real time, also while the app is closed.

| Stat | Icon | Drops | Restored by |
|---|---|---|---|
| **Hunger** (fullness) | 🍖 | ~ −6 per hour | Feed |
| **Fun** | 🎾 | ~ −5 per hour | Play, Pet |
| **Energy** | ⚡ | −4 per hour awake, +12 per hour asleep | Sleep |
| **Hygiene** | 🛁 | −3 per hour, −15 per poop left on the floor | Clean or Bath |
| **Bladder** | 💧 | Fills after meals and drinks | Potty |
| **Bond** (hidden-ish) | ❤️ | Slow, long-term | Any care, and petting the pet |

Derived states, shown as a mood face and a speech bubble:

- **Happy**: every stat is above 50.
- **Hungry, Bored, Sleepy, Stinky**: one stat is below 30. The pet shows a thought bubble with the icon of the need.
- **Sad**: two or more stats are below 30.
- **Lonely**: no interaction for more than 8 hours. On return, the pet does an "I missed you!" jump, and tapping it a few times fixes this.
- **Sick**: hygiene stays below 20 for a while, or 2 or more poops are left lying around. The pet looks pale, shows a 🤒 thermometer and moves slowly. **Medicine + Sleep** cures it. Sickness never gets worse than this.
- **Accident**: the bladder is full and Potty was ignored. A puddle or poop appears on the floor and lowers hygiene. Nothing else happens.

### Gentleness rules

- Stats never go below **10** from time passing alone, so the pet is never at zero.
- **Offline decay is capped**: after about 12 hours away, decay slows to a crawl. Coming back after a holiday gives a lonely pet, not a wrecked one.
- **Night mode** (22:00–07:00 device time, configurable): if the pet is asleep, Hunger and Fun drop at ¼ speed.
- Any state can be fully fixed in 1–2 minutes of care.

---

## 4. Actions (bottom action bar)

| Action | What the user does | Animation |
|---|---|---|
| **Feed** 🍖 | Choose **Meal** (fills Hunger) or **Treat** (a little Hunger, +Fun, too many make the pet "chubby" for a while, purely cosmetic) | A bowl slides in, the pet chomps with its head bobbing, crumbs fly, then a happy wiggle |
| **Play** 🎾 | Opens a picker of mini games, each card showing its best score (kept in `state.best`): **Catch** (tap 5 balls; capybara pops bubbles in the hot spring), **Memory** (6 pairs of drawn icons, or your photos once the wall is unlocked), **Tricks** (watch the pet, then repeat the tricks, up to 8; also raises Bond), **Yuzu stack** (capybara only: drop yuzu onto its head, 3 misses end it) and **Snowballs** (December only: 6 throws at a sliding snowman in the garden) | The ball arcs, the pet jumps and catches it, its tail wags fast |
| **Potty** 🚽 | Walk outside: the scene slides to a garden | The pet trots to a tree or bush, a little "✨ relieved" puff, then trots back |
| **Clean** 🧽 | Scoop the poops (tap each one), or give a **Bath** if the pet is stinky | Poops get swept up with a sparkle. Bath: a tub, bubbles rise, the pet shakes off water droplets |
| **Sleep** 💤 | Toggle the lights | The room dims, the pet curls up, "Z z z" floats up, gentle breathing. Waking up: a stretch and a yawn |
| **Pet** ✋ | Tap or stroke the pet directly (no button needed) | Hearts pop out, the pet leans into your hand with eyes closed |
| **Medicine** 💊 | Shows only when the pet is sick | Pill in a treat, a scrunched-up face, then a sparkle when it starts healing |
| **Walk** 🌳 *(nice to have)* | A longer outing: +Fun, empties Bladder, −Energy | A short side-scrolling stroll with a parallax background |
| **Dress-up** 🎀 *(nice to have)* | Choose a collar or bandana colour, unlocked at Kid stage | — |

Feedback for every action: a short sound (muted by default on mobile), small "+20 🍖" numbers floating up, and stat bars that fill with an animation.

---

## 5. Screens & flow

```
[First launch]
  Choose pet (swipe carousel of 5 babies, each bouncing)
    → Name your pet (text input + random-name button)
    → Short tutorial bubble: "Tap me! I need food, fun, sleep, potty & baths."
[Main room]  ← the only screen used day to day
  ├─ Top bar: pet name · stage badge · age (e.g. "Day 2")
  ├─ Stat row: 5 small round gauges with icons (they pulse when low)
  ├─ Scene: room with a window (shows day/night), floor, bed, pet in the centre
  │     · thought bubble above the pet for its strongest need
  ├─ Action bar: Feed · Play · Potty · Clean · Sleep (+ Medicine when sick)
  └─ ⚙ Settings: sound on/off, night hours, rename, "Adopt a new pet" (with confirmation)
```

Layout is **portrait, mobile first** (360–430 px wide), and it is centred inside a phone-shaped card on desktop.
Touch targets are at least 48 px, and the app works with a thumb only.

---

## 6. Visual style

- **Look:** soft, round, flat vector with thick rounded outlines (dark brown `#5b3a29`, not black), pastel backgrounds, blush cheeks and big shiny eyes.
- **Palette:** cream `#fff6e9` background, peach `#ffcfa8`, mint `#bfe8d6`, sky `#cfe6ff` and butter `#ffe7a0` accents.
- **Font:** a rounded display font such as "Baloo 2" or "Fredoka" (Google Fonts) for headings and numbers.
- **Pets are drawn as inline SVG**, built from simple shapes (ellipses and paths), so that:
  - every body part can be animated with CSS transforms (ears, tail, head, eyelids);
  - growth stages are only scale and offset changes of the same parts;
  - the art costs nothing and needs no image files.
- **Idle animation:** a breathing scale (1.00 ↔ 1.03), blinking every 3–6 s at random, a tail wag, and an occasional look-around or sit.
- **Depth:** perspective floor planks, soft shadows under furniture and frames, the window light landing on the rug as a sunny patch, a wooden sign with the pet's name above the bed, a warm tint in the evening and a cool one at night; in the garden far hills with a hazy tree line, a path to the doghouse and flowers along the fence.
- **Game screen and buttons:** drawn in the same style as the art. Hand-drawn SVG icons replace emoji, so they look the same on every phone; they live in `G.scene.ui`. The header, gauges and action bar use the dotted wallpaper pattern. Each action button has its own pastel and a glossy top. Badges are outlined pills, and the toast is a white note. Onboarding uses the same look: icons on the trait chips, drawn arrows and dice, and glossy outlined buttons everywhere. Settings opens with a card showing the pet, its next milestone and a progress bar, then one outlined card of options with an icon per row, a drawn on/off switch, glossy dropdowns and shiny colour swatches. The photo wall sheets match too: a drawn envelope and padlock on the secret-word sheet, the hint in a pink note, and each photo held by pink washi tape with a drawn heart below. The speech bubble and toasts are outlined, raised notes; messages write drawn icons as `:name:` (for example `:heart:`), which `G.scene.rich` turns into icons after escaping the text.
- **Body shape:** big cute heads, but leaner bodies closer to the real breeds: a chest narrower at the shoulders than the hips, legs close together. Each breed has its own width (slimmest: Cocker and Dachshund; chunkiest: Capybara).
- **Dark coats (Cocker, Puli):** a soft light edge (rim light) along the ears, head, body and outer cords, so the shape doesn't melt into the dark outline on a phone.
- **Mood shows on the face:** eyebrow angle, mouth shape, ears down when sad, a green tint when sick.
- **Our keepsakes in the room:** dancesport trophies on the windowsill (a gold cup with a medal, a dancing couple on a column, a silver cup), the black Puli string puppet hanging from a nail under the polaroid, and a reading corner on the right: the grey wingback armchair under the floor lamp with the yellow bear pillow on it. The toy basket stands by the bed all year; in December the tree stands just left of the armchair.
- **Christmas (all of December):** fairy lights instead of the bunting, snow outside the window, a decorated tree with presents, our two red stockings from home (one with Santa, one with a reindeer), a snowy garden with a snowman and paw prints, falling snow, and a red Santa hat on the dogs. On 24–26 December the pet says Merry Christmas once a day.

---

## 7. Technical plan

**Stack:** plain HTML + CSS + JavaScript as classic scripts (no modules, no framework, no build step).
This means `index.html` can be opened straight from disk with a double-click, and it can be hosted on any static host (GitHub Pages, Netlify).

```
doggogotchi/
  index.html            # all screens: onboarding, game, bottom sheet
  css/style.css         # layout, palette, every animation keyframe
  js/core.js            # rules, decay rates, moods, growth, time simulation, save/load
  js/art.js             # SVG pet rig: species x stage x mood x pose
  js/scene.js           # room + garden backgrounds, props, floating effects, sounds
  js/game.js            # game loop, actions, mini games, onboarding, settings, debug panel
  icon.svg, manifest.webmanifest   # "Add to Home Screen"
```

### Save data (`localStorage["doggogotchi.v1"]`)

```json
{
  "version": 1,
  "pet": {
    "species": "corgi",
    "name": "Biscuit",
    "bornAt": 1766260000000,
    "stage": "baby",
    "stats": { "hunger": 80, "fun": 70, "energy": 90, "hygiene": 100, "bladder": 20, "bond": 5 },
    "flags": { "asleep": false, "sick": false, "chubbyUntil": 0 },
    "poops": [{ "x": 0.3 }, { "x": 0.7 }],
    "carePoints": 12,
    "lastInteractionAt": 1766260000000
  },
  "settings": { "sound": false, "nightStart": 22, "nightEnd": 7 },
  "lastTickAt": 1766260000000
}
```

### Time model

- On load, compute `elapsed = now − lastTickAt` and simulate it in chunks (for example 10-minute steps) with the decay rules, the offline cap and night rules applied. Random events like poops are added from bladder thresholds.
- While open: one tick per second (a very small decay per tick), and a re-render only when values change.
- Save after every action, every 30 s, and on `visibilitychange` / `pagehide` (mobile browsers kill tabs without warning).
- A `version` field allows migrations later.

### Mobile details

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, safe-area insets, `touch-action: manipulation` (no double-tap zoom), no hover-only interactions.
- Respect `prefers-reduced-motion`: replace the large movements with fades.
- Optional PWA manifest + icon so the game can be added to the home screen and opens full screen.
- No push notifications in v1 (that would need a backend). The tab title and favicon can show 🍖 when the pet is hungry.

### Debug helpers

- `?debug=1` shows a panel to fast-forward time (+1 h, +1 day), set stats and force a stage. This is essential for testing growth and sickness without waiting days.
- `?xmas=1` / `?xmas=0` forces the Christmas look on or off, whatever the date.

---

## 8. Build milestones

1. **Skeleton:** the page layout, the HUD, the action bar, the state model with save and load, and the time ticking (pet shown as a placeholder).
2. **Pet rig:** an SVG builder for one species (Corgi) with idle animations and mood faces.
3. **Actions:** feed, potty, clean, sleep and pet, each with its animation and stat effects. Poops and accidents.
4. **Play mini-game:** the ball tap game.
5. **Moods, sickness and medicine; lonely state; offline catch-up; night mode.**
6. **Growth:** three stages with the grow-up celebration.
7. **The other species:** Cocker Spaniel, Dachshund, the 4th dog and the Capybara, with their quirks.
8. **Onboarding:** pet picker, naming and settings.
9. **Polish:** sound effects, reduced motion, PWA manifest, and a balancing pass with the debug panel.

---

## 9. Decisions

- **4th dog breed:** Golden Retriever.
- **Pace:** baby → kid on day 2, adult on day 4 (3 real days, slightly sooner with good care).
- **Pets:** one pet per browser.
- **Language:** English only.
