import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/gravity.js';

const {count,start,lens} = globalThis.Singularity;
test('the single horizon starts at 23 degrees and 67 percent',()=>{
  assert.equal(count,1200);
  assert.equal(start.scale,.67);
  assert.equal(Math.round(Math.asin(start.tilt)*180/Math.PI),23);
  assert.ok(Object.isFrozen(start));
});
test('both lens branches stay finite and close at the edge of the disk',()=>{
  for(const tilt of [.06,start.tilt,.86]){
    for(let i=0;i<360;i++)for(const branch of [-1,1]){
      const [x,y]=lens(1.63,i*Math.PI/180,tilt,branch);
      assert.ok(Number.isFinite(x+y));
      if(i===0)assert.ok(x===1.63&&y===0);
    }
    const p=lens(1.63,2*Math.PI,tilt);
    assert.ok(Math.abs(p[0]-1.63)+Math.abs(p[1])<1e-10);
  }
});
