#!/usr/bin/env python3
"""يبني قائمة الإجابات المقبولة لكل سؤال املا الفراغ من الإجابة النموذجية.

    python3 answer_variants.py .

بيقسّم الإجابة النموذجية لأجزائها (الأقواس، الشرطة، الشرطة المائلة، «أو»، الفاصلة)،
وبيضيف كل جزء لوحده، والأجزاء مع بعض بأي ترتيب. التصحيح في التطبيق بيقارن
مجموعة الكلمات مش ترتيبها، فالإجابة العربية والاختصار يعدّوا في أي ترتيب.
"""
import json, re, sys, pathlib

SEP = re.compile(r"[()\[\]/|,،؛;]|\s+-\s+|\s+أو\s+|\s+or\s+", re.I)

def parts(ans):
    a = (ans or "").strip()
    chunks = [c.strip() for c in SEP.split(a) if c and c.strip()]
    seen, out = set(), []
    for c in chunks:
        k = c.lower()
        if k not in seen:
            seen.add(k); out.append(c)
    return out

def variants(ans, existing):
    out = []
    def add(x):
        x = re.sub(r"\s+", " ", x).strip()
        if x and x.lower() not in {o.lower() for o in out}:
            out.append(x)
    for e in existing or []:
        add(e)
    add(ans)
    ps = parts(ans)
    for p in ps:
        add(p)
    if len(ps) > 1:
        add(" ".join(ps))
        add(" ".join(reversed(ps)))
    return out

def walk(o, stats):
    if isinstance(o, dict):
        if o.get("t") == "fill" and o.get("ans"):
            before = len(o.get("f") or [])
            o["f"] = variants(o["ans"], o.get("f"))
            if len(o["f"]) > before:
                stats["changed"] += 1
                stats["added"] += len(o["f"]) - before
        for v in o.values(): walk(v, stats)
    elif isinstance(o, list):
        for v in o: walk(v, stats)

def main(repo):
    p = pathlib.Path(repo) / "data.js"
    s = p.read_text(encoding="utf-8")
    head, body = s.split("window.SUBJECT = ", 1)
    d = json.loads(body.rstrip().rstrip(";"))
    stats = {"changed": 0, "added": 0}
    walk(d, stats)
    p.write_text(head + "window.SUBJECT = " + json.dumps(d, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(repo, "fill items changed:", stats["changed"], "| variants added:", stats["added"])

if __name__ == "__main__":
    for r in sys.argv[1:]:
        main(r)
