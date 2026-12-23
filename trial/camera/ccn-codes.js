/* CCN Composite Eye · the code reader: barcodes and QR codes, read on the device itself.
   © Computational Classnotes · CC BY-NC-SA 4.0
   A part of its own, for any CCN page (docs/camera-part.md):
     CCNCodes.setup({base: "vendor/"})      where the two reader files lie, if not in ../vendor/ beside this file
     await CCNCodes.read(blob)              every code in the picture: [{format: "EAN-13", value: "5012345678900"}, …]; [] when none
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
  async function zxing(c, more){
    const found = await ZXingWASM.readBarcodes(pixels(c), {tryHarder:true, maxNumberOfSymbols:MAX, ...more});
    return found.filter(f=>f.isValid && f.text).map(f=>({format:f.format, value:f.text}));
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
    let bmp; try{ bmp = await createImageBitmap(blob); }catch(e){ return []; }
    try{
      const small = toCanvas(bmp,1600); let found = [];
      try{
        await ready();
        found = await zxing(small);
        // a large photo is read at its fuller size too: a small code on a whole sheet is lost at 1600 pixels
        if(Math.max(bmp.width,bmp.height) > 2000) found = found.concat(await zxing(toCanvas(bmp,4096)));
        // and barcodes on a label held askew; these must agree on more lines, so that print is not taken for a code
        const mid = toCanvas(bmp,2400);
        for(const deg of [22,-22,45]) found = found.concat(await zxing(turned(mid,deg), {formats:["AllLinear"], minLineCount:4}));
      }catch(e){}
      if(!found.length) try{ found = await native(small); }catch(e){}
      if(!found.length) try{ found = qrOnly(small); }catch(e){}
      return tidy(found);
    } finally { bmp.close?.(); }
  }
  return {setup, ready, read};
})();
