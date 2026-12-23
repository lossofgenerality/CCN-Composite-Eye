<img src="brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye

*Build 2026.12.23-1956 · updated 23 December 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory  
Computational Classnotes

![CCN Composite Eye on an iPhone](docs/screenshots/iphone-light.png)

## 1. How it reaches phones, tablets and computers

1.1. **One installable web app, for every device; no app-store builds.** The same page installs on iPhone, iPad, Android, Windows, macOS, Linux and ChromeOS, with its own icon and window, opens offline, and updates itself at its next start. The decision, and how to install on each device: **`docs/mobile.md`**, read first. It follows the rule for every CCN app (GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`).

1.2. Live at **https://lossofgenerality.github.io/CCN-Composite-Eye/**. Using it: **`docs/user-guide.md`**; the code, function by function: **`docs/reference.md`** (each also as PDF).

## 2. What it does

2.1. Point the camera at a page, a sign, a label or a note and press **Take photo**, or **Choose photo** to use one already on the device. For each photo it adds to the results:

- **PHOTO:** the date and time it was taken;
- **CODES:** barcodes and QR codes, read on the device itself;
- **TEXT:** every piece of text in the photo, as written;
- **DESCRIPTION:** what the photo shows, in two to five sentences. People are described, never identified;
- **FACES:** and **HANDS:** each face and hand, numbered and described, with a box; the boxes are drawn on a copy of the photo under the results (**Faces and hands**), for checking hands and faces at work. The photo itself is never altered.

2.2. The text and the description are read by an AI model through **the CCN Cloud** (`CameraKernel`), so no AI key is kept in the page. The codes are read on the device, by a reader kept in the app (ZXing-C++), so every code in the photo is found on every device, with or without a connection; the browser's own reader and jsQR stand behind it.

2.3. The camera: the rear camera by default, a switch to the front camera where the device has two, the torch where the phone has one, tap to focus where the phone allows it, and zoom (the slider, − and +, pinch, or Ctrl/⌘ and scroll). A photo holds exactly what the viewfinder shows.

2.4. **Send to CCN Camera**, **Copy**, **Share** (on phones and tablets) and **Clear** act on all the results.

2.5. Taking a photo plays a tiny kawaii shutter sound (a soft click and a rising "pi-pi" chime), made in the page itself; the phone's silent switch and volume apply.

2.6. **Send to CCN Camera** hands the photos and their readings to the CCN Camera builder (Eye-witness), which makes them into a witness page on the web. The photos pass on the device itself; a link carrying the readings goes on the clipboard. The user manual, section 5; the function reference, section 19.

2.7. The WOLFRAM section (mathematics in the photo, written as Wolfram Language) is switched off for now; the prompt keeps it as a comment in `index.html`.

## 3. Using it

3.1. Open the app and allow the camera.

3.2. Type your **CCN Key** into the field at the top. The label beside it changes to *Connected · CCN Cloud* once the CCN Cloud answers. The key is remembered on that device only; clearing the field forgets it.

3.3. Take or choose a photo. Results are added to the end of the box, newest last.

3.4. Every page shows its build and when it was last updated, at the foot, with an **Update** button that reinstalls the newest version inside the app on a click; the CCN Key is kept, and offline nothing changes. When a newer version is online, the app also says so and offers **Update now**. (The rule for every CCN app: GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`, 7.)

## 4. Settings

The CCN Cloud settings are the first block in `<head>`:

```html
<script>
window.LAPLACIAN_LAB_CONFIG = window.LAPLACIAN_LAB_CONFIG || {
  MODEL: "claude-sonnet-5-5",
  WOLFRAM_URL: "https://www.wolframcloud.com/obj/ccn2/CameraKernel",
  EYE_WITNESS_URL: "https://lossofgenerality.github.io/eye-witness-builder/"
};
</script>
```

## 5. Files

| File | What it is |
|---|---|
| `index.html` | the app |
| `icon-trial.html`, `icons/trial/` | a page showing the icon candidates at their real sizes, for trying on a phone |
| `manifest.webmanifest`, `sw.js`, `icons/` | installing and working offline; the service worker keeps only the app's own files, never the CCN Cloud's answers |
| `fonts/` | IBM Plex Sans and Bricolage Grotesque (SIL Open Font Licence, `OFL-*.txt`) |
| `camera/ccn-camera.js`, `.css` | the camera, a part of its own, for other CCN pages too (`docs/camera-part.md`) |
| `camera/ccn-codes.js` | the barcode and QR reader, likewise |
| `vendor/zxing-reader-3.1.9.js`, `.wasm` | zxing-wasm 3.1.9 (MIT) with ZXing-C++ (Apache-2.0), unaltered (`zxing-reader-3.1.9-LICENSE.txt`) |
| `vendor/jsQR-1.4.0.min.js` | the QR reader used where the first cannot run (Apache-2.0, `jsQR-1.4.0-LICENSE.txt`) |
| `tools/stamp_build.py` | stamps the build number and date into `index.html` and `sw.js` before each commit |
| `docs/mobile.md` | delivery and installing, with screenshots; read first |
| `docs/user-guide.md`, `.pdf` | the user manual |
| `docs/reference.md`, `.pdf` | every constant, function and event handler, described |
| `kernel/CameraKernel.wl` | the kernel as deployed; to be replaced by the release notebook `ff_camerakernel.nb` |

## 6. The kernel

CameraKernel runs in the CCN Cloud. It keeps the AI key in a private cloud object and refuses any request without the right `key`. It has two modes: `wolfram` evaluates code (`code_b64`, UTF-8 in base64) and `chat` forwards a request to the AI model (`payload_b64`). It goes live only when the owner evaluates it in Wolfram.

---

© Computational Classnotes · CC BY-NC-SA 4.0
