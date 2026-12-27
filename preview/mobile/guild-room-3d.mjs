import { guildSeatFit } from "../../src/shared/guildSeatMotion.mjs";
/* Original Guild room scene for the standalone preview. Bundled locally with Three.js. */
import {
  BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, SRGBColorSpace,
  Vector3, WebGLRenderer
} from 'three';

export function createGuildRoom(container, vesperCanvas, workerCanvas) {
  let r;
  try { r=new WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:true}); }
  catch { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
  r.shadowMap.enabled=true; r.shadowMap.type=PCFShadowMap; r.shadowMap.autoUpdate=false;
  r.domElement.className='guild-room-webgl';
  r.domElement.setAttribute('aria-hidden','true');
  const scene=new Scene();scene.background=new Color('#291d29');
  const camera=new OrthographicCamera(-4,4,3,-3,.1,40);
  camera.position.set(8.05,8.05,8.75);camera.lookAt(0,.35,.17);camera.updateMatrixWorld(true);
  const light=new DirectionalLight('#ffd5ab',2.12);
  light.position.set(-4,8,5);light.castShadow=true;light.shadow.mapSize.set(1024,1024);
  Object.assign(light.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.4,far:20});
  light.shadow.bias=-.0002;light.shadow.normalBias=.025;light.shadow.radius=2.5;
  scene.add(light,new HemisphereLight('#ffe4d2','#5c4565',2.05));
  const edge=new DirectionalLight('#e6b9f2',.35);edge.position.set(4,5,-6);scene.add(edge);
  const mats=new Map(), geometries=new Map();
  function material(color,emissive=''){
    const key=color+emissive;
    if(!mats.has(key))mats.set(key,new MeshStandardMaterial({color,roughness:.8,...(emissive?{emissive,emissiveIntensity:.45}:{})}));
    return mats.get(key);
  }
  function box(parent,x,y,z,w,h,d,color,emissive=''){
    const geoKey=[w,h,d].join(':');
    if(!geometries.has(geoKey))geometries.set(geoKey,new BoxGeometry(w,h,d));
    const m=new Mesh(geometries.get(geoKey),material(color,emissive));
    m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=h>.025;parent.add(m);return m;
  }
  const floor=new Group();scene.add(floor);
  box(floor,0,-.20,.12,6.75,.32,5.24,'#473141');
  box(floor,0,-.065,.12,6.67,.14,5.17,'#886051');
  const woods=['#996c58','#946653','#a57660','#ab7b64','#a0725d'];
  for(let z=0;z<10;z++)for(let x=0;x<9;x++){
    const width=.730;
    box(floor,-3.30+width/2+x*width,-.005,-2.42+.249+z*.505,width-.016,.013,.492,woods[(x*3+z*7)%woods.length]);
  }
  box(floor,0,-.030,2.72,6.75,.08,.065,'#bc866b');
  box(floor,3.37,-.030,.12,.06,.08,5.22,'#bc866b');
  // Cut-away walls and wainscot keep the table surfaces readable.
  box(scene,0,.91,-2.47,6.72,1.82,.17,'#745564');
  box(scene,-3.31,.91,.10,.17,1.82,5.15,'#795a68');
  box(scene,0,.26,-2.36,6.57,.51,.07,'#604055');
  box(scene,-3.19,.26,.12,.07,.51,5.01,'#64808a');
  box(scene,0,.53,-2.31,6.57,.065,.105,'#ae7e73');
  box(scene,-3.16,.53,.11,.095,.065,5.01,'#aa7e73');
  box(scene,0,1.83,-2.47,6.72,.09,.26,'#a57b7c');
  box(scene,-3.31,1.83,.11,.26,.09,5.15,'#a57b7c');
  // A modest bookcase and a single brass crest, no floating stage decoration.
  const shelf=new Group();shelf.position.set(-1.96,0,-2.11);scene.add(shelf);
  box(shelf,0,.59,.03,1.26,1.19,.26,'#593b41');
  box(shelf,0,.62,-.13,1.31,1.24,.08,'#462d38');
  const papers=['#db9b76','#a975a7','#75939a','#c3a77e','#a35f6e'];
  for(const h of [.27,.61,.96]){
    box(shelf,0,h,.20,1.28,.075,.37,'#85574c');
    for(let i=0;i<6;i++)box(shelf,-.47+i*.17,h+.113+((i+1)%2)*.022,.153,.10,.18+((i+1)%2)*.044,.14,papers[(i+Math.round(h*10))%5]);
  }
  box(scene,.67,1.23,-2.35,1.14,.66,.06,'#3b303d');
  box(scene,.67,1.23,-2.31,1.02,.54,.018,'#895c69');
  const sigil=box(scene,.67,1.23,-2.29,.30,.30,.020,'#e4af75');sigil.rotation.z=Math.PI/4;
  box(scene,.67,1.23,-2.272,.11,.32,.018,'#f7d19d');
  box(scene,.67,1.23,-2.271,.32,.11,.018,'#f7d19d');
  const rug=new Group();rug.position.set(-.03,0,.30);scene.add(rug);
  box(rug,0,.006,0,2.2,.013,1.12,'#6d3f55');
  box(rug,0,.014,0,2.07,.009,.99,'#bd7d72');
  box(rug,0,.019,0,1.94,.009,.87,'#7c4860');
  const stitch=box(rug,0,.026,0,.48,.005,.48,'#aa686b');stitch.rotation.y=Math.PI/4;

  const tableH=.69;
  function worktable(cx,cz){
    const g=new Group();g.position.set(cx,0,cz);scene.add(g);
    // Four legs are under the surface, with a clear approach on the chair side.
    for(const x of [-.70,.70])for(const z of [-.35,.35]){
      box(g,x,.32,z,.092,.62,.091,'#6a443e');box(g,x,.043,z,.108,.072,.104,'#3e3039');
    }
    box(g,0,.593,0,1.61,.122,.78,'#623e42');
    box(g,0,.679,0,1.76,.073,1.00,'#a07259');
    box(g,0,.716,0,1.67,.027,.915,'#c28a69');
    box(g,0,.635,.502,1.67,.055,.021,'#b38a69');
    return g;
  }
  function chair(cx,cz,color){
    const g=new Group();g.position.set(cx,0,cz);scene.add(g);
    for(const x of [-.223,.223])for(const z of [-.21,.21]){
      box(g,x,.192,z,.055,.385,.055,'#664441');
    }
    box(g,0,.377,0,.52,.087,.50,'#81564a');
    box(g,0,.435,-.004,.485,.075,.441,color);
    for(const x of [-.218,.218])box(g,x,.537,.225,.05,.381,.059,'#6e4c4d');
    box(g,0,.653,.229,.48,.151,.067,color);
    box(g,0,.729,.228,.50,.039,.074,'#ac7765');
    return g;
  }
  function lamp(parent,x,z){
    box(parent,x,tableH+.062,z,.20,.05,.20,'#6c4945');
    box(parent,x,tableH+.196,z,.038,.28,.04,'#724b45');
    box(parent,x,tableH+.34,z,.245,.16,.19,'#d99876');
    box(parent,x,tableH+.26,z,.201,.039,.151,'#ffca86','#fec083');
  }
  function book(parent,x,z,shade){
    const g=new Group();g.position.set(x,tableH+.062,z);g.rotation.y=.12;parent.add(g);
    box(g,0,0,0,.34,.044,.243,shade);
    box(g,0,.028,.008,.313,.029,.209,'#fbdec6');
    box(g,0,.047,0,.35,.011,.249,shade);return g;
  }
  function vase(parent,x,z){
    box(parent,x,tableH+.066,z,.15,.072,.141,'#c8847d');
    for(const [i,angle] of [-.41,.2,.47].entries()){
      const sprig=box(parent,x+angle*.09,tableH+.16+i*.021,z,.028,.16,.025,i===1?'#a3a671':'#829077');
      sprig.rotation.z=angle;
    }
  }
  const v={x:-1.52,z:-.98}, w={x:1.32,z:.17};
  const deskV=worktable(v.x,v.z), deskW=worktable(w.x,w.z);
  const chairV=chair(v.x,v.z+.80,'#9f5b70'), chairW=chair(w.x+.14,w.z+.92,'#7b667f');
  lamp(deskV,-.59,-.243);book(deskV,.10,.06,'#a05c63');vase(deskV,.65,-.28);
  const ledgerPage=box(deskV,.30,tableH+.065,.086,.225,.011,.190,'#f6d3b1');ledgerPage.rotation.y=-.18;
  const quill=box(deskV,.36,tableH+.088,.04,.049,.019,.276,'#db9876');quill.rotation.y=.46;
  lamp(deskW,-.62,-.285);
  const groups={screen:new Group(),paper:new Group(),camera:new Group()};
  for(const g of Object.values(groups))deskW.add(g);
  const screen=groups.screen;
  box(screen,.06,tableH+.046,-.24,.32,.035,.20,'#353441');
  box(screen,.06,tableH+.118,-.262,.075,.148,.055,'#42404c');
  box(screen,.06,tableH+.307,-.26,.565,.34,.056,'#403b4d');
  box(screen,.06,tableH+.31,-.225,.501,.272,.013,'#425b61','#335f61');
  for(let i=0;i<5;i++)box(screen,.015-(i%2)*.031,tableH+.386-i*.036,-.213,.31-(i%3)*.043,.013,.009,
    ['#f3bb9e','#c3e1d4','#e8c887'][i%3],'#526f71');
  box(screen,.055,tableH+.058,.125,.405,.033,.15,'#514052');
  const keys=[];
  for(let y=0;y<3;y++)for(let x=0;x<9;x++)keys.push(box(screen,-.108+x*.04,tableH+.080,.077+y*.044,
    .027,.014,.025,'#bc96a4'));
  box(screen,.409,tableH+.062,.12,.104,.056,.134,'#716076');
  box(screen,.58,tableH+.049,-.28,.13,.044,.15,'#926c75');
  book(groups.paper,-.04,.10,'#8f6380');
  const writingLeft=box(groups.paper,-.055,tableH+.078,.102,.25,.013,.205,'#e6c5aa');
  const writingRight=box(groups.paper,.195,tableH+.080,.102,.25,.014,.205,'#f5ddbf');
  writingLeft.rotation.y=.04;writingRight.rotation.y=-.06;
  const pen=box(groups.paper,.30,tableH+.099,.115,.03,.027,.19,'#ad6e79');pen.rotation.y=.41;
  book(groups.paper,.55,-.18,'#836784');
  box(groups.camera,.12,tableH+.064,-.13,.32,.06,.29,'#645467');
  box(groups.camera,.12,tableH+.185,-.13,.08,.205,.08,'#725d72');
  box(groups.camera,.12,tableH+.315,-.136,.35,.21,.163,'#62617c');
  box(groups.camera,.12,tableH+.315,-.032,.159,.128,.108,'#a1b6ba');
  box(groups.camera,.12,tableH+.316,.032,.113,.092,.04,'#5b7189','#47667e');
  book(groups.camera,.45,.146,'#95849a');

  function actor(canvas){
    const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
    texture.generateMipmaps=false;
    const mesh=new Mesh(new PlaneGeometry(1.36,1.7),new MeshBasicMaterial({map:texture,alphaTest:.18,transparent:true,depthWrite:true}));
    mesh.castShadow=false;scene.add(mesh);
    const shadow=new Mesh(new PlaneGeometry(.54,.35),new MeshBasicMaterial({color:'#39232e',opacity:.20,transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;scene.add(shadow);
    return {mesh,texture,shadow};
  }
  const va=actor(vesperCanvas), wa=actor(workerCanvas);
  const vector=new Vector3();
  function place(sprite,x,z,visible,contact=null,sit=0){
    sprite.mesh.visible=visible;sprite.shadow.visible=visible;
    const yaw=Math.atan2(camera.position.x-x,camera.position.z-z);
    // Anchor actual hips to the cushion and soles to the floor. The artwork
    // has real seated knees; scaling from the anatomical segment preserves it.
    const fit=contact?guildSeatFit(contact,.466,.024):null;
    const height=fit?.height??(1.70-.27*sit), width=fit?.width??1.36;
    const cy=fit?.centerY??(height*.483+.022);
    const right=fit?.centerRight??0;
    sprite.mesh.scale.set(width/1.36,height/1.70,1);
    sprite.mesh.position.set(x+Math.cos(yaw)*right,cy,z-Math.sin(yaw)*right);
    sprite.mesh.rotation.set(0,yaw,0);
    sprite.shadow.position.set(x,.029,z);
    sprite.texture.needsUpdate=true;
  }
  function positionHotspot(node,x,y,z){
    if(!node)return;
    vector.set(x,y,z).project(camera);
    node.style.left=((vector.x+1)*50)+'%';node.style.top=((1-vector.y)*50)+'%';
  }
  let width=0,height=0, previousType='', lastKey=-1, dirty=true;
  container.append(r.domElement);
  container.classList.add('room-live');
  r.domElement.addEventListener('webglcontextlost',()=>{container.classList.remove('room-live');r.domElement.hidden=true;r.domElement.style.display='none';});
  function render(state){
    if(r.domElement.hidden)return;
    const wpx=container.clientWidth,hpx=container.clientHeight;
    if(!wpx||!hpx)return;
    if(wpx!==width||hpx!==height){
      width=wpx;height=hpx;
      const span=4.58;
      camera.left=-span;camera.right=span;camera.top=span*hpx/wpx;camera.bottom=-camera.top;
      camera.updateProjectionMatrix();r.setSize(wpx,hpx,false);dirty=true;
      positionHotspot(container.querySelector('#ledgerSpot'),v.x,.78,v.z+.04);
      positionHotspot(container.querySelector('#benchSpot'),w.x,.82,w.z+.03);
    }
    const {elapsed,walking,mode,focus,reduced}=state;
    const kind=focus==='Cinder'?'screen':focus==='Argus'?'camera':'paper';
    if(previousType!==kind){
      for(const [k,g] of Object.entries(groups))g.visible=k===kind;
      previousType=kind;dirty=true;
    }
    if(lastKey>=0)keys[lastKey].material=material('#bc96a4');
    lastKey=!reduced&&mode==='work'&&kind==='screen'?Math.floor(elapsed*6)%keys.length:-1;
    if(lastKey>=0)keys[lastKey].material=material('#f4c38a','#c3805c');
    pen.rotation.y=.41+(!reduced&&mode==='work'?Math.sin(elapsed*4)*.12:0);
    const seatZ=w.z+.94, seatX=w.x+.14, vesperSitting=state.vesperSitting;
    const j=state.journey;
    place(va,vesperSitting?v.x:v.x-.40,vesperSitting?v.z+.84:v.z+1.01,
      focus!=='Vesper',state.vesperContact);
    place(wa,j.x,j.z,true,state.workerContact,j.sit);
    // The chair does not chase a moving actor. It is at the destination
    // before the turn, and its cushion shares the same anchor as the hips.
    chairV.position.z=v.z+.84;
    chairW.position.set(seatX,0,seatZ);
    r.shadowMap.needsUpdate=dirty;
    r.render(scene,camera);dirty=false;
  }
  return {render};
}
