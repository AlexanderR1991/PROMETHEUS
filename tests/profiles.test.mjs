import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/profiles.js';
const {values, presets, profile, check, parse} = globalThis.Profiles;

test('all blueprints include translated titles and round-trip without personal data', () => {
  for(const p of presets) {
    assert.ok(p.de && p.en && profile(p));
    assert.deepEqual(parse(JSON.stringify(profile(p))), profile(p));
  }
  assert.equal(new Set(presets.map(p=>JSON.stringify(profile(p)))).size,presets.length);
});

test('reject invalid, untrusted or oversize profile input atomically', () => {
  const p = profile(presets[0]);
  for(const x of [null, [], {}, {...p,notes:'hidden'}, {...p,format:'prometheus/2'}, {...p,motion:'true'}, {...p,wall:'https://example.org'}, {...p,layout:'<script>'}])
    assert.equal(check(x),null);
  for(const x of ['{}', '{', ' '.repeat(2048)+JSON.stringify(p), JSON.stringify(p).replace('{','{"__proto__":{},')])
    assert.equal(parse(x),null);
});
test('all allowed combinations are reproducible', () => {
  let total=0;
  for(const layout of values.layout) for(const wall of values.wall) for(const accent of values.accent)
    for(const motion of values.motion) for(const contrast of values.contrast) {
      const cfg = {format:'prometheus/1',layout,wall,accent,motion,contrast};
      assert.deepEqual(parse(decodeURIComponent(encodeURIComponent(JSON.stringify(cfg)))),cfg);
      total++;
    }
  assert.equal(total,432);
});
