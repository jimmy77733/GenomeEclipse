import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { sampleRouteAtDistance, type CrawlVisual } from './crawl';
import { createSpiderRig } from './spider';

export interface NeuronOptions {
  onPlant?: (pos: Vector3) => void;
}

export interface BiologicalNeuron {
  object: Group;
  apply: (visual: CrawlVisual, time: number, motion: number, fit?: number, worldPerPx?: number) => void;
  setDetailOpen: (open: boolean) => void;
  dispose: () => void;
}

const somaVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorldPos;

uniform float uTime;
uniform float uMotion;
uniform float uAlong;
uniform float uAcross;
uniform float uJitter;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vec3 pos = position;

  // Two-layer membrane breathing & ripple (Spec B)
  // Low-frequency: 0.6Hz (omega ~= 3.77), amp 0.04
  float lowFreq = sin(uTime * 3.77 + pos.y * 6.0 + pos.x * 4.0) * 0.04 * uMotion;
  // High-frequency ripple: 0.01 amp, increased during anticipate/crawl
  float highFreq = sin(uTime * 18.0 + pos.z * 14.0 + pos.y * 10.0) * (0.01 + uJitter * 0.035) * uMotion;
  pos *= (1.0 + lowFreq + highFreq);

  // Crawl deformation: along and across scaling
  pos.y *= uAlong;
  pos.x *= uAcross;
  pos.z *= uAcross;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = -mv.xyz;
  vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const somaFragmentShader = /* glsl */ `
precision highp float;

varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorldPos;

uniform float uTime;
uniform float uPulse;

void main() {
  vec3 n = normalize(vNormal);
  vec3 view = normalize(vView);
  float ndotv = max(0.0, dot(n, view));

  // Fresnel edge glow (Spec D 4.3: pow(1 - dot(N,V), 3.0) * 1.25, #9FF4FF)
  float fresnel = pow(1.0 - ndotv, 3.0) * 1.25;

  // Subsurface scattering & wrap diffuse (0.4)
  vec3 L = normalize(vec3(0.5, 0.8, 0.3));
  float wrap = 0.4;
  float diff = max(0.0, (dot(n, L) + wrap) / (1.0 + wrap));

  vec3 innerWarm = vec3(0.95, 0.42, 0.65);
  vec3 cyanEdge = vec3(0.62, 0.95, 1.0);
  vec3 col = mix(innerWarm, cyanEdge, fresnel) * (0.45 + 0.55 * diff);

  // Blinn-Phong wet specular with animated flow shimmer
  vec3 H = normalize(L + view);
  float ndoth = max(0.0, dot(n, H));
  float spec = pow(ndoth, 80.0);
  float flowNoise = sin(vWorldPos.y * 14.0 + vWorldPos.x * 10.0 + uTime * 3.5) * 0.5 + 0.5;
  spec *= (0.7 + 0.6 * flowNoise);
  col += vec3(0.95, 0.98, 1.0) * spec * 0.9;

  // Action potential flash arriving at soma
  col += vec3(0.65, 0.85, 1.0) * uPulse * 0.7;

  // Backside slightly darker (DoubleSide)
  if (!gl_FrontFacing) {
    col *= 0.58;
  }

  float alpha = 0.42 + fresnel * 0.48 + uPulse * 0.2;
  gl_FragColor = vec4(col, alpha);
}
`;

const dendriteVertexShader = /* glsl */ `
attribute float aAlong;

varying vec3 vNormal;
varying vec3 vView;
varying float vAlong;

uniform float uTime;
uniform float uMotion;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vAlong = aAlong;
  vec3 pos = position;

  // Dynamic organic sway based on aAlong
  float sway = sin(uTime * 0.7 + aAlong * 3.5) * aAlong * 0.05 * uMotion;
  pos.x += sway;
  pos.z += cos(uTime * 0.65 + aAlong * 3.0) * aAlong * 0.04 * uMotion;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const dendriteFragmentShader = /* glsl */ `
precision highp float;

varying vec3 vNormal;
varying vec3 vView;
varying float vAlong;

uniform float uTime;
uniform float uMotion;
uniform float uIsAxon;

void main() {
  vec3 n = normalize(vNormal);
  float fres = pow(1.0 - max(0.0, dot(n, normalize(vView))), 1.8);

  // Action potential wave traveling along aAlong (every 2.0s)
  float wave = fract(uTime * 0.5 - (uIsAxon > 0.5 ? vAlong : (1.0 - vAlong)));
  float ap = smoothstep(0.08, 0.0, abs(wave - 0.5)) * uMotion;

  // Saltatory jump boost along axon nodes
  if (uIsAxon > 0.5) {
    float nodeBand = smoothstep(0.12, 0.0, abs(sin(vAlong * 24.0)));
    ap *= (1.0 + nodeBand * 1.5);
  }

  vec3 baseCol = vec3(0.2, 0.6, 0.85);
  vec3 glowCol = vec3(0.8, 1.0, 1.0);
  vec3 col = mix(baseCol, glowCol, fres * 0.6 + ap * 0.9);

  float alpha = 0.38 + fres * 0.42 + ap * 0.55;
  gl_FragColor = vec4(col, alpha);
}
`;

function createTaperedTube(points: Vector3[], radiusStart: number, radiusEnd: number, radialSegments = 6): BufferGeometry {
  const curve = new CatmullRomCurve3(points);
  const segments = Math.max(6, points.length * 2);
  const frames = curve.computeFrenetFrames(segments, false);
  const numRings = segments + 1;
  const numVertices = numRings * radialSegments;
  const positions = new Float32Array(numVertices * 3);
  const normals = new Float32Array(numVertices * 3);
  const alongs = new Float32Array(numVertices);
  const indices: number[] = [];

  for (let i = 0; i < numRings; i += 1) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    const radius = radiusStart * (1 - t) + radiusEnd * t;
    const N = frames.normals[i] || new Vector3(0, 1, 0);
    const B = frames.binormals[i] || new Vector3(1, 0, 0);

    for (let j = 0; j < radialSegments; j += 1) {
      const angle = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      const normalX = N.x * cos + B.x * sin;
      const normalY = N.y * cos + B.y * sin;
      const normalZ = N.z * cos + B.z * sin;

      const idx = i * radialSegments + j;
      positions[idx * 3] = pt.x + normalX * radius;
      positions[idx * 3 + 1] = pt.y + normalY * radius;
      positions[idx * 3 + 2] = pt.z + normalZ * radius;
      normals[idx * 3] = normalX;
      normals[idx * 3 + 1] = normalY;
      normals[idx * 3 + 2] = normalZ;
      alongs[idx] = t;
    }
  }

  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < radialSegments; j += 1) {
      const a = i * radialSegments + j;
      const b = i * radialSegments + ((j + 1) % radialSegments);
      const c = (i + 1) * radialSegments + j;
      const d = (i + 1) * radialSegments + ((j + 1) % radialSegments);
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('aAlong', new BufferAttribute(alongs, 1));
  geometry.setIndex(indices);
  return geometry;
}

export function createNeuron(
  _numTentacles: number,
  _tentacleSegments: number,
  isMobile = false,
  options: NeuronOptions = {},
): BiologicalNeuron {
  const root = new Group();
  const aim = new Group();
  root.add(aim);

  // 1. Soma (Cell Body) - Icosahedron
  const somaDetail = isMobile ? 3 : 5;
  const somaGeo = new IcosahedronGeometry(0.22, somaDetail);
  const somaMat = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMotion: { value: 1 },
      uAlong: { value: 1 },
      uAcross: { value: 1 },
      uJitter: { value: 0 },
      uPulse: { value: 0 },
    },
    vertexShader: somaVertexShader,
    fragmentShader: somaFragmentShader,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
  });
  const somaMesh = new Mesh(somaGeo, somaMat);
  somaMesh.renderOrder = 2;
  aim.add(somaMesh);

  // 2. Nucleus & Nucleolus
  const nucleusGeo = new SphereGeometry(0.09, isMobile ? 12 : 16, isMobile ? 8 : 12);
  const nucleusMat = new MeshBasicMaterial({
    color: new Color('#5842c2'),
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const nucleusMesh = new Mesh(nucleusGeo, nucleusMat);
  nucleusMesh.position.set(0.02, 0.02, 0.01);
  nucleusMesh.renderOrder = 1;
  aim.add(nucleusMesh);

  let nucleolusMesh: Mesh | null = null;
  if (!isMobile) {
    const nucleolusGeo = new SphereGeometry(0.03, 10, 8);
    const nucleolusMat = new MeshBasicMaterial({
      color: new Color('#fff6bb'),
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    nucleolusMesh = new Mesh(nucleolusGeo, nucleolusMat);
    nucleolusMesh.position.set(0.035, 0.03, 0.015);
    nucleolusMesh.renderOrder = 1;
    aim.add(nucleolusMesh);
  }

  // 3. Dendrites Material
  const dendriteMat = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMotion: { value: 1 },
      uIsAxon: { value: 0 },
    },
    vertexShader: dendriteVertexShader,
    fragmentShader: dendriteFragmentShader,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
  });

  const axonMat = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMotion: { value: 1 },
      uIsAxon: { value: 1 },
    },
    vertexShader: dendriteVertexShader,
    fragmentShader: dendriteFragmentShader,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
  });

  // 4. Dendrites (5-7 primary trunks, branching 2 levels)
  const dendriteGroup = new Group();
  aim.add(dendriteGroup);

  const numPrimary = isMobile ? 4 : 7;
  const dendriteMeshes: Mesh[] = [];
  for (let i = 0; i < numPrimary; i += 1) {
    const angle = (i / numPrimary) * Math.PI * 2;
    const elevation = ((i % 3) - 1) * 0.35;
    const trunkLen = 0.42 + (i % 2) * 0.12;

    const p0 = new Vector3(Math.cos(angle) * 0.2, elevation * 0.2, Math.sin(angle) * 0.2);
    const p1 = new Vector3(Math.cos(angle) * (0.2 + trunkLen * 0.5), elevation + 0.05, Math.sin(angle) * (0.2 + trunkLen * 0.5));
    const p2 = new Vector3(Math.cos(angle) * (0.2 + trunkLen), elevation + 0.1, Math.sin(angle) * (0.2 + trunkLen));

    // Main trunk
    const trunkGeo = createTaperedTube([p0, p1, p2], 0.035, 0.016, 5);
    const trunkMesh = new Mesh(trunkGeo, dendriteMat);
    dendriteGroup.add(trunkMesh);
    dendriteMeshes.push(trunkMesh);

    // Two sub-branches per trunk
    [-0.32, 0.32].forEach((spreadAngle) => {
      const bAngle = angle + spreadAngle;
      const bLen = 0.28;
      const bp0 = p2.clone();
      const bp1 = new Vector3(
        p2.x + Math.cos(bAngle) * bLen * 0.5,
        p2.y + 0.05,
        p2.z + Math.sin(bAngle) * bLen * 0.5,
      );
      const bp2 = new Vector3(
        p2.x + Math.cos(bAngle) * bLen,
        p2.y + 0.08,
        p2.z + Math.sin(bAngle) * bLen,
      );
      const branchGeo = createTaperedTube([bp0, bp1, bp2], 0.015, 0.004, 5);
      const branchMesh = new Mesh(branchGeo, dendriteMat);
      dendriteGroup.add(branchMesh);
      dendriteMeshes.push(branchMesh);
    });
  }

  // 5. Axon (2.5x dendrite length, slow curve, trailing backward)
  const axonGroup = new Group();
  aim.add(axonGroup);

  const axonLen = 1.15;
  const axonPoints: Vector3[] = [];
  const numAxonSegments = 8;
  for (let s = 0; s <= numAxonSegments; s += 1) {
    const t = s / numAxonSegments;
    axonPoints.push(
      new Vector3(
        Math.sin(t * 1.5) * 0.12,
        -0.2 - t * axonLen,
        Math.cos(t * 1.2) * 0.08,
      ),
    );
  }
  const axonCoreGeo = createTaperedTube(axonPoints, 0.024, 0.012, 6);
  const axonCoreMesh = new Mesh(axonCoreGeo, axonMat);
  axonGroup.add(axonCoreMesh);

  // Myelin Sheaths (6-8 capsules with Ranvier nodes)
  const numMyelin = isMobile ? 4 : 7;
  const myelinMeshes: Mesh[] = [];
  const myelinMat = new MeshBasicMaterial({
    color: new Color('#75e2ff'),
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  for (let m = 0; m < numMyelin; m += 1) {
    const tCenter = (m + 0.5) / numMyelin;
    const pt = new CatmullRomCurve3(axonPoints).getPointAt(tCenter);
    const sheathGeo = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(pt.x, pt.y + 0.045, pt.z),
        new Vector3(pt.x, pt.y - 0.045, pt.z),
      ]),
      4,
      0.026,
      6,
      false,
    );
    const sheath = new Mesh(sheathGeo, myelinMat);
    axonGroup.add(sheath);
    myelinMeshes.push(sheath);
  }

  // Synaptic Boutons (3-5 luminous bulbs at tip)
  const boutons: Mesh[] = [];
  const boutonGeo = new SphereGeometry(0.02, 8, 6);
  const boutonMat = new MeshBasicMaterial({
    color: new Color('#bdf8ff'),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const axonTip = axonPoints[axonPoints.length - 1] || new Vector3();
  const numBoutons = isMobile ? 3 : 5;
  for (let b = 0; b < numBoutons; b += 1) {
    const bMesh = new Mesh(boutonGeo, boutonMat);
    const bAngle = (b / numBoutons) * Math.PI * 2;
    bMesh.position.set(
      axonTip.x + Math.cos(bAngle) * 0.04,
      axonTip.y - 0.03 - (b % 2) * 0.02,
      axonTip.z + Math.sin(bAngle) * 0.04,
    );
    axonGroup.add(bMesh);
    boutons.push(bMesh);
  }

  // Spider rig: 8 articulated legs (desktop) / 6 legs (mobile) with FABRIK IK and slime
  const spider = createSpiderRig(isMobile);
  root.add(spider.group);

  // Small sensory antennules (Spec D: 4 cilia <=30px waving in idle, not pulling body)
  const SENSORY_COUNT = 4;
  const SENSORY_SEGS = 8;
  const sensoryPoints = [new Vector3(), new Vector3(0, 0.05, 0), new Vector3(0, 0.1, 0)];
  const sensoryTubes = Array.from({ length: SENSORY_COUNT }, () => {
    const geo = new TubeGeometry(new CatmullRomCurve3(sensoryPoints), SENSORY_SEGS, 0.012, 4, false);
    (geo.attributes.position as BufferAttribute).usage = DynamicDrawUsage;
    const mesh = new Mesh(geo, dendriteMat);
    mesh.frustumCulled = false;
    aim.add(mesh);
    return mesh;
  });

  let detailIsOpen = false;

  return {
    object: root,
    setDetailOpen(open: boolean) {
      detailIsOpen = open;
    },
    apply(visual: CrawlVisual, time: number, motion: number, fit = 1, worldPerPx = 0.012) {
      // 1. Update Spider locomotion & IK
      const bodyPos = new Vector3(visual.x, visual.y, visual.z);
      const bodyDir = new Vector3(visual.dir.x, visual.dir.y, visual.dir.z);
      const currentDist = visual.currentDist ?? 0;
      const speed = visual.speed ?? (motion > 0.05 ? 1.8 : 0);

      const pathSampler = (d: number) => {
        if (visual.activeRoute) {
          const s = sampleRouteAtDistance(visual.activeRoute, d);
          return { pos: new Vector3(s.pos.x, s.pos.y, s.pos.z), dir: new Vector3(s.dir.x, s.dir.y, s.dir.z) };
        }
        return {
          pos: bodyPos.clone().addScaledVector(bodyDir, d - currentDist),
          dir: bodyDir.clone(),
        };
      };

      const { bob, roll, pitch } = spider.update({
        bodyPos,
        bodyDir,
        speed,
        dt: 0.016,
        worldPerPx,
        reducedMotion: motion < 0.1,
        degrade: 0,
        pathSampler,
        currentPathDist: currentDist,
        onPlant: options.onPlant,
      });

      if (detailIsOpen) {
        const scaleMul = isMobile ? 0.5 : 0.7;
        const zOffset = isMobile ? -0.15 : -0.25;
        root.position.set(visual.x, visual.y + bob, visual.z + zOffset);
        root.scale.setScalar(fit * scaleMul);
        const branchScale = isMobile ? 0.45 : 0.65;
        dendriteGroup.scale.set(branchScale, branchScale, branchScale);
        axonGroup.scale.set(branchScale + 0.1, branchScale + 0.1, branchScale + 0.1);
      } else {
        root.position.set(visual.x, visual.y + bob, visual.z);
        root.scale.setScalar(fit);
        dendriteGroup.scale.set(1, 1, 1);
        axonGroup.scale.set(1, 1, 1);
      }

      // Spider legs are computed in world coordinates by spider.update()
      // (root/knee/ankle/tip all derive from bodyPos), but spider.group is a
      // child of root, so root's position/scale would apply a second time and
      // the legs would drift away from the soma the further the creature
      // crawls from the hub. Counter-transform the group so the leg vertices
      // land in world space exactly once: world = root.pos + s * (-root.pos/s
      // + v/s) = v. Root has no rotation (lookAt only affects the inner aim
      // group), so position/scale is all that needs cancelling. This runs
      // after both branches above so effectiveScale already includes the
      // detail-open multiplier.
      const effectiveScale = root.scale.x;
      spider.group.scale.setScalar(1 / effectiveScale);
      spider.group.position.set(
        -root.position.x / effectiveScale,
        -root.position.y / effectiveScale,
        -root.position.z / effectiveScale,
      );

      aim.lookAt(visual.x + visual.dir.x, visual.y + visual.dir.y, visual.z + visual.dir.z);
      aim.rotateX(Math.PI / 2 + pitch);
      aim.rotateZ(roll);

      // Soma updates
      somaMat.uniforms.uTime.value = time;
      somaMat.uniforms.uMotion.value = motion;
      somaMat.uniforms.uAlong.value = visual.along;
      somaMat.uniforms.uAcross.value = visual.across;
      somaMat.uniforms.uJitter.value = visual.along < 0.9 ? 1 : 0;
      somaMat.uniforms.uPulse.value = visual.flash.length > 0 ? 1 : 0;

      // Dendrite & Axon material updates
      dendriteMat.uniforms.uTime.value = time;
      dendriteMat.uniforms.uMotion.value = motion;
      axonMat.uniforms.uTime.value = time;
      axonMat.uniforms.uMotion.value = motion;

      // Synaptic bouton twinkle
      const boutonFlash = 0.7 + 0.3 * Math.sin(time * 3.5);
      boutons.forEach((b) => {
        b.scale.setScalar(boutonFlash);
      });

      // Sensory antennules idle sway
      sensoryTubes.forEach((mesh, index) => {
        const angle = (index / SENSORY_COUNT) * Math.PI * 0.8 - Math.PI * 0.4;
        const sway = Math.sin(time * 3.5 + index * 1.5) * 0.02;
        const pts = [
          new Vector3(Math.sin(angle) * 0.18, 0.18, Math.cos(angle) * 0.18),
          new Vector3(Math.sin(angle) * 0.24 + sway, 0.24, Math.cos(angle) * 0.24),
          new Vector3(Math.sin(angle) * 0.28 + sway * 1.5, 0.28, Math.cos(angle) * 0.28),
        ];
        const spline = new CatmullRomCurve3(pts);
        const frames = spline.computeFrenetFrames(SENSORY_SEGS, false);
        const pos = mesh.geometry.attributes.position as BufferAttribute;
        const p = new Vector3();
        const normal = new Vector3();
        const tentRadius = Math.max(0.003, (0.75 * worldPerPx) / Math.max(0.001, fit));
        let idx = 0;
        for (let i = 0; i <= SENSORY_SEGS; i++) {
          spline.getPointAt(i / SENSORY_SEGS, p);
          const N = frames.normals[i]!;
          const B = frames.binormals[i]!;
          for (let j = 0; j <= 4; j++) {
            const v = (j / 4) * Math.PI * 2;
            normal.x = -Math.cos(v) * N.x + Math.sin(v) * B.x;
            normal.y = -Math.cos(v) * N.y + Math.sin(v) * B.y;
            normal.z = -Math.cos(v) * N.z + Math.sin(v) * B.z;
            normal.normalize();
            pos.setXYZ(idx, p.x + tentRadius * normal.x, p.y + tentRadius * normal.y, p.z + tentRadius * normal.z);
            idx++;
          }
        }
        pos.needsUpdate = true;
      });
    },
    dispose() {
      spider.dispose();
      somaGeo.dispose();
      somaMat.dispose();
      nucleusGeo.dispose();
      nucleusMat.dispose();
      nucleolusMesh?.geometry.dispose();
      (nucleolusMesh?.material as MeshBasicMaterial)?.dispose();
      dendriteMat.dispose();
      axonMat.dispose();
      myelinMat.dispose();
      boutonGeo.dispose();
      boutonMat.dispose();
      dendriteMeshes.forEach((m) => m.geometry.dispose());
      axonCoreGeo.dispose();
      myelinMeshes.forEach((m) => m.geometry.dispose());
      sensoryTubes.forEach((m) => m.geometry.dispose());
    },
  };
}
