/* © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
   ccn-sign-in.js · an application's own sign-in page: sign in, sign out, change of account, without leaving the application.
   Last updated 27 December 2026, 16:40 UTC. The same file serves CCN Composite Eye and CCN Camera. It stands after ccn-pass-key.js:
     <script src="ccn-sign-in.js" data-name="CCN Camera" data-icon="icons/icon.svg"></script>
     CCNSignIn.show(words)   the sign-in page, in place of everything else     CCNSignIn.wait()   the same, while the website is asked
     CCNSignIn.hide()        the application again, as it was left             CCNSignIn.out()    signed out, and the sign-in page
     CCNSignIn.done = answer => {}   called when somebody has signed in: {ok, opens, person}
   The password goes to CCN's website alone, over an encrypted connection, and is kept nowhere. */
'use strict';
window.CCNSignIn = (() => {
  const { name, icon } = document.currentScript.dataset, root = document.documentElement;
  document.head.insertAdjacentHTML('beforeend', `<style>
.ccn-shut body{margin:0!important;padding:0!important}.ccn-shut body>:not(.ccn-in){display:none!important}html:not(.ccn-shut) .ccn-in{display:none}
.ccn-in{--b:#eef1f4;--p:#fff;--i:#17202a;--m:#5d6977;--l:#8a96a3;--e:#b91c1c;min-height:100vh;min-height:100dvh;box-sizing:border-box;padding:24px 16px;display:grid;place-items:center;background:var(--b);color:var(--i);font:16px/1.5 "IBM Plex Sans",system-ui,sans-serif}
[data-theme=dark] .ccn-in{--b:#12171d;--p:#1a2129;--i:#e7ebef;--m:#a9b4bf;--l:#66727f;--e:#f87171}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .ccn-in{--b:#12171d;--p:#1a2129;--i:#e7ebef;--m:#a9b4bf;--l:#66727f;--e:#f87171}}
.ccn-in form{box-sizing:border-box;width:100%;max-width:400px;padding:32px 24px;background:var(--p);border-radius:16px;border-top:6px solid #FA8F2B;box-shadow:0 2px 14px #0002;text-align:center}
.ccn-in img{width:84px;height:84px;border-radius:20px}.ccn-in h1{margin:14px 0 20px;font-size:26px;line-height:1.2}
.ccn-in label{display:block;margin:14px 0 5px;text-align:left;font-weight:600;font-size:15px;color:var(--i);text-transform:none;letter-spacing:0}
.ccn-in.ccn-in input{box-sizing:border-box;width:100%;height:50px;padding:0 14px;font:inherit;font-size:17px;color:var(--i);background:var(--b);border:1px solid var(--l);border-radius:10px}
.ccn-in button{width:100%;height:52px;margin-top:22px;font:inherit;font-size:18px;font-weight:700;color:#17202B;background:#FA8F2B;border:0;border-radius:10px;cursor:pointer}
.ccn-in :is(input,button):focus-visible{outline:3px solid #FA8F2B;outline-offset:2px}.ccn-in button:disabled{opacity:.6}
.ccn-in p{margin:16px 0 0;color:var(--m);font-size:15px}.ccn-in p.bad{color:var(--e)}.ccn-in p:empty{display:none}.ccn-in.wait :is(label,input,button,.note){display:none}</style>`);
  const box = document.createElement('main'); box.className = 'ccn-in';
  box.innerHTML = `<form><img src="${icon}" alt=""><h1>${name}</h1>
<label for="ccn-u">User name</label><input id="ccn-u" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64" required>
<label for="ccn-p">Password</label><input id="ccn-p" name="password" type="password" autocomplete="current-password" maxlength="256" required>
<button>Sign in</button><p class="say" role="alert"></p><p class="note">Forgot your password? Please ask CCN for a new one.</p></form>`;
  const [user, word] = box.querySelectorAll('input'), button = box.querySelector('button'), say = box.querySelector('.say');
  const page = (words, bad, wait) => { if (!box.isConnected) document.body.append(box); box.classList.toggle('wait', !!wait); say.textContent = words || ''; say.classList.toggle('bad', !!bad); root.classList.add('ccn-shut'); };
  const me = {
    done() {}, show: words => page(words, true), wait: () => page('One moment…', false, true), hide: () => root.classList.remove('ccn-shut'),
    async out() { user.value = word.value = ''; page(); scrollTo(0, 0); await CCNPassKey.forget(); }
  };
  box.firstChild.addEventListener('submit', async e => {
    e.preventDefault(); button.disabled = true; page('One moment…');
    const j = await CCNPassKey.enter(user.value.trim(), word.value); button.disabled = false; word.value = '';
    if (!j.ok) { page(j.message, true); return word.focus(); }
    me.hide(); me.done(j);
  });
  return me;
})();
