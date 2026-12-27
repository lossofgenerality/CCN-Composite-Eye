<img src="../brand/ccn-brand-stacked.png" alt="Computational Classnotes" width="180">

<!-- © Computational Classnotes · CC BY-NC-SA 4.0 -->
# CCN Composite Eye · on every device

*For build 2026.12.26-1859 · updated 27 December 2026*

AI System Programming Laboratory

## 1. The decision: one installable web app, no store builds

*The owner's decision of 28 November 2026, 16:50, for every CCN app: GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`. Its model is GitHub ccn-project-management, `docs/mobile.md`.*

1.1. CCN Composite Eye is a progressive web app: the same page installs on iPhones, iPads, Android phones and tablets, Windows, macOS, Linux and ChromeOS, with its own icon and its own window, opens offline, and updates itself at its next start.

1.2. No separate store builds are made, because:

1.2.1. the reading is done by CCN's website, so a native build would only wrap the same page;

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

2.2. Installed, it opens in its own window and starts offline. Reading text needs a connection, because the reading is done by CCN's website; QR codes are read even offline.

2.3. **Update**, at the top of the page, fetches the newest version at any time and keeps the installed icon; offline it changes nothing. When a newer version is online, the app also says so at the top and offers **Update now**. This is the rule for every CCN app (GitHub ccn-hoshino-and-colleagues, `common/app-delivery.md`, 7).

## 3. On a phone

<img src="pictures/1-before.png" alt="CCN Composite Eye on a screen as wide as a telephone's, before a photograph" width="390">

3.1. The page is the same on every device; on a tablet or a computer it is wider. Using it is described in **`docs/user-guide.md`**, with pictures of the app reading a real eraser.

3.2. The pictures in these guides were taken from the app at its own address, on 27 December 2026, on a computer whose browser was set to a telephone's width. They are not photographs of a telephone.

---

© Computational Classnotes · CC BY-NC-SA 4.0
