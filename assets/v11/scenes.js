/* Original BOBO V11 environment direction. Models and photographs are the game's licensed assets. */
window.BOBOScenes = function BOBOScenes(renderer) {
  "use strict";
  const T=THREE, group=new T.Scene(), roots=new T.Group();
  group.add(roots);
  const bounds={minX:-5.75,maxX:5.75,minZ:-5.75,maxZ:5.75};
  const loader=new T.GLTFLoader(), texLoader=new T.TextureLoader(), models=new Map(), textures=new Map();
  let generation=0, stage=null, motion=[];
  const clamp=(n,l,u)=>Math.min(u,Math.max(l,n));
  const TAU=Math.PI*2;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const X=[-3,3,-3,3], Z=[-2.8,-2.8,1.3,1.3];
  const chapters=[
    {back:0x142232, haze:.022,ambient:0x88ace0, earth:0x6c5356, key:0xf0cfab,k:.9,fill:0x7aa8ee,f:.65, trim:0x312b31, floor:0x68777d, wall:0x61727c, design:'slate'},
    {back:0x241810, haze:.019,ambient:0xd4b390, earth:0x59453a, key:0xffddaa,k:1.05,fill:0x9abcf4,f:.27, trim:0x57402d,floor:0xae7d56, wall:0x9e6e3d,design:'wood'},
    {back:0x131f1b, haze:.018,ambient:0xa7c2af, earth:0x674933, key:0xffcf8c,k:.85,fill:0x7ec9bc,f:.46, trim:0x413022,floor:0x947052, wall:0x425c46,design:'wood'},
    {back:0x182136, haze:.020,ambient:0x9eadd7, earth:0x756758, key:0xffc293,k:.76,fill:0x8cabf1,f:.55, trim:0x45445e,floor:0x726d84, wall:0x5b6784,design:'wood'},
    {back:0x102b2c, haze:.027,ambient:0x80bbc4, earth:0x3e6564, key:0xafe9e4,k:.91,fill:0xe4914a,f:.32, trim:0x374b4a,floor:0x647177, wall:0x3b5961,design:'metal'},
    {back:0x180e32, haze:.032,ambient:0xc7a5e5, earth:0x785289, key:0xffa8c5,k:.83,fill:0x82afff,f:.72, trim:0x52406c,floor:0x61426f, wall:0x574280,design:'glass'},
    {back:0x070f28, haze:.019,ambient:0xa1b7e7, earth:0x66617c, key:0xdce2ff,k:.75,fill:0xe1ad71,f:.5, trim:0x354660,floor:0x6b738b, wall:0x4a5c82,design:'stone'},
    {back:0x060c20, haze:.03,ambient:0x9ebbef, earth:0x596895, key:0xceecff,k:.85,fill:0xe6bda5,f:.65, trim:0x404b64,floor:0x495773, wall:0x67759e,design:'glass'}
  ];
  const bronze=0xb78d5c, ivory=0xf1d6a8;
  const preload=(map,key,fn)=>{if(!map.has(key))map.set(key,fn().catch(err=>{map.delete(key);throw err}));return map.get(key)};
  const obtainModel=file=>preload(models,file,()=>new Promise((ok,no)=>loader.load('assets/models/'+file+'.glb',ok,undefined,no)));
  const obtainTexture=file=>preload(textures,file,()=>new Promise((ok,no)=>texLoader.load('assets/textures/'+file+'.jpg',ok,undefined,no)));
  function build(parent, palette, localMotion){
    const N=()=>new T.Group();
    const m=(color,roughness=.68,metalness=.02)=>new T.MeshStandardMaterial({color,roughness,metalness});
    const lit=(c,i=.55)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.45});
    const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,toneMapped:false});
    const brass=m(bronze,.39,.31), iron=m(0x354553,.48,.33), ebony=m(0x40303b), gold=lit(0xffcc88,.26);
    const jobs=[];
    let contactMap=null;
    function contact(x,z,w,h){
      if(!contactMap){
        const c=document.createElement('canvas');c.width=c.height=32;
        const ctx=c.getContext('2d'),g=ctx.createRadialGradient(16,16,2,16,16,16);
        g.addColorStop(0,'rgba(7,9,18,.77)');g.addColorStop(.45,'rgba(7,9,18,.32)');g.addColorStop(1,'rgba(7,9,18,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,32,32);contactMap=new T.CanvasTexture(c)
      }
      const mat=new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,toneMapped:false});
      const shadow=geo(new T.PlaneGeometry(w,h),mat,[x,.016,z]);shadow.rotation.x=-Math.PI/2;
    }
    function at(o,p=[0,0,0], host=parent) { o.position.set(...p);host.add(o);return o }
    function geo(g,mat,p,host=parent,cast=false){const o=new T.Mesh(g,mat);o.castShadow=cast;o.receiveShadow=true;return at(o,p,host)}
    function box(w,h,d,p,mat,host){return geo(new T.BoxGeometry(w,h,d),mat,p,host)}
    function cylinder(r,R,h,p,mat,host){return geo(new T.CylinderGeometry(r,R,h,22),mat,p,host)}
    function sphere(r,p,mat,host,wide=20,hi=12){return geo(new T.SphereGeometry(r,wide,hi),mat,p,host)}
    function ring(r,t,p,mat,host,flat=false,sweep=TAU){const o=geo(new T.TorusGeometry(r,t,9,56,sweep),mat,p,host);if(flat)o.rotation.x=Math.PI/2;return o}
    function beam(a,b,r,mat,host){
      const A=V(...a),B=V(...b),d=B.clone().sub(A),o=cylinder(r,r,d.length(),A.addScaledVector(d,.5).toArray(),mat,host);
      o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
    }
    function line(a,b,col,host=parent) {const l=new T.Line(new T.BufferGeometry().setFromPoints([V(...a),V(...b)]), new T.LineBasicMaterial({color:col,transparent:true,opacity:.45}));host.add(l);return l}
    function textPlane(text,w,h,p,font='Georgia',fg='#d4ba92',bg='#171c26',host=parent){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');
      c.fillStyle=bg;c.fillRect(0,0,512,128);
      c.strokeStyle='#b39b795e';c.lineWidth=2;c.strokeRect(9,9,494,110);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.font='36px '+font;
      c.fillText(text,256,64,466);
      const t=new T.CanvasTexture(canvas);t.encoding=T.sRGBEncoding;
      return geo(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}),p,host);
    }
    function mapTo(mat,file,repeat=[1,1],normal=false){
      jobs.push(obtainTexture(file).then(t=>{
        const copy=t.clone();copy.userData={v11Transient:true};
        copy.wrapS=copy.wrapT=T.RepeatWrapping;copy.repeat.set(...repeat);
        copy.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
        if(!normal)copy.encoding=T.sRGBEncoding;
        copy.needsUpdate=true;mat[normal?'normalMap':'map']=copy;mat.needsUpdate=true;
      }));
    }
    function model(file,p,size,ang=0,opts={}) {
      jobs.push(obtainModel(file).then(g=>{
        const wrap=N(),a=g.scene.clone(true);
        a.rotation.set(opts.pitch||0,ang,opts.roll||0);wrap.add(a);
        wrap.updateMatrixWorld(true);
        const dim=new T.Box3().setFromObject(wrap).getSize(V());
        if(typeof size==='number')wrap.scale.setScalar(size/Math.max(dim.x,dim.y,dim.z));
        else wrap.scale.set(size[0]/dim.x,size[1]/dim.y,size[2]/dim.z);
        wrap.updateMatrixWorld(true);
        const bb=new T.Box3().setFromObject(wrap),c=bb.getCenter(V());
        wrap.position.set(p[0]-c.x,p[1]-(opts.top?bb.max.y:bb.min.y),p[2]-c.z);
        wrap.name=file;
        if(p[1]===0&&!opts.top)contact(p[0],p[2],Math.max(1,bb.max.x-bb.min.x)*1.31,Math.max(.7,bb.max.z-bb.min.z)*1.64);
        wrap.traverse(o=>{
          if(!o.isMesh)return;
          o.userData.sharedGeometry=true;
          if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();
          o.castShadow=!!opts.cast; o.receiveShadow=true;
          if(opts.material) o.material=opts.material;
          else {
            const alter=old=>{const v=old.clone();v.userData.sharedMaps=true; if(opts.tone&&v.color)v.color.multiplyScalar(opts.tone);return v};
            o.material=Array.isArray(o.material)?o.material.map(alter):alter(o.material)
          }
        });
        parent.add(wrap);
      }));
    }
    const floor=m(palette.floor,palette.design==='slate'?.38:.78,.09), wall=m(palette.wall,.86), trim=m(palette.trim,.64);
    if(palette.design==='wood'){
      mapTo(floor,'floor-color',[3,3]);mapTo(floor,'floor-normal',[2,2],true);
      mapTo(wall,'wall-color',[2,1]);
    }
    if(palette.design==='slate'){
      mapTo(floor,'wall-color',[3,3]);mapTo(floor,'wall-normal',[3,3],true);
      floor.normalScale.set(.3,.3);
    }
    if(palette.design==='stone')mapTo(floor,'wall-normal',[4,4],true);
    if(palette.design==='metal')mapTo(wall,'wall-normal',[4,2],true);
    const roof=m(palette.trim,.84);
    function floors(style) {
      box(13,.26,13,[0,-.13,0],floor);
      if(style==='slate'||style==='metal'){
        const seam=m(style==='slate'?0x3e484f:0x31474c);
        for(let i=-5;i<=5;i+=2){box(.017,.009,12.7,[i,.003,0],seam);box(12.7,.009,.017,[0,.004,i],seam)}
      }
      if(style==='stone')for(const r of [1.0,2.75,4.18,5.9])ring(r,.017,[0,.014,0],brass,parent,true);
    }
    function moulding(kind='wood'){
      for(const x of [-6.45,6.45]){
        box(.24,4.5,13,[x,2.25,0],wall);
        for(const y of [.07,1.0,4.31])box(.31,.16,13,[x,y,0],trim);
      }
      for(const z of [-6.39,6.47]){
        box(13,4.5,.24,[0,2.25,z],wall);
        for(const y of [.07,1.0,4.31])box(13,.16,.30,[0,y,z],trim)
      }
      box(13,.23,13,[0,4.57,0],roof);
      if(kind==='metal'){
        for(const x of [-6.25,6.25])for(const z of [-5.4,-2.7,0,2.7,5.4])box(.21,4.34,.2,[x,2.17,z],iron);
        for(const z of [-5,0,5])box(13,.15,.23,[0,4.36,z],iron)
      } else {
        for(const z of [-5,-1.8,1.5,4.8])box(13,.16,.21,[0,4.41,z],trim);
        for(const z of [-6.22,6.28])for(let x=-5.2;x<6;x+=1.63)box(1.51,.74,.075,[x,.5,z],trim);
      }
    }
    function support(i,kind='plinth',label=''){
      const [x,z]=[X[i],Z[i]];
      const base=kind==='console'?iron:trim;
      contact(x,z,1.88,1.44);
      if(kind==='table'){
        for(const a of [-.39,.39])for(const b of [-.27,.27])cylinder(.055,.08,.9,[x+a,.46,z+b],base);
        box(1.07,.12,.8,[x,.93,z],base);box(1.1,.07,.84,[x,1,z],brass);
      } else if(kind==='console'){
        box(.9,.1,.74,[x,.05,z],base);
        box(.66,.92,.61,[x,.55,z],base);
        box(.96,.12,.76,[x,1,z],base);
        box(.82,.022,.63,[x,1.071,z],m(0x223c4d,.28,.31));
        box(.6,.025,.03,[x,.92,z+.318],lit(0x70d3d6,.7));
      } else if(kind==='memory'){
        cylinder(.59,.67,.14,[x,.07,z],basic(0x795ca9));
        cylinder(.49,.48,.046,[x,.87,z],basic(0xe1bbff,.77));
        ring(.61,.013,[x,.69,z],lit(0xc5a1e9),parent,true);
      } else {
        cylinder(.49,.57,.12,[x,.06,z],base);
        cylinder(.32,.43,.77,[x,.48,z],base);
        cylinder(.53,.47,.14,[x,.927,z],base);
        ring(.516,.018,[x,.97,z],brass,parent,true);
      }
      if(label)textPlane(label,.77,.16,[x,.74,z+.401],'Georgia');
      return [x,z]
    }
    function aperture(w,h,p,style='rain',ang=0){
      const amp=N();at(amp,p);amp.rotation.y=ang;
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=512;const ctx=canvas.getContext('2d');
      const fade=ctx.createLinearGradient(0,0,0,512);
      if(style==='dawn'){fade.addColorStop(0,'#142743');fade.addColorStop(.58,'#8f8599');fade.addColorStop(.82,'#dfae9e');fade.addColorStop(1,'#f8c697')}
      else{fade.addColorStop(0,'#061220');fade.addColorStop(.63,'#18365a');fade.addColorStop(1,'#526777')}
      ctx.fillStyle=fade;ctx.fillRect(0,0,768,512);
      let seed=14;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
      const glow=ctx.createRadialGradient(style==='dawn'?510:223,style==='dawn'?382:153,14,style==='dawn'?510:223,style==='dawn'?382:153,220);
      glow.addColorStop(0,style==='dawn'?'#fff2c070':'#c3dcf660');glow.addColorStop(1,'#dde9f900');ctx.fillStyle=glow;ctx.fillRect(0,0,768,512);
      for(let k=0;k<4;k++){
        ctx.beginPath();ctx.moveTo(0,512);
        for(let x=0;x<=780;x+=9){const y=409+k*23+Math.sin(x*(.007+k*.001)+k*.87)*(25-k*3)+rand()*(6-k); ctx.lineTo(x,y)}
        ctx.lineTo(768,512);ctx.closePath();ctx.fillStyle=['#4b567a','#343954','#272e48','#141f34'][k];ctx.fill();
      }
      if(style==='rain'){
        ctx.lineWidth=1.0;
        for(let i=0;i<85;i++){const x=rand()*768,y=rand()*512;ctx.strokeStyle=i%3?'#adcee546':'#b8dff080';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-13,y+43+rand()*42);ctx.stroke();}
      }
      const image=new T.CanvasTexture(canvas);image.encoding=T.sRGBEncoding;
      geo(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:image,toneMapped:false}),[0,0,0],amp);
      for(const x of [-w*.5,0,w*.5])box(.105,h+.14,.095,[x,0,.04],trim,amp);
      for(const y of [-h*.5,.12,h*.5])box(w+.16,.095,.11,[0,y,.04],trim,amp);
      box(w+.27,.14,.23,[0,-h*.5-.08,.10],brass,amp);
      if(style==='rain'){
        const n=58, pos=new Float32Array(n*6), drops=Array.from({length:n},()=>[rand()*w-w/2,rand()*h-h/2,.70+rand()*.83]);
        const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
        const rr=new T.LineSegments(g,new T.LineBasicMaterial({color:0xb5d2ef,transparent:true,opacity:.29}));
        rr.position.z=.015;amp.add(rr);
        localMotion.push((t,dt)=>{
          for(let i=0;i<n;i++){const d=drops[i], y=((d[1]+h*.5-t*d[2])%h+h)%h-h*.5;
            pos.set([d[0],y,0,d[0]-.043,y-.16,0],i*6)}
          g.attributes.position.needsUpdate=true;
        });
      }
    }
    function lamp(x,y,z,ambient=0xffc982){
      const lens=lit(ambient,.8);
      box(.105,.52,.08,[x,y+.08,z-.26],brass);
      beam([x,y+.22,z-.26],[x,y+.25,z],.03,brass);
      cylinder(.16,.22,.26,[x,y,z],lens);
      for(let k=0;k<4;k++){const a=k*TAU/4;beam([x+Math.cos(a)*.15,y+.13,z+Math.sin(a)*.15],[x+Math.cos(a)*.212,y-.13,z+Math.sin(a)*.212],.017,brass)}
      cylinder(.18,.18,.07,[x,y+.16,z],brass);
      cylinder(.225,.225,.05,[x,y-.14,z],brass)
    }
    function portal(w,h,p,sh=0x83bcda, techno=false){
      const f=lit(sh,.47),back=basic(0x132434,.86); const a=N();at(a,p);
      box(w,h,.1,[0,h*.5,0],back,a);box(w+.28,.22,.27,[0,h,.04],brass,a);
      for(const x of [-w/2,w/2]){
        box(.25,h+.2,.23,[x,h*.5,.04],techno?iron:trim,a);
        box(.042,h-.34,.022,[x*.89,h*.5,.131],f,a)
      }
      box(w,.026,.024,[0,h-.17,.13],f,a);
      if(techno){
        for(let i=0;i<4;i++){const y=.24+i*.3;box(w-.3,.012,.014,[0,y,.064],f,a)}
        localMotion.push(t=>{f.emissiveIntensity=.35+.20*Math.sin(t*2)})
      }
      return a
    }
    function mural(p,w,h,opts={}){
      const a=N();at(a,p);
      if(opts.ang)a.rotation.y=opts.ang;
      box(w+.12,h+.12,.09,[0,0,0],brass,a);box(w+.04,h+.04,.105,[0,0,.02],ebony,a);
      const portrait=m(0xffdbc3,.95);
      portrait.emissive.setHex(opts.echo?0x905bb1:0x4d332c);portrait.emissiveIntensity=.28;
      jobs.push(obtainTexture('bobo-portrait').then(tex=>{tex.encoding=T.sRGBEncoding;portrait.map=tex;portrait.emissiveMap=tex;portrait.userData.sharedMaps=true;portrait.needsUpdate=true}));
      geo(new T.PlaneGeometry(w,h),portrait,[0,0,.077],a)
      if(opts.echo){
        localMotion.push(t=>{a.position.y=p[1]+.09*Math.sin(t*.64+.3);portrait.emissiveIntensity=.32+.09*Math.sin(t*.94)});
      }
    }
    function cup(x,y,z,tint=0xddcaa2,chip=false,host=parent){
      const c=m(tint,.38);
      cylinder(.118,.102,.187,[x,y+.093,z],c,host);
      cylinder(.093,.093,.008,[x,y+.189,z],m(0x694538,.52),host);
      ring(.109,.011,[x,y+.193,z],c,host,true,chip?TAU-.36:TAU);
      ring(.057,.012,[x+.136,y+.104,z],c,host);
      cylinder(.16,.166,.021,[x,y-.009,z],c,host)
    }
    function rug(x,z,w,d,c=0x8b4967,host=parent){
      const r=m(c,.99);mapTo(r,'rug-color',[1,1]);mapTo(r,'rug-normal',[3,3],true);
      box(w,.015,d,[x,.012,z],r,host);
      for(const k of [-1,1]) {
        box(.025,.012,d,[x+k*(w*.5-.1),.021,z],brass,host);
        box(w,.012,.025,[x,.021,z+k*(d*.5-.1)],brass,host)
      }
    }
    function smallFurniture(x,z,w,d,h=1.09){
      box(w,.12,d,[x,h,z],trim);box(w*.86,h-.15,d*.88,[x,(h-.15)/2,z],trim);
      for(const y of [.33,.64,.89]){
        box(w*.75,.234,.051,[x,y,z+d*.452],m(0x48363c));
        box(w*.2,.02,.057,[x,y,z+d*.49],brass)
      }
    }
    function glowStars(n,rad,center=V(),colors=[0xd3deff,0xa1c0e8,0xead6be]){
      const pos=new Float32Array(n*3), cs=new Float32Array(n*3);
      let s=13931;const rand=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
      for(let i=0;i<n;i++){
        const y=rand()*1.62-.55,a=rand()*TAU,r=rad*(.82+rand()*.18),k=Math.sqrt(Math.max(0,1-y*y));
        pos.set([center.x+r*Math.cos(a)*k,center.y+r*y,center.z+r*Math.sin(a)*k],i*3);
        new T.Color(colors[i%colors.length]).multiplyScalar(.54+rand()*.46).toArray(cs,i*3)
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(cs,3));
      const o=new T.Points(g,new T.PointsMaterial({size:rad>30?.105:.052,sizeAttenuation:true,transparent:true,opacity:.82,vertexColors:true,depthWrite:false,fog:false}));parent.add(o);
      return o
    }
    function reactor(p,r=.66,color=0x76c5db,spin=1){
      const a=N();at(a,p);const core=lit(color,.9), shell=m(0x466671,.34,.24);
      const central=geo(new T.IcosahedronGeometry(r*.43,1),core,[0,0,0],a);
      for(let i=0;i<3;i++){
        const hoop=ring(r*(1+i*.10),.024,[0,0,0],i===1?lit(color,.61):shell,a);
        hoop.rotation.set(.62+i*1.72,.23+i*.78,0);
        localMotion.push(t=>{hoop.rotation.z=t*spin*(i%2?.24:-.26)+i})
      }
      localMotion.push(t=>{central.rotation.set(t*.18,t*.34,0);core.emissiveIntensity=.72+.22*Math.sin(t*2.3)});
      return a
    }
    function curtains(x,y,z,w,h,side=1){
      const g=new T.PlaneGeometry(w,h,20,8),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=(p.getX(i)/w+.5),v=(p.getY(i)/h+.5);
        p.setX(i,p.getX(i)+(1-v)*side*w*.20);
        p.setZ(i,Math.sin(u*TAU*5)*.083+.072*Math.sin(v*TAU));
      }
      g.computeVertexNormals();const mat=m(0x455d86,.92);mat.side=T.DoubleSide;
      geo(g,mat,[x,y,z])
    }
    function cot(x,z,metal=false){
      const width=2.65,depth=2.42;
      box(width,.22,depth,[x,.34,z],metal?iron:trim);
      for(const a of [-1,1])for(const b of [-1,1])cylinder(.062,.08,.33,[x+a*1.18,.17,z+b],brass);
      box(2.51,.31,2.24,[x,.59,z],m(metal?0x85aa9d:0xc3b5be,.95));
      box(2.52,.11,1.73,[x,.75,z+.2],m(metal?0x497982:0x66759c,.92));
      for(const j of [-.58,.58]){
        const pillow=sphere(1,[x+j,.85,z-.73],m(0xc3bdc6,.92));pillow.scale.set(.52,.146,.32)
      }
      box(width,1.1,.16,[x,.96,z-depth/2],metal?iron:trim);
      for(const j of [.24,.55])box(width-.17,.032,.014,[x,.6+j,z-depth/2+.087],brass)
    }
    function filmStrips(color=0x9d87dc){
      for(const [x,z] of [[-5,-3],[5,-3],[-5,0],[5,0],[-5,3],[5,3]]){
        const a=N();at(a,[x,2.3,z]);a.rotation.y=Math.PI/2*(x<0?1:-1);
        for(const tx of [-.61,.61])box(.057,2.24,.029,[tx,0,0],lit(color,.53),a);
        for(const y of [-1.11,1.11])box(1.24,.042,.04,[0,y,0],lit(color,.53),a);
        localMotion.push(t=>{a.position.y=2.3+.29*Math.sin(t*.55+z+x);a.rotation.z=Math.sin(t*.32+z)*.15});
      }
    }
    return {m,lit,basic,brass,iron,ebony,gold,box,cylinder,sphere,ring,beam,line,textPlane,model,floors,moulding,support,aperture,lamp,portal,mural,cup,rug,smallFurniture,glowStars,reactor,curtains,cot,filmStrips,wall,floor,trim,jobs}
  }
  const fabricators=[
    (b,p,mot)=>{
      b.floors('slate');b.moulding('slate');
      b.aperture(3.45,2.71,[-3.8,2.57,-6.235],'rain');
      b.aperture(3.45,2.71,[3.8,2.57,-6.235],'rain');
      b.aperture(2.6,2.5,[-6.28,2.65,-.25],'rain',Math.PI/2);
      b.portal(1.92,3.15,[0,0,-5.81],0xe4c8a2);
      b.lamp(-1.31,2.7,-5.74);b.lamp(1.31,2.7,-5.74);
      b.textPlane('雨 后 · 玄 关',2.1,.27,[0,3.84,-6.22]);
      for(let i=0;i<4;i++)b.support(i,'plinth',['雨痕衣架','留声匣','未寄出的信','玄关灯阵'][i]);
      b.model('letter',[-3,1.01,1.26],[.55,.065,.35],.5);
      b.model('music-box',[3,1.00,-2.84],.52,Math.PI);
      for(const [x,k] of [[-3,0],[-3.23,1]]) {
        b.beam([x,1.04,-2.74],[x+.23,1.58,-2.98+k*.15],.029,b.iron);
        b.ring(.087,.017,[x+.24,1.59,-2.96+k*.15],b.brass,p,false,Math.PI*1.4)
      }
      for(let k=0;k<9;k++)b.box(.1,.04,.1,[2.8+(k%3)*.2,1.047,1.1+Math.floor(k/3)*.2],k%3===0?b.lit(0xe6b475,.64):b.iron);
      b.model('exit-door',[0,0,6.22],[2.61,3.57,.24],Math.PI);
      b.rug(0,3.46,2.1,2.67,0x3b465c);
      b.smallFurniture(4.9,-.65,.95,.46,.94);b.model('chair',[4.9,0,3.94],.94,Math.PI/3);
      const ripples=Array.from({length:6},(_,i)=>b.ring(.2,.007,[i*.62-1.6,.017,4.8+i%2*.2],b.basic(0xa6c9ef,.30),p,true));
      mot.push(t=>ripples.forEach((r,i)=>{const k=(t*.43+i*.19)%1;r.scale.setScalar(.45+k*1.8);r.material.opacity=.30*(1-k)}))
    },
    (b,p,mot)=>{
      b.floors('wood');b.moulding('wood');b.rug(0,0,9.2,7.8,0x935a51);
      b.aperture(3.25,2.72,[-3.6,2.72,-6.235],'dawn');
      b.aperture(3.25,2.72,[3.6,2.72,-6.235],'dawn');
      b.portal(1.92,3.4,[0,0,-5.88],0xe5c69a);
      b.model('sofa',[5.14,0,.35],[1.31,1.2,3.65],-Math.PI/2);
      b.model('chandelier',[0,4.4,-.2],1.65,0,{top:true});
      b.lamp(-5.62,2.35,-3.8);b.lamp(5.62,2.35,-3.8);
      b.mural([5.74,2.93,.15],1.02,1.36,{ang:-Math.PI/2});
      b.support(0,'table','缺口双杯');b.cup(-3.21,1.05,-2.8,0xe7c7a3,true);b.cup(-2.84,1.05,-2.84,0x9f9b91);
      b.support(1,'table','旧音乐盒');b.model('music-box',[3,1.035,-2.83],.67,Math.PI);
      b.support(2,'table','沙发相册');b.model('books',[-3,1.037,1.13],[.46,.23,.3],Math.PI);
      b.support(3,'table','餐桌托盘');b.cylinder(.38,.35,.029,[3,1.06,1.3],b.brass);
      for(const x of [2.83,3.16]) b.cup(x,1.08,1.27,0xdaa18b);
      b.smallFurniture(5.23,3.1,.91,.63,.82);
      const flame=b.sphere(.037,[5.17,1.05,3.12],b.lit(0xffc17a,1.3));
      mot.push(t=>{let k=Math.sin(t*13)*.08+1;flame.scale.set(k*.83,k*1.6,k*.8)})
    },
    (b,p,mot)=>{
      b.floors('wood');b.moulding('wood');
      b.portal(1.96,3.4,[0,0,-5.85],0xa6c5aa);
      b.model('bookshelf',[-4.64,0,-5.80],[2.98,3.6,.66],0);
      b.model('bookshelf',[4.64,0,-5.80],[2.98,3.6,.66],0);
      for(const sx of [-1,1])for(const y of [sx<0?.87:1.61,2.30])b.model('books',[sx*4.7,y,-5.50],[1.5,.25,.20],Math.PI);
      b.model('bookshelf',[5.86,0,1.3],[.69,3.31,2.66],-Math.PI/2);
      b.model('desk',[-.1,0,3.68],[2.18,.97,1.14],0);b.model('desk-lamp',[-.62,.96,3.59],.7,.5);
      b.model('chair',[0,0,4.85],1.12,Math.PI);
      b.lamp(-1.37,2.85,-5.65);b.lamp(1.37,2.85,-5.65);
      b.support(0,'table','答录机');b.model('music-box',[-3,1.03,-2.82],.49,Math.PI);
      b.support(1,'plinth','齿轮书柜');b.model('safe',[3,1.025,-2.94],.80);
      b.support(2,'table','信号接线盘');b.box(.67,.042,.51,[-3,1.07,1.31],b.iron);
      for(const d of [-.22,0,.22]){
        b.ring(.055,.017,[-3+d,1.101,1.13],b.lit(0xe2b770,.8),p,true);
        b.ring(.055,.017,[-3+d,1.101,1.46],b.lit(0x70b98d,.7),p,true)
      }
      b.support(3,'table','宅邸原图');b.cylinder(.29,.31,.08,[3,1.09,1.3],b.brass);
      b.model('letter',[3,1.13,1.28],.49,.3);
      b.mural([-6.16,2.85,-.46],1.16,1.53,{ang:Math.PI/2})
    },
    (b,p,mot)=>{
      b.floors('wood');b.moulding('wood');
      b.aperture(4.33,2.39,[3.48,2.85,-6.24],'dawn');
      b.curtains(1.53,2.73,-6.08,.81,3.23);b.curtains(5.45,2.73,-6.08,.81,3.23,-1);
      b.cot(-4.08,-4.63);b.rug(-3.65,-4.47,4.32,3.6,0x555582);
      b.portal(1.82,3.2,[0,0,-5.82],0xdce3ff);
      b.model('chandelier',[.3,4.42,.1],1.13,0,{top:true,tone:.75});
      b.smallFurniture(4.99,.43,1.09,.57,.98);
      b.mural([5.86,2.85,.63],1.0,1.33,{ang:-Math.PI/2});
      for(let i=0;i<4;i++)b.support(i,'table',['裂开的合照','双路台灯','残帧投影','床尾暗格'][i]);
      b.mural([-3,1.26,-2.95],.26,.35,{ang:.16});b.model('letter',[-3.13,1.04,-2.74],.31,-.8);
      b.model('desk-lamp',[3,1.027,-2.9],.53,Math.PI*.45);
      b.ring(.23,.02,[-3,1.29,1.15],b.brass);
      b.cylinder(.21,.21,.045,[-3,1.29,1.135],b.m(0xf1d0ac)).rotation.x=Math.PI/2;
      b.beam([-3,1.29,1.18],[-2.93,1.40,1.18],.014,b.iron);
      b.beam([-3,1.29,1.183],[-3.13,1.34,1.183],.013,b.iron);
      b.model('books',[3,1.036,1.24],[.46,.22,.26],Math.PI);
      const snow=b.glowStars(118,5.1,new T.Vector3(4.3,1.1,-5.4),[0xeed1bb,0xb4c4df]);
      mot.push(t=>{snow.rotation.y=t*.025;snow.material.opacity=.26})
    },
    (b,p,mot)=>{
      b.floors('metal');b.moulding('metal');
      b.portal(2.25,3.7,[0,0,-5.91],0x9aeada,true);
      b.textPlane('档 案  07 · BEACON',3.1,.33,[0,4.02,-6.20],'monospace','#9de6dc');
      for(const x of [-5.75,5.75]){
        for(const y of [1.29,3.52])b.beam([x,y,-5.84],[x,y,5.84],y<2?.075:.11,b.iron);
        for(const z of [-4.7,0,4.6]){b.beam([x,1.22,z],[x,4.13,z],.09,b.brass);b.sphere(.113,[x,3.50,z],b.iron,p,9,8)}
      }
      for(let i=0;i<4;i++){
        const [x,z]=b.support(i,'console',['九格配电盘','消耗监测台','应答录放机','四阀缓冲器'][i]);
        b.reactor([x,1.38,z-.18],.22,i%2?0x96eadb:0xdab56d,i%2?-1:1);
        for(const j of [-.28,.28])b.beam([x+j,.13,z],[x+j,.03,z+.47],.019,b.lit(0x6cb6bd,.52))
      }
      for(const x of [-4.7,4.7]){
        b.cylinder(.47,.56,2.76,[x,1.4,-5.30],b.iron);
        b.cylinder(.385,.385,2.35,[x,1.4,-5.30],b.lit(x<0?0x56989c:0x6ebbb0,.41));
        for(const y of [.23,.69,1.46,2.14,2.57])b.ring(.41,.04,[x,y,-5.30],b.brass,p,true);
        b.textPlane(x<0?'S I G N A L':'A N C H O R',.68,.18,[x,1.5,-4.82],'monospace','#bce3d9')
      }
      b.cot(4.66,4.62,true);
      for(const x of [-4.4,4.4])b.box(2.36,.038,.37,[x,.033,-3.77],b.lit(0x537477,.22))
    },
    (b,p,mot)=>{
      b.floors('glass');
      const haze=b.glowStars(1100,20,new T.Vector3(0,4,0),[0xe7aaca,0x9478d7,0x9bbfd9]);
      mot.push(t=>{haze.rotation.y=t*.012});
      for(const [r,c] of [[5.55,0x9f6eac],[5.79,0x44335f],[6.08,0x7b67ad]])b.ring(r,.037,[0,.018,0],b.lit(c,.52),p,true);
      for(const x of [-1,1])for(const z of [-1,1]){
        const o=b.ring(2.19,.018,[x*4.15,2.62,z*5.01],b.lit(0x63478a,.25),p,false,Math.PI*1.54);
        o.rotation.y=x*.58;mot.push(t=>{o.position.y=2.61+Math.sin(t*.55+x+z)*.34})
      }
      b.filmStrips();b.portal(2.36,3.45,[0,0,-5.62],0xf1bdf6,true);
      for(let i=0;i<4;i++)b.support(i,'memory',['漂浮的茶具','反响石桥','倒悬日历','双面投影镜'][i]);
      b.cup(-3.13,.941,-2.85,0xe5bad9,true);b.cup(-2.87,.94,-2.73,0xb99bdc);
      b.reactor([3,1.22,-2.85],.22,0xefabd8,-.52);
      b.textPlane('07 / 19',.56,.14,[-3,1.07,1.28],'Georgia','#e5bced','#362645');
      b.reactor([3,1.24,1.25],.26,0xadbbf9,.6);
      b.mural([-4.75,2.65,-4.85],1.49,1.98,{echo:true,ang:.22});
      b.model('chair',[4.8,1.36,-4.82],1.26,.7,{roll:-.38,pitch:.32});
      b.model('music-box',[5.2,1.25,4.25],.63,2.90,{roll:.3});
      b.lamp(-5.55,2.96,4.75,0xe1b9fc)
    },
    (b,p,mot)=>{
      b.floors('stone');
      b.glowStars(1700,34,new T.Vector3(0,2,0));
      
      
      // The long meridian slit exposes stars; lower architectural arches frame it.
      const plate=b.m(0x20324a,.9);plate.side=T.DoubleSide;
      for(const rot of [-1,1]){
        const hemi=new T.Mesh(new T.SphereGeometry(8.85,36,22,rot>0?0:Math.PI,Math.PI*.86,0,Math.PI*.5),plate);
        hemi.position.y=-.16;hemi.rotation.y=Math.PI*.12;p.add(hemi);
      }
      for(const y of [.02,1.0,3.18])b.ring(y>.1?6.21:6.35,.05,[0,y,0],b.iron,p,true);
      for(let i=0;i<12;i++){
        const a=i*TAU/12,x=6.25*Math.sin(a),z=6.25*Math.cos(a);
        b.cylinder(.08,.1,3.36,[x,1.68,z],b.iron);
        if(i%2===0)b.lamp(x,2.62,z,0xb4cef7)
      }
      b.portal(2.02,3.33,[0,0,-5.83],0xa9c2e8,true);
      b.model('armillary',[0,2.36,-4.14],1.35,0,{material:b.m(0xac885f,.53,.24)});
      const mount=new T.Group();p.add(mount);
      b.cylinder(.25,.41,2.1,[0,1.05,-3.88],b.iron,mount);
      const lower=[0,2.45,-3.94],upper=[0,3.60,-5.09];
      b.beam(lower,upper,.22,b.m(0x7f6974,.43,.18),mount);
      b.sphere(.25,upper,b.lit(0x779edc,.3),mount);
      for(let i=0;i<4;i++){const [x,z]=b.support(i,'console',['黄铜星盘','光谱接收器','穹顶百叶','继电分线盒'][i]); b.ring(.27,.021,[x,1.11,z],i%2?b.iron:b.brass,p,true)}
      for(let i=-5;i<=5;i++)b.line([i,.035,-5.84],[0,.045,4.55],0x98a8d6,p)
    },
    (b,p,mot)=>{
      const stars=b.glowStars(2200,46,new T.Vector3(0,2,0));mot.push(t=>{stars.rotation.y=t*.006});
      b.floors('glass');
      for(const r of [2.23,3.12,4.89,5.93])b.ring(r,.021,[0,.013,-.17],b.lit(0x718bc0,.70),p,true);
      for(let i=0;i<4;i++){
        const [x,z]=b.support(i,'memory',['记忆拼接台','双端配重','越界航图','应答音簧'][i]);
        b.reactor([x,1.32,z],.25,i<2?0x9dbdfc:0xf3bea8,i%2?.71:-.72);
        b.line([x,.042,z],[0,.045,-4.24],0x9cafd2,p)
      }
      const halo=[];
      for(let k=0;k<5;k++){
        const r=b.ring(1.39+k*.20,.019+k*.006,[0,2.16,-5.32+k*.04],b.lit(k%2?0xb1c5e9:0xe2b990,.7),p,false,TAU-k*.081);
        halo.push(r)
      }
      const edge=b.reactor([0,2.13,-5.11],.66,0xa3c8ec,1.13);
      mot.push(t=>{halo.forEach((h,i)=>h.rotation.z=t*(i%2?.12:-.09)+i);edge.position.y=2.13+Math.sin(t*.73)*.10});
      for(const x of [-6.05,6.05])for(const z of [-5,-2.6,0,2.62,5]){
        b.cylinder(.062,.13,.76,[x,.38,z],b.iron);b.sphere(.095,[x,.8,z],b.lit(0x9aaeec,.58));
      }
      b.mural([4.77,2.76,-5.19],1.19,1.59,{echo:true,ang:-.34});
      b.mural([-4.77,2.77,-5.20],1.19,1.59,{echo:true,ang:.34});
      b.cup(-4.97,.798,3.50,0xd9becb,true);
      b.cylinder(.29,.33,.766,[-4.97,.38,3.5],b.iron);
      for (let i=0;i<6;i++){
        const astral=b.sphere(.075+i*.011,[Math.sin(i*1.31)*5.8,1.53+i*.48,-3.9-i*.5],b.lit(i%2?0xffcfb4:0xaad8ff,.6));
        mot.push(t=>{astral.position.y=1.53+i*.48+Math.sin(t*.35+i)*.74});
      }
    }
  ];
  function dispose(root){
    const mats=new Set(),geos=new Set(),maps=new Set();
    root.traverse(o=>{
      if(o.geometry&&!o.userData.sharedGeometry)geos.add(o.geometry);
      for(const mat of [].concat(o.material||[])) if(mat) {
        mats.add(mat);
        if(!mat.userData.sharedMaps)for(const name of ['map','normalMap','emissiveMap'])if(mat[name]&&(mat[name].isCanvasTexture||mat[name].userData.v11Transient))maps.add(mat[name]);
      }
    });
    for(const t of maps)t.dispose();for(const m of mats)m.dispose();for(const g of geos)g.dispose();
  }
  function lighting(local,a,n){
    local.add(new T.HemisphereLight(a.ambient,a.earth,n>=5?.62:.39));
    const key=new T.DirectionalLight(a.key,a.k*(n===1?.73:.46));key.position.set(-4.5,6.5,3.8);
    key.castShadow=false;local.add(key);
    const moon=new T.SpotLight(a.fill,a.f*(n===0?1.31:1.01),19,.78,.78,1.0);
    moon.position.set(4.5,4.4,-5.76);moon.target.position.set(-1,.02,-1);local.add(moon,moon.target);
    const pool=new T.PointLight(n>=4?a.fill:a.key,n===0?.92:n>=4?.65:1.07,9,1.22);pool.position.set(0,2.92,-3.45);local.add(pool);
  }
  async function load(i){
    if(!Number.isInteger(i)||i<0||i>=8)throw new RangeError('Invalid BOBO chapter scene '+i);
    const stamp=++generation, a=chapters[i], pending=new T.Group(), animations=[];
    pending.name='V11·chapter-art-'+(i+1);
    const builder=build(pending,a,animations);
    lighting(pending,a,i);fabricators[i](builder,pending,animations);
    const done=await Promise.allSettled(builder.jobs);
    const bad=done.filter(a=>a.status==='rejected');
    if(bad.length)console.warn('BOBO V11 scene asset failures',i+1,bad.map(a=>String(a.reason)));
    if(stamp!==generation){dispose(pending);return {current:false,loaded:done.length-bad.length,failed:bad.length}}
    if(stage){roots.remove(stage);dispose(stage)}
    stage=pending;roots.add(stage);motion=animations;
    group.background=new T.Color(a.back);group.fog=new T.FogExp2(a.back,a.haze);
    return {current:true,loaded:done.length-bad.length,failed:bad.length}
  }
  function animate(t,dt){
    for(const fn of motion)fn(t,clamp(dt,0,.08));
  }
  group.background=new T.Color(chapters[0].back);
  return {group, bounds,load,animate};
};
