# 维护三语学习站

[打开学习站](https://liyuxuan719.github.io/UNSW-CS-AI/) · [回到仓库首页](../README.md)

讲义与练习说明分别以各章的 Markdown、[学习指南](../guide/syllabus.md)和[本地检查说明](../practice/README.md)为准。学习站无需服务器端程序。浏览器只在本地保存学习记录，不向仓库提交个人代码、答案或进度。

## 本地构建

在仓库根目录执行以下命令。构建使用 Python 3.10 以上版本和 Pandoc 3，浏览器测试额外使用 Playwright 及 Chromium。

~~~bash
python3 -m pip install -r web/requirements.txt
python3 web/build.py
python3 -m pip install playwright
python3 -m playwright install chromium
python3 web/smoke.py
python3 web/test_study.py
python3 web/test_languages.py
~~~

- [构建脚本](build.py)从讲义生成 MathML，检查章节链接和题库结构，将源码、两个实验、PDF 和打卡表打包进根目录的 [index.html](../index.html)。生成的 [ZIP](../downloads/UNSW-AI-pack.zip) 还包含独立运行的学习材料。构建还会在 [sw.js](../sw.js) 写入新资源版本和完整性校验值。请一并提交这三个生成文件。
- [网页模板](template.html)、[样式](style.css)、[交互逻辑](app.js)和[首页插图](desk.svg)可以分开修改。单文件网页可在浏览器中直接打开。浏览器可能限制本地文件存储，定期导出进度即可保留副本。
- [随堂自测](quiz.json)按章节排列，[入门测试](placement.json)每四题为一组。每道题的 answer 从 0 开始。请在修改题目时手工复核解释与正确选项。未附解答的章末练习与随堂自测相互独立。
- [报错速查](errors.json)包含命令、编译、链接、运行和逻辑错误。每条记录的 ch 指回对应章节。
- [浏览器回归测试](smoke.py)从磁盘读取生成文件，在本地模拟网站响应，检查手机和电脑布局、进度、搜索、资源下载、诊断、错题与实验。可指定不同的宽度，例如 `python3 web/smoke.py index.html 360 390 1280`。

## 在线编程

[编程页](play.js)按示例保存本机草稿。网页只在读者进入该页后加载编辑器，点击运行后才获取语言所需的文件。[运行器](runner.js)校验文件哈希，再将程序交给一个全新的、与网站不同源的沙箱页面中的 Web Worker。下载、编译和执行分别计时。停止或离开后销毁本次运行环境。

[编程页测试](test_play.py)在回环地址启动临时静态服务器。第一条命令覆盖编辑、输入输出、草稿、下载、报错定位、停止、超时和配套数据。第二条命令逐个运行 [28 个示例](../playground/examples.json)。

~~~sh
python3 web/test_play.py
python3 web/test_play.py --all-examples
~~~

更新编辑器或编译器后，先按[各组件的构建说明](../playground/README.md)生成资产，再运行构建脚本，把新的校验值写入站点。整个站点可以从仓库根目录通过本地 HTTP 服务测试。直接打开离线 HTML 时，执行代码仍须从公开学习站下载运行环境。

## 学习记录、题库与离线缓存

- [学习工具](study.js)沿用本机存储键 `unsw-cs-ai.study.v1`。旧版自测只保留最后一次选择，迁移时不会补写日历。每道题保留首答、最近选择、累计错误和最近 12 次记录。错题在第 1、3、7、14、30 天安排复习，答错重排，提前答对不跳过到期复习。日历按浏览器本地日期统计。
- [C 与工具](bank/c.json)、[数学](bank/math.json)、[算法与 AI](bank/advanced.json)各 100 道，按章排序后从 `b1` 到 `b300` 编号。修改文案请保留原顺序及选项顺序，调整编号前需要迁移旧记录。随堂题使用 `q1` 至 `q36`。题目、日期和笔记会在导入时校验。
- [判题资料](judge.py)使用各章节题干和 [C 检查器](../practice/check_c.py)的用例。浏览器在独立的 WebAssembly 环境里编译，遇到首个失败的用例就停止。测试通过只说明符合这些用例，仍需自行检查边界输入和内存使用。
- [算法动画](animations.js)用 SVG 表示各步状态，支持暂停、单步、调速与重置。
- [安装页](pwa.js)提供可选的编辑器和语言包下载。[构建脚本](pwa.py)对网页、应用清单和图片计算校验值。服务工作线程只管理当前站点路径下的缓存。发布时保持这些文件同步。
- [学习功能测试](test_study.py)通过临时本地服务器验证学习计划、复习间隔、备份迁移、笔记转义、动画，以及断网后的判题和 Python 运行。

## 语言与翻译

- [语言入口](language.js)只提供简体中文、繁體中文和 English。传入 `?lang=zh-Hans`、`?lang=zh-Hant` 或 `?lang=en` 可以指定语言。无参数时读取本机偏好，首次默认为简体中文。站内锚点、题号、答案下标和记录键保持一致。
- [本地化构建](i18n/localise.py)通过 [OpenCC](https://github.com/yichen0831/opencc-python) 的 `s2twp` 词库生成繁体文本。词库只在构建阶段使用。英语界面用[词条表](i18n/ui.json)，题库文件按原顺序保存题干、三个选项、提示和解析，答案仍从原始数据读取。更改简体文字时一并核对译文。
- [英文讲义](i18n/book/)每一行对应一段含中文的 HTML 正文。[分段脚本](i18n/segments.py)将每个行内标签、代码片段或公式用一个 `@` 表示。修改讲义后用 `python3 web/i18n/segments.py chapter9` 查看对应原文。先逐段核对上下文，再构建。构建时检查标签数量、题目对应关系、公式以及内部链接。
- [三语测试](test_languages.py)检查跨语言的讲义位置、收藏、原文笔记、题目顺序和答案，以及离线阅读、判题和 Python。可用 `--quick` 跳过编程包下载和执行。
- 原始附件、下载的源代码与本地检查器保持原有文件格式和内容。对照阅读和练习请使用三语版 `index.html`。

## 发布范围

GitHub Pages 从 `gh-pages` 分支的根目录发布。主分支更新后要单独同步发布分支，包含以下内容。

- `.nojekyll`、`index.html`、`downloads/UNSW-AI-pack.zip`。
- `sw.js`、`manifest.webmanifest`、`manifest.zh-Hant.webmanifest`、`manifest.en.webmanifest` 和 `icons/` 下的全部图标。
- `playground/editor/editor.js`，其内部包含依赖许可。
- `playground/c/` 和 `playground/py/` 下各自的 `worker.js`、`assets.json` 以及清单列出的文件。
- `playground/c/licenses/` 和 `playground/py/THIRD_PARTY.txt`。

发布后核对在线首页、下载包及运行文件和本地构建的哈希，并实际运行 C 和 Python 示例。
