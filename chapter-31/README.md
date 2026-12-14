[← 第三十章 · 软件工程](../chapter-30/README.md)　·　[学习首页](../README.md)　·　[第 17 周计划](../guide/plan.md)　·　[项目源码](scores.py)　·　[第三十二章 · NumPy →](../chapter-32/README.md)

# 第三十一章　从 C 到 Python，同一份成绩单能拿到一样的结果吗？

你把 `49 50 51` 交给两位同学。第一位按[第六章的 C 程序](../chapter-06/functions.c)统计，另一位拿 Python 重写。两人都说“有两个人达标”。现在把输入纸条换成空白，再换成只写着 `0` 的纸条。他们还会给出一样的结果吗？

这一章先保留原来的问题和判断标准，只换编程语言。这样，当结果不同时，你就能追查是哪一层发生了变化。这个习惯在以后把手算公式翻译成 NumPy 运算时也很管用。

| 第 17 周 | 任务 | 做到哪一步算完成 |
| --- | --- | --- |
| 周一 | 第 1–3 节 | 会运行脚本，能画出名字、列表和字典的关系 |
| 周二 | 第 4–6 节 | 会拆函数，读文本文件，区分空输入、格式错误与文件不存在 |
| 周三、周四 | 第 7 节和[下一章](../chapter-32/README.md) | 知道用的是哪个解释器，能在同一环境里运行 NumPy |
| 周五 | 第 8 节 | 在空文件里重写统计器，再对照参考实现 |
| 周六、周日 | 第 9、10 节 | 比对五组输入，讲清除法、输入边界和下一章的数据形状 |

## 1　先跑起来，看清程序是谁在执行

前面几章写 C 时，你先用 `cc` 生成一个可执行文件，再运行它。平时运行 Python 脚本（script）时，直接把源文件的路径交给 Python 解释器（interpreter）。常见的 CPython 实现会在内部把源代码编译成字节码（bytecode）再执行。你不用手工生成 `./a.out`。

在 Linux、macOS 或 WSL 的终端打开解压后的资料包根目录。这里应当能看到 `chapter-06` 和 `chapter-31` 两个目录。建议使用 Python 3.11 或更新版本。本章项目只用标准库（standard library）。

~~~bash
pwd
ls chapter-31
python3 --version
python3 -c "print(49 + 1)"
printf '49 50 51\n' | python3 chapter-31/scores.py
~~~

`-c` 后面跟一小段要执行的程序，应该打印 50。最后一行的竖线是管道（pipe），把左边打印的文本送到右边的标准输入。程序应当给出

~~~text
Passed: 2
Min: 49
Max: 51
~~~

在 Windows PowerShell 里，可以先用 `py --version`，再运行 `"49 50 51" | py chapter-31/scores.py`。后面的终端代码以 Linux、macOS 或 WSL 为例。

**只有光标在闪怎么办？** 如果直接运行 `python3 chapter-31/scores.py`，程序会等待输入结束。敲回车只结束了一行，你还可以继续输入。想交卷，在 Linux 或 macOS 的空行上按 Ctrl+D，Windows 控制台一般用 Ctrl+Z 再按回车。管道左边的程序退出时，输入流也会结束，这就是为什么上面的命令不需要再按键。

想试后面的片段，可以在根目录新建 `practice.py`，保存一个片段，再运行 `python3 practice.py`。每节开头的例子都能从头运行。别把终端命令也写进 Python 文件。

## 2　同一行算式，在两种语言里怎么算？

~~~python
raw = "50"
score = int(raw)
passed = score >= 50

print(type(raw).__name__, type(score).__name__, type(passed).__name__)
print(raw + "1")
print(score + 1)
print(passed)
~~~

第一行输出 `str int bool`，后面三行分别是 `501`、`51`、`True`。相同的 `+` 在字符串（string）上表示拼接，在整数（integer）上表示加法。输入框和文件交给你的 `"50"` 仍是文本。只有转换之后，你才在用整数计算。直接做 `raw + 1` 会遇到类型错误（TypeError）。

Python 的名字像贴在对象上的标签。写 `score = 50`，把名字 `score` 绑定到一个整数对象。下一行若写 `score = "50"`，这个名字又指向了字符串对象。对象有自己的类型，名字可以重新绑定。做计算前，先看看标签贴在哪里。

### 除法里最值得测的是负数

| 表达式 | 结果 | 规则 |
| --- | ---: | --- |
| C11 的 `7 / 3` | 2 | 两个整数相除，向零截断 |
| Python 的 `7 / 3` | 约 2.3333 | 这里的结果是浮点数 |
| Python 的 `7 // 3` | 2 | 向下取整（floor division） |
| C11 的 `-7 / 3` | −2 | 向零截断 |
| Python 的 `-7 // 3` | −3 | 取不大于精确商的最大整数 |
| C11 的 `-7 % 3` | −1 | 配合向零截断的商 |
| Python 的 `-7 % 3` | 2 | 配合向下取整的商 |

把负数画在数轴上。精确的商在 −3 和 −2 之间，向零靠近会走到 −2，向下取整会走到 −3。再把“被除数等于除数乘以商再加余数”写出来。

~~~text
C11      −7 = 3 × (−2) + (−1)
Python   −7 = 3 × (−3) + 2
~~~

核对 Python 的商和余数可以运行 `print(divmod(-7, 3))`。如果在处理整秒、天数或偏移量时需要模仿 C，先说明方向。为了避免大整数先转浮点数损失精度，可以对绝对值做整数除法，再根据符号决定是否取负。除数为零必须单独处理。写 C 测试时还要确保数学结果在所用整数类型范围内。

### 从 C 的花括号换到缩进

~~~python
score = 49
if score >= 50:
    print("Pass")
else:
    print("Try again")
print("Recorded")
~~~

在 `if` 和 `else` 末尾写冒号，下一层统一缩进四个空格。最后一行退回原来的位置，两个分支走完都会执行它。故意把最后一行向右缩进四个空格，再分别试 49 和 50。代码可能仍然合法，但程序的行为已经变了。

## 3　名单用列表，报表用字典

列表（list）像一排按顺序摆开的夹子。每个位置夹着对一个对象的引用（reference）。可以追加元素，可以重复，仍从下标 0 开始。

~~~python
scores = [49, 50]
scores.append(51)
print(len(scores), scores[0], scores[-1])
print(scores[1:3])

passed = 0
for score in scores:
    if score >= 50:
        passed += 1
    print(score, passed)
~~~

第一行输出 `3 49 51`。`scores[-1]` 是最后一项，空列表取它会报错。C 数组不能照搬这种负下标用法。`scores[1:3]` 是切片（slice），取下标 1 和 2，打印 `[50, 51]`。右端点 3 不取。循环里第二个 `print` 与 `if` 对齐，每一轮都能看到当前状态。

| 取到的 score | 进入本轮时的 passed | 是否加 1 | 打印的两个数 |
| ---: | ---: | --- | --- |
| 49 | 0 | 否 | `49 0` |
| 50 | 0 | 是 | `50 1` |
| 51 | 1 | 是 | `51 2` |

只需要值就写 `for score in scores`。需要同时标记位置时用 `for i, score in enumerate(scores)`。若写 `for i in range(3)`，变量依次取得 0、1、2，右边的 3 同样不包括在内。

### 把名字复制一遍，原表为什么变了？

~~~python
original = [49, 50]
alias = original
separate = original[:]
alias[0] = 90
print(original)
print(separate)
~~~

~~~text
赋值之后
original ──┐
           ├──► [49, 50]
alias ─────┘
separate ─────► [49, 50]
~~~

改完会打印 `[90, 50]` 和 `[49, 50]`。`alias` 是同一张表的另一个名字。列表切片 `original[:]` 会创建新的外层列表，这叫浅复制（shallow copy）。如果列表里装的又是列表，内层仍可能共享。下一章里 NumPy 的基本切片还可能共享底层数据，所以换容器时要重新检查复制规则。

### 字典让每个结果自带名字

~~~python
scores = [49, 50, 51]
report = {"passed": 2, "min": min(scores), "max": max(scores)}
print(report["min"])
report["count"] = len(scores)
print(report.get("missing", 0))
for key, value in report.items():
    print(key, value)
~~~

字典（dictionary，`dict`）把键（key）和对应的值（value）放在一起。`report["min"]` 取到 49。给新键 `count` 赋值会增加一项，给已有的键赋值会替换原值。`.items()` 让循环每次取到一对键和值。

`report.get("missing", 0)` 在键缺失时返回默认值 0，并不会自动把键插入字典。对于原本就必须存在的字段，直接用方括号更容易发现拼写问题。若把 `passed` 误写成 `pased`，直接索引会触发 `KeyError`，在成绩报告里凭空补一个 0 反而会误导读者。

## 4　把统计写成一个可以重复调用的函数

~~~python
def count_passes(scores, threshold=50):
    passed = 0
    for score in scores:
        if score >= threshold:
            passed += 1
    return passed


marks = [49, 50, 51]
print(count_passes(marks))
print(count_passes(marks, threshold=51))
~~~

`def` 定义函数（function），括号里的 `threshold` 是形参（parameter）。调用时不写它，就采用默认值 50。第二次调用显式传入 51，结果从 2 变成 1。`passed` 是局部变量（local variable），每次调用都从 0 开始。

把 `return passed` 向右移一层，函数会在第一次循环后就返回 0。若传入空列表，循环一次也不执行，函数走到末尾就返回 `None`。再试着把 `return passed` 替换为 `print(passed)`。屏幕上会出现数字，但调用者拿到的仍然是 `None`。打印给人看和把值交给下一步计算，是两项不同的工作。

在函数内部做 `scores.append(80)` 会改到调用者传入的列表。执行 `scores = [80]` 则把函数内的名字重新绑定到新对象。可以把这两条语句分别写入两个临时函数，调用后打印外面的 `marks` 验证。写统计函数前先定一条约定，调用结束后原来的成绩顺序应当保留。

## 5　从读一行文件过渡到读任意多行

先在自己的练习目录里新建一个 `marks.txt`，只填两行虚构成绩。

~~~text
80 0
50   50 100
~~~

下面的程序从当前工作目录打开这个文件。`with` 语句让程序在离开这一段时关闭它，即使中途发生异常也会执行清理。

~~~python
with open("marks.txt", "r", encoding="utf-8") as stream:
    for number, line in enumerate(stream, start=1):
        print(number, repr(line), line.split())
~~~

文件以换行结尾时，第二轮输出会是

~~~text
2 '50   50 100\n' ['50', '50', '100']
~~~

`repr(line)` 能显示不容易看见的换行符。`line.split()` 不传分隔符时，根据连续空白切成若干字符串，空行得到空列表。相反，`line.split(" ")` 只按单个空格切，两个连续空格之间还可能冒出空字符串。项目选择前者。

现在把文件换成 `sys.stdin`，它也是能按行读取的流（stream）。这就让函数既能接收键盘输入，也能处理文件重定向。在包含 `chapter-31` 和 `marks.txt` 的根目录试一次。

~~~bash
python3 chapter-31/scores.py < marks.txt
echo $?
~~~

`<` 由 shell 处理，程序本身仍读取标准输入。`echo $?` 查看上一条命令的退出状态（exit status），要紧跟在程序后面执行。这份输入应输出达标人数 4、最低分 0、最高分 100，退出状态 0。

## 6　出错时，在哪一层告诉读者？

~~~python
def read_mark(word):
    value = int(word)
    if not 0 <= value <= 100:
        raise ValueError("Out of range")
    return value


for word in ["50", "abc", "101", "0"]:
    try:
        print(read_mark(word))
    except ValueError as error:
        print("Check this entry", repr(word), error)
~~~

按顺序追踪。`"50"` 能转换并通过范围检查。`"abc"` 在 `int` 里触发值错误（ValueError）。`"101"` 能转成整数，却违反成绩范围，所以由 `raise` 主动抛出同类异常（exception）。两个异常都被 `except` 接住，最后一轮仍会打印 0。

这个小实验的目的在于找出每一项错误，所以把 `try` 放在循环内部。正式统计器采用另一项约定，发现第一条非法输入就停止，避免把一部分数据包装成全班成绩。因此第 8 节会把异常处理放在整个读入过程外面。

| 最后一行提示 | 先看哪里 | 最小复查动作 |
| --- | --- | --- |
| `IndentationError` | 报错行和前一行 | 检查冒号和缩进层级，统一使用空格 |
| `TypeError` | 两侧对象的类型 | 打印 `type(x)`，检查是否忘记转换 |
| `IndexError` | 列表长度与下标 | 先试空列表，再试单项列表 |
| `KeyError` | 字典里的键 | 对照 `report.keys()` 和接口定义 |
| `ValueError` | 传进函数的内容 | 打印 `repr(word)`，保留原来的空白 |
| `FileNotFoundError` | 相对路径的起点 | 在终端用 `pwd` 和 `ls` 查当前目录 |

看到报错堆栈（traceback）时先读最后一行，找到异常类型和消息，再往上找自己文件中的行号。不要把所有异常都接住后直接忽略。程序拼错了键和用户输错了分数，修复方法完全不同。

## 7　给后面的 AI 实验准备独立环境

项目需要的第三方包（package）可能依赖不同版本。虚拟环境（virtual environment）可以给这个项目准备自己的解释器入口和包目录。把环境放在资料包根目录，后面几章共用它。

~~~bash
python3 -m venv .venv
source .venv/bin/activate
python -c "import sys; print(sys.executable)"
python -m pip --version
python chapter-31/scores.py < marks.txt
~~~

第一行只需创建一次。以后打开新终端，回到此目录并重新执行第二行。路径应指向 `.venv` 里面。`python -m pip` 用当前选中的 Python 调用包管理工具 pip，可以降低把依赖装到其他环境的风险。使用 VS Code 时，在命令面板选择 **Python: Select Interpreter**，核对路径。结束练习后运行 `deactivate` 可以退出已激活的环境。

在 Windows PowerShell 里，先执行 `py -m venv .venv`，然后直接运行 `.\.venv\Scripts\python.exe -m pip --version`。同样可以把之后命令中的 `python` 换成这个可执行文件的路径，无需激活脚本。

本章的 `sys` 和 `re` 已随 Python 提供。第三十二章需要额外安装 NumPy，再按[该章第 1 节](../chapter-32/README.md)操作。提交自己项目时，把 `.venv/` 放入 `.gitignore`，让别人根据依赖说明创建适合自己电脑的环境。

## 8　周五项目 · 按第六章的约定写一个 Python 统计器

> Read up to 300 integer scores separated by whitespace. Count the scores at or above 50 and report the minimum and maximum. Reject the first invalid entry.

把三个短语圈起来。`up to 300` 包含第 300 项，`at or above` 包含 50，`separated by whitespace` 要求相邻的成绩之间有空白。这里的 50 是项目自定的统计阈值。

先独立写四个函数。`parse_score` 负责一项输入，`read_scores` 管理整个读入过程，`summarize` 只接收已验证、非空的成绩列表，`main` 负责打印和返回退出状态。正常时打印三行。空输入打印 `No scores`，不合法的单项打印 `Invalid score`，第 301 个合法成绩打印 `Too many scores`。三种错误都返回 1。

### 参考实现

在自己的副本里对照 [scores.py](scores.py)。如果第一遍看不懂第一项检查，先从 `main` 往上读，等能说出每个函数的作用再回来看。

~~~python
import re
import sys

CAPACITY = 300
PASS_MARK = 50


def parse_score(token):
    if re.fullmatch(r"[+-]?[0-9]+", token) is None:
        raise ValueError("Invalid score")
    digits = token.lstrip("+-").lstrip("0") or "0"
    if len(digits) > 3:
        raise ValueError("Invalid score")
    score = int(digits)
    if token.startswith("-"):
        score = -score
    if not 0 <= score <= 100:
        raise ValueError("Invalid score")
    return score


def read_scores(stream):
    scores = []
    for line in stream:
        for token in line.split():
            score = parse_score(token)
            if len(scores) >= CAPACITY:
                raise ValueError("Too many scores")
            scores.append(score)
    if not scores:
        raise ValueError("No scores")
    return scores


def summarize(scores):
    passed = 0
    for score in scores:
        if score >= PASS_MARK:
            passed += 1
    return {"passed": passed, "min": min(scores), "max": max(scores)}


def main():
    try:
        scores = read_scores(sys.stdin)
    except (OSError, UnicodeError):
        print("Invalid score")
        return 1
    except ValueError as error:
        print(error)
        return 1
    result = summarize(scores)
    print("Passed:", result["passed"])
    print("Min:", result["min"])
    print("Max:", result["max"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
~~~

### 从 `+0050` 看清每一层

1. `re.fullmatch` 用正则表达式（regular expression）核对完整字符串。`[+-]?` 接受零个或一个正负号，`[0-9]+` 要求至少一位 ASCII 数字。`50.0` 和 `5_0` 都不符合本题格式。Python 的 `int("5_0")` 单独使用会得到 50，这就是额外核对格式的原因。
2. `lstrip("+-")` 去掉左端符号，再用 `lstrip("0")` 去掉前导零。`+0050` 留下 `"50"`。如果一项全是零，第二步会得到空字符串，`or "0"` 就提供一个可转换的零。符号仍能从原来的 `token` 找回。
3. 去掉前导零后，超过三位的一定不在 0–100 内，所以先拒绝，再转整数。这里先控制有效位数，也能避免对非常长的数字串直接调用 `int`。对 `-0` 再取负，结果仍是整数 0。
4. `read_scores` 先验证这个词，再检查是否还有位置，最后追加。列表 `[0]` 有一个元素，作为条件判断为真。空列表 `[]` 才会触发这里的 `No scores`。因此真正的零分不会消失。
5. `summarize` 从头数达标人数，再用 `min`、`max` 各扫描一次。总工作量随人数线性增长。三个结果组成一个字典，`main` 按规定的次序打印。`print("Min:", 0)` 会在两个参数之间自动放一个空格。
6. 当文件被当作脚本运行时，`__name__` 等于 `"__main__"`。这时 `sys.exit(main())` 把退出状态传给系统。若你从其他 Python 文件导入这个模块，只会准备好函数，不会立刻停下来等输入。

注意错误处理的顺序。`UnicodeError` 是 `ValueError` 的子类，先单独处理可以让文本解码失败也输出约定好的 `Invalid score`。如果颠倒顺序，它会被先出现的 `except ValueError` 捕获，可能把解释器的原始错误消息打印给用户。

## 9　周六验收 · 用同一批输入跑两个程序

下面前两行准备一个临时目录并编译 C 版本。其余命令用同一份输入运行两个程序。请在资料包根目录、Linux、macOS 或 WSL 终端执行。最后一行 `diff` 没有输出代表两个输出文件逐字节相同。别忘了比较两次退出状态。

~~~bash
work=$(mktemp -d)
cc -std=c11 -Wall -Wextra -Werror chapter-06/functions.c -o "$work/stats"
printf '49 50 51\n' > "$work/input.txt"
"$work/stats" < "$work/input.txt" > "$work/c.txt"
echo $?
python3 chapter-31/scores.py < "$work/input.txt" > "$work/python.txt"
echo $?
cat "$work/python.txt"
diff -u "$work/c.txt" "$work/python.txt"
~~~

换掉第三行的 `printf`，从第三行开始重新执行。下表中的成功结果依次写达标人数、最低分、最高分，实际程序仍按开头展示的三行格式输出。

| 输入命令，后面仍接原来的重定向 | 两个程序的预期结果 | 状态 |
| --- | --- | ---: |
| `printf '49 50 51\n'` | 2、49、51 | 0 |
| `printf '80\n0 50 50 100'` | 4、0、100 | 0 |
| `printf '0'` | 0、0、0 | 0 |
| `printf ''` | `No scores` | 1 |
| `printf '50 abc'` | `Invalid score` | 1 |

**五组一致，能断定所有输入都一样吗？** 在两个程序上再试 `50+60`。第六章的 `scanf("%d", ...)` 会先取 50，下一次再把带正号的 `+60` 读成 60。Python 先按空白分词，整段只有一个词，完整格式检查会拒绝它。这个例子说明测试时应写清双方承诺接受的输入。若要两种语言对格式错误也完全一致，就得统一分词和验证规则。不要用超出 C 的 `int` 表示范围的数字喂给 `scanf("%d", ...)` 做对照。

**用英语复盘。** “Both programs agree on the five test cases. They handle adjacent signed numbers differently because they split the input differently.” 先说明你测过的范围，再说差异出现的原因。

## 10　五道独立练习

每题 4 分，不附答案。使用虚构数据，保留原文件，在练习目录中写自己的版本。

1. **商和余数。** 给出三组带负数的整数输入，至少一组除数为负。先预测 C11 和 Python 整数商与余数，再运行验证。写一个 Python 函数，在数学结果能用 C 的 `int` 表示时复现向零截断，并说明除数为 0 时怎么处理。
2. **引用与复制。** 用一个含两行、每行三个整数的嵌套列表记录两组成绩。分别试直接赋值、只复制外层和逐行复制。每次改第二行的第一项，画出引用图并说明哪几份数据会变。
3. **按班统计。** 输入若干行“班名 分数”，班名不含空白，允许同一个班多次出现。用字典分别统计每班人数和达标人数，按班名排序打印。写清楚你怎样处理空行、缺列和重复分数。
4. **错误报告。** 写一个读取文本文件的函数，遇到第一项非法成绩时报告行号和该行的词序号。为文件不存在、空文件和含一项错误的两行文件各设计一个测试。解释你把异常处理放在哪一层。
5. **两个版本的边界。** 生成恰好 300 项、第 301 项合法、第 301 项非法的三份输入。先按项目规则预测每一份的结果，再比较第六章和本章程序的输出与退出状态。最后自己设计一个能暴露分词差异的新输入，用两句英语说明原因。

**自评**　每题按预期行为写清楚、实现或推理能复查、主动测试边界、能解释结果各 1 分。若你能跑出数字却说不清是哪一行改变了数据，回到第 3 节的引用图，画完再运行。

下一章，试着把多个同学的数据排成一张表。表的每一行代表谁，每一列记录什么？这些问题会决定数组的形状，也决定一次求平均到底在对谁求平均。

[← 第三十章](../chapter-30/README.md)　·　[学习首页](../README.md)　·　[第 17 周计划](../guide/plan.md)　·　[项目源码](scores.py)　·　[下一章 · NumPy →](../chapter-32/README.md)
