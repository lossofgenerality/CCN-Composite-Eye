<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye · User Manual

*Build 2026.11.29-0221 · updated 29 November 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory

**Read first:** how the app reaches each device, and how to install it, is in **`docs/mobile.md`**. This manual assumes the app is open, installed or in a browser tab, at **https://lossofgenerality.github.io/CCN-Composite-Eye/**.

![CCN Composite Eye on an iPhone](screenshots/iphone-light.png)

## 1. What the app does

1.1. CCN Composite Eye turns a photo into text. Point the camera at a page, a sign, a label, a receipt, a whiteboard or a handwritten note, take the photo, and the app adds four things to its results:

| Heading | What it holds | Where it is worked out |
|---|---|---|
| **PHOTO:** | the date and time of the photo | on the device |
| **CODES:** | the barcodes and QR codes found, with their kind (QR code, EAN-13, Code 128 …); see 4.3 | on the device |
| **TEXT:** | every piece of text in the photo, as written, in reading order | in the CCN Cloud |
| **DESCRIPTION:** | what the photo shows, in two to five sentences | in the CCN Cloud |

1.2. People in a photo are described, never identified.

1.3. Each new photo is added to the end of the results, below a dividing line, so a series of photos builds one record.

## 2. Before the first photo

2.1. **Open the app** from its icon on the home screen or dock, or at its address in a browser.

2.2. **Allow the camera** when the browser asks. If the request was refused, the viewfinder says *Camera blocked*: allow the camera in the browser's address bar or site settings and reload the page. Until then, **Take photo** opens the device's own camera or picture chooser instead.

2.3. **Enter your CCN Key.** Type the key you were given into the field at the top and press Enter (or tap elsewhere). The label beside it shows:

| Label | Meaning |
|---|---|
| *Not connected* | no key entered, or the CCN Cloud could not be reached |
| *Checking…* | the app is testing the key |
| *Connected · CCN Cloud* | the key works; photos will be read |
| *Connected · … · no AI key on the kernel* | the key works, but the CCN Cloud has no AI key stored, so only codes can be read; tell the owner |
| *Kernel answered oddly* | the CCN Cloud replied with something unexpected; the status line shows the first part of the reply |

2.4. The key is remembered on that device and in that browser only. To forget it, clear the field and press Enter.

2.5. Without a key, the app still reads barcodes and QR codes; the status line then says *Codes scanned. Enter your CCN Key above to read text too.*

## 3. Taking a photo

3.1. **Aim.** The viewfinder shows the live camera and takes the camera's own shape. The rear camera is used first.

3.2. **Camera buttons** (top right of the viewfinder, where the device has them):

3.2.1. **Switch camera** (the camera with arrows), shown only when the device has two or more cameras;

3.2.2. **Torch** (the lightning bolt), shown only where the phone's camera has a torch; press again to turn it off.

3.3. **Focus.** Tap the picture where it should be sharp. An orange ring shows where you tapped; the phone focuses there if it allows it.

3.4. **Zoom** in any of these ways:

3.4.1. the slider at the foot of the viewfinder, or its **−** and **+** buttons;

3.4.2. pinch with two fingers on the picture;

3.4.3. on a computer, hold Ctrl (⌘ on a Mac) and turn the scroll wheel.

3.4.4. Where the camera has its own zoom, that is used (up to 10×); otherwise the app enlarges the picture itself, up to 4×. The figure beside the slider shows the zoom.

3.5. **Take photo.** A tiny shutter sound plays (the phone's silent switch and volume apply). The photo holds exactly what the viewfinder shows, so zooming in on a label sends only the label, at the camera's full resolution.

3.6. **Choose photo** uses a picture already on the device instead.

3.7. While the photo is read, the status line says *Scanning for barcodes and QR codes…*, then *Reading text and describing the photo…*, and the text appears as it arrives. When it says **Done. Results added below.**, the result is complete. The live camera returns after about two and a half seconds.

3.8. One photo is read at a time: the **Take photo** button is greyed out until the current one is done.

## 4. The results

![The results on an iPhone](screenshots/iphone-results-light.png)

4.1. **The example photo.** The screenshots in this manual and in `docs/mobile.md` use this picture: an illustrated shop counter with two people, a book, a parcel, a cup, a box of mochi, a chalkboard, a sign, a clock and a window. It holds three codes: a **QR code** on the parcel's label, an **EAN-13** (an ISBN) on the back of the book, and an **EAN-8** on the mochi box. It was drawn for CCN; no stock image was used.

![The example photo: a shop counter with two people, objects, text and three codes](screenshots/example-scene.png)

4.2. Its result, as the app writes it:

```
PHOTO: 29 November 2026 at 02:30

CODES:
QR code: https://lossofgenerality.github.io/CCN-Composite-Eye/
EAN-13: 9781234567897
EAN-8: 96385074

TEXT:
CCN CORNER SHOP
Books · Coffee · Parcels

TODAY
Matcha latte €3.80
Onigiri €2.50
Mochi €1.90

OPEN
8:00–18:00

CLASSNOTES ON LIGHT
Volume 1
ISBN 978-1-234-56789-7

TO:
Computational
Classnotes
PARCEL 2 OF 9
6.00 kg
Ship by 1 Dec 2026

MOCHI
6 pieces

DESCRIPTION:
An illustrated shop counter under a dark sign reading CCN CORNER SHOP.
Behind the counter, a shopkeeper in a blue shirt and white apron smiles
and rests a hand on a cardboard parcel whose white label carries a QR code
and a delivery address; a cup of coffee stands beside it. On the right, a
customer in a green jacket and round glasses holds up a phone. A book with
a barcode on its back cover and a pink box of mochi with its own barcode
sit on the counter, and on the wall are a chalkboard menu, a round clock
showing about four o'clock, and a window with an OPEN sign.
```

4.3. **Several codes in one photo.** Where the browser has its own barcode reader (Chrome on Android), every code in the photo is listed, as above. Where it has none (Safari on iPhone and iPad, for example), the app's own readers list **one** code per photo; to read several, photograph each code, zooming in on it.

4.4. **The people** are described by what can be seen (clothes, glasses, what they are doing), never named or identified.

4.5. When nothing is found, the app says so: *[No barcodes or QR codes found]*, *[No text found]*.

4.6. The results box can be edited like any text: correct a word, delete a block, add a note.

4.7. **Copy** puts all the results on the clipboard. Where the browser does not allow that, the text is selected so that Ctrl/⌘+C copies it.

4.8. **Share** (phones and tablets) sends the results to another app: Mail, Messages, Notes, WhatsApp and so on.

4.9. **Clear** empties the results. There is no undo; copy first anything you want to keep.

4.10. The results are not saved by the app. Closing or reloading the page empties them.

## 5. Working offline

5.1. Once opened over the internet, the installed app starts without a connection.

5.2. Offline, **QR codes are still read**, on the device. Other barcodes are read offline only where the browser has its own barcode reader (Chrome on Android has one); elsewhere they need a connection, for the ZXing reader.

5.3. **Text and descriptions need a connection**, because they are read in the CCN Cloud. Offline, the status line says *Couldn't reach the CCN Cloud. Check your connection.*; the codes are kept in the results.

## 6. Updates

6.1. The app checks for a newer version each time it is opened or brought back to the screen. When there is one, a notice at the top says *A newer version of CCN Composite Eye is available.*: press **Reload**.

6.2. The build and the time it was made are at the foot of the page: *Build 2026.11.29-0221 · Updated 29 November 2026, 02:21 UTC*. Quote the build when reporting a problem.

## 7. Installing

7.1. The **Install** button at the top installs the app where the browser allows it, or shows the steps for that device (Safari: Share, then Add to Home Screen). The full table is in `docs/mobile.md`, section 2.

7.2. Once installed, the button disappears, and the app opens in its own window.

## 8. Messages and what to do

| Message | What to do |
|---|---|
| *Enter your CCN Key above so photos can be read.* | type your key into the field at the top (section 2.3) |
| *The CCN Cloud refused the key. Check your CCN Key.* | the key is wrong or has changed; retype it |
| *Couldn't reach the CCN Cloud. Check your connection.* | check the Wi-Fi or mobile data; codes are still read |
| *The CCN Cloud sent an unreadable reply (HTTP …).* | the CCN Cloud is having trouble; try again later and quote the number |
| *The CCN Cloud has no AI key stored for CameraKernel …* | the kernel needs its AI key; tell the owner |
| *Kernel chat failed: …* | the AI model refused or failed; try again, or a clearer photo |
| *Couldn't open that image.* | the chosen file is not a picture the browser can open; try a JPEG or PNG |
| *Camera blocked* (in the viewfinder) | allow the camera for this site and reload (section 2.2) |
| *Sharing was not possible on this device.* | use **Copy** instead |
| *Firefox cannot install web apps …* | use the page in a tab, or install it from Chrome, Edge or Safari |

## 9. Privacy

9.1. The photo is reduced to at most 1200 pixels on its longer side and sent to the CCN Cloud only to be read; the app keeps no copy.

9.2. Barcodes and QR codes are read on the device and are not sent anywhere for reading.

9.3. The CCN Key is kept in that browser's own storage on that device, and sent only to the CCN Cloud.

9.4. The app's offline store holds only the app's own files, never photos or results.

## 10. Questions

10.1. **Why does the text sometimes differ from the photo?** The text is read by an AI model; small, blurred, angled or handwritten text can be misread. Zoom in, use the torch in poor light, tap to focus, and hold the phone square to the page.

10.2. **Why is Switch camera missing?** The device reports only one camera.

10.3. **Why is the torch missing?** The browser does not offer that camera's torch to web pages; some browsers never do.

10.4. **Can it read mathematics as Wolfram Language?** That section is switched off for now; it may return in a later build.

10.5. **Where is the technical description?** Every function in the app is described in **`docs/reference.md`**.

---

© Computational Classnotes · CC BY-NC-SA 4.0
