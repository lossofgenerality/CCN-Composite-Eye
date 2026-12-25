<img src="brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye

*Build 2026.12.25-0401 · updated 24 December 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory  
Computational Classnotes

![CCN Composite Eye on an iPhone](docs/screenshots/iphone-light.png)

## 1. How it reaches phones, tablets and computers

1.1. **One installable web app, for every device; no app-store builds.** The same page installs on iPhone, iPad, Android, Windows, macOS, Linux and ChromeOS, with its own icon and window, opens offline, and updates itself at its next start. The decision, and how to install on each device: **`docs/mobile.md`**, read first. It follows the rule for every CCN app (GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`).

1.2. Live at **https://lossofgenerality.github.io/CCN-Composite-Eye/**. Using it: **`docs/user-guide.md`**; the code, function by function: **`docs/reference.md`** (each also as PDF).

## 2. What it does

2.1. Point the camera at a page, a sign, a label or a note and press **Take photo**, or **Choose photo** to use one already on the device. The results show, for that photo:

- **PHOTO:** the date and time it was taken;
- **CODES:** barcodes and QR codes, read on the device itself;
- **TEXT:** every piece of text in the photo, as written;
- **DESCRIPTION:** what the photo shows, in two to five sentences. People are described, never identified;
- **FACES:** and **HANDS:** only when *Also mark faces and hands* is ticked: each face and hand, numbered and described, with a box drawn on a copy of the photo. The photo itself is never altered.

2.2. **Every figure is read more than once.** The photo goes once to CCN's website, where every AI model that CCN has given the app reads the whole of it at the same moment; the website compares their readings and sends back one result. A figure on which they differ, or which was read faintly, is marked under **Figures**, with what the others gave. Between two readings nothing is chosen; of three or more, the value that more than half of them give stands, still marked. Where one model alone answers, it reads the photo a second time. Readings can still be wrong together, so anything important is to be checked on the paper.

2.2.1. The reading is done by an AI model reached through CCN's own website, which holds the key: no key is asked for or kept in the page. The codes are read on the device, by a reader kept in the app (ZXing-C++), with or without a connection; the browser's own reader and jsQR stand behind it.

2.3. The camera: the rear camera by default, a switch to the front camera where the device has two, the torch where the phone has one, tap to focus where the phone allows it, and zoom (the slider, − and +, pinch, or Ctrl/⌘ and scroll). A photo holds exactly what the viewfinder shows.

2.4. **Send to CCN Camera**, **Copy**, **Share** (on phones and tablets) and **Clear** act on the photo and the results on the screen.

2.5. Taking a photo plays a tiny kawaii shutter sound (a soft click and a rising "pi-pi" chime), made in the page itself; the phone's silent switch and volume apply.

2.6. **Send to CCN Camera** hands the photos and their readings to the CCN Camera builder (Eye-witness), which makes them into a witness page on the web. The photos pass on the device itself; a link carrying the readings goes on the clipboard. The user manual, section 5; the function reference, section 19.

2.7. A **Dark** or **Light** button at the top changes the colours and is remembered; until it is used, the device's own setting holds.

## 3. Using it

3.1. Open the app and allow the camera.

3.2. No key is needed. Codes are read at once; text needs a connection.

3.3. Take or choose a photo. Its results take the place of the last photo's, which are emptied at once: copy or send first what you want to keep.

3.4. The **↻ Update** button at the top right, always there, reinstalls the newest version inside the app on a click; offline nothing changes. When a newer version is online, the app also says so and offers **Update now**. (The rule for every CCN app: GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`, 7.)

## 4. Settings

The settings are the first block in `<head>`:

```html
<script>
window.CCN_EYE_CONFIG = window.CCN_EYE_CONFIG || {
  TOGETHER_URL: "https://freeform.compdatanotes.com/api/ai/composite-eye/all",
  READER_URL: "https://freeform.compdatanotes.com/api/ai/composite-eye/messages",
  SECOND_URL: "https://freeform.compdatanotes.com/api/ai/composite-eye-second/messages",
  EYE_WITNESS_URL: "https://lossofgenerality.github.io/eye-witness-builder/"
};
</script>
```

`TOGETHER_URL` is the website's address that asks every AI model at once and compares their readings: those of the application `composite-eye` and of `composite-eye-second`, `-third` and so on, as far as the website holds a sealed key for each. The rules of comparing are there alone (its `scripts/ff_compare.py`). Where that address does not answer, `READER_URL` reads the photo alone, or `SECOND_URL` where that fails, and the page says that nothing was compared. An address answers only once the website has the key. Its limits must allow one picture of up to 2,400,000 characters a message and at least three calls a photo.

## 5. Files

| File | What it is |
|---|---|
| `index.html` | the app |
| `icon-trial.html`, `icons/trial/` | a page showing the icon candidates at their real sizes, for trying on a phone |
| `manifest.webmanifest`, `sw.js`, `icons/` | installing and working offline; the service worker keeps only the app's own files, never photos or readings |
| `fonts/` | IBM Plex Sans and Bricolage Grotesque (SIL Open Font Licence, `OFL-*.txt`) |
| `camera/ccn-camera.js`, `.css` | the camera, a part of its own, for other CCN pages too (`docs/camera-part.md`) |
| `camera/ccn-codes.js` | the barcode and QR reader, likewise |
| `camera/ccn-reader.js` | the reader of text, which sends the photo to be read and takes back one compared result, likewise |
| `vendor/zxing-reader-3.1.9.js`, `.wasm` | zxing-wasm 3.1.9 (MIT) with ZXing-C++ (Apache-2.0), unaltered (`zxing-reader-3.1.9-LICENSE.txt`) |
| `vendor/jsQR-1.4.0.min.js` | the QR reader used where the first cannot run (Apache-2.0, `jsQR-1.4.0-LICENSE.txt`) |
| `tools/stamp_build.py` | stamps the build number and date into `index.html` and `sw.js` before each commit |
| `tools/make_trial.py` | builds `trial/`, a copy of the new version that can stand beside the app in use |
| `tools/give_parts.py` | gives the camera and the reader to another CCN page, unchanged, with a record of the commit |
| `tools/make_docs.js` | makes the screenshots and the two PDFs again |
| `docs/mobile.md` | delivery and installing, with screenshots; read first |
| `docs/user-guide.md`, `.pdf` | the user manual |
| `docs/reference.md`, `.pdf` | every constant, function and event handler, described |
| `kernel/CameraKernel.wl` | the old CCN Cloud kernel, which the app no longer calls; kept as a record |

## 6. The old kernel

Until December 2026 the photos were read through `CameraKernel` in the CCN Cloud, with a key typed by the user. This version does not call it. The kernel itself has not been altered or removed.

---

© Computational Classnotes · CC BY-NC-SA 4.0
