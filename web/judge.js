// C chapter exercises. The same prompts and test harnesses drive the CLI and the browser.
const judgeDrafts = new Map();
let judgeSession;

function judgeTaskId(hash) {
  const id = hash.replace(/^#?judge-/, '');
  return Object.hasOwn(data.judge, id) ? id : '';
}
function judgeInline(text) {
  return esc(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}
function judgeStarter(id, task) {
  const intro = '#include <stdio.h>\n#include <stdlib.h>\n\n';
  if (!task.driver) return intro + 'int main(void) {\n    // 在这里读入数据并打印结果\n\n    return 0;\n}\n';
  const structs = {
    9.3: 'struct student {\n    int id;\n    int score;\n};',
    9.4: 'struct student {\n    int id;\n    int score;\n};',
    12.4: 'struct item {\n    int value;\n    struct item *next;\n};',
  };
  const definition = id.startsWith('11.')
    ? 'struct node {\n    int id;\n    struct node *next;\n};'
    : structs[id];
  const signature =
    task.contract.length > 33
      ? task.contract.replace('(', '(\n    ').replaceAll(', ', ',\n    ').replace(')', '\n)')
      : task.contract;
  return intro + (definition ? definition + '\n\n' : '') + signature + ' {\n    // 在这里实现函数\n\n}\n';
}
function judgeSource(task, source) {
  if (!task.driver) return source;
  return `#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#define main practice_unused_main
#line 1 "main.c"
${source}
#undef main
#line 1 "tester.c"
int main(void) {
${task.driver}
    return 0;
}
`;
}

function judgeCatalog() {
  const ids = Object.keys(data.judge);
  const count = ids.reduce((n, id) => n + data.judge[id].cases.length, 0);
  const remaining = ids.filter((id) => !judgeSolved(id));
  const chapterList = [...new Set(ids.map((id) => +id.split('.')[0]))];
  return `${heading('C 语言在线判题', `第 2–12 章 · ${ids.length} 道编程练习 · ${count} 组测试。代码在浏览器内运行，草稿保存在本机。`)}
  <div class="judgeBar">
  <strong>已通过 ${ids.length - remaining.length} / ${ids.length} 题</strong>
  <progress max="${ids.length}" value="${ids.length - remaining.length}" aria-label="已通过题数"></progress>
  <a class="btn primary" href="#judge-${remaining[0] || ids[0]}">${remaining.length ? '下一道未通过题' : '从头复习'} ${icon('next', 16)}</a>
  </div>
  <div class="judgeGrid">${chapterList
    .map((n) => {
      const group = ids.filter((id) => id.startsWith(n + '.'));
      const chapter = chapters[n - 1][1];
      return `<section class="judgeCard"><h2><span>第 ${n} 章</span> ${esc(chapter)}</h2>${group
        .map((id) => {
          const task = data.judge[id];
          return `<a class="judgeLink" href="#judge-${id}"><span>${id}</span><strong>${esc(task.name)}</strong>
      ${judgeSolved(id) ? `<b>${icon('check', 14)} 已通过</b>` : `<small>${task.driver ? '函数' : '程序'} · ${task.cases.length} 组</small>`}${icon('next', 15)}</a>`;
        })
        .join('')}</section>`;
    })
    .join('')}</div>
  <p class="judgeLinks"><a href="#play">在线编程</a> · <a href="#check">在电脑上检查练习</a> · <a href="#errors">C 报错速查</a></p>`;
}

function judgeSample(label, text, visible = false) {
  const value = visible ? text.replaceAll(' ', '·').replaceAll('\t', '⇥').replaceAll('\n', '↵\n') : text;
  return `<div><small>${label}</small><pre>${esc(value || '（空）')}</pre></div>`;
}
function judgeView(hash) {
  const id = judgeTaskId(hash);
  if (!id) return judgeCatalog();
  const task = data.judge[id];
  const chapter = +id.split('.')[0];
  const examples = task.cases.filter(
    (c) =>
      c.status === 0 && c.data.trim() && c.expected.trim() && c.data.length < 80 && c.expected.length < 80,
  );
  const example = examples[Math.floor(examples.length / 2)] || task.cases[0];
  const inputLabel = task.driver ? '测试参数' : '标准输入';
  const outputLabel = task.driver ? '测试程序输出' : '标准输出';
  return `<section class="judgePractice">
  <div role="navigation" class="judgeLinks" aria-label="练习导航"><a href="#judge">← 全部 C 练习</a> · <a href="#chapter${chapter}">第 ${chapter} 章讲义</a> · <a href="#play">自由编程</a></div>
  <div class="judgeTitle"><h1>${id}　${esc(task.name)}</h1><span id="judgeBadge">${judgeSolved(id) ? '已通过' : task.driver ? '函数题' : '整程序题'}</span></div>
  <div class="judgeLayout">
  <article class="judgeCard">
  <h2>题目要求</h2>
  <p>${judgeInline(task.text)}</p>
  <h2>${task.driver ? '函数签名' : '输入与输出'}</h2>
  <p>${task.driver ? `<code>${esc(task.contract)}</code>` : judgeInline(task.contract)}</p>
  ${task.io ? `<p>${judgeInline(task.io)}</p>` : ''}
  <p class="judgeMinor">${task.driver ? '系统会替换 main 并调用你的函数。' + (id === '6.4' ? '按要求打印星号和换行。' : '函数本身不要打印。') : '不打印提示语。同行各项用一个半角空格分隔，每行末尾换行。正常退出码为 0。'}</p>
  <div class="judgeSamples">${judgeSample(inputLabel, example.data)}${judgeSample(outputLabel, example.expected)}</div>
  <details><summary>查看解题提示</summary><p>${judgeInline(task.hint)}</p></details>
  </article>
  <div class="judgeWork">
  <div class="sourcePanel">
  <div class="sourceHead"><span>${icon('terminal', 18)} main.c</span><button id="judgeReset">重置</button><button id="judgeExport" aria-label="下载源文件" title="下载源文件">${icon('download', 17)}</button></div>
  <div id="codeEditor"><textarea id="plainEditor" aria-label="C 代码编辑器" spellcheck="false" autocapitalize="off"></textarea></div>
  <div class="sourceFoot"><span id="judgeDraft">草稿保存在本机</span><span>Clang · C11</span></div></div>
  <div class="judgeBar">
  <span role="status" id="judgeState">首次运行需联网加载约 ${sizeText('c')}</span>
  <button class="btn primary" id="judgeSubmit" aria-keyshortcuts="Control+Enter Meta+Enter">${playIcon()}判题 · ${task.cases.length} 组</button>
  <button class="btn" id="judgeStop" hidden>停止判题</button>
  </div>
  <div id="judgeResult" hidden></div>
  <p class="judgeMinor">按 Ctrl / ⌘ + Enter 判题。一次编译，遇到首个失败用例即停止。运行限时 8 秒，输出上限约 6.5 万字符。判题只核对输出与退出码，请自行检查写法、内存和手推部分。重要代码请下载备份。</p>
  </div></div></section>`;
}

function judgeFailure(task, result) {
  const test = task.cases[result.passed];
  return `<h2>第 ${result.passed + 1} 组未通过</h2>
  ${judgeSample(task.driver ? '测试参数' : '标准输入', test.data, true)}
  <div class="judgeSamples">
  ${judgeSample('期望输出 · 退出码 ' + test.status, test.expected, true)}
  ${judgeSample('实际输出 · 退出码 ' + result.status, result.stdout, true)}
  </div>
  <p class="judgeMinor">· 表示空格，↵ 表示换行，⇥ 表示制表符。</p>
  ${result.stderr ? judgeSample('运行错误', result.stderr) : ''}
  <p>${judgeInline(task.hint)}</p>`;
}

function unmountJudge() {
  judgeSession?.dispose();
  judgeSession = null;
}
function mountJudge(hash) {
  unmountJudge();
  const id = judgeTaskId(hash);
  if (!id) return;
  const task = data.judge[id],
    key = 'unsw-cs-ai.judge.v1.' + id;
  const node = $('codeEditor'),
    plain = $('plainEditor'),
    status = $('judgeState'),
    panel = $('judgeResult');
  const original = judgeStarter(id, task);
  const value = () => (editor ? editor.getValue() : plain.value);
  let editor,
    stop,
    previous,
    destroyed = false;
  const note = $('judgeDraft');
  let draft = judgeDrafts.get(id);
  try {
    draft ??= localStorage.getItem(key);
  } catch {
    note.textContent = '仅本次保留 · 请下载';
  }
  plain.value = draft ?? original;
  if (draft != null && draft !== original) note.textContent = '已恢复本机草稿';
  function changed() {
    if (destroyed) return;
    const code = value();
    judgeDrafts.set(id, code);
    try {
      if (code === original) localStorage.removeItem(key);
      else localStorage.setItem(key, code);
      note.textContent = '已保存在本机';
    } catch {
      note.textContent = '仅本次保留 · 请下载';
    }
    if (!stop && previous && code !== previous) {
      status.textContent = '代码已修改，请重新判题';
      panel.hidden = true;
    }
  }
  function submit() {
    if (stop || destroyed) return;
    const code = value();
    if (!code.trim() || code === original) return notify('先在编辑器里写下你的解法。');
    if (code.length > 120000) return notify('代码超过 12 万字符，请精简。');
    $('judgeSubmit').hidden = true;
    $('judgeStop').hidden = false;
    panel.hidden = true;
    panel.replaceChildren();
    let diagnostics = '',
      currentCase = 0;
    function finish(type, result) {
      if (destroyed) return;
      stop = null;
      previous = code;
      $('judgeSubmit').hidden = false;
      $('judgeStop').hidden = true;
      let html = '',
        passed = false;
      if (type === 'stop') {
        status.textContent = '已停止判题';
        return;
      }
      if (type === 'exit' && result === null) {
        status.textContent = '编译失败';
        html = `<p>${esc(diagnosticFor('c', diagnostics, null))} <a href="#errors">C 报错速查</a></p>`;
      } else if (type === 'exit' && Number.isInteger(result?.passed)) {
        passed = result.passed === task.cases.length;
        status.textContent = `已通过 ${result.passed} / ${task.cases.length} 组`;
        if (passed) {
          $('judgeBadge').textContent = '已通过';
          const ids = Object.keys(data.judge);
          const next = ids[ids.indexOf(id) + 1];
          html = `<h2>${icon('check', 18)} 全部测试通过</h2><p>再想一组边界输入，解释程序为什么能处理它。</p>${next ? `<a href="#judge-${next}">下一题 · ${esc(data.judge[next].name)} ${icon('next', 15)}</a>` : '<a href="#judge">返回全部练习</a>'}`;
        } else html = judgeFailure(task, result);
      } else {
        status.textContent = type === 'timeout' ? '已超时' : type === 'limit' ? '输出过长' : '运行中断';
        html = `<p>${esc(type === 'limit' ? '请检查打印语句与循环条件。' : result || '请刷新学习站后重试。')}</p>`;
      }
      if (currentCase && type === 'timeout') {
        const test = task.cases[currentCase - 1];
        html += judgeSample(
          '第 ' + currentCase + ' 组' + (task.driver ? '测试参数' : '标准输入'),
          test.data,
          true,
        );
        html += `<p>${judgeInline(task.hint)}</p>`;
      }
      if (/function signature mismatch: (read|write)\b/.test(diagnostics) && result)
        html += '<p>' + esc(diagnosticFor('c', diagnostics, result)) + '</p>';
      if (diagnostics) html += judgeSample('编译信息', diagnostics);
      panel.className = 'judgeCard ' + (passed ? 'judgePass' : 'judgeFail');
      panel.innerHTML = html;
      panel.hidden = false;
      if (value() !== code) status.textContent = '此结果对应编辑前的代码，请重试';
      if (innerWidth < 760) panel.scrollIntoView({ block: 'nearest' });
      if (type === 'exit' || (currentCase && type === 'timeout')) recordJudge(id, passed);
    }
    stop = executeStudyCode(
      'c',
      { code: judgeSource(task, code), cases: task.cases },
      (text) => {
        status.textContent = text;
        const index = text.match(/^测试 (\d+) \//);
        if (index) currentCase = Number(index[1]);
      },
      (type, text) => {
        if (type === 'stderr') diagnostics += text;
      },
      finish,
    );
  }
  $('judgeSubmit').onclick = submit;
  $('judgeStop').onclick = () => stop?.();
  $('judgeReset').onclick = () => {
    if (value() !== original && !confirm('恢复题目模板并清除此题的代码草稿？')) return;
    stop?.();
    if (editor) editor.setValue(original);
    else plain.value = original;
    changed();
    previous = null;
    panel.hidden = true;
    status.textContent = '已恢复模板';
  };
  $('judgeExport').onclick = () => downloadBlob(value(), id + '.c');
  plain.oninput = changed;
  plain.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };
  loadEditor()
    .then(() => {
      if (destroyed || document.activeElement === plain) return;
      node.replaceChildren();
      editor = window.createStudyEditor(node, {
        language: 'c',
        code: plain.value,
        onChange: changed,
        onRun: submit,
      });
    })
    .catch(() => {
      if (!destroyed) node.replaceChildren(plain);
    });
  judgeSession = {
    dispose() {
      destroyed = true;
      stop?.();
      editor?.destroy();
    },
  };
}
