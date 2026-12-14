// Learning data uses local calendar days. Keep the v1 storage key and backup format.
const study = (() => {
  const fields = [
    [1, 12, 'C 语言'],
    [13, 20, '大学数学'],
    [21, 25, '离散数学'],
    [26, 30, '系统与算法'],
    [31, 33, '数据与概率'],
    [34, 36, 'AI 建模'],
  ];
  const levels = ['全部难度', '基础', '进阶', '挑战'];
  const intervals = [1, 3, 7, 14, 30];
  const zero = () => ({
    bookmarks: {},
    notes: {},
    log: {},
    judges: {},
    days: {},
    prefs: { minutes: 60, focus: 0 },
    plan: null,
  });
  const ref = (id) =>
    /^b\d+$/.test(id)
      ? data.bank[Number(id.slice(1)) - 1]
      : /^q\d+$/.test(id)
        ? quiz[Number(id.slice(1)) - 1]
        : null;
  const day = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const today = () => day(new Date());
  const noon = (s) => new Date(s + 'T12:00:00');
  function plus(s, n) {
    const d = noon(s);
    d.setDate(d.getDate() + n);
    return day(d);
  }
  const label = (s) =>
    edition.en
      ? noon(s).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
      : Number(s.slice(5, 7)) + ' 月 ' + Number(s.slice(8)) + ' 日';
  const questionTitle = (id) =>
    id[0] === 'b' ? '分级题 ' + id.slice(1).padStart(3, '0') : '随堂题 ' + id.slice(1);
  const db = () => state.study;
  const isDate = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && day(noon(s)) === s;
  const num = (n, bound = 1e9) => Number.isInteger(n) && n >= 0 && n <= bound;
  const validRef = (k) => typeof k === 'string' && /^(?:b|q)[1-9]\d{0,2}$/.test(k) && !!ref(k);
  const isChapter = (k) => /^chapter(?:[1-9]|[12]\d|3[0-6])$/.test(k);
  const noteTarget = (k) => isChapter(k) || validRef(k);
  const isExercise = (id) => typeof id === 'string' && Object.hasOwn(data.judge, id);
  const counterNames = ['seconds', 'attempts', 'right', 'reads', 'judges', 'goals', 'notes', 'checks'];
  function check(condition) {
    if (!condition) throw Error('Invalid study record');
  }
  function entries(obj) {
    check(obj && typeof obj === 'object' && !Array.isArray(obj));
    return Object.entries(obj);
  }
  function load(v, previous) {
    const result = zero();
    if (v !== undefined) {
      for (const [k, s] of entries(v.notes)) {
        check(noteTarget(k) && typeof s === 'string' && s.length <= 4000);
        result.notes[k] = s;
      }
      for (const [k, s] of entries(v.bookmarks)) {
        check(noteTarget(k) && isDate(s));
        result.bookmarks[k] = s;
      }
      for (const [k, a] of entries(v.judges)) {
        check(isExercise(k) && num(a.count) && typeof a.passed === 'boolean');
        result.judges[k] = { count: a.count, passed: a.passed };
      }
      for (const [k, a] of entries(v.days)) {
        check(isDate(k));
        const d = {};
        for (const name of counterNames)
          if (Object.hasOwn(a, name)) {
            check(num(a[name]));
            d[name] = a[name];
          }
        result.days[k] = d;
      }
      for (const [k, r] of entries(v.log)) {
        check(
          validRef(k) &&
            num(r.first, 2) &&
            num(r.last, 2) &&
            num(r.count) &&
            num(r.errors) &&
            num(r.stage, 5) &&
            (!r.due || isDate(r.due)) &&
            Array.isArray(r.history) &&
            r.history.length <= 12,
        );
        const history = r.history.map(([when, answer]) => {
          check(isDate(when) && num(answer, 2));
          return [when, answer];
        });
        result.log[k] = {
          history,
          first: r.first,
          last: r.last,
          count: r.count,
          errors: r.errors,
          stage: r.stage,
          due: r.due || '',
        };
      }
      check(num(v.prefs.focus, 6) && [15, 30, 60, 90, 120, 180, 300].includes(v.prefs.minutes));
      result.prefs = { focus: v.prefs.focus, minutes: v.prefs.minutes };
      if (v.plan) {
        check(isDate(v.plan.day) && Array.isArray(v.plan.items) && v.plan.items.length <= 12);
        const items = v.plan.items.map((t) => {
          check(
            ['read', 'bank', 'review', 'practice', 'judge', 'apply', 'recall'].includes(t.kind) &&
              num(t.ch, 36) &&
              t.ch > 0 &&
              num(t.time, 300) &&
              typeof t.done === 'boolean',
          );
          check(
            t.kind === 'bank' || t.kind === 'review'
              ? validRef(t.id) && ref(t.id).ch === t.ch
              : t.kind === 'judge'
                ? isExercise(t.id) && t.id.startsWith(t.ch + '.')
                : t.id === '',
          );
          return { kind: t.kind, id: t.id, time: t.time, ch: t.ch, done: t.done };
        });
        result.plan = { day: v.plan.day, items };
      }
    }
    // V1 saved only the most recent answer, without a timestamp or prior attempts.
    for (const [n, answer] of entries(previous)) {
      const id = 'q' + n;
      if (!validRef(id) || result.log[id]) continue;
      const missed = ref(id).answer !== answer;
      result.log[id] = {
        history: [],
        first: answer,
        last: answer,
        count: 1,
        errors: +missed,
        stage: 0,
        due: missed ? today() : '',
      };
    }
    return result;
  }
  function bump(name, amount = 1) {
    const when = today();
    const d = (db().days[when] ??= {});
    d[name] = (d[name] || 0) + amount;
  }
  function mark(kind, id, ch) {
    const plan = db().plan;
    if (plan?.day !== today()) return;
    for (const t of plan.items) {
      if (!t.done && t.kind === kind && (id ? t.id === id : t.ch === ch)) {
        t.done = true;
        bump('goals');
      }
    }
  }
  function record(id, answer) {
    const correct = ref(id).answer === answer;
    const when = today();
    const r = (db().log[id] ??= { first: answer, errors: 0, count: 0, stage: 0, due: '', history: [] });
    r.count++;
    r.last = answer;
    r.history.push([when, answer]);
    r.history = r.history.slice(-12);
    if (!correct) {
      r.errors++;
      r.stage = 0;
      r.due = plus(when, 1);
    } else if (r.due && r.due <= when) {
      const offset = intervals[r.stage++];
      r.due = r.stage < intervals.length ? plus(when, intervals[r.stage] - offset) : '';
    }
    if (id[0] === 'q') state.answers[+id.slice(1)] = answer;
    bump('attempts');
    if (correct) bump('right');
    mark('bank', id);
    mark('review', id);
    save();
  }
  function judge(id, passed) {
    if (!isExercise(id)) return;
    const j = (db().judges[id] ??= { count: 0, passed: false });
    j.count++;
    j.passed = j.passed || passed;
    bump('judges');
    if (passed) mark('judge', id);
    save();
  }
  function mistakes() {
    return Object.keys(db().log)
      .filter((k) => db().log[k].errors)
      .sort(
        (a, b) =>
          (db().log[a].due || 'z').localeCompare(db().log[b].due || 'z') ||
          db().log[b].errors - db().log[a].errors,
      );
  }
  const due = () => mistakes().filter((k) => db().log[k].due && db().log[k].due <= today());
  const within = (ch, i) => !i || (ch >= fields[i - 1][0] && ch <= fields[i - 1][1]);

  function makePlan() {
    const { minutes, focus } = db().prefs;
    const when = today();
    const items = [];
    const candidates = chapters.map((c) => Number(c[0])).filter((n) => within(n, focus));
    const open = (n) => candidates.includes(n) && !done(n);
    const weak = placement.find(
      (q, i) => i < state.places.length && q.answer !== state.places[i] && open(q.ch),
    );
    const next =
      weak?.ch ||
      (open(state.last) ? state.last : candidates.find(open)) ||
      candidates.slice().sort((a, b) => countBank(a) - countBank(b))[0];
    const include = (kind, ch, id = '') => items.push({ kind, ch, id, done: false });
    const pending = due();
    const total =
      minutes <= 15
        ? 3
        : minutes <= 30
          ? 4
          : minutes <= 60
            ? 5
            : minutes <= 120
              ? 7
              : minutes === 180
                ? 8
                : 10;
    const quotas = pending.slice(0, Math.min(3, total - 2));
    quotas.forEach((id) => include('review', ref(id).ch, id));
    include('read', next);
    const available = Object.keys(data.judge).filter(
      (id) => id.startsWith(next + '.') && !db().judges[id]?.passed,
    );
    if (minutes >= 30 && available.length) include('judge', next, available[0]);
    else if (minutes >= 30) include('practice', next);
    if (minutes >= 120) {
      if (available[1]) include('judge', next, available[1]);
      else include('apply', next);
    }
    if (minutes >= 180) include('recall', next);
    const pool = data.bank
      .map((q, i) => ({ q, id: 'b' + (i + 1) }))
      .filter(({ q, id }) => q.ch === next && !quotas.includes(id));
    const cost = (q) => {
      const r = db().log[q.id];
      return (r ? 10 + Math.min(r.count, 10) + (r.due ? 20 : 0) : 0) + q.q.level;
    };
    pool.sort((a, b) => cost(a) - cost(b));
    pool.slice(0, total - items.length).forEach(({ id }) => include('bank', next, id));
    const weight = (t) =>
      minutes >= 120
        ? { read: 4, practice: 6, apply: 7, judge: 7, recall: 2, bank: 1, review: 1 }[t.kind]
        : { read: 3, practice: 5, judge: 5, bank: 2, review: 2 }[t.kind];
    const sum = items.reduce((n, t) => n + weight(t), 0);
    let assigned = 0;
    items.forEach((t, i) => {
      t.time = i === items.length - 1 ? minutes - assigned : Math.round((minutes * weight(t)) / sum);
      assigned += t.time;
    });
    db().plan = { day: when, items };
    save();
  }
  const countBank = (n) =>
    data.bank.reduce((s, q, i) => s + Number(q.ch === n && !!db().log['b' + (i + 1)]), 0);
  function plan(force = false) {
    if (force || db().plan?.day !== today() || !db().plan.items.length) makePlan();
    return db().plan.items;
  }
  function taskInfo(t) {
    const title = esc(chapters[t.ch - 1][1]);
    const demo = data.demos.some((d) => d.chapter === t.ch);
    if (t.kind === 'read') return ['chapter' + t.ch, '阅读第 ' + t.ch + ' 章 · ' + title, 'book'];
    if (t.kind === 'practice')
      return [
        demo ? 'play-' + t.ch : 'chapter' + t.ch,
        demo ? '修改并运行示例 · ' + title : '独立完成一道章末练习 · ' + title,
        'terminal',
      ];
    if (t.kind === 'apply') return ['chapter' + t.ch, '独立完成两道新练习，再用边界情况验证结果', 'edit'];
    if (t.kind === 'recall') return ['chapter' + t.ch, '合上讲义复述要点，在本章笔记记下疑问', 'book'];
    if (t.kind === 'judge') return ['judge-' + t.id, '提交第 ' + t.id + ' 题 · ' + title, 'terminal'];
    return [
      'drill-' + t.id,
      (t.kind === 'review' ? '复习' : '练习') +
        ' · ' +
        questionTitle(t.id) +
        ' · ' +
        esc(chapters[ref(t.id).ch - 1][1]),
      'test',
    ];
  }
  function taskList(compact = false) {
    const tasks = plan();
    const finished = tasks.filter((t) => t.done).length;
    const list = tasks.map((t, i) => [t, i]);
    const show = compact ? list.filter(([t]) => !t.done).slice(0, 3) : list;
    return `<div class="v2-tasks box">
    <div class="v2-heading"><b>${label(today())} · ${db().prefs.minutes} 分钟</b><span>完成 ${finished} / ${tasks.length}</span></div>
    <div class="taskMeter" aria-hidden="true"><i style="width:${(finished / tasks.length) * 100}%"></i></div>
    ${
      show
        .map(([t, i]) => {
          const [link, text, sym] = taskInfo(t);
          return `<div class="goalRow"><input aria-label="完成${text}" type="checkbox" data-goal="${i}" ${t.done ? 'checked' : ''}><a href="#${link}">${text}</a><small>${t.time} 分钟</small></div>`;
        })
        .join('') || '<p class="empty">今天的任务都完成了。明天会按学习记录重新安排。</p>'
    }
    ${compact ? `<a class="goalMore" href="#today">查看全部任务与偏好 ${icon('arrow', 15)}</a>` : ''}</div>`;
  }
  function todayView() {
    const { minutes, focus } = db().prefs;
    return (
      heading('今日任务', '优先复习到期错题，再按阅读位置、入门测试和已完成章节安排练习。') +
      `<form id="taskPrefs" class="v2-controls">
     <label>每日时间<select name="minutes">${[15, 30, 60, 90, 120, 180, 300].map((t) => `<option value="${t}" ${minutes === t ? 'selected' : ''}>${t} 分钟</option>`).join('')}</select></label>
     <label>学习方向<select name="focus">${['自动安排', ...fields.map((f) => f[2])].map((t, i) => `<option value="${i}" ${i === focus ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
     <button class="btn primary" type="submit">重新安排</button></form>
     ${taskList()}<p class="muted">按本机日期每天更新。提交答题、通过判题或标记学完可自动打勾，阅读和实操也能自己勾选。重新安排会更新当天清单，保留学习记录。</p>
     ${section('下一步')}<div class="box quick">${row('review', '错题复习', 'clock', '今天还有 ' + due().length + ' 道到期题') + row('plan', '查看 20 周学习计划', 'calendar') + row('placement', '用入门测试定位薄弱点', 'test')}</div>`
    );
  }

  let filters = { chapter: 0, level: 0, status: 0, term: '', limit: 20 };
  let queue = [];
  let reviewMode = false;
  // A language change reloads the static page. Keep the current practice queue for this tab.
  function session() {
    return { filters, queue, reviewMode };
  }
  function resume(value) {
    if (!value) return;
    const f = value.filters;
    if (
      f &&
      num(f.chapter, 36) &&
      num(f.level, 3) &&
      num(f.status, 3) &&
      typeof f.term === 'string' &&
      num(f.limit, 320)
    ) {
      filters = { chapter: f.chapter, level: f.level, status: f.status, term: f.term, limit: f.limit };
    }
    if (Array.isArray(value.queue) && value.queue.every(validRef)) queue = value.queue;
    reviewMode = value.reviewMode === true;
  }
  const letter = (i) => 'ABC'[i];
  function status(id) {
    const r = db().log[id];
    return !r
      ? '未作答'
      : r.due && r.due <= today()
        ? '待复习'
        : r.last === ref(id).answer
          ? '已答对'
          : '上次答错';
  }
  const countDone = () => Object.keys(db().log).filter((k) => k.startsWith('b')).length;
  const passed = () => Object.values(db().judges).filter((j) => j.passed).length;
  function card(id, detail = '') {
    const q = ref(id);
    return `<a class="bcard" href="#drill-${id}"><span class="bmeta">${questionTitle(id)} · 第 ${q.ch} 章 ${q.level ? '· ' + levels[q.level] : ''} <b>${status(id)}</b></span><span class="btitle">${esc(q.q)}</span>${detail ? `<small>${detail}</small>` : ''}</a>`;
  }
  function filterBank() {
    const { chapter, level, status, term, limit } = filters;
    queue = [];
    data.bank.forEach((q, i) => {
      const id = 'b' + (i + 1);
      const r = db().log[id];
      if ((chapter && chapter !== q.ch) || (level && level !== q.level)) return;
      if (
        (status === 1 && r) ||
        (status === 2 && (!r || r.last === q.answer)) ||
        (status === 3 && !db().bookmarks[id])
      )
        return;
      if (term && !(q.q + ' ' + chapters[q.ch - 1][1]).toLowerCase().includes(term.trim().toLowerCase()))
        return;
      queue.push(id);
    });
    return `<div class="sect"><h2>找到 ${queue.length} 道</h2>${queue.length ? `<a href="#drill-${queue[0]}">开始练习 ${icon('arrow', 16)}</a>` : ''}</div>
   <div class="box">${
     queue
       .slice(0, limit)
       .map((id) => card(id))
       .join('') || '<p class="empty">没有匹配的题目，换个条件试试。</p>'
   }</div>${queue.length > limit ? '<button id="loadBank" class="btn goalMore">再显示 20 题</button>' : ''}`;
  }
  const select = (key, label, items, choice) =>
    `<label>${label}<select id="${key}">${items.map((t, i) => `<option value="${i}" ${choice === i ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  function bankView(hash) {
    const n = Number(hash.slice(5));
    if (hash === 'bank' && filters.chapter)
      filters = { chapter: 0, level: 0, status: 0, term: '', limit: 20 };
    if (/^bank-([1-9]|[12]\d|3[0-6])$/.test(hash) && n !== filters.chapter)
      filters = { chapter: n, level: 0, status: 0, term: '', limit: 20 };
    reviewMode = false;
    return (
      heading(
        '分级题库',
        '300 道原创单选 · 已练 ' + countDone() + ' 道。先自己推导，再看提示。练习题由本站编写，供自主预习。',
      ) +
      `<div class="v2-controls">
    ${select('chapterFilter', '章节', ['全部章节', ...chapters.map((c) => c[0] + ' ' + c[1])], filters.chapter)}
    ${select('levelFilter', '难度', levels, filters.level)}
    ${select('statusFilter', '记录', ['全部状态', '未作答', '上次答错', '已收藏'], filters.status)}
    <label>关键词<input type="search" placeholder="搜索题干或章节" id="bankTerm" value="${esc(filters.term)}"></label>
    <button class="btn" id="clearBank">重置筛选</button></div>
    <div class="v2-links"><a href="#review">错题复习 · ${due().length} 道到期</a><a href="#judge">C 自动判题</a><a href="#practice">随堂自测</a></div>
    <div id="bankList">${filterBank()}</div>`
    );
  }
  function schedule(id) {
    const r = db().log[id];
    if (!r) return '';
    const date = r.due ? (r.due <= today() ? '今天复习' : '下次复习 ' + r.due) : '已完成间隔复习';
    return '练习 ' + r.count + ' 次 · 答错 ' + r.errors + ' 次' + (r.errors ? ' · ' + date : '');
  }
  function review() {
    const all = mistakes();
    queue = due();
    reviewMode = true;
    const waiting = all.filter((k) => db().log[k].due > today()),
      learned = all.filter((k) => !db().log[k].due);
    return (
      heading('错题复习', '随堂自测和分级题答错后自动记录。先做今天到期的题，再学新内容。') +
      `<div class="box v2-intro"><b>今天到期 ${queue.length} 道 · 复习中 ${waiting.length} 道 · 已掌握 ${learned.length} 道</b>
     <p>答错后按第 1、3、7、14、30 天复习。到期答对就进入下一轮，迟做则顺延。提前答对保留原定日期，再次答错从明天重排。最后一轮答对归入已掌握。</p>
     <a class="btn primary" href="${queue.length ? '#drill-' + queue[0] : '#bank'}">${queue.length ? '开始今日复习' : '去分级题库'} ${icon('arrow', 16)}</a></div>` +
      [
        [queue, '今天到期'],
        [waiting, '等待复习'],
        [learned, '已掌握'],
      ]
        .map(([list, name]) =>
          list.length
            ? section(name) + `<div class="box">${list.map((id) => card(id, schedule(id))).join('')}</div>`
            : '',
        )
        .join('') +
      (all.length ? '' : '<p class="empty">错题本是空的。做错的题会出现在这里。</p>')
    );
  }
  function drill(hash, chosen) {
    const id = hash.split('-')[1];
    if (!validRef(id)) return heading('题号不存在') + row('bank', '返回分级题库', 'list');
    const q = ref(id),
      r = db().log[id],
      answered = chosen !== undefined,
      ok = chosen === q.answer;
    const pos = queue.indexOf(id);
    const next = pos >= 0 ? queue[pos + 1] : null;
    const back =
      reviewMode || id[0] === 'q' ? 'review' : filters.chapter ? 'bank-' + filters.chapter : 'bank';
    const meta = `${questionTitle(id)} · 第 ${q.ch} 章 · ${q.level ? levels[q.level] : '复习'}`;
    const history = r?.history
      .slice()
      .reverse()
      .map(([s, a]) => `<li>${s}　选 ${letter(a)} · ${a === q.answer ? '答对' : '答错'}</li>`)
      .join('');
    return `<div class="narrow"><div class="sect"><a href="#${back}">← ${back === 'review' ? '错题复习' : '分级题库'}</a><a href="#chapter${q.ch}">回到第 ${q.ch} 章 ${icon('next', 14)}</a></div>
    <section class="question box"><div class="eyebrow">${meta}</div><h1>${esc(q.q)}</h1>
    ${q.options.map((x, i) => `<button data-pick="${i}" class="option ${answered ? (i === q.answer ? 'yes' : i === chosen ? 'no' : '') : ''}" ${answered ? 'disabled' : ''}><b>${letter(i)}</b><span>${esc(x)}</span>${i === chosen ? icon(ok ? 'check' : 'close') : ''}</button>`).join('')}
    ${
      answered
        ? `<div role="status" class="feedback ${ok ? 'right' : ''}"><b>${ok ? '回答正确' : '再想一想'} · 正确选项 ${letter(q.answer)}</b><p>${esc(q.why)}</p><small>${schedule(id)}</small></div>
    <div class="actions"><button class="btn" id="redoDrill">再做一次</button><a class="btn primary" href="${next ? '#drill-' + next : '#' + back}">${next ? '下一题' : '返回列表'} ${icon('arrow', 16)}</a></div>
    ${history ? `<details class="hint"><summary>最近作答记录</summary><ul>${history}</ul></details>` : ''}`
        : `<details class="hint"><summary>给我一点提示</summary><p>${esc(q.hint || q.hints?.join(' '))}</p></details>`
    }
    </section>${notepad(id)}</div>`;
  }
  const noteTitle = (id) => (isChapter(id) ? title(id) : questionTitle(id) + ' · ' + ref(id).q);
  const starText = (id) => (db().bookmarks[id] ? '★ 已收藏' : '☆ 收藏');
  function notepad(id) {
    return `<div class="v2-pad box"><button class="btn" data-star="${id}" aria-pressed="${!!db().bookmarks[id]}">${starText(id)}</button>
     <details ${db().notes[id] ? 'open' : ''}><summary>我的笔记</summary>
     <textarea maxlength="4000" rows="4" data-memo="${id}" aria-label="我的笔记" placeholder="哪一步最容易出错？下次怎样检查？">${esc(db().notes[id] || '')}</textarea>
     <div class="v2-heading"><small id="memoState">本机自动保存 · 最多 4000 字</small><a href="#notes">查看全部</a></div></details></div>`;
  }
  function notes() {
    return (
      heading(
        '笔记与收藏',
        '在讲义或选择题旁边随手记下思路。点击标题回到原文编辑。换设备前请到「我的进度」导出。',
      ) +
      `<div class="v2-controls"><label>搜索笔记、题干或章节<input id="findMemo" type="search" placeholder="输入关键词"></label>
     ${select('memoType', '范围', ['全部记录', '仅笔记', '仅收藏'], 0)}
     <a class="btn" href="#progress">备份进度</a></div><div id="memoList"></div>`
    );
  }
  function showNotes() {
    const term = $('findMemo').value.trim().toLowerCase();
    const type = +$('memoType').value,
      { notes, bookmarks } = db();
    const ids = Array.from(new Set([...Object.keys(notes), ...Object.keys(bookmarks)]))
      .reverse()
      .filter(
        (k) =>
          (!type || (type === 1 ? notes[k] : bookmarks[k])) &&
          (noteTitle(k) + ' ' + (notes[k] || '')).toLowerCase().includes(term),
      );
    $('memoList').innerHTML =
      section(ids.length + ' 条记录') +
      `<div class="box">${
        ids
          .map(
            (k) => `<div class="memoItem">
    <a href="#${isChapter(k) ? k : 'drill-' + k}">${esc(noteTitle(k))} ${icon('next', 15)}</a>
    ${notes[k] ? `<p>${esc(notes[k])}</p>` : ''}
    <div class="v2-links"><button data-star="${k}">${starText(k)}</button>${notes[k] ? `<button data-erase="${k}">删除笔记</button>` : ''}</div></div>`,
          )
          .join('') || '<p class="empty">还没有符合条件的记录。</p>'
      }</div>`;
  }

  let selectedDay = '';
  function calendar() {
    const selected = selectedDay || today();
    const first = selected.slice(0, 8) + '01';
    const offset = (noon(first).getDay() + 6) % 7;
    const end = new Date(noon(first).getFullYear(), noon(first).getMonth() + 1, 0).getDate();
    const days = db().days;
    const activeDay = (s) => Object.values(days[s] || {}).some((x) => x > 0);
    const dates = Array.from({ length: end }, (_, i) => plus(first, i));
    let streak = 0,
      cursor = activeDay(today()) ? today() : plus(today(), -1);
    while (activeDay(cursor)) {
      streak++;
      cursor = plus(cursor, -1);
    }
    const info = days[selected] || {};
    return `<div class="v2-heading"><button data-date="${plus(first, -1)}" aria-label="上个月">‹</button><b>${edition.en ? noon(first).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' }) : `${first.slice(0, 4)} 年 ${+first.slice(5, 7)} 月`}</b><button data-date="${plus(first, end)}" aria-label="下个月">›</button><button data-date="${today()}">今天</button></div>
      <div class="monthGrid">${Array.from('一二三四五六日', (v) => `<small>${v}</small>`).join('')}
      ${dates.map((s, i) => `<button data-date="${s}" aria-label="${s} ${activeDay(s) ? '有学习记录' : '暂无记录'}" aria-pressed="${s === selected}" class="${activeDay(s) ? 'studied' : ''}" ${i === 0 ? 'style="grid-column:' + (offset + 1) + '"' : ''}>${i + 1}</button>`).join('')}</div>
      <div class="v2-heading"><b>本月学习 ${dates.filter(activeDay).length} 天</b><span>近期连续 ${streak} 天</span></div>
      <div class="dayFacts" aria-live="polite">${label(selected)} · ${activeDay(selected) ? `${info.seconds ? Math.floor(info.seconds / 60) + ' 分 ' + (info.seconds % 60) + ' 秒' : '已记录活动'}<br>答题 ${info.attempts || 0} 次，答对 ${info.right || 0} 次 · 判题 ${info.judges || 0} 次<br>学完 ${info.reads || 0} 章 · 任务打勾 ${info.goals || 0} 次 · 新笔记 ${info.notes || 0} 条` : '暂无学习记录'}</div>`;
  }
  function radar() {
    const axes = fields.map(([lo, hi, name]) => {
      const sample = Object.entries(db().log).filter(([id]) => ref(id).ch >= lo && ref(id).ch <= hi);
      const right = sample.filter(([id, r]) => r.first === ref(id).answer).length;
      return { name, right, n: sample.length, ratio: sample.length ? right / sample.length : 0 };
    });
    function pt(i, r) {
      const a = (i * Math.PI) / 3;
      return [170 + Math.sin(a) * r, 123 - Math.cos(a) * r].map((x) => x.toFixed(1));
    }
    const points = (f) => axes.map((a, i) => pt(i, 92 * f(a)).join(',')).join(' ');
    return `<svg viewBox="0 0 340 248" class="radar" role="img" aria-label="各方向首次答对率，详细数据见下表">
     <g stroke="var(--line)" fill="none">${[0.25, 0.5, 0.75, 1].map((v) => `<polygon points="${points(() => v)}"/>`).join('')}
     ${axes.map((_, i) => `<polyline points="170,123 ${pt(i, 92)}"/>`).join('')}</g>
     <polygon points="${points((a) => a.ratio)}" stroke="var(--accent)" stroke-width="2.5" fill="var(--accent)" fill-opacity=".17"/>
     ${axes
       .map((a, i) => {
         const [x, y] = pt(i, 92 * a.ratio),
           [tx, ty] = pt(i, i % 3 ? 109 : 110);
         return `${a.n ? `<circle cx="${x}" cy="${y}" r="4" fill="var(--accent)"/>` : ''}
       <text x="${tx}" y="${ty}" text-anchor="${i % 3 === 0 ? 'middle' : i < 3 ? 'start' : 'end'}" dy=".35em" fill="var(--ink)" font-size="13">${a.name}</text>`;
       })
       .join('')}</svg>
     <div class="axisList">${axes.map((a) => `<span>${a.name}<b>${a.n ? Math.round(a.ratio * 100) + '% · ' + a.right + '/' + a.n : '未练'}</b></span>`).join('')}</div>`;
  }
  function insights() {
    return `<div class="v2-grid"><section>${section('学习日历', 'today', '今日任务')}<div id="calendarBox" class="box">${calendar()}</div></section>
    <section>${section('知识掌握雷达', 'bank', '分级练习')}<div class="box radarBox">${radar()}<p class="muted">按随堂题和分级题的首次答对数 ÷ 已练题数估算。未练方向暂留在中心，旧版仅有最后一次选择，按该次计入。样本少时只供参考。</p></div></section></div>
    ${section('实战记录', 'notes', '笔记与收藏')}<div class="box quick">${row('bank', '分级题库', 'test', '已练 ' + countDone() + ' / 300 道') + row('judge', 'C 自动判题', 'terminal', '通过 ' + passed() + ' / 41 道') + row('review', '间隔复习', 'clock', '累计错题 ' + mistakes().length + ' 道 · 今天到期 ' + due().length + ' 道')}</div>`;
  }
  function mount(id, hash) {
    const main = $('main');
    if (!['bank', 'review', 'drill'].includes(id)) {
      queue = [];
      reviewMode = false;
    }
    if (id !== 'progress') selectedDay = '';
    if ($('taskPrefs'))
      $('taskPrefs').onsubmit = (e) => {
        e.preventDefault();
        if (plan().some((t) => t.done) && !confirm('更新今天的清单？当天的任务勾选会重排，学习记录保留。'))
          return;
        const form = new FormData(e.target);
        db().prefs = { minutes: +form.get('minutes'), focus: +form.get('focus') };
        plan(true);
        render();
        notify('已更新今天的任务');
      };
    const shownPlan = JSON.stringify(db().plan);
    main.querySelectorAll('[data-goal]').forEach(
      (el) =>
        (el.onchange = () => {
          if (db().plan?.day !== today() || JSON.stringify(db().plan) !== shownPlan) {
            render();
            notify('任务已更新，请按新清单勾选。');
            return;
          }
          const t = plan()[+el.dataset.goal];
          if (!t) return render();
          t.done = el.checked;
          if (t.done) bump('goals');
          save();
          const y = scrollY;
          render();
          window.scrollTo(0, y);
        }),
    );
    if (id === 'bank') {
      const refresh = () => {
        $('bankList').innerHTML = filterBank();
      };
      const update = () => {
        Object.assign(filters, {
          chapter: +$('chapterFilter').value,
          level: +$('levelFilter').value,
          status: +$('statusFilter').value,
          term: $('bankTerm').value,
          limit: 20,
        });
        history.replaceState(null, '', filters.chapter ? '#bank-' + filters.chapter : '#bank');
        refresh();
      };
      for (const field of ['chapterFilter', 'levelFilter', 'statusFilter']) $(field).onchange = update;
      $('bankTerm').oninput = update;
      $('clearBank').onclick = () => {
        filters = { chapter: 0, level: 0, status: 0, term: '', limit: 20 };
        history.replaceState(null, '', '#bank');
        render();
      };
      $('bankList').onclick = (e) => {
        if (e.target.id === 'loadBank') {
          filters.limit += 20;
          refresh();
        }
      };
    }
    if (id === 'drill') {
      const key = hash.split('-')[1];
      main.querySelectorAll('[data-pick]').forEach(
        (el) =>
          (el.onclick = () => {
            if (el.disabled) return;
            const choice = +el.dataset.pick;
            record(key, choice);
            main.innerHTML = drill(hash, choice);
            mount(id, hash);
            main.querySelector('.feedback')?.scrollIntoView({ block: 'nearest' });
          }),
      );
      if ($('redoDrill')) $('redoDrill').onclick = render;
    }
    if (id === 'notes') {
      $('findMemo').oninput = showNotes;
      $('memoType').onchange = showNotes;
      $('memoList').onclick = (e) => {
        const k = e.target.dataset.erase;
        if (k && confirm('删除这条笔记？收藏状态会保留。')) {
          delete db().notes[k];
          save();
          showNotes();
        }
        if (e.target.dataset.star) toggleStar(e.target);
      };
      showNotes();
    } else {
      main.querySelectorAll('[data-star]').forEach((el) => (el.onclick = () => toggleStar(el)));
    }
    function toggleStar(el) {
      const key = el.dataset.star;
      if (db().bookmarks[key]) delete db().bookmarks[key];
      else db().bookmarks[key] = today();
      save();
      el.textContent = starText(key);
      el.setAttribute('aria-pressed', !!db().bookmarks[key]);
      if (id === 'notes') showNotes();
    }
    main.querySelectorAll('[data-memo]').forEach(
      (el) =>
        (el.oninput = () => {
          const k = el.dataset.memo;
          if (!el.value.trim()) delete db().notes[k];
          else {
            if (!db().notes[k]) bump('notes');
            db().notes[k] = el.value;
          }
          save();
          $('memoState').textContent = canStore
            ? '已保存到本机 · ' + el.value.length + ' / 4000'
            : '本地存储不可用，请导出备份';
        }),
    );
    if ($('calendarBox'))
      $('calendarBox').onclick = (e) => {
        if (!e.target.dataset.date) return;
        selectedDay = e.target.dataset.date;
        $('calendarBox').innerHTML = calendar();
      };
  }
  return {
    zero,
    session,
    resume,
    load,
    bump,
    mark,
    record,
    judge,
    due,
    taskList,
    todayView,
    bankView,
    review,
    drill,
    notes,
    notepad,
    insights,
    mount,
    countDone,
    passed,
  };
})();
function recordJudge(id, passed) {
  study.judge(String(id), passed);
}
function judgeSolved(id) {
  return !!state.study.judges[id]?.passed;
}
