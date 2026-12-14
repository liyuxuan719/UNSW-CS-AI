"""Run a purely local Chromium smoke check against the generated study index.html."""

from pathlib import Path
import json, sys, time, shutil
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
TARGET = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "index.html"
WIDTHS = [int(n) for n in sys.argv[2:]] or [390, 1280]
CHECKER = (ROOT / "practice/check_c.py").read_bytes()
START = time.monotonic()


def say(*args):
    print(f"{time.monotonic()-START:5.1f}s", *args, flush=True)


JUMP = """async slug => {
   if (location.hash !== '#'+slug) {
      await new Promise(resolve=>{
        addEventListener('hashchange',resolve,{once:true});
        location.hash=slug;
      });
   }
   await new Promise(requestAnimationFrame);
}"""
LAYOUT = """()=>{
  const w = document.documentElement.clientWidth;
  const sw = document.documentElement.scrollWidth;
  const child = document.querySelector('main');
  const result={hash:decodeURIComponent(location.hash), width:w, scroll:sw};
  if (sw>w+1 || child.getBoundingClientRect().right>w+1) {
      result.outside=[...document.querySelectorAll('main *,header *,footer *')].filter(el=>
          el.getBoundingClientRect().right>w+1 && el.getBoundingClientRect().width>0 &&
          !el.closest('math,pre,table,.formula,.inline-formula')
      ).slice(0,6).map(el=>[el.tagName,el.className,Math.round(el.getBoundingClientRect().right),el.innerText?.slice(0,45)]);
  }
  return result;
}"""


def smoke(browser, w):
    ctx = browser.new_context(
        viewport={"width": w, "height": 844 if w < 700 else 970},
        color_scheme="light",
        reduced_motion="reduce",
        accept_downloads=True,
    )
    page = ctx.new_page()
    page.set_default_timeout(4500)
    errors = []
    outside = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("https://**/*", lambda route: route.abort())
    page.route("http://**/*", lambda route: route.abort())
    L = page.locator

    def check():
        result = page.evaluate(LAYOUT)
        if "outside" in result and result not in outside:
            outside.append(result)
        assert not errors, (w, page.url, errors)

    def go(slug):
        page.evaluate(JUMP, slug)
        check()
        assert page.url.endswith("#" + slug), page.url
        assert L("#main").inner_text().strip(), (w, slug, "empty")

    def rebuild():
        page.reload(wait_until="load")
        check()

    try:
        address = "http://localhost:3994/UNSW-CS-AI/index.html"
        page.route(
            address,
            lambda route: route.fulfill(
                status=200, content_type="text/html;charset=utf-8", body=TARGET.read_bytes()
            ),
        )
        page.goto(address, wait_until="load")
        check()
        data = page.evaluate(
            """()=>{let d=JSON.parse(document.getElementById('content').textContent);
            return {quiz:d.quiz,placement:d.placement,errors:d.errors,pages:Object.keys(d.book)};}"""
        )
        assert (
            [x["ch"] for x in data["quiz"]] == list(range(1, 37))
            and len(data["errors"]) == 15
            and len(data["placement"]) == 12
        )
        expect(L("#main .hero")).to_be_visible()
        L('#main .hero a[href="#chapter1"]').click()
        expect(L('#main .prose h1[id^="chapter1-"]')).to_be_visible()
        check()
        L("#main .contents summary").click()
        first = L("#main .contents a").first
        expected = first.get_attribute("href")[1:]
        first.click()
        page.wait_for_function("id=>decodeURIComponent(location.hash)==='#'+id", arg=expected)
        expect(L("#main .prose h2").first).to_be_in_viewport()
        go("chapter1")
        toggle = L('.chapterActions [data-complete="1"]')
        toggle.click()
        expect(toggle).to_have_attribute("aria-pressed", "true")
        rebuild()
        expect(toggle).to_have_attribute("aria-pressed", "true")
        go("plan")
        boxes = L(".prose input[type=checkbox]")
        assert boxes.count() == 140, boxes.count()
        boxes.first.check()
        expect(L("#planStatus")).to_contain_text("1 / 140")
        rebuild()
        expect(boxes.first).to_be_checked()
        expect(boxes.nth(1)).not_to_be_checked()
        expect(L("#planStatus")).to_contain_text("1 / 140")
        say(w, "chapter and subheading links, persistent completion and plan passed")
        go("practice")
        expect(L('main a[href^="#task"]')).to_have_count(36)
        L('main a[href="#task1"]').click()
        expect(L(".question .hint")).to_have_count(2)
        for item in L(".question .hint").all():
            item.locator("summary").click()
            expect(item.locator("p")).to_be_visible()
        correct = data["quiz"][0]["answer"]
        L(f'.question [data-answer="{(correct+1)%3}"]').click()
        expect(L(".feedback:not(.right)")).to_be_visible()
        expect(L(".question .option:disabled")).to_have_count(3)
        go("progress")
        expect(L("#main .metrics")).to_contain_text("1 / 140")
        L('#main a[href="#task1"]').click()
        expect(L(".feedback:not(.right)")).to_be_visible()
        L('[data-retry="1"]').click()
        expect(L(".feedback")).to_have_count(0)
        L(f'[data-answer="{correct}"]').click()
        expect(L(".feedback.right")).to_be_visible()
        rebuild()
        expect(L(".feedback.right")).to_be_visible()
        go("progress")
        expect(L('main a[href="#task1"]')).to_have_count(0)
        expect(L("main .metrics")).to_contain_text("1 / 36")
        with page.expect_download() as dl:
            L("main [data-export]").click()
        result = dl.value.path().read_bytes()
        restored = json.loads(result)
        assert restored["answers"] == {"1": correct} and restored["done"] == [1]
        assert len(restored["ticks"]) == 1
        page.on("dialog", lambda d: d.accept())
        L("main [data-reset]").click()
        expect(L("main .metrics")).to_contain_text("0 / 140")
        L("#importer").set_input_files(
            dict(name="saved.json", mimeType="application/json", buffer=result)
        )
        expect(L("main .metrics")).to_contain_text("1 / 140")
        go("check")
        with page.expect_download() as dl:
            L("main [data-source]").first.click()
        assert dl.value.suggested_filename == "check_c.py", dl.value.suggested_filename
        assert dl.value.path().read_bytes() == CHECKER, "Downloaded check_c.py mismatch"
        say(w, "wrong answer, retry, persistence, import/export and code download passed")
        go("placement")
        for i, q in enumerate(data["placement"]):
            expect(L("main .question h1")).to_have_text(q["q"])
            selected = -1 if i % 4 == 0 else q["answer"]
            L(f'main [data-answer="{selected}"]').click()
            if i == 11 and L(".mistakes").count():
                break
            expect(L(".feedback")).to_be_visible()
            check()
            L("main [data-next]").click()
        expect(L(".mistakes .hint")).to_have_count(12)
        assert L("main .quick .line").count() == 3
        for i, line in enumerate(L("main .quick .line").all()):
            assert "3 / 4" in line.inner_text()
            assert line.get_attribute("href") == "#chapter" + str(data["placement"][i * 4]["ch"])
        check()
        say(w, "12 placement choices & 3 recommendations passed")
        page.locator("#theme").click()
        rebuild()
        expect(L("html")).to_have_attribute("data-theme", "dark")
        L("#theme").click()
        # Exercise the side menu and search in a page-scoped browser context.
        if L("#menu").is_visible():
            L("#menu").click()
        L('#side a[href="#catalog"]').click()
        expect(L('#main a[href^="#chapter"]')).to_have_count(36)
        check()
        L("#searchOpen").click()
        L("#search").fill("malloc")
        expect(L("#results a").first).to_be_visible()
        check()
        L("#results a").first.click()
        expect(L("#searchBox")).not_to_be_visible()
        check()
        say(w, "dark theme, sidebar, search passed")
        for slug in ["start", "catalog", "progress", "practice", "errors"]:
            go(slug)
        expect(L("#bugList details")).to_have_count(15)
        L("#filter").fill("command not found")
        expect(L("#err0")).to_be_visible()
        L("#err0 summary").click()
        expect(L("#err0 pre")).to_be_visible()
        check()
        L("#filter").fill("no_such_diagnostic_text")
        expect(L("#noBugs")).to_be_visible()
        go("downloads")
        for num, filename in enumerate(
            ["UNSW-AI.xlsx", "C-week08-quiz.pdf", "Math-week09-12.pdf", "Final-week20.pdf"]
        ):
            with page.expect_download() as dl:
                L(f'main a[href="#dl{num}"]').click()
            assert dl.value.suggested_filename == filename, dl.value.suggested_filename
            assert (
                dl.value.path().read_bytes() == (ROOT / "downloads" / filename).read_bytes()
            ), filename
        go("labs")
        go("queueLab")
        lab = page.frame_locator("#lab")
        expect(lab.locator("#qTitle")).to_contain_text("14.750")
        lab.locator(".q-tabs button").nth(2).click()
        expect(lab.locator("#qTitle")).to_contain_text("1.245")
        lab.locator("#qAction").click()
        expect(lab.locator("#qTitle")).to_contain_text("3.781")
        check()
        go("mathLab")
        lab.locator(".switcher button").nth(1).click()
        lab.locator("#labRange").evaluate(
            '(el)=>{el.value=10;el.dispatchEvent(new Event("input"))}'
        )
        expect(lab.locator("#labNote")).to_contain_text("重合")
        check()
        say(
            w,
            "diagnostic filter, 4 exact offline document downloads & both lab interactions passed",
        )
        for slug in data["pages"]:
            go(slug)
            expect(L("main .prose h1").first).to_be_visible()
            if slug.startswith("chapter"):
                assert L("main .prose h1").first.get_attribute("id").startswith(slug + "-")
                assert L('main .chapterActions a[href="#task' + slug[7:] + '"]').count() == 1
        for q in data["quiz"]:
            n = q["ch"]
            go("task" + str(n))
            expect(L(".question h1")).to_have_text(q["q"])
            expect(L(".question .option")).to_have_count(3)
            if n != 1:
                expect(L(".question .hint")).to_have_count(2)
                L(f".question [data-answer=\"{q['answer']}\"]").click()
            expect(L(".question .feedback.right p")).to_have_text(q["why"])
            check()
        go("progress")
        expect(L(".metrics")).to_contain_text("36 / 36")
        assert not outside, (w, "page overflow", len(outside), outside[:6])
        assert not errors, errors
        say(
            w,
            len(data["pages"]),
            "reading & code routes; 36 quizzes; no horizontal overflow or script errors",
        )
    except Exception:
        say(
            w,
            "FAILED on",
            page.url,
            "errors",
            errors,
            "overflow",
            outside[:3],
            "visible text",
            L("body").inner_text()[:140],
        )
        raise
    finally:
        ctx.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), headless=True)
    for width in WIDTHS:
        smoke(browser, width)
    browser.close()
say("ALL PASSED")
