/**
 * Earth surface.
 *
 * Default: a texture painted from real country geometry (Natural Earth via the `world-atlas`
 * npm package, public domain), tinted by latitude, with a coastal shelf glow, a 15° graticule
 * and country borders. It is bundled by Vite, so nothing is fetched at runtime.
 *
 * Optional: if public/assets/earth/earth-blue-marble.jpg exists (see README, `npm run fetch:earth`)
 * it replaces the painted surface automatically. If the file is absent the request fails quietly.
 */
import * as THREE from 'three';
import { feature, mesh } from 'topojson-client';
import worldTopology from 'world-atlas/countries-110m.json';
import { assetUrl } from '../utils/dom.js';

export const PHOTO_PATH = 'assets/earth/earth-blue-marble.jpg';

const W = 2048;
const H = 1024;
const OCEAN = [[0, '#0a1f5a'], [0.5, '#123a8c'], [1, '#0a1f5a']];
// Vertical colour ramp (north to south): ice, tundra, forest, steppe, desert, tropics, and back.
const LAND = [
  [0, '#f2f6f8'], [0.11, '#e8eef2'], [0.125, '#7c8672'], [0.17, '#3f5a30'], [0.27, '#58703a'],
  [0.32, '#9a8654'], [0.39, '#a08c58'], [0.43, '#45702f'], [0.5, '#2c5d2a'], [0.57, '#45702f'],
  [0.62, '#9c8a56'], [0.69, '#8f8454'], [0.75, '#5a7238'], [0.83, '#667456'], [0.865, '#e6ecef'], [1, '#f4f7f8'],
];

const px = lng => ((lng + 180) / 360) * W;
const py = lat => ((90 - lat) / 180) * H;

/** Yield every polygon (array of rings) inside any GeoJSON-like node. */
function* polygons(node) {
  if (!node) return;
  switch (node.type) {
    case 'Polygon': yield node.coordinates; break;
    case 'MultiPolygon': for (const p of node.coordinates) yield p; break;
    case 'GeometryCollection': for (const g of node.geometries) yield* polygons(g); break;
    case 'Feature': yield* polygons(node.geometry); break;
    case 'FeatureCollection': for (const f of node.features) yield* polygons(f); break;
    default:
  }
}

function ramp(g, stops) {
  const gradient = g.createLinearGradient(0, 0, 0, H);
  for (const [at, colour] of stops) gradient.addColorStop(at, colour);
  return gradient;
}

/** Paint the equirectangular Earth texture. Exported for tests. */
export function drawVectorEarth(canvas = document.createElement('canvas')) {
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const land = [...polygons(feature(worldTopology, worldTopology.objects.land))];

  g.fillStyle = ramp(g, OCEAN);
  g.fillRect(0, 0, W, H);

  const tracePolygons = () => {
    g.beginPath();
    for (const polygon of land) {
      for (const ring of polygon) ring.forEach(([lng, lat], i) => (i ? g.lineTo(px(lng), py(lat)) : g.moveTo(px(lng), py(lat))));
    }
  };

  g.save();
  g.shadowColor = 'rgba(60,200,205,.85)';
  g.shadowBlur = 22;
  g.fillStyle = '#2a8fa0';
  tracePolygons();
  g.fill('evenodd');
  g.restore();

  g.fillStyle = ramp(g, LAND);
  tracePolygons();
  g.fill('evenodd');

  g.lineWidth = 1;
  for (let a = -180; a <= 180; a += 15) {
    g.strokeStyle = a % 30 ? 'rgba(233,227,213,.07)' : 'rgba(233,227,213,.2)';
    g.beginPath(); g.moveTo(px(a), 0); g.lineTo(px(a), H); g.stroke();
  }
  for (let a = -75; a <= 75; a += 15) {
    g.strokeStyle = a % 30 ? 'rgba(233,227,213,.07)' : 'rgba(233,227,213,.2)';
    g.beginPath(); g.moveTo(0, py(a)); g.lineTo(W, py(a)); g.stroke();
  }

  g.strokeStyle = 'rgba(24,34,30,.4)';
  g.beginPath();
  for (const line of mesh(worldTopology, worldTopology.objects.countries, (a, b) => a !== b).coordinates) {
    line.forEach(([lng, lat], i) => (i ? g.lineTo(px(lng), py(lat)) : g.moveTo(px(lng), py(lat))));
  }
  g.stroke();
  return canvas;
}

/**
 * Build the Earth material. `onSurface('vector' | 'photo')` reports which surface is in use
 * (the app logs it to the console; it is never shown to visitors).
 */
export function createEarth({ renderer, onSurface }) {
  const textures = [];
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const adopt = texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    textures.push(texture);
    return texture;
  };

  const material = new THREE.MeshStandardMaterial({
    map: adopt(new THREE.CanvasTexture(drawVectorEarth())),
    roughness: 0.78,
    metalness: 0.04,
  });
  onSurface?.('vector');

  let disposed = false;
  new THREE.TextureLoader().load(
    assetUrl(PHOTO_PATH),
    photo => {
      if (disposed) { photo.dispose(); return; }
      material.map = adopt(photo);
      material.needsUpdate = true;
      onSurface?.('photo');
    },
    undefined,
    () => {},
  );

  return {
    material,
    dispose() {
      disposed = true;
      textures.forEach(t => t.dispose());
      material.dispose();
    },
  };
}
