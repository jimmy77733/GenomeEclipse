import type { Dataset, Localized } from '../data/types';

export const CLUSTER_COLORS: Record<string, string> = {
  tech: '#ff4fd8',
  mfg: '#3dfff2',
  build: '#f0c84a',
  logi: '#7cff6b',
  health: '#4cc9ff',
  fin: '#c084fc',
  law: '#ff7a45',
  edu: '#ffe14a',
  creative: '#ff4d8d',
  biz: '#5b8cff',
  retail: '#ff5d5d',
  agri: '#9dff57',
  energy: '#ffb020',
  sci: '#67f7ff',
  care: '#ff9ad5',
  security: '#b388ff',
  sport: '#ff6ec7',
  telecom: '#49f2c8',
};

export const CENTRAL_HUB = { x: 0, y: 0, z: 0 };

/**
 * 18 clusters distributed via spherical Fibonacci (radius 9 +- 25%)
 * relaxed with 3D force-directed layout (repulsion min dist >= 4.0, affinity springs).
 * Baked constant table with fixed seed.
 */
export const CLUSTER_POSITIONS: Record<string, [number, number, number]> = {
  health: [1.30, 9.33, 0.83], // R=9.45
  care: [-3.69, 9.20, -0.84], // R=9.95
  edu: [-0.19, 7.81, -2.99], // R=8.37
  creative: [-1.88, 6.60, 2.09], // R=7.18
  sport: [-7.05, 7.55, 1.45], // R=10.43
  biz: [9.08, 5.21, -0.01], // R=10.47
  retail: [7.35, 1.24, 2.88], // R=7.99
  fin: [5.61, 6.40, -3.70], // R=9.28
  law: [4.61, 6.49, 1.40], // R=8.08
  security: [1.19, 4.84, 4.96], // R=7.03
  tech: [-1.03, -6.56, -6.49], // R=9.29
  sci: [-3.51, -6.26, -1.83], // R=7.41
  telecom: [-5.33, -5.95, -5.81], // R=9.87
  mfg: [3.12, -6.64, -0.81], // R=7.38
  build: [-0.74, -9.42, 1.46], // R=9.56
  energy: [-0.09, -8.81, -2.84], // R=9.26
  logi: [5.14, -3.40, 3.65], // R=7.16
  agri: [2.37, -7.07, 3.50], // R=8.24
};

export interface PlacedCluster {
  id: string;
  name: Localized;
  shortName?: Localized;
  x: number;
  y: number;
  z: number;
  color: string;
  leafCount: number;
}

export interface PlacedMid {
  id: string;
  industryId: string;
  name: Localized;
  shortName?: Localized;
  x: number;
  y: number;
  z: number;
  color: string;
}

export interface PlacedNode {
  id: string;
  midId: string;
  industryId: string;
  x: number;
  y: number;
  z: number;
  color: string;
  level: number | null;
}

export interface WorldLayout {
  hub: { x: number; y: number; z: number };
  clusters: PlacedCluster[];
  mids: PlacedMid[];
  nodes: PlacedNode[];
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ];
}

export function layoutWorld(dataset: Dataset): WorldLayout {
  const rng = mulberry32(20261010);
  const clusters: PlacedCluster[] = [];
  const mids: PlacedMid[] = [];
  const nodes: PlacedNode[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (const industry of dataset.industries) {
    const coords = CLUSTER_POSITIONS[industry.id] ?? [0, 8, 0];
    const center = { x: coords[0], y: coords[1], z: coords[2] };
    const color = CLUSTER_COLORS[industry.id] ?? '#8cf';
    const leafCount = industry.mids.reduce((sum, mid) => sum + mid.leaves.length, 0);
    clusters.push({ id: industry.id, name: industry.name, shortName: industry.shortName, ...center, color, leafCount });

    // Direction pointing away from Central Hub (0,0,0)
    const outLen = Math.max(0.001, Math.hypot(center.x, center.y, center.z));
    const outDir = { x: center.x / outLen, y: center.y / outLen, z: center.z / outLen };

    industry.mids.forEach((mid, midIndex) => {
      const angle = midIndex * golden;
      const radius = 1.35 + rng() * 0.85;
      
      // Branch in a hemisphere oriented outward away from Hub
      const midPos = {
        x: center.x + Math.cos(angle) * radius + outDir.x * 0.45,
        y: center.y + Math.sin(angle) * radius * 0.85 + outDir.y * 0.45,
        z: center.z + (rng() - 0.5) * 1.5 + outDir.z * 0.45,
      };
      mids.push({
        id: mid.id,
        industryId: industry.id,
        name: mid.name,
        shortName: mid.shortName,
        color,
        ...midPos,
      });

      mid.leaves.forEach((leaf, leafIndex) => {
        const leafAngle = leafIndex * golden + rng() * 0.4;
        const leafRadius = 0.22 + 0.78 * Math.sqrt((leafIndex + 0.5) / Math.max(1, mid.leaves.length));
        nodes.push({
          id: leaf.id,
          midId: mid.id,
          industryId: industry.id,
          level: leaf.level,
          color,
          x: midPos.x + Math.cos(leafAngle) * leafRadius * (0.9 + rng() * 0.4) + outDir.x * 0.15,
          y: midPos.y + Math.sin(leafAngle) * leafRadius * (0.75 + rng() * 0.3) + outDir.y * 0.15,
          z: midPos.z + (rng() - 0.5) * leafRadius + outDir.z * 0.15,
        });
      });
    });
  }

  return { hub: CENTRAL_HUB, clusters, mids, nodes };
}

export function nearestPoint<T extends { x: number; y: number; z: number }>(
  items: T[],
  x: number,
  y: number,
  z: number,
): T {
  let best = items[0]!;
  let bestDist = Infinity;
  for (const item of items) {
    const dist = (item.x - x) ** 2 + (item.y - y) ** 2 + (item.z - z) ** 2;
    if (dist < bestDist) {
      best = item;
      bestDist = dist;
    }
  }
  return best;
}
