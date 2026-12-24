/* CCN Composite Eye · the eye at work: what is happening now, in plain words, while the facets of the eye light one after another.
   © Computational Classnotes · CC BY-NC-SA 4.0
   A part of its own, for any CCN page (docs/camera-part.md, 6a). It lies over a box, a photo or an empty one, and does not darken it.
     const eye = CCNProgress(box, {stages: [{name:"Codes"}, {name:"Whole photo", area:[0,1]}]});
     eye.start("Looking for bar codes");   eye.say("Reading the text");   what is happening now
     eye.done(0);  eye.done(0, false);     a stage has truly ended, or has failed; its area of the box, top to foot, stays lit
     eye.finish();  eye.stop();            all lit once and gone; or gone at once
   Only what the page reports is shown: real stages and the seconds gone by, never a percentage. */
function CCNProgress(box, opt={}){
  const doc=box.ownerDocument, win=doc.defaultView, stages=opt.stages||[], COLOURS=[[250,143,43],[255,190,92],[255,122,162],[25,179,166]];      // CCN's orange, its light, the camera's pink, the teal of the marks
  if(!doc.getElementById("ccnprog-style")) doc.head.append(Object.assign(doc.createElement("style"), {id:"ccnprog-style", textContent:`
.ccnprog{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden;border-radius:inherit;opacity:0;transition:opacity .25s}.ccnprog.on{opacity:1}
.ccnprog canvas{position:absolute;inset:0;width:100%;height:100%}
.ccnprog-card{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100% - 20px);padding:8px 12px 9px;border-radius:14px;background:rgba(255,255,255,.94);color:#17202B;box-shadow:0 2px 14px rgba(0,0,0,.22);font:500 .92rem/1.35 var(--body,system-ui,sans-serif)}
.ccnprog-now{display:flex;gap:12px;justify-content:space-between;align-items:baseline}.ccnprog-sec{color:#5d6977;font-weight:400;font-size:.82rem;font-variant-numeric:tabular-nums;white-space:nowrap}
.ccnprog-stages{display:flex;flex-wrap:wrap;gap:3px 11px;margin:5px 0 0;padding:0;list-style:none;font-size:.76rem;font-weight:400;color:#5d6977}
.ccnprog-stages li{display:flex;align-items:center;gap:5px;white-space:nowrap}.ccnprog-stages li::before{content:"";width:11px;height:12px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:#c9d0d8}
.ccnprog-stages li.yes{color:#17202B}.ccnprog-stages li.yes::before{background:#FA8F2B}.ccnprog-stages li.no{color:#b2342a}.ccnprog-stages li.no::before{background:#b2342a}`}));
  const el=(tag,cls)=>Object.assign(doc.createElement(tag),{className:cls});
  let root=null, canvas, g, now, sec, items, began=0, frame=0, ending=0, state=[], cells=[], lit=[], W=0, H=0, last=0;
  const still = () => win.matchMedia("(prefers-reduced-motion:reduce)").matches;
  // The facets: a honeycomb laid on a dome, so that they are large in the middle and close together at the rim, as in an insect's eye
  function lay(){
    const dpr=Math.min(2,win.devicePixelRatio||1); W=box.clientWidth; H=box.clientHeight; canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr); g.setTransform(dpr,0,0,dpr,0,0);
    const R=Math.min(W,H)*0.485, s=R/7.2, cx=W/2, cy=H/2, dome=(x,y)=>{ const r=Math.hypot(x,y); if(!r) return [cx,cy]; const k=Math.sin(Math.min(1,r/(R*1.16))*Math.PI/2)*R/r; return [cx+x*k, cy+y*k]; };
    cells=[]; for(let q=-9;q<=9;q++) for(let r=-9;r<=9;r++){ const x=s*Math.sqrt(3)*(q+r/2), y=s*1.5*r, d=Math.hypot(x,y)/R; if(d>1.02) continue;
      const pts=[]; for(let i=0;i<6;i++){ const a=Math.PI/6+i*Math.PI/3; pts.push(dome(x+s*0.93*Math.cos(a), y+s*0.93*Math.sin(a))); }
      const ring=Math.round(d*7), turn=(Math.atan2(y,x)/(2*Math.PI)+1)%1, [px,py]=dome(x,y);
      cells.push({pts, x:px, y:py, r:s, at:ring+turn, far:d, colour:COLOURS[(ring+Math.floor(turn*6))%4], v:(py-(cy-R))/(2*R)}); }
    cells.sort((a,b)=>a.at-b.at); cells.forEach((c,i)=>c.order=i/cells.length); lit=cells.map((c,i)=>lit[i]||0);
  }
  function draw(t){
    if(!root) return; frame=win.requestAnimationFrame(draw);
    if(box.clientWidth!==W || box.clientHeight!==H) lay();
    const gone=(t-began)/1000, dt=Math.min(.1,(t-last)/1000); last=t; sec.textContent=Math.max(0,Math.floor(gone))+" s"; g.clearRect(0,0,W,H);
    const quiet=still(), head=(gone/3.2)%1, end=ending ? (t-ending)/700 : -1;
    cells.forEach((c,i)=>{
      const held=stages.some((s,k)=>state[k]===true && s.area && c.v>=s.area[0] && c.v<=s.area[1]) ? .3 : 0;
      let want=held; if(end>=0) want=Math.max(held, 1-Math.abs(end*1.4-c.far)*3);
      else if(quiet) want=Math.max(held, .28+.22*Math.sin(gone*1.6+c.order*3));                       // no travelling light where the person asks for less motion
      else for(const from of [0,.5]){ const back=(head+from-c.order+1)%1; if(back<.16) want=Math.max(want, 1-back/.16); }
      lit[i]+=(want-lit[i])*Math.min(1,dt*(want>lit[i]?14:4)); const a=lit[i], [red,green,blue]=c.colour, rim=1-c.far*.45;
      g.beginPath(); c.pts.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y)); g.closePath();
      if(a>.02){ const f=g.createRadialGradient(c.x-c.r*.3,c.y-c.r*.4,0,c.x,c.y,c.r*1.1); f.addColorStop(0,`rgba(255,255,255,${a*.75})`); f.addColorStop(.45,`rgba(${red},${green},${blue},${a*.62})`); f.addColorStop(1,`rgba(${red},${green},${blue},${a*.4})`); g.fillStyle=f; g.fill(); }
      g.lineWidth=1+a*.8; g.strokeStyle=`rgba(${red},${green},${blue},${Math.min(1,(.42+a*.58)*rim)})`; g.stroke(); });
  }
  const say = words => { if(root && now.textContent!==words) now.textContent=words; };
  function stop(){ if(!root) return; win.cancelAnimationFrame(frame); root.remove(); root=null; ending=0; }
  function start(words){
    stop(); state=stages.map(()=>null); lit=[]; W=H=0; root=el("div","ccnprog"); canvas=doc.createElement("canvas"); canvas.setAttribute("aria-hidden","true"); g=canvas.getContext("2d");
    const card=el("div","ccnprog-card"), line=el("div","ccnprog-now"), list=el("ul","ccnprog-stages"); now=el("span"); now.setAttribute("role","status"); sec=el("span","ccnprog-sec"); sec.setAttribute("aria-hidden","true");
    items=stages.map(s=>{ const li=el("li"); li.textContent=s.name; list.append(li); return li; }); line.append(now,sec); card.append(line); if(items.length) card.append(list);
    root.append(canvas,card); if(win.getComputedStyle(box).position==="static") box.style.position="relative"; box.append(root); say(words||"Working");
    began=last=win.performance.now(); const mine=root; frame=win.requestAnimationFrame(t=>{ if(root===mine){ mine.classList.add("on"); draw(t); } });
  }
  function done(i, well=true){ if(!root || state[i]!=null) return; state[i]=!!well; items[i].classList.add(well?"yes":"no"); }
  function finish(){ if(!root || ending) return; const mine=root; ending=win.performance.now(); win.setTimeout(()=>{ if(root===mine) mine.classList.remove("on"); },550); win.setTimeout(()=>{ if(root===mine) stop(); },850); }
  return {start, say, done, finish, stop, get running(){ return !!root && !ending; }};
}
