#!/usr/bin/env python3
"""Adds trip photos to the Travel page.

1. Drop photos (JPEG, PNG or HEIC, straight from the phone or camera) into _trip-photos/<trip>/, where <trip> is the
   card's id without "place-": chamonix, kathmandu, death-valley, machu-picchu, ... Running this script once creates
   an empty folder for every trip card, so you can just drag photos into the right one in Finder.
2. Optional captions: a captions.txt in the same folder, one line per photo, "IMG_1234.jpg: Under the Aiguille du Midi".
3. Run from the repo root:  python3 tools/add-trip-photos.py
   Each new photo is turned upright, shrunk to 1600 px on its long side (plus a 480 px thumbnail), saved as JPEG with
   no GPS, camera or other metadata, and written to images/trips/<trip>/. images/trips/trips.json lists them in the
   order they were taken, and trips.js shows them from each trip's card.
4. Commit and push as usual. _trip-photos/ is never committed (.gitignore): it holds the full-size originals.

Already-added photos are skipped (they're named by a hash of the original). To take one off the site, delete its two
files in images/trips/<trip>/ and run the script again. A trip's photos stay on the site after you empty its drop folder.
  python3 tools/add-trip-photos.py --list   shows each trip and how many photos it has
"""
import hashlib, json, pathlib, re, subprocess, sys, tempfile
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
DROP = ROOT / "_trip-photos"
OUT = ROOT / "images/trips"
MANIFEST = OUT / "trips.json"
BIG, THUMB = 1600, 480
KINDS = {".jpg", ".jpeg", ".png", ".heic", ".heif"}


def trips():
    """Every Travel card with a drawing: {trip: place name}."""
    page = (ROOT / "photos.html").read_text(encoding="utf-8")
    page = re.sub(r"<!--.*?-->", "", page, flags=re.S)
    found = {}
    for m in re.finditer(r'<figure class="photo[^"]*" id="place-([a-z0-9-]+)">.*?<strong>([^<]+)</strong>', page, re.S):
        found.setdefault(m.group(1), m.group(2))
    return found


def taken(img):
    """When the photo was taken (EXIF DateTimeOriginal or DateTime), for ordering; "" if unknown."""
    try:
        exif = img.getexif()
        return str(exif.get_ifd(0x8769).get(36867) or exif.get(306) or "")
    except Exception:
        return ""


def open_any(path):
    if path.suffix.lower() in (".heic", ".heif"):  # Pillow can't read HEIC; macOS's sips can
        tmp = pathlib.Path(tempfile.mkdtemp()) / (path.stem + ".jpg")
        subprocess.run(["sips", "-s", "format", "jpeg", str(path), "--out", str(tmp)], check=True, capture_output=True)
        return Image.open(tmp)
    return Image.open(path)


def save(img, size, dest):
    im = img.copy()
    im.thumbnail((size, size), Image.LANCZOS)
    im.convert("RGB").save(dest, "JPEG", quality=82, optimize=True, progressive=True)  # no exif= : nothing carried over
    return im.size


def main():
    known = trips()
    DROP.mkdir(exist_ok=True)
    for t in known:
        (DROP / t).mkdir(exist_ok=True)
    old = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    if "--list" in sys.argv:
        for t, name in known.items():
            print(f"{t:28} {len(old.get(t, [])):3} on the site   {name}")
        return
    stray = [d.name for d in DROP.iterdir() if d.is_dir() and d.name not in known]
    for s in stray:
        print(f"skipped _trip-photos/{s}/: no Travel card has id place-{s}")
    added = 0
    for t in known:
        captions = {}
        cap_file = DROP / t / "captions.txt"
        if cap_file.exists():
            for line in cap_file.read_text(encoding="utf-8").splitlines():
                if ":" in line:
                    k, v = line.split(":", 1)
                    captions[k.strip().lower()] = v.strip()
        by_name = {e["src"].rsplit("/", 1)[1]: e for e in old.get(t, [])}
        for src in sorted((DROP / t).iterdir()):
            if src.suffix.lower() not in KINDS:
                continue
            stem = hashlib.sha1(src.read_bytes()).hexdigest()[:12]
            dest = OUT / t / f"{stem}.jpg"
            caption = captions.get(src.name.lower())
            if dest.exists():
                if caption is not None and stem + ".jpg" in by_name:
                    by_name[stem + ".jpg"]["caption"] = caption
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            img = open_any(src)
            when = taken(img)
            img = ImageOps.exif_transpose(img)
            w, h = save(img, BIG, dest)
            save(img, THUMB, OUT / t / f"{stem}-thumb.jpg")
            by_name[dest.name] = {"src": f"images/trips/{t}/{dest.name}", "thumb": f"images/trips/{t}/{stem}-thumb.jpg",
                                  "w": w, "h": h, "taken": when, "caption": caption or ""}
            added += 1
            print(f"added {t}/{dest.name} from {src.name}")
        # keep only photos whose files are still there, oldest first
        keep = [e for e in by_name.values() if (ROOT / e["src"]).exists() and (ROOT / e["thumb"]).exists()]
        keep.sort(key=lambda e: (e.get("taken") or "~", e["src"]))
        if keep:
            old[t] = keep
        else:
            old.pop(t, None)
    OUT.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(dict(sorted(old.items())), indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    total = sum(len(v) for v in old.values())
    print(f"{added} new photo(s); {total} on the site across {len(old)} trip(s). Now commit images/trips/.")


if __name__ == "__main__":
    main()
