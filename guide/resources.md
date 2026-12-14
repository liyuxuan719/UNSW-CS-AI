[← 回到学习首页](../README.md)　·　[第一章](../chapter-01/README.md)　·　[学习计划](../guide/plan.md)

# 免费学习资源与阅读顺序

## 编程基础

- **[The Unix Shell](https://swcarpentry.github.io/shell-novice/)**（编程 · 1511）　先学 1–4，之后补 7。

- **[CS50x](https://cs50.harvard.edu/x/2026/)**（编程 · 1511、2521）　第 1–5 周依次学习 C、数组、算法、内存与数据结构。完全零基础可先看第 0 周 Scratch。第 6 周 Python 留到会用 C 后再看。遇到专用库的 get_int 等函数时，另练一次标准 C 输入。网页和 SQL 暂缓。

- **[Python Tutorial](https://docs.python.org/3/tutorial/)**（编程 · 3411）　已有 C 基础后学第 3–5、7、8、12 章。

## 数学基础

- **[MIT 18.01SC](https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/)**（数学 · 1A、1B）　先学单元 1A 求导、2B 优化、3A 定积分，再补第 4 单元积分技巧与 5B 泰勒级数。每小节独立做 3 道题。

- **[MIT 18.06SC](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/)**（数学 · 1A、1B）　Unit I 消元、矩阵乘法，Unit II 投影和特征值。

- **[MIT Mathematics for Computer Science](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf)**（数学 · 1081、3121）　1、3、4、5、9、12、15 章，概率补 17–19。

## 怎样把讲义和正式课程对上

| 课程与 2027 Handbook | 先学什么 | 自己动手验证 |
| --- | --- | --- |
| [MATH1131](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1131) / [MATH1141](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1141) | [第 13 章](../chapter-13/README.md)补代数，再看第 14–18 章的连续性、定理条件、积分、矩阵与消元 | 先画图，再用[三个交互实验](../downloads/math-lab.html)对照。最后给一组方程做回代 |
| [MATH1231](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1231) / [MATH1241](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1241) | [第 19 章](../chapter-19/README.md)的向量空间与特征值、[第 20 章](../chapter-20/README.md)的偏导、级数和常微分方程 | 选一个向量验证矩阵乘法，手算一次梯度更新，再检查损失变化。课程还含概率分布，可以从[第 33 章](../chapter-33/README.md)的伯努利分布和二项分布入手 |
| [MATH1081](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1081) | [第 21–25 章](../chapter-21/README.md)依次学集合、逻辑、证明、数论、计数和图论 | 在纸上否定一个量词命题，再用[量词示例](../chapter-22/logic.c)找出循环顺序的区别 |

数学 1A、1B 的 Handbook 均提到 Maple 计算机代数系统和数学排版作业。手册的 C 程序用于预习和核对数值，课程软件、提交格式请看当期说明。准备高阶版 MATH1141、MATH1241 时，多练习写全定理条件和证明。各章挑选入门知识，正式课程的范围更广。

## AI 启蒙

- **[CS50 AI](https://cs50.harvard.edu/ai/)**（AI · 3411）　先 Search、Knowledge、Uncertainty，再依次学习 Optimization、Learning、Neural Networks、Language。

- **[Google ML Crash Course](https://developers.google.com/machine-learning/crash-course)**（AI · 9417、9444）　线性回归、分类、数据与过拟合，最后神经网络。

- **[NumPy](https://numpy.org/doc/stable/user/absolute_beginners.html)**（AI · 9417、9517）　数组、形状、切片、广播和轴，先手算再执行。

### 用上面三份资料做三个实验

1. 先看 CS50 AI 的 Search，回到[第 29 章](../chapter-29/README.md)，手动比较队列与栈的访问顺序。做完迷宫后再看[第 34 章](../chapter-34/README.md)的启发式搜索。
2. 读 NumPy 入门文档的索引、切片和广播，用[第 32 章](../chapter-32/README.md)的同一张表分别按列和按行求均值。解释哪一次会得到两个数。
3. 学完 Google ML Crash Course 的线性回归、数据划分和过拟合，用[第 36 章](../chapter-36/README.md)比较基准与两个回归模型。看神经网络单元前，先在[第 35 章](../chapter-35/README.md)手算一次前向传播。

## 刷题与实战

- **[HackerRank C](https://www.hackerrank.com/domains/c)**（实战 · 1511）　依次找 Hello World、Playing With Characters、Sum and Difference of Two Numbers、Functions、Conditional Statements 与 For Loop。稍后再练 Pointers 和 Bitwise Operators。

- **[UNSW 第一周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/01/questions)**（实战 · 1511、2521）　先做本地编译，再看 2521 的 C 内存调试。

- **[UNSW MathSoc](https://www.unswmathsoc.org/resources)**（实战 · 1081、1A、1B）　先看对应课号的 Revision Seminars Slides，再练 Exam Bank。学生社团材料。

## 怎样对照 COMP1511 的公开实验

本手册把 C 语言预习分成 8 周。下方周次指 UNSW 2026 T3 的教学周，进度与[预习计划](plan.md)不同。请按知识点找练习，先读题，再关掉讲义尝试。

- [第 2 周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/02/questions) 涵盖 C 输入输出、算术表达式、比较和 if。学完手册第 2、3 章后，读英文题面，分别列出输入、输出与边界。
- [第 3 周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/03/questions) 开始组合条件与 while 循环，也涉及枚举和结构体。先练习追踪循环变量。
- [第 4 周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/04/questions) 已涉及数组、结构体数组和函数。刚完成平均分项目的同学可以先思考，要按输入顺序重新查看所有成绩，需要保存什么数据？
- [第 5 周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/05/questions) 练二维数组、函数、文件结束和字符串。结合[第 5 章](../chapter-05/README.md)到[第 7 章](../chapter-07/README.md)，先在纸上标出行列，再追踪每一次读入。
- [第 7 周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/07/questions) 包含指针、字符和读到输入结束。学完[第 9 章](../chapter-09/README.md)，标出哪个函数拿到了地址，哪个位置的值会变。
- [第 8 周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/08/questions) 把结构体、指针、内存分配和链表连起来。结合[第 10 章](../chapter-10/README.md)和[第 11 章](../chapter-11/README.md)，逐个标出谁申请、谁释放。
- [第 9 周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/09/questions) 有更复杂的链表操作，包括链表套链表。完成[第 12 章](../chapter-12/README.md)后，先画出只有两个外层节点、其中一个内层链表为空的情形。

## 使用 MathSoc

在 [UNSW MathSoc](https://www.unswmathsoc.org/resources) 选择 Revision Seminars Slides，再找 MATH1081、MATH1131/1141 或 MATH1231/1241。复习后进入 First Year Exam Bank 2026，限时完成对应的 Lab Test 练习。社团材料用于练习，范围以当期大纲为准。

可以按文件名找 `MATH1081_Seminar_Term_1_2026.pdf` 和 `MATH1131_1141__Seminar_Term_1_2026.pdf`。学习 1B 时，找 MATH1231/1241 的 2026 T2 Algebra 和 Calculus 两份资料。先计时，再核对解法。校内提交和部分历史材料可能需要学校账号。

## 真实课程工具

- [COMP1511 · Linux 与 dcc](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/01/questions)
- [COMP1521 · MIPS](https://cgi.cse.unsw.edu.au/~cs1521/26T3/assignments/ass1/index.html)
- [COMP1531 · JavaScript、TypeScript 与 Git](https://cgi.cse.unsw.edu.au/~cs1531/26T3/getting-started)
- [COMP2521 · C 与内存调试](https://cgi.cse.unsw.edu.au/~cs2521/26T3/lab/01/questions)
- [COMP2511 · Java 与 Gradle](https://cgi.cse.unsw.edu.au/~cs2511/26T3/course-outline)

[← 回到学习首页](../README.md)　·　[第一章](../chapter-01/README.md)　·　[学习计划](../guide/plan.md)

