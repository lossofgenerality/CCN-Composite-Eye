/* © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
   ccn-pass-key.js · one login for CCN's applications. Last updated 27 December 2026, 15:35 UTC.
   A page takes this file by <script src="ccn-pass-key.js" data-application="its id in our website's table"></script>, before
   any script of its own that reads the address. signIn() goes to our website, where the person signs in once for everything,
   and comes back to this page as it was: the same address, with whatever stood after it. What comes back is a code that
   serves once and only together with a secret that never left this browser; it is changed here for a ticket, which opens this
   application alone. The page then asks check(): {ok, opens, person}. signIn() is to be called when check() answers "none" or
   "ended"; after "refused" or "again" only when the person presses a button, or a page could go to and fro without end.
   changeAccount() ends the sign-in on the website too, and leads by the same way back to this page.

   THE HIDDEN WAY BACK: a pass-key pasted by hand. The person loads the pass-key once. Our website signs each pass-key twice: as accepted, when it is made, and as
   cancelled, when it ends. Both are verified here, with the website's public keys, before the pass-key is sent; the
   website then verifies them again and gives this device a ticket in exchange. Only the ticket is kept, under the application's own name (KEEP): the pass-key is
   never stored, logged, shown again or put in an address. CCN's pages stand at one web address, so they share the ticket.
   Every answer is {ok, opens, code, message}. Codes of a refused pass-key: "not_ours", "altered", "cancelled". With no
   connection the code is "offline", and "unsure" when the list of cancellations cannot be trusted: neither is a refusal,
   and the ticket stays, but nothing new opens. */
'use strict';
window.CCNPassKey = (() => {
  const SERVER = 'https://freeform.compdatanotes.com', APP = document.currentScript.dataset.application || '', KEEP = 'ccn-pass-ticket-' + APP, ASKED = 'ccn-sign-in-', MAKE = SERVER + '/pass-key', LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const SAY = {                                              // each leads to the sign-in, whatever was typed: nobody needs a pass-key
    not_ours: 'You do not need a pass-key, and that is not one. Please press Sign in.',
    altered: 'You do not need a pass-key, and that one is incomplete or altered. Please press Sign in.',
    cancelled: 'That pass-key has been cancelled, and you do not need another. Please press Sign in.',
    unsure: 'Pass-keys cannot be verified just now. Please try again in a moment.' };
  const no = code => ({ ok: false, code, message: SAY[code] });
  let here = '';                                             // for a browser that keeps nothing: this visit only
  const ticket = () => { try { return localStorage.getItem(KEEP) || here; } catch (e) { return here; } };
  const keep = t => { here = ''; try { if (t) localStorage.setItem(KEEP, t); else localStorage.removeItem(KEEP); } catch (e) { here = t; } };
  async function ask(path, body, withTicket) {
    let r;
    try {
      r = await fetch(SERVER + path, { method: 'POST', cache: 'no-store', credentials: 'omit', referrerPolicy: 'origin',
        headers: { 'Content-Type': 'application/json', ...(withTicket ? { Authorization: 'Bearer ' + ticket() } : {}) }, body: JSON.stringify(body) });
    } catch (e) { return { ok: false, code: 'offline', message: 'There is no connection to CCN just now. Please try again in a moment.' }; }
    try { const j = await r.json(); if (j && typeof j.ok === 'boolean') return j; } catch (e) {}
    return { ok: false, code: 'offline', message: 'CCN did not answer as expected. Please try again in a moment.' };
  }
  // ---------- the one login ----------
  const PAGE = location.origin + location.pathname.replace(/index\.html$/, '');      // this page's own address, which stands in the website's table
  const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
  async function signIn(out) {                               // out: whoever is signed in on the website is signed out there first
    const state = random(), secret = random();
    try {
      const asked = { secret, rest: location.search + location.hash, t: Date.now() }; localStorage.setItem(ASKED + state, JSON.stringify(asked));
      const challenge = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))));
      history.replaceState({ ccnAsked: true }, ''); history.pushState(null, '');      // the sign-in takes the place after this page's own, so that this page can be gone back to
      localStorage.setItem(ASKED + state, JSON.stringify({ ...asked, place: history.length }));
      const enter = '/enter?' + new URLSearchParams({ application: APP, page: PAGE, state, challenge, u: '1' });      // whoever is signed in on the website comes straight back; anyone else is asked there for the name and password
      location.replace(SERVER + (out ? '/logout?' + new URLSearchParams({ next: enter }) : enter));
      return { ok: false, code: 'leaving', message: 'Going to the sign-in…' };
    } catch (e) { return { ok: false, code: 'again', message: 'This browser keeps nothing for this page, so you cannot be signed in here. A private window is often the cause.' }; }
  }
  function back() {                                          // at the opening of the page: what our website sent back, wiped from the address at once
    let mine = null;
    const m = /^#ccn-(?:code=([\w-]+)|(refused))&ccn-state=([\w-]+)$/.exec(location.hash);
    try {
      if (m) mine = JSON.parse(localStorage.getItem(ASKED + m[3]) || 'null');
      for (const k of Object.keys(localStorage)) if (k.startsWith(ASKED) && (m && k === ASKED + m[3] || !(JSON.parse(localStorage.getItem(k)).t > Date.now() - 36e5))) localStorage.removeItem(k);
    } catch (e) {}
    if (!m) return null;
    history.replaceState({ ccnAsked: true }, '', location.pathname + (mine ? mine.rest : location.search));      // whoever comes from the sign-in, however it ended, is not sent there again without a press
    if (!mine) return null;                                  // this browser asked for no such thing: it is not heeded
    if (m[2]) return { ok: false, code: 'refused', message: 'This application is not open to your account.' };
    return ask('/api/pass-key/enter', { code: m[1], secret: mine.secret, application: APP, page: PAGE }).then(({ ticket: t, ...j }) => { if (j.ok && t) keep(t); return j.ok ? home(mine.place, j) : j; });
  }
  function home(place, j) {                                  // signed in: back to the page that asked, so that Back never meets the spent sign-in; if the browser does not go, all goes on here
    const steps = history.length + 1 - place;
    if (!(steps > 0 && history.length < 50)) return j;
    history.go(-steps); return new Promise(r => { addEventListener('popstate', () => r(j), { once: true }); setTimeout(r, 4000, j); });      // popstate: the step stayed within this page, as it does when nobody had to press anything
  }
  let arrived = back();
  // ---------- the two signatures: ECDSA, P-256, SHA-256 ----------
  const bytes = hex => Uint8Array.from(hex.match(/../g) || [], x => parseInt(x, 16));
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  function unspell(s) {                                      // the letters back to bytes; none when they are not as the website writes them
    const out = []; let v = 0, n = 0;
    for (const c of s) { const i = LETTERS.indexOf(c); if (i < 0) return new Uint8Array(); v = v << 5 | i; n += 5; if (n >= 8) { n -= 8; out.push(v >> n); v &= (1 << n) - 1; } }
    return Uint8Array.from(n < 5 && !v ? out : []);
  }
  async function signed(word, what, signature, point) {
    if (!point || signature.length !== 64) return false;
    const key = await crypto.subtle.importKey('raw', bytes(point), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const w = new TextEncoder().encode('CCN pass-key ' + word + '\0'), m = new Uint8Array(w.length + what.length); m.set(w); m.set(what, w.length);
    return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, signature, m);
  }
  async function verify(text) {                              // null when it is ours, whole, unaltered and not cancelled
    let s = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); const ours = s.startsWith('CCN');
    const b = unspell((ours ? s.slice(3) : s).replace(/O/g, '0').replace(/[IL]/g, '1')), bad = no(ours ? 'altered' : 'not_ours');
    if (b.length < 83) return bad;                           // 18 of the identifier, a name, 64 of the signature
    const list = await ask('/api/pass-key/keys', {});
    if (!list.ok) return list;
    try {
      const body = b.slice(0, -64), id = hex(b.slice(0, 18)), { keys, cancelled } = list;
      if (!await signed('accepted', body, b.slice(-64), keys[b[0] * 256 + b[1]])) return bad;
      const proved = await Promise.all(cancelled.map(c => signed('cancelled', bytes(c.ident), bytes(c.signature), keys[c.signer])));
      if (proved.includes(false)) return no('unsure');
      return cancelled.some(c => c.ident === id) ? no('cancelled') : null;
    } catch (e) { return no('unsure'); }                     // no list, or a browser that cannot verify: nothing opens
  }
  const none = { ok: false, code: 'none', message: 'Please sign in.' };
  const ended = (j, asked) => { if (j.code === 'ended' && ticket() === asked) keep(''); return j; };   // a newer ticket, loaded meanwhile, is left alone
  const held = async (path, body) => { const t = ticket(); return t ? ended(await ask(path, body, true), t) : none; };
  return {
    KEEP, ticket,
    async load(text) {
      const refused = await verify(text); if (refused) return refused;
      const { ticket: t, ...j } = await ask('/api/pass-key/load', { pass_key: String(text) }); if (j.ok && t) keep(t); return SAY[j.code] ? no(j.code) : j;
    },
    signIn: () => signIn(false),
    async changeAccount() {
      if (ticket()) { const told = ask('/api/pass-key/forget', {}, true); keep(''); await Promise.race([told, new Promise(r => setTimeout(r, 1500))]); }
      return signIn(true);
    },
    async check() { const j = await arrived; arrived = null; return j || held('/api/pass-key/check', {}); },
    signOut: SERVER + '/logout',                             // out of the website, and so out of every application
    async forget() {                                         // this device lets go at once, whatever the answer: one that comes late must not wipe the next person's ticket
      if (!ticket()) return none;
      const asked = ask('/api/pass-key/forget', {}, true); keep(''); return asked;
    },
    read: request => held('/api/eye-witness/read', request),   // the Eye-Witness alone uses this
    tell(el, message) {                                      // the message in its place on the page, the address in it as a link
      const [before, after] = String(message || '').split(MAKE); el.textContent = before; if (after === undefined) return;
      const a = document.createElement('a'); a.href = MAKE; a.target = '_blank'; a.rel = 'noopener'; a.style.color = 'inherit'; a.textContent = MAKE.replace('https://', ''); el.append(a, after);
    }
  };
})();
