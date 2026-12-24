// © Computational Classnotes · CC BY-NC-SA 4.0
/* Makes docs/screenshots/*.png and docs/user-guide.pdf, docs/reference.pdf again from the app and the .md files as they stand.
   Usage: node tools/make_docs.js [shots] [pdf]      both when none is named. Needs Playwright (Chromium) and pandoc.
   Nothing is sent anywhere: the camera is the example photo, and the reading is the stand-in below. The codes are truly read. */
const {chromium} = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), {execFileSync} = require("child_process");
const ROOT = path.resolve(__dirname, ".."), SHOTS = path.join(ROOT, "docs/screenshots");
const TYPES = {".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".svg":"image/svg+xml", ".png":"image/png", ".wasm":"application/wasm", ".webmanifest":"application/manifest+json", ".woff2":"font/woff2"};
const TEXT = ["T|r|sign|CCN","T|r|sign|DISPATCH","T|r|sign|BENCH 3","T|r|sign|Gloves on at all times","T|r|sticker|CCN ASSET","T|r|sticker|9638 5074","T|r|parcel label|TO:","T|r|parcel label|CCN Dispatch","T|r|parcel label|Bench 3",
  "T|r|parcel label|PARCEL 2 OF 9","T|r|parcel label|6.00 kg","T|r|parcel label|5 012345 678900","T|r|parcel label|Ship by 1 Dec 2026 · Handle with care"];
const WHOLE = ["C|A dispatch desk with two women. In front, a woman in a beige jumper sits at a wooden desk with her eyes closed and both hands pressed to her temples; behind her on the left, a woman in a red and gold sari stands smiling with her palms pressed together.", ...TEXT, "O|laptop, printed sheet, white mug, cardboard parcel, wall sign"];
const PEOPLE = ["F|the woman standing at the back on the left, in a red and gold sari, smiling|0.120, 0.210, 0.200, 0.370","F|the woman seated at the desk in a beige jumper, eyes closed|0.470, 0.195, 0.615, 0.480",
  "H|F1's hands, palms pressed together in front of her chest|0.140, 0.420, 0.190, 0.580","H|F2's right hand, fingers pressed to her right temple|0.410, 0.200, 0.485, 0.450","H|F2's left hand, fingers pressed to her left temple|0.575, 0.210, 0.660, 0.460"];

const serve = () => new Promise(done => { const s = http.createServer((q, r) => { let f = path.normalize(path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)));
  if(f.endsWith(path.sep)) f += "index.html";
  if(!f.startsWith(ROOT + path.sep) || !fs.existsSync(f)){ r.writeHead(404); return r.end(); }
  r.writeHead(200, {"content-type": TYPES[path.extname(f)] || "application/octet-stream"}); r.end(fs.readFileSync(f)); }).listen(0, "127.0.0.1", () => done(s)); });

async function shots(browser, base){
  const open = async (width, height, deviceScaleFactor, dark) => {
    const c = await browser.newContext({viewport:{width,height}, deviceScaleFactor, colorScheme:dark?"dark":"light", serviceWorkers:"block"}), p = await c.newPage();
    await p.route(/^https:/, r => { if(r.request().method()==="OPTIONS") return r.fulfill({status:204, headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*"}}); if(r.request().method()!=="POST") return r.abort(); const b = r.request().postDataJSON(), part = /one part/.test(b.messages[0].content[0].text);
      r.fulfill({json:{stop_reason:"end_turn", content:[{type:"text", text:[...(part ? TEXT : [...WHOLE, ...(/F\|/.test(b.system) ? PEOPLE : [])]), "END"].join("\n")}]}, headers:{"access-control-allow-origin":"*"}}); });
    await p.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { const i = new Image(); i.src = "docs/screenshots/example-scene.png"; await i.decode();
      const c = Object.assign(document.createElement("canvas"), {width:i.width, height:i.height}), g = c.getContext("2d"), draw = () => g.drawImage(i,0,0); draw(); setInterval(draw,100); return c.captureStream(10); }; });
    await p.goto(base); await p.waitForFunction(() => document.querySelector(".ccncam-video")?.videoWidth > 0); await p.waitForTimeout(500); return p; };
  const shoot = async p => { await p.check("#stt-people"); await p.click("#stt-snap"); await p.waitForFunction(() => /^Done/.test(document.getElementById("stt-status").textContent), null, {timeout:30000}); await p.waitForTimeout(3500); };
  const save = (p, name) => p.screenshot({path:path.join(SHOTS, name + ".png")});
  const to = (p, id) => p.evaluate(id => window.scrollTo(0, document.querySelector(id).getBoundingClientRect().top + scrollY - 12), id);
  await Promise.all([
    (async () => { const p = await open(390,664,3); await save(p,"iphone-light"); await shoot(p); await to(p,".bar"); await save(p,"iphone-results-light"); await to(p,"#stt-marks"); await save(p,"iphone-marks-light"); })(),
    (async () => { const p = await open(360,800,3,true); await save(p,"android-dark"); for(let i=0;i<4;i++) await p.click("[aria-label='Zoom in'].ccncam-zbtn"); await p.waitForTimeout(400); await save(p,"android-zoom-dark"); })(),
    (async () => { const p = await open(820,1180,2); await shoot(p); await save(p,"ipad-light"); })(),
    (async () => { const p = await open(1440,900,1); await save(p,"desktop-light"); })()]);
}

const CSS = `@font-face{font-family:B;src:url(../fonts/bricolage-grotesque-latin-700-normal.woff2)}
${[400,500,600].map(w=>`@font-face{font-family:P;font-weight:${w};src:url(../fonts/ibm-plex-sans-latin-${w}-normal.woff2)}`).join("\n")}
body{font:400 9.6pt/1.5 P,sans-serif;color:#17202B;margin:0}h1,h2,h3{font-family:B,sans-serif;color:#D9660F;line-height:1.25;break-after:avoid}h1{font-size:19pt}h2{font-size:13pt;border-bottom:1.5px solid #D9660F;padding-bottom:3px;margin-top:20pt}h3{font-size:11pt}
b,strong{font-weight:600}a{color:inherit}p{margin:6pt 0;overflow-wrap:break-word}table{border-collapse:collapse;width:100%;margin:8pt 0}th{background:#FCE9DA;text-align:left;font-weight:600}td,th{border:1px solid #cfc8c0;padding:4pt 6pt;vertical-align:top;overflow-wrap:break-word}tr{break-inside:avoid}
code{font:8.6pt ui-monospace,"DejaVu Sans Mono",monospace;overflow-wrap:anywhere}pre{background:#f2f2f2;padding:8pt;break-inside:auto}pre code{white-space:pre-wrap}figure{margin:0}figcaption{display:none}img{display:block;max-width:100%;max-height:92mm;margin:8pt auto;break-inside:avoid}img[width]{margin-left:0}hr{border:0;border-top:1px solid #999;margin:14pt 0}`;
async function pdfs(browser, base){
  await Promise.all(["user-guide","reference"].map(async name => {
    const body = execFileSync("pandoc", ["-f","gfm","-t","html",path.join(ROOT,"docs",name+".md")], {encoding:"utf8", maxBuffer:1<<26}), p = await browser.newPage();
    await p.route("**/docs/print-"+name, r => r.fulfill({contentType:"text/html", body:`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>CCN Composite Eye</title><style>${CSS}</style>${body}`}));
    await p.goto(base+"docs/print-"+name, {waitUntil:"networkidle"}); await p.evaluate(() => document.fonts.ready);
    await p.pdf({path:path.join(ROOT,"docs",name+".pdf"), format:"A4", printBackground:true, margin:{top:"16mm",bottom:"16mm",left:"16mm",right:"16mm"}}); }));
}

(async () => { const want = process.argv.slice(2), all = !want.length, s = await serve(), browser = await chromium.launch(), base = `http://127.0.0.1:${s.address().port}/`;
  try{ if(all || want.includes("shots")) await shots(browser, base); if(all || want.includes("pdf")) await pdfs(browser, base); } finally { await browser.close(); s.close(); }
})().catch(e => { console.error(e); process.exit(1); });
