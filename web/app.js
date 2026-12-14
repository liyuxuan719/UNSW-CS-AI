'use strict';
const $ = (id) => document.getElementById(id);
const data = edition.loadData(JSON.parse($('content').textContent));
const { book, chapters, quiz, placement, errors } = data;
const checker = Object.keys(book).find((id) => book[id].startsWith('<h1>practice/check_c.py</h1>'));
const repo = 'https://github.com/liyuxuan719/UNSW-CS-AI';
const key = 'unsw-cs-ai.study.v1';
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  );
const pad = (n) => String(n).padStart(2, '0');
const points = {
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z',
  book: 'M12 6C9 4 6 4 2 4v15q6-1 10 2 4-3 10-2V4q-6 0-10 2Zm0 0v15',
  edit: 'M14 5l5 5M4 15 16 3q2-2 4 0t0 4L8 19l-6 2Zm8 6h10',
  graph: 'M3 20V4m0 16h18M8 16v-5m5 5V5m5 11V8',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  calendar:
    'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M7 3v4m10-4v4M7 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  map: 'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2Zm7-2v15m6-12v15',
  lab: 'M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  bug: 'M7 7h10v8a5 5 0 0 1-10 0ZM9 7Q8 1 5 3m10 4q1-6 4-4M3 6l4 4m10 0 4-4M3 13h4m10 0h4M3 20l4-4m10 0 4 4m-9-9v9',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  terminal: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M6 9l3 3-3 3m6 0h5',
  math: 'M5 18 18 5M4 7h6M7 4v6m7 5h6m-6 4h6',
  nodes: 'M10 3h4v4h-4zM3 16h5v5H3zm13 0h5v5h-5zM12 7v5m-7 4v-4h14v4',
  stack: 'm2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  ai: 'M8 2q0 7-6 8 6 0 6 8 1-8 7-8-6-1-7-8ZM18 12q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5Zm0-10v5m-2-2.5h4',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  test: 'M7 4H5q-2 0-2 2v13q0 2 2 2h14q2 0 2-2V6q0-2-2-2h-2M8 3h8v4H8zm0 11 3 3 5-6',
  heart: 'M12 21 3 12q-5-12 6-9l3 3 3-3q11-3 6 9Z',
  git: 'M9 21v-4c-5 2-5-3-7-3m13 7v-4q0-2-1-2c5-1 7-3 7-7q0-2-2-4l-.3-2-4 1.2a12 12 0 0 0-5.4 0L5.3 2 5 4Q3 6 3 8q0 6 7 7-1 0-1 2',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  next: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  check: 'm4 12 5 5L20 6',
  close: 'M6 6l12 12M6 18 18 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  moon: 'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  external: 'M6 18 18 6M7 6h11v11',
  file: 'M5 3h9l5 5v13H5Zm9 0v6h5M9 13h6M9 17h4',
  flag: 'M5 21V3q3-2 7 0t8 0v11q-4 2-8 0t-7 0',
};
const icon = (name, w = 20) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${points[name]}"/></svg>`;
const groups = [
  [1, 12, '计算机与 C 语言', '终端、指针、内存与链表', 'terminal'],
  [13, 20, '大学数学', '微积分、线性代数与级数', 'math'],
  [21, 25, '离散数学', '逻辑、证明、计数与图论', 'nodes'],
  [26, 30, '系统、算法与软件工程', '从二进制到团队协作', 'stack'],
  [31, 36, 'Python 与人工智能', '数据、神经网络与项目实践', 'ai'],
];
const nav = {
  start: ['学习首页', 'home'],
  today: ['今日任务', 'clock'],
  catalog: ['全部章节', 'book'],
  progress: ['我的进度', 'graph'],
  notes: ['笔记与收藏', 'heart'],
  bank: ['分级题库', 'list'],
  review: ['错题复习', 'flag'],
  judge: ['C 自动判题', 'test'],
  play: ['在线编程', 'terminal'],
  practice: ['练习中心', 'edit'],
  motion: ['算法动画', 'nodes'],
  plan: ['学习计划', 'calendar'],
  placement: ['入门测试', 'test'],
  errors: ['C 报错速查', 'bug'],
  labs: ['交互实验', 'lab'],
  courses: ['选课地图', 'map'],
  glossary: ['中英术语', 'list'],
  downloads: ['资料下载', 'download'],
  install: ['安装与离线', 'download'],
};
const extraTitles = {
  mathLab: '数学实验',
  queueLab: 'AI 排队预测实验',
  resources: '自学资源',
  syllabus: '学习目录',
  quiz: '数学自测卷',
  exam: '综合模拟考',
  check: 'C 练习自动检查',
  report: '测试报告',
  drill: '答题练习',
};
function title(id) {
  if (/^chapter\d+$/.test(id))
    return '第 ' + Number(id.slice(7)) + ' 章 · ' + chapters[Number(id.slice(7)) - 1][1];
  if (/^file\d+$/.test(id)) return book[id].match(/<h1>(.*?)<\/h1>/)[1];
  if (id.startsWith('task')) return '第 ' + Number(id.slice(4)) + ' 章自测';
  return nav[id]?.[0] || extraTitles[id] || '学习首页';
}
let state = { done: [], answers: {}, ticks: {}, places: [], seconds: 0, last: 0, anchor: '', theme: '' };
let canStore = true,
  protectedCopy = '';
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      const loaded = JSON.parse(raw);
      const records = study.load(loaded.study, loaded.answers || {});
      if (!Array.isArray(loaded.done) || !Array.isArray(loaded.places)) throw Error('format');
      Object.assign(state, loaded, { study: records });
    } catch {
      // Do not let a timer or automatic plan generation overwrite unreadable data.
      protectedCopy = raw;
      canStore = false;
    }
  }
} catch {
  canStore = false;
}
state.study ??= study.zero();
function save() {
  if (protectedCopy) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    canStore = true;
  } catch {
    canStore = false;
  }
}
const done = (n) => state.done.includes(n);
const correct = (n) => state.answers[n] === quiz[n - 1].answer;
const wrong = () =>
  Object.keys(state.answers)
    .map(Number)
    .filter((n) => !correct(n));
const solved = () => quiz.filter((q) => correct(q.ch)).length;
const ticks = () => Object.keys(state.ticks).filter((s) => s.startsWith('plan-')).length;
const percent = () => Math.round((state.done.length * 100) / 36);
const completed = (n) => (done(n) ? `<span class="passed">${icon('check', 15)}已学完</span>` : '');
function notify(msg) {
  $('toast').textContent = msg;
  clearTimeout(notify.delay);
  notify.delay = setTimeout(() => ($('toast').textContent = ''), 3000);
}
function applyTheme() {
  const dark = state.theme ? state.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('theme').innerHTML = icon(dark ? 'sun' : 'moon', 21);
  $('theme').setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
}
function sidebar(id) {
  const current =
    id === 'drill'
      ? 'bank'
      : id.startsWith('chapter') || id === 'syllabus'
        ? 'catalog'
        : id.startsWith('task') || ['quiz', 'exam', 'check'].includes(id)
          ? 'practice'
          : id.endsWith('Lab')
            ? 'labs'
            : id === 'report'
              ? 'placement'
              : id;
  $('side').innerHTML =
    `<a href="#start" class="brand"><svg viewBox="0 0 44 44" width="41" height="41" aria-hidden="true"><rect x="1" y="1" rx="12" width="42" height="42" fill="#126853"/><path d="M7 13q7-1 14 3v19q-7-5-14-4zM37 13q-7-1-14 3v19q7-5 14-4z" fill="#fff"/><path d="m28 6 1.5 4L34 11l-4.5 1.4-1.5 4L26.5 12l-4-1 4-1Z" fill="#ffd76c"/><path d="m15 18-4 3 4 4m14-7 4 3-4 4" fill="none" stroke="#126853" stroke-width="2"/></svg><span>UNSW CS <b>·</b> AI<small>中文预习手册 · V2.0</small></span></a>
 <nav>${Object.entries(nav)
   .map(
     ([slug, [name, sym]]) =>
       (slug === 'bank'
         ? '<small>练习与实战</small>'
         : slug === 'plan'
           ? '<small>学习工具</small>'
           : slug === 'courses'
             ? '<small>参考资料</small>'
             : '') +
       `<a href="#${slug}" ${current === slug ? 'aria-current="page"' : ''}>${icon(sym)}${name}${slug === 'catalog' ? '<em>36</em>' : slug === 'bank' ? '<em>300</em>' : slug === 'review' && study.due().length ? '<em>' + study.due().length + '</em>' : ''}</a>`,
   )
   .join('')}</nav>
 <a class="repo" target="_blank" rel="noopener" href="${repo}">${icon('git')}GitHub 仓库${icon('external', 16)}</a>`;
  $('crumb').innerHTML = icon('next', 14) + esc(title(id));
  $('theme').onclick = () => {
    state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    save();
    applyTheme();
  };
  applyTheme();
}
function heading(a, b = '') {
  return `<div class="heading"><h1>${esc(a)}</h1>${b ? `<p>${esc(b)}</p>` : ''}</div>`;
}
function groupRows(g, i, open = false) {
  const [a, b, name, desc, sym] = g;
  return `<details class="group color${i}" ${open ? 'open' : ''}><summary>
  <span class="tile">${icon(sym, 23)}</span><span class="rowLabel"><b>${name}</b><small>${desc}</small></span>
  <span class="range">第 ${a}–${b} 章</span>${icon('down', 18)}</summary>
  <div class="chapterList">${chapters
    .slice(a - 1, b)
    .map(
      ([num, label, description]) => `<a href="#chapter${+num}">
   <span class="num">${num}</span><span class="rowLabel">${esc(label)}<small>${esc(description)}</small></span>${completed(+num)}${icon('next', 15)}</a>`,
    )
    .join('')}</div></details>`;
}
const row = (slug, label, symbol, sub = '') =>
  `<a href="#${slug}" class="line">${icon(symbol)}<span class="rowLabel">${label}${sub ? `<small>${sub}</small>` : ''}</span>${icon('next', 16)}</a>`;
const section = (name, link = '', label = '') =>
  `<div class="sect"><h2>${name}</h2>${link ? `<a href="#${link}">${label}${icon('next', 14)}</a>` : ''}</div>`;
function ring() {
  return `<div class="ringBox"><div class="ring" style="--fill:${percent()}%"><strong>${percent()}%</strong></div>
 <div><b>${state.done.length} <span>/ 36 章</span></b><small>已学完的章节</small></div></div>`;
}
function home() {
  let n = state.last;
  if (!n || done(n)) {
    const after = chapters.find(([num]) => +num > state.last && !done(+num));
    n = after ? +after[0] : chapters.findIndex(([num]) => !done(+num)) + 1;
  }
  const link = n ? (n === state.last && state.anchor ? state.anchor : 'chapter' + n) : 'progress';
  return `<section class="hero"><div class="intro"><div class="tag"><i></i>UNSW SYDNEY <span>/</span> 3778 · COMPI1</div>
 <h1>计算机科学与人工智能</h1><p>${state.last && n ? (state.last === n ? '上次学到 · ' : '接下来 · ') + esc(title('chapter' + n)) : '从第一行 C 代码，到你的第一个 AI 项目。'}</p>
 <div class="actions"><a class="btn primary" href="#${esc(link)}">${n ? (state.last ? '继续学习' : '开始学习') : '查看学习进度'}${icon('arrow', 18)}</a>
 <a class="subtle" href="#placement">${icon('test', 17)}入门测试</a></div></div>
 <div class="art" aria-hidden="true">${$('illustration').innerHTML}</div></section>
 <div class="columns"><section>${section('今日任务', 'today', '调整安排')}${study.taskList(true)}
 ${section('学习路线', 'catalog', '全部章节')}
 <div class="box">${groups.map((g, i) => groupRows(g, i)).join('')}</div></section>
 <section>${section('我的进度', 'progress', '查看详情')}<div class="box stat">${ring()}
 <div class="divide"><span>答对自测 <b>${solved()} / 36</b></span><span>完成计划 <b>${ticks()} / 140</b></span></div></div>
 ${section('练习与实战')}<div class="box quick">${row('bank', '分级题库', 'test', '已练 ' + study.countDone() + ' / 300 道') + row('judge', 'C 自动判题', 'terminal', '已通过 ' + study.passed() + ' / 41 道') + row('review', '错题复习', 'clock', '今天到期 ' + study.due().length + ' 道') + row('motion', '编程与算法动画', 'nodes')}</div>
 ${section('常用入口')}<div class="box quick">${row('play', '在线编程 · C 和 Python', 'terminal') + row('notes', '笔记与收藏', 'heart') + row('install', '安装到手机与离线学习', 'download') + row('plan', '20 周学习计划', 'calendar')}</div></section></div>`;
}
function pageView(id) {
  const n = id.startsWith('chapter') ? Number(id.slice(7)) : 0;
  if (n) {
    state.last = n;
    state.anchor = id;
    save();
  }
  const checkLink = n >= 2 && n <= 12 ? '<a class="btn" href="#check">检查我的 C 程序</a>' : '';
  const demo = data.demos.find((e) => e.chapter === n || e.source === id);
  const launch = demo ? `<a class="openCode" href="#play-${demo.chapter}">${playIcon()} 运行示例</a>` : '';
  const motion = { 9: 'pointers', 11: 'list', 27: 'sort', 29: 'search' }[n];
  const exercise = Object.keys(data.judge).find((k) => k.startsWith(n + '.'));
  const tools = n
    ? `<div class="chapterActions"><a href="#catalog">${icon('book', 16)}章节目录</a>
 <a href="#task${n}">${icon('edit', 16)}随堂自测</a>
 ${launch}<button data-complete="${n}" aria-pressed="${done(n)}">${icon('check', 17)}${done(n) ? '已学完' : '标记学完'}</button></div>
  <div class="v2-links"><a href="#bank-${n}">本章分级题</a>${exercise ? `<a href="#judge-${exercise}">在线判题</a>` : ''}${motion ? `<a href="#motion-${motion}">分步动画</a>` : ''}</div>${study.notepad(id)}`
    : '';
  const download = id.startsWith('file')
    ? `<div class="sourceButtons">${launch}<button class="btn" data-source="${id}">${icon('download', 16)}下载源文件</button></div>`
    : id === 'check'
      ? `<button class="btn primary" data-source="${checker}">下载 check_c.py</button>`
      : '';
  const extra =
    id === 'plan'
      ? `<p class="note" id="planStatus">已完成 ${ticks()} / 140 项。勾选后自动保存在本机。</p>`
      : '';
  return `<article class="reader box">${tools}${download}${extra}<div class="prose">${book[id]}</div>
 ${
   n
     ? `<div class="actions end"><a href="#task${n}" class="btn primary">做本章自测 ${icon('arrow', 16)}</a>${checkLink}
 <button class="btn" data-complete="${n}" aria-pressed="${done(n)}">${done(n) ? '已学完 · 撤销' : '标记学完'}</button></div>`
     : ''
 }</article>`;
}
function initBook(id) {
  const prose = document.querySelector('.prose');
  const levels = [...prose.querySelectorAll('h2')];
  if (levels.length) {
    prose
      .querySelector('h1')
      .insertAdjacentHTML(
        'afterend',
        `<details class="contents"><summary>本页目录 · ${levels.length} 节</summary>${levels.map((h) => `<a href="#${h.id}">${esc(h.textContent)}</a>`).join('')}</details>`,
      );
  }
  prose.querySelectorAll('input[type=checkbox]').forEach((cb, i) => {
    const item = id + '-' + i;
    cb.checked = !!state.ticks[item];
    cb.disabled = false;
    cb.onchange = () => {
      if (cb.checked) {
        state.ticks[item] = 1;
        study.bump('checks');
      } else delete state.ticks[item];
      save();
      if ($('planStatus'))
        $('planStatus').textContent =
          `已完成 ${ticks()} / 140 项。${canStore ? '勾选后自动保存在本机。' : '刷新后进度会丢失。'}`;
    };
  });
  prose.querySelectorAll('pre').forEach((pre) => {
    const copy = document.createElement('button');
    copy.className = 'copy';
    copy.textContent = '复制';
    const bar = document.createElement('div');
    bar.className = 'codebar';
    bar.textContent = pre.querySelector('code')?.className.replace('language-', '').toUpperCase() || 'TEXT';
    const item = data.demos.find((e) => e.chapter === +id.slice(7));
    if (item && pre.textContent.trim() === demoSource(item).trim()) {
      const run = document.createElement('a');
      run.href = '#play-' + item.chapter;
      run.className = 'inlinePlay';
      run.innerHTML = playIcon() + ' 运行示例';
      bar.append(run);
    }
    bar.append(copy);
    pre.before(bar);
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        copy.textContent = '已复制';
        setTimeout(() => (copy.textContent = '复制'), 1500);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        notify('已选中内容，请手动复制');
      }
    };
  });
}
function practice() {
  return (
    heading('练习中心', '学完一章先做一道随堂自测。答错的题会保留记录，按间隔安排复习。') +
    `<div class="box quick">${row('bank', '300 道分级题', 'list', '基础、进阶和挑战') + row('judge', 'C 自动判题', 'terminal', '在线提交 41 道章末题') + row('play', '在线编程', 'terminal', '直接运行和修改 C、Python 教材程序') + row('check', '检查我的 C 程序', 'terminal', '41 道章末题 · 263 个用例 · 在电脑上运行')}
 ${row('review', '错题复习', 'edit', study.due().length + ' 道到期') + row('quiz', '数学自测卷', 'math', '第 9–12 周') + row('exam', '综合模拟考', 'test', '第 20 周 · 编程、数学和英文报告')}</div>
 ${section('随堂自测', 'placement', '入门测试')}<div class="box">${quiz.map(({ ch: n }) => `<a class="line" href="#task${n}"><span class="num">${pad(n)}</span><span class="rowLabel">${chapters[n - 1][1]}</span><small class="${correct(n) ? 'passed' : ''}">${correct(n) ? '已答对' : n in state.answers ? '待复习' : '未作答'}</small>${icon('next', 16)}</a>`).join('')}</div>`
  );
}
let retry = 0,
  step = 0;
const streams = ['C 语言与工具', '数学基础', '算法与 AI'];
function question(n, diagnose = false) {
  const q = diagnose ? placement[step] : quiz[n - 1];
  const selected = diagnose ? state.places[step] : retry === n ? undefined : state.answers[n];
  const answered = selected !== undefined;
  const ok = selected === q.answer;
  const top = diagnose
    ? `<div class="sect"><h2>${streams[Math.floor(step / 4)]}</h2><span>${step + 1} / 12</span></div>
 <progress value="${step + 1}" max="12" aria-label="测试进度"></progress>`
    : `<div class="sect"><a href="#practice">← 练习中心</a><a href="#chapter${n}">复习本章讲义 ${icon('next', 14)}</a></div>`;
  const why = answered
    ? `<div class="feedback ${ok ? 'right' : ''}" role="status"><b>${ok ? '回答正确' : diagnose ? '这部分需要复习' : '再想一想'} · 正确选项 ${String.fromCharCode(65 + q.answer)}</b><p>${esc(q.why)}</p></div>`
    : '';
  let bottom = '';
  if (diagnose) {
    if (step > 0) bottom += '<button class="btn" data-prev>上一题</button>';
    if (!answered) bottom += '<button class="btn" data-answer="-1">暂时不会</button>';
    else
      bottom += `<button class="btn primary" data-next>${step === 11 ? '查看报告' : '下一题'}${icon('arrow', 16)}</button>`;
  } else if (answered) {
    bottom = `<button class="btn" data-retry="${n}">再做一次</button>
   <a class="btn primary" href="${n === 36 ? '#progress' : '#task' + (n + 1)}">${n === 36 ? '查看进度' : '下一题'}${icon('arrow', 16)}</a>`;
  }
  return `<div class="narrow">${top}<section class="box question">
 <div class="eyebrow">${diagnose ? '入门测试 · 单选' : '第 ' + n + ' 章 · ' + esc(chapters[n - 1][1])}</div><h1>${esc(q.q)}</h1>
 ${q.options.map((v, i) => `<button class="option ${answered ? (q.answer === i ? 'yes' : selected === i ? 'no' : '') : ''}" data-answer="${i}" ${answered ? 'disabled' : ''}><b>${String.fromCharCode(65 + i)}</b><span>${esc(v)}</span>${selected === i ? icon(ok ? 'check' : 'close') : ''}</button>`).join('')}
 ${answered ? why : diagnose ? '' : q.hints.map((hint, i) => `<details class="hint"><summary>提示 ${i + 1} · ${i ? '检查易错点' : '先想一想'}</summary><p>${esc(hint)}</p></details>`).join('')}
 <div class="actions">${bottom}</div></section>${diagnose ? '' : study.notepad('q' + n)}</div>`;
}
function report() {
  return (
    heading('入门测试报告', '各方向独立推荐，从第一道没掌握的题回到相应讲义。12 道题只用于预习定位。') +
    `<div class="box quick">${streams
      .map((name, k) => {
        const base = k * 4,
          missed = placement.slice(base, base + 4).filter((q, i) => q.answer !== state.places[base + i]);
        const n = missed.length ? missed[0].ch : [12, 25, 36][k];
        return row(
          'chapter' + n,
          name + ' · ' + (4 - missed.length) + ' / 4',
          ['terminal', 'math', 'ai'][k],
          (missed.length ? '建议从这里开始　' : '试试综合练习　') + esc(title('chapter' + n)),
        );
      })
      .join('')}</div>${section('逐题复盘')}<div class="box mistakes">${placement
      .map(
        (q, i) => `<details class="hint">
 <summary>${i + 1}　${q.answer === state.places[i] ? '✓ 正确' : state.places[i] === -1 ? '暂时不会' : '需复习'}　${esc(q.q.split('\n')[0])}</summary><p>${esc(q.q)}</p>
 <p>你的选择　${esc(q.options[state.places[i]] ?? '暂时不会')}</p><p>正确选项　${esc(q.options[q.answer])}</p>
 <p>${esc(q.why)}</p><a href="#chapter${q.ch}">回看第 ${q.ch} 章 →</a></details>`,
      )
      .join('')}</div>
 <div class="actions"><button class="btn" data-restart>重新测试</button><a class="btn primary" href="#today">查看今日任务</a><a class="btn" href="#plan">20 周计划</a></div>`
  );
}
function progress() {
  const totalMinutes = Math.floor(state.seconds / 60);
  return (
    heading(
      '我的进度',
      '进度只保存在当前浏览器内，清除网站数据后会丢失。可导出一份进度文件，在其他设备上恢复。',
    ) +
    `<div class="box metrics">${ring()}<div><b>${solved()} / 36</b><small>答对自测</small></div><div><b>${ticks()} / 140</b><small>已勾选计划</small></div>
 <div><b>${Math.floor(totalMinutes / 60)} 时 ${totalMinutes % 60} 分</b><small>在学习页的活跃时间</small></div></div>
 ${study.insights()}${section('上次答错的随堂题', 'review', '全部错题')}<div class="box quick">${
   wrong()
     .map((n) => row('task' + n, esc(title('chapter' + n)), 'edit'))
     .join('') || '<p class="empty">目前没有待复习的随堂自测题。</p>'
 }</div>
 ${section('章节记录', 'catalog', '全部章节')}<div class="box quick">${groups.map(([a, b, name, , symbol]) => row('chapter' + (chapters.slice(a - 1, b).find(([num]) => !done(+num))?.[0] * 1 || a), name, symbol, state.done.filter((n) => a <= n && n <= b).length + ' / ' + (b - a + 1) + ' 章')).join('')}</div>
 <div class="actions"><button class="btn" data-export>导出进度</button><button data-import class="btn">导入进度</button><input id="importer" type="file" hidden accept=".json">
 <button class="btn" data-reset>清空进度</button></div><p class="muted">仅统计讲义、练习与实验页面在前台活跃的时间。导出的文件包含笔记、收藏、作答记录、任务与进度，请自行保管。编辑器草稿需另行下载。</p>`
  );
}
function restore(input) {
  const inRange = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const valid = (obj, test) =>
    obj && typeof obj === 'object' && !Array.isArray(obj) && Object.entries(obj).every(test);
  if (
    !input ||
    input.format !== key ||
    !Array.isArray(input.done) ||
    !input.done.every((v) => inRange(v, 1, 36)) ||
    !inRange(input.last, 0, 36) ||
    !valid(input.answers, ([k, v]) => String(+k) === k && inRange(+k, 1, 36) && inRange(v, 0, 2)) ||
    !valid(
      input.ticks,
      ([k, v]) => /^[a-zA-Z0-9]+-\d+$/.test(k) && Object.hasOwn(book, k.split('-')[0]) && v === 1,
    ) ||
    !Array.isArray(input.places) ||
    input.places.length > 12 ||
    !input.places.every((v) => inRange(v, -1, 2)) ||
    !inRange(input.seconds, 0, 1e9)
  )
    throw Error('format');
  const extra = study.load(input.study, input.answers);
  if (!confirm('用所选文件覆盖本机的学习进度、笔记与收藏？')) return;
  protectedCopy = '';
  state = {
    study: extra,
    answers: input.answers,
    done: [...new Set(input.done)],
    places: input.places,
    ticks: input.ticks,
    last: input.last,
    theme: state.theme,
    seconds: input.seconds,
    anchor: '',
  };
  if (
    typeof input.anchor === 'string' &&
    input.anchor.startsWith('chapter' + state.last + '-') &&
    book['chapter' + state.last]?.includes('id="' + input.anchor + '"')
  )
    state.anchor = input.anchor;
  step = Math.min(11, state.places.length);
  save();
  render();
  notify(canStore ? '已导入进度' : '仅本次导入成功，浏览器无法保存，请保留备份。');
}
function errorPage() {
  return (
    heading(
      'C 报错速查',
      '不同编译器的提示可能略有不同。程序能运行但结果不对时，也可以查找「除法」或「输出」。',
    ) +
    `<input id="filter" class="field" type="search" aria-label="筛选报错" placeholder="输入错误信息中的关键词，如 undefined reference">
 <div class="box quick" id="bugList">${errors
   .map(
     (
       err,
       i,
     ) => `<details class="hint" id="err${i}"><summary>${esc(err.title)}<small>${esc(err.msg)}</small></summary>
 <p>${esc(err.cause)}</p><ol>${err.steps.map((s) => '<li>' + esc(s) + '</li>').join('')}</ol>
 <pre>${esc(err.example)}</pre><a href="#chapter${err.ch}">回到第 ${err.ch} 章 →</a></details>`,
   )
   .join('')}
 <p id="noBugs" hidden>未找到匹配项，试试更短的关键词。</p></div>`
  );
}
const labs = () =>
  heading('交互实验', '先写下预测，再改变条件。动画和实验均可离线运行。') +
  `<div class="box quick">${row('motion', '编程与算法动画', 'nodes', '指针、链表、排序与图搜索') + row('mathLab', '微积分的几何意义', 'math', '第 14、16、17 章 · 旋转、切线与面积') + row('queueLab', '打印机前还要等多久？', 'ai', '第 36 章 · 用模拟数据比较三个模型，再查看测试结果')}</div>`;
function downloads() {
  const htmlDownload =
    location.protocol === 'file:'
      ? '<p class="muted">你正在使用离线版，单个 HTML 文件可直接分享。下方的完整 ZIP 和 GitHub 链接需联网。</p>'
      : '<a href="index.html" download="UNSW-study.html" class="line">' +
        icon('download') +
        '保存完整学习站 HTML</a>';
  return (
    heading(
      '资料下载',
      '保存学习站后，讲义、公式、实验和自测可离线使用。个人答题记录不会包含在下载文件中。',
    ) +
    `<div class="box quick">
 ${row('install', '安装与离线', 'download', '添加到手机主屏幕，按需下载编程环境')}
 <a class="line" href="${location.protocol === 'file:' ? repo + '/raw/refs/heads/main/' : ''}downloads/UNSW-AI-pack.zip" download>${icon('download')}完整资料包 ZIP · 含代码和测试</a>
 ${htmlDownload}${['140 天打卡表 · Excel', '第 8 周 C 自测卷 · PDF', '第 9–12 周数学自测卷 · PDF', '第 20 周综合模拟卷 · PDF'].map((s, i) => row('dl' + i, s, 'file')).join('')}
 <button class="line" data-source="${checker}">${icon('download')}C 练习检查器 · check_c.py</button>
 ${row('resources', '精选自学资源', 'book') + row('syllabus', '课程与章节对照表', 'list')}</div>`
  );
}
const searchBox = $('searchBox');
let corpus;
function makeIndex() {
  const note = document.createElement('template');
  const index = [];
  for (const [id, source] of Object.entries(book)) {
    note.innerHTML = source;
    let target = id,
      extra = '';
    for (const elem of note.content.children) {
      if (/^H[1-4]$/.test(elem.tagName) && elem.id) {
        target = elem.id;
        extra = elem.tagName === 'H1' ? '' : elem.textContent;
      }
      if (!elem.textContent.trim()) continue;
      const text = elem.textContent.replace(/\s+/g, ' ').trim();
      index.push({ target, title: title(id), extra, text });
    }
  }
  for (const [i, err] of errors.entries())
    index.push({
      target: 'errors-err' + i,
      title: err.title,
      extra: 'C 报错速查',
      text: err.msg + ' ' + err.cause,
    });
  index.push({
    target: 'play',
    title: '在线编程',
    extra: 'C 和 Python',
    text: '在线编程 编辑器 编译器 运行代码 Clang Python NumPy',
  });
  for (const demo of data.demos) {
    index.push({
      target: 'play-' + demo.chapter,
      title: '运行示例 · ' + demo.title,
      extra: '第 ' + demo.chapter + ' 章',
      text: demo.path + ' ' + demo.tip,
    });
  }
  for (const [target, [name]] of Object.entries(nav))
    index.push({ target, title: name, extra: '站内工具', text: name });
  data.bank.forEach((q, i) =>
    index.push({
      target: 'drill-b' + (i + 1),
      title: '分级题 ' + (i + 1),
      extra: '第 ' + q.ch + ' 章',
      text: q.q,
    }),
  );
  return index;
}
function search() {
  const keyword = $('search').value.trim().toLowerCase();
  if (!keyword) {
    $('results').innerHTML =
      '<small>快速查找</small>' +
      row('chapter9', '指针', 'terminal') +
      row('chapter16', '导数', 'math') +
      row('courses', '选课地图', 'map') +
      row('check', 'C 练习反馈', 'test');
    return;
  }
  if (!corpus) corpus = makeIndex();
  const matches = new Map();
  for (const item of corpus) {
    const pos = item.text.toLowerCase().indexOf(keyword);
    const score = item.title.toLowerCase().includes(keyword)
      ? 3
      : item.extra.toLowerCase().includes(keyword)
        ? 2
        : pos >= 0
          ? 1
          : 0;
    if (!score || matches.has(item.target)) continue;
    const start = Math.max(0, pos - 22);
    matches.set(item.target, {
      ...item,
      score,
      preview: (start ? '…' : '') + item.text.slice(start, start + 92),
    });
  }
  const found = Array.from(matches.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 45);
  $('results').innerHTML =
    found
      .map((item) =>
        row(
          esc(item.target),
          esc(item.title) + (item.extra ? ' · ' + esc(item.extra) : ''),
          'search',
          esc(item.preview),
        ),
      )
      .join('') || '<p>没有匹配项。试试更短的关键词或课程代码。</p>';
}
function toggleMenu(open) {
  document.body.classList.toggle('menuOpen', open);
  $('shade').hidden = !open;
  $('menu').setAttribute('aria-expanded', open);
  $('side').inert = innerWidth <= 880 && !open;
}
function downloadBlob(content, name) {
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(new Blob([content]));
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
}
function route() {
  try {
    return decodeURIComponent(location.hash.slice(1)) || 'start';
  } catch {
    return 'start';
  }
}
let active = '';
function render() {
  releasePlayground();
  unmountJudge();
  unmountMotion();
  const hash = route();
  let id = hash.split('-')[0],
    content = '';
  if (id === 'main') id = 'start';
  if (id === 'report' && state.places.length !== 12) id = 'placement';
  if (id === 'placement' && state.places.length === 12 && active !== 'placement') id = 'report';
  if (id !== active) retry = 0;
  active = id;
  if (Object.hasOwn(book, id)) content = pageView(id);
  else if (id === 'catalog')
    content =
      heading('全部章节', '展开阶段可查看各章知识点。编程和数学可以并行学。') +
      '<div class="box">' +
      groups.map((g, i) => groupRows(g, i, true)).join('') +
      '</div>';
  else if (id === 'judge') content = judgeView(hash);
  else if (id === 'motion') content = motionView(hash);
  else if (id === 'install') content = installView();
  else if (id === 'today') content = study.todayView();
  else if (id === 'bank') content = study.bankView(hash);
  else if (id === 'drill') {
    const choice = edition.pick;
    edition.pick = undefined;
    content = study.drill(hash, /^[012]$/.test(choice) ? +choice : undefined);
  } else if (id === 'review') content = study.review();
  else if (id === 'notes') content = study.notes();
  else if (id === 'play') content = playView(hash);
  else if (id === 'practice') content = practice();
  else if (/^task([1-9]|[12]\d|3[0-6])$/.test(id)) content = question(+id.slice(4));
  else if (id === 'progress') content = progress();
  else if (id === 'placement') {
    step = Math.min(step, state.places.length, 11);
    content =
      heading(
        '入门测试',
        '12 道题，建议预留 30 分钟。不确定时可选「暂时不会」，完成后会按三个方向推荐起点。',
      ) + question(null, true);
  } else if (id === 'report') content = report();
  else if (id === 'downloads') content = downloads();
  else if (id === 'errors') content = errorPage();
  else if (id === 'labs') content = labs();
  else if (Object.hasOwn(data.labs, id))
    content = `<div class="sect"><a href="#labs">← 交互实验</a><a href="#chapter${id === 'mathLab' ? 14 : 36}">回到讲义 →</a></div><iframe id="lab" title="${title(id)}"></iframe>`;
  else {
    active = id = 'start';
    content = home();
  }
  sidebar(id);
  document.title = title(id) + ' · UNSW CS & AI 中文预习手册';
  $('main').innerHTML =
    (protectedCopy
      ? '<p class="note">原记录格式异常，已暂停写入。请先<button class="btn" data-recover>下载原记录</button>，再去「我的进度」导入备份或重置。</p>'
      : !canStore
        ? '<p class="note">本地存储不可用或空间不足，刷新后进度可能丢失。请在「我的进度」导出。</p>'
        : '') + content;
  if (Object.hasOwn(book, id)) initBook(id);
  if (id === 'play') attachPlayground(hash);
  if (id === 'judge') mountJudge(hash);
  if (id === 'motion') mountMotion(hash);
  if (id === 'install') mountInstall();
  study.mount(id, hash);

  if ($('filter'))
    $('filter').oninput = () => {
      let count = 0;
      document.querySelectorAll('#bugList details').forEach((el) => {
        el.hidden = !el.textContent.toLowerCase().includes($('filter').value.trim().toLowerCase());
        if (!el.hidden) count++;
      });
      $('noBugs').hidden = !!count;
    };
  if ($('lab')) {
    const frame = $('lab');
    frame.onload = () => {
      if (!frame.contentDocument) return;
      const resize = () => {
        frame.style.height = Math.ceil(frame.contentDocument.body.getBoundingClientRect().height + 42) + 'px';
      };
      new ResizeObserver(resize).observe(frame.contentDocument.body);
      resize();
    };
    frame.srcdoc = data.labs[id];
  }
  if ($('importer'))
    $('importer').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        if (f.size > 8000000) throw Error('size');
        restore(JSON.parse(await f.text()));
      } catch {
        notify('无法导入，请选择本站导出的 JSON 进度文件。');
      }
      e.target.value = '';
    };
  $('main').focus({ preventScroll: true });
  const target = hash.startsWith('errors-') ? $(hash.slice(7)) : hash.includes('-') ? $(hash) : null;
  if (target && $('main').contains(target)) {
    if (target.tagName === 'DETAILS') target.open = true;
    target.scrollIntoView();
  } else window.scrollTo(0, 0);
}
function navigate(id) {
  if (route() === id) render();
  else location.hash = id;
}
function listen(e) {
  const a = e.target.closest('a');
  if (a) {
    if (searchBox.open) searchBox.close();
    toggleMenu(false);
    if (a.hash === '#main') {
      e.preventDefault();
      $('main').focus();
      return;
    }
    if (a.getAttribute('href')?.startsWith('#')) {
      const to = decodeURIComponent(a.hash.slice(1));
      if (/^dl[0-3]$/.test(to)) {
        e.preventDefault();
        const [name, value] = data.downloads[+to.slice(2)];
        downloadBlob(
          Uint8Array.from(atob(value), (x) => x.charCodeAt(0)),
          name,
        );
      } else if (route() === to && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        render();
      }
    }
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('close' in d) {
    searchBox.close();
    return;
  }
  if (d.source) {
    const t = document.createElement('template');
    t.innerHTML = book[d.source];
    downloadBlob(
      t.content.querySelector('pre').textContent,
      t.content.querySelector('h1').textContent.split('/').pop(),
    );
  }
  if (d.complete) {
    const n = +d.complete;
    if (!done(n)) {
      study.bump('reads');
      study.mark('read', '', n);
    }
    state.done = done(n) ? state.done.filter((i) => i !== n) : [...state.done, n];
    save();
    document.querySelectorAll('[data-complete]').forEach((btn) => {
      btn.setAttribute('aria-pressed', done(n));
      btn.innerHTML = icon('check', 17) + (done(n) ? '已学完 · 撤销' : '标记学完');
    });
    notify(done(n) ? '已记录完成第 ' + n + ' 章' : '已取消学完标记');
  }
  if ('answer' in d) {
    if (active === 'placement') {
      state.places[step] = +d.answer;
      study.bump('checks');
      if (state.places.length === 12 && !state.study.plan?.items.some((t) => t.done)) state.study.plan = null;
    } else {
      retry = 0;
      study.record('q' + active.slice(4), +d.answer);
    }
    save();
    const y = scrollY;
    render();
    window.scrollTo(0, y);
    document.querySelector('.feedback')?.scrollIntoView({ block: 'nearest' });
  }
  if ('next' in d) {
    if (step < 11) {
      step++;
      render();
    } else navigate('report');
  }
  if ('prev' in d) {
    step--;
    render();
  }
  if ('retry' in d) {
    retry = +d.retry;
    render();
  }
  if ('restart' in d && confirm('重新开始会清除这 12 题的测试记录。继续吗？')) {
    state.places = [];
    step = 0;
    save();
    navigate('placement');
  }
  if ('recover' in d && protectedCopy) downloadBlob(protectedCopy, 'unsw-recovery.json');
  if ('export' in d) downloadBlob(JSON.stringify({ ...state, format: key }), 'unsw-progress.json');
  if ('import' in d) $('importer').click();
  if ('reset' in d && confirm('清空这台设备上的全部进度、错题、笔记、收藏和测试记录？如需保留，请先导出。')) {
    protectedCopy = '';
    state = {
      study: study.zero(),
      done: [],
      answers: {},
      places: [],
      seconds: 0,
      last: 0,
      anchor: '',
      ticks: {},
      theme: state.theme,
    };
    step = 0;
    save();
    render();
  }
}
$('menu').innerHTML = icon('menu');
$('menu').onclick = () => {
  toggleMenu(true);
  $('side').querySelector('a').focus();
};
$('shade').onclick = () => toggleMenu(false);
$('searchOpen').innerHTML = icon('search', 18) + '<span>搜索讲义与工具</span><kbd>Ctrl K</kbd>';
$('searchOpen').onclick = () => {
  searchBox.showModal();
  $('search').value = '';
  search();
  $('search').focus();
};
$('find').onsubmit = (e) => {
  e.preventDefault();
  $('results').querySelector('a')?.click();
};
$('search').oninput = search;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleMenu(false);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!searchBox.open) $('searchOpen').click();
  }
});
document.addEventListener('click', listen);
window.addEventListener('hashchange', render);
window.addEventListener('resize', () => {
  if (innerWidth > 880 || !document.body.classList.contains('menuOpen')) toggleMenu(false);
});
let recent = Date.now(),
  lastSample = recent,
  scrollDelay;
for (const ev of ['keydown', 'pointerdown', 'scroll'])
  window.addEventListener(
    ev,
    () => {
      recent = Date.now();
      if (ev === 'scroll' && active.startsWith('chapter')) {
        clearTimeout(scrollDelay);
        scrollDelay = setTimeout(() => {
          if (!active.startsWith('chapter')) return;
          const headings = [...document.querySelectorAll('.prose h2,.prose h3')];
          const marker = headings.filter((h) => h.getBoundingClientRect().top < 145).pop();
          state.anchor = marker?.id || active;
          save();
        }, 260);
      }
    },
    { passive: true },
  );
function accountTime() {
  const now = Date.now();
  if (
    !document.hidden &&
    now - recent < 90000 &&
    now - lastSample < 20000 &&
    (Object.hasOwn(book, active) ||
      /^(task\d+|play|judge|bank|drill|motion|notes|review|placement|errors|mathLab|queueLab)$/.test(active))
  ) {
    const sec = Math.floor((now - lastSample) / 1000);
    state.seconds += sec;
    if (sec) study.bump('seconds', sec);
    save();
  }
  lastSample = now;
}
// Other open tabs share the same record. Do not overwrite edits with an old timer snapshot.
window.addEventListener('storage', (event) => {
  if (event.key !== key || !event.newValue) return;
  try {
    const incoming = JSON.parse(event.newValue);
    if (incoming && Array.isArray(incoming.done) && Array.isArray(incoming.places)) {
      incoming.study = study.load(incoming.study, incoming.answers);
      state = incoming;
      protectedCopy = '';
      canStore = true;
      applyTheme();
      if (active === 'progress' || active === 'start') {
        const y = window.scrollY;
        const expanded = [...document.querySelectorAll('.group')].map((node) => node.open);
        render();
        document.querySelectorAll('.group').forEach((node, index) => {
          node.open = expanded[index];
        });
        window.scrollTo(0, y);
      }
    }
  } catch {
    protectedCopy = event.newValue;
    canStore = false;
  }
});
window.addEventListener('pagehide', accountTime);
setInterval(accountTime, 10000);
step = Math.min(11, state.places.length);
if (Number.isInteger(edition.step) && edition.step >= 0 && edition.step <= step) step = edition.step;
study.resume(edition.practice);
toggleMenu(false);
render();

initPwa();
