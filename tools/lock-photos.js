// Locks the wall photos with a secret word, so only scrambled files go into the public repo.
//
//   node tools/lock-photos.js
//
// Reads photos/*.jpg (kept local, ignored by git), asks for the secret word and an optional hint,
// and writes photos/*.bin + photos/lock.json. The word itself is never saved anywhere.
// Capital letters and extra spaces don't matter when unlocking; accents do.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const readline = require('readline');

const DIR = path.join(__dirname, '..', 'photos');
const ITER = 250000;
const normalize = (w) => w.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const lines = [];
let waiting = null;
rl.on('line', (l) => { if (waiting) { const w = waiting; waiting = null; w(l); } else lines.push(l); });
function ask(q) {
  process.stdout.write(q);
  return new Promise((res) => { if (lines.length) res(lines.shift()); else waiting = res; });
}
const quit = (msg) => { console.log(msg); rl.close(); process.exit(1); };

function seal(key, data) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([c.update(data), c.final()]);
  return Buffer.concat([iv, ct, c.getAuthTag()]); // same layout WebCrypto's AES-GCM expects
}

(async () => {
  const jpgs = fs.readdirSync(DIR).filter((f) => /\.jpe?g$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!jpgs.length) quit('No .jpg files in photos/.');
  console.log(`Found ${jpgs.length} photos: ${jpgs.join(', ')}`);

  const word = normalize(await ask('Secret word: '));
  if (word.length < 3) quit('Please use at least 3 characters.');
  const again = normalize(await ask('Type it again: '));
  if (again !== word) quit("The two words don't match. Nothing was changed.");
  const hint = (await ask('Hint she will see (optional, press Enter to skip): ')).trim();
  rl.close();

  const salt = crypto.randomBytes(16);
  const key = crypto.pbkdf2Sync(Buffer.from(word, 'utf8'), salt, ITER, 32, 'sha256');

  for (const f of fs.readdirSync(DIR)) if (f.endsWith('.bin')) fs.unlinkSync(path.join(DIR, f));
  const files = jpgs.map((f, i) => {
    const out = `p${i + 1}.bin`;
    fs.writeFileSync(path.join(DIR, out), seal(key, fs.readFileSync(path.join(DIR, f))));
    return out;
  });
  const lock = {
    v: 1, iter: ITER, salt: salt.toString('base64'), hint,
    check: seal(key, Buffer.from('doggogotchi', 'utf8')).toString('base64'),
    files,
  };
  fs.writeFileSync(path.join(DIR, 'lock.json'), JSON.stringify(lock, null, 2) + '\n');
  console.log(`Locked ${files.length} photos into photos/*.bin and photos/lock.json. Done!`);
})();
