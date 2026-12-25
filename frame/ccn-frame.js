/* CCN page frame: one head, one Update, one Install, one light and dark switch, one foot and one offline store for every CCN page.
   © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
   How a page takes it: docs/page-frame.md. The tag of this file, written by frame/ccn_frame.py, carries the page's build, the name
   of its own offline store and, where a page shows pages made in it, the scripts that may run (data-scripts). */
const CCNFrame = (() => {
  const doc=document, root=doc.documentElement, tag=doc.currentScript, build=tag.dataset.build||"", store=tag.dataset.store||"";
  const KEY="ccn-theme", OLD="ccn-composite-eye-theme", night=matchMedia("(prefers-color-scheme:dark)");
  const el=(name, cls, text)=>{ const e=doc.createElement(name); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };
  const kept=()=>{ try{ const t=localStorage.getItem(KEY)||localStorage.getItem(OLD); return t==="dark"||t==="light" ? t : ""; }catch(e){ return ""; } };
  const keep=t=>{ try{ localStorage.setItem(KEY,t); return true; }catch(e){ try{ history.replaceState({...history.state,[KEY]:t},""); }catch(e2){} return false; } };      // nothing may be kept: the choice then lasts while this page is open, and through Update
  const paint=()=>{ root.dataset.theme = kept() || chosen || (night.matches ? "dark" : "light"); };      // before anything is drawn
  let chosen=""; { const q=new URLSearchParams(location.search).get(KEY), h=history.state && history.state[KEY], t=q||h; if(t==="dark"||t==="light") chosen=t; } paint();

  // A page that shows pages made in it (settings "preview") cannot name their scripts beforehand: only those that carry this
  // number, new at every opening, may run. Everything else is fixed in the page's own policy.
  let nonce="";
  if(tag.dataset.scripts!=null){ nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
    tag.after(Object.assign(el("meta"),{httpEquiv:"Content-Security-Policy", content:`script-src 'self' 'wasm-unsafe-eval' 'nonce-${nonce}' ${tag.dataset.scripts}`})); }

  let opt={}, note, noteText, noteBtn, clock, armed=0;
  function say(text, act, press, stay){      // one line under the head, with one button at most
    clearTimeout(clock); note.hidden=!text; noteText.textContent=text||""; noteBtn.hidden=!act; noteBtn.textContent=act||""; noteBtn.onclick=press||null;
    if(text && !act && !stay) clock=setTimeout(()=>say(""), 9000);
  }

  // UPDATE: the app is fetched anew, on the user's click (GitHub ccn-hoshino-and-colleagues, common/app-delivery.md, 7). Without a
  // connection nothing is changed; what the user has typed or chosen on this device is kept; only this page's own store is emptied.
  const here=()=>location.origin+location.pathname.replace(/[^/]*$/,"");
  const inHere=u=>u.startsWith(here());
  async function update(){
    if(!/^https?:$/.test(location.protocol)) return say("Updating needs the page's web address.");
    const wait=opt.busy && opt.busy(); if(wait) return say(typeof wait==="string" ? wait : "Something is still running. Let it finish, then update.");
    const lose=opt.unsaved && opt.unsaved(); if(lose && Date.now()-armed>20000){ armed=Date.now(); return say(typeof lose==="string" ? lose : "Updating empties this page. Press Update again to go on."); }
    say("Updating…","",null,true);
    try{ const r=await fetch(location.pathname+"?u="+Date.now(),{cache:"no-store"}); if(!r.ok) throw 0; }catch(e){ return say(navigator.onLine===false ? "No connection: nothing was changed. Please try again online." : "Nothing was changed: the page could not be fetched. Please open its address again; you may have to sign in."); }
    const own=new Set([...performance.getEntriesByType("resource").map(e=>e.name).filter(inHere), location.origin+location.pathname, here()+"manifest.webmanifest", here()+"sw.js"]);
    try{ if(store) for(const k of await caches.keys()) if(k.startsWith(store)) await caches.delete(k); }catch(e){}
    try{ const reg=await navigator.serviceWorker?.getRegistration(); if(reg && reg.scope===here()) await reg.unregister(); }catch(e){}
    await Promise.all([...own].map(u=>fetch(u,{cache:"reload"}).catch(()=>{})));
    const q=new URLSearchParams(location.search); q.set("reinstall",Date.now()); if(chosen && !kept()) q.set(KEY,chosen); location.replace(location.pathname+"?"+q+location.hash);
  }
  async function newer(){
    if(!/^https?:$/.test(location.protocol) || doc.visibilityState!=="visible") return;
    try{ const m=(await (await fetch(location.pathname+"?u="+Date.now(),{cache:"no-store"})).text()).match(/data-build="([^"]+)"/);
      if(m && m[1]!==build && note.hidden) say(`A newer version of ${opt.name} is ready.`,"Update now",update); }catch(e){}
  }

  // INSTALL
  const alone=()=>matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: window-controls-overlay)").matches || navigator.standalone===true;
  let offer=null, installBtn=null;
  addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); offer=e; });
  addEventListener("appinstalled", ()=>{ offer=null; if(installBtn) installBtn.hidden=true; if(note) say("Installed: "+opt.name+" now has its own icon."); });
  function how(){
    const ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1);
    return ios ? "Tap Share (the square with the arrow), then Add to Home Screen, then Add."
      : /Android/.test(ua) ? "Open the browser's menu (three dots), then Add to Home screen, then Install."
      : /Firefox/.test(ua) ? "Firefox does not install web apps. Open this page in Chrome, Edge or Safari."
      : /Macintosh/.test(ua) && !/Chrome|Chromium|Edg/.test(ua) ? "Choose File, then Add to Dock."
      : /Edg\//.test(ua) ? "Open the browser's menu, then More tools, then Apps, and choose Install this site as an app."
      : "Open the browser's menu (three dots), then Cast, save and share, then Install page as app.";
  }
  async function install(){
    if(!offer) return say(how()+(opt.after?" "+opt.after:""),"Close",()=>say(""));
    const o=offer; offer=null; o.prompt(); try{ await o.userChoice; }catch(e){}
  }

  /* CCNFrame.setup({name, sub, logo, owner, updated, light, busy, unsaved, tools}), called once, where the page's <header class="ccnf">
     and <footer class="ccnf"> already stand. Only name is needed. A page whose title and lines stand in it already gives them as `brand`, and its picture as `logo`; `watch: false` where the page
     looks for a newer version by itself. A page without a web address (a preview) shows neither Install nor Update. */
  function setup(settings){
    opt=settings; const head=doc.querySelector("header.ccnf"), foot=doc.querySelector("footer.ccnf"), row=el("div","ccnf-row"), brand=el("div","ccnf-brand"), words=el("div"), tools=el("div","ccnf-tools");
    if(opt.logo instanceof Element){ opt.logo.classList.add("ccnf-mark"); opt.logo.removeAttribute("style"); brand.append(opt.logo); }
    else if(opt.logo && opt.logo.text){ const m=el("span","ccnf-mark",opt.logo.text); m.setAttribute("aria-hidden","true"); brand.append(m); }
    else brand.append(Object.assign(el("img","ccnf-mark"),{src:opt.logo||"icons/icon.svg", alt:"", width:56, height:56}));
    if(opt.brand) words.append(opt.brand); else{ words.append(el("h1","",opt.name)); if(opt.sub) words.append(el("p","ccnf-sub",opt.sub)); } brand.append(words);
    const button=(text, press, main)=>{ const b=el("button","ccnf-b"+(main?" main":""),text); b.type="button"; b.onclick=press; return b; };
    installBtn=button("Install",install); installBtn.hidden = alone() || location.protocol!=="https:"; tools.append(installBtn);
    if(opt.light){ chosen="light"; root.dataset.theme="light"; }      // a page without dark colours of its own
    else{ const sw=button("",()=>{ chosen=root.dataset.theme==="dark"?"light":"dark"; keep(chosen); show(); });
      const show=()=>{ paint(); const next=root.dataset.theme==="dark"?"Light":"Dark"; sw.textContent=next; sw.setAttribute("aria-label",`Use the ${next.toLowerCase()} colours`); };
      night.addEventListener("change",show); addEventListener("storage",e=>{ if(e.key===KEY) show(); }); show(); tools.append(sw); }
    tools.append(...(opt.tools||[]));
    const up=button("Update",update,true); up.title=`Fetch the newest version. This is build ${build}.`; up.hidden=!/^https?:$/.test(location.protocol); row.append(brand,tools,up);
    note=el("div","ccnf-note"); note.hidden=true; noteText=el("p"); noteText.setAttribute("role","status"); noteBtn=el("button","ccnf-b"); noteBtn.type="button"; note.append(noteText,noteBtn);
    head.replaceChildren(row,note);
    if(foot) foot.replaceChildren(el("p","",`Build ${build}`+(opt.updated?` · last updated ${opt.updated}`:"")), el("p","",`© ${opt.owner||"Computational Classnotes"} · All rights reserved. No copying or cloning without written permission.`), ...(opt.foot||[]));
    const q=new URLSearchParams(location.search); if(q.has("reinstall")){ q.delete("reinstall"); q.delete(KEY); window.history.replaceState(chosen && !kept() ? {[KEY]:chosen} : null,"",location.pathname+(q.size||[...q].length?"?"+q:"")+location.hash); say(opt.fresh || `This is the newest version: build ${build}.`); }
    if(store && "serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")) navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{});
    if(opt.watch!==false){ newer(); doc.addEventListener("visibilitychange",newer); setInterval(newer,30*60*1000); }
  }
  return {setup, say:t=>say(t), update, build, nonce};
})();
