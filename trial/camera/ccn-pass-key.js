/* © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
   ccn-pass-key.js · one pass-key for CCN Composite Eye and CCN Camera. Last updated 23 December 2026, 21:48 UTC.
   The person loads the pass-key once. Our website gives this device a ticket in exchange, and only the ticket is kept:
   the pass-key is never stored, logged, shown again or put in an address. Both pages stand at one web address, so they
   share the ticket. Every answer is {ok, opens, code, message}; with no connection the code is "offline", which is not
   a refusal: the ticket stays. */
'use strict';
window.CCNPassKey = (() => {
  const SERVER = 'https://freeform.compdatanotes.com', KEEP = 'ccn-pass-ticket';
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
  const none = { ok: false, code: 'none', message: 'Please load your pass-key first.' };
  const ended = (j, asked) => { if (j.code === 'ended' && ticket() === asked) keep(''); return j; };   // a newer ticket, loaded meanwhile, is left alone
  const held = async (path, body) => { const t = ticket(); return t ? ended(await ask(path, body, true), t) : none; };
  return {
    ticket,
    async load(text) { const { ticket: t, ...j } = await ask('/api/pass-key/load', { pass_key: String(text || '') }); if (j.ok && t) keep(t); return j; },
    check: () => held('/api/pass-key/check', {}),
    async forget() { const j = await held('/api/pass-key/forget', {}); if (j.ok) keep(''); return j; },
    read: request => held('/api/eye-witness/read', request)    // the Eye-Witness alone uses this
  };
})();
