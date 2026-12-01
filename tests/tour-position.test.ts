import test from 'node:test';
import assert from 'node:assert/strict';
import { tourPosition, tourTargetHrefs } from '../lib/tour-position';
const card={width:400,height:420};
test('desktop sidebar target puts card beside it without overlap',()=>{
 const p=tourPosition({left:20,top:300,width:210,height:44},card,{width:1440,height:900});
 assert.equal(p.side,'right');assert.equal(p.left,250);assert(p.top>=12);
});
test('right-side target chooses left placement',()=>{
 const p=tourPosition({left:1100,top:500,width:180,height:44},card,{width:1320,height:800});
 assert.equal(p.side,'left');assert(p.left+400<1100);
});
test('mobile placement stays on screen and fits between target and viewport edge',()=>{
 for(const top of [80,270,500]){
  const target={left:12,top,width:340,height:44};const p=tourPosition(target,{width:366,height:420},{width:390,height:680});
  const h=Math.min(420,p.maxHeight);
  assert(p.left>=12 && p.left+366<=378);assert(p.top>=12 && p.top+h<=668);
  assert(p.top+h<=top || p.top>=top+44);
 }
});
test('missing target gets a centered fallback',()=>{
 const p=tourPosition(null,card,{width:1440,height:900});assert.equal(p.side,'center');assert.equal(p.left,520);assert.equal(p.top,240);
});
test('topic steps can find equivalent dashboard navigation',()=>{
 assert(tourTargetHrefs('/exams/yds/konular').includes('/dashboard/ogren'));
 assert.deepEqual(tourTargetHrefs('/dashboard/kelime-motoru'),['/dashboard/kelime-motoru']);
});
