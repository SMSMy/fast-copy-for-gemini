#!/usr/bin/env python3
"""Build the Chrome Web Store upload package for Fast Copy for Gemini.

Reads the version from manifest.json, names the zip accordingly, and writes
every entry with forward slashes so the Chrome Web Store can read it
(a zip created with backslash separators is rejected as unreadable).

Usage:  python build_zip.py
"""

import json
import os
import zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
MANIFEST = os.path.join(ROOT, "manifest.json")
OUT_DIR = os.path.join(ROOT, "store")

# Files shipped to the store: the extension itself, its icons and its locales.
INCLUDE = [
    "manifest.json",
    "fastcopy.js",
    "icons/icon16.png",
    "icons/icon32.png",
    "icons/icon48.png",
    "icons/icon128.png",
    "_locales/en/messages.json",
    "_locales/ar/messages.json",
]


def main() -> None:
    with open(MANIFEST, encoding="utf-8") as handle:
        version = json.load(handle)["version"]

    missing = [name for name in INCLUDE if not os.path.isfile(os.path.join(ROOT, name))]
    if missing:
        raise SystemExit("Missing files: " + ", ".join(missing))

    os.makedirs(OUT_DIR, exist_ok=True)
    out_path = os.path.join(OUT_DIR, "fast-copy-for-gemini-%s.zip" % version)

    with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as archive:
        for name in INCLUDE:
            # arcname is always forward-slashed: Windows separators break the store.
            archive.write(os.path.join(ROOT, name), arcname=name)

    with zipfile.ZipFile(out_path) as archive:
        names = archive.namelist()
        bad = [n for n in names if "\\" in n]
        if bad:
            raise SystemExit("Backslash paths in archive: " + ", ".join(bad))
        packed = json.loads(archive.read("manifest.json").decode("utf-8"))
        if packed["version"] != version:
            raise SystemExit("Version mismatch in archive: %s" % packed["version"])

    print("Wrote %s (version %s, %d entries)" % (out_path, version, len(names)))


if __name__ == "__main__":
    main()
