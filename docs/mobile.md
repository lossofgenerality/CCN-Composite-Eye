<img src="../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye · on every device

*Build 2026.12.24-2228 · updated 24 December 2026*

By Dara O Shayda and Hikari Noor Hoshino (星野ヌール)  
AI System Programming Laboratory

## 1. The decision: one installable web app, no store builds

*The owner's decision of 28 November 2026, 16:50, for every CCN app: GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`. Its model is GitHub ccn-project-management, `docs/mobile.md`.*

1.1. CCN Composite Eye is a progressive web app: the same page installs on iPhones, iPads, Android phones and tablets, Windows, macOS, Linux and ChromeOS, with its own icon and its own window, opens offline, and updates itself at its next start.

1.2. No separate store builds are made, because:

1.2.1. the reading is done through CCN's website, so a native build would only wrap the same page;

1.2.2. each store adds a review, a developer account, signing keys to keep, and another release to test and support for every change;

1.2.3. a store build lags behind every fix, while the installed web app takes each release at its next start;

1.2.4. Apple's and Google's terms bring their own obligations (privacy labels, data-safety forms), to be entered in Rules and laws before any store build.

1.3. A store build is made only at the owner's word, as a later release: a Trusted Web Activity (Bubblewrap) for Google Play, a thin native shell (Capacitor) for the App Store.

## 2. Installing

| Device | How |
|---|---|
| iPhone, iPad (Safari) | Open the page, tap **Share**, then **Add to Home Screen**, then **Add**. The app's **Install** button shows the same steps. |
| Android (Chrome) | Open the page and tap **Install** in the app, or **⋮ → Install app** (on some phones, *Add to Home screen*). |
| Android (Samsung Internet) | **≡ → Add page to → Home screen**. |
| Windows, macOS, Linux, ChromeOS (Chrome, Edge) | The app's **Install** button, or the install icon at the right of the address bar. |
| macOS (Safari 17 and later) | **File → Add to Dock**. |
| Firefox | Firefox cannot install web apps; the page works in a tab, or install it from Chrome, Edge or Safari. |

2.1. Installing needs the app's https address (GitHub Pages), not a file opened from disk.

2.2. Installed, it opens in its own window and starts offline. Reading text needs a connection, because the reading is done through CCN's website; QR codes are read even offline.

2.3. **↻ Update**, at the top right of the page and always there, reinstalls the newest version inside the app at any time, keeping the installed icon; offline it changes nothing. When a newer version is online, the app also says so at the top and offers **Update now**. This is the rule for every CCN app (GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`, 7).

## 3. On a phone

![On an iPhone](screenshots/iphone-light.png)

3.1. **The camera** opens at once on the rear camera; allow it when asked. The buttons at the top right of the viewfinder switch to the front camera and turn the torch on or off, where the phone has them. Tap the picture to focus, where the phone allows it.

3.2. **Zoom** with the bar at the foot of the viewfinder or by pinching. A photo holds exactly what the viewfinder shows, so zooming in on a label sends only the label.

| | |
|---|---|
| ![Zoomed in, Android, dark](screenshots/android-zoom-dark.png) | ![The results on an iPhone](screenshots/iphone-results-light.png) |
| ![Faces and hands marked, on an iPhone](screenshots/iphone-marks-light.png) | |

3.3. **Take photo** or **Choose photo**, then wait for *Done*. The results show the time of the photo, the codes, the text and the description. **Share** sends them to another app; **Copy** puts them on the clipboard.

3.4. **Android**, in the dark theme:

![On Android, dark](screenshots/android-dark.png)

3.5. **iPad** and computers show the same layout, wider:

| | |
|---|---|
| ![On an iPad](screenshots/ipad-light.png) | ![On a computer](screenshots/desktop-light.png) |

3.6. The screenshots were taken with a simulated camera pointed at the example photo (a dispatch desk with two AI-generated people, `screenshots/example-scene.png`; the user manual, section 4), and with a stand-in for the AI model's reading; the codes were read by the app itself. `tools/make_docs.js` makes them again. On a device, the reading comes through CCN's website.

---

© Computational Classnotes · CC BY-NC-SA 4.0
