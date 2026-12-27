const test=require('node:test');
const assert=require('node:assert/strict');
test('Eight relative angles map to coherent front, sides, diagonal and rear artwork',async()=>{
 const { TURN_NAMES, guildTurnaroundFrame, directionForGuildAngle }=await import('../src/shared/guildTurnaround.mjs');
 assert.equal(TURN_NAMES.length,6);
 for (const [i,name] of TURN_NAMES.entries()) for (const form of [0,1,2]) {
  assert.deepEqual(Array.from({length:8},(_,d)=>guildTurnaroundFrame(name,form,d).col),[0,1,2,3,4,3,2,1]);
  assert.equal(guildTurnaroundFrame(name,form,6).row,i*3+form);
  assert.equal(guildTurnaroundFrame(name,form,6).flip,true);
  assert.equal(guildTurnaroundFrame(name,form,2).flip,false);
 }
 [-Math.PI/2,0,Math.PI/4,Math.PI/2,Math.PI].forEach((angle,i)=>
   assert.equal(directionForGuildAngle(angle),[6,0,1,2,4][i]));
 assert.equal(guildTurnaroundFrame('Custom',2,0),null);
});

test('Gumiho gathers to one tail, fans smoothly, and respects seated and reduced-motion states', async()=>{
  const {drawGumihoTails,guildTailTarget,advanceGuildTails}=await import('../src/shared/guildTurnaround.mjs');
  assert.equal(guildTailTarget('idle',true),0);
  assert.equal(guildTailTarget('walk',false),0);
  assert.equal(guildTailTarget('idle',false),1);
  const first=advanceGuildTails(0,1,.05);
  assert.ok(first>0&&first<.3);
  assert.ok(advanceGuildTails(first,1,.05)>first);
  assert.equal(advanceGuildTails(.35,0,.05,true),0);
  let strokes=0;
  const pen=new Proxy({globalAlpha:1,stroke:()=>strokes++,createLinearGradient:()=>({addColorStop(){}})},{
    get(target,key){ return target[key]??(()=>{}); }
  });
  drawGumihoTails(pen,0,'idle',0,true,0);
  assert.equal(strokes,1);
  strokes=0;
  drawGumihoTails(pen,1,'idle',0,true,1);
  assert.equal(strokes,9);
});
