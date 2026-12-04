import { describe, expect, it } from 'vitest';
import { createCrawler } from '../src/creature/crawl';
import type { GraphNode, PathRoute } from '../src/creature/navGraph';
import { en } from '../src/i18n/en';
import { zhTW } from '../src/i18n/zh-TW';

function mockNode(id: string, x: number, y: number, z: number): GraphNode {
  return {
    id,
    type: 'cluster',
    entityId: id,
    x,
    y,
    z,
    color: [1, 1, 1],
    neighborEdges: [],
  };
}

describe('crawl travel duration constraint', () => {
  function simulateCrawl(route: PathRoute, dt = 0.016): number {
    const crawler = createCrawler(6);
    crawler.travelTo(route);
    let totalTime = 0;
    const maxSteps = 400; // max ~6.4s simulation guard
    let arrived = false;

    for (let step = 0; step < maxSteps; step++) {
      totalTime += dt;
      if (crawler.update(dt)) {
        arrived = true;
        break;
      }
    }

    expect(arrived).toBe(true);
    expect(crawler.phase).toBe('idle');
    return totalTime;
  }

  it('completes a short local route in <= 2.80 seconds', () => {
    const route: PathRoute = {
      points: [
        { x: 0, y: 0, z: 0 },
        { x: 1.2, y: 0.5, z: 0.3 },
      ],
      cumDist: [0, 1.33],
      totalDist: 1.33,
      junctions: [],
    };
    const duration = simulateCrawl(route);
    expect(duration).toBeLessThanOrEqual(2.80);
  });

  it('completes a multi-hop route with junctions in <= 2.80 seconds', () => {
    const route: PathRoute = {
      points: [
        { x: -5, y: 2, z: 1 },
        { x: 0, y: 0, z: 0 },
        { x: 6, y: -2, z: 3 },
      ],
      cumDist: [0, 5.48, 12.8],
      totalDist: 12.8,
      junctions: [{ dist: 5.48, node: mockNode('c_hub', 0, 0, 0) }],
    };
    const duration = simulateCrawl(route);
    expect(duration).toBeLessThanOrEqual(2.80);
  });

  it('strictly caps the longest cross-network route to <= 2.80 seconds', () => {
    const route: PathRoute = {
      points: [
        { x: -12, y: 5, z: -8 },
        { x: -8, y: 3, z: -4 },
        { x: 0, y: 0, z: 0 },
        { x: 8, y: -3, z: 4 },
        { x: 14, y: -6, z: 9 },
      ],
      cumDist: [0, 6.0, 15.4, 24.8, 32.5],
      totalDist: 32.5,
      junctions: [
        { dist: 6.0, node: mockNode('j1', -8, 3, -4) },
        { dist: 15.4, node: mockNode('j2', 0, 0, 0) },
        { dist: 24.8, node: mockNode('j3', 8, -3, 4) },
      ],
    };
    const duration = simulateCrawl(route);
    expect(duration).toBeLessThanOrEqual(2.80);
  });
});

describe('i18n completeness', () => {
  it('contains card.rationale, card.nextInMid, and chrome.help in both zh-TW and en', () => {
    expect(zhTW.card.rationale).toBeTruthy();
    expect(en.card.rationale).toBeTruthy();
    expect(zhTW.card.nextInMid).toBeTruthy();
    expect(en.card.nextInMid).toBeTruthy();
    expect(zhTW.chrome.help).toBeTruthy();
    expect(en.chrome.help).toBeTruthy();
  });
});
