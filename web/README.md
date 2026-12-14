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

## 发布范围

GitHub Pages 从 `gh-pages` 分支的根目录发布。该分支只需要与主分支版本一致的 `.nojekyll`、`index.html` 和 `downloads/UNSW-AI-pack.zip`。修改主分支不会自动更新已发布的网站。发布后请核对在线首页、下载包和本地构建文件，确认版本一致。
