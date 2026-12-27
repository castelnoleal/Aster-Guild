// Original, articulated 2D walk/desk sprites. Browser and Three canvases share this painter.
export const GUILD_ACTORS = {
  Vesper: {kind:'fox', dark:'#4b2138', main:'#a93249', light:'#f97373', trim:'#ffdcaa', skin:'#f3be9a', eye:'#ffd693'},
  Cinder: {kind:'drake', dark:'#342335', main:'#594052', light:'#ef713f', trim:'#f6a853', skin:'#c58364', eye:'#ffb760'},
  Orison: {kind:'sphinx', dark:'#303651', main:'#d39b56', light:'#f4d28e', trim:'#6ca7d1', skin:'#c99261', eye:'#ecbf64'},
  Mirren: {kind:'mask', dark:'#1f414b', main:'#297a81', light:'#7fc8be', trim:'#e0edcf', skin:'#a1d1ba', eye:'#99ebd3'},
  Lyra: {kind:'phoenix', dark:'#50305e', main:'#9b4f99', light:'#ee8ebc', trim:'#ffd98d', skin:'#f1b19b', eye:'#fce7ae'},
  Argus: {kind:'eagle', dark:'#263d5d', main:'#5779a5', light:'#c1d8ed', trim:'#eee5cf', skin:'#dac2ad', eye:'#ffd176'}
};

// Roster order and original poses match the Aster-derived Guild portrait atlas.
const artOrder=['Vesper','Cinder','Orison','Mirren','Lyra','Argus'];
// Presentation-only silhouette paths for Light, Moderate and Full. Coordinates
// are percent of the tile; using the original art directly keeps its face and costume.
const artSilhouettes=[
 ['20,6 28,4 37,24 54,21 66,2 74,9 72,36 82,42 96,32 99,51 96,72 86,84 73,91 46,93 20,89 9,75 11,56 21,42',
  '18,8 25,9 38,24 54,22 65,6 72,12 72,34 82,43 96,30 98,54 97,69 89,82 73,92 46,94 18,90 7,76 12,59 24,47',
  '21,8 33,6 38,17 54,7 69,2 76,17 75,33 88,26 97,32 99,61 94,77 78,91 50,94 22,88 6,77 11,63 23,50'],
 ['12,20 19,15 28,18 13,8 34,10 46,7 39,2 55,5 70,13 78,23 95,29 99,38 94,48 80,49 75,59 85,65 95,78 90,89 59,94 29,93 9,85 11,68 23,56 17,44 21,32',
  '11,15 25,21 28,15 15,5 34,12 48,15 46,4 62,11 73,24 85,29 99,45 92,52 79,52 74,61 92,68 100,80 96,92 54,95 17,92 3,81 6,68 20,59 15,44',
  '22,17 15,4 19,2 28,10 38,7 54,9 70,14 76,6 84,2 84,15 77,27 76,39 69,50 76,59 90,66 98,81 95,93 64,96 29,95 5,89 5,76 21,62 31,57 22,40 20,26'],
 ['12,16 23,7 29,20 45,16 60,20 68,7 82,14 84,30 91,28 98,44 98,73 91,87 63,94 35,95 9,89 3,75 5,49 13,37',
  '17,9 31,5 39,17 55,11 68,5 76,19 78,29 91,35 97,49 98,77 87,88 60,94 33,92 7,84 4,66 9,47 16,37',
  '16,18 23,9 30,17 43,13 56,16 65,7 75,14 77,35 87,23 98,31 99,75 93,88 69,94 42,95 12,89 4,77 6,47 15,37'],
 ['19,11 27,4 36,7 44,3 57,4 68,11 71,22 84,28 79,39 88,50 95,68 89,84 72,91 42,94 17,87 3,75 10,55 21,44 21,35 10,31',
  '19,14 28,10 38,5 58,4 68,11 78,20 82,33 91,46 95,67 90,83 72,92 39,94 14,88 4,76 11,60 18,44 18,33',
  '21,15 30,7 42,4 59,5 71,12 78,25 76,37 85,46 94,67 91,84 72,91 46,94 17,88 5,75 11,58 21,42 20,27'],
 ['26,8 37,6 46,13 60,6 64,12 76,13 81,24 91,29 99,38 86,48 82,58 90,73 97,83 91,91 56,94 22,92 6,83 13,66 24,53 16,38 13,25',
  '20,9 38,8 45,15 56,6 61,10 73,9 76,20 84,30 96,38 87,47 81,59 94,62 100,79 95,91 65,95 35,93 8,88 2,77 11,59 24,53 17,41',
  '17,7 34,11 46,8 53,1 60,5 68,4 75,13 82,24 80,40 83,53 91,61 99,77 94,90 65,95 34,95 7,90 3,78 12,61 20,47 15,31'],
 ['19,12 32,8 36,2 44,8 53,4 60,11 73,13 82,22 85,32 96,40 92,47 75,49 75,58 88,68 96,82 92,90 63,95 37,94 9,88 4,76 11,58 20,47 18,34',
  '15,10 27,11 35,4 43,8 54,2 63,9 74,12 83,22 90,34 99,41 90,48 78,51 79,59 91,68 98,82 95,92 65,95 35,94 7,89 4,77 11,59 17,46 14,29',
  '19,13 32,8 40,2 47,8 56,3 66,11 74,17 79,26 79,39 77,52 91,59 99,75 95,90 63,95 32,95 6,89 3,77 12,61 24,52 20,38 18,25']
].map(forms=>forms.map(mask=>mask.split(' ').map(pair=>pair.split(',').map(Number))));

// Cache each composited layer once. The original atlas bytes remain untouched.
const preparedLayers=new WeakMap();
function preparedAnimeLayer(atlas,row,form,blink){
  const frame=blink?1:0, key=row*6+form*2+frame;
  let layers=preparedLayers.get(atlas);
  if(!layers){layers=new Map();preparedLayers.set(atlas,layers);}
  if(layers.has(key))return layers.get(key);
  const layer=document.createElement('canvas'), size=144;
  layer.width=size;layer.height=size;
  const c=layer.getContext('2d');
  if(!c)return null;
  const cell=atlas.naturalWidth/6;
  c.save();c.beginPath();
  artSilhouettes[row][form].forEach(([x,y],i)=>{
    const a=x*size/100,b=y*size/100;
    if(i===0)c.moveTo(a,b);else c.lineTo(a,b);
  });
  c.closePath();c.clip();
  c.drawImage(atlas,(form*2+frame)*cell,row*cell,cell,cell,0,0,size,size);
  c.restore();
  // Remove only backdrop-coloured pixels connected to the outer margin. This
  // avoids turning the character's dark eyes or red interior clothing into holes.
  try{
    const img=c.getImageData(0,0,size,size),d=img.data,n=size*size;
    const queued=new Uint8Array(n), stack=new Int32Array(n);
    let tail=0;
    const push=i=>{
      if(i<0||i>=n||queued[i])return;
      const p=i*4,r=d[p],g=d[p+1],b=d[p+2];
      if(d[p+3]!==0 && !(r>=35 && r<=107 && g<=17 && b<=26 && r>=g+31))return;
      queued[i]=1;stack[tail++]=i;
    };
    for(let i=0;i<size;i++){push(i);push(n-size+i);push(i*size);push(i*size+size-1);}
    for(let h=0;h<tail;h++){
      const i=stack[h];d[i*4+3]=0;
      if(i%size)push(i-1);if(i%size!==size-1)push(i+1);
      push(i-size);push(i+size);
    }
    c.putImageData(img,0,0);
  }catch{/* The authored vector crop still works in restricted file origins. */}
  // Feather only the bottom edge into the matching animated coat.
  c.globalCompositeOperation='destination-in';
  const alpha=c.createLinearGradient(0,0,0,size);
  alpha.addColorStop(0,'#000');alpha.addColorStop(.82,'#000');alpha.addColorStop(.94,'#000b');alpha.addColorStop(1,'#0000');
  c.fillStyle=alpha;c.fillRect(0,0,size,size);
  c.globalCompositeOperation='source-over';
  layers.set(key,layer);
  return layer;
}

export function guildActorForm(status, liveStatus) {
  return liveStatus==='thinking'||liveStatus==='compacting' ? 2 : status==='working'||status==='error' ? 1 : 0;
}
export function guildAction(state,status,liveStatus) {
  if (state==='away') return 'away';
  if (state==='walking') return 'walk';
  if (status==='error'||liveStatus==='blocked'||liveStatus==='waiting') return 'blocked';
  if (liveStatus==='success') return 'done';
  if (status==='working') return state==='sitting' ? 'work' : 'focus';
  return 'idle';
}

export function paintGuildActor(ctx, name, action, time, facing=1, reduced=false, portraitAtlas=null, requestedForm=0) {
  const p=GUILD_ACTORS[name];
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  if(!p)return;
  const row=artOrder.indexOf(name);
  const form=requestedForm===2 ? 2 : requestedForm===1 ? 1 : 0;
  const authentic=Boolean(portraitAtlas && portraitAtlas.complete && portraitAtlas.naturalWidth && row>=0);
  const human=authentic && form===2;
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

  if(p.kind==='fox'||(!human&&(p.kind==='drake'||p.kind==='mask'))){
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
  if(!authentic)line([[-18,98],[-2,125],[17,98]],p.trim,2.8);
  line([[-18,119],[0,124],[18,119]],p.trim,2.1);
  oval(0,121,4,4,p.light,ink,1.2);

  if(authentic){
    // Distinct skirt, coat, apron and armour panels extend below the original bust.
    if(name==='Vesper'||name==='Mirren'||name==='Lyra'){
      shape([[-17,112],[17,112],[24,140],[7,147],[0,141],[-11,147],[-24,140]],name==='Lyra'?p.dark:p.main);
      line([[-19,137],[-8,141],[0,135],[10,142],[19,138]],p.trim,1.4);
      if(name==='Vesper') for(const [x,y] of [[-13,133],[14,130],[6,140]]){
        for(const [dx,dy] of [[0,-2],[2,0],[0,2],[-2,0]])oval(x+dx,y+dy,1.3,1.3,'#ffb5ba');
      }
      if(name==='Mirren')line([[-18,134],[-11,126],[-5,133],[1,127],[9,135],[17,130]],p.light,1.5);
      if(name==='Lyra')for(const x of [-15,0,15])shape([[x,120],[x+4,128],[x,138],[x-4,129]],p.trim,null);
    }else if(name==='Cinder'){
      shape([[-13,109],[13,111],[17,140],[-15,140]],'#734333');
      line([[-12,112],[-13,138],[15,138]],'#e1a16c',1.2);
      shape([[-8,124],[7,124],[6,134],[-7,134]],'#975d3e');
      oval(-9,115,1.8,1.8,p.trim);oval(9,115,1.8,1.8,p.trim);
    }else if(name==='Orison'){
      shape([[-16,110],[15,110],[19,144],[-19,144]],'#ece5cc');
      shape([[-5,112],[7,112],[8,145],[-7,145]],'#31598b');
      line([[-18,138],[17,138]],'#daa556',1.8);
    }else if(name==='Argus'){
      for(const y of [112,121,130])shape([[-19,y],[0,y-3],[19,y],[15,y+8],[0,y+6],[-15,y+8]],y===121?p.dark:p.main);
      line([[-15,133],[0,130],[15,133]],p.light,2);
    }
  }


  if(authentic){
    rotated(work?7:0,55,work?.12:focus?-.07:tail*.032,()=>{
      const portrait=preparedAnimeLayer(portraitAtlas,row,form,blink);
      if(portrait)ctx.drawImage(portrait,-46,-55,92,106);
    });
  } else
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

  arm(23,work?1.00+tap:walk?swing*.32:done?1.02:focus?.4:.1,false);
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
