/* BOBO V13 original ocean stage. No human proxy. */
(()=>{
const rooms=window.Bobo12Rooms=window.Bobo12Rooms||{};
rooms[3]=({T,scene,add,block})=>{
let ending=0, stageT=0, fade=0;
const rnd=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const random=rnd(19351820),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const material=(color,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const rockmat=material(0x21222a,.86,.06), brass=material(0xe4aa7c,.35,.72), ink=material(0x1f3441,.45,.28), paper=material(0xcbb68b,.89), dark=material(0x0c1823);
const E=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
const put=(o,x,y,z,parent=scene)=>{o.position.set(x,y,z);parent.add(o);return o};
const G=(x,y,z,p)=>put(new T.Group(),x,y,z,p);
const M=(geo,mat,x,y,z,p)=>put(new T.Mesh(geo,mat),x,y,z,p);
const b=(w,h,d,x,y,z,m,p)=>M(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const contact=G(.25,.02,-5.5), reach=G(.27,1.15,-6.12), embrace=G(.36,1.22,-6.63);
function tag(id,object,label,radius){add({id,object,label,radius});return object}
tag('approach',contact,'',2.4);tag('reach',reach,'向 BOBO 伸手',2);tag('embrace',embrace,'抱住 BOBO',2);
const fog=new T.FogExp2(0x111b35,.014);scene.fog=fog;
const moon=V(-.335,.182,-.914).normalize();
const uni={t:{value:0},b:{value:0},moon:{value:moon}};
const helper=`
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1)),f.x),f.y);}
vec3 air(vec3 d,vec3 m,float branch){
 d=normalize(d);
 float horizon=exp(-abs(d.y)*9.5);
 float up=max(0.,d.y);
 vec3 color=mix(vec3(.041,.046,.089),vec3(.0028,.0071,.021),sqrt(clamp(up*1.5,0.,1.)));
 color+=horizon*mix(vec3(.016,.024,.040),vec3(.081,.031,.018),smoothstep(0.,1.,abs(branch))*(branch>0.?1.:.25));
 float md=max(0.,dot(d,m));
 color+=vec3(.34,.20,.15)*pow(md,28.)*.47;
 color+=vec3(.64,.42,.30)*pow(md,180.)*.28;
 return color;
}
`;
const sky=new T.ShaderMaterial({uniforms:uni,side:T.BackSide,depthWrite:false,
vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v; uniform vec3 moon;uniform float b;${helper}
void main(){
 vec3 d=normalize(v);vec3 col=air(d,moon,b);
 vec2 p=vec2(atan(d.z,d.x)*.92,asin(d.y));
 float n1=noise(vec2(p.x*4.,p.y*8.)), g=exp(-pow((d.y+.19*d.x-.43+n1*.10)*5.,2.));
 float veil=noise(p*13.+13.)*.63+noise(p*31.-17.)*.25+noise(p*67.)*.12;
 col+=g*pow(veil,2.)*vec3(.096,.056,.13)*(1.-.62*exp(-max(0.,d.y)*5.));
 col+=g*pow(noise(p*8.+4.),3.)*vec3(.009,.040,.051);
 float c=dot(d,moon);float edge=smoothstep(.99901,.99904,c);
 float tex=.87+.12*noise(d.xz*441.)+.04*noise(d.xy*938.);
 col=mix(col,vec3(.85,.68,.53)*tex,edge);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`}); const skyD=M(new T.SphereGeometry(84,40,20),sky,0,0,0);skyD.renderOrder=-9;skyD.frustumCulled=false;
const water=new T.ShaderMaterial({uniforms:uni,vertexShader:`
uniform float t; varying vec3 w;
void main(){vec3 p=position;vec4 q=modelMatrix*vec4(p,1.);
q.y+=.036*sin(q.x*.72+q.z*.58+t*1.2)+.023*sin(q.x*-.92+q.z*.92+t*1.7)+.013*sin(q.x*1.4+q.z*.2-t*1.31);
w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;
}`,fragmentShader:`
varying vec3 w;uniform float t,b;uniform vec3 moon;${helper}
void main(){
 vec3 view=normalize(cameraPosition-w);
 vec2 p=w.xz;
 float farF=1.-smoothstep(15.,75.,length(w-cameraPosition));
 float s=sin(1.02*p.x-.68*p.y+1.18*t)+.33*sin(3.21*p.x+2.2*p.y-2.8*t)*farF;
 float c=cos(.88*p.x+.96*p.y-1.47*t)+.36*cos(-2.11*p.x+4.26*p.y+2.2*t)*farF;
 vec3 n=normalize(vec3(-.078*s,1.,-.084*c));
 float fre=.045+.94*pow(max(0.,1.-dot(view,n)),4.);
 vec3 refl=reflect(-view,n), reflected=air(vec3(refl.x,abs(refl.y),refl.z),moon,b);
 float glint=pow(max(0.,dot(refl,moon)),585.);
 float longGlint=pow(max(0.,dot(refl,moon)),92.);
 float skyLine=exp(-abs(refl.y)*11.7);
 float floorTint=.65+.35*noise(p*1.32);
 vec3 base=mix(vec3(.0030,.019,.027),vec3(.017,.033,.049),.5+.5*s);
 vec3 col=mix(base*floorTint,reflected,fre);
 col+=vec3(.97,.66,.43)*(glint*.60+longGlint*.10)*(.41+.59*fre);
 col+=vec3(.03,.047,.06)*skyLine*.14;
 float shore=1.-smoothstep(0.,.43,abs(sin(p.x*.52+p.y*.72 + t*.37)));
 float wake=exp(-pow((p.x-.22*sin(p.y*.54))*1.7,2.))*exp(-abs(p.y+6.2)*1.04);
 col+=vec3(.14,.29,.32)*wake*shore*.11;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`});
const surf=M(new T.PlaneGeometry(174,174,74,74),water,0,-.18,-18);surf.rotation.x=-Math.PI/2;
let stones=[];
function makeRock(x,z,a,bb,c,baseY,parents=scene){
 const ge=new T.DodecahedronGeometry(1,1),ps=ge.attributes.position; const col=[];
 const mixed=(i)=>{const u=Math.sin(i*89.232+.454)*39124.53;return u-Math.floor(u)};
 for(let i=0;i<ps.count;i++){
  const xx=ps.getX(i), yy=ps.getY(i), zz=ps.getZ(i);
  const rf=1.+.12*Math.sin(xx*5.+zz*3.5)+.09*Math.sin(zz*7.+yy*2);
  ps.setXYZ(i,xx*rf,yy*rf,zz*rf);
  const q=.43+.39*mixed(Math.round(xx*6)*100+Math.round(zz*6));
  col.push(q*.90,q*.96,q);
 }
 ge.setAttribute('color',new T.Float32BufferAttribute(col,3));ge.computeVertexNormals();
 const norm=ge.attributes.normal,take=new Map(),nf=(i)=>[ps.getX(i),ps.getY(i),ps.getZ(i)].map(x=>Math.round(x*10000)).join(':');
 for(let j=0;j<ps.count;j++){const k=nf(j),a=take.get(k)||V();a.add(V(norm.getX(j),norm.getY(j),norm.getZ(j)));take.set(k,a);}
 for(let j=0;j<ps.count;j++){const avg=take.get(nf(j)).clone().normalize(),a=V(norm.getX(j),norm.getY(j),norm.getZ(j)).lerp(avg,.77).normalize();norm.setXYZ(j,a.x,a.y,a.z);}

 const m=rockmat.clone();m.vertexColors=true;
 const obj=M(ge,m,x,baseY,z,parents);obj.scale.set(a,bb,c);obj.rotation.y=random()*2.;return obj;
}
// Curved intertidal peninsula: broad enough for first-person steps; decorative edges use sculpted wet stone.
const shoreMat=new T.ShaderMaterial({uniforms:uni,vertexShader:'varying vec3 v; void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v;uniform float t,b;uniform vec3 moon;${helper}
void main(){vec2 p=v.xz;
float cracked=sin((p.x+.092*sin(p.y*5.8)+noise(p*2.4)*.23)*8.)*sin((p.y+.054*sin(p.x*7.)+noise(p*2.1+11.)*.24)*11.);
float grain=noise(p*9.)*.68+noise(p*27.)*.32;
float flecks=pow(grain,5.)*2.4;
float tint=mix(.6,1.3,grain)*(.75+.25*noise(p*1.1));
vec3 color=mix(vec3(.014,.023,.030),vec3(.031,.040,.047),smoothstep(.01,.30,abs(cracked)));
float dawn=abs(b)*.32;
color*=tint*(1.+dawn);color+=vec3(.053,.059,.071)*flecks;
gl_FragColor=vec4(color,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
function ribbon(points,widths,mat,parent=scene){
 let a=[],ix=[];
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i],[x0,z0]=points[Math.max(0,i-1)],[x1,z1]=points[Math.min(points.length-1,i+1)];
  const d=V(x1-x0,0,z1-z0).normalize(),l=widths[i];a.push(x-d.z*l,.006,z+d.x*l,x+d.z*l,.006,z-d.x*l);
  if(i){const j=i*2;ix.push(j-2,j-1,j,j-1,j+1,j)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();
 mat.side=T.DoubleSide;return M(g,mat,0,0,0,parent);
}
const path=[[0,6.4],[.05,4.4],[-.15,2.0],[-.38,.3],[-.52,-1.8],[.05,-3.7],[.22,-5.5],[.4,-7.25],[.3,-8.1]];
ribbon(path,[2.45,2.6,2.87,2.72,2.2,1.74,1.65,2.0,1.31],shoreMat);
for(let i=0;i<45;i++){
 const j=Math.floor(i/5),side=i%2?1:-1,z=6-j*1.71+random()*.53;
 const x=(.93+random()*1.1)+(j<4?.72:0);
 const o=makeRock(side*x+Math.sin(z*.50)*.38,z,.21+random()*.59,.08+random()*.23,.36+random()*.47,-.13);
 stones.push(o);
}
const ambient=new T.HemisphereLight(0x86abdb,0x304258,1.20);scene.add(ambient);
const key=new T.DirectionalLight(0xfcd6ac,1.15);key.position.copy(moon.clone().multiplyScalar(15));scene.add(key);
const fill=new T.DirectionalLight(0x608ac4,.58);fill.position.set(2,5,4);scene.add(fill);
const edgeLight=new T.PointLight(0xa9d5fb,2.0,7,2);put(edgeLight,1.4,2.6,-4.8);
function stars(amount){
 const ge=new T.BufferGeometry(),p=[],sz=[],colors=[];
 for(let i=0;i<amount;i++){const r=58,y=.015+random()*.985,a=random()*Math.PI*2,h=Math.sqrt(1-y*y);p.push(Math.cos(a)*h*r,y*r,Math.sin(a)*h*r);sz.push((.66+Math.pow(random(),5)*2.4));const n=random();colors.push(.59+n*.41,.65+n*.35,.83+n*.15)}
 ge.setAttribute('position',new T.Float32BufferAttribute(p,3));ge.setAttribute('s',new T.Float32BufferAttribute(sz,1));ge.setAttribute('cl',new T.Float32BufferAttribute(colors,3));
 const sm=new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,vertexShader:'attribute float s;attribute vec3 cl;varying vec3 v;void main(){v=cl;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=s;}',fragmentShader:'varying vec3 v; void main(){float k=length(gl_PointCoord-vec2(.5));gl_FragColor=vec4(v,(1.-smoothstep(.08,.49,k))*.68);}'});
 const o=new T.Points(ge,sm);o.renderOrder=-7;scene.add(o);
}
stars(940);
// A small handmade rubber duck tucked inside a naturally occluding tide cleft.
const duck=G(-2.25,-.005,1.23), yellow=material(0xf0be46,.37), orange=material(0xed813b,.53), eyes=material(0x20151a,.31);
function sculpt(x,y,z,sx,sy,sz,m,p){const o=M(new T.SphereGeometry(1,20,12),m,x,y,z,p);o.scale.set(sx,sy,sz);return o}
sculpt(0,.09,0,.125,.076,.083,yellow,duck);sculpt(.066,.16,0,.071,.067,.064,yellow,duck);
sculpt(.125,.143,.003,.042,.019,.029,orange,duck);
for(const s of [-1,1]){sculpt(.085,.177,s*.053,.010,.010,.006,eyes,duck);sculpt(-.018,.104,s*.065,.056,.030,.026,yellow,duck)}
duck.rotation.y=-.46;tag('duck',duck,'岩缝里的小黄鸭',1.72);
const wish=G(1.47,.23,-2.8);wish.rotation.y=-.42;
makeRock(1.48,-2.8,.46,.22,.49,-.09);
const slip=b(.26,.017,.16,.02,0,0,paper,wish);slip.rotation.y=.41;
const wClip=b(.17,.035,.033,.03,.017,.031,brass,wish);wClip.rotation.y=.42;const pin=M(new T.TorusGeometry(.05,.009,7,16),brass,-.09,.022,-.019,wish);pin.rotation.x=Math.PI/2;
tag('wish',wish,'铜夹下的愿望纸',2.0);
// Far-away easter egg has running foam bands and a tilted ring.
const planet=G(9.1,5.2,-21);
const pl=new T.ShaderMaterial({vertexShader:'varying vec3 k;void main(){k=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 k; ${helper}
void main(){vec3 n=normalize(k);vec2 p=vec2(atan(n.z,n.x),n.y);float y=p.y+.07*noise(p*vec2(2.,13.));
float band=sin((y*7.+noise(p*vec2(1.8,26.))*.56)*3.14)*.5+.5;
vec3 shade=mix(vec3(.21,.10,.055),vec3(.72,.47,.27),band);float l=max(.04,dot(n,normalize(vec3(-.46,.65,.67))));
shade*=.18+.89*l;float pearl=step(.91,noise(p*vec2(46.,21.)));
shade=mix(shade,vec3(.036,.015,.034),pearl*.63);
gl_FragColor=vec4(shade,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
const teaPlanet=M(new T.SphereGeometry(1.17,40,24),pl,0,0,0,planet);
const halo=M(new T.RingGeometry(1.55,2.05,54),new T.MeshBasicMaterial({color:0xaf957e,side:T.DoubleSide,transparent:true,opacity:.21,depthWrite:false}),0,0,0,planet);halo.rotation.set(1.29,-.37,.50);
const planetView=G(1.87,.31,-4.1);const finder=M(new T.CylinderGeometry(.053,.063,.18,15),brass,0,.08,0,planetView);finder.rotation.x=-.78;M(new T.CylinderGeometry(.022,.037,.27,14),ink,0,-.066,0,planetView);b(.29,.052,.30,0,-.19,0,dark,planetView);tag('planet',planetView,'黄铜观星镜',1.67);
function tether(path,color,width,p){
 const line=new T.CatmullRomCurve3(path.map(x=>V(...x)));
 const o=M(new T.TubeGeometry(line,45,width,7,false),E(color,.67),0,0,0,p);return o;
}
const drift=G(0,0,-5.35);
const cards=[];
for(let i=0;i<7;i++){
 const a=(i-3)*.48,x=(i%2?-1:1)*(2.13+random()*.9),z=-1.10-a*1.4;
 const prop=G(x,.7+random()*1.9,z,drift);prop.rotation.z=a*.18;
 const cm=[brass,paper,ink,material(0x776825,.41,.21),material(0x567b89,.42,.38)][i%5];
 if(i===0){M(new T.DodecahedronGeometry(.125,0),cm,0,0,0,prop)}
 else if(i===1||i===3){b(.17,.013,.29,0,0,0,cm,prop);b(.10,.003,.147,0,.009,.015,ink,prop)}
 else if(i===2){M(new T.RingGeometry(.063,.095,22),new T.MeshStandardMaterial({color:0xdbb279,side:T.DoubleSide,roughness:.3,metalness:.74}),0,0,0,prop)}
 else if(i===4){sculpt(0,0,0,.11,.16,.045,cm,prop);b(.14,.026,.08,0,.146,0,brass,prop)}
 else{M(new T.OctahedronGeometry(.118),cm,0,0,0,prop)}
 cards.push({prop,y:prop.position.y,a});
}
const aTrail=G(0,0,0), bTrail=G(0,0,0), aDoor=G(-4.44,0,-12.1), bDoor=G(4.22,0,-12.4);
ribbon([[.25,-7.55],[-1.17,-8.35],[-2.16,-9.4],[-3.18,-10.41],[-4.49,-12.31]],[.64,.59,.65,.65,.72],shoreMat,aTrail);
ribbon([[.32,-7.53],[1.33,-8.47],[2.23,-9.2],[3.14,-10.61],[4.30,-12.5]],[.69,.62,.71,.73,.81],shoreMat,bTrail);
const aLight=new T.PointLight(0xf2b77b,1.4,6,2);put(aLight,0,1.6,0,aDoor);
const bLight=new T.PointLight(0x8fb9f5,1.5,6,2);put(bLight,0,1.65,0,bDoor);
function portal(parent,c,type) {
 const h=G(0,1.17,0,parent);
 const rim=type===0?new T.TorusGeometry(.96,.027,7,64,Math.PI*1.83):new T.TorusGeometry(.91,.036,6,6,Math.PI*1.85);
 const frame=M(rim,brass,0,0,0,h);frame.rotation.z=type===0?-.18:2.4;
 const liner=M(type===0?new T.TorusGeometry(.878,.010,6,58,Math.PI*1.83):new T.TorusGeometry(.81,.012,6,6,Math.PI*1.72),E(c),0,0,.012,h);liner.rotation.z=frame.rotation.z;
 const cloth=M(new T.CircleGeometry(.86,48),E(c,.085),0,0,-.025,h);cloth.material.side=T.DoubleSide;
 b(1.98,.077,.42,0,-.04,-.02,dark,parent);
 return {h,frame,liner,cloth};
}
const A=portal(aDoor,0xefa968,0),B=portal(bDoor,0x89c6ef,1);
for(let i=0;i<5;i++){
 const f=i/4;
 tether([[-.6-f*.45,.01,-7.95-f*1.7],[-2.15-f*.42,.17,-9.72-f*.73],[-4.31+f*.2,.13,-11.92-f*.15]],0xffb57d,.006,aTrail);
 if(i%2===0)tether([[.9+f*.33,.001,-7.95-f*1.15],[2.38+f*.28,.12,-9.8-f*.65],[4.10+f*.12,0,-11.95-f*.18]],0x92c9ef,.007,bTrail);
}
tag('exitA',aDoor,'踏上暖色潮路',2.65);tag('exitB',bDoor,'走向蓝色星门',2.65);
function branch(id){
 if(id===undefined||id===null||id==='reset'){ending=0;return;}
 const v=String(id).toLowerCase();
 ending=id===0||v==='a'||v==='exita'||v==='lantern'||v==='shore'||v==='stay'||v==='together'?1:-1;
}
function animate(t,dt){
 stageT+=Math.min(.065,Math.max(0,dt??0));uni.t.value=stageT;
 fade+=(ending-fade)*Math.min(1,(dt??.016)*1.2);uni.b.value=fade;
 key.intensity=1.04+.18*fade;fill.intensity=.59-.12*fade;
 aLight.intensity=.75+Math.max(0,fade)*2.05;bLight.intensity=.69+Math.max(0,-fade)*2.25;
 A.cloth.material.opacity=.068+Math.max(0,fade)*.20;
 B.cloth.material.opacity=.068+Math.max(0,-fade)*.20;
 A.h.rotation.z=.018*Math.sin(t*.54)+Math.max(0,fade)*.16;
 B.h.rotation.z=.02*Math.sin(t*.62)-Math.max(0,-fade)*.5;
 for(const {prop,y,a} of cards){prop.position.y=y+.09*Math.sin(t*.52+a)+(1-Math.abs(fade))*.05*Math.cos(t*.42+a);prop.rotation.y=a+t*.13;prop.position.x+=Math.sin(t*.36+a)*.0006;}
 teaPlanet.rotation.y=t*.069;
}
return {spawn:[0,2.4,0],bounds:[-6.64,6.68,-13.7,6.2],animate,contact,branch,details:{reflection:'Shared sky function with Fresnel and dynamic normal; not true planar reflections.'}};
};
})();
