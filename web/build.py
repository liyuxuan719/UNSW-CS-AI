"""Build index.html and the offline pack from the repository. Python 3.10+, Pandoc 3."""

import argparse
import base64
import hashlib
import html
import json
import os
from pathlib import Path
import re
from subprocess import run
import zipfile
from judge import judge_data
from i18n.localise import bundle
from pwa import finish_pwa

WEB = Path(__file__).resolve().parent
ROOT = WEB.parent
os.chdir(ROOT)
draft = argparse.ArgumentParser()
draft.add_argument("--draft", action="store_true", help="local preview without unfinished extras")
preview = draft.parse_args().draft
SITE = "https://github.com/liyuxuan719/UNSW-CS-AI"
pages = {f"chapter-{i:02d}/README.md": f"chapter{i}" for i in range(1, 37)}
pages.update(
    {
        f"guide/{key}.md": slug
        for key, slug in [
            ("courses", "courses"),
            ("plan", "plan"),
            ("resources", "resources"),
            ("syllabus", "syllabus"),
            ("glossary", "glossary"),
            ("math-quiz", "quiz"),
            ("final-exam", "exam"),
        ]
    }
)
pages["practice/README.md"] = "check"
extras = [
    p.as_posix()
    for p in sorted(Path(".").glob("chapter-*/*"))
    if p.suffix in (".c", ".js", ".ts", ".java", ".py", ".csv", ".txt")
]
extras += ["check.py", "check_ai.py", "practice/check_c.py"]
files = {p: f"file{i}" for i, p in enumerate(extras)}
links = {
    **pages,
    **files,
    "README.md": "start",
    "downloads/queue-lab.html": "queueLab",
    "downloads/math-lab.html": "mathLab",
}
attach = [
    "downloads/" + s
    for s in ("UNSW-AI.xlsx", "C-week08-quiz.pdf", "Math-week09-12.pdf", "Final-week20.pdf")
]


def read(path):
    return Path(path).read_text(encoding="utf-8")


def render(page, slug):
    def resolve(m):
        ref = m[1]
        if ref.startswith(("https:", "#")):
            return m[0]
        path = os.path.normpath(os.path.join(os.path.dirname(page), ref))
        if path in links:
            return "](#" + links[path] + ")"
        if path in attach:
            return "](#dl" + str(attach.index(path)) + ")"
        if Path(path).is_file():
            return "](" + SITE + "/blob/main/" + path + ")"
        raise ValueError((page, path))

    if preview and not Path(page).exists():
        return "<h1>Preview</h1>"
    t = re.sub(r"\]\(([^)]+)\)", resolve, read(page))
    for label in ("模型评估实验", "打印队列交互实验", "交互数学实验"):
        t = t.replace("下载[" + label + " HTML]", "[打开" + label + "]")
    t = t.replace("](#queueLab)，用浏览器打开。", "](#queueLab)。")
    t = t.replace(
        "下载后用浏览器打开，选择本章编号，先预测再拖动滑块。单页离线手册已内置同一实验。",
        "选择本章编号，先预测再拖动滑块。",
    )
    if slug == "check":
        t = t.replace(
            " · [下载 check_c.py](https://raw.githubusercontent.com/liyuxuan719/UNSW-CS-AI/main/practice/check_c.py)",
            "",
        )
        t = t.replace(
            f"单击 [check_c.py](#{files['practice/check_c.py']})，选择 **Download raw file**。",
            "单击本页上方的 **下载 check_c.py**。",
        )
    math = slug in ("quiz", "exam") or (slug.startswith("chapter") and int(slug[7:]) >= 13)
    fmt = "gfm-raw_html" + ("+tex_math_dollars" if math else "")
    content = run(
        ["pandoc", "-f", fmt, "-t", "html5", "--mathml", "--no-highlight", "--wrap=none"],
        input=t,
        text=True,
        stdout=-1,
        check=True,
    ).stdout
    content = re.sub(
        r'<math ([^>]*display="block"[^>]*)>(.*?)</math>',
        r'<div class="formula"><math \1>\2</math></div>',
        content,
        flags=re.S,
    )
    content = content.replace('<p><div class="formula">', '<div class="formula">').replace(
        "</math></div></p>", "</math></div>"
    )
    content = re.sub(
        r'<math ([^>]*display="inline"[^>]*)>(.*?)</math>',
        lambda m: (
            '<span class="inline-formula">' + m[0] + "</span>"
            if len(re.sub("<[^>]+>", "", m[2])) > 23
            else m[0]
        ),
        content,
        flags=re.S,
    )
    content = re.sub(' id="([^"]+)"', lambda m: f' id="{slug}-{m[1]}"', content)
    content = re.sub(
        'href="#([^"]+)"',
        lambda m: (
            m[0]
            if m[1] in links.values() or re.fullmatch(r"dl\d+", m[1])
            else f'href="#{slug}-{m[1]}"'
        ),
        content,
    )
    return content.replace("　·　", " · ")


def data_file(name):
    path = WEB / (name + ".json")
    if preview and not path.is_file():
        return []
    return json.loads(read(path))


def pack():
    with zipfile.ZipFile(
        "downloads/UNSW-AI-pack.zip", "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9
    ) as z:

        def add(src, dest=None, text=None):
            item = zipfile.ZipInfo(dest or src)
            item.external_attr = 0o100644 << 16
            z.writestr(
                item,
                Path(src).read_bytes() if text is None else text.encode("utf-8"),
                compress_type=zipfile.ZIP_DEFLATED,
                compresslevel=9,
            )

        for path in list(pages) + ["README.md"]:
            t = read(path).replace("](downloads/", "](").replace("](../downloads/", "](../")
            t = (
                t.replace("[离线资料包 ZIP](UNSW-AI-pack.zip)　·　", "")
                .replace("解压下方 ZIP，在含有", "在含有")
                .replace("解压完整资料包，在根目录", "在解压后的根目录")
                .replace("https://liyuxuan719.github.io/UNSW-CS-AI/", "index.html")
                .replace(
                    "单击 [check_c.py](check_c.py)，选择 **Download raw file**。",
                    "找到同目录的 [check_c.py](check_c.py)。",
                )
                .replace(
                    "在 GitHub 打开文件后选择 **Download raw file**。下载 ZIP 后先解压，用新版浏览器打开",
                    "用新版浏览器打开",
                )
            )
            add(path, text=t)
        for path in extras + ["index.html"]:
            add(path)
        for path in attach + [
            "downloads/math-lab.html",
            "downloads/queue-lab.html",
            "downloads/UNSW-guide.html",
        ]:
            add(path, Path(path).name)


def playground():
    """Pin every browser executable and binary asset without inlining the toolchains."""
    root = Path("playground")
    engines = {}
    for lang in ("c", "py", "editor"):
        directory = root / lang
        paths = (
            ["editor.js"]
            if lang == "editor"
            else ["worker.js"] + json.loads(read(directory / "assets.json"))
        )
        engines[lang] = []
        for name in paths:
            assert Path(name).name == name
            raw = (directory / name).read_bytes()
            engines[lang].append(
                dict(
                    name=name,
                    size=len(raw),
                    hash=base64.b64encode(hashlib.sha256(raw).digest()).decode("ascii"),
                )
            )
    demos = json.loads(read(root / "examples.json"))
    assert [e["path"] for e in demos] == [
        path for path in files if path.startswith("chapter-") and path.endswith((".c", ".py"))
    ]
    for example in demos:
        example["source"] = files[example["path"]]
        example["chapter"] = int(example["path"][8:10])
    return dict(engines=engines, demos=demos, queue=read("chapter-36/queue.csv"))


def bank():
    questions = []
    for part, lo in (("c", 1), ("math", 13), ("advanced", 25)):
        items = json.loads(read(WEB / "bank" / (part + ".json")))
        assert len(items) == 100, part
        for q in items:
            assert lo <= q["ch"] < lo + 12 and q["level"] in (1, 2, 3)
            assert len(q["options"]) == len(set(q["options"])) == 3 and q["answer"] in range(3)
            assert all(
                isinstance(x, str) and x.strip()
                for x in [q["q"], q["why"], q["hint"], *q["options"]]
            )
        questions.extend(items)
    assert len(set(q["q"].strip() for q in questions)) == 300
    for n in range(1, 37):
        group = [q for q in questions if q["ch"] == n]
        assert len(group) >= 8 and all(
            sum(q["level"] == level for q in group) >= 2 for level in range(1, 4)
        ), n
    return sorted(questions, key=lambda q: q["ch"])


def build():
    book = {slug: render(path, slug) for path, slug in pages.items()}
    for path, slug in files.items():
        if preview and not Path(path).exists():
            continue
        back = pages.get(os.path.dirname(path) + "/README.md", "start")
        book[slug] = (
            f"<h1>{path}</h1><pre>"
            + html.escape(read(path))
            + f'</pre><a href="#{back}">← 返回讲义</a>'
        )
    chapters = re.findall(
        r"^\| (\d\d) \| \[([^\]]+)\]\([^)]+\) \| (.+?) \|", read("guide/syllabus.md"), re.M
    )
    chapters.append(("36", "打印队列预测项目", "从原始数据到模型评估与汇报"))
    assert [int(row[0]) for row in chapters] == list(range(1, 37))
    labs = {k: read(p) for p, k in links.items() if k.endswith("Lab")}
    downloads = [[Path(p).name, base64.b64encode(Path(p).read_bytes()).decode()] for p in attach]
    data = {key: data_file(key) for key in ("errors", "placement", "quiz")}
    data.update(bank=bank(), judge=judge_data())
    data.update(book=book, chapters=chapters, labs=labs, downloads=downloads, **playground())
    if not preview:
        ids = set(links.values()) | {f"dl{n}" for n in range(len(attach))}
        content = "".join(book.values())
        ids.update(re.findall(r' id="([^"]+)"', content))
        missing = set(re.findall('href="#([^"]+)"', content)) - ids
        assert not missing, missing
        assert [q["ch"] for q in data["quiz"]] == list(range(1, 37))
        assert len(data["placement"]) == 12 and len(data["errors"]) >= 12
        for q in data["placement"] + data["quiz"]:
            assert q["answer"] in range(3) and len(set(q["options"])) == 3
        assert all(len(q["hints"]) == 2 for q in data["quiz"])
        print(len(ids), "anchors,", content.count("<math "), "expressions")
    illustration = read(WEB / "desk.svg") if not preview or (WEB / "desk.svg").exists() else ""
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    out = (
        read(WEB / "template.html")
        .replace(
            "/*STYLE*/",
            "\n".join(
                read(WEB / (part + ".css"))
                for part in ["style", "play", "study", "animations", "judge", "pwa", "language"]
            ),
        )
        .replace("<!--ART-->", illustration)
        .replace("/*APP*/", read(WEB / "language.js"))
        .replace(
            "<!--LOCALES-->",
            bundle(
                data,
                {
                    k: read(WEB / (k + ".js"))
                    for k in ["runner", "play", "study", "animations", "judge", "pwa", "app"]
                },
                draft=preview,
            ),
        )
        .replace("<!--DATA-->", payload)
    )
    Path("index.html").write_text(out, encoding="utf-8")
    finish_pwa()
    if not preview:
        pack()


if __name__ == "__main__":
    build()
