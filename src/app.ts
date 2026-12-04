import './style.css';
import { Clock, Vector3 } from 'three';
import { createCrawler } from './creature/crawl';
import { crawlParams } from './creature/params';
import { createNeuron } from './creature/neuron';
import { buildNavGraph } from './creature/navGraph';
import { loadDataset } from './data/load';
import type { LeafView } from './data/types';
import { applyDemoLevels, isDemoLevels } from './data/demoLevels';
import { mountHud } from './hud/hud';
import { currentLanguage, localized, t } from './i18n';
import { createCameraRig } from './scene/cameraRig';
import { mountLabels } from './scene/labels';
import { layoutWorld, type PlacedCluster, type PlacedMid, type PlacedNode } from './scene/layout';
import { createMarkers } from './scene/markers';
import { createNeuralNet } from './scene/neuralNet';
import { createPointCloud } from './scene/pointCloud';
import { detectQuality } from './scene/quality';
import { createStage } from './scene/stage';
import { mountCard } from './ui/card';
import { mountChrome } from './ui/chrome';
import { mountControls } from './ui/controls';
import { hasEntered, mountIntro } from './ui/intro';
import { mountLegend } from './ui/legend';
import { mountOnboarding } from './ui/onboarding';

interface Focus {
  layer: 'world' | 'industry' | 'mid';
  focusCluster: PlacedCluster;
  focusMid: PlacedMid | null;
  industryId: string;
  midId: string | null;
}

export async function startApp(root: HTMLElement): Promise<() => void> {
  const dataset = await loadDataset();
  const isDemo = isDemoLevels();
  if (isDemo) {
    applyDemoLevels(dataset.leaves);
  }

  const layout = layoutWorld(dataset);
  let quality = detectQuality(root.clientWidth || window.innerWidth);
  const entered = hasEntered();

  root.innerHTML = `
    <div class="stage-host"></div>
    <div class="labels"></div>
    <div class="edge-arrow" hidden></div>
    <div class="chrome-host"></div>
    <div class="legend-host"></div>
    <div class="hud-host"></div>
    <div class="card-host"></div>
    <div class="onboarding-host"></div>
    <div class="intro-host"></div>
  `;

  const stageHost = root.querySelector('.stage-host') as HTMLElement;
  const stage = createStage(stageHost, quality);
  const rig = createCameraRig();

  function computeHomeRadius(width: number, height: number): number {
    const aspect = width / Math.max(1, height);
    if (aspect < 1) {
      // Mobile portrait: clamp to 26 - 32 so 18 clusters spread across ~70% of screen without clumping
      return Math.max(26, Math.min(32, 13.5 / Math.max(0.2, 0.4452 * Math.sqrt(aspect))));
    }
    // Landscape / Desktop
    const reqDistX = 15.0 / Math.max(0.01, 0.4452 * aspect);
    return Math.max(20, Math.min(26, reqDistX));
  }

  // Mobile adaptive home radius: ensure all 18 clusters fit in narrow viewports
  const initWidth = stageHost.clientWidth || window.innerWidth;
  const initHeight = stageHost.clientHeight || window.innerHeight;
  const initHomeRadius = computeHomeRadius(initWidth, initHeight);
  rig.setHomeRadius(initHomeRadius);
  if (quality.mobile) {
    rig.radius = initHomeRadius;
  }

  const navGraph = buildNavGraph(layout);
  const cloud = createPointCloud(layout, quality.particleCap);
  const neuralNet = createNeuralNet(layout, quality.mobile, cloud.nebulaByCluster);
  const neuron = createNeuron(quality.tentacles, crawlParams.tentacleSegments, quality.mobile, {
    onPlant(pos) {
      if (degrade < 3) {
        neuralNet.applyWetAt(pos.x, pos.y, pos.z, 0.4);
      }
    },
  });
  const crawler = createCrawler(quality.tentacles);
  const markers = createMarkers(stage.scene);

  stage.scene.add(cloud.points, neuralNet.lines, neuron.object);

  cloud.material.uniforms.uPixelRatio.value = quality.pixelRatio;
  cloud.material.uniforms.uPointScale.value = quality.mobile ? Math.max(1, (window.devicePixelRatio || 1) * 0.7) : 1;
  cloud.material.uniforms.uBright.value = quality.mobile ? 1.5 : 1.12;
  cloud.material.uniforms.uPushRadius.value = crawlParams.pushRadius;
  cloud.material.uniforms.uPushStrength.value = crawlParams.pushStrength;
  cloud.setMotion(quality.reducedMotion ? 0 : 1);
  crawler.setReduced(quality.reducedMotion);

  // Initial placement at Central Hub (0, 0, 0)
  crawler.dragTo({ x: 0, y: 0, z: 0 });
  crawler.release();

  const leafById = new Map(dataset.leaves.map((leaf) => [leaf.id, leaf]));
  const nodeById = new Map(layout.nodes.map((node) => [node.id, node]));
  const neuronPos = new Vector3();
  const camVel = new Vector3(); // Velocity state for critically damped camera spring
  const projected = new Vector3();
  const camPos = new Vector3();
  const camDir = new Vector3();
  const toPoint = new Vector3();

  let selectedId: string | null = null;
  let pending: LeafView | null = null;
  let marker: 'live' | 'shrink' | 'hold' | 'none' = 'none';
  let markerTime = 0;
  let hudIndustry = '';
  let activeFocusTarget: { industryId: string; midId: string | null } | null = null;
  let onboardingBlocked = false;
  let gather = entered || quality.reducedMotion ? 1 : 0;
  let overview = 0;
  let labelAcc = 0;
  let degrade = 0;
  let viewKeep = 1;
  const frameSamples: number[] = [];
  let frameWindow = 0;
  let running = true;
  const clock = new Clock();

  const card = mountCard(root.querySelector('.card-host') as HTMLElement, {
    onOpen() {
      hud.collapse();
      legend.collapse();
      neuron.setDetailOpen(true);
      crawler.setDetailOpen(true);
    },
    onClose() {
      neuron.setDetailOpen(false);
      crawler.setDetailOpen(false);
    },
    onSelectLeaf(leaf, keepDetail) {
      travelToTarget({ kind: 'leaf', id: leaf.id }, keepDetail);
    },
  });

  const hud = mountHud(
    root.querySelector('.hud-host') as HTMLElement,
    () => ({
      dataset,
      industryId: hudIndustry,
      leafId: selectedId,
    }),
    {
      onSelectLeaf(leaf) {
        travelToTarget({ kind: 'leaf', id: leaf.id });
      },
    },
  );

  const legend = mountLegend(root.querySelector('.legend-host') as HTMLElement, {
    onToggleHeatmap(enabled) {
      cloud.setHeatmap(enabled);
    },
  });

  const onboarding = mountOnboarding(root.querySelector('.onboarding-host') as HTMLElement, {
    onComplete() {
      crawler.resetToHub();
      clearSelection();
      activeFocusTarget = null;
      onboardingBlocked = true;
      window.setTimeout(() => {
        onboardingBlocked = false;
      }, 350);
    },
  });
  onboarding.startIfNeeded();

  const controls = mountControls({
    canvas: stage.renderer.domElement,
    camera: stage.camera,
    rig,
    clusters: layout.clusters,
    isBlocked: () => onboarding.isOpen() || onboardingBlocked,
    onUserGesture: () => {
      activeFocusTarget = null;
    },
    neuronAt: () => {
      const pose = crawler.pose();
      neuronPos.set(pose.x, pose.y, pose.z);
      return neuronPos;
    },
    onNeuronDrag(point) {
      pending = null;
      marker = 'none';
      markers.setPath(null, null);
      crawler.dragTo({ x: point.x, y: point.y, z: point.z });
    },
    onNeuronDragEnd() {
      // Snap back to closest point on network line
      const width = stage.renderer.domElement.clientWidth;
      const height = stage.renderer.domElement.clientHeight;
      const screenProj = (pt: { x: number; y: number; z: number }) => {
        projected.set(pt.x, pt.y, pt.z).project(stage.camera);
        return {
          x: (projected.x * 0.5 + 0.5) * width,
          y: (-projected.y * 0.5 + 0.5) * height,
          visible: projected.z < 1,
        };
      };
      const pose = crawler.pose();
      const currentScreen = screenProj(pose);
      const snap = navGraph.findClosestPointOnGraph(screenProj, currentScreen.x, currentScreen.y, Infinity);
      crawler.release();
      if (snap) {
        travelToTarget({
          kind: 'point',
          edgeId: snap.edgeId,
          t: snap.t,
          pos: snap.point,
        });
      }
    },
    onClick(x, y) {
      pick(x, y);
    },
  });

  const arrow = root.querySelector('.edge-arrow') as HTMLElement;
  const labelsHost = root.querySelector('.labels') as HTMLElement;

  const labels = mountLabels(labelsHost, {
    clusters: layout.clusters,
    mids: layout.mids,
    nodes: layout.nodes,
    leaves: dataset.leaves,
    onPick(hit) {
      if (hit.kind === 'industry') {
        flyIndustry(hit.id);
      } else if (hit.kind === 'mid') {
        flyMid(hit.id);
      } else if (hit.kind === 'leaf') {
        goLeaf(hit.id);
      }
    },
    onWheel: controls.handleWheel,
  });

  const chrome = mountChrome(root.querySelector('.chrome-host') as HTMLElement, {
    leaves: dataset.leaves,
    isDemo,
    onSearch(leaf) {
      travelToTarget({ kind: 'leaf', id: leaf.id });
    },
    onOverview() {
      activeFocusTarget = null;
      const w = stageHost.clientWidth || window.innerWidth;
      const h = stageHost.clientHeight || window.innerHeight;
      rig.flyTo(0, 0, 0, computeHomeRadius(w, h));
    },
    onReset() {
      activeFocusTarget = null;
      rig.reset();
    },
    onCrumb(kind, id) {
      if (kind === 'industry') flyIndustry(id);
      else if (kind === 'mid') flyMid(id);
      else if (kind === 'world') {
        activeFocusTarget = null;
        const w = stageHost.clientWidth || window.innerWidth;
        const h = stageHost.clientHeight || window.innerHeight;
        rig.flyTo(0, 0, 0, computeHomeRadius(w, h));
      }
    },
    onHelp() {
      onboarding.open();
    },
  });

  const intro = mountIntro(root.querySelector('.intro-host') as HTMLElement, () => {
    gather = 1;
    applyDegrade();
  });

  function focusFromCamera(): Focus {
    if (activeFocusTarget) {
      const bestCluster = layout.clusters.find((c) => c.id === activeFocusTarget!.industryId) || layout.clusters[0]!;
      const focusMid = activeFocusTarget!.midId ? layout.mids.find((m) => m.id === activeFocusTarget!.midId) || null : null;
      const layer: 'world' | 'industry' | 'mid' = focusMid ? 'mid' : (rig.radius < 14 ? 'industry' : 'world');
      return {
        layer,
        focusCluster: bestCluster,
        focusMid,
        industryId: bestCluster.id,
        midId: focusMid?.id ?? null,
      };
    }

    camPos.copy(stage.camera.position);
    stage.camera.getWorldDirection(camDir);
    let bestCluster = layout.clusters[0]!;
    let bestDist = Infinity;
    for (const cluster of layout.clusters) {
      toPoint.set(cluster.x - camPos.x, cluster.y - camPos.y, cluster.z - camPos.z);
      const along = toPoint.dot(camDir);
      if (along <= 0) continue;
      const perpDist = toPoint.clone().addScaledVector(camDir, -along).length();
      if (perpDist < bestDist) {
        bestDist = perpDist;
        bestCluster = cluster;
      }
    }
    const dist = rig.radius;
    let layer: 'world' | 'industry' | 'mid' = 'world';
    if (dist < 7) layer = 'mid';
    else if (dist < 14) layer = 'industry';
    let focusMid: PlacedMid | null = null;
    if (layer === 'mid') {
      const candidates = layout.mids.filter((m) => m.industryId === bestCluster.id);
      let bestMidDist = Infinity;
      for (const mid of candidates) {
        toPoint.set(mid.x - camPos.x, mid.y - camPos.y, mid.z - camPos.z);
        const along = toPoint.dot(camDir);
        if (along <= 0) continue;
        const perp = toPoint.clone().addScaledVector(camDir, -along).length();
        if (perp < bestMidDist) {
          bestMidDist = perp;
          focusMid = mid;
        }
      }
    }
    return {
      layer,
      focusCluster: bestCluster,
      focusMid,
      industryId: bestCluster.id,
      midId: focusMid?.id ?? null,
    };
  }

  function clearSelection() {
    selectedId = null;
    pending = null;
    marker = 'none';
    cloud.setSelected(-1);
    markers.setPath(null, null);
    neuron.setDetailOpen(false);
    crawler.setDetailOpen(false);
    card.hide();
    arrow.hidden = true;
    hud.refresh();
  }

  type TravelTarget =
    | { kind: 'leaf'; id: string }
    | { kind: 'mid'; id: string }
    | { kind: 'industry'; id: string }
    | { kind: 'point'; pos: { x: number; y: number; z: number }; edgeId?: string; t?: number };

  function travelToTarget(target: TravelTarget, keepDetail = false) {
    if (!keepDetail) {
      card.hide();
      crawler.setDetailOpen(false);
      neuron.setDetailOpen(false);
    }
    rig.cancelFly();

    const pose = crawler.pose();
    const fromPos = { x: pose.x, y: pose.y, z: pose.z };

    if (target.kind === 'leaf') {
      const node = nodeById.get(target.id);
      const leaf = leafById.get(target.id);
      if (!node || !leaf) return;
      activeFocusTarget = { industryId: node.industryId, midId: node.midId };
      selectedId = target.id;
      pending = leaf;
      marker = 'live';
      markerTime = 0;
      cloud.setSelected(layout.nodes.findIndex((item) => item.id === target.id));
      hudIndustry = node.industryId;
      hud.refresh();

      const route = navGraph.findShortestPath(
        { pos: fromPos },
        { nodeId: `l_${target.id}`, pos: { x: node.x, y: node.y, z: node.z } },
      );
      if (route) crawler.travelTo(route);
      rig.flyTo(node.x, node.y, node.z, 4.3);
    } else if (target.kind === 'mid') {
      const mid = layout.mids.find((item) => item.id === target.id);
      if (!mid) return;
      activeFocusTarget = { industryId: mid.industryId, midId: mid.id };
      selectedId = null;
      pending = null;
      marker = 'none';
      cloud.setSelected(-1);
      hudIndustry = mid.industryId;
      hud.refresh();

      const route = navGraph.findShortestPath(
        { pos: fromPos },
        { nodeId: `m_${target.id}`, pos: { x: mid.x, y: mid.y, z: mid.z } },
      );
      if (route) crawler.travelTo(route);
      rig.flyTo(mid.x, mid.y, mid.z, 5.2);
    } else if (target.kind === 'industry') {
      const cluster = layout.clusters.find((item) => item.id === target.id);
      if (!cluster) return;
      activeFocusTarget = { industryId: cluster.id, midId: null };
      selectedId = null;
      pending = null;
      marker = 'none';
      cloud.setSelected(-1);
      hudIndustry = cluster.id;
      hud.refresh();

      // Camera flies to cluster and crawler walks along the network (no teleporting!)
      rig.flyTo(cluster.x, cluster.y, cluster.z, 10.2);
      const route = navGraph.findShortestPath(
        { pos: fromPos },
        { nodeId: `c_${cluster.id}`, pos: { x: cluster.x, y: cluster.y, z: cluster.z } },
      );
      if (route) crawler.travelTo(route);
    } else if (target.kind === 'point') {
      activeFocusTarget = null;
      const route = navGraph.findShortestPath(
        { pos: fromPos },
        { edgeId: target.edgeId, t: target.t, pos: target.pos },
      );
      if (route) crawler.travelTo(route);
    }
  }

  function flyIndustry(id: string) {
    travelToTarget({ kind: 'industry', id });
  }

  function flyMid(id: string) {
    travelToTarget({ kind: 'mid', id });
  }

  function goLeaf(id: string) {
    travelToTarget({ kind: 'leaf', id });
  }

  function pick(x: number, y: number) {
    const width = stage.renderer.domElement.clientWidth;
    const height = stage.renderer.domElement.clientHeight;
    const slop = quality.mobile ? 40 : 24;

    const dist = rig.radius;
    const t_leaf = Math.min(1, Math.max(0, (7 - dist) / 2.5));
    const t_mid = Math.min(1, Math.max(0, (18 - dist) / 6));

    const focus = focusFromCamera();
    const candidates: { kind: 'industry' | 'mid' | 'leaf'; id: string; x: number; y: number; z: number }[] = [];

    // All 18 clusters are always visible
    for (const c of layout.clusters) {
      candidates.push({ kind: 'industry', id: c.id, x: c.x, y: c.y, z: c.z });
    }
    // Mids visible when zooming in: prioritize current cluster to prevent misclicks across distant clusters
    if (t_mid > 0.05 && focus.industryId) {
      for (const m of layout.mids) {
        if (m.industryId === focus.industryId) {
          candidates.push({ kind: 'mid', id: m.id, x: m.x, y: m.y, z: m.z });
        }
      }
    }
    // Leaves visible when close: prioritize current cluster
    if (t_leaf > 0.05 && focus.industryId) {
      for (const l of layout.nodes) {
        if (l.industryId === focus.industryId) {
          candidates.push({ kind: 'leaf', id: l.id, x: l.x, y: l.y, z: l.z });
        }
      }
    }

    const hit = findClosestScreenNode(candidates, x, y, width, height, slop);

    if (hit) {
      if (hit.kind === 'leaf') {
        goLeaf(hit.id);
      } else if (hit.kind === 'mid') {
        flyMid(hit.id);
      } else if (hit.kind === 'industry') {
        flyIndustry(hit.id);
      }
      return;
    }

    // Blank space click: snap to closest point on network line and crawl there
    const screenProj = (pt: { x: number; y: number; z: number }) => {
      projected.set(pt.x, pt.y, pt.z).project(stage.camera);
      return {
        x: (projected.x * 0.5 + 0.5) * width,
        y: (-projected.y * 0.5 + 0.5) * height,
        visible: projected.z < 1,
      };
    };

    const snap = navGraph.findClosestPointOnGraph(screenProj, x, y, Infinity);
    if (snap) {
      travelToTarget({
        kind: 'point',
        edgeId: snap.edgeId,
        t: snap.t,
        pos: snap.point,
      });
    }
  }

  function findClosestScreenNode<T extends { x: number; y: number; z: number }>(
    nodes: T[],
    screenX: number,
    screenY: number,
    width: number,
    height: number,
    threshold: number,
  ): T | null {
    let best: T | null = null;
    let bestDist = threshold;
    for (const node of nodes) {
      projected.set(node.x, node.y, node.z).project(stage.camera);
      if (projected.z < -1 || projected.z > 1) continue;
      const sx = (projected.x * 0.5 + 0.5) * width;
      const sy = (-projected.y * 0.5 + 0.5) * height;
      const d = Math.hypot(sx - screenX, sy - screenY);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  function stepOut() {
    const focus = focusFromCamera();
    if (focus.layer === 'mid' && focus.industryId) travelToTarget({ kind: 'industry', id: focus.industryId });
    else if (focus.layer !== 'world') rig.reset();
  }

  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (card.isOpen()) card.hide();
      else if (selectedId) clearSelection();
      else stepOut();
    } else if (selectedId && (event.key === 'ArrowRight' || event.key === 'ArrowDown')) {
      const curr = leafById.get(selectedId);
      if (curr) {
        const sibs = dataset.leaves.filter((l) => l.midId === curr.midId);
        const idx = sibs.findIndex((s) => s.id === curr.id);
        const next = sibs[(idx + 1) % sibs.length];
        if (next) travelToTarget({ kind: 'leaf', id: next.id });
      }
    } else if (selectedId && (event.key === 'ArrowLeft' || event.key === 'ArrowUp')) {
      const curr = leafById.get(selectedId);
      if (curr) {
        const sibs = dataset.leaves.filter((l) => l.midId === curr.midId);
        const idx = sibs.findIndex((s) => s.id === curr.id);
        const prev = sibs[(idx - 1 + sibs.length) % sibs.length];
        if (prev) travelToTarget({ kind: 'leaf', id: prev.id });
      }
    } else if (selectedId && event.key === 'Enter') {
      const curr = leafById.get(selectedId);
      if (curr) {
        const sibs = dataset.leaves.filter((l) => l.midId === curr.midId);
        card.openDetailDirectly(curr, sibs);
      }
    }
  };
  window.addEventListener('keydown', onKey);

  const onResize = () => {
    const detected = detectQuality(root.clientWidth || window.innerWidth);
    quality = { ...detected, particleCap: quality.particleCap };
    viewKeep = Math.min(1, detected.particleCap / quality.particleCap);
    stage.resize(quality);
    cloud.material.uniforms.uPixelRatio.value = quality.pixelRatio;
    cloud.material.uniforms.uPointScale.value = quality.mobile ? Math.max(1, (window.devicePixelRatio || 1) * 0.7) : 1;
    cloud.material.uniforms.uBright.value = quality.mobile ? 1.5 : 1.12;

    const w = root.clientWidth || window.innerWidth;
    const h = root.clientHeight || window.innerHeight;
    const newHomeRadius = computeHomeRadius(w, h);
    rig.setHomeRadius(newHomeRadius);

    applyDegrade();
  };
  window.addEventListener('resize', onResize);

  function applyDegrade() {
    stage.setPost({
      bloom: degrade < 2,
      depth: degrade < 1 && quality.depthOfField && !quality.reducedMotion,
      grain: quality.reducedMotion ? 0 : 1,
    });
    cloud.setDrawKeep(viewKeep * (degrade >= 3 ? 0.42 : 1));
    cloud.setMotion(quality.reducedMotion ? 0 : 1);
  }
  applyDegrade();

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMotion = () => {
    quality = { ...quality, reducedMotion: motion.matches };
    crawler.setReduced(quality.reducedMotion);
    if (quality.reducedMotion) gather = 1;
    applyDegrade();
  };
  motion.addEventListener('change', onMotion);

  let frame = 0;
  const frameLoop = (now: number) => {
    if (!running) return;
    frame = requestAnimationFrame(frameLoop);
    const dt = Math.min(0.08, clock.getDelta());
    const elapsed = now * 0.001;

    if (gather < 1) {
      gather = Math.min(1, gather + dt * 0.42);
      if (gather >= 1) intro.showCopy();
    }
    overview = Math.max(0, overview - dt * 0.4);

    // Camera step with slow auto-rotation in overview
    const inOverview = rig.radius > 16;
    rig.step(dt, inOverview && !quality.reducedMotion && crawler.phase === 'idle');

    const focus = focusFromCamera();
    const targetNode = selectedId ? nodeById.get(selectedId) : undefined;
    const visual = crawler.pose();
    neuronPos.set(visual.x, visual.y, visual.z);

    // Compute screen pixel conversion factors
    const viewHeight = Math.max(1, stage.renderer.domElement.clientHeight);
    const neuronDist = Math.max(0.2, stage.camera.position.distanceTo(neuronPos));
    const fov = (stage.camera.fov * Math.PI) / 180;
    const worldPerPx = (2 * Math.tan(fov / 2) * neuronDist) / viewHeight;
    const arrived = crawler.update(dt, worldPerPx);

    // Single camera control system during crawling: critically-damped spring with velocity state
    if (crawler.phase !== 'idle') {
      const omega = 4.0;
      const zeta = 1.0;
      const dTarget = neuronPos.clone().sub(rig.target);
      const accel = dTarget.multiplyScalar(omega * omega).sub(camVel.clone().multiplyScalar(2 * zeta * omega));
      camVel.addScaledVector(accel, dt);
      rig.target.addScaledVector(camVel, dt);
    } else {
      camVel.multiplyScalar(Math.exp(-dt * 6.0));
    }

    rig.apply(stage.camera);

    // Screen pixel conversion: soma screen size ~28px on mobile, 32px on desktop (strictly within 24-40px bounds)
    const targetSomaPx = quality.mobile ? 28 : 32;
    const targetSomaWorld = targetSomaPx * worldPerPx;
    const fit = targetSomaWorld / 0.44;

    neuron.apply(visual, elapsed, quality.reducedMotion ? 0 : 1, fit, worldPerPx);

    // Boost close-up particle density and protect focus cluster from degradation culling
    const closeFactor = Math.max(0, Math.min(1, (14 - rig.radius) / (14 - 5.5)));
    cloud.setFocus(focus.focusCluster.x, focus.focusCluster.y, focus.focusCluster.z, closeFactor);

    // Update Neural Network lines
    const focusClusterIdx = layout.clusters.findIndex((c) => c.id === focus.industryId);
    const selectedNodeIdx = selectedId ? layout.nodes.findIndex((n) => n.id === selectedId) : -1;
    const selectedMidIdx = targetNode ? layout.mids.findIndex((m) => m.id === targetNode.midId) : -1;
    neuralNet.update({
      time: elapsed,
      radius: rig.radius,
      focusClusterIndex: focusClusterIdx,
      selectedNodeIndex: selectedNodeIdx,
      selectedMidIndex: selectedMidIdx,
      motion: quality.reducedMotion ? 0 : 1,
    });
    neuralNet.decayWet(dt);

    cloud.setCreature(visual.x, visual.y, visual.z, elapsed);
    cloud.setGather(gather);
    cloud.setOverview(overview);
    cloud.setFlash(visual.flash);
    for (const ripple of visual.ripples) cloud.pushRipple(ripple.x, ripple.y, ripple.z, ripple.amp, elapsed);

    // Route line rendering
    markers.setRoute(visual.routePoints ?? null);

    if (marker === 'live' && targetNode) {
      markers.setReticle(targetNode, 'pulse', 1, stage.camera, viewHeight);
    } else if (marker === 'shrink' && targetNode) {
      markerTime += dt;
      const tProgress = Math.min(1, markerTime / 0.35);
      markers.setReticle(targetNode, 'select', 1, stage.camera, viewHeight);
      if (tProgress >= 1 && pending) {
        const leaf = pending;
        pending = null;
        marker = 'hold';
        neuron.setDetailOpen(true);
        crawler.setDetailOpen(true);
        projected.set(targetNode.x, targetNode.y, targetNode.z).project(stage.camera);
        const width = stage.renderer.domElement.clientWidth;
        card.show(
          leaf,
          dataset.leaves.filter((item) => item.midId === leaf.midId),
          (projected.x * 0.5 + 0.5) * width,
          (-projected.y * 0.5 + 0.5) * viewHeight,
        );
      }
    } else if (marker === 'hold' && targetNode) {
      markers.setReticle(targetNode, 'select', 0.9, stage.camera, viewHeight);
    } else if (visual.routePoints && visual.routePoints.length > 0) {
      const endPt = visual.routePoints[visual.routePoints.length - 1]!;
      markers.setReticle(endPt, 'pulse', 0.75, stage.camera, viewHeight);
    } else {
      markers.setReticle(null, 'select', 0, stage.camera, viewHeight);
    }

    if (arrived && marker === 'live') {
      marker = 'shrink';
      markerTime = 0;
    }
    if (targetNode) updateArrow(targetNode);
    else arrow.hidden = true;

    labelAcc += dt;
    if (labelAcc >= 0.1) {
      labelAcc = 0;
      const nextIndustry = focus.layer === 'world' ? '' : (focus.industryId ?? '');
      if (nextIndustry !== hudIndustry && !selectedId) {
        hudIndustry = nextIndustry;
        hud.refresh();
      }

      labels.update({
        camera: stage.camera,
        width: stage.renderer.domElement.clientWidth,
        height: stage.renderer.domElement.clientHeight,
        radius: rig.radius,
        focusIndustryId: focus.industryId,
        focusMidId: focus.midId,
        language: currentLanguage(),
        mobile: quality.mobile,
      });

      const crumbs: { kind: string; id: string; label: string }[] = [{ kind: 'world', id: 'all', label: t('nav.all') }];
      if (selectedId) {
        const leaf = leafById.get(selectedId);
        if (leaf) {
          const cluster = layout.clusters.find((item) => item.id === leaf.industryId);
          if (cluster) crumbs.push({ kind: 'industry', id: cluster.id, label: localized(cluster.name) });
          const mid = layout.mids.find((item) => item.id === leaf.midId);
          if (mid) crumbs.push({ kind: 'mid', id: mid.id, label: localized(mid.name) });
          crumbs.push({ kind: 'leaf', id: leaf.id, label: localized(leaf.name) });
        }
      } else {
        if (focus.layer !== 'world' && focus.industryId) {
          const cluster = layout.clusters.find((item) => item.id === focus.industryId);
          if (cluster) crumbs.push({ kind: 'industry', id: cluster.id, label: localized(cluster.name) });
        }
        if (focus.layer === 'mid' && focus.midId) {
          const mid = layout.mids.find((item) => item.id === focus.midId);
          if (mid) crumbs.push({ kind: 'mid', id: mid.id, label: localized(mid.name) });
        }
      }
      chrome.setCrumbs(crumbs);
    }

    const bokeh = stage.bokeh.uniforms as { focus?: { value: number } };
    if (bokeh.focus) bokeh.focus.value = rig.radius;
    (stage.grade.uniforms as { uTime: { value: number } }).uTime.value = elapsed;
    if (!document.hidden) stage.composer.render();

    frameSamples.push(dt);
    frameWindow += dt;
    while (frameWindow > 1.5 && frameSamples.length > 1) frameWindow -= frameSamples.shift() ?? 0;
    const average = frameWindow / Math.max(1, frameSamples.length);
    if (frameWindow >= 1.2 && average > 0.034 && degrade < 3) {
      degrade += 1;
      frameSamples.length = 0;
      frameWindow = 0;
      applyDegrade();
    } else if (frameWindow >= 1.2 && average < 0.018 && degrade > 0) {
      degrade -= 1;
      frameSamples.length = 0;
      frameWindow = 0;
      applyDegrade();
    }
    window.__ge = {
      fps: Math.round(1 / Math.max(dt, 0.0001)),
      dustKeep: viewKeep * (degrade >= 3 ? 0.42 : 1),
      bloom: degrade < 2,
      mobile: quality.mobile,
      leaves: dataset.leaves.length,
      degraded: degrade === 0 ? 'full' : degrade === 1 ? 'dof-off' : degrade === 2 ? 'bloom-off' : 'particles-cut',
      gather,
      particles: quality.particleCap,
      degrade,
      depth: degrade < 1 && quality.depthOfField,
    };
  };
  frame = requestAnimationFrame(frameLoop);

  function updateArrow(node: PlacedNode) {
    const width = stage.renderer.domElement.clientWidth;
    const height = stage.renderer.domElement.clientHeight;
    projected.set(node.x, node.y, node.z).project(stage.camera);
    const x = (projected.x * 0.5 + 0.5) * width;
    const y = (-projected.y * 0.5 + 0.5) * height;
    const behind = projected.z > 1;
    const inside = !behind && x > 24 && x < width - 24 && y > 24 && y < height - 24;
    if (inside) {
      arrow.hidden = true;
      return;
    }
    const cx = width / 2;
    const cy = height / 2;
    let dx = x - cx;
    let dy = y - cy;
    if (behind) {
      dx = -dx;
      dy = -dy;
    }
    const scale = Math.max(Math.abs(dx) / (cx - 28), Math.abs(dy) / (cy - 28), 0.001);
    arrow.hidden = false;
    arrow.style.left = `${cx + dx / scale}px`;
    arrow.style.top = `${cy + dy / scale}px`;
    arrow.style.transform = `translate(-50%, -50%) rotate(${Math.atan2(dy, dx)}rad)`;
  }

  return () => {
    running = false;
    cancelAnimationFrame(frame);
    controls.dispose();
    markers.dispose();
    neuralNet.dispose();
    cloud.dispose();
    neuron.dispose();
    stage.dispose();
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    motion.removeEventListener('change', onMotion);
    delete window.__ge;
  };
}
