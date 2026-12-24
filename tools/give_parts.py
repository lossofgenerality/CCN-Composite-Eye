# © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
"""Gives CCN Composite Eye's parts (camera, code reader, reader of text) to another CCN page, unchanged.
Usage: python3 tools/give_parts.py <the page's folder> [part ...]      parts: camera codes reader progress panel; all when none is named
The files go to <folder>/camera and <folder>/vendor. camera/SOURCE.json records the commit they came from and each file's
SHA-256. Parts given earlier are given again with the new ones, so that one commit holds for all. Only files committed here are given, and a page's build can check its copies with check() below."""
import hashlib, json, pathlib, subprocess, sys
FILES = {"camera": ["camera/ccn-camera.js", "camera/ccn-camera.css"], "panel": ["camera/ccn-camera-panel.js"], "reader": ["camera/ccn-reader.js"], "progress": ["camera/ccn-progress.js"],
         "codes": ["camera/ccn-codes.js", "vendor/zxing-reader-3.1.9.js", "vendor/zxing-reader-3.1.9.wasm", "vendor/zxing-reader-3.1.9-LICENSE.txt"]}


def give(root, dest, parts=()):
    git = lambda *a: subprocess.run(["git", "-C", str(root), *a], check=True, capture_output=True).stdout
    commit, sums = git("rev-parse", "HEAD").decode().strip(), {}
    rec = pathlib.Path(dest) / "camera/SOURCE.json"
    names = [*(json.loads(rec.read_text())["files"] if rec.is_file() else []), *(f for p in (parts or FILES) for f in FILES[p])]
    files = [(f, git("show", f"{commit}:{f}")) for f in dict.fromkeys(names)]      # all are found before any is written
    for name, data in files:
        to = pathlib.Path(dest) / name; to.parent.mkdir(parents=True, exist_ok=True); to.write_bytes(data)
        sums[name] = hashlib.sha256(data).hexdigest()
    rec.write_text(json.dumps({"from": "GitHub CCN-Composite-Eye", "commit": commit, "files": sums}, indent=1) + "\n")
    return commit


def check(dest):
    """The names of the files that are missing or no longer as they were given."""
    dest = pathlib.Path(dest); rec = json.loads((dest / "camera/SOURCE.json").read_text())
    return [f for f, h in rec["files"].items() if not (dest / f).is_file() or hashlib.sha256((dest / f).read_bytes()).hexdigest() != h]


if __name__ == "__main__":
    if len(sys.argv) < 2 or set(sys.argv[2:]) - set(FILES):
        sys.exit(__doc__)
    print("given from commit", give(pathlib.Path(__file__).resolve().parent.parent, sys.argv[1], sys.argv[2:])[:7])
