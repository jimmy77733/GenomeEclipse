export interface Quality {
  mobile: boolean;
  reducedMotion: boolean;
  pixelRatio: number;
  particleCap: number;
  dustKeep: number;
  bloomScale: number;
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
  tentacles: number;
  depthOfField: boolean;
}

export const PARTICLE_CAP = { mobile: 15_000, desktop: 60_000 };

export function detectQuality(width = window.innerWidth): Quality {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const mobile = coarse || width < 800;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (mobile) {
    return {
      mobile: true,
      reducedMotion,
      pixelRatio: 1,
      particleCap: PARTICLE_CAP.mobile,
      dustKeep: 1,
      bloomScale: 0.25,
      bloomStrength: 0.36,
      bloomRadius: 0.16,
      bloomThreshold: 1.05,
      tentacles: 3,
      depthOfField: false,
    };
  }
  return {
    mobile: false,
    reducedMotion,
    pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
    particleCap: PARTICLE_CAP.desktop,
    dustKeep: 1,
    bloomScale: 0.5,
    bloomStrength: 0.45,
    bloomRadius: 0.18,
    bloomThreshold: 0.98,
    tentacles: 5,
    depthOfField: !reducedMotion,
  };
}
