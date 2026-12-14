// Each trace is computed from the inputs, then rendered by a common, reversible player.
const studyMotion = (() => {
  let dispose = () => {};
  const lessons = {
    pointers: {
      name: '指针与内存',
      chapter: 9,
      type: 'C 语言',
      make: pointers,
      title: '给指针赋值，还是修改它指向的数？',
      challenge: '观察 p = q 前后 a 和 b 的值。改变指针（Pointer）的指向后，再给 *p 赋值，哪个变量会变？',
    },
    list: {
      name: '链表插删',
      chapter: 11,
      type: 'C 语言片段',
      make: linkedList,
      title: '怎样改变链表，又不丢掉后面的节点？',
      challenge: '沿 next 从 A 走到 NULL。改动单向链表（Linked List）时，看看节点何时脱链、何时释放。',
    },
    sort: {
      name: '排序',
      chapter: 27,
      type: '伪代码',
      make: sorting,
      title: '同一组数，两种排序会走几步？',
      challenge:
        '输入 3 到 8 个整数（1 到 99），用空格隔开。把冒泡排序（Bubble Sort）换成插入排序（Insertion Sort），比较与交换次数有什么变化？',
    },
    search: {
      name: '图搜索',
      chapter: 29,
      type: '伪代码',
      make: searching,
      title: '先找到的路一定最短吗？',
      challenge: '从 A 出发，每条边长度都为 1，相邻节点按字母顺序检查。用同一目标对比广度优先与深度优先。',
    },
  };
  function key(hash) {
    const id = hash.replace(/^#?motion-?/, '');
    return Object.hasOwn(lessons, id) ? id : 'pointers';
  }
  const ink = '#ecf9f6',
    subdued = '#a6c1c3',
    green = '#8ce5c3',
    gold = '#ffca62',
    blue = '#91cbff',
    dark = '#123537';
  const text = (x, y, label, color = ink, size = 19, weight = 600, anchor = 'middle') =>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}">${esc(label)}</text>`;
  const rect = (x, y, w, h, fill, border = 'none', radius = 11) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${radius}" stroke="${border}" stroke-width="2.4"/>`;
  const shape = (id, x, y, inner) =>
    `<g data-motion-id="${id}" transform="translate(${x} ${y})">${inner}</g>`;
  const line = (d, c, w = 3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const arrow = (id, d, color) =>
    `<path data-motion-line="${id}" d="${d}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" marker-end="url(#mo-arrow-${color.slice(1)})"/>`;
  const chip = (name, value) => `<div><span>${esc(name)}</span><b>${esc(value)}</b></div>`;
  const select = (name, label, choices, current) =>
    `<label>${label}<select name="${name}">${choices
      .map(([v, t]) => `<option value="${v}" ${v === current ? 'selected' : ''}>${t}</option>`)
      .join('')}</select></label>`;
  const field = (name, label, value) =>
    `<label>${label}<input type="number" min="0" max="99" name="${name}" value="${value}" required></label>`;
  const apply = '<button type="submit">应用数据</button>';
  function pointers(params) {
    const a = Number(params.a ?? 12),
      b = Number(params.b ?? 35),
      delta = Number(params.delta ?? 5);
    if (![a, b, delta].every((v) => Number.isInteger(v) && v >= 0 && v <= 99))
      throw Error('请为每个格子填入 0 到 99 的整数。');
    const code = [
      `int a = ${a}, b = ${b};`,
      'int *p = &a;',
      'int *q = &b;',
      `*p += ${delta};`,
      'p = q;',
      `*p -= ${delta};`,
    ];
    const steps = [
      [a, b, 0, 0, '建立变量', 'a 和 b 占用两个不同的位置。地址是示意值，实际地址由运行环境决定。'],
      [a, b, 1, 0, '取地址', '&a 取得 a 的地址，存进指针变量 p。沿着黄色箭头就能找到 a。'],
      [a, b, 1, 1, '建立第二个指针', 'q 里装的是 b 的地址。p 和 q 现在各指向一个变量。'],
      [
        a + delta,
        b,
        1,
        1,
        '解引用（Dereference）写入',
        `*p 表示 p 指向的变量。a 加上 ${delta} 得到 ${a + delta}，p 保存的地址不变。`,
      ],
      [a + delta, b, 2, 1, '复制地址', 'p = q 复制的是地址。两支箭头都指向 b，两个整数的值都没变。'],
      [
        a + delta,
        b - delta,
        2,
        1,
        '通过别名修改',
        `*p 和 *q 都表示 b。写入 *p 后，两者读到的都是 ${b - delta}，a 仍为 ${a + delta}。`,
      ],
    ];
    const frames = steps.map(([av, bv, p, q, action, note], i) => {
      function pointer(x, name, color, address) {
        return (
          rect(x - 79, 15, 158, 68, '#1e4345', color) +
          text(x, 39, name, color, 19) +
          text(x, 67, address, ink, 23)
        );
      }
      function cell(x, name, address, value, marked) {
        const border = marked ? gold : green;
        return (
          rect(x - 80, 166, 160, 75, marked ? gold : '#1b4141', border) +
          text(x, 191, `int ${name}`, marked ? dark : border, 18) +
          text(x, 226, value, marked ? dark : ink, 31, 700) +
          text(x, 267, address, subdued, 18)
        );
      }
      return {
        line: i,
        action,
        note,
        svg:
          (p
            ? pointer(120, 'p', gold, p === 1 ? '0x1000' : '0x1004')
            : text(120, 60, 'p 尚未声明', subdued, 17)) +
          (q ? pointer(380, 'q', blue, '0x1004') : text(380, 60, 'q 尚未声明', subdued, 17)) +
          (p
            ? arrow('p', `M120 86 C120 134 ${p === 1 ? 120 : 349} 112 ${p === 1 ? 120 : 349} 157`, gold)
            : '') +
          (q ? arrow('q', 'M380 86 C380 117 411 117 411 157', blue) : '') +
          cell(120, 'a', '0x1000', av, i === 3) +
          cell(380, 'b', '0x1004', bv, i === 5),
        stats:
          chip('*p', !p ? '—' : p === 1 ? av : bv) +
          chip('*q', q ? bv : '—') +
          chip('p == q', q ? (p === 2 ? '真' : '假') : '—'),
      };
    });
    return {
      frames,
      code,
      fields: field('a', '初值 a', a) + field('b', '初值 b', b) + field('delta', '加减量', delta) + apply,
      question: '如果把 p = q 换成 *p = *q，最后谁会改变？',
      answer: `*p = *q 会把 b 的整数值复制给 a。p 仍指向 a，最后 a 为 ${b - delta}，b 为 ${b}。`,
    };
  }

  function linkedList(params) {
    const add = params.op !== 'delete',
      after = params.after === 'B' ? 1 : 0;
    const ids = ['A', 'B', 'C'],
      left = ids[after],
      right = ids[after + 1],
      slot = (i) => 87 + 153 * i;
    const code = add
      ? [
          'struct node *prev = head;',
          'prev = prev->next;',
          'struct node *x = malloc(sizeof *x);',
          'if (x == NULL) return;',
          'x->data = 42;',
          'x->next = prev->next;',
          'prev->next = x;',
        ]
      : [
          'struct node *prev = head;',
          'prev = prev->next;',
          'struct node *x = prev->next;',
          'prev->next = x->next;',
          'free(x);',
          'x = NULL;',
        ];
    const frames = [];
    function step(i, action, note) {
      const linked = add ? i === 6 : i >= 3;
      const prevIndex = i === 0 ? 0 : after;
      const removed = !add && i >= 4;
      const row = ids.slice();
      if (linked) row.splice(after + 1, add ? 0 : 1, ...(add ? ['X'] : []));
      const head = slot(0),
        cx = add ? (slot(after) + slot(after + 1)) / 2 : slot(after + 1);
      let svg = text(head, 133, prevIndex === 0 ? 'head, prev' : 'head', green, 17);
      if (prevIndex) svg += text(slot(1), 133, 'prev', green, 17);
      const box = (name, x, y, value, next, color = green) =>
        shape(
          name,
          x,
          y,
          rect(-57, -30, 114, 60, '#1d4445', color) +
            line('M9 -30 V30', color, 2) +
            text(-24, -5, name, color, 17) +
            text(-24, 19, value, ink, 21) +
            text(33, 6, next, color, next === 'NULL' ? 14 : 18),
        );
      const destination = (index) => {
        if (linked && index === after) return add ? 'X' : (ids[after + 2] ?? 'NULL');
        return ids[index + 1] ?? 'NULL';
      };
      for (let k = 0; k < 3; k++) {
        if (!add && linked && k === after + 1) continue;
        const to = destination(k),
          x = slot(k);
        if (to === 'X') svg += arrow('enter', `M${x + 33} 155 Q${x + 38} 125 ${cx - 17} 101`, gold);
        else if (to !== 'NULL') {
          if (ids.indexOf(to) === k + 1) svg += arrow('to' + k, `M${x + 60} 188 H${x + 87}`, green);
          else svg += arrow('bypass', `M${x + 60} 188 H${slot(k + 2) - 67}`, green);
        }
        svg += box(ids[k], x, 188, [7, 12, 24][k], to);
      }
      if (add && i >= 2) {
        if (i >= 5)
          svg += arrow(
            'outer',
            `M${cx + 33} 95 Q${cx + 47} 127 ${slot(after + 1)} 148`,
            linked ? green : gold,
          );
        svg += box('X', cx, 63, i < 4 ? '?' : 42, i < 5 ? '?' : right, gold);
      } else if (!add && i === 3) {
        const to = ids[after + 2] ?? 'NULL';
        svg += box(right, cx, 63, [12, 24][after], to, gold);
        if (to !== 'NULL') svg += arrow('old', `M${cx + 60} 63 Q${cx + 143} 58 ${slot(after + 2)} 148`, gold);
      } else if (removed) svg += text(cx, 69, `${right} 已释放`, subdued, 17);
      if (i >= 2)
        svg += text(
          cx,
          23,
          add ? 'x' : i === 5 ? 'x = NULL' : removed ? 'x 已失效' : i === 3 ? 'x' : `x 指向 ${right}`,
          gold,
          17,
        );
      svg += text(250, 258, [...row, 'NULL'].join(' → '), ink, 22);
      frames.push({
        line: after === 0 && i > 1 ? i - 1 : i,
        action,
        note,
        svg,
        stats:
          chip('从 head 可达', row.length + ' 个') +
          chip('prev', ids[prevIndex]) +
          chip('prev→next', destination(prevIndex)),
      });
    }
    step(0, '初始化', '每个框左边是节点名和数据，右边是 next 指向的节点名。head 指向 A。');
    if (after === 1) step(1, '找到前驱', 'prev 往后走一步，定位 B。head 仍指向 A。');
    if (add) {
      step(2, '申请空间', '用 malloc 为 X 分配空间。问号表示内容尚未初始化，不能读取。');
      step(3, '检查分配结果', '分配失败时直接返回，原链仍完整。这里演示分配成功的路径。');
      step(4, '写入数据', '把 42 放进 X 的 data 字段。此刻从 head 仍然找不到 X。');
      step(5, '先接后半段', `把 ${left} 原来保存的地址复制到 X.next。X 与 ${left} 同时指向 ${right}。`);
      step(6, '再接前半段', `将 ${left}.next 改成 X。现在从头遍历会经过 X，仍能到达 ${right}。`);
    } else {
      step(2, '保存地址', `x 暂存待删节点 ${right} 的地址，以便稍后释放。`);
      step(3, '绕过待删节点', `将 ${right} 的后继地址复制到 ${left}.next。${right} 已脱链，内存仍存在。`);
      step(4, '释放空间', `free 归还 ${right} 的空间。x 此时已失效，不能解引用。`);
      step(5, '清空局部指针', '把 x 设为 NULL 可避免误用这个局部指针。其他别名仍需单独处理。');
    }
    if (!after) code.splice(1, 1);
    return {
      frames,
      code,
      fields:
        select(
          'op',
          '操作',
          [
            ['add', '插入 X'],
            ['delete', '删除后继'],
          ],
          add ? 'add' : 'delete',
        ) +
        select(
          'after',
          '前驱节点',
          [
            ['A', 'A'],
            ['B', 'B'],
          ],
          left,
        ),
      question: add
        ? '如果先把 prev->next 改成 x，再写 x->next = prev->next 呢？'
        : '为什么不先调用 free(x)？',
      answer: add
        ? '第二步读到的已经是 x 自己，形成自环。若没有其他指针保留原后继的地址，后半段就找不到了。'
        : '释放后不能再读 x->next。必须先保存后继或完成绕接，再释放被删节点。这里假设三个节点都来自可单独释放的动态分配。',
    };
  }

  function sorting(params) {
    const insert = params.algo === 'insert';
    const raw = params.values ?? '8 3 7 2 5 4';
    const parts = raw.trim().split(/[\s,，]+/);
    if (parts.length < 3 || parts.length > 8 || parts.some((v) => !/^\d{1,2}$/.test(v) || Number(v) < 1))
      throw Error('请用空格或逗号隔开 3 到 8 个整数，每个数在 1 到 99 之间。');
    const values = parts.map((v, id) => ({ n: Number(v), id }));
    const n = values.length,
      gap = 460 / n,
      height = 180 / Math.max(...values.map((x) => x.n));
    const code = insert
      ? [
          'for i = 1 .. n−1',
          '    j = i',
          '    while j > 0',
          '        if a[j−1] ≤ a[j]',
          '            break',
          '        swap(a[j−1], a[j])',
          '        j = j−1',
          '    // 前 i+1 项已排好',
        ]
      : [
          'for end = n−1 .. 1  (递减)',
          '    changed = false',
          '    for j = 0 .. end−1',
          '        if a[j] > a[j+1]',
          '            swap(a[j], a[j+1])',
          '            changed = true',
          '    if not changed: break',
        ];
    let turns = 0,
      compares = 0,
      swaps = 0,
      ordered = insert ? 1 : 0;
    const frames = [];
    const step = (lin, action, note, pair = -1) => {
      const svg = values
        .map(({ n: v, id }, i) => {
          const hot = (pair === i || pair + 1 === i) && pair >= 0,
            fixed = insert ? i < ordered : i >= n - ordered;
          const c = hot ? gold : fixed ? green : '#79acbe';
          const x = 20 + gap * (i + 0.5),
            w = Math.min(gap * 0.71, 61);
          const h = 17 + v * height;
          return (
            shape(
              'bar' + id,
              x,
              233,
              rect(-w / 2, -h, w, h, c, 'none', 6) +
                text(0, -h - 8, v, c, 22, 700) +
                text(0, -4, String.fromCharCode(id + 65), dark, 15),
            ) + text(x, 262, `[${i}]`, hot ? gold : subdued, 17, 400)
          );
        })
        .join('');
      frames.push({
        action,
        note,
        line: lin,
        svg,
        stats: chip('轮次', turns) + chip('比较', compares + ' 次') + chip('交换', swaps + ' 次'),
      });
    };
    const compare = (i) => {
      const first = values[i],
        last = values[i + 1],
        greater = first.n > last.n;
      compares++;
      step(
        3,
        '比较邻居',
        `${first.n} ${greater ? '>' : '≤'} ${last.n}，${greater ? '下一步交换位置。' : insert ? '新项已在正确位置，可以结束本轮。' : '保留原有次序。'}`,
        i,
      );
      if (greater) {
        [values[i], values[i + 1]] = [last, first];
        swaps++;
        step(
          insert ? 5 : 4,
          '互换位置',
          `${first.n} 右移一位，${last.n} 左移一位。字母标签跟随各自的数移动。`,
          i,
        );
      }
      return greater;
    };
    step(
      -1,
      '初始数组',
      '方括号表示下标，字母标记元素原来的次序。黄色表示正在比较或交换的一对，绿色表示已排好的区间。',
    );
    if (insert) {
      for (let i = 1; i < n; i++) {
        turns++;
        step(
          1,
          '取出下一项',
          `下标 ${i} 的元素 ${values[i].n} 要插入左边已排好序的区间。这里用相邻交换实现。`,
        );
        ordered = 0;
        let j = i;
        while (j > 0) {
          if (!compare(j - 1)) {
            step(4, '停止左移', '左邻已小于或等于这一项。');
            break;
          }
          j--;
        }
        ordered = i + 1;
        step(
          7,
          '本轮结束',
          `前 ${ordered} 项已有序。${ordered === n ? '所有元素都已插入。' : '后面仍可能有更小的值。'}`,
        );
      }
    } else {
      for (let end = n - 1; end > 0; end--) {
        turns++;
        const old = swaps;
        step(1, '从头扫描', `这一轮只看下标 0 到 ${end}，把这段里最大的数推到右端。`);
        for (let j = 0; j < end; j++) compare(j);
        ordered++;
        if (swaps === old) {
          step(6, '提前停止', '整轮无交换，所有相邻元素都已按要求排列。');
          break;
        }
        step(6, '锁定右端', `下标 ${end} 存放的 ${values[end].n} 已经就位。`);
      }
    }
    ordered = n;
    step(-1, '排序完成', `结果为 ${values.map((v) => v.n).join('，')}。用相同输入切换算法，再看看比较次数。`);
    return {
      frames,
      code,
      fields:
        select(
          'algo',
          '算法',
          [
            ['bubble', '冒泡排序'],
            ['insert', '插入排序'],
          ],
          insert ? 'insert' : 'bubble',
        ) +
        `<label class="mo-values">数组<input name="values" required maxlength="48" value="${values
          .slice()
          .sort((x, y) => x.id - y.id)
          .map((v) => v.n)
          .join(' ')}" aria-label="数组，3 到 8 个整数，取值 1 到 99"></label>` +
        apply +
        '<button type="button" data-mo-shuffle>随机</button>',
      question: '相同的值会不会交换相对次序？',
      answer:
        '试着输入 3 1 3 2，跟踪 A 和 C。两种实现都只交换严格逆序的相邻元素，因此相等元素不会越过对方，这叫稳定性。这里统计的是元素之间的比较次数。',
    };
  }

  function searching(params) {
    const bfs = params.algo !== 'dfs';
    const positions = {
      A: [48, 135],
      B: [166, 91],
      C: [208, 227],
      D: [280, 44],
      E: [280, 146],
      F: [392, 91],
      G: [452, 216],
    };
    const nodes = Object.keys(positions);
    const goal = nodes.includes(params.goal) ? params.goal : 'G';
    const edges = ['AB', 'AC', 'BD', 'BE', 'CG', 'DF', 'EF', 'FG'];
    const neighbors = (v) =>
      edges
        .filter((pair) => pair.includes(v))
        .map((pair) => pair.replace(v, ''))
        .sort();
    const pathOf = (v) => {
      const path = [];
      while (v) {
        path.unshift(v);
        v = parent[v];
      }
      return path;
    };
    const code = bfs
      ? [
          '标记 A，入队 A',
          'while 队列非空',
          '    v = 队首出队',
          '    if v == 目标: 返回路径',
          '    遍历 v 的未发现邻居 u',
          '        标记 u，记录前驱 v',
          '        入队 u',
        ]
      : [
          '访问(v)',
          '    标记 v',
          '    if v == 目标: 返回成功',
          '    遍历 v 的未发现邻居 u',
          '        前驱[u] = v',
          '        if 访问(u) 成功: 返回成功',
          '    返回失败  // 退回上一层',
        ];
    const frames = [],
      marked = new Set(),
      parent = {},
      order = [],
      pending = [];
    function step(v, idx, action, note, end = false) {
      const path = end ? pathOf(v) : [],
        pathText = path.join('');
      let svg = '';
      for (const [s, t] of edges) {
        const hot = pathText.includes(s + t) || pathText.includes(t + s);
        const tree = parent[t] === s || parent[s] === t;
        const color = hot ? gold : tree ? green : '#507275';
        svg += line(
          'M' + positions[s].join(' ') + ' L' + positions[t].join(' '),
          color,
          hot ? 6 : tree ? 4 : 2.5,
        );
      }
      for (const node of nodes) {
        const [x, y] = positions[node];
        const hot = node === v || path.includes(node);
        const color = hot ? gold : order.includes(node) ? green : marked.has(node) ? blue : subdued;
        svg += shape(
          'node' + node,
          x,
          y,
          `<circle r="23" fill="${marked.has(node) ? color : dark}" stroke="${color}" stroke-width="2"/>` +
            text(0, 8, node, marked.has(node) ? dark : ink, 23),
        );
      }
      const [x, y] = positions[goal];
      svg += `<circle cx="${x}" cy="${y}" r="31" stroke="${gold}" fill="none" stroke-width="2" stroke-dasharray="4 4"/>`;
      if (v) {
        const [px, py] = positions[v];
        svg += shape('current', px, py, '<path d="M-8 -43 L8 -43 L0 -33 Z" fill="' + gold + '"/>');
      }
      frames.push({
        svg,
        action,
        note,
        line: idx,
        stats:
          chip(bfs ? '队列 · 左侧先出' : '调用栈 · 右侧栈顶', pending.join(' ') || '空') +
          chip(
            end ? '结果路径' : bfs ? '出队顺序' : '访问顺序',
            end ? path.join(' → ') : order.join(' ') || '—',
          ),
      });
    }
    const solved = (v) =>
      step(
        v,
        bfs ? 3 : 2,
        '到达目标',
        `${pathOf(v).join(' → ')}，共 ${pathOf(v).length - 1} 条边。${bfs ? '按层出队，这是一条最短路。' : '这是按字母顺序遇到的第一条路，不保证最短。'}`,
        true,
      );
    step(
      '',
      -1,
      '准备搜索',
      `金色虚线圈为目标 ${goal}。三角标出当前节点，绿色实线表示首次发现节点的路径树。`,
    );
    if (bfs) {
      marked.add('A');
      pending.push('A');
      step('', 0, '起点入队', 'A 先入队。蓝色表示已发现、等待出队。');
      while (pending.length) {
        const v = pending.shift();
        order.push(v);
        step(v, 2, '取出队首', `${v} 出队，${v === goal ? '它就是目标。' : '接下来检查未发现的邻居。'}`);
        if (v === goal) {
          solved(v);
          break;
        }
        for (const u of neighbors(v)) {
          if (marked.has(u)) continue;
          parent[u] = v;
          marked.add(u);
          pending.push(u);
          step(v, 6, '发现邻居', `从 ${v} 发现 ${u}。记录 ${u} 的前驱为 ${v}，把 ${u} 放在队尾。`);
        }
      }
    } else {
      function visit(v) {
        marked.add(v);
        pending.push(v);
        order.push(v);
        step(
          v,
          1,
          '进入节点',
          `访问 ${v}，将它压入调用栈。${v === goal ? '已经到达目标。' : neighbors(v).some((u) => !marked.has(u)) ? '先走向第一个没访问过的邻居。' : '它的邻居都已访问，准备回溯。'}`,
        );
        if (v === goal) {
          solved(v);
          return true;
        }
        for (const u of neighbors(v)) {
          if (marked.has(u)) continue;
          parent[u] = v;
          step(v, 4, '递归深入', `记录 ${u} 的前驱是 ${v}，准备进入 ${u}。`);
          if (visit(u)) return true;
        }
        pending.pop();
        step(pending.at(-1), 6, '回溯', `${v} 的邻居都已访问，退回 ${parent[v]}。${v} 的访问标记继续保留。`);
        return false;
      }
      visit('A');
    }
    return {
      frames,
      code,
      fields:
        select(
          'algo',
          '搜索策略',
          [
            ['bfs', '广度优先 BFS'],
            ['dfs', '深度优先 DFS'],
          ],
          bfs ? 'bfs' : 'dfs',
        ) +
        select(
          'goal',
          '目标节点',
          nodes.map((v) => [v, v]),
          goal,
        ),
      question: '为什么广度优先搜索在这里能保证最少边数？',
      answer:
        '队列先进先出，离起点 1 步的顶点会比 2 步的先出队。同一层的顺序可能不同，却不会改变第一次到达时的边数。若边的代价不同，最少边数未必意味着最低总代价。',
    };
  }

  function view(hash) {
    const active = key(hash),
      lesson = lessons[active],
      data = lesson.make({});
    const markers = [green, gold, blue]
      .map(
        (color) =>
          `<marker orient="auto" markerWidth="6" markerHeight="6" refX="4" refY="3" id="mo-arrow-${color.slice(1)}"><path d="M0 0 L6 3 L0 6 Z" fill="${color}"/></marker>`,
      )
      .join('');
    return (
      heading('算法动画实验室') +
      `<div id="motionLab" class="mo-lab">
       <div class="mo-tabs" role="navigation" aria-label="选择实验">${Object.entries(lessons)
         .map(
           ([id, l], i) =>
             `<a href="#motion-${id}" ${id === active ? 'aria-current="page"' : ''}><small>0${i + 1}</small> ${l.name}</a>`,
         )
         .join('')}</div>
       <div class="mo-question">
         <h2>${lesson.title}</h2>
         <a href="#chapter${lesson.chapter}">第 ${lesson.chapter} 章讲义 →</a>
         <p>${lesson.challenge}</p>
       </div>
       <form class="mo-config">${data.fields}</form>
       <p class="mo-error" role="alert"></p>
       <div class="mo-work">
         <div class="mo-console">
           <div class="mo-screen">
             <svg viewBox="0 0 500 280" role="img" aria-label="${lesson.name}示意图" aria-describedby="moNote"><defs>${markers}</defs><g class="mo-plot"></g></svg>
             <div class="mo-stats"></div>
           </div>
           <label class="mo-time"><input type="range" min="0" value="0" step="1" aria-label="跳到指定步骤"><span></span></label>
           <div class="mo-controls">
             <button type="button" data-mo="reset" aria-label="重置" title="重置">↺</button>
             <button type="button" data-mo="prev">上一步</button>
             <button type="button" data-mo="play">播放</button>
             <button type="button" data-mo="next">下一步</button>
             <select aria-label="播放速度"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
           </div>
         </div>
         <div class="mo-explain">
           <div class="mo-caption" aria-live="polite" aria-atomic="true"><b></b><p id="moNote"></p></div>
           <div class="mo-program">
             <div class="mo-codehead"><b>${lesson.type}</b> <span>高亮显示当前步骤</span></div>
             <div class="mo-source"></div>
           </div>
         </div>
       </div>
       <details class="mo-think"><summary></summary><p></p></details>
     </div>`
    );
  }

  // Use stable element identities so equal values retain their own trajectories.
  function draw(plot, svg, animate) {
    const glide = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const position = (el) => {
      const { e, f } = el.transform.baseVal.consolidate().matrix;
      return `translate(${e}px,${f}px)`;
    };
    const oldPos = new Map(),
      oldLine = new Map();
    if (glide) {
      plot
        .querySelectorAll('[data-motion-id]')
        .forEach((el) => oldPos.set(el.dataset.motionId, position(el)));
      plot
        .querySelectorAll('[data-motion-line]')
        .forEach((el) => oldLine.set(el.dataset.motionLine, el.getAttribute('d')));
    }
    plot.innerHTML = svg;
    if (!glide || !plot.animate) return;
    const opts = { duration: 370, easing: 'cubic-bezier(.18,.76,.3,1)' };
    plot.querySelectorAll('[data-motion-id]').forEach((el) => {
      const from = oldPos.get(el.dataset.motionId),
        to = position(el);
      if (!from) el.animate([{ opacity: 0 }, { opacity: 1 }], opts);
      else if (from !== to) el.animate([{ transform: from }, { transform: to }], opts);
    });
    plot.querySelectorAll('[data-motion-line]').forEach((el) => {
      const start = oldLine.get(el.dataset.motionLine),
        end = el.getAttribute('d');
      if (!start) el.animate([{ strokeDasharray: '0 600' }, { strokeDasharray: '600 600' }], opts);
      else if (start !== end) {
        const tween = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
        tween.setAttribute('attributeName', 'd');
        tween.setAttribute('from', start);
        tween.setAttribute('to', end);
        tween.setAttribute('dur', '0.37s');
        tween.setAttribute('begin', 'indefinite');
        el.append(tween);
        tween.beginElement?.();
      }
    });
    plot
      .querySelectorAll(`rect[fill="${gold}"],circle[fill="${blue}"]`)
      .forEach((el) => el.animate([{ opacity: 0.5 }, { opacity: 1 }], opts));
  }

  function mount(hash) {
    dispose();
    const root = document.getElementById('motionLab');
    if (!root) return;
    const find = (selector) => root.querySelector(selector);
    const config = find('.mo-config'),
      lesson = lessons[key(hash)],
      slider = find('.mo-time input'),
      speed = find('.mo-controls select');
    const controller = new AbortController();
    const on = (el, event, cb) => el.addEventListener(event, cb, { signal: controller.signal });
    const control = (name) => find(`[data-mo="${name}"]`);
    let data,
      index = 0,
      timer = null;
    function pause() {
      clearInterval(timer);
      timer = null;
      control('play').textContent = index === data.frames.length - 1 ? '重播' : '播放';
    }
    function show(i, animate = true) {
      const last = data.frames.length - 1;
      index = Math.min(last, Math.max(i, 0));
      if (index === last || timer === null) pause();
      const frame = data.frames[index];
      draw(find('.mo-plot'), frame.svg, animate);
      find('.mo-stats').innerHTML = frame.stats;
      slider.value = index;
      const progress = `${index + 1} / ${last + 1}`;
      find('.mo-time span').textContent = progress;
      slider.setAttribute('aria-valuetext', `第 ${index + 1} 步，共 ${last + 1} 步`);
      control('prev').disabled = index === 0;
      control('next').disabled = index === last;
      find('.mo-caption b').textContent = frame.action;
      find('#moNote').textContent = frame.note;
      Array.from(find('.mo-source').children).forEach((row, n) =>
        row.classList.toggle('mo-hot', frame.line === n),
      );
    }
    function play() {
      pause();
      if (index === data.frames.length - 1) show(0, false);
      control('play').textContent = '暂停';
      timer = setInterval(() => show(index + 1), 1500 / Number(speed.value));
    }
    function refresh() {
      if (data) pause();
      try {
        data = lesson.make(Object.fromEntries(new FormData(config)));
      } catch (exc) {
        find('.mo-error').textContent = exc.message + ' 下方保留上次成功的演示。';
        return;
      }
      find('.mo-error').textContent = '';
      find('.mo-source').innerHTML = data.code
        .map((line, i) => `<div><span>${i + 1}</span><samp>${esc(line)}</samp></div>`)
        .join('');
      find('.mo-think').open = false;
      find('.mo-think summary').textContent = '想一想 · ' + data.question;
      find('.mo-think p').textContent = data.answer;
      slider.max = data.frames.length - 1;
      show(0, false);
    }
    on(config, 'submit', (ev) => {
      ev.preventDefault();
      refresh();
    });
    on(config, 'change', (ev) => {
      if (ev.target.tagName === 'SELECT') refresh();
    });
    on(config, 'input', (ev) => {
      pause();
      if (ev.target.tagName === 'INPUT')
        find('.mo-error').textContent = '已修改输入。点击「应用数据」更新下方演示。';
    });
    if (find('[data-mo-shuffle]'))
      on(find('[data-mo-shuffle]'), 'click', () => {
        config.elements.namedItem('values').value = Array.from(
          { length: 6 },
          () => Math.floor(Math.random() * 20) + 1,
        ).join(' ');
        refresh();
      });
    on(control('play'), 'click', () => (timer === null ? play() : pause()));
    on(control('reset'), 'click', () => {
      pause();
      show(0, false);
    });
    on(control('prev'), 'click', () => {
      pause();
      show(index - 1);
    });
    on(control('next'), 'click', () => {
      pause();
      show(index + 1);
    });
    on(slider, 'input', () => {
      pause();
      show(Number(slider.value));
    });
    on(speed, 'change', () => {
      if (timer !== null) play();
    });
    on(document, 'visibilitychange', () => {
      if (document.hidden) pause();
    });
    refresh();
    dispose = () => {
      pause();
      controller.abort();
      dispose = () => {};
    };
  }
  return { view, mount, unmount: () => dispose() };
})();
function motionView(hash = 'motion') {
  return studyMotion.view(hash);
}
function mountMotion(hash = 'motion') {
  studyMotion.mount(hash);
}
function unmountMotion() {
  studyMotion.unmount();
}
