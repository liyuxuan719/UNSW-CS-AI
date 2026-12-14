# 浏览器中的 C 编译器

学习站把单个 C 文件交给 Clang 22.1.8，以 C11 模式编译成 WebAssembly，再用 WASI Preview 1 运行。文件名是 `main.c`。例如编译器显示 `main.c:3:7`，就在编辑区找第 3 行的第 7 列。输入框的内容作为标准输入一次送入程序，读完就到 EOF。需要换行时请手动换行。

目标平台是 32 位的 `wasm32-wasi`，指针及 `long` 的大小可能和学校 Linux 机器上的不同。程序可用的 WebAssembly 线性内存上限是 64 MiB。程序可以访问本次运行提供的虚拟文件。每次运行使用新环境，不能读写电脑磁盘。浏览器中的 C 编译器不提供学校的 `dcc` 内存诊断或提交工具。正式课程作业请按当期要求在学校环境复测。

## 重新构建

在此目录中运行以下命令。使用 Node.js 22 或 24 及 npm。学习站的使用者无需安装这些工具。

~~~sh
npm ci --ignore-scripts
npm run build
~~~

[构建脚本](build.mjs)用 esbuild 把 [C 运行器](entry.js) 打包成经典 Worker 脚本。它会对照上游工具链的 SHA-256 清单核验每一份编译器资产，生成 [资产列表](assets.json)。四份 gzip 文件仅将后缀改为 `.bin`，以免静态服务器自动解压。主页面验证文件并把二进制传给隔离环境，编译器内的虚拟 URL 只用于读取内存里的对应文件。

## 组件和许可

- [@live-codes/clang-wasm 0.3.0](https://www.npmjs.com/package/@live-codes/clang-wasm/v/0.3.0) 提供 Clang、LLD、memfs 和 sysroot。保留了 [MIT 许可](licenses/clang-wasm.txt) 与[上游的第三方声明及 memfs 修改说明](licenses/clang-notices.txt)。本站未分发其中的 Objective-C 运行库。
- [wasm-idle](https://github.com/seo-rii/wasm-idle) 提供编译和执行接口。见 [MIT](licenses/wasm-idle.txt)、[LLVM](licenses/llvm.txt) 及 [Emscripten](licenses/emscripten.txt) 许可。
- [wasi-libc](https://github.com/WebAssembly/wasi-libc) 的[许可清单](licenses/wasi-libc.txt)列出了不同来源，相关文本见 [MIT](licenses/wasi-mit.txt)、[Apache 2.0](licenses/wasi-apache.txt)、[cloudlibc](licenses/cloudlibc.txt)、[musl](licenses/musl.txt) 和 [musl-fts](licenses/musl-fts.txt)。
- JavaScript 依赖包括 [browser_wasi_shim](licenses/browser-wasi-shim.txt)、[fflate](licenses/fflate.txt) 及 [@noble/hashes](licenses/noble-hashes.txt)。隔离环境缺少 Web Crypto 时，后者供编译器计算 SHA-256。
