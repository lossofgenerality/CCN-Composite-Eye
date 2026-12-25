<img src="../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye · User Manual

*Updated 25 December 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory

> **Which version this describes.** The trial version, at https://lossofgenerality.github.io/CCN-Composite-Eye/trial/, whose photos are read through CCN's own server. The app at the main address is still the earlier version of 2 December 2026, which asks for a CCN Key; its manual is kept in `docs/earlier/`. When the new version takes its place, this note goes.

**Read first:** how the app reaches each device, and how to install it, is in **`docs/mobile.md`**. This manual assumes the app is open, installed or in a browser tab, at **https://lossofgenerality.github.io/CCN-Composite-Eye/trial/**.

![CCN Composite Eye on an iPhone](screenshots/iphone-light.png)

## 1. What the app does

1.1. CCN Composite Eye turns a photo into text. Point the camera at a page, a sign, a label, a receipt, a whiteboard or a handwritten note, take the photo, and the app shows these as its results:

| Heading | What it holds | Where it is worked out |
|---|---|---|
| **PHOTO:** | the date and time of the photo | on the device |
| **CODES:** | the barcodes and QR codes found, with their kind (QR code, EAN-13, Code 128 …); see 4.3 | on the device |
| **TEXT:** | every piece of text in the photo, as written, in reading order | through CCN's website |
| **DESCRIPTION:** | what the photo shows, in two to five sentences | through CCN's website |
| **FACES:** (when asked) | each face, numbered F1, F2 …, described by position, role or clothing, with a box | through CCN's website |
| **HANDS:** (when asked) | each hand, numbered H1, H2 …, with whose it is, what it is doing or holding, and a box | through CCN's website |

1.2. People in a photo are described, never identified.

1.3. The boxes are drawn on a copy of the photo under the results, **Faces and hands** (section 4.4). The photo itself is never altered.

1.4. The results are those of one photo. Taking or choosing another empties them at once, before the new photo is read: **Copy**, **Share** or **Send to CCN Camera** first what you want to keep.

## 2. Before the first photo

2.1. **Open the app** from its icon on the home screen or dock, or at its address in a browser.

2.2. **Allow the camera** when the browser asks. If the request was refused, the viewfinder says *Camera blocked*: allow the camera in the browser's address bar or site settings and reload the page. Until then, **Take photo** opens the device's own camera or picture chooser instead.

2.3. **No key is needed.** Earlier versions asked for a CCN Key; this one does not.

2.4. **Dark** or **Light**, at the top, changes the colours and is remembered on that device.

2.5. **Also mark faces and hands**, under the buttons, is off at the start. Tick it before taking a photo to have faces and hands listed and boxed (section 4.4).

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

3.7. **While the photo is read,** a small eye turns at its lower edge, its facets lighting one after another, beside a few words that say what is happening: *Looking for codes*, *The AI models are reading*, *One has read it*. Its rim has three arcs, which turn orange as each stage truly ends: the codes, the first AI model's reading, and the readings compared. A red arc is a stage that failed, or in which one of the models did not answer. The seconds are those gone by. When the page says **Done.**, the result is complete. **Clear** lets go of a reading that is still on its way.

3.8. One photo is read at a time: the **Take photo** button is greyed out until the current one is done.

## 4. The results

![The results on an iPhone](screenshots/iphone-results-light.png)

4.1. **The example photo.** The screenshots in this manual and in `docs/mobile.md` use this picture: a dispatch desk with two people, one seated with her hands to her temples and one standing with her palms together, a laptop, a printed sheet, a mug, a parcel and a wall sign. It holds three codes: a **QR code** and an **EAN-13** on the parcel's shipping label, and an **EAN-8** on the asset sticker on the laptop. The two people are AI-generated and exist nowhere; the pictures are public domain, from Wikimedia Commons, and the sign, the parcel and the labels were added for CCN (credits: `docs/screenshots/CREDITS.md`).

![The example photo: a dispatch desk with two people, objects, text and three codes](screenshots/example-scene.png)

4.2. A result for it, with *Also mark faces and hands* ticked; the wording differs from one reading to the next:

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

4.3. **Several codes in one photo.** Every code in the photo is listed, on every device. A very small code, or a barcode held at a steep angle, may be missed: zoom in on it, hold it level and take it again. A shop barcode too far off to be read with certainty is left out rather than guessed: come nearer.

4.3.1. **Who reads the bar codes.** Your device does, not the AI models. The app carries a free reader called ZXing, which measures the bars in the photo on the device itself, and so works without a connection. If it finds nothing, the reader built into your browser is asked, where there is one; and last a small reader, jsQR, for QR codes alone. The app does not record which of them read a code; it was most probably ZXing, which is always asked first.

4.3.2. **The digits beneath the bars** are print, and so the AI models read them, under **TEXT:**. What stands under **CODES:** comes from the bars themselves. The app does not compare the two: where both are given and they differ, look at the label.

4.4. **Faces and hands.** Each face and each hand is given a box: four numbers, the left, top, right and bottom edges as fractions of the photo's width and height (0 is the left or top edge, 1 the right or bottom edge). Under the results, **Faces and hands** shows a copy of each photo with the boxes drawn on it: **orange** for faces (F1, F2 …), **teal** for hands (H1, H2 …).

![Faces and hands marked on the example photo](screenshots/iphone-marks-light.png)

4.4.1. The boxes are the AI model's reading of the photo, so they are approximate: good for finding and counting faces and hands, and for seeing what the hands are doing or holding, not for measuring.

4.4.2. **The people** are described by what can be seen (position, clothes, what they are doing), never named or identified, as in Eye-witness.

4.4.3. The photo itself is never altered: the boxes are drawn only on the copy shown in the app. **Send to CCN Camera** sends the photo unaltered, with its FACES and HANDS lines in the reading.

4.4.4. They appear only when **Also mark faces and hands** was ticked before the photo was taken.

4.5. When nothing is found, the app says so: *[No barcodes or QR codes found]*, *[No text found]*, and *[None]* under FACES or HANDS.

4.5.1. **Figures: what to check.** Every AI model that CCN has given the app reads the whole photo by itself, and CCN's website compares every figure. Under **Figures**, those on which the readings differ, and those read faintly, are marked in orange, with what the other reading gave. Where three models or more have read, the value that more than half of them give is shown, still marked. A line of which a part could not be read is listed too. In the results the same lines end in *[CHECK …]*. The app never chooses between two readings: look at the label or paper itself.

4.5.2. Where all the readings agree, they can still be wrong together. Check anything important.

4.5.3. *[partly legible]* and *[illegible]* follow a line that could not be read clearly; … stands for the part not read.

4.5.4. If the text could not be read at all, **Read it again** tries the same photo once more, without taking it again.

4.6. The results box can be edited like any text: correct a word, delete a block, add a note.

4.7. **Copy** puts all the results on the clipboard. Where the browser does not allow that, the text is selected so that Ctrl/⌘+C copies it.

4.8. **Share** (phones and tablets) sends the results to another app: Mail, Messages, Notes, WhatsApp and so on.

4.9. **Clear** empties the results, **Figures** and **Faces and hands**. There is no undo; copy first anything you want to keep.

4.10. The results are not saved by the app. Closing or reloading the page empties them.

## 5. Sending to CCN Camera (Eye-witness)

5.1. **Send to CCN Camera** turns the photos into a CCN Camera witness page: a page of its own on the web, with every photo, its text read in every language, search and a support assistant. The button appears in the results once a photo has been taken or chosen.

5.2. Pressing it:

5.2.1. opens the **CCN Camera builder** in a new tab, with the photo on the screen already picked, and its reading (time, codes, text and description) added as a reference document;

5.2.2. puts a **link** on the clipboard. The link carries the readings themselves, so it can be sent to another device or kept: opened anywhere, it gives the builder the readings, but not the photos.

5.3. In the builder, sign in with your **customer ID and key**, press **Check connection**, then **Build witness page**, and **Publish to the web**. What can be built and published is set by your CCN Camera account.

5.4. The photos pass from one app to the other **on the device itself**: nothing is uploaded until you build in the builder. A photo not taken by the builder within a day is removed.

5.5. What is sent is each photo and its reading as first written; changes typed into the results box are not sent.

5.6. The photos go only to the builder on the same device. If the builder says it received the readings *without the photos*, it was opened from the link on another device; add the photos there by hand.

## 6. Working offline

6.1. Once opened over the internet, the installed app starts without a connection.

6.2. Offline, **barcodes and QR codes are still read**, on the device.

6.3. **Text and descriptions need a connection**, because they are read through CCN's website. Offline, the status line says *The codes were looked for, but the text was not read: there is no internet connection.*; the codes are kept, and **Read it again** reads the text once you are connected.

## 7. Updates

7.1. **↻ Update**, at the top right of the page and always there, in the installed app too, reinstalls the newest version of the app inside itself, whenever you press it. You never need to uninstall the app.

7.1.1. Online, it replaces the app's files with the newest release and reloads, and the status line says *This is the newest version: build …*

7.1.2. **What is kept:** the choice of dark or light, and the installed icon. **What is not kept:** the results on screen, which a reload empties; when there are results, the first press warns you, and a second press within 20 seconds updates. Copy or share them first.

7.1.3. Offline, nothing is changed: *No connection: the app was not changed. Try again online.*

7.1.4. While a photo is being read, it asks you to wait for *Done*.

7.2. The app also checks for a newer version each time it is opened or brought back to the screen, and every half hour. When there is one, a notice below the camera says *A newer version of CCN Composite Eye is available.*: press **Update now**, which does the same as **Update**.

7.3. The build and the time it was made are shown under the camera after pressing **↻ Update**, and, on a computer, when the pointer rests on that button. Quote the build when reporting a problem.

## 8. Installing

8.1. The **Install** button at the top installs the app where the browser allows it, or shows the steps for that device (Safari: Share, then Add to Home Screen). The full table is in `docs/mobile.md`, section 2.

8.2. Once installed, the button disappears, and the app opens in its own window.

## 9. Messages and what to do

| Message | What to do |
|---|---|
| *… there is no internet connection.* | check the Wi-Fi or mobile data, then press **Read it again** |
| *… the reading service could not be reached.* | try again in a few minutes; if it persists, tell the owner |
| *… too many photos have come from this internet address …* | wait an hour, then press **Read it again** |
| *… the reading service has reached its limit for the day.* | codes are still read; text can be read again tomorrow |
| *… the AI model declined to read this photo.* | try another photo |
| *… this file does not open as a photo in this browser.* | try a JPEG or PNG |
| *Done. Some of it needs checking: see Figures, below.* | compare the marked figures with the label or paper (section 4.5.1) |
| *Camera blocked* (in the viewfinder) | allow the camera for this site and reload (section 2.2) |
| *Sharing was not possible on this device.* | use **Copy** instead |
| *Sent to CCN Camera. The link is also on the clipboard …* | the builder has opened in a new tab with the photos (section 5) |
| *Sent the readings to CCN Camera; the photos could not be kept on this device …* | the browser refused to keep the photos (a private window, for example); add them in the builder by hand |
| *No connection: the app was not changed …* | **Update** needs a connection; the app as it was keeps working |
| *Updating reloads the app and empties the results …* | copy or share the results, or press **Update** again within 20 seconds |
| *Firefox cannot install web apps …* | use the page in a tab, or install it from Chrome, Edge or Safari |

## 10. Privacy

10.1. Each photo is sent, reduced to at most 2576 pixels on its longer side, to CCN's own server, which passes the whole of it to three outside AI companies, each with its own AI model, and compares their readings itself. The app and CCN's server keep no copy of the photo or of its text.

10.2. Barcodes and QR codes are read on the device and are not sent anywhere for reading.

10.3. The app asks for no key and no name.

10.4. The app's offline store holds only the app's own files, never photos or results.

10.5. **Send to CCN Camera** keeps the photos on the device, for the builder, for at most a day; the link it makes carries the readings, so share it only with those who may read them.

## 11. Questions

11.1. **Why does the text sometimes differ from the photo?** The text is read by an AI model; small, blurred, angled or handwritten text can be misread. Zoom in, use the torch in poor light, tap to focus, and hold the phone square to the page.

11.2. **Why is Switch camera missing?** The device reports only one camera.

11.3. **Why is the torch missing?** The browser does not offer that camera's torch to web pages; some browsers never do.

11.4. **Can it read mathematics as Wolfram Language?** Not in this version.

11.5. **Where is the technical description?** Every function in the app is described in **`docs/reference.md`**.

---

© Computational Classnotes · CC BY-NC-SA 4.0
