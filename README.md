# UNSW 计算机科学与人工智能 · 中文预习手册

**UNSW Sydney · Bachelor of Science (Computer Science) · 3778 / COMPI1**

选了 AI 方向，开学前该先学 Python 还是 C？第一周的实验里，`dcc`、`autotest` 和提交作业又有什么区别？

这份手册写给准备入读 UNSW 计算机科学、第一次用英文上编程课的同学。哪怕从没打开过终端，也可以从写出第一个 C 程序开始。已经学过 Python 的同学，可以用课后五道练习找出自己在编译、调试和 Git 上的薄弱点。

**[从第一章开始 →](chapter-01/README.md)**　·　[数学从哪里补](chapter-13/README.md)　·　[离散数学入门](chapter-21/README.md)　·　[选课地图](guide/courses.md)　·　[预习计划](guide/plan.md)

**已完成第 1–25 章。** 现在有 125 道章末练习，另有[第 9–12 周数学自测卷](guide/math-quiz.md)。配套的 18 个 C 程序可以下载后运行。第 26–36 章目前提供[大纲](guide/syllabus.md)、[周计划](guide/plan.md)和[配套资源](guide/resources.md)。

## 第一次来，今天做什么？

1. 打开[第一章](chapter-01/README.md)，按自己的系统选择 Windows、macOS 或 Linux 环境。还没有学校账号也能练。
2. 在终端运行 `cc --version` 和 `git --version`。能看到两个版本号，就可以开始写程序了。
3. 亲手输入 [hello.c](chapter-01/hello.c)，编译后把结果与[预期输出](chapter-01/expected.txt)逐行对照。再改一句问候语，保存、重新编译，看看输出发生了什么变化。

## 按需要查阅

| 我想了解 | 打开阅读 |
| --- | --- |
| 大一到大三学什么，哪些课要先修？ | [26 门课的先修、考核与 AI 选修建议](guide/courses.md) |
| 离开学还有两个月或一个学期，该怎么排？ | [8 周重点路线与 20 周每日任务](guide/plan.md) |
| C、数学、算法和 AI 怎么衔接？ | [36 章学习大纲](guide/syllabus.md) |
| 怎么用终端、VS Code、Git，怎么读报错？ | [第一章讲义与 5 道自测题](chapter-01/README.md) |
| 英文题里的 justify、implement 分别要我做什么？ | [中英术语与课堂指令](guide/glossary.md) |
| 到哪里找免费课程和数学练习？ | [12 组资源、推荐章节与 MathSoc 使用方法](guide/resources.md) |

## 前 8 周 · 从第一次编译到独立写链表

每章有 5 道不附答案的独立练习。建议先手算，自己写，再对照示例。

刚学完循环？从[第 5 章数组](chapter-05/README.md)继续。已经能自己写链表？可以直接做[90 分钟自测卷（两页 A4，PDF）](downloads/C-week08-quiz.pdf)，再回到[第 12 章](chapter-12/README.md)复盘。

### 第 1–4 周 · 每周写一个 C 程序

| 阅读顺序 | 动手项目 | 读完试着解释 |
| --- | --- | --- |
| [第 1 章 · 终端与 Git](chapter-01/README.md) | [第一次编译](chapter-01/hello.c) | 为什么保存后运行的还是旧程序？ |
| [第 2 章 · 变量、类型、输入输出](chapter-02/README.md) | [温度转换器](chapter-02/temperature.c) | 为什么只测 0 °C 会漏掉整数除法错误？ |
| [第 3 章 · 条件判断](chapter-03/README.md) | [单车分段计费](chapter-03/fare.c) | 第 31 分钟的折扣适用于哪几分钟？ |
| [第 4 章 · 循环与求和](chapter-04/README.md) | [平均分统计](chapter-04/average.c) | 输入零分和没有输入有什么区别？ |

### 第 5–8 周 · 从一组成绩到一份会更新的错题清单

| 周次 | 阅读顺序 | 动手项目 | 读完试着解释 |
| --- | --- | --- | --- |
| 05 | [第 5 章 · 数组](chapter-05/README.md) | [成绩直方图](chapter-05/histogram.c) | 满分 100 应该放进哪一格？ |
| 06 | [第 6 章 · 函数](chapter-06/README.md) | [统计达标人数与极值](chapter-06/functions.c) | 数组传进函数时，为什么还要传长度？ |
| 06 | [第 7 章 · 字符与字符串](chapter-07/README.md) | [单词统计器](chapter-07/words.c) | 一个词分两次读入，会数两遍吗？ |
| 07 | [第 8 章 · 结构体](chapter-08/README.md) | [学生成绩册](chapter-08/records.c) | 怎样让学号和分数始终对应？ |
| 07 | [第 9 章 · 指针](chapter-09/README.md) | [按学号原地改分](chapter-09/update.c) | 函数改完分数，调用者能看到吗？ |
| 08 | [第 10 章 · 动态内存](chapter-10/README.md) | [倒序输出成绩](chapter-10/dynamic.c) | 读到一半出错，谁来释放内存？ |
| 08 | [第 11 章 · 单向链表](chapter-11/README.md) | [待办清单](chapter-11/todo.c) | 删掉第一个节点后，谁接替它？ |
| 08 | [第 12 章 · C 综合项目](chapter-12/README.md) | [错题清单](chapter-12/review.c) | 同一题连错两次，记录和清单分别怎么变？ |

## 从高中数学到微积分、线性代数与离散数学

数学可以和 C 并行学。如果会做代数但总在英文题目上卡住，可以直接看[中英术语和读题示例](guide/glossary.md)。跟 20 周计划走的同学，学完第 18 章先跳到第 21 章，第 19、20 章留到第 18 周。

| 建议时间 | 讲义 | 学完能做什么 |
| --- | --- | --- |
| 第 9 周前 | [13 · 高中数学补缺](chapter-13/README.md) | 说明为什么区分 1,000 个候选至少需要 10 个是非问题 |
| 第 9 周一 | [14 · 函数与三角学](chapter-14/README.md) | 用一张照片的高度推算摩天轮上的两个拍摄时刻 |
| 第 9 周二 | [15 · 极限与连续](chapter-15/README.md) | 区分一个点的函数值和靠近它时的趋势 |
| 第 9 周三至五 | [16 · 导数](chapter-16/README.md) | 用两种差商估算速度，解释步长太小时的误差 |
| 第 10 周一、二 | [17 · 积分](chapter-17/README.md) | 根据变化的流量推算总水量 |
| 第 10 周三至五 | [18 · 向量与矩阵](chapter-18/README.md) | 从收据计算单价，区分唯一解、无解和无穷多解 |
| 第 18 周二 | [19 · 高阶线性代数](chapter-19/README.md) | 找出数据中重复的信息，理解主成分分析的第一步 |
| 第 18 周一及扩展 | [20 · 多元微积分与级数](chapter-20/README.md) | 手算梯度下降，用微分方程解释热茶降温 |
| 第 11 周一 | [21 · 集合、关系与函数](chapter-21/README.md) | 把报名表写成集合与映射 |
| 第 11 周二 | [22 · 命题逻辑](chapter-22/README.md) | 判断每个人有空和所有人同时有空有什么区别 |
| 第 11 周三至五 | [23 · 数学证明](chapter-23/README.md) | 选证明方法，检查推理，修改一段英文证明 |
| 第 12 周一至三 | [24 · 数论与组合数学](chapter-24/README.md) | 算余数、找逆元，解释怎样避免重复计数 |
| 第 12 周四至五 | [25 · 图论](chapter-25/README.md) | 画校园路线图，查找关键路段并核对邻接矩阵 |

**边看边试**　下载[交互数学实验 HTML](downloads/math-lab.html)，用浏览器打开。把摩天轮的时间从 1 分钟拖到 5 分钟，比较同样高度下的运动方向。还可以改变差商的步长或黎曼和的分段数。实验也已内置在单页离线手册中。

**周六自测**　[直接读题](guide/math-quiz.md)　·　[打印四页 A4 自测卷](downloads/Math-week09-12.pdf)。题卷为原创练习，不附答案，与学校正式考核无关。

## 在自己的电脑上检查示例

解压下方 ZIP，在含有 [check.py](check.py) 的目录打开终端，运行以下命令。适用于装有 Python 3.8 及以上版本和 C 编译器 `cc` 的 Linux、WSL Ubuntu 或 macOS。

~~~bash
python3 check.py
~~~

脚本在临时目录编译 18 个示例，逐项核对输出、错误信息和退出状态，不需要联网。正常结束会显示 **全部通过，共 18 个示例、157 个测试**。它只检查示例程序。章末练习按各章的评分提示自行复盘。没有 Python 也可以按各章的输入输出表手动验证。

只想检查数学部分，运行 `python3 check.py 14 16 17 18 22 25`。依次对应[摩天轮](chapter-14/wheel.c)、[差商](chapter-16/difference.c)、[黎曼和](chapter-17/sum.c)、[解方程组](chapter-18/solve.c)、[量词](chapter-22/logic.c)和[校园路线](chapter-25/campus.c)。

想集中练数组和链表，可以在命令后列出章节号。下面这条命令只检查第 5 章和第 11 章。

~~~bash
python3 check.py 5 11
~~~

想看看测试能抓住什么错误？先复制一份解压目录，在副本的 `chapter-02/temperature.c` 把 `9.0 / 5.0` 换成 `9 / 5`，重新运行测试。根据第一条失败提示修复，再跑一次。

## 下载保存

[离线资料包 ZIP](downloads/UNSW-AI-pack.zip)　·　[140 天打卡表 Excel](downloads/UNSW-AI.xlsx)　·　[单页离线手册 HTML](downloads/UNSW-guide.html)　·　[第 8 周自测卷 PDF](downloads/C-week08-quiz.pdf)　·　[数学自测卷 PDF](downloads/Math-week09-12.pdf)

点击文件后选择 **Download raw file**。如下载 ZIP，先解压，再用新版浏览器打开 `UNSW-guide.html`，数学公式和交互实验均可离线使用。Excel 的「周计划」B3 填首周周一日期，之后在「每日打卡」记录进度。网页复选框仅供对照，个人进度请保存在自己的副本里。

## 关于这份资料

这是借助 AI 整理的非官方中文学习笔记。学位与考核参考 [2027 本科 Handbook](https://www.handbook.unsw.edu.au/undergraduate/specialisations/2027/COMPI1)，工具示例参考 2026 年实际教学资料，整理于 2026 年 12 月。请按自己的入学年份核对学位要求，按[当期 Course Outline](https://www.unsw.edu.au/course-outlines)核对考核与工具。

欢迎把这份手册分享给刚开始学编程的同学。发现错误或失效链接时，欢迎在 [Issues](https://github.com/liyuxuan719/UNSW-CS-AI/issues) 留下页面、课程代码和更正依据。请勿公开学号、个人成绩、在评分的作业或受限课件。
