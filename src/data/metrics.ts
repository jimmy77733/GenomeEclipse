export interface WeightedLevel {
  level: number | null;
  weight: number;
}

export interface EclipseResult {
  eclipse: number | null;
  coverage: number;
  fullyEclipsed: boolean;
  rated: number;
  total: number;
}

export function weightOrOne(weight: number | null | undefined): number {
  return typeof weight === 'number' && Number.isFinite(weight) && weight > 0 ? weight : 1;
}

/** SCHEMA.md eclipse formula. Unrated nodes stay out of the eclipse denominator. */
export function eclipseOf(nodes: WeightedLevel[]): EclipseResult {
  const total = nodes.length;
  let weightSum = 0;
  let weighted = 0;
  let rated = 0;
  let allAtLeast3 = total > 0;
  for (const node of nodes) {
    if (node.level === null || node.level === undefined) {
      allAtLeast3 = false;
      continue;
    }
    const weight = weightOrOne(node.weight);
    rated += 1;
    weightSum += weight;
    weighted += weight * (node.level / 4);
    if (node.level < 3) allAtLeast3 = false;
  }
  const coverage = total === 0 ? 0 : rated / total;
  const eclipse = weightSum === 0 ? null : (weighted / weightSum) * 100;
  return {
    eclipse,
    coverage,
    fullyEclipsed: allAtLeast3 && rated === total,
    rated,
    total,
  };
}

export interface HistoryPoint {
  date: string;
  eclipse: number;
}

export function historySeries(
  items: { id: string; weight: number; history: { date: string; to: number | null }[] }[],
): HistoryPoint[] {
  const events: { date: string; id: string; to: number | null; order: number }[] = [];
  items.forEach((item) => {
    item.history.forEach((entry, index) => {
      events.push({ date: entry.date, id: item.id, to: entry.to, order: index });
    });
  });
  if (events.length === 0) return [];
  events.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
  const level = new Map<string, number | null>();
  for (const item of items) level.set(item.id, null);
  const points: HistoryPoint[] = [];
  for (const event of events) {
    level.set(event.id, event.to);
    const snapshot = items.map((item) => ({
      level: level.get(item.id) ?? null,
      weight: item.weight,
    }));
    const eclipse = eclipseOf(snapshot).eclipse;
    if (eclipse !== null) points.push({ date: event.date, eclipse });
  }
  return points;
}

export function levelCounts(nodes: WeightedLevel[]): number[] {
  const counts = [0, 0, 0, 0, 0];
  for (const node of nodes) {
    if (node.level === null || node.level < 0 || node.level > 4) continue;
    counts[node.level] += 1;
  }
  return counts;
}

const DAY_MS = 86_400_000;
const REVIEW_DAYS = 548;

export function parseDay(value: string): number {
  const [year, month, day] = value.split('-').map(Number);
  return Date.UTC(year, (month || 1) - 1, day || 1);
}

export function needsReview(
  level: number | null,
  evidence: { date: string }[],
  today = new Date(),
): boolean {
  if (level === null || level < 2) return false;
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return evidence.some((item) => (now - parseDay(item.date)) / DAY_MS > REVIEW_DAYS);
}
