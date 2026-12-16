(()=>{
const textureRoot=document.currentScript?.src;
const rooms=window.Bobo12Rooms=window.Bobo12Rooms||{};
rooms[7]=({T,scene,add,box,mat,light,block})=>{
const P=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), G=(x,y,z,parent=scene)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
const col=(c,rough=.78,metal=0)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const mesh=(geo,m,x,y,z,parent=scene)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o};
const sphere=(m,a,b,c,x,y,z,p)=>{const o=mesh(new T.SphereGeometry(1,20,12),m,x,y,z,p);o.scale.set(a,b,c);return o};
const lit=(c,opacity=1)=>new T.MeshBasicMaterial({color:c,transparent:opacity<1,opacity});
const line=(pts,m,r,p)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(o=>P(...o))),24,r,8,false),m,0,0,0,p);
const tag=(id,object,label,radius=2.8)=>add({id,object,label,radius});
scene.background=new T.Color(0x090c29);scene.fog=new T.FogExp2(0x17143b,.023);
scene.add(new T.HemisphereLight(0xa9b8f5,0x46305f,1.04));
light(0xf8b588,2.1,-5,6,-4);light(0x68bfff,2.1,5,4,-12);
const ocean=new T.ShaderMaterial({uniforms:{u:{value:0}},side:T.DoubleSide,vertexShader:`
uniform float u;
varying vec3 w;
void main(){ vec3 p=position;p.z+=sin(p.x*.82+u*1.19)*.12+sin(p.y*.6-p.x*.13+u*.77)*.10+sin(p.y*1.66+p.x*.80-u*.8)*.035;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`
uniform float u;
varying vec3 w;
void main(){float h=clamp(w.y+.51,0.,1.);float r=pow(.5+.5*sin(w.x*3.3+w.z*2.8+u*.7),25.)*smoothstep(.15,.42,h);float band=exp(-abs(w.x+w.z*.13)*.13);float d=length(w.xz-cameraPosition.xz);vec3 c=mix(vec3(.017,.023,.079),vec3(.095,.114,.215),h);c+=r*vec3(.37,.48,.70)*(.36+band);c+=band*h*vec3(.18,.095,.19);gl_FragColor=vec4(mix(c,vec3(.095,.071,.17),smoothstep(20.,89.,d)),1.);}`});
const water=mesh(new T.PlaneGeometry(193,193,128,128),ocean,0,-.46,-25);water.rotation.x=-Math.PI/2;
let seed=92;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const stars=[];for(let i=0;i<790;i++)stars.push((rand()-.5)*160,2+rand()*90,-27-rand()*102);
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(stars,3));
scene.add(new T.Points(sg,new T.PointsMaterial({color:0xbecfff,size:.27,fog:false,sizeAttenuation:true})));
const haze=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec2 v;
void main(){vec2 p=v-.5;float r=p.y-(sin(p.x*5.)*.14);float a=exp(-r*r*31.)*clamp(1.-p.x*p.x*4.,0.,1.);float b=.62+.25*sin(p.x*46.+sin(r*19.))+.13*cos(r*80.);vec3 c=mix(vec3(.37,.20,.56),vec3(.62,.35,.42),.5+.5*sin(p.x*7.));gl_FragColor=vec4(c,a*b*.51);}`});
mesh(new T.PlaneGeometry(119,51),haze,-8,20,-92).rotation.z=.14;
const planet=sphere(new T.MeshStandardMaterial({color:0xd0c4ec,roughness:.95,emissive:0x352549,emissiveIntensity:.38}),6.6,6.6,6.6,24,19,-63);
const ring=mesh(new T.RingGeometry(7.1,11.1,70),new T.MeshBasicMaterial({color:0xe9b9d7,transparent:true,opacity:.29,side:T.DoubleSide}),24,19,-63);
ring.rotation.set(1.2,.14,-.23);
const rockA=col(0x292f48),rockB=col(0x353452),chalk=col(0x565467),gold=col(0x9e725b,.45,.65),iron=col(0x342833,.51,.56);
for(let i=0;i<29;i++){const x=(rand()-.5)*11,z=5-rand()*19;const rock=mesh(new T.DodecahedronGeometry(1,0),i%3===0?chalk:i%2===0?rockA:rockB,x,-.54,z);
rock.scale.set(.8+rand()*1.85,.35+rand()*.28,.75+rand()*1.7);rock.rotation.y=rand()*6.3;}
const causeway=new T.Shape();
causeway.moveTo(-4.5,5);causeway.bezierCurveTo(-6.3,-1,-5.0,-8,-2.4,-13.8);causeway.bezierCurveTo(-.2,-16,4.8,-15,5,-11.4);causeway.bezierCurveTo(5.8,-5,6,1,4.45,5);
causeway.closePath();
const pier=mesh(new T.ExtrudeGeometry(causeway,{depth:.36,bevelEnabled:true,bevelThickness:.17,bevelSize:.26,bevelSegments:2,steps:1,curveSegments:15}),rockA,0,.03,0);pier.rotation.set(Math.PI/2,0,0);
for(let i=0;i<19;i++){const z=4-i*1.0,x=Math.sin(i*.30)*1.5;
const vein=mesh(new T.PlaneGeometry(2.2+rand(),.012+rand()*.028),lit(i%2===0?0x9bc0d9:0xf3bbac,.31),x,.075,z);vein.rotation.set(-Math.PI/2,0,rand()*.4);
}
const shards=[];
for(let i=0;i<12;i++){const g=G((i%2===0?-1:1)*(4.5+rand()*3.9),.9+rand()*4.7,3-rand()*21);const sh=mesh(new T.OctahedronGeometry(.18+rand()*.5),new T.MeshPhysicalMaterial({color:i%3===0?0xf3b5ad:0x7c9bd8,metalness:.54,roughness:.25,transparent:true,opacity:.74,flatShading:true}),0,0,0,g);sh.scale.y=1.4+rand()*1.2;shards.push([g,g.position.y,rand()*7]);}
const portrait=G(-4.5,2.5,-5.6);portrait.rotation.y=.42;
const tex=new T.TextureLoader().load(textureRoot?new URL('../assets/textures/bobo-portrait.jpg',textureRoot).href:'assets/textures/bobo-portrait.jpg');tex.encoding=T.sRGBEncoding;
mesh(new T.PlaneGeometry(.95,1.2),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,color:0xded7ff,fog:true}),0,0,0,portrait);
const frame=[[-.51,-.63,0],[.52,-.64,0],[.54,.63,0],[-.52,.66,0],[-.51,-.63,0]];
line(frame,gold,.018,portrait);
const valise=G(-2.3,.55,-.6);
const leather=col(0x43252e,.89), velvet=col(0x814854,.96);
const cube=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
cube(1.43,.15,.80,leather,0,0,0,valise);
cube(1.41,.20,.085,leather,0,.14,.36,valise);cube(1.41,.20,.085,leather,0,.14,-.36,valise);
for(const x of [-.67,.67])cube(.08,.2,.78,leather,x,.14,0,valise);
cube(1.22,.022,.63,velvet,0,.09,0,valise);
const lid=G(0,.25,-.385,valise);
cube(1.45,.105,.79,leather,0,.04,.39,lid);
for(const x of [-.53,.53])cube(.093,.111,.79,gold,x,.038,.39,lid);
lid.userData.open={axis:'rotation.x',to:-1.77};tag('hide',lid,'掀开退潮时留下的行李箱');
const clue=G(0,.145,0,valise);
mesh(new T.OctahedronGeometry(.19),new T.MeshStandardMaterial({color:0xffbfac,metalness:.25,roughness:.19,emissive:0xea6172,emissiveIntensity:.5}),0,.019,0,clue).scale.set(1,.33,.84);
line([[-.14,.04,.0],[0,.085,.1],[.15,.02,.015]],gold,.015,clue);
tag('clue',clue,'最后一块两人共同的记忆');
const plinth=G(2.35,.05,-6.0);
mesh(new T.CylinderGeometry(.63,.86,1.22,6),rockB,0,.6,0,plinth);
const dial=G(0,1.29,0,plinth);dial.rotation.x=-.77;
mesh(new T.CylinderGeometry(.46,.51,.1,12),gold,0,0,0,dial);
mesh(new T.CylinderGeometry(.39,.40,.11,12),iron,0,.04,0,dial);
const slot=G(0,.12,0,dial);
mesh(new T.OctahedronGeometry(.118),lit(0x201125),0,0,0,slot).scale.set(1,.31,1);
dial.userData.keyway=slot;tag('lock',dial,'把记忆碎片嵌入潮汐仪');
block(2.35,-6,.52,.52);block(-2.3,-.6,.57,.28);
const portal=G(0,.08,-12.5);
const arc=(r,theta,len,material)=>mesh(new T.TorusGeometry(r,.065,10,65,len),material,0,2.1,0,portal).rotation.z=theta;
arc(2.1,.2,2.65,gold);arc(2.1,3.28,2.66,gold);
const blu=lit(0x96bde6,.64);
arc(1.89,.4,2.24,blu);arc(1.89,3.56,2.15,blu);
const core=mesh(new T.CircleGeometry(1.82,57),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{u:ocean.uniforms.u},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float u;void main(){vec2 p=v-.5;float r=length(p);float a=1.-smoothstep(.13,.48,r);float y=.5+.5*sin(p.y*28.+u*.6+p.x*4.);gl_FragColor=vec4(mix(vec3(.24,.27,.63),vec3(.93,.56,.53),y),a*.62);}' }),0,2.1,0,portal);
tag('exit',portal,'走向海平线');
const man=G(-.46,.03,-9.35);man.rotation.y=.13;
const skin=col(0xb88572,.76), lip=col(0x6a3a3d), beard=col(0x442d37), hair=col(0x211a25,.95),
 knit=col(0xb4a497,.94), jacket=col(0x32404e,.9), colorFold=col(0x3a4e58,.86), denim=col(0x282c3c),shoe=col(0x211e30), ivory=col(0xd9bfb5), eye=col(0x221b29);
function section(profile,m,x,y,z,p,n=32){return mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),m,x,y,z,p);}
const pelvis=G(0,.91,0,man);sphere(denim,.222,.134,.126,0,0,0,pelvis);
const spine=G(0,.035,0,pelvis);
const jacketGeo=section([[.12,0],[.19,.04],[.177,.20],[.224,.39],[.257,.453],[.209,.512],[.09,.566],[.045,.575]],jacket,0,0,0,spine);jacketGeo.scale.z=.59;
const inset=sphere(knit,.082,.23,.059,0,.287,.084,spine);inset.rotation.x=.072;
for(const s of [-1,1]){
 line([[s*.14,.48,.102],[s*.079,.395,.146],[s*.058,.27,.14],[s*.032,.065,.119]],colorFold,.013,spine);
 for(let i=0;i<3;i++)sphere(iron,.012,.012,.011,s*.066,.11+i*.065,.131,spine);
}
const neck=G(0,.56,0,spine);section([[.068,0],[.07,.064],[.057,.115]],skin,0,0,0,neck,20);
const head=G(0,.103,0,neck);
const face=section([[.019,0],[.058,.008],[.084,.028],[.101,.064],[.104,.108],[.106,.154],[.096,.201],[.067,.231],[.014,.243]],skin,0,0,0,head);face.scale.z=.83;
sphere(skin,.022,.030,.024,0,.086,.084,head).rotation.x=-.14;
sphere(skin,.016,.045,.025,0,.124,.075,head);
for(const side of [-1,1]){
 const x=side*.045;
 sphere(skin,.017,.031,.013,side*.103,.105,-.006,head).rotation.z=-side*.13;
 sphere(lip,.008,.017,.005,side*.111,.106,.005,head);
 sphere(ivory,.021,.0065,.009,x,.136,.074,head).rotation.z=side*.06;
 sphere(eye,.0071,.0068,.0042,x+side*.001,.137,.082,head);
 line([[x-side*.017,.154,.072],[x,.158,.078],[x+side*.017,.155,.073]],hair,.0032,head);
 line([[x-side*.018,.139,.078],[x,.143,.081],[x+side*.015,.14,.076]],beard,.0015,head);
}
line([[-.024,.058,.074],[0,.055,.084],[.027,.062,.078]],lip,.004,head);
const cap=sphere(hair,.112,.066,.098,-.002,.191,-.016,head);cap.rotation.z=.12;
for(let i=0;i<7;i++){
 const o=sphere(hair,.026,.052,.055,-.085+i*.025,.194+Math.sin(i*.28)*.018,.027,head);o.rotation.z=-.70+i*.04;o.rotation.x=.32;
}
const limbs=[];
for(const side of [-1,1]){
 const a=G(side*.21,.43,0,spine);
 sphere(jacket,.076,.122,.080,0,-.060,0,a);
 section([[.055,-.247],[.063,-.192],[.069,-.091],[.066,.005]],jacket,0,0,0,a,16);
 const fore=G(0,-.227,.005,a);
 section([[.040,-.203],[.048,-.115],[.057,-.048],[.057,.024]],colorFold,0,0,0,fore,16);
 section([[.038,-.196],[.041,-.174],[.043,-.160]],knit,0,0,0,fore,16);
 const hand=G(0,-.216,.003,fore);
 sphere(skin,.035,.052,.021,0,-.015,0,hand);
 for(let finger=0;finger<4;finger++)sphere(skin,.007,.019+(2-finger)*.001,.008,side*(.019-finger*.012),-.058,0,hand);
 sphere(skin,.011,.026,.01,side*.035,-.013,.011,hand).rotation.z=side*.51;
 const hip=G(side*.095,-.027,.001,pelvis);
 section([[.073,-.398],[.076,-.309],[.092,-.17],[.102,-.056],[.099,.04]],denim,0,0,0,hip,16);
 const knee=G(0,-.382,0,hip);
 section([[.050,-.395],[.060,-.26],[.071,-.09],[.072,0]],denim,0,0,0,knee,16);
 const foot=G(0,-.392,0,knee);
 sphere(shoe,.068,.042,.139,0,-.014,.041,foot);
 sphere(knit,.067,.011,.134,0,-.039,.04,foot);
 for(let f=0;f<3;f++)line([[-.026,-.001,.079+f*.017],[0,.013,.08+f*.017],[.026,-.001,.079+f*.017]],denim,.003,foot);
 limbs.push({side,a,fore,hand,hip,knee,foot});
}
tag('memory',man,'和 BOBO 说句话',2.8);
const gleams=[];for(let i=0;i<12;i++){const g=mesh(new T.TetrahedronGeometry(.021+rand()*.045),lit(i%2===0?0xf6e3c5:0xa8dcff,.74),0,0,-10.3);gleams.push(g);}
return {spawn:[0,4.2,0],bounds:[-4.4,4.4,-13.4,4.9],animate(t,dt){
 ocean.uniforms.u.value=t;
 for(const [s,y,z] of shards){s.position.y=y+Math.sin(t*.72+z)*.19;s.rotation.set(t*.15+z,t*.32+z,Math.sin(t*.8+z)*.17)}
 portrait.position.y=2.44+Math.sin(t*.44)*.12;
 const p=(t+.35)%17,walk=Math.sin(Math.min(1,p/2.1)*Math.PI)*(.5+.5*Math.sin(t*6.0));
 man.position.x=-.46+Math.sin(t*.37)*.11;
 neck.rotation.y=Math.sin(t*.57)*.12-.09;
 head.rotation.x=Math.sin(t*.93)*.047;
 spine.rotation.z=Math.sin(t*.88)*.028;spine.rotation.y=.042+Math.sin(t*.48)*.07;
 pelvis.position.y=.875+Math.sin(t*1.5)*.011+walk*.025;
 const reach=Math.pow(Math.max(0,Math.sin(t*.47-.6)),4);
 for(const o of limbs){const s=o.side, swing=Math.sin(t*6.1)*walk*s;
 o.hip.rotation.x=swing*.21;o.knee.rotation.x=.06+Math.max(0,swing)*.28;o.foot.rotation.x=-swing*.14;
 o.a.rotation.z=s*(.18+(s>0?.29*reach:0));o.a.rotation.x=-swing*.44+(s>0?-.32*reach:0);
 o.fore.rotation.x=-.24+(s>0?-.9*reach:0);o.hand.rotation.y=Math.sin(t*.94)*.15;
 }
 for(let i=0;i<gleams.length;i++){const o=gleams[i],k=i/gleams.length*6.283+t*.64;o.position.set(Math.cos(k)*(2.05+.23*Math.sin(k*4)),2.14+Math.sin(k)*2.04,-12.32+.16*Math.cos(k*3));o.rotation.y=t*.5+i;}
}};};
})();
