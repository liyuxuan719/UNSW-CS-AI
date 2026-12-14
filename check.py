#!/usr/bin/env python3
"""在 WSL、macOS 或 Linux 上运行 python3 check.py，离线检查 C 示例，可在命令末尾加章节号。"""

import argparse
import math
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


ROOT = Path(__file__).resolve().parent


def examples():
    """每组数据依次给出标准输入、预期标准输出和退出码。"""
    greeting = (ROOT / "chapter-01/expected.txt").read_text(encoding="utf-8")
    yield "chapter-01/hello.c", [("", greeting, 0)]

    temperatures = [("-40", "-40.00"), ("0", "32.00"), ("37", "98.60"),
                    ("100", "212.00"), ("12.5", "54.50")]
    yield "chapter-02/temperature.c", [
        (c + "\n", f"Fahrenheit: {f}\n", 0) for c, f in temperatures
    ] + [("abc\n", "Invalid input\n", 1), ("", "Invalid input\n", 1)]

    fares = [(0, 0), (1, 0), (10, 0), (11, 20), (29, 380), (30, 400),
             (31, 410), (1440, 14500)]
    yield "chapter-03/fare.c", [
        (f"{minutes}\n", f"Fare: {cents} cents\n", 0) for minutes, cents in fares
    ] + [(s, "Invalid input\n", 1) for s in ("-1\n", "1441\n", "", "abc\n")]

    yield "chapter-04/average.c", [
        ("80 81", "Average: 80.50\n", 0),
        ("0 100", "Average: 50.00\n", 0),
        ("0", "Average: 0.00\n", 0),
        ("100\n" * 300, "Average: 100.00\n", 0),
        ("", "No scores\n", 1),
        (" \t\n", "No scores\n", 1),
        ("75 x", "Invalid score\n", 1),
        ("-1", "Invalid score\n", 1),
        ("101", "Invalid score\n", 1),
        ("90.5", "Invalid score\n", 1),
        ("100\n" * 301, "Too many scores\n", 1),
    ]

    def bars(counts):
        labels = ("0-19", "20-39", "40-59", "60-79", "80-100")
        return "".join(f"{label}: {n}" + (" " + "*" * n if n else "") + "\n"
                       for label, n in zip(labels, counts))

    yield "chapter-05/histogram.c", [
        ("", "No scores\n", 1),
        ("0", bars([1, 0, 0, 0, 0]), 0),
        ("100 100", bars([0, 0, 0, 0, 2]), 0),
        ("19 20 39 40 59 60 79 80 99 100", bars([1, 2, 2, 2, 3]), 0),
        ("0 19 20 79 80 80 100", bars([2, 1, 0, 1, 3]), 0),
        (" ".join(map(str, range(101))), bars([20, 20, 20, 20, 21]), 0),
        ("40 " * 300, bars([0, 0, 300, 0, 0]), 0),
        ("0 " * 301, "Too many scores\n", 1),
        ("-1", "Invalid score\n", 1),
        ("101", "Invalid score\n", 1),
        ("30 a", "Invalid score\n", 1),
        ("85.5", "Invalid score\n", 1),
    ]

    yield "chapter-06/functions.c", [
        ("49 50 51\n", "Passed: 2\nMin: 49\nMax: 51\n", 0),
        ("80\n0 50 50 100", "Passed: 4\nMin: 0\nMax: 100\n", 0),
        ("0", "Passed: 0\nMin: 0\nMax: 0\n", 0),
        ("100 80 3", "Passed: 2\nMin: 3\nMax: 100\n", 0),
        ("42 42", "Passed: 0\nMin: 42\nMax: 42\n", 0),
        ("50\n" * 300, "Passed: 300\nMin: 50\nMax: 50\n", 0),
        ("50\n" * 301, "Too many scores\n", 1),
        ("", "No scores\n", 1),
        ("-1", "Invalid score\n", 1),
        ("101", "Invalid score\n", 1),
        ("50 abc", "Invalid score\n", 1),
        ("90.5", "Invalid score\n", 1),
    ]

    yield "chapter-07/words.c", [
        ("", "Words: 0\n", 0),
        ("  \t\r\n\v\f  ", "Words: 0\n", 0),
        ("C", "Words: 1\n", 0),
        ("  C   and\t\tAI   \n", "Words: 3\n", 0),
        ("a\nb\n\nc d", "Words: 4\n", 0),
        ("a\rb\vc\fd\r\n", "Words: 4\n", 0),
        ("C,AI! don't re-read.", "Words: 3\n", 0),
        ("reading\nnow", "Words: 2\n", 0),
        ("computer science\n", "Words: 2\n", 0),
        ("a" * 10000 + " end", "Words: 2\n", 0),
        ("中英文 AI 学习", "Words: 3\n", 0),
        ("123456 中　文", "Words: 2\n", 0),
    ]

    yield "chapter-08/records.c", [
        ("", "No records\n", 1),
        (" \t\n", "No records\n", 1),
        ("7 0", "ID 7: 0\n", 0),
        ("82 90\n4 100\n6 90", "ID 82: 90\nID 4: 100\nID 6: 90\n", 0),
        ("0 60", "Invalid record\n", 1),
        ("2 -1", "Invalid record\n", 1),
        ("2 101", "Invalid record\n", 1),
        ("7 80\n8", "Invalid record\n", 1),
        ("5 60\nx 30", "Invalid record\n", 1),
        ("14 20\n9 60\n14 77", "Duplicate ID\n", 1),
        ("1 9 2 8 3 7 4 6 5 5", "ID 1: 9\nID 2: 8\nID 3: 7\nID 4: 6\nID 5: 5\n", 0),
        ("1 9 2 8 3 7 4 6 5 5 6 4", "Too many records\n", 1),
    ]

    yield "chapter-09/update.c", [
        ("205 94\n", "101 70\n205 94\n309 91\n", 0),
        ("101 0", "101 0\n205 82\n309 91\n", 0),
        ("309 100\n", "101 70\n205 82\n309 100\n", 0),
        (" 205\t82  \n", "101 70\n205 82\n309 91\n", 0),
        ("307 88", "Not found\n", 1),
        ("0 13", "Invalid input\n", 1),
        ("309 -1", "Invalid input\n", 1),
        ("101 101", "Invalid input\n", 1),
        ("205", "Invalid input\n", 1),
        ("", "Invalid input\n", 1),
        ("101 91.5", "Invalid input\n", 1),
        ("205 70 80", "Invalid input\n", 1),
    ]

    yield "chapter-10/dynamic.c", [
        ("", "Invalid count\n", 1),
        ("-1\n", "Invalid count\n", 1),
        ("1001\n", "Invalid count\n", 1),
        ("999999999999999999999999", "Invalid count\n", 1),
        ("0\n", "Empty\n", 0),
        ("1 0", "0\n", 0),
        ("3\n72\t0 100\n", "100 0 72\n", 0),
        ("4 60 60 3 08 25", "8 3 60 60\n", 0),
        ("1000\n" + "42\n" * 1000, "42 " * 999 + "42\n", 0),
        ("3 41 20", "Invalid score\n", 1),
        ("1 101", "Invalid score\n", 1),
        ("2 11 40.5\n", "Invalid score\n", 1),
    ]

    yield "chapter-11/todo.c", [
        ("", "", 0),
        ("?\n-9\n?\nq\n", "Empty\nEmpty\n", 0),
        ("+7\n?\n-7\n?", "Tasks: 7\nEmpty\n", 0),
        ("+1\n+9999\n?\n-9999\n?\n", "Tasks: 9999 1\nTasks: 1\n", 0),
        ("+1\n+2\n+3\n-2\n?\n-1\n?\n", "Tasks: 3 1\nTasks: 3\n", 0),
        ("+2\n+1\n+2\n-2\n?\n-8\n?\n", "Tasks: 1 2\nTasks: 1 2\n", 0),
        ("+8\nq\n?\n", "", 0),
        ("+4\n?\n+0\n?\n", "Tasks: 4\nInvalid input\n", 1),
        ("+03\n", "Invalid input\n", 1),
        ("+7\n-\n", "Invalid input\n", 1),
        ("+1\n+" + "9" * 200 + "\n", "Invalid input\n", 1),
        ("+10000\n", "Invalid input\n", 1),
        ("?x\n", "Invalid input\n", 1),
        ("+4\n-4 \n", "Invalid input\n", 1),
    ]

    yield "chapter-12/review.c", [
        ("", "Review: none\n", 0),
        ("P5", "5: 1/1\nReview: none\n", 0),
        ("F2 F1 F2 P1 P3 F5", "1: 1/2\n2: 0/2\n3: 1/1\n5: 0/1\nReview: 5 2\n", 0),
        ("F1F2F3P2", "1: 0/1\n2: 1/2\n3: 0/1\nReview: 3 1\n", 0),
        ("F1 P1 F1", "1: 1/3\nReview: 1\n", 0),
        ("F2 F3 P2 P2\n", "2: 2/3\n3: 0/1\nReview: 3\n", 0),
        ("F1\tF2\nF1", "1: 0/2\n2: 0/1\nReview: 2 1\n", 0),
        ("F1P1" * 150, "1: 150/300\nReview: none\n", 0),
        ("F1" * 301, "Too many events\n", 2),
        ("F2 F", "Invalid input\n", 1),
        ("F0", "Invalid input\n", 1),
        ("P6", "Invalid input\n", 1),
        ("F 2", "Invalid input\n", 1),
        ("F1X1", "Invalid input\n", 1),
    ]


    heights = (10, 14, 16.93, 18, 16.93, 14, 10, 6, 3.07, 2, 3.07, 6)
    table = "".join(f"{t:2d}  {h:5.2f}\n" for t, h in enumerate(heights))
    yield "chapter-14/wheel.c", [("", table, 0)]
    yield "chapter-16/difference.c", [("", difference_table, 0)]
    yield "chapter-17/sum.c", [
        ("", "3 8.000 17.000\n6 9.875 14.375\n30 11.555 12.455\n", 0),
    ]
    yield "chapter-18/solve.c", [
        ("1 2 5 3 4 11", "Unique: x=1.000000 y=2.000000\n", 0),
        ("0 2 6 4 1 -1\n", "Unique: x=-1.000000 y=3.000000\n", 0),
        ("1 0 0 0 -1 0", "Unique: x=0.000000 y=0.000000\n", 0),
        ("3 0 1 0 7 -1", "Unique: x=0.333333 y=-0.142857\n", 0),
        ("+01\t0 -5\n0 -2 +9", "Unique: x=-5.000000 y=-4.500000\n", 0),
        ("1000 1000 1000 1000 -1000 -1000", "Unique: x=0.000000 y=1.000000\n", 0),
        ("1 2 3 2 4 6", "Infinite solutions\n", 0),
        ("1 2 3 2 4 7", "No solution\n", 0),
        ("0 1 2 0 2 4", "Infinite solutions\n", 0),
        ("0 1 2 0 2 5", "No solution\n", 0),
        ("0 0 0 0 0 0", "Infinite solutions\n", 0),
        ("0 0 0 0 0 1", "No solution\n", 0),
        ("0 0 1 1 2 3", "No solution\n", 0),
        ("0 0 0 1 2 3", "Infinite solutions\n", 0),
        ("", "Invalid input\n", 1),
        ("1 2 3 4 5", "Invalid input\n", 1),
        ("1 2 3 4 5 6 7", "Invalid input\n", 1),
        ("1 2 3 4 5 6a", "Invalid input\n", 1),
        ("1 -1001 3 4 5 6", "Invalid input\n", 1),
        ("9" * 300 + " 1 2 3 4 5", "Invalid input\n", 1),
        ("1 2 3 4 5 +", "Invalid input\n", 1),
    ]
    yield "chapter-22/logic.c", [("", "Each: 1\nShared: 0\n", 0)]
    yield "chapter-25/campus.c", [
        ("", "Degrees: A=2 B=3 C=2 D=2 E=3 F=3 G=1\nEdges: 8\n"
         "Degree sum: 16\nA-B: yes\nA-F: no\nChecks: passed\n", 0),
    ]

    def describe_bytes(raw):
        return "".join(
            f"{b:02X} {b:08b} {b} {int.from_bytes(bytes([b]), 'big', signed=True)}\n"
            for b in raw
        )

    yield "chapter-26/bytes.c", [
        (raw, describe_bytes(raw), 0) for raw in (
            b"", b"A", b"AB\n", b"\x00A\x00", b"\x7f\x80\xff",
            b"9", b"\t\r\n", b"\xffX", "中".encode("utf-8"), bytes(range(256))
        )
    ]

    yield "chapter-27/search.c", [
        ("", "Invalid input\n", 1),
        ("42\n", "-1\n", 0),
        ("7 7", "0\n", 0),
        ("5 7 8", "-1\n", 0),
        ("9 0 3 8", "-1\n", 0),
        ("6 1 3 7 8", "-1\n", 0),
        ("4 1 4 4 4 8 13", "1\n", 0),
        ("9999\t0000 0011\n9999", "2\n", 0),
        ("0 " * 65, "0\n", 0),
        ("0 " * 66, "Too many values\n", 1),
        ("7 1 7 3", "Not sorted\n", 1),
        ("0 0000 10000", "Invalid input\n", 1),
    ]

    yield "chapter-28/structures.c", [
        ("", "", 0),
        ("-?", "Empty\nQueue:\nStack:\n", 0),
        ("A-?", "FIFO: A LIFO: A\nQueue:\nStack:\n", 0),
        ("AB?", "Queue: A B\nStack: B A\n", 0),
        ("AA-?", "FIFO: A LIFO: A\nQueue: A\nStack: A\n", 0),
        (" \nA\tB - ?\n", "FIFO: A LIFO: B\nQueue: B\nStack: A\n", 0),
        ("ABCDE?", "Full\nQueue: A B C D\nStack: D C B A\n", 0),
        ("ABCD?E-E?--?", "Queue: A B C D\nStack: D C B A\nFull\n"
         "FIFO: A LIFO: D\nQueue: B C D E\nStack: E C B A\n"
         "FIFO: B LIFO: E\nFIFO: C LIFO: C\nQueue: D E\nStack: B A\n", 0),
        ("ABCD----EF?", "FIFO: A LIFO: D\nFIFO: B LIFO: C\n"
         "FIFO: C LIFO: B\nFIFO: D LIFO: A\nQueue: E F\nStack: F E\n", 0),
        ("Z-" * 27, "FIFO: Z LIFO: Z\n" * 27, 0),
        ("A?b-", "Queue: A\nStack: A\nInvalid input\n", 1),
        ("1", "Invalid input\n", 1),
    ]

    yield "chapter-29/maze.c", [
        ("SG", "Steps: 1\nPath: R\n", 0),
        ("GS\n", "Steps: 1\nPath: L\n", 0),
        ("G\r\n.\r\nS\r\n", "Steps: 2\nPath: UU\n", 0),
        ("S.\n.G", "Steps: 2\nPath: RD\n", 0),
        ("S...\n.##.\n..G.\n", "Steps: 4\nPath: DDRR\n", 0),
        ("S.#.\n..#.\n#..G\n", "Steps: 5\nPath: RDDRR\n", 0),
        ("S.#G\n", "No path\n", 0),
        ("#S\nG#\n", "No path\n", 0),
        ("S" + "." * 19 + "\n" + ("." * 20 + "\n") * 18 + "." * 19 + "G",
         "Steps: 38\nPath: " + "R" * 19 + "D" * 19 + "\n", 0),
        ("", "Invalid maze\n", 1),
        ("S.\nG\n", "Invalid maze\n", 1),
        ("SG\n\n", "Invalid maze\n", 1),
        ("SSG", "Invalid maze\n", 1),
        ("SGG", "Invalid maze\n", 1),
        ("S..", "Invalid maze\n", 1),
        (" .G", "Invalid maze\n", 1),
        ("S" + "." * 19 + "G", "Invalid maze\n", 1),
        ("S\n" + ".\n" * 19 + "G", "Invalid maze\n", 1),
        ("S\rG", "Invalid maze\n", 1),
    ]


def difference_table(output):
    """第 16 章。检查整张差商表，包括舍入误差显著的末几行。"""
    lines = output.decode("ascii", errors="replace").splitlines()
    steps = [1., .1, .01, .001, 1e-4, 1e-5, 1e-6, 1e-8, 1e-10, 1e-14, 1e-18]
    header = "h forward central exact err_forward err_central"
    if len(lines) != len(steps) + 1 or lines[0] != header:
        return "检查表头和 11 个步长。"
    for h, line in zip(steps, lines[1:]):
        try:
            row = [float(x) for x in line.split()]
        except ValueError:
            return f"h={h:g} 应输出六个数。"
        # 与 C 示例采用同样的双精度运算顺序，微小步长处不能用代数化简代替。
        a, b = 2.0 + h, 2.0 - h
        forward = (a * a * a - 8.0) / h
        central = (a * a * a - b * b * b) / (2 * h)
        expected = (h, forward, central, 12., abs(forward - 12.), abs(central - 12.))
        if len(row) != 6 or row[0] != h:
            return f"检查 h={h:g} 的步长与列数。"
        for name, x, y in zip(header.split(), row, expected):
            if not math.isclose(x, y, abs_tol=1e-13, rel_tol=1e-12):
                return f"h={h:g} 的 {name} 列应约为 {y:.15g}，读到 {x:.15g}。"
    return None


def preview(data):
    text = data[:120].decode("utf-8", errors="replace")
    return repr(text) if len(data) <= 120 else f"{text!r}…（共 {len(data)} 字节）"


def check(compiler, directory, source, cases):
    path = ROOT / source
    if not path.is_file():
        print(f"缺少 {source}，请下载完整仓库并保留原目录结构。")
        return False
    binary = directory / path.stem
    command = [compiler, "-std=c11", "-Wall", "-Wextra", "-Werror",
               str(path), "-o", str(binary)]
    if source in {"chapter-14/wheel.c", "chapter-16/difference.c"}:
        command.append("-lm")
    try:
        build = subprocess.run(command, cwd=directory, capture_output=True, timeout=30)
    except subprocess.TimeoutExpired:
        print(f"{source} 编译超过 30 秒，请检查 cc 是否可用。")
        return False
    if build.returncode != 0:
        print(f"{source} 编译失败，请先修复第一条报错。")
        print((build.stderr or build.stdout).decode("utf-8", errors="replace")[:1200])
        return False

    for number, (raw, expected, status) in enumerate(cases, 1):
        data = raw if isinstance(raw, bytes) else raw.encode("utf-8")
        label = f"{source} 第 {number} 例，输入 {preview(data)}"
        try:
            run = subprocess.run([str(binary)], cwd=directory, input=data,
                                 capture_output=True, timeout=3)
        except subprocess.TimeoutExpired:
            print(f"{label} 运行超过 3 秒，请检查循环和输入结束条件。")
            return False
        if callable(expected):
            issue = expected(run.stdout)
            if run.returncode != status or run.stderr or issue:
                print(f"{label} 未通过。{issue or '检查退出码和标准错误。'}")
                print(f"  实际退出码 {run.returncode}，标准错误 {preview(run.stderr)}。")
                return False
        elif (run.returncode, run.stdout, run.stderr) != (status, expected.encode("utf-8"), b""):
            print(f"{label} 未通过，请检查分支、空格和换行。")
            print(f"  预期退出码 {status}，标准输出 {expected!r}，标准错误为空。")
            print(f"  实际退出码 {run.returncode}，标准输出 {preview(run.stdout)}，"
                  f"标准错误 {preview(run.stderr)}。")
            return False
    print(f"通过  {source}  {len(cases)} 例")
    return True


def main():
    projects = {int(path.split("/")[0].split("-")[1]): (path, cases)
                for path, cases in examples()}
    parser = argparse.ArgumentParser(description="编译并运行 UNSW-CS-AI 自测")
    parser.add_argument("chapters", nargs="*", type=int, metavar="章节号",
                        help="只检查指定章节，例如 5 9 11 16 18。留空则检查全部")
    selected = set(parser.parse_args().chapters) or set(projects)
    if selected.difference(projects):
        parser.error("仅以下章节有可自动检查的示例程序 " +
                     "、".join(str(i) for i in sorted(projects)))
    compiler = shutil.which("cc")
    if not compiler:
        print("找不到 cc。Ubuntu / WSL 请安装 build-essential，"
              "macOS 请运行 xcode-select --install。")
        return 1
    total = 0
    failed = 0
    try:
        with tempfile.TemporaryDirectory() as temp:
            for i, (source, cases) in projects.items():
                if i not in selected:
                    continue
                if check(compiler, Path(temp), source, cases):
                    total += len(cases)
                else:
                    failed += 1
    except (OSError, UnicodeError) as error:
        print(f"无法读取或运行示例，请检查文件、编码与执行权限。{error}")
        return 1
    if failed:
        print(f"有 {failed} 个示例未通过。修复后重新运行 python3 check.py。")
        return 1
    print(f"全部通过，共 {len(selected)} 个示例、{total} 个测试。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
