export const crawlParams = {
  // Legacy / shared parameters
  anticipate: 0.2,
  reach: 0.4,
  pull: 0.4,
  arrive: 0.35,
  maxDuration: 2.8,
  repeatDistance: 6,
  tentacleSegments: 12,
  pushRadius: 2.1,
  pushStrength: 0.5,
  rippleAmp: 0.08,
  arriveRippleAmp: 0.12,
  trailSeconds: 1.35,
  longPressMs: 420,

  // Spec C Network Crawling parameters
  gripReach: 0.6,
  peristalsisPeriod: 0.45,
  squeeze: 0.85,
  stretch: 1.25,
  junctionPause: 0.10,
  junctionSlow: 0.3,
  minSpeed: 1.5,
  maxSpeed: 4.0,
  axonLag: 0.3,
  pathGlow: 1.0,
  planDuration: 0.12,
  gripDuration: 0.18,
  arriveDuration: 0.28,
};

export type CrawlParams = typeof crawlParams;

