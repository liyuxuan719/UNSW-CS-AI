#!/usr/bin/env python3
"""在 WSL、macOS 或 Linux 上运行 python3 check.py，离线检查四章示例。"""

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
        data = raw.encode("utf-8")
        label = f"{source} 第 {number} 例，输入 {preview(data)}"
        try:
            run = subprocess.run([str(binary)], cwd=directory, input=data,
                                 capture_output=True, timeout=3)
        except subprocess.TimeoutExpired:
            print(f"{label} 运行超过 3 秒，请检查循环和输入结束条件。")
            return False
        if (run.returncode, run.stdout, run.stderr) != (status, expected.encode("utf-8"), b""):
            print(f"{label} 未通过，请检查分支、空格和换行。")
            print(f"  预期退出码 {status}，标准输出 {expected!r}，标准错误为空。")
            print(f"  实际退出码 {run.returncode}，标准输出 {preview(run.stdout)}，"
                  f"标准错误 {preview(run.stderr)}。")
            return False
    print(f"通过  {source}  {len(cases)} 例")
    return True


def main():
    compiler = shutil.which("cc")
    if not compiler:
        print("找不到 cc。Ubuntu / WSL 请安装 build-essential，"
              "macOS 请运行 xcode-select --install。")
        return 1
    total = 0
    failed = 0
    try:
        with tempfile.TemporaryDirectory() as temp:
            for source, cases in examples():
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
    print(f"全部通过，共 4 个示例、{total} 个测试。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
