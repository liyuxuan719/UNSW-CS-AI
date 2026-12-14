// The same HTML also ships as a standalone file. Registration is optional.
const studyPwa = (() => {
  const secure = /^https?:$/.test(location.protocol) && window.isSecureContext;
  const supported = secure && 'serviceWorker' in navigator && 'caches' in window;
  const scope = new URL('./', secure ? location.href : 'https://liyuxuan719.github.io/UNSW-CS-AI/');
  const prefix = 'unsw.csai:' + scope.pathname + ':v2:';
  const tools = prefix + 'tools';
  const labels = { editor: '代码编辑器', c: 'C 编译器', py: 'Python 与 NumPy' };
  const kinds = Object.keys(labels);
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const controlled = () => navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', scope).href;
  const mb = (n) => (n / 1e6).toFixed(1) + ' MB';
  let prompt, registration, transfer;
  let installed = false,
    applying = false,
    failed = false,
    complete = false;
  let status = '';
  const saved = new Set();

  function installView() {
    return (
      heading('安装与离线学习', '把学习站放到主屏幕。在有网络时先打开一次，出门前再检查离线状态。') +
      `<div id="pwaPanel">
      <section class="box">
        <div class="pwaLine"><div class="pwaTitle">${icon('book', 24)}<h2>离线自习室</h2></div>
          <strong role="status" id="pwaStatus">正在检查…</strong>
        </div>
        <p>36 章讲义、题库、自测、笔记和收藏随网页一起保存。外部链接仍需要网络。</p>
        <div class="actions">
          <button class="btn primary" id="pwaAdd" hidden>${icon('download', 17)} 安装到设备</button>
          ${secure ? '' : `<a class="btn primary" href="${scope.href}#install" target="_blank" rel="noopener noreferrer">打开在线版 ${icon('external', 16)}</a>`}
          <a class="btn" href="#catalog">打开讲义 ${icon('arrow', 16)}</a>
          <a class="btn" href="#downloads">下载资料包</a>
        </div>
        <p id="pwaHint"></p>
      </section>
      <section class="box">
        <div class="pwaTitle">${icon('terminal', 23)}<h2>离线编程</h2></div>
        <p>按需下载，合计约 ${mb(kinds.reduce((n, k) => n + runSize(k), 0))}。建议使用 Wi-Fi。离线判题需要对应的语言包，代码在设备上运行。</p>
        <div id="pwaFiles"></div>
        <div class="actions">
          <button class="btn primary" id="pwaSave">${icon('download', 17)} 保存全部</button>
          <button class="btn" id="pwaDelete">移除编程包</button>
          <a class="btn" href="#play">去编程 ${icon('arrow', 16)}</a>
        </div>
        <p id="pwaNote" role="status"></p>
        <small>移除编程包只清理本站专用的离线副本，保留进度、笔记与代码草稿。</small>
      </section>
      <section class="box">
        <div class="pwaTitle">${icon('download', 22)}<h2>安装到主屏幕</h2></div>
        <dl>
          <dt>iPhone / iPad</dt><dd>用 Safari 打开本站，点「分享」→「添加到主屏幕」。如有「作为网页 App 打开」，请开启，再点「添加」。</dd>
          <dt>Android</dt><dd>用 Chrome 打开本站，点右上角 ⋮ →「添加到主屏幕」→「安装」。若只提供快捷方式，也可从浏览器离线阅读。</dd>
          <dt>电脑</dt><dd>用 Chrome 或 Edge 打开本站。地址栏出现安装图标时，点击并确认安装。</dd>
        </dl>
        <p>首次从主屏幕打开时请保持联网，确认这里显示「可离线阅读」。安装后的应用与浏览器可能使用独立存储，请在常用入口下载编程包。</p>
        <p>记录只保存在本机。清除网站数据或存储不足可能导致数据丢失，请定期在<a href="#progress">我的进度</a>备份。</p>
      </section>
    </div>`
    );
  }

  function paint() {
    if (!$('pwaPanel')) return;
    const inApp = installed || standalone();
    $('pwaAdd').hidden = inApp || !prompt;
    const ready = supported && controlled() && complete;
    $('pwaStatus').textContent = ready
      ? '可离线阅读'
      : !supported || failed
        ? '离线保存不可用'
        : '正在保存讲义…';
    $('pwaStatus').classList.toggle('ready', ready);
    $('pwaHint').textContent = !secure
      ? '安装和下载编程包请使用 HTTPS 在线版。单文件版可直接阅读。'
      : !supported || failed
        ? '请联网后重试，使用新版浏览器并允许网站存储。也可在下载页保存单文件版。'
        : inApp
          ? '当前已安装。'
          : '';
    let total = 0,
      bytes = 0;
    $('pwaFiles').innerHTML = kinds
      .map((k) => {
        const specs = data.engines[k];
        const size = runSize(k);
        const done = specs.reduce((n, spec) => n + (saved.has(assetURL(k, spec).href) ? spec.size : 0), 0);
        total += size;
        bytes += done;
        const ok = size && done === size;
        const text = !size ? '尚未提供' : ok ? '已保存' : done ? '继续保存' : '保存';
        return `<div class="pwaLine">
        <div><b>${labels[k]}</b><small>${done && !ok ? mb(done) + ' / ' : ''}${mb(size)}</small></div>
        <button class="btn" aria-label="${text} · ${labels[k]}" data-pwa-file="${k}" ${!size || !ready || ok || transfer ? 'disabled' : ''}>${ok ? icon('check', 15) : ''}${text}</button>
      </div>`;
      })
      .join('');
    $('pwaSave').disabled = !transfer && (!ready || total === bytes);
    $('pwaSave').textContent = transfer ? '取消下载' : total && total === bytes ? '已全部保存' : '保存全部';
    $('pwaDelete').disabled = !bytes || !!transfer;
    $('pwaNote').textContent = status;
  }

  async function inspect() {
    if (!supported || !controlled()) return paint();
    try {
      const names = await caches.keys();
      const editions = names.filter((name) => name.startsWith(prefix + 'shell-'));
      const index = new URL('index.html', scope).href;
      // Checking keys avoids opening the multi-megabyte textbook on every launch.
      complete = false;
      for (const edition of editions) {
        const cache = await caches.open(edition);
        if ((await cache.keys(index)).length) {
          complete = true;
          break;
        }
      }
      const files = names.includes(tools) ? await (await caches.open(tools)).keys() : [];
      saved.clear();
      for (const file of files) saved.add(file.url);
      failed = !complete;
    } catch {
      failed = true;
    }
    paint();
  }

  async function save(kindsToSave) {
    if (transfer) return;
    const files = kindsToSave
      .flatMap((k) => data.engines[k].map((spec) => ({ url: assetURL(k, spec).href, spec, k })))
      .filter((file) => !saved.has(file.url));
    const task = new AbortController();
    transfer = task;
    paint();
    try {
      const cache = await caches.open(tools);
      for (const [i, { url, spec, k }] of files.entries()) {
        if (task.signal.aborted) break;
        status = `正在下载并校验 ${labels[k]} · 文件 ${i + 1} / ${files.length}（${mb(spec.size)}）`;
        paint();
        const response = await fetch(url, {
          signal: task.signal,
          integrity: 'sha256-' + spec.hash,
          cache: 'no-store',
          credentials: 'omit',
        });
        if (!response.ok) throw Error('http');
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength !== spec.size) throw Error('size');
        if (task.signal.aborted) break;
        const type = spec.name.endsWith('.js') ? 'text/javascript' : 'application/octet-stream';
        await cache.put(url, new Response(bytes, { headers: { 'Content-Type': type } }));
        saved.add(url);
      }
      status =
        kindsToSave.length === 1 && kindsToSave[0] === 'editor'
          ? '编辑器已保存。离线运行代码还需要对应的语言包。'
          : '下载完成。可以断开网络，打开「在线编程」运行相应的示例。';
    } catch (err) {
      status =
        err.name === 'QuotaExceededError'
          ? '空间不足。清理设备空间后再继续保存。'
          : '未能完成下载或文件校验。请检查网络，刷新后继续保存。';
    } finally {
      if (task.signal.aborted) status = '已取消下载，已保存的文件可以继续使用。';
      transfer = null;
      await inspect();
      if (!$('pwaPanel')) notify(status);
    }
  }

  function mountInstall() {
    $('pwaAdd').onclick = async () => {
      const choice = prompt;
      prompt = null;
      paint();
      try {
        await choice.prompt();
        await choice.userChoice;
      } catch {
        notify('请使用浏览器菜单安装。');
      }
    };
    $('pwaFiles').onclick = (e) => {
      const k = e.target.closest('[data-pwa-file]')?.dataset.pwaFile;
      if (kinds.includes(k)) save([k]);
    };
    $('pwaSave').onclick = () => (transfer ? transfer.abort() : save(kinds));
    $('pwaDelete').onclick = async () => {
      if (!confirm('移除本机的离线编程包？进度、笔记和草稿会保留。')) return;
      try {
        await caches.delete(tools);
        status = '已移除离线编程包。';
      } catch {
        status = '清理失败。请检查浏览器存储权限。';
      }
      await inspect();
    };
    paint();
    inspect();
    if (registration?.waiting && controlled()) offerUpdate();
  }

  function offerUpdate() {
    if ($('pwaUpdate')) return;
    const notice = document.createElement('div');
    notice.id = 'pwaUpdate';
    notice.className = 'box';
    notice.innerHTML =
      '<strong role="status">新版讲义与工具已就绪</strong><p>刷新前请保存正在编辑的内容。</p><div class="actions"><button class="btn primary">立即刷新</button><button class="btn">稍后</button></div>';
    document.body.appendChild(notice);
    const [refresh, dismiss] = notice.querySelectorAll('button');
    refresh.onclick = () => {
      if (!registration?.waiting) return location.reload();
      applying = true;
      registration.waiting.postMessage('activate-update');
    };
    dismiss.onclick = () => notice.remove();
  }

  function observe(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && controlled() && registration.waiting) offerUpdate();
      if (worker.state === 'redundant' && !controlled()) {
        failed = true;
        paint();
      }
    });
  }

  async function initPwa() {
    if (!supported) return;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      prompt = e;
      paint();
    });
    window.addEventListener('appinstalled', () => {
      installed = true;
      paint();
    });
    const sw = navigator.serviceWorker;
    let previous = controlled();
    sw.addEventListener('controllerchange', () => {
      if (applying) return location.reload();
      if (previous && controlled()) offerUpdate();
      previous = controlled();
      inspect();
    });
    try {
      registration = await sw.register('./sw.js', { scope: './', updateViaCache: 'none' });
      if (registration.waiting && controlled()) offerUpdate();
      observe(registration.installing);
      registration.addEventListener('updatefound', () => observe(registration.installing));
      await inspect();
    } catch {
      failed = true;
      await inspect();
    }
  }
  return { installView, mountInstall, initPwa };
})();
const { installView, mountInstall, initPwa } = studyPwa;
