#!/usr/bin/env python3
"""Pack an unsigned APK: zip with STORED+4-byte-aligned resources.arsc and pngs.
Usage: zipalign_pack.py out.apk bin_dir dex_file icon_png assets_dir"""
import sys, os, zipfile, time
out, bindir, dex, icon, assets = sys.argv[1:6]
DT = (2024, 1, 1, 0, 0, 0)
def add(z, arcname, data, store):
    zi = zipfile.ZipInfo(arcname, DT)
    zi.compress_type = zipfile.ZIP_STORED if store else zipfile.ZIP_DEFLATED
    zi.external_attr = 0o644 << 16
    if store:
        off = z.fp.tell() + 30 + len(arcname.encode())
        padn = (4 - off % 4) % 4
        zi.extra = b"\x00" * padn
    z.writestr(zi, data)
with zipfile.ZipFile(out, "w") as z:
    add(z, "AndroidManifest.xml", open(os.path.join(bindir, "AndroidManifest.xml"), "rb").read(), False)
    add(z, "resources.arsc", open(os.path.join(bindir, "resources.arsc"), "rb").read(), True)
    add(z, "classes.dex", open(dex, "rb").read(), False)
    add(z, "res/drawable/icon.png", open(icon, "rb").read(), True)
    for root, _, files in sorted(os.walk(assets)):
        for f in sorted(files):
            p = os.path.join(root, f)
            add(z, "assets/" + os.path.relpath(p, assets).replace(os.sep, "/"), open(p, "rb").read(), f.endswith(".png"))
# verify alignment
with zipfile.ZipFile(out) as z:
    for zi in z.infolist():
        if zi.compress_type == zipfile.ZIP_STORED:
            data_off = zi.header_offset + 30 + len(zi.filename.encode()) + len(zi.extra)
            assert data_off % 4 == 0, zi.filename
print("packed", out)
