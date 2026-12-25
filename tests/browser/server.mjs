/** Static server for the browser tests: serves the project and maps `three` to the test double (see three-double.js). */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function startServer() {
  const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png' };
  const IMPORTS = { three: '/tests/browser/three-double.js', 'topojson-client': '/tests/browser/stubs/topojson-client.js', 'world-atlas/countries-110m.json': '/tests/browser/stubs/world-atlas.js' };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const candidates = [path.join(root, rel), path.join(root, 'public', rel)];
    const file = candidates.find(f => f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.writeHead(404); res.end('not found'); return; }
    let body = fs.readFileSync(file);
    if (rel === '/index.html') body = Buffer.from(String(body).replace('<script type="module"', `<script type="importmap">${JSON.stringify({ imports: IMPORTS })}</script>\n<script type="module"`));
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  });
  await new Promise(r => server.listen(0, r));
  return { server, base: `http://localhost:${server.address().port}` };
}
