<img src="../../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye · Function Reference

*Build 2026.12.02-1753 · updated 2 December 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory

**Read first:** delivery and installing, `docs/mobile.md`; using the app, `docs/user-guide.md`. This reference describes every constant, function and event handler in the code, file by file, in the order they appear.

## 1. Conventions

1.1. Each entry gives its **purpose**, then, where they apply, its **parameters**, what it **returns**, its **side effects**, the **errors** it raises, and **where it is used**.

1.2. **Status of each entry:**

| Mark | Meaning |
|---|---|
| **live** | runs in the published app |
| **claude.ai only** | runs only when the page is opened as an artifact inside claude.ai (`window.claude` present) |
| **dormant** | kept in the code but not reached in this build; the reason is given |

1.3. Element ids all begin `stt-` (from the app's first name, *Snap to Text*). `$(id)` is `document.getElementById(id)`.

1.4. **The CCN Key** is the key the user types to reach the CCN Cloud. Its names in the code (`wolframKey()`, the stored name `ccn-wolfram-key`, the kernel's `key` field) are kept as they are, so keys already stored on devices still work.

1.5. Line numbers refer to `index.html` at build 2026.12.02-1753.

## 2. The files

| File | Lines | Role |
|---|---|---|
| `index.html` | 826 | the whole app: markup, styles and script |
| `sw.js` | 27 | service worker: installing and working offline |
| `manifest.webmanifest` | — | name, icons, colours and screenshots for installing |
| `tools/stamp_build.py` | 20 | stamps the build number before each commit |
| `kernel/CameraKernel.wl` | 63 | the CCN Cloud kernel as deployed (to become `ff_camerakernel.nb`) |
| `vendor/jsQR-1.4.0.min.js` | — | third-party QR reader, Apache-2.0 |

## 3. `index.html` · the page

### 3.1. Settings block (first block in `<head>`)

3.1.1. `window.LAPLACIAN_LAB_CONFIG` · **live**. The CCN Cloud settings: `MODEL` (`"claude-sonnet-5-5"`, the AI model asked to read photos) and `WOLFRAM_URL` (`https://www.wolframcloud.com/obj/ccn2/CameraKernel`) and `EYE_WITNESS_URL` (`https://lossofgenerality.github.io/eye-witness-builder/`, the CCN Camera builder, section 20). Written with `||` so that a page embedding the app may set it first.

### 3.2. Markup, in page order

| Id | Element | Purpose |
|---|---|---|
| `stt-install` | button | Install; hidden when installed or not installable |
| `stt-installhelp`, `stt-installtext`, `stt-installclose` | notice | the install steps for this device, and Close |
| `stt-update`, `stt-reload` | notice | *A newer version … is available*, and Update now (section 21.3) |
| `stt-reinstall` | button | Update: reinstall the app inside itself (section 21.3) |
| `stt-keybox`, `stt-key`, `stt-keystate` | field | the CCN Key (password field) and its connection pill |
| `stt-vf` | div | the viewfinder; takes the camera's aspect ratio |
| `stt-ph` | div | placeholder text (*No photo yet*, *Camera blocked*) |
| `stt-video` | video | the live camera (`autoplay playsinline muted`) |
| `stt-shot` | img | the photo being read |
| `stt-canvas` | canvas | off-screen, for the capture |
| `stt-focus` | div | the orange tap-to-focus ring |
| `stt-camtools`, `stt-flip`, `stt-torch` | buttons | switch camera; torch (`aria-pressed`) |
| `stt-zoombar`, `stt-zout`, `stt-zoom`, `stt-zin`, `stt-zval` | controls | zoom −, slider, +, and the figure |
| `stt-snap` | button | Take photo |
| `stt-choose` | button | Choose photo |
| `stt-status` | span | the status line (`role="status"`, classes `ok`, `err`) |
| `stt-cam` | file input | `capture="environment"`: the device camera, used when there is no live stream |
| `stt-pick` | file input | the picture chooser |
| `stt-out` | textarea | the results |
| `stt-marks`, `stt-marklist` | section | *Faces and hands*: each photo with its boxes (section 19) |
| `stt-send` | button | Send to CCN Camera (section 20) |
| `stt-share`, `stt-copy`, `stt-clear` | buttons | Share (hidden without Web Share), Copy, Clear |
| `stt-wlfig`, `stt-wlimg` | figure | Wolfram graphics; **dormant** with the WOLFRAM section |
| `stt-build` | p | *Build … · Updated …* |

### 3.3. Scripts loaded

3.3.1. `vendor/jsQR-1.4.0.min.js`, synchronously: defines `window.jsQR`.

3.3.2. ZXing 0.21.3 from jsDelivr, `async`: defines `window.ZXing` when it arrives. The app works without it.

3.3.3. The main script, below.

## 4. Top-level constants

| Name | Value | Purpose |
|---|---|---|
| `APP_BUILD` | `"2026.12.02-1753"` | the build, UTC `YYYY.MM.DD-HHMM`; set by `tools/stamp_build.py`; compared by `checkNewer()` |
| `UPDATED` | `"2 December 2026, 17:53 UTC"` | the same in words, for the foot of the page |
| `CFG` | `window.LAPLACIAN_LAB_CONFIG`, or `{}` when absent | the settings block |
| `KERNEL_URL` | `CFG.WOLFRAM_URL` as a string | the CCN Cloud address |
| `EYE_URL` | `CFG.EYE_WITNESS_URL` | the CCN Camera builder's address (section 20) |
| `HARDWIRED_API_KEY` | `""` | an AI key for direct calls; **empty by rule**, so `readWithApi` is dormant |

## 5. `initSnap()` · start-up

5.1. **Purpose:** wires the whole app; everything in sections 6 to 22 is defined inside it, so nothing leaks into the global scope.

5.2. **Called:** on `DOMContentLoaded`, or at once if the document has already loaded (lines 688–689).

5.3. **Local state:**

| Name | Holds |
|---|---|
| `MODEL` | `CFG.MODEL` or `"claude-sonnet-5-5"` |
| `sample`, `mcp` | claude.ai capabilities, or `null` (section 9) |
| `busy` | `true` while a photo is being read; blocks a second photo |
| `shots` | this session's photos and readings, for Send to CCN Camera (section 20) |
| `stream` | the live camera `MediaStream`, or `null` |
| `kernelOk` | `true` after a successful connection check |
| `track`, `caps` | the video track and its capabilities |
| `hwZoom` | `{min, max, step}` when the camera zooms natively, else `null` |
| `zoom`, `facing`, `torchOn` | the zoom factor; `"environment"` or `"user"`; the torch state |
| `audioCtx` | the Web Audio context, made at the first photo |
| `deferred` | the saved `beforeinstallprompt` event |
| `standalone`, `ios` | running installed; running on iPhone or iPad |

## 6. Key and status helpers

6.1. `cleanKey(k)` and `wolframKey()` · **live**. `cleanKey` drops every space and every kind of quote mark anywhere in a key (" ' ` ‘ ’ ‚ ‛ “ ” „ ‟ ′ ″ « » ‹ › ＂ ＇), the CCN standard (GitHub ccn-hoshino-and-colleagues, `common/working-practice.md`, Keys and passkeys; `common/REPEATED-MISTAKES.md`, 1). It is applied when the key is typed (the field shows the cleaned key), when it is remembered, when it is read back, and before every call. `wolframKey()` returns the cleaned CCN Key field, or `""`. Tested before release by typing the key into the page in thirteen forms (every quote mark, spaces inside and around): all reached the CCN Cloud as the same key.

6.2. `kernelOn()` · **live**. Returns `true` when both `KERNEL_URL` and a key are present. Used by `processPhoto` and `runWolfram`.

6.3. `apiKey()` · **dormant**. Returns `HARDWIRED_API_KEY`, which is empty.

6.4. `setStatus(t, cls)` · **live**. Sets the status line to text `t`, with optional class `"ok"` (green) or `"err"` (red).

6.5. `append(block)` · **dormant** (used only by `runWolfram`). Adds a block to the end of the results after a blank line, trims trailing space, scrolls to the end.

## 7. Encoding

7.1. `b64enc(str)` · **live**. UTF-8 safe base64: encodes `str` with `TextEncoder` and converts it in 32 KB chunks (so large payloads do not overflow `String.fromCharCode`). Needed because the kernel receives Δ, ∇ and other non-Latin characters.

7.2. `b64dec(b)` · **live**. The inverse: base64 to a UTF-8 string.

## 8. The CCN Cloud

8.1. `kernelCall(params)` · **live**.

8.1.1. **Purpose:** one request to CameraKernel.

8.1.2. **Parameters:** an object of form fields, for example `{mode:"chat", payload_b64:…}`. The `key` field is added from `wolframKey()`.

8.1.3. **Does:** `POST`s the fields as `application/x-www-form-urlencoded` to `KERNEL_URL` and parses the JSON reply.

8.1.4. **Returns:** the reply object.

8.1.5. **Errors:**

| Condition | Message |
|---|---|
| network failure | *Couldn't reach the CCN Cloud. Check your connection.* |
| reply not JSON | *The CCN Cloud sent an unreadable reply (HTTP n).* |
| `Message` is `"bad key"`, or `Failure` mentions *forbidden* | *The CCN Cloud refused the key. Check your CCN Key.* |
| any other `Success:false` or `Failure` | the kernel's `Message`, or *The CCN Cloud reported an error.* |

8.2. `PROMPT` · **live**. The instruction sent with each photo: reply with exactly four headings, `TEXT:` (every piece of text, as written, keeping line breaks and reading order, or `[No text found]`), `DESCRIPTION:` (two to five sentences; people described without guessing who they are), `FACES:` and `HANDS:` (one numbered line per face or hand, `F1: … [x0, y0, x1, y1]` and `H1: … [x0, y0, x1, y1]`, or `[None]`; section 19). The third heading, `WOLFRAM:`, is kept in a comment below it with the steps to restore it (switched off by the owner on 29 November 2026, 01:10).

## 9. Reading the photo

9.1. `toJpegBase64(blob, maxSide, q)` · **live**.

9.1.1. **Parameters:** an image `Blob` or `File`; the longest side in pixels; the JPEG quality, 0 to 1.

9.1.2. **Returns:** a promise of the JPEG as base64, without the `data:` prefix. Never enlarges.

9.1.3. **Errors:** *Couldn't open that image.*

9.2. `readWithKernel(file)` · **live**. The normal reading path.

9.2.1. Reduces the photo to 1200 px at quality 0.85.

9.2.2. Builds an AI Messages request `{model: MODEL, max_tokens: 4096, messages: [user: image, PROMPT]}`, encodes it with `b64enc`, and sends it with `kernelCall({mode:"chat", payload_b64})`.

9.2.3. **Returns:** the decoded `text_b64`, trimmed.

9.2.4. **Errors:** `"no chat key stored"` becomes *The CCN Cloud has no AI key stored for CameraKernel. Run Step 1 (CloudPut) in the CCN Cloud.*; any other `error` becomes *Kernel chat failed: …*.

9.3. `readWithApi(file)` · **dormant**. Calls the AI provider directly from the browser with `HARDWIRED_API_KEY` (1568 px, quality 0.9). Not reached, because the key is empty: published apps keep no AI key in the page. Its errors: 401 *The API key was rejected …*; 429 *Rate limit reached …*; otherwise the provider's message.

9.4. `sampleMessages` · **claude.ai only**. Plain-English text for the error codes of claude.ai's `sample` capability: `not_granted`, `images_unavailable`, `image_rejected`, `rate_limited`, `refused`, `session_expired`, `empty_completion`. Used by `processPhoto`.

## 10. Wolfram (the switched-off WOLFRAM section)

All of section 10 except `PRELUDE` is **dormant**: the WOLFRAM heading is commented out of `PROMPT` and the button that ran `runWolfram` was removed. `PRELUDE` stays live because the connection check uses it.

10.1. `PRELUDE` · **live**. Wolfram Language definitions from Laplacian Lab, sent before any code: the variables `𝒶𝓇ℊ𝓈 = {x, y, z}`, the dimension `𝒹`, `𝒞enter`, `ℋelp`, and the Laplacian notation `Δ[n][expr]` (the n-th Laplacian), `Δ[expr]`, and the operator form `𝝟 ⊗ expr`.

10.2. `SUP` · dormant. Maps superscript digits ⁰–⁹ to 0–9, for `rewriteDelta`.

10.3. `rewriteDelta(s)` · dormant. Rewrites the ways a model may write a Laplacian into the prelude's notation: `∇²` and `∇^2` to `Δ`; `Δ^n`, `Δ(n)`, `Δⁿ`, `Δn f` to `Δ[n]@`; a bare `Δ f` to `Δ[1]@`. Returns the rewritten string.

10.4. `tidyOutput(t)` · dormant. Cleans the kernel's text: drops `Symbol::undefined2` and `General::messages` lines and `Out[n]=` labels, and writes `Derivative[k][f]` as `f^(k)`.

10.5. `latestWolframSection()` · dormant. Returns the code under the last `WOLFRAM:` heading in the results, up to the next heading or divider; `""` when absent or `[None]`.

10.6. `mcpMessages` · claude.ai only, dormant. Plain-English text for the error codes of claude.ai's `mcp` capability (`server_not_connected`, `needs_reauth`, `not_in_manifest`, `blocked_by_policy`, `approval_required`, `selection_required`, `server_unavailable`).

10.7. `runWolfram()` · dormant.

10.7.1. Takes the selected text in the results, or else `latestWolframSection()`.

10.7.2. Prefixes `PRELUDE`, applies `rewriteDelta`.

10.7.3. Evaluates it through claude.ai's Wolfram connector (`WolframLanguageEvaluator`, 60 s) when `mcp` exists, otherwise through `kernelCall({mode:"wolfram", code_b64})`.

10.7.4. Appends `WOLFRAM RESULT:` with the tidied text; shows any graphics in `stt-wlfig`.

10.7.5. Sets `busy` while it runs.

## 11. Connection check

11.1. `CHECK_CODE` · **live**. `{$VersionNumber, 1 + 1, Δ[1][x^2 + y^2 + z^2]}`; a working kernel answers `{version, 2, 6}`, which proves that it evaluates code and that the prelude loaded.

11.2. `setKeyState(t, cls)` · **live**. Sets the pill beside the key: text `t`, class `"ok"`, `"warn"` or `"no"`.

11.3. `checkKernel()` · **live**.

11.3.1. With no key: *Not connected*.

11.3.2. Otherwise shows *Checking…* and sends `PRELUDE + CHECK_CODE` in `wolfram` mode.

11.3.3. On `{v, 2, 6}`: sets `kernelOk`, shows *Connected · CCN Cloud*; if the reply has `chat_ready: false`, adds *· no AI key on the kernel* (class `warn`) and warns in the status line.

11.3.4. On any other answer: *Kernel answered oddly*, and the first 120 characters in the status line.

11.3.5. On an error: *Not connected*, and the error in the status line.

11.4. Key field handlers · **live**.

11.4.1. At start, the key is restored from `localStorage["ccn-wolfram-key"]`.

11.4.2. `change`: saves the key (or removes it when the field is empty), then runs `checkKernel()`.

11.4.3. `keydown` Enter: leaves the field, which fires `change`.

11.4.4. Storage errors (private windows) are ignored.

## 12. Capabilities inside claude.ai (anonymous async block, lines 441–449)

12.1. **claude.ai only** for the first two steps:

12.1.1. asks `window.claude.use("sample")` and `use("mcp")`; each becomes `null` outside claude.ai;

12.1.2. inside claude.ai, hides the key field, because claude.ai's own model and Wolfram connector are used.

12.2. **live:** outside claude.ai, runs `checkKernel()` if a key was restored, or else asks for the key in the status line.

## 13. The camera

13.1. `startCamera()` · **live**.

13.1.1. Stops any previous stream, then asks for video facing `facing`, ideally 1920 × 1080, no audio.

13.1.2. Shows the video, reads the track's capabilities.

13.1.3. Shows the torch button only if `caps.torch`; shows Switch camera only when `enumerateDevices()` lists two or more cameras.

13.1.4. Zoom: where `caps.zoom` has a range, uses native zoom (`hwZoom`, capped at 10×, from the track's current zoom); otherwise digital zoom 1× to 4× in steps of 0.1.

13.1.5. Calls `setZoom`, and `fitViewfinder` once the video's size is known.

13.1.6. **Errors:** a refusal (`NotAllowedError`) outside claude.ai shows *Camera blocked* in the viewfinder; `stream` stays `null`, so **Take photo** falls back to the file input. Without `getUserMedia` it returns at once.

13.1.7. Called once at start, and by the Switch camera button.

13.2. `flipBtn.onclick` · **live**. Unless `busy`, swaps `facing` between `"environment"` and `"user"` and restarts the camera.

13.3. `torchBtn.onclick` · **live**. Toggles `torchOn` with `applyConstraints({advanced:[{torch}]})`; on failure sets it off. Mirrors the state in `aria-pressed`.

13.4. `focusAt(e)` · **live**.

13.4.1. **Parameter:** a pointer event.

13.4.2. Draws the focus ring at the tap, as a fraction of the viewfinder (restarts its animation).

13.4.3. Where supported, applies `pointsOfInterest: [{x, y}]` and `focusMode` `"single-shot"` (preferred) or `"continuous"`. Errors are ignored; browsers without these simply show the ring.

13.5. `fitViewfinder()` · **live**. Sets the viewfinder's `aspect-ratio` to the video's width and height, so the picture fills it edge to edge.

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

13.11. `showLive()` · **live**. If the camera is running, hides the photo and shows the live video, zoom bar and camera buttons again. Called 2.5 s after each reading.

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

15.1.1. Unless `busy`, plays `kawaiiShutter()`.

15.1.2. **With a live stream:** works out the part of the camera frame that the viewfinder shows. The scale is the larger of displayed width ÷ frame width and displayed height ÷ frame height, times `digitalZoom()`. It copies that centred crop at the camera's full resolution to `stt-canvas`, hides the zoom bar and camera buttons, and passes a JPEG (quality 0.92) to `processPhoto`.

15.1.3. **Without one:** opens `stt-cam`, the device's own camera.

15.2. `cam.onchange` · **live**. Passes the chosen file to `processPhoto` and resets the input so the same file can be chosen again.

15.3. `#stt-choose` onclick · **live**. Unless `busy`, opens `stt-pick`.

15.4. `pick.onchange` · **live**. Hides the zoom bar and camera buttons and passes the file to `processPhoto`; resets the input.

## 16. Barcodes and QR codes

16.1. `FORMAT_NAMES` · **live**. Display names for both naming schemes: the browser's (`qr_code`, `ean_13`, …) and ZXing's (`QR_CODE`, `EAN_13`, `RSS_14` = GS1 DataBar, `MAXICODE`, …).

16.2. `imageToCanvas(blob, maxSide)` · **live**. Decodes the image with `createImageBitmap`, scales it to at most `maxSide` (never enlarges), and draws it on a new canvas with `willReadFrequently`. Returns the canvas.

16.3. `zxingDecode(c)` · **live when ZXing has loaded**.

16.3.1. Converts the canvas to luminance (0.299 R + 0.587 G + 0.114 B).

16.3.2. Decodes with ZXing's `MultiFormatReader`, `TRY_HARDER`, through a `HybridBinarizer`.

16.3.3. If nothing is found, tries again with the image inverted (light codes on dark).

16.3.4. Returns `[{format, value}]` (at most one code), or `[]`, also when ZXing is absent.

16.4. `readCodes(blob)` · **live**.

16.4.1. Scales the photo to 1600 px.

16.4.2. **First,** the browser's `BarcodeDetector`, with every format it supports; can return several codes.

16.4.3. **Then** `zxingDecode`.

16.4.4. **Last,** `jsQR` with `inversionAttempts: "attemptBoth"`, for QR codes offline.

16.4.5. Returns `[{format, value}]`; any error gives `[]`.

16.5. `codesBlock(codes)` · **live**. Removes duplicates (same format and value) and returns the `CODES:` block, one `Name: value` line per code, or `[No barcodes or QR codes found]`.

## 17. One photo, start to finish

17.1. `processPhoto(file)` · **live**.

17.1.1. Shows the photo in the viewfinder; sets `busy` and disables Take photo.

17.1.2. Status: *Scanning for barcodes and QR codes…*

17.1.3. Starts the block. When the results already hold something, it puts a divider line (`────────────`) between the old and the new.

17.1.4. Writes `PHOTO:` with the date and time (`en-GB`, for example *29 November 2026 at 10:41*), then the `CODES:` block from `readCodes`.

17.1.5. Status: *Reading text and describing the photo…*

17.1.6. Reads the text by the first path available:

| Path | When | Status |
|---|---|---|
| claude.ai `sample`, with the photo, uncached, streaming into the results as it arrives | inside claude.ai | claude.ai only |
| `readWithKernel` | a key is entered | **live** |
| `readWithApi` | a hardwired key exists | dormant |
| none: keeps the codes; status *Codes scanned. Enter your CCN Key above to read text too.* | no key | **live** |

17.1.7. Status: *Done. Results added below.*

17.1.8. **Errors:** keeps the codes (and any partial text from `sample`); shows the matching `sampleMessages` entry, the error's message, or *Something went wrong reading the photo. Try again.*

17.1.9. **Always:** keeps the photo and its reading in `shots`, with its faces and hands from `parseMarks`, draws them with `drawMarks` (section 19), and shows Send to CCN Camera (section 20); clears `busy`, re-enables Take photo, and calls `showLive` after 2.5 s.

## 18. The results buttons

18.1. `#stt-clear` onclick · **live**. Empties the results, `shots` and *Faces and hands*, hides Send to CCN Camera and the Wolfram figure, clears the status.

18.2. `shareBtn` · **live**. Hidden where `navigator.share` is missing.

18.2.1. On press: *Nothing to share yet.* if the results are empty; otherwise `navigator.share({title:"CCN Composite Eye", text})`.

18.2.2. Cancelling (`AbortError`) is silent; other failures say *Sharing was not possible on this device.*

18.3. `#stt-copy` onclick · **live**. `navigator.clipboard.writeText`, then *Copied.*; on refusal, selects the results and says *Press Ctrl/⌘+C to copy the selected text.*

## 19. Faces and hands

Added on 29 November 2026 at the owner's request: a boundary for every face and hand, as in Eye-witness. People are described, never identified (GitHub packing-station, `Production Notes/RulesAndLaws.md`), and the photo is never altered.

19.1. **What the model is asked for** (`PROMPT`, section 8.2): under `FACES:`, one line per face, `F1: <who, by position, role, clothing or what they are doing> [x0, y0, x1, y1]`; under `HANDS:`, one line per hand, `H1: <whose hand, e.g. "F2's right hand", and what it is doing or holding> [x0, y0, x1, y1]`. Boxes are fractions of the photo's width and height, three decimals, 0 at the left or top. Two hands pressed together may share a line. `[None]` when there are none.

19.2. `parseMarks(reading)` · **live**.

19.2.1. Finds the `FACES:` and `HANDS:` sections (each runs to the next heading or the end).

19.2.2. Takes every line of the form `F<n>:` or `H<n>:` (a leading `-`, `*` or `•` is allowed; `:`, `.` or `)` after the number) ending in a bracketed box of four numbers.

19.2.3. Reads percentages as fractions when any number exceeds 1.5; orders each pair (x0 ≤ x1, y0 ≤ y1); clamps to 0–1; drops boxes thinner than 0.3 %.

19.2.4. **Returns** `{faces:[{id, what, box}], hands:[{id, what, box}]}`.

19.3. `drawMarks(rec, n)` · **live**.

19.3.1. Does nothing when the photo has no faces and no hands.

19.3.2. Draws the photo on a new canvas, at most 1200 px on its longer side, then each box: a dark shadow line under a coloured line (**#FA8F2B** for faces, **#19B3A6** for hands), its id in a filled tag above its top-left corner (inside the box at the top edge). Line width and type size grow with the photo.

19.3.3. Wraps it in a `figure.shotmark` with the caption *Photo n · <time> · 2 faces, 3 hands (approximate boxes, as read)* and an `aria-label`, adds it to `#stt-marklist`, and shows `#stt-marks`.

19.3.4. The original `blob` in `shots` is untouched: what is sent to CCN Camera is the photo as taken.

19.4. **Called** from `processPhoto` (section 17.1.9) once the reading is complete, or partial after an error.

19.5. **Elements:** `#stt-marks` (the *Faces and hands* section, with its legend), `#stt-marklist` (the figures). Clear empties and hides them.

## 20. Send to CCN Camera (Eye-witness)

The owner's decision 6.4 (29 November 2026): the photos go to the CCN Camera builder (Eye-witness), with a link that carries their readings. CCN Camera is the name customers see; Eye-witness is the internal name.

20.1. `shots` · **live**. This session's photos, in order: `{when` (ISO time), `whenText` (as shown in the results), `blob`, `type`, `codes` (from `codesList`), `reading` (the TEXT, DESCRIPTION, FACES and HANDS as first written), `faces`, `hands` (from `parseMarks`)`}`. Filled by `processPhoto`; emptied by Clear.

20.2. `codesList(codes)` · **live**. Like `codesBlock`, but returns the codes as `[{format, value}]`, once each, with display names (*QR code*, *EAN-13* …).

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

## 21. Build stamp and updates

21.1. Build line · **live**. Fills `stt-build` with *Build APP_BUILD · Updated UPDATED*.

21.2. `checkNewer()` · **live**.

21.2.1. Only over http or https.

21.2.2. Fetches `index.html?u=<time>` with `cache: "no-store"`; the `u=` makes the service worker let it through.

21.2.3. Reads its `APP_BUILD`; if it differs from the running one, shows the *newer version* notice. Errors (offline) are ignored.

21.2.4. Runs at start, and whenever the page becomes visible again (`visibilitychange`).

21.2.5. Also runs every 30 minutes.

21.3. **Update: reinstalling the app inside itself** · **live**. The CCN rule for every app (GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`, 7; owner, 29 November 2026, 14:28), from GitHub ccn-vtube's updater.

21.3.1. `CACHE_PREFIX` = `"ccn-composite-eye-"`, the prefix of the service worker's cache names (section 23.2).

21.3.2. `reinstalled`: `true` when the page was loaded with `?reinstall=`; the parameter is removed from the address bar at once, and after 1.5 s the status line says *Updated: build … Your CCN Key was kept.*

21.3.3. `armed`: `true` for 20 s after a first press with results on screen.

21.3.4. `ccnReinstall()`, in order:
- over `file:`, refuses (*Updating needs the app's web address.*);
- while `busy` (a photo being read), asks the user to wait;
- with results on screen and not `armed`, warns that a reload empties them, sets `armed` and stops; a second press within 20 s goes on;
- fetches the page past every cache (`?u=`, `no-store`); on failure says *No connection: the app was not changed.* and changes nothing;
- lists the files the page loaded from its own folder (`performance.getEntriesByType("resource")`);
- deletes every cache whose name begins with `CACHE_PREFIX`, and unregisters the service worker;
- fetches each listed file with `cache: "reload"`, so the browser's own cache holds the new release too;
- loads the page again at `?reinstall=<time>`; the page registers the service worker, which stores the new release.

21.3.5. **Kept:** local storage (the CCN Key, `ccn-wolfram-key`), IndexedDB (photos waiting for CCN Camera), the installed icon. **Not kept:** the results on screen.

21.3.6. `#stt-reinstall` (*Update*, at the foot beside the build) and `#stt-reload` (*Update now*, in the newer-version notice) both call `ccnReinstall()`.

21.4. Service worker registration · **live**. Registers `sw.js` with `updateViaCache: "none"` over https or on `localhost`; failures are ignored.

## 22. Installing

22.1. `standalone` · **live**. `true` when running installed (`display-mode: standalone`, or `navigator.standalone` on iOS).

22.2. `ios` · **live**. `true` on iPhone, iPad or iPod, including iPads that report themselves as Macs (`MacIntel` with touch points).

22.3. `beforeinstallprompt` handler · **live**. Keeps the event in `deferred` instead of letting the browser show its own banner, and shows Install unless already installed.

22.4. `appinstalled` handler · **live**. Hides Install and its help; status *Installed.*

22.5. Initial Install button · **live**. Shown when not installed, not inside claude.ai, and either on iOS or over https.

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

23.3. `SHELL` · the app's own files: `./`, `index.html`, the manifest, jsQR, the four fonts and the six icons.

23.4. `install` handler. Stores `SHELL` in `CACHE`, then `skipWaiting()` so a new build takes over at once.

23.5. `activate` handler. Deletes every older `ccn-composite-eye-*` cache, then `clients.claim()`.

23.6. `fetch` handler. In order:

23.6.1. ignores anything not a `GET` or not from the app's own origin, so the CCN Cloud and the ZXing CDN are never cached;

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
| `sw.js` | `BUILD` | `2026.12.02-1753` |

24.4. **Prints** one line per file. **Exits** with an error, writing nothing to that file, if a pattern does not match exactly once.

## 25. The CCN Cloud kernel (`CameraKernel`)

25.1. A public `APIFunction` deployed as `CameraKernel` in the ccn2 Wolfram Cloud account (deployed 13 November 2026, 14:06), returning JSON. **The AI key it reads is the private object `LaplacianLab/apikey`**, not the `CameraKernel/apikey` named in `kernel/CameraKernel.wl`: the deployed kernel was read on 29 November 2026 with `kernel/ff_camerakey_fingerprint.nb`, and no `CameraKernel/apikey` object exists. That key is shared with other projects; CameraKernel is to get its own, `Camera/apikey`, in its release notebook `ff_camerakernel.nb`.

25.2. **Fields:**

| Field | Type | Default | Meaning |
|---|---|---|---|
| `key` | String | (required) | the CCN Key; must match the deployed secret |
| `mode` | String | `"wolfram"` | `"wolfram"` or `"chat"` |
| `code` | String | `""` | Wolfram code, as plain text |
| `code_b64` | String | `""` | Wolfram code, UTF-8 in base64; used in preference to `code` |
| `payload_b64` | String | `""` | the AI request in chat mode, JSON in base64 |

25.3. **Wrong key:** `Failure["Forbidden", <|"Message" -> "bad key"|>]`.

25.4. **`wolfram` mode:** evaluates the code with a 60 s limit; graphics are rasterised at 110 dpi as PNG. Returns `{text, text_b64, image, chat_ready}`, where `chat_ready` says whether an AI key is stored.

25.5. **`chat` mode:**

25.5.1. Checks the payload has `messages`; accepts the model only if it begins `claude-` (else uses the default); clips `max_tokens` to 1–4096 (default 1500).

25.5.2. Forwards the request to the AI provider with a 110 s limit.

25.5.3. Returns `{text_b64, stop_reason}`.

25.5.4. **Errors:** `{error, status}`: `"bad payload"` 400, `"no chat key stored"` 503, `"chat service unreachable"` 502, or the provider's message.

25.6. **Inner functions:**

| Function | Purpose |
|---|---|
| `b64s[s]` | string to base64 |
| `fromB64[b]` | base64 to string, `""` on failure |
| `chatCall[payload, apiKey]` | the chat-mode request above |

25.7. The kernel goes live only when the owner evaluates it in Wolfram. It is to be reissued as the release notebook `ff_camerakernel.nb`.

---

© Computational Classnotes · CC BY-NC-SA 4.0
