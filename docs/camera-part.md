<img src="../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# The camera, the code reader and the reader of text, for other CCN pages

*Updated 23 December 2026*

1. **What they are.** CCN Composite Eye's camera and its barcode and QR reader are two parts of their own; neither sends anything or keeps anything. The reader of text is a third: it sends the photo to CCN's website. Any CCN page may include any of them, and none asks for a key.

2. **The files.**

| Part | Files |
|---|---|
| The camera: viewfinder, zoom, torch, tap to focus, camera switch, shutter | `camera/ccn-camera.js`, `camera/ccn-camera.css` |
| The camera opened by a button, and closed again | the two above and `camera/ccn-camera-panel.js` |
| The code reader | `camera/ccn-codes.js`, `vendor/zxing-reader-3.1.9.js`, `.wasm` and `-LICENSE.txt` |
| The reader of text | `camera/ccn-reader.js` |
| The eye at work: the progress indicator | `camera/ccn-progress.js` |

3. **How a page takes them.** `python3 tools/give_parts.py <the page's folder> [camera codes reader progress panel]` copies the committed files, unchanged and with the licence file, into the page's own repository, and records the commit and each file's SHA-256 in `camera/SOURCE.json`; its `check(folder)` names every copy that is missing or altered. Keep the two folders side by side. A page in customers' use must not load them from this app's address: a change here would then alter that page unseen.

4. **The camera.**

```html
<link rel="stylesheet" href="camera/ccn-camera.css">
<div id="view"></div>
<script src="camera/ccn-camera.js"></script>
<script>
const cam = CCNCamera(document.getElementById("view"), {sound: false});
await cam.start();               // true when the live picture runs; false with no camera, or when it was refused
const photo = await cam.take();  // a JPEG of exactly what the viewfinder shows; null when no camera runs
cam.show(photo);                 // show the still
cam.live();                      // go back to the live picture
cam.stop();                      // let the camera go: call it whenever the camera is closed
</script>
```

   4.1. Options: `busy` (a function; while it is true the camera is not switched), `placeholder` and `blocked` (HTML shown with no camera, and when it was refused), `sound` (the shutter sound, on unless `false`), `width` and `height` (the size asked of the camera: 3840 by 2160, or 1920 by 1080 on a small device, or where the larger is refused or cannot be kept moving).

   4.1a. **The photo is at most 1920 dots long, as before,** so that the reading of its text costs and takes the same. `photo.full` is the promise of the same view at the camera's largest size, for the code reader, or `null` where there is none larger. Where the live picture is small and the browser can take a true still, that still is used, once it has been seen to show the same view; if it fails, or takes over three seconds, the live picture serves. `CCNCodes.read(photo)` uses `photo.full` by itself; a copy of the photo made with `new File` or `new Blob` loses it. The panel of 4.4 hands it on as `file.full`, already fetched.

   4.2. Colours: `--ccncam-accent`, `--ccncam-accent-fg`, `--ccncam-frame`, `--ccncam-display`, `--ccncam-mono`. Without them the CCN colours hold.

   4.3. The torch, focus and optical zoom appear only where the browser offers them. The camera needs an `https` address.

   4.4. **For a page whose main business is something else,** `camera/ccn-camera-panel.js` opens the camera by a button, gives one photo and lets the camera go:

```html
<button id="open" type="button">Camera</button><div id="place" hidden></div>
<script src="camera/ccn-camera.js"></script>
<script src="camera/ccn-camera-panel.js"></script>
<script>
const panel = CCNCameraPanel(document.getElementById("place"), {onPhoto: file => { /* a File, photo-20261224-043000.jpg */ }});
document.getElementById("open").onclick = panel.open;      // also panel.close() and panel.isOpen
</script>
```

   Its other options: `camera` (the camera's own options, 4.1), `words` (`take`, `close`), `takeClass` and `closeClass` (the page's own button classes). Where no live picture runs, *Take photo* opens the device's own camera. It closes when the page is hidden. The page's styles must not undo `hidden` on the place.

5. **The code reader.** `await CCNCodes.read(photo)` gives every code once, `[{format: "EAN-13", value: "5012345678900"}, …]`, or `[]`. A shop code (EAN, UPC) whose bars are too fine to be certain of is looked at again, drawn out, and left out unless that reading bears it out: no code is better than a wrong one. `CCNCodes.ready()` fetches the reader early. `CCNCodes.setup({base: "…/"})` names the folder of the two reader files where it is not `../vendor/` beside the script.

6. **The reader of text.**

```html
<script src="camera/ccn-reader.js"></script>
<script>
const reader = CCNReader({url: "https://freeform.compdatanotes.com/api/ai/<application>/messages"});
const r = await reader.read(photo, {people: false});
</script>
```

   6.1. It gives `lines` (each with `text`, `where`, `sure`: `r`, `p` or `i`, and `doubt`, the figures to check with their places in the text), `only` (lines with figures that the first reading did not see), `figures` and `doubts` (how many), `fault` (an error: the figures were not all compared), `whole` (false when there was more text than could be read), `side` (the longest side, in pixels, at which the whole photo was sent), `asked` and `answered` (how many AI models), `usage` (`calls`, `input_tokens`, `output_tokens`, `cache_read_input_tokens` and `cache_creation_input_tokens`, over every call, a failed one's included, and `each`, the same for each model), `caption`, `objects`, `notes`, and `faces` and `hands` when `people` is true.

   6.2. **A page must show the doubts.** `reader.doubt(d)` puts one into words. Where `fault` is set, or `whole` is false, it must say so. It must never choose between two readings. Where three or more read, the value of more than half of them already stands in the line; it is still a doubt, and `reader.doubt(d)` tells the count and what the others gave. `d.values` holds each reading's own value, `null` where it has none.

   6.2.1. When the photo cannot be read at all, `read` throws; the error carries `usage` as well.

   6.3. Options: `room` (the most characters one picture may take, 2,400,000), `tokens` (4096), `model` (left out, the website's own is used). The website's limits for the application must allow them, and one call a photo for each model, two where a model reads alone; a page crowded with text takes more. `together` and `others` are 6.4.

   6.4. **Several AI models, compared on the website.** The photo goes once to `https://freeform.compdatanotes.com/api/ai/<application>/all`: the address beside `url`, or the one given as `together`. There every model whose key page exists reads the whole photo at the same moment: `<application>`, `<application>-second`, `-third`, `-fourth`, `-fifth`. A new model needs a key page only, and no change of any page. The website compares the readings and sends back one result. The rules of comparing are in its `scripts/ff_compare.py`, and nowhere else.

   6.4.1. None waits long for another: once one has answered, the rest have twice its time and ten seconds more, and 75 seconds at most. Those that fail or are late are left out, and the rest go on. Where one alone has answered, it reads the photo a second time. Where a model has declined a photo, no other is asked in its place.

   6.4.2. `readers` tells in a word who read: of two, `both`, `first` or `second`; of more, `all`, `some`, or the first or another alone; `null` where only one model is set. `usage.each` holds each model's own use, whose price may differ, and `usage.second` the second's.

   6.4.3. `step(part, well)` marks what has truly ended: `first`, when one model has read the photo, and `all`, when their readings have been compared (`well` is false where one of them did not answer).

   6.4.3a. **For signed-in people alone.** Some applications, CCN Camera among them, answer only a person who has signed in at the website. The page then gives `headers`, a function asked at each call: `headers: () => ({authorization: "Bearer " + ticket})`. Without a ticket that holds, `read` throws an error whose `status` is 401, or 403 where the application is not open to that person; the page then leads them to the sign-in. An entry of `others` has its own `headers`.

   6.4.4. **Without that address,** or where it fails, the photo is read once, by `url`, or by the next of `others: [{url}]` (`second: {url}` is the old way of writing it) where that fails. Nothing is compared then, and `fault` says so.

6a. **The eye at work.** `camera/ccn-progress.js` is a small turning eye, 44 to 52 points across, and a few words in one slim line at the lower edge of any box, with a photo in it or empty. It brings its own styles, and the rest of the box stays clear. Its background is translucent, as the keypad's of the Free Form editor (`#ffffff80`, in the dark `#1a1c2180`, no blur); the eye is opaque, and a halo keeps the words readable. It follows `data-theme` on the page's root, `light` or `dark`, and otherwise the device.

```html
<script src="camera/ccn-progress.js"></script>
<script>
const eye = CCNProgress(box, {stages: [{name:"Whole", area:[0,1]}, {name:"Upper part", area:[0,.58]}, {name:"Lower part", area:[.42,1]}]});
const n = {whole:0, upper:1, lower:2};
eye.start("Reading the text twice");
const r = await reader.read(photo, {step: (part, well) => eye.done(n[part], well)});      // each part, as it is read or fails
eye.finish();                                                                             // or eye.stop() when it fails
</script>
```

   6a.1. `say(words)` changes the words; `done(i, false)` marks a stage that failed; each stage has an arc of the rim, in order from the top, and `area` is the part of the eye, from 0 at the top to 1 at the foot, that stays lit once it has ended. For a page's other work, give other stages, or none; two to six arcs are easily told apart. Keep the words short.

   6a.2. **Report only what has truly happened.** It shows no percentage and no guess at the time left.

   6a.3. Where the person asks the device for less motion, the eye stands still and its facets breathe slowly.

7. **Licences.** The reader is zxing-wasm 3.1.9 (MIT) with ZXing-C++ (Apache-2.0), unaltered; its licence file travels with it. The CCN parts are © Computational Classnotes · CC BY-NC-SA 4.0, except `ccn-camera-panel.js`, whose own notice reads: All rights reserved.

---
© Computational Classnotes · CC BY-NC-SA 4.0
