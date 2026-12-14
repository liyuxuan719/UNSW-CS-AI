#!/usr/bin/env python3
"""Local black-box tests for the UNSW-CS-AI practice set. Python 3.8+, POSIX, cc."""
import argparse
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import tempfile
from typing import NamedTuple


class Test(NamedTuple):
    data: str
    expected: str
    status: int = 0


class Exercise(NamedTuple):
    name: str
    contract: str
    hint: str
    cases: list
    driver: str = ""


tasks = {}


def add(key, name, contract, hint, rows, driver=""):
    # In the fixtures, a trailing newline is implicit, except for raw text inputs.
    cases = []
    for row in rows:
        data, expected, status = Test(*row)
        if data and not key.startswith("7."):
            data += "\n"
        if expected and not expected.endswith("\n"):
            expected += "\n"
        cases.append(Test(data, expected, status))
    tasks[key] = Exercise(name, contract, hint, cases, driver)


def bad(data, msg="Invalid input"):
    return Test(data, msg, 1)


add("2.2", "时间拆分", "分钟数 → H h M min", "先拿 59 和 60 分钟比较，核对整小时和零头的位置。", [
    ("0", "0 h 0 min"), ("59", "0 h 59 min"), ("60", "1 h 0 min"),
    ("61", "1 h 1 min"), ("150", "2 h 30 min"), ("10000", "166 h 40 min")])
add("2.3", "平均分修复", "两份成绩 → Mean: 12.34，读不全时报错",
    "总分是奇数时，第一次出现浮点运算是在除法之前还是之后？", [
        ("0 0", "Mean: 0.00"), ("0 1", "Mean: 0.50"), ("99 100", "Mean: 99.50"),
        ("100 100", "Mean: 100.00"), bad("42"), bad("72 x")])
add("2.4", "分组标签", "编号 字母 → Group X / ID N", "换行和空格都会被 %c 当成字符读入。", [
    ("1 A", "Group A / ID 1"), ("75\nb", "Group b / ID 75"),
    ("83   Z", "Group Z / ID 83"), ("0\tc", "Group c / ID 0")])
add("2.5", "反向温度转换", "华氏温度 → Celsius: 12.34，读入失败时报错",
    "先用冰点校准，再检查负数、除法类型和保留的小数位数。", [
        ("32", "Celsius: 0.00"), ("212", "Celsius: 100.00"), ("-40", "Celsius: -40.00"),
        ("98.6", "Celsius: 37.00"), ("0", "Celsius: -17.78"), bad("abc")])

add("3.2", "开放时间", "小时 → Open 或 Closed", "把开门与关门两个时刻分别代入你的条件。", [
    ("0", "Closed"), ("7", "Closed"), ("8", "Open"), ("9", "Open"), ("21", "Open"),
    ("22", "Closed"), ("23", "Closed"), bad("-1"), bad("24"), bad("x"), bad("")])
add("3.3", "三角形", "三条边 → Not a triangle、Equilateral、Isosceles 或 Scalene",
    "三条边谁都可能最长。等边的输入会先进入哪个分支？", [
        ("3 4 5", "Scalene"), ("1 1 1", "Equilateral"), ("1000 1000 1000", "Equilateral"),
        ("2 3 2", "Isosceles"), ("3 3 2", "Isosceles"), ("3 2 2", "Isosceles"),
        ("1 1 2", "Not a triangle"), ("7 1 1", "Not a triangle"), ("3 5 2", "Not a triangle"),
        bad("0 3 3"), bad("1 3 1001"), bad("1 2"), bad("1 x 1")])
add("3.4", "平均分装", "物品数 盒数 → Yes、No 或 No boxes（零盒时正常退出）",
    "算余数的那一刻，能保证盒子数量大于零吗？", [
        ("0 0", "No boxes"), ("8 0", "No boxes"), ("0 10", "Yes"), ("12 3", "Yes"),
        ("13 3", "No"), ("100 10", "Yes"), ("1 2", "No"), bad("x"), bad("10")])
add("3.5", "打印计费", "页数 → 总价（整数，单位为分）", "写下 5、6、20、21 页的账单，逐页比较差额。", [
    ("0", "0"), ("1", "0"), ("4", "0"), ("5", "0"), ("6", "12"), ("19", "168"),
    ("20", "180"), ("21", "188"), ("199", "1612"), ("200", "1620"), bad("-1"),
    bad("201"), bad("x"), bad("")])

add("4.2", "倒数日历", "天数 → 每行倒数一个数，最后一行 Go!", "循环不执行时，哪一行也要打印？", [
    ("0", "Go!"), ("1", "1\nGo!"), ("3", "3\n2\n1\nGo!"),
    ("30", "30\n29\n28\n27\n26\n25\n24\n23\n22\n21\n20\n19\n18\n17\n16\n15\n14\n13\n12\n11\n10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nGo!")])
add("4.3", "奇数和", "n → 前 n 个正奇数的和", "画出每轮正在加的数和已经加过的项数，分别跟踪。", [
    ("0", "0"), ("1", "1"), ("2", "4"), ("7", "49"), ("100", "10000")])
score_errors = [bad("-1", "Invalid score"), bad("54 101", "Invalid score"),
                bad("55 x", "Invalid score"), bad(" ".join(["50"] * 301), "Too many scores")]
add("4.4", "统计达标人数", "成绩读到 EOF → 总人数 达标人数", "50 分要计入哪一类？分数 0 也代表一位同学。", [
    ("", "0 0"), ("0 0", "2 0"), ("49 50 51", "3 2"), ("100", "1 1"),
    (" ".join(["50"] * 300), "300 300")] + score_errors)
add("4.5", "寻找最低与最高分", "成绩读到 EOF → 最低分 最高分，空输入输出 No scores 并返回 1",
    "若只有一份合法成绩，最高和最低分别应该是多少？", [
        bad("", "No scores"), ("76", "76 76"), ("0 0 0", "0 0"), ("100 71 3", "3 100"),
        ("79 3 91 5", "3 91"), (" ".join(["77"] * 300), "77 77")] + score_errors)

add("5.1", "定位重复成绩", "目标分数 后续成绩 → 首次下标 末次下标。下标从 0 开始。",
    "目标分数本身没有下标。每次遇到目标，两种下标都要更新吗？", [
        ("50", "-1 -1"), ("50 51 49", "-1 -1"), ("50 50", "0 0"),
        ("77 1 77 77 77", "1 3"), ("0 0 50 0", "0 2"), ("100 " + "0 " * 299 + "100", "299 299")])
add("5.2", "原地轮换", "成绩 → 轮换后一行，空表只换行", "从哪一端开始移动，才能读到还没被覆盖的旧值？", [
    ("", "\n"), ("80", "80"), ("2 1", "1 2"), ("7 0 8 100", "100 7 0 8"),
    ("0 " * 299 + "1", "1" + " 0" * 299)])
add("5.3", "频数挑战", "成绩 → 按分数升序每行打印 成绩 次数。空表不输出。",
    "给最后一个分数留出位置。数量为零的那一行需要打印吗？", [
        ("", ""), ("0 0", "0 2"), ("100 100 100", "100 3"),
        ("70 0 70 100 1 0", "0 2\n1 1\n70 2\n100 1"), (" ".join(["88"] * 300), "88 300")])
add("5.4", "两列成绩", "按人输入三对成绩 → 按测验顺序每行打印 最高分 首位同学下标（从 0 起）",
    "并列时比较符号应当允许替换旧下标吗？", [
        ("0 0 0 0 0 0", "0 0\n0 0"), ("88 0 88 76 80 76", "88 0\n76 1"),
        ("10 100\n8 2\n90 10", "90 2\n100 0"), ("70 0 72 0 71 100", "72 1\n100 2")])
add("5.5", "加权成绩", "三份成绩 → 加权分数，保留两位小数", "一次只让一个项目非零，核对其权重。", [
    ("75 75 75", "75.00"), ("100 0 0", "20.00"), ("0 100 0", "30.00"),
    ("0 0 100", "50.00"), ("19 80 55", "55.30")])

add("6.1", "读原型", "int between(int value, int lower, int upper)；真为 1，假为 0。",
    "分别检查恰好等于上下界和上下界相同的输入。", [
        ("1 1 3", "1"), ("3 1 3", "1"), ("2 1 3", "1"), ("0 1 3", "0"),
        ("4 1 3", "0"), ("-4 -4 -4", "1")], """
    int x, a, b;
    scanf("%d%d%d", &x, &a, &b);
    printf("%d\\n", between(x, a, b));
""")
add("6.3", "有效长度", "int count_equal(const int values[], int count, int target)",
    "输入先给有效长度和目标值，再给完整的 6 格数组。后面的格子算在长度之内吗？", [
        ("0 5 5 8 5 5 4 5", "0"), ("3 5 5 8 5 5 4 5", "2"), ("6 5 5 8 5 5 4 5", "4"),
        ("6 0 0 0 0 0 0 0", "6"), ("6 1 2 2 2 2 2 2", "0")], """
    int a[6], n, target;
    scanf("%d%d", &n, &target);
    for (int i = 0; i < 6; ++i) scanf("%d", &a[i]);
    printf("%d\\n", count_equal(a, n, target));
""")
add("6.4", "只做显示", "void print_stars(int n)", "空分组也要独占一行。", [
    ("0", "\n"), ("1", "*"), ("5", "*****"), ("30", "*" * 30)], """
    int n;
    scanf("%d", &n);
    print_stars(n);
""")
add("6.5", "替换规则", "int count_pass(const int values[], int count, int threshold)",
    "同一份数组依次测 50、65、85 分三道门槛。每次调用前，计数器在哪里重置？", [
        ("49 50 51 64 65 66 84 85 86", "8 5 2"), ("0 30", "0 0 0"), ("100", "1 1 1"),
        ("50 50 65 65 85 85", "6 4 2")], """
    int a[10], n = 0;
    while (n < 10 && scanf("%d", &a[n]) == 1) ++n;
    int lo = count_pass(a, n, 50);
    int mid = count_pass(a, n, 65);
    int hi = count_pass(a, n, 85);
    printf("%d %d %d\\n", lo, mid, hi);
""")

add("7.2", "给每段文字编号", "原文 → 每段一行 序号 字节数 换行标记。序号从 1 起，字节含换行，标记为 1 或 0。",
    "六格缓冲区保留一格放终止符。换行若在下一段才读到，段号会怎么变？", [
        ("", ""), ("\n", "1 1 1"), ("abcd\n", "1 5 1"), ("abcde\n", "1 5 0\n2 1 1"),
        ("abcdex", "1 5 0\n2 1 0"), ("xyz\n\nq", "1 4 1\n2 1 1\n3 1 0")])
add("7.3", "字符分类", "原文 → ASCII 数字个数 其余字节数", "把全角数字、字母 O 和 ASCII 数字 0 分别测一遍。", [
    ("", "0 0"), ("0O\n", "1 2"), ("９", "0 3"), ("1猫3", "2 3"), ("0123456789\n\n", "10 2")])
add("7.4", "一句话有几行", "原文 → 行数", "读到文件结尾时，最后一个实际读入的字节是什么？", [
    ("", "0"), ("\n", "1"), ("\n\n", "2"), ("a\nb", "2"), ("a\nb\n", "2"),
    ("x" * 500 + "\ny", "2")])
add("7.5", "最长的词有多长", "原文 → 最长词的字节数", "跨缓冲区时是否保留了当前长度？最后一个词也要参加比较。", [
    ("", "0"), (" \t\n\r\v\f", "0"), ("a\tbb\nc\rdd\ve\ff", "2"), ("a 猫A b", "4"),
    ("abcdefghijklmno xy\n", "15"), ("ok " + "z" * 500, "500")])

add("8.2", "试算调整", "编号 分数 调整量 → 第一行原记录，第二行调整后记录。每行 编号 分数。",
    "把原记录和试算记录画在两个框内，再观察哪一栏允许变化。", [
        ("17 3 -10", "17 3\n17 0"), ("25 99 5", "25 99\n25 100"),
        ("1 60 0", "1 60\n1 60"), ("11 20 -7", "11 20\n11 13"), ("88 90 10", "88 90\n88 100")])
add("8.3", "交换两张卡", "三对记录再给两个下标 → 非法时先打印 Invalid index。始终逐行打印结果，正常退出。",
    "下标从 0 起。两项都验证通过后才能写入，交换时编号与分数必须一起移动。", [
        ("1 40 2 55 3 72 0 2", "3 72\n2 55\n1 40"), ("1 40 2 55 3 72 1 1", "1 40\n2 55\n3 72"),
        ("1 40 2 55 3 72 0 3", "Invalid index\n1 40\n2 55\n3 72"),
        ("9 30 8 20 7 10 -1 0", "Invalid index\n9 30\n8 20\n7 10")])
add("8.4", "更正成绩", "人数 各对记录 目标编号 新分数 → 逐行打印最终记录，空表只打印 No records",
    "找不到编号和找到但新分数非法时，都要保留原名单。", [
        ("0 7 20", "No records"), ("2 7 30 8 40 7 0", "7 0\n8 40"), ("2 7 30 8 40 8 100", "7 30\n8 100"),
        ("2 7 30 8 40 9 70", "7 30\n8 40"), ("1 7 30 7 101", "7 30"), ("1 7 30 7 -1", "7 30")])
add("8.5", "并列最高分", "记录读到 EOF → 按原顺序逐行打印并列最高记录，空表只打印 No records",
    "全部同为零分时，哪些记录应该保留？", [
        ("", "No records"), ("7 33", "7 33"), ("4 0 3 0 7 0", "4 0\n3 0\n7 0"),
        ("9 100 3 10 7 100", "9 100\n7 100"), ("7 27 8 55 6 80", "6 80")])

add("9.2", "指针交换", "void swap(int *left, int *right)",
    "测试参数为模式和两个整数。模式 0 正常，1 同址，2 左空，3 右空，4 双空。写入前还要保留哪些信息？", [
        ("0 4 9", "9 4"), ("0 8 8", "8 8"), ("1 4 9", "4 9"), ("2 4 9", "4 9"),
        ("3 4 9", "4 9"), ("4 4 9", "4 9")], """
    int mode, x, y;
    scanf("%d%d%d", &mode, &x, &y);
    int *left = (mode == 2 || mode == 4) ? NULL : &x;
    int *right = (mode == 3 || mode == 4) ? NULL : (mode == 1 ? &x : &y);
    swap(left, right);
    printf("%d %d\\n", x, y);
""")
add("9.3", "只改一栏", "int add_bonus(struct student *s, int bonus)",
    "输入是原成绩、奖励和空指针标志。输出是返回值、编号和最终成绩。申请失败时检查两栏是否完好。", [
        ("95 5 0", "1 17 100"), ("96 5 0", "0 17 96"), ("100 0 0", "1 17 100"),
        ("70 -1 0", "0 17 70"), ("75 6 0", "0 17 75"), ("20 2 1", "0 17 20")], """
    struct student s = {.id = 17};
    int bonus, missing;
    scanf("%d%d%d", &s.score, &bonus, &missing);
    int ret = add_bonus(missing ? NULL : &s, bonus);
    printf("%d %d %d\\n", ret, s.id, s.score);
""")
add("9.4", "第一位达标者", "struct student *first_pass(struct student students[], int count, int threshold)",
    "输入先给有效长度和门槛，再给各项成绩。结果是原数组下标或 NULL。检查第一个达标者的地址。", [
        ("0 50", "NULL"), ("1 50 50", "0"), ("3 50 40 50 70", "1"), ("2 60 58 59", "NULL"),
        ("4 0 0 0 0 0", "0")], """
    int n, target;
    struct student a[5] = {0};
    scanf("%d%d", &n, &target);
    for (int i = 0; i < n; ++i) {
        a[i].id = i + 10;
        scanf("%d", &a[i].score);
    }
    struct student *p = first_pass(a, n, target);
    if (!p) { puts("NULL"); return 0; }
    for (int i = 0; i < n; ++i) {
        if (p == &a[i]) { printf("%d\\n", i); return 0; }
    }
    puts("Not in array");
""")

count_errors = [bad("-1", "Invalid count"), bad("1001", "Invalid count"),
                bad("2 45", "Invalid score"), bad("1 40.5", "Invalid score")]
add("10.3", "左右交替点名", "人数 成绩 → 一行交替打印，空班 Empty",
    "还剩一个人时，左端和右端是不是同一个位置？", [
        ("0", "Empty"), ("1 0", "0"), ("3 5 6 7", "5 7 6"), ("4 8 7 6 5", "8 5 7 6"),
        ("5 100 4 5 6 7", "100 7 4 6 5")] + count_errors)
add("10.4", "高于平均分的同学", "人数 成绩 → 一行打印高于平均分的成绩，无人 None，空班 Empty",
    "恰好等于平均分是否符合要求？当有人符合时还要保持原顺序。", [
        ("0", "Empty"), ("1 10", "None"), ("2 77 77", "None"), ("3 1 2 3", "3"),
        ("4 5 0 7 1", "5 7"), ("2 49 50", "50")] + count_errors)
add("10.5", "两次测试的进步值", "人数 第一次全部成绩 第二次全部成绩 → 逐行打印差值，空班 Empty",
    "两轮都完整了吗？失败时不应提前打印任何差值。", [
        ("0", "Empty"), ("1 100 0", "-100"), ("3 22 33 44 11 33 77", "-11\n0\n33"),
        bad("2 1 2 3", "Invalid score"), bad("2 0 25 30 101", "Invalid score")] + count_errors)

# Test drivers construct the inputs independently of the student's code. Store
# addresses as integers *before* deletion. Never dereference saved old pointers.
def list_driver(action, tag="node", field="id"):
    code = r"""
    int target, value, n = 0;
    scanf("%d", &target);
    uintptr_t ids[16];
    struct NODE *head = NULL, **tail = &head;
    while (n < 16 && scanf("%d", &value) == 1) {
        struct NODE *p = malloc(sizeof *p);
        if (!p) return 2;
        p->FIELD = value;
        p->next = NULL;
        ids[n++] = (uintptr_t)p;
        *tail = p;
        tail = &p->next;
    }
    ACTION
    int length = 0;
    while (head != NULL && length <= n) {
        int i = 0;
        while (i < n && ids[i] != (uintptr_t)head) ++i;
        if (length++) putchar(' ');
        if (i == n) printf("+");
        else printf("%d", i);
        printf("=%d", head->FIELD);
        head = head->next;
    }
    if (head != NULL) { puts(" cycle?"); return 2; }
    putchar('\n');
    while (result != NULL) {
        struct NODE *next = result->next;
        free(result);
        result = next;
    }
"""
    code = code.replace("ACTION", action + "\n    struct NODE *result = head;")
    return code.replace("NODE", tag).replace("FIELD", field)


add("11.2", "统计出现次数", "size_t count_id(const struct node *head, int id)",
    "第一个数是目标。第一个输出是次数，后面是调用后的原链。检查是否遇到第一次命中就停了。", [
        ("7", "0\n\n"), ("7 3 4", "0\n0=3 1=4"), ("7 7 7", "2\n0=7 1=7"),
        ("9 9 3 9 4", "2\n0=9 1=3 2=9 3=4")],
    list_driver(r'printf("%zu\n", count_id(head, target));'))
add("11.3", "把任务放到末尾", "struct node *append(struct node *head, int id)",
    "第一个数是待追加编号。后面是原链。检查空表、尾部连接和返回的入口。", [
        ("8", "+=8"), ("2 6", "0=6 +=2"), ("7 5 3 7", "0=5 1=3 2=7 +=7"),
        ("2 1 2 3 4", "0=1 1=2 2=3 3=4 +=2")],
    list_driver("head = append(head, target);"))
deletions = [("3", "\n"), ("3 3", "\n"), ("3 3 3 1", "2=1"),
             ("3 6 3 3 1 3", "0=6 3=1"), ("3 3 3 3", "\n"),
             ("3 6 5 6", "0=6 1=5 2=6"), ("3 4 3", "0=4")]
add("11.4", "删除全部匹配项", "struct node *remove_all(struct node *head, int id)",
    "第一个数是目标。连续两个节点都要删除时，你下一次检查的节点是哪一个？",
    deletions, list_driver("head = remove_all(head, target);"))
add("11.5", "把第一项移到最后", "struct node *rotate_left(struct node *head)",
    "第一个数是旋转次数。核对保留下来的节点地址，特别是两个编号相同的时候。", [
        ("1", "\n"), ("1 3", "0=3"), ("1 5 5", "1=5 0=5"), ("1 3 2 4", "1=2 2=4 0=3"),
        ("2 3 2 4", "2=4 0=3 1=2"), ("3 3 2 4", "0=3 1=2 2=4")],
    list_driver("for (int i = 0; i < target; ++i) head = rotate_left(head);"))

add("12.2", "数组限时题", "int keep_first(int values[], int n)",
    "输出先列出返回长度，再列出有效区间。核对同一个数第二次出现时写入位置是否应变化。", [
        ("", "0"), ("100", "1 100"), ("5 5 5", "1 5"), ("3 2 3 0 0 100", "4 3 2 0 100"),
        ("100 0 100 4 0", "3 100 0 4"), (" ".join(["0", "100"] * 150), "2 0 100")], r"""
    int a[300], n = 0;
    while (n < 300 && scanf("%d", &a[n]) == 1) ++n;
    int k = keep_first(a, n);
    if (k < 0 || k > n) { puts("Invalid length"); return 2; }
    printf("%d", k);
    for (int i = 0; i < k; ++i) printf(" %d", a[i]);
    putchar('\n');
""")
add("12.4", "链表限时题", "struct item *remove_all(struct item *head, int target)",
    "第一个数是目标。重画连续删头的过程，确认原有节点次序、表头和释放时机。",
    deletions, list_driver("head = remove_all(head, target);", "item", "value"))


def configure_child():
    import resource
    # Accidental infinite printf loops, huge files and core dumps.
    bound = 256 * 1024
    soft, hard = resource.getrlimit(resource.RLIMIT_FSIZE)
    if soft != resource.RLIM_INFINITY:
        bound = min(soft, bound)
    resource.setrlimit(resource.RLIMIT_FSIZE, (bound, hard))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))


def run(cmd, work, data, compile_step=False):
    # Programs are trusted local submissions. This is not an isolation sandbox.
    with tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
        child = subprocess.Popen(
            cmd, stdin=subprocess.PIPE, stdout=out, stderr=err, cwd=work,
            start_new_session=True, preexec_fn=None if compile_step else configure_child)
        try:
            child.communicate(data.encode(), timeout=20 if compile_step else 2)
        except subprocess.TimeoutExpired:
            try:
                os.killpg(child.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            child.wait()
            raise
        out.seek(0)
        err.seek(0)
        return child.returncode, out.read(4096), err.read(4096)


def preview(data):
    if isinstance(data, bytes):
        data = data.decode("utf-8", "backslashreplace")
    if len(data) > 160:
        data = data[:96] + " … " + data[-48:] + "（中间已省略）"
    return repr(data)


def diagnostic(data):
    # Keep newlines from the compiler while escaping terminal controls.
    for line in data.decode("utf-8", "replace").splitlines()[:14]:
        print("  ", "".join(c if c.isprintable() else " " for c in line))


def check(args, task, work):
    source = args.file.resolve()
    target = work / "program"
    flags = ["cc", "-std=c11", "-Wall", "-Wextra", "-Wpedantic", "-g"]
    if args.san:
        flags += ["-fsanitize=address,undefined", "-fno-sanitize-recover=all", "-fno-omit-frame-pointer"]
        if sys.platform.startswith("linux"):
            flags.append("-no-pie")
    if task.driver:
        shutil.copyfile(source, work / "student.c")
        source = work / "test.c"
        source.write_text(
            '#include <stdio.h>\n#include <stdlib.h>\n#include <stdint.h>\n'
            '#define main practice_unused_main\n#include "student.c"\n#undef main\n'
            'int main(void) {\n' + task.driver + '\n    return 0;\n}\n', encoding="utf-8")
    try:
        rc, out, error = run(flags + [str(source), "-lm", "-o", str(target)], work, "", True)
    except subprocess.TimeoutExpired:
        print("编译超过 20 秒。请先单独编译自己的源文件。")
        return 2
    if rc:
        print("编译失败。请从第一条错误开始，核对函数名、参数和结构体。")
        if args.san:
            print("需要编译器支持额外检测。可先去掉 --san 进行普通测试。")
        diagnostic(error)
        return 2
    if error:
        print("编译器提示（请修复后再提交自己的练习）")
        diagnostic(error)
    for i, case in enumerate(task.cases, 1):
        try:
            rc, out, error = run([str(target)], work, case.data)
        except subprocess.TimeoutExpired:
            print(f"第 {i} 例超过 2 秒。检查循环是否前进，链表是否成环。")
            print("输入或测试参数", preview(case.data))
            return 1
        if rc == case.status and out == case.expected.encode() and not error:
            continue
        print(f"第 {i}/{len(task.cases)} 例未通过。先重新预测这个输入，再改程序。")
        print("输入或测试参数", preview(case.data))
        print("期望输出", preview(case.expected), "退出码", case.status)
        print("实际输出", preview(out), "退出码", rc)
        if error:
            print("标准错误（节选）")
            diagnostic(error)
        if rc == -signal.SIGXFSZ:
            print("输出过多。检查是否在重复打印同一轮结果。")
        elif rc < 0:
            print("异常终止，信号", -rc, "。可加 --san 复查内存与算术错误。")
        elif case.expected.encode().split() == out.split() and case.expected.encode() != out:
            print(r"内容相近。请检查空格、空行和行尾的 \n。")
        print("回看", task.hint)
        return 1
    print(f"通过 {len(task.cases)}/{len(task.cases)} 例。再自己换一组输入，并按讲义复查方法与解释。")
    return 0


def main():
    parser = argparse.ArgumentParser(description="只测试你自己写的可信 C 文件，程序以你的权限运行。")
    parser.add_argument("key", nargs="?", help="题号，例如 5.1")
    parser.add_argument("file", nargs="?", type=Path, help="你的单个 .c 源文件")
    parser.add_argument("--list", action="store_true", help="列出全部题号")
    parser.add_argument("--san", action="store_true", help="启用地址与未定义行为检查")
    args = parser.parse_args()
    if args.list or not args.key:
        print(f"{len(tasks)} 道练习，共 {sum(len(t.cases) for t in tasks.values())} 例。")
        for key, task in tasks.items():
            print(f"{key:5} {'函数' if task.driver else '程序'}  {task.name}")
        print("例如 python3 check_c.py 5.1 my.c")
        return 0
    if args.key not in tasks:
        parser.error("未收录该题。用 --list 查看可用题号。")
    task = tasks[args.key]
    print(args.key, task.name)
    print(task.contract)
    if not args.file:
        print("函数题，请保留需要的结构体定义。" if task.driver else "整程序题，请包含 main。")
        print("各行末尾换行，值之间一个空格。具体格式见 practice/README.md。")
        return 0
    if not args.file.is_file() or args.file.suffix != ".c":
        parser.error("请给出自己编写的 .c 文件路径。")
    if os.name != "posix" or not shutil.which("cc"):
        parser.error("请使用有 cc 的 Linux、macOS 或 Windows 下的 WSL。")
    try:
        with tempfile.TemporaryDirectory(prefix="practice-") as folder:
            return check(args, task, Path(folder))
    except OSError as exc:
        print("无法运行检查。请确认文件可读，编译器可用，临时目录可执行。", exc)
        return 2


if __name__ == "__main__":
    sys.exit(main())
