[← 第十章 · 动态内存](../chapter-10/README.md)　·　[学习首页](../README.md)　·　[第 8 周计划](../guide/plan.md)　·　[项目源码](todo.c)　·　[第十二章 →](../chapter-12/README.md)

# 第十一章　单向链表与待办清单

你记了三件事。编号 12 是交作业，编号 35 是买牛奶，编号 28 是还书。每次想到新任务，就把它放在最前面。现在你刚买完牛奶，想从清单中划掉 35，保留另外两件事的相对顺序。

上次使用数组（array）时，如果要求任务连续存放，删掉中间一项后就要把后面的元素往前挪。今天换一种记法。把每件事写在一张卡片上，卡片可以散放在不同抽屉里。每张卡片还记下**下一张卡片在哪个抽屉**。删掉买牛奶这件事时，只要修改一个抽屉号码，再把多余的卡片回收。

这就是单向链表（singly linked list）。本章用它练习 COMP1511 里的指针和动态内存，为 COMP2521 的数据结构做准备。下面的任务编号、命令格式与考核标准都是预习练习的约定。

**学完后的目标**　看到一段链表代码，能先画出箭头，再判断程序会读哪个节点、改哪个地址、释放哪块内存。能从空表开始独立完成增、查、删和清理，能说明删除第一个节点为何需要特别处理。

| 第 8 周 | 动手任务 | 合上讲义后要能做到 |
| --- | --- | --- |
| 周二 | 用三张纸片手接一条链 | 分清节点内容、节点地址、下一节点地址 |
| 周三 | 依次加入 12、35、28，连续打印两次 | 解释头插顺序和遍历终点 |
| 周四 | 分别删除中间、头部、尾部，再释放整表 | 找到每条需要改写的箭头 |
| 周五 | 编译并测试待办清单 | 验证重复编号、无效命令与提前退出 |
| 周六、周日 | 闭卷完成一道数组题和一道链表题，复画删除过程 | 用最小失败输入定位错误 |

## 1　周二 · 先用手接一条链

### 一张卡片需要几格？

先画三个抽屉，贴上 A、B、C。想象这些字母是电脑里的内存地址（memory address）。卡片的第一格写任务编号，第二格写下一张卡片的地址。再在桌面贴一张小纸条，记住第一张卡片的位置。

~~~text
桌面纸条 head = C

抽屉地址       id       next
    A         12       NULL
    B         35       A
    C         28       B

沿箭头阅读
head ──► C [28 | B] ──► B [35 | A] ──► A [12 | NULL]
~~~

从桌面出发，第一次打开 C，读到 28。第二格写着 B，所以接着打开 B。最后在 A 读到 12，第二格是空指针（null pointer）`NULL`，到这里结束。请把表格的三行顺序调换，再沿着箭头读一遍。只要地址标签和卡片内容没变，读出的任务顺序也不会变。

编译器需要一份卡片的格式说明。我们用结构体（structure）定义一个节点（node）。

~~~c
struct node {
    int id;
    struct node *next;
};
~~~

- `struct node` 是一种类型。右花括号后面的分号是这条声明的一部分。
- `id` 是整数。两个节点可以有相同的任务编号，但它们仍各自占有独立的存储空间。
- `next` 是指针（pointer），可以指向另一个同类型节点。它只保存一个地址或空指针。如果直接在一张卡里嵌套一整张同样的卡，那张卡里又需要一张，编译器无法算出总大小。
- 头指针（head pointer）`head` 单独存在。`struct node *head = NULL;` 表示空表（empty list）。这时连第一张卡片都没有。只有一个节点时，`head` 指向那张卡片，而它的 `next` 才是 `NULL`。

### 先不分配内存，练习看懂表达式

把下面的片段放在已定义 `struct node` 的程序的 `main` 里，确保已包含 `stdio.h`。这个实验只用局部变量，做完以后再换回项目代码。

~~~c
struct node a = {12, NULL};
struct node b = {35, &a};
struct node c = {28, &b};
struct node *head = &c;

printf("%d\n", c.id);
printf("%d\n", head->id);
printf("%d\n", head->next->id);
~~~

前两行各打印 28。手里直接拿到结构体变量 `c` 时，用点号 `.` 取成员。手里拿到指针 `head` 时，用箭头 `->` 找到它指向的结构体并取成员。`head->id` 与 `(*head).id` 等价。第三行先从 C 取出 B 的地址，再打开 B 取编号，所以打印 35。

把右手食指放在 C，左手食指也放在 C。右手移到 B，左手仍能找到 C。同理，`struct node *cur = head;` 复制了地址。接着写 `cur = cur->next;` 只移动游标（cursor）`cur`。如果改写的是 `cur->id`，改变的就是卡片本身，其他指向同一张卡的指针也能看到变化。

**本实验不能调用 `free`。** 这里的三个节点都是局部变量，已经有自己的生存期。后面项目由 `malloc` 分配节点，才由我们逐个释放。也别把上面局部变量的地址传出函数后继续使用。

### 什么时候可以放心往前走？

在本章的每个操作完成之后，检查三条约定。它们叫作不变量（invariant），意思是无论清单怎么变，这些条件都应该保持成立。

1. 空表时头指针为 `NULL`。非空时头指针能找到第一个有效节点。
2. 顺着 `next` 能访问每个保留的节点恰好一次，最后走到 `NULL`。没有任何箭头绕回之前的节点。
3. 项目中每个成功分配的节点，要么还能从头找到，要么已经被释放一次。不能有指向已释放节点的链内箭头。

## 2　周三 · 把最新任务放在最前面

假设已经有 `35 → 12`，要把 28 放到前面。给自己两张便签，分别写 `head` 和 `fresh`。先不要动头指针。

~~~text
① 申请新节点，检查申请是否成功
head  ──► B [35 | A] ──► A [12 | NULL]
fresh ──► C [ ? | ?]

② 写完新节点的两个成员
head  ──────────────────┐
                        ▼
fresh ──► C [28 | B] ──► B [35 | A] ──► A [12 | NULL]

③ 调用者接收新的头指针
head  ──► C [28 | B] ──► B [35 | A] ──► A [12 | NULL]
~~~

头插（insert at the front）的关键是趁旧表入口还在，先把它写进新节点。

~~~c
struct node *push_front(struct node *head, int id) {
    struct node *fresh = malloc(sizeof *fresh);
    if (fresh == NULL) {
        return NULL;
    }
    fresh->id = id;
    fresh->next = head;
    return fresh;
}
~~~

`sizeof *fresh` 问的是一个完整节点需要多少字节。这里类型大小固定，`sizeof` 不会真的去读取指针指向的内容。`sizeof fresh` 问的却只是指针本身的大小，申请的空间可能不够放整个节点。

第一次插入时，旧表为空，`fresh->next = head;` 会自然地写入 `NULL`。这一个赋值就能同时处理空表和非空表。

调用者要格外小心。函数规定申请失败返回 `NULL`。若直接写 `head = push_front(head, id);`，一旦失败，原先指向 B 的唯一入口就会被覆盖，连释放旧表的机会也丢了。项目先用 `new_head` 暂存结果，成功后才改写 `head`。若失败，保留旧入口供清理使用。

### 遍历时，把入口留给下一次操作

遍历（traversal）就是从头到尾读一次。按下面的顺序，每轮只做两件事，读当前节点，再走向下一个节点。

~~~c
const struct node *cur = head;
while (cur != NULL) {
    printf(" %d", cur->id);
    cur = cur->next;
}
~~~

`const` 表示不能通过这个指针改写当前节点的成员，但指针自己仍能移到下一站。项目的打印函数还会加上标题和末尾换行。试着逐行填写下面这张追踪表（trace table）。

| 检查条件时的 cur | 可以读成员吗 | 本轮读到的编号 | 更新后的 cur |
| --- | --- | ---: | --- |
| C | 可以 | 28 | B |
| B | 可以 | 35 | A |
| A | 可以 | 12 | NULL |
| NULL | 不可以，退出 | — | — |

如果写成 `while (cur->next != NULL)`，在最后一张卡片上就会停下，漏掉 12。空表时问题更严重，连第一次条件检查都试图去打开一张不存在的卡片。

**周三验收**　把 12、35、28 逐个插入。每插一次就画出入口。最后连续打印两次，两次顺序都应该是 28、35、12。若只剩 28，先看新节点是否记下了旧表入口。若一直重复 28，检查是否把新节点的 `next` 指向了自己。

## 3　周四 · 删除先找入口，再归还内存

### 删掉中间的 35

一个人在单行道上往前走，走到 B 时只能看到下一站 A。想把 B 从路线中去掉，还需要知道上一站 C 在哪里。用第二个指针 `prev` 保存前驱节点（predecessor），让它始终落后 `cur` 一步。

~~~c
struct node *prev = NULL;
struct node *cur = head;
while (cur != NULL && cur->id != id) {
    prev = cur;
    cur = cur->next;
}
~~~

这里的 `&&` 有短路求值（short-circuit evaluation）的性质。先看左边，若 `cur` 为空，右边就不会执行。若交换左右两项，空表或查找失败时就可能先访问空指针。循环体的两行顺序也很重要。得先把现在的位置留给 `prev`，再把 `cur` 往前移。

| 查找 35 的时刻 | prev | cur | 操作 |
| --- | --- | --- | --- |
| 起步 | NULL | C | 28 与目标不同，前进一步 |
| 第二次检查 | C | B | 35 等于目标，停下 |
| 改写连接 | C | B | 将 B 保存的 A 地址写入 C 的 next |
| 释放之后 | C | 不再使用 | 从 head 仍然能读出 28、12 |

~~~text
原来     head ─► C [28 | B] ─► B [35 | A] ─► A [12 | NULL]

改接后   head ─► C [28 | A] ─────────────────► A [12 | NULL]
                             cur ─► B [35 | A] ──┘

回收后   head ─► C [28 | A] ─► A [12 | NULL]
~~~

执行 `prev->next = cur->next;` 时，复制的是一个地址。此时 B 仍然存在，只有 `cur` 还指向它。下一步 `free(cur);` 把 B 占用的内存归还。若先归还再去读 `cur->next`，就是释放后使用（use after free）。即使某次运行还碰巧读到了 A，也不能依赖这个结果。

### 删头时，谁保存着需要改写的箭头？

如果目标是 28，循环一次也不执行。此时 `cur` 是 C，`prev` 仍为 `NULL`，不存在上一张卡片。通往 C 的入口就写在头指针里，所以需要让头指针改指 B。

~~~c
if (cur == NULL) {
    return head;
}
if (prev == NULL) {
    head = cur->next;
} else {
    prev->next = cur->next;
}
free(cur);
return head;
~~~

请特别注意两个判断的顺序。空表时 `cur` 和 `prev` 都为空，要先处理没有找到节点的情况。

| 原表 | 删除目标 | 改写哪一处 | 返回的表 |
| --- | ---: | --- | --- |
| 空 | 35 | 无 | 空 |
| 35 | 35 | head 变为 NULL | 空 |
| 28 → 35 → 12 | 28 | head 指向 35 所在节点 | 35 → 12 |
| 28 → 35 → 12 | 12 | 35 的 next 变为 NULL | 28 → 35 |
| 28 → 35 → 12 | 99 | 无 | 28 → 35 → 12 |
| 35 → 28 → 35 | 35 | head 指向 28 所在节点 | 28 → 35 |

C 的参数采用值传递（pass by value）。调用 `remove_first` 时，函数拿到的是头指针的副本。在函数里修改这个副本，调用者的头指针不会自动跟着变。所以要写成下面这样。

~~~c
head = remove_first(head, id);
~~~

若忽略返回值，删中间节点时可能看不出问题，因为两个指针指向同一批节点，改写卡片上的地址对调用者可见。删头时，原来的第一张卡片已经回收，调用者却还拿着它的地址，形成悬空指针（dangling pointer）。这就是为什么一定要单独测试删头。

### 清空整条链

~~~c
void free_list(struct node *head) {
    while (head != NULL) {
        struct node *next = head->next;
        free(head);
        head = next;
    }
}
~~~

在纸上用手遮住即将释放的卡片。遮住之前，你必须先记下下一站，否则后面整条链都找不到了。上面三行代码分别是保存下一站、回收当前卡片、移动到下一站。走到尾节点时，保存下来的下一站是 `NULL`，下一轮检查就退出。

项目在最后一次使用清单后调用 `free_list(head)`，之后不再读取这个指针。若你准备清空后继续接收任务，还要在调用者里把 `head` 重新设为 `NULL`。

### 一条链越长，哪一步越贵？

假设表里有 n 个节点，只比较访问节点的次数，暂时忽略系统分配内存的耗时。头插只改动固定几处，记作 O(1)，读作常数时间（constant time）。打印全表、释放全表都要走 n 步，记作 O(n)，读作线性时间（linear time）。删头只需常数步，但删除一个给定编号，最坏要先找遍 n 个节点。知道节点和前驱的位置之后，真正的改接才只需要常数步。

数组能直接按下标取出第 100 项。单向链表只记得下一站，得从头依次前进。以后遇到选择数据结构的题，先问最常做的是哪几种操作。

## 4　周五项目 · 用一行命令管理一张清单

### 先定输入和输出

每次启动都从空表开始。每行一个命令，使用英文半角字符，行首行尾都不加空格。行与行用换行符 `\n` 分隔。输入文件用 LF 换行，最后一行可以没有换行符。

| 命令 | 含义 | 标准输出 |
| --- | --- | --- |
| `+35` | 在头部加入任务 35，允许重复 | 无 |
| `-35` | 从头找，删除第一个 35，找不到就保持原样 | 无 |
| `?` | 打印整表 | 空表打印 `Empty`，否则打印 `Tasks:`，每个编号前恰好一个空格 |
| `q` | 清理并退出，后面的命令不再处理 | 无 |

编号限十进制整数 1 到 9999，禁止前导零。空行、未知命令、缺编号、`+01`、`-0`、`+10000`、`?x` 和 `+2 ` 都算输入错误。每条输出占一行，无尾随空格，不打印输入提示。

- 正常读完文件（end of file，EOF）或遇到有效的 `q`，退出状态为 0。空输入也是正常结束。
- 第一处输入错误或读取失败时停止，清理后打印 `Invalid input`，退出状态为 1。之前已经打印的行保留。
- 内存申请失败时停止，清理后打印 `Out of memory`，退出状态为 2。

### 先读一个字符，怎么把它变成编号？

`getchar()` 每次从标准输入拿一个字符。用 `int` 保存返回值，可以区分正常的字符和特殊的 `EOF`。主循环先取命令符。如果取到 `+` 或 `-`，就让 `read_id` 接手，读到这一行结束。读到 `?` 或 `q` 时直接检查下一个字符是否为行尾。

以 `+305` 为例。字符 `'3'` 减去字符 `'0'` 得到整数 3。每来一位，把已有数字乘 10，再加上新的一位，所以过程是 0 → 3 → 30 → 305。如果已经累积到四位数，还要再放一位，程序会在乘法之前拒绝输入。这样即使有人粘贴几百位数字，也不会让编号的计算溢出。由于合法编号总是正数，可以用返回值 0 表示读取失败。

`line_end` 还用 `ferror(stdin)` 检查读取错误。主循环中的 `break` 会跳到循环之后，让正常退出和错误退出都经过同一个清理位置。第一次读完整代码时，建议先遮住输入函数，顺着 `main` 找到四个链表操作，第二遍才读字符处理。

### 完整源码

可以打开 [todo.c](todo.c) 对照。先试着独立写前四个函数，再检查你在每个出口上交给调用者的指针。

~~~c
#include <stdio.h>
#include <stdlib.h>

struct node {
    int id;
    struct node *next;
};

struct node *push_front(struct node *head, int id) {
    struct node *fresh = malloc(sizeof *fresh);
    if (fresh == NULL) {
        return NULL;
    }
    fresh->id = id;
    fresh->next = head;
    return fresh;
}

void print_list(const struct node *head) {
    if (head == NULL) {
        puts("Empty");
        return;
    }
    printf("Tasks:");
    const struct node *cur = head;
    while (cur != NULL) {
        printf(" %d", cur->id);
        cur = cur->next;
    }
    putchar('\n');
}

struct node *remove_first(struct node *head, int id) {
    struct node *prev = NULL;
    struct node *cur = head;
    while (cur != NULL && cur->id != id) {
        prev = cur;
        cur = cur->next;
    }
    if (cur == NULL) {
        return head;
    }
    if (prev == NULL) {
        head = cur->next;
    } else {
        prev->next = cur->next;
    }
    free(cur);
    return head;
}

void free_list(struct node *head) {
    while (head != NULL) {
        struct node *next = head->next;
        free(head);
        head = next;
    }
}

int line_end(int c) {
    return c == '\n' || (c == EOF && !ferror(stdin));
}

// IDs have one to four digits and no leading zero.
int read_id(void) {
    int c = getchar();
    if (c < '1' || c > '9') {
        return 0;
    }
    int id = 0;
    while (c >= '0' && c <= '9') {
        if (id > 999) {
            return 0;
        }
        id = id * 10 + (c - '0');
        c = getchar();
    }
    if (!line_end(c)) {
        return 0;
    }
    return id;
}

int main(void) {
    struct node *head = NULL;
    int status = 0;
    int cmd;
    while ((cmd = getchar()) != EOF) {
        if (cmd == '?' || cmd == 'q') {
            if (!line_end(getchar())) {
                status = 1;
                break;
            }
            if (cmd == 'q') {
                break;
            }
            print_list(head);
        } else if (cmd == '+' || cmd == '-') {
            int id = read_id();
            if (id == 0) {
                status = 1;
                break;
            }
            if (cmd == '+') {
                struct node *new_head = push_front(head, id);
                if (new_head == NULL) {
                    status = 2;
                    break;
                }
                head = new_head;
            } else {
                head = remove_first(head, id);
            }
        } else {
            status = 1;
            break;
        }
    }
    if (ferror(stdin)) {
        status = 1;
    }
    free_list(head);
    if (status == 1) {
        puts("Invalid input");
    } else if (status == 2) {
        puts("Out of memory");
    }
    return status;
}
~~~

### 编译并验证

在终端进入 `chapter-11` 文件夹，编译成功后再运行。以下命令中的 `printf` 由终端执行，竖线将这些字符送给待办清单程序。

~~~bash
cc -std=c11 -Wall -Wextra -Werror todo.c -o todo
printf '?\n+12\n+35\n+28\n?\n-35\n?\n-28\n?\n-12\n?\nq\n' | ./todo
echo $?
~~~

逐行对照。最后的 0 来自 `echo $?`，表示上一条流水线正常结束。

~~~text
Empty
Tasks: 28 35 12
Tasks: 28 12
Tasks: 12
Empty
0
~~~

再故意在表还没清空时给错误命令。预期先看到 `Tasks: 7`，再看到 `Invalid input` 和退出状态 1，最后的查询不会执行。

~~~bash
printf '+7\n?\n+0003\n?\n' | ./todo
echo $?
~~~

运行 `./todo` 也能逐行手动输入。输入添加命令后程序保持安静，这是正常行为。输入 `?` 并回车看结果，输入 `q` 并回车退出。

### 输出正确，内存就一定安全吗？

两个程序可能打印相同的结果，其中一个却遗漏了释放操作，导致内存泄漏（memory leak）。可以在纸上记一笔账。每次成功插入记加一，删除命中时记减一，最终清理时每回收一个节点再减一。结束时总账应该是零，还要逐张确认没有一张卡片被重复回收。

若本机编译器支持地址消毒器（AddressSanitizer），可另编译一个带检查的版本。它能帮助发现部分内存访问错误，泄漏检测是否可用取决于平台。

~~~bash
cc -std=c11 -Wall -Wextra -Werror -g -fsanitize=address -fno-omit-frame-pointer todo.c -o todo_check
printf '+9\n+8\n+9\n-9\n?\nq\n' | ./todo_check
~~~

应看到 `Tasks: 8 9`。若出现诊断，先找到第一处提到自己源码行号的地方。某组输入没有触发警告，只能说明这一次运行没有报告相应错误。

| 现象或英文提示 | 先检查哪里 |
| --- | --- |
| `segmentation fault`，访问内存时异常退出 | 空表时是否读取了 `cur->id`，删头时是否写了 `prev->next` |
| `heap-use-after-free`，释放后继续读写 | 是否在 `free` 后才找下一站，是否漏接删除函数的返回值 |
| `double free`，重复释放 | 释放前是否已把节点从链中摘掉，清理函数是否运行了两次 |
| 打印停不下来 | 是否忘记移动游标，是否有箭头指回自身或前面的节点 |
| 删除重复编号时少了不止一项 | 找到第一项后，是否还在继续删除 |
| 输入文件每行看起来都正确却报错 | 是否有多余空格，文件是否用 CRLF 换行 |

## 5　五道独立练习

以下题目不附答案。每题从本章原版项目或一张白纸开始，彼此不依赖。保留原版源码，用副本练习。每题 20 分，行为或手推过程占 10 分，边界测试占 6 分，解释占 4 分。

1. **纸笔追踪**　按顺序执行 `+6`、`+2`、`+6`、`-6`、`-7`、`-6`、`-2`。给每个新节点分配不同的字母地址，逐步画出所有箭头。每次删除要标出查找停止时的两个指针，并列出实际归还的地址。最后补做一次对空表的删除。
2. **统计出现次数**　实现 `size_t count_id(const struct node *head, int id)`。只读链表，不打印，不改变原表。用空表、完全不匹配、全部匹配以及相同编号被隔开的输入测试，说明循环停止条件。
3. **把任务放到末尾**　实现 `struct node *append(struct node *head, int id)`。成功时返回更新后的入口。分配失败时返回 `NULL`，且调用者能保留原表。分别验证空表、单节点和连续追加三次。说明与头插相比访问的节点数有什么变化。
4. **删除全部匹配项**　实现 `struct node *remove_all(struct node *head, int id)`，保留其余节点的先后顺序，不分配新节点。覆盖连续删头、中间相邻的重复值、尾部匹配、全部匹配和完全不匹配。提交前核对分配与释放记录。
5. **把第一项移到最后**　实现 `struct node *rotate_left(struct node *head)`。空表和单节点保持原状，其余情况将首节点移到尾部。禁止新建或释放节点，也不要交换编号。用三个节点连续操作三次，每次画图并说明链表是否仍然满足三条不变量。

### 周六验收与周日复盘

- [ ] 不看源码，限时 15 分钟用数组完成一项热身。给定长度 n 和一个目标编号，原地删除第一个匹配项，返回新长度，保持其余元素顺序。测试长度为 0、1 和 4 的数组。
- [ ] 再用 25 分钟独立写出链表版的删除与整表清理。测试空表、单节点、删头、删尾、重复编号和未命中。每种情况都能说出函数返回的地址。
- [ ] 能解释为什么插入失败返回 `NULL` 要保留旧入口，而删除成功返回 `NULL` 有时恰好是正确的新入口。
- [ ] 周日重新画一遍删头和删中间节点的过程。用英语读出 head pointer、current node、previous node、next pointer，边读边指出各自的位置。

错题记录建议保留四项内容，分别是最短输入、预期输出、实际表现和第一条画错的箭头。需要批改时，把题号、代码、测试输入和你的解释一起发来。

[← 第十章 · 动态内存](../chapter-10/README.md)　·　[学习首页](../README.md)　·　[第 8 周计划](../guide/plan.md)　·　[第十二章 · C 语言综合项目 →](../chapter-12/README.md)
