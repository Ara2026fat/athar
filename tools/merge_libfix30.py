#!/usr/bin/env python3
"""merge_libfix30.py <zip> — يدمج zip صفحة tools/libfix/30.html (إعادة توليد الأصوات القديمة) في الوادي والتطبيق معًا.
يفرز كل جملة: إن كان نصّها في ATHAR_DATA فللوادي (valley/audio/sp_rev30.bin عبر merge_valley_ayah.py --voice auto)،
وإن كان لها مفتاح في story-index.json بحساب التطبيق (يوسّع ﷺ) فللتطبيق (sp_libfix30.bin عبر merge_review.py). الجملة قد تذهب إلى الاثنين."""
import sys, os, re, json, zipfile, subprocess, tempfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(root, "tools"))
import merge_valley_ayah as mv
def app_hash(t):
    t = t.replace("ﷺ", "صلى الله عليه وسلم")
    t = re.sub("[ً-ٰٟـ]", "", t); t = re.sub("[أإآ]", "ا", t).replace("ى", "ي")
    t = re.sub("[!؟?.,،:؛]+", " ", t); t = re.sub(r"\s+", " ", t).strip(" ")
    x = 5381
    for c in t: x = (((x << 5) + x) ^ ord(c)) & 0xFFFFFFFF
    return format(x, "x")
def main():
    TAG = sys.argv[2] if len(sys.argv) > 2 else "30"
    zp = sys.argv[1]; zf = zipfile.ZipFile(zp); meta = json.loads(zf.read("usul-index.json")); raw = zf.read("sp_usul.bin")
    si = json.load(open(os.path.join(root, "story-index.json"), encoding="utf-8"))
    val, app, none = {}, {}, []
    for h, e in meta["e"].items():
        t = meta["texts"][h]
        vs = mv.voices_of(t); ak = app_hash(t)
        if vs: val[h] = e
        if ak in si["e"] or not vs: app[ak] = e   # غير الوادي → التطبيق (مفتاح جديد إن لم يوجد)
        if not vs and ak not in si["e"]: none.append(t)
    print("valley:", len(val), "app:", len(app), "(new app keys:", len(none), ")")
    tmp = tempfile.mkdtemp()
    def mk(name, e, texts):
        m = dict(meta); m["e"] = e; m["texts"] = texts
        p = os.path.join(tmp, name)
        with zipfile.ZipFile(p, "w") as z: z.writestr("sp_usul.bin", raw); z.writestr("usul-index.json", json.dumps(m, ensure_ascii=False))
        return p
    pv = mk("athar-libfix%sv-voice.zip" % TAG, val, {h: meta["texts"][h] for h in val})
    pa = mk("athar-libfix%s-voice.zip" % TAG, app, {k: "" for k in app})
    subprocess.check_call([sys.executable, os.path.join(root, "tools/merge_valley_ayah.py"), pv, "--tag", "rev" + TAG, "--voice", "auto"])
    subprocess.check_call([sys.executable, os.path.join(root, "tools/merge_review.py"), pa])
if __name__ == "__main__": main()
