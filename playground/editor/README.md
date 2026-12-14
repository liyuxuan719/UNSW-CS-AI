# 代码编辑器

[CodeMirror 6](https://codemirror.net/) 为学习站提供语法高亮、行号、自动缩进、括号匹配与补全、撤销、查找和替换。C 使用 CodeMirror 的 C/C++ 语法解析器，Python 使用 Python 解析器。两者只负责编辑，运行和诊断由学习站的执行模块处理。编辑器无需访问外部站点。

## 键盘操作

| 操作 | 按键 |
| --- | --- |
| 运行 | Ctrl 或 Command 加回车 |
| 增加、减少一层缩进 | Tab、Shift + Tab，每层四个空格 |
| 离开编辑器 | 先按 Esc 再按 Tab |
| 查找和替换 | Ctrl 或 Command 加 F |
| 撤销 | Ctrl 或 Command 加 Z |
| 注释或取消注释 | Ctrl 或 Command 加 / |

## 维护与构建

在此目录中使用 Node.js 22 或 24 和 npm 运行下列命令。

~~~bash
npm ci --ignore-scripts
npm run build
~~~

修改 [source.js](source.js) 后重新运行第二条命令。[build.mjs](build.mjs) 使用 [esbuild](https://esbuild.github.io/) 输出独立的传统脚本 editor.js。分发时请保留脚本开头附带的依赖清单与完整许可。依赖由 [npm 公共仓库](https://registry.npmjs.org/) 提供，具体来源、版本及完整性摘要见 [package-lock.json](package-lock.json)。

调用 `window.createStudyEditor(element, { language, code, onChange, onRun })` 时传入已设定高度的空容器。language 为 `c` 或 `py`，onChange 接收完整代码字符串，onRun 不带参数。实例提供 `getValue()`、`setValue(text)`、`focus()`、`goToLine(number)` 和 `destroy()`。行号从 1 开始。切换语言或销毁页面前请先调用 destroy。
