import type { Dataset, LeafView } from '../data/types';
import { eclipseOf, historySeries, levelCounts } from '../data/metrics';
import { currentLanguage, levelName, localized, onLanguage, t } from '../i18n';
import { isDemoLevels } from '../data/demoLevels';
import { applyTiltCard } from '../ui/fx/spring';

export interface HudScope {
  dataset: Dataset;
  industryId: string;
  leafId: string | null;
}

export interface HudOptions {
  onSelectLeaf?: (leaf: LeafView) => void;
}

function percent(value: number | null): string {
  if (value === null) return t('hud.noEclipse');
  return `${value.toFixed(1)}%`;
}

const LEVEL_COLORS = [
  '#3EE0FF', // Level 0
  '#6FF2C4', // Level 1
  '#FFD84A', // Level 2
  '#FF7A3D', // Level 3
  '#FF2E9A', // Level 4
];
const UNRATED_COLOR = '#5A6470';

function renderBars(container: HTMLElement, rows: { label: string; value: number | null }[]) {
  container.innerHTML = rows
    .map((row) => {
      const pct = row.value !== null ? `${row.value.toFixed(0)}%` : t('hud.unrated');
      const width = row.value !== null ? Math.max(0, Math.min(100, row.value)) : 0;
      return `
        <div class="hud-bar-row">
          <span class="hud-bar-label" title="${row.label}">${row.label}</span>
          <div class="hud-bar-track">
            <div class="hud-bar-fill" style="width: ${width}%;"></div>
          </div>
          <span class="hud-bar-val">${pct}</span>
        </div>
      `;
    })
    .join('');
}

function renderLevelDistribution(container: HTMLElement, counts: number[], unratedCount: number) {
  const rows = [
    { label: t('legend.unrated'), count: unratedCount, color: UNRATED_COLOR },
    { label: '0 ' + t('legend.human'), count: counts[0] ?? 0, color: LEVEL_COLORS[0]! },
    { label: '1 ' + t('legend.assisted'), count: counts[1] ?? 0, color: LEVEL_COLORS[1]! },
    { label: '2 ' + t('legend.collaborative'), count: counts[2] ?? 0, color: LEVEL_COLORS[2]! },
    { label: '3 ' + t('legend.replaceable'), count: counts[3] ?? 0, color: LEVEL_COLORS[3]! },
    { label: '4 ' + t('legend.replaced'), count: counts[4] ?? 0, color: LEVEL_COLORS[4]! },
  ];
  const max = Math.max(1, ...rows.map((r) => r.count));
  container.innerHTML = rows
    .map((row) => {
      const width = (row.count / max) * 100;
      return `
        <div class="hud-bar-row">
          <span class="hud-dist-dot" style="background: ${row.color}"></span>
          <span class="hud-bar-label" title="${row.label}">${row.label}</span>
          <div class="hud-bar-track">
            <div class="hud-bar-fill" style="width: ${width}%; background: ${row.color};"></div>
          </div>
          <span class="hud-bar-val">${row.count}</span>
        </div>
      `;
    })
    .join('');
}

function renderRing(container: HTMLElement, eclipse: number | null, coverage: number) {
  const covP = 2 * Math.PI * 38;
  const eclP = 2 * Math.PI * 28;
  const covDash = covP * Math.max(0, Math.min(1, coverage));
  const eclDash = eclP * Math.max(0, Math.min(1, (eclipse ?? 0) / 100));
  const eclText = eclipse === null ? t('hud.unrated') : percent(eclipse);
  container.innerHTML = `
    <div class="hud-ring-wrap">
      <svg viewBox="0 0 100 100" class="hud-ring-svg">
        <circle cx="50" cy="50" r="38" stroke="rgba(255,255,255,0.08)" stroke-width="5" fill="none" />
        <circle cx="50" cy="50" r="38" stroke="#4fe3ff" stroke-width="5" fill="none"
          stroke-dasharray="${covDash.toFixed(1)} ${covP.toFixed(1)}"
          transform="rotate(-90 50 50)" stroke-linecap="round" />
        <circle cx="50" cy="50" r="28" stroke="rgba(255,255,255,0.08)" stroke-width="5" fill="none" />
        <circle cx="50" cy="50" r="28" stroke="#ff2e9a" stroke-width="5" fill="none"
          stroke-dasharray="${eclDash.toFixed(1)} ${eclP.toFixed(1)}"
          transform="rotate(-90 50 50)" stroke-linecap="round" />
      </svg>
      <div class="hud-ring-center">
        <span class="hud-ring-val">${eclText}</span>
        <span class="hud-ring-sub">${t('hud.coverage')} ${(coverage * 100).toFixed(0)}%</span>
      </div>
    </div>
  `;
}

function renderHistory(container: HTMLElement, points: { eclipse: number }[]) {
  if (points.length === 0) {
    container.innerHTML = `<p class="empty">${t('hud.unrated')}</p>`;
    return;
  }
  const width = 220;
  const height = 80;
  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? width / 2 : (idx / (points.length - 1)) * (width - 24) + 12;
    const y = height - 14 - (Math.max(0, Math.min(100, p.eclipse)) / 100) * (height - 28);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const polylineStr = coords.join(' ');
  const firstX = coords[0]?.split(',')[0] ?? '12';
  const lastX = coords[coords.length - 1]?.split(',')[0] ?? '208';
  const areaStr = `${firstX},${height - 8} ${polylineStr} ${lastX},${height - 8}`;
  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="hud-history-svg" preserveAspectRatio="none">
      <line x1="8" y1="${height * 0.25}" x2="${width - 8}" y2="${height * 0.25}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" />
      <line x1="8" y1="${height * 0.5}" x2="${width - 8}" y2="${height * 0.5}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" />
      <line x1="8" y1="${height * 0.75}" x2="${width - 8}" y2="${height * 0.75}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" />
      <polygon points="${areaStr}" fill="rgba(79, 227, 255, 0.12)" />
      <polyline points="${polylineStr}" fill="none" stroke="#4fe3ff" stroke-width="2" vector-effect="non-scaling-stroke" />
      ${points.map((_, i) => `<circle cx="${coords[i]?.split(',')[0]}" cy="${coords[i]?.split(',')[1]}" r="3" fill="#4fe3ff" />`).join('')}
    </svg>
  `;
}

export function mountHud(root: HTMLElement, read: () => HudScope, options: HudOptions = {}) {
  root.className = 'hud';
  const isDemo = isDemoLevels();
  root.innerHTML = `
    <div class="hud-backdrop" hidden></div>
    <button type="button" class="hud-pill" data-action="toggle" data-testid="hud-pill" aria-expanded="false">
      <span class="hud-pill-segment">
        <span class="hud-pill-label" data-i18n="hud.eclipse">全球吞噬</span>
        <strong data-field="eclipse"></strong>
        <span class="hud-blocks" data-field="blocks" aria-hidden="true"></span>
      </span>
      <span class="hud-pill-divider">·</span>
      <span class="hud-pill-segment">
        <span class="hud-pill-label" data-i18n="hud.coverage">已評</span>
        <strong data-field="coverage"></strong>
      </span>
      <span class="hud-pill-divider hud-divider-updated">·</span>
      <span class="hud-pill-segment hud-segment-updated">
        <span class="hud-pill-label" data-i18n="hud.updated">更新</span>
        <strong data-field="updated"></strong>
      </span>
      <span class="hud-pill-arrow">▾</span>
    </button>
    <div class="hud-panel" hidden data-testid="hud-panel">
      <section class="hud-card" data-testid="hud-card-path">
        <h4 data-i18n="hud.path">路徑與焦點</h4>
        <p class="hud-path-text" data-field="path"></p>
      </section>
      <section class="hud-card" data-testid="hud-card-mids">
        <h4 data-i18n="hud.mids">中項吞噬長條</h4>
        <div class="hud-mids-list" data-field="mids-list"></div>
      </section>
      <section class="hud-card" data-testid="hud-card-distribution">
        <h4 data-i18n="hud.distribution">等級分布</h4>
        <div class="hud-dist-list" data-field="dist-list"></div>
      </section>
      <section class="hud-card" data-testid="hud-card-history">
        <h4 data-i18n="hud.history">歷史趨勢</h4>
        <div class="hud-history-wrap" data-field="history-wrap"></div>
        <p class="empty" data-field="history-empty" hidden></p>
      </section>
      <section class="hud-card" data-testid="hud-card-ring">
        <h4 data-i18n="hud.ring">本簇進度</h4>
        <div class="hud-ring-wrap" data-field="ring-wrap"></div>
        <p data-field="fully" hidden></p>
      </section>
      <section class="hud-card" data-testid="hud-card-activity">
        <h4 data-i18n="hud.activity">最新變更</h4>
        <ul class="hud-activity-list" data-field="activity"></ul>
        <p class="empty" data-field="activity-empty" hidden></p>
      </section>
    </div>
  `;

  const bar = root.querySelector('.hud-pill') as HTMLButtonElement;
  const panel = root.querySelector('.hud-panel') as HTMLElement;
  const backdrop = root.querySelector('.hud-backdrop') as HTMLElement;
  let open = false;
  let signature = '';

  const applyText = () => {
    root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
      const key = node.dataset.i18n;
      if (key) node.textContent = t(key);
    });
  };

  const toggle = () => {
    open = !open;
    panel.hidden = !open;
    backdrop.hidden = !open;
    bar.setAttribute('aria-expanded', String(open));
    bar.classList.toggle('active', open);
    if (open) signature = '';
    refresh();
  };

  bar.addEventListener('click', toggle);
  backdrop.addEventListener('click', () => {
    if (open) toggle();
  });

  function refresh() {
    applyText();
    const scope = read();
    const industry = scope.dataset.industries.find((item) => item.id === scope.industryId);
    const global = eclipseOf(scope.dataset.leaves);
    const field = (name: string) => root.querySelector(`[data-field="${name}"]`) as HTMLElement;

    const eclipseVal = isDemo ? (global.eclipse ?? 28.5) : global.eclipse;
    field('eclipse').textContent = percent(eclipseVal);
    field('coverage').textContent = `${(global.coverage * 100).toFixed(1)}%`;
    field('updated').textContent = isDemo ? '示範' : (scope.dataset.updated || t('hud.noEclipse'));

    // Eclipse level pips: 5 CSS dots, filled = round(eclipse/100*5).
    // Previously ▮/▯ text glyphs, which render as tofu boxes in some fonts.
    const pct = eclipseVal ?? 0;
    const filledBlocks = Math.round((pct / 100) * 5);
    field('blocks').innerHTML = Array.from(
      { length: 5 },
      (_, i) => `<i class="hud-pip${i < filledBlocks ? ' is-filled' : ''}"></i>`,
    ).join('');

    if (!open) return;
    if (!industry) {
      field('path').textContent = t('nav.all');
    }

    const leaf = scope.leafId ? scope.dataset.leaves.find((item) => item.id === scope.leafId) : undefined;
    const path = !industry
      ? t('nav.all')
      : leaf
        ? `${localized(leaf.industryName)} › ${localized(leaf.midName)} › ${localized(leaf.name)}`
        : localized(industry.name);
    const nextSignature = `${currentLanguage()}|${industry?.id ?? 'all'}|${leaf?.id ?? ''}|${scope.dataset.updated}|${path}`;
    field('path').textContent = path;
    if (nextSignature === signature) return;
    signature = nextSignature;

    const leaves = industry ? industry.mids.flatMap((mid) => mid.leaves) : scope.dataset.leaves;
    const cluster = eclipseOf(leaves);
    const barRows = industry
      ? industry.mids.map((mid) => ({
          label: localized(mid.name),
          value: eclipseOf(mid.leaves).eclipse,
        }))
      : scope.dataset.industries.map((item) => ({
          label: localized(item.name),
          value: eclipseOf(item.mids.flatMap((mid) => mid.leaves)).eclipse,
        }));

    const midsList = field('mids-list');
    if (midsList) renderBars(midsList, barRows);

    const distList = field('dist-list');
    const unrated = leaves.filter((l) => l.level === null).length;
    if (distList) renderLevelDistribution(distList, levelCounts(leaves), unrated);

    const series = historySeries(leaves);
    const historyWrap = field('history-wrap');
    if (historyWrap) renderHistory(historyWrap, series);

    const ringWrap = field('ring-wrap');
    if (ringWrap) renderRing(ringWrap, cluster.eclipse, cluster.coverage);

    const fully = field('fully');
    if (fully) {
      fully.hidden = !cluster.fullyEclipsed;
      fully.textContent = t('hud.fully');
    }

    const activity = field('activity');
    const activityEmpty = field('activity-empty');
    const items = collectActivity(leaves).slice(0, 5);
    activity.innerHTML = '';
    if (items.length === 0) {
      activityEmpty.hidden = false;
      activityEmpty.textContent = t('hud.emptyActivity');
    } else {
      activityEmpty.hidden = true;
      for (const item of items) {
        const li = document.createElement('li');
        li.className = 'activity-item';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = item.text;
        btn.addEventListener('click', () => {
          if (options.onSelectLeaf && item.leaf) {
            options.onSelectLeaf(item.leaf);
          }
        });
        li.append(btn);
        activity.append(li);
      }
    }
  }

  root.querySelectorAll<HTMLElement>('.hud-card').forEach((card) => {
    applyTiltCard(card, 4.5);
  });

  onLanguage(() => {
    signature = '';
    refresh();
  });
  refresh();
  return {
    refresh,
    collapse() {
      if (open) toggle();
    },
  };
}

function collectActivity(leaves: LeafView[]): { text: string; leaf?: LeafView }[] {
  const rows: { date: string; text: string; leaf?: LeafView }[] = [];

  for (const leaf of leaves) {
    for (const entry of leaf.history) {
      const from = entry.from === null ? t('card.unratedFrom') : levelName(entry.from);
      const to = entry.to === null ? t('card.unratedFrom') : levelName(entry.to);
      rows.push({
        date: entry.date ?? '',
        text: `${entry.date ?? ''}  ${localized(leaf.name)}  ${from} → ${to}`,
        leaf,
      });
    }
    for (const evidence of leaf.evidence) {
      // Some evidence has no publish date (date: null, see dateNote);
      // fall back to the accessed date so the activity sort never throws.
      const date = evidence.date ?? evidence.accessed ?? '';
      rows.push({
        date,
        text: `${date}  ${localized(leaf.name)}  ${evidence.title}`,
        leaf,
      });
    }
  }
  rows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return rows;
}
