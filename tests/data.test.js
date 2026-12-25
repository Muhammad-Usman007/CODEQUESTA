import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES as L } from '../src/data/languages.js';

const PARADIGMS = ['Systems', 'Scripting', 'Object-Oriented', 'Functional', 'Query'];
const byId = new Map(L.map(l => [l.id, l]));

test('the original 17 records are present with unique ids', () => {
  assert.equal(L.length, 17);
  assert.equal(new Set(L.map(l => l.id)).size, L.length);
});

test('every record has the full schema', () => {
  for (const l of L) {
    for (const k of ['id', 'name', 'creator', 'origin', 'paradigm', 'description', 'runtime', 'code']) assert.ok(typeof l[k] === 'string' && l[k].length, `${l.id}.${k}`);
    assert.ok(Number.isInteger(l.year) && l.year >= 1950 && l.year <= 2030, `${l.id}.year`);
    assert.ok(l.lat >= -90 && l.lat <= 90 && l.lng >= -180 && l.lng <= 180, `${l.id} coordinates`);
    assert.ok(PARADIGMS.includes(l.paradigm), `${l.id} paradigm`);
    assert.ok(['static', 'javascript', 'python'].includes(l.runtime), `${l.id} runtime`);
    assert.ok(Array.isArray(l.influencedBy), `${l.id}.influencedBy`);
  }
});

test('the timeline spans the real earliest and latest years (1957 to 2016) and includes 1957 and 1958', () => {
  const years = L.map(l => l.year);
  assert.equal(Math.min(...years), 1957);
  assert.equal(Math.max(...years), 2016);
  assert.ok(years.includes(1958));
});

test('lineage references real languages, never itself, never a younger parent', () => {
  for (const l of L) {
    assert.equal(new Set(l.influencedBy).size, l.influencedBy.length, `${l.id} duplicate parent`);
    for (const p of l.influencedBy) {
      assert.ok(byId.has(p), `${l.id} lists unknown parent ${p}`);
      assert.notEqual(p, l.id);
      assert.ok(byId.get(p).year <= l.year, `${l.id} (${l.year}) is older than its parent ${p} (${byId.get(p).year})`);
    }
  }
});

test('executable samples: JavaScript and Python only', () => {
  assert.deepEqual(L.filter(l => l.runtime !== 'static').map(l => l.id).sort(), ['javascript', 'python']);
});

test('C++ coordinates match its stated origin (Murray Hill, same site as C); see docs/DATA_NOTES.md', () => {
  const c = byId.get('c');
  const cpp = byId.get('cpp');
  assert.match(cpp.origin, /Murray Hill/);
  assert.equal(cpp.lat, c.lat);
  assert.equal(cpp.lng, c.lng);
});
