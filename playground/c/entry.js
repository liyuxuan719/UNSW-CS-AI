import { sha256 } from '@noble/hashes/sha256';
import { createClangCompiler, executeBrowserClangArtifact } from '@wasm-idle/llvm-core/clang';
import { compilerDiagnostics, CLANG_DRIVER_DEFAULT_ARGS } from '@live-codes/clang-wasm/toolchain';

// Each run gets its own worker. The compiler uses HTTP-style paths internally,
// but its only source is the buffers passed in by the host. No fetch fallback.
const base = 'https://c-runtime.invalid/';
const maxWasmMemoryBytes = 64 * 1024 * 1024;
function fetchFrom(assets) {
  return async (request) => {
    const url = typeof request === 'string' ? request : request.href || request.url;
    if (!url.startsWith(base)) throw Error('Unsupported compiler asset location');
    const name = url
      .slice(base.length)
      .replace(/^bin\//, '')
      .replace(/\.gz$/, '.bin');
    if (!Object.hasOwn(assets, name)) throw Error('Missing compiler asset ' + name);
    return new Response(assets[name]);
  };
}

// Keep the output callback bounded even for programs that print one byte
// at a time. The site also enforces its own deadline from outside this worker.
function outputBuffer(emit) {
  let text = '',
    stream = '',
    size = 0;
  const flush = () => {
    if (text.length) emit(stream, text);
    text = '';
  };
  const write = (name) => (chunk) => {
    if (name !== stream) flush();
    stream = name;
    size += chunk.length;
    if (size > 65536) throw Error('输出超过 64 Ki 个字符，请检查循环和打印语句。');
    text += chunk;
    if (text.length >= 2048) flush();
  };
  return { stdout: write('stdout'), stderr: write('stderr'), flush };
}

async function runProgram({ code, stdin = '', files = {}, args = [], cases, assets }, emit) {
  // The memory wrapper checks instanceof SharedArrayBuffer unconditionally.
  // No shared memory or threads are used in this driver.
  if (typeof globalThis.SharedArrayBuffer === 'undefined') {
    globalThis.SharedArrayBuffer = class SharedArrayBuffer {};
  }
  // A sandboxed, opaque-origin Worker has no SubtleCrypto interface.
  // Supply the one digest used by LLVM for its own built-in file receipts.
  if (!globalThis.crypto.subtle) {
    Object.defineProperty(globalThis.crypto, 'subtle', {
      value: {
        async digest(algorithm, bytes) {
          if (algorithm !== 'SHA-256') throw Error('Unsupported digest algorithm');
          return sha256(new Uint8Array(bytes)).buffer;
        },
      },
    });
  }
  emit('phase', '正在编译 C 程序');
  const compiler = await createClangCompiler({
    runtimeBaseUrl: base,
    fetchImpl: fetchFrom(assets),
    maxAssetBytes: 128 * 1024 * 1024,
  });
  const build = await compiler.compile({
    code,
    language: 'C',
    fileName: 'main.c',
    compileArgs: [...CLANG_DRIVER_DEFAULT_ARGS, '-std=c11', '-O0', '-Wall', '-Wextra', '-ferror-limit', '8'],
    maxWasmMemoryBytes,
    log: true,
  });
  const diagnostics = compilerDiagnostics(build.stdout || build.stderr || '');
  if (diagnostics.length) emit('stderr', diagnostics.join('\n') + '\n');
  if (!build.success) {
    if (!diagnostics.length)
      emit(
        'stderr',
        build.logRecords?.find((r) => r.level === 'error')?.message || 'C 编译失败，请检查程序入口和语法。',
      );
    return null;
  }

  emit('phase', '正在运行');
  async function executeOnce(input, write) {
    const output = outputBuffer(write);
    try {
      const result = await executeBrowserClangArtifact(build.artifact, {
        programName: 'main',
        args,
        files: Object.entries(files).map(([path, contents]) => ({ path, contents })),
        stdin: () => {
          const chunk = input;
          input = null;
          return chunk || null;
        },
        stdout: output.stdout,
        stderr: output.stderr,
        maxWasmMemoryBytes,
      });
      return result.exitCode;
    } catch (err) {
      output.flush();
      write('stderr', '运行时错误：' + err.message + '\n');
      return 1;
    } finally {
      output.flush();
    }
  }
  if (!cases) return executeOnce(stdin, emit);

  // Compile once. Create fresh WebAssembly state, stdin and files per test.
  // Only the first counterexample leaves this worker.
  for (let i = 0; i < cases.length; i++) {
    emit('phase', '测试 ' + (i + 1) + ' / ' + cases.length);
    const test = cases[i];
    const output = { stdout: '', stderr: '' };
    const status = await executeOnce(test.data, (stream, text) => {
      output[stream] += text;
    });
    if (status !== test.status || output.stdout !== test.expected || output.stderr) {
      return { passed: i, status, ...output };
    }
  }
  return { passed: cases.length };
}

globalThis.runProgram = runProgram;
