# 浏览器里的 Python

这里使用 Pyodide 0.28.3（CPython 3.13.2）和 NumPy 2.2.5。第一次运行时，网页需要下载约 8.6 MB 的运行文件。浏览器要支持 WebAssembly、Web Worker 和 gzip 解压。再次打开网页时是否重新下载，取决于浏览器缓存。

## 跟着第 31–36 章练习

- 把程序所需的输入提前写进输入框，每行一次。程序读完最后一个字符后再调用 `input()` 会遇到 `EOFError`。
- 运行时的程序文件名是 `main.py`。报错时，先读最后一行的错误类别，再回到 `File "main.py", line ...` 对应的源代码行。
- 第 36 章使用讲义里的模拟数据 `queue.csv`。先用默认参数比较验证集，选定模型后再带 `--final` 参数查看测试结果。

每次运行都有新的内存文件系统，临时文件不会保留。这里适合控制台程序，未提供任意安装第三方包、联网请求、桌面窗口或直接读取电脑文件的功能。Pyodide 只包含部分 Python 标准库。

## 维护运行文件

在仓库根目录用 Python 3.10 及以上版本执行 `python3 playground/py/fetch_runtime.py`。此操作只在重新获取发行文件时使用。脚本验证 Pyodide 官方 npm 压缩包的 SHA-256，再按其锁文件核验 NumPy wheel。三个 `.bin` 文件是原始 JS 和 Wasm 文件的 gzip 压缩副本。锁文件只保留 NumPy 条目。Python 标准库和 NumPy wheel 保持原始字节。

- [资源清单](assets.json)
- [运行封装](worker.js)
- [获取脚本](fetch_runtime.py)
- [第三方许可与对应源码](THIRD_PARTY.txt)

发布时请连同许可文本保留运行文件。Web Worker 接受由宿主提供的资源字节，每次执行后应由宿主销毁，保留宿主的隔离、输出限制与超时控制。
