/**
 * A TEST DOUBLE for three.js. It implements just the API the globe modules call, with real vector, quaternion,
 * matrix and perspective-projection maths (same formulas as three.js), so marker placement, clustering, camera
 * flights, view offsets and fitting can be exercised in a browser. It draws nothing: it does NOT test real
 * WebGL rendering, shaders, textures or lighting. Open the page with ?nowebgl to make the renderer throw.
 */
const EPS = 1e-6;
export const AdditiveBlending = 2, FrontSide = 0, BackSide = 1, SRGBColorSpace = 'srgb';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { return this.set(v.x, v.y, v.z); }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { return this.set(this.x + v.x, this.y + v.y, this.z + v.z); }
  multiplyScalar(s) { return this.set(this.x * s, this.y * s, this.z * s); }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { return this.multiplyScalar(1 / (this.length() || 1)); }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  angleTo(v) { return Math.acos(clamp(this.dot(v) / (this.length() * v.length() || 1), -1, 1)); }
  toArray() { return [this.x, this.y, this.z]; }
  applyMatrix4(m) {
    const e = m.elements, { x, y, z } = this;
    const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
    return this.set((e[0] * x + e[4] * y + e[8] * z + e[12]) * w, (e[1] * x + e[5] * y + e[9] * z + e[13]) * w, (e[2] * x + e[6] * y + e[10] * z + e[14]) * w);
  }
  applyQuaternion(q) {
    const { x, y, z } = this, ix = q.w * x + q.y * z - q.z * y, iy = q.w * y + q.z * x - q.x * z, iz = q.w * z + q.x * y - q.y * x, iw = -q.x * x - q.y * y - q.z * z;
    return this.set(ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y, iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z, iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x);
  }
  project(camera) { return this.applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix); }
}

export class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  identity() { this.x = this.y = this.z = 0; this.w = 1; return this; }
  setFromUnitVectors(a, b) {
    let r = a.dot(b) + 1;
    if (r < EPS) { // opposite vectors
      r = 0;
      if (Math.abs(a.x) > Math.abs(a.z)) { this.x = -a.y; this.y = a.x; this.z = 0; } else { this.x = 0; this.y = -a.z; this.z = a.y; }
    } else { this.x = a.y * b.z - a.z * b.y; this.y = a.z * b.x - a.x * b.z; this.z = a.x * b.y - a.y * b.x; }
    this.w = r;
    const l = Math.hypot(this.x, this.y, this.z, this.w) || 1;
    this.x /= l; this.y /= l; this.z /= l; this.w /= l;
    return this;
  }
  slerp(q, t) {
    let { x, y, z, w } = this;
    let cos = w * q.w + x * q.x + y * q.y + z * q.z, qx = q.x, qy = q.y, qz = q.z, qw = q.w;
    if (cos < 0) { cos = -cos; qx = -qx; qy = -qy; qz = -qz; qw = -qw; }
    let s0 = 1 - t, s1 = t;
    if (cos < 0.9995) { const th = Math.acos(cos), sin = Math.sin(th); s0 = Math.sin((1 - t) * th) / sin; s1 = Math.sin(t * th) / sin; }
    this.x = x * s0 + qx * s1; this.y = y * s0 + qy * s1; this.z = z * s0 + qz * s1; this.w = w * s0 + qw * s1;
    const l = Math.hypot(this.x, this.y, this.z, this.w) || 1;
    this.x /= l; this.y /= l; this.z /= l; this.w /= l;
    return this;
  }
}

export class Matrix4 { constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; } }

class Object3D {
  constructor() { this.position = new Vector3(); this.children = []; this.visible = true; this.userData = {}; this.matrixWorld = new Matrix4(); this.rotation = { x: 0, y: 0, z: 0, set: (x, y, z) => { Object.assign(this.rotation, { x, y, z }); } }; }
  add(...o) { this.children.push(...o); return this; }
  traverse(fn) { fn(this); this.children.forEach(c => c.traverse(fn)); }
  updateMatrixWorld() { // rotation matrix for Euler order XYZ, exactly as three.js builds it
    const { x, y, z } = this.rotation, a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
    const ae = a * e, af = a * f, be = b * e, bf = b * f, t = this.matrixWorld.elements;
    t[0] = c * e; t[4] = -c * f; t[8] = d; t[1] = af + be * d; t[5] = ae - bf * d; t[9] = -b * c; t[2] = bf - ae * d; t[6] = be + af * d; t[10] = a * c;
  }
}
export class Scene extends Object3D {}
export class Group extends Object3D {}
export class Mesh extends Object3D { constructor(geometry, material) { super(); this.geometry = geometry; this.material = material; } }
export class Points extends Mesh {}
export class Line extends Mesh { computeLineDistances() { return this; } }

export class PerspectiveCamera extends Object3D {
  constructor(fov, aspect, near, far) { super(); Object.assign(this, { fov, aspect, near, far, view: null }); this.projectionMatrix = new Matrix4(); this.matrixWorldInverse = new Matrix4(); this.updateProjectionMatrix(); }
  updateProjectionMatrix() {
    const n = this.near; let top = n * Math.tan((this.fov * Math.PI) / 360), height = 2 * top, width = this.aspect * height, left = -0.5 * width;
    const v = this.view;
    if (v && v.enabled) { left += (v.offsetX * width) / v.fullWidth; top -= (v.offsetY * height) / v.fullHeight; width *= v.width / v.fullWidth; height *= v.height / v.fullHeight; }
    const r = left + width, b = top - height, f = this.far, e = this.projectionMatrix.elements;
    e.fill(0);
    e[0] = (2 * n) / (r - left); e[5] = (2 * n) / (top - b); e[8] = (r + left) / (r - left); e[9] = (top + b) / (top - b);
    e[10] = -(f + n) / (f - n); e[11] = -1; e[14] = (-2 * f * n) / (f - n);
  }
  setViewOffset(fullWidth, fullHeight, offsetX, offsetY, width, height) {
    this.aspect = fullWidth / fullHeight;
    this.view = { enabled: true, fullWidth, fullHeight, offsetX, offsetY, width, height };
    this.updateProjectionMatrix();
  }
  clearViewOffset() { if (this.view) this.view.enabled = false; this.updateProjectionMatrix(); }
  updateMatrixWorld() { const e = this.matrixWorldInverse.elements; e[12] = -this.position.x; e[13] = -this.position.y; e[14] = -this.position.z; }
}

class Disposable { constructor(o = {}) { Object.assign(this, o); this.disposed = false; } dispose() { this.disposed = true; } }
export class SphereGeometry extends Disposable {}
export class BufferGeometry extends Disposable { setAttribute() { return this; } setFromPoints(p) { this.points = p; return this; } }
export class BufferAttribute extends Disposable {}
export class MeshStandardMaterial extends Disposable {}
export class ShaderMaterial extends Disposable {}
export class PointsMaterial extends Disposable {}
export class LineBasicMaterial extends Disposable {}
export class LineDashedMaterial extends Disposable {}
export class CanvasTexture extends Disposable {}
export class AmbientLight extends Object3D {}
export class DirectionalLight extends Object3D {}
export class TextureLoader { load(url, onLoad, onProgress, onError) { setTimeout(() => onError && onError(new Error('not found')), 0); } }

window.__threeDouble = { renderers: [] };
export class WebGLRenderer {
  constructor() {
    if (location.search.includes('nowebgl')) throw new Error('WebGL disabled for this test');
    this.domElement = document.createElement('canvas');
    this.capabilities = { getMaxAnisotropy: () => 8 };
    this.frames = 0; this.disposed = false;
    window.__threeDouble.renderers.push(this);
  }
  setPixelRatio() {}
  setSize(w, h) { this.size = [w, h]; }
  render() { this.frames++; }
  dispose() { this.disposed = true; }
}
