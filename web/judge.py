"""Package chapter prompts and the same fixtures used by practice/check_c.py."""

from pathlib import Path
import re
import runpy

# Chapter-level constraints which the exercise text inherits from its project.
RULES = {
    3: "读取失败或数值越界时打印 `Invalid input` 并返回 1。",
    5: "成绩均为 0–100 的整数，最多 300 份。变长序列不带人数，读到 EOF（文件结束）。",
    7: "读完 UTF-8 原文，末尾可能没有换行。分隔符为空格、制表、换行、回车、换页和垂直制表。",
    8: "最多 5 人，每条记录依次为编号和 0–100 的成绩。输出时每人一行，编号在前。",
    10: (
        "只读十进制数字组成的项，允许前导零，不带符号或小数点。人数为 0–1000，成绩为 0–100。"
        "空班输出 `Empty` 并返回 0。人数或成绩缺失、非法时分别打印 `Invalid count` 或 `Invalid score`，"
        "分配失败打印 `Allocation failed`。这三种错误都只打印一行并返回 1。"
    ),
}
SCORES = "成绩读到 EOF（文件结束），0–100 以外或读取失败打印 `Invalid score`，超过 300 份打印 `Too many scores`。两种错误均返回 1。"
LINKED = "首项为目标值，之后是链表各值。结果用 `原下标=值` 标出节点身份。"
EXTRA = {
    "2.2": "只给合法输入。",
    "2.3": "读取失败时打印 `Invalid input` 并返回 1。",
    "2.4": "只给合法输入。",
    "2.5": "读取失败时打印 `Invalid input` 并返回 1。",
    "4.4": SCORES,
    "4.5": SCORES,
    "11.2": LINKED,
    "11.3": LINKED,
    "11.4": LINKED,
    "11.5": "其余参数为链表各值。结果用 `原下标=值` 标出节点身份。",
    "12.4": LINKED,
}


def judge_data():
    tasks = runpy.run_path("practice/check_c.py")["tasks"]
    readme = Path("practice/README.md").read_text(encoding="utf-8")
    table = {
        key: (arg, value)
        for key, arg, value in re.findall(
            r"^\| (\d+\.\d+) \| (.+?) \| (.+?) \|$", readme, re.MULTILINE
        )
    }
    packaged = {}
    for key, task in tasks.items():
        chapter, number = map(int, key.split("."))
        chapter_text = Path(f"chapter-{chapter:02d}/README.md").read_text(encoding="utf-8")
        if chapter == 12:
            pattern = rf"^### 题 {number} · .+?\n\n([\s\S]+?)\n\n### 题"
        else:
            chapter_text = chapter_text.rsplit("独立练习", 1)[-1]
            pattern = rf"^{number}\. \*\*.+?\*\*　(.+)$"
        match = re.search(pattern, chapter_text, re.MULTILINE)
        if not match:
            raise ValueError(f"Missing exercise text for {key}")
        args, feedback = table[key]
        packaged[key] = {
            "name": task.name,
            "text": match.group(1),
            "contract": args.strip("`") if task.driver else args + " → " + feedback,
            "hint": task.hint,
            "io": (feedback.rstrip("。") + "。" if task.driver else "")
            + EXTRA.get(key, RULES.get(chapter, "")),
            "driver": task.driver,
            "cases": [case._asdict() for case in task.cases],
        }
    return packaged
