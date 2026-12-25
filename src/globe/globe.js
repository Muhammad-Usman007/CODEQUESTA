/**
 * The globe: scene, camera, frame loop and the public API used by the application.
 *
 *   const globe = createGlobe({ host, labelsEl, languages, isCompact, onPick, onCluster, onBackground, onCentre, onSurface });
 *   globe.filter(idSet)    which languages are visible (markers and arcs)
 *   globe.active(id|null)  selected language: highlights its marker and its ancestor/descendant arcs
 *   globe.fly(id)          rotate to face a language
 *   globe.shift(x, y)      move the globe's centre by (-x, -y) px so it stays centred in the stage area a panel leaves free
 *   globe.arcs(flag)       show or hide all lineage arcs
 *   globe.getMetrics()     diagnostic numbers (distance, size in px), used by the tests
 *   globe.dispose()        stop the loop and release every GPU resource and listener
 *
 * Throws GlobeUnavailableError when WebGL cannot start; the app then shows a message and keeps working.
 */
import * as THREE from 'three';
import { DEG, latLngToXYZ, facingAngles, centreLatLng, formatLatLng } from '../utils/geometry.js';
import { createOrbitControls } from './controls.js';
import { createEarth } from './earth.js';
import { createAtmosphere, createStarfield, createLights } from './atmosphere.js';
import { createMarkers } from './markers.js';
import { createLineage } from './lineage.js';

export const RADIUS = 2.15;
const FOV = 40;
const HALF_FOV = (FOV / 2) * DEG;
// Share of the free stage the globe may fill: [height, width], desktop then compact (phones and tablets).
const FILL = { desktop: [0.8, 0.88], compact: [0.86, 0.93] };

export class GlobeUnavailableError extends Error {}

export function createGlobe({ host, labelsEl, languages, isCompact, onPick, onCluster, onBackground, onCentre, onSurface }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (cause) {
    throw new GlobeUnavailableError('WebGL could not be started', { cause });
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const root = new THREE.Group();
  scene.add(root, ...createLights(), createAtmosphere(RADIUS), createStarfield());

  const earth = createEarth({ renderer, onSurface });
  root.add(new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 96, 96), earth.material));

  const markers = createMarkers({ container: labelsEl, languages, radius: RADIUS, onPick, onCluster });
  const lineage = createLineage({ languages, anchors: markers.entries, radius: RADIUS });
  root.add(lineage.group);

  const byId = new Map(languages.map(l => [l.id, l]));
  const relatives = id => new Set(id ? [...byId.get(id).influencedBy, ...languages.filter(l => l.influencedBy.includes(id)).map(l => l.id)] : []);

  // Layout state: the stage area left free by an open panel shifts the globe's centre by (shiftX, shiftY).
  let shiftX = 0, shiftY = 0, targetX = 0, targetY = 0, appliedX = Infinity, appliedY = Infinity;
  let selectedId = null;
  let disposed = false;
  let rafId = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Camera distance at which the globe fills its share of the free stage (zoom = 1). */
  const fit = () => {
    const W = host.clientWidth;
    const H = Math.max(1, host.clientHeight);
    const w = Math.max(1, W - 2 * shiftX);
    const h = Math.max(120, H - 2 * shiftY);
    const [fh, fw] = isCompact() ? FILL.compact : FILL.desktop;
    const q = (Math.tan(HALF_FOV) * Math.min(fh * h, fw * w)) / H;
    return Math.sqrt((RADIUS * RADIUS) / (q * q) + RADIUS * RADIUS);
  };

  let distance = fit();
  const orbit = createOrbitControls({
    element: renderer.domElement,
    initial: facingAngles(latLngToXYZ(32, -30, 1)),
    getDistance: () => distance,
    reducedMotion,
    onInteract: onBackground,
  });

  const resizeObserver = new ResizeObserver(() => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    appliedX = Infinity; // re-apply the view offset for the new size
  });
  resizeObserver.observe(host);

  let lastCentre = '';
  function frame(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(frame);
    orbit.step(now);
    distance = fit() * orbit.state.zoom;

    const ease = reducedMotion ? 1 : 0.14;
    shiftX += (targetX - shiftX) * ease;
    shiftY += (targetY - shiftY) * ease;
    if (Math.abs(shiftX - appliedX) + Math.abs(shiftY - appliedY) > 0.05) {
      appliedX = shiftX;
      appliedY = shiftY;
      const w = host.clientWidth;
      const h = host.clientHeight;
      if ((Math.abs(shiftX) > 0.4 || Math.abs(shiftY) > 0.4) && w) camera.setViewOffset(w, h, shiftX, shiftY, w, h);
      else camera.clearViewOffset();
    }

    root.rotation.set(orbit.state.pitch, orbit.state.yaw, 0);
    const { lat, lng } = centreLatLng(orbit.state.yaw, orbit.state.pitch);
    const text = formatLatLng(lat, lng);
    if (text !== lastCentre) { lastCentre = text; onCentre?.(text); }

    camera.position.set(0, 0, distance);
    camera.updateMatrixWorld();
    root.updateMatrixWorld();
    markers.layout({ camera, root, width: host.clientWidth, height: host.clientHeight, distance, selectedId });
    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(frame);

  return {
    filter(ids) { markers.setVisible(ids); lineage.setFilter(ids); },
    active(id) {
      selectedId = id;
      markers.setActive(id, relatives(id));
      lineage.setActive(id);
    },
    fly(id) {
      const m = markers.entries.get(id);
      if (!m) return;
      const { yaw, pitch } = facingAngles(m.position.toArray());
      orbit.flyTo({ yaw, pitch, zoom: 1 });
    },
    shift(x, y = 0) { targetX = x; targetY = y; },
    arcs(flag) { lineage.setVisible(flag); },
    getMetrics() {
      const tan = RADIUS / Math.sqrt(distance * distance - RADIUS * RADIUS);
      return { distance, zoom: orbit.state.zoom, shiftX, shiftY, diameterPx: Math.round((tan / Math.tan(HALF_FOV)) * host.clientHeight) };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      orbit.dispose();
      markers.dispose();
      lineage.dispose();
      earth.dispose();
      scene.traverse(o => {
        o.geometry?.dispose();
        const m = o.material;
        if (Array.isArray(m)) m.forEach(x => x.dispose()); else m?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
