(()=>{const R=window.Bobo12Rooms=window.Bobo12Rooms||{};
function kit({T,scene,box,mat,light,add,block}) {
 const put=(o,x=0,y=0,z=0,p=scene)=>{o.position.set(x,y,z);(p||scene).add(o);return o};
 const B=(w,h,d,c,x,y,z,p)=>put(box(w,h,d,c),x,y,z,p);
 const G=(x,y,z,p)=>put(new T.Group(),x,y,z,p);
 const M=(g,c,x,y,z,p,opts)=>put(new T.Mesh(g,mat(c,opts)),x,y,z,p);
 const C=(r,h,c,x,y,z,p,s=20)=>M(new T.CylinderGeometry(r,r,h,s),c,x,y,z,p);
 const O=(r,t,c,x,y,z,p)=>M(new T.TorusGeometry(r,t,8,54),c,x,y,z,p);
 const E=(w,h,d,c,x,y,z,p)=>put(new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c})),x,y,z,p);
 const A=(id,object,label,radius)=>{add({id,object,label,radius});return object};
 function sign(rows,w,h,x,y,z,p,color='#aeefee',bg='#102733'){
  const c=document.createElement('canvas');c.width=768;c.height=256;
  const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle=color;g.globalAlpha=.45;g.strokeRect(12,12,744,232);g.globalAlpha=1;
  g.textAlign='center';g.fillStyle=color;
  rows.forEach((t,i)=>{g.font=(i?'500 28px':'700 65px')+' system-ui,sans-serif';g.fillText(t,384,rows.length>1?110+i*75:152,712)});
  const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
  return put(new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})),x,y,z,p);
 }
 return {T,scene,put,B,G,M,C,O,E,A,sign,light,block};
}
R[5]=ctx=>{
 const {T,scene,put,B,G,M,C,O,E,A,sign,light,block}=kit(ctx);
 scene.background=new T.Color(0x070f1c);scene.fog=new T.FogExp2(0x070f1c,.024);
 const wall=0x14313b,tile=0x29424c,train=0x33555d,steel=0x5d767b,amber=0xdfa252,dark=0x101822;
 B(10,.38,23,wall,-1, -.2,0);B(5,.16,23,dark,6,-.56,0);
 for(let i=-6;i<6;i++){B(.025,.012,22,0x3d5459,i*.76-1, .01,0);for(let j=-10;j<11;j++)if(i===-6)B(9.2,.024,.018,0x3e4d50,-1,.01,j);}
 B(.44,.06,23,amber,3.72,.033,0);
 for(let i=0;i<50;i++)B(.18,.012,.025,0xb37d34,3.73,.068,10.6-i*.43);
 for(const x of [4.6,6.85])B(.11,.16,24,steel,x,-.37,0);
 for(let z=-11;z<12;z+=.7)B(3,.13,.23,0x292b2c,5.8,-.43,z);
 B(.3,5,24,wall,-5.55,2.35,0);B(13,.38,24,0x172d34,.7,4.1,0);
 for(let z=-10;z<11;z+=2.1){
  B(.075,2.35,1.94,tile,-5.35,1.62,z);B(.1,.12,2.12,steel,-5.28,2.95,z);
  const o=G(-3.3,0,z);
  if((Math.round(z*10)%3)===0){B(.34,3.65,.38,wall,0,1.83,0,o);E(.62,.08,.62,0x53acc4,0,3.25,0,o);B(.63,.19,.57,steel,0,.23,0,o);block(-3.3,z,.23,.23);}
  E(1.38,.04,.17,0x92d4dd,-2.4,3.88,z);E(1.38,.04,.17,0x669fae,1.1,3.88,z);
 }
 for(let i=0;i<7;i++){
  const q=O(5.28,.17,steel,1.35,-.88,-9.2-i*1.24);
  q.scale.x=1.32;q.scale.y=1.01;q.scale.z=.85;
 }
 B(13,5,.26,dark,.7,2.3,-11.7);
 const car=G(5.95,0,-1.0);
 B(3.18,.26,18.4,train,0,3.05,0,car);B(3.2,.72,18.4,dark,0,.22,0,car);
 B(.22,2.55,18.3,train,1.45,1.7,0,car);
 B(.14,.16,18.4,amber,-1.53,.71,0,car);B(.15,.13,18.4,steel,-1.53,2.89,0,car);
 for(const z of [-7.5,-4.8,-2.1,2.1,4.8,7.5]){
  B(.19,2.3,2.38,train,-1.51,1.73,z,car);
  E(.04,.85,1.51,0x4a8b92,-1.625,1.94,z,car);B(.07,.85,.05,steel,-1.649,1.94,z,car);
  B(.06,.26,1.52,steel,-1.654,.98,z,car);
 }
 for(const z of [-8.3,8.3]){B(3.12,2.46,.2,train,0,1.65,z,car);B(2.56,1.01,.05,0x223e50,0,2,z*1.016,car);E(1.8,.08,.07,0x8fd1c0,0,.79,z*1.018,car);}
 for(let j=-6;j<=6;j+=4){
  B(.65,.13,2.45,0x623933,.6,.82,j,car);B(.11,.55,2.45,0x623933,.88,1.04,j,car);
  E(2.44,.03,.09,0xffe2a0,0,2.89,j,car);
 }
 const door=G(4.12,1.5,-1.0);
 B(.32,2.6,.12,steel,0,0,1.02,door);B(.32,2.6,.12,steel,0,0,-1.02,door);
 E(.24,.08,1.9,0x66ecdc,0,1.26,0,door);
 B(1.03,.14,1.9,steel,.32,-1.45,0,door);A('exit',door,'驶向不存在的站台',2.6);
 const signboard=G(.1,3,-5.8);
 B(4.2,1.05,.19,dark,0,0,0,signboard);sign(['末 班 车','00:00 终点：还没有说再见'],3.97,.92,0,0,.104,signboard,'#ffcb80','#161b24');
 B(.055,1.1,.055,steel,-1.6,.62,0,signboard);B(.055,1.1,.055,steel,1.6,.62,0,signboard);
 const kiosk=G(-4,.0,-4.1);
 B(.87,1.75,.62,0x35676d,0,.88,0,kiosk);B(.77,.47,.03,dark,0,1.41,.327,kiosk);
 sign(['售票处','本次列车，票不作废'],.7,.31,0,1.43,.35,kiosk);
 E(.26,.04,.04,0x82ddc0,0,.95,.344,kiosk);B(.22,.12,.06,steel,0,.61,.35,kiosk);block(-4,-4.1,.52,.35);
 for(let i=0;i<3;i++){const x=-1.2+i*1.14,z=-4.9;const f=G(x,0,z);B(.62,1.0,.38,0x53696c,0,.5,0,f);B(.67,.13,.41,dark,0,1.03,0,f);E(.26,.033,.08,0x5fe1bc,0,1.11,.05,f);for(let j=0;j<3;j++){const k=B(.055,.79,.065,steel,-.2+j*.2,.51,-.29,f);k.rotation.x=-.41;}block(x,z,.34,.24);if(i===1){f.userData.keyway=G(0,1.12,.108,f);A('lock',f,'闸机感应区',2.9);}}
 const seat=G(-1.7,0,4.05);
 B(2.45,.25,.69,steel,0,.39,0,seat);B(.24,.35,.55,dark,-.81,.18,0,seat);B(.24,.35,.55,dark,.81,.18,0,seat);
 const lid=G(0,.54,-.315,seat);B(2.4,.085,.67,0x9b5a36,0,0,.335,lid);B(2.3,.022,.628,0xb6764b,0,.052,.335,lid);
 lid.userData.open={axis:'rotation.x',to:-1.14};A('hide',lid,'松动的长椅坐板',2.85);
 const card=G(-.34,.526,.12,seat);
 B(.24,.012,.158,0xbcdaeb,0,0,0,card);B(.205,.004,.02,0x275565,0,.008,-.026,card);B(.05,.004,.05,amber,.048,.009,.026,card);A('clue',card,'没有印日期的交通卡',2.85);block(-1.7,4.05,1.18,.29);
 const pa=G(1.75,1.42,-6.93);
 B(.35,2.8,.40,0x263a45,0,-.09,0,pa);B(.47,.49,.28,steel,0,.16,.24,pa);B(.39,.37,.045,dark,0,.16,.4,pa);
 for(let j=0;j<7;j++)E(.26,.008,.008,0x8fabb3,0,.012+j*.036,.426,pa);
 E(.075,.05,.014,0xe9a867,0,.396,.42,pa);A('memory',pa,'站台旧广播',2.78);block(1.75,-6.93,.24,.28);
 const poster=sign(['错过的那班车','你等的是谁？'],1.8,.88,-5.22,2.08,2.6);poster.rotation.y=Math.PI/2;A('ambient-posters',poster,'褪色广告',2.95);
 const steps=G(-4.25,0,-8.8);for(let i=0;i<8;i++){B(1.72,.12,.46,steel,0,i*.16,-i*.35,steps);B(1.73,.028,.036,amber,0,i*.16+.07,-i*.35+.19,steps);}block(-4.25,-9.4,.94,1.15);
 const scan=E(.065,.032,.028,0x7bf8cb,0,0,0,signboard);
 light(0x61add0,1.3,-2,3.4,4.7);light(0x9dddee,.95,-.8,3.4,-6);light(0xe4a653,1.15,4.18,2.8,-.96);light(0x7db7de,.66,-2,3,-9.5);
 return {spawn:[0,8.6,0],bounds:[-5.15,3.46,-10.45,10.62],animate(t){scan.position.set(Math.sin(t*.77)*1.84,-.41,.115);}};
};
R[6]=ctx=>{
 const {T,scene,put,B,G,M,C,O,E,A,sign,light,block}=kit(ctx);
 scene.background=new T.Color(0x060811);scene.fog=new T.FogExp2(0x060811,.018);
 const copper=0xa36744,deck=0x30313a,steel=0x626c7a,gold=0xe8ae6f;
 C(10.15,.37,deck,0,-.238,0,null,64);
 for(let i=0;i<5;i++){const tor=O(2.1+i*1.55,.026,i===4?gold:copper,0,.01,0);tor.rotation.x=-Math.PI/2;}
 for(let i=0;i<20;i++){const a=i*Math.PI/10;const beam=B(.053,.013,1.5,copper,Math.sin(a)*8.6,.008,Math.cos(a)*8.6);beam.rotation.y=a;}
 for(let i=0;i<16;i++){
  const a=i*Math.PI*2/16,x=Math.sin(a)*9.3,z=Math.cos(a)*9.3;
  C(.105,2.4,copper,x,1.18,z);E(.17,.055,.17,0xffb497,x,2.37,z);
  if(!i){const beam=O(9.34,.071,steel,0,.92,0);beam.rotation.x=Math.PI*.5;}
 }
 const dome=G(0,1.64,0);
 const bars=new T.LineBasicMaterial({color:0x786962,transparent:true,opacity:.7});
 for(let i=0;i<8;i++){
  if(i===3)continue;
  const a=i*Math.PI/8,pos=[];
  for(let j=0;j<=42;j++){const p=j*Math.PI/42;pos.push(new T.Vector3(9.58*Math.cos(p)*Math.sin(a),9.4*Math.sin(p),9.58*Math.cos(p)*Math.cos(a)));}
  dome.add(new T.Line(new T.BufferGeometry().setFromPoints(pos),bars));
 }
 for(let i=1;i<5;i++){const a=i*.28;const o=O(9.57*Math.cos(a),.044,steel,0,1.64+Math.sin(a)*9.4,0);o.rotation.x=Math.PI/2;}
 const stars=new Float32Array(1400*3);for(let i=0;i<stars.length;i++)stars[i]=Math.sin(i*29.413+Math.sin(i)*93.37)*50;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(stars,3));scene.add(new T.Points(geo,new T.PointsMaterial({color:0xbbd5ff,size:.087,transparent:true,opacity:.82})));
 const moon=M(new T.SphereGeometry(2.15,32,22),0x546180,11.5,9.2,-20);
 const lunar=O(3.06,.065,0xd29c83,11.5,9.2,-20);lunar.rotation.set(1.04,.17,-.38);
 const scope=G(0,0,-1.8);C(1.73,.18,0x3b3e48,0,.09,0,scope,44);C(.59,1.77,steel,0,.99,0,scope);
 for(let i=0;i<3;i++){const a=i*2*Math.PI/3;const o=B(.22,.25,1.12,copper,Math.sin(a)*.73,.31,Math.cos(a)*.73,scope);o.rotation.y=a;}
 const tube=G(0,2.65,0,scope);tube.rotation.set(-.84,0,-.25);const barrel=C(.58,3.42,deck,0,0,0,tube);barrel.rotation.z=Math.PI/2;
 for(const x of [-1.77,-1.32,.98,1.67]){const o=O(.64,.104,copper,x,0,0,tube);o.rotation.y=Math.PI/2;}
 const lens=C(.49,.14,0x417795,1.77,0,0,tube);lens.rotation.z=Math.PI/2; block(0,-1.8,1.38,1.37);
 const console=G(2.1,0,-1.4);B(.94,1.05,.72,deck,0,.52,0,console);B(1.09,.245,.75,steel,0,1.08,0,console);
 const dials=[];for(let i=0;i<3;i++){const o=G((i-1)*.32,1.03,.405,console);C(.131,.11,copper,0,0,0,o).rotation.x=Math.PI/2;E(.024,.08,.019,0xffc786,0,.06,.064,o);dials.push(o);}
 console.userData.parts=dials;A('lock',console,'望远镜准直仪',2.75);block(2.1,-1.4,.49,.38);
 sign(['光 路 准 直','校准通道 / 01 · 02 · 03'],.78,.3,0,1.46,.22,console);
 const cabinet=G(-3.55,0,3.0);B(1.1,1.1,.65,steel,0,.55,0,cabinet);
 B(.94,.39,.031,deck,0,.85,.337,cabinet);B(.94,.39,.031,deck,0,.28,.337,cabinet);
 const tray=G(0,.56,.33,cabinet);B(.89,.035,.47,0x643937,0,.012,-.194,tray);
 B(.99,.21,.071,copper,0,0,.054,tray);B(.31,.055,.11,steel,0,.017,.12,tray);
 tray.userData.open={axis:'position.z',to:.83};A('hide',tray,'光学器材抽屉',2.7);
 const relic=G(0,.086,-.082,tray);const rim=O(.15,.025,copper,0,0,0,relic);rim.rotation.x=Math.PI/2;C(.135,.032,0x6aabd0,0,0,0,relic);A('clue',relic,'备用光学镜片',2.8);block(-3.55,3,.57,.35);
 const rec=G(-3.56,0,-3.15);C(.4,1.05,deck,0,.53,0,rec);B(.94,.41,.61,steel,0,1.15,0,rec);B(.81,.23,.035,0x142a3a,0,1.19,.323,rec);
 for(let i=0;i<12;i++)E(.013,.03+Math.abs(Math.sin(i*1.67))*.10,.009,0x88d6dd,(i-5.5)*.052,1.2,.35,rec);
 const ant=C(.023,.53,copper,.33,1.61,-.03,rec);ant.rotation.z=-.32;
 A('memory',rec,'短波通讯装置',2.95);block(-3.56,-3.15,.47,.33);
 const aperture=G(0,1.55,-6.85);O(1.28,.08,copper,0,0,0,aperture);O(1.12,.023,0xf1b28a,0,0,.02,aperture);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;E(.064,.064,.042,0xf6beda,Math.sin(a)*1.28,Math.cos(a)*1.28,.071,aperture);}
 E(2.4,.071,.75,0x397289,0,-1.5,.12,aperture);A('exit',aperture,'通往海面的无重力窗口',2.7);
 const drift=[];
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7,g=G(Math.sin(a)*6.7,3.7+i%3,Math.cos(a)*6.7);const slab=B(2.25,.17,1.27,0x38424f,0,0,0,g);B(2.14,.031,.071,copper,0,.099,.53,g);B(.89,.12,.67,steel,0,.14,0,g);if(i===0||i===5){const orr=O(.45,.041,copper,0,.51,0,g);orr.rotation.x=1.09;O(.39,.026,0xa6c0dc,0,.51,0,g);}else{for(let j=0;j<3;j++)C(.077,.33,0x69849d,(j-1)*.28,.28,0,g);}drift.push([g,g.position.y,a]);}
 light(0x98bbfe,1.2,-2.8,4.8,2.3);light(0xec965d,.83,0,3.5,-4.3);light(0x84b6ff,.8,-6.8,3.0,-4.5);light(0x6fc9e9,.86,0,3.1,-7.4);
 return {spawn:[0,5.98,0],bounds:[-7,7,-8,8],animate(t){for(const [g,y,a] of drift){g.position.y=y+.31*Math.sin(t*.58+a);g.rotation.set(.16*Math.sin(t*.51+a),a+.22*Math.sin(t*.21+a),.073*Math.cos(t*.37+a));}moon.rotation.y=t*.055;tube.rotation.z=-.25+.034*Math.sin(t*.31);}};
};})();
