[学习首页](../README.md) · [36 章目录](syllabus.md) · [第 1 章](../chapter-01/README.md)

# 数学与计算机中英术语表

每天选 5 个词，遮住中文栏试着解释含义。再挑一个词，用当天的代码或算式举例。遇到英文题干先找动词，判断题目要求你计算、实现还是给出证明。

## 常见课堂和题目指令

| English | 中文 |
| --- | --- |
| Assume that… | 假设…… |
| Suppose that… | 假定…… |
| Determine whether… | 判断是否…… |
| Hence, find… | 利用前面的结果求出…… |
| Show that… | 证明或说明…… |
| Prove that… | 证明…… |
| Justify your answer. | 说明答案成立的理由。 |
| Implement a function. | 编写一个满足要求的函数。 |
| Consider the following code. | 阅读并分析以下代码。 |
| What is the output? | 输出结果是什么？ |
| Identify the error. | 找出错误。 |
| Explain your reasoning. | 解释推理过程。 |

## 计算机与开发工具

| English | 中文 | English | 中文 |
| --- | --- | --- | --- |
| Hardware | 硬件 | Software | 软件 |
| Processor | 处理器 | Memory | 内存 |
| Storage | 存储 | Operating system | 操作系统 |
| File | 文件 | Directory | 目录 |
| Path | 路径 | Terminal | 终端 |
| Command | 命令 | Argument | 参数、实参 |
| Source code | 源代码 | Compiler | 编译器 |
| Executable | 可执行文件 | Process | 进程 |
| Input | 输入 | Output | 输出 |
| Error | 错误 | Warning | 警告 |
| Debugging | 调试 | Testing | 测试 |
| Repository | 仓库 | Commit | 提交 |
| Branch | 分支 | Merge | 合并 |
| Shell | 命令解释器 | Linker | 链接器 |
| Absolute path | 绝对路径 | Relative path | 相对路径 |
| Working tree | 工作区 | Staging area | 暂存区 |

## 编程与算法

| English | 中文 | English | 中文 |
| --- | --- | --- | --- |
| Variable | 变量 | Constant | 常量 |
| Integer | 整数 | Floating-point number | 浮点数 |
| Character | 字符 | String | 字符串 |
| Expression | 表达式 | Statement | 语句 |
| Condition | 条件 | Loop | 循环 |
| Iteration | 迭代 | Function | 函数 |
| Parameter | 形式参数 | Return value | 返回值 |
| Array | 数组 | Index | 下标、索引 |
| Pointer | 指针 | Address | 地址 |
| Dereference | 解引用 | Structure | 结构体 |
| Linked list | 链表 | Node | 节点 |
| Recursion | 递归 | Algorithm | 算法 |
| Stack | 栈 | Queue | 队列 |
| Complexity | 复杂度 | Boundary case | 边界情况 |
| Breadth-first search (BFS) | 广度优先搜索 | Depth-first search (DFS) | 深度优先搜索 |

### 读懂第 2–4 章的英文题面

| 题目里出现的词 | 需要留意的细节 |
| --- | --- |
| to two decimal places | 保留小数点后两位，末尾的 0 也要显示 |
| integer division / remainder | 整数除法 / 余数。留意操作数类型 |
| inclusive / exclusive | 包含 / 不包含边界，用边界值验证 |
| at least / at most | 至少 / 至多，都允许恰好等于 |
| strictly greater than | 严格大于，等于时条件不成立 |
| short-circuit evaluation | 短路求值。先判断右边有没有机会被执行 |
| until EOF | 一直读取到输入流结束，注意区分读取失败和正常结束 |
| running total / counter | 累加值 / 计数器。手推循环时各画一栏 |
| off-by-one error | 差一错误。先试 0 次、1 次、刚好到上限 |
| exit status | 退出状态。与打印在终端上的数值分别检查 |

## 第 5–12 章 · C 语言题里容易混淆的词

| English | 中文 | 读题时想什么 |
| --- | --- | --- |
| Index / bounds | 下标 / 边界 | 容量为 5 的数组可以访问下标 0 到 4。 |
| Length / capacity | 有效长度 / 容量 | 数组能放 10 项、已经存 3 项，遍历已有数据应读几项？ |
| Pass by value | 按值传递 | C 会复制参数的值。复制指针时，两个指针仍可能指向同一个对象。 |
| Scope / lifetime | 作用域 / 生命周期 | 在哪里能用这个名字？对象在哪段时间内还存在？ |
| Null terminator | 字符串结束符 | 字符 `\0` 标记字符串结束，它自己也占一个字节。 |
| Null pointer | 空指针 | `NULL` 可以表示没有下一个节点，不能解引用。 |
| End of file | 文件结束 | `getchar()` 返回 `EOF` 时，可能是读完了，也可能是读取出错。用 `int` 接收返回值。 |
| Field / member | 字段 / 成员 | `record.score` 指记录中的分数。 |
| Dynamic allocation | 动态分配 | `malloc` 成功后，谁负责在最后一次使用后释放内存？ |
| Dangling pointer | 悬空指针 | 对象寿命已经结束。不能再通过原来的指针访问它。 |
| Memory leak | 内存泄漏 | 指向已分配空间的最后一个地址丢了，程序再也找不回这块空间来释放。 |
| Head / node / next | 表头 / 节点 / 后继指针 | 删除第一个节点时，调用者保存的头指针要不要变？ |

## 微积分与线性代数

| English | 中文 | English | 中文 |
| --- | --- | --- | --- |
| Equation | 方程 | Inequality | 不等式 |
| Function | 函数 | Domain | 定义域 |
| Range | 值域 | Limit | 极限 |
| Continuity | 连续性 | Derivative | 导数 |
| Differentiation | 求导 | Integration | 积分 |
| Partial derivative | 偏导数 | Gradient | 梯度 |
| Chain rule | 链式法则 | Sequence | 数列 |
| Series | 级数 | Vector | 向量 |
| Matrix | 矩阵 | Scalar | 标量 |
| Dot product | 点积 | Determinant | 行列式 |
| Inverse matrix | 逆矩阵 | Transpose | 转置 |
| Eigenvalue | 特征值 | Eigenvector | 特征向量 |
| Linear independence | 线性无关 | Linear transformation | 线性变换 |

## 读数学题时先找动作

| 英文提示 | 写在草稿上的第一步 | 对应讲义 |
| --- | --- | --- |
| State all restrictions. | 先列分母、根号和对数对输入的限制。 | [13](../chapter-13/README.md) |
| Give the answer in radians. | 检查角度单位，半圈等于 π 弧度。 | [14](../chapter-14/README.md) |
| Does the limit exist? | 如果求双侧极限，先分别找左右极限。 | [15](../chapter-15/README.md) |
| Find all absolute extrema. | 列出区间内导数为零和不可导的点，别漏掉包含的端点。 | [16](../chapter-16/README.md) |
| Find the area between the curves. | 标出交点，分段判断哪条曲线更高。 | [17](../chapter-17/README.md) |
| Row-reduce the augmented matrix. | 把常数列写在右边，每次行变换连同该列一起算。 | [18](../chapter-18/README.md) |
| Find a basis for the kernel. | 先解齐次方程，再从参数式中提取线性无关的方向。 | [19](../chapter-19/README.md) |
| Evaluate the gradient at a point. | 逐个变量求偏导，按指定次序组成向量，最后代入点。 | [20](../chapter-20/README.md) |
| Disprove the claim. | 先看命题的量词。要推翻全称命题，可以找一个满足前提的反例。 | [22](../chapter-22/README.md)、[23](../chapter-23/README.md) |
| Count distinct arrangements. | 列清顺序是否重要，哪些物件能区分。 | [24](../chapter-24/README.md) |
| Is the graph connected? | 从一个顶点逐步标记能到达的顶点，检查是否有遗漏。 | [25](../chapter-25/README.md) |

## 离散数学、概率与 AI

| English | 中文 | English | 中文 |
| --- | --- | --- | --- |
| Set | 集合 | Subset | 子集 |
| Union | 并集 | Intersection | 交集 |
| Proposition | 命题 | Implication | 蕴含 |
| Proof | 证明 | Contradiction | 矛盾 |
| Mathematical induction | 数学归纳法 | Counterexample | 反例 |
| Graph | 图 | Vertex | 顶点 |
| Edge | 边 | Probability | 概率 |
| Random variable | 随机变量 | Expectation | 期望 |
| Variance | 方差 | Distribution | 分布 |
| Feature | 特征 | Label | 标签 |
| Training | 训练 | Inference | 推理 |
| Loss function | 损失函数 | Optimisation | 优化 |
| Overfitting | 过拟合 | Generalisation | 泛化 |
| Neural network | 神经网络 | Backpropagation | 反向传播 |

## 第 26–36 章 · 讲实验时用得上的英文

| English | 中文 | 用在什么地方 |
| --- | --- | --- |
| Two’s complement | 补码 | 解释为什么同一个字节既可以读作 255，也可以读作 −1。 |
| Loop invariant | 循环不变式 | 每轮开始时，说清二分查找的候选范围。 |
| First in, first out | 先进先出 | 解释队列怎样保证按层搜索。 |
| Collision | 哈希冲突 | 说明两个键落到同一个位置时怎样处理。 |
| Counterexample | 反例 | 用一个具体输入检验一个贪心策略是否总能找到最优解。 |
| Interface / contract | 接口 / 约定 | 让另一个人知道给函数什么、能拿回什么、失败时会怎样。 |
| Shape / broadcasting | 形状 / 广播 | 先在纸上写出两个数组的形状，再判断相减会得到几维。 |
| False alarm / posterior | 误报 / 后验概率 | 区分“合格品被标记”和“被标记的产品真的不合格”。 |
| Baseline | 基准模型 | 比较一个新方案与只猜训练均值的方案。 |
| Validation set | 验证集 | 用来挑选方案。 |
| Held-out test set | 留出的测试集 | 选择结束后用于最后评估。 |
| Data leakage | 数据泄漏 | 查一查预测时刻是否能知道这项数据。 |
| Backpropagation | 反向传播 | 用链式法则从损失逐层算回参数的梯度。 |
| Mean absolute error | 平均绝对误差 | 表达预测通常错几秒，另外检查有无持续低估。 |

[返回学习首页](../README.md) · [36 章目录](syllabus.md) · [开学前自测](final-exam.md)
