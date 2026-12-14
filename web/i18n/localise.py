"""Compile three offline editions of the site, with shared code listings and maths."""

import json
import re
from pathlib import Path
from functools import lru_cache

from opencc import OpenCC
from .segments import HAN, translate

ROOT = Path(__file__).resolve().parent
LANGUAGES = ("zh-Hans", "zh-Hant", "en")
LEXEME = re.compile(r"""[^\n$`'"<>{}]+""")
BLOCKS = re.compile(r"<math\b.*?</math>|<pre\b.*?</pre>", re.S)
DATA_KEYS = ("errors", "placement", "quiz", "bank", "judge", "chapters", "demos")
HAN_RUN = re.compile(r"[\u3400-\u9fff]+")
CODES = re.compile(r"<code\b.*?</code>|<math\b.*?</math>", re.S)
TW = OpenCC("s2twp")


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def json_asset(name):
    return json.loads(read(name + ".json"))


UI = json_asset("ui")
DIAGRAMS = json_asset("diagrams")


def payload(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


@lru_cache(maxsize=65536)
def traditional_text(text):
    # Byte-level examples use the exact character, e.g. 学 = E5 AD A6 in UTF-8.
    if text in ("学", "猫"):
        return text
    return (
        TW.convert(text)
        .replace("計劃", "計畫")
        .replace("電腦科學", "計算機科學")
        .replace("原始程式碼碼", "原始程式碼")
        .replace("示例", "範例")
        .replace("程式設計設計", "程式設計")
        .replace("線上程式設計", "線上編程")
        .replace("程式設計練習", "程式練習")
    )


def traditional(src, maths=False):
    def convert(m):
        word = traditional_text(m[0])
        return word.replace("函式", "函數") if maths else word

    # Only prose is passed through the converter. IDs and source files stay byte-identical.
    return HAN_RUN.sub(convert, src)


def traditional_value(value, maths=False):
    if isinstance(value, list) or isinstance(value, tuple):
        return [traditional_value(v, maths) for v in value]
    if isinstance(value, dict):
        maths = maths or 13 <= value.get("ch", 0) <= 25
        return {
            k: (
                v
                if k in ("stdout", "stdin", "cases", "driver", "args", "path", "example")
                else traditional_value(v, maths)
            )
            for k, v in value.items()
        }
    if isinstance(value, str):
        return traditional(value, maths)
    return value


def labels(name, source, lang):
    """Translate the checked-in interface strings at build time, never user text."""
    if lang == "zh-Hans":
        return source
    if lang == "zh-Hant":
        result = traditional(source, name == "mathLab").replace('lang="zh-CN"', 'lang="zh-Hant"')
        if name == "app":
            result = result.replace("· PDF'", "· PDF（簡體中文）'").replace(
                "· Excel'", "· Excel（簡體中文）'"
            )
        return result

    def tr(m):
        word = m[0].strip()
        if not HAN.search(word):
            return m[0]
        if word not in UI[name]:
            raise ValueError(f"Untranslated interface in {name}: {word}")
        return m[0].replace(word, UI[name][word])

    result = LEXEME.sub(tr, source).replace('lang="zh-CN"', 'lang="en"')
    if name == "animations":
        result = (
            result.replace("。", ". ")
            .replace("，", ", ")
            .replace("Chapter ${index + 1}", "Step ${index + 1}")
        )
        result = result.replace(
            "Set ${right} by copying its successor address to",
            "Copy the successor of ${right} into",
        )
    if name == "pwa":
        result = result.replace("（", " (").replace("）", ")")
    if name == "judge":
        result = result.replace("currentCase + ' tests'", "currentCase + ' · '")
        result = result.replace("Test ${n} ", "Chapter ${n} ").replace(
            "Test ${chapter} ", "Chapter ${chapter} "
        )
    if name == "app":
        result = result.replace("Chapter ${a}–${b}", "Ch. ${a}–${b}")
    return result


def diagram(s, lang):
    if lang == "zh-Hant":
        return HAN_RUN.sub(
            lambda m: (
                m[0]
                if m[0] in ("学", "学习", "学习人工智能", "猫", "中英文")
                else traditional(m[0])
            ),
            s,
        )

    def part(m):
        x = m[0]
        return DIAGRAMS.get(x, x)

    return HAN_RUN.sub(part, s.replace("main 中", "main   "))


def textbook(slug, html, lang, draft):
    if slug.startswith("file"):
        return html.replace("← 返回讲义", "← Back to lesson" if lang == "en" else "← 返回講義")
    if lang == "en":
        path = ROOT / "book" / f"{slug}.txt"
        if draft and (not path.exists() or not path.stat().st_size):
            return html
        lines = path.read_text(encoding="utf-8").strip().splitlines()
        try:
            value = translate(html, lines, slug)
        except ValueError:
            if draft:
                return html
            raise
        value = CODES.sub(lambda m: diagram(m[0], lang), value)
    else:
        maths = slug in ("quiz",) or (slug.startswith("chapter") and 13 <= int(slug[7:]) <= 25)
        # Protect markup (especially the original Unicode anchor identifiers).
        value = re.sub(
            r"<pre\b.*?</pre>|<code\b.*?</code>|<math\b.*?</math>|<[^>]*>|[^<]+",
            lambda m: (
                diagram(m[0], lang)
                if m[0].startswith(("<pre", "<code", "<math"))
                else m[0] if m[0].startswith("<") else traditional(m[0], maths)
            ),
            html,
            flags=re.S,
        )
    original = re.findall(r'(?:href|id)="[^"]+"', html)
    assert original == re.findall(r'(?:href|id)="[^"]+"', value), slug
    assert value.count("<math ") == html.count("<math "), slug
    # A literal control character is escaped by JSON and stays outside the HTML.
    same = {m[0]: "\x01" + str(i) + "\x01" for i, m in enumerate(BLOCKS.finditer(html))}
    return BLOCKS.sub(lambda m: same.get(m[0], m[0]), value)


def english_data(data, draft):
    def asset(name, default):
        try:
            return json_asset(name)
        except (FileNotFoundError, json.JSONDecodeError):
            if draft:
                return default
            raise

    out = {}
    for name in ("quiz", "placement", "errors"):
        out[name] = asset(name, data[name])
        assert len(out[name]) == len(data[name])
        for old, new in zip(data[name], out[name]):
            assert new["ch"] == old["ch"]
            if name != "errors":
                assert new["answer"] == old["answer"] and len(set(new["options"])) == 3
    out["chapters"] = [
        [f"{n:02}", *x.split("|")] for n, x in enumerate(read("chapters.txt").splitlines(), 1)
    ]
    assert len(out["chapters"]) == 36 and all(len(c) == 3 for c in out["chapters"])
    demos = asset("demos", data["demos"])
    out["demos"] = [
        dict(v, title=d["title"], tip=d["tip"]) for v, d in zip(data["demos"], demos, strict=True)
    ]
    out["bank"] = []
    for idx, name in enumerate(("c", "math", "advanced")):
        orig = data["bank"][idx * 100 : idx * 100 + 100]
        replacement = asset(name, None)
        if draft and (not replacement or len(replacement) != 100):
            out["bank"].extend(orig)
            continue
        for base, fields in zip(orig, replacement, strict=True):
            question, a, b, c, hint, why = fields
            assert len({a, b, c}) == 3 and all(isinstance(x, str) and x.strip() for x in fields)
            out["bank"].append(dict(base, q=question, options=[a, b, c], hint=hint, why=why))
    out["judge"] = {}
    exercises = asset("judge", data["judge"])
    for k, v in data["judge"].items():
        e = exercises.get(k, v) if draft else exercises[k]
        if v["driver"]:
            assert v["contract"] == e["contract"], k
        out["judge"][k] = {
            **v,
            **{field: e[field] for field in ["name", "text", "contract", "hint", "io"]},
        }
    return out


def bundle(data, scripts, draft=False):
    """Share immutable resources and embed all locales for the PWA and HTML file."""
    pieces = []
    for lang in LANGUAGES:
        if lang != "zh-Hans":
            if lang == "zh-Hant":
                out = {k: traditional_value(data[k]) for k in DATA_KEYS}
                for n in range(12, 25):
                    out["chapters"][n] = traditional_value(data["chapters"][n], True)
            else:
                out = english_data(data, draft)
            out["book"] = {
                slug: textbook(slug, src, lang, draft) for slug, src in data["book"].items()
            }
            out["labs"] = {k: labels(k, s, lang) for k, s in data["labs"].items()}
            out["workerMessages"] = {
                k: (v if lang == "en" else traditional(k)) for k, v in UI["worker"].items()
            }
            pieces.append(
                f'<script type="application/json" id="data-{lang}">{payload(out)}</script>'
            )
        code = "\n".join(labels(name, source, lang) for name, source in scripts.items())
        assert "</script" not in code.lower()
        pieces.append(f'<script type="text/plain" id="app-{lang}">{code}</script>')
    return "\n".join(pieces)
