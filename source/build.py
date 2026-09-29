#!/usr/bin/env python3
"""Assemble the M.6 Term-1 summary page from src/ fragments.

Outputs
  dist/full.html      standalone document (goes in the repo)
  dist/artifact.html  fragment for the Artifact tool (no doctype/html/head/body)
Usage: python3 build.py                 (whole page)
       python3 build.py --exemplar       (component demo)
       python3 build.py --preview NAME   (only fragment NAME, e.g. grammar-a -> dist/full-preview-NAME.html)
       python3 build.py --release        (also writes ../m6-term1-final-summary.html)
       add --no-viz to leave out src/viz (simulations and extra figures)
       add --manifest NAME[,NAME2] to load only src/viz/NAME.manifest.json, --all-viz to load every manifest (ignores released.txt),
       and --tag TAG to write dist/full-preview-<fragment>-TAG.html
"""
import html
import json
import pathlib
import re
import sys

SP = pathlib.Path(__file__).resolve().parent
SRC = SP / "src"
DIST = SP / "dist"
DIST.mkdir(exist_ok=True)

TITLE = "สรุปปลายภาค ม.6 เทอม 1"
FONTS = ("https://fonts.googleapis.com/css2?family=Anuphan:wght@500;600;700"
         "&family=IBM+Plex+Sans+Thai:wght@400;500;600"
         "&family=Mali:wght@500;600"
         "&family=STIX+Two+Text:ital,wght@0,400;0,600;1,400&display=swap")

SUBJECTS = [
    dict(key="language", tab="Language", title="Language", choice="en", frags=["language-a", "language-b"],
         lede="ภาษาอังกฤษด้านการอ่าน คำศัพท์ และการเขียน อ่านโจทย์ให้ออก รู้ที่มาของคำ และเรียงความให้เป็นระบบ",
         scope="<b>ขอบเขต:</b> หัวข้อเป็นทักษะหลักของ Language ระดับ ม.6 ไม่ได้อิงบทอ่านเล่มใดเล่มหนึ่งของโรงเรียน ถ้าข้อสอบใช้บทอ่านหรือวรรณกรรมที่เรียนในห้อง ให้เอาวิธีตอบในหน้านี้ไปใช้กับบทอ่านนั้น"),
    dict(key="speaking", tab="การพูด", title="การพูด (Speaking)", choice="en", frags=["speaking"],
         lede="สอบพูดวัดสามอย่าง คือออกเสียงให้ชัด ตอบให้เป็นระบบ และพูดให้ต่อเนื่อง หน้านี้รวมโครงคำตอบ วลีสำเร็จรูป และตัวอย่างให้ซ้อม",
         scope="<b>ขอบเขต:</b> การสอบพูดของโรงเรียนอาจเป็นบทสนทนา การนำเสนอ หรือการสัมภาษณ์ ให้ดูว่าครูกำหนดรูปแบบไหน แล้วอ่านหัวข้อที่ตรงกับรูปแบบนั้นก่อน"),
    dict(key="science", tab="วิทยาศาสตร์", title="วิทยาศาสตร์", choice="th", frags=["science-space-a", "science-space-b", "science-earth"],
         lede="วิทยาศาสตร์โลกและอวกาศตามรายวิชาพื้นฐาน ม.6 เทอม 1 ได้แก่ เอกภพ ดาวฤกษ์ ระบบสุริยะ เทคโนโลยีอวกาศ โครงสร้างโลก แผ่นธรณี และธรณีพิบัติภัย",
         scope="<b>ขอบเขต:</b> จัดตามหน่วยที่ 1 โลกในเอกภพ และหน่วยที่ 2 กระบวนการเปลี่ยนแปลงภายในโลก ของรายวิชาพื้นฐาน ม.6 (หลักสูตรสายศิลป์) เรื่องลมฟ้าอากาศและภูมิอากาศมักอยู่ในเทอม 2 จึงยังไม่รวมไว้"),
    dict(key="math", tab="คณิตศาสตร์", title="คณิตศาสตร์", choice="th", frags=["math-stats"],
         lede="สถิติตามรายวิชาพื้นฐาน ม.6 ได้แก่ ข้อมูลและการเก็บข้อมูล การนำเสนอข้อมูล ค่ากลาง และการวัดการกระจาย ทุกสูตรมีที่มาว่ามาจากไหน",
         scope="<b>ขอบเขต:</b> ตามคณิตศาสตร์พื้นฐาน ม.6 (หลักสูตรสายศิลป์) ที่เรียนสถิติเป็นหลัก เนื้อหาลำดับ อนุกรม และแคลคูลัสเป็นรายวิชาเพิ่มเติม จึงไม่รวมไว้"),
    dict(key="grammar", tab="Grammar", title="Grammar", choice="en", frags=["grammar-a", "grammar-b"],
         lede="ไวยากรณ์ที่ออกบ่อยใน ม.6 พร้อมเหตุผลว่าทำไมกฎเป็นแบบนั้น ท่องน้อยลงแต่เข้าใจมากขึ้น",
         scope="<b>ขอบเขต:</b> เรียงจากกาล (tense) ไปถึงโครงสร้างประโยคที่ซับซ้อนขึ้น ถ้าครูระบุบทที่ออกสอบไว้แล้ว ให้ใช้ปุ่ม “อ่านแล้ว” ติดตามเฉพาะบทนั้น"),
    dict(key="world", tab="โลกศึกษา", title="โลกศึกษา", choice="th", frags=["world-civ", "world-history", "world-society"],
         lede="เหตุการณ์และแนวคิดของโลกปัจจุบัน ตั้งแต่อารยธรรมโบราณ สงครามโลก จนถึงโลกาภิวัตน์ เรียงตามเหตุและผลที่ต่อกันเป็นเรื่องเดียว",
         scope="<b>ขอบเขต:</b> หัวข้ออิงกลุ่มสาระสังคมศึกษา ม.6 เทอม 1 (ประวัติศาสตร์โลก ภูมิศาสตร์ เศรษฐศาสตร์ หน้าที่พลเมือง) ไม่ได้อิงตำราเฉพาะของโรงเรียน ถ้าเทอมนี้ครูสอนเรื่องพระพุทธศาสนาหรือประวัติศาสตร์ไทยด้วย ให้แจ้งเพื่อเพิ่มหัวข้อ"),
]

MASTHEAD = """
<header class="masthead">
  <div class="mast-title">
    <p class="eyebrow">ม.6 · เทอม 1 · ปีการศึกษา 2569</p>
    <h1>สรุป<span>ปลายภาค</span></h1>
    <p class="tagline">ทุกหัวข้อบอกว่าเรื่องนี้มาจากไหน และทำไมถึงเป็นแบบนี้ เข้าใจที่มาแล้วจะจำได้นานกว่าท่องสูตร</p>
    <div class="tools">
      <button class="btn" id="btn-quick" type="button" aria-pressed="false">โหมดอ่านเร็ว (ซ่อนตัวอย่างและแบบฝึกหัด)</button>
      <!--THEME-->
    </div>
  </div>
  <aside class="howto" aria-label="วิธีอ่าน">
    <h2>วิธีอ่านหน้านี้</h2>
    <p class="howto-lead">เริ่มที่ <b>โพย</b> ของแต่ละวิชา แล้วแตะชื่อหัวข้อเพื่อเปิดอ่าน (หัวข้อพับไว้ก่อน) ในแต่ละหัวข้อเรียงตามนี้</p>
    <dl>
      <dt>ใจความ</dt><dd>สรุปสั้นที่ต้องจำ</dd>
      <dt class="k-origin">ที่มา</dt><dd>เรื่องนี้มาจากไหน ทำไมถึงเป็นแบบนี้</dd>
      <dt>ตัวอย่าง</dt><dd>โจทย์พร้อมวิธีคิดทีละขั้น</dd>
      <dt class="k-trap">ระวัง</dt><dd>จุดที่มักพลาดในข้อสอบ</dd>
      <dt>ลองทำ</dt><dd>แตะตัวเลือกเพื่อดูเฉลย</dd>
    </dl>
    <p class="caution"><b>ก่อนอ่าน</b> หัวข้อในหน้านี้จัดตามหลักสูตรแกนกลางและโครงหนังสือเรียนรายวิชาพื้นฐานของ ม.6 (สายศิลป์) ยังไม่ใช่ขอบเขตอย่างเป็นทางการของโรงเรียน ให้เทียบกับขอบเขตที่ครูแจก แล้วอ่านเฉพาะหัวข้อที่ตรงกัน</p>
  </aside>
</header>
"""

FOOTER = """
<footer class="foot">
  <h2>เกี่ยวกับสรุปนี้</h2>
  <p>จัดทำเพื่อทบทวนก่อนสอบปลายภาค เทอม 1 ปีการศึกษา 2569 หัวข้อคัดจากโครงหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน พ.ศ. 2551 (ฉบับปรับปรุง พ.ศ. 2560) และโครงหนังสือเรียน ม.6 เล่ม 1 ที่เผยแพร่ทั่วไป ไม่ใช่ขอบเขตการสอบอย่างเป็นทางการของโรงเรียน</p>
  <p>ถ้าสิ่งที่ครูสอนหรือข้อมูลในตำราของโรงเรียนต่างจากหน้านี้ ให้ยึดตามครูและตำราของโรงเรียนก่อนเสมอ</p>
  <ul>
    <li><a href="https://www.scimath.org/" target="_blank" rel="noopener">สสวท. (IPST) คลังหนังสือเรียนคณิตศาสตร์และวิทยาศาสตร์</a></li>
    <li><a href="https://swrs.ac.th/courses-offered/" target="_blank" rel="noopener">โรงเรียนสารสาสน์วิเทศรังสิต หลักสูตรที่เปิดสอน</a></li>
  </ul>
</footer>
"""


VIZ = SRC / "viz"
WHERE = {
    "after-key": '<section class="blk origin">',
    "after-origin": '<section class="blk ex">',
    "after-ex": '<section class="blk trap">',
}


def load_viz(only=None, every=False):
    """Merge src/viz/*.manifest.json (or just <only>.manifest.json, or several joined by commas) -> {topic_id: [ {name, where}, ... ]}."""
    entries = {}
    if not VIZ.exists():
        return entries
    if only:
        files = [VIZ / f"{n.strip()}.manifest.json" for n in only.split(",") if n.strip()]
    elif every:
        files = sorted(VIZ.glob("*.manifest.json"))
    elif (VIZ / "released.txt").exists():
        names = [x.strip() for x in (VIZ / "released.txt").read_text(encoding="utf-8").splitlines() if x.strip() and not x.startswith("#")]
        files = [VIZ / f"{n}.manifest.json" for n in names]
    else:
        files = sorted(VIZ.glob("*.manifest.json"))
    for mf in files:
        if not mf.exists():
            sys.exit(f"no such manifest: {mf.name}")
        for e in json.loads(mf.read_text(encoding="utf-8")):
            where = e.get("where", "after-ex")
            if where not in WHERE:
                sys.exit(f"{mf.name}: bad 'where' {where!r} for {e.get('name')}")
            entries.setdefault(e["topic"], []).append(dict(name=e["name"], where=where))
    return entries


def inject_viz(content, entries, used, problems):
    """Insert each viz snippet into its topic article (before the marker block)."""
    for topic, items in entries.items():
        m = re.search(r'<article class="topic" id="%s"' % re.escape(topic), content)
        if not m:
            continue
        end = content.find("</article>", m.end())
        art = content[m.start():end]
        for it in items:
            fp = VIZ / f"{it['name']}.html"
            if not fp.exists():
                problems.append(f"missing viz html: {it['name']}")
                continue
            snippet = fp.read_text(encoding="utf-8").strip()
            marker = WHERE[it["where"]]
            i = art.find(marker)
            if i < 0:
                problems.append(f"{topic}: marker for {it['where']} not found (viz {it['name']})")
                continue
            art = art[:i] + snippet + "\n\n  " + art[i:]
            used.add(it["name"])
        content = content[:m.start()] + art + content[end:]
    return content


def read(p):
    return pathlib.Path(p).read_text(encoding="utf-8")


def subject_section(s, content):
    return f"""
<section class="subject k-{s['key']}" id="sub-{s['key']}" role="tabpanel" aria-labelledby="tab-{s['key']}" data-choice="{s['choice']}">
  <header class="subject-head">
    <h2>{s['title']}</h2>
    <div class="head-tools"><span class="score" aria-live="polite"></span><button class="chip-btn quick-btn" type="button" aria-pressed="false" title="ซ่อนตัวอย่างและแบบฝึกหัด">อ่านเร็ว</button><button class="chip-btn expand-btn" type="button">ขยายทั้งหมด</button></div>
    <p class="lede">{s['lede']}</p>
  </header>
  <p class="scope">{s['scope']}</p>
  <ul class="topic-index" aria-label="หัวข้อใน{html.escape(re.sub('<[^>]+>', '', s['title']))}"></ul>
{content}
</section>"""


def tab_button(s):
    return (f'<button class="tab k-{s["key"]}" role="tab" id="tab-{s["key"]}" data-key="{s["key"]}" '
            f'aria-controls="sub-{s["key"]}" aria-selected="false" type="button">{s["tab"]}<small>อ่านแล้ว 0/0</small></button>')


def build(exemplar=False, preview=None, release=False, no_viz=False, manifest=None, tag=None, all_viz=False):
    css = read(SRC / "style.css")
    app_js = read(SRC / "app.js")
    core_js = read(SRC / "sim-core.js") if (SRC / "sim-core.js").exists() else ""
    viz_entries = {} if no_viz else load_viz(manifest, all_viz)
    viz_used, viz_problems = set(), []
    sections = []
    missing = []
    if preview:
        s0 = next((s for s in SUBJECTS if preview in s["frags"]), None)
        if not s0:
            sys.exit(f"unknown fragment {preview!r}; known: " + ", ".join(f for s in SUBJECTS for f in s["frags"]))
        s1 = dict(s0, frags=[preview])
        fp = SRC / "frag" / f"{preview}.html"
        content = read(fp) if fp.exists() else '<p class="scope">ยังไม่มีไฟล์เนื้อหา</p>'
        content = inject_viz(content, viz_entries, viz_used, viz_problems)
        sections.append(subject_section(s1, content))
        subjects = [s1]
    elif exemplar:
        subs = [dict(SUBJECTS[4], frags=[])]
        content = read(SRC / "exemplar.html")
        sections.append(subject_section(subs[0], content))
        subjects = subs
    else:
        subjects = SUBJECTS
        for s in SUBJECTS:
            parts = []
            for f in s["frags"]:
                p = SRC / "frag" / f"{f}.html"
                if p.exists():
                    parts.append(read(p))
                else:
                    missing.append(f)
            content = "\n".join(parts) if parts else '<p class="scope">เนื้อหาส่วนนี้กำลังจัดทำ</p>'
            content = inject_viz(content, viz_entries, viz_used, viz_problems)
            sections.append(subject_section(s, content))
    # cross-fragment duplicate id check
    import collections
    ids = collections.Counter(re.findall(r'\bid="([^"]+)"', "".join(sections)))
    dups = [k for k, v in ids.items() if v > 1]
    if dups:
        print("DUPLICATE IDS:", ", ".join(dups))
        if release:
            sys.exit("refusing to release with duplicate ids")
    # unknown topics in manifests
    all_html = "".join(sections)
    for topic in viz_entries:
        if ('id="%s"' % topic) not in all_html and not preview:
            viz_problems.append(f"manifest topic not found: {topic}")
    viz_js = []
    for name in sorted(viz_used):
        jp = VIZ / f"{name}.js"
        if jp.exists():
            viz_js.append(f"/* viz: {name} */\n" + jp.read_text(encoding="utf-8"))
    js = "\n".join([core_js] + viz_js + [app_js])
    if viz_used:
        print(f"viz: {len(viz_used)} injected")
    for pr in viz_problems:
        print("VIZ PROBLEM:", pr)
    if viz_problems and release:
        sys.exit("refusing to release with viz problems")
    tabs = "\n".join(tab_button(s) for s in subjects)
    expanded = " data-expanded" if (preview or exemplar) else ""
    body = f"""<div class="app" lang="th"{expanded}>
{MASTHEAD}
<div class="tabbar"><div class="tabs" role="tablist" aria-label="เลือกวิชา">
{tabs}
</div></div>
<main id="main">
{''.join(sections)}
</main>
{FOOTER}
</div>"""
    theme_btn = '<button class="btn" id="btn-theme" type="button">ธีม: อัตโนมัติ</button>'
    body_full = body.replace("<!--THEME-->", theme_btn)
    body_art = body.replace("<!--THEME-->", "")
    head_common = f'<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="{FONTS}">'
    full = f"""<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>{TITLE}</title>
{head_common}
<style>
{css}
</style>
</head>
<body>
{body_full}
<script>
{js}
</script>
</body>
</html>
"""
    art = f"""<title>{TITLE}</title>
{head_common}
<style>
{css}
</style>
{body_art}
<script>
{js}
</script>
"""
    suffix = f"-preview-{preview}" if preview else ("-exemplar" if exemplar else "")
    if tag:
        suffix += f"-{tag}"
    (DIST / f"full{suffix}.html").write_text(full, encoding="utf-8")
    (DIST / f"artifact{suffix}.html").write_text(art, encoding="utf-8")
    print(f"built dist/full{suffix}.html ({len(full)/1024:.0f} KB) and dist/artifact{suffix}.html ({len(art)/1024:.0f} KB)")
    if missing:
        print("missing fragments:", ", ".join(missing))
    if release:
        if missing:
            sys.exit("refusing to release with missing fragments")
        out = SP.parent / "m6-term1-final-summary.html"
        out.write_text(full, encoding="utf-8")
        print("released", out)


if __name__ == "__main__":
    a = sys.argv[1:]
    build(exemplar="--exemplar" in a, preview=(a[a.index("--preview") + 1] if "--preview" in a else None), release="--release" in a, no_viz="--no-viz" in a,
          manifest=(a[a.index("--manifest") + 1] if "--manifest" in a else None), tag=(a[a.index("--tag") + 1] if "--tag" in a else None),
          all_viz="--all-viz" in a)
