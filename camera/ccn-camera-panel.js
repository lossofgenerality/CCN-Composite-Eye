/* CCN Composite Eye · the camera, opened by a button and closed again: for a page whose main business is something else.
   © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
   A part of its own, for any CCN page, with camera/ccn-camera.js and .css (docs/camera-part.md):
     const panel = CCNCameraPanel(host, {onPhoto: file => …, camera: {…CCNCamera's own options}});
     button.onclick = panel.open;      panel.close();      panel.isOpen
   One press opens the viewfinder; "Take photo" gives one photo, as a File, and lets the camera go. file.full is the same view
   at the camera's largest size, for CCNCodes.read(file), or null. Where no live picture
   runs, "Take photo" opens the device's own camera instead. The part sends nothing and keeps nothing. */
function CCNCameraPanel(host, opt){
  const el = (tag, props={}) => Object.assign(document.createElement(tag), props), words = {take:"Take photo", close:"Close", ...opt.words};
  const view = el("div"), row = el("div",{className:"ccncam-row"}), take = el("button",{type:"button",className:opt.takeClass||"",textContent:words.take}), shut = el("button",{type:"button",className:opt.closeClass||"",textContent:words.close});
  const own = el("input",{type:"file",accept:"image/*",hidden:true}); own.setAttribute("capture","environment"); own.tabIndex=-1;
  row.append(take,shut,own); host.replaceChildren(view,row); host.hidden=true; row.style.cssText="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px";
  const cam = CCNCamera(view, {placeholder:"<b>Opening the camera…</b>", blocked:"<b>Camera blocked</b>Allow the camera in the browser's settings, or press "+words.take+" to use the device's own camera.", ...opt.camera});
  let open=false, busy=false;
  const two = n => String(n).padStart(2,"0"), stamp = d => d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+"-"+two(d.getHours())+two(d.getMinutes())+two(d.getSeconds());
  function close(){ open=false; host.hidden=true; cam.stop(); }
  async function start(){ if(open) return; open=true; host.hidden=false; host.scrollIntoView({block:"nearest"});
    if(!await cam.start() && open){ const b=view.querySelector(".ccncam-ph b"); if(b && b.textContent.startsWith("Opening")) b.textContent="No live camera here"; }
    if(document.hidden && cam.running) close(); }
  async function give(file){ close(); await opt.onPhoto(file); }
  take.onclick = async () => { if(busy) return; if(!cam.running){ own.click(); return; }
    busy=true; try{ const b=await cam.take(); if(b){ const full=await b.full; if(open) await give(Object.assign(new File([b],"photo-"+stamp(new Date())+".jpg",{type:b.type||"image/jpeg",lastModified:Date.now()}), {full})); } }finally{ busy=false; } };
  own.onchange = () => { const f=own.files && own.files[0]; own.value=""; if(f) give(f); };
  shut.onclick = close;
  document.addEventListener("visibilitychange", () => { if(document.hidden && open && cam.running) close(); });      // never left running behind another page, nor started there
  return {open:start, close, get isOpen(){ return open; }};
}
