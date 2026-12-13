[← 回到学习首页](../README.md)　·　[第一章](../chapter-01/README.md)　·　[学习计划](../guide/plan.md)

# 学位结构与课程地图

[三年路线](#三年路线) · [预习难点](#预习难点) · [固定核心](#固定核心) · [三组核心选择](#三组核心选择) · [AI 指定选修](#ai-指定选修) · [补充参考](#补充参考)

## 开学前优先学什么

零基础同学可以把前期时间的 50% 分给 COMP1511，30% 分给 MATH1131，20% 分给 MATH1081。这是起步建议，若数组已能独立完成而证明还没入门，可以把一部分编程时间挪给数学。

先练 COMP1511 的 C 语言，特别是数组和链表。并行练 MATH1131 的函数、微积分与向量，以及 MATH1081 的逻辑和证明。数学 1A 也可选高阶版。若只剩八周，先做第 1–8 周，每天抽 45 分钟交替做第 9–12 周的基础数学题。

[3778 单学位](https://www.handbook.unsw.edu.au/undergraduate/programs/2027/3778) 全日制三年，共 144 学分。[COMPI1](https://www.handbook.unsw.edu.au/undergraduate/specialisations/2027/COMPI1) 占 96，包括 72 核心、至少 18 AI 指定选修、6 计算机选修。另有自由选修 36 和通识 12。MATH、DATA 不能抵本项目通识。2027 年 AI 选修较 [2026 年](https://www.handbook.unsw.edu.au/undergraduate/specialisations/2026/COMPI1) 多 COMP3110、6713。COMP2020 不在上述核心或 AI 指定选修中。

2027 仍有三个主要学期，悉尼 2028 年起采用两个 12 周教学学期和可选的夏、冬短学期。以[校历](https://www.unsw.edu.au/student/managing-your-studies/key-dates/academic-calendar)及当年开课安排复核。不要照搬往年学期编号。

### 2027 入学时间表

下表摘录[悉尼校历](https://www.unsw.edu.au/student/managing-your-studies/key-dates/academic-calendar)的常规教学时间，考试和特殊教学期另查。

| 学期 | 正常教学期 |
| --- | --- |
| T1 | 2 月 15 日至 4 月 23 日，迎新周 2 月 8–12 日 |
| T2 | 5 月 31 日至 8 月 6 日 |
| T3 | 9 月 13 日至 11 月 19 日 |

[2028 年学期制度转换说明](https://www.unsw.edu.au/student/managing-your-studies/key-dates/academic-calendar/flex-semester)还列明两个可选短学期各为 6 周。2027 年入学的学生规划后续年份时，建议先排好先修顺序，再查当年的课表。

## 三年路线

| 阶段 | 建议顺序 | 学习成果 |
| --- | --- | --- |
| 大一 | COMP1511，数学 1A → 1B，另修 MATH1081。通过 1511 后逐步安排 1521、1531、2521 | 能分别用 C 写程序、用数学论证、用 Git 记录团队协作 |
| 大二 | 1531 + 2521 → 2511，2521 + MATH1081 → 3121 或符合分数要求的 3821，2521 → 3411 | 理解算法的正确性和效率，能用 Python 实现搜索与学习算法 |
| 大三 | 根据兴趣完成 AI 选修，满足学分条件后安排 3900。4920 满足先修即可提前修 | 能交付小组项目，解释数据偏差、隐私与模型评估 |

以上按 3778 常规路线举例，箭头表示常见先修关系。COMP2521 可放在大一末或大二初。选修时留意 COMP3411 是 COMP6713 和 COMP4418 的先修，COMP9417 是进入 COMP9418 的常用路径。2027 年 COMP6713 仅列 T1，COMP3821 仅列 T3。

## 选课前先看

- 默认方向为 COMPA1，选 AI 后请确认登记的是 COMPI1。学位详情见 [3778](https://www.handbook.unsw.edu.au/undergraduate/programs/2027/3778)。
- 12 门核心包含 9 门固定课和 3 组二选一。正常路线是先修 COMP1511，之后可修 COMP1521、1531 和 2521。COMP2521 接 COMP3411，后者是 AI 核心。
- COMP1511 期末数组题、链表题两类各需至少一道达到该题 50%。COMP2521 从 2026 T3 的期末 45% 调整为 2027 Handbook 所列的期末 40% 和期中 20%。具体看[当期大纲](https://www.unsw.edu.au/course-outlines)。
- [3779 / COMPIH](https://www.handbook.unsw.edu.au/undergraduate/specialisations/2027/COMPIH) 是四年制高级计算机科学荣誉路径。3778 之后另有 [4515](https://www.handbook.unsw.edu.au/undergraduate/programs/2027/4515) 申请路径。

## 预习难点

下列难度判断来自先修知识、作业形式和考试门槛，仅供预习安排使用。未找到能直接比较各课的官方挂科率。

| 科目 | 难度与常见卡点 | 自测任务 |
| --- | --- | --- |
| COMP1511 | 高。指针、数组和链表需要分别练习 | 独立写频数统计和删除链表节点，检查空表、单节点、删除头节点 |
| COMP1521 | 很高。要在 C、二进制和 MIPS 汇编之间转换 | 手算补码，跟踪三轮循环后的寄存器值 |
| COMP1531 | 高。团队进度与个人考试都要兼顾 | 给接口写成功和失败两类测试，向同伴解释修改 |
| MATH1131 | 高。函数、三角学和向量会同时出现 | 解释一个求导法则的适用条件，用消元法解方程并回代 |
| MATH1081 | 很高。英语题目常要求证明一般结论 | 先否定一个全称命题，再写反例或归纳证明 |
| COMP2521 | 很高。既要写出算法，又要管理内存 | 用 C 实现一棵查找树，解释退化情况下的时间复杂度 |
| COMP3121 / 3821 | 很高。需要论证正确性和复杂度 | 先写伪代码，再用反例检验自己的贪心策略 |
| COMP9417 / 9444 / 9517 | 很高。建模、数学与实验解释缺一不可 | 手算一次梯度更新，说明为什么要分开训练数据与测试数据 |

数学 1A 的常规版也假设有较好的高中微积分基础。若还不熟悉函数图像、弧度制或对数，先从这些内容补起。高阶版更重视证明。参见[数学学院课程说明](https://www.unsw.edu.au/science/our-schools/maths/student-life-resources/undergraduate/undergraduate-courses)。

[UNSW 成绩说明](https://www.unsw.edu.au/student/managing-your-studies/academic-life/grades-results-academic-standing/guide)列出 HD（High Distinction）为 85–100 分。遇到 Hurdle（单项门槛）时，要分别检查总分和单项要求。

## 为什么先练 C，再过渡到 Python

[COMP1511 实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/01/questions)用 Linux 与 dcc 编译 C，[COMP2521 实验](https://cgi.cse.unsw.edu.au/~cs2521/26T3/lab/01/questions)继续练 C、构建工具和内存调试。先掌握变量、函数和数组，后面用 Python 处理数据时，可以专注于算法和实验。

用两种语言计算同一个和，观察类型声明与输出方式。

~~~c
#include <stdio.h>

int main(void) {
    int a = 10;
    int b = 20;
    printf("%d\n", a + b);
    return 0;
}
~~~

~~~python
a = 10
b = 20
print(a + b)
~~~

两段程序都会输出 `30`。C 在编译时检查变量类型，使用动态内存时要管理其生命周期。Python 的名字可以绑定到不同类型的对象，运行环境负责大部分内存回收。过渡时尤其要注意除法，C 的整数表达式 `5 / 2` 得到 `2`，Python 3 的同一表达式得到 `2.5`。可以把第一个 C 成绩统计程序用 Python 重写，用同一组输入测试两份结果。

延伸阅读：[COMP3411 的 Python 教学示例背景](https://www.handbook.unsw.edu.au/undergraduate/courses/2026/COMP3411) · [COMP9444 公告](https://webcms3.cse.unsw.edu.au/COMP9444/26T3/notices/) · [COMP9517 公告](https://webcms3.cse.unsw.edu.au/COMP9517/26T3/notices/)

## AI 选修搭配示例

| 兴趣 | 18 UOC 组合 |
| --- | --- |
| 通用机器学习与计算机视觉 | COMP9417、9444、9517 |
| 自然语言处理 | COMP9417、9444、6713 |
| 工程与产品 | COMP9417、3110、9727 |
| 理论与研究 | COMP9417、9418、4418 |

每门 6 UOC。WAM 是加权平均分，CR 指 Credit。点击课程代码阅读 2027 本科 Handbook，点击学期查看 2027 课表。工具参考 2026 教学资料及课程说明，考核比例取自 2027 Handbook。进入 2028 年后需重查学期安排。

## 固定核心

### [COMP1511](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP1511)　编程基础

核心 · Programming Fundamentals

- 先修　未列正式先修
- 工具或形式　C、Linux、dcc　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP1511.html)
- 考核　期末 40%、作业二 25%、作业一 20%、习题集 15%

### [COMP1521](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP1521)　计算机系统基础

核心 · Computer Systems Fundamentals

- 先修　COMP1511 或 DPST1091 或 COMP1911 或 COMP1917
- 工具或形式　C、MIPS 汇编　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP1521.html)
- 考核　实验 15%、两次作业合计 30%、测试 10%、期末 45%

### [COMP1531](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP1531)　软件工程基础

核心 · Software Engineering Fundamentals

- 先修　COMP1511 或 DPST1091 或 COMP1917 或 COMP1921
- 工具或形式　JavaScript、TypeScript、GitLab　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP1531.html)
- 考核　小组项目 45%、实验 10%、期末 45%

### [MATH1081](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1081)　离散数学

核心 · Discrete Mathematics

- 先修　未列正式先修
- 工具或形式　Numbas、Möbius　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/MATH1081.html)
- 考核　上机测试 20%、作业 15%、每周练习 15%、期末 50%

### [COMP2521](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP2521)　数据结构与算法

核心 · Data Structures and Algorithms

- 先修　COMP1511 或 DPST1091 或 COMP1917 或 COMP1921
- 工具或形式　C、make、内存检测　·　[U1 / T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP2521.html)
- 考核　小测 10%、期中 20%、期末 40%、实验 30%

### [COMP2511](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP2511)　软件设计与架构

核心 · Software Design and Architecture

- 先修　COMP1531 且 (COMP2521 或 COMP1927)
- 工具或形式　Java、Gradle　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP2511.html)
- 考核　面向对象设计 15%、重构与设计模式 20%、平时任务 15%、期末 50%

### [COMP3411](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP3411)　人工智能

核心 · Artificial Intelligence

- 先修　COMP2521 或 COMP1927
- 工具或形式　Python　·　[T1 / T3](https://timetable.unsw.edu.au/2027/COMP3411.html)
- 考核　期末 50%、辅导课练习 10%、作业一 20%、作业二 20%

### [COMP3900](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP3900)　计算机科学项目

核心 · Computer Science Project

- 先修　COMP1531 且（COMP2521 或 COMP1927），修读 BSc 计算机科学或高级计算机科学荣誉专业，已完成 102 UOC
- 工具或形式　按项目选工具　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP3900.html)
- 考核　提案 10%、项目交付 55%、阶段检查 15%、个人贡献与互评 20%

### [COMP4920](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP4920)　信息技术职业议题与伦理

核心 · Professional Issues and Ethics in Information Technology

- 先修　已完成 18 UOC 的 COMP 课程
- 工具或形式　案例写作与论证　·　[T1 / T3](https://timetable.unsw.edu.au/2027/COMP4920.html)
- 考核　小组展示、辅导课练习、小组报告、期末（有门槛）

## 三组核心选择

### [MATH1131](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1131)　数学 1A

1A 二选一 · Mathematics 1A

- 先修　未列正式先修
- 工具或形式　Maple、Möbius　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/MATH1131.html)
- 考核　作业 10%、期末 50%、上机测试 25%、每周练习 15%

### [MATH1141](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1141)　高阶数学 1A

1A 二选一 · Higher Mathematics 1A

- 先修　未列正式先修
- 工具或形式　Maple、Möbius　·　[T1 / T3](https://timetable.unsw.edu.au/2027/MATH1141.html)
- 考核　每周练习 15%、作业 10%、期末 50%、上机测试 25%

### [MATH1231](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1231)　数学 1B

1B 二选一 · Mathematics 1B

- 先修　MATH1131 或 MATH1141 或 DPST1013
- 工具或形式　Maple、Möbius　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/MATH1231.html)
- 考核　期末 50%、每周练习 15%、上机测试 25%、作业 10%

### [MATH1241](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1241)　高阶数学 1B

1B 二选一 · Higher Mathematics 1B

- 先修　MATH1131 (CR) 或 MATH1141 (CR) 或 DPST1013 (CR)
- 工具或形式　Maple、Möbius　·　[T1 / T2](https://timetable.unsw.edu.au/2027/MATH1241.html)
- 考核　上机测试 25%、作业 10%、每周练习 15%、期末 50%

### [COMP3121](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP3121)　算法设计与分析

算法二选一 · Algorithm Design and Analysis

- 先修　(MATH1081 或 就读 3785) 且 (COMP1927 或 COMP2521)
- 工具或形式　伪代码与证明　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP3121.html)
- 考核　学习档案 60%、期末 40%

### [COMP3821](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP3821)　拓展算法设计与分析

算法二选一 · Extended Algorithm Design and Analysis

- 先修　COMP1927 或 COMP2521 至少 70 分，且 MATH1081 至少 70 分或就读 3785
- 工具或形式　算法论证与项目　·　[T3](https://timetable.unsw.edu.au/2027/COMP3821.html)
- 考核　学习档案 20%、项目 20%、期中 20%、期末 40%

## AI 指定选修

### [COMP3110](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP3110)　机器学习工程

AI 指定选修 · Machine Learning Engineering

- 先修　COMP1531
- 工具或形式　按项目选工具　·　[T3](https://timetable.unsw.edu.au/2027/COMP3110.html)
- 考核　任务档案 60%、期末项目 40%

### [COMP3431](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP3431)　机器人软件架构

AI 指定选修 · Robotic Software Architecture

- 先修　（COMP2521 或 COMP1927）且 WAM ≥ 70
- 工具或形式　ROS 机器人软件框架　·　[T3](https://timetable.unsw.edu.au/2027/COMP3431.html)
- 考核　作业 40%、作业 20%、最终报告 40%

### [COMP4418](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP4418)　知识表示与推理

AI 指定选修 · Knowledge Representation and Reasoning

- 先修　COMP3411
- 工具或形式　声明式编程与逻辑　·　[T2](https://timetable.unsw.edu.au/2027/COMP4418.html)
- 考核　作业一 15%、期末 55%、作业三 15%、作业二 15%

### [COMP6713](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP6713)　自然语言处理

AI 指定选修 · Natural Language Processing

- 先修　COMP3411
- 工具或形式　Jupyter Notebook　·　[T1](https://timetable.unsw.edu.au/2027/COMP6713.html)
- 考核　期末 45%、小测 20%、小组项目 25%、编程作业 10%

### [COMP9417](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP9417)　机器学习

AI 指定选修 · Machine Learning

- 先修　(MATH1081 且 (COMP1531 或 COMP2041)) 或 (COMP1927 或 COMP2521)
- 工具或形式　Python　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP9417.html)
- 考核　项目 20%、作业二 15%、期末 50%、作业一 15%

### [COMP9418](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP9418)　高级机器学习

AI 指定选修 · Advanced Machine Learning

- 先修　MATH5836 或 COMP9417
- 工具或形式　NumPy　·　[T2](https://timetable.unsw.edu.au/2027/COMP9418.html)
- 考核　小测 10%、作业二 15%、作业一 15%、期末 60%

### [COMP9444](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP9444)　神经网络与深度学习

AI 指定选修 · Neural Networks and Deep Learning

- 先修　COMP1927 或 COMP2521 或 MTRN3500
- 工具或形式　Python、Jupyter　·　[T2 / T3](https://timetable.unsw.edu.au/2027/COMP9444.html)
- 考核　期末 50%、辅导课练习 10%、作业 15%、小组项目 25%

### [COMP9491](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP9491)　应用人工智能

AI 指定选修 · Applied Artificial Intelligence

- 先修　COMP3411 加上 COMP9444、9417、9517、4418 中的 12 UOC，且 WAM ≥ 70
- 工具或形式　按项目选工具　·　[暂未查到](https://timetable.unsw.edu.au/2027/COMP9491.html)
- 考核　项目提案 10%、文献综述展示 20%、项目报告 40%、项目演示 30%

### [COMP9517](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP9517)　计算机视觉

AI 指定选修 · Computer Vision

- 先修　COMP2521 或 COMP1927
- 工具或形式　Python、OpenCV　·　[T1 / T2 / T3](https://timetable.unsw.edu.au/2027/COMP9517.html)
- 考核　实验 10%、小组项目 30%、期末 60%

### [COMP9727](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP9727)　推荐系统

AI 指定选修 · Recommender Systems

- 先修　COMP1927 或 COMP2020 或 COMP2521
- 工具或形式　Python、NLTK、scikit-learn　·　[T2](https://timetable.unsw.edu.au/2027/COMP9727.html)
- 考核　作业 30%、项目设计 20%、系统与评估 50%

## 补充参考

### [COMP2020](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP2020)　人工智能基础

补充参考 · Foundations of Artificial Intelligence

- 先修　COMP1010 或 COMP1511 或 COMP1911 或 ENGG1811
- 工具或形式　Python　·　[暂未查到](https://timetable.unsw.edu.au/2027/COMP2020.html)
- 考核　测验二 15%、实验 10%、测验一 15%、期末 60%

[← 回到学习首页](../README.md)　·　[第一章](../chapter-01/README.md)　·　[学习计划](../guide/plan.md)

