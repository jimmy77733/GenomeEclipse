import { onLanguage, t } from '../i18n';

const STORAGE_KEY = 'genome-eclipse-entered';

export function hasEntered(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function mountIntro(root: HTMLElement, onEnter: () => void) {
  root.className = 'intro';
  root.innerHTML = `
    <div class="intro-copy" hidden>
      <p data-i18n="intro.tagline"></p>
      <button type="button" data-i18n="intro.enter"></button>
    </div>
  `;
  const copy = root.querySelector('.intro-copy') as HTMLElement;
  const apply = () => {
    root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
      if (node.dataset.i18n) node.textContent = t(node.dataset.i18n);
    });
  };
  onLanguage(apply);
  apply();
  root.querySelector('button')?.addEventListener('click', () => {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* private mode */
    }
    root.hidden = true;
    onEnter();
  });
  return {
    showCopy() {
      copy.hidden = false;
    },
    hide() {
      root.hidden = true;
    },
  };
}
