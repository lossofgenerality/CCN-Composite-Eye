/* © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
   ccn-pass-key.js · one pass-key a person, for CCN's applications. Last updated 24 December 2026, 05:14 UTC.
   The person loads the pass-key once. Our website signs each pass-key twice: as accepted, when it is made, and as
   cancelled, when it ends. Both are verified here, with the website's public keys, before the pass-key is sent; the
   website then verifies them again and gives this device a ticket in exchange. Only the ticket is kept: the pass-key is
   never stored, logged, shown again or put in an address. CCN's pages stand at one web address, so they share the ticket.
   Every answer is {ok, opens, code, message}. Codes of a refused pass-key: "not_ours", "altered", "cancelled". With no
   connection the code is "offline", and "unsure" when the list of cancellations cannot be trusted: neither is a refusal,
   and the ticket stays, but nothing new opens. */
'use strict';
window.CCNPassKey = (() => {
  const SERVER = 'https://freeform.compdatanotes.com', KEEP = 'ccn-pass-ticket', MAKE = SERVER + '/pass-key', LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const SAY = {                                              // the website's own words, in ff_passkey.py
    not_ours: 'This is not a CCN pass-key. A pass-key begins with CCN- and is made at ' + MAKE,
    altered: 'This pass-key is incomplete, or it has been altered. Please copy the whole of it again, or make a new one at ' + MAKE,
    cancelled: 'This pass-key has been cancelled. A new one is made at ' + MAKE,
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
  const none = { ok: false, code: 'none', message: 'Please load your pass-key first.' };
  const ended = (j, asked) => { if (j.code === 'ended' && ticket() === asked) keep(''); return j; };   // a newer ticket, loaded meanwhile, is left alone
  const held = async (path, body) => { const t = ticket(); return t ? ended(await ask(path, body, true), t) : none; };
  return {
    ticket,
    async load(text) {
      const refused = await verify(text); if (refused) return refused;
      const { ticket: t, ...j } = await ask('/api/pass-key/load', { pass_key: String(text) }); if (j.ok && t) keep(t); return j;
    },
    check: () => held('/api/pass-key/check', {}),
    async forget() { const j = await held('/api/pass-key/forget', {}); if (j.ok) keep(''); return j; },
    read: request => held('/api/eye-witness/read', request),   // the Eye-Witness alone uses this
    tell(el, message) {                                      // the message in its place on the page, the address in it as a link
      const [before, after] = String(message || '').split(MAKE); el.textContent = before; if (after === undefined) return;
      const a = document.createElement('a'); a.href = MAKE; a.target = '_blank'; a.rel = 'noopener'; a.style.color = 'inherit'; a.textContent = MAKE.replace('https://', ''); el.append(a, after);
    }
  };
})();
