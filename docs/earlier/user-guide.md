<img src="../../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye · User Manual

*Build 2026.12.02-1753 · updated 2 December 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory

**Read first:** how the app reaches each device, and how to install it, is in **`docs/mobile.md`**. This manual assumes the app is open, installed or in a browser tab, at **https://lossofgenerality.github.io/CCN-Composite-Eye/**.

![CCN Composite Eye on an iPhone](screenshots/iphone-light.png)

## 1. What the app does

1.1. CCN Composite Eye turns a photo into text. Point the camera at a page, a sign, a label, a receipt, a whiteboard or a handwritten note, take the photo, and the app adds six things to its results:

| Heading | What it holds | Where it is worked out |
|---|---|---|
| **PHOTO:** | the date and time of the photo | on the device |
| **CODES:** | the barcodes and QR codes found, with their kind (QR code, EAN-13, Code 128 …); see 4.3 | on the device |
| **TEXT:** | every piece of text in the photo, as written, in reading order | in the CCN Cloud |
| **DESCRIPTION:** | what the photo shows, in two to five sentences | in the CCN Cloud |
| **FACES:** | each face, numbered F1, F2 …, described by position, role or clothing, with a box | in the CCN Cloud |
| **HANDS:** | each hand, numbered H1, H2 …, with whose it is, what it is doing or holding, and a box | in the CCN Cloud |

1.2. People in a photo are described, never identified.

1.3. The boxes are drawn on a copy of the photo under the results, **Faces and hands** (section 4.4). The photo itself is never altered.

1.4. Each new photo is added to the end of the results, below a dividing line, so a series of photos builds one record.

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

2.4. Spaces and quote marks typed with the key, anywhere in it, are dropped: a key pasted with quotes around it works as it is.

2.5. The key is remembered on that device and in that browser only. To forget it, clear the field and press Enter.

2.6. Without a key, the app still reads barcodes and QR codes; the status line then says *Codes scanned. Enter your CCN Key above to read text too.*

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

4.1. **The example photo.** The screenshots in this manual and in `docs/mobile.md` use this picture: a dispatch desk with two people, one seated with her hands to her temples and one standing with her palms together, a laptop, a printed sheet, a mug, a parcel and a wall sign. It holds three codes: a **QR code** and an **EAN-13** on the parcel's shipping label, and an **EAN-8** on the asset sticker on the laptop. The two people are AI-generated and exist nowhere; the pictures are public domain, from Wikimedia Commons, and the sign, the parcel and the labels were added for CCN (credits: `docs/screenshots/CREDITS.md`).

![The example photo: a dispatch desk with two people, objects, text and three codes](screenshots/example-scene.png)

4.2. Its result, as the app writes it:

```
PHOTO: 29 November 2026 at 04:52

CODES:
QR code: https://lossofgenerality.github.io/CCN-Composite-Eye/
EAN-13: 5012345678900
EAN-8: 96385074

TEXT:
CCN
DISPATCH
BENCH 3
Gloves on at all times

CCN ASSET
9638 5074

TO:
CCN Dispatch
Bench 3
PARCEL 2 OF 9
6.00 kg
5 012345 678900
Ship by 1 Dec 2026 · Handle with care

DESCRIPTION:
A dispatch desk with two women. In front, a woman in a beige jumper sits
at a wooden desk with her eyes closed and both hands pressed to her
temples, as if tired or under strain; a laptop, a printed sheet, a white
mug and a cardboard parcel with a shipping label are on the desk. Behind
her on the left, a woman in a red and gold sari stands smiling with her
palms pressed together. A yellow sign on the wall reads CCN DISPATCH,
BENCH 3, and a barcode sticker is on the back of the laptop.

FACES:
F1: the woman standing at the back on the left, in a red and gold sari, smiling [0.120, 0.210, 0.200, 0.370]
F2: the woman seated at the desk in a beige jumper, eyes closed, frowning [0.470, 0.195, 0.615, 0.480]

HANDS:
H1: F1's hands, palms pressed together in front of her chest [0.140, 0.420, 0.190, 0.580]
H2: F2's right hand, fingers pressed to her right temple [0.410, 0.200, 0.485, 0.450]
H3: F2's left hand, fingers pressed to her left temple [0.575, 0.210, 0.660, 0.460]
```

4.3. **Several codes in one photo.** Where the browser has its own barcode reader (Chrome on Android), every code in the photo is listed, as above. Where it has none (Safari on iPhone and iPad, for example), the app's own readers list **one** code per photo; to read several, photograph each code, zooming in on it.

4.4. **Faces and hands.** Each face and each hand is given a box: four numbers, the left, top, right and bottom edges as fractions of the photo's width and height (0 is the left or top edge, 1 the right or bottom edge). Under the results, **Faces and hands** shows a copy of each photo with the boxes drawn on it: **orange** for faces (F1, F2 …), **teal** for hands (H1, H2 …).

![Faces and hands marked on the example photo](screenshots/iphone-marks-light.png)

4.4.1. The boxes are the AI model's reading of the photo, so they are approximate: good for finding and counting faces and hands, and for seeing what the hands are doing or holding, not for measuring.

4.4.2. **The people** are described by what can be seen (position, clothes, what they are doing), never named or identified, as in Eye-witness.

4.4.3. The photo itself is never altered: the boxes are drawn only on the copy shown in the app. **Send to CCN Camera** sends the photo unaltered, with its FACES and HANDS lines in the reading.

4.5. When nothing is found, the app says so: *[No barcodes or QR codes found]*, *[No text found]*, and *[None]* under FACES or HANDS.

4.6. The results box can be edited like any text: correct a word, delete a block, add a note.

4.7. **Copy** puts all the results on the clipboard. Where the browser does not allow that, the text is selected so that Ctrl/⌘+C copies it.

4.8. **Share** (phones and tablets) sends the results to another app: Mail, Messages, Notes, WhatsApp and so on.

4.9. **Clear** empties the results and **Faces and hands**. There is no undo; copy first anything you want to keep.

4.10. The results are not saved by the app. Closing or reloading the page empties them.

## 5. Sending to CCN Camera (Eye-witness)

5.1. **Send to CCN Camera** turns the photos into a CCN Camera witness page: a page of its own on the web, with every photo, its text read in every language, search and a support assistant. The button appears in the results once a photo has been taken or chosen.

5.2. Pressing it:

5.2.1. opens the **CCN Camera builder** in a new tab, with this session's photos already picked, and their readings (time, codes, text and description) added as a reference document;

5.2.2. puts a **link** on the clipboard. The link carries the readings themselves, so it can be sent to another device or kept: opened anywhere, it gives the builder the readings, but not the photos.

5.3. In the builder, sign in with your **customer ID and key**, press **Check connection**, then **Build witness page**, and **Publish to the web**. What can be built and published is set by your CCN Camera account.

5.4. The photos pass from one app to the other **on the device itself**: nothing is uploaded until you build in the builder. A photo not taken by the builder within a day is removed.

5.5. What is sent is each photo and its reading as first written; changes typed into the results box are not sent.

5.6. The photos go only to the builder on the same device. If the builder says it received the readings *without the photos*, it was opened from the link on another device; add the photos there by hand.

## 6. Working offline

6.1. Once opened over the internet, the installed app starts without a connection.

6.2. Offline, **QR codes are still read**, on the device. Other barcodes are read offline only where the browser has its own barcode reader (Chrome on Android has one); elsewhere they need a connection, for the ZXing reader.

6.3. **Text and descriptions need a connection**, because they are read in the CCN Cloud. Offline, the status line says *Couldn't reach the CCN Cloud. Check your connection.*; the codes are kept in the results.

## 7. Updates

7.1. **Update**, at the foot of the page beside the build, reinstalls the newest version of the app inside itself, whenever you press it. You never need to uninstall the app.

7.1.1. Online, it replaces the app's files with the newest release and reloads; the foot of the page then shows the new build, and the status line says *Updated: build … Your CCN Key was kept.*

7.1.2. **What is kept:** your CCN Key and the installed icon. **What is not kept:** the results on screen, which a reload empties; when there are results, the first press warns you, and a second press within 20 seconds updates. Copy or share them first.

7.1.3. Offline, nothing is changed: *No connection: the app was not changed. Try again online.*

7.1.4. While a photo is being read, it asks you to wait for *Done*.

7.2. The app also checks for a newer version each time it is opened or brought back to the screen, and every half hour. When there is one, a notice at the top says *A newer version of CCN Composite Eye is available.*: press **Update now**, which does the same as **Update**.

7.3. The build and the time it was made are at the foot of the page: *Build 2026.12.02-1753 · Updated 2 December 2026, 17:53 UTC*. Quote the build when reporting a problem.

## 8. Installing

8.1. The **Install** button at the top installs the app where the browser allows it, or shows the steps for that device (Safari: Share, then Add to Home Screen). The full table is in `docs/mobile.md`, section 2.

8.2. Once installed, the button disappears, and the app opens in its own window.

## 9. Messages and what to do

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
| *Sent to CCN Camera. The link is also on the clipboard …* | the builder has opened in a new tab with the photos (section 5) |
| *Sent the readings to CCN Camera; the photos could not be kept on this device …* | the browser refused to keep the photos (a private window, for example); add them in the builder by hand |
| *No connection: the app was not changed …* | **Update** needs a connection; the app as it was keeps working |
| *Updating reloads the app and empties the results …* | copy or share the results, or press **Update** again within 20 seconds |
| *Firefox cannot install web apps …* | use the page in a tab, or install it from Chrome, Edge or Safari |

## 10. Privacy

10.1. The photo is reduced to at most 1200 pixels on its longer side and sent to the CCN Cloud only to be read; the app keeps no copy.

10.2. Barcodes and QR codes are read on the device and are not sent anywhere for reading.

10.3. The CCN Key is kept in that browser's own storage on that device, and sent only to the CCN Cloud.

10.4. The app's offline store holds only the app's own files, never photos or results.

10.5. **Send to CCN Camera** keeps the photos on the device, for the builder, for at most a day; the link it makes carries the readings, so share it only with those who may read them.

## 11. Questions

11.1. **Why does the text sometimes differ from the photo?** The text is read by an AI model; small, blurred, angled or handwritten text can be misread. Zoom in, use the torch in poor light, tap to focus, and hold the phone square to the page.

11.2. **Why is Switch camera missing?** The device reports only one camera.

11.3. **Why is the torch missing?** The browser does not offer that camera's torch to web pages; some browsers never do.

11.4. **Can it read mathematics as Wolfram Language?** That section is switched off for now; it may return in a later build.

11.5. **Where is the technical description?** Every function in the app is described in **`docs/reference.md`**.

---

© Computational Classnotes · CC BY-NC-SA 4.0
