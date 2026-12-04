import { PerspectiveCamera, Vector3 } from 'three';

// phi = 1.134 corresponds to elevation 25 deg (pitch down 25 deg from horizontal)
const HOME = { x: 0, y: 0.0, z: 0, radius: 24, theta: 0.35, phi: 1.134 };

export interface CameraRig {
  target: Vector3;
  radius: number;
  theta: number;
  phi: number;
  readonly isFlying: boolean;
  cancelFly: () => void;
  flyTo: (x: number, y: number, z: number, radius: number) => void;
  flyRadius: (radius: number) => void;
  orbit: (dTheta: number, dPhi: number) => void;
  pan: (dx: number, dy: number, camera: PerspectiveCamera) => void;
  zoomBy: (delta: number) => void;
  zoomToPoint: (point: Vector3, delta: number) => void;
  setHomeRadius: (radius: number) => void;
  kickOrbit: (dTheta: number, dPhi: number) => void;
  kickZoom: (delta: number) => void;
  reset: () => void;
  step: (dt: number, autoRotate?: boolean) => void;
  apply: (camera: PerspectiveCamera) => void;
}

export function createCameraRig(): CameraRig {
  const target = new Vector3(HOME.x, HOME.y, HOME.z);
  const goal = new Vector3(HOME.x, HOME.y, HOME.z);
  const offset = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  let radius = HOME.radius;
  let goalRadius = HOME.radius;
  let homeRadius = HOME.radius;
  let theta = HOME.theta;
  let phi = HOME.phi;
  let vTheta = 0;
  let vPhi = 0;
  let vRadius = 0;
  let flying = false;
  let flyTargetOnly = false;

  const clamp = () => {
    phi = Math.min(Math.PI - 0.08, Math.max(0.08, phi));
    radius = Math.min(96, Math.max(3.2, radius));
    target.x = Math.min(16, Math.max(-16, target.x));
    target.y = Math.min(16, Math.max(-16, target.y));
    target.z = Math.min(16, Math.max(-16, target.z));
  };

  return {
    target,
    get radius() {
      return radius;
    },
    set radius(value: number) {
      radius = value;
    },
    get theta() {
      return theta;
    },
    set theta(value: number) {
      theta = value;
    },
    get phi() {
      return phi;
    },
    set phi(value: number) {
      phi = value;
    },
    get isFlying() {
      return flying;
    },
    cancelFly() {
      flying = false;
    },
    flyTo(x, y, z, nextRadius) {
      goal.set(x, y, z);
      goalRadius = nextRadius;
      flying = true;
      flyTargetOnly = false;
      vTheta = 0;
      vPhi = 0;
      vRadius = 0;
    },
    flyRadius(nextRadius) {
      goalRadius = nextRadius;
      flying = true;
      flyTargetOnly = true;
    },
    orbit(dTheta, dPhi) {
      flying = false;
      theta += dTheta;
      phi += dPhi;
      clamp();
    },
    pan(dx, dy, camera) {
      flying = false;
      right.setFromMatrixColumn(camera.matrix, 0);
      up.setFromMatrixColumn(camera.matrix, 1);
      const scale = radius * 0.00115;
      target.addScaledVector(right, -dx * scale);
      target.addScaledVector(up, dy * scale);
      clamp();
    },
    zoomBy(delta) {
      flying = false;
      radius *= delta;
      clamp();
    },
    zoomToPoint(point, delta) {
      flying = false;
      radius *= delta;
      const shift = (1 - delta) * 0.9;
      target.x += (point.x - target.x) * shift;
      target.y += (point.y - target.y) * shift;
      target.z += (point.z - target.z) * shift;
      clamp();
    },
    setHomeRadius(val) {
      homeRadius = val;
    },
    kickOrbit(dTheta, dPhi) {
      vTheta += dTheta;
      vPhi += dPhi;
    },
    kickZoom(delta) {
      vRadius += delta;
    },
    reset() {
      this.flyTo(HOME.x, HOME.y, HOME.z, homeRadius);
      theta = HOME.theta;
      phi = HOME.phi;
    },
    step(dt, autoRotate = false) {
      const damp = Math.exp(-dt * 4.2);
      theta += vTheta;
      phi += vPhi;
      radius += vRadius;
      vTheta *= damp;
      vPhi *= damp;
      vRadius *= Math.exp(-dt * 5);
      if (Math.abs(vTheta) < 0.00002) vTheta = 0;
      if (Math.abs(vPhi) < 0.00002) vPhi = 0;
      if (Math.abs(vRadius) < 0.0004) vRadius = 0;

      // Slow auto-rotation in overview (0.02 rad/s)
      if (autoRotate && !flying && Math.abs(vTheta) < 0.0001) {
        theta += 0.02 * dt;
      }

      if (flying) {
        const blend = 1 - Math.exp(-dt * 3.4);
        if (!flyTargetOnly) {
          target.lerp(goal, blend);
        }
        radius += (goalRadius - radius) * blend;
        const reachedTarget = flyTargetOnly || target.distanceToSquared(goal) < 0.01;
        if (reachedTarget && Math.abs(radius - goalRadius) < 0.08) {
          flying = false;
        }
      }
      clamp();
    },
    apply(camera) {
      offset.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta),
      );
      camera.position.copy(target).add(offset);
      camera.lookAt(target);
      camera.updateMatrixWorld();
    },
  };
}
