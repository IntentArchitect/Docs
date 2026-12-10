function registerCshtmlRazor(hljs) {
  if (hljs.getLanguage('cshtml-razor')) return;

  hljs.registerLanguage('cshtml-razor', (() => {
    'use strict';
    return (n) => {
      const e = 'built_in';
      const s = {};
      const a = { begin: '}', className: e, endsParent: !0 };
      const i = { begin: '{', end: '}', contains: [n.QUOTE_STRING_MODE, 'self'] };
      const r = n.COMMENT('@\\*', '\\*@', { relevance: 10 });
      const g = {
        begin: '@[A-Za-z0-9\\._:-]+',
        returnBegin: !0,
        end: '(\\r|\\n|<|\\s|"|\')',
        subLanguage: 'csharp',
        contains: [
          { begin: '@', className: e },
          { begin: '\\[', end: '\\]', skip: !0 },
          { begin: '\\(', end: '\\)', skip: !0 },
        ],
        returnEnd: !0,
      };
      const t = {
        begin: '[@]{0,1}<text>',
        returnBegin: !0,
        end: '</text>',
        returnEnd: !0,
        subLanguage: 'cshtml-razor',
        contains: [
          { begin: '[@]{0,1}<text>', className: e },
          { begin: '</text>', className: e, endsParent: !0 },
        ],
      };
      const c = {
        begin: '@\\(',
        end: '\\)',
        returnBegin: !0,
        returnEnd: !0,
        subLanguage: 'csharp',
        contains: [
          { begin: '@\\(', className: e },
          { begin: '\\(', end: '\\)', subLanguage: 'csharp', contains: [n.QUOTE_STRING_MODE, 'self', t] },
          t,
          { begin: '\\)', className: e, endsParent: !0 },
        ],
      };
      const b = ((hljsInstance, extra) => {
        const attrContainer = {
          endsWithParent: !0,
          illegal: /</,
          relevance: 0,
          contains: [
            { className: 'attr', begin: '[A-Za-z0-9\\._:-]+', relevance: 0 },
            {
              begin: /=\\s*/,
              relevance: 0,
              contains: [{
                className: 'string',
                variants: [
                  { begin: /"/, end: /"/, contains: extra },
                  { begin: /'/, end: /'/, contains: extra },
                  { begin: /[^\s"'=<>`]+/ },
                ],
              }],
            },
          ],
        };
        return [
          { className: 'meta', begin: '<!DOCTYPE', end: '>', relevance: 10, contains: [{ begin: '\\[', end: '\\]' }] },
          hljsInstance.COMMENT('<!--', '-->', { relevance: 10 }),
          { begin: '<\\!\\[CDATA\\[', end: '\\]\\]>', relevance: 10 },
          { className: 'meta', begin: /<\?xml/, end: /\?>/, relevance: 10 },
          {
            className: 'tag',
            begin: '<style(?=\\s|>|$)',
            end: '>',
            keywords: { name: 'style' },
            contains: [attrContainer],
            starts: { end: '</style>', returnEnd: !0, subLanguage: ['css', 'xml'] },
          },
          {
            className: 'tag',
            begin: '<script(?=\\s|>|$)',
            end: '>',
            keywords: { name: 'script' },
            contains: [attrContainer],
            starts: { end: '</script>', returnEnd: !0, subLanguage: ['actionscript', 'javascript', 'handlebars', 'xml'] },
          },
          {
            className: 'tag',
            begin: '</?',
            end: '/?>',
            contains: [{ className: 'name', begin: /[^\/><\s]+/, relevance: 0 }, attrContainer],
          },
        ].concat(extra);
      })(n, [g, c]);

      const l = '^\\s*@(page|model|using|inherits|inject|layout)';
      const u = {
        begin: l + '[^\\r\\n{\\(]*$',
        end: '$',
        returnBegin: !0,
        returnEnd: !0,
        contains: [
          { begin: l, className: e },
          {
            variants: [
              { begin: '\\r|\\n', endsParent: !0 },
              { begin: '\\s[^\\r\\n]+', end: '$' },
              { begin: '$' },
            ],
            className: 'type',
            endsParent: !0,
          },
        ],
      };
      const d = {
        variants: [{ begin: '@\\{', end: '}' }, { begin: '@code\\s*\\{', end: '}' }],
        returnBegin: !0,
        returnEnd: !0,
        subLanguage: 'csharp',
        contains: [
          { begin: '@(code\\s*)?\\{', className: e },
          s,
          { begin: '{', end: '}', contains: ['self'], skip: !0 },
          a,
        ],
      };
      const o = {
        begin: '^\\s*@helper[\\s]*[^{]+[\\s]*{',
        returnBegin: !0,
        returnEnd: !0,
        end: '}',
        subLanguage: 'cshtml-razor',
        contains: [{ begin: '@helper', className: e }, { begin: '{', className: e }, a],
      };
      const m = [
        { begin: '@for[\\s]*\\([^{]+[\\s]*{', end: '}' },
        { begin: '@if[\\s]*\\([^{]+[\\s]*{', end: '}' },
        { begin: '@switch[\\s]*\\([^{]+[\\s]*{', end: '}' },
        { begin: '@while[\\s]*\\([^{]+[\\s]*{', end: '}' },
        { begin: '@using[\\s]*\\([^{]+[\\s]*{', end: '}' },
        { begin: '@lock[\\s]*\\([^{]+[\\s]*{', end: '}' },
        { begin: '@foreach[\\s]*\\([^{]+[\\s]*{', end: '}' },
      ];
      const N = {
        variants: m,
        returnBegin: !0,
        returnEnd: !0,
        subLanguage: 'csharp',
        contains: [
          {
            variants: m.map((x) => ({ begin: x.begin })),
            returnBegin: !0,
            contains: [
              { begin: '@', className: e },
              { variants: m.map((x) => ({ begin: x.begin.substr(1, x.begin.length - 2) })), subLanguage: 'csharp' },
              { begin: '{', className: e },
            ],
          },
          s,
          {
            variants: [
              { begin: '}[\\s]*else\\sif[\\s]*\\([^{]+[\\s]*{' },
              { begin: '}[\\s]*else[\\s]*{' },
            ],
            returnBegin: !0,
            contains: [
              { begin: '}', className: e },
              {
                variants: [
                  { begin: '[\\s]*else\\sif[\\s]*\\([^{]+[\\s]*{' },
                  { begin: '[\\s]*else[\\s]*' },
                ],
                subLanguage: 'csharp',
              },
              { begin: '{', className: e },
            ],
          },
          i,
          a,
        ],
      };
      const h = {
        begin: '@try[\\s]*{',
        end: '}',
        returnBegin: !0,
        returnEnd: !0,
        subLanguage: 'csharp',
        contains: [
          { begin: '@', className: e },
          { begin: 'try[\\s]*{', subLanguage: 'csharp' },
          {
            variants: [
              { begin: '}[\\s]*catch[\\s]*\\([^\\)]+\\)[\\s]*{' },
              { begin: '}[\\s]*finally[\\s]*{' },
            ],
            returnBegin: !0,
            contains: [
              { begin: '}', className: e },
              {
                variants: [
                  { begin: '[\\s]*catch[\\s]*\\([^\\)]+\\)[\\s]*' },
                  { begin: '[\\s]*finally[\\s]*' },
                ],
                subLanguage: 'csharp',
              },
              { begin: '{', className: e },
            ],
          },
          s,
          i,
          a,
        ],
      };
      const p = '@section[\\s]+[a-zA-Z0-9]+[\\s]*{';
      const v = [
        u,
        o,
        d,
        N,
        {
          begin: p,
          returnBegin: !0,
          returnEnd: !0,
          end: '}',
          subLanguage: 'cshtml-razor',
          contains: [{ begin: p, className: e }, i, a],
        },
        {
          begin: '@await ',
          returnBegin: !0,
          subLanguage: 'csharp',
          end: '(\\r|\\n|<|\\s)',
          contains: [{ begin: '@await ', className: e }, { begin: '[<\\r\\n]', endsParent: !0 }],
        },
        h,
        { variants: [{ begin: '@@' }, { begin: '[a-zA-Z]+@' }], skip: !0 },
        t,
        r,
        c,
        { className: 'meta', begin: '<!DOCTYPE', end: '>', relevance: 10, contains: [{ begin: '\\[' }, { end: '\\]' }] },
        { begin: '<\\!\\[CDATA\\[', end: '\\]\\]>', relevance: 10 },
      ].concat(b);

      [d, N, h].forEach((node) => {
        const rest = v.filter((entry) => entry !== node);
        const idx = node.contains.indexOf(s);
        node.contains.splice(idx, 1, ...rest);
      });

      return {
        aliases: ['cshtml', 'razor', 'razor-cshtml', 'cshtml-razor'],
        contains: v,
      };
    };
  })());
}

const LANG_LABELS = {
  cs: 'C#',
  csharp: 'C#',
  'c#': 'C#',
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  'cshtml-razor': 'Razor',
  razor: 'Razor',
  cshtml: 'Razor',
  ps: 'PowerShell',
  ps1: 'PowerShell',
  powershell: 'PowerShell',
  pwsh: 'PowerShell',
  sh: 'Shell',
  bash: 'Bash',
  zsh: 'Shell',
  cmd: 'CMD',
  bat: 'Batch',
  yml: 'YAML',
  yaml: 'YAML',
  json: 'JSON',
  jsonc: 'JSONC',
  xml: 'XML',
  html: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  sql: 'SQL',
  dockerfile: 'Dockerfile',
  plaintext: 'Text',
  text: 'Text',
};

function initCopyrightYear() {
  const yearEl = document.getElementById('ia-copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function normalizeDocfxPath(pathname) {
  return pathname
    .replace(/\/index\.html$/gi, '/')
    .replace(/\.html$/gi, '')
    .replace(/\/$/gi, '')
    .toLowerCase();
}

function syncClearableInput(form, input, clearBtn) {
  const hasValue = input.value.length > 0;
  form.classList.toggle('has-value', hasValue);
  clearBtn.hidden = !hasValue;
}

function bindClearButton(form, input, clearBtn) {
  const sync = () => syncClearableInput(form, input, clearBtn);

  input.addEventListener('input', sync);
  input.addEventListener('change', sync);

  clearBtn.addEventListener('click', () => {
    input.value = '';
    sync();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });

  sync();
  return sync;
}

function initInputClearButtons() {
  const searchForm = document.getElementById('search');
  const searchInput = document.getElementById('search-query');
  const searchClear = document.getElementById('ia-search-clear');
  if (searchForm && searchInput instanceof HTMLInputElement && searchClear instanceof HTMLButtonElement) {
    const syncSearch = bindClearButton(searchForm, searchInput, searchClear);
    window.addEventListener('pageshow', syncSearch);
  }

  const toc = document.getElementById('toc');
  if (!toc) return;

  const ensureTocFilterClear = () => {
    const filterForm = toc.querySelector('form.filter');
    if (!filterForm) return;
    const filterInput = filterForm.querySelector('input.form-control');
    if (!(filterInput instanceof HTMLInputElement)) return;

    let clearBtn = filterForm.querySelector('.ia-filter-clear');
    if (!(clearBtn instanceof HTMLButtonElement)) {
      clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'ia-clear-btn ia-filter-clear';
      clearBtn.setAttribute('aria-label', 'Clear filter');
      clearBtn.title = 'Clear filter';
      clearBtn.hidden = true;
      clearBtn.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
      filterForm.appendChild(clearBtn);
      bindClearButton(filterForm, filterInput, clearBtn);
    } else {
      syncClearableInput(filterForm, filterInput, clearBtn);
    }
  };

  ensureTocFilterClear();
  const observer = new MutationObserver(ensureTocFilterClear);
  observer.observe(toc, { childList: true, subtree: true });
}

function initSearchShortcut() {
  const kbd = document.getElementById('ia-search-kbd');
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  if (kbd) {
    kbd.textContent = isMac ? '⌘K' : 'Ctrl K';
  }

  let slashActivatedAt = 0;

  document.addEventListener('input', (e) => {
    const searchInput = document.getElementById('search-query');
    if (e.target === searchInput && slashActivatedAt && Date.now() - slashActivatedAt < 100) {
      if (searchInput.value === '/') {
        searchInput.value = '';
      }
      slashActivatedAt = 0;
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    const searchInput = document.getElementById('search-query');
    if (!searchInput || searchInput.disabled) return;

    const target = e.target;
    const inEditable = target instanceof HTMLElement && (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable
    );

    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (!inEditable && e.key === '/')) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === '/') {
        slashActivatedAt = Date.now();
      }
      window.requestAnimationFrame(() => {
        searchInput.focus();
        if (searchInput.value === '/') {
          searchInput.value = '';
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        searchInput.select();
      });
    } else if (e.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.blur();
    }
  }, true);
}

function initCodeLanguageBadges() {
  document.querySelectorAll('article pre > code').forEach((code) => {
    if (code.classList.contains('lang-mermaid') || code.classList.contains('language-mermaid')) {
      return;
    }
    const match = /\b(?:lang|language)-([^\s]+)/i.exec(code.className);
    if (!match) return;
    const raw = match[1].toLowerCase();
    const label = LANG_LABELS[raw] || raw.toUpperCase();
    const pre = code.closest('pre');
    if (pre && !pre.hasAttribute('data-lang')) {
      pre.setAttribute('data-lang', label);
    }
  });
}

function initResponsiveTables() {
  document.querySelectorAll('article table').forEach((table) => {
    if (table.classList.contains('docs-tiles') || table.closest('.ia-table-wrap')) {
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'ia-table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  });
}

function initReadProgress() {
  const bar = document.getElementById('ia-read-progress');
  if (!bar) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    if (maxScroll <= 120) {
      bar.classList.remove('is-visible');
      bar.style.setProperty('--ia-scroll-progress', '0');
      return;
    }
    const y = window.scrollY || doc.scrollTop || 0;
    const progress = Math.min(1, Math.max(0, y / maxScroll));
    bar.style.setProperty('--ia-scroll-progress', progress.toFixed(4));
    bar.classList.toggle('is-visible', y > 24);
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

function initAffixScrollSpy() {
  const affix = document.getElementById('affix');
  if (!affix) return;

  const affixContainer = affix.closest('.affix') || affix;

  const groupAffixSubheadings = () => {
    const rootList = affix.querySelector(':scope > ul');
    if (!rootList || rootList.querySelector('.ia-affix-sublist')) return;

    const items = Array.from(rootList.children).filter((el) => el.tagName === 'LI');
    let currentSectionLi = null;
    let currentSublist = null;

    for (const li of items) {
      const link = li.querySelector(':scope > a[href^="#"]');
      if (!link) continue;

      if (!link.classList.contains('link-secondary')) {
        currentSectionLi = li;
        currentSectionLi.classList.add('ia-affix-section');
        currentSublist = null;
      } else if (currentSectionLi) {
        if (!currentSublist) {
          currentSublist = document.createElement('ul');
          currentSublist.className = 'ia-affix-sublist';
          currentSectionLi.appendChild(currentSublist);
        }
        currentSublist.appendChild(li);
      }
    }
  };

  const setup = () => {
    const links = Array.from(affix.querySelectorAll('a[href^="#"]'));
    if (links.length === 0) return false;

    groupAffixSubheadings();

    const sections = Array.from(affix.querySelectorAll('li.ia-affix-section'));
    const entries = links
      .map((link) => {
        const id = decodeURIComponent(link.getAttribute('href').slice(1));
        const heading = document.getElementById(id);
        const sectionLi = link.closest('li.ia-affix-section');
        return heading ? { link, heading, sectionLi } : null;
      })
      .filter(Boolean);

    if (entries.length === 0) return false;

    let lastCurrent = null;

    const syncAffixScroll = (activeLink) => {
      const maxScroll = affixContainer.scrollHeight - affixContainer.clientHeight;
      if (maxScroll <= 0) return;

      const containerRect = affixContainer.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const linkTopInContent = affixContainer.scrollTop + (linkRect.top - containerRect.top);
      const headerEl = affix.querySelector('h5');
      const minOffset = (headerEl ? headerEl.offsetHeight : 0) + 16;
      const anchorOffset = Math.max(minOffset, affixContainer.clientHeight * 0.35);
      const target = Math.max(0, Math.min(maxScroll, linkTopInContent - anchorOffset));
      affixContainer.scrollTop = target;
    };

    const updateActive = () => {
      const doc = document.documentElement;
      const isScrollable = doc.scrollHeight > window.innerHeight + 4;
      const atBottom = isScrollable && window.scrollY > 0 && window.scrollY + window.innerHeight >= doc.scrollHeight - 4;
      const offset = 120;
      let current = atBottom ? entries[entries.length - 1] : null;
      if (!atBottom) {
        for (const entry of entries) {
          if (entry.heading.getBoundingClientRect().top <= offset) {
            current = entry;
          } else {
            break;
          }
        }
      }
      const activeSection = current?.sectionLi || null;
      for (const section of sections) {
        section.classList.toggle('is-expanded', section === activeSection);
      }
      for (const entry of entries) {
        entry.link.classList.toggle('ia-affix-active', entry === current);
      }
      if (current !== lastCurrent) {
        lastCurrent = current;
        if (current) {
          syncAffixScroll(current.link);
        }
      }
    };

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          ticking = false;
          updateActive();
        });
      }
    }, { passive: true });
    window.addEventListener('hashchange', () => {
      window.requestAnimationFrame(updateActive);
    });
    window.addEventListener('resize', () => {
      if (lastCurrent) {
        syncAffixScroll(lastCurrent.link);
      }
    }, { passive: true });
    updateActive();
    return true;
  };

  if (setup()) return;

  const observer = new MutationObserver(() => {
    if (setup()) {
      observer.disconnect();
    }
  });
  observer.observe(affix, { childList: true, subtree: true });
}

function isZoomableImage(img) {
  if (!(img instanceof HTMLImageElement)) return false;
  if (
    img.classList.contains('no-lightbox') ||
    img.closest('.ia-overview .icon, .link-tiles, h1, h2, h3, h4, h5, h6, a:not(.featherlight-image)')
  ) {
    return false;
  }
  if (img.closest('.ia-hero-showcase')) return true;
  if (img.complete && img.naturalWidth > 0 && img.naturalWidth <= 64 && img.naturalHeight <= 64) {
    return false;
  }
  return true;
}

function initOffcanvasPolish() {
  const offcanvasEl = document.getElementById('tocOffcanvas');
  if (!offcanvasEl) return;

  offcanvasEl.addEventListener('shown.bs.offcanvas', () => {
    const closeBtn = offcanvasEl.querySelector('.ia-offcanvas-close');
    if (closeBtn instanceof HTMLElement) {
      closeBtn.focus({ preventScroll: true });
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && offcanvasEl.classList.contains('show')) {
      const closeBtn = offcanvasEl.querySelector('[data-bs-dismiss="offcanvas"]');
      if (closeBtn instanceof HTMLElement) {
        closeBtn.click();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && offcanvasEl.classList.contains('show')) {
      const closeBtn = offcanvasEl.querySelector('[data-bs-dismiss="offcanvas"]');
      if (closeBtn instanceof HTMLElement) {
        closeBtn.click();
      }
    }
  }, { passive: true });
}

function initLightbox() {
  const overlay = document.createElement('div');
  overlay.className = 'ia-lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-label', 'Image preview');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'ia-lightbox-close';
  closeBtn.setAttribute('aria-label', 'Close image preview');
  closeBtn.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';

  const previewImg = document.createElement('img');
  previewImg.className = 'ia-lightbox-img';
  previewImg.alt = '';

  const caption = document.createElement('div');
  caption.className = 'ia-lightbox-caption';

  overlay.append(closeBtn, previewImg, caption);
  document.body.appendChild(overlay);

  let lastFocused = null;

  const close = () => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  const open = (src, altText) => {
    lastFocused = document.activeElement;
    previewImg.src = src;
    previewImg.alt = altText || '';
    const cleanAlt = (altText || '').trim();
    const showCaption = cleanAlt && cleanAlt.toLowerCase() !== 'alt text' && !cleanAlt.includes('/');
    caption.textContent = showCaption ? cleanAlt : '';
    caption.style.display = showCaption ? 'block' : 'none';
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  };

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      close();
    }
  });

  const markZoomable = (img) => {
    if (isZoomableImage(img)) {
      img.classList.add('ia-zoomable');
    } else {
      img.classList.remove('ia-zoomable');
    }
  };

  document.querySelectorAll('article img').forEach((img) => {
    if (img.complete) {
      markZoomable(img);
    } else {
      img.addEventListener('load', () => markZoomable(img), { once: true });
    }
  });

  const article = document.querySelector('article');
  if (!article) return;

  article.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const feather = target.closest('a.featherlight-image[data-featherlight]');
    if (feather) {
      e.preventDefault();
      const targetSrc = feather.getAttribute('data-featherlight');
      if (targetSrc) {
        open(targetSrc, feather.getAttribute('title') || '');
      }
      return;
    }

    const img = target.closest('img');
    if (img && isZoomableImage(img)) {
      e.preventDefault();
      open(img.currentSrc || img.src, img.getAttribute('alt') || '');
    }
  });
}

function initTocNavigation() {
  const tocrelMeta = document.querySelector('meta[name="docfx:tocrel"]');
  if (!tocrelMeta) return;

  const tocrel = tocrelMeta.getAttribute('content');
  if (!tocrel) return;

  const tocJsonUrl = new URL(tocrel.replace(/\.html$/i, '.json'), window.location.href);
  const currentPathKey = normalizeDocfxPath(window.location.pathname);

  const resolveTocUrl = (href, base = tocJsonUrl) => {
    try {
      const url = new URL(href, base);
      return {
        href: url.href,
        pathKey: normalizeDocfxPath(url.pathname),
        hash: url.hash.toLowerCase(),
      };
    } catch {
      return null;
    }
  };

  const treeContainsPath = (items, targetKey) => {
    if (!Array.isArray(items)) return false;
    for (const item of items) {
      if (item.href) {
        const info = resolveTocUrl(item.href);
        if (info && !info.hash && info.pathKey === targetKey) {
          return true;
        }
      }
      if (item.items && treeContainsPath(item.items, targetKey)) {
        return true;
      }
    }
    return false;
  };

  const flattenSection = (items, out = [], seen = new Set()) => {
    if (!Array.isArray(items)) return out;
    for (const item of items) {
      if (item.href) {
        const info = resolveTocUrl(item.href);
        const coveredByDescendant = info && item.items && treeContainsPath(item.items, info.pathKey);
        if (info && !info.hash && !coveredByDescendant && !seen.has(info.pathKey)) {
          seen.add(info.pathKey);
          out.push({
            name: item.name || '',
            href: info.href,
            pathKey: info.pathKey,
          });
        }
      }
      if (item.items) {
        flattenSection(item.items, out, seen);
      }
    }
    return out;
  };

  const updateActiveTopNav = (rootSection) => {
    const activeSectionName = rootSection?.name?.trim().toLowerCase() || '';
    const currentHash = window.location.hash.toLowerCase();
    document.querySelectorAll('.ia-top-nav .nav-link[data-toc-section]').forEach((link) => {
      const targetSection = (link.getAttribute('data-toc-section') || '').trim().toLowerCase();
      let isMatch = Boolean(activeSectionName && targetSection === activeSectionName);
      if (!isMatch && currentHash) {
        const linkHref = link.getAttribute('href');
        const info = linkHref ? resolveTocUrl(linkHref, window.location.href) : null;
        if (info && info.pathKey === currentPathKey && info.hash === currentHash) {
          isMatch = true;
        }
      }
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const createNavBlock = (type, label, entry) => {
    const wrapper = document.createElement('div');
    wrapper.className = type;

    const span = document.createElement('span');
    const icon = document.createElement('i');
    icon.className = type === 'prev' ? 'bi bi-chevron-left' : 'bi bi-chevron-right';
    icon.setAttribute('aria-hidden', 'true');

    if (type === 'prev') {
      span.append(icon, document.createTextNode(' ' + label));
    } else {
      span.append(document.createTextNode(label + ' '), icon);
    }

    const link = document.createElement('a');
    link.href = entry.href;
    link.rel = type;
    link.textContent = entry.name;

    wrapper.append(span, link);
    return wrapper;
  };

  const docsHomeUrl = new URL('index.html', tocJsonUrl);
  const docsHomeKey = normalizeDocfxPath(docsHomeUrl.pathname);

  const findBreadcrumbTrail = (items, targetKey) => {
    if (!Array.isArray(items)) return null;
    for (const item of items) {
      if (item.items) {
        const childTrail = findBreadcrumbTrail(item.items, targetKey);
        if (childTrail) {
          return [item, ...childTrail];
        }
      }
      if (item.href) {
        const info = resolveTocUrl(item.href);
        if (info && !info.hash && info.pathKey === targetKey) {
          return [item];
        }
      }
    }
    return null;
  };

  const nextContainer = document.getElementById('nextArticle');
  const breadcrumbEl = document.getElementById('breadcrumb');
  const prevLabel = document.querySelector('meta[name="loc:prevArticle"]')?.getAttribute('content') || 'Previous';
  const nextLabel = document.querySelector('meta[name="loc:nextArticle"]')?.getAttribute('content') || 'Next';

  let tocData = null;
  let rootSection = null;

  const observer = nextContainer
    ? new MutationObserver(() => {
        applyNextArticle();
      })
    : null;

  const breadcrumbObserver = breadcrumbEl
    ? new MutationObserver(() => {
        if (!tocData) return;
        const onlyCustomTrail =
          breadcrumbEl.children.length === 1 &&
          breadcrumbEl.firstElementChild?.classList.contains('ia-breadcrumb-trail');
        if (currentPathKey === docsHomeKey) {
          if (breadcrumbEl.childElementCount > 0 || !breadcrumbEl.hidden) {
            applyBreadcrumb();
          }
        } else if (!onlyCustomTrail) {
          applyBreadcrumb();
        }
      })
    : null;

  function applyBreadcrumb() {
    if (!breadcrumbEl || !tocData) return;

    breadcrumbObserver?.disconnect();

    if (currentPathKey === docsHomeKey) {
      breadcrumbEl.replaceChildren();
      breadcrumbEl.hidden = true;
      breadcrumbObserver?.observe(breadcrumbEl, { childList: true });
      return;
    }

    const rootItems = Array.isArray(tocData.items) ? tocData.items : [];
    const trail = findBreadcrumbTrail(rootItems, currentPathKey);
    const fallbackTitle = document.querySelector('article h1')?.textContent?.trim();
    if ((!trail || trail.length === 0) && !fallbackTitle) {
      breadcrumbEl.replaceChildren();
      breadcrumbEl.hidden = true;
      breadcrumbObserver?.observe(breadcrumbEl, { childList: true });
      return;
    }

    const ol = document.createElement('ol');
    ol.className = 'breadcrumb ia-breadcrumb-trail';

    const homeLi = document.createElement('li');
    homeLi.className = 'breadcrumb-item';
    const homeLink = document.createElement('a');
    homeLink.href = docsHomeUrl.href;
    const homeIcon = document.createElement('i');
    homeIcon.className = 'bi bi-house-door';
    homeIcon.setAttribute('aria-hidden', 'true');
    const homeText = document.createElement('span');
    homeText.textContent = 'Docs';
    homeLink.append(homeIcon, homeText);
    homeLi.appendChild(homeLink);
    ol.appendChild(homeLi);

    const items = trail && trail.length > 0
      ? trail
      : [{ name: fallbackTitle, href: null }];

    items.forEach((entry, index) => {
      const isLast = index === items.length - 1;
      const li = document.createElement('li');
      li.className = isLast ? 'breadcrumb-item active' : 'breadcrumb-item';
      if (isLast) {
        li.setAttribute('aria-current', 'page');
        const span = document.createElement('span');
        span.textContent = entry.name || '';
        li.appendChild(span);
      } else if (entry.href) {
        const info = resolveTocUrl(entry.href);
        if (info) {
          const link = document.createElement('a');
          link.href = info.href;
          link.textContent = entry.name || '';
          li.appendChild(link);
        } else {
          const span = document.createElement('span');
          span.className = 'ia-breadcrumb-folder';
          span.textContent = entry.name || '';
          li.appendChild(span);
        }
      } else {
        const span = document.createElement('span');
        span.className = 'ia-breadcrumb-folder';
        span.textContent = entry.name || '';
        li.appendChild(span);
      }
      ol.appendChild(li);
    });

    breadcrumbEl.hidden = false;
    breadcrumbEl.replaceChildren(ol);
    breadcrumbObserver?.observe(breadcrumbEl, { childList: true });
  }

  function applyNextArticle() {
    if (!nextContainer || !tocData) return;
    if (!rootSection) {
      observer?.disconnect();
      return;
    }

    const entries = flattenSection([rootSection]);
    const idx = entries.findIndex((entry) => entry.pathKey === currentPathKey);
    const prev = idx > 0 ? entries[idx - 1] : null;
    const next = idx >= 0 && idx < entries.length - 1 ? entries[idx + 1] : null;

    observer?.disconnect();
    nextContainer.replaceChildren();
    if (prev) nextContainer.appendChild(createNavBlock('prev', prevLabel, prev));
    if (next) nextContainer.appendChild(createNavBlock('next', nextLabel, next));
  }

  if (nextContainer && observer) {
    observer.observe(nextContainer, { childList: true });
  }
  if (breadcrumbEl && breadcrumbObserver) {
    breadcrumbObserver.observe(breadcrumbEl, { childList: true });
  }

  fetch(tocJsonUrl.href)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data) return;
      tocData = data;
      const rootItems = Array.isArray(tocData.items) ? tocData.items : [];
      rootSection = rootItems.find((item) => treeContainsPath([item], currentPathKey)) || null;

      updateActiveTopNav(rootSection);
      window.addEventListener('hashchange', () => updateActiveTopNav(rootSection));

      applyBreadcrumb();

      if (nextContainer && nextContainer.childElementCount > 0) {
        applyNextArticle();
      }
    })
    .catch(() => {});
}

export default {
  iconLinks: [
    {
      icon: 'globe2',
      href: 'https://intentarchitect.com',
      title: 'Intent Architect Website',
    },
    {
      icon: 'github',
      href: 'https://github.com/IntentArchitect',
      title: 'Intent Architect on GitHub',
    },
  ],
  anchors: {
    visible: 'hover',
    icon: '#',
  },
  showLightbox: () => false,
  configureHljs: (hljs) => {
    registerCshtmlRazor(hljs);
  },
  start: () => {
    initCopyrightYear();
    initInputClearButtons();
    initSearchShortcut();
    initCodeLanguageBadges();
    initResponsiveTables();
    initReadProgress();
    initAffixScrollSpy();
    initOffcanvasPolish();
    initLightbox();
    initTocNavigation();
  },
};
