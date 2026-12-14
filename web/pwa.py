"""Tie the offline edition to this build without adding a runtime dependency."""

import base64
import hashlib
import json
from pathlib import Path
from urllib.parse import quote_plus

ROOT = Path(__file__).resolve().parents[1]


def finish_pwa():
    # Keep source and generated inventory together in the root worker so the
    # registration covers the Pages project, including direct index.html links.
    worker = ROOT / "sw.js"
    source = worker.read_text(encoding="utf-8")
    start, end = "// build:start\n", "// build:end\n"
    before = source.split(start)[0] + start
    after = end + source.split(end, 1)[1]
    html = (ROOT / "index.html").read_bytes()
    data = json.loads(html.split(b'id="content">', 1)[1].split(b"</script>", 1)[0])
    tools = [
        f"playground/{lang}/{spec['name']}?v={quote_plus(spec['hash'][:16])}"
        for lang, specs in data["engines"].items()
        for spec in specs
    ]
    core = [
        "index.html",
        "manifest.webmanifest",
        "manifest.zh-Hant.webmanifest",
        "manifest.en.webmanifest",
    ]
    core.extend("icons/" + icon.name for icon in sorted((ROOT / "icons").glob("*.png")))
    digest = hashlib.sha256((before + after).encode())
    integrity = {}
    for path in core:
        raw = html if path == "index.html" else (ROOT / path).read_bytes()
        checksum = base64.b64encode(hashlib.sha256(raw).digest()).decode()
        digest.update((path + checksum).encode())
        integrity[path] = "sha256-" + checksum
    bundle = {"id": digest.hexdigest()[:20], "core": integrity, "tools": tools}
    code = "const BUILD = " + json.dumps(bundle, indent=2) + ";\n"
    worker.write_text(before + code + after, encoding="utf-8")
