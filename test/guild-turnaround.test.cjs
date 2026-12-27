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
