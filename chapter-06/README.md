[← 第五章 · 数组](../chapter-05/README.md)　·　[学习首页](../README.md)　·　[第 6 周计划](../guide/plan.md)　·　[项目源码](functions.c)

# 第六章　函数 · 把成绩统计拆成可以单独验证的小问题

第五章里，你已经能把一串成绩画成直方图。现在有人递来一张小纸条，上面只写了三个问题。

- 有多少人达到 50 分？
- 最低分是多少？
- 最高分是多少？

手里有一份已经检查过的成绩表，记着 `62 49 50 80`。你可以把它交给三位同学，一位负责数人数，一位负责找最小值，一位负责找最大值。最后请第四位同学把三个结果写到黑板上。

写程序时也可以这样分工。每位同学只需知道自己收到什么、要完成什么、最后交回什么。这是理解 **函数（function）** 的起点。先在纸上算出这三个答案，留到第 6 节和程序对照。

**第 6 周周一**　学会写函数声明，看懂参数如何传入、结果如何返回。

**第 6 周周二**　画出一次调用过程，理解变量的作用域，把读入、统计和打印拆开。最后只看输入输出要求，独立重写一个统计函数。

## 1　从一行判断开始

假设自习小组约定 50 分及以上叫做“达标”。这个分界点仅用于本章练习。回想第三章学过的条件判断，试着先写出判断达标的表达式。

~~~c
if (score >= 50) {
    printf("Pass\n");
}
~~~

明天如果要在三处使用相同规则，可能会有人一处写 `>= 50`，另一处写成 `> 50`。两处只有在遇到 50 时才露出差别。把这个问题单独起名叫 `is_pass`，其他地方就可以直接问“这个成绩达标吗”。

把下面的完整程序保存为 `first_function.c`。先猜它打印几行，每行是什么。

~~~c
#include <stdio.h>

int is_pass(int score);

int main(void) {
    int mark = 49;
    int answer = is_pass(mark);
    printf("%d\n", answer);
    printf("%d\n", is_pass(mark + 1));
    return 0;
}

int is_pass(int score) {
    return score >= 50;
}
~~~

在终端进入源文件所在目录，编译后运行程序。

~~~bash
cc -std=c11 -Wall -Wextra -Werror first_function.c -o first_function
./first_function
~~~

把你预测的结果和实际输出逐行比较。

~~~text
0
1
~~~

### 同一个名字出现了三种用法

| 名称 | 代码 | 读法 |
| --- | --- | --- |
| 声明（declaration），这里也是函数原型（prototype） | `int is_pass(int score);` | 提前告诉编译器，稍后有一个接收整数、返回整数的函数 |
| 调用（call） | `is_pass(mark)` | 把这次算出的输入交给函数执行，取回结果 |
| 定义（definition） | `int is_pass(int score) { ... }` | 写出函数真正要执行的步骤 |

读声明时，从函数名开始，再看括号，最后看左侧的类型。这里的 `int` 出现两次。括号里的是输入类型，最左边的是返回类型（return type）。声明末尾有分号。定义的函数头后面直接跟左花括号，整个函数体（function body）写在一对花括号内。

编译器从前往后读源文件。在 `main` 里第一次调用之前，它要先看到相应的声明或定义。你可以把整个 `is_pass` 的定义挪到 `main` 上方，这时前面单独的原型就可以省去。标准 C 要求这些函数在彼此的花括号外定义。

**动手试一次**　先只移动定义，重新编译。两行输出是否改变？再恢复原顺序，在副本中仅删除开头的原型，保留底下的定义。用同一条编译命令，观察编译器在第一次调用处给了什么提示。修复后再继续。

## 2　谁把什么交给了谁？

函数定义中括号里的 `score` 是形式参数（parameter，简称形参）。调用时括号中的 `mark`、`mark + 1` 是实际参数（argument，简称实参）。把形参想成表格里的空格，把实参想成你这次填进去的内容。

我们把第一次调用单独拿出来看。

~~~c
int answer = is_pass(mark);
~~~

可以慢慢读成五个动作。

1. 当前正在执行 `main`，它是调用者（caller）。读出 `mark` 的值 49。
2. 进入被调用的函数（callee）`is_pass`，这次调用创建自己的参数 `score`，初始值为 49。
3. 算出 `49 >= 50`，结果是 0。
4. `return` 结束这一次 `is_pass` 调用，把整数 0 交回调用处。
5. `main` 继续完成这行语句，`answer` 获得 0。下一行的 `printf` 才把它显示出来。

第二次的实参是表达式 `mark + 1`。先算出 50，再用 50 初始化这次的 `score`，返回值为 1。原来的 `mark` 还是 49。最外层的 `printf` 拿到这个 1，就能把它打印出来。

### 一个容易混淆的词 · 返回

把 `is_pass` 里面的 `return` 想成把写有答案的小纸条递还给提问的人。对方拿到纸条后，可以决定把它存起来、打印出来，或直接拿它做判断。

~~~c
int ok = is_pass(72);
printf("%d\n", ok);
if (is_pass(72)) {
    printf("Pass\n");
}
~~~

以上是放入 `main` 的片段，前提是已声明 `is_pass`。单独写一句 `is_pass(72);` 也会求值，但你没有使用结果，屏幕上什么都不会多出来。

第 1 章见过 `main` 里的 `return 0;`。它把退出状态交回程序的运行环境，通常 0 表示运行成功。这里 `is_pass` 返回的 0 表示没达标。**返回数字的含义，取决于函数与调用者的约定。** 一位同学得 49 分，整个统计程序仍然可以成功运行。

### void 的两个位置

~~~c
void print_heading(void) {
    printf("Score summary\n");
}
~~~

左侧的 `void` 表示没有值交回，括号中的 `void` 表示不需要传任何参数。调用时写 `print_heading();`。它会打印一行标题。不能写 `int title = print_heading();`，因为没有整数能放进 `title`。

返回类型为 `void` 的函数走到右花括号时会回到调用处。若想提前结束，可以写 `return;`。对于本章自己写的返回 `int` 的统计函数，检查每一条可能执行的路径，保证都能返回一个整数。特别留意 `return` 写在循环里面时，第一次执行到它就会退出整个函数。

## 3　为什么函数里改了分数，外面却没变？

下面是第二个独立小实验，保存在 `copy.c`。先用两张纸分别记下 `main` 和 `add_one` 的变量。

~~~c
#include <stdio.h>

int add_one(int score) {
    score = score + 1;
    return score;
}

int main(void) {
    int score = 49;
    int revised = add_one(score);
    printf("%d %d\n", score, revised);
    score = add_one(score);
    printf("%d\n", score);
    return 0;
}
~~~

| 执行位置 | `main` 的 score | `add_one` 的 score | 发生的事 |
| --- | ---: | ---: | --- |
| 刚进入第一次调用 | 49 | 49 | 把数值复制给形参 |
| 做完加法 | 49 | 50 | 只有形参被修改 |
| 第一次调用返回后 | 49 | 已结束 | `revised` 接住了 50 |
| 第二次调用返回，完成赋值后 | 50 | 已结束 | `main` 把收到的 50 写回自己的 `score` |

所以第一行输出 `49 50`，第二行输出 `50`。C 采用**值传递（pass by value）**。同名很容易让人误以为两个变量共享一张纸。试着只把 `add_one` 定义里出现的四个 `score` 统一改名为 `local_score`，`main` 保持原样，输出应该不变。

### 作用域与生存期

**作用域（scope）** 回答“在哪些代码位置可以用这个名字”。**生存期（lifetime）** 回答“这个变量在程序执行期间什么时候存在”。试着找出这个循环里每个变量能用到哪里。

~~~c
int total = 0;
for (int i = 0; i < 3; i++) {
    int part = i * 2;
    total += part;
}
printf("%d\n", total);
~~~

- `total` 在循环外声明，三轮都能使用它，结束后还能打印出 6。
- `part` 在循环体内声明，每一轮重新建立并初始化，分别是 0、2、4。出了右花括号，在这里就不能再用 `part`。
- 在循环头声明的 `i` 只在这条 `for` 语句的范围内可用。若在末尾的 `printf` 里改用 `i`，编译器会报告名字未声明。

本章的普通局部变量（local variable）在相应代码块执行结束时结束生存期。调用 `add_one` 期间，`main` 的 `score` 仍存在。只是 `add_one` 里用名字 `score` 能见到的是自己的形参。两者的区别就体现在这里。

## 4　把第五章的直方图拆开

先保留直方图原来的功能，抽出“给某个合法分数记一次”这个动作。这种在保留程序原有可观察行为的前提下重新组织代码的做法叫重构（refactoring）。

第五章的直方图把成绩分到 5 个区间。现在把循环里“找出组号，再把对应次数加一”的操作提取出来。保留原来的两个宏，避免重复定义。

~~~c
#define WIDTH 20
#define BANDS 5

void record_score(int frequency[], int score) {
    int band = score / WIDTH;
    if (score == 100) {
        band = BANDS - 1;
    }
    frequency[band]++;
}
~~~

把上面的定义放到 `main` 前。下面的调用片段写在 `main` 里，假设文件头已包含 `<stdio.h>`。

~~~c
int frequency[BANDS] = {0};
record_score(frequency, 50);
record_score(frequency, 50);
printf("%d\n", frequency[2]);
~~~

两次读到 50，做整数除法 `50 / 20` 得到组号 2，也就是 40–59 分这一组。若读到 100，直接除以 20 会得出无效下标 5，因此仍要用最后一个下标 4。回到第五章的完整程序，保留遍历成绩的循环头，循环体内只需要写 `record_score(frequency, scores[i]);`。用相同输入比较重构前后的输出。

为什么这次函数里的改动能留在外面，打印出 2？**关键在于这次复制给函数的值是什么。**

传递普通整数时，形参拿到的是整数的副本。作为函数实参的数组名在这里会转换为指向首元素的指针（pointer）。你可以想象教室里有一排 5 个抽屉，助手拿到了一份写有第一只抽屉位置的纸条。复制的是位置，教室里的抽屉还是同一排。于是助手在第 2 号抽屉里加一次计数，你也看得见。

第 9 章会正式画指针图。现在先记住两件事。

1. 写成 `int frequency[]` 的函数形参允许修改原数组元素。上面的函数约定调用者已经保证 `score` 在 0 到 100 之间，数组也确实至少有 5 个位置。
2. 若函数只应读取数据，在形参上写 `const int scores[]`。这样在函数里通过 `scores` 改元素时，编译器会提示错误。它也让读代码的人知道这个统计动作不会通过该参数改写成绩。

### 一个数组有两个容易混淆的长度

接下来改做纸条上的新需求。在保留输入顺序的原始成绩数组上求统计量。假设刚收到了 4 份成绩。

~~~c
int scores[300] = {62, 49, 50, 80};
int count = 4;
~~~

这里容量（capacity）是 300，有效长度（count）只有 4。其余 296 个元素在这个写法下初始化为 0，绝不能把它们计作 296 位同学。真实的 0 分也是有效成绩，因此也不能遇到零就停止。

在数组形参的位置，`int scores[]` 会调整成指针类型。函数无法仅凭它得知有效人数。在函数内部对这个形参使用 `sizeof` 测到的是指针大小。即使在原数组定义处求出了整个数组的容量，也仍然需要知道已经读入了几个人。最直接的办法是同时传入 `scores` 和 `count`。

~~~c
int count_passes(const int scores[], int count) {
    int passed = 0;
    for (int i = 0; i < count; i++) {
        if (is_pass(scores[i])) {
            passed++;
        }
    }
    return passed;
}
~~~

先找下标范围。这里能读的下标是 0 到 `count - 1`。调用时，`count_passes` 接收一整组有效成绩，而 `is_pass(scores[i])` 每次只得到其中一个整数。即使 `count` 为 0，以上循环也能自然跳过，最后返回 0。

## 5　项目设计 · 先写清各函数的约定

输入沿用第四章的要求。用空白分隔整数成绩，并以文件结束（EOF）表示输入完毕。每个成绩在 0–100 之间，最多 300 个。输入数字须在 `int` 能表示的范围内。这里使用 `scanf` 的整数读取规则，不处理超出整数表示范围的任意长数字串。

| 谁负责 | 收到什么 | 交回什么或产生什么效果 |
| --- | --- | --- |
| `main` | 标准输入中的成绩 | 检查范围与人数，保存数据，决定能否开始统计，返回退出状态 |
| `is_pass` | 一个已检查的成绩 | 达标返回 1，否则返回 0 |
| `count_passes` | 成绩数组和有效长度 | 达标人数 |
| `minimum` / `maximum` | 至少有一项有效成绩的数组和长度 | 最低分或最高分 |
| `print_summary` | 已验证非空的成绩数组和长度 | 调用三个统计函数，打印三行，不返回数值 |

**为什么要特意写“至少有一项”？** 因为找最低分时，我们准备先拿第一份真实成绩 `scores[0]` 作候选值。如果一份都没读到，就没有候选值。这个要求叫前置条件（precondition）。在入口处先拒绝空输入，后面三个需要非空成绩表的函数都可以依赖这个条件。

**为什么从下标 1 继续找？** 第 0 项已经在初始化时看过。只读到一份成绩时，循环一次也不需要执行，两个极值都是这一份成绩。若把最低分初值写成 0，面对全班最低分 49 的情况，程序也只会交出 0。

## 6　手推一次完整调用

以 `62 49 50 80` 为例，`main` 接受四份成绩，读到结束后调用 `print_summary(scores, 4)`。这里画出一次调用关系，往右是进入另一个函数，执行结束后回到上一层。

~~~text
main
└── print_summary
    ├── count_passes
    │   └── is_pass    每轮调用一次，共四次
    ├── minimum
    └── maximum
~~~

`print_summary` 会依次等三个函数返回。下面为方便纸笔核对，把三次遍历对齐在一张表里。每列记录的是处理完该下标后的值。

| 下标 | 成绩 | 本轮 is_pass | passed | low | high |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 62 | 1 | 1 | 62 | 62 |
| 1 | 49 | 0 | 1 | 49 | 62 |
| 2 | 50 | 1 | 2 | 49 | 62 |
| 3 | 80 | 1 | 3 | 49 | 80 |

程序实际先扫完人数，再扫最低分，最后扫最高分。三个函数分别有自己的循环变量 `i`。多读两遍小数组，换来每一段都容易单独检查。即使输入 300 份成绩，这三个统计循环合计也只有 300 + 299 + 299 次循环体执行。

## 7　完整项目与本地验收

先尝试按第 5 节的表格自己拼装程序。需要核对时再看 [functions.c](functions.c)。第四章的输入循环保留了原来的错误处理，只把保存总分的动作改成了按原顺序存入数组。

~~~c
#include <stdio.h>

#define CAPACITY 300
#define PASS_MARK 50

int is_pass(int score);
int count_passes(const int scores[], int count);
int minimum(const int scores[], int count);
int maximum(const int scores[], int count);
void print_summary(const int scores[], int count);

int main(void) {
    int scores[CAPACITY];
    int count = 0;
    int score;
    int result = scanf("%d", &score);

    while (result == 1) {
        if (score < 0 || score > 100) {
            printf("Invalid score\n");
            return 1;
        }
        if (count >= CAPACITY) {
            printf("Too many scores\n");
            return 1;
        }
        scores[count] = score;
        count++;
        result = scanf("%d", &score);
    }

    if (result != EOF || ferror(stdin)) {
        printf("Invalid score\n");
        return 1;
    }
    if (count == 0) {
        printf("No scores\n");
        return 1;
    }

    print_summary(scores, count);
    return 0;
}

int is_pass(int score) {
    return score >= PASS_MARK;
}

int count_passes(const int scores[], int count) {
    int passed = 0;
    for (int i = 0; i < count; i++) {
        if (is_pass(scores[i])) {
            passed++;
        }
    }
    return passed;
}

// Both minimum and maximum require at least one score.
int minimum(const int scores[], int count) {
    int low = scores[0];
    for (int i = 1; i < count; i++) {
        if (scores[i] < low) {
            low = scores[i];
        }
    }
    return low;
}

int maximum(const int scores[], int count) {
    int high = scores[0];
    for (int i = 1; i < count; i++) {
        if (scores[i] > high) {
            high = scores[i];
        }
    }
    return high;
}

void print_summary(const int scores[], int count) {
    int passed = count_passes(scores, count);
    int low = minimum(scores, count);
    int high = maximum(scores, count);
    printf("Passed: %d\n", passed);
    printf("Min: %d\n", low);
    printf("Max: %d\n", high);
}
~~~

在终端进入 `functions.c` 所在目录，先编译。第一条命令成功后再运行后面的例子。

~~~bash
cc -std=c11 -Wall -Wextra -Werror functions.c -o functions
printf '62 49 50 80\n' | ./functions
echo $?
~~~

~~~text
Passed: 3
Min: 49
Max: 80
0
~~~

前三行来自程序，最后一行是终端用 `echo $?` 显示的退出状态。程序不会提示你输入。直接运行 `./functions` 时，在终端逐行输入，最后在空行按 Ctrl+D 结束输入。

### 先预测，再复测

成功行的三项按达标人数、最低分、最高分列出，真正输出时每项独占一行并带上英文标签。失败时只输出错误信息，不显示部分统计。

| 输入 | 三项结果或错误信息 | 退出状态 | 重点 |
| --- | --- | ---: | --- |
| `49 50 51` | 2、49、51 | 0 | 正好达标 |
| `0` | 0、0、0 | 0 | 一人零分 |
| `42 42` | 0、42、42 | 0 | 重复且无人达标 |
| `100 80 3` | 2、3、100 | 0 | 最高分在开头 |
| 300 个 50 | 300、50、50 | 0 | 最后一个合法位置 |
| 301 个 50 | `Too many scores` | 1 | 写入前就检查容量 |
| 空文件或全空白 | `No scores` | 1 | 不能以第一项初始化极值 |
| `-1`、`101`、`50 abc`、`90.5` 分别输入 | `Invalid score` | 1 | 整数范围或读取失败 |

~~~bash
./functions < /dev/null
printf '50 abc\n' | ./functions
awk 'BEGIN { for (i = 0; i < 300; i++) print 50 }' | ./functions
awk 'BEGIN { for (i = 0; i < 301; i++) print 50 }' | ./functions
~~~

`90.5` 这个例子尤其值得追一次。第一次读整数可能成功取得 90，下一次读到小数点失败，返回 0。此时没有读到正常的文件结束，程序报告错误。只有先把整批输入检查完，才能决定是否输出摘要。

## 8　排错时先确定哪一层出了问题

| 观察到的现象 | 检查位置 |
| --- | --- |
| `implicit declaration of function` | 第一次调用之前有没有原型？函数名是否拼错？ |
| `conflicting types` | 把声明与定义并排，返回类型、形参类型及顺序是否一致？ |
| `undefined reference` 或链接时找不到符号 | 只有原型却没有定义，或编译时漏掉了定义所在的源文件 |
| 只数了第一个人 | 在 `count_passes` 的右花括号旁画线，检查 `return passed;` 是否在循环外 |
| 一人时极值错误 | 检查初值是否取自第一份真实成绩，以及输入为空时能否跳过统计 |
| 打印行数比预期多 | 是否在计算函数和显示函数中都调用了 `printf`？ |

如果三行中只有达标人数不对，先在 `main` 的副本里临时单独打印 `is_pass(49)` 和 `is_pass(50)`。若判断正确，就把精力放到计数循环和它收到的长度上。修好后删掉临时打印，重新执行整张验收表。这种把大问题缩小到单个函数的习惯，后面写更长的程序时尤其有用。

## 9　五道独立练习

先独立完成，以下题目不附答案。涉及成绩表时沿用本章的输入约定。练习中若允许空表，请直接在自己的测试程序里用有效长度 0 调用函数。

1. **读原型**　给 `int between(int value, int lower, int upper);` 写一份中文说明。约定上下界都包含在内，且下界不大于上界。写出定义、三次调用、一组恰好落在端点上的输入，标出形参与实参。
2. **手推值传递**　把第 3 节的 `add_one` 放进新程序，令 `int x = 7;`，顺序执行 `add_one(x);`、`int y = add_one(x);`、`x = add_one(y);`。逐行记录可见变量和返回值，解释第一句造成的影响。
3. **有效长度**　实现 `int count_equal(const int values[], int count, int target);`。用同一个有 6 项的数组，分别只统计前 0、前 3、全部 6 项。设计一组能发现误把容量当长度的测试。
4. **只做显示**　写 `void print_stars(int n);`，按传入的非负整数打印相应数量的星号，再换行。利用它把第五章直方图中每一行的星号打印和换行动作独立出来。比较修改前后在空分组、单个星号、重复成绩上的输出。
5. **替换规则**　小组希望分别知道达 50、达 65 和达 85 分的人数。实现一个能接受门槛参数的计数函数，三次调用共享同一份数组。要求计数函数不打印、不修改数组。准备含三个门槛左右相邻值的测试，说明提高门槛时人数应该怎样变化。

**每题 20 分**　结果或手推过程正确 8 分，调用方式与函数职责清楚 4 分，能解释形参、作用域或有效长度 4 分，有边界测试和实际结果 4 分。把最难的一题隔天在空白文件里重写一次。

**周二复盘**　用一句英语说出 `minimum` 的输入要求，再画出 `main` 到 `is_pass` 的调用路径。最后想一想，若数组里每个元素改为一个字母，程序怎样才知道一句话在哪里结束？第七章会从这里开始。

[← 第五章 · 数组](../chapter-05/README.md)　·　[第七章 · 字符串 →](../chapter-07/README.md)　·　[学习首页](../README.md)
