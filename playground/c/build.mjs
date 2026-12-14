import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { ASSET_RECEIPTS } from './node_modules/@live-codes/clang-wasm/src/asset-receipts.js';

const names = [];
for (const [path, receipt] of Object.entries(ASSET_RECEIPTS)) {
  if (!path.startsWith('bin/') && !path.endsWith('manifest.v1.json')) continue;
  const bytes = await readFile('node_modules/@live-codes/clang-wasm/assets/' + path);
  if (createHash('sha256').update(bytes).digest('hex') !== receipt.sha256) {
    throw new Error('Unexpected asset hash for ' + path);
  }
  const name = path.replace(/^bin\//, '').replace(/\.gz$/, '.bin');
  names.push(name);
  await writeFile(name, bytes);
}
await writeFile('assets.json', JSON.stringify(names, null, 2) + '\n');
await mkdir('licenses', { recursive: true });
for (const [src, dest] of [
  ['@live-codes/clang-wasm/LICENSE', 'clang-wasm.txt'],
  ['@live-codes/clang-wasm/THIRD-PARTY-NOTICES.md', 'clang-notices.txt'],
  ['@wasm-idle/llvm-core/LICENSE.llvm.txt', 'llvm.txt'],
  ['@wasm-idle/llvm-core/LICENSE.emscripten.txt', 'emscripten.txt'],
  ['@noble/hashes/LICENSE', 'noble-hashes.txt'],
  ['fflate/LICENSE', 'fflate.txt'],
  ['@bjorn3/browser_wasi_shim/LICENSE-MIT', 'browser-wasi-shim.txt'],
]) {
  const notice = await readFile('node_modules/' + src, 'utf-8');
  await writeFile('licenses/' + dest, notice.replace(/[ \t]+$/gm, '').trimEnd() + '\n');
}
await build({
  entryPoints: ['entry.js'],
  bundle: true,
  platform: 'browser',
  format: 'iife',
  minify: true,
  outfile: 'worker.js',
  banner: {
    js: '/*! Built from entry.js. Uses clang-wasm, wasm-idle, browser_wasi_shim , fflate and noble-hashes. See licenses/. */',
  },
});
