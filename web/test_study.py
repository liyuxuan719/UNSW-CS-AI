"""Browser tests for the V2 learning tools, using a temporary local site and profile."""

import json
import shutil
from datetime import date, timedelta
from playwright.sync_api import sync_playwright, expect
from test_play import local_site


def run(browser, host):
    context = browser.new_context(
        viewport={"width": 390, "height": 844}, timezone_id="Australia/Sydney"
    )
    page = context.new_page()
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda ex: errors.append(str(ex)))
    page.on("dialog", lambda dialog: dialog.accept())
    L = page.locator
    day = date(2026, 9, 30)

    def advance(delta):
        # Includes a month change and Sydney's daylight-saving transition.
        page.clock.set_fixed_time((day + timedelta(days=delta)).isoformat() + "T02:00:00Z")

    advance(0)
    page.goto(host)

    def go(h):
        page.evaluate(
            """async h=>{
        if(location.hash!=='#'+h)await new Promise(resolve=>{
          addEventListener('hashchange',resolve,{once:true});location.hash=h;
        }); else render();
        await new Promise(requestAnimationFrame);
        }""",
            h,
        )
        assert not errors, errors
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), h

    def study():
        return page.evaluate("state.study")

    assert page.evaluate("data.bank.length") == 300
    assert page.evaluate("Object.values(data.judge).reduce((s,q)=>s+q.cases.length,0)") == 263
    # The plan shown before placement must not eclipse the diagnostic result.
    go("placement")
    for i, choice in enumerate(page.evaluate("placement.map(q=>q.answer)")):
        L(f'[data-answer="{choice if i!=5 else (choice+1)%3}"]').click()
        L("[data-next]").click()
    expect(L("main [data-restart]")).to_be_visible()
    go("today")
    assert study()["plan"]["items"][0]["ch"] == page.evaluate("placement[5].ch")
    L('[name="minutes"]').select_option("300")
    L('[name="focus"]').select_option("6")
    L("#taskPrefs button").click()
    tasks = study()["plan"]["items"]
    assert sum(t["time"] for t in tasks) == 300 and all(t["ch"] >= 34 for t in tasks)
    go("chapter34")
    L(".chapterActions [data-complete]").click()
    assert study()["plan"]["items"][0]["done"]
    L("[data-star]").click()
    L(".v2-pad summary").click()
    note = '先手算均值 <img src="x"> & "精度"'
    L("[data-memo]").fill(note)
    page.reload()
    expect(L("[data-memo]")).to_have_value(note)
    go("notes")
    L("#findMemo").fill("均值")
    expect(L(".memoItem p")).to_have_text(note)
    assert L(".memoItem img").count() == 0
    go("bank")
    L("#levelFilter").select_option("2")
    L("#chapterFilter").select_option("9")
    assert L(".bcard").count() >= 2
    assert all("第 9 章" in s and "进阶" in s for s in L(".bmeta").all_text_contents())
    L("#clearBank").click()
    L("#loadBank").click()
    assert L(".bcard").count() == 40
    L(".bcard").first.click()
    expect(L(".question .hint")).to_have_count(1)
    answer = page.evaluate("data.bank[0].answer")
    pick = lambda a: L(f'[data-pick="{a}"]').click()
    pick((answer + 1) % 3)
    expect(L(".feedback")).to_contain_text("下次复习 2026-10-01")
    L("#redoDrill").click()
    pick(answer)
    assert study()["log"]["b1"]["due"] == "2026-10-01"
    go("progress")
    expect(L(".dayFacts")).to_contain_text("答题 2 次")
    expect(L(".axisList")).to_contain_text("0/1")
    L('[aria-label="下个月"]').click()
    expect(L("#calendarBox")).to_contain_text("2026 年 10 月")
    for delta, next_delta in [(1, 3), (3, 7), (7, 14), (14, 30), (30, None)]:
        advance(delta)
        go("today")
        assert study()["plan"]["items"][0]["id"] == "b1"
        go("review")
        L('main .bcard[href="#drill-b1"]').click()
        pick(answer)
        r = study()["log"]["b1"]
        assert study()["plan"]["items"][0]["done"]
        assert r["due"] == ((day + timedelta(days=next_delta)).isoformat() if next_delta else "")
    go("review")
    expect(L("main")).to_contain_text("已掌握 1 道")
    go("progress")
    with page.expect_download() as pending:
        L("[data-export]").click()
    raw = pending.value.path().read_bytes()
    L("[data-reset]").click()
    assert study()["notes"] == {}

    def restore(raw):
        L("#importer").set_input_files(
            dict(name="snapshot.json", mimeType="application/json", buffer=raw)
        )

    restore(raw)
    page.wait_for_function("state.study.log.b1?.stage===5")
    assert study()["notes"]["chapter34"] == note
    snapshot = json.loads(raw)
    snapshot["study"]["bookmarks"]["bad"] = "invalid"
    restore(json.dumps(snapshot).encode())
    expect(L("#toast")).to_contain_text("无法导入")
    assert study()["notes"]["chapter34"] == note
    del snapshot["study"]
    snapshot["answers"] = {"1": page.evaluate("(data.quiz[0].answer+1)%3")}
    restore(json.dumps(snapshot).encode())
    page.wait_for_function("state.study.log.q1?.errors===1")
    assert study()["log"]["q1"]["due"] == "2026-10-30"
    print("Daily tasks, notes, bank, cross-month reviews and V1/V2 backups passed", flush=True)
    for m in ("pointers", "list", "sort", "search"):
        go("motion-" + m)
        caption = L("#moNote").inner_text()
        L('[data-mo="next"]').click()
        expect(L("#moNote")).not_to_have_text(caption)
    go("judge")
    assert L(".judgeLink").count() == 41
    go("install")
    expect(L("#pwaStatus")).to_have_text("可离线阅读", timeout=35000)
    L("#pwaSave").click()
    expect(L("#pwaSave")).to_have_text("已全部保存", timeout=95000)
    context.set_offline(True)
    page.reload()
    expect(L("#pwaStatus")).to_have_text("可离线阅读")
    go("bank")
    assert L(".bcard").count() == 20
    go("judge-2.2")
    L(".cm-content").click()
    page.keyboard.press("Control+a")
    page.keyboard.insert_text("int main(void){return 0;}")
    L("#judgeSubmit").click()
    expect(L("#judgeResult")).to_contain_text("第 1 组", timeout=90000)
    assert study()["judges"]["2.2"] == dict(count=1, passed=False)
    go("play-py")
    L(".cm-content").wait_for()
    L("#compile").click()
    expect(L("#runState")).to_contain_text("运行成功", timeout=90000)
    assert not errors, errors
    go("today")
    advance(31)
    L("[data-goal]").first.click()
    assert not any(t["done"] for t in study()["plan"]["items"])
    page.evaluate("localStorage.setItem(key, 'invalid-snapshot')")
    page.reload()
    expect(L("[data-recover]")).to_be_visible()
    go("start")
    assert page.evaluate("localStorage.getItem(key)") == "invalid-snapshot"
    print("Animations, offline PWA with C judge and Python passed", flush=True)
    context.close()


if __name__ == "__main__":
    with local_site() as host, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"), headless=True)
        try:
            run(browser, host)
        finally:
            browser.close()
