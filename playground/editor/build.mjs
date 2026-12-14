import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const bundle = await build({
  entryPoints: ['source.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  metafile: true,
  write: false,
  legalComments: 'inline',
  supported: { 'inline-script': false },
});
const names = new Set();
for (const path of Object.keys(bundle.metafile.inputs)) {
  const name = path.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)\//)?.[1];
  if (name) names.add(name);
}
// Keep upstream notices inside the distributable, including single-file exports.
const byLicense = new Map();
for (const name of [...names].sort()) {
  const dir = 'node_modules/' + name;
  const meta = JSON.parse(readFileSync(dir + '/package.json', 'utf8'));
  const notice = readFileSync(dir + '/LICENSE', 'utf8').trimEnd();
  if (!byLicense.has(notice)) byLicense.set(notice, []);
  byLicense.get(notice).push(name + '@' + meta.version);
}
const notices = [...byLicense].map(([text, modules]) => modules.join(', ') + '\n\n' + text).join('\n\n');
if (notices.includes('*/')) throw new Error('Review third-party licenses before bundling.');
const result = '/*!\n' + notices + '\n*/\n' + bundle.outputFiles[0].text;
if (/<\/script/i.test(result)) throw new Error('Unexpected HTML closing tag in JavaScript output.');
writeFileSync('editor.js', result);
