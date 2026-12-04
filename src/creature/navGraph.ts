import type { WorldLayout } from '../scene/layout';
import { hexToRgb } from '../scene/layout';

export interface GraphNode {
  id: string; // 'c_<id>', 'm_<id>', 'l_<id>'
  type: 'cluster' | 'mid' | 'leaf' | 'snap';
  entityId: string;
  x: number;
  y: number;
  z: number;
  color: [number, number, number];
  neighborEdges: string[];
}

export interface GraphEdge {
  id: string;
  type: 'trunk' | 'cluster-mid' | 'mid-leaf';
  from: string;
  to: string;
  points: { x: number; y: number; z: number }[]; // Sampled polyline
  cumDist: number[]; // Cumulative distances along points
  length: number;
  fromColor: [number, number, number];
  toColor: [number, number, number];
}

export interface PathRoute {
  points: { x: number; y: number; z: number }[];
  cumDist: number[];
  totalDist: number;
  junctions: { dist: number; node: GraphNode }[];
  targetId?: string;
}

export const TRUNK_AFFINITY_PAIRS: [string, string][] = [
  ['health', 'care'],
  ['health', 'edu'],
  ['care', 'edu'],
  ['edu', 'creative'],
  ['creative', 'sport'],
  ['fin', 'law'],
  ['fin', 'biz'],
  ['biz', 'retail'],
  ['law', 'security'],
  ['tech', 'sci'],
  ['tech', 'telecom'],
  ['sci', 'telecom'],
  ['mfg', 'build'],
  ['mfg', 'energy'],
  ['energy', 'build'],
];

export const TRUNK_PAIRS = TRUNK_AFFINITY_PAIRS;

function sampleQuadraticBezier(
  p0: { x: number; y: number; z: number },
  p1: { x: number; y: number; z: number },
  p2: { x: number; y: number; z: number },
  samples = 16,
): { points: { x: number; y: number; z: number }[]; cumDist: number[]; length: number } {
  const points: { x: number; y: number; z: number }[] = [];
  const cumDist: number[] = [0];
  let total = 0;

  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const mt = 1 - t;
    const a = mt * mt;
    const b = 2 * mt * t;
    const c = t * t;
    const pt = {
      x: a * p0.x + b * p1.x + c * p2.x,
      y: a * p0.y + b * p1.y + c * p2.y,
      z: a * p0.z + b * p1.z + c * p2.z,
    };
    points.push(pt);
    if (i > 0) {
      const prev = points[i - 1]!;
      const d = Math.hypot(pt.x - prev.x, pt.y - prev.y, pt.z - prev.z);
      total += d;
      cumDist.push(total);
    }
  }

  return { points, cumDist, length: total };
}

export interface NavGraph {
  nodes: Map<string, GraphNode>;
  edges: Map<string, GraphEdge>;
  trunks: GraphEdge[];
  findClosestPointOnGraph: (
    screenProject: (pt: { x: number; y: number; z: number }) => { x: number; y: number; visible: boolean },
    screenX: number,
    screenY: number,
    maxScreenDist?: number,
  ) => { edgeId: string; t: number; point: { x: number; y: number; z: number }; dist: number } | null;
  findShortestPath: (
    from: { edgeId?: string; t?: number; nodeId?: string; pos: { x: number; y: number; z: number } },
    to: { edgeId?: string; t?: number; nodeId?: string; pos: { x: number; y: number; z: number } },
  ) => PathRoute | null;
}

export function buildNavGraph(layout: WorldLayout): NavGraph {
  const nodes = new Map<string, GraphNode>();
  const edges = new Map<string, GraphEdge>();
  const trunks: GraphEdge[] = [];

  // 0. Add Central Hub Node at origin
  const hubColor: [number, number, number] = [0.35, 0.9, 1.0];
  nodes.set('c_hub', {
    id: 'c_hub',
    type: 'cluster',
    entityId: 'hub',
    x: 0,
    y: 0,
    z: 0,
    color: hubColor,
    neighborEdges: [],
  });

  // 1. Add Cluster Nodes (18)
  for (const c of layout.clusters) {
    const color = hexToRgb(c.color);
    nodes.set(`c_${c.id}`, {
      id: `c_${c.id}`,
      type: 'cluster',
      entityId: c.id,
      x: c.x,
      y: c.y,
      z: c.z,
      color,
      neighborEdges: [],
    });
  }

  // 1b. Build 18 Radial Highway Trunks from Central Hub to every Cluster
  const nHub = nodes.get('c_hub')!;
  for (const c of layout.clusters) {
    const nC = nodes.get(`c_${c.id}`);
    if (!nC) continue;
    const mx = (nHub.x + nC.x) * 0.5;
    const my = (nHub.y + nC.y) * 0.5;
    const mz = (nHub.z + nC.z) * 0.5;
    // Slight arch for elegance
    const ctrl = { x: mx, y: my + 0.25, z: mz };
    const geom = sampleQuadraticBezier(nHub, ctrl, nC, 16);
    const edgeId = `trunk_hub_${c.id}`;
    const edge: GraphEdge = {
      id: edgeId,
      type: 'trunk',
      from: nHub.id,
      to: nC.id,
      points: geom.points,
      cumDist: geom.cumDist,
      length: geom.length,
      fromColor: nHub.color,
      toColor: nC.color,
    };
    edges.set(edgeId, edge);
    trunks.push(edge);
    nHub.neighborEdges.push(edgeId);
    nC.neighborEdges.push(edgeId);
  }

  // 2. Add Mid Nodes (79)
  for (const m of layout.mids) {
    const color = hexToRgb(m.color);
    nodes.set(`m_${m.id}`, {
      id: `m_${m.id}`,
      type: 'mid',
      entityId: m.id,
      x: m.x,
      y: m.y,
      z: m.z,
      color,
      neighborEdges: [],
    });
  }

  // 3. Add Leaf Nodes (382)
  for (const l of layout.nodes) {
    const color = hexToRgb(l.color);
    nodes.set(`l_${l.id}`, {
      id: `l_${l.id}`,
      type: 'leaf',
      entityId: l.id,
      x: l.x,
      y: l.y,
      z: l.z,
      color,
      neighborEdges: [],
    });
  }

  // 4. Build Inter-Cluster Highway Trunks (15 affinity trunks)
  for (const [idA, idB] of TRUNK_AFFINITY_PAIRS) {
    const nA = nodes.get(`c_${idA}`);
    const nB = nodes.get(`c_${idB}`);
    if (!nA || !nB) continue;

    // Curved control point: mid offset slightly outward
    const mx = (nA.x + nB.x) / 2;
    const my = (nA.y + nB.y) / 2;
    const mz = (nA.z + nB.z) / 2;
    const dist = Math.hypot(nB.x - nA.x, nB.y - nA.y, nB.z - nA.z);
    const mLen = Math.max(0.01, Math.hypot(mx, my, mz));
    const arch = dist * 0.12;
    const ctrl = {
      x: mx + (mx / mLen) * arch,
      y: my + (my / mLen) * arch,
      z: mz + (mz / mLen) * arch,
    };

    const geom = sampleQuadraticBezier(nA, ctrl, nB, 16);
    const edgeId = `trunk_${idA}_${idB}`;
    const edge: GraphEdge = {
      id: edgeId,
      type: 'trunk',
      from: nA.id,
      to: nB.id,
      points: geom.points,
      cumDist: geom.cumDist,
      length: geom.length,
      fromColor: nA.color,
      toColor: nB.color,
    };

    edges.set(edgeId, edge);
    trunks.push(edge);
    nA.neighborEdges.push(edgeId);
    nB.neighborEdges.push(edgeId);
  }

  // 5. Build Cluster -> Mid Edges (79)
  for (const m of layout.mids) {
    const nC = nodes.get(`c_${m.industryId}`);
    const nM = nodes.get(`m_${m.id}`);
    if (!nC || !nM) continue;

    const mx = (nC.x + nM.x) / 2;
    const my = (nC.y + nM.y) / 2;
    const mz = (nC.z + nM.z) / 2;
    const ctrl = { x: mx, y: my, z: mz + 0.1 };
    const geom = sampleQuadraticBezier(nC, ctrl, nM, 12);
    const edgeId = `cm_${m.industryId}_${m.id}`;
    const edge: GraphEdge = {
      id: edgeId,
      type: 'cluster-mid',
      from: nC.id,
      to: nM.id,
      points: geom.points,
      cumDist: geom.cumDist,
      length: geom.length,
      fromColor: nC.color,
      toColor: nM.color,
    };

    edges.set(edgeId, edge);
    nC.neighborEdges.push(edgeId);
    nM.neighborEdges.push(edgeId);
  }

  // 6. Build Mid -> Leaf Edges (382)
  for (const l of layout.nodes) {
    const nM = nodes.get(`m_${l.midId}`);
    const nL = nodes.get(`l_${l.id}`);
    if (!nM || !nL) continue;

    const mx = (nM.x + nL.x) / 2;
    const my = (nM.y + nL.y) / 2;
    const mz = (nM.z + nL.z) / 2;
    const ctrl = { x: mx, y: my, z: mz };
    const geom = sampleQuadraticBezier(nM, ctrl, nL, 8);
    const edgeId = `ml_${l.midId}_${l.id}`;
    const edge: GraphEdge = {
      id: edgeId,
      type: 'mid-leaf',
      from: nM.id,
      to: nL.id,
      points: geom.points,
      cumDist: geom.cumDist,
      length: geom.length,
      fromColor: nM.color,
      toColor: nL.color,
    };

    edges.set(edgeId, edge);
    nM.neighborEdges.push(edgeId);
    nL.neighborEdges.push(edgeId);
  }

  // Helper: Find closest point on any edge in the graph
  const findClosestPointOnGraph: NavGraph['findClosestPointOnGraph'] = (
    screenProject,
    screenX,
    screenY,
    maxScreenDist = 80,
  ) => {
    let bestDist = maxScreenDist;
    let bestHit: { edgeId: string; t: number; point: { x: number; y: number; z: number }; dist: number } | null = null;

    for (const [edgeId, edge] of edges) {
      for (let i = 0; i < edge.points.length - 1; i += 1) {
        const pA = edge.points[i]!;
        const pB = edge.points[i + 1]!;
        const projA = screenProject(pA);
        const projB = screenProject(pB);
        if (!projA.visible && !projB.visible) continue;

        // Vector AB on screen
        const dx = projB.x - projA.x;
        const dy = projB.y - projA.y;
        const lenSq = dx * dx + dy * dy;
        const u = lenSq > 0.001 ? Math.max(0, Math.min(1, ((screenX - projA.x) * dx + (screenY - projA.y) * dy) / lenSq)) : 0;

        const screenPx = projA.x + u * dx;
        const screenPy = projA.y + u * dy;
        const dist = Math.hypot(screenPx - screenX, screenPy - screenY);

        if (dist < bestDist) {
          bestDist = dist;
          // Interpolate 3D point
          const globalT = (i + u) / (edge.points.length - 1);
          bestHit = {
            edgeId,
            t: globalT,
            point: {
              x: pA.x + u * (pB.x - pA.x),
              y: pA.y + u * (pB.y - pA.y),
              z: pA.z + u * (pB.z - pA.z),
            },
            dist,
          };
        }
      }
    }

    if (!bestHit) {
      let fallbackDist = Infinity;
      for (const [edgeId, edge] of edges) {
        for (let i = 0; i < edge.points.length - 1; i += 1) {
          const pA = edge.points[i]!;
          const pB = edge.points[i + 1]!;
          const projA = screenProject(pA);
          const projB = screenProject(pB);
          if (!projA.visible && !projB.visible) continue;

          const dx = projB.x - projA.x;
          const dy = projB.y - projA.y;
          const lenSq = dx * dx + dy * dy;
          const u = lenSq > 0.001 ? Math.max(0, Math.min(1, ((screenX - projA.x) * dx + (screenY - projA.y) * dy) / lenSq)) : 0;

          const screenPx = projA.x + u * dx;
          const screenPy = projA.y + u * dy;
          const dist = Math.hypot(screenPx - screenX, screenPy - screenY);

          if (dist < fallbackDist) {
            fallbackDist = dist;
            const globalT = (i + u) / (edge.points.length - 1);
            bestHit = {
              edgeId,
              t: globalT,
              point: {
                x: pA.x + u * (pB.x - pA.x),
                y: pA.y + u * (pB.y - pA.y),
                z: pA.z + u * (pB.z - pA.z),
              },
              dist,
            };
          }
        }
      }
    }

    return bestHit;
  };

  // Dijkstra Shortest Path Search
  const findShortestPath: NavGraph['findShortestPath'] = (from, to) => {
    // Resolve start node or temporary start
    let startNodeId = from.nodeId;
    const startEdge = from.edgeId ? edges.get(from.edgeId) : undefined;
    const startT = from.t ?? 0;

    let targetNodeId = to.nodeId;
    const targetEdge = to.edgeId ? edges.get(to.edgeId) : undefined;
    const targetT = to.t ?? 0;

    if (!startNodeId && !startEdge) {
      // Find nearest graph node to from.pos
      let minD = Infinity;
      for (const [nId, node] of nodes) {
        const d = Math.hypot(node.x - from.pos.x, node.y - from.pos.y, node.z - from.pos.z);
        if (d < minD) {
          minD = d;
          startNodeId = nId;
        }
      }
    }

    if (!targetNodeId && !targetEdge) {
      let minD = Infinity;
      for (const [nId, node] of nodes) {
        const d = Math.hypot(node.x - to.pos.x, node.y - to.pos.y, node.z - to.pos.z);
        if (d < minD) {
          minD = d;
          targetNodeId = nId;
        }
      }
    }

    // Direct case: on the exact same edge
    if (startEdge && targetEdge && startEdge.id === targetEdge.id) {
      const e = startEdge;
      const subPoints: { x: number; y: number; z: number }[] = [];
      const numSegments = e.points.length - 1;
      const idxA = Math.min(numSegments, Math.max(0, startT * numSegments));
      const idxB = Math.min(numSegments, Math.max(0, targetT * numSegments));
      const step = idxA <= idxB ? 1 : -1;

      subPoints.push({ ...from.pos });
      for (let i = Math.round(idxA); step > 0 ? i <= idxB : i >= idxB; i += step) {
        const pt = e.points[i];
        if (pt) subPoints.push({ ...pt });
      }
      subPoints.push({ ...to.pos });

      // Compute cumulative distance
      const cumDist: number[] = [0];
      let total = 0;
      for (let i = 1; i < subPoints.length; i += 1) {
        const prev = subPoints[i - 1]!;
        const curr = subPoints[i]!;
        total += Math.hypot(curr.x - prev.x, curr.y - prev.y, curr.z - prev.z);
        cumDist.push(total);
      }

      return {
        points: subPoints,
        cumDist,
        totalDist: total,
        junctions: [],
        targetId: targetNodeId,
      };
    }

    // Standard Dijkstra over GraphNode network
    const dist = new Map<string, number>();
    const prevNode = new Map<string, { node: string; edge: GraphEdge }>();
    const visited = new Set<string>();

    for (const [id] of nodes) {
      dist.set(id, Infinity);
    }

    // Initialize Dijkstra starting points
    if (startNodeId) {
      dist.set(startNodeId, 0);
    } else if (startEdge) {
      // Branch from edge endpoints
      const dFrom = startT * startEdge.length;
      const dTo = (1 - startT) * startEdge.length;
      dist.set(startEdge.from, dFrom);
      dist.set(startEdge.to, dTo);
    }

    // Target node candidates
    const destinationNodeIds = new Set<string>();
    if (targetNodeId) {
      destinationNodeIds.add(targetNodeId);
    } else if (targetEdge) {
      destinationNodeIds.add(targetEdge.from);
      destinationNodeIds.add(targetEdge.to);
    }

    while (visited.size < nodes.size) {
      let u: string | null = null;
      let minD = Infinity;

      for (const [nId, d] of dist) {
        if (!visited.has(nId) && d < minD) {
          minD = d;
          u = nId;
        }
      }

      if (!u || minD === Infinity) break;
      visited.add(u);

      // If we reached all destination candidates, we can stop
      if (destinationNodeIds.has(u)) {
        let allVisited = true;
        for (const destId of destinationNodeIds) {
          if (!visited.has(destId)) {
            allVisited = false;
            break;
          }
        }
        if (allVisited) break;
      }

      const currNode = nodes.get(u);
      if (!currNode) continue;

      for (const edgeId of currNode.neighborEdges) {
        const edge = edges.get(edgeId);
        if (!edge) continue;
        const v = edge.from === u ? edge.to : edge.from;
        if (visited.has(v)) continue;

        const alt = minD + edge.length;
        if (alt < (dist.get(v) ?? Infinity)) {
          dist.set(v, alt);
          prevNode.set(v, { node: u, edge });
        }
      }
    }

    // Pick best destination terminal node
    let bestDestNode: string | null = null;
    let bestTotalDist = Infinity;

    for (const destId of destinationNodeIds) {
      const d = dist.get(destId) ?? Infinity;
      const extra = targetEdge ? (destId === targetEdge.from ? targetT * targetEdge.length : (1 - targetT) * targetEdge.length) : 0;
      if (d + extra < bestTotalDist) {
        bestTotalDist = d + extra;
        bestDestNode = destId;
      }
    }

    if (!bestDestNode || (dist.get(bestDestNode) ?? Infinity) === Infinity) {
      return null;
    }

    // Reconstruct node/edge path in reverse
    const pathEdges: { edge: GraphEdge; forward: boolean }[] = [];
    let curr = bestDestNode;

    while (curr) {
      const step = prevNode.get(curr);
      if (!step) break;
      const forward = step.edge.from === step.node;
      pathEdges.unshift({ edge: step.edge, forward });
      curr = step.node;
    }

    // Build the concatenated polyline points
    const fullPoints: { x: number; y: number; z: number }[] = [];
    const junctions: { dist: number; node: GraphNode }[] = [];

    // 1. Initial segment from from.pos to first node if start was on edge
    if (startEdge && curr) {
      const isStartToFrom = curr === startEdge.from;
      const numSegments = startEdge.points.length - 1;
      const tIdx = Math.round(startT * numSegments);
      if (isStartToFrom) {
        for (let i = tIdx; i >= 0; i -= 1) {
          fullPoints.push({ ...startEdge.points[i]! });
        }
      } else {
        for (let i = tIdx; i <= numSegments; i += 1) {
          fullPoints.push({ ...startEdge.points[i]! });
        }
      }
    } else {
      const firstNode = nodes.get(curr);
      if (firstNode) fullPoints.push({ x: firstNode.x, y: firstNode.y, z: firstNode.z });
    }

    // 2. Traversed edges along Dijkstra path
    for (const { edge, forward } of pathEdges) {
      const pts = forward ? edge.points : [...edge.points].reverse();
      // Skip duplicate first point
      for (let i = 1; i < pts.length; i += 1) {
        fullPoints.push({ ...pts[i]! });
      }
    }

    // 3. Final segment to to.pos if target was on edge
    if (targetEdge && bestDestNode) {
      const isDestFrom = bestDestNode === targetEdge.from;
      const numSegments = targetEdge.points.length - 1;
      const tIdx = Math.round(targetT * numSegments);
      if (isDestFrom) {
        for (let i = 1; i <= tIdx; i += 1) {
          fullPoints.push({ ...targetEdge.points[i]! });
        }
      } else {
        for (let i = numSegments - 1; i >= tIdx; i -= 1) {
          fullPoints.push({ ...targetEdge.points[i]! });
        }
      }
      fullPoints.push({ ...to.pos });
    }

    // Compute cumulative distance array & junction locations
    const cumDist: number[] = [0];
    let total = 0;
    for (let i = 1; i < fullPoints.length; i += 1) {
      const prev = fullPoints[i - 1]!;
      const p = fullPoints[i]!;
      total += Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z);
      cumDist.push(total);

      // Check if this point matches any intermediate cluster or mid node
      for (const [, n] of nodes) {
        if (n.type === 'cluster' || n.type === 'mid') {
          if (Math.hypot(p.x - n.x, p.y - n.y, p.z - n.z) < 0.05) {
            junctions.push({ dist: total, node: n });
          }
        }
      }
    }

    return {
      points: fullPoints,
      cumDist,
      totalDist: total,
      junctions,
      targetId: targetNodeId,
    };
  };

  return {
    nodes,
    edges,
    trunks,
    findClosestPointOnGraph,
    findShortestPath,
  };
}
