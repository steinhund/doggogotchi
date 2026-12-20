'use strict';
// Our photos are stored locked (AES-GCM, key from a secret word via PBKDF2), see tools/lock-photos.js.
// Once unlocked, the key is remembered in this browser so it only has to be typed once.
(function () {
  const KEY = 'doggogotchi.photoKey';
  const P = { status: 'none', hint: '', urls: [] }; // status: none | locked | ready
  let lock = null;

  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const toB64 = (u8) => btoa(String.fromCharCode(...u8));
  const normalize = (w) => w.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

  async function derive(word) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normalize(word)), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b64(lock.salt), iterations: lock.iter, hash: 'SHA-256' }, base, 256);
    return new Uint8Array(bits);
  }
  async function open(raw, buf) {
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
  }
  async function keyWorks(raw) {
    try { return new TextDecoder().decode(await open(raw, b64(lock.check))) === 'doggogotchi'; } catch (e) { return false; }
  }
  async function decryptAll(raw) {
    const urls = [];
    for (const f of lock.files) {
      const buf = new Uint8Array(await (await fetch('photos/' + f)).arrayBuffer());
      urls.push(URL.createObjectURL(new Blob([await open(raw, buf)], { type: 'image/jpeg' })));
    }
    P.urls = urls;
    P.status = 'ready';
  }

  // Loads the lock file and, if this browser already knows the key, the photos.
  P.init = async function () {
    if (P.ready) return P.ready;
    P.ready = (async () => {
      try {
        if (!window.crypto || !crypto.subtle) return;
        const r = await fetch('photos/lock.json', { cache: 'no-cache' });
        if (!r.ok) return;
        lock = await r.json();
        P.hint = lock.hint || '';
        P.status = 'locked';
        const saved = localStorage.getItem(KEY);
        if (saved) {
          const raw = b64(saved);
          if (await keyWorks(raw)) await decryptAll(raw);
          else localStorage.removeItem(KEY); // photos were locked again with a new word
        }
      } catch (e) { /* offline or opened from a file: no photos, the room still works */ }
    })();
    return P.ready;
  };

  // Returns true if the word was right.
  P.unlock = async function (word) {
    if (!lock || !normalize(word)) return false;
    const raw = await derive(word);
    if (!(await keyWorks(raw))) return false;
    try { localStorage.setItem(KEY, toB64(raw)); } catch (e) { /* still works for this visit */ }
    await decryptAll(raw);
    return true;
  };

  G.photos = P;
})();
