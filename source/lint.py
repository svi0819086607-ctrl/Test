#!/usr/bin/env python3
"""Lint a content fragment for the M.6 summary page.

Usage: python3 lint.py path/to/fragment.html [more.html ...]
Exit code 0 = no errors (warnings allowed), 1 = errors found.
"""
import re
import sys
from html.parser import HTMLParser

VOID = {"br", "hr", "img", "input", "meta", "link", "col", "source", "wbr", "area", "base", "embed", "track", "param"}
FORBIDDEN = {"script", "style", "html", "head", "body", "link", "meta", "iframe", "object", "embed", "img", "form"}
REQUIRED_BLOCKS = ["key", "origin", "ex", "trap", "quiz"]
ID_RE = re.compile(r"^[a-z]{2,4}-[a-z0-9][a-z0-9-]*$")
EMOJI_RE = re.compile("[\U0001F000-\U0001FAFF✅❌⚠⭐✨❗❓]")


class Lint(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []
        self.warns = []
        self.ids = {}
        self.topics = []          # list of dict
        self.cur_topic = None
        self.cur_q = None
        self.qs = []
        self.inline_style = 0
        self.ext = []

    def pos(self):
        return self.getpos()[0]

    def err(self, m):
        self.errors.append(f"line {self.pos()}: {m}")

    def warn(self, m):
        self.warns.append(f"line {self.pos()}: {m}")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = (a.get("class") or "").split()
        if tag in FORBIDDEN:
            self.err(f"forbidden tag <{tag}>")
        if "style" in a:
            self.inline_style += 1
        for k in ("src", "href"):
            v = a.get(k)
            if v and tag != "a":
                self.ext.append((self.pos(), tag, v))
        if tag == "a" and a.get("href", "").startswith(("javascript:", "data:")):
            self.err("unsafe href")
        if "id" in a:
            i = a["id"]
            if i in self.ids:
                self.err(f"duplicate id '{i}' (first at line {self.ids[i]})")
            self.ids[i] = self.pos()
        if tag == "article" and "topic" in cls:
            t = {"id": a.get("id"), "short": a.get("data-short"), "blocks": [], "line": self.pos(), "has_h3": False, "n_q": 0, "n_sa": 0}
            if not t["id"]:
                self.err("article.topic needs an id")
            elif not ID_RE.match(t["id"]):
                self.warn(f"topic id '{t['id']}' should look like 'gr-tenses'")
            if not t["short"]:
                self.err("article.topic needs data-short")
            self.topics.append(t)
            self.cur_topic = t
        if tag == "section" and "blk" in cls and self.cur_topic is not None:
            kinds = [c for c in cls if c in ("key", "origin", "ex", "trap", "quiz")]
            if not kinds:
                self.warn("section.blk without a known kind (key/origin/ex/trap/quiz)")
            self.cur_topic["blocks"].extend(kinds)
        if tag == "h3" and self.cur_topic is not None:
            self.cur_topic["has_h3"] = True
        if tag == "div" and "q" in cls:
            self.cur_q = {"ans": a.get("data-ans"), "opts": 0, "why": False, "line": self.pos()}
            self.qs.append(self.cur_q)
            if self.cur_topic is not None:
                self.cur_topic["n_q"] += 1
        if tag == "div" and "sa" in cls and self.cur_topic is not None:
            self.cur_topic["n_sa"] += 1
        if self.cur_q is not None:
            if tag == "ul" and "opts" in cls:
                self._in_opts = True
            if tag == "li" and getattr(self, "_in_opts", False):
                self.cur_q["opts"] += 1
            if tag == "p" and "why" in cls:
                self.cur_q["why"] = True
        if tag not in VOID:
            self.stack.append((tag, self.pos(), cls))

    def handle_startendtag(self, tag, attrs):
        # self-closing form <br/> etc.
        if tag not in VOID:
            self.handle_starttag(tag, attrs)
            self.handle_endtag(tag)
        else:
            self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.err(f"stray </{tag}>")
            return
        top, line, cls = self.stack[-1]
        if top != tag:
            self.err(f"</{tag}> closes <{top}> opened at line {line}")
            # try to recover
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i][0] == tag:
                    del self.stack[i:]
                    break
            return
        self.stack.pop()
        if tag == "ul" and "opts" in cls:
            self._in_opts = False
        if tag == "div" and "q" in cls:
            self.cur_q = None
        if tag == "article" and "topic" in cls:
            self.cur_topic = None

    def handle_data(self, data):
        if EMOJI_RE.search(data):
            self.warn(f"emoji found: {EMOJI_RE.search(data).group(0)!r} (avoid emoji as markers)")


def lint(path):
    text = open(path, encoding="utf-8").read()
    p = Lint()
    p.feed(text)
    p.close()
    for tag, line, _ in p.stack:
        p.errors.append(f"line {line}: <{tag}> never closed")
    for t in p.topics:
        need = [b for b in REQUIRED_BLOCKS if b not in t["blocks"]]
        if need:
            p.errors.append(f"line {t['line']}: topic '{t['id']}' missing blocks: {', '.join(need)}")
        if not t["has_h3"]:
            p.errors.append(f"line {t['line']}: topic '{t['id']}' has no <h3>")
        if t["n_q"] + t["n_sa"] < 3:
            p.warns.append(f"line {t['line']}: topic '{t['id']}' has only {t['n_q']} MCQ + {t['n_sa']} short-answer (aim for >= 3)")
        order = [b for b in t["blocks"]]
        canon = [b for b in REQUIRED_BLOCKS if b in order]
        if [b for b in order if b in canon][:len(canon)] != canon:
            p.warns.append(f"line {t['line']}: topic '{t['id']}' block order is {order}; expected key, origin, ex, trap, quiz")
    for q in p.qs:
        try:
            k = int(q["ans"])
        except (TypeError, ValueError):
            p.errors.append(f"line {q['line']}: .q needs integer data-ans")
            continue
        if not (1 <= k <= q["opts"]):
            p.errors.append(f"line {q['line']}: data-ans={k} but only {q['opts']} options")
        if q["opts"] < 3 or q["opts"] > 5:
            p.warns.append(f"line {q['line']}: .q has {q['opts']} options (use 4)")
        if not q["why"]:
            p.errors.append(f"line {q['line']}: .q needs <p class=\"why\">")
    for line, tag, v in p.ext:
        p.errors.append(f"line {line}: <{tag}> uses src/href '{v}' (no external resources)")
    if p.inline_style > 12:
        p.warns.append(f"{p.inline_style} inline style attributes; prefer the provided classes")
    return text, p


def main(argv):
    rc = 0
    for path in argv[1:]:
        text, p = lint(path)
        thai = len(re.findall(r"[฀-๿]", text))
        print(f"== {path}  ({len(text)/1024:.1f} KB, {len(p.topics)} topics, {len(p.qs)} MCQ, {thai} Thai chars)")
        for t in p.topics:
            print(f"   - {t['id']}: blocks={','.join(t['blocks'])}  mcq={t['n_q']} sa={t['n_sa']}")
        for w in p.warns:
            print("   WARN ", w)
        for e in p.errors:
            print("   ERROR", e)
        if p.errors:
            rc = 1
    if rc == 0:
        print("OK: no errors")
    return rc


if __name__ == "__main__":
    sys.exit(main(sys.argv))
