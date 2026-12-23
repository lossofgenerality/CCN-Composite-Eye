<img src="../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# The camera, the code reader and the reader of text, for other CCN pages

*Updated 23 December 2026*

1. **What they are.** CCN Composite Eye's camera and its barcode and QR reader are two parts of their own; neither sends anything or keeps anything. The reader of text is a third: it sends the photo to CCN's website. Any CCN page may include any of them, and none asks for a key.

2. **The files.**

| Part | Files |
|---|---|
| The camera: viewfinder, zoom, torch, tap to focus, camera switch, shutter | `camera/ccn-camera.js`, `camera/ccn-camera.css` |
| The code reader | `camera/ccn-codes.js`, `vendor/zxing-reader-3.1.9.js`, `.wasm` and `-LICENSE.txt` |
| The reader of text | `camera/ccn-reader.js` |

3. **How a page takes them.** Copy the files into the page's own repository when it is built, with the licence file, and keep the two folders side by side. A page in customers' use must not load them from this app's address: a change here would then alter that page unseen.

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

   4.1. Options: `busy` (a function; while it is true the camera is not switched), `placeholder` and `blocked` (HTML shown with no camera, and when it was refused), `sound` (the shutter sound, on unless `false`), `width` and `height` (the size asked of the camera, 1920 by 1080).

   4.2. Colours: `--ccncam-accent`, `--ccncam-accent-fg`, `--ccncam-frame`, `--ccncam-display`, `--ccncam-mono`. Without them the CCN colours hold.

   4.3. The torch, focus and optical zoom appear only where the browser offers them. The camera needs an `https` address.

5. **The code reader.** `await CCNCodes.read(photo)` gives every code once, `[{format: "EAN-13", value: "5012345678900"}, …]`, or `[]`. `CCNCodes.ready()` fetches the reader early. `CCNCodes.setup({base: "…/"})` names the folder of the two reader files where it is not `../vendor/` beside the script.

6. **The reader of text.**

```html
<script src="camera/ccn-reader.js"></script>
<script>
const reader = CCNReader({url: "https://freeform.compdatanotes.com/api/ai/<application>/messages"});
const r = await reader.read(photo, {people: false});
</script>
```

   6.1. It gives `lines` (each with `text`, `where`, `sure`: `r`, `p` or `i`, and `doubt`, the figures to check with their places in the text), `only` (lines with figures that the second reading alone saw), `figures` and `doubts` (how many), `fault` (the second reading failed), `whole` (false when there was more text than could be read), `caption`, `objects`, `notes`, and `faces` and `hands` when `people` is true.

   6.2. **A page must show the doubts.** `reader.doubt(d)` puts one into words. Where `fault` is set, or `whole` is false, it must say so. It must never choose between two readings.

   6.3. Options: `room` (the most characters one picture may take, 2,400,000), `tokens` (4096), `model` (left out, the website's own is used). The website's limits for the application must allow them, and at least three calls a photo; a page crowded with text takes more, twelve at most.

7. **Licences.** The reader is zxing-wasm 3.1.9 (MIT) with ZXing-C++ (Apache-2.0), unaltered; its licence file travels with it. The CCN parts are © Computational Classnotes · CC BY-NC-SA 4.0.

---
© Computational Classnotes · CC BY-NC-SA 4.0
