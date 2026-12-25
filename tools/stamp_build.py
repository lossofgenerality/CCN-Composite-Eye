#!/usr/bin/env python3
"""Stamp the build into CCN Composite Eye before each commit, by the page frame (docs/page-frame.md).
Usage: python3 tools/stamp_build.py: the build is the current UTC time, YYYY.MM.DD-HHMM. It writes index.html's stamps and
security policy, and sw.js. Then python3 tools/make_trial.py makes trial/.
© Computational Classnotes · All rights reserved"""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / 'frame')); import ccn_frame
print('index.html, sw.js', ccn_frame.finish(root, store='ccn-composite-eye-', connect=['https://freeform.compdatanotes.com']))
