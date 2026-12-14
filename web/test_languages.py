"""Exercise the same three-language HTML on a temporary server, including offline changes."""

import sys
import shutil
from playwright.sync_api import sync_playwright, expect
from test_play import local_site

LOCALES = ["zh-Hans", "zh-Hant", "en"]


def exercise(page, base, full=True):
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.set_default_timeout(25000)
    loc = page.locator

    def check(lang):
        page.wait_for_function(
            "lang=>document.documentElement.lang===lang&&!!document.querySelector('main h1')",
            arg=lang,
        )
        assert loc("#language").input_value() == lang
        assert loc("#language option").all_text_contents() == ["简体中文", "繁體中文", "English"]
        assert not errors, errors
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), page.url

    def go(slug):
        page.evaluate(
            """async slug=>{
            if(location.hash==='#'+slug) return;
            await new Promise(resolve=>{addEventListener('hashchange',resolve,{once:true});location.hash=slug});
            await new Promise(requestAnimationFrame);
        }""",
            slug,
        )
        assert not errors, errors

    def switch(lang):
        old = page.url.partition("#")[2]
        with page.expect_navigation(wait_until="domcontentloaded", timeout=45000):
            loc("#language").select_option(lang)
        check(lang)
        assert page.url.partition("#")[2] == old

    page.goto(base + "#start", wait_until="domcontentloaded")
    check("zh-Hans")
    go("chapter9")
    loc("[data-star]").click()
    loc(".v2-pad summary").click()
    note = "unchanged · 指针 != 指標 · <img src=x>"
    loc("[data-memo]").fill(note)
    loc(".prose h2").nth(2).evaluate("e=>e.scrollIntoView()")
    switch("en")
    expect(loc(".prose h1")).to_contain_text("Chapter 9")
    expect(loc("[data-memo]")).to_have_value(note)
    expect(loc("[data-star]")).to_have_attribute("aria-pressed", "true")
    assert abs(loc(".prose h2").nth(2).bounding_box()["y"]) < 185
    go("notes")
    expect(loc(".memoItem p")).to_have_text(note)
    assert loc(".memoItem img").count() == 0
    go("bank-9")
    loc("#levelFilter").select_option("2")
    assert loc(".bcard").count() >= 2
    first = loc(".bcard").nth(0).get_attribute("href")
    next_id = loc(".bcard").nth(1).get_attribute("href")
    loc(".bcard").first.click()
    loc("[data-pick]").first.click()
    expect(loc(".feedback")).to_be_visible()
    switch("zh-Hant")
    expect(loc(".feedback")).to_be_visible()
    expect(loc(".question .actions a")).to_have_attribute("href", next_id)
    assert page.evaluate("k=>state.study.log[k].count", first.split("-")[1]) == 1
    loc(".question .actions a").click()
    expect(loc("[data-pick]")).to_have_count(3)
    expect(loc(".feedback")).to_have_count(0)
    loc(".narrow .sect a").first.click()
    expect(loc("#levelFilter")).to_have_value("2")
    go("chapter9")
    expect(loc(".prose h1")).to_contain_text("指標")
    page.goto(base, wait_until="domcontentloaded")
    check("zh-Hant")
    switch("en")
    expect(loc(".hero h1")).to_contain_text("Computer Science")
    go("install")
    expect(loc("#pwaStatus")).to_have_text("Ready offline", timeout=75000)
    print("Shared notes, saved settings, reading position and practice queue passed", flush=True)

    if full:
        loc("#pwaSave").click()
        expect(loc("#pwaSave")).to_have_text("All saved", timeout=150000)
    page.context.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    check("en")
    go("chapter1")
    for lang in ("zh-Hans", "zh-Hant", "en"):
        if lang != loc("#language").input_value():
            switch(lang)
        count = page.evaluate(
            """()=>{
        const result=[data.bank.length,quiz.length,placement.length,Object.keys(data.judge).length];
        const div=document.createElement('div');
        let n=0;
        for(let i=1;i<=36;i++){
            div.innerHTML=book['chapter'+i];
            if(!div.querySelector('h1')||!div.querySelector('h2')||div.textContent.includes('\\x01'))throw Error(i);
            n+=div.querySelectorAll('math').length;
        }
        return result.concat([n])
        }"""
        )
        assert count[:4] == [300, 36, 12, 41], count
        if lang == "zh-Hant":
            assert page.evaluate(
                """book.chapter7.includes("「学」") && data.bank.some(q=>q.q.includes("A猫!"))"""
            )
        if lang == "zh-Hans":
            maths = count[-1]
        else:
            assert count[-1] == maths and maths > 2900
        for slug in (
            "chapter16",
            "motion-pointers",
            "practice",
            "judge",
            "bank",
            "progress",
            "today",
            "downloads",
            "chapter1",
        ):
            go(slug)
            check(lang)
        print("Offline study", lang, count, flush=True)

    if full:
        go("judge-2.2")
        loc(".cm-content").click()
        page.keyboard.press("Control+a")
        page.keyboard.insert_text("int main(void){return 0;}")
        loc("#judgeSubmit").click()
        expect(loc("#judgeResult")).to_contain_text("Test 1 failed", timeout=100000)
        switch("zh-Hant")
        expect(loc(".cm-content")).to_contain_text("return 0;")
        go("play-py")
        loc(".cm-content").wait_for()
        loc("#compile").click()
        expect(loc("#runState")).to_contain_text("執行成功", timeout=100000)
        print("Offline localised C grading and Python passed", flush=True)
    assert not errors, errors


if __name__ == "__main__":
    with local_site() as host, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"), headless=True)
        try:
            exercise(
                browser.new_page(viewport={"width": 390, "height": 844}),
                host,
                "--quick" not in sys.argv,
            )
        finally:
            browser.close()
