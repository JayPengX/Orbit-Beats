// Sound goes into a buffer by its channel's own array, never copyToChannel: an iPhone's Safari turned one
// down there ("must be an instance of Float32Array") on sound it had made itself, and the tap was lost
// (樂器, Jay 12-30).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

test('no page of Beats hands its sound over with copyToChannel', () => {
  const root = new URL('../public/', import.meta.url);
  const at = readdirSync(root, { recursive: true }).filter(f => /\.m?js$/.test(f) && !/^(kit|vendor|demo)\//.test(f) && /\.copyToChannel\(/.test(readFileSync(new URL(f, root), 'utf8')));
  assert.deepEqual(at, []);
});
