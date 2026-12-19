import assert from 'node:assert/strict';
import test from 'node:test';
import {zoomFrame} from './galleryMotion';

function rect(left:number,top:number,width:number,height:number){
  return {left,top,width,height} as DOMRect;
}
test('uncrop a portrait in a landscape thumbnail without stretching it',()=>{
  const start=rect(350,500,150,100);
  const full=rect(200,25,600,800);
  assert.deepEqual(zoomFrame(start,full),{
    transform:'translate3d(-75px,125px,0) scale(0.25)',
    clipPath:'inset(200px 0px round 12px)',
  });
});

test('zoom into a wide shot from a square and from a matching thumbnail',()=>{
  const full=rect(40,20,960,540);
  const square=zoomFrame(rect(90,0,135,135),full);
  assert.equal(square.clipPath,'inset(0px 210px round 12px)');
  const wide=zoomFrame(rect(400,222.5,240,135),full);
  assert.equal(wide.clipPath,'inset(0px 0px round 12px)');
  assert.equal(wide.transform,'translate3d(0px,0px,0) scale(0.25)');
});
