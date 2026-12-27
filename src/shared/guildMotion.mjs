// Original, articulated 2D walk/desk sprites. Browser and Three canvases share this painter.
export const GUILD_ACTORS = {
  Vesper: {kind:'fox', dark:'#4b2138', main:'#a93249', light:'#f97373', trim:'#ffdcaa', skin:'#f3be9a', eye:'#ffd693'},
  Cinder: {kind:'drake', dark:'#342335', main:'#594052', light:'#ef713f', trim:'#f6a853', skin:'#c58364', eye:'#ffb760'},
  Orison: {kind:'sphinx', dark:'#303651', main:'#d39b56', light:'#f4d28e', trim:'#6ca7d1', skin:'#c99261', eye:'#ecbf64'},
  Mirren: {kind:'mask', dark:'#1f414b', main:'#297a81', light:'#7fc8be', trim:'#e0edcf', skin:'#a1d1ba', eye:'#99ebd3'},
  Lyra: {kind:'phoenix', dark:'#50305e', main:'#9b4f99', light:'#ee8ebc', trim:'#ffd98d', skin:'#f1b19b', eye:'#fce7ae'},
  Argus: {kind:'eagle', dark:'#263d5d', main:'#5779a5', light:'#c1d8ed', trim:'#eee5cf', skin:'#dac2ad', eye:'#ffd176'}
};

export function guildAction(state,status,liveStatus) {
  if (state==='away') return 'away';
  if (state==='walking') return 'walk';
  if (status==='error'||liveStatus==='blocked'||liveStatus==='waiting') return 'blocked';
  if (liveStatus==='success') return 'done';
  if (status==='working') return state==='sitting' ? 'work' : 'focus';
  return 'idle';
}

export function paintGuildActor(ctx, name, action, time, facing=1, reduced=false) {
  const p=GUILD_ACTORS[name];
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  if(!p)return;
  const walk=action==='walk', work=action==='work', focus=action==='focus', done=action==='done', away=action==='away';
  const t=reduced ? 0 : time;
  const swing=reduced ? 0 : Math.sin(t*11);
  const tail=reduced ? 0 : Math.sin(t*4);
  const bob=reduced ? 0 : walk ? -Math.abs(Math.sin(t*11))*6 : work ? Math.sin(t*6)*1.3 : Math.sin(t*2.25)*1.4;
  const blink=!reduced && t%4.7>4.53;
  const ink='#231423';
  function shape(points,fill,stroke=ink,width=2.1) {
    ctx.beginPath();ctx.moveTo(...points[0]); points.slice(1).forEach(v=>ctx.lineTo(...v));ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke();}
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=2) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function line(coords,fill,w=1.8){
    ctx.beginPath();ctx.moveTo(...coords[0]);coords.slice(1).forEach(v=>ctx.lineTo(...v));
    ctx.strokeStyle=fill;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  }
  function rotated(x,y,a,fn){ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore();}
  ctx.save();
  ctx.scale(ctx.canvas.width/144,ctx.canvas.height/180);ctx.translate(72,0);
  ctx.scale(facing<0?-1:1,1);
  if(away)ctx.globalAlpha=.55;
  ctx.translate(0,bob+(work?11:0));

  if(p.kind==='fox'||p.kind==='drake'||p.kind==='mask'){
    rotated(13,115,tail*.18,()=>{
      if(p.kind==='fox'){
        shape([[0,15],[15,7],[27,-5],[37,-34],[45,-23],[42,-6],[34,9],[23,19],[7,22]],p.main);
        shape([[29,-10],[37,-34],[45,-23],[42,-6],[37,0]],p.trim);
        line([[17,11],[25,5],[30,-1]],p.light,3);
      }else if(p.kind==='drake'){
        shape([[0,17],[15,12],[27,3],[36,-10],[34,-20],[45,-14],[45,-5],[40,9],[30,17],[12,25]],p.main);
        shape([[30,1],[35,-10],[33,-20],[42,-16],[44,-9],[40,-5]],p.light);
      }else{
        shape([[2,16],[18,11],[29,3],[36,-10],[40,-2],[33,9],[23,16],[8,21]],p.light);
      }
    });
  }
  if(['sphinx','phoenix','eagle'].includes(p.kind)){
    for(const dir of [-1,1]){
      ctx.save();ctx.scale(dir,1);rotated(8,92,tail*(p.kind==='phoenix'?.1:.045),()=>{
        shape([[0,22],[10,-5],[23,-22],[42,-30],[37,-13],[48,-19],[42,-1],[46,-5],[37,11],[27,19],[14,27]],p.dark);
        shape([[4,20],[13,-4],[24,-19],[38,-26],[33,-11],[44,-15],[37,0],[40,0],[33,10],[21,19]],p.main);
        shape([[13,4],[24,-14],[38,-26],[34,-15],[23,-3],[26,-2],[18,10]],p.light);
        line([[10,17],[22,8],[32,-2]],p.trim,1.1);
      });ctx.restore();
    }
  }

  const leg=(x,a)=>rotated(x,126,a,()=>{
    shape([[-7,0],[8,0],[7,24],[9,35],[1,38],[-8,35],[-7,23]],p.dark);
    shape([[-7,29],[8,30],[11,37],[7,40],[-10,40],[-10,34]],ink);
    line([[-6,32],[6,33]],p.light,2.1);
  });
  leg(-9,work?-0.47:walk?swing*.61:0);
  leg(11,work?0.56:walk?-swing*.58:0);
  const arm=(x,a,far)=>rotated(x,91,a,()=>{
    shape([[-5,-4],[7,-3],[9,12],[6,26],[-4,28],[-7,15]],far?p.dark:p.main);
    line([[-5,18],[6,17]],p.trim,2.1);
    oval(0,29,4.3,5.2,p.skin,ink,1.3);
  });
  const tap=reduced ? 0 : Math.sin(t*18)*.15;
  arm(-23,work?-1.03+tap:walk?-swing*.32:done?-.72:focus?-.36:-.08,true);
  shape([[-17,78],[15,78],[24,91],[19,106],[20,124],[10,134],[-12,133],[-21,124],[-18,104],[-25,93]],p.main);
  shape([[-6,83],[6,83],[14,92],[7,111],[-1,128],[-6,109],[-14,92]],p.dark,null);
  line([[-18,98],[-2,125],[17,98]],p.trim,2.8);
  line([[-18,119],[0,124],[18,119]],p.trim,2.1);
  oval(0,121,4,4,p.light,ink,1.2);
  arm(23,work?1.00+tap:walk?swing*.32:done?1.02:focus?.4:.1,false);

  rotated(work?9:0,60,work?.15:focus?-.08:tail*.035,()=>{
    shape([[-31,-14],[-27,-33],[-12,-39],[8,-40],[27,-29],[31,-11],[29,6],[20,15],[-16,14],[-29,6]],p.dark);
    if(p.kind==='fox'||p.kind==='drake'||p.kind==='sphinx'){
      shape([[-29,-19],[-35,-52],[-23,-46],[-12,-33],[-7,-25]],p.main);
      shape([[12,-32],[30,-51],[32,-51],[34,-37],[29,-22],[20,-21]],p.main);
      shape([[-30,-45],[-19,-32],[-24,-24]],p.light,null);
      shape([[29,-45],[27,-29],[20,-29]],p.light,null);
    }
    if(p.kind==='phoenix'||p.kind==='eagle'){
      shape([[-28,-19],[-39,-42],[-23,-37],[-30,-50],[-10,-42],[-1,-56],[8,-43],[20,-48],[26,-37],[32,-32]],p.light);
    }
    shape([[-25,-23],[-17,-29],[5,-31],[21,-25],[27,-13],[27,-1],[17,12],[5,19],[-7,18],[-20,11],[-27,-1]],p.skin);
    if(p.kind==='fox'||p.kind==='sphinx'||p.kind==='drake'){
      shape([[-27,-18],[-19,-26],[-7,-30],[10,-28],[24,-19],[26,-6],[15,0],[10,8],[-9,7],[-23,0]],p.main,null);
      shape([[-19,4],[-9,0],[-1,4],[7,0],[23,3],[14,12],[5,16],[-7,16]],p.kind==='drake'?p.light:p.trim,null);
      oval(3,3,4.5,2.8,ink);
    }else if(p.kind==='phoenix'||p.kind==='eagle'){
      shape([[-26,-23],[-5,-31],[14,-27],[25,-15],[26,-7],[15,-1],[1,-3],[-10,6],[-25,-1]],p.light,null);
      shape([[9,-2],[24,-5],[34,-1],[27,8],[20,8],[12,5]],p.trim);
    }
    if(p.kind==='mask'){
      shape([[-28,-19],[-23,-31],[-10,-36],[8,-33],[3,-25],[-6,-18],[-15,-8],[-20,7],[-28,10]],p.light);
      shape([[4,-31],[20,-31],[29,-23],[22,-14],[15,-8],[11,-14]],p.trim);
      line([[19,-25],[22,-21]],p.dark,2);
    }
    if(p.kind==='sphinx'){
      shape([[-27,-22],[-16,-31],[17,-31],[28,-20],[13,-24],[0,-21],[-16,-25]],p.trim);
      oval(0,-25,4.4,4.4,p.light,ink,1.4);
    }
    for(const x of [-11,13]){
      if(blink||away){line([[x-3,-8],[x+4,-8]],ink,1.7);}
      else{
        shape([[x-5,-9],[x-1,-12],[x+5,-11],[x+6,-7],[x+1,-5],[x-4,-6]],'#fff1df',ink,1.7);
        oval(x+1,-8.6,2.6,3,p.eye);oval(x+1.1,-8.8,1.35,2.1,ink);oval(x,-9.7,.75,.75,'#fff');
      }
    }
    line([[-3,10],[2,11],[7,9]],ink,1.1);
  });

  if(work||focus){
    const book=name==='Orison'||name==='Vesper', quill=name==='Lyra'||name==='Mirren';
    if(book){
      shape([[-18,116],[-2,116],[6,121],[20,115],[23,122],[6,130],[-12,127]],'#efe0bc');
      line([[-2,118],[6,122],[6,127]],'#a47743',1.3);
    }else if(quill){
      shape([[7,123],[16,103],[29,97],[26,105],[15,113]],p.trim);
      line([[4,131],[17,106]],p.light);
    }else if(name==='Argus'){
      shape([[10,108],[22,108],[25,111],[24,122],[10,123],[7,120],[7,111]],p.dark);
      oval(16,115,4.7,4.3,p.light,ink,1.6);
    }else{
      shape([[-1,111],[24,110],[27,120],[2,122]],p.dark);
      line([[4,114],[20,113]],p.light,1.6);
    }
  }
  if(done){for(const [x,y] of [[-38,39],[36,25],[43,58]]){const delta=tail*2;shape([[x,y-5+delta],[x+2,y+delta],[x+6,y+2+delta],[x+2,y+4+delta],[x,y+8+delta],[x-2,y+4+delta],[x-5,y+2+delta],[x-2,y+delta]],p.trim,null);}}
  if(action==='blocked'){
    // Amber pause marker, not a false work animation.
    oval(39,39,10,10,'#f5ba6f',ink);
    line([[36,35],[36,43]],ink,2.2);line([[42,35],[42,43]],ink,2.2);
  }
  ctx.restore();
}
