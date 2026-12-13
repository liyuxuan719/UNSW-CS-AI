[← 回到学习首页](../README.md)　·　[示例源码](hello.c)　·　[预期输出](expected.txt)　·　[术语表](../guide/glossary.md)

# 第一章　从空文件夹到第一次提交

UNSW Sydney · 3778 / COMPI1 预习笔记　｜　独立学习材料　｜　2026-12-13

**目标**　离开教程后，能在一个新目录里创建源文件，编译、运行、核对输出，再保存两个版本。遇到问题，先分清是路径、编译、运行还是结果不对。

## 1　电脑怎样执行一行 C

### 先用纸笔做一次计算

在 `12, 8, 35, 17, 4` 这五个数中找最大值。想象每次只允许你看一个数，手上有张小纸条可以记下当前最大的数。先写上第一个数，接着只在新数更大时改写纸条。

读到的数 | 纸条上的数 | 原因
:--|:--|:--
12 | 12 | 用第一个数作起点
8 | 12 | 没有更大
35 | 35 | 更新记录
17 | 35 | 保留记录
4 | 35 | 保留记录，全部处理完毕

五个数是**数据（data）**。找到最大值的步骤是**算法（algorithm）**。把这些步骤用 C 等语言写成计算机能执行的指令，就得到**程序（program）**。这个做法要求至少有一个数。用第一个数作起点有个优点，即使这组数据全部为负数也能工作。试换成 `-9, -3, -7`，想想若纸条最初写着 0，会发生什么。

### 数据放在哪里

课本放在书架上，打开后放到书桌上，人逐行读并操作。书架像长期保存文件的磁盘（disk），书桌像断电后通常丢失内容的内存（RAM），执行操作的是中央处理器（CPU）。操作系统（operating system，OS）负责安排程序使用 CPU、内存和文件等资源。

你把文字保存成 hello.c。编译器（compiler）和链接器（linker）把程序翻译并与所需库连接，生成本机可以执行的文件 hello。输入 ./hello 后，操作系统把它启动为进程（process）。一个文件能同时启动多个进程。程序把字符写到标准输出，通常就显示在终端里。进程结束，源文件还在。

**今天最容易犯的错**　编辑器里改了文字、文件已保存、重新生成可执行文件、启动新程序，是四个不同动作。只做前两个，旧程序仍会给旧结果。

### 数字、字母和比特

一个比特（bit）有 0 和 1 两种状态。这里使用的电脑上，八个比特组成一个字节（byte）。十进制的位值从右往左是 1、10、100……，二进制（binary）的位值则每次翻倍。

| 位值 | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 二进制数 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |

把值为 1 的位置对应的位值加起来，`00000101` 就是 4 + 1 = 5。

文字也需要编码（encoding）。ASCII 给常见英文字符分配了数字编号，例如大写 `A` 是 65，小写 `a` 是 97。数字 0 的值是 0，字符 `'0'` 的 ASCII 编码是 48。后续学习从键盘读取数字时，这个区别很重要。中文和更多字符可以用 Unicode 表示，文件常采用 UTF-8 编码保存。

## 2　选一条环境路线

- Windows 10 较新版本或 11　先看[微软 WSL 安装说明](https://learn.microsoft.com/en-us/windows/wsl/install)。以管理员身份打开 PowerShell，运行 `wsl --install -d Ubuntu`，按提示重启并设置 Linux 用户名、密码。键入密码时不回显是正常现象。之后打开 **Ubuntu**，按下一条操作。在 Windows 安装 VS Code 和 Microsoft 的 [WSL 扩展](https://code.visualstudio.com/docs/remote/wsl)，在 Ubuntu 家目录下练习。
- Ubuntu 或 WSL Ubuntu　分别执行 `sudo apt update` 和 `sudo apt install build-essential git`。sudo 表示以管理员权限运行这一条命令，平时编辑和编译不用它。
- macOS　打开 Terminal，运行 `xcode-select --install`，按提示安装命令行工具。macOS 是类 Unix 系统，以下基本命令通用，开学后仍须到课程指定 Linux 环境复测。
- 已有 UNSW CSE 账号　参考 [26T3 第一周实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/01/questions) 进入课程环境，使用学校配置，跳过系统安装。

在准备写代码的那个终端分别输入以下两行。能看到版本信息再继续。

~~~bash
cc --version
git --version
~~~

终端（Terminal）像输入和显示窗口，命令解释器（Shell）负责读懂命令。看到示例开头的 $ 或 % 通常不要照抄。每行按一次回车。没有输出也可能成功。按上箭头取回上一条，Tab 补全路径，Ctrl+C 中断当前前台命令。

### 看懂命令行界面

在图形用户界面（GUI）中，你可以右键新建文件夹，并取名为 `study`。在命令行界面（CLI）中，输入 `mkdir study` 就可以完成同样的事。这里的 `mkdir` 是命令，`study` 是参数。Ubuntu 常用 Bash，macOS 常用 Zsh，两者都是 Shell。Windows 用户请注意，安装 WSL 的命令在 PowerShell 中执行，后面的 Linux 命令在 Ubuntu 中执行。

| 常用快捷键 | 作用 |
| --- | --- |
| Tab | 补全路径或命令，减少拼写错误 |
| ↑ / ↓ | 在历史命令间切换 |
| Ctrl+C | 中断前台程序 |
| Ctrl+L | 清理终端显示，保留文件和历史命令 |
| Ctrl+A / Ctrl+E | 跳到输入行开头或末尾 |
| Ctrl+R | 按关键字搜索历史命令 |

## 3　你现在在哪儿

文件系统像一棵倒挂的树。/ 是根目录，~ 代表当前用户的家目录，. 是当前目录，.. 是上一级。以 / 开始的是绝对路径（absolute path），如 /home/lin/ai-prep/src；相对路径（relative path）从当前目录出发。终端各自记住自己的位置。Linux 一般区分大小写。

比如 Linux 用户 lin 的项目创建后可能长这样。

~~~text
/home/lin/
└── ai-prep/
    ├── src/
    │   └── hello.c
    └── notes/
        └── day1.txt
~~~

假设当前位置是 `/home/lin/ai-prep`，用 `src/hello.c` 就能指向上图的源文件。若当前位置已经是 `/home/lin/ai-prep/src`，同一个文件可以写作 `hello.c`。如果这时再输入 `src/hello.c`，系统会在当前目录里多找一层 src。碰到路径错误，先用 `pwd` 确认起点。

第一次演示请使用全新目录。若 ai-prep 已存在，请改用 ai-prep-02。每次执行后先预测下一行结果。

~~~bash
cd ~
mkdir ai-prep
cd ai-prep
mkdir src notes
pwd
ls -la
touch notes/day1.txt
echo "first run" > notes/day1.txt
echo "check output" >> notes/day1.txt
cat notes/day1.txt
grep -n "run" notes/day1.txt
wc -l notes/day1.txt
cp -i notes/day1.txt notes/copy.txt
mv -i notes/copy.txt notes/backup.txt
find . -name "*.txt"
diff -u notes/day1.txt notes/backup.txt
~~~

预测检查　现在有两个文本文件，每个两行。diff 没有输出表示内容相同。> 会清空同名文件后写入，>> 在末尾追加。| 把左边的标准输出送给右边作为标准输入，例如 `cat notes/day1.txt | wc -l`。文件名有空格时加双引号。确认 backup.txt 是刚创建的副本后，可运行 `rm -i notes/backup.txt` 并按提示决定是否删除。删除通常不会进入回收站。

可以分三次检查自己的操作。

1. `mkdir src notes` 后，用 `ls` 检查是否出现两个目录。新建目录不会自动进入该目录。
2. 写入第二行后，`cat` 应依次显示两行文字。`grep -n` 中的 `-n` 要求显示行号，应当能看到 `1:first run`。`wc -l` 会数到两个换行符。
3. `cp` 会留下原文件，`mv` 则会把副本改名。`find` 从当前目录出发，按 `*.txt` 这个模式搜索。引号会让 Shell 把模式原样交给 find。

## 4　十五个命令速查

命令一般按「动作　选项　对象」排列。`ls -la` 中 l 表示长格式，a 表示包含隐藏项。

命令 | 含义 | 小例子
:--|:--|:--
pwd | 显示当前目录 | `pwd`
ls | 列目录 | `ls -la`
cd | 切换目录 | `cd ..`
mkdir | 新建目录 | `mkdir src`
touch | 创建空文件或更新时间 | `touch memo.txt`
cp | 复制，原件保留 | `cp -i a.txt b.txt`
mv | 改名或移动 | `mv -i a.txt b.txt`
rm | 删除，-i 先询问 | `rm -i b.txt`
cat | 显示文本 | `cat hello.c`
echo | 输出短文本 | `echo "hello"`
grep | 找到匹配行 | `grep -n "main" hello.c`
find | 按名称等查找文件 | `find . -name "*.c"`
wc | 统计，-l 数换行符 | `wc -l hello.c`
diff | 比较文本 | `diff -u a.txt b.txt`
man | 查看命令手册，q 退出 | `man ls`

本表是速查表，各行独立。精简 Linux 可能没有 man，可在 Ubuntu 试 `ls --help`。切换目录请输入 `cd ..`，中间有一个空格。

## 5　用 VS Code 写第一份程序

保持终端在 ai-prep 下。运行 `code .` 或用 VS Code 的 File → Open Folder 打开这个文件夹。WSL 用户确认左下角显示 WSL。点开 src，创建 hello.c，确认文件名末尾没有 .txt。可装 Microsoft C/C++ 扩展做提示，实际编译仍由 cc 完成。

~~~c
#include <stdio.h>

int main(void) {
    printf("Hello, UNSW!\n");
    printf("2 + 3 = %d\n", 2 + 3);
    return 0;
}
~~~

### 逐行读懂代码

- `#include <stdio.h>` 引入标准输入输出（standard input/output）头文件，让编译器知道如何调用 `printf`。这行是预处理指令，结尾不用分号。
- `int main(void)` 定义程序的入口函数。这里的 `int` 表示返回整数，`void` 表示不接收参数。花括号标出函数体的起止位置。
- 第一条 `printf` 把问候语写到标准输出。双引号包住字符串（string），末尾的 `\n` 表示换行。
- 第二条 `printf` 同时有文字和计算。引号里的 `2 + 3` 原样显示，引号外的 `2 + 3` 算出 5。格式说明符（format specifier）`%d` 把这个整数按十进制插入对应位置。
- `return 0;` 告诉操作系统程序正常结束，屏幕不会因此多出一个零。`printf` 调用和 `return` 语句都用英文分号结尾。

### 一条编译命令完成了什么

下面是常见 C 工具链的工作步骤。运行一条 `cc` 命令就能完成这些步骤，中间文件往往不会保留在目录里。

环节 | 工作
:--|:--
预处理（preprocessing） | 处理头文件和宏等指令
编译（compilation） | 检查语法和类型，把程序转换成更底层的指令表示
汇编（assembly） | 把汇编指令转换成含有机器码的目标文件
链接（linking） | 连接所需的目标文件和库，得到可执行文件

### 保存、编译、运行

按 Ctrl+S 或 Mac 的 Cmd+S。回到刚才的终端，在 ai-prep 内执行。若打开新终端，先用 pwd 和 ls 确认位置。

~~~bash
cd src
ls
cc -std=c11 -Wall -Wextra hello.c -o hello
./hello
~~~

-std=c11 选择 C11 标准，-Wall 和 -Wextra 开启多种警告。-o 后面写输出文件名，不要写成 hello.c。./ 指当前目录，Shell 通常不会自动到它里面找命令。预期输出如下。

~~~text
Hello, UNSW!
2 + 3 = 5
~~~

下一步，先在 VS Code 的 src 下建立 expected.txt，内容为上面两行，每行末尾各有一次换行。另存为 LF 行尾格式。让程序自己写出结果并比较。

~~~bash
cc -std=c11 -Wall -Wextra hello.c -o hello && ./hello > actual.txt
diff -u expected.txt actual.txt
echo $?
~~~

&& 只在左侧成功时执行右侧，避免编译失败还运行旧版本。先确认编译通过，再看 diff。最后一行显示上一条命令的退出状态，diff 的 0 表示一致，1 表示有差异，大于 1 表示出错。> 已把正常输出写到文件，所以终端没有问候语。错误信息通常走另一条通道，即标准错误（stderr）。

## 6　学会读错

一次只故意制造一种错误。删掉第一条 printf 末尾的分号，保存，编译。看第一条错误，找到文件、行和列。编译器常在读到下一行时才发现问题，所以也检查上一行。恢复分号后再编译。接着把加法改成减法，保留输出文字，再比较结果。代码能运行，测试仍会发现逻辑错误。练完恢复原样。

现象 | 首先检查
:--|:--
command not found | 是不是打错了命令、没装工具或在本地用了学校专用命令
No such file or directory | 用 pwd、ls、find 查当前位置、大小写和扩展名
Permission denied | 是否把源码当成程序运行，是否在自己的可写目录
expected ... before ... | 查看最先报错的一行和上一行的分号、括号、英文引号
undefined reference to main | 文件是否保存，main 拼写和编译的文件是否正确
旧输出或 diff 有差异 | 先保存并重新编译，核对空格、换行、计算结果
Segmentation fault | 程序运行时访问内存出错，保留触发输入，检查数组边界及指针

### 从报错走到修复

假如终端显示 `hello.c:5:5: error: expected ';' before 'return'`，先找到文件 hello.c，再看第 5 行第 5 列附近。读到 return 才发现语句没结束时，回头检查上一行。另一个常见陷阱是中文输入法打出的 `“ ”` 和 `；`。请在源码里使用英文直引号和英文分号。

- **编译错误（compilation error）**　编译器没有成功生成新程序，先修第一条报错，保存后重新编译。
- **运行时错误（runtime error）**　程序启动后异常退出。记下触发问题的输入，尝试用更小的输入重复同一个现象。
- **逻辑错误（logic error）**　程序能运行，但结果不符合要求。先手算一个小例子，再核对每一步。用 `diff -u` 时，单个减号起头的内容来自第一个文件，单个加号起头的内容来自第二个文件。

## 7　Git 保存可回看的版本

先确认你位于 ai-prep/src。回到 ai-prep 后才初始化仓库。Git 是本地版本控制工具，GitHub 和 GitLab 提供远程托管。你可以离线完成这一节。

~~~bash
cd ..
pwd
git init
git status
~~~

如果还没配置提交身份，在新仓库里分别执行 `git config user.name "Study Learner"` 和 `git config user.email "learner@example.invalid"`。这是本地示例身份，提交会记录它。以后公开前先处理邮箱隐私。

~~~bash
git add src/hello.c src/expected.txt notes/day1.txt
git diff --staged
git commit -m "Add greeting and expected output"
echo "first comparison passed" >> notes/day1.txt
git diff
git add notes/day1.txt
git commit -m "Record output check"
git log --oneline -2
git status --short
~~~

工作区（working tree）像桌上所有草稿，暂存区（staging area）像选好准备归档的几页，提交（commit）像一本带编号的档案。第一次 add 后再编辑，新修改需要再次 add 才会进这次提交。git diff 看未暂存的改动，git diff --staged 看准备提交的内容。看到 ?? src/hello 和 ?? src/actual.txt 是正常的，这两个生成物未跟踪。可在仓库根目录创建 .gitignore，每行分别写 /src/hello 和 /src/actual.txt，再单独提交该文件。

**可选的 GitHub 练习**　按 [GitHub Hello World](https://docs.github.com/en/get-started/start-your-journey/hello-world) 建一个私人练习仓库并初始化 README。在新分支（branch）改一句说明，提交后创建合并请求（pull request），核对差异后合并。它与前面的离线仓库相互独立。若将来要把本地提交同步到已关联的远端，使用 git push。仅上传自己允许公开或分享的材料。不要把课程答案、密钥、学号或小组代码放进个人公开仓库。

把提交历史想成一组照片。只保存文件，工作区就有了新内容。执行 `git add` 时选中要拍进照片的版本，`git commit` 才给这组内容留下记录。以后团队协作时，`git pull` 可以取回远端的变更并按仓库设置整合。初学时先用 `git status` 看清工作区状态，再决定下一步。

## 8　到校后的变化

[COMP1511 26T3 实验](https://cgi.cse.unsw.edu.au/~cs1511/26T3/lab/01/questions) 用 dcc 编译，例子有 `dcc bunny.c -o bunny` 和 `1511 autotest bunny`。前者构建程序，后者运行教学测试。实际交作业还有单独的 give 步骤，按当期题面核对回执。请勿照抄旧提交命令。 [COMP2521 26T3 实验](https://cgi.cse.unsw.edu.au/~cs2521/26T3/lab/01/questions) 还会接触 make 和内存错误检测工具。自测通过后，也要能向助教解释自己的逻辑。

## 9　五道独立练习

在家目录下新建独立的 `practice` 目录，与 `ai-prep` 同级，以免把一个 Git 仓库放进另一个。每题 20 分，不附参考答案。各题保留命令、输出和一句解释。

1. **导航**　建立 practice 下的 code 和 data 两个同级目录。进入 code，仅用相对路径切到 data，展示切换前后的绝对路径。说明 . 与 .. 的区别。
2. **文件**　在 data 中的 `study.txt` 写三行自选英文学习记录，其中恰好两行包含小写 cse。显示匹配行及行号，统计全文件行数，另存副本后只重命名副本。证明两份内容相同。
3. **程序**　在 code 建 `start.c`。第一行输出 `Study day 1`，第二行输出 `6 * 7 = ` 后接程序计算的整数。使用乘法运算符、`printf` 和整数格式说明符，编译时开启警告。把结果写入文件，与自己预先写的期望文件比较，保留退出状态。
4. **诊断**　给第 3 题制造一次编译错误和一次能编译的逻辑错误。分别记录第一条报错或差异、你的判断、修复方法和复测结果。
5. **版本**　在 practice 建一个本地 Git 仓库。第一次只提交源码与期望文件。第二次只提交一份用简单英文说明程序用途、编译、运行和测试方式的 `README.md`。展示最近两次提交以及第二次改动的文件，解释为什么保存文件后提交历史不会自动变化。

### 练习自评

每题按下面五项打分，总计 100 分。这是独立预习的参考标准，正式课以当期评分说明为准。

每题检查项 | 分值
:--|--:
命令或代码满足题目要求 | 8
能用自己的话说明每一步 | 4
能定位错误或说明遇到错误时先查哪里 | 3
有验证结果的记录，考虑了容易遗漏的情况 | 3
命名、排版与表达清楚 | 2

拿到 85 分后，试着盖住讲义，在新目录里从头演示一遍。若有一项离开教程就做不出来，先重练那一项。

反馈格式　题号、系统、所在目录、输入命令、完整输出、自己的判断。可替换路径中的真实姓名或学号。请勿发送密码、令牌或私钥。

[← 回到学习首页](../README.md)　·　[下一章 · C 输入与类型 →](../chapter-02/README.md)　·　[学习计划](../guide/plan.md)

