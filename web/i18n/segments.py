"""Keep Pandoc's stable anchor IDs, formulae, controls and code in translated prose."""

import re
import html

HAN = re.compile(r"[\u3400-\u9fff]")
REGION = re.compile(
    r"(<pre\b.*?</pre>|</?(?:h[1-6]|li|td|th|p|ol|ul|blockquote|div|tr|table|thead|tbody|section)\b[^>]*>)",
    re.S,
)
TOKEN = re.compile(r"<math\b.*?</math>|<code\b.*?</code>|<[^>]*>", re.S)


def chunks(content):
    parts = REGION.split(content)
    for i in range(0, len(parts), 2):
        segment = parts[i]
        if not HAN.search(TOKEN.sub("", segment)):
            continue
        bits = TOKEN.split(segment)
        tokens = TOKEN.findall(segment)
        view = []
        for j, bit in enumerate(bits):
            view.append(html.unescape(bit))
            if j < len(tokens):
                t = tokens[j]
                if t.startswith("<math"):
                    m = re.search(r"<annotation[^>]*>(.*?)</annotation>", t)
                    value = m[1] if m else "math"
                elif t.startswith("<code"):
                    value = html.unescape(re.sub(r"<[^>]+>", "", t))
                else:
                    value = re.sub(r"\s.*?>", ">", t)
                view.append("⟦" + value + "⟧")
        yield parts, i, tokens, "".join(view).strip().replace("\n", " ")


def translate(content, lines, key):
    rows = list(chunks(content))
    if not rows:
        return content
    if len(lines) != len(rows):
        raise ValueError(f"{key} has {len(lines)} lines, expected {len(rows)}")
    for n, ((parts, i, tokens, src), line) in enumerate(zip(rows, lines), 1):
        text = html.escape(line, quote=False).split("@")
        if not line.strip() or len(text) != len(tokens) + 1:
            raise ValueError(f"{key} line {n} needs {len(tokens)} tokens: {line}")
        parts[i] = "".join(a + b for a, b in zip(text, tokens + [""]))
    return "".join(parts)


if __name__ == "__main__":
    import sys
    import json
    from pathlib import Path

    html_text = (Path(__file__).resolve().parents[2] / "index.html").read_text(encoding="utf-8")
    book = json.loads(html_text.split('id="content">', 1)[1].split("</script>", 1)[0])["book"]
    for slug in sys.argv[1:]:
        for n, (_, _, _, src) in enumerate(chunks(book[slug]), 1):
            print(n, src)
