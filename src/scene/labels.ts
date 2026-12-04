import { Vector3, type PerspectiveCamera } from 'three';
import type { LeafView, Localized } from '../data/types';
import { localized } from '../i18n';
import type { PlacedCluster, PlacedMid, PlacedNode } from './layout';

export interface LabelHit {
  kind: 'industry' | 'mid' | 'leaf';
  id: string;
}

const project = new Vector3();

function overlaps(a: DOMRect, b: DOMRect): boolean {
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

export function mountLabels(
  root: HTMLElement,
  options: {
    clusters: PlacedCluster[];
    mids: PlacedMid[];
    nodes: PlacedNode[];
    leaves: LeafView[];
    onPick: (hit: LabelHit) => void;
    onWheel?: (event: WheelEvent) => void;
  },
) {
  root.className = 'labels';
  const byLeaf = new Map(options.leaves.map((leaf) => [leaf.id, leaf]));
  const pool: HTMLButtonElement[] = [];
  let pressTimer = 0;

  const buttonOf = (event: Event) => {
    const target = event.target;
    return target instanceof HTMLButtonElement ? target : null;
  };

  let downTarget: HTMLButtonElement | null = null;
  let downX = 0;
  let downY = 0;

  root.addEventListener('click', (event) => {
    const target = buttonOf(event);
    if (!target || target.hidden) return;
    const kind = target.dataset.kind;
    const id = target.dataset.id;
    if ((kind === 'industry' || kind === 'mid' || kind === 'leaf') && id) {
      event.stopPropagation();
      options.onPick({ kind, id });
    }
  });

  root.addEventListener('pointerdown', (event) => {
    const target = buttonOf(event);
    if (!target) return;
    downTarget = target;
    downX = event.clientX;
    downY = event.clientY;
    window.clearTimeout(pressTimer);
    pressTimer = window.setTimeout(() => target.classList.add('show-full'), 420);
  });

  const clearFull = () => {
    window.clearTimeout(pressTimer);
    root.querySelectorAll('.show-full').forEach((node) => node.classList.remove('show-full'));
  };
  root.addEventListener('pointerup', (event) => {
    clearFull();
    const target = buttonOf(event);
    if (target && target === downTarget) {
      const dist = Math.hypot(event.clientX - downX, event.clientY - downY);
      if (dist < 8) {
        const kind = target.dataset.kind;
        const id = target.dataset.id;
        if ((kind === 'industry' || kind === 'mid' || kind === 'leaf') && id) {
          event.stopPropagation();
          options.onPick({ kind, id });
        }
      }
    }
    downTarget = null;
  });
  root.addEventListener('pointercancel', () => {
    clearFull();
    downTarget = null;
  });

  root.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      options.onWheel?.(event);
    },
    { passive: false },
  );

  return {
    update(input: {
      camera: PerspectiveCamera;
      width: number;
      height: number;
      radius: number;
      focusIndustryId: string;
      focusMidId: string | null;
      language: string;
      mobile: boolean;
    }) {
      const r = input.radius;
      // Continuous transitions:
      // r: 18 -> 12: mid fades in (t_ind 0 -> 1)
      // r: 11 -> 7: mid fully active
      // r: 7 -> 4.5: leaf fades in (t_leaf 0 -> 1)
      const t_ind = smoothstep(18, 12, r);
      const t_leaf = smoothstep(7, 4.5, r);

      interface Candidate {
        kind: LabelHit['kind'];
        id: string;
        name: Localized;
        shortName?: Localized;
        x: number;
        y: number;
        z: number;
        opacity: number;
        priority: number;
      }

      const items: Candidate[] = [];

      // 1. Clusters (Industries)
      const clusterOpacity = Math.max(0.15, 1 - t_ind * 0.55);
      for (const cluster of options.clusters) {
        const isFocus = cluster.id === input.focusIndustryId;
        const op = isFocus ? Math.min(1, clusterOpacity * 1.25) : clusterOpacity;
        items.push({
          kind: 'industry',
          id: cluster.id,
          name: cluster.name,
          shortName: cluster.shortName,
          x: cluster.x,
          y: cluster.y,
          z: cluster.z,
          opacity: op,
          priority: 100 + cluster.leafCount + (isFocus ? 50 : 0),
        });
      }

      // 2. Mids (from focus cluster or nearby)
      if (t_ind > 0.05 && input.focusIndustryId) {
        const midOpacity = t_ind * Math.max(0.2, 1 - t_leaf * 0.45);
        const mids = options.mids.filter((mid) => mid.industryId === input.focusIndustryId);
        for (const mid of mids) {
          const isFocus = mid.id === input.focusMidId;
          const op = isFocus ? Math.min(1, midOpacity * 1.3) : midOpacity;
          items.push({
            kind: 'mid',
            id: mid.id,
            name: mid.name,
            shortName: mid.shortName,
            x: mid.x,
            y: mid.y,
            z: mid.z,
            opacity: op,
            priority: 250 + (isFocus ? 60 : 0),
          });
        }
      }

      // 3. Leaves (from focus mid or focus cluster when zoomed in)
      if (t_leaf > 0.05) {
        const leaves = input.focusMidId
          ? options.nodes.filter((node) => node.midId === input.focusMidId)
          : options.nodes.filter((node) => node.industryId === input.focusIndustryId);
        for (const node of leaves) {
          const leaf = byLeaf.get(node.id);
          if (!leaf) continue;
          const level = leaf.level ?? 0;
          items.push({
            kind: 'leaf',
            id: node.id,
            name: leaf.name,
            x: node.x,
            y: node.y,
            z: node.z,
            opacity: t_leaf,
            priority: 400 + level * 30,
          });
        }
      }

      // Sort by priority descending: higher priority placed first and preserved upon overlap
      items.sort((a, b) => b.priority - a.priority);

      const placed: DOMRect[] = [];
      const visible: { item: Candidate; x: number; y: number; text: string }[] = [];

      for (const item of items) {
        if (item.opacity < 0.04) continue;
        project.set(item.x, item.y, item.z).project(input.camera);
        if (project.z > 1) continue;
        const x = (project.x * 0.5 + 0.5) * input.width;
        const y = (-project.y * 0.5 + 0.5) * input.height;
        const fullName = localized(item.name);
        const short = item.shortName ? localized(item.shortName) : null;
        const displayText = input.mobile && short ? short : fullName;
        const width = input.mobile
          ? Math.min(130, 16 + displayText.length * 6.5)
          : Math.min(176, 18 + displayText.length * 7.2);
        const height = input.mobile ? 20 : 22;

        let px = x;
        let py = y;
        const isCluster = item.kind === 'industry';
        const w_TL = input.mobile ? 280 : 400;
        const h_TL = input.mobile ? 112 : 118;
        const w_TR = input.mobile ? 120 : 340;
        const h_TR = input.mobile ? 60 : 70;
        const h_B = input.height - (input.mobile ? 76 : 78);

        // Push outward if intersecting UI chrome (top bar & breadcrumb trail)
        if (px - width / 2 < w_TL && py - height / 2 < h_TL) {
          py = h_TL + height / 2 + 8;
        }
        if (px + width / 2 > input.width - w_TR && py - height / 2 < h_TR) {
          py = h_TR + height / 2 + 8;
        }

        // Avoid HUD and legend areas at screen bottom
        const inBottomHud = input.mobile
          ? py + height / 2 > h_B
          : (py + height / 2 > h_B && (px - width / 2 < 160 || (px + width / 2 > input.width / 2 - 240 && px - width / 2 < input.width / 2 + 240)));
        if (inBottomHud) {
          py = h_B - height / 2 - 8;
        }

        // Clamp inside screen bounds
        px = Math.max(width / 2 + 8, Math.min(input.width - width / 2 - 8, px));
        py = Math.max(height / 2 + 8, Math.min(input.height - height / 2 - 8, py));

        const rect = new DOMRect(px - width / 2, py - height / 2, width, height);
        const stillInTL = rect.left < w_TL && rect.top < h_TL;
        const stillInTR = rect.right > input.width - w_TR && rect.top < h_TR;
        const stillInB = input.mobile
          ? rect.bottom > h_B
          : (rect.bottom > h_B && (rect.left < 160 || (rect.right > input.width / 2 - 240 && rect.left < input.width / 2 + 240)));

        // If cannot be pushed clear, hide non-cluster labels; 18 industry labels are ALWAYS kept!
        if (!isCluster && (stillInTL || stillInTR || stillInB)) continue;

        if (placed.some((other) => overlaps(rect, other))) {
          if (!isCluster) continue;
          py += height + 4;
        }

        placed.push(new DOMRect(px - width / 2, py - height / 2, width, height));
        visible.push({ item, x: px, y: py, text: displayText });
      }

      while (pool.length < visible.length) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'cloud-label';
        root.append(button);
        pool.push(button);
      }

      visible.forEach((entry, index) => {
        const button = pool[index];
        if (!button) return;
        const fullName = localized(entry.item.name);
        button.hidden = false;
        button.dataset.kind = entry.item.kind;
        button.dataset.id = entry.item.id;
        button.style.left = `${entry.x.toFixed(1)}px`;
        button.style.top = `${entry.y.toFixed(1)}px`;
        button.style.opacity = entry.item.opacity.toFixed(2);
        button.style.pointerEvents = entry.item.opacity > 0.2 ? 'auto' : 'none';
        if (input.mobile) button.classList.add('mobile-label');
        else button.classList.remove('mobile-label');

        if (button.dataset.lang !== input.language || button.dataset.full !== fullName || button.textContent !== entry.text) {
          button.dataset.lang = input.language;
          button.dataset.full = fullName;
          button.textContent = entry.text;
          button.title = fullName;
        }
      });

      for (let index = visible.length; index < pool.length; index += 1) {
        const button = pool[index];
        if (button) {
          button.style.opacity = '0';
          button.style.pointerEvents = 'none';
          button.hidden = true;
        }
      }
    },
  };
}
