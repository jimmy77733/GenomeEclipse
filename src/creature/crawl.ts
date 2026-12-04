import type { PathRoute } from './navGraph';
import { crawlParams } from './params';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CrawlState {
  x: number;
  y: number;
  z: number;
  dir: Vec3;
  along: number;
  across: number;
  planScan: number;
  ripples: { x: number; y: number; z: number; amp: number }[];
  flash: Vec3[];
  tentacles: Vec3[][];
  routePoints?: Vec3[];
  routeProgress?: number;
  speed?: number;
  currentDist?: number;
  activeRoute?: PathRoute | null;
}

export type CrawlVisual = CrawlState;

export type CrawlPhase = 'idle' | 'plan' | 'grip' | 'glide' | 'junction' | 'arrive';

export interface Crawler {
  readonly phase: CrawlPhase;
  readonly progress: number;
  pose: () => CrawlState;
  setReduced: (value: boolean) => void;
  setDetailOpen: (value: boolean) => void;
  setGrabs: (grabs: Vec3[]) => void;
  travelTo: (route: PathRoute) => void;
  start: (target: Vec3) => void;
  dragTo: (point: Vec3) => void;
  release: () => void;
  resetToHub: () => void;
  update: (dt: number, worldPerPx?: number) => boolean;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hypot3(x: number, y: number, z: number): number {
  return Math.hypot(x, y, z);
}

function normalize3(v: Vec3): Vec3 {
  const len = Math.max(0.0001, hypot3(v.x, v.y, v.z));
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function basis(forward: Vec3): { side: Vec3; up: Vec3 } {
  const f = normalize3(forward);
  const ref = Math.abs(f.y) > 0.88 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
  const side = normalize3({
    x: f.y * ref.z - f.z * ref.y,
    y: f.z * ref.x - f.x * ref.z,
    z: f.x * ref.y - f.y * ref.x,
  });
  const up = normalize3({
    x: side.y * f.z - side.z * f.y,
    y: side.z * f.x - side.x * f.z,
    z: side.x * f.y - side.y * f.x,
  });
  return { side, up };
}

function curve(start: Vec3, ctrl: Vec3, end: Vec3, segments: number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const mt = 1 - t;
    pts.push({
      x: mt * mt * start.x + 2 * mt * t * ctrl.x + t * t * end.x,
      y: mt * mt * start.y + 2 * mt * t * ctrl.y + t * t * end.y,
      z: mt * mt * start.z + 2 * mt * t * ctrl.z + t * t * end.z,
    });
  }
  return pts;
}

export function sampleRouteAtDistance(
  route: PathRoute,
  dist: number,
): { pos: Vec3; dir: Vec3; index: number } {
  const d = Math.max(0, Math.min(route.totalDist, dist));
  const cum = route.cumDist;
  const pts = route.points;

  if (d <= 0 || pts.length < 2) {
    const p0 = pts[0] ?? { x: 0, y: 0, z: 0 };
    const p1 = pts[1] ?? p0;
    const dir = normalize3({ x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z });
    return { pos: { ...p0 }, dir, index: 0 };
  }
  if (d >= route.totalDist) {
    const pn = pts[pts.length - 1]!;
    const pprev = pts[pts.length - 2]!;
    const dir = normalize3({ x: pn.x - pprev.x, y: pn.y - pprev.y, z: pn.z - pprev.z });
    return { pos: { ...pn }, dir, index: pts.length - 1 };
  }

  let i = 0;
  while (i < cum.length - 1 && cum[i + 1]! < d) {
    i += 1;
  }
  const d0 = cum[i]!;
  const d1 = cum[i + 1]!;
  const t = d1 > d0 ? (d - d0) / (d1 - d0) : 0;
  const p0 = pts[i]!;
  const p1 = pts[i + 1]!;

  const pos = {
    x: lerp(p0.x, p1.x, t),
    y: lerp(p0.y, p1.y, t),
    z: lerp(p0.z, p1.z, t),
  };
  const dir = normalize3({ x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z });
  return { pos, dir, index: i };
}

export function createCrawler(_numTentacles = 2): Crawler {
  void _numTentacles;
  const state: CrawlState = {
    x: 0,
    y: 0,
    z: 0,
    dir: { x: 0, y: 0, z: 1 },
    along: 1,
    across: 1,
    planScan: 0,
    ripples: [],
    flash: [],
    tentacles: [],
  };

  let phase: CrawlPhase = 'idle';
  let phaseTime = 0;
  let totalElapsed = 0;
  let activeRoute: PathRoute | null = null;
  let currentDist = 0;
  let speed = crawlParams.minSpeed;
  let held = false;
  let reduced = false;
  let nextJunctionIdx = 0;

  // Alternating anchor-based locomotion state
  let anchorActiveSide: 'left' | 'right' = 'left';
  let anchorStepStart = 0;
  let anchorWorldPos: Vec3 | null = null;
  let swingStartPos: Vec3 = { x: 0, y: 0, z: 0 };

  function evaluateSpeed(route: PathRoute) {
    const numSegments = Math.max(1, route.points.length - 1);
    const numJunctions = route.junctions.length;
    let fixedTime =
      crawlParams.planDuration +
      crawlParams.gripDuration +
      crawlParams.arriveDuration +
      numJunctions * crawlParams.junctionPause;

    let maxGlideTime = Math.max(0.15, crawlParams.maxDuration - fixedTime);

    // If path is long, compress pauses proportionally so 2.8s cap strictly holds
    if (route.totalDist / crawlParams.maxSpeed > maxGlideTime) {
      const ratio = Math.max(0.2, (crawlParams.maxDuration - (route.totalDist / crawlParams.maxSpeed)) / Math.max(0.01, fixedTime));
      fixedTime *= ratio;
      maxGlideTime = Math.max(0.15, crawlParams.maxDuration - fixedTime);
    }

    const requiredSpeed = route.totalDist / maxGlideTime;
    // Bounded by maxSpeed 4.0 for standard paths; scales up if necessary to guarantee 2.8s limit
    if (route.totalDist / crawlParams.maxSpeed <= maxGlideTime) {
      const normalTargetTime = 0.8 + 0.22 * numSegments;
      speed = Math.min(crawlParams.maxSpeed, Math.max(crawlParams.minSpeed, route.totalDist / normalTargetTime));
    } else {
      speed = Math.max(crawlParams.minSpeed, requiredSpeed);
    }
  }

  function initAnchor(frame: { side: Vec3; up: Vec3 }, reach = crawlParams.gripReach) {
    if (!activeRoute) return;
    anchorStepStart = currentDist;
    const anchorSample = sampleRouteAtDistance(activeRoute, currentDist + reach);
    const sideSign = anchorActiveSide === 'left' ? 1 : -1;
    anchorWorldPos = {
      x: anchorSample.pos.x + frame.side.x * 0.08 * sideSign,
      y: anchorSample.pos.y + frame.side.y * 0.08 * sideSign,
      z: anchorSample.pos.z + frame.side.z * 0.08 * sideSign,
    };
    swingStartPos = {
      x: state.x - frame.side.x * 0.08 * sideSign,
      y: state.y - frame.side.y * 0.08 * sideSign,
      z: state.z - frame.side.z * 0.08 * sideSign,
    };
    state.flash.push({ ...anchorWorldPos });
  }

  return {
    get phase() {
      return phase;
    },
    get progress() {
      if (phase === 'idle') return 0;
      if (phase === 'arrive') return 1;
      if (!activeRoute || activeRoute.totalDist <= 0.001) return 0;
      return Math.min(1, Math.max(0, currentDist / activeRoute.totalDist));
    },
    pose() {
      return state;
    },
    setReduced(value: boolean) {
      reduced = value;
    },
    setDetailOpen(_value: boolean) {
      void _value;
    },
    setGrabs() {},

    travelTo(route: PathRoute) {
      held = false;
      totalElapsed = 0;
      if (!route || route.points.length < 2 || route.totalDist < 0.001) {
        if (route && route.points[0]) {
          state.x = route.points[0].x;
          state.y = route.points[0].y;
          state.z = route.points[0].z;
        }
        phase = 'arrive';
        phaseTime = 0;
        return;
      }

      activeRoute = route;
      currentDist = 0;
      nextJunctionIdx = 0;
      anchorActiveSide = 'left';
      anchorWorldPos = null;
      evaluateSpeed(route);
      phaseTime = 0;

      if (reduced) {
        phase = 'glide';
        speed = Math.max(crawlParams.minSpeed, route.totalDist / 0.6);
        return;
      }

      if (route.totalDist < 0.8) {
        phase = 'glide';
      } else {
        phase = 'plan';
      }
    },

    start(target: Vec3) {
      const from = { x: state.x, y: state.y, z: state.z };
      const dist = hypot3(target.x - from.x, target.y - from.y, target.z - from.z);
      const miniRoute: PathRoute = {
        points: [from, { ...target }],
        cumDist: [0, dist],
        totalDist: dist,
        junctions: [],
      };
      this.travelTo(miniRoute);
    },

    dragTo(point: Vec3) {
      held = true;
      phase = 'idle';
      activeRoute = null;
      totalElapsed = 0;
      state.x = point.x;
      state.y = point.y;
      state.z = point.z;
      state.along = 1;
      state.across = 1;
      state.tentacles = [];
      state.flash = [];
      state.routePoints = undefined;
    },

    release() {
      held = false;
    },

    resetToHub() {
      held = false;
      phase = 'idle';
      activeRoute = null;
      currentDist = 0;
      phaseTime = 0;
      totalElapsed = 0;
      state.x = 0;
      state.y = 0;
      state.z = 0;
      state.dir = { x: 0, y: 0, z: 1 };
      state.along = 1;
      state.across = 1;
      state.tentacles = [];
      state.flash = [];
      state.routePoints = undefined;
    },

    update(dt: number, worldPerPx?: number): boolean {
      state.ripples = [];
      state.flash = [];
      state.tentacles = [];

      // Crawler must NOT stop updating because detail is open
      if (held) return false;
      if (phase === 'idle' || !activeRoute) {
        state.routePoints = undefined;
        return false;
      }

      phaseTime += dt;
      totalElapsed += dt;

      // Strict enforcement of 2.8s maximum travel duration
      if (totalElapsed >= 2.45 && phase !== 'arrive') {
        currentDist = activeRoute.totalDist;
        phase = 'arrive';
        phaseTime = 0;
      }
      const currentReach = worldPerPx ? Math.max(0.15, 40 * worldPerPx) : crawlParams.gripReach;
      const dir = state.dir;
      const frame = basis(dir);
      const segments = reduced ? 4 : crawlParams.tentacleSegments;
      let arrived = false;

      state.routePoints = activeRoute.points;
      state.routeProgress = Math.min(1, Math.max(0, currentDist / Math.max(0.001, activeRoute.totalDist)));
      state.speed = speed;
      state.currentDist = currentDist;
      state.activeRoute = activeRoute;

      if (phase === 'plan') {
        const t = Math.min(1, phaseTime / crawlParams.planDuration);
        state.planScan = t;
        state.along = lerp(1.0, 0.92, smooth(t));
        state.across = lerp(1.0, 1.06, smooth(t));

        if (phaseTime >= crawlParams.planDuration) {
          phase = 'grip';
          phaseTime = 0;
        }
      } else if (phase === 'grip') {
        const t = smooth(Math.min(1, phaseTime / crawlParams.gripDuration));
        state.along = lerp(0.92, 1.04, t);
        state.across = lerp(1.06, 0.96, t);

        if (!reduced) {
          initAnchor(frame, currentReach);
          const reach = currentReach * t;
          const sample = sampleRouteAtDistance(activeRoute, currentDist + reach);
          const tip = {
            x: sample.pos.x - state.x + frame.side.x * 0.08,
            y: sample.pos.y - state.y + frame.side.y * 0.08,
            z: sample.pos.z - state.z + frame.side.z * 0.08,
          };
          const tent = curve({ x: 0, y: 0, z: 0 }, { x: tip.x * 0.5 + frame.up.x * 0.1, y: tip.y * 0.5 + frame.up.y * 0.1, z: tip.z * 0.5 + frame.up.z * 0.1 }, tip, segments);
          state.tentacles = [tent, []];
          state.flash = [sample.pos];
        }

        if (phaseTime >= crawlParams.gripDuration) {
          phase = 'glide';
          phaseTime = 0;
          state.ripples.push({ x: state.x, y: state.y, z: state.z, amp: crawlParams.rippleAmp });
        }
      } else if (phase === 'glide') {
        currentDist += speed * dt;
        const sample = sampleRouteAtDistance(activeRoute, currentDist);
        state.x = sample.pos.x;
        state.y = sample.pos.y;
        state.z = sample.pos.z;
        state.dir = sample.dir;

        // Check for junction nodes along path
        if (!reduced && nextJunctionIdx < activeRoute.junctions.length) {
          const nextJunc = activeRoute.junctions[nextJunctionIdx]!;
          if (currentDist >= nextJunc.dist) {
            nextJunctionIdx += 1;
            phase = 'junction';
            phaseTime = 0;
            state.ripples.push({ x: nextJunc.node.x, y: nextJunc.node.y, z: nextJunc.node.z, amp: 0.12 });
            state.flash.push({ x: state.x, y: state.y, z: state.z });
          }
        }

        // Peristalsis deformation
        if (reduced) {
          state.along = 1.0;
          state.across = 1.0;
        } else {
          const period = crawlParams.peristalsisPeriod;
          const tau = (phaseTime % period) / period;
          if (tau < 0.5) {
            const s = Math.sin(tau * Math.PI * 2);
            state.along = lerp(1.0, crawlParams.stretch, s);
            state.across = lerp(1.0, crawlParams.squeeze, s);
          } else {
            const s = Math.sin((tau - 0.5) * Math.PI * 2);
            state.along = lerp(crawlParams.stretch, 1.0, s);
            state.across = lerp(crawlParams.squeeze, 1.0, s);
          }

          // Anchor-based alternating locomotion:
          // Tentacle tip anchors ahead on the path (s_anchor = s + reach),
          // holds until body catches up to ~70%, then alternates to the other tentacle (left/right).
          const reach = currentReach;
          const stepDist = reach * 0.70;

          if (!anchorWorldPos || (currentDist - anchorStepStart) >= stepDist) {
            // Save old anchor as swing start for previous side
            if (anchorWorldPos) {
              swingStartPos = { ...anchorWorldPos };
            }
            // Swap to other tentacle
            anchorActiveSide = anchorActiveSide === 'left' ? 'right' : 'left';
            anchorStepStart = currentDist;
            const nextAnchorDist = Math.min(activeRoute.totalDist, currentDist + reach);
            const nextSample = sampleRouteAtDistance(activeRoute, nextAnchorDist);
            const sideSign = anchorActiveSide === 'left' ? 1 : -1;
            anchorWorldPos = {
              x: nextSample.pos.x + frame.side.x * 0.08 * sideSign,
              y: nextSample.pos.y + frame.side.y * 0.08 * sideSign,
              z: nextSample.pos.z + frame.side.z * 0.08 * sideSign,
            };
            state.flash.push({ ...anchorWorldPos });
          }

          // Active stance tentacle: FIXED at anchorWorldPos in world space
          const stanceTipRel = {
            x: anchorWorldPos.x - state.x,
            y: anchorWorldPos.y - state.y,
            z: anchorWorldPos.z - state.z,
          };
          const stanceCtrl = {
            x: stanceTipRel.x * 0.5 + frame.up.x * 0.08,
            y: stanceTipRel.y * 0.5 + frame.up.y * 0.08,
            z: stanceTipRel.z * 0.5 + frame.up.z * 0.08,
          };
          const stanceTent = curve({ x: 0, y: 0, z: 0 }, stanceCtrl, stanceTipRel, segments);

          // Swing tentacle: moves forward to prepare for next step with an arc
          const stepProgress = Math.min(1, Math.max(0, (currentDist - anchorStepStart) / stepDist));
          const otherSign = anchorActiveSide === 'left' ? -1 : 1;
          const targetSwingDist = Math.min(activeRoute.totalDist, currentDist + reach * 1.05);
          const targetSwingSample = sampleRouteAtDistance(activeRoute, targetSwingDist);
          const targetSwingWorld = {
            x: targetSwingSample.pos.x + frame.side.x * 0.08 * otherSign,
            y: targetSwingSample.pos.y + frame.side.y * 0.08 * otherSign,
            z: targetSwingSample.pos.z + frame.side.z * 0.08 * otherSign,
          };
          const swingArc = Math.sin(stepProgress * Math.PI) * 0.12;
          const currSwingWorld = {
            x: lerp(swingStartPos.x, targetSwingWorld.x, stepProgress) + frame.up.x * swingArc,
            y: lerp(swingStartPos.y, targetSwingWorld.y, stepProgress) + frame.up.y * swingArc,
            z: lerp(swingStartPos.z, targetSwingWorld.z, stepProgress) + frame.up.z * swingArc,
          };
          const swingTipRel = {
            x: currSwingWorld.x - state.x,
            y: currSwingWorld.y - state.y,
            z: currSwingWorld.z - state.z,
          };
          const swingCtrl = {
            x: swingTipRel.x * 0.5 + frame.up.x * (0.06 + swingArc * 0.5),
            y: swingTipRel.y * 0.5 + frame.up.y * (0.06 + swingArc * 0.5),
            z: swingTipRel.z * 0.5 + frame.up.z * (0.06 + swingArc * 0.5),
          };
          const swingTent = curve({ x: 0, y: 0, z: 0 }, swingCtrl, swingTipRel, segments);

          if (anchorActiveSide === 'left') {
            state.tentacles = [stanceTent, swingTent];
          } else {
            state.tentacles = [swingTent, stanceTent];
          }
        }

        if (currentDist >= activeRoute.totalDist) {
          const endPt = activeRoute.points[activeRoute.points.length - 1]!;
          state.x = endPt.x;
          state.y = endPt.y;
          state.z = endPt.z;
          phase = 'arrive';
          phaseTime = 0;
        }
      } else if (phase === 'junction') {
        currentDist += speed * crawlParams.junctionSlow * dt;
        const sample = sampleRouteAtDistance(activeRoute, currentDist);
        state.x = sample.pos.x;
        state.y = sample.pos.y;
        state.z = sample.pos.z;
        state.dir.x = lerp(state.dir.x, sample.dir.x, 0.2);
        state.dir.y = lerp(state.dir.y, sample.dir.y, 0.2);
        state.dir.z = lerp(state.dir.z, sample.dir.z, 0.2);
        state.dir = normalize3(state.dir);

        if (phaseTime >= crawlParams.junctionPause) {
          phase = 'glide';
          phaseTime = 0;
        }
      } else if (phase === 'arrive') {
        const t = Math.min(1, phaseTime / crawlParams.arriveDuration);
        state.along = lerp(crawlParams.stretch, 1.0, smooth(t));
        state.across = lerp(crawlParams.squeeze, 1.0, smooth(t));

        const arriveCap = Math.max(0.06, Math.min(crawlParams.arriveDuration, 2.78 - totalElapsed));
        if (phaseTime >= arriveCap) {
          phase = 'idle';
          activeRoute = null;
          state.along = 1.0;
          state.across = 1.0;
          state.ripples.push({ x: state.x, y: state.y, z: state.z, amp: crawlParams.arriveRippleAmp });
          state.flash.push({ x: state.x, y: state.y, z: state.z });
          arrived = true;
        }
      }

      return arrived;
    },
  };
}
