import { onLanguage, t } from '../i18n';

export interface LegendOptions {
  onToggleHeatmap?: (enabled: boolean) => void;
}

export function mountLegend(root: HTMLElement, options: LegendOptions = {}) {
  root.className = 'legend';
  root.innerHTML = `
    <button type="button" class="legend-btn" data-testid="legend-btn" aria-label="Toggle Legend" title="圖例 / Legend">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
        <polyline points="2 17 12 22 22 17"></polyline>
        <polyline points="2 12 12 17 22 12"></polyline>
      </svg>
    </button>
    <div class="legend-card" data-testid="legend-card" hidden>
      <header class="legend-header">
        <strong data-i18n="legend.title">吞噬等級</strong>
        <button type="button" class="legend-close" aria-label="Close legend">✕</button>
      </header>
      <ul class="legend-list">
        <li>
          <span class="legend-dot unrated"></span>
          <div>
            <strong data-i18n="legend.unrated">未評</strong>
            <small data-i18n="legend.unratedHint">灰色微粒・未計入</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-0"></span>
          <div>
            <strong data-i18n="legend.human">0 人類</strong>
            <small data-i18n="legend.humanHint">青色・平穩呼吸</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-1"></span>
          <div>
            <strong data-i18n="legend.assisted">1 輔助</strong>
            <small data-i18n="legend.assistedHint">青綠・偶爾單次閃爍</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-2"></span>
          <div>
            <strong data-i18n="legend.collaborative">2 協作</strong>
            <small data-i18n="legend.collaborativeHint">黃色・慢速脈動</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-3"></span>
          <div>
            <strong data-i18n="legend.replaceable">3 可取代</strong>
            <small data-i18n="legend.replaceableHint">橘色・故障抖動＋掃描線</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-4"></span>
          <div>
            <strong data-i18n="legend.replaced">4 已取代</strong>
            <small data-i18n="legend.replacedHint">洋紅・強撕裂＋色差</small>
          </div>
        </li>
      </ul>
      <div class="legend-footer">
        <button type="button" class="heatmap-toggle" data-action="toggle-heatmap">
          <span class="heatmap-icon">◐</span>
          <span class="heatmap-label" data-i18n="legend.heatmap">吞噬檢視</span>
        </button>
      </div>
    </div>
  `;

  const btn = root.querySelector('.legend-btn') as HTMLButtonElement;
  const card = root.querySelector('.legend-card') as HTMLElement;
  const close = root.querySelector('.legend-close') as HTMLButtonElement;
  const heatmapToggle = root.querySelector('.heatmap-toggle') as HTMLButtonElement;
  let heatmapOn = false;

  btn.addEventListener('click', () => {
    card.hidden = !card.hidden;
  });
  close.addEventListener('click', () => {
    card.hidden = true;
  });

  heatmapToggle.addEventListener('click', () => {
    heatmapOn = !heatmapOn;
    heatmapToggle.classList.toggle('active', heatmapOn);
    if (options.onToggleHeatmap) {
      options.onToggleHeatmap(heatmapOn);
    }
  });

  const apply = () => {
    root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
      if (node.dataset.i18n) node.textContent = t(node.dataset.i18n);
    });
  };
  onLanguage(apply);
  apply();

  return {
    collapse() {
      card.hidden = true;
    },
    isHeatmapActive() {
      return heatmapOn;
    },
  };
}
