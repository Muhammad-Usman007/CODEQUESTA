/**
 * Optional: download a photographic Earth texture (NASA Blue Marble) to public/assets/earth/earth-blue-marble.jpg.
 * When that file exists the globe uses it instead of the painted vector surface. See public/assets/earth/README.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_ = process.env.EARTH_URL || 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
const dest = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/assets/earth/earth-blue-marble.jpg');

try {
  const res = await fetch(URL_);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = res.headers.get('content-type') || '';
  const buf = Buffer.from(await res.arrayBuffer());
  if (!type.startsWith('image/') || buf.length < 50_000) throw new Error(`unexpected response (${type}, ${buf.length} bytes)`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  console.log(`Saved ${buf.length} bytes to ${path.relative(process.cwd(), dest)}`);
  console.log('Source: NASA Blue Marble (public domain), as distributed by the three-globe examples. Credit: NASA Earth Observatory.');
} catch (e) {
  console.error(`Could not download the Earth texture (${e.message}).`);
  console.error('The globe works without it (painted vector surface). To use a photo, save any equirectangular (2:1) Earth image as:');
  console.error('  ' + path.relative(process.cwd(), dest));
  process.exit(1);
}
