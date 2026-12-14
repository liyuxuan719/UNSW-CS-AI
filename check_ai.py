#!/usr/bin/env python3
"""在资料包根目录运行 python3 check_ai.py，或指定章节，例如 python3 check_ai.py 33 36。"""

import argparse
import importlib.util
import math
from pathlib import Path
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent
SOURCES = {31: "scores", 32: "arrays", 33: "bayes", 34: "regression",
           35: "network", 36: "queue_time"}


def source(ch):
    return ROOT / f"chapter-{ch}" / f"{SOURCES[ch]}.py"


def load(ch):
    spec = importlib.util.spec_from_file_location(SOURCES[ch], source(ch))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def launch(ch, *args, stdin="", status=0):
    with tempfile.TemporaryDirectory() as temp:
        p = subprocess.run([sys.executable, "-B", str(source(ch)), *args],
                           cwd=temp, text=True, input=stdin, timeout=30,
                           capture_output=True)
    if p.returncode != status or p.stderr:
        raise ValueError(f"预期退出码 {status}，实际 {p.returncode}。{p.stderr[:350]}")
    return p.stdout


def rejected(fn, *args):
    try:
        fn(*args)
    except ValueError:
        return True
    return False


def scores(m):
    from check import examples
    cases = next(tests for name, tests in examples() if name.endswith("/functions.c"))
    for i, (raw, wanted, status) in enumerate(cases, 1):
        yield f"第 6 章成绩统计第 {i} 例", launch(31, stdin=raw, status=status) == wanted
    yield "前导零和正号", m.parse_score("+000100") == 100
    yield "排除非十进制写法", rejected(m.parse_score, "1_0")
    yield "排除过长数值", rejected(m.parse_score, "9" * 5000)


def arrays(m):
    import numpy as np
    train = [[10, 30], [30, np.nan], [50, 70]]
    valid = [[90, np.nan], [np.nan, 20]]
    means = m.fit_means(train)
    yield "训练列均值", np.array_equal(means, [30, 50])
    yield "验证集沿用训练均值", np.array_equal(
        m.fill_missing(valid, means), [[90, 50], [30, 20]])
    yield "输入形状", rejected(m.minutes_table, [[1, 2, 3]])
    yield "训练列完全缺失", rejected(m.fit_means, [[1, np.nan]])
    yield "分钟上界", rejected(m.minutes_table, [[1441, 0]])
    yield "矩阵加权结果", launch(32).endswith("Scores: [60.0, 22.5]\n")


def probability(m):
    arg = (.02, .90, .03)
    yield "贝叶斯后验", math.isclose(m.posterior(*arg), 30 / 79)
    yield "零概率条件", rejected(m.posterior, 0, 1, 0)
    yield "概率越界", rejected(m.posterior, .25, 1.2, 0)
    yield "完全无误报", m.posterior(.1, .9, 0) == 1
    yield "固定种子抽样", m.simulate(1000, *arg, seed=3) == (16, 28)
    yield "没有标记时不除零", "false=0 estimate=undefined" in launch(33)


def regression(m):
    import numpy as np
    x = np.array([1., 2., 3., 4.])
    y = np.array([4., 5., 7., 8.])
    model = m.fit(x, y)
    yield "中心与斜率", np.allclose(model, [2.5, 1.4, 6.])
    yield "训练误差", math.isclose(m.mse(y, m.predict(x, *model)), .05)
    yield "拒绝误广播", rejected(m.mse, y, y[:, None])
    yield "空数据", rejected(m.fit, x[:0], y[:0])
    yield "在不同直线上重新拟合", np.allclose(m.fit(x, 2 * x - 1), [2.5, 2., 4.])
    yield "验证选择与留出评估", launch(34).endswith("selected=line\ntest selected_mse=0.250\n")


def network(m):
    import numpy as np
    x = np.array([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
    y = np.array([0., 1., 1., 0.])
    loss, grad, p = m.loss_grad(np.zeros(9), x, y)
    yield "零参数预测", np.allclose(p, .5) and math.isclose(loss, math.log(2))
    yield "梯度长度", grad.shape == (9,)
    yield "形状错误", rejected(m.loss_grad, np.zeros(8), x, y)
    for seed in [3, 11, 29]:
        theta = np.random.default_rng(seed).normal(size=9)
        yield f"数值梯度种子 {seed}", m.check_gradient(theta, x, y) < 1e-7
    lines = launch(35).splitlines()
    yield "训练损失下降", float(lines[2].split("=")[1]) < float(lines[1].split("=")[1])
    yield "异或四个输入", [int(t.split("label=")[1]) for t in lines[3:]] == [0, 1, 1, 0]


def queue(m):
    import numpy as np
    x, y = m.load_queue()
    yield "特征和目标形状", x.shape == (48, 2) and y.shape == (48,)
    yield "空误差向量", rejected(m.mae, y[:0], y[:0])
    yield "拒绝误广播", rejected(m.mae, y, y[:, None])
    yield "独立小算例", m.mae(np.array([10, 30, 50]), np.array([15, 20, 50])) == 5
    yield "线性相关", rejected(m.fit, np.array([[2, 1], [4, 2], [6, 3]]),
                             np.array([8, 10, 12]), "pages+jobs")
    name, weights, scores = m.choose(x[:24], y[:24], x[24:36], y[24:36])
    yield "选择和验证误差", name == "pages+jobs" and abs(scores[name] - 1.245) < .0005
    yield "先锁定方案", "test " not in launch(36)
    pred = m.design(x[36:], name) @ weights[name]
    yield "留出误差", abs(m.mae(y[36:], pred) - 3.781) < .0005
    yield "最后六条均低估", np.all(pred[-6:] < y[-6:])
    yield "测试报告", "test selected MAE=3.781 s" in launch(36, "--final")
    data = m.DATA.read_text(encoding="utf-8").splitlines()
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "queue.csv"
        for title, bad in [("漏行", data[:-1]), ("乱序", data[:1] + data[2:]),
                           ("任务多于页数", data[:1] + ["1,2,3,12"] + data[2:])]:
            file.write_text("\n".join(bad), encoding="utf-8")
            yield title, rejected(m.load_queue, file)


def main():
    groups = {31: scores, 32: arrays, 33: probability, 34: regression,
              35: network, 36: queue}
    parser = argparse.ArgumentParser(description="检查第 31–36 章 Python 示例")
    parser.add_argument("chapters", nargs="*", type=int, metavar="章节号")
    chapters = sorted(set(parser.parse_args().chapters) or groups.keys())
    if not set(chapters).issubset(groups):
        parser.error("请输入 31 到 36 之间的章节号。")
    total = 0
    for ch in chapters:
        count = 0
        try:
            for name, passed in groups[ch](load(ch)):
                if not passed:
                    print(f"第 {ch} 章未通过第 {count + 1} 项，检查「{name}」。")
                    return 1
                count += 1
        except ModuleNotFoundError as exc:
            print(f"缺少 {exc.name}。请在当前虚拟环境按第 32 章安装依赖。")
            return 1
        except Exception as exc:
            print(f"第 {ch} 章第 {count + 1} 项运行失败。{type(exc).__name__} {exc}")
            return 1
        print(f"通过  {source(ch).relative_to(ROOT)}  {count} 项")
        total += count
    print(f"全部通过，共 {len(chapters)} 个 Python 示例、{total} 项检查。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
