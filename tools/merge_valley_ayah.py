#!/usr/bin/env python3
"""merge_valley_ayah.py <zip> [--tag ayah1]
يدمج zip مولّد gen_valley_ayah.html (sacred-index.json + sp_sacred.bin) في valley/audio/index.json
كحزمة جديدة valley/audio/sp_<tag>.bin (المفتاح vHash("sacred|"+text) كما يتوقّعه المحرّك). لا يستبدل القائم إلا لنفس المفتاح."""
import sys, json, zipfile, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
tag = sys.argv[sys.argv.index("--tag") + 1] if "--tag" in sys.argv else "ayah1"
if "--tag" in sys.argv: args.remove(tag)
zf = zipfile.ZipFile(args[0])
meta = json.loads(zf.read("sacred-index.json")); bin_ = zf.read("sp_sacred.bin")
pack = "sp_%s.bin" % tag
ip = os.path.join(root, "valley/audio/index.json")
idx = json.load(open(ip, encoding="utf-8"))
open(os.path.join(root, "valley/audio", pack), "wb").write(bin_)
if pack not in idx["packs"]: idx["packs"].append(pack)
pi = idx["packs"].index(pack); n = 0
for h, (_, off, ln) in meta["e"].items():
    assert off + ln <= len(bin_), h
    idx["e"][h] = [pi, off, ln]; n += 1
json.dump(idx, open(ip, "w", encoding="utf-8"), separators=(",", ":"))
print(args[0], "->", pack, n, "lines")
