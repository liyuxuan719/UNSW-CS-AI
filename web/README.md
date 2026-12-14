# 维护中文学习站

[打开学习站](https://liyuxuan719.github.io/UNSW-CS-AI/) · [回到仓库首页](../README.md)

讲义与练习说明分别以各章的 Markdown、[学习指南](../guide/syllabus.md)和[本地检查说明](../practice/README.md)为准。学习站无需服务器端程序。浏览器只在本地保存学习记录，不向仓库提交个人代码、答案或进度。

## 本地构建

在仓库根目录执行以下命令。构建使用 Python 3.10 以上版本和 Pandoc 3，浏览器测试额外使用 Playwright 及 Chromium。

~~~bash
python3 web/build.py
python3 -m pip install playwright
python3 -m playwright install chromium
python3 web/smoke.py
~~~

- [构建脚本](build.py)从讲义生成 MathML，检查章节链接和题库结构，将源码、两个实验、PDF 和打卡表打包进根目录的 [index.html](../index.html)。生成的 [ZIP](../downloads/UNSW-AI-pack.zip) 还包含独立运行的学习材料。更新网页后请一并提交这两个生成文件。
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

## 发布范围

GitHub Pages 从 `gh-pages` 分支的根目录发布。主分支更新后要单独同步发布分支，包含以下内容。

- `.nojekyll`、`index.html`、`downloads/UNSW-AI-pack.zip`。
- `playground/editor/editor.js`，其内部包含依赖许可。
- `playground/c/` 和 `playground/py/` 下各自的 `worker.js`、`assets.json` 以及清单列出的文件。
- `playground/c/licenses/` 和 `playground/py/THIRD_PARTY.txt`。

发布后核对在线首页、下载包及运行文件和本地构建的哈希，并实际运行 C 和 Python 示例。
