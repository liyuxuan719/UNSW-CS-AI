[← 第十七章 · 积分](../chapter-17/README.md)　·　[学习首页](../README.md)　·　[第 10 周计划](../guide/plan.md)　·　[项目源码](solve.c)　·　[第十九章 →](../chapter-19/README.md)

# 第十八章　向量与矩阵，从两张收据算出单价

校园义卖有两种商品。小林买 2 本笔记本和 1 支笔，付了 11 澳元。小夏买 1 本笔记本和 3 支笔，付了 13 澳元。同一种商品单价固定，两张收据都没有折扣。你能算出每件商品的单价吗？

先把两张收据画在纸上，遮住价格。如果另一张收据恰好是第一张所有数量的两倍，你还需要知道什么，才能分开算出笔记本和笔的价格？先记下猜想，第 5 节再回来检验。

**本周安排**　第 10 周周三做第 1–3 节，练习向量和矩阵乘法。周四做第 4–6 节，独立写出每一步消元。周五读第 7–8 节，给手算结果写一个 C 语言检查程序。周六完成最后的五题，周日找出一条自己算错的等式，从那一步重新推。

[2027 MATH1131 课程说明](https://www.handbook.unsw.edu.au/undergraduate/courses/2027/MATH1131) 把向量、矩阵和用高斯消元解线性方程组列入代数部分。本章用实数做预习，C 项目用于练习之前学过的编程知识。课程中软件和作业的要求请看当期大纲。

## 1　先给每一个数字安排固定的位置

### 两个数字为什么要排好队？

向量（vector）可以先想成一组**顺序有意义**的数字。规定第一格写笔记本的单价，第二格写笔的单价。若分别为 4 澳元和 3 澳元，我们写成列向量（column vector）

$$
\mathbf p=\begin{pmatrix}4\\3\end{pmatrix}.
$$

横着写的一排叫行向量（row vector）。小林的购买数量可以记作 $\begin{pmatrix}2&1\end{pmatrix}$。每一格叫分量（component）。两种商品对应两个分量，我们说这两个价格组成一个二维向量。把 $\mathbf p$ 改成 $\begin{pmatrix}3\\4\end{pmatrix}$ 就把两种商品的价格调换了，小林的总价会从 11 变成 10。

写 $\mathbf p\in\mathbb R^2$ 时，$\in$ 读作 belongs to，表示「属于」。$\mathbb R$ 表示实数的集合，$\mathbb R^2$ 表示所有由两个实数组成的有序数对。本章默认把这类向量竖着排。

### 什么能加？乘一个数会怎样？

设两位同学的购买数量分别是 $\mathbf u=(2,1)^T$、$\mathbf v=(1,3)^T$。右上角的 $T$ 表示转置（transpose），把行变成列，或把列变成行。

- 两人合购，按相同商品相加。$\mathbf u+\mathbf v=(3,4)^T$。
- 小林再复制一份相同订单。$2\mathbf u=(4,2)^T$。这里的 2 是标量（scalar），它同时乘进每个分量。
- 比较两张订单。$\mathbf u-\mathbf v=(1,-2)^T$。负号表示小林比小夏少买了两支笔。

**先对齐含义，再对齐位置。** 两个向量长度相同也可能加错。如果第二张收据第一格写的是笔，就要先统一顺序。类似地，AI 模型训练时若第一个特征是身高，预测时不能悄悄换成体重。

### 把同样的运算画在方格纸上

现在换到地图，每格代表 1 米，向东为正 $x$，向北为正 $y$。顺着 $(2,1)^T$ 走，再顺着 $(1,3)^T$ 走，起点到终点的位移就是 $(3,4)^T$。图上只标出三处关键位置。

~~~text
北
4 | ·   ·   ·   B
3 | ·   ·   ·   ·
2 | ·   ·   ·   ·
1 | ·   ·   A   ·
0 | O   ·   ·   ·
  +---------------- 东
    0   1   2   3
~~~

位移向量 $\mathbf w=(3,4)^T$ 的欧几里得范数（Euclidean norm）就是箭头的直线长度。由勾股定理，

$$
\|\mathbf w\|=\sqrt{3^2+4^2}=5.
$$

注意两段路的总长度是 $\sqrt{5}+\sqrt{10}$ 米，约 5.40 米。直线距离只有 5 米。把非零向量除以自身范数得到同方向的单位向量（unit vector），此处为 $(3/5,4/5)^T$。它的长度正好为 1。零向量没有确定方向，不能拿它的长度作除数。

## 2　点积把两列数变成一个数

### 从收据算账到夹角

对相同维数的实向量，点积（dot product）要求对应分量相乘，再把乘积相加。对 $n$ 个分量，

$$
\mathbf u\cdot\mathbf p=\mathbf u^T\mathbf p
=\sum_{i=1}^{n}u_i p_i.
$$

求和符号 $\sum$ 让下标 $i$ 从 1 数到 $n$。放回义卖故事，$2\times4+1\times3=11$，结果是一个金额。回忆[第五章](../chapter-05/README.md)里的数组，数学的第 1 项对应 C 的下标 0。

点积还有几何意义。对两个非零向量 $\mathbf u,\mathbf w$，用 $\theta$ 表示它们的夹角，范围是 0 到 $\pi$ 弧度。把它们从同一点画出，两箭头的端点相距 $\|\mathbf w-\mathbf u\|$。由余弦定理（law of cosines），

$$
\|\mathbf w-\mathbf u\|^2
=\|\mathbf w\|^2+\|\mathbf u\|^2-2\|\mathbf w\|\|\mathbf u\|\cos\theta.
$$

另一方面，把每个分量的平方差展开并相加，也会得到

$$
\sum_i(w_i-u_i)^2=\|\mathbf w\|^2+\|\mathbf u\|^2-2\mathbf w\cdot\mathbf u.
$$

比较这两个式子，得到 $\mathbf w\cdot\mathbf u=\|\mathbf w\|\|\mathbf u\|\cos\theta$。两向量非零时，点积为正表示夹角小于直角，点积为负表示夹角大于直角，点积为零表示垂直。后者也叫正交（orthogonal）。零向量与任意向量的点积都是 0，但不能用这个公式给零向量算夹角。

### 正交投影为什么要除以长度的平方？

地图上有一条穿过原点、沿 $\mathbf u=(2,1)^T$ 延伸的直路。你在 $\mathbf w=(3,4)^T$ 处，想找路上距你最近的点。路上的点都能写成 $t\mathbf u$，其中 $t$ 是实数。最近点到你的连线应垂直于路，所以

$$
(\mathbf w-t\mathbf u)\cdot\mathbf u=0,
\qquad
t=\frac{\mathbf w\cdot\mathbf u}{\mathbf u\cdot\mathbf u}
=\frac{3\times2+4\times1}{2^2+1^2}=2.
$$

这里 $t$ 是倍数。真正的正交投影（orthogonal projection）是向量 $t\mathbf u=(4,2)^T$。从这个点到你还有 $\mathbf e=\mathbf w-t\mathbf u=(-1,2)^T$。验算 $\mathbf e\cdot\mathbf u=-2+2=0$，垂直成立。

为什么它一定最近？把路上另一个点写成 $(t+h)\mathbf u$。从该点到你的位移是 $\mathbf e-h\mathbf u$，其中两部分互相垂直。由勾股定理，距离平方是 $\|\mathbf e\|^2+h^2\|\mathbf u\|^2$，只要 $h\ne0$ 就严格增大。以后学最小二乘法（least squares），会再次遇到「让误差向量垂直于可选方向」的思路。

## 3　矩阵乘法就是有组织地做点积

### 看形状，决定能不能乘

矩阵（matrix）是按行和列排列的数表。尺寸（dimensions）写作「行数 × 列数」。现在多来一位同学，买了 4 本笔记本，没有买笔。把三张订单叠起来得到 $A$。假设两天价格不同，周一笔记本 4 元、笔 3 元，周二笔记本 5 元、笔 2 元。把两天价格并排放在 $B$ 里。

$$
A=\begin{pmatrix}2&1\\1&3\\4&0\end{pmatrix},
\qquad
B=\begin{pmatrix}4&5\\3&2\end{pmatrix}.
$$

| 矩阵 | 每行对应 | 每列对应 | 尺寸 |
| --- | --- | --- | --- |
| $A$ | 一张订单 | 一种商品 | $3\times2$ |
| $B$ | 一种商品 | 一天 | $2\times2$ |
| $AB$ | 一张订单 | 一天 | $3\times2$ |

$A$ 的列数和 $B$ 的行数相等，每张订单才能和每一天的价格一一配对。中间两项 2 对齐，外面两项 3、2 给出结果的尺寸。

$$
AB=\begin{pmatrix}
2\times4+1\times3 & 2\times5+1\times2\\
1\times4+3\times3 & 1\times5+3\times2\\
4\times4+0\times3 & 4\times5+0\times2
\end{pmatrix}
=\begin{pmatrix}11&12\\13&11\\16&20\end{pmatrix}.
$$

盖住结果，单算第 2 行第 1 列。用手指沿 $A$ 的第 2 行读出 1、3，再沿 $B$ 的第 1 列读出 4、3。算出 13，正是小夏周一要付的钱。两个数字来源都说得清，便能发现把一行误乘另一行的错误。

一般地，$A$ 是 $m\times n$，$B$ 是 $n\times p$。第 $i$ 行第 $j$ 列的元素（entry）是

$$
(AB)_{ij}=\sum_{k=1}^{n}A_{ik}B_{kj}.
$$

$i$ 选订单，$j$ 选日期，只有 $k$ 在逐种商品累加。换成 C 的循环骨架，假定数组尺寸已经匹配且元素为 `double`，可这样翻译。

~~~c
for (int i = 0; i < m; i++) {
    for (int j = 0; j < p; j++) {
        total[i][j] = 0.0;
        for (int k = 0; k < n; k++) {
            total[i][j] += a[i][k] * b[k][j];
        }
    }
}
~~~

每换一个输出位置就把累加器清零。若把清零移进最内层循环，就只会留下最后一种商品的贡献。

### 能交换顺序吗？

上面 $BA$ 的内侧尺寸是 2 和 3，无法相乘。即使两种顺序都能算，结果也可能不同。观察两个操作，一个把第一坐标加倍，一个把两个坐标对调。

$$
D=\begin{pmatrix}2&0\\0&1\end{pmatrix},
\quad S=\begin{pmatrix}0&1\\1&0\end{pmatrix},
\quad DS=\begin{pmatrix}0&2\\1&0\end{pmatrix},
\quad SD=\begin{pmatrix}0&1\\2&0\end{pmatrix}.
$$

让它们作用在 $(1,3)^T$ 上。$DS$ 先交换再加倍，结果是 $(6,1)^T$。$SD$ 先加倍再交换，结果是 $(3,2)^T$。对列向量，最靠近向量的矩阵先起作用。

## 4　从乘法倒着想，怎样找回单价？

回到最初两张收据。现在遮住单价，已知购买数量和总金额。用 $x$ 表示笔记本单价，用 $y$ 表示笔的单价。

$$
\begin{aligned}
2x+y&=11,\\
x+3y&=13.
\end{aligned}
\qquad
\begin{pmatrix}2&1\\1&3\end{pmatrix}
\begin{pmatrix}x\\y\end{pmatrix}
=\begin{pmatrix}11\\13\end{pmatrix}.
$$

从前面学过的行乘列出发，右边的矩阵等式展开就得到左边两条方程。这里未知数只以一次项出现，彼此不相乘，这就是线性方程组（system of linear equations）。写成 $A\mathbf x=\mathbf b$ 时，$A$ 叫系数矩阵（coefficient matrix），$\mathbf x$ 是未知向量，$\mathbf b$ 是右端向量（right-hand side）。

### 一行就是一整条等式

固定列的顺序为 $x,y$，再把每一行的右端数字接在后面，就得到增广矩阵（augmented matrix）。竖线仅用来区分系数与右端。

~~~text
[ 2  1 | 11 ]   R1
[ 1  3 | 13 ]   R2
~~~

高斯消元（Gaussian elimination）要用等价的操作把左下角逐步清成零。每次操作后，能同时满足所有方程的数对保持不变。先理解允许的三种初等行变换（elementary row operations）。

| 变换 | 代数含义 | 为什么可以还原 |
| --- | --- | --- |
| 交换两行 | 调换两条等式的顺序 | 再换一次 |
| 一行乘非零常数 | 等号两边乘同一个非零数 | 除回去 |
| 一行加上另一行的倍数 | 把另一条成立的等式乘一个数再加入 | 减去同样的倍数 |

**每次都要处理整行，包括竖线右边。** 把一行乘 0 会抹掉原来的约束，做不到还原，所以要排除。

第一个用来消去下方数字的非零元素叫主元（pivot）。这里 2 可以用，但下面有 1，先换行可以避免分数。记号 $R_2\leftarrow R_2-2R_1$ 表示用原第 2 行减去第 1 行的两倍，结果只写回第 2 行。

~~~text
原方程组           R1 和 R2 交换       R2 ← R2 − 2R1
[ 2  1 | 11 ]     [ 1  3 | 13 ]      [ 1   3 |  13 ]
[ 1  3 | 13 ]     [ 2  1 | 11 ]      [ 0  -5 | -15 ]
~~~

最后一行各格分别是 $2-2\times1=0$、$1-2\times3=-5$ 和 $11-2\times13=-15$。读成等式就是 $-5y=-15$，得到 $y=3$。把它放回上一行，$x=13-3\times3=4$。从下往上求未知数叫回代（back substitution）。

还要回到最初的两行验证。$2\times4+3=11$ 且 $4+3\times3=13$。只检查最后得到的两行，可能把中途抄错的数字也一并当成正确条件。

### 第一格是 0 怎么办？

从 $2y=8$、$3x+y=10$ 得到的第一行是 `[0 2 | 8]`。如果直接拿第一格作除数，程序会出错。先把第二行换上来，得到

~~~text
[ 3  1 | 10 ]
[ 0  2 |  8 ]
~~~

现在已经是阶梯形（row echelon form），每个非零行的首个非零元素比上一行靠右，零行放最下方。回代得 $y=4$、$x=2$。如果第一列全是 0，换行也找不到主元，就到下一列去找。这时 $x$ 不受这些方程约束。

## 5　解的数量由什么决定？

> Determine whether the system is consistent. If so, describe all solutions.

先确定方程组是否相容（consistent），也就是是否至少存在一组解。若相容，题目要求描述所有解（all solutions）。交出一对碰巧满足方程的数字，未必答完了题目。

### 同一条信息出现两次

假设第二张收据恰好把第一张的购买数量和总额都翻倍。

~~~text
[ 2  1 | 11 ]     R2 ← R2 − 2R1     [ 2  1 | 11 ]
[ 4  2 | 22 ]                        [ 0  0 |  0 ]
~~~

第二行表示 $0=0$，没有新增限制。第一行还要求 $2x+y=11$。让自由变量（free variable）$y=t$，从第一行求 $x=(11-t)/2$。所有实数解都可写成

$$
\begin{pmatrix}x\\y\end{pmatrix}
=\begin{pmatrix}11/2\\0\end{pmatrix}
+t\begin{pmatrix}-1/2\\1\end{pmatrix},
\qquad t\in\mathbb R.
$$

$t$ 每加 1，笔的单价增加 1，笔记本的单价减少 0.5，第一张收据的总额不变。实际商品还有价格非负、按分计价等限制。本章的解数分类只在实数范围内进行。

### 看似相似的两条信息互相冲突

若第二张收据总额是 23，数量仍然翻倍，同一步消元就会给出 `[0 0 | 1]`。这要求 $0=1$，所以无解（no solution）。当每行至少有一个非零系数时，两条直线可能交于一点、完全重合或平行且不同。某行系数全零时，直接读等式最可靠。

### 三个未知数也按相同顺序判断

~~~text
[ 1  2  -1 | 3 ]
[ 0  0   1 | 4 ]
[ 0  0   0 | 0 ]
~~~

这张阶梯形矩阵没有矛盾行。第 1、3 列有主元，第 2 列没有。令 $y=t$，从第二行得到 $z=4$，第一行给出 $x=7-2t$。因此有无穷多解（infinitely many solutions）。

判断顺序很重要。**先查矛盾，再数系数列中的主元。** 若有矛盾行，直接判无解。没有矛盾时，每个未知数都有主元就有唯一解（unique solution），否则有自由变量，从而有无穷多实数解。这里数的是未知数对应的列，右端列不计入。一个方程组即使出现零行，只要其余行能确定每个未知数，也可以有唯一解。

## 6　周五动手前，把纸上的消元翻译成判断条件

程序专门求解两条方程 $ax+by=r$、$cx+dy=s$。如果第一列至少有一个非零数，必要时交换两行，使 $a\ne0$。把第二行乘 $a$，再减去第一行的 $c$ 倍。这两步都可还原，能避免中途进行除法。

$$
a(cx+dy)-c(ax+by)=as-cr,
\qquad (ad-cb)y=as-cr.
$$

将第二行的两个关键整数分别记作 `pivot` 和 `rhs`。

| 条件 | 第二行的含义 | 结论 |
| --- | --- | --- |
| `pivot != 0` | 可除以主元求 $y$ | 唯一解 |
| `pivot == 0` 且 `rhs == 0` | 恒成立 | 第一行仍在，$y$ 可自由选取 |
| `pivot == 0` 且 `rhs != 0` | 矛盾 | 无解 |

唯一解时，我们可以像第 4 节那样回代。也可以从第一行的 $d$ 倍中减去第二行的 $b$ 倍，直接消去 $y$，得到 $(ad-bc)x=dr-bs$。因此只需在最后求两个商时使用浮点数。

$$
x=\frac{dr-bs}{ad-bc}, \qquad y=\frac{as-cr}{ad-bc}.
$$

**为什么第一列全零要另写分支？** 若 $a=c=0$，上面两项 `pivot`、`rhs` 永远为 0。此时 $by=r$ 和 $dy=s$ 仍可能冲突。若 $b,d$ 至少有一个非零，检查 $bs=dr$ 就知道它们是否相容。例如 $2y=8$ 与 $3y=12$ 有共同的 $y=4$，而 $x$ 任意。若 $b=d=0$，只需检查 $r,s$ 是否都为 0。漏掉这一步，连 $0=5$ 都可能被误判成恒成立。

## 7　项目 · 用 C 判断二元一次方程组

**输入约定**　按增广矩阵逐行输入六个十进制整数 `a b r c d s`。用一个或多个空白字符分隔，允许前导零和单个正负号。每个数都在 $[-1000,1000]$ 内。输入结束后才输出。项目只支持这六个有界整数。

**实现约定**　用 `long` 存整数。任意两个输入的乘积绝对值不超过一百万，两个乘积之差绝对值不超过两百万，适合 C11 保证的 `long` 范围。读入时每添一位就检查上限，上一轮最多保留 1000，下一步临时值最大为 10009。这样很长的无效数字也不会使累积溢出。

先读 `solve`，把每个分支和第 6 节对应起来。再读 `read_integer`，看看它怎样拒绝 `2.5`、`1-2` 和只有符号的输入。`ratio` 在除法前把分子转换成 `double`，并把零分子单独处理，避免输出带负号的零。

以下代码与 [solve.c](solve.c) 一致。

~~~c
#include <ctype.h>
#include <stdio.h>

#define LIMIT 1000

int skip_space(void) {
    int ch = getchar();
    while (ch != EOF && isspace(ch)) {
        ch = getchar();
    }
    return ch;
}

int read_integer(long *out) {
    int ch = skip_space();
    int sign = 1;
    if (ch == '+' || ch == '-') {
        if (ch == '-') {
            sign = -1;
        }
        ch = getchar();
    }
    if (ch < '0' || ch > '9') {
        return 0;
    }
    long value = 0;
    while (ch >= '0' && ch <= '9') {
        value = value * 10 + (ch - '0');
        if (value > LIMIT) {
            return 0;
        }
        ch = getchar();
    }
    if (ch != EOF && !isspace(ch)) {
        return 0;
    }
    *out = sign * value;
    return 1;
}

void swap(long *x, long *y) {
    long temp = *x;
    *x = *y;
    *y = temp;
}

double ratio(long numerator, long denominator) {
    if (numerator == 0) {
        return 0.0;
    }
    return (double)numerator / denominator;
}

void solve(long a, long b, long r, long c, long d, long s) {
    if (a == 0 && c == 0) {
        if (b == 0 && d == 0) {
            puts(r == 0 && s == 0 ? "Infinite solutions" : "No solution");
        } else {
            puts(b * s == d * r ? "Infinite solutions" : "No solution");
        }
        return;
    }
    if (a == 0) {
        swap(&a, &c);
        swap(&b, &d);
        swap(&r, &s);
    }

    long pivot = a * d - c * b;
    long rhs = a * s - c * r;
    if (pivot == 0) {
        puts(rhs == 0 ? "Infinite solutions" : "No solution");
        return;
    }
    double y = ratio(rhs, pivot);
    double x = ratio(d * r - b * s, pivot);
    printf("Unique: x=%.6f y=%.6f\n", x, y);
}

int main(void) {
    long values[6];
    for (int i = 0; i < 6; i++) {
        if (!read_integer(&values[i])) {
            puts("Invalid input");
            return 1;
        }
    }
    if (skip_space() != EOF || ferror(stdin)) {
        puts("Invalid input");
        return 1;
    }
    solve(values[0], values[1], values[2], values[3], values[4], values[5]);
    return 0;
}
~~~

在 `chapter-18` 目录打开终端。用 `printf` 经管道喂给程序的输入会自动结束。如果直接运行 `./solve`，在 Linux、WSL 或 macOS 上输完六个数，按回车，再在空行按 Ctrl+D 发送 EOF。

~~~bash
cc -std=c11 -Wall -Wextra -Werror solve.c -o solve -lm
printf '2 1 11\n1 3 13\n' | ./solve
~~~

预期看到 `Unique: x=4.000000 y=3.000000`。下面每行是一次独立运行。合法的方程组无论有几组解，退出状态都是 0。格式不合约定时，程序输出 `Invalid input` 并以状态 1 退出。

| 输入 | 预期输出 | 要检查的分支 |
| --- | --- | --- |
| `0 2 8 3 1 10` | `Unique: x=2.000000 y=4.000000` | 交换整行 |
| `3 0 1 0 3 -2` | `Unique: x=0.333333 y=-0.666667` | 保留小数与负号 |
| `2 4 6 3 6 9` | `Infinite solutions` | 两行成比例 |
| `2 4 6 3 6 10` | `No solution` | 仅右端不成比例 |
| `0 2 8 0 3 12` | `Infinite solutions` | 第一列全零 |
| `0 0 5 0 0 0` | `No solution` | 所有系数为零但有矛盾 |
| `1 0 2 0 1` | `Invalid input` | 缺少一个数 |
| `1 0 2 0 1 4 8` | `Invalid input` | 多出一个数 |
| `1001 0 1 0 1 0` | `Invalid input` | 超出范围 |

## 8　验算时，残差有多大才值得回头检查？

将候选解 $\widehat{\mathbf x}$ 代回，定义残差（residual）为 $\boldsymbol{\rho}=A\widehat{\mathbf x}-\mathbf b$。它的每一项表示一条方程左端比右端多了多少。精确解的残差应为零向量。

例如，在义卖例子里把两个单价填反，候选解变成 $(3,4)^T$。两张收据算出 10 和 15，残差是 $(-1,2)^T$。这时先查清 $x,y$ 的顺序。

再看输入 `3 0 1 0 3 -2`。手算得到 $(1/3,-2/3)^T$，程序只打印六位小数。拿打印值回代，第一行是 $3\times0.333333-1=-0.000001$，第二行是 $3\times(-0.666667)+2=-0.000001$。这点误差可以由显示时的舍入解释。

一个变量四舍五入到小数点后六位，单由这次舍入引起的误差最多是 $0.5\times10^{-6}$。因此第一行的这部分残差绝对值最多是 $(|a|+|b|)\times0.5\times10^{-6}$。判断误差时要看系数大小。程序判断解的数量直接比较整数，完全不依赖这条显示误差估计。若输入来自测量、带有噪声，或矩阵规模更大，就需要进一步学习数值线性代数。

还有一个容易遗漏的细节。找到一组残差为零的数，只能证明它是解。要说明它是**唯一**的解，还得说明每个未知数都对应一个主元。

## 9　周末独立验收 · 五道练习

先把第 4、5 题写在纸上，保留每一步行变换，完成后再用程序检查。每题 4 分，共 20 分。题目不附答案。

### 题 1 · 地图上的最近点

一条直路经过原点，方向为 $(1,2)^T$。你在 $(-2,6)^T$。求路上距离你最近的点和直线距离。用点积验证最近点到你的位移和路正交。若用 $(-2,-4)^T$ 描述同一条直路，重算并解释哪些量会变。

### 题 2 · 两家店的报价

三种文具按笔记本、笔、橡皮的顺序记录。第一张订单是 $(2,0,3)$，第二张是 $(1,4,0)$。甲店价格为 $(4,2,1)^T$，乙店为 $(3,3,2)^T$。写出订单矩阵和价格矩阵，标明尺寸并求出所有报价。解释相乘顺序反过来时尺寸是否允许，以及所得矩阵还能否直接表示这四个报价。

### 题 3 · 读一张阶梯形矩阵

> Identify the pivot columns of the coefficient matrix and express all solutions in terms of the free variable.

未知量依次为 $x,y,z$。标出系数矩阵的主元列，给出通解，并用一个英文句子说明最后一行为什么不会增加约束。

~~~text
[ 1  -2   3 | 7 ]
[ 0   0   2 | 6 ]
[ 0   0   0 | 0 ]
~~~

### 题 4 · 一次必须交换行的消元

给定 $-3y=6$ 和 $4x+5y=1$。从第一列取主元，写出每次行操作和回代过程。把手算的精确解代回两条原方程。再按项目的输入约定运行一次程序，比较打印值与手算值。

### 题 5 · 只改一个数

研究 $3x-2y=7$ 与 $-6x+4y=-13$。用消元给出解的数量与理由，然后只修改第二条方程右端的常数，使方程组相容。写出修改后所有解，取两组不同的数对分别代回验证。为修改前和修改后各写一行程序输入，并记录程序如何分类。

**自评标准**　每题给列式或建模 1 分、推导 2 分、按题意完成独立验算或说明 1 分。若两道方程组题只有程序输出，请回到第 4 节，重新写出手算过程。周日合上教材，试着解释第一列全为零时，为什么仍要检查余下两列。

跟着 20 周计划学习，可以先做[第 10 周自测](../guide/math-quiz.md)，然后进入[第 21 章 · 集合与关系](../chapter-21/README.md)。想接着预习数学 1B，再进入第 19 章。

[← 第十七章 · 积分](../chapter-17/README.md)　·　[学习首页](../README.md)　·　[第 10 周计划](../guide/plan.md)　·　[项目源码](solve.c)　·　[第十九章 · 高阶线性代数 →](../chapter-19/README.md)
