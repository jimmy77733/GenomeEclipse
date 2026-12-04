import { Plane, Raycaster, Vector2, Vector3, type PerspectiveCamera } from 'three';
import { crawlParams } from '../creature/params';
import type { CameraRig } from '../scene/cameraRig';

export function mountControls(options: {
  canvas: HTMLCanvasElement;
  camera: PerspectiveCamera;
  rig: CameraRig;
  neuronAt: () => Vector3;
  onNeuronDrag: (point: Vector3) => void;
  onNeuronDragEnd: () => void;
  onClick: (x: number, y: number) => void;
  clusters?: { x: number; y: number; z: number }[];
  isBlocked?: () => boolean;
  onUserGesture?: () => void;
}) {
  const pointers = new Map<number, { x: number; y: number }>();
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const plane = new Plane();
  const hit = new Vector3();
  const normal = new Vector3();
  let mode: 'none' | 'orbit' | 'pan' | 'neuron' | 'pinch' = 'none';
  let pressTimer = 0;
  let moved = false;
  let lastX = 0;
  let lastY = 0;
  let pinchDist = 0;
  let pinchX = 0;
  let pinchY = 0;
  const scratch = new Vector3();
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  const nearNeuron = (x: number, y: number) => {
    scratch.copy(options.neuronAt()).project(options.camera);
    const neuron = scratch;
    const sx = (neuron.x * 0.5 + 0.5) * options.canvas.clientWidth;
    const sy = (-neuron.y * 0.5 + 0.5) * options.canvas.clientHeight;
    return Math.hypot(sx - x, sy - y) < (coarse ? 48 : 30);
  };

  const dragNeuron = (x: number, y: number) => {
    ndc.set((x / options.canvas.clientWidth) * 2 - 1, -(y / options.canvas.clientHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, options.camera);
    options.camera.getWorldDirection(normal);
    plane.setFromNormalAndCoplanarPoint(normal, options.neuronAt());
    if (raycaster.ray.intersectPlane(plane, hit)) options.onNeuronDrag(hit);
  };

  const zoomAtScreen = (clientX: number, clientY: number, factor: number) => {
    const rect = options.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ndc.set((x / Math.max(1, options.canvas.clientWidth)) * 2 - 1, -(y / Math.max(1, options.canvas.clientHeight)) * 2 + 1);
    raycaster.setFromCamera(ndc, options.camera);

    // 1. Raycast cursor ray against cluster spheres
    let hitCluster: { x: number; y: number; z: number } | null = null;
    if (options.clusters && options.clusters.length > 0) {
      const ray = raycaster.ray;
      let minPerpDist = 3.2;
      for (const cluster of options.clusters) {
        scratch.set(cluster.x - ray.origin.x, cluster.y - ray.origin.y, cluster.z - ray.origin.z);
        const along = scratch.dot(ray.direction);
        if (along > 0) {
          const perp = Math.hypot(
            scratch.x - ray.direction.x * along,
            scratch.y - ray.direction.y * along,
            scratch.z - ray.direction.z * along,
          );
          if (perp < minPerpDist) {
            minPerpDist = perp;
            hitCluster = cluster;
          }
        }
      }
    }

    if (hitCluster) {
      hit.set(hitCluster.x, hitCluster.y, hitCluster.z);
      options.rig.zoomToPoint(hit, factor);
    } else {
      options.camera.getWorldDirection(normal);
      normal.negate();
      plane.setFromNormalAndCoplanarPoint(normal, options.rig.target);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        options.rig.zoomToPoint(hit, factor);
      } else {
        options.rig.zoomBy(factor);
      }
    }
  };

  let downTime = 0;

  const onDown = (event: PointerEvent) => {
    if (options.isBlocked?.()) return;
    if (event.button > 1 && !coarse) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    options.rig.cancelFly();
    moved = false;
    downTime = performance.now();
    lastX = event.clientX;
    lastY = event.clientY;
    window.clearTimeout(pressTimer);
    if (pointers.size >= 2) {
      mode = 'pinch';
      const [a, b] = [...pointers.values()];
      if (a && b) {
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        pinchX = (a.x + b.x) / 2;
        pinchY = (a.y + b.y) / 2;
      }
      return;
    }
    const rect = options.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const pan = event.button === 2 || event.shiftKey;
    if (pan) {
      mode = 'pan';
      return;
    }
    if (nearNeuron(x, y)) {
      mode = 'none';
      pressTimer = window.setTimeout(() => {
        mode = 'neuron';
        moved = true;
      }, crawlParams.longPressMs);
      return;
    }
    mode = 'orbit';
  };

  const onMove = (event: PointerEvent) => {
    const prev = pointers.get(event.pointerId);
    if (!prev) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const isTouch = coarse || event.pointerType === 'touch';
    const dragThreshold = isTouch ? 14 : 10;
    if (Math.hypot(event.clientX - lastX, event.clientY - lastY) > dragThreshold && mode !== 'neuron') {
      moved = true;
      if (mode === 'none') {
        window.clearTimeout(pressTimer);
        mode = 'orbit';
      }
    }
    if (mode === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      if (!a || !b) return;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      if (pinchDist > 0) {
        const factor = pinchDist / Math.max(1, dist);
        zoomAtScreen(midX, midY, factor);
      }
      options.onUserGesture?.();
      options.rig.pan(midX - pinchX, midY - pinchY, options.camera);
      pinchDist = dist;
      pinchX = midX;
      pinchY = midY;
      return;
    }
    const dx = event.clientX - prev.x;
    const dy = event.clientY - prev.y;
    if (mode === 'orbit') {
      options.onUserGesture?.();
      options.rig.orbit(dx * 0.005, dy * 0.004);
      options.rig.kickOrbit(dx * 0.0004, dy * 0.0003);
    } else if (mode === 'pan') {
      options.onUserGesture?.();
      options.rig.pan(dx, dy, options.camera);
    } else if (mode === 'neuron') {
      const rect = options.canvas.getBoundingClientRect();
      dragNeuron(event.clientX - rect.left, event.clientY - rect.top);
    }
  };

  const onUp = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    window.clearTimeout(pressTimer);
    const duration = performance.now() - downTime;
    const isClick = (!moved || duration < 250) && pointers.size === 0 && event.button === 0;

    if (options.isBlocked?.()) return;
    if (mode === 'neuron') {
      options.onNeuronDragEnd();
      mode = 'none';
    } else if (isClick) {
      const rect = options.canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      options.onClick(x, y);
    }
    if (pointers.size === 0) mode = 'none';
    else if (pointers.size < 2 && mode !== 'none') mode = 'orbit';
  };

  const onCancelOrBlur = () => {
    pointers.clear();
    window.clearTimeout(pressTimer);
    if (mode === 'neuron') {
      options.onNeuronDragEnd();
    }
    mode = 'none';
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    if (options.isBlocked?.()) return;
    options.onUserGesture?.();
    const factor = Math.exp(event.deltaY * 0.0006);
    zoomAtScreen(event.clientX, event.clientY, factor);
  };

  const blockMenu = (event: Event) => event.preventDefault();
  options.canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancelOrBlur);
  window.addEventListener('blur', onCancelOrBlur);
  options.canvas.addEventListener('wheel', onWheel, { passive: false });
  options.canvas.addEventListener('contextmenu', blockMenu);

  return {
    handleWheel: onWheel,
    dispose() {
      window.clearTimeout(pressTimer);
      options.canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancelOrBlur);
      window.removeEventListener('blur', onCancelOrBlur);
      options.canvas.removeEventListener('wheel', onWheel);
      options.canvas.removeEventListener('contextmenu', blockMenu);
    },
  };
}
