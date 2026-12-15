/* BOBO V9 visual layer. Puzzle state and the input loop live in index.html. */
const assetStatus = Object.create(null);
const loading = new THREE.LoadingManager();
const gltf = new THREE.GLTFLoader(loading);
const textures = new THREE.TextureLoader(loading);
const assetJobs = [];
const objects = [];
function interact(mesh,id,name) {
  mesh.userData.id=id; mesh.userData.name=name; objects.push(mesh); return mesh;
}
function tracked(id,loader,url,onLoad) {
  assetStatus[id]='loading';
  assetJobs.push(new Promise(resolve=>{
    const fail=error=>{assetStatus[id]='failed';console.error('BOBO asset:',id,error);resolve(false)};
    loader.load(url,result=>{
      try {onLoad(result);assetStatus[id]='ready';resolve(true)}
      catch(error){fail(error)}
    },undefined,fail);
  }));
}
function materialTexture(id,source,u,v,isColor) {
  const tex = new THREE.Texture();
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(u,v);
  if(isColor) tex.encoding=THREE.sRGBEncoding;
  tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());
  tracked(id,textures,'assets/textures/'+source+'.jpg',loaded=>{
    tex.image=source==='rug-color'?wovenRug(loaded.image):loaded.image;tex.needsUpdate=true;
  });
  return tex;
}
const mat=(color,roughness=.66,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.30});
const antique=mat(0x8c6338,.46,.35),trim=mat(0x432c24,.64),panels=mat(0x211818,.75),bronze=mat(0xb78a4e,.44,.49);
function box(w,h,d,x,y,z,material,shadow=false) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.castShadow=shadow;scene.add(mesh);
  return mesh;
}
function wovenRug(source) {
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=720;
  const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0,960,720);
  ctx.fillStyle='#371b3985';ctx.fillRect(0,0,960,720);
  for(const [pad,lw,c] of [[12,12,'#251725'],[27,4,'#927454'],[40,2,'#a08463'],[57,7,'#231522'],[72,1.5,'#8a7163']]){
     ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.strokeRect(pad,pad,960-pad*2,720-pad*2);
  }
  ctx.strokeStyle='#c2a17b99';ctx.lineWidth=2.1;
  function diamond(x,y,w,h){
    ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+w,y);ctx.lineTo(x,y+h);ctx.lineTo(x-w,y);ctx.closePath();ctx.stroke();
  }
  for(let x=64;x<920;x+=32){diamond(x,48,9,4);diamond(x,672,9,4)}
  for(let y=74;y<665;y+=28){diamond(48,y,4,9);diamond(912,y,4,9)}
  for(const [x,y] of [[220,360],[480,360],[740,360]]){
    for(let i=0;i<4;i++)diamond(x,y,99-i*15,68-i*11);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      diamond(x+Math.cos(a)*47,y+Math.sin(a)*30,6,5);
    }
  }
  ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.26;
  ctx.drawImage(source,0,0,960,720);
  return canvas;
}
function pbr(source,u,v,color,roughness) {
  return new THREE.MeshStandardMaterial({
    color,roughness,envMapIntensity:.26,
    map: materialTexture(source+'Color',source+'-color',u,v,true),
    normalMap: materialTexture(source+'Normal',source+'-normal',u,v,false),
    normalScale:new THREE.Vector2(.55,.55)
  });
}
const plaster=pbr('wall',2,1,0x546477,.94);
const floor=pbr('floor',3,3,0x927256,.80);
const rug=pbr('rug',1,1,0x907373,.98);
box(12,.17,15,0,-.095,0,floor);
box(.22,4.8,15,-6,2.4,0,plaster);
box(.22,4.8,15,6,2.4,0,plaster);
box(12,4.8,.22,0,2.4,-7.5,plaster);
box(12,4.8,.22,0,2.4,7.6,plaster);
box(12,.2,15,0,4.87,0,panels);
// Wainscot and coving visually frame the original room.
for(const x of [-5.86,5.86]){
 for(const y of [.09,1.04,4.57])box(.18,.12,14.9,x,y,0,trim);
 for(let z=-6.25;z<7.2;z+=2.5){
   box(.12,.89,2.39,x,.49,z,panels);
   for(const off of [-1.08,1.08])box(.18,.8,.055,x,.49,z+off,trim);
 }
}
for(const z of [-7.35,7.44]){
 for(const y of [.09,1.04,4.57])box(11.92,.12,.18,0,y,z,trim);
 for(let x=-5;x<5.1;x+=2)box(1.93,.9,.12,x,.5,z,panels);
}
for(const z of [-6.5,-3.25,0,3.25,6.5])box(11.95,.23,.25,0,4.61,z,trim);
box(4.8,.024,3.55,2.72,.009,1.30,rug);
for(const x of [.30,5.14])box(.025,.023,3.60,x,.014,1.30,trim);
for(const z of [-.48,3.08])box(4.86,.023,.025,2.72,.014,z,trim);

function spotlight(color,power,xyz,look,angle,shadows=false) {
  const s=new THREE.SpotLight(color,power,22,angle,.63,1);
  s.position.set(...xyz);s.target.position.set(...look);
  s.castShadow=shadows;
  if(shadows){const n=touch?512:1024;s.shadow.mapSize.set(n,n);s.shadow.bias=-.00035;s.shadow.normalBias=.018}
  scene.add(s,s.target); return s;
}
// A small baked reflection rig lets the brass and iron read as metal.
const reflections=new THREE.Scene();
reflections.background=new THREE.Color(0x182130);
for(const [color,power,x,y,z] of [[0xffcea2,1.4,-2,1.7,1],[0x8caeff,1.05,1,1,-2],[0x44516b,.7,2,1,2]]){
 const c=new THREE.Color(color).multiplyScalar(power);
 const softbox=new THREE.Mesh(new THREE.SphereGeometry(.82,12,8),new THREE.MeshBasicMaterial({color:c}));
 softbox.position.set(x,y,z);reflections.add(softbox);
}
const roomReflections=new THREE.PMREMGenerator(r);
scene.environment=roomReflections.fromScene(reflections,.13,.1,12).texture;
roomReflections.dispose();
reflections.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
function point(color,power,x,y,z,distance) {
  const s=new THREE.PointLight(color,power,distance,1.25);
  s.position.set(x,y,z);scene.add(s);
}
scene.add(new THREE.HemisphereLight(0x9bbcf3,0x674733,.36));
spotlight(0x85b5ff,1.85,[-.35,4.25,-7.11],[1.2,.25,-.3],.77,true);
spotlight(0xffb779,.93,[1,4.28,1.5],[.4,.55,-.7],.92,!touch);
spotlight(0xffba70,1.12,[-1.7,2.65,-2.6],[0,1.18,-4.8],.5);
spotlight(0xffbc81,2.0,[-3.8,2.12,-3.85],[-2.55,.77,-3.5],.91);
spotlight(0xffd8ac,1.75,[3.83,4.48,-5.65],[3.8,2.82,-7.02],.42);
point(0xffbd83,.85,0,3.7,0,11);
spotlight(0xffd09e,.64,[.4,3.16,1.3],[0,3.85,0],.4);
point(0xb2c8f8,.52,3.9,2.25,2.7,7);
point(0xf0a669,.67,-1.9,2.4,5.4,8);

const starCanvas=document.createElement('canvas');
starCanvas.width=1024;starCanvas.height=768;
const skyCtx=starCanvas.getContext('2d');
skyCtx.fillStyle='#040916';skyCtx.fillRect(0,0,1024,768);
let seed=911;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
for(let i=0;i<149;i++){
 const x=rand()*1024,y=340+Math.sin(x/205)*175+(rand()-.5)*160,rad=32+rand()*113;
 const g=skyCtx.createRadialGradient(x,y,0,x,y,rad);
 g.addColorStop(0,i%4?'rgba(47,87,156,.15)':'rgba(141,83,139,.095)');g.addColorStop(1,'transparent');
 skyCtx.fillStyle=g;skyCtx.fillRect(x-rad,y-rad,2*rad,2*rad);
}
for(let i=0;i<2000;i++){
 skyCtx.fillStyle='rgba(221,238,255,'+(rand()*.85)+')';
 skyCtx.beginPath();skyCtx.arc(rand()*1024,rand()*768,rand()*1.35+.17,0,Math.PI*2);skyCtx.fill();
}
const moonGlow=skyCtx.createRadialGradient(790,170,28,782,171,111);
moonGlow.addColorStop(0,'#a7c9fc47');moonGlow.addColorStop(1,'#a7c9fc00');
skyCtx.fillStyle=moonGlow;skyCtx.fillRect(670,57,231,227);
const lunar=skyCtx.createLinearGradient(750,147,833,202);
lunar.addColorStop(0,'#f0f3e4');lunar.addColorStop(1,'#7195cc');
skyCtx.fillStyle=lunar;skyCtx.beginPath();skyCtx.arc(790,170,44,0,Math.PI*2);skyCtx.fill();
const skyMap=new THREE.CanvasTexture(starCanvas);skyMap.encoding=THREE.sRGBEncoding;
box(4.62,3.29,.025,0,2.70,-7.27,new THREE.MeshBasicMaterial({map:skyMap,toneMapped:false}));
for(const x of [-2.36,-.78,.78,2.36])box(.09,3.42,.14,x,2.7,-7.16,trim);
for(const y of [1.01,2.29,4.39])box(4.82,.095,.17,0,y,-7.155,trim);
box(4.97,.13,.31,0,.96,-7.08,antique);

const model = (id,file,placements,size,angle=0,opts={}) => tracked(id,gltf,'assets/models/'+file+'.glb',g=>{
 for(const where of placements) {
  const instance=new THREE.Group();
  const art=g.scene.clone(true);
  art.rotation.set(0,angle,opts.roll||0);
  instance.add(art);
  instance.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(instance),d=b.getSize(new THREE.Vector3());
  if(!(d.x>0&&d.y>0&&d.z>0))throw Error('Empty model');
  if(typeof size==='number')instance.scale.multiplyScalar(size/Math.max(d.x,d.y,d.z));
  else {
   const a=size.map((x,i)=>x===null?null:x/[d.x,d.y,d.z][i]);
   const uniform=a.find(x=>x!==null);
   const s=a.map(x=>x??uniform);
   instance.scale.set(...s);
  }
  instance.updateMatrixWorld(true);
  const scaled=new THREE.Box3().setFromObject(instance),c=scaled.getCenter(new THREE.Vector3());
  instance.position.set(where[0]-c.x,where[1]-(opts.ceiling?scaled.max.y:scaled.min.y),where[2]-c.z);
  instance.name=id;
  instance.traverse(o=>{
   if(!o.isMesh)return;
   o.castShadow=opts.shadow!==false;o.receiveShadow=true;
   if(!o.geometry.hasAttribute('normal'))o.geometry.computeVertexNormals();
   if(opts.brass)o.material=bronze;
   else for(const m of [].concat(o.material||[]))if(m.isMeshStandardMaterial)m.envMapIntensity=.35;
   if(opts.interaction)interact(o,...opts.interaction);
  });
  scene.add(instance);
 }
});
model('shelves','bookshelf',[[-5.45,0,-4.1],[-5.45,0,-1.15],[-5.45,0,1.8]],[.72,3.84,2.66],Math.PI/2);
model('books','books',[[-5.28,1.20,-4.1],[-5.30,1.2,-1.2],[-5.3,1.21,1.8],[-3.57,1.08,-4.09]],[.28,.32,.69],Math.PI/2,{shadow:false});
model('desk','desk',[[-2.9,0,-3.8]],[2.95,1.08,1.45]);
model('chair','chair',[[-3,0,-5.18]],.94,Math.PI);
model('deskLamp','desk-lamp',[[-3.97,1.065,-4.13]],.84,-Math.PI/3);
model('sofa','sofa',[[3.8,0,2]],[2.79,1.28,1.25],Math.PI);
model('coffeeTable','coffee-table',[[3.7,0,.1]],[1.52,.71,1.08]);
model('chandelier','chandelier',[[0,4.75,0]],1.50,0,{ceiling:true,shadow:false});
model('frame','portrait-frame',[[3.8,1.60,-7.16]],[1.77,2.38,.16],0,{roll:Math.PI/2});
model('armillary','armillary',[[0,0,-4.8]],2.10,0,{brass:true,interaction:['astro','星轨仪']});
model('musicBox','music-box',[[3.7,.71,.1]],.68,Math.PI,{interaction:['music','音乐盒']});
model('letter','letter',[[-2.8,1.081,-3.65]],.57,-.17,{interaction:['letter','未寄出的信']});
model('safe','safe',[[3.8,0,-5.5]],[1.70,1.34,.73],0,{interaction:['safe','保险柜']});
model('exit','exit-door',[[0,0,7.25]],[1.96,3.22,.33],Math.PI,{interaction:['door','出口']});
const portrait='assets/textures/bobo-portrait.jpg';
const portraitMaterial=new THREE.MeshStandardMaterial({
 color:0xffffff,roughness:.94,emissive:0x523c2e,emissiveIntensity:.18,envMapIntensity:.25,side:THREE.FrontSide
});
const picture=new THREE.Mesh(new THREE.PlaneGeometry(1.49,1.99),portraitMaterial);
picture.position.set(3.8,2.79,-7.05);scene.add(picture);
interact(picture,'portrait','BOBO 的肖像');
tracked('portrait',textures,portrait,t=>{
 t.encoding=THREE.sRGBEncoding;portraitMaterial.map=t;
 portraitMaterial.emissiveMap=t;portraitMaterial.needsUpdate=true;
});

Promise.all(assetJobs).then(results=>{
 const failed=Object.entries(assetStatus).filter(([,s])=>s==='failed').map(([id])=>id);
 document.body.dataset.assets=failed.length?'failed':'ready';
 document.getElementById('asset-progress').textContent=failed.length?
   '部分场景资源未载入，请刷新重试。':'';
 document.getElementById('start').disabled=failed.length>0;
});
