import { guildFootContact } from "./guildSeatMotion.mjs";
// Full-body anime art: five authored views plus reflected opposite views.
export const TURN_NAMES=['Vesper','Cinder','Orison','Mirren','Lyra','Argus'];
export const TURN_CELL=[96,144];
export const TURN_LABELS=['Front','Front ¾ right','Right profile','Back ¾ right','Back','Back ¾ left','Left profile','Front ¾ left'];

export function directionForGuildAngle(angle) {
  return ((Math.round(angle/(Math.PI/4))%8)+8)%8;
}
export function guildTurnaroundFrame(name, form, direction) {
  const row=TURN_NAMES.indexOf(name);
  if(row<0)return null;
  const d=((direction%8)+8)%8;
  return {row:row*3+Math.min(2,Math.max(0,form|0)), col:d>4?8-d:d, flip:d>4};
}

const guildContactCache=new WeakMap();
export function guildSpriteContacts(atlas,name,form,direction) {
  const frame=guildTurnaroundFrame(name,form,direction);
  if(!atlas?.complete||!frame)return {hipX:.5,hipY:.743,footY:.944};
  let found=guildContactCache.get(atlas);
  if(!found){found=new Map();guildContactCache.set(atlas,found);}
  const id=frame.row*5+frame.col;
  if(!found.has(id)){
    const scratch=document.createElement('canvas');scratch.width=96;scratch.height=144;
    const painter=scratch.getContext('2d',{willReadFrequently:true});
    let top=44,sole=141,hipX=.5,hipY=112;
    try{
      painter.drawImage(atlas,frame.col*96,frame.row*144,96,144,0,0,96,144);
      const data=painter.getImageData(0,0,96,144).data;
      top=144;sole=0;
      for(let y=0;y<144;y++)for(let x=0;x<96;x++)if(data[(y*96+x)*4+3]>155){
        top=Math.min(top,y);sole=Math.max(sole,y);
      }
      if(sole-top<35){top=44;sole=141;}
      // The pelvis is just below the bent upper thigh; constrain the
      // measurement to the torso instead of including an outstretched wing.
      const proportion={Vesper:.693,Cinder:.696,Orison:.700,Mirren:.712,Lyra:.703,Argus:.698}[name]??.70;
      hipY=top+(sole-top)*proportion;
      let sum=0,count=0;
      for(let y=Math.round(hipY)-4;y<=Math.round(hipY)+4;y++)for(let x=26;x<70;x++)if(data[(y*96+x)*4+3]>155){
        sum+=x;count++;
      }
      if(count)hipX=.5+((sum/count-48)*(104/96))/144;
      if(frame.col===2||frame.col===3)hipX-=.032;
    }catch{/* Use the anatomically safe defaults for restricted file origins. */}
    found.set(id,{hipX,hipY:(10+164*hipY/144)/180,footY:(10+164*sole/144)/180});
  }
  const info=found.get(id);
  return frame.flip?{...info,hipX:1-info.hipX}:info;
}

export function guildTailTarget(action,seated=false) {
  return seated || action==='work'||action==='walk'||action==='away' ? 0 : 1;
}

export function advanceGuildTails(value,target,delta,reduced=false) {
  if(reduced)return target;
  const gain=1-Math.exp(-Math.max(0,Math.min(delta,.15))*(target>value?3.4:5.0));
  const next=value+(target-value)*gain;
  return Math.abs(next-target)<.004?target:next;
}

export function drawGumihoTails(ctx,form,action,seconds,reduced=false,spread=0) {
  const white=form!==0;
  const y=119, p=Math.max(0,Math.min(1,spread));
  const flow=reduced?0:Math.sin(seconds*2);
  const stem=white?'#877987':'#692f3b',bright=white?'#f6eeea':'#e18779';
  // The nine-tail silhouette gathers into one fox tail as she sits or walks.
  const layers=p<.055?[4]:[0,8,1,7,2,6,3,5,4];
  for(const i of layers){
    const index=i-4;
    if(index && p<.16+Math.abs(index)*.038)continue;
    const length=55+Math.sin(i*1.64)*7;
    const sweep=.70*(1-p)+index*.17*p;
    const phaseWiggle=reduced?0:Math.sin(seconds*2.45-i*.48)*(.15+1.65*p);
    const x=17+Math.sin(sweep)*length+flow*1.25+phaseWiggle;
    const yp=y-Math.cos(sweep)*length-(index===0?3:0);
    const main=ctx.createLinearGradient(0,y,x,yp);
    main.addColorStop(0,stem);main.addColorStop(.53,white?'#d6c5cc':'#b95c61');
    main.addColorStop(.85,bright);main.addColorStop(1,white?'#fff6e8':'#fbd8b6');
    const width=index===0?8:6.7, root=-4+index*.30*p;
    ctx.save();
    ctx.globalAlpha*=index===0?1:Math.min(1,(p-.13-Math.abs(index)*.036)*2.25);
    ctx.beginPath();ctx.moveTo(root,y);
    ctx.bezierCurveTo(x*.31,y+12,x+width+4,yp+length*.46,x,yp);
    ctx.bezierCurveTo(x-width*.68,yp+length*.21,x*.22,y-length*.21,root-2,y-5);
    ctx.closePath();ctx.fillStyle=main;ctx.fill();ctx.strokeStyle=stem;ctx.lineWidth=.72;ctx.stroke();
    ctx.restore();
  }
}

export function paintGuildTurnaround(ctx,atlas,name,form,direction,action,seconds,reduced=false,seatedAtlas=null,preferSeat=false,tailSpread=0,worldDistance=null) {
  if(!atlas?.complete || atlas.naturalWidth!==480 || atlas.naturalHeight!==2592)return false;
  const frame=guildTurnaroundFrame(name,form,direction);
  const seat=(preferSeat||action==='work')&&seatedAtlas?.complete&&seatedAtlas.naturalWidth===480&&seatedAtlas.naturalHeight===2592;
  if(seat)atlas=seatedAtlas;
  if(!frame)return false;
  const [sw,sh]=TURN_CELL,sx=frame.col*sw,sy=frame.row*sh;
  const moving=action==='walk'&&!reduced, working=action==='work'||action==='focus';
  // A planted-foot step pair, sampled from the same illustrated silhouette.
  const stride=typeof worldDistance==='number' ? worldDistance : seconds*1.3;
  const left=guildFootContact(stride,0),right=guildFootContact(stride,1);
  const bounce=moving?-(left.lift+right.lift)*1.25:reduced||seat?0:Math.sin(seconds*2.3)*.55;
  const w=104,h=seat?164:158,y=174-h;
  const pose=action==='work'&&!seat?15:0;
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.save();ctx.scale(ctx.canvas.width/144,ctx.canvas.height/180);
  ctx.translate(72,y+pose+bounce);ctx.scale(frame.flip?-1:1,1);
  if(name==='Vesper')drawGumihoTails(ctx,form,action,seconds,reduced,tailSpread);
  if(action==='away')ctx.globalAlpha=.5;
  const dx=-w/2;
  if(moving){
    // Feather the split into the tunic/cloak. Lower-quarter layers alternate
    // heel lift and stride; the torso remains a single coherent illustration.
    const skirt=Math.round(sh*.76), torsoH=skirt*h/sh;
    const cutPad=3;
    const feet=(isLeft,contact)=>{
      const a=isLeft?0:sw/2;
      const bottom=contact.lift*5.4, shift=contact.offset*([15,75,106,75,15][frame.col]??15);
      ctx.save();ctx.translate(shift,-bottom);
      ctx.drawImage(atlas,sx+a,sy+skirt-cutPad,sw/2,sh-skirt+cutPad,
        dx+(a/sw)*w,torsoH-cutPad*h/sh,w/2,(sh-skirt+cutPad)*h/sh);
      ctx.restore();
    };
    if(left.planted){feet(true,left);feet(false,right);}else{feet(false,right);feet(true,left);}
    ctx.drawImage(atlas,sx,sy,sw,skirt,dx,0,w,torsoH);
  }else if(working){
    // Keep the hips anchored while the shoulders lean toward the desk.
    const nod=seat||reduced?0:Math.sin(seconds*4)*.009;
    ctx.save();ctx.translate(0,h*.57);ctx.rotate((frame.col===0||frame.col===4)?.018:.083+nod);ctx.translate(0,-h*.57);
    if(action==='work'&&!seat){
      const knees=Math.round(sh*.72), kneesY=h*knees/sh;
      ctx.drawImage(atlas,sx,sy,sw,knees,dx,0,w,kneesY);
      const shinH=(h-kneesY)*.64, tuck=frame.col===2?3:0;
      ctx.drawImage(atlas,sx,sy+knees,sw,sh-knees,dx+tuck,kneesY,w,shinH);
    }else ctx.drawImage(atlas,sx,sy,sw,sh,dx,0,w,h);
    ctx.restore();
    if(!seat&&frame.col!==4){
      const px=frame.col===0?18:29, py=h*.60, accent={Vesper:'#ffc891',Cinder:'#ffb362',Orison:'#f9d68e',Mirren:'#9de0d4',Lyra:'#eeb6e4',Argus:'#a7d8fc'}[name];
      ctx.strokeStyle='#251622';ctx.fillStyle=name==='Cinder'?'#434648':'#e4c39a';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(px-7,py);ctx.lineTo(px+13,py-3);ctx.lineTo(px+17,py+4);ctx.lineTo(px-4,py+7);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle=accent;ctx.lineWidth=1.4;
      const tap=reduced?0:Math.sin(seconds*13)*2;
      ctx.beginPath();ctx.moveTo(px-2+tap,py+2);ctx.lineTo(px+10+tap,py-1);ctx.stroke();
    }
  }else{
    ctx.drawImage(atlas,sx,sy,sw,sh,dx,0,w,h);
  }
  if(action==='blocked'||action==='done'){
    ctx.fillStyle=action==='blocked'?'#e8af6f':'#f7de97';ctx.strokeStyle='#3b262a';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(39,18,8,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#3b262a';
    ctx.beginPath();
    if(action==='blocked'){ctx.moveTo(37,15);ctx.lineTo(37,21);ctx.moveTo(41,15);ctx.lineTo(41,21);}
    else {ctx.moveTo(35,18);ctx.lineTo(38,21);ctx.lineTo(43,15);}
    ctx.stroke();
  }
  ctx.restore();
  return true;
}
