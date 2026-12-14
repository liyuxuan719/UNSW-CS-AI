"""Run real browser compilation and execution. No public server or login needed."""

import argparse
import contextlib
import http.server
import json
from pathlib import Path
import shutil
import threading
import time

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = json.loads((ROOT / "playground/examples.json").read_text())
LOADED = []


class Server(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)


@contextlib.contextmanager
def local_site():
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), Server) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield "http://127.0.0.1:" + str(server.server_port) + "/"
        finally:
            server.shutdown()


def run_tests(page, url, all_examples):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda req: LOADED.append((req.method, req.url)))
    page.set_default_timeout(20000)
    loc = page.locator
    page.goto(url + "#chapter2")
    loc(".chapterActions .openCode").click()
    loc(".cm-editor").wait_for()
    assert not any("/playground/c/" in path or "/playground/py/" in path for _, path in LOADED)

    def choose(slug):
        page.evaluate("s=>location.hash='play-'+s", slug)
        expect(loc("#demo")).to_have_value(slug, timeout=10000)
        loc(".cm-editor").wait_for()

    def run(shortcut=False):
        if shortcut:
            loc(".cm-content").press("Control+Enter")
        else:
            loc("#compile").click()
        loc("#halt").wait_for(state="hidden", timeout=185000)
        return loc("#runState").inner_text(), loc("#terminalText").text_content()

    def edit(value):
        loc(".cm-content").click()
        page.keyboard.press("Control+a")
        page.keyboard.insert_text(value)

    def example(e):
        number = str(int(e["path"][8:10]))
        choose(number)
        start = time.monotonic()
        status, text = run()
        print(e["path"], status, "%.1fs" % (time.monotonic() - start), flush=True)
        assert "运行成功" in status or "运行结束" in status, (status, text[:500])
        actual = loc("#terminalText .stdout").all_text_contents()
        if number == "16":
            # Last decimal places in numerical differentiation are implementation-sensitive.
            assert len(text.splitlines()) == len(e["stdout"].splitlines())
        else:
            assert "".join(actual) == e["stdout"], (number, text[:420], e["stdout"][:420])

    for e in EXAMPLES:
        if all_examples or e["path"].startswith("chapter-02/"):
            example(e)

    if all_examples:
        assert not errors, errors
        return

    choose("newc")
    edit('#include <stdio.h>\nint main(void){puts("Test")\nreturn 0;}')
    status, text = run(True)
    assert "编译失败" in status and "main.c:2:" in text, (status, text[:420])
    loc("#diagnostic button").click()
    expect(loc(".cm-editor.cm-focused")).to_be_visible()
    edit('#include <stdio.h>\nint main(void){int n;scanf("%d",&n);printf("%d\\n",n*6);return 0;}')
    loc("#stdIn").fill("9")
    page.reload()
    loc(".cm-editor").wait_for()
    expect(loc("#stdIn")).to_have_value("9")
    status, text = run()
    assert text == "54\n", (status, text)
    with page.expect_download() as d:
        loc("#exportCode").click()
    assert d.value.suggested_filename == "main.c"
    assert "n*6" in d.value.path().read_text()
    print("C input, error line, draft and download passed", flush=True)

    loc("[data-lang=py]").click()
    expect(loc("#demo")).to_have_value("py")
    loc("#stdIn").fill("2")
    status, text = run()
    assert text == "120 minutes\n", (status, text)
    choose("newpy")
    edit('print("在浏览器里运行")\nprint(1/0)')
    status, text = run()
    assert "ZeroDivisionError" in text and "在浏览器里运行" in text, (status, text)
    expect(loc("#diagnostic button")).to_contain_text("第 2 行")
    edit('print("<b>纯文本</b>")')
    status, text = run()
    assert text == "<b>纯文本</b>\n" and loc("#terminalText b").count() == 0
    print("Python error, Unicode and plain output passed", flush=True)
    edit("while True:\n    pass")
    loc("#compile").click()
    loc("#halt").click()
    expect(loc("#runState")).to_have_text("已停止")
    status, text = run()
    assert "已超时" in status, (status, text)
    page.on("dialog", lambda d: d.accept())
    loc("#resetCode").click()
    expect(loc(".cm-content")).to_have_text("")
    print("Stop, deadline and reset passed", flush=True)
    choose("36")
    loc("#cmdArgs").fill("--final")
    status, text = run()
    assert "test selected MAE=3.781" in text, (status, text)
    print("NumPy, bundled queue.csv and argv passed", flush=True)
    for width in [320, 390, 765, 940, 1340]:
        page.set_viewport_size({"width": width, "height": 810})
        page.wait_for_timeout(150)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
    assert not errors, errors
    for method, path in LOADED:
        assert method == "GET" and path.startswith((url, "blob:", "data:", "about:")), (
            method,
            path,
        )
    print("Responsive layout and network checks passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--all-examples", action="store_true")
    options = parser.parse_args()
    with local_site() as host, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"), headless=True)
        try:
            run_tests(browser.new_page(), host, options.all_examples)
        finally:
            browser.close()
