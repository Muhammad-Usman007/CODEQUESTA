/**
 * Earth surface.
 *
 * Default: a texture painted from real country geometry (Natural Earth via `world-atlas`),
 * tinted by latitude, with a coastal shelf glow, a 15-degree graticule and country borders.
 * Optional: public/assets/earth/earth-blue-marble.jpg replaces the vector surface automatically.
 */
import * as THREE from 'three';
import { feature, mesh } from 'topojson-client';
import worldTopology from 'world-atlas/countries-110m.json';
import { assetUrl } from '../utils/dom.js';

export const PHOTO_PATH = 'assets/earth/earth-blue-marble.jpg';

const W = 2048;
const H = 1024;

const OCEAN = [
  [0, '#0a1f5a'],
  [0.5, '#123a8c'],
  [1, '#0a1f5a']
];

const LAND = [
  [0, '#f2f6f8'],
  [0.11, '#e8eef2'],
  [0.125, '#7c8672'],
  [0.17, '#3f5a30'],
  [0.27, '#58703a'],
  [0.32, '#9a8654'],
  [0.39, '#a08c58'],
  [0.43, '#45702f'],
  [0.5, '#2c5d2a'],
  [0.57, '#45702f'],
  [0.62, '#9c8a56'],
  [0.69, '#8f8454'],
  [0.75, '#5a7238'],
  [0.83, '#667456'],
  [0.865, '#e6ecef'],
  [1, '#f4f7f8']
];

const px = lng => ((lng + 180) / 360) * W;
const py = lat => ((90 - lat) / 180) * H;

function* polygons(node) {
  if (!node) return;

  switch (node.type) {
    case 'Polygon':
      yield node.coordinates;
      break;

    case 'MultiPolygon':
      for (const polygon of node.coordinates) {
        yield polygon;
      }
      break;

    case 'GeometryCollection':
      for (const geometry of node.geometries) {
        yield* polygons(geometry);
      }
      break;

    case 'Feature':
      yield* polygons(node.geometry);
      break;

    case 'FeatureCollection':
      for (const item of node.features) {
        yield* polygons(item);
      }
      break;

    default:
      break;
  }
}

function ramp(context, stops) {
  const gradient = context.createLinearGradient(0, 0, 0, H);

  for (const [at, colour] of stops) {
    gradient.addColorStop(at, colour);
  }

  return gradient;
}

/** Paint the equirectangular Earth fallback. */
export function drawVectorEarth(
  canvas = document.createElement('canvas')
) {
  canvas.width = W;
  canvas.height = H;

  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error(
      'A 2D canvas context is required to draw the fallback Earth.'
    );
  }

  const land = [
    ...polygons(
      feature(worldTopology, worldTopology.objects.land)
    )
  ];

  context.fillStyle = ramp(context, OCEAN);
  context.fillRect(0, 0, W, H);

  const traceLand = () => {
    context.beginPath();

    for (const polygon of land) {
      for (const ring of polygon) {
        ring.forEach(([lng, lat], index) => {
          if (index) {
            context.lineTo(px(lng), py(lat));
          } else {
            context.moveTo(px(lng), py(lat));
          }
        });
      }
    }
  };

  context.save();

  context.shadowColor = 'rgba(60,200,205,.85)';
  context.shadowBlur = 22;
  context.fillStyle = '#2a8fa0';

  traceLand();
  context.fill('evenodd');

  context.restore();

  context.fillStyle = ramp(context, LAND);

  traceLand();
  context.fill('evenodd');

  context.lineWidth = 1;

  for (
    let longitude = -180;
    longitude <= 180;
    longitude += 15
  ) {
    context.strokeStyle = longitude % 30
      ? 'rgba(233,227,213,.07)'
      : 'rgba(233,227,213,.2)';

    context.beginPath();
    context.moveTo(px(longitude), 0);
    context.lineTo(px(longitude), H);
    context.stroke();
  }

  for (
    let latitude = -75;
    latitude <= 75;
    latitude += 15
  ) {
    context.strokeStyle = latitude % 30
      ? 'rgba(233,227,213,.07)'
      : 'rgba(233,227,213,.2)';

    context.beginPath();
    context.moveTo(0, py(latitude));
    context.lineTo(W, py(latitude));
    context.stroke();
  }

  context.strokeStyle = 'rgba(24,34,30,.4)';
  context.beginPath();

  const borders = mesh(
    worldTopology,
    worldTopology.objects.countries,
    (a, b) => a !== b
  );

  for (const line of borders.coordinates) {
    line.forEach(([lng, lat], index) => {
      if (index) {
        context.lineTo(px(lng), py(lat));
      } else {
        context.moveTo(px(lng), py(lat));
      }
    });
  }

  context.stroke();

  return canvas;
}

/**
 * Create and own the Earth material and its textures.
 *
 * The vector texture is disposed immediately after a photo texture successfully
 * replaces it. This avoids keeping two 2048x1024 GPU textures alive for the
 * life of the globe.
 */
export function createEarth({
  renderer,
  onSurface,
  onError
} = {}) {
  if (!renderer?.capabilities) {
    throw new TypeError(
      'createEarth requires a Three.js renderer.'
    );
  }

  const textures = new Set();
  let disposed = false;

  const maxAnisotropy =
    renderer.capabilities.getMaxAnisotropy?.() ?? 1;

  const anisotropy = Math.max(
    1,
    Math.min(8, maxAnisotropy)
  );

  const adopt = texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    textures.add(texture);

    return texture;
  };

  const vectorTexture = adopt(
    new THREE.CanvasTexture(drawVectorEarth())
  );

  const material = new THREE.MeshStandardMaterial({
    map: vectorTexture,
    roughness: 0.78,
    metalness: 0.04
  });

  onSurface?.('vector');

  const loader = new THREE.TextureLoader();

  loader.load(
    assetUrl(PHOTO_PATH),

    photo => {
      if (disposed) {
        photo.dispose();
        return;
      }

      const photoTexture = adopt(photo);

      material.map = photoTexture;
      material.needsUpdate = true;

      // The material no longer references the vector fallback.
      // Release its GPU allocation now.
      textures.delete(vectorTexture);
      vectorTexture.dispose();

      onSurface?.('photo');
    },

    undefined,

    error => {
      // Keep the vector surface. The photo is optional.
      // Its failure must not break the globe.
      onError?.(error, PHOTO_PATH);
    }
  );

  return {
    material,

    dispose() {
      if (disposed) return;

      disposed = true;

      for (const texture of textures) {
        texture.dispose();
      }

      textures.clear();
      material.dispose();
    }
  };
}