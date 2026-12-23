import test from 'node:test';
import assert from 'node:assert/strict';
import { ballPanels, rotate, visibleOutline } from '../app/ball-mesh.ts';

test('football geometry has 12 pentagons, 20 hexagons and 60 shared vertices',()=>{
  assert.equal(ballPanels.filter(p=>p.kind==='pentagon').length,12);
  assert.equal(ballPanels.filter(p=>p.kind==='hexagon').length,20);
  const vertices=new Set(ballPanels.flatMap(p=>p.vertices.map(v=>v.map(x=>x.toFixed(6)).join(','))));
  assert.equal(vertices.size,60);
  for(const panel of ballPanels) {
    assert.equal(panel.vertices.length,panel.kind==='pentagon'?5:6);
    for(const point of panel.outline) assert.ok(Math.abs(Math.hypot(...point)-1)<1e-9);
  }
});
test('rotation preserves unit radius and clips every visible panel to the front hemisphere',()=>{
  for(const yaw of [0,.4,1,2,3,4,5,6]) {
    const count=ballPanels.map(p=>visibleOutline(p.outline.map(v=>rotate(v,yaw,.3)))).filter(p=>p.length>=3);
    assert.ok(count.length>=16&&count.length<32);
    for(const polygon of count) for(const v of polygon) {
      assert.ok(v.every(Number.isFinite));
      assert.ok(v[2]>=-1e-9);
      assert.ok(Math.abs(Math.hypot(...v)-1)<1e-9);
    }
  }
});
