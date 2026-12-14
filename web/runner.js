// All asset requests are made here before sending a job to the isolated frame.
// The runner receives text, never a URL or code embedded in HTML.
const runBase = new URL(
  'playground/',
  location.protocol === 'file:' ? 'https://liyuxuan719.github.io/UNSW-CS-AI/' : location.href,
);
const assetURL = (lang, spec) => {
  const url = new URL(lang + '/' + spec.name, runBase);
  url.searchParams.set('v', spec.hash.slice(0, 16));
  return url;
};
const runSize = (lang) => data.engines[lang].reduce((total, spec) => total + spec.size, 0);
const sizeText = (lang) => Math.ceil(runSize(lang) / 1e6) + ' MB';
let cachedEngine;
let loadingEditor;
function loadEditor() {
  if (window.createStudyEditor) return Promise.resolve();
  if (loadingEditor) return loadingEditor;
  const script = document.createElement('script');
  const spec = data.engines.editor[0];
  if (!spec) return Promise.reject(new Error('编辑器尚未构建'));
  script.src = assetURL('editor', spec);
  script.integrity = 'sha256-' + spec.hash;
  script.crossOrigin = 'anonymous';
  script.referrerPolicy = 'no-referrer';
  loadingEditor = new Promise((resolve, reject) => {
    script.onload = () => {
      if (window.createStudyEditor) resolve();
      else reject(new Error('编辑器不可用'));
    };
    script.onerror = () => {
      loadingEditor = null;
      reject(new Error('离线文本模式'));
    };
    document.head.appendChild(script);
  });
  return loadingEditor;
}

async function fetchEngine(lang, signal, show) {
  if (cachedEngine?.lang === lang) return cachedEngine;
  cachedEngine = null;
  const specs = data.engines[lang];
  if (!specs.length) throw Error('该语言的运行文件尚未构建。');
  if (!window.crypto?.subtle || !window.WebAssembly || !window.Worker || !window.DecompressionStream)
    throw Error('请用新版 Chrome、Edge、Firefox 或 Safari 打开 HTTPS 学习站。');
  const total = runSize(lang),
    assets = {};
  let received = 0;
  await Promise.all(
    specs.map(async (spec) => {
      const response = await fetch(assetURL(lang, spec), {
        cache: 'force-cache',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal,
      });
      if (!response.ok) throw Error('运行文件下载失败（HTTP ' + response.status + '）。请刷新页面后重试。');
      const file = new Uint8Array(spec.size);
      const reader = response.body.getReader();
      let n = 0;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        if (n + value.length > spec.size) throw Error('运行文件大小不符，请刷新页面后重试。');
        file.set(value, n);
        n += value.length;
        received += value.length;
        show(received, total);
      }
      const digest = await crypto.subtle.digest('SHA-256', file);
      const hash = btoa(String.fromCharCode(...new Uint8Array(digest)));
      if (n !== spec.size || hash !== spec.hash) throw Error('文件完整性检查失败，请刷新页面后重试。');
      assets[spec.name] = file.buffer;
    }),
  );
  if (signal.aborted) throw new Error('已取消');
  const source = new TextDecoder().decode(assets['worker.js']);
  delete assets['worker.js'];
  cachedEngine = { lang, source, assets };
  return cachedEngine;
}

// This function's source is appended to the language adapter in a fresh Worker.
// Keep the communication port private. Batch tiny writes and bound each run's output.
function workOnce() {
  self.onmessage = async (event) => {
    self.onmessage = null;
    const port = event.ports[0];
    const send = port.postMessage.bind(port);
    const limit = 64 * 1024;
    let used = 0,
      ended = false,
      pending = '',
      stream = '';
    const flush = () => {
      if (pending) send({ type: stream, text: pending });
      pending = '';
    };
    const finish = (type, detail = {}) => {
      if (ended) return;
      ended = true;
      flush();
      send({ type, ...detail });
    };
    function emit(type, text) {
      if (ended) return;
      text = String(text);
      if (type === 'phase') {
        flush();
        send({ type, text: text.slice(0, 160) });
        return;
      }
      if (type !== stream) {
        flush();
        stream = type;
      }
      pending += text.slice(0, limit - used);
      used += text.length;
      if (used > limit) {
        finish('limit');
        throw new Error('Output limit');
      }
      if (pending.length >= 2048) flush();
    }
    try {
      const exit = await runProgram(event.data, emit);
      finish('exit', { exit });
    } catch (error) {
      finish('failure', { text: String(error?.message || error).slice(0, 1600) });
    }
  };
}

// In the opaque-origin iframe the Worker cannot open the host's DOM, cookies
// or storage. Its inherited policy also prevents network requests by user code.
function launchInFrame() {
  let worker;
  addEventListener('message', function start(event) {
    if (event.source !== parent || !event.ports.length) return;
    removeEventListener('message', start);
    const port = event.ports[0];
    const { script, job } = event.data;
    try {
      const url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
      worker = new Worker(url);
      URL.revokeObjectURL(url);
      const forward = new MessageChannel();
      forward.port1.onmessage = (e) => port.postMessage(e.data);
      worker.onerror = (e) => {
        port.postMessage({ type: 'failure', text: e.message || '浏览器未能启动运行环境。' });
      };
      worker.postMessage(job, [forward.port2, ...Object.values(job.assets)]);
    } catch (error) {
      port.postMessage({ type: 'failure', text: String(error) });
    }
  });
  addEventListener('pagehide', () => worker?.terminate());
}
// Translate messages from the bundled workers, never the student's program output.
function workerLabel(text) {
  for (const [raw, translated] of Object.entries(data.workerMessages || {})) {
    if (text?.startsWith(raw)) return translated + text.slice(raw.length);
  }
  return text;
}
function executeStudyCode(lang, job, onState, onOutput, onFinish) {
  const controller = new AbortController();
  let frame,
    port,
    alarm,
    done = false,
    messageCount = 0;
  const finish = (type, value) => {
    if (done) return;
    done = true;
    clearTimeout(alarm);
    controller.abort();
    port?.close();
    frame?.remove();
    onFinish(type, value);
  };
  function timeout(seconds, text) {
    clearTimeout(alarm);
    alarm = setTimeout(() => finish('timeout', text), seconds * 1000);
  }
  timeout(120, '下载超时。请确认网络正常后重试。');
  let previous = -1;
  onState('正在准备运行环境');
  fetchEngine(lang, controller.signal, (got, total) => {
    const pct = Math.floor((100 * got) / total);
    if (done || previous === pct) return;
    previous = pct;
    onState('加载环境 ' + pct + '%', pct);
  })
    .then((engine) => {
      if (done) return;
      onState('正在启动');
      timeout(45, '运行环境启动或编译超时。请减少代码量或换用电脑重试。');
      const channel = new MessageChannel();
      port = channel.port1;
      port.onmessage = (event) => {
        if (done) return;
        const { type, text: rawText, exit } = event.data;
        const text = type === 'phase' || type === 'failure' ? workerLabel(rawText) : rawText;
        if (++messageCount > 1600) return finish('limit');
        if (type === 'phase') {
          onState(text);
          if (text.startsWith('正在运行'))
            timeout(8, '运行超过 8 秒，已停止。请检查循环是否有结束条件，输入是否足够。');
        } else if (type === 'stdout' || type === 'stderr') onOutput(type, text);
        else if (type === 'exit') finish('exit', exit);
        else if (type === 'limit') finish('limit');
        else finish('failure', text || '无法运行，请重试。');
      };
      frame = document.createElement('iframe');
      frame.hidden = true;
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('title', '代码运行隔离环境');
      const policy =
        "default-src 'none'; base-uri 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: data:; connect-src blob: data:; worker-src blob:; child-src blob:; form-action 'none'";
      frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${policy}"><script>(${launchInFrame.toString()})()<\/script>`;
      frame.onload = () => {
        if (done) return;
        const script = engine.source + '\n;(' + workOnce.toString() + ')();';
        frame.contentWindow.postMessage({ script, job: { ...job, assets: engine.assets } }, '*', [
          channel.port2,
        ]);
      };
      document.body.appendChild(frame);
    })
    .catch((error) => {
      if (done) return;
      const msg =
        error instanceof TypeError
          ? '未能下载运行文件。请检查网络，或从在线学习站重试。'
          : String(error.message || error);
      finish('failure', msg);
    });
  return () => finish('stop');
}
