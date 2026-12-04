/// <reference types="vite/client" />

interface GeDebug {
  fps: number;
  dustKeep: number;
  bloom: boolean;
  mobile: boolean;
  leaves: number;
  degraded: string;
  gather: number;
  particles: number;
  degrade: number;
  depth: boolean;
}

interface Window {
  __ge?: GeDebug;
}
