(()=>{"use strict";const R=window.Bobo12Rooms=window.Bobo12Rooms||{};
function compressBoxes(groups,scene,T){const batches=new Map();scene.updateMatrixWorld(true);for(const g of groups)g.traverse(o=>{if(!o.isMesh||o.geometry.type!=='BoxGeometry')return;const p=o.geometry.parameters;const k=o.material.uuid;if(!batches.has(k))batches.set(k,{mat:o.material,items:[]});batches.get(k).items.push(new T.Matrix4().copy(o.matrixWorld).multiply(new T.Matrix4().makeScale(p.width,p.height,p.depth)));});if(!groups.length)return;const unit=new T.BoxGeometry(1,1,1);for(const {mat,items} of batches.values()){const mesh=new T.InstancedMesh(unit,mat,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.frustumCulled=false;scene.add(mesh);}for(const g of groups)scene.remove(g);}
function kit(c){const {T,scene,mat,add,block}=c;
const M={};let n=0;
const m=(color,opt={})=>{const k=JSON.stringify([color,opt]);return M[k]??=mat(color,opt)};
const place=(mesh,x=0,y=0,z=0,p=scene)=>{mesh.position.set(x,y,z);p.add(mesh);return mesh};
const b=(w,h,d,color,x,y,z,p,opt)=>place(new T.Mesh(new T.BoxGeometry(w,h,d),typeof color==='number'||typeof color==='string'?m(color,opt):color),x,y,z,p);
const g=(x,y,z,p)=>place(new T.Group(),x,y,z,p);
const cyl=(r,h,col,x,y,z,p,r2=r)=>place(new T.Mesh(new T.CylinderGeometry(r2,r,h,18),m(col)),x,y,z,p);
const ring=(r,t,col,x,y,z,p)=>place(new T.Mesh(new T.TorusGeometry(r,t,8,26),m(col)),x,y,z,p);
const label=(s,w=.45,h=.16,bg='#171b21',fg='#e3cfa1')=>{const d=document.createElement('canvas');d.width=512;d.height=192;let a=d.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,512,192);a.strokeStyle=fg;a.strokeRect(10,10,492,172);a.fillStyle=fg;a.font='52px serif';a.textAlign='center';a.textBaseline='middle';a.fillText(s,256,98,460);let tex=new T.CanvasTexture(d);tex.encoding=T.sRGBEncoding;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));};
const hit=(id,object,label,radius=3.0)=>{object.name=id;add({id,object,label,radius});return object};
const key=(x,y,z,p)=>{const k=g(x,y,z,p);ring(.042,.009,0xd7ab5f,0,0,0,k);b(.155,.025,.023,0xd7ab5f,.102,0,0,k);b(.019,.043,.021,0xd7ab5f,.155,-.014,0,k);b(.018,.031,.021,0xb98943,.177,-.010,0,k);return k;};
return {m,place,b,g,cyl,ring,label,hit,key,block};}
R[3]=function(c){const {T,scene,light}=c,{m,place,b,g,cyl,ring,label,hit,block}=kit(c);const walnut=0x412821,wood=0x785449,bronze=0xb58c55;
scene.background=new T.Color(0x101b22);scene.fog=new T.FogExp2(0x152c33,.043);
const floor=m(0x382d2a,{roughness:.83}); b(18,.35,23,floor,0,-.20,-2);
const bookBanks=[],boards=g();bookBanks.push(boards);
for(let i=0;i<22;i++)for(let j=0;j<6;j++){const v=((i*3+j*7)%5)*0x020101;b(2.91,.017,1.02,0x3e302b+v,-7.5+j*3,-.004,8.8-i,boards);}
b(.29,5.8,22,0x29343a,-8.15,2.65,-2);b(.29,5.8,22,0x29343a,8.15,2.65,-2);b(16,6,.32,0x28353d,0,3,-13);
for(const side of [-1,1])for(let bay=0;bay<5;bay++){
 const x=side*(5.75+(bay%2)*.6),z=4.5-bay*3.55,s=g(x,0,z);s.rotation.y=-side*Math.PI/2;bookBanks.push(s);
 b(2.83,3.82,.16,walnut,0,1.91,-.26,s);
 for(let j=0;j<=6;j++){const y=.06+j*.59;b(2.91,.072,.52,wood,0,y,0,s);if(j===6)continue;
   let p=-1.34;for(let k=0;k<13;k++){const w=.10+(k*31+j*17+bay*9)%11*.012,h=.24+(k*23+j*13)%12*.019;
    if(p+w>1.37)break;const sp=[0x50343d,0x937453,0x4b514a,0x294d5b,0x997754,0x664747][(j+k+bay)%6];b(w,h,.27,sp,p+w/2,y+h/2+.04,.083,s);
    if(k%2===0)b(w*.70,.012,.010,0xa18559,p+w/2,y+h*.70,.224,s);p+=w+.022;}}
 for(const side2 of [-1,1])b(.17,3.78,.57,wood,1.43*side2,1.89,-.04,s);block(x,z,.37,1.48);
 if(bay>1){const ghost=s.clone(true);scene.add(ghost);bookBanks.push(ghost);ghost.position.y=5+bay*.55;ghost.rotation.z=.12*side;ghost.scale.setScalar(1+.08*bay);}
}
compressBoxes(bookBanks,scene,T);
const stair=g(-2.65,5.00,-6.1);stair.rotation.z=Math.PI-.49;stair.rotation.y=.5;
for(let i=0;i<16;i++){b(1.57,.15,.30,0x693c3f,0,i*.166,-i*.27,stair);if(i%3===0)for(const x of [-.72,.72])b(.036,.72,.045,bronze,x,i*.166+.33,-i*.27,stair);}
const stove=g(-2.9,0,-11.95);b(2.9,.35,.72,0x50524f,0,.18,.20,stove);b(2.9,.21,.78,0x666258,0,1.89,.22,stove);for(const x of [-1.05,1.05])b(.55,1.6,.55,0x58544e,x,1.04,.12,stove);b(1.55,1.36,.09,0x161817,0,.97,0,stove);
for(let i=0;i<4;i++){const log=cyl(.08,.76,0x4f2922,(i-1.5)*.25,.39,.23,stove);log.rotation.z=1.4+(i-1)*.15;}
const ash=light(0xff794b,.57,-2.9,.53,-11.47);
const casework=g(3.5,0,-1.8);b(1.69,1.55,.74,walnut,0,.77,-.26,casework);b(1.83,.10,.89,wood,0,1.58,-.26,casework);
for(let i=0;i<3;i++)b(1.49,.21,.04,0x60403a,0,.31+i*.27,.124,casework);
const draw=g(0,1.20,.12,casework);b(1.46,.22,.62,wood,0,0,-.29,draw);b(1.54,.26,.084,0x96685a,0,.08,.04,draw);const handle=ring(.064,.011,bronze,0,.085,.15,draw);handle.scale.x=1.6;
draw.userData.open={axis:'position.z',to:.91};hit('hide',draw,'拉开脱离重力的档案抽屉');
const diary=g(0,1.38,.29,casework);b(.31,.042,.44,0x692d38,0,0,0,diary);b(.28,.030,.41,0xc4b390,.011,.027,.012,diary);const exp=label('04 / 17',.24,.107,'#572f37');exp.rotation.x=-Math.PI/2;place(exp,0,.045,.057,diary);hit('clue',diary,'检视 BOBO 折过角的日记');block(3.5,-2.10,.91,.41);
const table=g(-2.55,0,.28);b(2.33,.15,1.08,wood,0,.90,0,table);for(const x of [-1,1])for(const z of [-.40,.40])b(.13,.89,.13,walnut,x,.43,z,table);
const time=g(0,1.20,-.10,table);b(.97,.45,.56,0x353b3a,0,0,0,time);b(.86,.32,.07,0x796045,0,0,.30,time);const rollers=[];
for(let i=0;i<3;i++){const wheel=g((i-1)*.24,0,.35,time);cyl(.12,.17,0x262e2b,0,0,0,wheel).rotation.z=Math.PI/2;
 for(let j=0;j<10;j++){const a=j*Math.PI/5,l=label(String(j),.102,.066,'#222727','#e4bd77');l.rotation.x=-a;place(l,0,Math.sin(a)*.12,Math.cos(a)*.12,wheel);}rollers.push(wheel);}
time.userData.parts=rollers;hit('lock',time,'校准三段错位的时间');
const watch=g(2.15,.98,-3.25);cyl(.17,.036,bronze,0,0,0,watch).rotation.x=Math.PI/11;const face=label('02:17',.25,.12,'#ddd2b7','#343034');face.rotation.x=-1.37;place(face,0,.029,.008,watch);const loop=ring(.042,.010,bronze,0,.02,-.16,watch);loop.rotation.x=-1.36;b(.88,.94,.56,wood,2.15,.46,-3.37);hit('memory',watch,'听怀表里没说完的话');block(2.15,-3.37,.46,.31);block(-2.55,.28,1.2,.58);
const map=g(-6.3,1.86,-9.14);map.rotation.y=Math.PI/2;
place(label('观测记录 · O-17',1.13,.73,'#21454f','#d9d4a5'),0,0,0,map);hit('ambient-chart',map,'辨认星图上的重复日期');
const portal=g(0,1.50,-11.21),pr=ring(1.1,.064,0x578887,0,0,0,portal);pr.scale.y=1.36;
const spin=ring(.91,.013,0xd1a066,0,0,.034,portal);spin.scale.y=1.48;place(label('下一面 · 公寓',.68,.19,'#253538'),0,.27,.04,portal);hit('exit',portal,'穿过错位的书房');
light(0xe9b78a,1.4,-3.9,3.0,3);light(0x65c6c3,1.7,1,4.5,-6);light(0xc68184,1.1,-4.1,5.1,-7);light(0x8aa2b8,.75,4,2.9,5);
return {spawn:[0,6.8,0],bounds:[-7.67,7.67,-12.55,8.55],animate(t){spin.rotation.z=t*.08;if(ash)ash.intensity=.52+.10*Math.sin(t*6)+.08*Math.cos(t*4);}};
};
R[4]=function(c){
const {T,scene,light}=c,{m,place,b,g,cyl,ring,label,hit,key,block}=kit(c);
const oak=0x907050,ivory=0xada286,jade=0x3f6d68,navy=0x354959;
scene.background=new T.Color(0x192535);scene.fog=new T.FogExp2(0x24333a,.023);
b(13,.22,14,0x6b574b,0,-.12,0);
const aptBoards=g();
for(let i=0;i<18;i++)for(let j=0;j<7;j++)b(1.82,.015,.74,0x6c5649+((i*7+j*3)%6)*0x030302,-5.49+j*1.83,-.005,-6.4+i*.75,aptBoards);
for(const x of [-6.5,6.5])b(.22,3.25,13.8,ivory,x,1.61,0);
b(13,3.25,.22,0xa69c89,0,1.61,6.92);
b(13,.24,13.7,0x696654,0,3.30,0);
b(1.75,3.20,.20,ivory,-5.56,1.59,-6.87);b(1.45,3.20,.20,ivory,5.72,1.59,-6.87);b(3.10,3.20,.20,ivory,-1.40,1.59,-6.87);
const glass=g(1.70,0,-6.82),gl=m(0x4d8a9a,{transparent:true,opacity:.22,roughness:.19,depthWrite:false});
b(3.75,2.65,.045,gl,0,1.53,0,glass);for(const x of [-1.87,-.62,.62,1.87])b(.035,2.65,.08,0x233c48,x,1.53,.006,glass);
for(const y of [.235,1.07,2.85])b(3.76,.041,.11,0x2a414a,0,y,.026,glass);
const rng=(i)=>((Math.sin(i*936.4)*34636.7)%1+1)%1;
const rain=[],city=g(1.65,0,-9.91);
for(let i=0;i<27;i++){const h=2+rng(i)*5;const x=(i%13)*1.35-7.5,z=i>12?-2.25:0;b(.98,h,1.2,0x24394c,x,h/2-1.8,z,city);for(let j=0;j<8;j++)if(rng(i*2+j)>.52)b(.092,.07,.012,0x739397,x+.24*(j%3)-.24,(j%5)*.39-.5,.612+z,city,{emissive:0x394e60,emissiveIntensity:.73});}
for(let i=0;i<47;i++){const p=b(.008,.22+rng(i+3)*.17,.008,0x71a5be,rng(i)*3.62-1.81,rng(i+22)*2.5+.3,.04,glass,{transparent:true,opacity:.43,emissive:0x254759});rain.push(p);}
compressBoxes([aptBoards,city],scene,T);
const divide=(x,z,w,d)=>{b(w,3.10,d,ivory,x,1.55,z);block(x,z,w/2,d/2)};
divide(-3.50,-.92,5.78,.17);divide(.02,-4.65,.16,4.42);
b(2.8,.035,3.1,0x435961,-3.1,.012,-3.68);
const bed=g(-3.48,0,-4.90);b(2.02,1.08,.13,0x71534c,0,.54,-1.21,bed);b(1.95,.30,2.28,oak,0,.30,-.03,bed);b(1.89,.25,2.21,0xc5bba7,0,.53,-.03,bed);
for(const x of [-.50,.50])b(.77,.18,.56,0xe1d6bb,x,.74,-.73,bed);
const textile=b(1.92,.088,1.51,0x567d76,0,.69,.31,bed);for(let i=0;i<6;i++)b(1.90,.009,.022,0x76938b,0,.744,.01+i*.17,bed);
b(1.93,.32,.085,0x567d76,0,.52,1.06,bed);block(-3.48,-4.9,1.02,1.22);
const boxbed=g(0,.24,1.12,bed);b(1.58,.19,.63,oak,0,0,-.26,boxbed);b(1.63,.21,.073,0x8d6c54,0,0,.053,boxbed);for(const x of [-.50,.5])b(.16,.027,.062,0xb89866,x,.013,.11,boxbed);
boxbed.userData.open={axis:'position.z',to:1.91};hit('hide',boxbed,'拉开床底的旧收纳抽屉');const hidden=key(0,.21,-.11,boxbed);hidden.rotation.x=-Math.PI/2;hit('clue',hidden,'取出床底的备用钥匙');
for(const x of [-5.11,-1.82]){
 const s=g(x,0,-5.17);b(.61,.65,.58,oak,0,.325,0,s);b(.54,.23,.047,0x88664f,0,.34,.307,s);b(.125,.027,.05,0xc39c66,0,.34,.351,s);block(x,-5.17,.33,.31);
 const lamp=cyl(.113,.036,0x6a503f,0,.666,0,s);cyl(.018,.33,0xac8859,0,.83,0,s);cyl(.17,.21,0xe9af68,0,1.01,0,s,.11);
}
light(0xffb87e,.90,-1.82,1.12,-5.15);light(0x7aaee1,1.15,-4.7,2.80,-2.8);
const wardrobe=g(-5.66,0,-2.23);b(1.14,2.22,.55,oak,0,1.1,-.02,wardrobe);for(const x of [-.28,.28]){b(.52,2.12,.09,0x937052,x,1.1,.311,wardrobe);b(.032,.17,.045,0xc09b64,x*.24,1.02,.38,wardrobe);}block(-5.66,-2.25,.60,.34);
const slippers=g(-2.1,.034,-3.6);for(let i=0;i<2;i++){b(.15,.037,.31,i?navy:0x8d6660,i*.22,0,0,slippers).rotation.y=(i-.4)*.17;b(.165,.058,.105,i?navy:0x8d6660,i*.22,.038,-.055,slippers);}hit('ambient-slippers',slippers,'还没收进鞋柜的拖鞋');
const lounge=g(-3.86,0,2.64);b(2.64,.34,.91,navy,0,.42,0,lounge);b(2.58,.59,.24,navy,0,.77,-.43,lounge);for(const x of [-1.24,1.24])b(.20,.50,.94,navy,x,.62,0,lounge);
for(const x of [-.76,0,.76])b(.72,.15,.70,0x536579,x,.66,.074,lounge);
for(const [x,col] of [[-.84,0xa16758],[.75,0xa49272]])b(.32,.42,.17,col,x,.96,-.21,lounge).rotation.z=x*.29;
block(-3.86,2.64,1.34,.53);
const tv=g(-4.36,0,5.78);b(2.44,.48,.54,oak,0,.24,0,tv);b(1.75,.96,.085,0x252728,0,1.03,.03,tv);b(1.64,.87,.027,0x1c2934,0,1.03,-.03,tv);b(.39,.06,.29,0x252728,0,.53,.03,tv);block(-4.36,5.78,1.22,.32);
const coffee=g(-2.60,0,4.17);b(1.28,.08,.69,oak,0,.48,0,coffee);for(const x of [-.53,.53])for(const z of [-.276,.276])b(.056,.46,.055,0x523e33,x,.23,z,coffee);block(-2.60,4.17,.67,.37);
const tickets=g(-.20,.533,0,coffee);for(let j=0;j<2;j++){const ticket=label(j?'第 5 排 · 09':'第 5 排 · 08',.32,.113,'#9a5c4d','#f1d3a5');ticket.rotation.x=-Math.PI/2;ticket.rotation.z=(j-.5)*.2;place(ticket,j*.122,j*.005,0,tickets);}hit('memory',tickets,'翻看那两张没撕开的电影票');
const meal=g(.38,.54,.12,coffee);b(.26,.085,.22,0xb6aa90,0,0,0,meal);b(.28,.025,.24,0xd5bda0,0,.05,0,meal);hit('ambient-takeout',meal,'看看今天的外卖盒');
const kitchen=g(5.73,0,0);b(1.26,.90,5.42,0x426e62,0,.45,-.12,kitchen);b(1.33,.099,5.50,0xb5ab92,0,.941,-.12,kitchen);
for(let i=0;i<6;i++){b(.055,.74,.80,0x507c6e,-.655,.45,-2.35+i*.88,kitchen);b(.049,.047,.24,0xc0af87,-.707,.66,-2.35+i*.88,kitchen);}
block(5.73,-.12,.67,2.76);
const basin=g(-.13,.999,.25,kitchen);b(.57,.034,.71,0x717f7c,0,0,0,basin);b(.46,.043,.58,0x364c4c,0,.012,0,basin);cyl(.025,.25,0xa8ac9c,.24,.11,-.23,basin);const faucet=ring(.11,.018,0xa8ac9c,.14,.25,-.23,basin);
const fridge=g(5.73,0,-4.35);b(1.18,2.12,1.24,0xbdbdb2,0,1.06,0,fridge);b(.10,1.45,1.18,0xd6d1c1,-.61,1.35,0,fridge);b(.10,.54,1.18,0xb7b7a8,-.61,.32,0,fridge);b(.086,.51,.072,0x6c7674,-.69,1.33,-.40,fridge);block(5.73,-4.35,.66,.64);
const holder=g(4.33,1.0,2.17);b(1.37,.84,.62,0x716c58,0,-.55,0,holder);b(1.41,.07,.66,ivory,0,-.085,0,holder);cyl(.125,.16,0x688c91,-.30,.029,.019,holder);
for(const x of [-.35,-.25]){const col=x<-.30?0x9b655e:0x649c93;b(.028,.33,.027,col,x,.13,0,holder).rotation.z=(x+.30)*4;b(.053,.089,.027,0xd0c5ab,x+(x+.30)*.56,.287,.013,holder);}
hit('ambient-toothbrush',holder,'两支牙刷，还摆在一起');block(4.33,2.17,.73,.36);
const pharmac=g(3.51,0,-4.43);b(.94,.80,.58,jade,0,.40,0,pharmac);b(1.03,.072,.66,0x968268,0,.82,0,pharmac);
const medicine=g(0,.94,.08,pharmac);b(.47,.19,.32,0xb49b71,0,0,0,medicine);b(.49,.036,.34,0xc5a778,0,.102,0,medicine);
const insignia=label('备用',.17,.07,'#8e7653','#e8d6af');insignia.rotation.x=-Math.PI/2;place(insignia,0,.126,.045,medicine);
const plug=g(.013,.015,.168,medicine);b(.091,.058,.018,0x9a784c,0,0,0,plug);b(.032,.012,.009,0x332b24,0,0,.012,plug);
medicine.userData.keyway=plug;hit('lock',medicine,'用备用钥匙打开他的药盒');block(3.51,-4.43,.53,.37);
const perfume=g(.33,.930,-.10,pharmac);b(.108,.19,.103,0x8b6365,0,0,0,perfume);b(.059,.047,.056,0xb49367,0,.114,0,perfume);
const opening=g(4.58,1.40,-6.66);b(1.1,2.53,.085,0x283a42,0,0,0,opening,{emissive:0x213e4d,emissiveIntensity:.83});for(const x of [-.59,.59])b(.086,2.70,.13,0x6c7264,x,0,.014,opening);b(.082,.025,.09,0xb59461,.35,-.16,.115,opening);place(label('出门前',.40,.125,'#253940'),0,.553,.053,opening);hit('exit',opening,'推开通往末班车的门');
light(0xffd5a1,1.68,-1,2.95,3.85);light(0xa7ddd1,1.02,5.34,2.50,1.7);light(0x6fa6ec,1.58,2,2.32,-6.42);
return {spawn:[1.1,5.67,.17],bounds:[-6.16,6.16,-6.55,6.55],animate(t,dt){rain.forEach((p,i)=>{p.position.y-=Math.min(dt||.015,.07)*(.37+rng(i)*.77);if(p.position.y<.27)p.position.y=2.83});}};
};
})();
