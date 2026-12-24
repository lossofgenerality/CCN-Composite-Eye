/* CCN Composite Eye · the eye at work: what is happening now, in plain words, while the facets of a small eye light one after another.
   © Computational Classnotes · CC BY-NC-SA 4.0
   A part of its own, for any CCN page (docs/camera-part.md, 6a). One slim line at the lower edge of a box, a photo or an empty one: the rest stays clear.
     const eye = CCNProgress(box, {stages: [{name:"Codes"}, {name:"Whole photo", area:[0,1]}]});
     eye.start("Looking for bar codes");   eye.say("Reading the text");   what is happening now
     eye.done(0);  eye.done(0, false);     a stage has truly ended, or has failed: its arc of the rim turns, and its area of the eye stays lit
     eye.finish();  eye.stop();            a last ripple and gone; or gone at once
   Only what the page reports is shown: real stages and the seconds gone by, never a percentage. */
function CCNProgress(box, opt={}){
  const doc=box.ownerDocument, win=doc.defaultView, stages=opt.stages||[], COLOURS=[[250,143,43],[255,190,92],[255,122,162],[25,179,166]];      // CCN's orange, its light, the camera's pink, the teal of the marks
  if(!doc.getElementById("ccnprog-style")) doc.head.append(Object.assign(doc.createElement("style"), {id:"ccnprog-style", textContent:`
.ccnprog{position:absolute;left:8px;bottom:8px;z-index:3;box-sizing:border-box;width:max-content;max-width:calc(100% - 16px);display:flex;align-items:center;gap:8px;padding:2px 14px 2px 2px;border-radius:999px;pointer-events:none;
  --p-back:#ffffff80;--p-ink:#0b1118;--p-halo:#fff;--p-disc:#fff;      /* as translucent as the keypad of the Free Form editor, and no blur */
  background:var(--p-back);color:var(--p-ink);font:600 .84rem/1.25 var(--body,system-ui,sans-serif);text-shadow:0 0 1px var(--p-halo),0 0 2px var(--p-halo),0 0 3px var(--p-halo),0 0 4px var(--p-halo),0 0 6px var(--p-halo),0 0 9px var(--p-halo);opacity:0;transition:opacity .25s}.ccnprog.on{opacity:1}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ccnprog{--p-back:#1a1c2180;--p-ink:#fff;--p-halo:#0b0f14;--p-disc:#1a1c21}}:root[data-theme="dark"] .ccnprog{--p-back:#1a1c2180;--p-ink:#fff;--p-halo:#0b0f14;--p-disc:#1a1c21}
.ccnprog canvas{flex:none;border-radius:50%;background:var(--p-disc)}.ccnprog-sec{font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}`}));
  const el=(tag,cls)=>Object.assign(doc.createElement(tag),{className:cls});
  let root=null, canvas, g, now, sec, began=0, frame=0, ending=0, state=[], cells=[], lit=[], W=0, E=0, last=0;
  const still = () => win.matchMedia("(prefers-reduced-motion:reduce)").matches;
  // The facets: a honeycomb on a turning dome, so that they are large in the middle and close together at the rim, as in an insect's eye
  function lay(){
    const dpr=Math.min(3,win.devicePixelRatio||1); W=box.clientWidth; E=W<480?44:52; canvas.style.width=canvas.style.height=E+"px"; canvas.width=canvas.height=Math.round(E*dpr); g.setTransform(dpr,0,0,dpr,0,0);
    cells=[]; for(let q=-5;q<=5;q++) for(let r=-5;r<=5;r++){ const x=Math.sqrt(3)*(q+r/2)/4.1, y=1.5*r/4.1, d=Math.hypot(x,y); if(d>1.05) continue;
      const ring=Math.round(d*4), turn=(Math.atan2(y,x)/(2*Math.PI)+1)%1; cells.push({x, y, at:ring+turn, far:Math.min(1,d), colour:COLOURS[(ring+Math.floor(turn*6))%4]}); }
    cells.sort((a,b)=>a.at-b.at); cells.forEach((c,i)=>c.order=i/cells.length); lit=cells.map((c,i)=>lit[i]||0);
  }
  function draw(t){
    if(!root) return; frame=win.requestAnimationFrame(draw); if(box.clientWidth!==W) lay();
    const gone=(t-began)/1000, dt=Math.min(.1,(t-last)/1000), quiet=still(), head=(gone/2.4)%1, end=ending ? (t-ending)/700 : -1, C=E/2, R=E*.415, a0=quiet?0:gone*.45, co=Math.cos(a0), si=Math.sin(a0);
    last=t; sec.textContent=Math.max(0,Math.floor(gone))+" s"; g.clearRect(0,0,E,E);
    // the rim: one arc for each stage, grey until it has ended, orange once it has, red when it failed
    stages.forEach((s,k)=>{ const n=stages.length, gap=n>1?.2:0, from=-Math.PI/2+k*2*Math.PI/n+gap/2; g.beginPath(); g.arc(C,C,E/2-1.6,from,from+2*Math.PI/n-gap); g.lineWidth=2.4; g.lineCap="round"; g.strokeStyle=state[k]==null?"#ccd3da":state[k]?"#FA8F2B":"#b2342a"; g.stroke(); });
    g.save(); g.beginPath(); g.arc(C,C,R,0,7); g.clip(); g.fillStyle="#17202B"; g.fillRect(0,0,E,E);
    const dome=(x,y)=>{ const u=x*co-y*si, v=x*si+y*co, d=Math.hypot(u,v), k=d ? Math.sin(Math.min(1,d/1.16)*Math.PI/2)*R/d : 0; return [C+u*k, C+v*k]; };
    cells.forEach((c,i)=>{
      const [px,py]=dome(c.x,c.y), v=(py-C+R)/(2*R), held=stages.some((s,k)=>state[k]===true && s.area && v>=s.area[0] && v<=s.area[1]) ? .42 : .1;
      let want=held; if(end>=0) want=Math.max(held, 1-Math.abs(end*1.4-c.far)*2.5);
      else if(quiet) want=Math.max(held, .45+.35*Math.sin(gone*1.6+c.order*4));                      // no travelling light where the person asks for less motion
      else for(const from of [0,.5]){ const back=(head+from-c.order+1)%1; if(back<.3) want=Math.max(want, 1-back/.3); }      // two lights wind outwards from the middle
      lit[i]+=(want-lit[i])*Math.min(1,dt*(want>lit[i]?24:7)); const a=lit[i], [red,green,blue]=c.colour, w=a*a*a*.8, mix=n=>Math.round(n+(255-n)*w);
      g.beginPath(); for(let k=0;k<6;k++){ const h=Math.PI/6+k*Math.PI/3, q=dome(c.x+.215*Math.cos(h), c.y+.215*Math.sin(h)); k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } g.closePath();
      g.fillStyle=`rgba(${mix(red)},${mix(green)},${mix(blue)},${.14+a*.86})`; g.fill(); });
    const gx=C+R*(quiet?-.35:-.35+.16*Math.sin(gone*1.1)), gy=C+R*(quiet?-.42:-.42+.12*Math.cos(gone*1.7)), glow=g.createRadialGradient(gx,gy,0,gx,gy,R*.55);      // the glint on the lens
    glow.addColorStop(0,"rgba(255,255,255,.8)"); glow.addColorStop(.35,"rgba(255,255,255,.18)"); glow.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=glow; g.fillRect(0,0,E,E);
    const rim=g.createRadialGradient(C,C,R*.6,C,C,R); rim.addColorStop(0,"rgba(23,32,43,0)"); rim.addColorStop(1,"rgba(23,32,43,.55)"); g.fillStyle=rim; g.fillRect(0,0,E,E); g.restore();
  }
  const say = words => { if(root && now.textContent!==words) now.textContent=words; };
  function stop(){ if(!root) return; win.cancelAnimationFrame(frame); root.remove(); root=null; ending=0; }
  function start(words){
    stop(); state=stages.map(()=>null); lit=[]; W=0; root=el("div","ccnprog"); canvas=doc.createElement("canvas"); canvas.setAttribute("aria-hidden","true"); g=canvas.getContext("2d");
    now=el("span"); now.setAttribute("role","status"); sec=el("span","ccnprog-sec"); sec.setAttribute("aria-hidden","true");
    root.append(canvas,now,sec); if(win.getComputedStyle(box).position==="static") box.style.position="relative"; box.append(root); say(words||"Working");
    began=last=win.performance.now(); const mine=root; frame=win.requestAnimationFrame(t=>{ if(root===mine){ mine.classList.add("on"); draw(t); } });
  }
  function done(i, well=true){ if(!root || state[i]!=null) return; state[i]=!!well; }
  function finish(){ if(!root || ending) return; const mine=root; ending=win.performance.now(); win.setTimeout(()=>{ if(root===mine) mine.classList.remove("on"); },550); win.setTimeout(()=>{ if(root===mine) stop(); },850); }
  return {start, say, done, finish, stop, get running(){ return !!root && !ending; }};
}
