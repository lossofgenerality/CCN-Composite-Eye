#!/usr/bin/env python3
"""Stamp the build number into CCN Composite Eye before each commit.
Usage: python3 tools/stamp_build.py — sets APP_BUILD, UPDATED and the ?b= of the camera's five files in index.html, and BUILD in sw.js,
to the current UTC time (YYYY.MM.DD-HHMM), so that installed copies notice a newer version.
© Computational Classnotes · CC BY-NC-SA 4.0"""
import re, sys, datetime, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
now = datetime.datetime.now(datetime.timezone.utc)
b = now.strftime('%Y.%m.%d-%H%M')
words = f"{now.day} {now.strftime('%B %Y, %H:%M')} UTC"
rules = {
    'index.html': [(r'const APP_BUILD = "[^"]*";', f'const APP_BUILD = "{b}";'), (r'const UPDATED = "[^"]*";', f'const UPDATED = "{words}";'),
                   *[(re.escape(f) + r'\?b=[^"]*"', f'{f}?b={b}"') for f in ('camera/ccn-camera.css', 'camera/ccn-codes.js', 'camera/ccn-reader.js', 'camera/ccn-progress.js', 'camera/ccn-camera.js')]],
    'sw.js': [(r'const BUILD = "[^"]*";', f'const BUILD = "{b}";')],
}
for name, subs in rules.items():
    f = root / name; s = f.read_text(encoding='utf-8')
    for pat, new in subs:
        s, n = re.subn(pat, new, s)
        if n != 1: sys.exit(f'{name}: expected one match for {pat}')
    f.write_text(s, encoding='utf-8'); print(name, b)
