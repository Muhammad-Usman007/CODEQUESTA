/**
 * Language markers: DOM buttons projected from true geographic coordinates (never displaced).
 * Markers that land within CLUSTER_PX of each other on screen merge into a counted cluster (no two badges can
 * overlap) whose members are listed on click. The selected language is never clustered.
 */
import * as THREE from 'three';
import { latLngToXYZ, clusterPoints } from '../utils/geometry.js';

export const MARKER_ALTITUDE = 0.012;
export const CLUSTER_PX = 17;

export function createMarkers({ container, languages, radius, onPick, onCluster }) {
  const entries = new Map();
  const clusterPool = [];
  const world = new THREE.Vector3();
  const unit = new THREE.Vector3();
  const camDir = new THREE.Vector3();

  for (const l of languages) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'mk';
    el.dataset.tip = `${l.name}  ${l.year}`;
    el.setAttribute('aria-label', `${l.name}, ${l.year}, ${l.origin}`);
    el.addEventListener('click', () => onPick?.(l.id));
    container.append(el);
    entries.set(l.id, {
      l, el, on: true, rel: false, x: 0, y: 0,
      position: new THREE.Vector3(...latLngToXYZ(l.lat, l.lng, radius + MARKER_ALTITUDE)),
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
      b.innerHTML = '<span></span>';
      b.addEventListener('click', () => onCluster?.(b._cluster));
      container.append(b);
      clusterPool.push(b);
    }
    return clusterPool[i];
  }

  /** Project every visible marker, hide the far side, merge near neighbours, place elements. */
  function layout({ camera, root, width, height, distance, selectedId }) {
    const limit = radius / distance + 0.02;
    camDir.copy(camera.position).normalize();
    const projected = [];
    entries.forEach(m => {
      m.el.style.visibility = 'hidden';
      if (!m.on) return;
      world.copy(m.position).applyMatrix4(root.matrixWorld);
      unit.copy(world).normalize();
      if (unit.dot(camDir) <= limit) return; // on the far side of the globe
      world.project(camera);
      m.x = ((world.x + 1) / 2) * width;
      m.y = ((1 - world.y) / 2) * height;
      projected.push(m);
    });

    const loose = [];
    projected.forEach(m => (m.l.id === selectedId ? place(m.el, m.x, m.y) : loose.push(m))); // the selection is never clustered
    let used = 0;
    for (const c of clusterPoints(loose, CLUSTER_PX)) {
      if (c.members.length === 1) { place(c.members[0].el, c.members[0].x, c.members[0].y); continue; }
      c.members.sort((a, b) => a.l.year - b.l.year);
      const b = clusterElement(used++);
      const n = c.members.length;
      b.firstChild.textContent = n;
      b.dataset.tip = `${n} languages here`;
      b.setAttribute('aria-label', `${n} languages here: ${c.members.map(m => m.l.name).join(', ')}`);
      b._cluster = { members: c.members.map(m => m.l), x: c.x, y: c.y };
      b.classList.toggle('rel', c.members.some(m => m.rel));
      place(b, c.x, c.y);
    }
    for (; used < clusterPool.length; used++) clusterPool[used].style.visibility = 'hidden';
  }

  return {
    entries,
    layout,
    setVisible(ids) { entries.forEach((m, id) => { m.on = ids.has(id); }); },
    setActive(id, related) {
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
