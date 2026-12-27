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

export function paintGuildTurnaround(ctx,atlas,name,form,direction,action,seconds,reduced=false) {
  if(!atlas?.complete || atlas.naturalWidth!==480 || atlas.naturalHeight!==2592)return false;
  const frame=guildTurnaroundFrame(name,form,direction);
  if(!frame)return false;
  const [sw,sh]=TURN_CELL,sx=frame.col*sw,sy=frame.row*sh;
  const moving=action==='walk'&&!reduced, working=action==='work'||action==='focus';
  // A planted-foot step pair, sampled from the same illustrated silhouette.
  const phase=reduced?0:seconds*11.5;
  const step=Math.sin(phase), opposite=Math.sin(phase+Math.PI);
  const bounce=moving?Math.abs(Math.sin(phase)) * -3:reduced?0:Math.sin(seconds*2.3)*.9;
  const w=104,h=158,y=174-h;
  const pose=action==='work'?15:0;
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.save();ctx.scale(ctx.canvas.width/144,ctx.canvas.height/180);
  ctx.translate(72,y+pose+bounce);ctx.scale(frame.flip?-1:1,1);
  if(action==='away')ctx.globalAlpha=.5;
  const dx=-w/2;
  if(moving){
    // Feather the split into the tunic/cloak. Lower-quarter layers alternate
    // heel lift and stride; the torso remains a single coherent illustration.
    const skirt=Math.round(sh*.76), torsoH=skirt*h/sh;
    const cutPad=3;
    const feet=(left,p)=>{
      const a=left?0:sw/2;
      const bottom=(Math.max(0,p)*5), shift=p*(frame.col===2?5:2.4);
      ctx.save();ctx.translate(shift,-bottom);
      ctx.drawImage(atlas,sx+a,sy+skirt-cutPad,sw/2,sh-skirt+cutPad,
        dx+(a/sw)*w,torsoH-cutPad*h/sh,w/2,(sh-skirt+cutPad)*h/sh);
      ctx.restore();
    };
    if(step<0){feet(true,step);feet(false,opposite);}else{feet(false,opposite);feet(true,step);}
    ctx.drawImage(atlas,sx,sy,sw,skirt,dx,0,w,torsoH);
  }else if(working){
    // Keep the hips anchored while the shoulders lean toward the desk.
    const nod=reduced?0:Math.sin(seconds*9)*.025;
    ctx.save();ctx.translate(0,h*.57);ctx.rotate((frame.col===0||frame.col===4)?.018:.083+nod);ctx.translate(0,-h*.57);
    if(action==='work'){
      const knees=Math.round(sh*.72), kneesY=h*knees/sh;
      ctx.drawImage(atlas,sx,sy,sw,knees,dx,0,w,kneesY);
      const shinH=(h-kneesY)*.64, tuck=frame.col===2?3:0;
      ctx.drawImage(atlas,sx,sy+knees,sw,sh-knees,dx+tuck,kneesY,w,shinH);
    }else ctx.drawImage(atlas,sx,sy,sw,sh,dx,0,w,h);
    ctx.restore();
    if(frame.col!==4){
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
