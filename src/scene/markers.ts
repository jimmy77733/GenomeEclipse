import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Line,
  LineDashedMaterial,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  RingGeometry,
  Scene,
} from 'three';

export interface Markers {
  setPath: (from: { x: number; y: number; z: number } | null, to: { x: number; y: number; z: number } | null) => void;
  setRoute: (points: { x: number; y: number; z: number }[] | null) => void;
  setReticle: (
    point: { x: number; y: number; z: number } | null,
    mode: 'pulse' | 'select',
    opacity: number,
    camera: PerspectiveCamera,
    viewHeight: number,
  ) => void;
  dispose: () => void;
}

export function createMarkers(scene: Scene): Markers {
  const pathGeo = new BufferGeometry();
  pathGeo.setAttribute('position', new BufferAttribute(new Float32Array(6), 3));
  const path = new Line(
    pathGeo,
    new LineDashedMaterial({
      color: new Color('#bff7ff'),
      dashSize: 0.28,
      gapSize: 0.16,
      transparent: true,
      opacity: 0.85,
    }),
  );
  path.frustumCulled = false;
  path.visible = false;
  path.computeLineDistances();
  scene.add(path);

  // Polyline for Spec C multi-segment planned route
  const MAX_ROUTE_POINTS = 512;
  const routePositions = new Float32Array(MAX_ROUTE_POINTS * 3);
  const routeGeo = new BufferGeometry();
  routeGeo.setAttribute('position', new BufferAttribute(routePositions, 3));
  const routeLine = new Line(
    routeGeo,
    new MeshBasicMaterial({
      color: new Color('#7ce8ff'),
      transparent: true,
      opacity: 0.95,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  routeLine.frustumCulled = false;
  routeLine.visible = false;
  scene.add(routeLine);

  const reticle = new Mesh(
    new RingGeometry(0.38, 0.50, 48),
    new MeshBasicMaterial({
      color: new Color('#e9fbff'),
      transparent: true,
      opacity: 0.9,
      blending: AdditiveBlending,
      depthWrite: false,
      side: 2,
    }),
  );
  reticle.visible = false;
  reticle.frustumCulled = false;
  scene.add(reticle);

  return {
    setPath(from, to) {
      if (!from || !to) {
        path.visible = false;
        return;
      }
      const attr = pathGeo.getAttribute('position') as BufferAttribute;
      attr.setXYZ(0, from.x, from.y, from.z);
      attr.setXYZ(1, to.x, to.y, to.z);
      attr.needsUpdate = true;
      path.computeLineDistances();
      path.visible = true;
    },
    setRoute(points) {
      if (!points || points.length < 2) {
        routeLine.visible = false;
        return;
      }
      const count = Math.min(points.length, MAX_ROUTE_POINTS);
      const attr = routeGeo.getAttribute('position') as BufferAttribute;
      for (let i = 0; i < count; i += 1) {
        const p = points[i]!;
        attr.setXYZ(i, p.x, p.y, p.z);
      }
      attr.needsUpdate = true;
      routeGeo.setDrawRange(0, count);
      routeLine.visible = true;
    },
    setReticle(point, mode, opacity, camera, viewHeight) {
      const material = reticle.material as MeshBasicMaterial;
      if (!point || opacity <= 0.01) {
        reticle.visible = false;
        return;
      }
      reticle.visible = true;
      reticle.position.set(point.x, point.y, point.z);
      reticle.lookAt(camera.position);
      const distance = Math.max(0.2, camera.position.distanceTo(reticle.position));
      const fov = (camera.fov * Math.PI) / 180;
      const pixels = mode === 'pulse' ? 24 : 18;
      const world = (pixels * 2 * Math.tan(fov / 2) * distance) / Math.max(1, viewHeight);
      const pulse = mode === 'pulse' ? 1 + 0.08 * Math.sin(performance.now() * 0.008) : 1;
      reticle.scale.setScalar(world * pulse);
      material.opacity = opacity;
    },
    dispose() {
      pathGeo.dispose();
      (path.material as LineDashedMaterial).dispose();
      routeGeo.dispose();
      (routeLine.material as MeshBasicMaterial).dispose();
      reticle.geometry.dispose();
      (reticle.material as MeshBasicMaterial).dispose();
      scene.remove(path, routeLine, reticle);
    },
  };
}
