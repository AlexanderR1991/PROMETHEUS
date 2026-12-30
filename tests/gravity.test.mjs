import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/gravity.js';
import { orbit, people } from '../src/lib/vera-os.mjs';
const {count, turn, knot, lens, fibonacci} = globalThis.Singularity;
test('the 37-step path visits every sample on the sphere and closes',()=>{
  const path=orbit(37);
  assert.equal(count,people);
  const pts=path.order.map(i=>fibonacci(i));
  assert.equal(new Set(pts.map(String)).size,1200);
  for(const p of pts){
    assert.ok(Math.abs(Math.hypot(...turn(p,.32,-.27))-1.62)<1e-10);
  }
});
test('closed 2:3 strands and finite projections throughout the camera range',()=>{
  for(const tilt of [.06,.21,.86]){
    const p=knot(0,tilt),q=knot(2*Math.PI,tilt);
    assert.ok(p.every((v,i)=>Math.abs(v-q[i])<1e-10));
    for(let i=0;i<360;i++)for(const branch of [-1,1]){
      const [x,y]=lens(1.63,i*Math.PI/180,tilt,branch);
      assert.ok(Number.isFinite(x+y));
    }
  }
});
