/**
 * Critically damped spring solver for UI transitions and tilt effects.
 * Inspired by unlumen UI spring kinematics; vanilla TS zero-dependency.
 */
export interface SpringConfig {
  stiffness?: number; // default ~320
  damping?: number;   // default ~28
  mass?: number;      // default ~1
  precision?: number; // default ~0.001
}

export interface SpringState {
  val: number;
  vel: number;
}

export function createSpring(
  initial = 0,
  config: SpringConfig = {},
): {
  setTarget: (target: number) => void;
  update: (dt: number) => number;
  get: () => number;
  isSettled: () => boolean;
} {
  const k = config.stiffness ?? 320;
  const d = config.damping ?? 28;
  const m = config.mass ?? 1;
  const eps = config.precision ?? 0.001;

  let current = initial;
  let target = initial;
  let vel = 0;

  return {
    setTarget(t: number) {
      target = t;
    },
    update(dt: number) {
      const step = Math.min(0.064, dt);
      const force = -k * (current - target) - d * vel;
      const acc = force / m;
      vel += acc * step;
      current += vel * step;
      if (Math.abs(current - target) < eps && Math.abs(vel) < eps) {
        current = target;
        vel = 0;
      }
      return current;
    },
    get() {
      return current;
    },
    isSettled() {
      return current === target && Math.abs(vel) < eps;
    },
  };
}

/**
 * 3D Tilt Hover Effect for desktop cards.
 * Tracks mouse position and smoothly tilts card up to maxAngle with radial spotlight.
 */
export function applyTiltCard(element: HTMLElement, maxAngle = 6.0) {
  if (window.matchMedia('(max-width: 800px)').matches) return () => {};

  const springX = createSpring(0, { stiffness: 280, damping: 24 });
  const springY = createSpring(0, { stiffness: 280, damping: 24 });
  let animId = 0;

  const onMouseMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to +0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    // Set CSS spotlight variables
    element.style.setProperty('--mx', `${((nx + 0.5) * 100).toFixed(1)}%`);
    element.style.setProperty('--my', `${((ny + 0.5) * 100).toFixed(1)}%`);

    springY.setTarget(nx * maxAngle);
    springX.setTarget(-ny * maxAngle);
  };

  const onMouseLeave = () => {
    springX.setTarget(0);
    springY.setTarget(0);
  };

  let lastTime = performance.now();
  const loop = () => {
    const now = performance.now();
    const dt = Math.max(0.001, (now - lastTime) / 1000);
    lastTime = now;

    const rx = springX.update(dt);
    const ry = springY.update(dt);

    if (!springX.isSettled() || !springY.isSettled() || rx !== 0 || ry !== 0) {
      element.style.transform = `perspective(600px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    } else {
      element.style.transform = '';
    }

    animId = requestAnimationFrame(loop);
  };

  element.addEventListener('mousemove', onMouseMove, { passive: true });
  element.addEventListener('mouseleave', onMouseLeave, { passive: true });
  animId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(animId);
    element.removeEventListener('mousemove', onMouseMove);
    element.removeEventListener('mouseleave', onMouseLeave);
    element.style.transform = '';
  };
}
