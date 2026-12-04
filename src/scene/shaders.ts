export const vertexShader = /* glsl */ `
attribute vec3 aColor;
attribute vec3 aEdge;
attribute float aSize;
attribute float aLevel;
attribute float aKind;
attribute float aPhase;
attribute float aKeep;
attribute float aRadial;
attribute float aId;
attribute float aEclipse;
attribute vec3 aCenter;
attribute vec3 aScatter;

uniform float uTime;
uniform float uGather;
uniform float uPixelRatio;
uniform float uDustKeep;
uniform vec3 uFocusPos;
uniform float uCloseFactor;
uniform float uMotion;
uniform float uPushRadius;
uniform float uPushStrength;
uniform float uOverview;
uniform float uSelectedId;
uniform float uPointScale;
uniform float uBright;
uniform float uHeatmapMode;
uniform vec3 uCreature;
uniform vec3 uTrail[8];
uniform float uTrailW[8];
uniform vec4 uRipple[4];
uniform float uRippleAmp[4];
uniform vec4 uFlash[3];

varying vec3 vColor;
varying float vLevel;
varying float vKind;
varying float vPhase;
varying float vRadial;
varying float vSelected;
varying float vFlash;
varying float vEclipse;
varying float vHeatmap;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 0.0)), hash13(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0.0, 0.0, 1.0)), hash13(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 1.0)), hash13(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z
  );
}

vec3 curlNoise(vec3 p) {
  float e = 0.18;
  float x = vnoise(p + vec3(0.0, e, 0.0)) - vnoise(p - vec3(0.0, e, 0.0));
  float y = vnoise(p + vec3(0.0, 0.0, e)) - vnoise(p - vec3(0.0, 0.0, e));
  float z = vnoise(p + vec3(e, 0.0, 0.0)) - vnoise(p - vec3(e, 0.0, 0.0));
  return vec3(x, y, z);
}

vec3 getLevelColor(float lvl) {
  if (lvl < -0.5) return vec3(0.353, 0.392, 0.439); // #5A6470 unrated
  if (lvl < 0.5) return vec3(0.243, 0.878, 1.0);    // #3EE0FF Level 0 Cyan
  if (lvl < 1.5) return vec3(0.435, 0.949, 0.769);  // #6FF2C4 Level 1 Mint
  if (lvl < 2.5) return vec3(1.0, 0.847, 0.290);    // #FFD84A Level 2 Yellow
  if (lvl < 3.5) return vec3(1.0, 0.478, 0.239);    // #FF7A3D Level 3 Orange
  return vec3(1.0, 0.180, 0.604);                   // #FF2E9A Level 4 Magenta
}

void main() {
  bool isFocusCluster = length(aCenter - uFocusPos) < 4.2;
  // Exempt focus cluster from dustKeep degradation culling when zooming in close
  if (aKeep > uDustKeep && !(isFocusCluster && uCloseFactor > 0.15)) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vColor = aColor;
    vLevel = aLevel;
    vKind = aKind;
    vPhase = aPhase;
    vRadial = aRadial;
    vSelected = 0.0;
    vFlash = 0.0;
    vEclipse = 0.0;
    vHeatmap = 0.0;
    return;
  }

  float gather = smoothstep(0.0, 1.0, uGather);
  vec3 p = mix(aScatter, position, gather);
  vec3 fromCenter = p - aCenter;
  float ridge = abs(vnoise(position * 1.15 + aPhase) * 2.0 - 1.0);
  float feather = ridge * ridge;
  p += normalize(fromCenter + 0.001) * feather * aRadial * (aKind > 0.5 && aKind < 1.5 ? 2.4 : 0.15);
  p += curlNoise(position * 0.23 + vec3(0.0, uTime * 0.05, 0.0)) * uMotion * (0.35 + aRadial * 0.8);

  vec3 push = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    vec3 d = p - uTrail[i];
    float dist = length(d);
    float influence = smoothstep(uPushRadius, 0.0, dist) * uTrailW[i];
    push += d / (dist + 0.0001) * influence * uPushStrength;
  }
  p += push;

  // Ripples: capped at ~2.5 units with smoothstep, amplitude <= 0.12
  for (int i = 0; i < 4; i++) {
    float age = uTime - uRipple[i].w;
    if (age > 0.0 && age < 2.4 && uRippleAmp[i] > 0.001) {
      vec3 d = p - uRipple[i].xyz;
      float r = length(d);
      float ring = age * 3.1;
      float wave = sin((r - ring) * 6.0) * exp(-abs(r - ring) * 0.85) * exp(-age * 1.2);
      float amp = min(0.12, uRippleAmp[i]);
      float falloff = smoothstep(2.5, 0.0, r);
      p += d / (r + 0.0001) * wave * amp * falloff;
    }
  }

  // Level-dependent glitch jitter (higher level -> stronger jitter)
  if (aKind > 1.5) {
    if (aLevel > 2.5) {
      float severity = aLevel > 3.5 ? 1.0 : 0.45;
      float tick = floor(uTime * (aLevel > 3.5 ? 24.0 : 12.0));
      float h = hash13(vec3(aPhase, tick, aId + 3.0));
      p.x += (h - 0.5) * 0.45 * severity;
      p.y += (fract(h * 13.0) - 0.5) * 0.18 * severity;
    } else if (aLevel > 1.5) {
      p += 0.03 * sin(uTime * 3.0 + aPhase);
    }
  } else {
    float tear = aEclipse;
    if (tear > 0.04) {
      float tick = floor(uTime * 14.0);
      float h = hash13(vec3(aPhase, tick, aId + 3.0));
      p.x += (h - 0.5) * 0.35 * tear;
      p.y += (fract(h * 13.0) - 0.5) * 0.12 * tear;
    }
  }

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float selected = aId >= 0.0 && abs(aId - uSelectedId) < 0.5 ? 1.0 : 0.0;
  float depth = max(0.35, -mv.z);
  float focusBoost = (isFocusCluster && uCloseFactor > 0.05) ? mix(1.0, 1.25, uCloseFactor) : 1.0;
  
  // Higher level -> +8% size per level; unrated nodes capped
  float levelSizeBoost = 1.0;
  if (aKind > 1.5) {
    levelSizeBoost = aLevel >= 0.0 ? (1.0 + aLevel * 0.08) : 0.72;
  }
  float size = aSize * levelSizeBoost * (selected > 0.5 ? 1.45 : 1.0) * uPointScale * focusBoost;
  float maxPointSize = (aKind > 1.5 && aLevel < -0.5) ? 10.0 : 18.0;
  gl_PointSize = clamp(size * uPixelRatio * (10.0 / depth), 1.1, maxPointSize);

  float flash = 0.0;
  for (int i = 0; i < 3; i++) {
    flash = max(flash, smoothstep(0.7, 0.0, distance(p, uFlash[i].xyz)) * uFlash[i].w);
  }
  float radial = clamp(aRadial, 0.0, 1.0);
  vec3 coreCol = mix(vec3(1.0), aColor, 0.34);
  vec3 graded = radial < 0.42
    ? mix(coreCol, aColor * 1.25, radial / 0.42)
    : mix(aColor * 1.25, aEdge, (radial - 0.42) / 0.58);

  // If leaf node, apply level color ramp
  if (aKind > 1.5) {
    graded = getLevelColor(aLevel);
  }

  vColor = graded * uBright * (isFocusCluster && uCloseFactor > 0.05 ? mix(1.0, 1.28, uCloseFactor) : 1.0);
  vLevel = aLevel;
  vKind = aKind;
  vPhase = aPhase;
  vRadial = aRadial;
  vSelected = selected;
  vFlash = flash;
  vEclipse = aEclipse;
  vHeatmap = uHeatmapMode;
}
`;

export const fragmentShader = /* glsl */ `
precision highp float;

varying vec3 vColor;
varying float vLevel;
varying float vKind;
varying float vPhase;
varying float vRadial;
varying float vSelected;
varying float vFlash;
varying float vEclipse;
varying float vHeatmap;

uniform float uTime;
uniform float uOverview;
uniform float uSelectedId;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);
  if (dist > 0.5) discard;

  // Unrated node (null, vLevel < -0.5) drawn as hollow grey circle
  if (vKind > 1.5 && vLevel < -0.5) {
    if (dist > 0.48 || dist < 0.28) discard;
    vec3 unratedCol = vec3(0.353, 0.392, 0.439); // #5A6470
    gl_FragColor = vec4(unratedCol * 0.85, 0.75);
    return;
  }

  float soft = vKind < 1.5 ? 0.02 : 0.12;
  float alpha = smoothstep(0.5, soft, dist);
  vec3 col = vColor;

  if (vKind < 0.5) {
    alpha *= 0.28;
    col *= 0.55;
  } else if (vKind < 1.5) {
    alpha *= 0.55 + 0.4 * (1.0 - vRadial);
    alpha *= smoothstep(0.5, 0.05, dist);
  }

  // Heatmap mode: Erosion View
  if (vHeatmap > 0.5) {
    if (vKind < 1.5) {
      if (vEclipse > 0.05) {
        // High erosion areas glow with magenta/orange
        col = mix(col, vec3(1.0, 0.25, 0.65), min(1.0, vEclipse * 1.5));
        alpha = min(1.0, alpha * 1.4);
      } else {
        // Unrated / low eclipse areas become subtle dark grey dust
        col = mix(col, vec3(0.18, 0.20, 0.24), 0.75);
        alpha *= 0.45;
      }
    }
  }

  // Glitch rendering for level 3 & 4
  float tear = max(vLevel > 2.5 ? (vLevel > 3.5 ? 1.0 : 0.55) : 0.0, vEclipse);
  if (tear > 0.03) {
    float scan = step(0.55, fract(uv.y * (7.0 + tear * 16.0) + uTime * (1.2 + tear * 2.4)));
    float flick = step(0.72, fract(sin(uTime * 18.0 + vPhase) * 43758.5));
    col.r = min(1.7, col.r + 0.9 * tear);
    col.g *= 1.0 - 0.62 * tear;
    col.b = min(1.6, col.b + 0.55 * tear + scan * 0.45);
    col = mix(col, vec3(1.2, 0.08, 0.65), flick * tear);
    alpha *= mix(1.0, 0.35 + scan * 0.65, tear);
  }

  if (uSelectedId >= 0.0 && vKind > 1.5 && vSelected < 0.5) {
    col *= 0.32;
    alpha *= 0.55;
  }
  if (vSelected > 0.5) {
    float pulse = 0.28 + 0.07 * sin(uTime * 5.0);
    float ring = smoothstep(0.03, 0.0, abs(dist - pulse));
    float core = smoothstep(0.16, 0.0, dist);
    col = mix(col, vec3(0.85), 0.35) + vec3(0.55) * ring + vec3(0.35) * core;
    alpha = max(alpha, ring * 0.8);
  }

  col += vec3(0.85, 1.0, 1.0) * vFlash;
  // Tone mapping to prevent overexposure burnout when particles stack
  col = col / (col + vec3(1.0));
  col *= (1.05 + uOverview * 0.85) * alpha;
  gl_FragColor = vec4(col, alpha);
}
`;

export const bodyVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
uniform float uTime;
uniform float uMotion;
uniform float uAlong;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec3 pos = position;
  float breathe = 1.0 + uMotion * 0.045 * sin(uTime * 2.1 + pos.y * 3.0);
  pos *= breathe;
  pos.y *= uAlong;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

export const bodyFragmentShader = /* glsl */ `
precision highp float;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  float rim = pow(1.0 - max(0.0, dot(n, v)), 2.6);
  vec3 base = vec3(0.08, 0.22, 0.28);
  vec3 glow = vec3(0.3, 0.95, 1.0) * rim;
  gl_FragColor = vec4(base + glow, 0.95);
}
`;

export const tentacleVertexShader = /* glsl */ `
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
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

export const tentacleFragmentShader = /* glsl */ `
precision highp float;
varying vec3 vNormal;
varying vec3 vView;
varying float vAlong;
uniform float uTime;
uniform float uMotion;
void main() {
  vec3 n = normalize(vNormal);
  float fres = pow(1.0 - max(0.0, dot(n, normalize(vView))), 1.6);
  float band = smoothstep(0.18, 0.0, abs(fract(vAlong * 2.4 - uTime * 0.55 * max(uMotion, 0.15)) - 0.35));
  vec3 col = vec3(0.15, 0.55, 0.7) * fres + vec3(0.75, 1.0, 1.0) * band * 0.9;
  gl_FragColor = vec4(col, 0.35 + fres * 0.4 + band * 0.45);
}
`;

export const gradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 1 },
    uAberration: { value: 0.0032 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uAberration;
    varying vec2 vUv;
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    void main() {
      vec2 dir = vUv - 0.5;
      float dist = length(dir);
      vec2 off = normalize(dir + 0.0001) * pow(dist, 1.4) * uAberration;
      float r = texture2D(tDiffuse, vUv + off).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - off).b;
      float a = texture2D(tDiffuse, vUv).a;
      vec3 col = vec3(r, g, b);
      // Vignette 0.35 at outer edges
      float vig = smoothstep(0.72, 0.22, dist * 1.25);
      col *= mix(0.35, 1.0, vig);
      float grain = (hash(vUv * vec2(1920.0, 1080.0) + uTime * 13.0) - 0.5) * 0.08 * uGrain;
      col += grain;
      gl_FragColor = vec4(col, a);
    }
  `,
};
