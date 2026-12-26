/**
 * Language markers: DOM buttons projected from true geographic coordinates.
 * Nearby visible points merge into screen-space clusters whose centres are kept far enough
 * apart for their rendered badges. The active language stays highlighted, including when it
 * belongs to a cluster.
 */
import * as THREE from 'three';
import { latLngToXYZ, clusterPoints } from '../utils/geometry.js';

export const MARKER_ALTITUDE = 0.012;
export const CLUSTER_PX = 36; // 26px badge + 6px outer ring + 4px clearance
const TOUCH_CLUSTER_PX = 44; // 34px touch badge + 6px outer ring + 4px clearance

export function createMarkers({ container, languages, radius, onPick, onCluster }) {
  const entries = new Map();
  const clusterPool = [];
  const world = new THREE.Vector3();
  const unit = new THREE.Vector3();
  const camDir = new THREE.Vector3();
  const coarsePointer = window.matchMedia?.('(pointer: coarse)');

  for (const l of languages) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'mk';
    el.dataset.tip = `${l.name}  ${l.year}`;
    el.setAttribute('aria-label', `${l.name}, ${l.year}, ${l.origin}`);
    el.addEventListener('click', () => onPick?.(l.id));
    container.append(el);

    entries.set(l.id, {
      l,
      el,
      on: true,
      rel: false,
      x: 0,
      y: 0,
      position: new THREE.Vector3(
        ...latLngToXYZ(l.lat, l.lng, radius + MARKER_ALTITUDE)
      ),
    });
  }

  const place = (el, x, y) => {
    el.style.transform = `translate(${x}px,${y}px)`;
    el.style.visibility = 'visible';
  };

  function clusterElement(i) {
    if (!clusterPool[i]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mk cl';
      b.setAttribute('aria-haspopup', 'dialog');
      b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<span></span>';
      b.addEventListener('click', () => {
        onCluster?.({ ...b._cluster, trigger: b });
      });
      container.append(b);
      clusterPool.push(b);
    }

    return clusterPool[i];
  }

  /** Project visible markers, hide the far side, merge near neighbours, and place the results. */
  function layout({ camera, root, width, height, distance, selectedId }) {
    const limit = radius / distance + 0.02;
    const threshold = coarsePointer?.matches
      ? TOUCH_CLUSTER_PX
      : CLUSTER_PX;

    camDir.copy(camera.position).normalize();

    const projected = [];

    entries.forEach(m => {
      m.el.style.visibility = 'hidden';

      if (!m.on) return;

      world.copy(m.position).applyMatrix4(root.matrixWorld);
      unit.copy(world).normalize();

      if (unit.dot(camDir) <= limit) return;

      world.project(camera);

      m.x = ((world.x + 1) / 2) * width;
      m.y = ((1 - world.y) / 2) * height;

      m.el.classList.toggle('tip-left', m.x > width * 0.68);

      projected.push(m);
    });

    // Include the active point in clustering. If it is close to another point,
    // one highlighted badge replaces overlapping pins.
    let used = 0;

    for (const c of clusterPoints(projected, threshold)) {
      if (c.members.length === 1) {
        place(c.members[0].el, c.members[0].x, c.members[0].y);
        continue;
      }

      c.members.sort((a, b) => a.l.year - b.l.year);

      const b = clusterElement(used++);
      const n = c.members.length;

      const includesActive = c.members.some(
        m => m.l.id === selectedId
      );

      const hasRelated = c.members.some(m => m.rel);

      b.firstChild.textContent = n;

      b.dataset.tip = includesActive
        ? `${n} languages here · includes selection`
        : `${n} languages here`;

      b.setAttribute(
        'aria-label',
        `${n} languages here${
          includesActive ? '; includes selected language' : ''
        }: ${c.members.map(m => m.l.name).join(', ')}`
      );

      b.classList.toggle('on', includesActive);
      b.classList.toggle('rel', hasRelated);
      b.classList.toggle('tip-left', c.x > width * 0.68);

      b._cluster = {
        members: c.members.map(m => m.l),
        x: c.x,
        y: c.y,
      };

      place(b, c.x, c.y);
    }

    for (; used < clusterPool.length; used++) {
      const b = clusterPool[used];
      b.style.visibility = 'hidden';
      b.setAttribute('aria-expanded', 'false');
    }
  }

  return {
    entries,
    layout,

    setVisible(ids) {
      entries.forEach((m, id) => {
        m.on = ids.has(id);
      });
    },

    setActive(id, related = new Set()) {
      entries.forEach((m, k) => {
        m.rel = related.has(k);
        m.el.classList.toggle('on', k === id);
        m.el.classList.toggle('rel', m.rel);
      });
    },

    dispose() {
      entries.forEach(m => m.el.remove());
      clusterPool.forEach(b => b.remove());
      entries.clear();
      clusterPool.length = 0;
    },
  };
}