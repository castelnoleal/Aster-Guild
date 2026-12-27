// World-space route, stance and anatomical anchors used by the Guild renderers.
const clamp01=x=>Math.max(0,Math.min(1,x));
export const GUILD_STRIDE_METERS=.48;
export const GUILD_DEMO_WALK_END=2.85;
export const GUILD_DEMO_TURN_END=3.18;
export const GUILD_DEMO_SIT_END=3.76;
const ease=x=>x*x*(3-2*x);
const lerp=(a,b,t)=>a+(b-a)*t;

export function wrappedAngle(angle) {
  return Math.atan2(Math.sin(angle),Math.cos(angle));
}
export function guildDeskPose({x,y,w,h},rotation,chairs=[]) {
  const pivotX=x+w/2,pivotY=y+h/2, cos=Math.cos(rotation),sin=Math.sin(rotation);
  const dx=39-w/2,dy=50-h/2;
  const expected={x:pivotX+dx*cos+dy*sin,y:pivotY-dx*sin+dy*cos};
  let chair=null, distance=20;
  for(const c of chairs){
    const d=Math.hypot(c.x-expected.x,c.y-expected.y);
    if(d<distance){distance=d;chair=c;}
  }
  return {...(chair||expected),facing:wrappedAngle(Math.PI+rotation)};
}

// Moves one pose against actual world distance, not against the wall clock.
// During stance, the foot's reverse travel cancels the sprite root advance.
export function guildFootContact(distance,foot) {
  const phase=((distance/GUILD_STRIDE_METERS+(foot?0.5:0))%1+1)%1;
  const stance=.56;
  if(phase<=stance)return {offset:(stance*.5-phase)*GUILD_STRIDE_METERS,lift:0,planted:true};
  const t=(phase-stance)/(1-stance);
  return {offset:(ease(t)-.5)*stance*GUILD_STRIDE_METERS,lift:Math.sin(Math.PI*t),planted:false};
}

export function guildSeatFit(contact, seatHeight, floor=0) {
  const span=Math.max(.12,contact.footY-contact.hipY);
  const height=(seatHeight-floor)/span;
  return {height, width:height*.80, centerY:seatHeight+(contact.hipY-.5)*height,
    centerRight:(.5-contact.hipX)*height*.80};
}

export function createGuildDeskRoute(seat, waypoints=null) {
  // A curved approach goes around the OUTSIDE of the chair, ending beside
  // it. The actor then turns in place and settles into the physical seat.
  const points=[{x:-1.10,z:2.18},{x:.40,z:2.20},{x:seat.x+.84,z:2.18},{x:seat.x+.40,z:seat.z-.10}];
  const cubic=t=>{
    const n=1-t, p=[n*n*n,3*n*n*t,3*n*t*t,t*t*t];
    return {x:p.reduce((sum,v,i)=>sum+v*points[i].x,0),z:p.reduce((sum,v,i)=>sum+v*points[i].z,0)};
  };
  const samples=[];
  const push=p=>{
    const last=samples.at(-1);
    const length=last?Math.hypot(p.x-last.x,p.z-last.z):0;
    if(!last||length>1e-5)samples.push({...p,distance:(last?.distance??0)+length});
  };
  if(waypoints?.length>=2){
    const mix=(a,b,t)=>({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)});
    push(waypoints[0]);
    for(let i=1;i<waypoints.length-1;i++){
      const [a,b,c]=waypoints.slice(i-1,i+2);
      const before=mix(b,a,Math.min(.30,.17/Math.hypot(b.x-a.x,b.z-a.z)));
      const after=mix(b,c,Math.min(.30,.17/Math.hypot(b.x-c.x,b.z-c.z)));
      push(before);
      for(let j=1;j<=10;j++){
        const t=j/10;
        push(mix(mix(before,b,t),mix(b,after,t),t));
      }
    }
    push(waypoints.at(-1));
  }else for(let i=0;i<=72;i++)push(cubic(i/72));
  const end=samples.at(-1), approach=samples.at(-2);
  const heading=Math.atan2(end.x-approach.x,end.z-approach.z);
  const walkEnd=waypoints?Math.max(1.8,end.distance/1.52):GUILD_DEMO_WALK_END;
  const turnEnd=walkEnd+(GUILD_DEMO_TURN_END-GUILD_DEMO_WALK_END);
  const sitEnd=turnEnd+(GUILD_DEMO_SIT_END-GUILD_DEMO_TURN_END);
  function walkAt(distance) {
    const i=samples.findIndex(a=>a.distance>=distance);
    const hi=Math.max(1,i<0?samples.length-1:i), a=samples[hi-1],b=samples[hi];
    const t=clamp01((distance-a.distance)/(b.distance-a.distance||1));
    return {x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),yaw:Math.atan2(b.x-a.x,b.z-a.z)};
  }
  return (time,reduced=false,started=true)=>{
    if(!started)return {stage:'ready',x:end.x,z:end.z,yaw:Math.PI,distance:0,sit:0};
    const t=Math.max(0,time);
    if(reduced||t>=sitEnd)return {stage:'work',x:seat.x,z:seat.z,yaw:Math.PI,distance:end.distance,sit:1};
    if(t<walkEnd){
      const u=clamp01(t/walkEnd);
      // Derivative ramps to zero at both ends without crawling the whole route.
      const ramp=.17;
      const progress=u<ramp ? u*u/(2*ramp*(1-ramp)) : u>1-ramp
        ? 1-(1-u)*(1-u)/(2*ramp*(1-ramp)) : (u-ramp/2)/(1-ramp);
      const d=end.distance*progress;
      return {stage:'walk',...walkAt(d),distance:d,sit:0};
    }
    if(t<turnEnd){
      const u=ease(clamp01((t-walkEnd)/(turnEnd-walkEnd)));
      return {stage:'turn',x:end.x,z:end.z,yaw:heading+wrappedAngle(Math.PI-heading)*u,distance:end.distance,sit:0};
    }
    const sit=ease(clamp01((t-turnEnd)/(sitEnd-turnEnd)));
    return {stage:'sit',x:lerp(end.x,seat.x,sit),z:lerp(end.z,seat.z,sit),yaw:Math.PI,distance:end.distance,sit};
  };
}

// A single coordinate contract for the actual desks, fixed chair cushions,
// navigation waypoints, overlays, and deterministic browser acceptance tests.
export const GUILD_PREVIEW_STATIONS=Object.freeze({
  Vesper:Object.freeze({x:-2.65,z:-1.98,kind:'ledger'}),
  Cinder:Object.freeze({x:-2.65,z:.84,kind:'code'}),
  Orison:Object.freeze({x:0,z:-1.98,kind:'study'}),
  Mirren:Object.freeze({x:2.65,z:-1.98,kind:'stage'}),
  Lyra:Object.freeze({x:0,z:.84,kind:'scribe'}),
  Argus:Object.freeze({x:2.65,z:.84,kind:'camera'})
});
export function guildPreviewSeat(name){
  const desk=GUILD_PREVIEW_STATIONS[name];
  if(!desk)return null;
  return {x:desk.x+.10,z:desk.z+.94};
}
export function createGuildStationRoute(name) {
  const seat=guildPreviewSeat(name);
  if(!seat)return null;
  const aisle=seat.x+1.22, floorZ=3.34;
  const path=[{x:.10,z:floorZ},{x:aisle,z:floorZ},{x:aisle,z:seat.z-.09},{x:seat.x+.42,z:seat.z-.09}];
  return createGuildDeskRoute(seat,path);
}
