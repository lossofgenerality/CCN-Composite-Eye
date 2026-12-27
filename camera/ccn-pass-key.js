/* © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
   ccn-pass-key.js · one login for CCN's applications. Last updated 27 December 2026, 16:40 UTC.
   A page takes this file by <script src="ccn-pass-key.js" data-application="its id in our website's table"></script>, before
   any script of its own. The person signs in on the application's own page (ccn-sign-in.js) and never leaves it: enter() sends the
   name and the password to our website once and receives a ticket, which opens this application alone. The page then asks
   check(): {ok, opens, person}. forget() signs out. The password is never stored, logged or put in an address.

   THE HIDDEN WAY BACK: a pass-key pasted by hand. The person loads the pass-key once. Our website signs each pass-key twice: as accepted, when it is made, and as
   cancelled, when it ends. Both are verified here, with the website's public keys, before the pass-key is sent; the
   website then verifies them again and gives this device a ticket in exchange. Only the ticket is kept, under the application's own name (KEEP): the pass-key is
   never stored, logged, shown again or put in an address. CCN's pages stand at one web address, so they share the ticket.
   Every answer is {ok, opens, code, message}. Codes of a refused pass-key: "not_ours", "altered", "cancelled". With no
   connection the code is "offline", and "unsure" when the list of cancellations cannot be trusted: neither is a refusal,
   and the ticket stays, but nothing new opens. */
'use strict';
window.CCNPassKey = (() => {
  const SERVER = 'https://freeform.compdatanotes.com', APP = document.currentScript.dataset.application || '', KEEP = 'ccn-pass-ticket-' + APP, MAKE = SERVER + '/pass-key', LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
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
  async function enter(user, password) {
    const { ticket: t, ...j } = await ask('/api/pass-key/sign-in', { user, password, application: APP });
    if (j.ok && t) { if (ticket() && ticket() !== t) ask('/api/pass-key/forget', {}, true); keep(t); }      // the one before it ends
    return j;
  }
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
  async function check() {                                   // an answer about a ticket that this browser has let go meanwhile says nothing of who is here now: ask again
    const t = ticket(), j = await held('/api/pass-key/check', {}), now = ticket(); return now === t || !now && j.code === 'ended' ? j : check();
  }
  return {
    KEEP, ticket,
    async load(text) {
      const refused = await verify(text); if (refused) return refused;
      const { ticket: t, ...j } = await ask('/api/pass-key/load', { pass_key: String(text) }); if (j.ok && t) keep(t); return SAY[j.code] ? no(j.code) : j;
    },
    enter,
    check,
    show(id) {                                               // one's own published page, in a new tab: the ticket goes with it, in no address, so that nothing is asked again
      const f = document.createElement('form'); f.method = 'post'; f.action = SERVER + '/published/open'; f.target = '_blank'; f.rel = 'noopener'; f.hidden = true;
      for (const [name, value] of Object.entries({ id, ticket: ticket() || '' })) f.append(Object.assign(document.createElement('input'), { type: 'hidden', name, value }));
      document.body.append(f); f.submit(); f.remove();
    },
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
