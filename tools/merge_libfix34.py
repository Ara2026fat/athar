#!/usr/bin/env python3
"""merge_libfix34.py <zip> — يدمج zip صفحة tools/libfix/34.html:
• جمل القسم ١ (أرقام/ريالات/ألعاب) → التطبيق عبر merge_libfix30.py (مفاتيح story-index الموجودة).
• عبارات القسم ٢ (c001–c091) → تستبدل الملفات المنفردة c###.mp3 في الجذر (النص ← المعرّف من VCL_LIST في next/home/app.js).
بعدها: ارفع كاش valley/sw.js وtools/release.py للجذر (الملفات المنفردة تُخزَّن في الكاش)."""
import sys, os, re, json, zipfile, subprocess, tempfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(root, "tools"))
from merge_libfix30 import app_hash
def main():
    zp = sys.argv[1]; zf = zipfile.ZipFile(zp); meta = json.loads(zf.read("usul-index.json")); raw = zf.read("sp_usul.bin")
    src = open(os.path.join(root, "next/home/app.js"), encoding="utf8").read()
    VL = json.loads(re.search(r"var VCL_LIST = (\[\[.*?\]\]);", src, re.S).group(1))
    cmap = {}
    for cid, t in VL:
        if cid.startswith("c"): cmap.setdefault(app_hash(t), []).append(cid)
    fol = json.load(open(os.path.join(root, "tools/voice-regen/followup34.json"), encoding="utf8"))
    clip_h = {x["h"] for x in fol["items"] if x["grp"] == "clip"}
    rest, wrote = {}, 0
    for h, e in meta["e"].items():
        ak = app_hash(meta["texts"][h])
        if ak in clip_h and ak in cmap:
            data = raw[e[1]:e[1] + e[2]]
            for cid in cmap[ak]:
                open(os.path.join(root, cid + ".mp3"), "wb").write(data); wrote += 1
        else: rest[h] = e
    print("clips written:", wrote, "| to app:", len(rest))
    if rest:
        m = dict(meta); m["e"] = rest; m["texts"] = {h: meta["texts"][h] for h in rest}
        p = os.path.join(tempfile.mkdtemp(), "athar-libfix34-app.zip")
        with zipfile.ZipFile(p, "w") as z: z.writestr("sp_usul.bin", raw); z.writestr("usul-index.json", json.dumps(m, ensure_ascii=False))
        subprocess.check_call([sys.executable, os.path.join(root, "tools/merge_libfix30.py"), p, "34"])
if __name__ == "__main__": main()
