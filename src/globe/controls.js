/**
 * Orbit controller.
 * Supports mouse drag, wheel zoom, one-finger drag and two-finger pinch.
 */
import { clamp, shortestAngle, easeInOutCubic } from '../utils/geometry.js';

export const ZOOM_MIN = 0.46;
export const ZOOM_MAX = 1.7;
export const PITCH_LIMIT = 1.2;
export const FLIGHT_MS = 1000;

export function createOrbitControls({
  element,
  initial,
  getDistance,
  reducedMotion,
  onInteract
}) {
  const state = {
    yaw: initial.yaw,
    pitch: initial.pitch,
    zoom: 1
  };

  let flight = null;
  let pinch = 0;
  const pointers = new Map();

  const down = e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    element.setPointerCapture(e.pointerId);

    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });

    flight = null;
    onInteract?.();

    element.style.cursor = 'grabbing';

    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const move = e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;

    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;

    p.x = e.clientX;
    p.y = e.clientY;

    if (pointers.size === 1) {
      const k = (0.0055 * getDistance()) / 6;

      state.yaw += dx * k;
      state.pitch = clamp(
        state.pitch + dy * k,
        -PITCH_LIMIT,
        PITCH_LIMIT
      );
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);

      if (d > 0 && pinch > 0) {
        state.zoom = clamp(
          state.zoom * (pinch / d),
          ZOOM_MIN,
          ZOOM_MAX
        );
      }

      pinch = d;
    }
  };

  const up = e => {
    if (!pointers.has(e.pointerId)) return;

    pointers.delete(e.pointerId);

    if (pointers.size < 2) {
      pinch = 0;
    }

    element.style.cursor = pointers.size ? 'grabbing' : 'grab';

    // Restart the idle timer after the gesture ends.
    onInteract?.();
  };

  const wheel = e => {
    e.preventDefault();

    flight = null;
    onInteract?.();

    state.zoom = clamp(
      state.zoom * Math.exp(e.deltaY * 0.0012),
      ZOOM_MIN,
      ZOOM_MAX
    );
  };

  element.addEventListener('pointerdown', down);
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerup', up);
  element.addEventListener('pointercancel', up);
  element.addEventListener('lostpointercapture', up);
  element.addEventListener('wheel', wheel, { passive: false });

  return {
    state,

    flyTo({ yaw, pitch, zoom }, now = performance.now()) {
      const targetPitch = clamp(
        pitch,
        -PITCH_LIMIT,
        PITCH_LIMIT
      );

      const targetZoom = Math.min(state.zoom, zoom);

      if (reducedMotion) {
        Object.assign(state, {
          yaw,
          pitch: targetPitch,
          zoom: targetZoom
        });

        flight = null;
        return;
      }

      flight = {
        yaw0: state.yaw,
        dyaw: shortestAngle(yaw - state.yaw),

        pitch0: state.pitch,
        dpitch: targetPitch - state.pitch,

        zoom0: state.zoom,
        dzoom: targetZoom - state.zoom,

        start: now
      };
    },

    step(now) {
      if (!flight) return;

      const k = Math.min(
        1,
        (now - flight.start) / FLIGHT_MS
      );

      const e = easeInOutCubic(k);

      state.yaw = flight.yaw0 + flight.dyaw * e;
      state.pitch = flight.pitch0 + flight.dpitch * e;
      state.zoom = flight.zoom0 + flight.dzoom * e;

      if (k >= 1) {
        flight = null;
      }
    },

    isFlying: () => flight !== null,

    isInteracting: () => pointers.size > 0,

    dispose() {
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      element.removeEventListener('lostpointercapture', up);
      element.removeEventListener('wheel', wheel);

      pointers.clear();
    }
  };
}