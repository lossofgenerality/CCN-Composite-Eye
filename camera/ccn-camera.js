/* CCN Composite Eye · the camera: viewfinder, zoom, torch, tap to focus, camera switch and shutter.
   © Computational Classnotes · CC BY-NC-SA 4.0
   A part of its own, for any CCN page, with camera/ccn-camera.css (docs/camera-part.md):
     const cam = CCNCamera(box, {busy: () => false, placeholder: "…", blocked: "…", sound: true});
     await cam.start();          true when the live picture runs; false when there is no camera or it was refused
     const photo = await cam.take();   a JPEG of exactly what the viewfinder shows; null when no camera runs
                                 photo.full: the promise of the same view at the camera's largest size, for the code reader; null when there is none larger
     cam.show(photo);  cam.live();  cam.stop();   show a still; go back to the live picture; let the camera go
   The part only takes pictures. It sends nothing, keeps nothing and asks for no key. */
function CCNCamera(box, opt={}){
  const isBusy = opt.busy || (() => false), sound = opt.sound !== false;
  const el = (tag, cls, props={}) => Object.assign(document.createElement(tag), {className:cls}, props);
  const tool = (cls, name, svg) => { const b=el("button", "ccncam-tool "+cls, {type:"button", title:name, innerHTML:svg}); b.setAttribute("aria-label",name); return b; };
  box.classList.add("ccncam");
  const video=el("video","ccncam-video",{autoplay:true,playsInline:true,muted:true,hidden:true}), shot=el("img","ccncam-shot",{alt:"Captured photo",hidden:true});
  video.setAttribute("playsinline","");
  const ph=el("div","ccncam-ph",{innerHTML:opt.placeholder||"<b>No photo yet</b>"}), focusRing=el("div","ccncam-focus");
  const camTools=el("div","ccncam-tools",{hidden:true});
  const flipBtn=tool("ccncam-flip","Switch camera",`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-3l-2-3H9L7 7H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1z"/><path d="M9 13.5a3 3 0 0 1 5.2-2"/><path d="M15 12.5a3 3 0 0 1-5.2 2"/><path d="M14.5 9.5v2h-2"/><path d="M9.5 16.5v-2h2"/></svg>`);
  const torchBtn=tool("ccncam-torch","Torch",`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>`);
  torchBtn.hidden=true; torchBtn.setAttribute("aria-pressed","false"); camTools.append(flipBtn,torchBtn);
  const zoomBar=el("div","ccncam-zoombar",{hidden:true}), zoomOut=el("button","ccncam-zbtn",{type:"button",textContent:"−"}), zoomMore=el("button","ccncam-zbtn",{type:"button",textContent:"+"});
  const zoomIn=el("input","ccncam-zoom",{type:"range",min:1,max:4,step:0.1,value:1}), zoomVal=el("span","ccncam-zval",{textContent:"1.0×"});
  zoomOut.setAttribute("aria-label","Zoom out"); zoomMore.setAttribute("aria-label","Zoom in"); zoomIn.setAttribute("aria-label","Zoom");
  zoomBar.append(zoomOut,zoomIn,zoomMore,zoomVal);
  box.replaceChildren(el("span","ccncam-corners"), ph, video, shot, focusRing, camTools, zoomBar);

  // The camera is asked for its largest usual frame, since every dot more on a bar code is distance gained; a small device, or one
  // that cannot keep the large picture moving, has 1920 by 1080. The photo itself stays at 1920 (PHOTO), as the reader of text wants it.
  const LARGE = {width:opt.width||3840, height:opt.height||2160}, LIGHT = {width:1920, height:1080}, PHOTO = 1920;
  let light = !opt.width && (navigator.deviceMemory||8) < 4;
  let stills = null;      // {capture, width, height, off} when the browser can take a true still larger than the frame
  let stream=null, turn=0, shotUrl="";
  let track=null, hwZoom=null, zoom=1;   // hwZoom = {min,max,step} when the camera can zoom optically/natively
  let facing="environment", torchOn=false, caps={};
  const controls = on => { zoomBar.hidden=!on; camTools.hidden=!on; };
  const release = () => { if(stream) stream.getTracks().forEach(t=>t.stop()); stream=null; track=null; stills=null; };
  const ask = size => navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:size.width},height:{ideal:size.height}},audio:false});
  async function open(){
    if(light) return ask(LIGHT);
    try{ return await ask(LARGE); }catch(e){ if(e && ["NotAllowedError","NotFoundError","SecurityError"].includes(e.name)) throw e; light=true; return ask(LIGHT); }
  }
  // Under 8 pictures a second is more than a dim room: the device cannot carry so large a frame
  function watch(mine){
    if(light || !video.requestVideoFrameCallback) return;
    setTimeout(()=>{ let first=null, last=null; const count=(now,m)=>{ last={now, n:m.presentedFrames}; first=first||last; if(mine===turn) video.requestVideoFrameCallback(count); };
      const usable=()=>mine===turn && !document.hidden && !video.hidden && !isBusy() && Math.max(video.videoWidth,video.videoHeight)>PHOTO;
      if(!usable()) return; video.requestVideoFrameCallback(count);
      setTimeout(()=>{ if(usable() && first && (last.n-first.n)*1000 < 8*(last.now-first.now)){ light=true; start(); } },2500); },1000);
  }
  async function prepareStill(mine){
    if(!window.ImageCapture || !track) return;
    try{ const capture=new ImageCapture(track), can=await capture.getPhotoCapabilities(), width=can.imageWidth?.max, height=can.imageHeight?.max;
      if(mine===turn && width && height && capture.takePhoto) stills={capture, width, height, off:(can.fillLightMode||[]).includes("off")}; }catch(e){}
  }
  async function start(){
    if(!navigator.mediaDevices?.getUserMedia) return false;
    const mine=++turn;
    try{
      release();
      const got = await open();
      if(mine!==turn){ got.getTracks().forEach(t=>t.stop()); return false; }      // stopped, or started again, while the question was open
      stream=got; video.srcObject=stream; video.hidden=false; ph.hidden=true; shot.hidden=true;
      track = stream.getVideoTracks()[0];
      caps = track.getCapabilities ? track.getCapabilities() : {};
      hwZoom=null; torchOn=false; held=false; torchBtn.setAttribute("aria-pressed","false");
      torchBtn.hidden = !caps.torch;
      if(caps.zoom && caps.zoom.max > caps.zoom.min){
        hwZoom = {min:caps.zoom.min, max:Math.min(caps.zoom.max, 10), step:caps.zoom.step||0.1};
        zoomIn.min=hwZoom.min; zoomIn.max=hwZoom.max; zoomIn.step=hwZoom.step;
        zoom = (track.getSettings && track.getSettings().zoom) || hwZoom.min;
      } else { zoomIn.min=1; zoomIn.max=4; zoomIn.step=0.1; zoom=1; }
      controls(true); setZoom(zoom); prepareStill(mine); watch(mine);
      // the switch is offered only where more than one camera exists
      try{ const devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput"); flipBtn.hidden = devs.length<2; }catch(e){}
      return true;
    }catch(e){
      if(mine!==turn) return false;
      release(); video.hidden=true; controls(false); if(shot.hidden) ph.hidden=false;
      if(e && e.name==="NotAllowedError" && opt.blocked) ph.innerHTML=opt.blocked;
      return false;
    }
  }
  function stop(){ turn++; release(); video.srcObject=null; video.hidden=true; controls(false); if(shot.hidden) ph.hidden=false; }
  flipBtn.onclick = ()=>{ if(isBusy()) return; facing = facing==="environment" ? "user" : "environment"; start(); };
  torchBtn.onclick = async ()=>{
    if(!track) return; torchOn=!torchOn;
    try{ await track.applyConstraints({advanced:[{torch:torchOn}]}); }catch(e){ torchOn=false; }
    torchBtn.setAttribute("aria-pressed", String(torchOn));
  };
  // Tap to focus, where the phone allows it
  let tap=null, held=false;
  async function focusAt(e){
    const r=box.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    focusRing.style.left=(x*100)+"%"; focusRing.style.top=(y*100)+"%";
    focusRing.classList.remove("on"); void focusRing.offsetWidth; focusRing.classList.add("on");
    if(!track) return;
    const modes=caps.focusMode||[], adv={};
    if(caps.pointsOfInterest!==undefined || "pointsOfInterest" in (track.getSettings?.()||{})) adv.pointsOfInterest=[{x,y}];
    if(modes.includes("single-shot")) { adv.focusMode="single-shot"; held=true; } else if(modes.includes("continuous")) adv.focusMode="continuous";
    if(Object.keys(adv).length){ try{ await track.applyConstraints({advanced:[adv]}); }catch(err){} }
  }
  // The viewfinder takes the camera's own shape, so the live picture fills it edge to edge
  // (and takes it again when the phone is turned)
  for(const t of ["loadedmetadata","resize"]) video.addEventListener(t, ()=>{ if(video.videoWidth && video.videoHeight) box.style.aspectRatio = video.videoWidth + " / " + video.videoHeight; });
  const digitalZoom = () => hwZoom ? 1 : zoom;
  async function setZoom(v){
    const lo=+zoomIn.min, hi=+zoomIn.max;
    zoom = Math.min(hi, Math.max(lo, +v));
    zoomIn.value = zoom; zoomVal.textContent = zoom.toFixed(1) + "×";
    const mirror = facing==="user" ? "scaleX(-1)" : "";
    if(hwZoom && track){ video.style.transform = mirror; try{ await track.applyConstraints({advanced:[{zoom}]}); }catch(e){} }
    else video.style.transform = (mirror + (zoom > 1 ? " scale(" + zoom + ")" : "")).trim();
  }
  const zoomStep = () => hwZoom ? Math.max(hwZoom.step, (hwZoom.max-hwZoom.min)/20) : 0.25;
  zoomIn.addEventListener("input", ()=>setZoom(zoomIn.value));
  zoomMore.onclick = ()=>setZoom(zoom + zoomStep());
  zoomOut.onclick = ()=>setZoom(zoom - zoomStep());
  // Pinch to zoom on touch screens, Ctrl/⌘ + scroll wheel on a computer
  const pts=new Map(); let pinch0=0, zoom0=1;
  const idle = () => !stream || video.hidden;
  box.addEventListener("pointerdown", e=>{ if(idle() || e.target.closest(".ccncam-tools,.ccncam-zoombar")) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); tap = pts.size===1 ? {x:e.clientX,y:e.clientY,t:Date.now()} : null; if(pts.size===2){ const [a,b]=[...pts.values()]; pinch0=Math.hypot(a.x-b.x,a.y-b.y); zoom0=zoom; } });
  box.addEventListener("pointermove", e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(pts.size===2 && pinch0){ const [a,b]=[...pts.values()]; setZoom(zoom0 * Math.hypot(a.x-b.x,a.y-b.y)/pinch0); } });
  box.addEventListener("pointerup", e=>{ if(tap && pts.size===1 && Date.now()-tap.t<350 && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<12) focusAt(e); tap=null; });
  ["pointerup","pointercancel","pointerleave"].forEach(t=>box.addEventListener(t, e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch0=0; if(t!=="pointerup") tap=null; }));
  box.addEventListener("wheel", e=>{ if(idle() || !(e.ctrlKey||e.metaKey)) return; e.preventDefault(); setZoom(zoom * (e.deltaY<0 ? 1.08 : 1/1.08)); }, {passive:false});

  // A tiny kawaii shutter sound: a soft click, then a rising "pi-pi" chime (E5, A5) with a soft sparkle (E6), about 0.36 s;
  // an octave lower than the first version (owner, 29 November 2026, 01:57: "the pitch is too high").
  // Made with Web Audio in the page itself: no sound file, nothing downloaded.
  let audioCtx=null;
  function kawaiiShutter(){
    try{
      audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
      if(audioCtx.state==="suspended") audioCtx.resume();
      const t=audioCtx.currentTime, out=audioCtx.createGain(); out.gain.value=0.22; out.connect(audioCtx.destination);
      // the click: a very short burst of filtered noise
      const n=audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate*0.03), audioCtx.sampleRate), d=n.getChannelData(0);
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
      const src=audioCtx.createBufferSource(); src.buffer=n;
      const bp=audioCtx.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=1500; bp.Q.value=0.8;
      src.connect(bp); bp.connect(out); src.start(t);
      // the chime: two rising notes and a high sparkle
      [[659.3,0.04,0.10],[880,0.13,0.12],[1318.5,0.24,0.12]].forEach(([f,at,len],k)=>{
        const o=audioCtx.createOscillator(), g=audioCtx.createGain();
        o.type = k===2 ? "sine" : "triangle"; o.frequency.setValueAtTime(f, t+at);
        if(k<2) o.frequency.exponentialRampToValueAtTime(f*1.06, t+at+len);
        g.gain.setValueAtTime(0.0001, t+at); g.gain.exponentialRampToValueAtTime(k===2?0.25:0.6, t+at+0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t+at+len);
        o.connect(g); g.connect(out); o.start(t+at); o.stop(t+at+len+0.02);
      });
    }catch(e){}
  }

  const jpeg = c => new Promise(res=>c.toBlob(res,"image/jpeg",0.92));
  function cut(src, x, y, w, h, most){
    const c=document.createElement("canvas"), k=Math.min(1, most/Math.max(w,h)); c.width=Math.max(1,Math.round(w*k)); c.height=Math.max(1,Math.round(h*k));
    const g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.drawImage(src,x,y,w,h,0,0,c.width,c.height); return c;
  }
  const grey = c => { const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data, o=new Float32Array(c.width*c.height); for(let i=0;i<o.length;i++) o[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11; return o; };
  // Where the video's view lies in the still, which often sees more than the video does: {x, y, w, h} in the still's dots, or null
  // where the two do not plainly show the same thing
  function place(frame, still){
    const fw=frame.width, fh=frame.height, sw=still.width, sh=still.height; if((fw>fh)!==(sw>sh)) return null;
    const a=cut(frame,0,0,fw,fh,72), A=grey(a), aw=a.width, ah=a.height, b=cut(still,0,0,sw,sh,288), B=grey(b), bw=b.width, bh=b.height;
    let mA=0; for(const v of A) mA+=v/A.length; let vA=0; for(const v of A) vA+=(v-mA)**2; if(vA/A.length<16) return null;      // a blank wall proves nothing
    let best=0, at=null; const most=Math.min(1,(bh/bw)/(fh/fw));
    for(let k=most;k>.55;k-=.02){ const w=k*bw, h=w*fh/fw, t=w/aw;
      for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){ const x0=(bw-w)/2+dx*t, y0=(bh-h)/2+dy*t; let s=0, s2=0, c=0, m=0;
        for(let y=1;y<ah;y+=2) for(let x=1;x<aw;x+=2){ const X=(x0+(x+.5)*t)|0, Y=(y0+(y+.5)*t)|0; if(X<0||Y<0||X>=bw||Y>=bh) continue; const v=B[Y*bw+X]; s+=v; s2+=v*v; c+=v*(A[y*aw+x]-mA); m++; }
        const r=c/Math.sqrt(Math.max(1,(s2-s*s/m)*vA*(m/A.length))); if(r>best){ best=r; at={x:x0*sw/bw, y:y0*sh/bh, w:w*sw/bw, h:h*sh/bh}; } } }
    return best>.85 ? at : null;
  }
  // A true still, for a camera whose frame is small; the view asked for is in parts of the frame. Null when it fails, is late or shows something else
  async function takeStill(frame, view){
    const s=stills, k=s && Math.min(1, 4096/Math.max(s.width,s.height)); let late;
    try{
      const got = await Promise.race([s.capture.takePhoto({imageWidth:Math.round(s.width*k), imageHeight:Math.round(s.height*k), ...(s.off && !torchOn ? {fillLightMode:"off"} : {})}), new Promise((_,no)=>{ late=setTimeout(()=>no(new Error("late")),3000); })]);
      const bmp=await createImageBitmap(got);
      try{ const p=place(frame,bmp); if(!p) return null; const x=Math.max(0,Math.round(p.x+view.x*p.w)), y=Math.max(0,Math.round(p.y+view.y*p.h));      // whole dots, as in take()
        return await jpeg(cut(bmp,x,y,Math.min(bmp.width-x,Math.round(view.w*p.w)),Math.min(bmp.height-y,Math.round(view.h*p.h)),4096)); }finally{ bmp.close?.(); }
    }catch(e){ if(stills===s) stills=null; return null; }finally{ clearTimeout(late); }      // a camera that failed once is not asked again
  }
  // Capture exactly what the viewfinder shows (fill + digital zoom)
  async function take(){
    if(sound) kawaiiShutter();
    if(!stream || !video.videoWidth) return null;
    const vw=video.videoWidth, vh=video.videoHeight, cw=video.clientWidth||vw, ch=video.clientHeight||vh;
    const scale = Math.max(cw/vw, ch/vh) * digitalZoom();
    // whole dots only, and the whole frame where the viewfinder shows all but its very edge: a copy between the dots blurs the finest bars
    const near = (part, all) => part > all*.985 ? all : Math.round(part), sw = near(cw/scale, vw), sh = near(ch/scale, vh);
    const x=Math.round((vw-sw)/2), y=Math.round((vh-sh)/2), most=Math.max(vw,vh), whole=cut(video,x,y,sw,sh,Infinity), larger=Math.max(sw,sh)>PHOTO*1.05;
    const wantStill = stills && Math.max(stills.width,stills.height) > most*1.3;
    const still = wantStill ? takeStill(cut(video,0,0,vw,vh,288), {x:x/vw, y:y/vh, w:sw/vw, h:sh/vh}) : null, frame = larger ? jpeg(whole) : null;
    const photo = await jpeg(larger ? cut(whole,0,0,whole.width,whole.height,PHOTO) : whole);
    if(photo) photo.full = still || frame ? Promise.resolve(still).then(s=>s||frame).catch(()=>null) : null;
    return photo;
  }
  // The live picture stays until the still is ready to be seen, so that the frame is never dark between the two
  let shown=0;
  async function show(blob){
    const mine=++shown, old=shotUrl; controls(false); shotUrl=URL.createObjectURL(blob); shot.src=shotUrl; if(old) URL.revokeObjectURL(old);
    try{ await shot.decode(); }catch(e){}
    if(mine===shown){ shot.hidden=false; video.hidden=true; ph.hidden=true; }
  }
  // A tap holds the focus at one distance; the next photo may be at another, so the camera goes back to finding it by itself
  function live(){ shown++; if(!stream) return; shot.hidden=true; video.hidden=false; controls(true);
    if(held){ held=false; if((caps.focusMode||[]).includes("continuous")) track.applyConstraints({advanced:[{focusMode:"continuous"}]}).catch(()=>{}); } }
  return {start, stop, take, show, live, get running(){ return !!stream; }};
}
