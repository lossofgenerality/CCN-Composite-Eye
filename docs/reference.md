<img src="../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye · Function Reference

*Updated 25 December 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory

> **Which version this describes.** The trial version, at https://lossofgenerality.github.io/CCN-Composite-Eye/trial/, whose photos are read through CCN's own server. The app at the main address is still the earlier version of 2 December 2026, which asks for a CCN Key; its reference is kept in `docs/earlier/`. When the new version takes its place, this note goes.

**Read first:** delivery and installing, `docs/mobile.md`; using the app, `docs/user-guide.md`. This reference describes every constant, function and event handler in the code, file by file, in the order they appear.

## 1. Conventions

1.1. Each entry gives its **purpose**, then, where they apply, its **parameters**, what it **returns**, its **side effects**, the **errors** it raises, and **where it is used**.

1.2. **Status of each entry:**

| Mark | Meaning |
|---|---|
| **live** | runs in the published app |

1.3. Element ids all begin `stt-` (from the app's first name, *Snap to Text*). `$(id)` is `document.getElementById(id)`.

1.4. **No key.** The app asks for none and keeps none: CCN's own server holds the keys of the AI models.

1.5. On 23 December 2026 the camera, the code reader and the reader of text left `index.html` for files of their own, and the CCN Key, the CCN Cloud calls, the dormant Wolfram section and the claude.ai paths were taken out (all remain in the repository's history).

## 2. The files

| File | Lines | Role |
|---|---|---|
| `index.html` | 476 | the whole app: markup, styles and script |
| `sw.js` | 28 | service worker: installing and working offline |
| `manifest.webmanifest` | — | name, icons, colours and screenshots for installing |
| `tools/make_trial.py` | 40 | builds `trial/`, a copy of the new version that can stand beside the app in use |
| `tools/give_parts.py` | 33 | gives the camera and the reader to another CCN page |
| `tools/make_docs.js` | 52 | makes the screenshots and the two PDFs again |
| `tools/stamp_build.py` | 21 | stamps the build number before each commit |
| `kernel/CameraKernel.wl` | 63 | the old CCN Cloud kernel, called by the app in use alone, not by this version |
| `camera/ccn-camera.js`, `.css` | 148, 31 | the camera (sections 13 and 14) |
| `camera/ccn-codes.js` | 80 | the code reader (section 16) |
| `camera/ccn-reader.js` | 124 | the reader of text (sections 8 and 9) |
| `camera/ccn-progress.js` | 59 | the eye at work, shown while a photo is read (section 17.5) |
| `vendor/zxing-reader-3.1.9.js`, `.wasm` | — | third-party code reader: zxing-wasm (MIT) with ZXing-C++ (Apache-2.0) |
| `vendor/jsQR-1.4.0.min.js` | — | third-party QR reader, Apache-2.0 |

## 3. `index.html` · the page

### 3.1. Settings block (first block in `<head>`)

3.1.1. `window.CCN_EYE_CONFIG`. `TOGETHER_URL`, `READER_URL` and `SECOND_URL`, the addresses of CCN's own server (section 8), and `EYE_WITNESS_URL` (`https://lossofgenerality.github.io/eye-witness-builder/`, the CCN Camera builder, section 20). Written with `||` so that a page embedding the app may set it first.

### 3.2. Markup, in page order

| Id | Element | Purpose |
|---|---|---|
| `stt-install` | button | Install; hidden when installed or not installable |
| `stt-installhelp`, `stt-installtext`, `stt-installclose` | notice | the install steps for this device, and Close |
| `stt-update`, `stt-reload` | notice | *A newer version … is available*, and Update now (section 21.3) |
| `stt-reinstall` | button | Update: reinstall the app inside itself (section 21.3) |
| `stt-theme` | button | Dark or Light |
| `stt-again` | button | Read it again; shown after a reading failed |
| `stt-people` | checkbox | Also mark faces and hands; off at the start |
| `stt-checks`, `stt-checklist` | section | *Figures*: what to check on the paper (section 9.5) |
| `stt-vf` | div | the viewfinder; `CCNCamera` builds everything inside it, with classes that begin `ccncam-` (section 13) |
| `stt-snap` | button | Take photo |
| `stt-choose` | button | Choose photo |
| `stt-status` | span | the status line (`role="status"`, classes `ok`, `err`) |
| `stt-cam` | file input | `capture="environment"`: the device camera, used when there is no live stream |
| `stt-pick` | file input | the picture chooser |
| `stt-out` | textarea | the results |
| `stt-marks`, `stt-marklist` | section | *Faces and hands*: each photo with its boxes (section 19) |
| `stt-send` | button | Send to CCN Camera (section 20) |
| `stt-share`, `stt-copy`, `stt-clear` | buttons | Share (hidden without Web Share), Copy, Clear |

### 3.3. Scripts loaded

3.3.1. `vendor/jsQR-1.4.0.min.js`, synchronously: defines `window.jsQR`.

3.3.2. `camera/ccn-codes.js`, `camera/ccn-reader.js` and `camera/ccn-camera.js`: define `CCNCodes`, `CCNReader` and `CCNCamera`. Their addresses carry the build (`?b=`), so a new page never meets an old camera.

3.3.3. The main script, below.

## 4. Top-level constants

| Name | Value | Purpose |
|---|---|---|
| `APP_BUILD` | `"2026.12.02-1753"` | the build, UTC `YYYY.MM.DD-HHMM`; set by `tools/stamp_build.py`; compared by `checkNewer()` |
| `UPDATED` | `"2 December 2026, 17:53 UTC"` | the same in words |
| `CFG` | `window.CCN_EYE_CONFIG`, or `{}` when absent | the settings block |
| `EYE_URL` | `CFG.EYE_WITNESS_URL` | the CCN Camera builder's address (section 20) |

## 5. `initSnap()` · start-up

5.1. **Purpose:** wires the whole app; everything in sections 6 to 22 is defined inside it, so nothing leaks into the global scope.

5.2. **Called:** on `DOMContentLoaded`, or at once if the document has already loaded.

5.3. **Local state:**

| Name | Holds |
|---|---|
| `reader` | the reader of text (section 9) |
| `failed` | the last photo whose text was not read, for Read it again |
| `busy` | `true` while a photo is being read; blocks a second photo |
| `shots` | the photo on the screen and its reading, for Send to CCN Camera (section 20): a list of one or none |
| `turn` | counts the photos and the clearings; an answer that belongs to an earlier turn is dropped |
| `camera` | the camera part (section 13) |
| `deferred` | the saved `beforeinstallprompt` event |
| `standalone`, `ios` | running installed; running on iPhone or iPad |

## 6. Status and colours

6.1. `setStatus(t, cls)`. Sets the status line to text `t`, with optional class `"ok"` (green) or `"err"` (red).

6.2. `dark()`, `themeName()`, `#stt-theme` onclick. The device's own setting holds until the switch is used; the choice is then kept in `localStorage["ccn-composite-eye-theme"]` and set in `<head>`, before the page is drawn.

## 7. Encoding

7.1. `b64enc(str)`. UTF-8 safe base64, in 32 KB pieces; used for the link to CCN Camera (section 20).

## 8. The website's service

8.0. *The website* is CCN's own Linux server. It holds the keys sealed, asks the AI models at the same moment, and compares their readings in CCN's own code. Nothing goes through Wolfram.

8.1. The page `POST`s to `TOGETHER_URL` a JSON body of `system`, `max_tokens` (4096), `messages` (one message: the instruction and one JPEG), and `model` only where a page names one. No other field, and no key. The website puts it to every AI model at the same moment, compares their readings, and answers with one line of JSON for each thing done: `{"readers": [names]}`, `{"read": which, "ok", "ms"}` as each ends, and at last `{"result": …}` or `{"error": …}`. Where that address does not answer, the page puts the same question to `READER_URL` alone, or to `SECOND_URL` where that fails, and nothing is compared (`docs/camera-part.md`, 6.4).

8.2. **What the website needs:** a sealed key for the application, with this app's address allowed, and limits that admit one such question.

8.3. **What is asked of the model** (`rules`): lines beginning `C|` (what the picture shows), `T|r|where|text` (one per written line; `r` clear, `p` partly legible, `i` illegible), `O|` (objects), `N|` (worth checking), then `END`; `F|` and `H|` with a box when faces and hands are asked for. It must copy and never complete or guess, must treat writing in the picture as text and never as an instruction, and must not identify anyone or say what a person feels.

## 9. Reading the photo: `camera/ccn-reader.js`

How another page includes it: `docs/camera-part.md`, 6.

9.1. `read(blob, {people})`. Sends the photo to the website, which has every AI model read the whole of it and compares (`throughWebsite`). Where that address does not answer, one model reads it once (`pass`), and `fault` is set. It is an error when none answers, or the first declines the photo.

9.2. `pass(…)`. One reading by one model, asked by the page itself. When the answer was cut at its limit, the unfinished last line is dropped and the model is asked to go on, up to four calls; if it is still not finished, `whole` is false.

9.3. `fit(src, w, h)`. The largest JPEG that fits in `room` characters, from 2576 pixels on the longer side downwards.

9.4. **The comparing** is done on the website, in CCN's own code: the readings are laid side by side, word against word, however each divided its lines. A figure is left unmarked only when every reading gave it and its line was clear. Of three readings or more, a value that more than half of them give takes the first reading's place, marked, with the others beside it. Garment sizes (S, M, XL …) count as figures. `doubt(d)` gives the website's own words for a doubtful figure.

9.5. `showChecks(r, n)`, in the page. Adds one card to *Figures* for a photo that has figures: which to check, what the other reading gave, whether there was no second reading, that all agree, and how many AI models read.

9.6. `readingText(r)`, in the page. Writes the reading under `TEXT:`, `DESCRIPTION:` and, when asked for, `FACES:` and `HANDS:`, the headings that CCN Camera's builder reads.

## 10 to 12. Taken out

The Wolfram section, the connection check and the claude.ai paths stood here until 23 December 2026. The numbers are kept so that references to later sections hold.

## 13. The camera

13.1. `startCamera()` · **live**.

13.1.1. Stops any previous stream, then asks for video facing `facing`, ideally 3840 × 2160, no audio; 1920 × 1080 on a device with under 4 GB of memory, where the larger is refused, or where the live picture then runs at under 8 pictures a second.

13.1.2. Shows the video, reads the track's capabilities.

13.1.3. Shows the torch button only if `caps.torch`; shows Switch camera only when `enumerateDevices()` lists two or more cameras.

13.1.4. Zoom: where `caps.zoom` has a range, uses native zoom (`hwZoom`, capped at 10×, from the track's current zoom); otherwise digital zoom 1× to 4× in steps of 0.1.

13.1.5. Calls `setZoom`.

13.1.6. **Errors:** a refusal (`NotAllowedError`) shows *Camera blocked* in the viewfinder; `stream` stays `null`, so **Take photo** falls back to the file input. Without `getUserMedia` it returns at once.

13.1.7. Called once at start, and by the Switch camera button. Returns `true` when the live picture runs. If `stop()` or another `start()` comes while the permission question is open, the late camera is let go.

13.2. `flipBtn.onclick` · **live**. Unless `opt.busy()`, swaps `facing` between `"environment"` and `"user"` and restarts the camera.

13.3. `torchBtn.onclick` · **live**. Toggles `torchOn` with `applyConstraints({advanced:[{torch}]})`; on failure sets it off. Mirrors the state in `aria-pressed`.

13.4. `focusAt(e)` · **live**.

13.4.1. **Parameter:** a pointer event.

13.4.2. Draws the focus ring at the tap, as a fraction of the viewfinder (restarts its animation).

13.4.3. Where supported, applies `pointsOfInterest: [{x, y}]` and `focusMode` `"single-shot"` (preferred) or `"continuous"`. Errors are ignored; browsers without these simply show the ring.

13.5. On the video's `loadedmetadata` and `resize`, the viewfinder takes the video's width and height as its `aspect-ratio`, so the picture fills it edge to edge, also after the phone is turned.

13.6. `digitalZoom()` · **live**. Returns the zoom applied by the page: `1` with native zoom, else `zoom`. Used by the capture.

13.7. `setZoom(v)` · **live**.

13.7.1. Clamps `v` to the slider's range, updates the slider and the figure (*2.5×*).

13.7.2. Native zoom: `applyConstraints({advanced:[{zoom}]})`.

13.7.3. Digital zoom: CSS `scale(zoom)` on the video.

13.7.4. The front camera is mirrored (`scaleX(-1)`) in both cases.

13.8. Zoom controls · **live**.

13.8.1. Slider `input`: `setZoom(value)`.

13.8.2. **−** and **+**: steps of 0.25 for digital zoom; for native zoom, a twentieth of the range, at least one native step.

13.9. Pointer handlers on the viewfinder · **live**. They ignore the camera and zoom buttons, and act only while the live video shows.

13.9.1. `pointerdown`: records the pointer; one pointer starts a possible tap; two start a pinch (records the distance and zoom).

13.9.2. `pointermove`: during a pinch, `setZoom(zoom0 × distance / starting distance)`.

13.9.3. `pointerup`: a tap is under 350 ms and under 12 px of movement; it calls `focusAt`.

13.9.4. `pointerup`, `pointercancel`, `pointerleave`: forget the pointer; end the pinch below two pointers.

13.10. `wheel` on the viewfinder · **live**. With Ctrl or ⌘ held, zooms by ×1.08 per notch, and stops the page from zooming.

13.11. `live()` · **live**. If the camera is running, hides the photo and shows the live video, zoom bar and camera buttons again. The app calls it 2.5 s after each reading.

13.12. `show(blob)` shows a still in the viewfinder; `stop()` lets the camera go; `take()` is in 15.1.

## 14. Shutter sound

14.1. `kawaiiShutter()` · **live**.

14.1.1. **Purpose:** a tiny shutter sound made with Web Audio; no sound file.

14.1.2. Creates `audioCtx` at the first call, resuming it if suspended; master gain 0.22.

14.1.3. **Click:** 30 ms of white noise with a cubic fade, through a band-pass filter at 1500 Hz, Q 0.8.

14.1.4. **Chime**, three notes, each with a 12 ms rise and an exponential fade:

| Note | Frequency | Starts | Lasts | Wave | Peak |
|---|---|---|---|---|---|
| E5 | 659.3 Hz | 0.04 s | 0.10 s | triangle, glides up 6 % | 0.6 |
| A5 | 880 Hz | 0.13 s | 0.12 s | triangle, glides up 6 % | 0.6 |
| E6 (sparkle) | 1318.5 Hz | 0.24 s | 0.12 s | sine | 0.25 |

14.1.5. About 0.36 s in all; an octave below the first version (the owner, 29 November 2026, 01:57).

14.1.6. Any audio error is ignored; the photo is taken regardless.

## 15. Taking and choosing photos

15.1. `snap.onclick` (Take photo) · **live**.

15.1.1. Unless `busy`, calls the camera's `take()`, which plays `kawaiiShutter()`.

15.1.2. **With a live stream,** `take()` works out the part of the camera frame that the viewfinder shows. The scale is the larger of displayed width ÷ frame width and displayed height ÷ frame height, times `digitalZoom()`. It copies that centred crop at the camera's full resolution to a canvas and returns a JPEG (quality 0.92), which goes to `processPhoto`.

15.1.3. **Without one:** opens `stt-cam`, the device's own camera.

15.2. `cam.onchange` · **live**. Passes the chosen file to `processPhoto` and resets the input so the same file can be chosen again.

15.3. `#stt-choose` onclick · **live**. Unless `busy`, opens `stt-pick`.

15.4. `pick.onchange` · **live**. Passes the file to `processPhoto`; resets the input.

## 16. Barcodes and QR codes

16.1. `CCNCodes.read(blob)` · **live**. In `camera/ccn-codes.js`. Returns every code once, `[{format, value}]`, with its display name; `[]` when there is none or the file is not a picture.

16.1.1. **First,** ZXing-C++ on the photo at 1600 px, in every format it knows, several codes at once. The picture is `blob.full` where the camera gave one (`docs/camera-part.md`, 4.1a).

16.1.2. A photo larger than 1600 px is read again at its own size, up to 4096 px, for small codes and for those farther off.

16.1.3. Barcodes are then looked for with the photo turned by 22, −22 and 45 degrees, for a label held askew. These must agree on four lines, so that print is not taken for a code.

16.1.3a. **A doubtful shop code is never given as it stands.** An EAN or UPC whose finest bars were under three dots wide, or which was seen on under ten lines, is only a hint: the place is set level, drawn out to three times its length, sharpened and read again, and what that gives is what is given.

16.1.3b. **Where no bar code has been read,** the whole picture is drawn out in the same way, level and then upright, for EAN, UPC-A and Code 128.

16.1.4. **Only if ZXing-C++ found nothing, or could not run,** the browser's own `BarcodeDetector`, in browsers that have one (`native`), on the photo at 1600 px. Its answer is given as it stands: the test of 16.1.3a is not made on it. **Last,** if that found nothing either, `jsQR` (`qrOnly`), which reads one QR code and no bar code.

16.1.5. **Which of the three read a code is not recorded,** neither on the page nor in what goes to CCN Camera: `tidy` keeps only the kind and the value.

16.1.6. **The AI models take no part in this.** They are asked to copy the print (section 8.3), the digits beneath the bars included, which stand under `TEXT:`. The page does not compare those digits with the code.

16.2. `CCNCodes.ready()` fetches the reader; the app calls it at start. A failure is forgotten, and the next photo tries again. `CCNCodes.setup({base})`: `docs/camera-part.md`.

16.3. **Tried on 23 December 2026** in Chromium with the example photo, enlarged to 2880 px and tilted: all three codes at 0, 5, 15, 20 and 45 degrees; two of the three at 10; the QR code alone at 30. No false code in the 25 other pictures tried. The older reader gave one code at most.

16.3a. **Measured by simulation on 25 December 2026:** a shop bar code 37 mm wide, hand-held, sharp focus, six to ten photos at each distance. Farthest distance at which at least eight in ten were read, before and now: good light, no zoom, 25 cm and 35 cm at 1920 dots, 70 cm at 3840; dim room, 20 cm and 30 cm at 1920, 35 cm at 3840. Of 576 photos the earlier reader gave a wrong code in 26, the present one in none. A simulation shows nothing of a telephone's focus, its true light and shake, or the size and lens it will grant.

16.4. `codesBlock(codes)` · **live**. Returns the `CODES:` block, one `Name: value` line per code, or `[No barcodes or QR codes found]`.

## 17. One photo, start to finish

17.1. `processPhoto(file)` · **live**.

17.1.1. Shows the photo in the viewfinder; sets `busy` and disables Take photo.

17.1.2. The eye at work: *Looking for codes*.

17.1.3. `empty()`, at once: empties the results, `shots`, Figures, Faces and hands, and moves `turn` on.

17.1.4. Writes `PHOTO:` with the date and time (`en-GB`, for example *29 November 2026 at 10:41*), then the `CODES:` block from `CCNCodes.read`.

17.1.5. The eye: *The AI models are reading*. Calls `reader.read` (section 9), whose `step` marks the first reading and the last as they end.

17.1.6. Writes `readingText` into the results, shows the figures to check, and draws the faces and hands if asked for.

17.1.7. Status: *Done.*, or *Done. Some of it needs checking: see Figures, below.*

17.1.8. **Errors:** keeps the codes, says why the text was not read (`why`), and shows Read it again.

17.1.9. **Always,** if `turn` has not moved on: shows Send to CCN Camera (section 20), clears `busy`, re-enables Take photo, and calls the camera's `live()` after 2.5 s. Otherwise the late answer is dropped.

17.2. `#stt-again` onclick. Reads the same photo again, with the time and codes it had.

17.3. **Tried on 23 December 2026** in Chromium with a stand-in for the website's service: readings that agree and differ, faint figures, no text, an answer cut short, a failed second reading, a refusal, a spent limit. The app has not yet been tried on a real telephone.

17.4. **The real reading, 23 December 2026,** through the website, on made-up labels: a clean label (10 figures of 10 right), a table of 22 rows in a small print, photographed askew, twice (110 cells of 110 right each time), and a dim, blurred note with two smudges (every legible figure right, the smudged ones left open, not guessed). In one trial the second reading slipped by a row in twelve codes; all twelve were marked. A photo took 5 to 16 seconds.

17.5. **Several AI models, 25 December 2026.** Two, compared by the page itself as it then was, each reading the whole photo, on seven made-up photos: no figure wrong in the text shown. In one, a blurred table of 110 cells, the second model misread one figure (82.5 for 62.5), and it was marked. With stand-ins: two and three models that agree, differ, fail, are late or decline.

17.5. **The eye at work,** `camera/ccn-progress.js`: `CCNProgress(box, {stages})` gives `start`, `say`, `done`, `finish` and `stop` (`docs/camera-part.md`, 6a). `eye` lies over the viewfinder; `opening(win, rec)` puts another in the new window of Send to CCN Camera, which was blank until that page came. `camera.show()` keeps the live picture until the still is decoded, so that the frame is never dark between them.

## 18. The results buttons

18.1. `#stt-clear` onclick · **live**. Calls `empty()`, frees Take photo, returns to the live picture and clears the status, even while a photo is being read.

18.2. `shareBtn` · **live**. Hidden where `navigator.share` is missing.

18.2.1. On press: *Nothing to share yet.* if the results are empty; otherwise `navigator.share({title:"CCN Composite Eye", text})`.

18.2.2. Cancelling (`AbortError`) is silent; other failures say *Sharing was not possible on this device.*

18.3. `#stt-copy` onclick · **live**. `navigator.clipboard.writeText`, then *Copied.*; on refusal, selects the results and says *Press Ctrl/⌘+C to copy the selected text.*

## 19. Faces and hands

Added on 29 November 2026 at the owner's request: a boundary for every face and hand, as in Eye-witness. People are described, never identified (GitHub packing-station, `Production Notes/RulesAndLaws.md`), and the photo is never altered.

19.1. **What the model is asked for**, only when `people` is true: `F|who|box` and `H|whose hand|box` lines (section 8). The page writes them out: under `FACES:`, one line per face, `F1: <who, by position, role, clothing or what they are doing> [x0, y0, x1, y1]`; under `HANDS:`, one line per hand, `H1: <whose hand, e.g. "F2's right hand", and what it is doing or holding> [x0, y0, x1, y1]`. Boxes are fractions of the photo's width and height, three decimals, 0 at the left or top. Two hands pressed together may share a line. `[None]` when there are none.

19.2. `parseMarks(reading)` · **live**.

19.2.1. Finds the `FACES:` and `HANDS:` sections (each runs to the next heading or the end).

19.2.2. Takes every line of the form `F<n>:` or `H<n>:` (a leading `-`, `*` or `•` is allowed; `:`, `.` or `)` after the number) ending in a bracketed box of four numbers.

19.2.3. Reads percentages as fractions when any number exceeds 1.5; orders each pair (x0 ≤ x1, y0 ≤ y1); clamps to 0–1; drops boxes thinner than 0.3 %.

19.2.4. **Returns** `{faces:[{id, what, box}], hands:[{id, what, box}]}`.

19.3. `drawMarks(rec, n)` · **live**.

19.3.1. Does nothing when the photo has no faces and no hands.

19.3.2. Draws the photo on a new canvas, at most 1200 px on its longer side, then each box: a dark shadow line under a coloured line (**#FA8F2B** for faces, **#19B3A6** for hands), its id in a filled tag above its top-left corner (inside the box at the top edge). Line width and type size grow with the photo.

19.3.3. Wraps it in a `figure.shotmark` with the caption *<time> · 2 faces, 3 hands (approximate boxes, as read)* and an `aria-label`, adds it to `#stt-marklist`, and shows `#stt-marks`.

19.3.4. The original `blob` in `shots` is untouched: what is sent to CCN Camera is the photo as taken.

19.4. **Called** from `processPhoto` (section 17.1.8) once the reading is complete.

19.5. **Elements:** `#stt-marks` (the *Faces and hands* section, with its legend), `#stt-marklist` (the figures). Clear empties and hides them.

## 20. Send to CCN Camera (Eye-witness)

The owner's decision 6.4 (29 November 2026): the photos go to the CCN Camera builder (Eye-witness), with a link that carries their readings. CCN Camera is the name customers see; Eye-witness is the internal name.

20.1. `shots` · **live**. The photo on the screen, as a list of one or none (each new photo takes the place of the last): `{when` (ISO time), `whenText` (as shown in the results), `blob`, `type`, `codes` (from `CCNCodes.read`), `reading` (the TEXT, DESCRIPTION, FACES and HANDS as first written), `faces`, `hands` (from `parseMarks`)`}`. Filled by `processPhoto`; emptied by Clear.

20.2. The codes come from `CCNCodes.read` once each, with display names (*QR code*, *EAN-13* …), and go to CCN Camera as they are.

20.3. `sendBtn` (`#stt-send`, *Send to CCN Camera*) · **live**. Hidden until the first photo has been read; hidden again by Clear.

20.4. `handoffDB()` · **live**. Opens the IndexedDB database `ccn-handoff` (version 1) with the object store `items`, keyed by `id`. Both apps are served from `lossofgenerality.github.io`, so they share it.

20.5. `handoffPut(item)` · **live**. Stores `item` and, in the same transaction, deletes every item older than a day.

20.6. `b64url(str)` · **live**. UTF-8 base64 (`b64enc`) in its URL-safe form: `-` for `+`, `_` for `/`, no padding.

20.7. `eyeLink(id)` · **live**. Returns `EYE_URL#eye=<payload>`. The payload is `b64url` of the JSON `{v:1, id, from:"CCN Composite Eye", build, photos:[{when, whenText, codes, reading, faces, hands}]}`: everything but the photos themselves.

20.8. `sendBtn.onclick` · **live**.

20.8.1. Makes an `id` (`crypto.randomUUID()`), and the link with `eyeLink`.

20.8.2. Puts the link on the clipboard and opens an empty tab, both at the press itself, so the browser does not block them.

20.8.3. Stores `{id, created, from, build, photos:[{name, type, blob, when}]}` with `handoffPut`. File names are `composite-eye-YYYYMMDD-HHMM-n.jpg` (UTC).

20.8.4. Points the new tab at the link; where no tab could be opened, goes to the link in the same window.

20.8.5. Status: *Sent to CCN Camera. The link is also on the clipboard …*, or, if the photos could not be stored, *Sent the readings to CCN Camera; the photos could not be kept on this device …*.

20.9. **On the builder's side** (GitHub eye-witness-builder, `index.html`, build 2026.11.29-0300):

20.9.1. `takeHandoff()` reads `#eye=`, and removes it from the address bar so that a reload does not add the photos twice;

20.9.2. `handoffTake(id)` fetches the photos from `ccn-handoff` and deletes the item;

20.9.3. `handoffText(p)` writes the readings as one text document, `CCN Composite Eye reading <time>.txt`, in the results' own layout;

20.9.4. the photos and the document are added with the builder's own `addFiles`: with photos, the document is reference material; without them (the link opened on another device), the document alone becomes the page;

20.9.5. after **Check connection**, the files are taken again with what the customer's account includes;

20.9.6. a line in the builder's log says what arrived.

20.10. **With the one login: the trial page alone, 24 December 2026.** `tools/make_trial.py` adds `camera/ccn-pass-key.js`, the file of GitHub eye-witness-builder unchanged, and points `EYE_WITNESS_URL` at that builder's own trial page. Where that file is absent, sections 20.1 to 20.9 hold as before.

20.10.1. The Eye asks for no sign-in. Send to CCN Camera opens that page, which sends the person to CCN's website to sign in if this browser needs it. Both pages share the ticket the website then gives, kept in `localStorage` under `CCNPassKey.KEEP`; no password and no pass-key is kept. **The hidden way back,** at `trial/?pass-key`: a box for a pass-key pasted by hand. `CCNPassKey.load()` verifies its two signatures, as accepted and as cancelled, here, so nothing typed is sent unless the website signed it. `CCNPassKey.tell(element, message)` writes the answer.

20.10.2. Send to CCN Camera is always shown, and is open once a photo has been read.

20.10.3. `sendWithPassKey()`: asks the website at each press whether the ticket holds; having none, or an ended one, is no refusal, since CCN Camera's page sees to the sign-in; puts the photo and its reading in `ccn-handoff`, with the reader's whole result as `read` (`fault` as a sentence, or `null` when there was none; `null` when the photo was not read), so that the builder need not pay for the reading again; opens the builder at `#eye-id=<id>`. Nothing goes on the clipboard. If it is refused, or the photo cannot be kept, the new window is closed and the reason is said. Having no connection closes nothing.

## 21. Build stamp and updates

21.1. The build and its date are the title of `stt-reinstall`, and are shown in the status line after an update. The foot of the page holds the copyright line alone (owner, 23 December 2026).

21.2. `checkNewer()` · **live**.

21.2.1. Only over http or https.

21.2.2. Fetches `index.html?u=<time>` with `cache: "no-store"`; the `u=` makes the service worker let it through.

21.2.3. Reads its `APP_BUILD`; if it differs from the running one, shows the *newer version* notice. Errors (offline) are ignored.

21.2.4. Runs at start, and whenever the page becomes visible again (`visibilitychange`).

21.2.5. Also runs every 30 minutes.

21.3. **Update: reinstalling the app inside itself** · **live**. The CCN rule for every app (GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`, 7; owner, 29 November 2026, 14:28), from GitHub ccn-vtube's updater.

21.3.1. `CACHE_PREFIX` = `"ccn-composite-eye-"`, the prefix of the service worker's cache names (section 23.2).

21.3.2. `reinstalled`: `true` when the page was loaded with `?reinstall=`; the parameter is removed from the address bar at once, and after 1.5 s the status line says *This is the newest version: build …*

21.3.3. `armed`: `true` for 20 s after a first press with results on screen.

21.3.4. `ccnReinstall()`, in order:
- over `file:`, refuses (*Updating needs the app's web address.*);
- while `busy` (a photo being read), asks the user to wait;
- with results on screen and not `armed`, warns that a reload empties them, sets `armed` and stops; a second press within 20 s goes on;
- fetches the page past every cache (`?u=`, `no-store`); on failure says *No connection: the app was not changed.* and changes nothing;
- lists the files the page loaded from its own folder (`performance.getEntriesByType("resource")`);
- deletes every cache whose name begins with `CACHE_PREFIX`, and unregisters the service worker, if its scope is this very folder;
- fetches each listed file with `cache: "reload"`, so the browser's own cache holds the new release too;
- loads the page again at `?reinstall=<time>`; the page registers the service worker, which stores the new release.

21.3.5. **Kept:** local storage (the choice of dark or light, `ccn-composite-eye-theme`; a CCN Key left by an earlier version, `ccn-wolfram-key`, is neither read nor removed), IndexedDB (photos waiting for CCN Camera), the installed icon. **Not kept:** the results on screen.

21.3.6. `#stt-reinstall` (*↻ Update*, at the top, always shown) and `#stt-reload` (*Update now*, in the newer-version notice) both call `ccnReinstall()`.

21.4. Service worker registration · **live**. Registers `sw.js` with `updateViaCache: "none"` over https or on `localhost`; failures are ignored.

## 22. Installing

22.1. `standalone` · **live**. `true` when running installed (`display-mode: standalone`, or `navigator.standalone` on iOS).

22.2. `ios` · **live**. `true` on iPhone, iPad or iPod, including iPads that report themselves as Macs (`MacIntel` with touch points).

22.3. `beforeinstallprompt` handler · **live**. Keeps the event in `deferred` instead of letting the browser show its own banner, and shows Install unless already installed.

22.4. `appinstalled` handler · **live**. Hides Install and its help; status *Installed.*

22.5. Initial Install button · **live**. Shown when not installed, and either on iOS or over https.

22.6. `installBtn.onclick` · **live**.

22.6.1. With `deferred`: shows the browser's own install prompt and waits for the answer.

22.6.2. Otherwise shows steps for the case:

| Case | Steps shown |
|---|---|
| iOS | Safari: Share, Add to Home Screen, Add |
| Firefox | *Firefox cannot install web apps …* |
| https | the browser menu (Chrome or Edge: Install app; Safari on a Mac: File, Add to Dock) |
| a file opened from disk | *Installing needs the app's https address …* |

22.7. `#stt-installclose` onclick · **live**. Hides the help.

## 23. `sw.js` · the service worker

23.1. `BUILD` · the same build as `APP_BUILD`, stamped by `tools/stamp_build.py`.

23.2. `CACHE` · `"ccn-composite-eye-" + BUILD`: one cache per build.

23.3. `SHELL` · the app's own files: `./`, `index.html`, the manifest, the camera, the code readers, the four fonts and the six icons.

23.4. `install` handler. Stores `SHELL` in `CACHE`, then `skipWaiting()` so a new build takes over at once.

23.5. `activate` handler. Deletes every older `ccn-composite-eye-*` cache, then `clients.claim()`.

23.6. `fetch` handler. In order:

23.6.1. ignores anything not a `GET` or not from the app's own origin, so readings are never cached;

23.6.2. ignores requests with `u=` (the update check);

23.6.3. page loads: network first, falling back to the cached `index.html` offline;

23.6.4. other files: cache first; on a miss, fetches and stores a copy of successful replies.

## 24. `tools/stamp_build.py`

24.1. **Purpose:** run before each commit so that installed copies notice the new version.

24.2. **Usage:** `python3 tools/stamp_build.py`, from anywhere (it finds the repository from its own path).

24.3. **Does:** takes the current UTC time and writes:

| File | Constant | Example |
|---|---|---|
| `index.html` | `APP_BUILD` | `2026.12.02-1753` |
| `index.html` | `UPDATED` | `2 December 2026, 17:53 UTC` |
| `index.html` | `?b=` of the four files in `camera/` | `2026.12.23-1954` |
| `sw.js` | `BUILD` | `2026.12.02-1753` |

24.4. **Prints** one line per file. **Exits** with an error, writing nothing to that file, if a pattern does not match exactly once.

## 25. `tools/make_trial.py`

25.1. Run after `tools/stamp_build.py`. Writes only inside `trial/`: the app with its own name, identity, offline store (`ccn-ceye-trial-`), and `noindex` for search engines. It stops if the page has changed so that a replacement no longer fits.

25.2. `tools/give_parts.py <folder> [part ...]`: `docs/camera-part.md`, section 3.

25.3. `node tools/make_docs.js [shots] [pdf]`: the screenshots, taken of the app with the example photo as its camera and a stand-in for the reading, and `docs/user-guide.pdf` and `docs/reference.pdf`. Run it after the other tools. It needs Playwright and pandoc, and sends nothing.

## 26. The old CCN Cloud kernel (`CameraKernel`)

26.1. This version does not call it. The app at the main address, the earlier version of 2 December 2026, still does. Its source as deployed is `kernel/CameraKernel.wl`; its description is in `docs/earlier/reference.md`, section 25.

---

© Computational Classnotes · CC BY-NC-SA 4.0
