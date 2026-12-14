[← 第二十九章 · 图搜索与算法](../chapter-29/README.md)　·　[学习首页](../README.md)　·　[第 16 周计划](../guide/plan.md)　·　[第三十一章 · Python →](../chapter-31/README.md)

# 第三十章　软件工程，怎样让三个人写的代码接得起来？

你负责算成绩，An 负责网页，Bo 负责测试。晚上八点，An 说「输入的明明有三个人，页面怎么显示没有数据？」你打开控制台，发现自己的程序打印了正确的数字。两个人都没有算错。你把结果写在了屏幕上，An 的程序却在等函数交回一个值。

这一周，让三个角色在同一张桌子前把问题说清楚。第一件事是写一句能检验的约定。第二件事是让工具帮你记住约定。第三件事是和同学一起修改它。

| 时间 | 活动 | 当天完成的东西 |
| --- | --- | --- |
| 周一 | 在独立练习目录用 Git 创建、合并分支 | 一次能解释原因的冲突和解决记录 |
| 周二 | 比较 JavaScript 与 TypeScript | 一张成功与失败两种返回值的草图 |
| 周三 | 设计接口，先写失败样例 | 预期结果表 |
| 周四 | 用 Java 把规则放进对象 | 一张对象状态图 |
| 周五、六 | 写成绩工具，在新目录复现 | [scores.js](scores.js) 和 12 条断言 |
| 周日 | 回顾一次接口变更 | 一段给合作者看的说明 |

课程衔接可查 [COMP1531](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP1531) 的软件工程基础与 [COMP2511](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP2511) 的软件设计。下面的案例是本手册的自学项目。练习用本地 Git 和 Node.js 内置断言库。校内仓库、运行版本和测评工具请按当期要求使用。

## 1　先让大家看到同一个例子

把[第六章](../chapter-06/README.md)的成绩统计搬到网页上。C 程序读入数字后调用 `printf`，人能直接看到结果。网页还想给达标人数画图，需要三个可以分别取得的数。最好先让计算函数交回一份带名字的结果，再由网页决定排版。

> **Implement a function that returns the number of passing scores, the minimum and the maximum. Do not mutate the input.**

读题先圈动词。implement 是实现，returns 要求函数交还结果，mutate 是修改已有对象。最后一句限制你对输入做什么。假如网页按提交时间排列成绩，计算函数在原数组上排序，网页里排在第一位的人就可能变了。

把 `[51, 49, 50]` 交进去，按沿用的练习规则，50 也算达标。大家在纸上写下相同的预期。

~~~js
{ ok: true, passed: 2, min: 49, max: 51 }
~~~

这份带名字的结果叫对象（object）。每一项有属性名（property name）和对应的值（value）。`result.passed` 很像 C 里的 `record.score`。

**试着问一个反方向的问题。** 输入空数组时，是否要返回三个 0？输入 `[0]` 时最小和最大值确实都是 0，达标人数也是 0。两个场景在网页上必须区分。于是我们另约定一个失败结果。

~~~js
{ ok: false, reason: "No scores" }
~~~

现在大家能独立开工。An 可以用这两个样本做界面，Bo 可以把例子变成测试，你可以先实现最简单的成功情况。

## 2　周一 · 在同一台电脑上扮演两位同学

在 Git 里，分支（branch）是一个会随提交移动的名字。切换分支时，Git 会按目标版本调整跟踪的文件。在有未提交改动时，切换可能被拒绝，也可能带着改动一起过去。练习中先把每一步提交完整，再切换。

下面假设已按[第一章](../chapter-01/README.md)装好 Git 并设置本地提交身份，使用 Git 2.28 或更高版本。**在自己新建的空练习目录操作。** 这些命令会写入 `rule.txt`，请在已有仓库之外选一个未用过的目录名。每一小段都先看终端输出，若创建目录失败就停下来换名字。

~~~bash
mkdir score-branch-practice
cd score-branch-practice
git init -b main
printf 'Report format undecided\n' > rule.txt
git add rule.txt
git commit -m "Record open question about results"
git status --short
~~~

最后一条命令没有输出，表示工作区和暂存区干净。若提交时提示身份未设置，可在这个练习仓库里用 `git config user.name` 和 `git config user.email` 后接你自己的提交名称与邮箱设置，再重新提交。

### 第一步　An 需要人数

~~~bash
git switch -c show-count
printf 'Return passed\n' > rule.txt
git diff
git add rule.txt
git commit -m "Request the number of passing scores"
~~~

`git switch -c` 同时创建并切换到新分支。`git diff` 在暂存前帮你查对改了哪一行。此时 `main` 仍指向最初那次提交。

### 第二步　Bo 需要范围

~~~bash
git switch main
cat rule.txt
printf 'Return min and max\n' > rule.txt
git add rule.txt
git commit -m "Request the minimum and maximum scores"
git log --oneline --graph --all
~~~

看 `cat` 的结果，确认这次是从最初的版本出发。两个分支的演变可以画成这样。

~~~text
             B   show-count    Return passed
            /
A   共同起点
            \
             C   main          Return min and max
~~~

### 第三步　把两份要求合起来

当前在 `main`，要把 `show-count` 的改动合并进来。先执行第一条，看到冲突提示后再执行其余两条。

~~~bash
git merge show-count
git status --short
cat rule.txt
~~~

两个人改了同一行，Git 无法替团队决定保留哪项需求。通常会看到 `UU rule.txt` 以及下面的冲突标记（conflict markers）。若本机启用了显示共同祖先的模式，还会多出原始那一行。

~~~text
1 │ <<<<<<< HEAD
2 │ Return min and max
3 │ =======
4 │ Return passed
5 │ >>>>>>> show-count
~~~

左侧的行号和竖线只用于讲解，实际文件里没有它们。这里 `HEAD` 对应你正在操作的分支版本。直接保留上半段，An 的需求会丢。直接保留下半段，Bo 的需求会丢。问清楚后，三个人同意都要。用编辑器将这个练习文件的全部内容替换成下面两行，保存时确保没有留下冲突标记。

~~~text
Return passed, min and max on success
Return a reason on failure
~~~

~~~bash
git add rule.txt
git diff --cached
git diff --cached --check
git commit -m "Keep the count and range in one result"
git log --oneline --graph --all
git status --short
~~~

合并后的提交有两个父提交，历史里能找到 B 和 C。`--check` 可以提醒部分空白问题和遗留的冲突标记。它无法判断你是否保留了三个字段，还得用测试检查。

### 从个人练习过渡到团队

多人项目常把工作放到单独的分支，通过合并请求（merge request，GitLab 的叫法）或拉取请求（pull request，GitHub 的叫法）邀请同学审阅。审阅人最想快速知道改动原因、如何复现、什么可能受影响。下面是足够短的一段例子。

> The summary now includes the passing count and both extremes. Run `node scores.js`. Empty input returns an error object. The original order is preserved.

真实课程中请使用指定的团队仓库，只分享有权分享的材料。这里的实验在本地完成，无需推送。

## 3　周二 · JavaScript 的值和类型

JavaScript 是语言，Node.js 是一种在浏览器外运行它的环境（runtime）。先在终端运行 `node --version`，本章建议使用 Node.js 22 或 24。若还没安装，可从 [Node.js 官网](https://nodejs.org/en/download)选择长期支持版（LTS）。课程要求不同版本时，以项目指定版本为准。

在终端运行 `node` 后，逐行输入下面的表达式。用 `.exit` 离开。这里的注释写的是你要核对的值。

~~~js
const scores = [51, 49, 50];
scores.length            // 3
scores[1]                // 49
typeof scores[1]         // "number"
typeof "49"              // "string"
49 + 1                   // 50
"49" + 1                 // "491"
"50" === 50              // false
Number.isInteger(50.5)   // false
~~~

网页输入框常交来字符串（string）。`"49" + 1` 会把两个部分连起来。严格相等（strict equality）`===` 在这里能区分文本和数字。接口要明确谁负责解析字符串。这个项目约定计算函数只收数字，字符串全部拒绝。

### 名字固定，内容仍可能变化

~~~js
const original = [51, 49, 50];
const second = original;
second[0] = 80;
console.log(original[0]);
~~~

输出 80。把两个变量想成写着同一间储物柜编号的两张卡。`const` 限制你把名字重新绑定到别的值。它仍然允许你通过名字修改数组元素。第九章的指针图可以借来帮助理解共享，不过在 JavaScript 里你不能对任意地址做加减再访问内存。

如果你需要单独排序，可以先用 `const copy = [...original];` 复制外层数组，再用 `copy.sort((a, b) => a - b);`。这里传入一个比较函数，让数字按数值大小排列。若元素还包含对象，两份外层数组里的对象仍可能共享。找极值其实只需扫描一遍，连复制和排序都可以省掉。

### 把判断写成函数

~~~js
function isPassing(score) {
    return Number.isInteger(score) &&
        score >= 50 && score <= 100;
}
~~~

`function` 后面写函数名，括号里是参数，`return` 把结果交回。这里 `&&` 从左向右检查。遇到字符串时第一项就是假，后面的比较不再执行。更完整的接口还要分清输入不合法和分数合法但未达标两种情况。

## 4　TypeScript 能在运行之前发现什么？

设想同学在失败时也直接写 `result.passed`。JavaScript 可能读到 `undefined`，把这个值继续拿去做计算就可能出现 `NaN`。TypeScript 允许先声明合法形状，帮助编辑器和编译器在运行前发现部分问题。

下面的 [report.ts](report.ts) 是一个独立的小实验。它用两个手写样本扮演计算函数，专门检查显示层的逻辑。

~~~ts
type Summary =
    | { ok: true; passed: number; min: number; max: number }
    | { ok: false; reason: string };

function report(result: Summary): string {
    if (!result.ok) {
        return result.reason;
    }
    return "Passed: " + result.passed;
}

console.log(report({ ok: true, passed: 2, min: 49, max: 51 }));
console.log(report({ ok: false, reason: "Invalid score" }));
~~~

竖线把两种可能组合成联合类型（union type）。`ok` 只允许真或假，各自对应不同字段。执行到 `if (!result.ok)` 时，分支内部已明确是失败情况，存在 `reason`。如果失败就立即返回，于是后面只剩成功情况，可以读取 `passed`。这叫类型缩小（narrowing）。

### 可选实验　故意让编译器拒绝一次

在空练习目录放一份 `report.ts`。需要已安装的 `node` 和 `npm`。第一行需要联网，会在这里安装固定版本的编译器并写入项目依赖文件。已有课程项目请按项目说明使用它的工具。

~~~bash
npm install --save-dev --save-exact typescript@5.9.3
npx tsc --strict --target ES2020 --module commonjs --noEmitOnError --outDir out report.ts
node out/report.js
~~~

应依次打印 `Passed: 2` 和 `Invalid score`。现在在副本的 `if` 之前插入 `console.log(result.passed);`，重新执行编译命令。这时编译器还无法排除失败对象，会报告某一种形状没有这个属性。先修复再运行。编译失败后，先前生成的旧文件可能还在。

**另一个边界。** 把第一个对象中的 `min: 49` 改成 `min: -200`。它依然属于 `number` 类型，类型检查通过。要验证范围，需要实际执行检查。外部数据还要先验证再交给内部代码。

## 5　周三 · 写一份可以执行的约定

接口（interface）说明调用者给什么、会拿回什么。应用程序编程接口（application programming interface，API）可以很小，小到一个函数。将来它也可以通过网络提供。下面只定义本地函数。

| 项目 | 本周的约定 |
| --- | --- |
| 函数 | `summarize(scores)`，同步返回一个对象 |
| 输入 | JavaScript 数组，长度 1 到 300，每项为 0 到 100 的整数 |
| 统计口径 | 每个元素代表一份成绩，重复成绩分别计数，至少 50 分为达标 |
| 成功 | `ok` 为真，并且含 `passed`、`min`、`max` 三个数字 |
| 失败 | `ok` 为假，`reason` 为一条约定好的错误信息 |
| 副作用 | 不改动原数组，计算函数内部不打印任何结果 |

**多个错误同时出现，先报哪个？** 按以下顺序检查，第一项失败就返回。

1. 参数不是数组，返回 `Expected an array`。
2. 数组为空，返回 `No scores`。
3. 数组长度大于 300，返回 `Too many scores`。
4. 任意一项不符合分数要求，返回 `Invalid score`。

这份约定已经拿到了完整数组，可以先检查长度。下一章要把第六章的 C 统计器移植到 Python，按输入流逐个读入数字。遇到多重错误时，两种接口可能有不同的优先顺序。

### 先设计会暴露错误的测试

单元测试（unit test）把一个可单独调用的部分放在明确输入下，检查实际值和预期值。测试设计时，先想清楚写错成什么样才会出错。

| 可能的实现错误 | 能发现问题的输入 | 看哪一项 |
| --- | --- | --- |
| 比较错写为严格大于 50 | `[50, 50]` | 通过人数应为 2 |
| 最低分总从 0 开始 | `[100]` | 最低分应为 100 |
| 顺手给原数组排序 | `[51, 49, 50]` | 调用后原顺序仍相同 |
| 接收了文本数字 | `["50"]` | 应返回失败对象 |
| 容量判断差一位 | 300 份与 301 份成绩 | 前者成功，后者报数量超限 |

用等价类（equivalence class）减少重复。若想检验“低于 50 都不达标”，全部测试都写 20、21、22，用处有限。加上 49、50 和 51，才跨过决定输出的边界。

## 6　周四 · 让每个 Java 对象守住自己的规则

假设一个程序里到处都在检查成绩是否越界，某个新界面漏写一次，非法值就进入系统。可以把“怎样创建一个合法成绩”交给一个类（class）。每创建一个实例（instance），就得到一份带有自己数据的对象。

下面的 [Score.java](Score.java) 用 Java 演示封装（encapsulation）。Java 与 JavaScript 是两门独立的语言。这个文件不依赖前面的脚本。

~~~java
public final class Score {
    private final int value;

    public Score(int value) {
        if (value < 0 || value > 100) {
            throw new IllegalArgumentException("Invalid score");
        }
        this.value = value;
    }

    public boolean passed() {
        return value >= 50;
    }

    public static void main(String[] args) {
        Score first = new Score(49);
        Score second = new Score(50);
        System.out.println("49: " + first.passed());
        System.out.println("50: " + second.passed());
    }
}
~~~

使用 JDK 17 或 21，在源码目录可以直接执行 `java Score.java`。若系统中只有运行时而缺少源码编译支持，请安装完整 JDK 后再做这个可选实验。也可以依次用 `javac Score.java` 和 `java Score`。

~~~text
49: false
50: true
~~~

手画两张记录卡，分别标 `first`、`second`。调用 `new Score(49)` 时会进入与类同名的构造方法（constructor）。参数 `value` 是本次传入的 49，`this.value` 是新对象自己的字段。前者复制给后者，之后对象就可以独立回答 `passed()`。

- `private` 让调用者不能随意从外部写这个字段。
- 字段上的 `final` 让这个整数在初始化后不能被再次赋值。
- 若输入 101，构造方法抛出 `IllegalArgumentException`，这次调用不会正常返回一个非法的成绩对象。
- 正常创建的每个 `Score` 都满足分数在 0 到 100 之间，这叫对象不变式（invariant）。

如果网页上把达标颜色从绿色改成蓝色，是否需要改 `Score`？它只需要回答有没有达标。颜色的选择可以交给界面。分离变化原因能让一次小修改波及更少的代码。

## 7　周五项目 · 复现一套带断言的成绩工具

在新目录只放 [scores.js](scores.js)。它用 Node.js 自带的严格断言模块。文件按 CommonJS 格式加载，练习时放在没有其他包配置的目录中，避免遇到已有项目的模块设置。

先自己写 `summarize`，再和这份实现对照。运行文件时会先执行所有断言（assertion），任何一条失败都会让程序在到达成功提示前停止。

~~~js
"use strict";

const assert = require("node:assert/strict");

function summarize(scores) {
    if (!Array.isArray(scores)) {
        return { ok: false, reason: "Expected an array" };
    }
    if (scores.length === 0) {
        return { ok: false, reason: "No scores" };
    }
    if (scores.length > 300) {
        return { ok: false, reason: "Too many scores" };
    }

    let passed = 0;
    let min = 100;
    let max = 0;
    for (const score of scores) {
        if (!Number.isInteger(score) || score < 0 || score > 100) {
            return { ok: false, reason: "Invalid score" };
        }
        if (score >= 50) {
            passed++;
        }
        min = Math.min(min, score);
        max = Math.max(max, score);
    }
    return { ok: true, passed, min, max };
}

const input = [51, 49, 50];
const result = summarize(input);
assert.deepEqual(result, { ok: true, passed: 2, min: 49, max: 51 });
assert.deepEqual(input, [51, 49, 50]);
assert.deepEqual(summarize([0]), { ok: true, passed: 0, min: 0, max: 0 });
assert.deepEqual(summarize([100]), { ok: true, passed: 1, min: 100, max: 100 });
assert.deepEqual(summarize([50, 50]), { ok: true, passed: 2, min: 50, max: 50 });
assert.deepEqual(summarize([]), { ok: false, reason: "No scores" });
assert.deepEqual(summarize(null), { ok: false, reason: "Expected an array" });
assert.deepEqual(summarize(["50"]), { ok: false, reason: "Invalid score" });
assert.deepEqual(summarize([98, 101]), { ok: false, reason: "Invalid score" });
assert.deepEqual(summarize([-1]), { ok: false, reason: "Invalid score" });
assert.deepEqual(summarize(Array(300).fill(49)),
    { ok: true, passed: 0, min: 49, max: 49 });
assert.deepEqual(summarize(Array(301).fill(49)),
    { ok: false, reason: "Too many scores" });

console.log("12 checks passed");
console.log("Passed:", result.passed);
console.log("Min:", result.min);
console.log("Max:", result.max);
~~~

### 手推最容易被忽略的初始化

初始状态里 `min` 取合法上界 100，`max` 取合法下界 0。空数组已提前返回，循环至少能读取一个元素。

| 已处理输入 | 达标人数 | 最小值 | 最大值 |
| --- | ---: | ---: | ---: |
| 暂未处理 | 0 | 100 | 0 |
| 51 | 1 | 51 | 51 |
| 51，49 | 1 | 49 | 51 |
| 51，49，50 | 2 | 49 | 51 |

`for (const score of scores)` 按顺序取出元素本身。每轮结束后，三个统计量对应目前处理过的全部合法输入。`Number.isInteger` 还会排除小数、无穷大与 `NaN`。断言中的 `deepEqual` 来自严格模式的断言模块，会递归比较对象内容。直接用 `===` 比较两个独立创建的对象，哪怕字段相同也会得到假。

### 在一个干净目录核对

~~~bash
node --version
node scores.js
echo $?
~~~

~~~text
12 checks passed
Passed: 2
Min: 49
Max: 51
0
~~~

最后的 0 是终端显示的退出状态。只有预期输出还不够，测试本身也要经得起检查。先复制一份 `scores.js`，仅把实现中的 `score >= 50` 改成 `score > 50`。运行副本，第一条测试就会失败。阅读 `actual` 与 `expected`，找到唯一不同的字段。输入里正好有一份 50 分，实际达标人数变成 1，预期为 2。修复后才应该重新看到成功提示。

## 8　周末复盘 · 接口变更会影响谁？

假设准备把 `passed` 改叫 `passCount`。即使计算逻辑完全没变，读取旧字段的网页、测试和 TypeScript 定义都会受到影响。这叫不兼容变更（breaking change）。在变更前列出使用者，约好什么时候更新，保留一个旧输入作为回归测试（regression test）。它专门检查某个以前正常的行为有没有被改坏。

写一封不发送的合并请求摘要，至少说清一项新行为、一条复现命令、一处风险。让同学只靠这三句在另一份目录里重跑。若对方还需要猜你装了哪个运行环境，就把版本和依赖也写进去。

## 9　五道独立练习

以下题目不附答案。只在个人练习目录和副本上操作，数据全部用虚构成绩。

1. **合并。** 从一份只有一行的规则出发，在两个分支中分别改写这一行，一边要求保留提交顺序，另一边要求显示最高分。保留两项要求，交付合并后的文件、提交图，以及你判断是否成功的依据。
2. **识别输入。** 在调用者可能传入 `50`、`"50"`、`50.5`、`null`、`NaN` 的情况下，写出一个接受单项成绩的接口约定。为每种输入写一条自动断言，解释为什么只检查类型仍然不够。
3. **查找缺口。** 在现有 12 条断言之外，补三条针对不同错误的测试。每条写明能识别的错误实现。故意引入其中一个错误，记录测试失败的字段和原因。
4. **改变设计。** 现在达标线由每个教学班决定。拟定 Java 类的公开方法和参数范围，指出谁负责验证达标线，画出两个使用不同达标线的调用例。说明怎样避免修改已有的分数。
5. **独立交付。** 为成绩工具增加一项“低于达标线的人数”。写好新旧接口差异、成功与失败示例，以及至少 6 条测试。在空目录复现后，用两句英语概括修改与兼容性。

**自评**　每题 4 分。约定或假设明确 1 分，实现或图示可复查 1 分，能展示一次失败或边界 1 分，解释改动影响 1 分。若只在自己原来的目录里能成功运行，第 5 题的复现还没有完成。

[← 第二十九章](../chapter-29/README.md)　·　[学习首页](../README.md)　·　[周计划](../guide/plan.md)　·　[下一章 · 从 C 过渡到 Python →](../chapter-31/README.md)
