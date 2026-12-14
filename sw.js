// Offline edition for the study site. web/pwa.py replaces only this inventory.
// build:start
const BUILD = {
  "id": "5b2c90568d1f99141d05",
  "core": {
    "index.html": "sha256-pv107pHwpmYqatpyPYmk50CZQwawM/2tY+sZQbsdVAM=",
    "manifest.webmanifest": "sha256-YZchfeWrPFLayQ159vo8N534sFM56qX67OcZEDMe3qs=",
    "manifest.zh-Hant.webmanifest": "sha256-zHrL0CLwQO4JKX+hSj18ppOikLqtX9sxJ2tNYAso3DY=",
    "manifest.en.webmanifest": "sha256-vQw0vurI6zhBSZdtHe0jZzgVkyeVXC+iHuDM8S4SMl8=",
    "icons/apple-touch-icon.png": "sha256-PImhbMr9fSYB/9Sq0wgPB+wctVpq/lED4cMGvjVkYcc=",
    "icons/icon-192.png": "sha256-0u3ycgu2DwT4Pko/ViItzt2G8glCOq1ktilwsAwwZug=",
    "icons/icon-512.png": "sha256-LqPMcs0pe9wugFYqQHZxI0OByheQC7zlVmYU23sx54E=",
    "icons/maskable-512.png": "sha256-HdGBdOqbBcakXaswP0a3HChY5VCDFlszDz6EGNeTU/E="
  },
  "tools": [
    "playground/c/worker.js?v=kpXTGpP3VVZDCiHu",
    "playground/c/runtime-manifest.v1.json?v=FCCAjQOR%2Fy2KL98q",
    "playground/c/memfs.wasm.bin?v=y8qeJ86vvKhAYDo5",
    "playground/c/clang.wasm.bin?v=sRdEONmme3%2FxHmI1",
    "playground/c/lld.wasm.bin?v=%2BEKptd88bTJvAmC%2F",
    "playground/c/sysroot.tar.bin?v=GV6Ag7rOG6%2BGAU8T",
    "playground/py/worker.js?v=gaLN1hNw%2BTRjd1D0",
    "playground/py/pyodide.js.bin?v=q5%2BCnSAmqk7PKKz2",
    "playground/py/pyodide.asm.js.bin?v=Azb%2FDsj84krbxnHG",
    "playground/py/pyodide.asm.wasm.bin?v=iU3u6FHdjIpl48Es",
    "playground/py/python_stdlib.zip?v=cf7hf4imJg7IycfA",
    "playground/py/numpy-lock.json?v=BUxC5BXIzjEsILkE",
    "playground/py/numpy.whl?v=PbPE8%2BBEj01iqFwm",
    "playground/editor/editor.js?v=qtdn7rpNjuQCM69w"
  ]
};
// build:end
const scope = new URL(self.registration.scope);
const prefix = 'unsw.csai:' + scope.pathname + ':v2:';
const shell = prefix + 'shell-' + BUILD.id;
const tools = prefix + 'tools';
const toolURLs = new Set(BUILD.tools.map((name) => new URL(name, scope).href));
const core = new Map(Object.keys(BUILD.core).map((name) => [new URL(name, scope).pathname, name]));
core.set(scope.pathname, 'index.html');

self.addEventListener('install', (event) => {
  // A partial Pages rollout must never replace the last complete edition.
  event.waitUntil(
    (async () => {
      const cache = await caches.open(shell);
      const requests = Object.entries(BUILD.core).map(
        ([path, integrity]) => new Request(new URL(path, scope), { cache: 'reload', integrity }),
      );
      await cache.addAll(requests);
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix + 'shell-') && name !== shell) await caches.delete(name);
      }
      if (await caches.has(tools)) {
        const cache = await caches.open(tools);
        for (const request of await cache.keys()) {
          if (!toolURLs.has(request.url)) await cache.delete(request);
        }
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin || request.headers.has('range')) return;
  const name = core.get(url.pathname);
  const optional = toolURLs.has(url.href);
  if (!name && !optional) return;
  const key = name ? new URL(name, scope).href : url.href;
  event.respondWith(
    caches
      .match(key, { cacheName: name ? shell : tools })
      .catch(() => undefined)
      .then((stored) => stored || fetch(request)),
  );
});
