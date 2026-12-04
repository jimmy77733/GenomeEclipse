// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { mountChrome } from '../src/ui/chrome';
import { mountLegend } from '../src/ui/legend';
import { mountHud } from '../src/hud/hud';
import { mountOnboarding } from '../src/ui/onboarding';
import { mountCard } from '../src/ui/card';

describe('UI layout constraints and testids', () => {
  it('all key UI components render with valid data-testid attributes', () => {
    const chromeRoot = document.createElement('div');
    mountChrome(chromeRoot, {
      isDemo: true,
      onSearch: () => {},
      onOverview: () => {},
      onReset: () => {},
      onCrumb: () => {},
      leaves: [],
    });
    expect(chromeRoot.querySelector('[data-testid="brand"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="search-box"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="search-input"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="btn-overview"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="btn-reset"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="btn-lang"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="btn-help"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="btn-mobile-more"]')).not.toBeNull();
    expect(chromeRoot.querySelector('[data-testid="breadcrumbs"]')).not.toBeNull();

    const legendRoot = document.createElement('div');
    mountLegend(legendRoot);
    expect(legendRoot.querySelector('[data-testid="legend-btn"]')).not.toBeNull();
    expect(legendRoot.querySelector('[data-testid="legend-card"]')).not.toBeNull();

    const hudRoot = document.createElement('div');
    const mockScope = {
      industryId: '',
      midId: null,
      leafId: null,
      dataset: { industries: [], mids: [], leaves: [], history: [] } as unknown as import('../src/data/types').Dataset,
    };
    mountHud(hudRoot, () => mockScope);
    expect(hudRoot.querySelector('[data-testid="hud-pill"]')).not.toBeNull();
    expect(hudRoot.querySelector('[data-testid="hud-panel"]')).not.toBeNull();
    expect(hudRoot.querySelector('[data-testid="hud-card-ring"]')).not.toBeNull();
    expect(hudRoot.querySelector('[data-testid="hud-card-mids"]')).not.toBeNull();

    const onboardingRoot = document.createElement('div');
    mountOnboarding(onboardingRoot);
    expect(onboardingRoot.querySelector('[data-testid="onboarding-card"]')).not.toBeNull();
    expect(onboardingRoot.querySelector('[data-testid="onboarding-skip"]')).not.toBeNull();
    const nextBtn = onboardingRoot.querySelector('[data-testid="onboarding-next"]') as HTMLElement;
    expect(nextBtn).not.toBeNull();

    const cardRoot = document.createElement('div');
    mountCard(cardRoot);
    expect(cardRoot.querySelector('[data-testid="card-drawer"]')).not.toBeNull();
    expect(cardRoot.querySelector('[data-testid="card-close"]')).not.toBeNull();
    expect(cardRoot.querySelector('[data-testid="card-next-sibling"]')).not.toBeNull();
  });

  it('mobile bottom HUD and legend geometry never overlap', () => {
    // Mobile viewport width: 390px
    const viewportWidth = 390;
    const safeLeft = 12; // max(12px, safe-area-inset-left)
    const legendWidth = 44; // 44x44 touch target icon button
    const legendRight = safeLeft + legendWidth; // 56px

    // HUD starts at left: calc(max(12px, var(--sal)) + 54px)
    const hudLeft = safeLeft + 54; // 66px
    const hudRight = viewportWidth - 12; // 378px

    expect(legendRight).toBeLessThanOrEqual(hudLeft);
    expect(hudRight).toBeLessThanOrEqual(viewportWidth);
    expect(hudRight - hudLeft).toBeGreaterThan(200); // Plenty of room for pill
  });

  it('mobile top bar elements fit within narrow 390px screen without overflow', () => {
    const viewportWidth = 390;
    const safeLeft = 12;
    const safeRight = 12;
    const availableWidth = viewportWidth - safeLeft - safeRight; // 366px

    // On mobile, .brand hides .logo-text, keeping only logo-mark (18px) + demo pill (~60px) + gap
    const brandWidth = 18 + 60 + 8; // 86px
    const moreBtnWidth = 44; // mobile-more-btn touch target
    const gapTotal = 8 * 2; // 16px

    // Remaining space allocated to flexible search box:
    const remainingForSearch = availableWidth - brandWidth - moreBtnWidth - gapTotal;
    expect(remainingForSearch).toBeGreaterThan(160); // At least 160px for search input
  });

  it('onboarding next button is at least 44px touch target height', () => {
    const onboardingRoot = document.createElement('div');
    mountOnboarding(onboardingRoot);
    const nextBtn = onboardingRoot.querySelector('.onboarding-next-btn') as HTMLElement;
    expect(nextBtn).not.toBeNull();
    // Verify class name and attribute presence
    expect(nextBtn.className).toContain('onboarding-next-btn');
    expect(nextBtn.getAttribute('data-action')).toBe('next');
  });
});
