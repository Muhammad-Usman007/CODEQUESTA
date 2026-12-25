/**
 * Pure spherical geometry. No dependencies, so it can be unit-tested in Node.
 * Convention (unchanged from the original globe): +y is north and the camera looks down -z at the +z face.
 */
export const DEG = Math.PI / 180;

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const shortestAngle = d => Math.atan2(Math.sin(d), Math.cos(d));
export const easeInOutCubic = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/** Latitude/longitude in degrees to a point on a sphere of the given radius. */
export function latLngToXYZ(lat, lng, radius) {
  const phi = (90 - lat) * DEG;
  const theta = (lng + 180) * DEG;
  return [-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta)];
}

/**
 * The rotation (yaw about Y, then pitch about X) that brings the point to face the camera on +z.
 * Applying Rx(pitch) * Ry(yaw) to the point gives (0, 0, r).
 */
export function facingAngles([x, y, z]) {
  const yaw = -Math.atan2(x, z);
  const z2 = -x * Math.sin(yaw) + z * Math.cos(yaw);
  return { yaw, pitch: Math.atan2(y, z2) };
}

/** Which latitude/longitude is at the centre of the view for a given yaw and pitch. */
export function centreLatLng(yaw, pitch) {
  let lng = (-90 - yaw / DEG) % 360;
  if (lng > 180) lng -= 360;
  if (lng < -180) lng += 360;
  return { lat: pitch / DEG, lng };
}

export function formatLatLng(lat, lng) {
  return `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(1)}° ${lng >= 0 ? 'E' : 'W'}`;
}

/**
 * Merge screen points that are closer than `threshold` px into clusters. Order-independent and agglomerative:
 * the closest groups merge first and merging repeats until no two cluster centres are within the threshold,
 * so two badges can never overlap. Each point needs numeric `x` and `y`; the points themselves are never moved.
 * Returns [{ x, y, members }] where (x, y) is the centroid of the members.
 */
export function clusterPoints(points, threshold) {
  const clusters = points.map(p => ({ x: p.x, y: p.y, members: [p] }));
  for (;;) {
    let best = null;
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const d = Math.hypot(clusters[i].x - clusters[j].x, clusters[i].y - clusters[j].y);
        if (d < threshold && (!best || d < best.d)) best = { i, j, d };
      }
    }
    if (!best) return clusters;
    const a = clusters[best.i];
    const b = clusters.splice(best.j, 1)[0];
    a.members.push(...b.members);
    a.x = a.members.reduce((t, m) => t + m.x, 0) / a.members.length;
    a.y = a.members.reduce((t, m) => t + m.y, 0) / a.members.length;
  }
}
