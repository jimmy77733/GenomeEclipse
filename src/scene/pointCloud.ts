import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  ShaderMaterial,
  StaticDrawUsage,
  Vector3,
  Vector4,
} from 'three';
import { fragmentShader, vertexShader } from './shaders';
import { hexToRgb, type WorldLayout } from './layout';

const TRAIL = 8;
const RIPPLES = 4;

export interface CloudSample {
  x: number;
  y: number;
  z: number;
}

export interface PointCloud {
  points: Points;
  material: ShaderMaterial;
  nodeCount: number;
  grab: CloudSample[];
  nebulaByCluster: Map<string, { x: number; y: number; z: number }[]>;
  setDrawKeep: (keep: number) => void;
  setFocus: (x: number, y: number, z: number, closeFactor: number) => void;
  pushRipple: (x: number, y: number, z: number, amp: number, time: number) => void;
  setCreature: (x: number, y: number, z: number, time: number) => void;
  setSelected: (idIndex: number) => void;
  setGather: (value: number) => void;
  setOverview: (value: number) => void;
  setMotion: (value: number) => void;
  setFlash: (points: { x: number; y: number; z: number }[]) => void;
  setHeatmap: (enabled: boolean) => void;
  dispose: () => void;
}

function saturate(rgb: [number, number, number], amount: number): [number, number, number] {
  const luma = (rgb[0] + rgb[1] + rgb[2]) / 3;
  return rgb.map((channel) => Math.min(1, Math.max(0, luma + (channel - luma) * (1 + amount)))) as [
    number,
    number,
    number,
  ];
}

function shiftHue(rgb: [number, number, number], degrees: number): [number, number, number] {
  const [r, g, b] = rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d > 0.0001) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  h = (h + degrees + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let next: [number, number, number] = [0, 0, 0];
  if (h < 60) next = [c, x, 0];
  else if (h < 120) next = [x, c, 0];
  else if (h < 180) next = [0, c, x];
  else if (h < 240) next = [0, x, c];
  else if (h < 300) next = [x, 0, c];
  else next = [c, 0, x];
  return [next[0] + m, next[1] + m, next[2] + m];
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

export function createPointCloud(layout: WorldLayout, cap: number): PointCloud {
  const nodeCount = layout.nodes.length;
  const extra = Math.max(0, cap - nodeCount);
  const nebulaCount = Math.floor(extra * 0.88);
  const dustCount = extra - nebulaCount;
  const count = nodeCount + nebulaCount + dustCount;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const edges = new Float32Array(count * 3);
  const eclipses = new Float32Array(count);
  const sizes = new Float32Array(count);
  const levels = new Float32Array(count);
  const kinds = new Float32Array(count);
  const phases = new Float32Array(count);
  const keeps = new Float32Array(count);
  const radials = new Float32Array(count);
  const ids = new Float32Array(count);
  const centers = new Float32Array(count * 3);
  const scatters = new Float32Array(count * 3);
  const rng = mulberry32(20261011);
  const grab: CloudSample[] = [];

  const write = (
    index: number,
    x: number,
    y: number,
    z: number,
    color: [number, number, number],
    edge: [number, number, number],
    eclipse: number,
    size: number,
    level: number,
    kind: number,
    radial: number,
    id: number,
    cx: number,
    cy: number,
    cz: number,
  ) => {
    positions[index * 3] = x;
    positions[index * 3 + 1] = y;
    positions[index * 3 + 2] = z;
    colors[index * 3] = color[0];
    colors[index * 3 + 1] = color[1];
    colors[index * 3 + 2] = color[2];
    edges[index * 3] = edge[0];
    edges[index * 3 + 1] = edge[1];
    edges[index * 3 + 2] = edge[2];
    eclipses[index] = eclipse;
    sizes[index] = size;
    levels[index] = level;
    kinds[index] = kind;
    phases[index] = rng() * Math.PI * 2;
    keeps[index] = kind > 1.5 ? 0 : rng();
    radials[index] = radial;
    ids[index] = id;
    centers[index * 3] = cx;
    centers[index * 3 + 1] = cy;
    centers[index * 3 + 2] = cz;
    const radius = 48 + rng() * 36;
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    scatters[index * 3] = Math.sin(phi) * Math.cos(theta) * radius;
    scatters[index * 3 + 1] = Math.cos(phi) * radius * 0.55;
    scatters[index * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
  };

  const coverageByIndustry = new Map<string, number>();
  const grouped = new Map<string, { level: number | null; weight: number }[]>();
  for (const node of layout.nodes) {
    const list = grouped.get(node.industryId) ?? [];
    list.push({ level: node.level, weight: 1 });
    grouped.set(node.industryId, list);
  }
  for (const [id, items] of grouped) {
    const evaluated = items.filter((item) => item.level !== null).length;
    coverageByIndustry.set(id, evaluated / Math.max(1, items.length));
  }
  const hueByMid = new Map<string, number>();
  for (const mid of layout.mids) {
    let hash = 0;
    for (const char of mid.id) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
    hueByMid.set(mid.id, (hash % 31) - 15);
  }

  layout.nodes.forEach((node, index) => {
    const cluster = layout.clusters.find((item) => item.id === node.industryId);
    const base = saturate(shiftHue(hexToRgb(node.color), hueByMid.get(node.midId) ?? 0), 0.35);
    const edge = saturate(shiftHue(base, 36), -0.15);
    // Node's own level determines tear: level 3 = 0.5, level 4 = 1.0
    const eclipse = node.level !== null && node.level >= 3 ? (node.level - 2) / 2.0 : 0;
    write(
      index,
      node.x,
      node.y,
      node.z,
      base,
      edge,
      eclipse,
      node.level === null ? 8 : 14,
      node.level ?? -1,
      2,
      0.12,
      index,
      cluster?.x ?? node.x,
      cluster?.y ?? node.y,
      cluster?.z ?? node.z,
    );
  });

  const nebulaByCluster = new Map<string, { x: number; y: number; z: number }[]>();
  for (const cluster of layout.clusters) {
    nebulaByCluster.set(cluster.id, []);
  }

  const clusterAngleMap = new Map<string, number>();
  layout.clusters.forEach((c) => {
    const outAngle = Math.atan2(c.y, c.x);
    clusterAngleMap.set(c.id, outAngle);
  });

  const nodesByCluster = new Map<string, typeof layout.nodes>();
  for (const cluster of layout.clusters) {
    nodesByCluster.set(
      cluster.id,
      layout.nodes.filter((n) => n.industryId === cluster.id),
    );
  }

  const particlesPerCluster = Math.floor(nebulaCount / Math.max(1, layout.clusters.length));
  let particleCursor = 0;

  for (const cluster of layout.clusters) {
    const clusterNodes = nodesByCluster.get(cluster.id) ?? [];
    const baseAngle = clusterAngleMap.get(cluster.id) ?? 0;
    const clusterNebula = nebulaByCluster.get(cluster.id)!;
    const armCount = 5; // 5 feathery arms

    for (let p = 0; p < particlesPerCluster && particleCursor < nebulaCount; p += 1) {
      const inCore = rng() < 0.65;
      let x: number, y: number, z: number, radial: number;

      if (inCore) {
        // ~65% dense core clustered tightly around cluster center with jewel-like concentration
        const rNorm = rng() ** 3.0;
        radial = rNorm * 0.25;
        const spread = rNorm * 0.65;
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        x = cluster.x + Math.sin(phi) * Math.cos(theta) * spread;
        y = cluster.y + Math.sin(phi) * Math.sin(theta) * spread * 0.88;
        z = cluster.z + Math.cos(phi) * spread * 0.68;
      } else {
        // ~35% feathery filament arms: soft and delicate, spreading across Gaussian width
        const arm = Math.floor(rng() * armCount);
        radial = 0.25 + rng() * 0.75;
        const armDist = radial * 3.6;
        const twist = (radial - 0.25) * 0.75;
        const armAngle = baseAngle + (arm / armCount) * Math.PI * 2 + twist;
        const lateralSpread = (rng() + rng() + rng() - 1.5) * 0.55 * (0.5 + radial * 0.5);
        const zSpread = (rng() + rng() - 1.0) * 0.48;
        x = cluster.x + Math.cos(armAngle) * armDist - Math.sin(armAngle) * lateralSpread;
        y = cluster.y + Math.sin(armAngle) * armDist + Math.cos(armAngle) * lateralSpread;
        z = cluster.z + zSpread;
      }

      clusterNebula.push({ x, y, z });

      const node = clusterNodes[p % Math.max(1, clusterNodes.length)] ?? layout.nodes[0]!;
      const base = saturate(shiftHue(hexToRgb(node.color), hueByMid.get(node.midId) ?? 0), 0.45);
      const edge = saturate(shiftHue(base, inCore ? 28 : 48), -0.2);
      const cov = coverageByIndustry.get(cluster.id) ?? 0;
      const nearEclipse = node.level !== null && node.level >= 3 ? ((node.level - 2) / 2.0) * cov : 0;

      write(
        nodeCount + particleCursor,
        x,
        y,
        z,
        base,
        edge,
        nearEclipse,
        inCore ? 3.4 + (1 - radial) * 5.2 : 2.0 + rng() * 2.5,
        -1,
        1,
        radial,
        -1,
        cluster.x,
        cluster.y,
        cluster.z,
      );
      if (particleCursor % 40 === 0) grab.push({ x, y, z });
      particleCursor += 1;
    }
  }

  for (let i = 0; i < dustCount; i += 1) {
    const cluster = layout.clusters[i % layout.clusters.length]!;
    const spread = 2.0 + rng() * 5.0;
    const x = cluster.x + (rng() - 0.5) * spread;
    const y = cluster.y + (rng() - 0.5) * spread;
    const z = cluster.z + (rng() - 0.5) * spread;
    write(
      nodeCount + particleCursor + i,
      x,
      y,
      z,
      saturate(hexToRgb(cluster.color), 0.2),
      saturate(shiftHue(hexToRgb(cluster.color), 28), -0.25),
      0,
      1.6 + rng() * 2.2,
      -1,
      0,
      0.8,
      -1,
      cluster.x,
      cluster.y,
      cluster.z,
    );
  }

  const geometry = new BufferGeometry();
  const positionAttr = new BufferAttribute(positions, 3);
  positionAttr.setUsage(StaticDrawUsage);
  geometry.setAttribute('position', positionAttr);
  geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
  geometry.setAttribute('aEdge', new BufferAttribute(edges, 3));
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
  geometry.setAttribute('aLevel', new BufferAttribute(levels, 1));
  geometry.setAttribute('aKind', new BufferAttribute(kinds, 1));
  geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));
  geometry.setAttribute('aKeep', new BufferAttribute(keeps, 1));
  geometry.setAttribute('aRadial', new BufferAttribute(radials, 1));
  geometry.setAttribute('aId', new BufferAttribute(ids, 1));
  geometry.setAttribute('aEclipse', new BufferAttribute(eclipses, 1));
  geometry.setAttribute('aCenter', new BufferAttribute(centers, 3));
  geometry.setAttribute('aScatter', new BufferAttribute(scatters, 3));
  geometry.setDrawRange(0, count);

  const trail = Array.from({ length: TRAIL }, () => new Vector3(0, -999, 0));
  const trailW = new Float32Array(TRAIL);
  const ripples = Array.from({ length: RIPPLES }, () => new Vector4(0, -999, 0, -10));
  const rippleAmp = new Float32Array(RIPPLES);
  const flash = [new Vector4(0, -999, 0, 0), new Vector4(0, -999, 0, 0), new Vector4(0, -999, 0, 0)];
  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGather: { value: 1 },
      uPixelRatio: { value: 1 },
      uDustKeep: { value: 1 },
      uFocusPos: { value: new Vector3(0, 0, 0) },
      uCloseFactor: { value: 0 },
      uMotion: { value: 1 },
      uPushRadius: { value: 2.1 },
      uPushStrength: { value: 1.35 },
      uOverview: { value: 0 },
      uSelectedId: { value: -2 },
      uPointScale: { value: 1 },
      uBright: { value: 1.2 },
      uCreature: { value: new Vector3() },
      uTrail: { value: trail },
      uTrailW: { value: trailW },
      uRipple: { value: ripples },
      uRippleAmp: { value: rippleAmp },
      uFlash: { value: flash },
      uHeatmapMode: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const trailSlots = Array.from({ length: TRAIL }, () => ({ x: 0, y: -999, z: 0, t: -10 }));
  let rippleCursor = 0;

  return {
    points,
    material,
    nodeCount,
    grab,
    nebulaByCluster,
    setHeatmap(enabled: boolean) {
      material.uniforms.uHeatmapMode.value = enabled ? 1 : 0;
    },
    setDrawKeep(keep: number) {
      material.uniforms.uDustKeep.value = Math.min(1, Math.max(0.15, keep));
      geometry.setDrawRange(0, count);
    },
    setFocus(x: number, y: number, z: number, closeFactor: number) {
      (material.uniforms.uFocusPos.value as Vector3).set(x, y, z);
      material.uniforms.uCloseFactor.value = closeFactor;
    },
    pushRipple(x, y, z, amp, time) {
      ripples[rippleCursor].set(x, y, z, time);
      rippleAmp[rippleCursor] = amp;
      rippleCursor = (rippleCursor + 1) % RIPPLES;
    },
    setCreature(x, y, z, time) {
      const creature = material.uniforms.uCreature.value as Vector3;
      creature.set(x, y, z);
      material.uniforms.uTime.value = time;
      for (let i = TRAIL - 1; i > 0; i -= 1) {
        const prev = trailSlots[i - 1];
        const slot = trailSlots[i];
        if (!prev || !slot) continue;
        slot.x = prev.x;
        slot.y = prev.y;
        slot.z = prev.z;
        slot.t = prev.t;
      }
      const head = trailSlots[0];
      if (head) {
        head.x = x;
        head.y = y;
        head.z = z;
        head.t = time;
      }
      trailSlots.forEach((slot, index) => {
        const age = time - slot.t;
        trailW[index] = age > 0 && age < 1.35 ? 1 - age / 1.35 : 0;
        trail[index]?.set(slot.x, slot.y, slot.z);
      });
    },
    setSelected(idIndex: number) {
      material.uniforms.uSelectedId.value = idIndex;
    },
    setGather(value: number) {
      material.uniforms.uGather.value = value;
    },
    setOverview(value: number) {
      material.uniforms.uOverview.value = value;
    },
    setMotion(value: number) {
      material.uniforms.uMotion.value = value;
    },
    setFlash(items) {
      flash.forEach((slot, index) => {
        const item = items[index];
        if (item) slot.set(item.x, item.y, item.z, 1);
        else slot.set(0, -999, 0, 0);
      });
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
