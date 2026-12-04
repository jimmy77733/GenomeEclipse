import type { LeafView } from './types';

/**
 * Deterministically generates in-memory demo levels when ?demo=levels is specified.
 * NEVER writes to disk, never commits to data/.
 */
export function isDemoLevels(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.search.includes('demo=levels');
}

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

/**
 * Injects deterministic demo levels [null, 0, 1, 2, 3, 4] into leaf nodes in memory.
 */
export function applyDemoLevels(leaves: LeafView[]): void {
  for (const leaf of leaves) {
    const h = hashString(leaf.id);
    // Distribution: 20% null (unrated), 16% Level 0, 20% Level 1, 20% Level 2, 14% Level 3, 10% Level 4
    const bucket = h % 100;
    let level: number | null = null;
    if (bucket < 18) {
      level = null;
    } else if (bucket < 34) {
      level = 0;
    } else if (bucket < 54) {
      level = 1;
    } else if (bucket < 74) {
      level = 2;
    } else if (bucket < 88) {
      level = 3;
    } else {
      level = 4;
    }
    leaf.level = level;
  }
}
