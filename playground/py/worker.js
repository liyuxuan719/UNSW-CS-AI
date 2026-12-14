// Executed in a fresh, network-restricted classic Worker. All bytes come from
// the host. Pyodide, CPython and NumPy notices are in THIRD_PARTY.txt.
async function runProgram({ code, stdin = '', args = [], files = {}, assets }, emit) {
  emit('phase', '正在准备 Python 和 NumPy');
  if (typeof DecompressionStream !== 'function') {
    throw Error('请升级浏览器。这个版本没有内置 gzip 解压功能。');
  }

  async function inflate(name) {
    const source = new Blob([assets[name + '.bin']]);
    return new Response(source.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }

  const [loader, moduleJs, wasm] = await Promise.all(
    ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm'].map(inflate)
  );
  for (const source of [loader, moduleJs]) {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    try {
      importScripts(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // The loader expects an index URL. Resolve its three reads entirely in memory.
  const base = 'https://pyodide.invalid/';
  const lock = JSON.parse(new TextDecoder().decode(assets['numpy-lock.json']));
  const resources = new Map([
    [base + 'pyodide.asm.wasm', wasm],
    [base + 'python_stdlib.zip', assets['python_stdlib.zip']],
    [base + lock.packages.numpy.file_name, assets['numpy.whl']],
  ]);
  self.fetch = async (request) => {
    const url = String(request.url || request);
    if (!resources.has(url)) throw Error('运行器仅能读取预装的 Python 资源。');
    return new Response(resources.get(url), {
      headers: { 'Content-Type': url.endsWith('.wasm') ? 'application/wasm' : 'application/zip' },
    });
  };

  const py = await self.loadPyodide({
    indexURL: base,
    packageBaseUrl: base,
    lockFileContents: lock,
    jsglobals: Object.create(null),
  });
  await py.loadPackage('numpy', { messageCallback() {} });
  resources.clear();
  if (!Object.hasOwn(py.loadedPackages, 'numpy')) throw Error('NumPy 加载失败，请重试。');

  const input = new TextEncoder().encode(stdin);
  let offset = 0;
  py.setStdin({
    read(buffer) {
      const data = input.subarray(offset, offset + buffer.length);
      buffer.set(data);
      offset += data.length;
      return data.length;
    },
  });

  function writer(channel) {
    const decoder = new TextDecoder();
    return {
      write(buffer) {
        const str = decoder.decode(buffer, { stream: true });
        if (str) emit(channel, str);
        return buffer.byteLength;
      },
      flush() {
        const rest = decoder.decode();
        if (rest) emit(channel, rest);
      },
    };
  }
  const out = writer('stdout');
  const err = writer('stderr');
  py.setStdout(out);
  py.setStderr(err);

  if (typeof files['queue.csv'] === 'string') py.FS.writeFile('queue.csv', files['queue.csv']);
  py.FS.writeFile('main.py', code);
  const argv = py.toPy(['main.py', ...args]);
  py.globals.set('_argv', argv);
  argv.destroy();
  emit('phase', '正在运行');
  try {
    // Read code as a file, not as a fragment interpolated into the wrapper.
    // Preserve student line numbers and hide this one wrapper frame on failure.
    return py.runPython(`
import sys, traceback, types
sys.argv = _argv
main = types.ModuleType('__main__')
main.__file__ = 'main.py'
sys.modules['__main__'] = main
status = 0
try:
    with open('main.py', encoding='utf-8-sig') as fp:
        source = fp.read()
    exec(compile(source, 'main.py', 'exec', dont_inherit=True), vars(main))
except SystemExit as exc:
    if isinstance(exc.code, int):
        status = int(exc.code) % 256
    elif exc.code is not None:
        print(exc.code, file=sys.stderr)
        status = 1
except BaseException as exc:
    traceback.print_exception(type(exc), exc, exc.__traceback__.tb_next)
    status = 1
finally:
    sys.__stdout__.flush()
    sys.__stderr__.flush()
status
`);
  } finally {
    out.flush();
    err.flush();
  }
}
