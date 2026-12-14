[← 第十一章](../chapter-11/README.md)　·　[学习首页](../README.md)　·　[第 8 周计划](../guide/plan.md)　·　[源码](review.c)　·　[第十三章 →](../chapter-13/README.md)

# 第十二章　C 综合项目，给自己写一份会更新的错题清单

你今天做了六次练习，做错两次的题型是否应在待复习清单里出现两次？如果下一次做对，历史错题记录需要清零吗？

这个项目同时保留两种信息。第一份是每类题的历史成绩，第二份是当前仍未解决的问题。用结构体数组记成绩，用单向链表管理待复习的顺序。每收到一次作答记录，两个地方可能发生不同变化。

**学习顺序**　先看第 1–3 节，用纸笔推演并设计自己的程序。再读第 4 节的完整实现。第 5–6 节用于验收与调试。最后单独留 90 分钟做第 7 节的五道题。限时题不附答案，也可以直接打开[两页 A4 自测卷 PDF](../downloads/C-week08-quiz.pdf)做题。

**适用范围**　这是自编的第 8 周练习。知识点衔接 [COMP1511 的数组与函数实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/04/questions)、[结构体与动态内存实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/08/questions)和[链表实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/09/questions)。这里的时长、题型和评分只用于自测。

## 1　先把英文需求变成可以测试的规则

> Track attempts and correct answers for five topics. Keep each unresolved topic in the review list at most once. A failed attempt adds a missing topic to the front. A successful attempt removes it from the list.

先找动词。track 要求一直保留累计数据，adds 和 removes 描述的是当前清单的变化。at most once 约束的是同一题型在清单中的出现次数。

| 编号 | 本项目约定的题型 | 回去复习 |
| --- | --- | --- |
| 1 | 数组与频数表 | [第 5 章](../chapter-05/README.md) |
| 2 | 函数与字符串 | [第 6 章](../chapter-06/README.md) · [第 7 章](../chapter-07/README.md) |
| 3 | 结构体与指针 | [第 8 章](../chapter-08/README.md) · [第 9 章](../chapter-09/README.md) |
| 4 | 动态内存 | [第 10 章](../chapter-10/README.md) |
| 5 | 单向链表 | [第 11 章](../chapter-11/README.md) |

### 输入约定

- 一次作答记录（event）由两个字符组成。大写 F 表示答错，P 表示答对。紧跟一个 1 到 5 的数字。比如 `F2`、`P2`。
- 记录之间可以连续书写，也可以用空格、制表符或换行分隔。`F2P3` 是两条合法记录，`F 2` 是不完整的第一条。
- 最多处理 300 条记录。输入以 EOF 结束。只输入空白表示今天还没做题。
- 某类第一次答错，加入表头。若它还在表里，再次答错只增加尝试次数，原来的位置不动。答对时移除对应节点，原本不在表里也算答对一次。之后再答错可以重新入表。

### 输出约定

按照编号从小到大，每个练习过的题型打印一行 `编号: 正确次数/尝试次数`。最后一行按表头到表尾打印 `Review:` 和待复习编号，空表打印 `Review: none`。每行末尾有一次换行，无多余空格。

| 情况 | 输出 | 程序退出状态 |
| --- | --- | ---: |
| 正常读完 | 统计报告 | 0 |
| 记录格式错误、编号越界或输入流错误 | `Invalid input` | 1 |
| 遇到第 301 条格式正确的记录 | `Too many events` | 2 |
| 需要新节点却分配失败 | `Out of memory` | 3 |

发生错误就停止输入，只输出相应错误行。之前已申请的内存仍要释放。程序会先检查当前记录的格式，再检查数量上限。

## 2　不用电脑，先跟踪六条记录

在纸上左边画五行表格，每行放两个计数器。右边准备几张写有编号的小纸片。做错一项时把纸片放在最前面，做对就抽走对应的纸片。

~~~text
F2 F1 F2 P1 P3 F5
~~~

| 刚处理的事件 | 只列本次更新的正确数 / 尝试数 | 待复习链表 | 决策依据 |
| --- | --- | --- | --- |
| F2 | 2 号 0/1 | 2 | 原先为空 |
| F1 | 1 号 0/1 | 1 → 2 | 1 号加到最前面 |
| F2 | 2 号 0/2 | 1 → 2 | 2 号已经在表中，不重新排序 |
| P1 | 1 号 1/2 | 2 | 删除头节点，表头要更新 |
| P3 | 3 号 1/1 | 2 | 第一次就答对，无节点可删 |
| F5 | 5 号 0/1 | 5 → 2 | 5 号加到表头 |

因此，期望输出是

~~~text
1: 1/2
2: 0/2
3: 1/1
5: 0/1
Review: 5 2
~~~

把四行分母加起来得到 6。4 号从未出现，所以没有对应的行。你能从这份结果知道 1 号最后一次答对，却不能还原每一条作答记录的时间。设计数据结构时要先问自己，哪些信息在后面还会用到？

### 两份数据分别长什么样

~~~text
题型编号           1      2      3      4      5
数组下标           0      1      2      3      4
attempts          2      2      1      0      1
correct           1      0      1      0      0

head ──→ [5 | next] ──→ [2 | NULL]
~~~

编号从 1 开始，下标从 0 开始。5 号用 `topics[4]`，写成 `topics[5]` 已经越界。链表里的节点只需要存一个编号，不必再复制两份统计值，否则更新后两处可能不一致。

这里固定只有五种题型，真实的小工具也可以用一个至多五项的有序数组来保存待复习编号。本项目选链表，是为了练习表头变更、节点所有权和释放内存。若只关心哪些题没解决，不关心顺序，在每条记录旁再加一个标志位就够了。

## 3　把一个大问题拆成几段可单独检查的代码

| 函数 | 收到什么 | 做什么 | 调用后要检查什么 |
| --- | --- | --- | --- |
| `pending` | 只读的表头和编号 | 查找该题型是否在表中 | 结构和顺序不变 |
| `mark_done` | 当前表头和编号 | 有匹配就摘下并释放节点 | 接住返回的新表头 |
| `report` | 只读数组与链表 | 打印最终结果 | 不改变统计，也不释放节点 |
| `main` | 标准输入 | 校验事件，更新数据，统一清理 | 正常结束和错误退出都不泄漏 |

### 先想清楚哪些条件始终成立

程序里可以给自己四条检查规则，也叫不变式（invariant）。

1. 每个编号都在 1 到 5 之间，所以映射后的数组下标在 0 到 4 之间。
2. 每类的正确数不会超过尝试数，所有尝试数之和恰好等于成功处理的事件数。
3. 链表里的编号互不重复，一个编号在表中，恰好说明它最近一次答错。
4. 任何一次更新完成后，从 `head` 都能走到所有尚未释放的节点，最终会遇到 `NULL`。

检查第 3 条时，要同时考虑答错且已存在、答错且不存在、答对且存在、答对且不存在四种组合。条件判断的内容来自第 3 章，存储它们的是第 5 和第 11 章学过的结构。

### 为什么还要返回表头？

设链表为 `3 → 2 → 1`，读到 `P3`。函数形参 `head` 是地址的副本。函数内只改自己的副本，调用者手里的地址仍指向准备释放的旧节点。因此调用处要写 `head = mark_done(head, id);`。

若读到的是 `P2`，则先把 3 号的 next 改到 1 号，再释放 2 号。释放之后不能再读取 2 号里的 next。最后返回表头 3，它仍是一个有效地址。

### 输入为什么用 int 接收字符？

`getchar()` 返回一个能表示字符的整数或 `EOF`。用 `int` 保存，才能在调用 `isspace` 或比较字符前可靠地区分输入结束。读到事件字母后再读一次，第二个字符必须是合法的数字。用 `digit - '0'` 把字符 `'3'` 转成整数 3。这里数字只占一位。

**在看示例前停一下。** 先写函数原型，再尝试只读入并打印事件。接着让数组部分工作。最后增加链表。每加一层，就重新运行第 2 节的样例。这样一旦结果改变，你大致知道问题从哪次修改出现。

## 4　可运行的参考项目

在自己的目录保存为 [review.c](review.c)。下面代码对应本章教学项目，后面的限时题另有题面。

~~~c
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>

#define TOPICS 5
#define LIMIT 300

struct topic {
    int attempts;
    int correct;
};

struct node {
    int id;
    struct node *next;
};

int pending(const struct node *head, int id) {
    for (const struct node *p = head; p != NULL; p = p->next) {
        if (p->id == id) {
            return 1;
        }
    }
    return 0;
}

struct node *mark_done(struct node *head, int id) {
    struct node *prev = NULL;
    struct node *p = head;
    while (p != NULL && p->id != id) {
        prev = p;
        p = p->next;
    }
    if (p != NULL) {
        if (prev == NULL) {
            head = p->next;
        } else {
            prev->next = p->next;
        }
        free(p);
    }
    return head;
}

void report(const struct topic topics[], const struct node *head) {
    for (int i = 0; i < TOPICS; i++) {
        if (topics[i].attempts > 0) {
            printf("%d: %d/%d\n", i + 1, topics[i].correct, topics[i].attempts);
        }
    }
    printf("Review:");
    if (head == NULL) {
        printf(" none");
    }
    for (const struct node *p = head; p != NULL; p = p->next) {
        printf(" %d", p->id);
    }
    printf("\n");
}

int main(void) {
    struct topic topics[TOPICS] = {0};
    struct node *head = NULL;
    int total = 0;
    int status = 0;
    int event;

    while ((event = getchar()) != EOF) {
        if (isspace(event)) {
            continue;
        }
        int digit = getchar();
        if ((event != 'F' && event != 'P') ||
            digit < '1' || digit > '0' + TOPICS) {
            status = 1;
            break;
        }
        if (total == LIMIT) {
            status = 2;
            break;
        }

        int id = digit - '0';
        if (event == 'P') {
            head = mark_done(head, id);
            topics[id - 1].correct++;
        } else if (!pending(head, id)) {
            struct node *fresh = malloc(sizeof *fresh);
            if (fresh == NULL) {
                status = 3;
                break;
            }
            fresh->id = id;
            fresh->next = head;
            head = fresh;
        }
        topics[id - 1].attempts++;
        total++;
    }

    if (ferror(stdin)) {
        status = 1;
    }
    if (status == 0) {
        report(topics, head);
    } else if (status == 1) {
        puts("Invalid input");
    } else if (status == 2) {
        puts("Too many events");
    } else {
        puts("Out of memory");
    }

    while (head != NULL) {
        struct node *next = head->next;
        free(head);
        head = next;
    }
    return status;
}
~~~

从 `chapter-12` 目录执行下面的命令。

~~~bash
cc -std=c11 -Wall -Wextra -Werror review.c -o review
printf 'F2 F1 F2 P1 P3 F5\n' | ./review
printf 'F5 P5\n' | ./review
printf 'F2 F' | ./review
echo $?
~~~

第三次运行中，最后一个 F 后面没有编号。程序会遇到输入结束，保留错误状态 1，释放已经加入的 2 号节点，然后结束。由于这里没有启用 shell 的特殊管道选项，紧跟着的 `echo $?` 会显示最后一个程序的退出状态。

### 回头检查这四个实现细节

- **初始化**　`struct topic topics[TOPICS] = {0};` 让五条记录的计数从零开始。这里的 0 表示没有作答，正确率不需要做一次除以零的计算。
- **先校验后更新**　编号和数量通过检查后才访问数组。分配新节点时也先检查结果，再把它连接到表头，最后增加尝试次数。
- **只读遍历**　`pending` 和 `report` 接收指向只读对象的指针。自己的游标仍然可以向后移动，通过该指针修改节点内容会受到限制。
- **统一清理**　输入循环遇到错误后用 `break`，保留退出原因。这样清理逻辑只写一次。每一轮先保存后继、再释放当前节点、最后移动表头。

### 需要多少时间和内存？

令 E 为事件数，K 为题型数。一次定位数组元素是 O(1)。链表里至多 K 个节点，查找或删除最坏检查 K 个节点。所有事件和最终报告合计最坏 O(EK + K)，额外空间 O(K)。本题 K 固定为 5，工作量随事件数近似线性增加，额外空间有固定上界。若将来题型数可以增长，要重新评估查找代价。

## 5　如何验证程序

不要把「程序没崩溃」当作唯一检查。输入不同顺序可能得到相同的统计，却有不同的待复习清单。首先挑能区分它们的用例。

| 输入 | 重点观察 | 如果出错先看哪里 |
| --- | --- | --- |
| 空输入 | 只有 `Review: none` | 空表分支和未练习的题型 |
| `F1 F2 F1` | 末行 `Review: 2 1` | 重复答错时有无多开节点 |
| `F1 F2 F3 P2` | 末行 `Review: 3 1` | 前驱节点的连接 |
| `F1 P1 F1` | 1 号 1/3，末行只出现一次 1 | 删除后是否允许重新加入 |
| `F5 P5` | 5 号 1/2，最后空表 | 删除唯一节点时有没有接回新表头 |
| `F1 P0` | 只有错误信息，退出 1 | 校验是否早于数组访问 |
| 301 条合法事件 | 只有数量错误，退出 2 | 把上限 300 写成了什么条件 |

在仓库根目录运行 `python3 check.py 12` 可以复测项目。遇到失败先看脚本报告的输入、预期输出和实际输出。若要继续检查内存，在支持下列工具的编译器上，从 `chapter-12` 目录执行

~~~bash
cc -std=c11 -g -Wall -Wextra -fsanitize=address,undefined review.c -o review_debug
printf 'F1 F2 F3 P2 P3 P1\n' | ./review_debug
printf 'F1 F2 X' | ./review_debug
~~~

第一组专门走中间、头部、唯一节点的删除路径。第二组在两个节点还存在时提前结束。后一组会输出 `Invalid input`，这是有意设计的错误路径。检测器若报告内存问题，再去核对相应的分配行与释放行。不同平台支持的检查项目可能不同。

## 6　把项目讲给同学听

关闭代码，用下列三个问题做一次两分钟的英文口头复盘。

- *Why do you store the topic ID in each node?* 解释数组记录和链表节点怎样对应。
- *What happens if the same topic fails twice?* 描述统计和顺序分别怎样变化。
- *Who frees the last node when the input is invalid?* 指出错误路径的清理责任。

最后把自己的改动、测试用例和一句解释写进本地 Git 的一次提交。用虚构数据练习，避免公开真实个人成绩和计分作业。

## 7　90 分钟独立验收 · 五道题

**先关掉项目源码，另建一个空目录。** 这是自学小测，题目均为原创，不附答案。时间分配为 10 + 25 + 10 + 30 + 15 分钟。每题 20 分。两道编程题分别记录成绩，发现薄弱点就回到对应章节练习。

### 题 1 · 读代码与画图，10 分钟

~~~c
int a[4] = {4, 1, 4, 2};
int *p = &a[1];
*p += a[0];
p = &a[3];
*p = a[1] - a[2];
~~~

每执行完一条语句，画出数组的四个位置和 p 指向的位置。说明哪一条只让已有指针改指别处，哪几条通过指针改写元素。最后一个元素的下标是多少？

### 题 2 · 数组限时题，25 分钟

实现 `int keep_first(int values[], int n);`。输入为 0–100 的整数，`0 <= n && n <= 300`，数组具有至少 n 个可用位置。保留每个不同数字第一次出现时的相对顺序，把它们依次放回原数组开头，返回保留的项数。有效区间之外的旧值不参与评分。不得排序，也不得读写越界。写自己的 `main` 测试空输入、一个元素、全相同、相邻重复、分散重复、包含 0 和 100 的情况。

### 题 3 · 字符串和输入，10 分钟

对一个容量为 5 的字符数组反复调用 `fgets`，每次传入整个数组的容量。输入是 `robot`、一个换行、`AI`，最后没有换行。逐次画出每次成功读取后的有效字节与字符串结束符。解释为什么不能把每一次成功读取都记成一整行。未被这次读取写入的区域用另一种记号标出。

### 题 4 · 链表限时题，30 分钟

给定节点类型 `struct item { int value; struct item *next; };`。实现 `struct item *remove_all(struct item *head, int target);`，删除并释放所有值等于 target 的节点，保持其余节点原有顺序，返回新的表头。

输入保证是无环单链表，所有节点分别动态分配。不得新建替代链表，也不得把数据拷进数组再重建。自己构造空表、唯一节点匹配、连续多个头节点匹配、相邻中间节点匹配、尾部匹配、全匹配和无匹配的样例。调用者负责清理返回的剩余节点。

### 题 5 · 反例与说明，15 分钟

有同学说「只要两段输入里每个题型的正确次数和尝试次数完全相同，最后的复习清单也一定相同」。判断这个说法，自己构造两组短输入进行验证。要求完整写出两次统计和清单，解释原因，并用一到两句英文概括发现。

### 自评与补练

| 题 | 20 分如何分配 | 需要补练时 |
| --- | --- | --- |
| 1 | 逐步状态 12，指针与值的解释 8 | [第 9 章](../chapter-09/README.md) |
| 2 | 结果和顺序 8，返回有效长度 4，边界 4，独立测试 4 | [第 5 章](../chapter-05/README.md)、[第 6 章](../chapter-06/README.md) |
| 3 | 字节图 12，换行与结束条件 8 | [第 7 章](../chapter-07/README.md) |
| 4 | 正确连接与表头 8，内存释放 6，边界和测试 6 | [第 10 章](../chapter-10/README.md)、[第 11 章](../chapter-11/README.md) |
| 5 | 构造与演算 10，逻辑解释 6，英文说明 4 | 回到本章第 2 节重画清单 |

[2027 COMP1511 Handbook](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/COMP1511) 当前列出的期末特别要求是数组类题中至少一道达到该题 50%，链表类题中也至少一道达到该题 50%。这里的五道练习和分值不对应正式考试的题数、时长或评分。请以就读学期的大纲为准。

复盘时把问题具体到一行代码或一个输入。比如「删掉第一个节点后，调用者还在用之前的地址」。重新画图，修复，再换一组输入独立重做。完成这一轮后，可以沿第 9 周计划进入数学 1A。

[← 第十一章](../chapter-11/README.md)　·　[第 9 周及后续安排](../guide/plan.md)　·　[下一章 · 高中数学补缺 →](../chapter-13/README.md)　·　[回到首页](../README.md)
