import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES as L } from '../src/data/languages.js';
import { latLngToXYZ, facingAngles, centreLatLng, formatLatLng, shortestAngle, easeInOutCubic, clusterPoints } from '../src/utils/geometry.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('flying to a language brings it exactly to the centre of the view', () => {
  for (const l of L) {
    const p = latLngToXYZ(l.lat, l.lng, 2.162);
    const { yaw, pitch } = facingAngles(p);
    // Rx(pitch) * Ry(yaw), the same rotation the globe applies
    const x1 = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw);
    const z1 = -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw);
    const y2 = p[1] * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = p[1] * Math.sin(pitch) + z1 * Math.cos(pitch);
    near(x1, 0); near(y2, 0); near(z2, 2.162);
  }
});

test('the view-centre caption reports the latitude and longitude that were flown to', () => {
  for (const l of L) {
    const { yaw, pitch } = facingAngles(latLngToXYZ(l.lat, l.lng, 1));
    const c = centreLatLng(yaw, pitch);
    near(c.lat, l.lat, 1e-6); near(c.lng, l.lng, 1e-6);
  }
});

test('helpers', () => {
  assert.equal(formatLatLng(52.4, 4.9), '52.4° N, 4.9° E');
  assert.equal(formatLatLng(-33.86, -70.6), '33.9° S, 70.6° W');
  near(shortestAngle(3 * Math.PI), Math.PI, 1e-9);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(1), 1);
});

test('clustering: nearest groups merge, order does not matter, and no two clusters ever overlap', () => {
  // The real-world failure: Lisp is ~16px from Zig but Zig is ~2px from C. Greedy first-match left two overlapping badges.
  const pts = [{ n: 'Lisp', x: 100, y: 100 }, { n: 'C', x: 116, y: 100 }, { n: 'C++', x: 116, y: 100 }, { n: 'Zig', x: 114, y: 100 }, { n: 'Far', x: 400, y: 300 }];
  const names = cs => cs.map(c => c.members.map(m => m.n).sort().join('+')).sort();
  const base = names(clusterPoints(pts, 17));
  assert.deepEqual(base, ['C+C+++Lisp+Zig', 'Far']);
  for (let k = 0; k < 20; k++) { // every shuffle gives the same grouping
    const shuffled = [...pts].sort(() => Math.random() - 0.5);
    assert.deepEqual(names(clusterPoints(shuffled, 17)), base);
  }
  const out = clusterPoints(pts, 17);
  for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) assert.ok(Math.hypot(out[i].x - out[j].x, out[i].y - out[j].y) >= 17);
});

test('clustering: well-separated points stay single and are not moved', () => {
  const pts = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 0, y: 50 }];
  const out = clusterPoints(pts, 17);
  assert.equal(out.length, 3);
  assert.ok(out.every(c => c.members.length === 1 && c.x === c.members[0].x && c.y === c.members[0].y));
});
