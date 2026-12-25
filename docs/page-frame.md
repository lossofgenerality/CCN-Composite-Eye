# The CCN page frame

One head, one **Update**, one **Install**, one light and dark switch, one foot, one offline store and one security policy for every CCN page. The source is the folder `frame/` of this repository. A copy in another repository is never edited: change it here, then give it again.

## 1. Taking the frame

1. Here: `python3 frame/ccn_frame.py give <the page's folder> <the folder of the page's build tools>`. Only committed files are given; `frame/SOURCE.json` in the page's folder records the commit and each file's SHA-256.
2. In the page, directly after `<meta charset="utf-8">`:
   ```html
   <script src="frame/ccn-frame.js"></script>
   <link rel="stylesheet" href="frame/ccn-frame.css">
   ```
   and in its body `<header class="ccnf"></header>` and `<footer class="ccnf"></footer>`, left empty.
3. In a script, once both stand in the page: `CCNFrame.setup({name: "CCN Camera"});`
4. At the end of the page's build: `import ccn_frame; ccn_frame.finish(folder, store="ccn-camera-", connect=["https://freeform.compdatanotes.com"])`. It refuses altered copies, stamps the build, writes the security policy, and writes `sw.js`. The page needs its own `manifest.webmanifest` and `icons/`.

## 2. Settings

| Setting | Meaning |
|---|---|
| `name` | the title in the head; the only one required |
| `sub` | one line under the title |
| `logo` | the picture's address, or `{text: "CDN"}`; otherwise `icons/icon.svg` |
| `owner` | the name in the copyright line; otherwise Computational Classnotes |
| `updated` | words for "last updated" beside the build at the foot; otherwise the build alone |
| `light` | `true` for a page without dark colours of its own: no switch is shown |
| `busy` | a function that answers with a sentence while the page must not be reloaded |
| `unsaved` | a function that answers with a sentence when Update would empty the page; Update then asks to be pressed again |
| `tools` | the page's own buttons for the head |
| `brand` | an element that stands in the page already, with its title and lines; used in place of `name` and `sub` in the head |
| `logo` as an element | a picture that stands in the page already |
| `after` | a sentence added to the directions for installing |
| `fresh` | the sentence shown after Update; otherwise the build |
| `foot` | the page's own elements for the foot, below its two lines |
| `watch` | `false` for a page that looks for a newer version by itself |

Colours and width are settings of the style: `--ccnf-width`, `--ccnf-pad`, `--ccnf-back`, `--ccnf-ink`, `--ccnf-soft`, `--ccnf-line`. The page's letters are `--ccn-body` and `--ccn-display`. The page's own dark colours stand under `:root[data-theme="dark"]`; the frame always sets `data-theme`, and one choice holds for all CCN pages at one address. Where a page may keep nothing in the browser (a published witness page), the choice lasts while the page is open and through Update; at the next opening the device's own setting holds.

`CCNFrame.say(words)` shows a line under the head; `CCNFrame.build` is the build.

A page without a web address, such as a preview, shows neither Install nor Update.

## 3. The security policy

1. The page may ask only its own address and those named in `connect`; it runs only its own files and the scripts that stood in it when it was built. What is written in a tag (`onclick="…"`) does not run, and `finish` refuses such a page.
2. A page that shows pages made in it (CCN Camera's preview) is finished with `preview=True`, and gives the scripts of what it shows `nonce="${CCNFrame.nonce}"`, a number new at every opening.
3. It does not part one page from another at the same address: pages at lossofgenerality.github.io can read each other's stores. That needs an address of our own.

## 4. Offline

Only the page's own files are kept. Photographs, readings, sign-ins and answers from other addresses are not. Files that need not be kept are named in `skip`.

© Computational Classnotes · All rights reserved. No copying or cloning without written permission.
