import type { LeafView } from '../data/types';
import { currentLanguage, localized, onLanguage, setLanguage, t } from '../i18n';

export interface ChromeOptions {
  onSearch: (leaf: LeafView) => void;
  onOverview: () => void;
  onReset: () => void;
  onCrumb: (kind: string, id: string) => void;
  onHelp?: () => void;
  leaves: LeafView[];
  isDemo?: boolean;
}

export function mountChrome(root: HTMLElement, options: ChromeOptions) {
  root.className = 'chrome';
  root.innerHTML = `
    <header class="top-bar">
      <div class="brand" data-testid="brand" data-action="logo" role="button" tabindex="0" aria-label="Genome Eclipse Overview">
        <span class="logo-mark">◎</span>
        <strong class="logo-text">GENOME ECLIPSE</strong>
        ${options.isDemo ? '<span class="demo-pill" title="示範模式：隨機範例等級・非真實資料">DEMO 範例等級・非真實資料</span>' : ''}
      </div>

      <div class="search-box" data-testid="search-box">
        <div class="search-input-wrap">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="search" data-testid="search-input" data-i18n-placeholder="chrome.search" autocomplete="off" aria-label="Search jobs" />
          <kbd class="search-shortcut" aria-hidden="true">/</kbd>
        </div>
        <ul class="search-results" hidden role="listbox"></ul>
      </div>

      <div class="top-actions desktop-actions">
        <button type="button" class="icon-btn" data-testid="btn-overview" data-action="overview" title="總覽 / Overview" aria-label="Overview">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
        </button>
        <button type="button" class="icon-btn" data-testid="btn-reset" data-action="reset" title="重設相機 / Reset Camera" aria-label="Reset Camera">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
        </button>
        <button type="button" class="icon-btn" data-testid="btn-lang" data-action="toggle-lang" title="切換語言 / Switch Language" aria-label="Language">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
          <span class="lang-text">${currentLanguage() === 'zh-TW' ? '繁' : 'EN'}</span>
        </button>
        <button type="button" class="icon-btn" data-testid="btn-help" data-action="help" title="新手教學 / Tutorial" aria-label="Help">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        </button>
      </div>

      <div class="mobile-menu-wrap">
        <button type="button" class="icon-btn mobile-more-btn" data-testid="btn-mobile-more" data-action="mobile-more" aria-label="More actions">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
        </button>
        <div class="mobile-dropdown" hidden>
          <button type="button" data-action="overview"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg> <span data-i18n="chrome.overview">總覽</span></button>
          <button type="button" data-action="reset"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg> <span data-i18n="chrome.reset">重設</span></button>
          <button type="button" data-action="toggle-lang"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle></svg> <span>${currentLanguage() === 'zh-TW' ? 'Switch to English' : '切換為繁體中文'}</span></button>
          <button type="button" data-action="help"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path></svg> <span data-i18n="chrome.help">新手導覽</span></button>
        </div>
      </div>
    </header>

    <div class="breadcrumbs-row">
      <nav class="crumbs-pill" data-testid="breadcrumbs" aria-label="Breadcrumbs"></nav>
    </div>
  `;

  const input = root.querySelector('input') as HTMLInputElement;
  const list = root.querySelector('.search-results') as HTMLUListElement;
  const crumbs = root.querySelector('.crumbs-pill') as HTMLElement;
  const mobileDropdown = root.querySelector('.mobile-dropdown') as HTMLElement;
  let activeIndex = -1;

  function apply() {
    root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
      if (node.dataset.i18n) node.textContent = t(node.dataset.i18n);
    });
    input.placeholder = t('chrome.search');
    const langSpan = root.querySelector('.lang-text');
    if (langSpan) langSpan.textContent = currentLanguage() === 'zh-TW' ? '繁' : 'EN';
  }

  function closeSearch() {
    list.hidden = true;
    list.innerHTML = '';
    activeIndex = -1;
  }

  function getLevelColor(lvl: number | null): string {
    if (lvl === null) return 'var(--unrated, #5A6470)';
    const colors = [
      'var(--eclipse-0, #3EE0FF)',
      'var(--eclipse-1, #6FF2C4)',
      'var(--eclipse-2, #FFD84A)',
      'var(--eclipse-3, #FF7A3D)',
      'var(--eclipse-4, #FF2E9A)',
    ];
    return colors[Math.min(4, Math.max(0, lvl))] || colors[0]!;
  }

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    list.innerHTML = '';
    activeIndex = -1;
    if (query.length < 1) {
      closeSearch();
      return;
    }
    const matches = options.leaves
      .filter((leaf) => {
        return (
          leaf.name.en.toLowerCase().includes(query) ||
          leaf.name['zh-TW'].toLowerCase().includes(query) ||
          leaf.id.includes(query)
        );
      })
      .slice(0, 8);

    if (matches.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-result';
      empty.textContent = t('chrome.empty');
      list.append(empty);
      list.hidden = false;
      return;
    }

    matches.forEach((leaf) => {
      const item = document.createElement('li');
      item.role = 'option';
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = `
        <span class="search-item-dot" style="background:${getLevelColor(leaf.level)}"></span>
        <div class="search-item-text">
          <strong class="search-item-name">${localized(leaf.name)}</strong>
          <small class="search-item-sub">${localized(leaf.industryName)} › ${localized(leaf.midName)}</small>
        </div>
      `;
      button.addEventListener('click', () => {
        input.value = '';
        closeSearch();
        options.onSearch(leaf);
      });
      item.append(button);
      list.append(item);
    });
    list.hidden = false;
  });

  // Keyboard navigation inside search
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSearch();
      input.blur();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = list.querySelectorAll<HTMLButtonElement>('li button');
      if (items.length === 0) return;
      e.preventDefault();
      if (e.key === 'ArrowDown') {
        activeIndex = (activeIndex + 1) % items.length;
      } else {
        activeIndex = (activeIndex - 1 + items.length) % items.length;
      }
      items.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === activeIndex);
        if (idx === activeIndex) btn.scrollIntoView({ block: 'nearest' });
      });
    } else if (e.key === 'Enter') {
      const items = list.querySelectorAll<HTMLButtonElement>('li button');
      if (activeIndex >= 0 && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex]!.click();
      }
    }
  });

  // Global key "/" to focus search
  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input && !(document.activeElement instanceof HTMLInputElement)) {
      e.preventDefault();
      input.focus();
    }
  });

  // Logo -> Overview
  root.querySelector('[data-action="logo"]')?.addEventListener('click', options.onOverview);

  // Overview / Reset / Help
  root.querySelectorAll('[data-action="overview"]').forEach((el) => {
    el.addEventListener('click', () => {
      mobileDropdown.hidden = true;
      options.onOverview();
    });
  });
  root.querySelectorAll('[data-action="reset"]').forEach((el) => {
    el.addEventListener('click', () => {
      mobileDropdown.hidden = true;
      options.onReset();
    });
  });
  root.querySelectorAll('[data-action="help"]').forEach((el) => {
    el.addEventListener('click', () => {
      mobileDropdown.hidden = true;
      if (options.onHelp) options.onHelp();
    });
  });

  // Language toggle
  const toggleLanguage = () => {
    const next = currentLanguage() === 'zh-TW' ? 'en' : 'zh-TW';
    setLanguage(next);
    document.documentElement.lang = next === 'zh-TW' ? 'zh-Hant' : 'en';
    apply();
  };
  root.querySelectorAll('[data-action="toggle-lang"]').forEach((el) => {
    el.addEventListener('click', () => {
      mobileDropdown.hidden = true;
      toggleLanguage();
    });
  });

  // Mobile menu button
  root.querySelector('[data-action="mobile-more"]')?.addEventListener('click', () => {
    mobileDropdown.hidden = !mobileDropdown.hidden;
  });

  // Close dropdown on outside click
  window.addEventListener('pointerdown', (e) => {
    if (!root.contains(e.target as Node)) {
      closeSearch();
      mobileDropdown.hidden = true;
    }
  });

  // Breadcrumbs navigation
  crumbs.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const kind = target.dataset.kind;
    const id = target.dataset.id;
    if (kind && id) options.onCrumb(kind, id);
  });

  onLanguage(apply);
  apply();

  return {
    setCrumbs(items: { kind: string; id: string; label: string }[]) {
      const isMobile = window.innerWidth <= 800;
      let displayItems = items;
      let hasOmitted = false;
      if (isMobile && items.length > 2) {
        displayItems = items.slice(-2);
        hasOmitted = true;
      }
      const omittedHtml = hasOmitted
        ? `<button type="button" class="crumb-btn" data-kind="${items[0]?.kind || 'world'}" data-id="${items[0]?.id || 'all'}">…</button>`
        : '';
      crumbs.innerHTML =
        omittedHtml +
        displayItems
          .map((item, index) => {
            const isLast = index === displayItems.length - 1;
            const sep = index > 0 || hasOmitted ? '<span class="crumb-sep" aria-hidden="true">›</span>' : '';
            return `${sep}<button type="button" class="crumb-btn ${isLast ? 'crumb-last' : ''}" data-kind="${item.kind}" data-id="${item.id}">${item.label}</button>`;
          })
          .join('');
    },
  };
}
