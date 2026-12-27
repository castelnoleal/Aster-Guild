import { guildSeatFit, GUILD_PREVIEW_STATIONS, guildPreviewSeat } from "../../src/shared/guildSeatMotion.mjs";
/* Original Guild room scene for the standalone preview. Bundled locally with Three.js. */
import {
  BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, SRGBColorSpace,
  Vector3, WebGLRenderer
} from 'three';

export function createGuildRoom(container, workerCanvas, rosterCanvases) {
  let r;
  try { r=new WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:true}); }
  catch { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
  r.shadowMap.enabled=true; r.shadowMap.type=PCFShadowMap; r.shadowMap.autoUpdate=false;
  r.domElement.className='guild-room-webgl';
  r.domElement.setAttribute('aria-hidden','true');
  const scene=new Scene();scene.background=new Color('#291d29');
  const camera=new OrthographicCamera(-4,4,3,-3,.1,40);
  camera.position.set(8.6,10.5,10.5);camera.lookAt(0,.36,.28);camera.updateMatrixWorld(true);
  const light=new DirectionalLight('#ffd5ab',2.12);
  light.position.set(-4,8,5);light.castShadow=true;light.shadow.mapSize.set(1024,1024);
  Object.assign(light.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.4,far:23});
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
  box(floor,0,-.20,.09,8.9,.32,7.13,'#473141');
  box(floor,0,-.065,.09,8.82,.14,7.04,'#886051');
  const woods=['#996c58','#946653','#a57660','#ab7b64','#a0725d'];
  for(let z=0;z<14;z++)for(let x=0;x<3;x++){
    const width=2.928;
    box(floor,-4.38+width/2+x*width,-.005,-3.42+.249+z*.501,width-.012,.013,.490,woods[(x*3+z*7)%woods.length]);
  }
  box(floor,0,-.030,3.65,8.9,.08,.06,'#bc866b');
  box(floor,4.45,-.030,.09,.06,.08,7.13,'#bc866b');
  box(scene,0,.75,-3.46,8.86,1.50,.16,'#745564');
  box(scene,-4.39,.75,.07,.16,1.50,7.10,'#795a68');
  box(scene,0,.24,-3.35,8.69,.47,.07,'#604055');
  box(scene,-4.28,.24,.11,.07,.47,6.88,'#64808a');
  box(scene,0,.49,-3.33,8.69,.057,.105,'#ae7e73');
  box(scene,-4.24,.49,.10,.095,.057,6.88,'#aa7e73');
  box(scene,0,1.52,-3.46,8.88,.08,.24,'#a57b7c');
  box(scene,-4.39,1.52,.08,.24,.08,7.10,'#a57b7c');
  // A modest bookcase and a single brass crest, no floating stage decoration.
  const shelf=new Group();shelf.position.set(-2.80,0,-3.11);scene.add(shelf);
  box(shelf,0,.59,.03,1.26,1.19,.26,'#593b41');
  box(shelf,0,.62,-.13,1.31,1.24,.08,'#462d38');
  const papers=['#db9b76','#a975a7','#75939a','#c3a77e','#a35f6e'];
  for(const h of [.27,.61,.96]){
    box(shelf,0,h,.20,1.28,.075,.37,'#85574c');
    for(let i=0;i<6;i++)box(shelf,-.47+i*.17,h+.113+((i+1)%2)*.022,.153,.10,.18+((i+1)%2)*.044,.14,papers[(i+Math.round(h*10))%5]);
  }
  box(scene,.67,1.13,-3.34,1.14,.66,.06,'#3b303d');
  box(scene,.67,1.13,-3.30,1.02,.54,.018,'#895c69');
  const sigil=box(scene,.67,1.13,-3.28,.30,.30,.020,'#e4af75');sigil.rotation.z=Math.PI/4;
  box(scene,.67,1.13,-3.262,.11,.32,.018,'#f7d19d');
  box(scene,.67,1.13,-3.261,.32,.11,.018,'#f7d19d');
  const rug=new Group();rug.position.set(-.03,0,2.75);scene.add(rug);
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
  const furniture={}, staffNames=Object.keys(GUILD_PREVIEW_STATIONS);
  const palettes={Vesper:'#a75d74',Cinder:'#9d6659',Orison:'#56778a',Mirren:'#598678',Lyra:'#8b628c',Argus:'#67798e'};
  function flat(parent,x,z,w,d,c,y=.060){
    return box(parent,x,tableH+y,z,w,.027,d,c);
  }
  function upright(parent,x,z,w,h,c,glow=''){
    return box(parent,x,tableH+h/2+.048,z,w,h,.060,c,glow);
  }
  for(const name of staffNames) {
    const d=GUILD_PREVIEW_STATIONS[name],s=guildPreviewSeat(name),desk=worktable(d.x,d.z);
    const resting=chair(s.x,s.z,palettes[name]);lamp(desk,-.61,-.27);
    let motion=null,lastKey=-1;
    if(d.kind==='code'){
      flat(desk,.06,-.24,.32,.20,'#353441');
      upright(desk,.06,-.24,.56,.37,'#403b4d');
      box(desk,.06,tableH+.28,-.205,.49,.27,.018,'#426363','#34686a');
      for(let j=0;j<4;j++)box(desk,.022-(j%2)*.038,tableH+.349-j*.036,-.192,.28-(j%3)*.045,.012,.009,
        ['#f8bca0','#c4ead8','#f0ca8c'][j%3],'#5c7780');
      flat(desk,.055,.126,.405,.15,'#514052');
      const keys=[];
      for(let y=0;y<3;y++)for(let x=0;x<9;x++)keys.push(box(desk,-.108+x*.04,tableH+.082,.077+y*.044,.027,.014,.025,'#bc96a4'));
      flat(desk,.41,.13,.104,.134,'#746078');
      motion=(t,active)=>{
        if(lastKey>=0)keys[lastKey].material=material('#bc96a4');
        lastKey=active?Math.floor(t*6)%keys.length:-1;
        if(lastKey>=0)keys[lastKey].material=material('#f4c38a','#c3805c');
      };
    } else if(d.kind==='camera'){
      flat(desk,.10,-.16,.27,.26,'#645467');
      upright(desk,.10,-.16,.07,.23,'#725d72');
      box(desk,.10,tableH+.31,-.16,.34,.20,.17,'#62617c');
      box(desk,.10,tableH+.31,-.051,.16,.133,.115,'#a2b8c0');
      const lens=box(desk,.10,tableH+.31,.02,.11,.09,.034,'#657c98','#435978');
      book(desk,.48,.17,'#95849a');
      motion=(t,active)=>{lens.material=active?material('#9ec4dd','#5f99bf'):material('#657c98','#435978');};
    } else if(d.kind==='stage'){
      upright(desk,.20,-.24,.54,.27,'#4d705e');
      for(let i=0;i<3;i++)box(desk,.04+i*.15,tableH+.208,-.204,.098,.11,.02,['#ebc6a6','#d2e9cd','#b8d9d2'][i]);
      const card=flat(desk,.04,.126,.26,.15,'#ead4b0');
      book(desk,.52,.15,'#8eaa93');
      motion=(t,active)=>{card.rotation.y=active?Math.sin(t*3)*.12:0;};
    } else {
      const colors=d.kind==='study'?['#577c98','#899da1','#e0bd79']:d.kind==='scribe'?['#986499','#c3849a','#d9bb9d']:['#a05c63','#bd8082','#eeceac'];
      book(desk,.48,-.16,colors[0]);book(desk,.55,-.06,colors[1]);
      flat(desk,-.07,.10,.34,.24,colors[1]);
      flat(desk,.016,.117,.39,.20,'#f7dfbd',.083);
      for(let i=0;i<3;i++)flat(desk,.01,.06+i*.039,.27-i*.037,.008,colors[0],.10);
      const quill=box(desk,.294,tableH+.093,.06,.035,.018,.214,colors[2]);quill.rotation.y=.37;
      if(d.kind==='ledger')vase(desk,.60,-.28);
      if(d.kind==='study')upright(desk,.36,-.20,.28,.22,'#d1ae89');
      motion=(t,active)=>{quill.rotation.y=.37+(active?Math.sin(t*4)*.13:0);};
    }
    furniture[name]={desk,resting,motion};
  }

  function actor(canvas){
    const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
    texture.generateMipmaps=false;
    const mesh=new Mesh(new PlaneGeometry(1.36,1.7),new MeshBasicMaterial({map:texture,alphaTest:.18,transparent:true,depthWrite:true}));
    mesh.castShadow=false;scene.add(mesh);
    const shadow=new Mesh(new PlaneGeometry(.54,.35),new MeshBasicMaterial({color:'#39232e',opacity:.20,transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;scene.add(shadow);
    return {mesh,texture,shadow};
  }
  const seatedActors=Object.fromEntries(staffNames.map(n=>[n,actor(rosterCanvases[n])]));
  const wa=actor(workerCanvas);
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
  let width=0,height=0,dirty=true;
  container.append(r.domElement);
  container.classList.add('room-live','guild-six');
  r.domElement.addEventListener('webglcontextlost',()=>{container.classList.remove('room-live','guild-six');r.domElement.hidden=true;r.domElement.style.display='none';});
  function render(state){
    if(r.domElement.hidden)return;
    const wpx=container.clientWidth,hpx=container.clientHeight;
    if(!wpx||!hpx)return;
    if(wpx!==width||hpx!==height){
      width=wpx;height=hpx;
      const span=6.18;
      camera.left=-span;camera.right=span;camera.top=span*hpx/wpx;camera.bottom=-camera.top;
      camera.updateProjectionMatrix();r.setSize(wpx,hpx,false);dirty=true;
      for(const n of staffNames){
        const d=GUILD_PREVIEW_STATIONS[n];
        positionHotspot(container.querySelector('[data-station-anchor="'+n+'"]'),d.x+.57,.85,d.z-.30);
      }
    }
    const {elapsed,mode,focus,reduced,journey:j,started}=state;
    const active=mode==='work'||mode==='focus';
    for(const name of staffNames){
      const home=guildPreviewSeat(name), v=name==='Vesper';
      const idle=seatedActors[name], placeholder=state.stationContacts[name];
      const stand=v&&!state.vesperSitting;
      place(idle,stand?home.x-.43:home.x,stand?home.z+.18:home.z,
        !started||name!==focus,placeholder,0);
      furniture[name].motion?.(elapsed,started&&name===focus&&active&&!reduced);
      const chip=container.querySelector('[data-station-anchor="'+name+'"]');
      if(chip)chip.dataset.active=String(started&&name===focus);
    }
    place(wa,j.x,j.z,started,state.workerContact,j.sit);
    r.shadowMap.needsUpdate=dirty;
    r.render(scene,camera);dirty=false;
  }
  return {render};
}
