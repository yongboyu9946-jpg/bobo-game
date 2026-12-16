/* BOBO V13 rooms I–III. Reworked V12 architecture, original geometry and licensed decor. */
(()=>{"use strict";
const rooms=window.Bobo12Rooms=window.Bobo12Rooms||{};
function atelier(c){
 const {T,scene,add,block}=c, mats=new Map(), geos=new Map(), boxes=[], keep=new Set();
 const m=(color,roughness=.66,metalness=0)=>{
  if(typeof color==="object")return color;
  const k=[color,roughness,metalness].join(",");if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,roughness,metalness}));return mats.get(k);
 };
 const glow=(color,power=.65)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:power,roughness:.45});
 const trans=(color,opacity=.28)=>new T.MeshStandardMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,roughness:.21,metalness:.1});
 const at=(p,o,x=0,y=0,z=0)=>{o.position.set(x,y,z);(p||scene).add(o);return o};
 const g=(x,y,z,p)=>at(p,new T.Group(),x,y,z);
 const geo=(key,make)=>{if(!geos.has(key))geos.set(key,make());return geos.get(key)};
 function b(w,h,d,x,y,z,col,p){const o=at(p,new T.Mesh(geo("b"+[w,h,d],()=>new T.BoxGeometry(w,h,d)),m(col)),x,y,z);boxes.push([o,w,h,d]);return o}
 function cyl(rt,rb,h,x,y,z,col,p,n=20){return at(p,new T.Mesh(geo("c"+[rt,rb,h,n],()=>new T.CylinderGeometry(rt,rb,h,n)),m(col)),x,y,z)}
 function ring(r,t,x,y,z,col,p,n=40){return at(p,new T.Mesh(geo("t"+[r,t,n],()=>new T.TorusGeometry(r,t,8,n)),m(col)),x,y,z)}
 function ball(r,x,y,z,col,p,n=18){return at(p,new T.Mesh(geo("s"+[r,n],()=>new T.SphereGeometry(r,n,12)),m(col)),x,y,z)}
 function rod(r,a,z,col,p){const va=new T.Vector3(...a),vb=new T.Vector3(...z),vv=vb.clone().sub(va), mid=va.clone().lerp(vb,.5),o=cyl(r,r,vv.length(),mid.x,mid.y,mid.z,col,p,10);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vv.normalize());return o}
 function sign(text,w,h,x,y,z,{fg="#f4ebd1",bg=null,size=73,spacing=104,weight=650}={},p){
  const a=document.createElement("canvas");a.width=768;a.height=Math.max(96,Math.round(768*h/w));
  const q=a.getContext("2d");if(bg){q.fillStyle=bg;q.fillRect(0,0,a.width,a.height)}q.fillStyle=fg;
  q.font=weight+" "+size+"px system-ui, sans-serif";q.textAlign="center";q.textBaseline="middle";
  const ls=Array.isArray(text)?text:[text];ls.forEach((s,i)=>q.fillText(s,a.width*.5,a.height*.5+(i-(ls.length-1)*.5)*spacing,a.width*.89));
  const tex=new T.CanvasTexture(a);tex.encoding=T.sRGBEncoding;tex.anisotropy=2;tex.needsUpdate=true;
  return at(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:!bg,depthWrite:!!bg})),x,y,z)
 }
 function point(col,power,x,y,z,d=9){const l=new T.PointLight(col,power,d,1.7);return at(scene,l,x,y,z)}
 function obj(id,object,label,radius=2.15){keep.add(object);add({id,object,label,radius});return object;}
 function batch(...dynamic){
  dynamic.forEach(o=>keep.add(o));scene.updateMatrixWorld(true);
  const buckets=new Map(),unit=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4(),scale=new T.Matrix4();
  for(const a of boxes){
   const o=a[0];if(o.material.transparent)continue;
   let skip=false;for(let p=o;p&&p!==scene;p=p.parent){if(keep.has(p)){skip=true;break;}}
   if(skip)continue;let list=buckets.get(o.material);if(!list){list=[];buckets.set(o.material,list);}list.push(a);
  }
  for(const [material,list] of buckets){
   if(list.length<5)continue;
   const mesh=new T.InstancedMesh(unit,material,list.length);mesh.frustumCulled=false;
   for(let i=0;i<list.length;i++){
    const [o,w,h,d]=list[i];matrix.copy(o.matrixWorld).multiply(scale.makeScale(w,h,d));
    mesh.setMatrixAt(i,matrix);o.parent.remove(o);
   }
   mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);
  }
 }

 function seg(x,y,z,x2,y2,z2,p,col,w=.024){return rod(w,[x,y,z],[x2,y2,z2],col,p)}
 function shelf(w,h,d,x,y,z,frame,panel,p){const w0=g(x,y,z,p);b(w,h,.05,0,h/2,-d/2,panel,w0);for(const s of [-1,1])b(.055,h,d,s*w/2,h/2,0,frame,w0);for(let k=0;k<4;k++)b(w,.06,d,0,.07+k*(h-.07)/3,0,frame,w0);return w0}
 function key(x,y,z,col,p){const o=g(x,y,z,p);ring(.085,.020,0,0,.081,col,o,20).rotation.x=Math.PI/2;
  b(.034,.024,.24,0,0,-.075,col,o);b(.11,.025,.033,.034,0,-.153,col,o);b(.087,.024,.028,.033,0,-.189,col,o);return o}
 function tray(w,h,d,x,y,z,col,p){const o=g(x,y,z,p);b(w,.028,d,0,0,0,col,o);for(const s of [-1,1]){b(w,h,.034,0,h/2,s*d/2,col,o);b(.036,h,d,s*w/2,h/2,0,col,o)}return o}
 function awning(){/* namespace helper reserved */}
 function lock(x,y,z,code,p){
  const o=g(x,y,z,p);const metal=m(0xc5a374,.31,.71),black=m(0x21212a,.42,.56);
  b(.4,.165,.13,0,0,.005,metal,o);b(.351,.121,.018,0,0,.079,black,o);
  const parts=[];
  for(let k=0;k<3;k++){const wheel=g((k-1)*.103,0,.096,o);cyl(.044,.044,.082,0,0,0,metal,wheel,16).rotation.z=Math.PI/2;
   for(let j=0;j<10;j++){const a=j*Math.PI/5, q=g(0,Math.sin(a)*.046,Math.cos(a)*.046,wheel);q.rotation.x=-a;
    sign(j,.07,.028,0,0,.002,{fg:j===code[k]?"#eecf83":"#f6efe2",bg:"#342c22",size:608,weight:780},q);}
   parts.push(wheel);}
  o.userData.parts=parts;o.userData.wheels=parts;return o
 }
 function arch(x,y,z,width,h,col,p){const o=g(x,y,z,p),r=width/2,curve=[];
  for(let i=0;i<=20;i++){const a=Math.PI*i/20;curve.push(new T.Vector3(r*Math.cos(a),h+r*Math.sin(a),0));}
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(curve),24,.092,8,false);at(o,new T.Mesh(tube,m(col)));for(const s of [-1,1]){b(.18,h,.29,s*r,h/2,0,col,o);b(.27,.075,.36,s*r,.06,0,col,o);}return o;}
 function floorBands(x1,x2,z1,z2,colors,y=.004){for(let i=0;i<colors.length;i++){const w=(x2-x1)/colors.length;b(w,.016,z2-z1,x1+w*(i+.5),y,(z1+z2)/2,colors[i]);}}
 function duck(x,y,z){const d=obj('duck',g(x,y,z),'一只小黄鸭',1.87);ball(.101,0,.10,0,0xe9aa20,d).scale.set(1.23,.78,.82);ball(.067,.074,.164,0,0xf8be25,d);cyl(.033,.019,.030,.128,.143,0,0xe27926,d,14).rotation.z=-1.57;for(const q of [-1,1])ball(.009,.105,.174,q*.047,0x242021,d,10);return d}
 function wish(x,y,z,text){const w=obj('wish',g(x,y,z),'没写完的愿望',1.96);b(.28,.015,.17,0,0,0,0xc0a17e,w);const t=sign([text],.26,.15,0,.009,0,{fg:'#47352b',bg:'#e0ca9d',size:99},w);t.rotation.x=-Math.PI/2;return w}
 return {duck,wish,T,scene,block,m,glow,trans,at,g,b,cyl,ring,ball,rod,sign,point,batch,obj,seg,shelf,key,tray,lock,arch,floorBands};
}
rooms[0]=function(c){
 const {duck,wish,T,scene,block,m,glow,at,g,b,cyl,ring,ball,rod,sign,point,batch,obj,seg,key,tray,lock:makeLock,arch}=atelier(c);
 scene.fog=new T.FogExp2(0x211f2b,.035);scene.background=new T.Color(0x14101a);
 const wood=m(0x382623,.47), sand=m(0x947357,.83), trim=m(0x724b36,.5), gold=m(0xb27d42,.28,.74), quartz=m(0xf2bd78,.43), iron=m(0x232024,.31,.73);
 const shades=[0x514034,0x654e3e,0x62493c,0x6d5343,0x5b4438,0x705446]; 
 b(15,.20,16,0,-.13,-.2,0x342c2b);b(15,.15,16,0,6.3,-.2,wood);
 for(let row=0;row<27;row++)for(let i=0;i<9;i++){
  if((i+row)%2===0)continue;const x=-6.7+(i+.5*(row%2))*1.55;if(x>6.65)continue;
  b(1.51,.017,.58,x,.006,-7.8+row*.577,shades[(i*17+row*9+i*row)%shades.length]);
 }
 for(const s of [-1,1]){
  b(.23,6.25,16,s*7.37,3.1,-.2,0x423636);b(.17,1.06,16,s*7.22,.54,-.2,trim);b(.12,.074,16,s*7.09,1.09,-.2,gold);
  for(let k=0;k<6;k++){
   const z=-6.9+k*2.69;b(.09,.82,2.44,s*7.08,.53,z,wood);b(.035,.05,2.14,s*6.98,.2,z,sand);b(.035,.05,2.14,s*6.98,.85,z,sand);
   const windowArch=g(s*7.11,1.46,z);if(s===1&&k===2)obj("ambient-glass",windowArch,"靠近向上爬的雨痕",2.6);windowArch.rotation.y=s<0?Math.PI/2:-Math.PI/2;
   b(1.62,2.61,.06,0,1.26,-.04,0x211e2e,windowArch);arch(0,0,.02,1.63,2.2,sand,windowArch);
   if((k+s+1)%3===0){
    const palette=[0x8166b0,0x445b8f,0x7f393f,0x987055,0x566795], pane=[];
    for(let y=0;y<7;y++)for(let x=0;x<5;x++){const zz=(x-2)*.285;const a=b(.273,.352,.017,zz,.17+y*.355,.017,glow(palette[(y*y+4*x+3*k)%palette.length],.34),windowArch);pane.push(a);}
    for(let j=-2;j<=2;j++)b(.016,2.49,.05,j*.286,1.23,.034,gold,windowArch);
    for(let j=0;j<7;j++)b(1.46,.017,.042,0,.35+j*.355,.04,iron,windowArch);
    point(s>0?0x5b6ab5:0x927aaa,1.2,s*6.25,2.9,z,8);
   }
   b(.28,5.9,.32,s*7,2.95,z-1.28,sand);b(.45,.22,.48,s*6.98,5.8,z-1.28,trim);
  }
 }
 b(15,6.25,.32,0,3.1,7.67,wood);for(const x of [-4.57,4.57])b(5.15,6.22,.38,x,3.1,-7.79,wood);b(4.2,2.75,.38,0,4.84,-7.79,wood);
 for(const s of [-1,1]){b(4.5,.1,.4,s*4.64,3.31,-7.48,gold);b(.1,2.95,.42,s*2.31,1.47,-7.49,trim)}
 const portal=obj("exit",g(0,0,-7.34),"拱门后亮着的灯",2.6);
 const portalMat=glow(0x674783,.48);const aperture=b(2.7,2.99,.04,0,1.48,-.09,portalMat,portal);portal.userData.reveal=aperture;
 arch(0,0,.01,3.12,2.19,sand,portal);arch(0,0,.058,3.39,2.19,wood,portal);
 sign("回家的路",1.97,.32,0,2.38,.07,{fg:"#fed7ac",size:133},portal);
 for(const s of [-1,1])for(let i=0;i<4;i++)ball(.052,s*(1.58+.09*Math.cos(i)),.58+i*.52,.11,gold,portal);
 const stair=g(-4.65,.03,-4.09);cyl(.22,.23,5.75,0,2.87,0,iron,stair);cyl(.91,.98,.12,0,.065,0,wood,stair);cyl(.3,.42,.48,0,.29,0,trim,stair);
 const helix=[];
 for(let i=0;i<29;i++){
  const a=i*Math.PI/13,y=.11+i*.163, arm=g(0,y,0,stair);arm.rotation.y=a;
  b(1.65,.125,.577,1.06,0,0,wood,arm);b(1.6,.018,.047,1.06,.071,.273,gold,arm);
  cyl(.024,.026,.88,1.90,.45,.17,iron,arm,10);ball(.052,1.9,.915,.17,gold,arm,10);
  helix.push(new T.Vector3(1.9*Math.cos(a)+.17*Math.sin(a),y+.94,-1.9*Math.sin(a)+.17*Math.cos(a)));
 }
 at(stair,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(helix),86,.055,8,false),trim));b(4.7,.20,1.26,-4.68,4.69,-6.89,wood);for(let k=0;k<10;k++)b(.06,.83,.06,-6.7+k*.445,5.2,-6.29,iron);
 b(4.68,.08,.1,-4.66,5.62,-6.27,gold);block(-4.65,-4.09,1.42,1.48);
 const rugFrame=g(0,0,2.16);b(2.7,.027,3.3,0,.03,.29,0x412c39,rugFrame);
 const rug=obj("hide",g(0,.047,3.83,rugFrame.parent),"掀开翘起的地毯边角",1.75);
 b(2.68,.032,1.38,0,0,-.65,0x642d46,rug);b(2.72,.028,1.86,0,.044,.366,0x662a44);
 rug.userData.open={axis:"rotation.x",to:1.37};
 for(const o of [rug,rugFrame]){
  const d=o===rug?-.68:-.05,L=o===rug?1.24:2.55;
  for(const s of [-1,1])for(let a=0;a<3;a++)b(.034,.007,L,s*(1.12+a*.058),.022,d,[0xdca86a,0x9a5d59,0x2b3147][a],o);
  for(let i=0;i<6;i++)for(const s of [-1,1]){const q=b(.27,.009,.27,s*.45,.021,d-.43+i*.16,[0x81516c,0x885748,0xac7554][i%3],o);q.rotation.y=Math.PI/4;}
 }
 const clue=obj("clue",key(.28,.068,3.25,gold),"旧黄铜钥匙",1.9);clue.rotation.y=.35;
 const entry=g(4.35,0,1.90);entry.rotation.y=-.55;
 for(const s of [-1,1])for(const f of [-1,1]){const l=cyl(.065,.04,.7,s*.9,.35,f*.28,wood,entry,14);l.rotation.z=s*.12}
 b(2.18,.15,.78,0,.82,0,wood,entry);b(2.1,.33,.69,0,.66,0,trim,entry);for(const s of [-1,1]){b(.95,.23,.08,s*.52,.65,.386,wood,entry);ball(.045,s*.52,.66,.449,gold,entry);}
 block(4.35,1.90,1.12,.49);
 const suitcase=g(.33,.983,0,entry);suitcase.rotation.y=.19;
 const shell=tray(1.05,.133,.53,0,-.13,0,0x513936,suitcase);const lid=g(0,.144,-.276,suitcase);b(1.081,.048,.57,0,0,.276,0x6e5243,lid);lid.userData.open={axis:"rotation.x",to:-1.37};
 for(const s of [-1,1]){b(.073,.286,.546,s*.366,.009,0,0x8c684e,suitcase);b(.075,.305,.043,s*.366,.005,.280,gold,suitcase);}
 const lock=obj("lock",g(0,.036,.289,suitcase),"行李箱的黄铜锁眼",2.55);
 b(.148,.101,.029,0,0,0,gold,lock);cyl(.021,.021,.012,0,.012,.018,iron,lock,15).rotation.x=Math.PI/2;b(.018,.043,.015,0,-.016,.019,iron,lock);lock.userData.keyway=g(0,0,.042,lock);lock.userData.lid=lid;
 const letter=obj("memory",g(-.676,.91,.20,entry),"手写寄存标签和没寄出的信",2.44);letter.rotation.y=-.19;
 b(.51,.016,.34,0,0,0,quartz,letter);for(let i=0;i<4;i++)b(.24-i*.031,.006,.012,-i*.021,.01,-.061+i*.038,0x73615c,letter);cyl(.041,.04,.012,.143,.013,.089,0x852f3e,letter,16);
 const luggageTag=sign(["寄存  ·  B"],.31,.12,.06,.014,-.043,{fg:"#78604e",size:148},letter);luggageTag.rotation.x=-Math.PI/2;
 const clock=g(5.9,0,-4.63);b(.73,2.48,.44,0,1.24,0,trim,clock);b(.52,1.15,.05,0,.85,.231,0x211c23,clock);b(.65,.093,.53,0,.17,.02,wood,clock);
 ring(.29,.047,0,2.24,.251,gold,clock);cyl(.25,.25,.019,0,2.24,.24,quartz,clock).rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;ball(.017,Math.sin(a)*.211,2.24+Math.cos(a)*.211,.263,iron,clock,10)}
 const hand=g(0,2.24,.267,clock);b(.017,.2,.01,0,.069,0,iron,hand);const hour=b(.021,.132,.01,.031,.014,.007,iron,hand);hour.rotation.z=-.82;
 const pend=g(0,1.42,.248,clock);b(.017,.68,.018,0,-.38,0,gold,pend);cyl(.12,.12,.027,0,-.74,0,gold,pend,24).rotation.x=Math.PI/2;
 obj("ambient-clock",clock,"停在同一分钟的落地钟",1.95);block(5.9,-4.63,.42,.43);
 const ch=g(.8,4.81,-2.22);rod(.027,[0,0,0],[0,1.45,0],iron,ch);ring(.84,.044,0,0,0,gold,ch).rotation.x=Math.PI/2;ring(.52,.034,0,-.23,0,iron,ch).rotation.x=Math.PI/2;
 const bulbs=[];for(let i=0;i<12;i++){const a=i*Math.PI/6;const x=Math.cos(a)*.83,z=Math.sin(a)*.83;seg(x,0,z,x*.6,-.24,z*.6,ch,iron);cyl(.048,.07,.17,x,.09,z,quartz,ch,14);bulbs.push(ball(.05,x,.195,z,glow(0xf1a75d,1.6),ch,12));}
 const lightA=point(0xffb97b,5.0,.78,3.29,-2.24,14);point(0xe6a684,2.1,3.88,2.8,3.04,8);point(0x7352bd,3.0,0,2.1,-6.95,8);point(0xe0adc2,2,0,3.4,5.5,12);point(0x7c70c1,2.2,-5.8,3.5,-3.3,9);
 const dust=[];const verts=[];for(let i=0;i<220;i++)verts.push(Math.sin(i*4.173)*6.2,(i*71%179)/33+.34,Math.cos(i*3.719)*7.1);
 const geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(verts,3));
 const particles=at(scene,new T.Points(geom,new T.PointsMaterial({color:0xb28f80,size:.034,opacity:.39,transparent:true,depthWrite:false})));
 batch(ch,lid);
 function premium(o,path,x,y,z,size,turn,done){if(!T.GLTFLoader)return;new T.GLTFLoader().load(path,function(a){if(o.parent){const model=a.scene;model.position.set(x,y,z);model.scale.setScalar(size);model.rotation.y=turn;o.add(model);done?.(model)}},undefined,()=>{})}
 const frame=obj('frame',g(3.37,1.37,2.02),'相框背面',1.9);frame.rotation.x=-.28;
 const bezel=new T.Shape();bezel.moveTo(-.24,-.17);bezel.lineTo(.24,-.17);bezel.lineTo(.24,.17);bezel.lineTo(-.24,.17);bezel.closePath();const h=new T.Path();h.moveTo(-.198,-.127);h.lineTo(-.198,.127);h.lineTo(.198,.127);h.lineTo(.198,-.127);h.closePath();bezel.holes.push(h);
 at(frame,new T.Mesh(new T.ExtrudeGeometry(bezel,{depth:.018,bevelThickness:.014,bevelSize:.012,bevelSegments:2,steps:1}),gold),0,0,0);b(.405,.27,.014,0,0,.006,0x2f2d2b,frame);sign(['回家以后','记得把灯关好'],.367,.238,0,0,-.006,{fg:'#5f4737',bg:'#cfbd9e',size:86},frame);
 premium(frame,'../assets/models/portrait-frame.glb',0,0,.006,.88,0,()=>{frame.children[0].visible=false;frame.children[1].visible=false});
 const music=obj('music',g(-4.9,.81,2.95),'打开古董音乐盒',1.85);
 const pedestal=g(-4.9,0,2.95);b(.77,.077,.58,0,.764,0,trim,pedestal);for(const x of [-.33,.33])for(const z of [-.22,.22])cyl(.026,.039,.70,x,.35,z,wood,pedestal,12);block(-4.9,2.95,.37,.27);
 const ml=g(0,.11,-.137,music);ml.userData.open={axis:'rotation.x',to:-1.22};music.userData.lid=ml;
 const musicLid=b(.416,.047,.298,0,0,.142,wood,ml);for(const x of [-.169,.169])cyl(.026,.027,.015,x,.029,.254,gold,ml,18);
 const main=b(.40,.108,.28,0,.058,0,wood,music);b(.36,.016,.243,0,.122,0,0x44313b,music);
 const drum=cyl(.036,.036,.195,0,.158,.026,gold,music,22);drum.rotation.z=Math.PI/2;for(let i=0;i<13;i++){const t=b(.010,.012,.176,-.142+i*.016,.133,-.005,0xa8a198,music);t.rotation.x=.06}
 premium(music,'../assets/models/music-box.glb',0,.27,0,.27,Math.PI,(o)=>{music.userData.decor=o;o.visible=!music.userData.playing;}); 
 duck(-2.63,.02,-.70);wish(5.62,.12,-3.40,'去看一次极光');
 return {cut(kind){if(kind==="music"){music.userData.playing=true;ml.rotation.x=-1.22;if(music.userData.decor)music.userData.decor.visible=false;}},spawn:[0,6.05,0],bounds:[-6.8,6.8,-7.22,7.2],animate(t,dt){pend.rotation.z=Math.sin(t*2.4)*.22;ch.rotation.y=Math.sin(t*.23)*.045;particles.rotation.y=t*.012;lightA.intensity=4.3+Math.sin(t*.74)*.28;portalMat.emissiveIntensity=.46+.13*Math.sin(t*1.37);}};
};
rooms[1]=function(c){
 const {duck,wish,T,scene,block,m,glow,trans,at,g,b,cyl,ring,ball,rod,sign,point,batch,obj,shelf,tray,lock}=atelier(c);
 scene.fog=new T.FogExp2(0xd8c5a3,.025);scene.background=new T.Color(0xa8cdd7);
 const sun=new T.DirectionalLight(0xffe5b0,1.42);sun.position.set(-12,6,3);scene.add(sun);
 for(let j=0;j<10;j++){const z=-11+j*2.4;const facade=b(.32,3.8,2.32,-10.08,1.9,z,[0xa97662,0xa37656,0xd6a078][j%3]);for(let k=0;k<2;k++)for(let r=0;r<2;r++){const zz=z+(k-.5)*1.04;b(.035,.75,.63,-9.90,1.30+r*1.69,zz,0x526d73);b(.062,.043,.71,-9.87,.91+r*1.69,zz,0xd3bba2)}}
 const sunpatch=new T.MeshBasicMaterial({color:0xffe1ad,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending});
 for(let i=0;i<5;i++){const q=b(3.1,.001,1.67,-4.47,.025,-4.95+i*2.18,sunpatch);q.rotation.y=.17}
 const tileColors=[0x6e9f98,0x759991,0x94aaa1,0x61918a,0x6e9f9a,0x5d8784], dark=m(0x1c3a40,.5),pale=m(0xc4c1a6,.64),pink=m(0x975760,.59),warm=m(0xcaa575,.71),al=m(0x898782,.28,.6), tea=m(0xcc946f,.43),pr=m(0xe8c9ad,.72);
 b(12.7,.19,14.3,0,-.131,-.19,0x23353b);
 for(let z=0;z<14;z++)for(let x=0;x<12;x++){const h=(x+z)%2===0; b(.988,.014,.988,x-5.5,.002,z-7,h?0x857f6c:0x4e716b);}
 b(12.6,.2,14.15,0,3.91,-.19,0x1c2c34);b(12.46,3.73,.2,0,1.87,-7.12,0x315456);
 b(.18,3.73,14.12,6.17,1.87,-.15,dark);b(12.46,3.72,.25,0,1.86,6.82,dark);
 const front=g(-6.12,0,.16);front.rotation.y=Math.PI/2;
 const glass=[[0x8fdad9,.17],[0x98c6df,.11],[0xc0bdc5,.13],[0xd8c4bf,.13]];
 for(let i=0;i<6;i++){const x=-5.58+i*2.20;b(2.1,2.87,.026,x,1.82,-.015,trans(...glass[i%4]),front);
  b(.085,3.7,.13,x-1.105,1.85,.016,dark,front);b(2.2,.085,.13,x,.45,.01,dark,front);b(2.2,.085,.13,x,3.17,.02,dark,front);
  for(let j=0;j<2;j++){const streak=b(.032,1.96+j*.36,.019,x+(j-.5)*.64,1.81,.033,trans(0x9de4e7,.31),front);streak.rotation.z=(j-1)*.12;}
  b(2.2,.16,.41,x,.20,.081,pale,front);
 }
 b(.15,3.7,.15,-6.12,1.85,-6.92,dark);
 const lane=g(-7.43,0,0);b(4.8,.06,16,0,-.055,0,0x101924,lane);b(.36,.10,15,1.42,.006,0,0x687475,lane);
 for(let i=0;i<11;i++){const puddle=cyl(.46,.49,.013,-.27,.006,-6+i*1.2,m(i%2?0x734e60:0x426e82,.33,.23),lane,30);puddle.scale.set(1.64,1,.37);puddle.rotation.y=i*.67;}
 const canopy=b(1.22,.12,12,-6.72,3.49,-.2,0x932f4c);canopy.rotation.z=-.18;
 for(let i=0;i<14;i++)b(1.18,.128,.40,-6.72,3.5,-6.3+i*.876,0xb15f74).rotation.z=-.18;
 point(0x70d4e1,4,-5.46,2.46,1.82,10);point(0xe68bab,4.1,-5.23,2.47,-5.1,9);point(0xf7c28b,4.4,2.31,2.86,-2.38,10);point(0x71bdba,3.1,4.19,2.48,4.5,9);
 const counter=g(2.67,0,-.2);b(1.91,1.05,5.53,0,.525,0,0x536e66,counter);b(2.19,.12,5.71,0,1.09,0,warm,counter);b(.22,.095,5.72,-1.02,1.10,0,pale,counter);
 for(let i=0;i<23;i++)b(.052,.978,.042,-.967,.516,i*.231-2.53,tileColors[i%6],counter);
 b(2.19,.088,.19,0,1.092,-2.75,pale,counter);block(2.67,-.2,1.01,2.86);
 const drawer=obj("hide",tray(.84,.11,.5,-.6,1.027,.99,dark,counter),"拉开收银台下的小票抽屉",2.3);
 drawer.userData.open={axis:"position.x",to:-1.45};b(.07,.248,.62,-.404,.014,0,dark,drawer);b(.065,.025,.24,-.469,.046,0,al,drawer);
 const receipt=obj("clue",g(-1.22,1.056,.99,counter),"卷起来的外带小票",2.13);b(.64,.012,.25,.075,0,0,pr,receipt);
 const paper=sign(["第二杯 / 不另外打包","订单尾号见备注"],.61,.23,.081,.007,.0,{bg:"#e8d6b3",fg:"#362954",size:86,spacing:103},receipt);paper.rotation.x=-Math.PI/2;
 cyl(.026,.027,.27,-.211,0,0,pr,receipt).rotation.x=Math.PI/2;
 const order=g(-.44,1.1,2.06,counter);cyl(.22,.27,.035,0,.026,0,dark,order);
 b(.092,.257,.09,0,.134,.0,al,order).rotation.x=.27;
 const display=g(0,.357,0,order);display.rotation.y=-Math.PI/2;display.rotation.x=-.14;
 b(.6,.42,.048,0,0,0,dark,display);
 sign(["等一杯","21:47"],.52,.342,0,0,.032,{fg:"#e7cdb1",bg:"#23434b",size:121,spacing:161},display);
 const menu=obj("menu",g(-1.37,-.80,3.71),"点单处的电子菜单",2.60);menu.rotation.y=.2;
 for(let i=0;i<3;i++){const mm=g((i-1)*1.27,2.93,0,menu);b(1.18,.71,.06,0,0,0,al,mm);sign([["茶底","乌龙 / 茉莉"],["冰量","正常 / 去冰"],["小料","珍珠 / 椰果"]][i],1.10,.64,0,0,.034,{bg:"#173539",fg:"#f1cdae",size:130,spacing:155},mm);}
 const service=g(5.15,0,-.3);b(1.33,.97,5.7,0,.485,0,0x567772,service);b(1.43,.13,5.84,0,1.015,0,pale,service);block(5.18,-.29,.83,2.84);
 const freezer=g(.11,1.08,-1.9,service);b(.77,.628,.65,0,.314,0,al,freezer);b(.801,.078,.69,0,.644,0,0xc5bdb3,freezer);
 obj("ice",freezer,"制冰机",2.42);
 const fp=sign(["ICE","制冰中"],.54,.292,-.403,.32,.02,{bg:"#24434c",fg:"#b4d0d4",size:120,spacing:125},freezer);fp.rotation.y=-Math.PI/2;
 for(let i=0;i<9;i++)b(.029,.017,.47,-.392,.111+i*.016,0,dark,freezer);
 const seal=g(-.047,1.08,.94,service);b(.57,.69,.55,0,.354,0,0xa96666,seal);b(.6,.066,.74,0,.033,-.05,dark,seal);b(.60,.271,.121,0,.38,-.31,dark,seal);cyl(.17,.17,.12,0,.336,-.38,al,seal);
 obj("seal",seal,"杯口封膜机",2.42);
 for(const s of [-1,1]){cyl(.142,.142,.057,s*.201,.775,0,0x375357,seal).rotation.z=Math.PI/2;cyl(.103,.103,.071,s*.201,.775,0,pr,seal).rotation.z=Math.PI/2;ball(.015,s*.16,.58,-.29,glow(0xf59e7d,1.25),seal,10);}
 const store=shelf(1.41,2.05,.34,4.79,1.13,-6.88,dark,pale);
 for(let i=0;i<18;i++){const h=.22+(i%3)*.09,row=i%3,col=i%6;cyl(.078,.082,h,(col-2.5)*.225,.14+.65*row+h/2,0,[0x9f7368,0x72847b,0xa18c67][(i+row)%3],store,16);}
 const fridge=g(3.62,0,-6.02);b(2.0,2.66,1.28,0,1.33,0,al,fridge);b(1.84,2.48,.092,0,1.35,.664,dark,fridge);b(1.39,1.74,.052,0,1.52,.725,trans(0x6f9aaa,.62),fridge);b(1.59,.081,.082,0,2.52,.723,glow(0x79b8bd,1.04),fridge);
 for(let i=0;i<3;i++){b(1.45,.034,.055,0,.86+i*.52,.760,al,fridge);for(let j=0;j<4;j++){const can=cyl(.067,.072,.18,-.51+j*.339,.955+i*.52,.79,[0xa86e72,0xdab68e,0x648e81,0xac776c][(j+i*3)%4],fridge,12);cyl(.064,.065,.039,can.position.x,can.position.y+.102,.79,al,fridge,12)}}
 block(3.62,-6.02,1.04,.67);
 const fridgeLock=obj("lock",lock(-.78,1.23,.81,[2,6,4],fridge),"冷柜侧面的三位转盘",2.36);
 const smudge=g(.42,1.54,.806,fridge);b(.11,.17,.017,0,0,0,trans(0xeddbcd,.13),smudge);b(.09,.125,.017,.155,-.033,0,trans(0xeddbcd,.12),smudge);obj("ambient-fridge",smudge,"柜门水汽中浅浅的手印",2.2);
 const exit=obj("exit",g(.30,0,-6.86),"贴着月牙的店后门",2.44);
 const doorMat=glow(0x468591,.5);b(1.73,2.62,.153,0,1.31,0,0x4d5153,exit);exit.userData.reveal=b(1.55,1.84,.055,0,1.44,.091,doorMat,exit);b(.23,.05,.1,.54,1.21,.145,al,exit);
 const moon=ring(.34,.018,0,1.71,.13,glow(0xe9c6a7,1.25),exit);ball(.13,.12,1.79,.141,dark,exit);point(0x71bcb5,2.18,.29,1.8,-6.24,5);
 const cup=(x,y,z,col,p)=>{const o=g(x,y,z,p);cyl(.147,.108,.37,0,.185,0,col,o,24);cyl(.157,.153,.032,0,.386,0,pale,o,24);cyl(.02,.02,.256,.034,.494,-.021,0xac636d,o,12).rotation.z=.095;
  const band=cyl(.139,.128,.099,0,.205,0,0x627c76,o,22);
  for(let i=0;i<7;i++){const a=i*2.4;ball(.023,Math.sin(a)*.095,.12+i*.003,Math.cos(a)*.095,0x261e28,o,12);}
  return o;
 };
 const phone=(p,x,z)=>{const o=g(x,.801,z,p);o.rotation.y=-.42;b(.172,.026,.304,0,0,0,0x343235,o);b(.156,.009,.274,0,.016,0,glow(0xa0baac,.25),o);const screen=sign(["提醒","下次坐你那边"],.15,.255,0,.022,0,{fg:"#213c3b",bg:"#9abaaa",size:106},o);screen.rotation.x=-Math.PI/2;
  rod(.0014,[-.062,.024,.10],[.015,.024,.012],0x594956,o);rod(.0014,[.015,.024,.012],[.066,.024,-.032],0x564956,o);rod(.0014,[.01,.024,.017],[.055,.024,.041],0x594956,o);return o};
 const booths=[];
 for(let i=0;i<2;i++){
  const booth=g(-4.51,0,-3.25+i*4.67);booths.push(booth);for(const s of [-1,1]){
   b(1.78,.39,.53,0,.266,s*.81,warm,booth);b(1.84,.102,.64,0,.497,s*.76,pink,booth);b(1.84,.55,.15,0,.748,s*.999,pink,booth);
   for(let p=0;p<5;p++)b(.021,.38,.024,-.73+p*.356,.759,s*.911,0xc27c82,booth);
  }
  cyl(.085,.11,.64,0,.367,0,dark,booth);cyl(.36,.37,.054,0,.069,0,dark,booth);b(1.40,.065,.82,0,.747,0,0xb1a180,booth);
  const firstCup=cup(-.25,.786,-.08,tea,booth);cup(.31,.786,.12,i===0?pr:0x897363,booth);if(i===1)obj("ambient-cup",firstCup,"少冰桂花乌龙的封膜",2.41);
  block(-4.51,-3.25+i*4.67,.96,1.11);
 }
 const p=phone(booths[0],.353,-.215);obj("phone",p,"那只屏幕摔裂了的手机",2.54);
 const decal=sign(["月   DEW / TEA"],4.3,.64,0,3.27,-6.982,{fg:"#fec8ce",size:110});point(0xe38a96,2.9,0,2.85,-6.49,7);
 for(let i=0;i<6;i++){const x=i%2===0?-4.43:3.65,z=4.98-Math.floor(i/2)*4.39;rod(.013,[x,3.83,z],[x,3.15,z],al);cyl(.17,.35,.226,x,3.12,z,i%2?dark:pink,scene,26);cyl(.31,.31,.024,x,3.002,z,glow(i%2?0xf4d0a2:0xffbfc0,1.3),scene,28);}
 const wallClock=g(-2.76,2.84,-6.94);cyl(.26,.26,.063,0,0,0,0x6f564d,wallClock,28).rotation.x=Math.PI/2;cyl(.22,.22,.06,0,0,.008,0xece1c7,wallClock,28).rotation.x=Math.PI/2;
 for(let j=0;j<12;j++){const a=j*Math.PI/6;ball(.010,Math.sin(a)*.168,Math.cos(a)*.168,.043,dark,wallClock,8)}
 const secondHand=b(.013,.17,.014,0,.088,0,0xb35a5d,g(0,0,.054,wallClock));let slipped=false;
 const prep=obj('prep',cup(0,1.151,.62,0xca966d,counter),'调制与封口',2.25);
 const fill=prep.children[0];const seatSpot=obj('seat',g(-3.38,.68,-2.58),'第一次约会的卡座',2.1);
 b(.13,.028,.18,0,0,0,0xe5cfb5,seatSpot);
 duck(-5.33,.21,4.31);wish(-4.92,.78,1.70,'合照别再闭眼');
 batch();
 return {cut(kind){if(kind==='forget'){slipped=true}if(kind==='prepared'||kind==='seal'){fill.material=m(0xa46749,.26);fill.scale.y=.8}},spawn:[-2.65,5.51,.05],bounds:[-5.92,5.89,-6.86,6.56],animate(t,dt){secondHand.parent.rotation.z=slipped?Math.sin(t*2.6)*.52:-(t*.105);moon.rotation.z=t*.075;doorMat.emissiveIntensity=.32+.12*Math.sin(t*1.78);decal.position.y=3.27+.009*Math.sin(t*2.2);}};
};
rooms[2]=function(c){
 const {duck,wish,T,scene,block,m,glow,trans,at,g,b,cyl,ring,ball,rod,sign,point,batch,obj,shelf,tray,lock}=atelier(c);
 scene.fog=new T.FogExp2(0x2e2d36,.032);scene.background=new T.Color(0x282b32);
 const coal=m(0x293035,.66), steel=m(0xa49c87,.29,.62),plate=m(0x434449,.46,.52),blue=m(0x526870,.64),red=m(0x6e292e,.52),cushion=m(0x483b3c,.87), concrete=0x535052, chalk=m(0xe4d4ad,.65);
 b(20,.2,13.45,0,-.134,0,0x36373b);b(20,.18,13.45,0,4.43,0,concrete);b(20,4.4,.19,0,2.17,6.68,concrete);
 for(let z=0;z<11;z++)for(let x=0;x<16;x++){b(1.21,.013,1.18,-9.45+x*1.253,.006,-6.10+z*1.216,((x*7+z*3)%5===0)?0x4c494d:0x34353a);}
 for(const s of [-1,1]){
  const x=s*9.89;b(.18,4.4,13.43,x,2.2,0,concrete);
  b(.10,.79,13.4,x-s*.13,.402,0,s===1?0x69363b:0x8b775b);
  for(let i=0;i<6;i++){const z=-5.69+i*2.23; b(.30,4.36,.30,x-s*.25,2.16,z,coal);b(.30,.034,1.90,x-s*.20,.21,z+.99,s===1?0xa45e56:0x787bb0);b(.40,.1,.41,x-s*.26,3.89,z,steel);}
 }
 b(20,4.4,.24,0,2.2,-6.68,0x454753);
 for(let i=0;i<8;i++){const x=-8.78+i*2.51;b(.055,1.74,3.99,-9.64,2.08,x*.705,0x696c75);if(i<6){const z=-5.55+i*2.03;const pane=trans(0x71949f,.58);
  b(.065,2.05,1.94,-9.49,2.09,z,0x4e6976);const paneMesh=b(.035,1.965,1.86,-9.442,2.09,z,pane);if(i===3)obj("mirror",paneMesh,"不肯随你转身的镜子",2.62);
  for(let j=0;j<3;j++){const ray=b(.023,.95+j*.11,.032,-9.413,1.84+j*.203,z+.475-j*.39,trans(0xd7bbc5,.22));ray.rotation.x=-.42;}
 }}
 for(const s of [-1,1])b(.064,.036,12.02,-9.415,2.095+s*1.033,-.45,steel);
 for(let i=0;i<8;i++){const x=-8.66+i*2.49;b(.11,.10,13.2,x,4.28,0,coal);}
 for(let i=0;i<6;i++){const x=-7.62+i*2.88;const warm=i>3;let color=warm?0xff977f:0x9ebfdf;
  b(1.94,.066,.21,x,3.93,1.17,coal);b(1.78,.029,.161,x,3.883,1.17,glow(color,.96));point(color,3.37,x,2.8,1.02,8.5);
  b(1.94,.066,.21,x,3.93,-3.36,coal);b(1.78,.029,.161,x,3.883,-3.36,glow(color,.86));point(color,2.64,x,2.94,-3.4,7.8);
 }
 const aisle=0xad8b71;for(let i=0;i<16;i++)b(.024,.014,.283,0,.023,-6.28+i*.73,aisle);
 for(const x of [-6.89,-3.12,3.21]){b(.036,.017,3.30,x,.024,-3.86,0xb88455);b(.036,.018,3.75,x,.024,3.92,0x78666a);}
 const treadmill=g(-6.71,0,2.24);treadmill.rotation.y=-.10;
 b(.97,.154,2.14,0,.148,0,coal,treadmill);b(.755,.025,1.83,0,.241,0,0x241f24,treadmill);
 for(let i=0;i<14;i++)b(.733,.012,.012,0,.257,-.88+i*.129,0x4e4447,treadmill);
 for(const s of [-1,1]){b(.11,.15,2.16,s*.46,.197,0,steel,treadmill);
  rod(.044,[s*.41,.25,-.83],[s*.36,1.26,-1.06],plate,treadmill);rod(.048,[s*.36,1.26,-1.06],[s*.41,1.171,-.49],coal,treadmill);}
 const dash=g(0,1.279,-1.035,treadmill);dash.rotation.x=-.44;b(.71,.045,.287,0,0,0,plate,dash);const face=sign(["00:00","最后一次  23:10"],.58,.214,0,.029,0,{bg:"#29282e",fg:"#d7b4a6",size:113},dash);face.rotation.x=-Math.PI/2;
 block(-6.71,2.24,.61,1.07);obj("ambient-treadmill",dash,"还没清零的跑步机",2.57);
 const weights=g(-8.26,0,-1.55);weights.rotation.y=-Math.PI/2;
 for(const s of [-1,1]){b(.12,.74,.67,s*1.2,.377,0,steel,weights);b(.29,.08,.71,s*1.2,.068,0,plate,weights)}
 for(let i=0;i<2;i++){b(2.5,.062,.641,0,.381+i*.32,0,plate,weights);for(let j=0;j<7;j++){const db=g(-1.02+j*.34,.472+i*.32,0,weights);db.rotation.y=Math.PI/2;rod(.032,[0,0,-.1],[0,0,.10],steel,db);
  for(const s of [-1,1])cyl(.075+i*.017,.074+i*.017,.061,0,0,s*.077,coal,db,8).rotation.x=Math.PI/2;}}
 block(-8.26,-1.55,.49,1.27);
 const smith=g(-5.18,0,-3.85);function smithFrame(o,x,z){
  b(.112,2.66,.122,x,1.33,z,plate,o);b(.25,.056,.81,x,.039,z,steel,o);
  for(let i=0;i<14;i++)b(.034,.027,.013,x,1.11+i*.093,z+.064,coal,o);
 }
 for(const z of [-.61,.61])for(const x of [-.87,.87])smithFrame(smith,x,z);
 for(const x of [-.87,.87])b(.117,.106,1.28,x,2.58,0,red,smith);
 b(1.90,.185,.144,0,2.58,-.60,red,smith);
 for(const s of [-1,1]){rod(.032,[s*.68,.12,.48],[s*.68,2.44,.48],steel,smith);b(.074,.106,.066,s*.68,1.42,.48,blue,smith);
  for(let k=0;k<3;k++)cyl(.239-k*.024,.239-k*.024,.045,s*(.78+k*.051),1.42,.59,[0x6e4b4d,0x736b53,0x45495b][k],smith,26).rotation.z=Math.PI/2;
 }
 rod(.023,[-1.015,1.42,.59],[1.015,1.42,.59],steel,smith);
 block(-5.18,-3.85,.93,.84);
 const bench=g(-5.0,0,-2.40);b(.41,.116,1.39,0,.42,0,cushion,bench);b(.45,.039,1.43,0,.484,0,red,bench);
 for(const s of [-1,1]){b(.101,.393,.088,0,.196,s*.454,steel,bench);b(.62,.052,.102,0,.064,s*.454,plate,bench);}block(-5,-2.40,.35,.70);
 const cable=g(2.63,0,-3.84);for(const s of [-1,1]){
  b(.284,2.50,.335,s*.85,1.26,-.26,plate,cable);b(.14,2.48,.098,s*.85,1.23,-.07,steel,cable);
  for(let i=0;i<11;i++)b(.231,.064,.267,s*.85,.153+i*.081,.21,coal,cable);
  rod(.016,[s*.85,2.22,-.064],[s*.85,1.13,.325],red,cable);ring(.104,.017,s*.85,1.08,.342,steel,cable).rotation.x=.16;}
 b(2.18,.134,.4,0,2.53,-.229,red,cable);rod(.018,[-.35,2.4,.085],[.35,2.4,.085],steel,cable);block(2.63,-3.84,1.11,.46);
 const compact=g(1.89,0,3.68);const wheel=cyl(.355,.355,.11,0,.429,-.38,steel,compact,28);wheel.rotation.z=Math.PI/2;
 ring(.32,.022,.058,.429,-.38,red,compact).rotation.y=Math.PI/2;
 for(const s of [-1,1]){rod(.049,[s*.21,.162,.50],[0,.48,.05],red,compact);b(.58,.055,.14,0,.057,s*.44,plate,compact);}
 rod(.051,[0,.145,.43],[0,.88,.27],red,compact);rod(.054,[0,.23,-.36],[0,1.095,-.46],plate,compact);
 b(.29,.061,.37,0,.951,.276,cushion,compact);rod(.081,[-.27,1.11,-.44],[.27,1.11,-.44],cushion,compact);block(1.89,3.68,.45,.73);
 const lockerBank=g(7.84,0,-2.13);lockerBank.rotation.y=-Math.PI/2;
 for(let i=0;i<5;i++){
  const x=(i-2)*.649;b(.618,2.06,.564,x,1.028,-.1,blue,lockerBank);b(.635,.062,.615,x,.026,-.023,plate,lockerBank);b(.653,.062,.628,x,2.04,-.069,steel,lockerBank);
  if(i===2){b(.511,1.79,.064,x,1.083,.194,coal,lockerBank);for(let j=0;j<2;j++)b(.566,.038,.365,x,.528+j*1.042,.302,steel,lockerBank);continue;}
  b(.577,1.87,.048,x,1.068,.212,blue,lockerBank);
  for(let j=0;j<5;j++)b(.286,.014,.012,x,1.497+j*.046,.242,0x2a3941,lockerBank);
  b(.106,.263,.031,x+.192,1.017,.235,plate,lockerBank);ball(.044,x+.19,1.02,.282,steel,lockerBank,10);
  sign("0"+(i+1),.243,.157,x,1.794,.242,{bg:"#5c7077",fg:"#f0d1a9",size:385},lockerBank);
 }
 const ld=obj("hide",g(-.293,1.067,.265,lockerBank),"拉开留着半道缝的储物柜",2.38);
 ld.userData.open={axis:"rotation.y",to:-1.55};b(.58,1.869,.054,.290,0,0,blue,ld);
 for(let j=0;j<5;j++)b(.286,.012,.012,.273,.471+j*.045,.035,plate,ld);
 b(.103,.265,.032,.494,-.045,.052,plate,ld);ball(.046,.494,-.045,.082,steel,ld,10);sign("03",.244,.148,.29,.774,.034,{bg:"#607883",fg:"#f4d6ad",size:380},ld);
 const gymclue=obj("clue",g(.01,.67,.509,lockerBank),"背包夹层里的训练卡",2.24);
 b(.38,.110,.095,0,-.02,0,red,gymclue);b(.334,.084,.029,0,.005,.055,coal,gymclue);
 b(.224,.128,.012,.017,.066,.074,chalk,gymclue);sign("训练记录",.219,.123,.017,.071,.083,{bg:"#d7c4a0",fg:"#453640",size:227},gymclue); 
 block(7.84,-2.13,.47,1.69);
 const wallcab=g(8.88,0,2.75);wallcab.rotation.y=-Math.PI/2;
 tray(.842,.19,.224,0,1.43,0,red,wallcab);b(.842,.64,.041,0,1.43,-.103,red,wallcab);const hatch=g(-.397,1.43,.136,wallcab);b(.798,.64,.046,.397,0,0,0x501f29,hatch);hatch.userData.open={axis:"rotation.y",to:-1.33};
 sign("组  /  失  /  有",.70,.12,.397,.183,.032,{fg:"#e8bfa1",size:143},hatch);
 const wallLock=obj("lock",lock(.397,-.04,.038,[3,1,8],hatch),"器材箱的三位机械转盘",2.31);wallLock.userData.lid=hatch;
 const led=ball(.035,.29,1.43,.193,glow(0xf58362,.82),wallcab,10);
 const changing=g(7.2,0,4.29);
 b(2.32,2.03,.055,.0,1.04,.12,red,changing);b(2.56,.042,.047,0,2.08,.19,steel,changing);
 for(let i=0;i<14;i++)b(.081,2.0,.043,-1.02+i*.155,1.027,.167,[0x65323b,0x794044,0x522b32][i%3],changing);
 b(2.56,.025,.064,0,2.12,.192,steel,changing);block(7.2,4.30,1.26,.22);
 const bag=g(5.71,.434,2.92);
 const seat=g(5.41,0,2.98);b(2.14,.119,.511,0,.383,0,0x8d7968,seat);for(const s of [-1,1])b(.063,.375,.47,s*.77,.184,0,plate,seat);block(5.41,2.98,1.12,.315);
 const duffel=ball(.237,0,.108,0,0x394c4f,bag,26);duffel.scale.set(1.45,.60,.67);
 b(.332,.039,.007,0,.198,.096,0xb09b75,bag);for(const s of [-1,1])ring(.091,.011,s*.14,.16,.012,plate,bag,24).rotation.y=s*.6;
 obj("ambient-bag",bag,"系住拉链的运动背包",2.25);
 const towel=obj("memory",g(-.533,.457,.05,seat),"哑铃旁压着的旧毛巾",2.32);for(let k=0;k<4;k++)b(.34-k*.008,.035,.266,0,.023+k*.033,.021*k,[0x8d8884,0xa29c94,0xc4b9a8,0xbfb3a2][k],towel);
 const flask=obj("ambient-bottle",g(.81,.455,-.043,seat),"贴着创可贴的旧水杯",2.32);
 cyl(.079,.081,.294,0,.15,0,blue,flask);cyl(.081,.082,.054,0,.32,0,coal,flask);ring(.05,.014,0,.364,-.018,coal,flask).rotation.x=.76;b(.055,.125,.015,.027,.17,.074,0xae7963,flask).rotation.z=-.32;
 const exit=obj("exit",g(5.07,0,-6.47),"器材间后响着的门",2.4);
 b(2.45,2.73,.222,0,1.365,-.024,plate,exit);for(const s of [-1,1]){
  b(1.11,2.573,.109,s*.594,1.304,.132,red,exit);b(.718,.852,.045,s*.594,1.832,.199,glow(0x864441,.5),exit);
  b(.513,.081,.151,s*.518,1.204,.227,steel,exit);
 }
 sign("止 步  /  STAFF ONLY",2.313,.3,0,2.834,.123,{bg:"#3c212b",fg:"#e2b58d",size:83},exit);
 const endbulb=point(0xe66c65,3.0,5.06,2.86,-5.83,5.6);
 const marquee=sign(["02:17","深夜训练 / NIGHT SHIFT"],3.75,.74,-1.58,3.31,-6.49,{fg:"#e5bbb3",bg:"#3d2e42",size:109,spacing:81});
 const pins=[];for(let i=0;i<7;i++){const x=(i-3)*.57;const bar=b(.092,.061,.047,-1.58+x,2.92,-6.457,glow(0x73465b,.66));pins.push(bar);}
 batch(hatch);
 const lift=obj('lift',g(.94,.46,3.62),'一只选重离谱的哑铃',1.65);const iron=0x384449;
 rod(.030,[-.21,0,0],[.21,0,0],steel,lift);for(const x of [-.17,.17])cyl(.13,.13,.12,x,0,0,iron,lift,8).rotation.z=1.57;
 const apartment=obj('apartment',g(4.22,0,-5.48),'门缝后的客厅灯',2.0);
 const threshold=b(1.64,2.42,.055,0,1.21,0,0x6b514d,apartment);threshold.userData.open={axis:'rotation.y',to:1.39};apartment.userData.lid=threshold;
 const alcove=g(0,0,-.36,apartment);
 b(1.6,.044,.9,0,.021,0,0x806747,alcove);b(1.60,2.42,.038,0,1.23,-.41,0x7f6663,alcove);
 b(1.19,.31,.26,-.13,.27,-.17,0x8a6658,alcove);b(1.16,.32,.062,-.13,.56,-.29,0x997360,alcove);
 point(0xffa75f,1.85,4.35,1.81,-5.83,2.3);const shade=b(.24,.19,.20,.55,.87,-.19,glow(0xe9ac76,.9),alcove);
 const breach=g(-9.35,2.08,.54);const mirrorSky=b(.016,1.88,1.59,0,0,0,new T.MeshBasicMaterial({color:0x141a31}),breach);
 for(let n=0;n<39;n++){const u=(n*127%100)/100,v=(n*43%100)/100;ball(.012+(n%3)*.004,.019,u*1.60-.80,v*1.48-.74,glow([0xd3dcff,0xffbcd2,0x79aaff][n%3],1.04),breach,8);}
 breach.visible=false;duck(6.10,.035,4.68);wish(8.15,.45,2.99,'老了再回奶茶店');
 return {cut(kind){if(kind==='mirror'||kind==='truth'){breach.visible=true;scene.fog.color.setHex(0x181834);scene.background.setHex(0x131626);led.material.color.setHex(0x6d9ee0)}if(kind==='apartment')threshold.rotation.y=1.39},spawn:[.31,5.83,0],bounds:[-9.24,9.55,-6.31,6.24],animate(t,dt){endbulb.intensity=2.15+.55*Math.max(0,Math.sin(t*4.7));led.material.emissiveIntensity=.62+Math.sin(t*3.3)*.27;for(let i=0;i<pins.length;i++)pins[i].material.emissiveIntensity=.48+Math.sin(t*1.6+i)*.19;}};
};
})();
