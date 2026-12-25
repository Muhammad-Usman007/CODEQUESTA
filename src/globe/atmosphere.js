/** Atmospheric rim and halo, a starfield, and the lights. Kept separate from the Earth surface. */
import * as THREE from 'three';

const VERTEX = 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// Bright thin rim hugging the limb.
const RIM = 'varying vec3 n; void main(){ gl_FragColor = vec4(.3,.55,1.,1.) * pow(1. - max(n.z, 0.), 3.) * .8; }';
// Soft halo seen behind the limb (rendered on the back faces of a larger sphere).
const HALO = 'varying vec3 n; void main(){ gl_FragColor = vec4(.28,.5,.95,1.) * pow(max(.62 - n.z, 0.), 4.) * .65; }';

const glow = (radius, fragmentShader, side) =>
  new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 64),
    new THREE.ShaderMaterial({
      transparent: true,
      side,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: VERTEX,
      fragmentShader,
    }),
  );

export function createAtmosphere(radius) {
  const group = new THREE.Group();
  group.add(glow(radius * 1.004, RIM, THREE.FrontSide), glow(radius * 1.09, HALO, THREE.BackSide));
  return group;
}

export function createStarfield(count = 600) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 30 + Math.random() * 20;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions.set([r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xe9e3d5, size: 0.07, transparent: true, opacity: 0.35 }));
}

/**
 * Lights are fixed relative to the camera (the Earth rotates beneath them).
 * Intensities carry the factor of PI that three.js r155+ expects so the look matches the approved design.
 */
export function createLights() {
  const ambient = new THREE.AmbientLight(0x6f8fd0, 0.8 * Math.PI);
  const key = new THREE.DirectionalLight(0xfff0dc, 1.7 * Math.PI);
  key.position.set(-4, 3, 5);
  const back = new THREE.DirectionalLight(0x6ea2c8, 0.5 * Math.PI);
  back.position.set(4, -1, -5);
  return [ambient, key, back];
}
