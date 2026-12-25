# © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
"""CCN page frame: gives the frame to a page, and finishes the page. How a page takes it: docs/page-frame.md.
  python3 frame/ccn_frame.py give <the page's folder> <the folder of the page's build tools>
copies the frame and its letters, as committed here, into the page's folder, and this file beside the page's build tools.
frame/SOURCE.json records the commit and each file's SHA-256. The page's build then ends with:
  import ccn_frame; ccn_frame.finish(folder, store="ccn-camera-", connect=["https://freeform.compdatanotes.com"])
which refuses altered copies, stamps the build, writes the security policy into index.html, and writes sw.js."""
import base64, datetime, hashlib, json, pathlib, re, subprocess, sys
FILES = ["frame/ccn-frame.js", "frame/ccn-frame.css", "frame/ccn-sw.js", "fonts/ibm-plex-sans-latin-400-normal.woff2", "fonts/ibm-plex-sans-latin-500-normal.woff2",
         "fonts/ibm-plex-sans-latin-600-normal.woff2", "fonts/bricolage-grotesque-latin-700-normal.woff2", "fonts/OFL-IBM-Plex-Sans.txt", "fonts/OFL-Bricolage-Grotesque.txt"]
TOOL = "frame/ccn_frame.py"
KEEP = ("camera", "fonts", "frame", "icons", "vendor")           # the folders of a page whose files are kept on the device
sha = lambda data: hashlib.sha256(data).hexdigest()


def give(root, folder, tools):
    git = lambda *a: subprocess.run(["git", "-C", str(root), *a], check=True, capture_output=True).stdout
    commit = git("rev-parse", "HEAD").decode().strip(); folder = pathlib.Path(folder)
    files = {f: git("show", f"{commit}:{f}") for f in [*FILES, TOOL]}      # all are found before any is written
    for name, data in files.items():
        to = pathlib.Path(tools) / "ccn_frame.py" if name == TOOL else folder / name
        to.parent.mkdir(parents=True, exist_ok=True); to.write_bytes(data)
    (folder / "frame/SOURCE.json").write_text(json.dumps({"from": "GitHub CCN-Composite-Eye", "commit": commit, "files": {f: sha(d) for f, d in files.items()}}, indent=1) + "\n")
    return commit


def altered(folder):
    """The names of the files that are missing or no longer as they were given. In the frame's own repository there is no record, and nothing to compare."""
    rec = pathlib.Path(folder) / "frame/SOURCE.json"
    if not rec.is_file(): return []
    at = lambda f: pathlib.Path(__file__) if f == TOOL else pathlib.Path(folder) / f
    return [f for f, h in json.loads(rec.read_text())["files"].items() if not at(f).is_file() or sha(at(f).read_bytes()) != h]


def finish(folder, store, connect=(), preview=False, build=None, skip=()):
    """store: the name of the page's own offline store. connect: the addresses, besides its own, that the page may ask.
    preview: the page shows pages made in it (see CCNFrame.nonce). skip: files that need not be kept on the device."""
    folder = pathlib.Path(folder); page = folder / "index.html"; s = page.read_text(encoding="utf-8")
    build = build or datetime.datetime.now(datetime.timezone.utc).strftime("%Y.%m.%d-%H%M")
    if bad := altered(folder): sys.exit(f"the frame is not as it was given; nothing was written: {bad}")
    if not re.fullmatch(r"[a-z0-9-]+-", store): sys.exit("the store's name is small letters, figures and hyphens, and ends in a hyphen")
    s = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?', "", s)
    if len(tag := re.findall(r'<script src="frame/ccn-frame\.js[^>]*></script>', s)) != 1 or not re.search(r'<meta charset="utf-8">\s*' + re.escape(tag[0]), s):
        sys.exit("the frame's script must stand once, directly after the charset; nothing was written")
    if hand := re.findall(r"""<[a-z][^<>]*\son[a-z]+=["'][^"']*""", re.sub(r"<script\b.*?</script>", "", s, flags=re.S)): sys.exit(f"the policy does not run what is written in a tag; nothing was written: {hand}")
    # every script and style of the page's own is asked for with the build, so that a new page never meets an old part
    def stamp(m):
        return f'{m[1]}{m[2]}?b={build}"' if (folder / m[2]).is_file() else m[0]
    s = re.sub(r'(<(?:script|link)\b[^>]*?\b(?:src|href)=")([^"?:]+\.(?:js|css))(?:\?b=[^"]*)?"', stamp, s)
    hashes = [f"'sha256-{base64.b64encode(hashlib.sha256(b.encode()).digest()).decode()}'" for a, b in re.findall(r"<script\b([^>]*)>(.*?)</script>", s, re.S) if "src=" not in a and "json" not in a]
    scripts = "'unsafe-inline'" if preview else " ".join(hashes)      # with a preview, ccn-frame.js adds the narrower rule as the page opens
    policy = "; ".join(["default-src 'none'", f"script-src 'self' 'wasm-unsafe-eval' {scripts}".strip(), "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:", "font-src 'self' data:",
        " ".join(["connect-src 'self' data: blob:", *connect]), "worker-src 'self' blob:", "manifest-src 'self'", "frame-src 'self' blob:", "base-uri 'none'", "form-action 'self'"])
    new = f'<script src="frame/ccn-frame.js?b={build}" data-build="{build}" data-store="{store}"' + (f' data-scripts="{" ".join(hashes)}"' if preview else "") + "></script>"
    s = re.sub(r'<script src="frame/ccn-frame\.js[^>]*></script>', lambda m: f'<meta http-equiv="Content-Security-Policy" content="{policy}">\n{new}', s)
    asked = set(re.findall(r'(?:src|href)="([^"]+)"', s)); files = [f for f in sorted(folder.glob("*.js")) if f.name != "sw.js"]
    for d in KEEP: files += [f for f in sorted((folder / d).glob("*")) if f.is_file() and f.suffix not in (".txt", ".json", ".py", ".md")]
    names = [n for f in files if (n := f.relative_to(folder).as_posix()) not in skip and n != "frame/ccn-sw.js"]
    shell = ["./", "index.html", "manifest.webmanifest", *(f"{n}?b={build}" if f"{n}?b={build}" in asked else n for n in names)]
    page.write_text(s, encoding="utf-8")
    (folder / "sw.js").write_text(f'// Written by frame/ccn_frame.py; the rules are in frame/ccn-sw.js. © Computational Classnotes · All rights reserved.\nconst BUILD = "{build}", STORE = "{store}";\nconst SHELL = {json.dumps(shell, indent=1)};\nimportScripts("frame/ccn-sw.js");\n', encoding="utf-8")
    return build


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] != "give": sys.exit(__doc__)
    print("given from commit", give(pathlib.Path(__file__).resolve().parent.parent, *sys.argv[2:])[:7])
