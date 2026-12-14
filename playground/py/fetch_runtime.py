"""Reproduce the Pyodide runtime assets. Requires Python 3.10+, build time only."""

import gzip
import hashlib
import io
import json
import tarfile
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
VERSION = "0.28.3"
NPM = "https://registry.npmjs.org/pyodide/-/pyodide-" + VERSION + ".tgz"
CDN = "https://cdn.jsdelivr.net/pyodide/v" + VERSION + "/full/"


def download(url, sha256):
    with urlopen(url, timeout=90) as stream:
        content = stream.read()
    if hashlib.sha256(content).hexdigest() != sha256:
        raise ValueError(f"Unexpected sha256: {url}")
    return content


def main():
    archive = download(NPM, "bc3accb122c2c5d840b26ce56b100a21ab94aea4fe387a5b5c072ec6a88b7a62")
    bundle = {}
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as tar:
        def get(name):
            return tar.extractfile("package/" + name).read()

        for name in ("pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm"):
            bundle[name + ".bin"] = gzip.compress(get(name), compresslevel=9, mtime=0)
        bundle["python_stdlib.zip"] = get("python_stdlib.zip")
        lock = json.loads(get("pyodide-lock.json"))

    numpy = lock["packages"]["numpy"]
    assert numpy["version"] == "2.2.5" and not numpy["depends"]
    lock["packages"] = {"numpy": numpy}
    bundle["numpy-lock.json"] = (json.dumps(lock, indent=2) + "\n").encode()
    wheel = download(CDN + numpy["file_name"], numpy["sha256"])
    bundle["numpy.whl"] = wheel
    for name, content in bundle.items():
        (HERE / name).write_bytes(content)
        print(name, len(content), hashlib.sha256(content).hexdigest())
    (HERE / "assets.json").write_text(json.dumps(list(bundle), indent=2) + "\n", encoding="utf-8")

    # Keep license notices with the executable distribution on GitHub Pages.
    licenses = [
        ("Pyodide " + VERSION, "pyodide/pyodide/" + VERSION + "/LICENSE",
         "1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5"),
        ("CPython 3.13.2", "python/cpython/v3.13.2/LICENSE",
         "78b12c3a81360b357002334f0e70ea0e92eebf7a9b358805c03c48484945f3bb"),
        ("Emscripten 4.0.9", "emscripten-core/emscripten/4.0.9/LICENSE",
         "620a78084fc7ca97c0b5dea9abf891f3ffcadfdbf305276f099c9c4e12fc1d86"),
    ]
    notices = [
        "Unmodified third-party runtime files, compressed or renamed for distribution.\n"
        "Source code for Pyodide (MPL 2.0): https://github.com/pyodide/pyodide/tree/0.28.3\n"
        "Source code for CPython: https://github.com/python/cpython/tree/v3.13.2\n"
        "Source code for Emscripten: https://github.com/emscripten-core/emscripten/tree/4.0.9\n"
        "Source code for NumPy: https://github.com/numpy/numpy/tree/v2.2.5\n"
        "Pyodide NumPy build: https://github.com/pyodide/pyodide/tree/0.28.3/packages/numpy"
    ]
    for name, path, sha256 in licenses:
        text = download("https://raw.githubusercontent.com/" + path, sha256).decode()
        notices.append(name + "\n\n" + text)
    with ZipFile(io.BytesIO(wheel)) as z:
        for name in sorted(z.namelist()):
            if "license" in name.lower():
                notices.append("NumPy 2.2.5 • " + name + "\n\n" + z.read(name).decode())
    text = "\n\n".join(notices).strip()
    (HERE / "THIRD_PARTY.txt").write_text(
        "\n".join(line.rstrip() for line in text.splitlines()) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
