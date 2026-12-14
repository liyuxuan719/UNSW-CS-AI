[← 第三十五章 · 神经网络](../chapter-35/README.md)　·　[学习首页](../README.md)　·　[第 20 周计划](../guide/plan.md)　·　[综合模拟考](../guide/final-exam.md)

# 第三十六章　AI 综合项目，打印机前还要等多久？

你有一分钟赶去上课。打印机旁的屏幕显示「前面还有 5 页，分成 2 个任务」。你想知道距离**自己的任务开始打印**还有多长时间。屏幕只报页数够吗？同样是 5 页，打完一整份文件和接连切换五份文件，会不会花不同的时间？

第十三章用已知的速度算时间，第二十章用几次打印记录调整参数。现在把问题补全。拿到一份从未见过的表格，你要决定哪些列能用，找出一个值得比较的简单方法，挑选模型，再判断能否把预测结果给别人看。

**项目材料**　[queue.csv · 48 条模拟记录](queue.csv)　·　[queue_time.py · 完整参考实现](queue_time.py)　·　[第 20 周 A4 试卷](../downloads/Final-week20.pdf)

**先动手选一个模型。** 下载[打印队列交互实验 HTML](../downloads/queue-lab.html)，用浏览器打开。还没装 NumPy 也能逐单核对误差。完整离线手册里已内置这个实验。

这是为自学编写的实验，全部数据都是虚构的。数值不代表 UNSW 任何实际设备的表现。五道章末练习和综合模拟考均独立于示范项目，不附答案。

## 1　这一周怎么过

| 时间 | 任务 | 当天交给自己的成果 |
| --- | --- | --- |
| 周一、周二 | 复习[数组](../chapter-05/README.md)与[链表](../chapter-11/README.md)，各自闭卷写一个小函数 | 一张边界输入表、一张释放节点的箭头图 |
| 周三 | 完成[综合卷](../guide/final-exam.md)的数学部分，暂时别看周六的编程题 | 10 道完整推理及错因 |
| 周四 | 读第 2–5 节，先定数据切分、评分标准和隐私边界，再写程序 | 一个列名清单、一份验证结果 |
| 周五 | 固定方案，做最后评估和失败分析 | 本地项目目录、测试记录、80–120 词英文摘要 |
| 周六 | 同一场 90 分钟内完成数组和链表题，再讲 3 分钟实验 | 两个可编译程序、一份讲解提纲 |
| 周日 | 根据第 10 节挑出薄弱点 | 一份带复测日期的两周计划 |

第一次做机器学习项目时，读完第 5 节就可以停下来尝试自己的实现。第 6 节是可运行的参考版本。第 8 节包含留出数据的结果，请在写好选择规则后再读。

## 2　先把目标写成一句没有歧义的话

> At the moment a job joins the queue, estimate how many seconds will pass before it starts printing.

这句话规定了三个容易混淆的细节。预测发生在加入队列时，时间从那一刻开始算，自己的任务开始打印就停止计时。把自己的文件打完需要多久是另一个问题。

| CSV 列名 | 含义 | 在这里怎么用 |
| --- | --- | --- |
| `order` | 记录出现的先后顺序 | 用于划分时间段，不参与预测 |
| `pages_ahead` | 前面未打印的总页数 | 特征（feature），排队时可见 |
| `jobs_ahead` | 前面还有几个任务 | 特征，排队时可见 |
| `wait_s` | 实际等到开始打印的秒数 | 目标（target），事后才知道 |

这份数据只考虑前面还有任务的情况，每个任务至少一页。若看到 2 页、3 个任务，至少一列不符合本题约定。空队列另需处理。真实设备即使无人排队，也可能正在预热。

### 读一行，再读整张表

~~~csv
order,pages_ahead,jobs_ahead,wait_s
1,6,2,24
2,13,1,32
3,5,4,31
~~~

第三条前面只有 5 页，等待时间却比第一条多 7 秒。这个观察提示我们试试「任务数」这个特征。只比较两条记录无法证明任务切换一定造成了这 7 秒，页数也在变化，还可能有别的因素。

想象有人建议增加一列「本次排队结束的时刻」。把它减去入队时刻几乎能完美给出答案。可是做预测时还看不到这列，这就是目标泄漏（target leakage）。检查每一列都问一次 *Would I know this at prediction time?* 也就是“做预测的那一刻，我知道这个数吗？”

## 3　把未来的记录先收起来

假设真正的用途是用过去数据预测下一批等待时间。按 `order` 从小到大划三段，保留先后顺序。

~~~text
记录编号      01 ........ 24   25 .... 36    37 .... 48
每段行数            24             12            12
用途              训练集          验证集         测试集
Python 切片       [:24]          [24:36]        [36:]
~~~

- 训练集（training set）用来拟合参数。训练集里包含实际等待时间，因为模型需要知道过去猜得怎样。
- 验证集（validation set）用于在备选方案中做选择。这一步允许看不同方案的分数。
- 测试集（test set）留到选择结束后，估计选定方案在一段新数据上的表现。反复根据测试结果改方案，会把这批记录变成另一份验证集。

Python 从下标 0 开始，切片左闭右开。编号 25 对应下标 24。编码时画出这三个区间，比靠记忆填写两个分割点更可靠。

**一个细节。** 载入程序会检查全部记录的格式和取值范围。训练和选择函数只接收前两段数据。检查 CSV 是否损坏，与利用最后一段的真实等待时间拟合模型，是两件不同的事。若要估计均值、缩放比例或缺失值的替代值，只能从训练集学习这些量。可回看[第 32 章](../chapter-32/README.md)。

## 4　先规定赢的条件，再算分数

假设真实等待为 10、30、50 秒，预测为 15、20、50 秒。按「预测减真实」定义误差，三次误差分别是 $5,-10,0$ 秒。直接平均得到 $-5/3$ 秒，正负抵消会让人低估偏差的大小。

本次主要看平均绝对误差（mean absolute error，MAE）。先取每次误差的绝对值，再平均。

$$
\operatorname{MAE}=\frac{1}{n}\sum_{i=1}^{n}|\hat y_i-y_i|
=\frac{5+10+0}{3}=5.
$$

它的单位是秒，便于向排队的人解释。另记平均有符号误差（mean signed error），程序中简写成 `bias`。它若长期小于零，说明平均而言告诉用户的等待时间偏短。这里用这个词描述误差的方向，与神经网络中的偏置参数含义不同。

### 三个候选方案

令 $p$ 为排在前面的页数，$j$ 为任务数。先把三个方案写死，避免看到结果后临时加入特例。

| 名称 | 每次给出的预测 | 要学的参数 |
| --- | --- | --- |
| `mean` | $\hat y=b$ | 一个常数 |
| `pages` | $\hat y=b+w_p p$ | 截距和每页的系数 |
| `pages+jobs` | $\hat y=b+w_p p+w_j j$ | 截距、页数系数和任务数系数 |

三者都用训练集上的最小二乘法（least squares）拟合，再以验证 MAE 最小者获胜。若用于比较的数值完全相同，则选择排在前面的简单方案。这里不在选完之后重新拟合，方便从选择到最后评估始终核对同一组系数。

为什么从均值开始？对于任意常数 $c$，把 $y_i-c$ 展开为 $(y_i-\bar y)+(\bar y-c)$。所有 $y_i-\bar y$ 的和为零，展开后交叉项抵消，于是

$$
\sum_i (y_i-c)^2=\sum_i(y_i-\bar y)^2+n(\bar y-c)^2.
$$

最后一项最小为零，取 $c=\bar y$ 即可。因此常数模型按平方误差拟合会学到均值。若直接最小化绝对误差，常数最优解可取中位数（median）。本项目特意区分**训练时优化什么**和**挑模型时比较什么**，均值是一条简单的基准线，并非所有问题里最强的常数基准。

## 5　从线性代数走到 NumPy

先看最复杂的候选。训练集中，每个样本占一行。第一列全填 1，让矩阵乘法自动加上截距。这样的输入表叫设计矩阵（design matrix）。

$$
X=\begin{bmatrix}1&6&2\\1&13&1\\1&5&4\\\vdots&\vdots&\vdots\end{bmatrix},
\qquad
w=\begin{bmatrix}b\\w_p\\w_j\end{bmatrix},
\qquad \hat y=Xw .
$$

拿第一行试算。若暂时猜 $b=3,w_p=2,w_j=4$，就预测 $3+6\times2+2\times4=23$ 秒。实际为 24 秒，这一行的有符号误差是 $-1$ 秒，对平方误差和的贡献是 1。拟合时全部 24 行都要算，不能只挑一行全对。

| 对象 | 在 NumPy 中的形状 | 常见问题 |
| --- | --- | --- |
| 两列输入 `x_train` | `(24, 2)` | 多放了订单编号或等待时间 |
| 设计矩阵 | `(24, 3)` | 忘记全 1 列导致截距被强制为零 |
| 系数向量 | `(3,)` | 把页数和任务数的次序弄反 |
| 预测与目标 | 都是 `(24,)` | 目标若为 `(24, 1)`，减法可能广播出 `(24, 24)` |

第 34 章用梯度下降不断调整一条线。这里用 [NumPy 的 lstsq](https://numpy.org/doc/stable/reference/generated/numpy.linalg.lstsq.html) 直接求线性最小二乘解。目标是让 $\|Xw-y\|_2^2$ 尽可能小。24 个观测通常找不到一组系数刚好全部满足，用近似拟合很自然。

如果每份任务恰好只有两页，$p=2j$，那么 $w_p p+w_j j=(2w_p+w_j)j$。仅凭这批样本没法把两种作用分开。程序会检查秩（rank），在列线性相关时停止，提示回去检查数据。这里停止是出于教学需要，数值库本身仍能给出一个最小范数解。

### 写代码前的三分钟

在纸上写出 `design`、`fit`、`mae` 三个函数的输入、输出和形状。再尝试写一个不接收测试集的 `choose` 函数。看看它能不能在完全不知道测试集结果的情况下返回选择。

## 6　参考实现与复现步骤

从完整资料包进入根目录。推荐 Python 3.11 或 3.12。已经在第 32 章安装 NumPy 的同学可以沿用原环境。如果还没装，在 Linux、macOS 或 WSL 的终端执行以下命令。创建虚拟环境只需一次，安装依赖需要网络。

~~~bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install numpy
python -c "import sys, numpy; print(sys.version); print(numpy.__version__)"
python chapter-36/queue_time.py
~~~

在 Windows PowerShell 中，创建环境可以使用 `py -m venv .venv`，之后把命令中的 `python` 换为 `.\.venv\Scripts\python.exe` 即可。脚本从自己的目录读取 `queue.csv`，请把这两个文件放在一起。无需账号，不会向外部服务发送数据。

~~~python
"""Estimate wait time in seconds on the accompanying synthetic print queue."""
import argparse
import csv
from pathlib import Path

import numpy as np


DATA = Path(__file__).with_name("queue.csv")
FIELDS = ["order", "pages_ahead", "jobs_ahead", "wait_s"]
MODELS = ("mean", "pages", "pages+jobs")


def load_queue(path=DATA):
    rows = []
    with Path(path).open(encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        if next(reader, None) != FIELDS:
            raise ValueError("Check the CSV header")
        for expected, row in enumerate(reader, start=1):
            if len(row) != 4:
                raise ValueError(f"Expected 4 fields at record {expected}")
            order, pages, jobs, seconds = map(int, row)
            if order != expected or not 1 <= jobs <= pages <= 1000:
                raise ValueError(f"Invalid order or queue at record {expected}")
            if not 0 <= seconds <= 3600:
                raise ValueError(f"Invalid time at record {expected}")
            rows.append((pages, jobs, seconds))
    if len(rows) != 48:
        raise ValueError("This experiment needs 48 records")
    table = np.asarray(rows, dtype=float)
    return table[:, :2], table[:, 2]


def design(x, model):
    columns = MODELS.index(model)
    return np.column_stack((np.ones(len(x)), x[:, :columns]))


def fit(x, y, model):
    matrix = design(x, model)
    weights, _, rank, _ = np.linalg.lstsq(matrix, y, rcond=None)
    if rank < matrix.shape[1]:
        raise ValueError("Training columns are linearly dependent")
    return weights


def mae(y, predicted):
    if y.shape != predicted.shape or y.ndim != 1 or y.size == 0:
        raise ValueError("Expected matching nonempty vectors")
    return float(np.mean(np.abs(y - predicted)))


def choose(x_train, y_train, x_valid, y_valid):
    weights = {}
    scores = {}
    for model in MODELS:
        weights[model] = fit(x_train, y_train, model)
        predicted = design(x_valid, model) @ weights[model]
        scores[model] = mae(y_valid, predicted)
    best = min(MODELS, key=scores.get)
    return best, weights, scores


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--final", action="store_true", help="evaluate held-out data")
    args = parser.parse_args()
    x, y = load_queue()
    best, weights, scores = choose(x[:24], y[:24], x[24:36], y[24:36])
    for name in MODELS:
        print(f"valid {name} MAE={scores[name]:.3f} s")
    print("selected", best)
    print("weights", " ".join(f"{v:.4f}" for v in weights[best]))
    if not args.final:
        return

    target = y[36:]
    prediction = design(x[36:], best) @ weights[best]
    baseline = design(x[36:], "mean") @ weights["mean"]
    print(f"test mean MAE={mae(target, baseline):.3f} s")
    print(f"test selected MAE={mae(target, prediction):.3f} s")
    for label, part in [("early", slice(0, 6)), ("late", slice(6, 12))]:
        error = prediction[part] - target[part]
        print(f"{label} MAE={mae(target[part], prediction[part]):.3f} s"
              f" bias={np.mean(error):+.3f} s")
    print(f"first prediction={prediction[0]:.2f} actual={target[0]:.0f} s")


if __name__ == "__main__":
    main()
~~~

从上往下读程序。`load_queue` 把 CSV 解析成数值，检查编号连续、列数、页数、任务数和时间。1,000 页、3,600 秒是这次演示选定的输入边界。`design` 用三个有固定顺序的模型名决定取前几列。`x[:, :0]` 是一张保留全部行、包含零个特征的空表，拼上一列 1 就得到了常数模型。

`fit` 只看训练数据。`choose` 依次保存三个模型的系数与验证分数。`min(MODELS, key=scores.get)` 比较字典里尚未舍入的分数。`--final` 只决定是否再算测试指标，不能根据它的输出重新挑选模型。

## 7　先核对验证结果

~~~text
valid mean MAE=14.750 s
valid pages MAE=4.430 s
valid pages+jobs MAE=1.245 s
selected pages+jobs
weights 2.2083 1.9641 4.4349
~~~

读作「在这 12 条验证记录上，同时使用页数与任务数，比只用页数的平均绝对误差少了约 3.19 秒」。只看选择规则就能决定保留第三个方案。把原因和系数记在笔记里。

拿编号 25 复核。它前面有 4 页、1 个任务，实际等待 17 秒。按显示的四位小数计算，

$$
2.2083+4\times1.9641+4.4349=14.4996.
$$

这一次少报约 2.50 秒。单条误差大于验证 MAE 完全可能。MAE 没有承诺每个人的误差上限。手算用的是舍入后的系数，程序用更完整的精度，末位可能略有不同。

## 8　打开测试集，找最容易误导人的一句话

确定方案后，在相同环境中运行

~~~bash
python chapter-36/queue_time.py --final
~~~

前五行和上面的验证记录相同，末尾会增加以下输出。

~~~text
test mean MAE=14.569 s
test selected MAE=3.781 s
early MAE=1.150 s bias=-0.069 s
late MAE=6.413 s bias=-6.413 s
first prediction=20.90 actual=21 s
~~~

**“以后这台打印机的预测误差只有 3.781 秒。”** 这句话哪里不妥？先把 12 条测试记录切成相邻的两半，前后各 6 条。因为两组人数相同，整体平均约为 $(1.150+6.413)/2$。只报一个平均值，就会把后半段持续低估的问题藏起来。

| 测试编号 | 实际等待 | 预测等待，约 | 预测减实际，约 |
| --- | ---: | ---: | ---: |
| 37 | 21 | 20.90 | −0.10 |
| 43 | 62 | 55.81 | −6.19 |
| 45 | 71 | 63.16 | −7.84 |
| 48 | 52 | 47.45 | −4.55 |

还记得开头那一分钟吗？给编号 43 的人报 55.81 秒，他可能会决定留下来。实际要等 62 秒才开始打印。如果他还要拿到文件，自己的印刷时间也没算进去。这说明「预测平均误差」与「能否赶上课」是不同的评价问题。

### 这份模拟数据发生了什么

为方便检查，数据按“3 秒固定开销、每页 2 秒、每个任务 4 秒”再加小幅人为扰动构造。第 43–48 条额外加了 6 秒，模拟设备状态变化。预测时模型看不到这项变化。这里知道原因，是因为我们自己设计了数据。在真实数据中，单靠 6 条误差无法区分设备变慢、任务构成改变和偶然波动。

把“后半段各行都低估”当作一次诊断发现。检查每一条误差的符号，不能仅凭两项指标舍入后相等就断言所有误差都为负。若你准备为这个问题增加预测时可用的新特征，应当另留一段新数据验证改动。

### 三项可以复现的检查

1. 用 `python check_ai.py 36` 运行仓库里的项目检查。再手算一行，避免把代码自身的输出当成唯一依据。
2. 复制整个 `chapter-36` 到一个练习目录，在副本中把某一行改成 2 页、3 个任务。检查能否得到含编号的错误。不要修改原始数据。
3. 在另一份副本里，只把最后 12 行的等待时间各增加 10 秒。理论上五行验证输出应完全不变。若改变了，检查切片和特征。这个实验演示如何查泄漏，改动后的数据不能当作新的独立测试集。

## 9　把结果讲给没有读过代码的人

### 交付清单

- [ ] 保留 `queue.csv`、`queue_time.py`、运行命令和实际使用的 Python、NumPy 版本。
- [ ] 写清楚预测时刻、预测对象、单位、哪些输入在那一刻可见。
- [ ] 记录三段编号、基准线、选择规则和验证结果。单独标出什么时候第一次读到测试成绩。
- [ ] 给出一条失败记录，解释错误对使用者的影响。说明下一次要收集什么新证据。
- [ ] 不记录姓名、学号、文件名或文件内容。真实项目还需考虑时间戳和队列序列是否能间接识别人，按授权范围收集并限制保留时间。
- [ ] 用一个新目录重新运行，并请同学只看说明尝试复现。勿公开在评分的作业。

### 英文摘要示范

> We estimated how long a print job would wait before printing began. We split 48 synthetic records in chronological order into 24 training, 12 validation and 12 test observations. A linear model using both queued pages and job counts had the lowest validation mean absolute error. Its test error averaged 3.78 seconds, compared with 14.57 seconds for the training mean. However, it underestimated every wait in the final six records. Before using such a model in practice, we would collect fresh observations under different operating conditions and check how often it understates long waits.

先把每一句的作用写在旁边。第一句说目标，第二句给切分依据，第三句交代选择，第四句给比较，第五句指出失败，最后一句提出检验办法。做自己的摘要时，合上这段文字，用你自己的运行记录重新组织语言。

### 三分钟口头汇报

| 时间 | 讲什么 | 展示什么 |
| --- | --- | --- |
| 0–30 秒 | 谁会根据这个预测做决定 | 开头的一分钟问题 |
| 30–75 秒 | 到底看得到哪些数据 | 一条 CSV 记录与三段切分图 |
| 75–120 秒 | 为什么选这个方案 | 三个验证分数与基准线 |
| 120–165 秒 | 哪条记录会误导用户 | 编号 43 和后半段的误差 |
| 165–180 秒 | 下一步怎样检验 | 一个可执行的新数据收集计划 |

## 10　五道独立练习

每题 4 分，先独立完成。以下任务只要求对已有项目做分析或在副本中练习。除受控排错实验外，不要把测试集拿回来挑方案。

1. **目标与单位。** 如果用户真正关心的是拿到全部文件的时刻，重新定义目标。列出两个当时可见的新特征和一列会造成泄漏的数据，分别说明理由。
2. **手算基准。** 用训练记录 1–5 当作一份独立小样本，分别求一个使平方误差和最小、一个使绝对误差和最小的常数。把它们用在第 6、7 条上，列出各自 MAE。不要调用拟合函数。
3. **模型能分清两个因素吗？** 构造至少 4 条合法记录，使设计矩阵的任务数列可以由另外两列线性表示。给出两组不同参数产生完全相同预测的例子。修改一条记录让这三列重新线性无关，写出验证方法。
4. **低估的代价。** 设计一项指标，让少报 1 秒的代价是多报 1 秒的两倍。写出公式和 Python 函数，给出两个 MAE 相同、按新规则得分不同的预测向量。用一句英语解释这种选择对用户有什么影响。
5. **实验复核。** 某同学看过最后 12 条数据后给所有预测加一个固定补偿，又用相同 12 条报告进步。指出哪个结论还成立、哪个结论需要新证据。画出下一轮的时间切分，在 80–120 个英文单词里说明你的方案和局限。

**自评**　每题给问题定义或假设 1 分、推理过程 1 分、可核查的计算或例子 1 分、结论与适用范围 1 分。另用[综合试卷](../guide/final-exam.md)独立检查数组、链表、数学和表达能力。这里的分数用于预习复盘，不能换算成 UNSW 的课程成绩。

### 把还会错的题排到接下来两周

| 这次卡在哪里 | 第一周回去做什么 | 第二周用什么复测 |
| --- | --- | --- |
| 访问越界、链表丢节点 | 复习[第 5 章](../chapter-05/README.md)、[第 11 章](../chapter-11/README.md)，手画三个边界输入 | 计时写一个不同的数组函数和一次表头删除 |
| 符号、证明或矩阵形状 | 回看[第 18 章](../chapter-18/README.md)、[第 23 章](../chapter-23/README.md) | 变换条件后再做两道题，逐行写理由 |
| 混淆验证集和测试集 | 复习[第 34 章](../chapter-34/README.md)，把三个集合的作用写成一句话 | 独立画出另一个应用的预测时刻和数据切分 |
| 能运行却讲不清 | 选一个失败样本，向同学讲 60 秒 | 不看脚本，完整讲一次 3 分钟实验 |

[← 第三十五章](../chapter-35/README.md)　·　[综合模拟考 →](../guide/final-exam.md)　·　[36 章目录](../guide/syllabus.md)　·　[学习首页](../README.md)
