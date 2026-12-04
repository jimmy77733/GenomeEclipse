import {
  AdditiveBlending,
  BufferAttribute,
  CatmullRomCurve3,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';

export interface SpiderLegState {
  index: number;
  side: 'left' | 'right';
  group: 'A' | 'B';
  rootOffset: Vector3; // in local soma space
  rootWorld: Vector3;
  kneeWorld: Vector3;
  ankleWorld: Vector3;
  tipWorld: Vector3;
  stanceWorld: Vector3;
  targetWorld: Vector3;
  phase: 'stance' | 'lift' | 'swing' | 'plant';
  phaseProgress: number; // 0..1
  lastLiftDuration: number;
}

export interface SlimeThread {
  active: boolean;
  legIndex: number;
  particles: Vector3[];
  prevParticles: Vector3[];
  fixedStart: Vector3; // line contact point
  lifeTime: number;
  maxLife: number;
}

export interface SlimeDroplet {
  active: boolean;
  pos: Vector3;
  vel: Vector3;
  scale: number;
  life: number;
  maxLife: number;
}

export interface SpiderRig {
  group: Group;
  legCount: number;
  update: (input: {
    bodyPos: Vector3;
    bodyDir: Vector3;
    speed: number;
    dt: number;
    worldPerPx: number;
    reducedMotion: boolean;
    degrade: number;
    pathSampler: (dist: number) => { pos: Vector3; dir: Vector3 };
    currentPathDist: number;
    onPlant?: (pos: Vector3) => void;
  }) => { bob: number; roll: number; pitch: number };
  dispose: () => void;
}

export function createWetMaterial(baseColorHex = '#2ac8e8', glowColorHex = '#9ff4ff'): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new Color(baseColorHex) },
      uGlowColor: { value: new Color(glowColorHex) },
      uGloss: { value: 65.0 },
      uWetIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vWorldPos;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vWorldPos;

      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uGlowColor;
      uniform float uGloss;
      uniform float uWetIntensity;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vView);
        float NdotV = max(0.0, dot(N, V));

        // Wrap diffuse (0.4) SSS approximation
        vec3 L = normalize(vec3(0.5, 0.8, 0.3));
        float wrap = 0.4;
        float diff = max(0.0, (dot(N, L) + wrap) / (1.0 + wrap));

        // Fresnel rim glow
        float fresnel = pow(1.0 - NdotV, 3.0) * 1.35;

        // Blinn-Phong specular with animated flow shimmer
        vec3 H = normalize(L + V);
        float NdotH = max(0.0, dot(N, H));
        float spec = pow(NdotH, uGloss);
        float flow = sin(vWorldPos.y * 14.0 + vWorldPos.x * 10.0 + uTime * 4.0) * 0.5 + 0.5;
        spec *= (0.7 + 0.6 * flow * uWetIntensity);

        vec3 col = uBaseColor * (0.28 + 0.72 * diff) + uGlowColor * fresnel + vec3(0.9, 0.98, 1.0) * spec * 0.85;
        float alpha = 0.65 + fresnel * 0.35;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

export function createSpiderRig(isMobile = false): SpiderRig {
  const root = new Group();
  root.name = 'spider-rig';

  const legCount = isMobile ? 6 : 8;
  const numPerSide = legCount / 2;

  // Material setup
  const wetMat = createWetMaterial('#1fa8d6', '#9ff4ff');
  const threadMat = new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color('#7ce8ff') },
      uOpacity: { value: 0.6 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vNormal;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        gl_FragColor = vec4(uColor, uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  // Leg geometry constants
  const TUBE_SEGS = isMobile ? 10 : 14;
  const RAD_SEGS = isMobile ? 5 : 6;

  // Initialize legs
  const legs: SpiderLegState[] = [];
  const legMeshes: Mesh[] = [];
  const dummyCurvePoints = [new Vector3(), new Vector3(0, 0.1, 0), new Vector3(0, 0.2, 0), new Vector3(0, 0.3, 0)];

  // Joint instances: 2 joints (knee, ankle) per leg
  const jointGeo = new SphereGeometry(0.016, 6, 5);
  const jointMat = createWetMaterial('#42d9ff', '#c2f8ff');
  const jointInstanced = new InstancedMesh(jointGeo, jointMat, legCount * 2);
  jointInstanced.frustumCulled = false;
  root.add(jointInstanced);

  for (let i = 0; i < legCount; i++) {
    const isLeft = i < numPerSide;
    const indexInSide = isLeft ? i : i - numPerSide;
    // Spread angle across equator ±35 degrees
    const angleRatio = (indexInSide / Math.max(1, numPerSide - 1)) * 2 - 1; // -1 to +1
    const azimuth = (isLeft ? Math.PI * 0.5 : -Math.PI * 0.5) + angleRatio * (Math.PI * 0.25);
    const elevation = (Math.PI * 0.1) * (1 - Math.abs(angleRatio));

    // Soma radius ~0.15 - 0.2 units (0.8r attachment)
    const rootRadius = 0.14;
    const rootOffset = new Vector3(
      Math.sin(azimuth) * Math.cos(elevation) * rootRadius,
      Math.sin(elevation) * rootRadius - 0.02,
      Math.cos(azimuth) * Math.cos(elevation) * rootRadius,
    );

    // Tripod group assignment: alternating pattern A / B
    // Left: 0(A), 1(B), 2(A), 3(B)
    // Right: 0(B), 1(A), 2(B), 3(A)
    const isGroupA = isLeft ? i % 2 === 0 : (i - numPerSide) % 2 === 1;

    legs.push({
      index: i,
      side: isLeft ? 'left' : 'right',
      group: isGroupA ? 'A' : 'B',
      rootOffset,
      rootWorld: new Vector3(),
      kneeWorld: new Vector3(),
      ankleWorld: new Vector3(),
      tipWorld: new Vector3(),
      stanceWorld: new Vector3(),
      targetWorld: new Vector3(),
      phase: 'stance',
      phaseProgress: 1.0,
      lastLiftDuration: 0,
    });

    const geo = new TubeGeometry(new CatmullRomCurve3(dummyCurvePoints), TUBE_SEGS, 0.02, RAD_SEGS, false);
    (geo.attributes.position as BufferAttribute).usage = DynamicDrawUsage;
    const mesh = new Mesh(geo, wetMat);
    mesh.frustumCulled = false;
    root.add(mesh);
    legMeshes.push(mesh);
  }

  // Slime threads (Verlet rope)
  const maxThreads = isMobile ? 4 : 8;
  const threads: SlimeThread[] = Array.from({ length: maxThreads }, () => ({
    active: false,
    legIndex: -1,
    particles: Array.from({ length: 8 }, () => new Vector3()),
    prevParticles: Array.from({ length: 8 }, () => new Vector3()),
    fixedStart: new Vector3(),
    lifeTime: 0,
    maxLife: 0.35,
  }));

  const threadMeshes: Mesh[] = Array.from({ length: maxThreads }, () => {
    const geo = new TubeGeometry(new CatmullRomCurve3(dummyCurvePoints), 8, 0.008, 4, false);
    (geo.attributes.position as BufferAttribute).usage = DynamicDrawUsage;
    const mesh = new Mesh(geo, threadMat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });

  // Droplets
  const maxDroplets = isMobile ? 10 : 24;
  const droplets: SlimeDroplet[] = Array.from({ length: maxDroplets }, () => ({
    active: false,
    pos: new Vector3(),
    vel: new Vector3(),
    scale: 0.015,
    life: 0,
    maxLife: 0.8,
  }));

  const dropletGeo = new SphereGeometry(0.012, 6, 5);
  const dropletInstanced = new InstancedMesh(dropletGeo, jointMat, maxDroplets);
  dropletInstanced.frustumCulled = false;
  root.add(dropletInstanced);

  const dummyMatrix = new Matrix4();
  const vTempA = new Vector3();
  const vTempB = new Vector3();
  const vTempC = new Vector3();

  function spawnDroplet(pos: Vector3, vel: Vector3) {
    const d = droplets.find((item) => !item.active);
    if (!d) return;
    d.active = true;
    d.pos.copy(pos);
    d.vel.copy(vel);
    d.scale = 0.016;
    d.life = 0;
    d.maxLife = 0.65;
  }

  // 3-Segment FABRIK IK Solver
  function solveFABRIK(
    root: Vector3,
    target: Vector3,
    outKnee: Vector3,
    outAnkle: Vector3,
    outTip: Vector3,
    d0: number, // coxa 0.35L
    d1: number, // femur 0.40L
    d2: number, // tarsus 0.25L
    hintDir: Vector3, // knee upward-outward hint
  ) {
    const totalL = d0 + d1 + d2;
    const distToTarget = root.distanceTo(target);

    // If target beyond reach, extend directly along ray
    if (distToTarget >= totalL * 0.99) {
      vTempA.subVectors(target, root).normalize();
      outKnee.copy(root).addScaledVector(vTempA, d0);
      outAnkle.copy(outKnee).addScaledVector(vTempA, d1);
      outTip.copy(outAnkle).addScaledVector(vTempA, d2);
      return;
    }

    // Initial setup if uninitialized
    if (outKnee.lengthSq() < 0.001) {
      outKnee.copy(root).addScaledVector(hintDir, d0);
      outAnkle.copy(outKnee).add(new Vector3(0, -d1, 0));
      outTip.copy(target);
    }

    // FABRIK 3 iterations
    for (let iter = 0; iter < 3; iter++) {
      // Backward pass: pin tip to target
      outTip.copy(target);
      vTempA.subVectors(outAnkle, outTip).normalize();
      outAnkle.copy(outTip).addScaledVector(vTempA, d2);

      vTempA.subVectors(outKnee, outAnkle).normalize();
      outKnee.copy(outAnkle).addScaledVector(vTempA, d1);

      // Knee bias towards hint vector to form realistic arched spider leg
      outKnee.addScaledVector(hintDir, 0.03 * totalL);

      // Forward pass: pin root to soma attachment
      vTempA.subVectors(outKnee, root).normalize();
      outKnee.copy(root).addScaledVector(vTempA, d0);

      vTempA.subVectors(outAnkle, outKnee).normalize();
      outAnkle.copy(outKnee).addScaledVector(vTempA, d1);

      vTempA.subVectors(outTip, outAnkle).normalize();
      outTip.copy(outAnkle).addScaledVector(vTempA, d2);
    }
  }

  // Update dynamic Tube buffer vertices
  function updateTubeVertices(mesh: Mesh, pts: Vector3[], radius: number, segs: number, radSegs: number) {
    const spline = new CatmullRomCurve3(pts);
    const frames = spline.computeFrenetFrames(segs, false);
    const posAttr = mesh.geometry.attributes.position as BufferAttribute;
    const p = new Vector3();
    let idx = 0;

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      spline.getPointAt(u, p);
      const N = frames.normals[i]!;
      const B = frames.binormals[i]!;
      // Taper from root (radius) to foot tip (0.35 * radius)
      const r = radius * (1 - 0.65 * u);

      for (let j = 0; j <= radSegs; j++) {
        const v = (j / radSegs) * Math.PI * 2;
        const sin = Math.sin(v);
        const cos = -Math.cos(v);

        const nx = cos * N.x + sin * B.x;
        const ny = cos * N.y + sin * B.y;
        const nz = cos * N.z + sin * B.z;

        posAttr.setXYZ(idx, p.x + r * nx, p.y + r * ny, p.z + r * nz);
        idx += 1;
      }
    }
    posAttr.needsUpdate = true;
  }

  let gaitPhaseTime = 0;
  let activeGroup: 'A' | 'B' = 'A';

  return {
    group: root,
    legCount,
    update({
      bodyPos,
      bodyDir,
      speed,
      dt,
      worldPerPx,
      reducedMotion,
      degrade,
      pathSampler,
      currentPathDist,
      onPlant,
    }) {
      wetMat.uniforms.uTime.value += dt;

      // Leg Length L in screen pixels: 64px desktop, 56px mobile -> converted via worldPerPx
      const Lpx = isMobile ? 56 : 64;
      const L = Math.max(0.25, Math.min(1.4, Lpx * worldPerPx));
      const rootRadius = 3.5 * worldPerPx;

      // Leg segment lengths
      const d0 = 0.35 * L;
      const d1 = 0.40 * L;
      const d2 = 0.25 * L;

      // Stride & frequency: clamp period to 0.28s..0.6s
      const stride = Math.min(1.4 * L, Math.max(0.6 * L, speed * 0.45));
      const gaitPeriod = Math.max(0.28, Math.min(0.6, stride / Math.max(0.2, speed)));
      gaitPhaseTime += dt;

      // Gait selection: tripod if speed >= 1.5, wave if slow/reduced
      const useTripod = speed >= 1.5 && !reducedMotion;
      const normalizedPhase = (gaitPhaseTime % gaitPeriod) / gaitPeriod;

      // Toggle tripod group every half period
      if (useTripod) {
        activeGroup = normalizedPhase < 0.5 ? 'A' : 'B';
      }

      // Basis orientation of creature body
      const forward = bodyDir.clone().normalize();
      const up = new Vector3(0, 1, 0);
      const side = new Vector3().crossVectors(forward, up).normalize();
      const trueUp = new Vector3().crossVectors(side, forward).normalize();

      // Body bob and roll
      const bob = reducedMotion ? 0 : 0.06 * L * Math.abs(Math.sin(Math.PI * 2 * normalizedPhase));
      const rollSign = activeGroup === 'A' ? 1 : -1;
      const roll = reducedMotion ? 0 : rollSign * 0.07; // ~4 degrees
      const pitch = Math.min(0.1, speed * 0.025); // lean forward during crawl

      // Update each leg
      for (let i = 0; i < legs.length; i++) {
        const leg = legs[i]!;

        // Compute world root position on soma surface
        leg.rootWorld.copy(bodyPos)
          .addScaledVector(side, leg.rootOffset.x)
          .addScaledVector(trueUp, leg.rootOffset.y + bob)
          .addScaledVector(forward, leg.rootOffset.z);

        // Knee hint: points outward and upward
        const lateralDir = leg.side === 'left' ? 1 : -1;
        const hint = new Vector3()
          .addScaledVector(side, lateralDir * 0.8)
          .addScaledVector(trueUp, 0.6)
          .normalize();

        // Check if leg should swing
        const isSwingingGroup = useTripod
          ? leg.group === activeGroup
          : (Math.floor(normalizedPhase * legCount) === i);

        // Ideal plant position along network wire
        const forwardReach = currentPathDist + stride * 0.65;
        const sample = pathSampler(forwardReach);
        const lateralOffset = (0.65 * L) * (leg.side === 'left' ? 1 : -1);
        vTempB.copy(sample.pos).addScaledVector(side, lateralOffset);

        if (leg.phase === 'stance') {
          // If uninitialized, plant to ground
          if (leg.stanceWorld.lengthSq() < 0.001) {
            leg.stanceWorld.copy(vTempB);
            leg.tipWorld.copy(vTempB);
          }

          // In stance phase: foot tip is pinned to world coordinate on the network line!
          leg.tipWorld.copy(leg.stanceWorld);

          // Trigger lift when body has moved past foot by > 0.6 stride
          const distFromRoot = leg.rootWorld.distanceTo(leg.stanceWorld);
          if (isSwingingGroup && (distFromRoot > 0.6 * stride || distFromRoot > 0.95 * L)) {
            leg.phase = 'lift';
            leg.phaseProgress = 0;
            leg.targetWorld.copy(vTempB);

            // Spawn slime filament (Spec D 4.1)
            if (degrade < 3 && !reducedMotion) {
              const freeThread = threads.find((t) => !t.active);
              if (freeThread) {
                freeThread.active = true;
                freeThread.legIndex = i;
                freeThread.lifeTime = 0;
                freeThread.fixedStart.copy(leg.stanceWorld);
                for (let p = 0; p < freeThread.particles.length; p++) {
                  const tFrac = p / 7;
                  freeThread.particles[p]!.lerpVectors(leg.stanceWorld, leg.tipWorld, tFrac);
                  freeThread.prevParticles[p]!.copy(freeThread.particles[p]!);
                }
              }
            }
          }
        } else if (leg.phase === 'lift' || leg.phase === 'swing') {
          leg.phaseProgress += dt / (gaitPeriod * 0.5);
          const t = Math.min(1.0, leg.phaseProgress);

          // Parabolic swing trajectory lifted by 0.25 * L
          const liftHeight = reducedMotion ? 0.02 * L : 0.25 * L * Math.sin(Math.PI * t);
          leg.tipWorld.lerpVectors(leg.stanceWorld, leg.targetWorld, t);
          leg.tipWorld.addScaledVector(trueUp, liftHeight);

          if (t >= 1.0) {
            // Touch down / Plant
            leg.phase = 'stance';
            leg.stanceWorld.copy(leg.targetWorld);
            leg.tipWorld.copy(leg.targetWorld);
            if (onPlant) onPlant(leg.stanceWorld);
          }
        }

        // Solve IK for 3 segments (4 points)
        solveFABRIK(
          leg.rootWorld,
          leg.tipWorld,
          leg.kneeWorld,
          leg.ankleWorld,
          leg.tipWorld,
          d0,
          d1,
          d2,
          hint,
        );

        // Update joint markers (InstancedMesh)
        dummyMatrix.makeTranslation(leg.kneeWorld.x, leg.kneeWorld.y, leg.kneeWorld.z);
        jointInstanced.setMatrixAt(i * 2, dummyMatrix);

        dummyMatrix.makeTranslation(leg.ankleWorld.x, leg.ankleWorld.y, leg.ankleWorld.z);
        jointInstanced.setMatrixAt(i * 2 + 1, dummyMatrix);

        // Update leg Tube geometry
        const legPts = [leg.rootWorld, leg.kneeWorld, leg.ankleWorld, leg.tipWorld];
        updateTubeVertices(legMeshes[i]!, legPts, rootRadius, TUBE_SEGS, RAD_SEGS);
      }
      jointInstanced.instanceMatrix.needsUpdate = true;

      // Update Slime Filaments (Verlet Rope Physics)
      const gravity = new Vector3(0, -0.4, 0);
      threads.forEach((th, thIdx) => {
        const mesh = threadMeshes[thIdx]!;
        if (!th.active) {
          mesh.visible = false;
          return;
        }

        th.lifeTime += dt;
        const leg = legs[th.legIndex];
        if (!leg || th.lifeTime > th.maxLife) {
          // Filament breaks: spawn droplet at break point
          th.active = false;
          mesh.visible = false;
          if (th.particles[3]) {
            spawnDroplet(th.particles[3], new Vector3(0, -0.05, 0));
          }
          return;
        }

        // Particle 0 pinned to wire contact; Particle 7 pinned to lifting foot
        th.particles[0]!.copy(th.fixedStart);
        th.particles[7]!.copy(leg.tipWorld);

        // Break if stretched beyond 0.9L
        if (th.fixedStart.distanceTo(leg.tipWorld) > 0.9 * L) {
          th.active = false;
          mesh.visible = false;
          spawnDroplet(th.particles[4] || leg.tipWorld, new Vector3(0, -0.06, 0));
          return;
        }

        mesh.visible = true;
        // Verlet step for middle particles
        for (let p = 1; p < 7; p++) {
          const pos = th.particles[p]!;
          const prev = th.prevParticles[p]!;
          vTempA.copy(pos);
          pos.x += (pos.x - prev.x) * 0.92 + gravity.x * dt * dt;
          pos.y += (pos.y - prev.y) * 0.92 + gravity.y * dt * dt;
          pos.z += (pos.z - prev.z) * 0.92 + gravity.z * dt * dt;
          prev.copy(vTempA);
        }

        // Constraint relaxation (4 iterations)
        const segLen = th.fixedStart.distanceTo(leg.tipWorld) / 7;
        for (let iter = 0; iter < 4; iter++) {
          for (let p = 0; p < 7; p++) {
            const p1 = th.particles[p]!;
            const p2 = th.particles[p + 1]!;
            vTempA.subVectors(p2, p1);
            const dist = vTempA.length();
            if (dist > 0.0001) {
              const diff = (dist - segLen) / dist;
              if (p > 0) p1.addScaledVector(vTempA, diff * 0.45);
              if (p + 1 < 7) p2.addScaledVector(vTempA, -diff * 0.45);
            }
          }
        }

        updateTubeVertices(mesh, th.particles, 0.007, 8, 4);
      });

      // Update Slime Droplets
      let activeDropletCount = 0;
      droplets.forEach((d, idx) => {
        if (!d.active) {
          dummyMatrix.makeScale(0, 0, 0);
          dropletInstanced.setMatrixAt(idx, dummyMatrix);
          return;
        }
        d.life += dt;
        if (d.life >= d.maxLife) {
          d.active = false;
          dummyMatrix.makeScale(0, 0, 0);
          dropletInstanced.setMatrixAt(idx, dummyMatrix);
          return;
        }
        activeDropletCount++;
        d.vel.y -= 0.6 * dt; // gravity
        d.pos.addScaledVector(d.vel, dt);
        const scale = d.scale * (1.0 - d.life / d.maxLife);
        dummyMatrix.makeTranslation(d.pos.x, d.pos.y, d.pos.z);
        dummyMatrix.scale(vTempC.set(scale, scale * 1.5, scale));
        dropletInstanced.setMatrixAt(idx, dummyMatrix);
      });
      dropletInstanced.instanceMatrix.needsUpdate = true;
      dropletInstanced.visible = activeDropletCount > 0;

      return { bob, roll, pitch };
    },
    dispose() {
      root.traverse((obj) => {
        if (obj instanceof Mesh || obj instanceof InstancedMesh) {
          obj.geometry.dispose();
        }
      });
      wetMat.dispose();
      jointMat.dispose();
      threadMat.dispose();
    },
  };
}
