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

export function drawGumihoTails(ctx, form, action, seconds, reduced=false) {
  const high=form!==0;
  const base=high?'#ece1de':'#a74450',inner=high?'#b6a5b7':'#722e43',tip=high?'#f9eee5':'#ffdec6';
  const y=113, swing=reduced?0:Math.sin(seconds*(action==='walk'?4.8:2.2));
  // Visually distinct, countable tips: exactly nine individually anchored tails.
  for(let i=0;i<9;i++){
    const a=(i-4)*.345, xx=Math.sin(a)*(i%2?67:65), yy=i===4?-8:y-Math.cos(a)*(i%2?94:92);
    const sw=swing*(i-4)*1.1;
    ctx.beginPath();ctx.moveTo(0,y);
    if(i===4){
      ctx.bezierCurveTo(-10,y-14,-13,yy+20,2,yy);
      ctx.bezierCurveTo(11,yy+15,12,y-23,1,y-4);
    }else{
      const sign=Math.sign(xx);
      ctx.bezierCurveTo(xx*.36,y+12,xx*.90+sw+sign*6,yy+21,xx+sw,yy);
      ctx.bezierCurveTo(xx*.58+sw-sign*5,yy+1,xx*.20,y-15,-2,y-4);
    }
    ctx.closePath();ctx.fillStyle=base;ctx.fill();ctx.lineWidth=1.1;ctx.strokeStyle=inner;ctx.stroke();
    ctx.beginPath();ctx.moveTo(xx+sw,yy);
    if(i===4){ctx.quadraticCurveTo(8,yy+13,6,yy+20);ctx.quadraticCurveTo(-6,yy+17,xx+sw,yy);}
    else {ctx.quadraticCurveTo(xx*.93+sw,yy+17,xx*.79+sw,yy+21);ctx.quadraticCurveTo(xx*.59+sw,yy+10,xx+sw,yy);}
    ctx.fillStyle=tip;ctx.fill();
  }
}

export function paintGuildTurnaround(ctx,atlas,name,form,direction,action,seconds,reduced=false,seatedAtlas=null,preferSeat=false) {
  if(!atlas?.complete || atlas.naturalWidth!==480 || atlas.naturalHeight!==2592)return false;
  const frame=guildTurnaroundFrame(name,form,direction);
  const seat=(preferSeat||action==='work')&&seatedAtlas?.complete&&seatedAtlas.naturalWidth===480&&seatedAtlas.naturalHeight===2592;
  if(seat)atlas=seatedAtlas;
  if(!frame)return false;
  const [sw,sh]=TURN_CELL,sx=frame.col*sw,sy=frame.row*sh;
  const moving=action==='walk'&&!reduced, working=action==='work'||action==='focus';
  // A planted-foot step pair, sampled from the same illustrated silhouette.
  const phase=reduced?0:seconds*11.5;
  const step=Math.sin(phase), opposite=Math.sin(phase+Math.PI);
  const bounce=moving?Math.abs(Math.sin(phase)) * -3:reduced||seat?0:Math.sin(seconds*2.3)*.9;
  const w=104,h=seat?128:158,y=174-h;
  const pose=action==='work'&&!seat?15:0;
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.save();ctx.scale(ctx.canvas.width/144,ctx.canvas.height/180);
  ctx.translate(72,y+pose+bounce);ctx.scale(frame.flip?-1:1,1);
  if(name==='Vesper')drawGumihoTails(ctx,form,action,seconds,reduced);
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
