// A draft belongs to one example and never travels in a URL or the progress export.
const drafts = new Map();
const playKey = 'unsw-cs-ai.play.v1.';
let playSession = null;
const warmup = {
  c: {
    code: `#include <stdio.h>

int main(void) {
    int hours;
    if (scanf("%d", &hours) != 1) {
        printf("Invalid input\\n");
        return 1;
    }

    int minutes = hours * 60;
    printf("%d minutes\\n", minutes);
    return 0;
}
`,
    title: '热身 · 小时换算',
    stdin: '5\n',
    stdout: '300 minutes\n',
    tip: '把标准输入里的 5 改成 2，先猜一猜结果，再点运行。',
    chapter: 2,
  },
  py: {
    code: `hours = int(input())
minutes = hours * 60
print(f"{minutes} minutes")
`,
    title: '热身 · 小时换算',
    stdin: '5\n',
    stdout: '300 minutes\n',
    tip: '把输入改成 2.5，再试着用 float 代替 int，比较两次结果。',
    chapter: 31,
  },
};
function playIcon() {
  return '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 2.4c0-1 .9-1.4 1.7-1l9.1 5.5c.8.6.8 1.6 0 2.1l-9.1 5.5C3.9 15 3 14.6 3 13.6Z"/></svg>';
}
function demoSource(example) {
  const node = document.createElement('template');
  node.innerHTML = book[example.source];
  return node.content.querySelector('pre').textContent;
}
function playInfo(hash) {
  let preset = hash.slice(5);
  if (!preset)
    try {
      preset = localStorage.getItem(playKey + 'recent') || 'c';
    } catch {}
  const demo = data.demos.find((d) => String(d.chapter) === preset);
  const lang = demo
    ? demo.path.endsWith('.py')
      ? 'py'
      : 'c'
    : preset === 'py' || preset === 'newpy'
      ? 'py'
      : 'c';
  const blank = preset === 'new' + lang;
  const initial = demo || warmup[lang];
  const code = demo ? demoSource(demo) : blank ? '' : initial.code;
  return {
    id: demo ? preset : blank ? 'new' + lang : lang,
    lang,
    name: demo ? demo.path.split('/')[1] : 'main.' + lang,
    chapter: blank ? null : initial.chapter,
    tip: blank ? '从空文件开始，或粘贴一段完整的单文件程序。' : initial.tip,
    reference: blank ? null : initial.stdout,
    original: { code, stdin: blank ? '' : initial.stdin, args: initial.args?.join(' ') || '' },
  };
}
function playView(hash) {
  const { id, lang, name, chapter, tip, reference, original } = playInfo(hash);
  const isC = lang === 'c';
  const choices = [
    [lang, warmup[lang].title],
    ['new' + lang, '空白文件'],
    ...data.demos
      .filter((e) => e.path.endsWith('.' + lang))
      .map((e) => [String(e.chapter), '第 ' + e.chapter + ' 章 · ' + e.title]),
  ];
  return `<section class="studio" aria-label="在线编程">
 <div class="studioHeading"><h1>在线编程</h1><span><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2 3.5 5v6q0 7 8.5 11 8.5-4 8.5-11V5ZM8 12l3 3 5-6"/></svg>本机运行，代码不上传</span></div>
 <div class="studioTools">
 <div class="tabs" aria-label="选择语言">${[
   ['c', 'C'],
   ['py', 'Python'],
 ]
   .map(([l, label]) => `<button data-lang="${l}" aria-pressed="${lang === l}">${label}</button>`)
   .join('')}</div>
 <label class="selectDemo"><select id="demo" aria-label="选择示例">${choices.map(([k, t]) => `<option value="${k}" ${k === id ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>${icon('down', 16)}</label>
 <div class="studioRun">
 <span class="hotkey" title="运行快捷键">Ctrl / ⌘ + Enter</span>
 <button class="btn primary" id="compile" aria-keyshortcuts="Control+Enter Meta+Enter">${playIcon()}运行代码</button>
 <button class="btn" id="halt" hidden><span></span>停止运行</button></div></div>
 <div class="workspace">
 <div class="sourcePanel">
 <div class="sourceHead"><span>${icon('terminal', 18)}${esc(name)}</span>
 <button id="resetCode" title="恢复原始代码、输入和参数" aria-label="重置">重置</button>
 <button id="copyCode" title="复制整份代码">复制</button>
 <button id="exportCode" title="下载源文件" aria-label="下载源文件">${icon('download', 17)}</button></div>
 <div id="codeEditor"><textarea spellcheck="false" autocapitalize="off" aria-label="代码编辑器" id="plainEditor"></textarea></div>
 <div class="sourceFoot"><span id="draftNotice">草稿保存在本机</span><span>${isC ? 'Clang · C11' : 'Python 3 · NumPy'}</span></div>
 </div>
 <div class="ioPanel">
 <section class="inputArea">
 <div class="ioHead"><label for="stdIn">标准输入 <small>stdin</small></label>
 <button id="restoreIn"${!original.stdin ? ' hidden' : ''}>恢复示例输入</button></div>
 <textarea id="stdIn" aria-label="标准输入" autocorrect="off" autocapitalize="off" spellcheck="false" rows="3" placeholder="提前填好程序需要的输入，读完后会收到 EOF。"></textarea>
 <details class="argBox" ${chapter === 36 ? 'open' : ''}><summary>命令行参数 ${icon('down', 14)}</summary>
 <input id="cmdArgs" aria-label="命令行参数" maxlength="1000" autocomplete="off" spellcheck="false" placeholder="${chapter === 36 ? '填 --final 查看测试集结果' : '可选，用空格分隔，例如 3 7'}"></details>
 </section>
 <section class="outputArea">
 <div class="ioHead"><h2>运行结果</h2><span id="runState" role="status">等待运行</span>
 <button id="clearRun" hidden>清空</button></div>
 <progress id="assetProgress" value="0" max="100" aria-label="运行环境下载进度" hidden></progress>
 <div id="consoleArea" tabindex="0" aria-label="控制台">
 <div id="outEmpty">${icon('terminal', 25)}<b>运行后在这里查看输出</b><small>首次运行需要联网加载约 ${sizeText(lang)}<br>建议使用 Wi-Fi</small></div>
 <pre id="terminalText" hidden></pre></div>
 <div id="diagnostic" hidden></div>
 <details class="reference" ${reference === null ? 'hidden' : ''}><summary>原示例的参考输出 ${icon('down', 14)}</summary>
 <pre>${esc(reference ?? '')}</pre></details></section>
 </div></div>
 <div class="tipRow"><span class="tipLabel">${icon('ai', 17)}试一试</span><span>${esc(tip)}</span>${isC ? '<a href="#judge">C 练习在线判题 →</a>' : ''}${chapter ? `<a href="#chapter${chapter}">第 ${chapter} 章讲义 ${icon('next', 15)}</a>` : ''}</div>
 <details class="tips"><summary>运行说明与常见问题 ${icon('down', 15)}</summary>
 <ul><li>适合单文件程序。先在「标准输入」里填好所有数据，再点运行。程序读到末尾会遇到 EOF（输入结束），运行中不能继续键入。命令行参数按空白分隔。</li>
 <li>${isC ? 'C 代码在 Clang 中编译成 WebAssembly，提供 WASI 环境，指针宽度为 32 位。部分系统调用、编译诊断与学校 Linux 上的 dcc 不同。' : '内置 CPython 和 NumPy，使用 Pyodide 提供的标准库子集。第 36 章示例会自动加载 queue.csv。无法联网安装其他库。'} 每次运行都从新的环境开始，临时文件不会保留。</li>
 <li>运行阶段限时 8 秒，输出约 6.5 万字符。准备和编译单独计时。用「停止运行」随时取消，请只运行你理解的代码。</li>
 <li>草稿按语言与示例分别保存在当前浏览器，不包含在进度导出中。公共电脑用完请重置，重要代码请下载。请勿在此输入密钥或个人敏感信息。</li>
 <li>编辑时用 Tab 缩进，按 Esc 后再按 Tab 可离开。用 Ctrl / ⌘ + F 搜索。运行环境要联网下载，缓存可能被浏览器清除。${location.protocol === 'file:' ? '<a href="https://liyuxuan719.github.io/UNSW-CS-AI/#play">打开在线版</a>' : ''}</li>
 </ul><p><a href="#check">在电脑上检查 C 练习</a> · <a href="#errors">C 报错速查</a> · <a target="_blank" rel="noopener" href="${repo}/tree/main/playground">运行环境与开源许可 ↗</a></p>
 </details></section>`;
}

function diagnosticFor(lang, output, exit) {
  if (lang === 'c') {
    if (/function signature mismatch: (read|write)\b/.test(output))
      return '函数名与运行环境的系统函数冲突。请把自定义的 read 或 write 改为 read_student 或 write_student，并同步修改调用处。';
    if (/expected ';'/.test(output)) return '检查这一行和上一行末尾，是否缺少英文分号 ; 。';
    if (/undeclared identifier/.test(output)) return '检查变量是否已经声明，注意变量名的大小写和作用域。';
    if (/expected '}'/.test(output)) return '从报错位置向前看，每个左花括号都需要对应的右花括号。';
    if (/undefined symbol: main|undefined reference to .main/.test(output))
      return '这里需要完整的程序。请补上 int main(void) 入口函数。';
    if (/out of bounds|unreachable|memory access/i.test(output))
      return '请先确认程序有 main 函数，再检查数组下标、空指针和动态内存的有效范围。';
    if (exit === null) return '先看第一条编译错误。文件名后面的两个数字依次是行号和列号。';
  } else {
    for (const [type, hint] of [
      ['IndentationError', '检查冒号后的代码块是否统一缩进了 4 个空格。'],
      ['SyntaxError', '检查括号、引号和代码块开头的冒号。'],
      ['NameError', '检查这个名字是否已经定义或导入，注意字母大小写。'],
      ['ModuleNotFoundError', '当前环境只预装了部分标准库和 NumPy。'],
      ['ZeroDivisionError', '分母变成了 0。请在除法前检查输入和计算结果。'],
      ['EOFError', '输入已读完。请在「标准输入」里为每次 input() 各写一行。'],
      ['ValueError', '检查读入的文字能否转换成代码要求的数据类型。'],
      ['TypeError', '检查运算两边的数据类型，例如输入的字符串能否和数字直接相加。'],
    ])
      if (output.includes(type)) return hint;
  }
  if (exit !== 0) return '程序返回了非零状态。请先检查输入是否符合题目要求。';
  return '';
}

function releasePlayground() {
  if (!playSession) return;
  playSession.dispose();
  playSession = null;
}
function attachPlayground(hash) {
  const config = playInfo(hash);
  const { id, lang, original } = config;
  const key = playKey + id;
  const editorNode = $('codeEditor'),
    plain = $('plainEditor'),
    input = $('stdIn'),
    args = $('cmdArgs');
  let editor,
    stop,
    destroyed = false,
    previous = '',
    running = '',
    runId = 0;
  let initial = drafts.get(id);
  let persistent = true;
  try {
    if (!initial) initial = JSON.parse(localStorage.getItem(key) || 'null');
    localStorage.setItem(playKey + 'recent', id);
    localStorage.setItem(playKey + 'tab.' + lang, id);
  } catch {
    persistent = false;
  }
  const snapshot = () => ({
    code: editor ? editor.getValue() : plain.value,
    stdin: input.value,
    args: args.value,
  });
  const packed = () => JSON.stringify(snapshot());
  if (!initial || !['code', 'stdin', 'args'].every((k) => typeof initial[k] === 'string')) initial = original;
  plain.value = initial.code;
  input.value = initial.stdin;
  args.value = initial.args;
  if (args.value) args.parentNode.open = true;
  if (!persistent) $('draftNotice').textContent = '仅本次保留 · 请下载';
  else if (initial !== original) $('draftNotice').textContent = '已恢复本机草稿';
  function change() {
    if (destroyed) return;
    const draft = snapshot();
    const text = JSON.stringify(draft);
    drafts.set(id, draft);
    try {
      if (text === JSON.stringify(original)) localStorage.removeItem(key);
      else localStorage.setItem(key, text);
      $('draftNotice').textContent = '已保存在本机';
    } catch {
      $('draftNotice').textContent = '仅本次保留 · 请下载';
    }
    if (previous && !stop && previous !== text) setStatus('内容已改，请重新运行', 'note');
  }
  function setStatus(text, style = '') {
    const state = $('runState');
    state.className = style ? 'run-' + style : '';
    state.textContent = text;
  }
  function emptyConsole() {
    previous = '';
    $('diagnostic').replaceChildren();
    $('diagnostic').hidden = true;
    $('terminalText').replaceChildren();
    $('terminalText').hidden = true;
    $('outEmpty').hidden = false;
    $('clearRun').hidden = true;
    $('assetProgress').hidden = true;
    setStatus('等待运行');
  }
  function jumpTo(n) {
    editorNode.scrollIntoView({ block: 'nearest' });
    if (editor) editor.goToLine(n);
    else {
      const start =
        plain.value
          .split('\n')
          .slice(0, n - 1)
          .join('\n').length + (n > 1 ? 1 : 0);
      plain.focus();
      plain.setSelectionRange(start, start);
    }
  }
  function showHint(text, line) {
    const panel = $('diagnostic');
    if (!text && !line) return;
    panel.replaceChildren();
    panel.hidden = false;
    if (line) {
      const jump = document.createElement('button');
      jump.textContent = '定位第 ' + line + ' 行';
      jump.onclick = () => jumpTo(line);
      panel.append(jump);
    }
    if (text) panel.append(document.createTextNode(text));
  }
  function run() {
    if (stop || destroyed) return;
    const before = snapshot();
    if (!before.code.trim()) {
      notify('先写一段代码，或从上方选择示例。');
      return;
    }
    if (before.code.length > 120000 || before.stdin.length > 64000) {
      notify('代码或输入过长，请精简后再运行。');
      return;
    }
    emptyConsole();
    running = JSON.stringify(before);
    const runNumber = ++runId;
    const output = $('terminalText');
    $('outEmpty').hidden = true;
    output.hidden = false;
    $('halt').hidden = false;
    $('compile').hidden = true;
    if (innerWidth < 760) $('halt').scrollIntoView({ block: 'nearest' });
    let err = '',
      start = null;
    function phase(text, pct) {
      if (destroyed || runNumber !== runId) return;
      if (text.startsWith('正在运行')) start = performance.now();
      setStatus(text, 'busy');
      $('assetProgress').hidden = typeof pct !== 'number';
      if (typeof pct === 'number') $('assetProgress').value = pct;
    }
    function write(type, text) {
      if (destroyed || runNumber !== runId) return;
      if (type === 'stderr') err += text;
      const span = document.createElement('span');
      span.className = type;
      span.textContent = text;
      output.append(span);
    }
    function finish(type, result) {
      if (destroyed || runNumber !== runId) return;
      stop = null;
      $('assetProgress').hidden = true;
      $('halt').hidden = true;
      $('compile').hidden = false;
      $('clearRun').hidden = false;
      previous = running;
      const line =
        lang === 'c'
          ? err.match(/main\.c:(\d+):/)?.[1]
          : [...err.matchAll(/File "main\.py", line (\d+)/g)].at(-1)?.[1];
      if (type === 'exit') {
        const elapsed = start ? Math.max(1, Math.round(performance.now() - start)) : null;
        if (result === 0)
          setStatus(
            err ? '运行结束 · 有提示' : '运行成功' + (elapsed ? ' · ' + elapsed + ' ms' : ''),
            err ? 'note' : 'ok',
          );
        else setStatus(result === null ? '编译失败' : '退出码 ' + result, 'error');
        showHint(diagnosticFor(lang, err, result), Number(line));
        if (!output.textContent) write('muted', '程序没有输出。');
      } else if (type === 'stop') {
        setStatus('已停止');
        if (!output.textContent) write('muted', '已取消本次运行。');
      } else {
        setStatus(type === 'timeout' ? '已超时' : type === 'limit' ? '输出过长' : '无法运行', 'error');
        const reason = type === 'limit' ? '输出超过限制，已停止。请检查循环条件。' : result;
        write('stderr', (output.textContent ? '\n' : '') + reason);
      }
      if (previous !== packed()) setStatus('内容已改，请重新运行', 'note');
      if (innerWidth < 760 && type !== 'stop')
        $('consoleArea').parentElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    const files = config.chapter === 36 ? { 'queue.csv': data.queue } : {};
    stop = executeStudyCode(
      lang,
      {
        code: before.code,
        stdin: before.stdin,
        args: before.args.trim().split(/\s+/).filter(Boolean),
        files,
      },
      phase,
      write,
      finish,
    );
  }
  function choose(value) {
    if (stop && !confirm('切换示例将停止当前运行。继续吗？')) {
      $('demo').value = id;
      return;
    }
    navigate('play-' + value);
  }
  $('demo').onchange = (e) => choose(e.target.value);
  document.querySelectorAll('[data-lang]').forEach((b) => {
    b.onclick = () => {
      const selected = b.dataset.lang;
      if (lang === selected) return;
      let target = selected;
      try {
        target = localStorage.getItem(playKey + 'tab.' + selected) || selected;
      } catch {}
      choose(target);
    };
  });
  $('compile').onclick = run;
  $('halt').onclick = () => stop?.();
  $('clearRun').onclick = emptyConsole;
  $('resetCode').onclick = () => {
    if (
      packed() !== JSON.stringify(original) &&
      !confirm('恢复原始代码、输入和参数？当前示例的草稿会被清除。')
    )
      return;
    stop?.();
    emptyConsole();
    if (editor) editor.setValue(original.code);
    else plain.value = original.code;
    input.value = original.stdin;
    args.value = original.args;
    change();
    $('draftNotice').textContent = '已重置';
  };
  $('copyCode').onclick = async () => {
    try {
      await navigator.clipboard.writeText(snapshot().code);
      notify('已复制代码');
    } catch {
      if (editor) editor.focus();
      else plain.select();
      notify('请在编辑区全选后复制。');
    }
  };
  $('exportCode').onclick = () => downloadBlob(snapshot().code, config.name);
  $('restoreIn').onclick = () => {
    input.value = original.stdin;
    change();
  };
  input.oninput = change;
  args.oninput = change;
  plain.oninput = change;
  plain.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      run();
    }
  };
  loadEditor()
    .then(() => {
      if (destroyed) return;
      editorNode.replaceChildren();
      editor = window.createStudyEditor(editorNode, {
        language: lang,
        code: plain.value,
        onChange: change,
        onRun: run,
      });
    })
    .catch(() => {
      if (!destroyed) {
        editorNode.replaceChildren(plain);
        notify('当前使用简易文本编辑器。');
      }
    });
  playSession = {
    dispose() {
      destroyed = true;
      stop?.();
      editor?.destroy();
    },
  };
}
