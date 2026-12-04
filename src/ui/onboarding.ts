import { onLanguage, t } from '../i18n';

const STORAGE_KEY = 'genome_eclipse_onboarded_v1';

export interface OnboardingOptions {
  onComplete?: () => void;
}

export function mountOnboarding(root: HTMLElement, options: OnboardingOptions = {}) {
  const isCompleted = () => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  };

  const markCompleted = () => {
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
  };

  root.className = 'onboarding-layer';
  root.innerHTML = `
    <div class="onboarding-overlay" hidden>
      <div class="onboarding-card" data-testid="onboarding-card">
        <header class="onboarding-header">
          <span class="onboarding-step-indicator" data-field="step-indicator">1 / 3</span>
          <button type="button" class="onboarding-skip" data-testid="onboarding-skip" data-action="skip" data-i18n="onboarding.skip">跳過</button>
        </header>

        <div class="onboarding-body">
          <div class="onboarding-icon" data-field="icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <h3 class="onboarding-title" data-field="title"></h3>
          <p class="onboarding-desc" data-field="desc"></p>
        </div>

        <footer class="onboarding-footer">
          <div class="onboarding-dots">
            <span class="dot active"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
          <button type="button" class="onboarding-next-btn" data-testid="onboarding-next" data-action="next">
            <span data-field="next-label" data-i18n="onboarding.next">下一步</span>
          </button>
        </footer>
      </div>
    </div>
  `;

  const overlay = root.querySelector('.onboarding-overlay') as HTMLElement;
  const titleEl = root.querySelector('[data-field="title"]') as HTMLElement;
  const descEl = root.querySelector('[data-field="desc"]') as HTMLElement;
  const stepEl = root.querySelector('[data-field="step-indicator"]') as HTMLElement;
  const nextBtn = root.querySelector('[data-action="next"]') as HTMLButtonElement;
  const nextLabel = root.querySelector('[data-field="next-label"]') as HTMLElement;
  const skipBtn = root.querySelector('[data-action="skip"]') as HTMLButtonElement;
  const dots = root.querySelectorAll<HTMLElement>('.onboarding-dots .dot');
  const iconEl = root.querySelector('[data-field="icon"]') as HTMLElement;

  let currentStep = 0;

  const STEPS = [
    {
      titleZh: '點擊導航與爬行',
      titleEn: 'Click to Crawl',
      descZh: '點擊任何星雲節點或連線，神經元會沿著神經網絡爬過去，觸手交替抓取前行。',
      descEn: 'Click any node or network path. The neuron crawls along connections with alternating tentacle grips.',
      svg: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 2v20M2 12h20"></path><circle cx="12" cy="12" r="4"></circle></svg>',
    },
    {
      titleZh: '連續語意縮放',
      titleEn: 'Semantic Zooming',
      descZh: '使用滾輪或雙指連續縮放。越靠近細節越多，大項、中項與細項自然生長過渡。',
      descEn: 'Use scroll wheel or pinch to zoom. Dive deeper to reveal industry clusters, mid categories, and specific roles.',
      svg: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>',
    },
    {
      titleZh: '吞噬程度光譜',
      titleEn: 'AI Eclipse Levels',
      descZh: '節點顏色越偏洋紅＝被 AI 吞噬程度越高（0 青色 → 4 洋紅）。灰圈代表尚未評估。',
      descEn: 'Color shifting toward magenta signifies higher AI eclipse levels (0 Cyan → 4 Magenta). Grey rings are unrated.',
      svg: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
    },
  ];

  function renderStep() {
    const isZh = t('chrome.overview') === '總覽';
    const step = STEPS[currentStep]!;
    titleEl.textContent = isZh ? step.titleZh : step.titleEn;
    descEl.textContent = isZh ? step.descZh : step.descEn;
    stepEl.textContent = `${currentStep + 1} / ${STEPS.length}`;
    iconEl.innerHTML = step.svg;

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentStep);
    });

    if (currentStep === STEPS.length - 1) {
      nextLabel.textContent = isZh ? '開始探索' : 'Get Started';
    } else {
      nextLabel.textContent = isZh ? '下一步' : 'Next';
    }
  }

  function advance(event?: Event) {
    event?.stopPropagation();
    event?.preventDefault();
    if (currentStep < STEPS.length - 1) {
      currentStep += 1;
      renderStep();
    } else {
      dismiss(event);
    }
  }

  function dismiss(event?: Event) {
    event?.stopPropagation();
    event?.preventDefault();
    overlay.hidden = true;
    markCompleted();
    if (options.onComplete) options.onComplete();
  }

  const blockEvent = (e: Event) => e.stopPropagation();
  overlay.addEventListener('pointerdown', blockEvent);
  overlay.addEventListener('pointerup', blockEvent);
  overlay.addEventListener('click', blockEvent);
  nextBtn.addEventListener('click', advance);
  skipBtn.addEventListener('click', dismiss);
  onLanguage(renderStep);

  return {
    startIfNeeded() {
      if (!isCompleted()) {
        this.open();
      }
    },
    isOpen() {
      return !overlay.hidden;
    },
    open() {
      currentStep = 0;
      renderStep();
      overlay.hidden = false;
    },
  };
}
