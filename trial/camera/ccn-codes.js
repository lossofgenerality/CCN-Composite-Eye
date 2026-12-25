/* CCN Composite Eye · the code reader: barcodes and QR codes, read on the device itself.
   © Computational Classnotes · CC BY-NC-SA 4.0
   A part of its own, for any CCN page (docs/camera-part.md):
     CCNCodes.setup({base: "vendor/"})      where the two reader files lie, if not in ../vendor/ beside this file
     await CCNCodes.read(blob)              every code in the picture: [{format: "EAN-13", value: "5012345678900"}, …]; [] when none
   A photo from CCN's camera part carries its full-size picture as photo.full (or the promise of it); the codes are looked for in that.
   Readers, in order: ZXing-C++ (kept with the app, so it works offline and alike on every device), then the browser's own
   reader, then jsQR where the page has loaded it. The later ones are asked only when the first could not run or found nothing. */
const CCNCodes = (() => {
  const VERSION = "3.1.9", MAX = 32;
  const here = document.currentScript && document.currentScript.src;
  let base = here ? new URL("../vendor/", here).href : "vendor/", loading = null;
  const NAMES = {QRCode:"QR code",QRCodeModel1:"QR code",QRCodeModel2:"QR code",MicroQRCode:"Micro QR code",RMQRCode:"rMQR code",EAN13:"EAN-13",EAN8:"EAN-8",ISBN:"ISBN",UPCA:"UPC-A",UPCE:"UPC-E",
    Code128:"Code 128",Code39:"Code 39",Code39Std:"Code 39",Code39Ext:"Code 39",Code93:"Code 93",ITF14:"ITF-14",DataMatrix:"Data Matrix",AztecCode:"Aztec",
    DataBar:"GS1 DataBar",DataBarOmni:"GS1 DataBar",DataBarStk:"GS1 DataBar",DataBarStkOmni:"GS1 DataBar",DataBarLtd:"GS1 DataBar Limited",DataBarExp:"GS1 DataBar Expanded",DataBarExpStk:"GS1 DataBar Expanded",
    qr_code:"QR code",ean_13:"EAN-13",ean_8:"EAN-8",upc_a:"UPC-A",upc_e:"UPC-E",code_128:"Code 128",code_39:"Code 39",code_93:"Code 93",
    codabar:"Codabar",itf:"ITF",data_matrix:"Data Matrix",aztec:"Aztec",pdf417:"PDF417"};

  function setup(o){ if(o && o.base){ base = new URL(o.base, location.href).href; loading = null; } }
  // Fetched at the first picture, or earlier by ready(); a failure is forgotten, so the next picture tries again
  function ready(){
    return loading = loading || (async () => {
      if(!window.ZXingWASM) await new Promise((res, rej) => { const s=document.createElement("script"); s.src=base+"zxing-reader-"+VERSION+".js"; s.onload=res; s.onerror=()=>{ s.remove(); rej(new Error("code reader not loaded")); }; document.head.append(s); });
      await ZXingWASM.prepareZXingModule({overrides:{locateFile:() => base+"zxing-reader-"+VERSION+".wasm"}, fireImmediately:true});
    })().catch(e => { loading = null; throw e; });
  }
  function toCanvas(bmp, maxSide){
    const k=Math.min(1, maxSide/Math.max(bmp.width,bmp.height)), c=document.createElement("canvas");
    c.width=Math.max(1,Math.round(bmp.width*k)); c.height=Math.max(1,Math.round(bmp.height*k));
    const g=c.getContext("2d",{willReadFrequently:true}); g.imageSmoothingQuality="high"; g.drawImage(bmp,0,0,c.width,c.height);
    return c;
  }
  const pixels = c => c.getContext("2d",{willReadFrequently:true}).getImageData(0,0,c.width,c.height);
  // the picture turned by some degrees about its middle: a barcode, unlike a QR code, is read only when nearly level or upright
  function turned(c, deg){
    const t=deg*Math.PI/180, co=Math.abs(Math.cos(t)), si=Math.abs(Math.sin(t)), o=document.createElement("canvas");
    o.width=Math.ceil(c.width*co+c.height*si); o.height=Math.ceil(c.width*si+c.height*co);
    const g=o.getContext("2d",{willReadFrequently:true}); g.fillStyle="#808080"; g.fillRect(0,0,o.width,o.height); g.translate(o.width/2,o.height/2); g.rotate(t); g.drawImage(c,-c.width/2,-c.height/2);
    return o;
  }
  // A picture for the far-off bar code, whose finest bars are hardly wider than a dot: each row is stretched to three times its
  // length and made crisp again along the bars' own direction of change, and every four rows are averaged into one, since the
  // bars run on through them and only the grain does not.
  function fine(w, h, draw){       // draw(g) puts the w by h dots wanted at the origin, the code lying level
    const o=document.createElement("canvas"), W=o.width=Math.max(1,Math.round(w*3)), H=o.height=Math.max(1,Math.round(h/Math.max(1,Math.min(4,h/12))));
    const g=o.getContext("2d",{willReadFrequently:true}); g.imageSmoothingQuality="high"; g.fillStyle="#808080"; g.fillRect(0,0,W,H); g.scale(W/w,H/h); draw(g);
    const d=g.getImageData(0,0,W,H), p=d.data, row=new Uint8Array(W), R=4;
    for(let y=0;y<H;y++){ const at=y*W*4; for(let x=0;x<W;x++) row[x]=p[at+x*4+1];
      for(let x=R;x<W-R;x++){ const i=at+x*4; p[i]=p[i+1]=p[i+2]=3*row[x]-row[x-R]-row[x+R]; } }
    return d;
  }
  // only the kinds that carry a check figure, seen alike on several lines: a code half seen must never be given as another
  const FINE = {formats:["EAN13","EAN8","UPCA","Code128"], minLineCount:3, tryRotate:false, tryInvert:false, tryDownscale:false};
  const linear = f => /^(EAN|UPC|Code|ITF|Codabar|DataBar|ISBN)/i.test(f.format);
  // Shop codes whose finest bars were under three dots wide, or which were seen on a few lines only, are sometimes misread, the check
  // figure notwithstanding (26 in 576 simulated photos): such a reading is only a hint, and is given only where the reading of fine bars bears it out
  const BARS = {EAN13:95, ISBN:95, UPCA:95, EAN8:67, UPCE:51};
  const sure = f => { const n=BARS[f.format], p=f.position; return !n || !p || (f.lineCount >= 10 && Math.hypot(p.topRight.x-p.topLeft.x, p.topRight.y-p.topLeft.y) >= 3*n); };
  // Where a code lies in "full", given the picture c it was met in (k times the size, turned by deg): its middle, the line it was
  // read along, and that line's length
  function lie(p, c, k, deg, full){
    const t=-deg*Math.PI/180, co=Math.cos(t), si=Math.sin(t), back=(q,o)=>{ const x=(q.x+o.x)/2-c.width/2, y=(q.y+o.y)/2-c.height/2; return {x:(x*co-y*si)/k+full.width/2, y:(x*si+y*co)/k+full.height/2}; };
    const a=back(p.topLeft,p.bottomLeft), b=back(p.topRight,p.bottomRight);
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, slope:Math.atan2(b.y-a.y,b.x-a.x), w:Math.hypot(b.x-a.x,b.y-a.y)};
  }
  // The true slope of a code held askew: the way in which its bars change, taken over a patch at its middle
  function slope(full, h){
    const n=Math.max(16,Math.min(400,Math.round(h.w/6))), c=document.createElement("canvas"); c.width=c.height=n;
    const g=c.getContext("2d",{willReadFrequently:true}); g.drawImage(full,Math.round(h.x-n/2),Math.round(h.y-n/2),n,n,0,0,n,n); const d=g.getImageData(0,0,n,n).data, v=(x,y)=>d[(y*n+x)*4+1];
    let xx=0, yy=0, xy=0; for(let y=1;y<n-1;y++) for(let x=1;x<n-1;x++){ const a=v(x+1,y)-v(x-1,y), b=v(x,y+1)-v(x,y-1); xx+=a*a; yy+=b*b; xy+=a*b; }
    let s=Math.atan2(2*xy,xx-yy)/2; while(s-h.slope>Math.PI/2) s-=Math.PI; while(h.slope-s>Math.PI/2) s+=Math.PI; return s;
  }
  // The strip w by t about a hint, turned level at twice its size; it is drawn out afterwards, since doing both at once blurs the bars
  function levelled(full, h, w, t, s){
    const c=document.createElement("canvas"); c.width=Math.ceil(w*2); c.height=Math.ceil(t*2);
    const g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.fillStyle="#808080"; g.fillRect(0,0,c.width,c.height);
    g.translate(c.width/2,c.height/2); g.scale(2,2); g.rotate(-s); g.translate(-h.x,-h.y); g.drawImage(full,0,0); return c;
  }
  async function zxing(c, more){
    const found = await ZXingWASM.readBarcodes(c.data ? c : pixels(c), {tryHarder:true, maxNumberOfSymbols:MAX, ...more});
    return found.filter(f=>f.isValid && f.text).map(f=>({format:f.format, value:f.text, sure:!!c.data || sure(f), position:f.position}));
  }
  async function native(c){
    if(!("BarcodeDetector" in window)) return [];
    const formats = await BarcodeDetector.getSupportedFormats();
    if(!formats.length) return [];
    return (await new BarcodeDetector({formats}).detect(c)).filter(f=>f.rawValue).map(f=>({format:f.format, value:f.rawValue}));
  }
  function qrOnly(c){
    if(!window.jsQR) return [];
    const d=pixels(c), q=jsQR(d.data, c.width, c.height, {inversionAttempts:"attemptBoth"});
    return q && q.data ? [{format:"qr_code", value:q.data}] : [];
  }
  // Each code once, with its display name
  function tidy(list){
    const seen=new Set(), out=[];
    for(const k of list){ const format=NAMES[k.format]||k.format, key=format+"|"+k.value; if(seen.has(key)) continue; seen.add(key); out.push({format, value:k.value}); }
    return out;
  }
  async function read(blob){
    let bmp; for(const from of [await blob.full, blob]) if(from && !bmp) try{ bmp = await createImageBitmap(from); }catch(e){}
    if(!bmp) return [];
    try{
      const small = toCanvas(bmp,1600), hints = []; let found = [];
      try{
        await ready();
        // at 1600 pixels, and at its full size: a small code, or one farther off, is lost in the smaller copy
        const full = Math.max(bmp.width,bmp.height) > 1600 ? toCanvas(bmp,4096) : small;
        const look = async (c, k, deg, more) => { for(const f of await zxing(c,more)) if(f.sure) found.push(f); else hints.push({...f, ...lie(f.position,c,k,deg,full)}); };
        await look(small, small.width/full.width, 0);
        if(full !== small) await look(full, 1, 0);
        // and barcodes on a label held askew; these must agree on more lines, so that print is not taken for a code
        const mid = toCanvas(bmp,2400);
        for(const deg of [22,-22,45]) await look(turned(mid,deg), mid.width/full.width, deg, {formats:["AllLinear"], minLineCount:4});
        // a hint is looked at again, set level and drawn out; what is then read is given, and the hint itself never is
        const seen = [];
        for(const h of hints){
          if(seen.length>11 || found.some(f=>f.value===h.value) || seen.some(o=>o.read && Math.hypot(o.x-h.x,o.y-h.y)<h.w/3)) continue;
          const w=h.w*1.4, t=Math.max(12,h.w*.25), s=slope(full,h); let got=[];
          for(const off of [0,.04,-.04]) if(!got.length){ const level=levelled(full,h,w,t,s+off); got = await zxing(fine(w, t, g=>g.drawImage(level,0,0,w,t)), FINE); }
          seen.push({x:h.x, y:h.y, read:got.length>0}); found.push(...got);
        }
        // last, and only where no bar code has been read: the far-off ones, lying level and then upright
        const {width:W, height:H} = full;
        if(!found.some(linear)) found.push(...await zxing(fine(W, H, g=>g.drawImage(full,0,0)), FINE));
        if(!found.some(linear)) found.push(...await zxing(fine(H, W, g=>{ g.translate(H,0); g.rotate(Math.PI/2); g.drawImage(full,0,0); }), FINE));
      }catch(e){}
      if(!found.length) try{ found = await native(small); }catch(e){}
      if(!found.length) try{ found = qrOnly(small); }catch(e){}
      return tidy(found);
    } finally { bmp.close?.(); }
  }
  return {setup, ready, read};
})();
