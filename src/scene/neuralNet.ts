import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  LineSegments,
  ShaderMaterial,
  Vector3,
} from 'three';
import type { WorldLayout } from './layout';
import { TRUNK_PAIRS } from '../creature/navGraph';

export interface NeuralNet {
  lines: LineSegments;
  material: ShaderMaterial;
  applyWetAt: (x: number, y: number, z: number, radius?: number) => void;
  decayWet: (dt: number) => void;
  update: (input: {
    time: number;
    radius: number;
    focusClusterIndex: number;
    selectedNodeIndex: number;
    selectedMidIndex: number;
    motion: number;
  }) => void;
  dispose: () => void;
}

function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h % 10000) / 10000;
}

const vertexShader = /* glsl */ `
attribute float aT;
attribute float aLevel;
attribute float aClusterIndex;
attribute float aNodeId;
attribute float aMidId;
attribute float aLeafLevel;
attribute vec3 aColor;
attribute float aSeed;
attribute float aWet;

uniform float uTime;
uniform float uMotion;

varying float vT;
varying float vLevel;
varying float vClusterIndex;
varying float vNodeId;
varying float vMidId;
varying float vLeafLevel;
varying vec3 vColor;
varying float vSeed;
varying float vWet;
varying float vDistToCam;

void main() {
  vec3 pos = position;
  if (aLeafLevel >= 2.5 && uMotion > 0.1) {
    float tick = floor(uTime * 18.0);
    float j = sin(tick + aSeed * 37.0 + aT * 10.0);
    pos += vec3(j * 0.02, cos(tick * 1.3) * 0.015, 0.0);
  }
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vDistToCam = -mv.z;
  gl_Position = projectionMatrix * mv;

  vT = aT;
  vLevel = aLevel;
  vClusterIndex = aClusterIndex;
  vNodeId = aNodeId;
  vMidId = aMidId;
  vLeafLevel = aLeafLevel;
  vColor = aColor;
  vSeed = aSeed;
  vWet = aWet;
}
`;

const fragmentShader = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uMotion;
uniform float uGrowInd;
uniform float uGrowLeaf;
uniform float uFocusCluster;
uniform float uSelectedNode;
uniform float uSelectedMid;

varying float vT;
varying float vLevel;
varying float vClusterIndex;
varying float vNodeId;
varying float vMidId;
varying float vLeafLevel;
varying vec3 vColor;
varying float vSeed;
varying float vWet;
varying float vDistToCam;

void main() {
  if (vDistToCam > 120.0) discard;
  float distAlpha = smoothstep(120.0, 85.0, vDistToCam);

  // Level 0: Inter-cluster Highway Trunks (always visible, two-end color gradient)
  if (vLevel < 0.5) {
    float trunkPulse = 0.0;
    if (uMotion > 0.1) {
      float wave = fract(vT * 1.5 - uTime * 0.22 + vSeed);
      trunkPulse = smoothstep(0.08, 0.0, abs(wave - 0.5)) * 0.45;
    }
    vec3 trunkCol = vColor * (0.35 + trunkPulse);
    float trunkAlpha = (0.32 + trunkPulse * 0.4) * distAlpha;
    if (vWet > 0.01) {
      trunkCol += vec3(0.65, 0.95, 1.0) * vWet * 0.9;
      trunkAlpha = max(trunkAlpha, vWet * 0.85);
    }
    gl_FragColor = vec4(trunkCol, trunkAlpha);
    return;
  }

  // Growth LOD
  if (vLevel < 1.5) {
    // Level 1: Cluster center -> Mid is the main radial web (always visible!)
  } else if (vLevel < 2.5) {
    if (vT > uGrowLeaf || uGrowLeaf < 0.01) discard;
  } else {
    if (uGrowLeaf < 0.22) discard;
  }

  // Dim non-focus clusters
  float focusFactor = 1.0;
  if (uFocusCluster >= 0.0 && abs(vClusterIndex - uFocusCluster) > 0.5) {
    focusFactor = 0.25;
  }

  // Highlight selected path (cluster -> mid -> leaf)
  bool isSelectedPath = false;
  if (uSelectedNode >= 0.0) {
    if (vLevel > 1.5 && vLevel < 2.5 && abs(vNodeId - uSelectedNode) < 0.5) {
      isSelectedPath = true;
    } else if (vLevel < 1.5 && abs(vMidId - uSelectedMid) < 0.5) {
      isSelectedPath = true;
    }
  }

  // Signal pulse
  float pulse = 0.0;
  if (uMotion > 0.1) {
    float wave = fract(vT - uTime * 0.35 + vSeed);
    pulse = smoothstep(0.045, 0.0, abs(wave - 0.5));
  }

  // Base color blending towards white at node endpoints
  vec3 col = mix(vColor, vec3(1.0, 1.0, 1.0), vT * 0.45);

  // Magenta pulse & tint for level 3 and 4 nodes
  if (vLeafLevel >= 2.5) {
    vec3 magenta = vec3(1.0, 0.12, 0.75);
    col = mix(col, magenta, 0.45 + pulse * 0.55);
  } else {
    col += vec3(0.65, 0.85, 1.0) * pulse * 1.5;
  }

  float alpha = mix(0.14, 0.32, vT) * focusFactor;
  alpha += pulse * 0.65;

  // Level 1 radial lines: soft brightness x1.3, not thickened
  if (vLevel < 1.5) {
    col *= mix(1.3, 1.05, uGrowLeaf);
    alpha = max(alpha * 0.75, mix(0.36, 0.22, uGrowLeaf));
  }

  if (isSelectedPath) {
    col *= 3.0;
    alpha = max(alpha, 0.92);
  }

  if (vWet > 0.01) {
    col += vec3(0.65, 0.95, 1.0) * vWet * 0.95;
    alpha = max(alpha, vWet * 0.85);
  }

  alpha *= distAlpha;
  gl_FragColor = vec4(col, alpha);
}
`;

export function createNeuralNet(
  layout: WorldLayout,
  isMobile: boolean,
  nebulaByCluster?: Map<string, { x: number; y: number; z: number }[]>,
): NeuralNet {
  const segmentsPerCurve = isMobile ? 6 : 12;

  const clusterIndexMap = new Map<string, number>();
  layout.clusters.forEach((c, idx) => clusterIndexMap.set(c.id, idx));

  const midIndexMap = new Map<string, number>();
  layout.mids.forEach((m, idx) => midIndexMap.set(m.id, idx));

  const clusterColorMap = new Map<string, [number, number, number]>();
  layout.clusters.forEach((c) => {
    const col = new Color(c.color);
    clusterColorMap.set(c.id, [col.r, col.g, col.b]);
  });

  const positions: number[] = [];
  const aTArr: number[] = [];
  const aLevelArr: number[] = [];
  const aClusterArr: number[] = [];
  const aNodeIdArr: number[] = [];
  const aMidIdArr: number[] = [];
  const aLeafLevelArr: number[] = [];
  const aColorArr: number[] = [];
  const aSeedArr: number[] = [];

  const addSegment = (
    p1: Vector3,
    t1: number,
    p2: Vector3,
    t2: number,
    level: number,
    clusterIdx: number,
    nodeId: number,
    midId: number,
    leafLevel: number,
    colorA: [number, number, number],
    colorB: [number, number, number],
    seed: number,
  ) => {
    positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    aTArr.push(t1, t2);
    aLevelArr.push(level, level);
    aClusterArr.push(clusterIdx, clusterIdx);
    aNodeIdArr.push(nodeId, nodeId);
    aMidIdArr.push(midId, midId);
    aLeafLevelArr.push(leafLevel, leafLevel);
    aColorArr.push(colorA[0], colorA[1], colorA[2], colorB[0], colorB[1], colorB[2]);
    aSeedArr.push(seed, seed);
  };

  const addCurve = (
    start: Vector3,
    end: Vector3,
    level: number,
    clusterIdx: number,
    nodeId: number,
    midId: number,
    leafLevel: number,
    colorA: [number, number, number],
    colorB: [number, number, number] = colorA,
    seed: number,
    customCtrl?: Vector3,
  ) => {
    const dir = new Vector3().subVectors(end, start);
    const len = dir.length();
    if (len < 0.001) return;

    let control: Vector3;
    if (customCtrl) {
      control = customCtrl;
    } else {
      // Dendrite-like perpendicular curve
      const up = Math.abs(dir.y) > 0.8 * len ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
      const perp = new Vector3().crossVectors(dir, up).normalize();
      // Rotate perp around dir by pseudo-random seed
      perp.applyAxisAngle(dir.clone().normalize(), seed * Math.PI * 2);

      control = new Vector3()
        .addVectors(start, end)
        .multiplyScalar(0.5)
        .addScaledVector(perp, 0.15 * len);
    }

    let prev = start.clone();
    let prevT = 0;
    for (let i = 1; i <= segmentsPerCurve; i += 1) {
      const t = i / segmentsPerCurve;
      const oneMinusT = 1 - t;
      const curr = new Vector3()
        .copy(start)
        .multiplyScalar(oneMinusT * oneMinusT)
        .addScaledVector(control, 2 * oneMinusT * t)
        .addScaledVector(end, t * t);

      const cA: [number, number, number] = [
        colorA[0] + (colorB[0] - colorA[0]) * prevT,
        colorA[1] + (colorB[1] - colorA[1]) * prevT,
        colorA[2] + (colorB[2] - colorA[2]) * prevT,
      ];
      const cB: [number, number, number] = [
        colorA[0] + (colorB[0] - colorA[0]) * t,
        colorA[1] + (colorB[1] - colorA[1]) * t,
        colorA[2] + (colorB[2] - colorA[2]) * t,
      ];

      addSegment(prev, prevT, curr, t, level, clusterIdx, nodeId, midId, leafLevel, cA, cB, seed);
      prev = curr;
      prevT = t;
    }
  };

  // 0a. Radial Highway Trunks from Central Hub to 18 Clusters (Level 0)
  const hubPos = new Vector3(0, 0, 0);
  const hubColor: [number, number, number] = [0.35, 0.9, 1.0];
  for (const cluster of layout.clusters) {
    const end = new Vector3(cluster.x, cluster.y, cluster.z);
    const colorB = clusterColorMap.get(cluster.id) ?? [0.5, 0.8, 1];
    const ctrl = new Vector3(cluster.x * 0.5, cluster.y * 0.5 + 0.25, cluster.z * 0.5);
    const seed = hashString(`trunk_hub_${cluster.id}`);
    addCurve(hubPos, end, 0.0, -1, -1, -1, 0, hubColor, colorB, seed, ctrl);
  }

  // 0b. Inter-cluster Highway Trunks (15 affinity trunks, Level 0, gradient colors)
  for (const [idA, idB] of TRUNK_PAIRS) {
    const clusterA = layout.clusters.find((c) => c.id === idA);
    const clusterB = layout.clusters.find((c) => c.id === idB);
    if (!clusterA || !clusterB) continue;

    const start = new Vector3(clusterA.x, clusterA.y, clusterA.z);
    const end = new Vector3(clusterB.x, clusterB.y, clusterB.z);
    const colorA = clusterColorMap.get(idA) ?? [0.5, 0.8, 1];
    const colorB = clusterColorMap.get(idB) ?? [0.5, 0.8, 1];

    const mx = (start.x + end.x) / 2;
    const my = (start.y + end.y) / 2;
    const mz = (start.z + end.z) / 2;
    const dist = start.distanceTo(end);
    const mLen = Math.max(0.01, Math.hypot(mx, my, mz));
    const arch = dist * 0.12;
    const ctrl = new Vector3(
      mx + (mx / mLen) * arch,
      my + (my / mLen) * arch,
      mz + (mz / mLen) * arch,
    );

    const seed = hashString(`trunk_${idA}_${idB}`);
    addCurve(start, end, 0.0, -1, -1, -1, 0, colorA, colorB, seed, ctrl);
  }

  // 1. Cluster center -> Mid nodes (Level 1: single clean curve, no duplicate thickening)
  for (const mid of layout.mids) {
    const cluster = layout.clusters.find((c) => c.id === mid.industryId);
    if (!cluster) continue;
    const start = new Vector3(cluster.x, cluster.y, cluster.z);
    const end = new Vector3(mid.x, mid.y, mid.z);
    const clusterIdx = clusterIndexMap.get(cluster.id) ?? 0;
    const midIdx = midIndexMap.get(mid.id) ?? 0;
    const color = clusterColorMap.get(cluster.id) ?? [0.5, 0.8, 1];
    const seed = hashString(cluster.id + mid.id);
    addCurve(start, end, 1.0, clusterIdx, -1, midIdx, 0, color, color, seed);
  }

  // 2. Mid node -> Leaf nodes
  layout.nodes.forEach((node, nodeIdx) => {
    const mid = layout.mids.find((m) => m.id === node.midId);
    if (!mid) return;
    const start = new Vector3(mid.x, mid.y, mid.z);
    const end = new Vector3(node.x, node.y, node.z);
    const clusterIdx = clusterIndexMap.get(node.industryId) ?? 0;
    const midIdx = midIndexMap.get(mid.id) ?? 0;
    const color = clusterColorMap.get(node.industryId) ?? [0.5, 0.8, 1];
    const seed = hashString(mid.id + node.id);
    const leafLevel = node.level ?? 0;
    addCurve(start, end, 2.0, clusterIdx, nodeIdx, midIdx, leafLevel, color, color, seed);
  });

  // 3. Leaf node -> 2 nearest nebula particles in same cluster
  layout.nodes.forEach((node, nodeIdx) => {
    const clusterIdx = clusterIndexMap.get(node.industryId) ?? 0;
    const color = clusterColorMap.get(node.industryId) ?? [0.5, 0.8, 1];
    const nodePos = new Vector3(node.x, node.y, node.z);
    const clusterNebula = nebulaByCluster?.get(node.industryId);

    if (clusterNebula && clusterNebula.length > 0) {
      const candidates: { pos: Vector3; dist: number }[] = [];
      for (const pt of clusterNebula) {
        const d = Math.hypot(node.x - pt.x, node.y - pt.y, node.z - pt.z);
        if (d > 0.05 && d <= 1.5) {
          candidates.push({ pos: new Vector3(pt.x, pt.y, pt.z), dist: d });
        }
      }
      candidates.sort((a, b) => a.dist - b.dist);
      const nearestTwo = candidates.slice(0, 2);
      nearestTwo.forEach((nb, nbIdx) => {
        const seed = hashString(node.id + '-neb-' + nbIdx);
        addSegment(nodePos, 0, nb.pos, 1, 3.0, clusterIdx, nodeIdx, -1, node.level ?? 0, color, color, seed);
      });
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('aT', new BufferAttribute(new Float32Array(aTArr), 1));
  geometry.setAttribute('aLevel', new BufferAttribute(new Float32Array(aLevelArr), 1));
  geometry.setAttribute('aClusterIndex', new BufferAttribute(new Float32Array(aClusterArr), 1));
  geometry.setAttribute('aNodeId', new BufferAttribute(new Float32Array(aNodeIdArr), 1));
  geometry.setAttribute('aMidId', new BufferAttribute(new Float32Array(aMidIdArr), 1));
  geometry.setAttribute('aLeafLevel', new BufferAttribute(new Float32Array(aLeafLevelArr), 1));
  geometry.setAttribute('aColor', new BufferAttribute(new Float32Array(aColorArr), 3));
  geometry.setAttribute('aSeed', new BufferAttribute(new Float32Array(aSeedArr), 1));

  const wetCount = positions.length / 3;
  const aWetArr = new Float32Array(wetCount);
  const wetAttr = new BufferAttribute(aWetArr, 1);
  wetAttr.usage = DynamicDrawUsage;
  geometry.setAttribute('aWet', wetAttr);

  const activeWetIndices = new Set<number>();

  const applyWetAt = (x: number, y: number, z: number, radius = 0.35) => {
    const rSq = radius * radius;
    for (let i = 0; i < wetCount; i++) {
      const px = positions[i * 3]!;
      const py = positions[i * 3 + 1]!;
      const pz = positions[i * 3 + 2]!;
      const dx = px - x;
      const dy = py - y;
      const dz = pz - z;
      if (dx * dx + dy * dy + dz * dz <= rSq) {
        aWetArr[i] = 1.0;
        activeWetIndices.add(i);
      }
    }
    wetAttr.needsUpdate = true;
  };

  const decayWet = (dt: number) => {
    if (activeWetIndices.size === 0) return;
    const factor = Math.exp(-dt / 3.0);
    const toRemove: number[] = [];
    for (const idx of activeWetIndices) {
      const nextVal = aWetArr[idx]! * factor;
      if (nextVal < 0.02) {
        aWetArr[idx] = 0;
        toRemove.push(idx);
      } else {
        aWetArr[idx] = nextVal;
      }
    }
    for (const idx of toRemove) {
      activeWetIndices.delete(idx);
    }
    wetAttr.needsUpdate = true;
  };

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMotion: { value: 1 },
      uGrowInd: { value: 0 },
      uGrowLeaf: { value: 0 },
      uFocusCluster: { value: -1 },
      uSelectedNode: { value: -1 },
      uSelectedMid: { value: -1 },
    },
  });

  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false;

  return {
    lines,
    material,
    applyWetAt,
    decayWet,
    update({ time, radius, focusClusterIndex, selectedNodeIndex, selectedMidIndex, motion }) {
      material.uniforms.uTime.value = time;
      material.uniforms.uMotion.value = motion;
      // Growth progress:
      // r: 18 -> 12: cluster -> mid lines grow
      // r: 7.5 -> 4.5: mid -> leaf lines grow
      material.uniforms.uGrowInd.value = smoothstep(18, 12, radius);
      material.uniforms.uGrowLeaf.value = smoothstep(7.5, 4.5, radius);
      material.uniforms.uFocusCluster.value = focusClusterIndex;
      material.uniforms.uSelectedNode.value = selectedNodeIndex;
      material.uniforms.uSelectedMid.value = selectedMidIndex;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
