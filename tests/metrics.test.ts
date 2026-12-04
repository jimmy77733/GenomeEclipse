import { describe, expect, it } from 'vitest';
import { eclipseOf, historySeries, needsReview, weightOrOne } from '../src/data/metrics';

describe('eclipseOf', () => {
  it('matches the schema example of 1, 2, 3, null', () => {
    const result = eclipseOf([
      { level: 1, weight: 1 },
      { level: 2, weight: 1 },
      { level: 3, weight: 1 },
      { level: null, weight: 1 },
    ]);
    expect(result.eclipse).toBeCloseTo(50);
    expect(result.coverage).toBeCloseTo(0.75);
    expect(result.fullyEclipsed).toBe(false);
    expect(result.rated).toBe(3);
  });

  it('treats a missing weight as 1', () => {
    expect(weightOrOne(undefined)).toBe(1);
    expect(weightOrOne(null)).toBe(1);
    expect(weightOrOne(0)).toBe(1);
    const result = eclipseOf([
      { level: 4, weight: weightOrOne(undefined) },
      { level: 0, weight: weightOrOne(undefined) },
    ]);
    expect(result.eclipse).toBeCloseTo(50);
  });

  it('returns null eclipse when nothing is rated', () => {
    const result = eclipseOf([{ level: null, weight: 1 }]);
    expect(result.eclipse).toBeNull();
    expect(result.coverage).toBe(0);
    expect(result.fullyEclipsed).toBe(false);
  });

  it('marks a fully rated cluster at level 3 or 4 as fully eclipsed', () => {
    const result = eclipseOf([
      { level: 3, weight: 2 },
      { level: 4, weight: 1 },
    ]);
    expect(result.fullyEclipsed).toBe(true);
    expect(result.eclipse).toBeCloseTo((2 * 0.75 + 1) / 3 * 100);
  });
});

describe('historySeries', () => {
  it('rebuilds eclipse from append-only history', () => {
    const series = historySeries([
      { id: 'a', weight: 1, history: [{ date: '2026-01-01', to: 2 }] },
      { id: 'b', weight: 1, history: [{ date: '2026-02-01', to: 4 }] },
    ]);
    expect(series).toHaveLength(2);
    expect(series[0].eclipse).toBeCloseTo(50);
    expect(series[1].eclipse).toBeCloseTo(75);
  });

  it('is empty when there is no history', () => {
    expect(historySeries([{ id: 'a', weight: 1, history: [] }])).toEqual([]);
  });
});

describe('needsReview', () => {
  it('flags evidence older than 18 months on level 2+', () => {
    const today = new Date('2026-10-10T00:00:00Z');
    expect(needsReview(3, [{ date: '2018-08-28' }], today)).toBe(true);
    expect(needsReview(1, [{ date: '2018-08-28' }], today)).toBe(false);
    expect(needsReview(3, [{ date: '2026-06-29' }], today)).toBe(false);
  });
});
