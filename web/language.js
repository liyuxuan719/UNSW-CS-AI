// Only static, build-generated scripts can be selected. Never run translation data as JavaScript.
const edition = (() => {
  const preference = 'unsw-cs-ai.language.v1';
  const locales = ['zh-Hans', 'zh-Hant', 'en'];
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  const aliases = new Map([
    ['zh-CN', 'zh-Hans'],
    ['zh-TW', 'zh-Hant'],
    ['zh-HK', 'zh-Hant'],
    ['en-AU', 'en'],
  ]);
  let lang = aliases.get(requested) || requested;
  try {
    if (!locales.includes(lang)) lang = localStorage.getItem(preference);
    else localStorage.setItem(preference, lang);
  } catch {
    /* Private windows can still use the URL. */
  }
  if (!locales.includes(lang)) lang = 'zh-Hans';

  const en = lang === 'en';
  const tr = lang === 'zh-Hant';
  const text = (simplified, traditional, english) => (en ? english : tr ? traditional : simplified);
  document.documentElement.lang = lang;
  const el = (id) => document.getElementById(id);
  const select = el('language');
  select.value = lang;
  const name = text('切换语言', '切換語言', 'Change language');
  select.setAttribute('aria-label', name);
  select.title = name;
  el('languageName').textContent = select.selectedOptions[0].text;
  document.querySelector('.skip').textContent = text('跳到正文', '跳到正文', 'Skip to content');
  el('homecrumb').textContent = text('学习空间', '學習空間', 'Study space');
  el('menu').setAttribute('aria-label', text('打开菜单', '開啟選單', 'Open menu'));
  el('theme').title = text('切换深浅主题', '切換深淺主題', 'Switch theme');
  el('side').setAttribute('aria-label', text('学习导航', '學習導覽', 'Study navigation'));
  el('searchOpen').setAttribute('aria-label', text('搜索全站', '搜尋全站', 'Search the site'));
  el('search').setAttribute('aria-label', text('关键词', '關鍵字', 'Keyword'));
  el('search').placeholder = text(
    '搜索章节、术语、报错或课程代码…',
    '搜尋章節、術語、錯誤訊息或課程代碼…',
    'Search chapters, terms, errors or courses…',
  );
  document.querySelector('#find button').textContent = text('关闭', '關閉', 'Close');
  el('searchBox').setAttribute('aria-label', el('searchOpen').getAttribute('aria-label'));
  const footer = document.querySelector('footer');
  footer.firstChild.textContent =
    text('非官方中文预习资料', '非官方中文預習資料', 'Independent study guide') +
    ' · UNSW Sydney 3778 / COMPI1 ';
  footer.querySelector('a').textContent = text('反馈问题', '回報問題', 'Report an issue') + ' ↗';
  el('illustration').content.querySelector('title').textContent = text(
    '书本上的笔记本电脑、铅笔和咖啡杯',
    '書本上的筆記型電腦、鉛筆與咖啡杯',
    'Laptop, pencil and coffee on a stack of books',
  );
  if (en) {
    document.querySelector('meta[name=description]').content =
      'An independent UNSW Computer Science and AI study guide with 36 chapters, an in-browser editor, practice questions and interactive labs.';
  } else if (tr) {
    document.querySelector('meta[name=description]').content =
      '給 UNSW 計算機科學與人工智慧方向新生的非官方學習手冊。提供 36 章講義、程式編輯器、題庫與互動實驗。';
  }
  if (lang !== 'zh-Hans') {
    document.querySelector('link[rel=manifest]').href = './manifest.' + lang + '.webmanifest';
    document.querySelector('meta[name=apple-mobile-web-app-title]').content = text(
      'CS 自习室',
      'CS 自習室',
      'CS Study',
    );
  }

  // Keep the same hash, including links sent by users in other languages.
  const transientKey = 'unsw-cs-ai.change-language';
  select.addEventListener('change', () => {
    const next = select.value;
    if (!locales.includes(next) || lang === next) return;
    const target = new URL(location.href);
    target.searchParams.set('lang', next);
    try {
      localStorage.setItem(preference, next);
      const article = document.querySelector('.prose');
      const headings = article ? [...article.querySelectorAll('h2,h3,h4')] : [];
      const above = headings.filter((el) => el.getBoundingClientRect().top <= 120).at(-1);
      const section = above || article;
      const portion =
        section && scrollY > 0
          ? (120 - section.getBoundingClientRect().top) /
            Math.max(
              1,
              (headings[headings.indexOf(above) + 1]?.offsetTop ?? article.offsetTop + article.offsetHeight) -
                section.offsetTop,
            )
          : 0;
      const picked = document.querySelector('[data-pick]:disabled svg')?.closest('[data-pick]');
      const change = {
        target: target.href,
        anchor: above?.id,
        portion,
        at: Date.now(),
        pick: picked?.dataset.pick,
        opened: !!document.querySelector('.v2-pad details[open]'),
        practice: study.session(),
        step,
      };
      sessionStorage.setItem(transientKey, JSON.stringify(change));
    } catch {
      /* Progress is still available whenever site storage is enabled. */
    }
    location.replace(target.href);
  });
  window.addEventListener('pageshow', () => {
    select.value = lang;
  });
  let restore;
  try {
    const change = JSON.parse(sessionStorage.getItem(transientKey));
    sessionStorage.removeItem(transientKey);
    if (change?.target === location.href && Date.now() - change.at < 60000) restore = change;
  } catch {}

  function ready() {
    if (!restore) return;
    if (restore.opened && document.querySelector('.v2-pad details'))
      document.querySelector('.v2-pad details').open = true;
    if (restore.portion) {
      const section = el(restore.anchor) || document.querySelector('.prose');
      if (!section) return;
      const article = document.querySelector('.prose');
      const headings = [...article.querySelectorAll('h2,h3,h4')];
      const next = headings[headings.indexOf(section) + 1];
      const height = (next?.offsetTop ?? article.offsetTop + article.offsetHeight) - section.offsetTop;
      window.scrollBy(0, section.getBoundingClientRect().top + height * restore.portion - 120);
    }
  }

  function loadData(base) {
    if (lang === 'zh-Hans') return base;
    const fields = JSON.parse(el('data-' + lang).textContent);
    for (const [slug, html] of Object.entries(fields.book)) {
      const shared = base.book[slug].match(/<math\b[\s\S]*?<\/math>|<pre\b[\s\S]*?<\/pre>/g) || [];
      fields.book[slug] = html.replace(/\x01(\d+)\x01/g, (_, index) => shared[+index]);
    }
    return Object.assign(base, fields);
  }
  return { lang, en, loadData, ready, pick: restore?.pick, practice: restore?.practice, step: restore?.step };
})();

const startStudySite = document.createElement('script');
startStudySite.textContent = document.getElementById('app-' + edition.lang).textContent;
document.body.appendChild(startStudySite);
edition.ready();
