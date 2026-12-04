import type { LeafView } from '../data/types';
import { eclipseOf, needsReview } from '../data/metrics';
import { levelName, localized, onLanguage, t } from '../i18n';

export interface CardOptions {
  onOpen: () => void;
  onClose: () => void;
  onSelectLeaf?: (leaf: LeafView, keepDetail?: boolean) => void;
}

export function mountCard(
  root: HTMLElement,
  options: CardOptions = { onOpen: () => undefined, onClose: () => undefined },
) {
  root.className = 'card-layer';
  root.innerHTML = `
    <button type="button" class="card-peek" hidden aria-label="Quick preview">
      <div class="peek-header">
        <span class="level-dot" data-field="peek-dot"></span>
        <strong data-field="name"></strong>
        <span class="level-pill" data-field="level"></span>
      </div>
      <p data-field="blurb"></p>
    </button>

    <aside class="card-drawer" data-testid="card-drawer" hidden aria-label="Job detail panel">
      <div class="sheet-handle" aria-hidden="true"><span></span></div>
      <header class="drawer-header">
        <div class="header-titles">
          <div class="title-row">
            <span class="level-dot" data-field="detail-dot"></span>
            <strong data-field="detail-name"></strong>
          </div>
          <div class="badge-row">
            <span class="level-badge" data-field="detail-level"></span>
            <span class="percent-bar-pill">
              <span class="percent-bar"><span class="percent-fill" data-field="percent-fill"></span></span>
              <span data-field="contribution"></span>
            </span>
            <span class="review-badge" data-field="review" hidden></span>
          </div>
          <div class="breadcrumb-trail" data-field="detail-path"></div>
        </div>
        <button type="button" class="close-btn" data-testid="card-close" data-action="close" aria-label="Close panel">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </header>

      <div class="drawer-content">
        <section class="section-rationale">
          <h4 data-i18n="card.rationale">判定理由</h4>
          <p data-field="detail-blurb"></p>
        </section>

        <section class="section-metrics">
          <dl>
            <div><dt data-i18n="card.cluster"></dt><dd data-field="cluster"></dd></div>
          </dl>
        </section>

        <section class="section-evidence">
          <div class="section-title">
            <h4 data-i18n="card.evidence"></h4>
            <span class="count-badge" data-field="evidence-count">0</span>
          </div>
          <ul class="evidence-list" data-field="evidence"></ul>
          <p class="empty" data-field="evidence-empty" hidden></p>
        </section>

        <section class="section-history">
          <h4 data-i18n="card.history"></h4>
          <ul class="history-list" data-field="history"></ul>
          <p class="empty" data-field="history-empty" hidden></p>
        </section>
      </div>

      <footer class="drawer-footer">
        <button type="button" class="next-sibling-btn" data-testid="card-next-sibling" data-action="next-sibling">
          <span data-i18n="card.nextInMid">下一個同中項</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </footer>
    </aside>
  `;

  const peek = root.querySelector('.card-peek') as HTMLButtonElement;
  const drawer = root.querySelector('.card-drawer') as HTMLElement;
  let currentLeaf: LeafView | null = null;
  let siblings: LeafView[] = [];
  let isDetailOpen = false;

  const text = (name: string) => root.querySelector(`[data-field="${name}"]`) as HTMLElement;

  function applyStatic() {
    root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
      if (node.dataset.i18n) node.textContent = t(node.dataset.i18n);
    });
  }

  function getLevelColor(level: number | null): string {
    if (level === null) return 'var(--unrated, #5A6470)';
    const colors = [
      'var(--eclipse-0, #3EE0FF)',
      'var(--eclipse-1, #6FF2C4)',
      'var(--eclipse-2, #FFD84A)',
      'var(--eclipse-3, #FF7A3D)',
      'var(--eclipse-4, #FF2E9A)',
    ];
    return colors[Math.min(4, Math.max(0, level))] || colors[0]!;
  }

  function render() {
    applyStatic();
    if (!currentLeaf) return;
    const name = localized(currentLeaf.name);
    const level = levelName(currentLeaf.level);
    const blurb = localized(currentLeaf.description) || localized(currentLeaf.rationale);
    const color = getLevelColor(currentLeaf.level);

    text('name').textContent = name;
    text('level').textContent = level;
    text('blurb').textContent = blurb;
    const peekDot = text('peek-dot');
    peekDot.style.background = color;
    if (currentLeaf.level === null) {
      peekDot.classList.add('unrated');
    } else {
      peekDot.classList.remove('unrated');
    }

    text('detail-name').textContent = name;
    text('detail-level').textContent = level;
    const detailDot = text('detail-dot');
    detailDot.style.background = color;
    if (currentLeaf.level === null) {
      detailDot.classList.add('unrated');
    } else {
      detailDot.classList.remove('unrated');
    }

    text('detail-blurb').textContent = localized(currentLeaf.rationale) || blurb;
    text('detail-path').textContent = `${localized(currentLeaf.industryName)} › ${localized(currentLeaf.midName)}`;

    const contribution = currentLeaf.level === null ? null : (currentLeaf.level / 4) * 100;
    text('contribution').textContent = contribution === null ? t('hud.noEclipse') : `${contribution.toFixed(0)}%`;
    const fill = text('percent-fill');
    fill.style.width = contribution === null ? '0%' : `${contribution}%`;
    fill.style.background = color;

    const cluster = eclipseOf(siblings);
    text('cluster').textContent =
      cluster.eclipse === null ? t('hud.noEclipse') : `${cluster.eclipse.toFixed(1)}%`;

    const review = text('review');
    const stale = needsReview(currentLeaf.level, currentLeaf.evidence);
    review.hidden = !stale;
    review.textContent = t('hud.review');

    const evidence = text('evidence');
    const evidenceEmpty = text('evidence-empty');
    const evidenceCount = text('evidence-count');
    evidenceCount.textContent = String(currentLeaf.evidence.length);
    evidence.innerHTML = '';
    if (currentLeaf.evidence.length === 0) {
      evidenceEmpty.hidden = false;
      evidenceEmpty.textContent = t('card.emptyEvidence');
    } else {
      evidenceEmpty.hidden = true;
      for (const item of currentLeaf.evidence) {
        const li = document.createElement('li');
        li.className = 'evidence-item';
        const tierBadge = document.createElement('span');
        tierBadge.className = `tier-badge tier-${(item.tier || 'C').toLowerCase()}`;
        tierBadge.textContent = item.tier || 'C';
        li.append(tierBadge);

        const bodyDiv = document.createElement('div');
        bodyDiv.className = 'evidence-body';
        const link = document.createElement('a');
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = item.title;
        bodyDiv.append(link);

        const meta = document.createElement('span');
        meta.className = 'evidence-meta';
        meta.textContent = `${item.publisher} · ${item.date}`;
        bodyDiv.append(meta);
        li.append(bodyDiv);

        evidence.append(li);
      }
    }

    const history = text('history');
    const historyEmpty = text('history-empty');
    history.innerHTML = '';
    if (currentLeaf.history.length === 0) {
      historyEmpty.hidden = false;
      historyEmpty.textContent = t('card.emptyHistory');
    } else {
      historyEmpty.hidden = true;
      for (const entry of currentLeaf.history) {
        const li = document.createElement('li');
        li.className = 'history-item';
        const from = entry.from === null ? t('card.unratedFrom') : levelName(entry.from);
        const to = entry.to === null ? t('card.unratedFrom') : levelName(entry.to);
        const titleSpan = document.createElement('span');
        titleSpan.className = 'history-change';
        titleSpan.textContent = `${entry.date}  ${from} → ${to}`;
        li.append(titleSpan);

        const note = document.createElement('span');
        note.className = 'history-status';
        const approver = entry.approvedBy ?? entry.approved_by;
        const approvedAt = entry.approvedAt ?? entry.approved_at;
        if (approver || entry.action === 'approved') {
          const when = approvedAt ? ` · ${approvedAt.includes('T') ? approvedAt.split('T')[0] : approvedAt}` : '';
          note.className += ' approved';
          note.textContent = `✓ ${t('card.approved')} ${approver ?? ''}${when}`;
        } else {
          note.className += ' pending';
          note.textContent = `● ${t('card.pending')}`;
        }
        li.append(note);
        history.append(li);
      }
    }
  }

  const reveal = (node: HTMLElement) => {
    node.hidden = false;
    requestAnimationFrame(() => node.classList.add('shown'));
  };

  const conceal = (node: HTMLElement) => {
    node.classList.remove('shown');
    window.setTimeout(() => {
      if (!node.classList.contains('shown')) node.hidden = true;
    }, 200);
  };

  function openDetail() {
    conceal(peek);
    reveal(drawer);
    isDetailOpen = true;
    options.onOpen();
  }

  function closeDetail() {
    conceal(drawer);
    conceal(peek);
    if (isDetailOpen) {
      isDetailOpen = false;
      options.onClose();
    }
  }

  peek.addEventListener('click', openDetail);
  root.querySelector('[data-action="close"]')?.addEventListener('click', closeDetail);

  // Next sibling button
  root.querySelector('[data-action="next-sibling"]')?.addEventListener('click', () => {
    if (!currentLeaf || siblings.length <= 1) return;
    const currentIndex = siblings.findIndex((s) => s.id === currentLeaf!.id);
    const nextIndex = (currentIndex + 1) % siblings.length;
    const nextLeaf = siblings[nextIndex];
    if (nextLeaf) {
      currentLeaf = nextLeaf;
      render();
      if (options.onSelectLeaf) {
        options.onSelectLeaf(nextLeaf, true);
      }
    }
  });

  onLanguage(render);

  return {
    show(next: LeafView, related: LeafView[], x: number, y: number) {
      currentLeaf = next;
      siblings = related;
      render();
      if (!isDetailOpen) {
        reveal(peek);
        this.place(x, y);
      }
    },
    openDetailDirectly(next: LeafView, related: LeafView[]) {
      currentLeaf = next;
      siblings = related;
      render();
      openDetail();
    },
    place(x: number, y: number) {
      const isMobile = window.innerWidth <= 800;
      if (isMobile) {
        peek.style.left = '16px';
        peek.style.right = '16px';
        peek.style.top = 'auto';
        peek.style.bottom = '80px';
      } else {
        peek.style.left = `${Math.min(window.innerWidth - 240, Math.max(16, x + 16))}px`;
        peek.style.top = `${Math.min(window.innerHeight - 120, Math.max(72, y - 12))}px`;
        peek.style.right = 'auto';
        peek.style.bottom = 'auto';
      }
    },
    hide() {
      // Must reset detail open state but PRESERVE currentLeaf selection
      closeDetail();
    },
    isOpen() {
      return isDetailOpen || peek.classList.contains('shown');
    },
    isDetailShown() {
      return isDetailOpen;
    },
    getCurrentLeaf() {
      return currentLeaf;
    },
  };
}
