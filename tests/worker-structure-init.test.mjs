// Guard against using a stale cubiomes generator after an async structure-cache lookup.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('structure cache misses restore the request world before cubiomes calls', async () => {
  const source = await readFile(new URL('../public/worker.js', import.meta.url), 'utf8');
  const start = source.indexOf('async function structs(');
  const end = source.indexOf('// Variant details', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const fn = source.slice(start, end);
  const cacheLookup = fn.indexOf('await cacheGet(key)');
  const restoreWorld = fn.indexOf('init(mc, seed, dim)', cacheLookup);
  const wasmCall = fn.indexOf('mod._sm_', cacheLookup);
  assert.ok(cacheLookup >= 0, 'structure generation should consult its cache');
  assert.ok(restoreWorld > cacheLookup, 'restore the request world after the async cache lookup');
  assert.ok(wasmCall > restoreWorld, 'restore the world before querying cubiomes');
});
