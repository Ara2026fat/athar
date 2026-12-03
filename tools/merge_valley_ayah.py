#!/usr/bin/env python3
"""merge_valley_ayah.py <zip> [--tag ayah1]
يدمج zip صفحة tools/libfix/26.html (athar-libfix26-voice-*.zip: usul-index.json + sp_usul.bin) في الوادي:
يعيد ترميز كل مقطع (٢٢٫٠٥ كيلو أحادي ٣٢ كيلوبت) ويكتب valley/audio/sp_<tag>.bin ويضيف المفاتيح
vHash("sacred|"+text) إلى valley/audio/index.json (كما يحسبها محرّك الوادي). المرفوض يُسجَّل في docs/rejected-lines.json."""
import sys, json, zipfile, os, re, subprocess, tempfile, shutil
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def vnorm(t):
    t = re.sub("[ً-ٰـٟ]", "", str(t))
    t = re.sub("[أإآ]", "ا", t).replace("ى", "ي")
    t = re.sub("[!؟?.,،:؛]+", " ", t); t = re.sub(r"\s+", " ", t)
    return t.strip(" ")
def vhash(t):
    x = 5381
    for c in vnorm(t): x = (((x << 5) + x) ^ ord(c)) & 0xFFFFFFFF
    return format(x, "x")
def voices_of(text):
    """--voice auto: كل أدوار الوادي (athar/narrator/sacred) التي نصّها هذا النص في ATHAR_DATA."""
    global _VMAP
    if "_VMAP" not in globals():
        h = open(os.path.join(root, "valley/index.html"), encoding="utf-8").read()
        D = json.loads(re.search(r"const ATHAR_DATA = (\{.*\});\s*$", h, re.M).group(1))
        _VMAP = {}
        for v in D["audio"].values():
            if isinstance(v, dict) and v.get("voice") in ("athar", "narrator", "sacred"):
                _VMAP.setdefault(v["text"], set()).add(v["voice"])
    return sorted(_VMAP.get(text, []))
def main():
    argv = sys.argv[1:]; tag = "ayah1"; voice = "sacred"
    if "--voice" in argv: i = argv.index("--voice"); voice = argv[i + 1]; del argv[i:i + 2]
    if "--tag" in argv: i = argv.index("--tag"); tag = argv[i + 1]; del argv[i:i + 2]
    zf = zipfile.ZipFile(argv[0]); meta = json.loads(zf.read("usul-index.json")); raw = zf.read("sp_usul.bin")
    ip = os.path.join(root, "valley/audio/index.json"); idx = json.load(open(ip, encoding="utf-8"))
    pack = "sp_%s.bin" % tag; out = bytearray(); ne = {}; tmp = tempfile.mkdtemp()
    for h, (_, off, ln) in meta["e"].items():
        text = meta["texts"][h]
        a, b = os.path.join(tmp, "a.mp3"), os.path.join(tmp, "b.mp3")
        open(a, "wb").write(raw[off:off + ln])
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a, "-ac", "1", "-ar", "22050", "-b:a", "32k", b])
        data = open(b, "rb").read() if r.returncode == 0 else raw[off:off + ln]
        vs = voices_of(text) if voice == "auto" else [voice]
        if not vs: print("!! لا دور في الوادي لهذا النص:", text); continue
        for vv in vs: ne[vhash(vv + "|" + text)] = [0, len(out), len(data)]
        out += data
    shutil.rmtree(tmp)
    open(os.path.join(root, "valley/audio", pack), "wb").write(bytes(out))
    if pack not in idx["packs"]: idx["packs"].append(pack)
    pi = idx["packs"].index(pack)
    for k, (_, off, ln) in ne.items(): idx["e"][k] = [pi, off, ln]
    json.dump(idx, open(ip, "w", encoding="utf-8"), separators=(",", ":"))
    print(argv[0], "->", pack, len(ne), "lines")
    if meta.get("rejected"):
        rp = os.path.join(root, "docs", "rejected-lines.json"); old = json.load(open(rp, encoding="utf-8")) if os.path.exists(rp) else []
        for t in meta["rejected"]:
            if t not in old: old.append(t)
        json.dump(old, open(rp, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("rejected lines recorded:", len(meta["rejected"]))
if __name__ == "__main__": main()
