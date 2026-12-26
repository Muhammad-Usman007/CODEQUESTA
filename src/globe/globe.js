/**
 * The globe: scene, camera, frame loop and public API.
 */
import * as THREE from 'three';

import {
  DEG,
  latLngToXYZ,
  facingAngles,
  centreLatLng,
  formatLatLng
} from '../utils/geometry.js';

import { createOrbitControls } from './controls.js';
import { createEarth } from './earth.js';

import {
  createAtmosphere,
  createStarfield,
  createLights
} from './atmosphere.js';

import { createMarkers } from './markers.js';
import { createLineage } from './lineage.js';

export const RADIUS = 2.15;

const FOV = 40;
const HALF_FOV = (FOV / 2) * DEG;

const FILL = {
  desktop: [0.8, 0.88],
  compact: [0.86, 0.93]
};

// Approximately 1.03 degrees per second.
export const AUTO_ROTATE_SPEED = 0.018;

// Idle and animation settings.
const AUTO_RESUME_DELAY_MS = 2200;
const AUTO_ROTATE_RAMP_MS = 900;

export class GlobeUnavailableError extends Error {}

export function createGlobe({
  host,
  labelsEl,
  languages,
  isCompact,
  onPick,
  onCluster,
  onBackground,
  onCentre,
  onSurface,
  canAutoRotate = () => true
}) {
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
  } catch (cause) {
    throw new GlobeUnavailableError(
      'WebGL could not be started',
      { cause }
    );
  }

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    FOV,
    1,
    0.1,
    100
  );

  const root = new THREE.Group();

  scene.add(
    root,
    ...createLights(),
    createAtmosphere(RADIUS),
    createStarfield()
  );

  const earth = createEarth({
    renderer,
    onSurface
  });

  root.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS, 96, 96),
      earth.material
    )
  );

  const markers = createMarkers({
    container: labelsEl,
    languages,
    radius: RADIUS,
    onPick,
    onCluster
  });

  const lineage = createLineage({
    languages,
    anchors: markers.entries,
    radius: RADIUS
  });

  root.add(lineage.group);

  const byId = new Map(
    languages.map(l => [l.id, l])
  );

  const relatives = id => new Set(
    id
      ? [
          ...byId.get(id).influencedBy,
          ...languages
            .filter(l => l.influencedBy.includes(id))
            .map(l => l.id)
        ]
      : []
  );

  // Globe layout state.
  let shiftX = 0;
  let shiftY = 0;

  let targetX = 0;
  let targetY = 0;

  let appliedX = Infinity;
  let appliedY = Infinity;

  let selectedId = null;
  let disposed = false;
  let rafId = 0;

  const reducedMotion = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Automatically enabled unless the device requests reduced motion.
  let autoRotateEnabled = !reducedMotion;

  let autoRotateBlend = 0;

  let lastInteractionAt =
    performance.now() - AUTO_RESUME_DELAY_MS;

  let previousFrameTime = 0;

  /** Camera distance at fitted zoom. */
  const fit = () => {
    const W = host.clientWidth;
    const H = Math.max(1, host.clientHeight);

    const w = Math.max(1, W - 2 * shiftX);
    const h = Math.max(120, H - 2 * shiftY);

    const [fh, fw] = isCompact()
      ? FILL.compact
      : FILL.desktop;

    const q =
      (Math.tan(HALF_FOV) * Math.min(fh * h, fw * w)) / H;

    return Math.sqrt(
      (RADIUS * RADIUS) / (q * q) +
      RADIUS * RADIUS
    );
  };

  let distance = fit();

  const orbit = createOrbitControls({
    element: renderer.domElement,

    initial: facingAngles(
      latLngToXYZ(32, -30, 1)
    ),

    getDistance: () => distance,
    reducedMotion,

    onInteract: () => {
      lastInteractionAt = performance.now();
      onBackground?.();
    }
  });

  const resizeObserver = new ResizeObserver(() => {
    const w = host.clientWidth;
    const h = host.clientHeight;

    if (!w || !h) return;

    renderer.setSize(w, h, false);

    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    appliedX = Infinity;
  });

  resizeObserver.observe(host);

  let lastCentre = '';

  function frame(now) {
    if (disposed) return;

    rafId = requestAnimationFrame(frame);

    // Clamp delta to avoid jumps after returning from another tab.
    const dt = previousFrameTime
      ? Math.min(
          Math.max((now - previousFrameTime) / 1000, 0),
          0.05
        )
      : 0;

    previousFrameTime = now;

    orbit.step(now);

    // Decide whether automatic rotation is currently allowed.
    const mayAutoRotate =
      autoRotateEnabled &&
      !selectedId &&
      !orbit.isFlying() &&
      !orbit.isInteracting() &&
      document.visibilityState === 'visible' &&
      now - lastInteractionAt >= AUTO_RESUME_DELAY_MS &&
      canAutoRotate();

    // Smoothly accelerate and decelerate.
    const targetBlend = mayAutoRotate ? 1 : 0;

    const rampSeconds = mayAutoRotate
      ? AUTO_ROTATE_RAMP_MS / 1000
      : 0.18;

    autoRotateBlend +=
      (targetBlend - autoRotateBlend) *
      Math.min(1, dt / rampSeconds);

    if (!mayAutoRotate && autoRotateBlend < 0.005) {
      autoRotateBlend = 0;
    }

    // Only yaw changes; pitch and zoom remain untouched.
    if (autoRotateBlend > 0) {
      orbit.state.yaw +=
        AUTO_ROTATE_SPEED * dt * autoRotateBlend;
    }

    distance = fit() * orbit.state.zoom;

    // Smoothly move the globe when a panel opens.
    const ease = reducedMotion ? 1 : 0.14;

    shiftX += (targetX - shiftX) * ease;
    shiftY += (targetY - shiftY) * ease;

    if (
      Math.abs(shiftX - appliedX) +
      Math.abs(shiftY - appliedY) > 0.05
    ) {
      appliedX = shiftX;
      appliedY = shiftY;

      const w = host.clientWidth;
      const h = host.clientHeight;

      if (
        (Math.abs(shiftX) > 0.4 ||
         Math.abs(shiftY) > 0.4) &&
        w
      ) {
        camera.setViewOffset(
          w,
          h,
          shiftX,
          shiftY,
          w,
          h
        );
      } else {
        camera.clearViewOffset();
      }
    }

    root.rotation.set(
      orbit.state.pitch,
      orbit.state.yaw,
      0
    );

    const { lat, lng } = centreLatLng(
      orbit.state.yaw,
      orbit.state.pitch
    );

    const text = formatLatLng(lat, lng);

    if (text !== lastCentre) {
      lastCentre = text;
      onCentre?.(text);
    }

    camera.position.set(0, 0, distance);

    camera.updateMatrixWorld();
    root.updateMatrixWorld();

    markers.layout({
      camera,
      root,
      width: host.clientWidth,
      height: host.clientHeight,
      distance,
      selectedId
    });

    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(frame);

  return {
    filter(ids) {
      markers.setVisible(ids);
      lineage.setFilter(ids);
    },

    active(id) {
      if (selectedId !== id) {
        lastInteractionAt = performance.now();
      }

      selectedId = id;

      markers.setActive(id, relatives(id));
      lineage.setActive(id);
    },

    fly(id) {
      const m = markers.entries.get(id);
      if (!m) return;

      const { yaw, pitch } = facingAngles(
        m.position.toArray()
      );

      orbit.flyTo({
        yaw,
        pitch,
        zoom: 1
      });
    },

    shift(x, y = 0) {
      targetX = x;
      targetY = y;
    },

    arcs(flag) {
      lineage.setVisible(flag);
    },

    setAutoRotate(flag) {
      autoRotateEnabled = Boolean(flag);

      lastInteractionAt = autoRotateEnabled
        ? performance.now() - AUTO_RESUME_DELAY_MS
        : performance.now();

      if (!autoRotateEnabled) {
        autoRotateBlend = 0;
      }

      return autoRotateEnabled;
    },

    getAutoRotate() {
      return autoRotateEnabled;
    },

    getMetrics() {
      const tan =
        RADIUS /
        Math.sqrt(distance * distance - RADIUS * RADIUS);

      return {
        distance,
        zoom: orbit.state.zoom,
        shiftX,
        shiftY,
        autoRotate: autoRotateEnabled,
        autoRotating: autoRotateBlend > 0.1,
        diameterPx: Math.round(
          (tan / Math.tan(HALF_FOV)) *
          host.clientHeight
        )
      };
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

        if (Array.isArray(m)) {
          m.forEach(x => x.dispose());
        } else {
          m?.dispose();
        }
      });

      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}