#!/usr/bin/env python3
"""Build trial/, a copy of the new app that can stand beside the app in use without touching it.
Usage: python3 tools/make_trial.py, after tools/stamp_build.py. It writes only inside trial/.
The copy has its own name, its own offline store and its own identity when installed, and is kept out of search engines.
© Computational Classnotes · CC BY-NC-SA 4.0"""
import json, pathlib, re, shutil, sys
root = pathlib.Path(__file__).resolve().parent.parent
to = root / 'trial'
FILES = ['camera/ccn-camera.js', 'camera/ccn-camera.css', 'camera/ccn-codes.js', 'camera/ccn-reader.js', 'camera/ccn-progress.js', 'camera/ccn-pass-key.js',
         'vendor/zxing-reader-3.1.9.js', 'vendor/zxing-reader-3.1.9.wasm', 'vendor/zxing-reader-3.1.9-LICENSE.txt',
         'vendor/jsQR-1.4.0.min.js', 'vendor/jsQR-1.4.0-LICENSE.txt',
         *[str(p.relative_to(root)) for d in ('fonts', 'icons') for p in sorted((root / d).iterdir()) if p.is_file()]]

def change(text, pairs, name):
    for old, new, times in pairs:
        if text.count(old) != times: sys.exit(f'{name}: expected {times} of {old!r}, found {text.count(old)}')
        text = text.replace(old, new)
    return text

for f in FILES:
    (to / f).parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(root / f, to / f)
source = (root / 'index.html').read_text(encoding='utf-8')
build = re.search(r'const APP_BUILD = "([^"]+)"', source)[1]
page = change(source, [
    ('<title>CCN Composite Eye</title>', '<title>CCN Composite Eye (trial)</title>\n<meta name="robots" content="noindex">', 1),
    ('<h1>CCN Composite Eye</h1>', '<h1>CCN Composite Eye (trial)</h1>', 1),
    ('content="Composite Eye">', 'content="Eye trial">', 1),
    ('const CACHE_PREFIX = "ccn-composite-eye-";', 'const CACHE_PREFIX = "ccn-ceye-trial-";', 1),
    # the trial alone knows our website's one login, and sends to CCN Camera's own trial page
    ('EYE_WITNESS_URL: "https://lossofgenerality.github.io/eye-witness-builder/"', 'EYE_WITNESS_URL: "https://lossofgenerality.github.io/eye-witness-builder/trial/"', 1),
    ('<script src="camera/ccn-camera.js', f'<script src="camera/ccn-pass-key.js?b={build}" data-application="ccn-camera"></script>\n<script src="camera/ccn-camera.js', 1),
], 'index.html')
worker = change((root / 'sw.js').read_text(encoding='utf-8'), [('"ccn-composite-eye-"', '"ccn-ceye-trial-"', 2),
    ('"camera/ccn-reader.js"]', '"camera/ccn-reader.js", "camera/ccn-pass-key.js"]', 1)], 'sw.js')
m = json.loads((root / 'manifest.webmanifest').read_text(encoding='utf-8'))
m.update(name='CCN Composite Eye (trial)', short_name='Eye trial'); m.pop('screenshots', None)
(to / 'index.html').write_text(page, encoding='utf-8')
(to / 'sw.js').write_text(worker, encoding='utf-8')
(to / 'manifest.webmanifest').write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('trial/', len(FILES) + 3, 'files')
