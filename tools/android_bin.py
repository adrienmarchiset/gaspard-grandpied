#!/usr/bin/env python3
"""Minimal encoders for Android binary XML (AndroidManifest.xml) and
resources.arsc, so the APK can be built without aapt2.

Usage: android_bin.py <out_dir> <package> <versionCode> <versionName> <label>
Writes <out_dir>/AndroidManifest.xml and <out_dir>/resources.arsc
(resources.arsc declares a single drawable: res/drawable/icon.png = 0x7f010000).
"""
import struct
import sys
import os

ANDROID_NS = "http://schemas.android.com/apk/res/android"

ATTR_IDS = {
    "theme": 0x01010000,
    "label": 0x01010001,
    "icon": 0x01010002,
    "name": 0x01010003,
    "exported": 0x01010010,
    "screenOrientation": 0x0101001E,
    "configChanges": 0x0101001F,
    "launchMode": 0x0101001D,
    "minSdkVersion": 0x0101020C,
    "versionCode": 0x0101021B,
    "versionName": 0x0101021C,
    "targetSdkVersion": 0x01010270,
    "hardwareAccelerated": 0x010102D3,
}

T_REF, T_STRING, T_INT_DEC, T_INT_HEX, T_BOOL = 0x01, 0x03, 0x10, 0x11, 0x12


def pad4(b):
    return b + b"\x00" * ((4 - len(b) % 4) % 4)


def string_pool(strings, utf8=False):
    offsets = []
    data = b""
    for s in strings:
        offsets.append(len(data))
        if utf8:
            enc = s.encode("utf-8")
            assert len(s) < 128 and len(enc) < 128
            data += bytes([len(s), len(enc)]) + enc + b"\x00"
        else:
            enc = s.encode("utf-16-le")
            data += struct.pack("<H", len(s)) + enc + b"\x00\x00"
    data = pad4(data)
    header_size = 28
    strings_start = header_size + 4 * len(strings)
    flags = 0x100 if utf8 else 0
    body = b"".join(struct.pack("<I", o) for o in offsets) + data
    size = header_size + len(body)
    hdr = struct.pack("<HHIIIIII", 0x0001, header_size, size, len(strings), 0, flags, strings_start, 0)
    return hdr + body


class Elem:
    def __init__(self, tag, attrs=None, children=None):
        self.tag = tag
        self.attrs = attrs or []  # list of (android_ns:bool, name, type, value)
        self.children = children or []


def encode_manifest(root):
    # Collect strings: android attribute names first (resource-mapped), then others.
    android_attr_names = []
    other = []

    def walk(e):
        for (is_android, name, typ, val) in e.attrs:
            if is_android:
                if name not in android_attr_names:
                    android_attr_names.append(name)
            elif name not in other:
                other.append(name)
            if typ == T_STRING and val not in other:
                other.append(val)
        if e.tag not in other:
            other.append(e.tag)
        for c in e.children:
            walk(c)

    walk(root)
    android_attr_names.sort(key=lambda n: ATTR_IDS[n])
    for extra in ("android", ANDROID_NS):
        if extra not in other:
            other.append(extra)
    other = [s for s in other if s not in android_attr_names]
    strings = android_attr_names + other
    idx = {s: i for i, s in enumerate(strings)}

    chunks = [string_pool(strings)]
    resmap = b"".join(struct.pack("<I", ATTR_IDS[n]) for n in android_attr_names)
    chunks.append(struct.pack("<HHI", 0x0180, 8, 8 + len(resmap)) + resmap)

    NONE = 0xFFFFFFFF
    ns_prefix, ns_uri = idx["android"], idx[ANDROID_NS]
    chunks.append(struct.pack("<HHIIIII", 0x0100, 16, 24, 1, NONE, ns_prefix, ns_uri))

    def emit(e):
        attrs = sorted(e.attrs, key=lambda a: (0, ATTR_IDS[a[1]]) if a[0] else (1, idx[a[1]]))
        body = b""
        for (is_android, name, typ, val) in attrs:
            ns = ns_uri if is_android else NONE
            if typ == T_STRING:
                raw = idx[val]
                data = idx[val]
            elif typ == T_BOOL:
                raw = NONE
                data = 0xFFFFFFFF if val else 0
            else:
                raw = NONE
                data = val & 0xFFFFFFFF
            body += struct.pack("<IIIHBBI", ns, idx[name], raw, 8, 0, typ, data)
        size = 16 + 20 + len(body)
        hdr = struct.pack("<HHIII", 0x0102, 16, size, 1, NONE)
        ext = struct.pack("<IIHHHHHH", NONE, idx[e.tag], 20, 20, len(attrs), 0, 0, 0)
        chunks.append(hdr + ext + body)
        for c in e.children:
            emit(c)
        chunks.append(struct.pack("<HHIIIII", 0x0103, 16, 24, 1, NONE, NONE, idx[e.tag]))

    emit(root)
    chunks.append(struct.pack("<HHIIIII", 0x0101, 16, 24, 1, NONE, ns_prefix, ns_uri))
    body = b"".join(chunks)
    return struct.pack("<HHI", 0x0003, 8, 8 + len(body)) + body


def encode_arsc(package_name):
    global_pool = string_pool(["res/drawable/icon.png"], utf8=True)
    type_pool = string_pool(["drawable"], utf8=False)
    key_pool = string_pool(["icon"], utf8=False)

    # typeSpec
    type_spec = struct.pack("<HHIBBHI", 0x0202, 16, 16 + 4, 1, 0, 0, 1) + struct.pack("<I", 0)
    # type with default config (64-byte config, all zeros except size)
    config = struct.pack("<I", 64) + b"\x00" * 60
    header_size = 8 + 1 + 1 + 2 + 4 + 4 + len(config)
    entries_start = header_size + 4
    entry = struct.pack("<HHI", 8, 0, 0) + struct.pack("<HBBI", 8, 0, T_STRING, 0)
    type_size = entries_start + len(entry)
    type_chunk = struct.pack("<HHIBBHII", 0x0201, header_size, type_size, 1, 0, 0, 1, entries_start) + config
    type_chunk += struct.pack("<I", 0) + entry
    assert len(type_chunk) == type_size

    name16 = package_name.encode("utf-16-le")
    name16 = name16 + b"\x00" * (256 - len(name16))
    pkg_header_size = 288
    type_strings_off = pkg_header_size
    key_strings_off = pkg_header_size + len(type_pool)
    pkg_body = type_pool + key_pool + type_spec + type_chunk
    pkg_size = pkg_header_size + len(pkg_body)
    pkg = struct.pack("<HHII", 0x0200, pkg_header_size, pkg_size, 0x7F) + name16
    pkg += struct.pack("<IIIII", type_strings_off, 1, key_strings_off, 1, 0)
    assert len(pkg) == pkg_header_size
    pkg += pkg_body

    total = 12 + len(global_pool) + len(pkg)
    return struct.pack("<HHII", 0x0002, 12, total, 1) + global_pool + pkg


def main():
    out, package, vcode, vname, label = sys.argv[1:6]
    A = True
    manifest = Elem("manifest", [
        (False, "package", T_STRING, package),
        (A, "versionCode", T_INT_DEC, int(vcode)),
        (A, "versionName", T_STRING, vname),
    ], [
        Elem("uses-sdk", [(A, "minSdkVersion", T_INT_DEC, 24), (A, "targetSdkVersion", T_INT_DEC, 36)]),
        Elem("application", [
            (A, "label", T_STRING, label),
            (A, "icon", T_REF, 0x7F010000),
            (A, "theme", T_REF, 0x0103000A),  # Theme.Black.NoTitleBar.Fullscreen
            (A, "hardwareAccelerated", T_BOOL, 1),
        ], [
            Elem("activity", [
                (A, "name", T_STRING, package + ".MainActivity"),
                (A, "label", T_STRING, label),
                (A, "exported", T_BOOL, 1),
                (A, "screenOrientation", T_INT_DEC, 6),  # paysage, dans les deux sens
                (A, "configChanges", T_INT_HEX, 0x0DB0),
                (A, "launchMode", T_INT_DEC, 2),  # singleTask
            ], [
                Elem("intent-filter", [], [
                    Elem("action", [(A, "name", T_STRING, "android.intent.action.MAIN")]),
                    Elem("category", [(A, "name", T_STRING, "android.intent.category.LAUNCHER")]),
                ])
            ])
        ])
    ])
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "AndroidManifest.xml"), "wb") as f:
        f.write(encode_manifest(manifest))
    with open(os.path.join(out, "resources.arsc"), "wb") as f:
        f.write(encode_arsc(package))
    # Arbre du manifeste en texte, relu par ProtoGen.java pour le bundle AAB (format protobuf)
    tn = {T_REF: "ref", T_STRING: "str", T_INT_DEC: "int", T_INT_HEX: "hex", T_BOOL: "bool"}
    lines = []
    def dump(e):
        lines.append("S\t" + e.tag)
        for (is_a, name, typ, val) in e.attrs:
            lines.append("A\t%d\t%s\t%s\t%s" % (1 if is_a else 0, name, tn[typ], val if typ == T_STRING else hex(val & 0xFFFFFFFF) if typ in (T_REF, T_INT_HEX) else str(val)))
        for c in e.children:
            dump(c)
        lines.append("E")
    dump(manifest)
    with open(os.path.join(out, "manifest.txt"), "w") as f:
        f.write("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
