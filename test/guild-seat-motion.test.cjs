const test=require('node:test');
const assert=require('node:assert/strict');
test('desk pose follows desk rotation and nearby physical chair', async()=>{
  const {guildDeskPose}=await import('../src/shared/guildSeatMotion.mjs');
  const base={x:100,y:100,w:78,h:50};
  assert.equal(guildDeskPose(base,0).y,150);
  const joint=guildDeskPose(base,Math.PI/2,[{x:165,y:126}]);
  assert.equal(joint.x,165);assert.equal(joint.y,126);
  assert.ok(Math.abs(joint.facing+Math.PI/2)<1e-8);
});
test('stance plants a foot and seat contact fits hips and soles',async()=>{
  const {guildFootContact,guildSeatFit,GUILD_STRIDE_METERS}=await import('../src/shared/guildSeatMotion.mjs');
  const a=guildFootContact(0,0),b=guildFootContact(.1,0),c=guildFootContact(.75*GUILD_STRIDE_METERS,0);
  assert.ok(a.planted&&b.planted&&a.lift===0&&b.lift===0);
  assert.ok(Math.abs(a.offset-b.offset-.1)<1e-8);
  assert.ok(!c.planted&&c.lift>0);
  const contact={hipX:.48,hipY:.74,footY:.95}, fit=guildSeatFit(contact,.466,.024);
  assert.ok(Math.abs(fit.centerY+(.5-contact.hipY)*fit.height-.466)<1e-8);
  assert.ok(Math.abs(fit.centerY+(.5-contact.footY)*fit.height-.024)<1e-8);
});
test('route ends beside chair, turns before placing pelvis, and never teleports to the seat',async()=>{
  const {createGuildDeskRoute,GUILD_DEMO_WALK_END,GUILD_DEMO_TURN_END,GUILD_DEMO_SIT_END}=await import('../src/shared/guildSeatMotion.mjs');
  const seat={x:1.46,z:1.11},route=createGuildDeskRoute(seat);
  assert.equal(route(1).stage,'walk');
  assert.equal(route(GUILD_DEMO_WALK_END+.1).stage,'turn');
  assert.equal(route(GUILD_DEMO_TURN_END+.1).stage,'sit');
  assert.equal(route(GUILD_DEMO_SIT_END).x,seat.x);
  assert.equal(route(GUILD_DEMO_SIT_END).z,seat.z);
  for(const boundary of [GUILD_DEMO_WALK_END,GUILD_DEMO_TURN_END,GUILD_DEMO_SIT_END]){
    const a=route(boundary-1e-4),b=route(boundary+1e-4);
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.0002);
  }
  assert.equal(route(.03,true,true).stage,'work');
  assert.equal(route(5,false,false).stage,'ready');
});

test('every Guild station has a separate seat and a clear walk, turn and sit route', async()=>{
  const {GUILD_PREVIEW_STATIONS,guildPreviewSeat,createGuildStationRoute}=await import('../src/shared/guildSeatMotion.mjs');
  const names=Object.keys(GUILD_PREVIEW_STATIONS);
  assert.equal(names.length,6);
  assert.equal(new Set(names.map(n=>GUILD_PREVIEW_STATIONS[n].kind)).size,6);
  assert.equal(new Set(names.map(n=>JSON.stringify(guildPreviewSeat(n)))).size,6);
  for(const name of names){
    const route=createGuildStationRoute(name),seat=guildPreviewSeat(name);
    const states=new Set();
    for(let t=0;t<=12;t+=.03){
      const p=route(t);
      states.add(p.stage);
      if(p.stage==='walk')for(const desk of Object.values(GUILD_PREVIEW_STATIONS)){
        assert.ok(Math.abs(p.x-desk.x)>.95||Math.abs(p.z-desk.z)>.60,
          name+' crosses a desk footprint at '+t);
      }
      if(p.stage==='work'){assert.equal(p.x,seat.x);assert.equal(p.z,seat.z);}
    }
    assert.deepEqual([...states],['walk','turn','sit','work'],name);
    const reduced=route(.04,true,true);
    assert.equal(reduced.stage,'work');assert.equal(reduced.x,seat.x);assert.equal(reduced.z,seat.z);
  }
});
