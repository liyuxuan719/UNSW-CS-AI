[← 第三十一章 · Python](../chapter-31/README.md)　·　[学习首页](../README.md)　·　[第 17 周计划](../guide/plan.md)　·　[实验源码](arrays.py)　·　[第三十三章 · 概率与统计 →](../chapter-33/README.md)

# 第三十二章　NumPy 与数据处理，少填一格会改变谁的结果？

假设你每天记录两个数字，阅读讲义用了多少分钟，自己动手写程序又用了多少分钟。有一天你忘了开计时器。给漏记的那格填 0，看起来表格整齐了，却把“没记下来”写成了“今天完全没写程序”。如果还拿它去算平均数，会把其他天的比较基准也拉低。

这一章把一张有缺口的小表从头处理到尾。你会学会先在纸上预测每个操作的结果和形状，再用 NumPy 验证。最后，把同一套规则应用到后两天的新数据上。

**第 17 周安排**　周三完成环境和第 1–3 节。周四练习切片、广播和矩阵乘法，完成第 4–7 节。第 8–9 节是可复现的小实验。周五按[第三十一章](../chapter-31/README.md)完成统计器，周末用本章练习核对形状。遇到点积问题可以回到[第十八章](../chapter-18/README.md)。本章的操作还可以对照 [NumPy 官方入门教程](https://numpy.org/doc/stable/user/absolute_beginners.html)复习。

## 1　先跑通一个最小实验

NumPy 是用于数值计算的 Python 库。它的核心对象叫 `ndarray`，也就是多维数组（multidimensional array）。先确认 Python 能在你选定的环境里找到它。

下面以 Linux、macOS 或 WSL 为例。如果你在上一章已经创建了虚拟环境（virtual environment），进入同一工作目录并激活即可，跳过创建步骤。建议用 Python 3.11 或更新版本，示例使用 Python 3.9 及以上语法和 NumPy 1.24 及以上接口。首次安装需要联网。

~~~bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install "numpy>=1.24"
python -c "import sys, numpy as np; print(sys.executable); print(np.__version__)"
~~~

最后两行输出依次是 Python 解释器的位置和 NumPy 的版本。路径应该指向刚才选定的环境。安装成功后把下面的片段写进 `practice.py`，用 `python practice.py` 运行。后面的片段默认接着这个文件往下写。预测会报错的片段可单独试，别把它们留在主文件里。

~~~python
import numpy as np

row = [10, 30]
a = np.array(row, dtype=np.float64)
print(row * 2)
print(a * 2)
print(a.shape, a.ndim, a.size, a.dtype)
~~~

~~~text
[10, 30, 10, 30]
[20. 60.]
(2,) 1 2 float64
~~~

Python 列表乘 2 会把整段内容重复一次。这里的数组乘 2 会把每个数分别翻倍，叫逐元素运算（element-wise operation）。输出里 `20.` 代表浮点数 20.0。`np` 是我们给模块起的简写。

如果看见 `ModuleNotFoundError: No module named 'numpy'`，先查看 `python -m pip --version` 和解释器路径，再检查编辑器所选的解释器是否一致。也不要把自己的文件叫 `numpy.py`，否则导入时可能先找到它。结束练习可运行 `deactivate`。

## 2　看懂一个数组，先读行和列的含义

实验使用五条虚构记录。前 3 天供我们制定规则，后 2 天先留起来，用来观察规则碰到新数据时会发生什么。

| 用途 | 天数 | 阅读分钟 | 编程分钟 |
| --- | --- | ---: | ---: |
| 训练 | 周一 | 10 | 30 |
| 训练 | 周二 | 30 | 未记录 |
| 训练 | 周三 | 50 | 70 |
| 验证 | 周四 | 90 | 未记录 |
| 验证 | 周五 | 未记录 | 20 |

每行表示一个样本（sample），这里就是一天。每列是一项特征（feature），这里分别是阅读和编程时间。天数作为行的标识保留在旁边，不放进这两个数值特征里。把前 3 天抄进 Python。

~~~python
train = np.array([
    [10, 30],
    [30, np.nan],
    [50, 70],
], dtype=np.float64)
valid = np.array([[90, np.nan], [np.nan, 20]], dtype=np.float64)

print(train.shape, train.ndim, train.size, train.dtype)
print(train[2, 1])
~~~

第一行输出 `(3, 2) 2 6 float64`，第二行输出 `70.0`。

| 属性 | 英文 | 用手指怎么数 |
| --- | --- | --- |
| `shape` | shape，形状 | 先数行，再数列，共 3 行、2 列 |
| `ndim` | number of dimensions，维数 | 分别要给出行、列两个下标才能精确选中一个数 |
| `size` | number of elements，元素总数 | $3\times2=6$，漏记的格子也占位置 |
| `dtype` | data type，元素类型 | 此处每个位置按 64 位浮点数存储 |

`np.nan` 表示特殊的浮点值 NaN（not a number）。我们在这张表里用它标记缺失值（missing value）。普通整数数组没有表示 NaN 的位置，强行往里填 NaN 会失败。选类型也要看范围，例如用 8 位无符号整数存分钟，连 300 都无法正确表示。

一个二维数组需要每行同样长。`[[10, 30], [30], [50, 70]]` 把缺失的格子直接删掉，第二行只剩一项，已经不能保证列对齐。留出位置，再标记未知，才知道漏的是哪一列。

## 3　从“拿一个数”到“拿一列”

### 先数轴，再写下标

轴（axis）给维度编了号。二维表里轴 0 是行索引变化的方向，轴 1 是列索引变化的方向。和 C 一样，第一个下标是 0。

~~~text
              阅读      编程
列下标           0         1       → 轴 1
行下标 0        10        30
       1        30       NaN
       2        50        70
       ↓ 轴 0
~~~

`train[2, 1]` 先找到下标为 2 的行，再拿下标为 1 的列。对照第二节的表，就是周三编程 70 分钟。

切片（slice）写成 `开始:结束:步长`，算开始位置，通常不算结束位置。完整的 `:` 表示整条轴。每个位置写一个普通整数就固定这一轴，写切片则保留它。

| 表达式 | 取出的内容 | 结果形状 |
| --- | --- | --- |
| `train[0]` | 周一两个数 | `(2,)` |
| `train[0:1]` | 保留成一行的周一记录 | `(1, 2)` |
| `train[:, 0]` | 每天的阅读时间 | `(3,)` |
| `train[:, 0:1]` | 保留为一列的阅读时间 | `(3, 1)` |
| `train[::2, :]` | 周一和周三 | `(2, 2)` |
| `train[-1, 1]` | 最后一天的编程时间 | `()`，标量 |

`(3,)` 末尾的逗号是 Python 单元素元组的语法。这个一维向量还没有行或列的方向。转置（transpose）`v.T` 对它不会产生新的轴。想要列向量，可用 `v[:, None]` 或 `v.reshape(-1, 1)`。这里 `None` 插入长度为 1 的新轴，`-1` 让 NumPy 根据总元素数推断这一维。

~~~python
v = train[:, 0]
print(v.shape, v.T.shape)
print(v[None, :].shape, v[:, None].shape)
print(train.T.shape)
~~~

~~~text
(3,) (3,)
(1, 3) (3, 1)
(2, 3)
~~~

改变形状（reshape）要守住元素总数。`train.reshape(2, 3)` 可以运行，但它按默认顺序把原有的数字重新分成两排，未必还保留“一天一行”的意思。`train.T` 则让原来的每一列变成一行。二者形状相同，数值排列不同。请手画两张表对照。

## 4　一列数字究竟有几份？

想把周一阅读时间暂时改成 999，试试看异常值会怎样影响均值。先复制原表，再做下面的实验。

~~~python
scratch = train.copy()
view = scratch[:, 0]
saved = scratch[:, 0].copy()
picked = scratch[[0, 2], 0]
view[0] = 999

print(scratch[0, 0], saved[0], picked[0], train[0, 0])
print(np.shares_memory(scratch, view))
~~~

第一行是 `999.0 10.0 10.0 10.0`，第二行是 `True`。可以把视图（view）想成在同一张纸上盖了一块有开窗的纸板，透过窗口改了数字，原纸就变了。副本（copy）像另复印了一张纸。

- `other = scratch` 让两个名字指向同一个数组对象。
- 普通切片 `scratch[:, 0]` 是原数据的视图。切片本身并未复制那一列。
- `.copy()` 给这张数值表分配独立存储空间。
- 用整列下标列表或布尔数组读取属于高级索引（advanced indexing），如 `scratch[[0, 2], 0]`，读出的数组是副本。

还有一个微妙之处。直接写 `scratch[[0, 2], 0] = 5`，NumPy 会在原数组的指定位置完成赋值。如果先把高级索引的读取结果存进变量，再改那个变量，改动只落在副本上。分开写这两种操作并打印 `scratch`，比只背“高级索引返回副本”更有用。

## 5　平均值到底沿哪条轴算？

> Compute the mean of each feature over the training days, ignoring missing entries. Keep one value per feature.

题目让我们忽略缺失项，跨训练日求每项特征的平均值。先在脑海里圈出要保留的东西。想让两列留下来，就把三行压缩掉。行的编号是轴 0，所以写 `axis=0`。

$$
\bar{x}_{\text{read}}=\frac{10+30+50}{3}=30,\qquad
\bar{x}_{\text{code}}=\frac{30+70}{2}=50.
$$

注意第二个分母是 2。周二没记录，不能假装已经测到了 0 分钟。一个真实的 0 分钟仍应占分母的一份。

~~~python
missing = np.isnan(train)
print(missing)
print(np.sum(~missing, axis=0))
print(np.nanmean(train, axis=0))
print(np.nanmean(train, axis=1))
print(np.nanmean(train, axis=0, keepdims=True).shape)
~~~

~~~text
[[False False]
 [False  True]
 [False False]]
[3 2]
[30. 50.]
[20. 30. 60.]
(1, 2)
~~~

`np.isnan` 把每个格子转成真或假的标记。这样一张选择位置的表叫布尔掩码（Boolean mask）。`~missing` 将每个布尔值反过来，求和时 True 算 1，False 算 0。不要用 `train == np.nan` 找缺口，NaN 连与自己比较相等都得到假。

普通 `np.mean` 遇到 NaN 时，包含它的那组结果也会是 NaN。`np.nanmean` 会略过它。先检查每列是否至少有一次有效记录。整列都缺时，均值没有定义，盲算只能得到警告和 NaN。

`axis=1` 保留日期，沿列方向压缩，每天留下一个数。第二天的结果是 30，因为这行只有一项有效值。它并不说明那天两项活动总共用了 60 分钟。若稍后还想沿原轴对齐，`keepdims=True` 可以保留一个长度为 1 的维度。

## 6　广播，如何让两份不同形状的数据一起运算？

你想知道每天的阅读、编程时间各自比平均数多多少。对于完整的一行 $[10,30]$，减去列均值 $[30,50]$，得到 $[-20,-20]$。对每行做同一件事，NumPy 可以用广播（broadcasting）自动对齐。

~~~text
原始表       (3, 2)
列均值          (2,)   从右对齐，缺的左侧轴按 1 处理
结果         (3, 2)
~~~

对齐后，每对长度要么相等，要么其中一个为 1，长度 1 的轴会按另一侧长度参与运算。这个规则不要求先在内存里复制三份均值。

下面先用已知列均值填缺口，再把各列减去它们的均值，得到中心化（centering）后的数据。

~~~python
means = np.nanmean(train, axis=0)
full = np.where(np.isnan(train), means, train)
centered = full - means
print(full)
print(centered)
print(centered.sum(axis=0))
~~~

~~~text
[[10. 30.]
 [30. 50.]
 [50. 70.]]
[[-20. -20.]
 [  0.   0.]
 [ 20.  20.]]
[0. 0.]
~~~

`np.where(条件, 条件真时的值, 条件假时的值)` 逐格选择。第二行第二列缺失，于是选均值向量的第二个数 50。其他格子复制原值。这一写法返回新数组，原来的缺口依然能检查。

### 更危险的是没报错，却减错了方向

若要每行减去**该行自己的均值**，行均值长度为 3，形状 `(3,)`。与 `(3, 2)` 从右对齐，3 和 2 对不上，程序会报 `ValueError`。把行均值保留成 `(3, 1)` 后就能逐行广播。

~~~python
row_mean = full.mean(axis=1, keepdims=True)
by_day = full - row_mean
print(row_mean.shape)
print(by_day.sum(axis=1))
~~~

你应该看到 `(3, 1)` 和 `[0. 0. 0.]`。如果恰好拿一张两行两列的表，错误的 `(2,)` 也能广播成功。比如

$$
B=\begin{pmatrix}2&4\\10&14\end{pmatrix}.
$$

两行均值是 3 和 12。直接减去一维数组 `[3, 12]`，第一行会算成 $[2-3,4-12]=[-1,-8]$。你真正想要的是 $[2-3,4-3]=[-1,1]$。检查每行的和是否接近零，就能找出这个方向错误。

## 7　乘法有两种，先写出结果想要几个数

我们自己设计一个指标。把阅读时间乘 0.25，把编程时间乘 0.75，最后相加。权重（weight）只是练习用的约定，分数不代表真实学习质量。

设数据表有 $n$ 行、$d$ 列，权重向量有 $d$ 个元素。每一行和权重作点积（dot product），得到该行的分数。

$$
s_i=\sum_{j=1}^{d} X_{ij}w_j .
$$

公式中编号从 1 开始，Python 的列编号从 0 开始。第一行的结果是 $10\times0.25+30\times0.75=25$。

~~~python
weights = np.array([0.25, 0.75])
parts = full * weights
scores = full @ weights
print(parts.shape, scores.shape)
print(scores)
np.testing.assert_allclose(parts.sum(axis=1), scores)
~~~

`parts` 的形状为 `(3, 2)`，每一格保留各自的贡献。`scores` 的形状为 `(3,)`，三个数分别是 25、45、65。`@` 表示矩阵乘法（matrix multiplication），这里它已经把同一行的乘积加起来了。最后一句在两种结果不够接近时会报告错误，成功时不额外打印。

如果有两套评分规则，就把两份权重各排成一列。

~~~python
W = np.array([[0.25, 0.50], [0.75, 0.50]])
print(full @ W)
~~~

~~~text
[[25. 20.]
 [45. 40.]
 [65. 60.]]
~~~

纸上先写 $(3,2)@(2,2)\to(3,2)$。中间的 2 表示特征数相同，外面的 3 和 2 表示 3 天、每一天有 2 个分数。若只想保留一列输出，`full @ weights[:, None]` 的形状为 `(3, 1)`。对比一维的 `scores`，两者数值逐项相同，参与下一次广播的方式却会不同。

## 8　周四实验，规则只能从已经看过的天数中学

把周一至周三当训练集（training set），周四、周五当验证集（validation set）。想象现在是周三晚上，只能根据过去制定补值规则。把缺失项用观察到的列均值补上，称为均值填补（mean imputation）。

- 拟合（fit）时只看训练集，保存列均值 $[30,50]$。
- 变换（transform）时，训练和验证都使用同一份已保存的均值。
- 周四 $[90,?]$ 变成 $[90,50]$，周五 $[?,20]$ 变成 $[30,20]$。权重固定后，分数应该分别是 $60$ 和 $22.5$。

若先混合五天再算均值，阅读均值会变成 $(10+30+50+90)/4=45$，编程均值变成 $(30+70+20)/3=40$。周二漏记的时间会被周五的记录改写。这种让未来或留出数据参与规则制定的情况，叫数据泄漏（data leakage）。即便没有看答案列，预处理仍可能泄漏信息。

下面是完整的 [arrays.py](arrays.py)。它假设每次输入为两列数值，时间以分钟为单位，允许 `np.nan` 表示缺失，每个已填格子独立检查 0 到 1,440 的范围。它不检查两项活动是否同时发生。若业务约定两项不能重叠，还需要另查每日合计。

~~~python
"""A two-column NumPy lab. Run with Python 3.9+ and NumPy 1.24+."""

import numpy as np


def minutes_table(data):
    x = np.asarray(data, dtype=np.float64)
    if x.ndim != 2 or x.shape[1] != 2:
        raise ValueError("expected two columns")
    if np.isinf(x).any() or (x < 0).any() or (x > 1440).any():
        raise ValueError("minutes out of range")
    return x


def fit_means(training):
    x = minutes_table(training)
    if np.isnan(x).all(axis=0).any():
        raise ValueError("empty training column")
    return np.nanmean(x, axis=0)


def fill_missing(data, means):
    x = minutes_table(data)
    m = np.asarray(means, dtype=np.float64)
    if m.shape != (2,) or not np.isfinite(m).all():
        raise ValueError("expected two finite means")
    if (m < 0).any() or (m > 1440).any():
        raise ValueError("means out of range")
    return np.where(np.isnan(x), m, x)


def main():
    train = [[10, 30], [30, np.nan], [50, 70]]
    valid = [[90, np.nan], [np.nan, 20]]
    means = fit_means(train)
    clean_train = fill_missing(train, means)
    clean_valid = fill_missing(valid, means)
    weights = np.array([0.25, 0.75])
    print("Means:", means.tolist())
    print("Train:", clean_train.tolist())
    print("Valid:", clean_valid.tolist())
    print("Centered:", (clean_valid - means).tolist())
    print("Scores:", (clean_valid @ weights).tolist())


if __name__ == "__main__":
    main()
~~~

将文件保存到本章目录。激活环境后，在文件所在目录运行。

~~~bash
python arrays.py
~~~

~~~text
Means: [30.0, 50.0]
Train: [[10.0, 30.0], [30.0, 50.0], [50.0, 70.0]]
Valid: [[90.0, 50.0], [30.0, 20.0]]
Centered: [[60.0, 0.0], [0.0, -30.0]]
Scores: [60.0, 22.5]
~~~

`np.asarray` 会把输入整理为指定类型的数组，有时可以直接复用原本的内存。因此两个函数都只读输入，填补交给产生新结果的 `np.where`。`np.isnan(x).all(axis=0)` 判断哪些列全是缺失，外面的 `.any()` 再询问是否至少有一列出了问题。

均值填补还会让数据向中间聚拢，掩盖本来的差异。特别忙的日子若更容易忘记开计时器，记录到的样本就可能有偏。实际分析中应保留缺失标记，查清缺失原因，并在同一验证集上对照不同做法。

## 9　验收，改一个条件观察谁受影响

在同一目录新建 `verify.py`。导入 `arrays` 时，程序只会定义函数，主程序受 `if __name__ == "__main__"` 保护。

~~~python
import numpy as np
from arrays import fit_means, fill_missing

x = np.array([[10, 30], [30, np.nan], [50, 70]])
m = fit_means(x)
fixed = fill_missing(x, m)
np.testing.assert_allclose(m, [30, 50])
np.testing.assert_allclose(fixed.mean(axis=0), m)
assert np.isnan(x[1, 1])
assert not np.shares_memory(fixed, x)
~~~

先运行一次。再把项目里周四的 90 改成 900。运行修改过的项目时，第一行 `Means` 和第二行 `Train` 应保持不变，周四的分数应该变。如果前两行受影响，就沿着函数参数追查训练和验证是否混在了一起。

最后在 `verify.py` 末尾单独尝试 `fit_means([[1, np.nan], [2, np.nan]])`，确认看到 `ValueError: empty training column`。不要把这个故意失败的调用混进正常验收。

## 10　五道独立练习

每题 20 分。先在纸上写预测，再在新的文件里验证。请保存原始输入、输出和解释，暂不附答案。

1. **形状。** 令 `A = np.arange(12).reshape(3, 4)`。手写 `A[1:, ::2]`、`A[:, 2]`、`A[:, 2:3]`、`A.T[0]` 的值和形状。用一句英文说明中间两项的区别。
2. **共享内存。** 重新建立上题的 `A`。顺次执行 `b = A[1:, 1:3]`、`c = A[[1, 2], 1:3]`、`b[0, 0] = -9`、`c[1, 1] = -8`。写出三个数组的最终值，再用函数检查哪些对象共享内存。
3. **广播。** 给定 `X = np.array([[3., 9.], [5., 7.]])`，一个同学执行 `X - X.mean(axis=1)`，认为每一行都会以零为中心。手算程序结果，判断说法，写出能在任意非空行列数下正确执行逐行中心化的表达式，并设计一个能暴露问题的新输入。
4. **两套指标。** 原始记录为 $[8,12,4]$ 和 $[16,0,20]$。规则甲的权重为 $[0.2,0.5,0.3]$，规则乙为 $[0.5,0.5,0]$。把两个指标写成一次矩阵乘法，标出各形状，手算所有结果，并用逐元素运算独立核对。
5. **新数据。** 训练表是 `[[0, 60], [40, np.nan], [20, 30]]`，验证表是 `[[np.nan, 90], [80, np.nan]]`。按本章规则填补。改变验证集一个观测值，写测试证明训练规则未变。再构造三种程序应拒绝的输入，分别说明原因。

**自评**　第 1 题数值和形状各 8 分、英文 4 分。第 2 题最终数组 12 分、共享关系与验证 8 分。第 3 题手算 6 分、修正和理由 8 分、新例 6 分。第 4 题建模 6 分、结果 8 分、双重核验 6 分。第 5 题填补 8 分、隔离检验 6 分、异常输入 6 分。

下一章会用到同样的提问习惯。计算平均数时要明确分母里有哪几天，计算条件概率时也要先圈出分母里有哪些样本。

[← 第三十一章 · Python](../chapter-31/README.md)　·　[学习首页](../README.md)　·　[第 17 周计划](../guide/plan.md)　·　[实验源码](arrays.py)　·　[第三十三章 · 概率与统计 →](../chapter-33/README.md)
