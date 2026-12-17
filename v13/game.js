(()=>{'use strict';
const T=THREE,D=window.Bobo13Story,$=s=>document.getElementById(s),q=location.hash==='#qa',mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const K='bobo-v13-fragments-save',A='bobo-v13-fragments-options',PRIVATE='bobo-v13-local-personalization',acts=['未寄出的信','还是老样子','再陪我五分钟','如果还能见面'];
const fresh=()=>({v:13,ch:0,flags:{},catalog:[],digits:[0,0,0],order:null,step:0,end:null});
function read(k,f){try{return JSON.parse(localStorage.getItem(k))||f}catch(_){return f}}
let p=read(K,null);if(p?.v!==13||p.ch<0||p.ch>3||!p.flags||!Array.isArray(p.catalog))p=fresh();
let opt=read(A,{music:.63,voice:.86,fx:.57,sense:1});
const save=()=>{try{localStorage.setItem(K,JSON.stringify(p));localStorage.setItem(A,JSON.stringify(opt))}catch(_){}};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
let scene,cam,renderer,room,objects,obstacles,stage=-1,mode='menu',turn=0,look=0,last=0,shownAt=-1000,rendered=null,slowDt=0,slowFrames=0,sceneSeq=0,busy=false,screen=null,toClose=null,ins=null,cut=null,focusOn=null,found=null,mixer=null,actor=null,clips=[],action=null;
let xj=0,yj=0,stickId=null,pointer=null,age=0;const keys=new Set(),motion=[],pivots=new WeakMap(),mats=new Map(),boxes=new Map(),pendingAssets=new Set();const ray=new T.Raycaster(),proper=new T.Vector3(),dir=new T.Vector3(),bounder=new T.Box3(),ctxForCheck=new T.Vector3(),previewScene=new T.Scene(),pcam=new T.PerspectiveCamera(46,1,.01,12);
const profile={title:false,sound:true};let prefs={},assets=[],actorConfig=null,voiceByLine=new Map();
const timings=q?[0,30]:reduce?[45,130]:[160,720];
function el(tag,s,c){const x=document.createElement(tag);if(s!=null)x.textContent=s;if(c)x.className=c;return x}
function button(t,f,c){const x=el('button',t,c);x.onclick=f;return x}
function note(s,t=2700){$('toast').textContent=s;clearTimeout(note.timer);note.timer=setTimeout(()=>$('toast').textContent='',q?400:t)}
function chapter(){return D.chapters[stage]}
function id(n){return stage+':'+n}
function was(n){return !!p.flags[id(n)]}
function flag(n){p.flags[id(n)]=true;save()}
function holdReset(){keys.clear();xj=yj=0;stickId=null;pointer=null;$('stick').firstElementChild.style.transform=''}
function ui(m){mode=m;holdReset();focusOn=null;found=null;$('prompt').textContent='';$('hud').hidden=!['play','overlay','inspect','lock'].includes(m);document.body.classList.toggle('hidehud',stage===3&&(was('approach')||m!=='play'));$('sight').hidden=m!=='play'||stage===3;$('touch').hidden=m!=='play'||!mobile;$('help').hidden=stage===3||m!=='play'||mobile;$('action').disabled=true;duckScore(m==='cinema'?0.30:1)}
function closePanel(){if(!screen)return;$('overlay').hidden=true;const next=toClose;screen=toClose=null;ui('play');next?.()}
function panel(k,t,f,{closing=true,back=null,kind='overlay'}={}){$('kicker').textContent=k;$('title').textContent=t;$('body').replaceChildren();$('close').hidden=!closing;$('overlay').hidden=false;screen=t;toClose=back;ui(kind);f($('body'))}
const resetPanel=()=>{$('overlay').hidden=true;screen=toClose=null};
const timeOut=ms=>new Promise(r=>setTimeout(r,ms));
function loadJson(path,f){return fetch(path).then(r=>r.ok?r.json():f).catch(()=>f)}
let ac,bus,mus,fx,vox,roomIr,roomIrG,track=[],channel=0,volToken=0,voiceToken=0,spoke=null,timer=0;const cache=new Map();
function audioStart(){if(document.hidden)return;try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;ac=new C();bus=ac.createGain();bus.connect(ac.destination);mus=ac.createGain();vox=ac.createGain();fx=ac.createGain();for(const x of [mus,vox,fx])x.connect(bus);roomIr=ac.createConvolver();roomIrG=ac.createGain();roomIrG.gain.value=.18;const ir=ac.createBuffer(2,Math.floor(ac.sampleRate*.54),ac.sampleRate);for(let j=0;j<2;j++){const s=ir.getChannelData(j);for(let i=0;i<s.length;i++)s[i]=(Math.random()*2-1)*(1-i/s.length)**3*.09}roomIr.buffer=ir;fx.connect(roomIr);roomIr.connect(roomIrG);roomIrG.connect(bus);for(let i=0;i<4;i++){const media=new Audio();media.loop=true;media.playsInline=true;media.preload='none';const g=ac.createGain();g.gain.value=0;ac.createMediaElementSource(media).connect(g);g.connect(i<2?mus:fx);track.push({media,g})}volumes()}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(_){}}
function volumes(){if(!ac)return;mus.gain.value=opt.music;vox.gain.value=opt.voice;fx.gain.value=opt.fx}
function duckScore(scale){if(ac&&mus)mus.gain.setTargetAtTime(opt.music*scale,ac.currentTime,.17)}
function score(n){if(!ac||document.hidden||!track.length)return;const tok=++volToken,next=channel^1,now=ac.currentTime;for(const [a,name,level] of [[0,'theme',.76],[2,'amb',.28]]){const old=track[a+channel],v=track[a+next];v.media.src='assets/audio/'+name+'-'+(n+1)+'.mp3';v.media.play().catch(()=>{});v.g.gain.setTargetAtTime(level,now,.29);old.g.gain.setTargetAtTime(0,now,.22);setTimeout(()=>{if(volToken===tok)old.media.pause()},850)}channel=next}
function buffer(url){if(!ac||!url)return null;if(!cache.has(url)){const f=fetch(url).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>null);cache.set(url,f);if(cache.size>12)cache.delete(cache.keys().next().value)}return cache.get(url)}
function identify(role,line){return voiceByLine.get(role+'\n'+line)||voiceByLine.get('\n'+line)}
function voiceOff(){clearTimeout(timer);voiceToken++;if(spoke){try{spoke.stop()}catch(_){}spoke=null}}
async function say(role,line){voiceOff();const ticket=voiceToken;const ref=identify(role,line);if(!q)timer=setTimeout(next,Math.max(3600,Math.min(12000,1400+[...line].length*270)));if(!ac||!ref||document.hidden)return;const b=await buffer(ref.file);if(!b||ticket!==voiceToken||document.hidden)return;const t=ref.start||0,span=Math.min(b.duration-t,ref.end-t);if(!(span>0))return;const s=ac.createBufferSource();s.buffer=b;s.connect(vox);s.start(0,t,span);spoke=s;animateActor(role==='BOBO'?'talk':'idle');if(!q){clearTimeout(timer);timer=setTimeout(next,Math.max(1950,span*1000+650))}}
async function sound(name,where=null,isFile=false){if(!ac||opt.fx===0)return;const file=isFile?name:'assets/audio/sfx-'+name+'.mp3',b=await buffer(file);if(!b||document.hidden)return;const s=ac.createBufferSource();s.buffer=b;if(where){const a=ac.createPanner();a.distanceModel='inverse';a.refDistance=1.6;a.rolloffFactor=.85;a.maxDistance=16;a.positionX.value=where.x;a.positionY.value=where.y;a.positionZ.value=where.z;s.connect(a);a.connect(fx)}else s.connect(fx);s.start()}
function play(lines,done){if(!lines?.length){done?.();return}resetPanel();cut={lines,done,i:0,t:performance.now()};$('cinema').hidden=false;ui('cinema');line()}
function line(){if(!cut)return;if(cut.i>=cut.lines.length){stopScene();return}const [role,text]=cut.lines[cut.i];const nm=prefs.displayNames?.[role==='BOBO'?'bobo':'player'];$('speaker').textContent=nm||role;$('voice-line').textContent=text;$('dialogue-progress').style.transform='scaleX('+((cut.i+1)/cut.lines.length)+')';say(role,text)}
function next(){if(cut){cut.i++;line()}}
function stopScene(){if(!cut)return;const cb=cut.done;cut=null;voiceOff();animateActor('idle');$('cinema').hidden=true;ui('play');cb?.()}
function moment(n,done){play(chapter().moments?.[n],done)}
function memo(n,done){if(was(n)){done?.();return}flag(n);moment(n,done)}
function box(w,h,d,c){const k=[w,h,d].join();if(!boxes.has(k))boxes.set(k,new T.BoxGeometry(w,h,d));return new T.Mesh(boxes.get(k),mat(c))}
function mat(c,o={}){if(c?.isMaterial)return c;const k=JSON.stringify([c,o]);if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.73,metalness:0,...o}));return mats.get(k)}
function light(c,i,x,y,z){const a=new T.PointLight(c,i,24,2);a.position.set(x,y,z);scene.add(a);return a}
function block(x,z,a,b){if([x,z,a,b].every(Number.isFinite))obstacles.push([x,z,a,b])}
function add({id,object,label,radius=2.65}){if(!id||!object?.isObject3D)return;object.userData.id13=id;objects.set(id,{id,object,label,radius:clamp(radius??2.65,2.2,4.5)})}
function center(e){bounder.setFromObject(e.object);return bounder.isEmpty()?e.object.getWorldPosition(new T.Vector3()):bounder.getCenter(new T.Vector3())}
function unlockPose(e,axis,to,im=false){const [a,b]=axis.split('.');if(!e[a]||!Number.isFinite(to))return;if(im){e[a][b]=to;return}motion.push({o:e[a],key:b,from:e[a][b],to,k:0,d:.42})}
function opening(e,im=false){if(!e)return;const o=e.object.userData.lid||e.object,z=o.userData.open;if(z)unlockPose(o,z.axis,z.to,im)}
function hideEnabled(e){if(!e?.object?.visible)return false;const n=e.id;
 if(/^ambient/.test(n))return true;
 if(stage===0){if(n==='clue')return was('hide')&&!was('key');if(n==='exit')return was('letter')}
 if(stage===1){if(n==='prep')return p.order&&p.step===0;if(n==='ice')return p.step===1;if(n==='seal')return p.step===2;if(n==='seat')return p.step>=3&&!was('forget');if(n==='exit')return was('forget')}
 if(stage===2){if(n==='clue')return was('locker')&&!was('record');if(n==='mirror')return was('record')&&was('lift');if(n==='apartment')return was('mirror');if(n==='exit')return was('truth')}
 if(stage===3){if(n==='approach')return false;if(n==='reach')return was('approach')&&!was('reach');if(n==='embrace')return was('reach')&&!was('embrace');if(n==='exitA'||n==='exitB')return p.flags['3:path']===n.at(-1)&&!p.end}
 return true
}
function refresh(){if(!objects)return;for(const [n,e] of objects){const o=e.object;
 if(n==='clue')o.visible=stage===0?was('hide')&&!was('key'):stage===2?was('locker')&&!was('record'):true;
 if(n==='duck'||n==='wish')o.visible=!p.catalog.includes(id(n));
 const reveal=o.userData.reveal;if(n==='exit'&&reveal?.isObject3D)reveal.visible=hideEnabled(e);
 if(n==='hide'&&((stage===0&&was('hide'))||(stage===2&&was('locker')))&&!pivots.has(o)){pivots.set(o,true);opening(e,true)}
 }}
function glb(file,on,wrap=scene){if(!file||!T.GLTFLoader)return;pendingAssets.add(file);new T.GLTFLoader().load(file,g=>{pendingAssets.delete(file);if(wrap===scene)on(g)},undefined,()=>pendingAssets.delete(file))}
function normalize(o,height,pos){const b=new T.Box3().setFromObject(o),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),f=height/size.y;
 if(!Number.isFinite(f)||f<=0)return false;o.scale.multiplyScalar(f);o.position.set(pos[0]-f*c.x,pos[1]-f*b.min.y,pos[2]-f*c.z);return true}
function animateActor(n){if(!actor||!mixer)return;const map=actorConfig?.animationMap||{},c=T.AnimationClip.findByName(clips,map[n]||n);if(!c)return;const a=mixer.clipAction(c);if(a===action)return;action?.fadeOut(.25);a.reset().fadeIn(.25).play();action=a}
function mountAssets(i,s){for(const a of assets){if(a.chapter!==i+1||!Array.isArray(a.position)||!a.path?.endsWith('.glb'))continue;glb(a.path.replace(/^v13\//,''),g=>{if(normalize(g.scene,a.size||1,a.position)){g.scene.rotation.y=a.rotation||0;s.add(g.scene)}},s)}
 if(actorConfig?.visualApproval===true&&actorConfig?.file&&i>0){const loc=room.actorAnchor||room.contact;if(!loc)return;glb(actorConfig.file,g=>{const pt=loc.isObject3D?loc.getWorldPosition(new T.Vector3()).toArray():loc;actor=g.scene;if(!normalize(actor,1.80,pt)){actor=null;return}actor.name='BOBO';s.add(actor);mixer=new T.AnimationMixer(actor);clips=g.animations;animateActor('idle')},s)}}
function clear(old){if(!old)return;const gg=new Set(boxes.values()),mm=new Set(mats.values()),all=new Set();for(const o of old.children.slice()){old.remove(o);o.traverse(n=>{if(n.geometry&&!gg.has(n.geometry)&&!all.has(n.geometry)){all.add(n.geometry);n.geometry.dispose()}for(const m of (Array.isArray(n.material)?n.material:n.material?[n.material]:[])){if(!mm.has(m)&&!all.has(m)){all.add(m);m.dispose()}}})}}
async function enter(i,showIntro=true){if(busy)return;busy=true;resetPanel();ui('transition');$('menu').hidden=true;$('act').textContent='FRAGMENT '+String(i+1).padStart(2,'0');$('chapter').textContent=D.chapters[i]?.title||acts[i];$('tag').textContent=D.chapters[i]?.tag||'';if(!q)$('cover').classList.add('on');const token=++sceneSeq;
 try{if(q)await timeOut(24);else await timeOut(timings[0]);if(token!==sceneSeq)return;oldScene=scene;actor=mixer=action=null;clips=[];scene=new T.Scene();scene.background=new T.Color(0x1d1829);scene.add(new T.HemisphereLight(0xffefd7,0x766187,.76));objects=new Map();obstacles=[];motion.length=0;stage=i;p.ch=i;save();const make=window.Bobo12Rooms?.[i];if(!make)throw Error('Missing scene '+i);room=make({T,scene,add,box,mat,light,block,chapter:i+1});if(!room?.spawn||!room.bounds)throw Error('Invalid room '+i);
 renderer.toneMappingExposure=[.76,.98,.85,1.00][i];scene.traverse(o=>{if(o.isPointLight)o.intensity*=[.42,.62,.53,.79][i]});
 cam.position.set(room.spawn[0],1.62,room.spawn[1]);turn=room.spawn[2]||0;look=-.02;cam.rotation.set(look,turn,0,'YXZ');scene.updateMatrixWorld(true);refresh();if(i===1&&p.step>=1){room.cut?.('prepared');if(p.step>=3)room.cut?.('seal')}if(i===1&&was('forget'))room.cut?.('forget');if(i===2&&was('mirror'))room.cut?.('mirror');if(i===2&&was('apartment'))room.cut?.('apartment');if(i===2&&was('truth'))room.cut?.('truth');if(i===3&&p.flags['3:path'])room.branch?.(p.flags['3:path']);
 clear(oldScene);mountAssets(i,scene);$('counter').textContent='FRAGMENT '+String(i+1).padStart(2,'0')+' / 04';$('short').textContent=D.chapters[i].title;document.documentElement.style.setProperty('--c',['#eac58e','#f7c9a6','#9fd3d4','#e4bcf2'][i]);score(i);
 await timeOut(timings[1]);if(token!==sceneSeq)return;$('cover').classList.remove('on');busy=false;ui('play');if(p.end)endCard();else if(i===3&&was('embrace')&&!p.flags['3:path'])endings();else if(i===2&&was('apartment-pending'))revealGymApartment();
 else if(i===2&&was('apartment')&&!was('truth'))revealGymTruth();
 else if(showIntro&&!was('start')){flag('start');play(chapter().opening)}
 }catch(e){console.error('BOBO chapter',e);busy=false;$('cover').classList.remove('on');panel('LOAD','暂时无法打开这段记忆',n=>n.append(el('p','存档未清除，请重试或返回标题。'),button('重试',()=>enter(i)),button('返回标题',menu,'quiet')),{closing:false})}}
let oldScene;
function legal(x,z){const b=room.bounds,d=.19;return x>b[0]+d&&x<b[1]-d&&z>b[2]+d&&z<b[3]-d&&!obstacles.some(([a,b,d1,d2])=>Math.abs(x-a)<d1+d&&Math.abs(z-b)<d2+d)}
function approach(e){const v=center(e).sub(cam.position).normalize();turn=Math.atan2(-v.x,-v.z);look=clamp(Math.asin(v.y),-1.39,1.39);cam.rotation.set(look,turn,0,'YXZ');cam.updateMatrixWorld()}
function scan(){if(mode!=='play')return;cam.getWorldDirection(dir);let best=.80,out=null;for(const e of objects.values()){if(!hideEnabled(e))continue;const delta=proper.copy(center(e)).sub(cam.position),d=delta.length();if(d<.01||d>e.radius)continue;const c=dir.dot(delta.multiplyScalar(1/d)),v=c-.036*d+(['clue','reach','embrace','exitA','exitB'].includes(e.id)?.14:0);
 if(c>.84&&v>best){best=v;out=e}}
 found=focusOn&&hideEnabled(focusOn)&&center(focusOn).distanceTo(cam.position)<focusOn.radius?focusOn:out;$('action').disabled=!found;
 $('prompt').textContent=found?(stage===3?'':mobile?'':'E  ·  ')+(found.label||'调查'):'';
 if(stage===3&&!was('approach')){const e=objects.get('approach');if(e&&center(e).distanceTo(cam.position)<3.45){approach(e);animateActor('turn');memo('approach')}}
}
function copyShape(o){const saved=[];o.traverse(n=>{saved.push([n,n.userData]);n.userData={}});try{return o.clone(true)}finally{for(const [o,d] of saved)o.userData=d}}
function inspect(e,note1,note2='',taking=null,after=null){if(ins)previewScene.remove(ins.mount);const o=copyShape(e.object);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1);o.visible=true;const b=new T.Box3().setFromObject(o),sz=b.getSize(new T.Vector3()),ctr=b.getCenter(new T.Vector3());o.position.sub(ctr);const mount=new T.Group();mount.add(o);mount.scale.setScalar(1.58/Math.max(.001,sz.x,sz.y,sz.z));mount.rotation.x=.27;previewScene.add(mount);ins={e,mount,note1,note2,side:false,taking,after};$('obj-name').textContent=e.label||'物件';$('obj-note').textContent=note1;$('flip').hidden=!note2;$('keep').hidden=!taking;$('inspection').hidden=false;ui('inspect')}
function flip(){if(!ins)return;ins.side=!ins.side;unlockPose(ins.mount,'rotation.y',ins.mount.rotation.y+Math.PI);$('obj-note').textContent=ins.side?ins.note2:ins.note1;if(ins.e.id==='frame'&&ins.side)flag('stamp')}
function closeInspect(take=false){if(!ins)return;const s=ins;ins=null;previewScene.remove(s.mount);$('inspection').hidden=true;ui('play');if(take)s.taking?.();s.after?.();refresh()}
function collectible(e){const n=e.id,k=id(n);if(p.catalog.includes(k))return;p.catalog.push(k);save();refresh();sound('cup',center(e));if(n==='wish')note('收好了一张愿望。');else note('带走一只不该出现在这里的小黄鸭。')}
function mansion(e){switch(e.id){
 case 'hide': if(!was('hide')){flag('hide');opening(e);pivots.set(e.object,true);sound('open',center(e));refresh()}return;
 case 'clue': inspect(e,'钥匙齿有一道补锉的痕。','背面的一点酒红色漆，和箱扣上的是同一种。',()=>{flag('key');note('钥匙已收入口袋')});return;
 case 'frame': inspect(e,'照片里的两个人只拍进去一只肩。','背后贴着三截蜡封：窗边第一束光 2，熄灯前 5，钟敲一次 1。',null,()=>memo('frame'));return;
 case 'lock': if(was('box')){note('箱盖已打开');return}if(!was('key')){note('这只箱扣有一道细锁眼。');return}if(!was('inserted')){flag('inserted');const k=objects.get('clue')?.object,s=e.object.userData.keyway; if(k&&s){const h=copyShape(k),world=s.getWorldPosition(new T.Vector3());scene.add(h);h.visible=true;h.position.copy(world).add(new T.Vector3(0,0,.16));h.rotation.x=Math.PI/2;unlockPose(h,'position.z',world.z);setTimeout(()=>h.parent?.remove(h),640)}sound('open',center(e))}
 approach(e);panel('MECHANISM','三只机械转轮',n=>{const row=el('div',null,'row');p.digits.forEach((v,i)=>{const b=button('转轮 '+(i+1)+' · '+v,()=>{p.digits[i]=(p.digits[i]+1)%10;b.textContent='转轮 '+(i+1)+' · '+p.digits[i];const wheel=e.object.userData.parts?.[i];if(wheel)unlockPose(wheel,'rotation.x',wheel.rotation.x+Math.PI/5);save();sound('open',center(e))});b.dataset.wheel=i;row.append(b)});const line=el('p','转轮下的三个凹位像是按一天的先后排好。');n.append(line,row,button('按下箱扣',()=>{if(!p.digits.every((v,i)=>v===[2,5,1][i])){line.textContent='弹簧退回来了。三个刻位还没有对齐。';return}flag('box');opening(e);closePanel();memo('box')}))},{kind:'lock'});return;
 case 'memory': if(!was('box')){note('信纸外还有他上了锁的箱扣。');return}inspect(e,'角上有一枚写坏后重盖的邮戳。','没有寄出；但背面写了他等你的地方。',null,()=>{memo('letter');refresh()});return;
 case 'music': room.cut?.('music'); if(e.object.userData.open)opening(e);sound(prefs.musicBox?.audio||'assets/audio/music-box.mp3',center(e),true);if(!was('music')){flag('music');p.catalog.push(id('music'));save()}return;
 case 'exit': if(was('letter'))return exit(e,1);
 }}
function order(e){panel('DAYLIGHT / MENU','照原样，还是换一种？',n=>{const set=el('div',null,'slots'),data=[['茶底',['桂花乌龙','茉莉绿茶','恋爱脑特调']],['甜度',['三分糖','无糖','全糖']],['冰量',['少冰','去冰','正常冰']]],controls=[];
 for(const [k,vals] of data){const l=el('label',k),s=el('select');for(const v of vals){const opt=el('option',v);s.append(opt)}const custom=prefs.milkTea?.[{'茶底':'flavor','甜度':'sweetness','冰量':'ice'}[k]];if(typeof custom==='string'&&custom.trim()){if(!vals.includes(custom))s.append(el('option',custom.slice(0,32)));s.value=custom.slice(0,32)}l.append(s);set.append(l);controls.push(s)}
 n.append(set,button('记在杯身上',()=>{p.order=controls.map(s=>s.value);p.step=0;save();closePanel();memo('menu');note('先拿空杯与茶底。')}));})}
function tea(e){switch(e.id){
 case 'menu': if(p.step>=1){note('杯身已经写好：'+p.order.join('、'));return}order(e);return;
 case 'prep': p.step=1;save();room.cut?.('prepared');sound('cup',center(e));note('加冰，或者把他的那杯留成去冰。');return;
 case 'ice':p.step=2;save();sound('ice',center(e));note(p.order?.[2]==='去冰'?'这杯不磕牙。':'杯里响了一下。');return;
 case 'seal':p.step=3;save();room.cut?.('seal');sound('seal',center(e));note('去靠窗的座位。');return;
 case 'seat':approach(e);p.step=4;save();animateActor('sit');memo('order',()=>{const odd=p.order?.[0]==='恋爱脑特调'||p.order?.[1]==='全糖'||p.order?.[2]==='去冰';if(odd){p.catalog.push(id('sweet'));save()}
 const a=()=>{room.cut?.('forget');memo('forget',refresh)};if(odd)memo('sweet',a);else a()});return;
 case 'phone':inspect(e,'虚构聊天记录 · BOBO：「今天我请。」 你：「你上次也这么说。」','BOBO：「行，那第一次约会以后我不逃单。」',null,()=>memo('phone'));return;
 case 'exit':return exit(e,2);
 }}
// Commit these story checkpoints only when the sequence ends or is explicitly skipped.
function revealGymTruth(){
 if(was('truth'))return;
 room.cut?.('truth');moment('truth',()=>{flag('truth');refresh()});
}
function revealGymApartment(){
 if(was('apartment')){revealGymTruth();return;}
 flag('apartment-pending');room.cut?.('apartment');
 moment('apartment',()=>{delete p.flags[id('apartment-pending')];flag('apartment');revealGymTruth()});
}
function gym(e){switch(e.id){
 case 'hide':if(!was('locker')){flag('locker');opening(e);pivots.set(e.object,true);sound('open',center(e));refresh();moment('locker')}return;
 case 'clue':inspect(e,'握力记录上的箭头停在凌晨。','同一晚，他把你的名字写了两遍。第二遍只记得姓。',()=>{flag('record');note('训练记录已收好')});return;
 case 'lift':sound('weight',center(e));animateActor('lift');memo('lift');return;
 case 'mirror':approach(e);room.cut?.('mirror');sound('mirror',center(e));memo('mirror');return;
 case 'apartment':revealGymApartment();return;
 case 'memory':if(was('mirror')&&was('apartment'))revealGymTruth();else note('旧记录指向不对劲的镜子。');return;
 case 'exit':return exit(e,3);
 }}
function exit(e,to){approach(e);sound('open',center(e));play(chapter().transition,()=>enter(to,true))}
function endings(){panel('THE TIDE','这次，一起决定怎么走',n=>{for(const [i,e] of D.endings.entries()){const b=button(e.label,()=>{const path=i===0?'A':'B';p.flags['3:path']=path;save();room.branch?.(path);resetPanel();animateActor(path==='A'?'walk':'farewell');play(e.lines.slice(0,2),()=>{note(path==='A'?'和他走向灯火。':'让远处的灯抵达你。',2800)});},'choice');b.dataset.ending=i;n.append(b)}},{closing:false})}
function sea(e){switch(e.id){
 case 'reach':approach(e);animateActor('reach');sound('reach',center(e));memo('reach');return;
 case 'embrace':approach(e);animateActor('embrace');memo('embrace',endings);return;
 case 'planet':note('星球环是吸管。没人规定星球一定要端庄。');flag('planet');if(!p.catalog.includes(id('planet')))p.catalog.push(id('planet'));save();return;
 case 'exitA':case 'exitB':{animateActor('farewell');sound('tide',center(e));const i=e.id==='exitA'?0:1;p.end=i+1;save();filmEpilogue(i);return;}
 }}
function use(e=found){if(!e||mode!=='play'||!hideEnabled(e))return;audioStart();if(e.id==='duck'||e.id==='wish'){collectible(e);return}
 if(/^ambient/.test(e.id)){inspect(e,e.label||'沿用至今的小物');return}
 [mansion,tea,gym,sea][stage](e);refresh()}
async function filmEpilogue(i){ui('transition');if(!q)$('cover').classList.add('on');$('act').textContent='AFTER THE TIDE';$('chapter').textContent=i===0?'第二次第一次约会':'一把修过的伞';$('tag').textContent=i===0?'次日，靠窗的位置。':'几天后，门外又下雨。';await timeOut(q?50:560);
 const prior=scene;scene=new T.Scene();scene.background=new T.Color(i===0?0xadb9ad:0x241a2c);scene.add(new T.HemisphereLight(i===0?0xffedcf:0xd5bed4,0x5b4765,.78));objects=new Map();obstacles=[];motion.length=0;
 const roomIndex=i===0?1:0;room=window.Bobo12Rooms[roomIndex]({T,scene,add,box,mat,light,block,chapter:roomIndex+1});if(i===0){room.cut?.('prepared');room.cut?.('seal')}
 renderer.toneMappingExposure=i===0?.95:.67;scene.traverse(o=>{if(o.isPointLight)o.intensity*=i===0?.6:.46});
 const spot=i===0?[-3.6,1.62,1.25]:[.4,1.62,5.1];cam.position.set(...spot);turn=i===0?-.22:.20;look=i===0?-.15:-.06;if(i===0&&objects.get('seat'))approach(objects.get('seat'));
 score(roomIndex);clear(prior);await timeOut(q?35:620);$('cover').classList.remove('on');play(D.endings[i].lines.slice(2),()=>{if([0,1,2,3].every(a=>p.catalog.includes(a+':wish'))){$('tag').textContent='那张永远拍不好的合照';play(D.bonus,endCard)}else endCard()})
}
function endCard(){const e=D.endings[p.end-1];if(!e)return;panel('FRAGMENTS OF US / END',e.title||e.label,n=>{n.append(el('p',e.epilogue||'记忆终有岸。'),el('p','找到 '+p.catalog.filter(x=>x.endsWith(':duck')).length+' / 4 只鸭，'+p.catalog.filter(x=>x.endsWith(':wish')).length+' / 4 张愿望。'),button('回到最后的选择',()=>{p.end=null;delete p.flags['3:path'];save();resetPanel();enter(3,false)},'quiet'),button('返回标题',menu,'quiet'));},{closing:false,kind:'ending'})}
function hint(){const h=[['磨损的地方，常常是鞋会碰到的地方。','箱盖上的漆和钥匙齿处的漆相同。','相框的背面也有东西。'],['看菜单，然后沿吧台处理杯子。','去靠窗的那张桌子。'],['找一找常用的储物柜和器械。','他记下了重复的时间。对照那面镜子。','去看看镜后真正出现的东西。'],['朝海面最亮的地方走。','靠近灯往前，不用找密码。']][stage];const ix=Number(p.flags[id('hint')]||0);p.flags[id('hint')]=ix+1;save();return h[Math.min(ix,h.length-1)]}
function pause(){if(mode!=='play')return;panel('FIELD NOTES','停一会儿',n=>{const r=el('div',null,'slots');for(const [k,a,z] of [['music','音乐',1],['voice','对白',1],['fx','环境与音效',1],['sense','视角灵敏度',2]]){const l=el('label',a),s=el('input');s.type='range';s.min=k==='sense'?.3:0;s.max=z;s.step=.05;s.value=opt[k];s.oninput=()=>{opt[k]=Number(s.value);volumes();save()};s.setAttribute('aria-label',a);l.append(s);r.append(l)}const v=el('p','');n.append(r,button('私人相册与设置',privateAlbum,'quiet'),button('给一点提示',()=>v.textContent=hint(),'quiet'),button('保存并回标题',menu,'quiet'),v);})}
function privateAlbum(){panel('LOCAL ONLY','只存在这台设备上的相册',n=>{n.append(el('p','可在本机导入 personalization.json 的副本。不上传，不发送到服务器。未导入时，游戏中的相处细节都是虚构。'));
 const cfg=read(PRIVATE,null);if(cfg){const fields={birthday:'生日',anniversary:'纪念日',nicknames:'昵称',favoriteSongs:'收藏歌曲',perfume:'香水',cities:'去过的地方',messages:'聊天',stickers:'表情',anecdotes:'趣事',insideJokes:'暗号',sharedWishes:'共同愿望',hiddenDialogue:'私语',keepsakes:'纪念物'};
 for(const [k,label] of Object.entries(fields)){const val=cfg[k];const items=Array.isArray(val)?val:val&&typeof val==='object'?Object.values(val):[val];const text=items.map(x=>typeof x==='string'?x:x?.text||x?.name||'').filter(Boolean).join(' / ').slice(0,900);if(text)n.append(el('p',label+'：'+text))}
 for(const raw of (Array.isArray(cfg.photos)?cfg.photos:[]).slice(0,4)){const src=typeof raw==='string'?raw:raw?.src; if(typeof src==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src)&&src.length<1000000){const im=el('img');im.src=src;im.alt='由玩家在本机导入的照片';im.style.maxWidth='100%';n.append(im)}}
 n.append(button('清除此设备的私人配置',()=>{try{localStorage.removeItem(PRIVATE)}catch(_){}loadJson('personalization.json',{}).then(d=>{prefs=d;privateAlbum()});},'quiet'))}
 const f=el('input');f.type='file';f.accept='.json,application/json';f.setAttribute('aria-label','导入本地私人配置');f.onchange=async()=>{const file=f.files?.[0];if(!file||file.size>3200000){note('请选择不大于 3.2 MB 的 JSON。');return}try{const o=JSON.parse(await file.text());if(!o||Array.isArray(o)||typeof o!=='object')throw Error('格式');delete o.musicBox;localStorage.setItem(PRIVATE,JSON.stringify(o));prefs={...prefs,...o};privateAlbum()}catch(_){note('无法读取或保存这份 JSON。')}};n.append(f);
 });}
function menu(){voiceOff();for(const x of track)x.media.pause();resetPanel();ui('menu');$('start').textContent=p.end?'查看结局':p.ch||Object.keys(p.flags).length?'继续探索':'进入宅邸';$('restart').hidden=!p.ch&&!Object.keys(p.flags).length;$('menu').hidden=false}
function restart(){panel('NEW RUN','重新打开这段记忆？',n=>n.append(el('p','只清除 V13 独立存档。旧版不变。'),button('重新开始',()=>{p=fresh();save();audioStart();enter(0)})),{back:menu})}
function move(dt){let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))+xj,z=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))+yj;const den=Math.max(1,Math.hypot(x,z));x/=den;z/=den;if(Math.hypot(x,z)<.045){age=0;return}const dx=(x*Math.cos(turn)+z*Math.sin(turn))*2.9*dt,dz=(-x*Math.sin(turn)+z*Math.cos(turn))*2.9*dt;if(legal(cam.position.x+dx,cam.position.z))cam.position.x+=dx;if(legal(cam.position.x,cam.position.z+dz))cam.position.z+=dz;age+=dt;cam.position.y=1.62+(reduce?0:Math.sin(age*10)*.012)}
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=pcam.aspect=innerWidth/innerHeight;cam.fov=innerHeight>innerWidth&&mobile?69:62;cam.updateProjectionMatrix();pcam.updateProjectionMatrix()}
function listen(){if(!ac?.listener?.positionX)return;const t=ac.currentTime,l=ac.listener,v=cam.position;cam.getWorldDirection(dir);l.positionX.setValueAtTime(v.x,t);l.positionY.setValueAtTime(v.y,t);l.positionZ.setValueAtTime(v.z,t);l.forwardX.setValueAtTime(dir.x,t);l.forwardY.setValueAtTime(dir.y,t);l.forwardZ.setValueAtTime(dir.z,t)}
function tick(n){requestAnimationFrame(tick);if(document.hidden||!scene)return;const d=(n-(last||n))/1000;if(q&&last&&d<.031)return;last=n;const dt=Math.min(.09,d);
 for(let j=motion.length-1;j>=0;j--){const a=motion[j];a.k+=dt;const t=Math.min(1,a.k/a.d);a.o[a.key]=a.from+(a.to-a.from)*(1-(1-t)**3);if(t>=1)motion.splice(j,1)}
 if(mode==='play')move(dt);let v=look,w=turn;if(cut&&!reduce){const a=Math.min(1,(n-cut.t)/2400);w+=Math.sin(a*2.1)*.051;v+=.020*a}
 cam.rotation.set(v,w,0,'YXZ');cam.updateMatrixWorld();if(mode==='play')scan();mixer?.update(dt);room.animate?.(n/1000,dt);if(!q)listen();
 const current=mode==='inspect'?previewScene:scene;if(!q||rendered!==current||n-shownAt>460){if(current===previewScene){pcam.position.set(0,.25,3.15);pcam.lookAt(0,-.2,0);renderer.render(previewScene,pcam)}else renderer.render(scene,cam);rendered=current;shownAt=n}
 if(mobile&&!q&&mode==='play'&&d<2.4){slowFrames++;slowDt+=Math.min(.63,d);if(slowDt>3.2){if(slowFrames/slowDt<27&&renderer.getPixelRatio()>.68){renderer.setPixelRatio(Math.max(.68,renderer.getPixelRatio()-.13));resize()}slowDt=slowFrames=0}}
}
function bind(){const cvs=renderer.domElement,j=$('stick');function joy(e){const b=j.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,k=Math.max(28,Math.hypot(x,y));xj=x/k;yj=y/k;j.firstElementChild.style.transform='translate('+xj*22+'px,'+yj*22+'px)'}
 j.onpointerdown=e=>{if(mode!=='play'||stickId!==null)return;stickId=e.pointerId;j.setPointerCapture(stickId);joy(e)};j.onpointermove=e=>{if(stickId===e.pointerId)joy(e)};for(const k of ['pointerup','pointercancel','lostpointercapture'])j.addEventListener(k,e=>{if(stickId!==e.pointerId)return;stickId=null;xj=yj=0;j.firstElementChild.style.transform=''});
 cvs.onpointerdown=e=>{if(!['play','inspect'].includes(mode)||pointer)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};cvs.setPointerCapture(e.pointerId);audioStart()};
 cvs.onpointermove=e=>{if(pointer?.id!==e.pointerId)return;const x=e.clientX-pointer.x,y=e.clientY-pointer.y;pointer.x=e.clientX;pointer.y=e.clientY;pointer.dist+=Math.abs(x)+Math.abs(y);if(mode==='play'){turn-=x*.005*opt.sense;look=clamp(look-y*.005*opt.sense,-1.39,1.39);focusOn=null}else if(ins){ins.mount.rotation.x+=y*.013;ins.mount.rotation.y+=x*.016}};
 for(const k of ['pointerup','pointercancel','lostpointercapture'])cvs.addEventListener(k,e=>{if(pointer?.id!==e.pointerId)return;const tap=pointer.dist<10&&k==='pointerup';pointer=null;if(!tap||mode!=='play')return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const near=[...objects.values()].filter(a=>hideEnabled(a)&&center(a).distanceTo(cam.position)<a.radius);const h=ray.intersectObjects(near.map(a=>a.object),true)[0];let o=h?.object;while(o&&!o.userData.id13)o=o.parent;const b=objects.get(o?.userData.id13);if(b&&hideEnabled(b))use(b);else if(!mobile)use()});
 window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(e.target?.matches?.('input,select,textarea'))return;if(k==='escape'){if(mode==='inspect')closeInspect();else if(mode==='play')pause();else if(screen&&!$('close').hidden)closePanel();return}if(mode==='cinema'&&k==='enter'){e.preventDefault();next();return}if(mode!=='play')return;if(['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){keys.add(k);e.preventDefault();return}if(k==='e'&&!e.repeat)use();if(k==='tab'&&e.target===document.body){const near=[...objects.values()].filter(a=>hideEnabled(a)&&center(a).distanceTo(cam.position)<a.radius);if(near.length){e.preventDefault();focusOn=near[(near.indexOf(focusOn??found)+1)%near.length];approach(focusOn);scan()}}});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',holdReset);window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{holdReset();if(document.hidden){track.forEach(a=>a.media.pause());voiceOff()}else if(mode!=='menu'){audioStart();for(const a of track)if(a.g.gain.value>.07)a.media.play().catch(()=>{});if(cut)line()}});
 $('start').onclick=()=>{audioStart();enter(p.ch)};$('restart').onclick=restart;$('pause').onclick=pause;$('action').onclick=()=>use();$('close').onclick=closePanel;$('flip').onclick=flip;$('keep').onclick=()=>closeInspect(true);$('close-object').onclick=()=>closeInspect();$('next').onclick=next;$('skip').onclick=stopScene;
}
async function boot(){try{if(!D?.chapters||D.chapters.length!==4)throw Error('Script not available');renderer=new T.WebGLRenderer({antialias:!mobile,powerPreference:'high-performance'});renderer.setPixelRatio(q?.64:Math.min(devicePixelRatio,mobile?1.12:1.55,mobile?Math.sqrt(365000/(innerWidth*innerHeight)):2));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=false;cam=new T.PerspectiveCamera(62,1,.035,150);const canv=renderer.domElement;$('world').append(canv);resize();bind();previewScene.background=new T.Color(0x211925);previewScene.add(new T.HemisphereLight(0xffe8d6,0x60476b,1.5));const key=new T.DirectionalLight(0xffd0ae,1.6);key.position.set(1,4,5);previewScene.add(key);
const [pp,a,voice,aCfg]=await Promise.all([loadJson('personalization.json',{}),loadJson('asset-manifest.json',{assets:[]}),loadJson('voice-manifest.json',{lines:[]}),loadJson('character-manifest.json',{})]);prefs={...pp,...read(PRIVATE,{})};assets=(a.assets||[]);actorConfig=aCfg;for(const v of voice.lines||voice.voices||[])if(v.text&&v.file){voiceByLine.set((v.role||'')+'\n'+v.text,v);voiceByLine.set('\n'+v.text,v)}$('start').disabled=false;$('load').textContent=mobile?'左侧摇杆，右侧拖动环顾。':'耳机推荐 · 独立存档';$('restart').hidden=!p.ch&&!Object.keys(p.flags).length;$('start').textContent=p.ch||Object.keys(p.flags).length?'继续探索':'进入宅邸';requestAnimationFrame(tick);
}catch(e){console.error('BOBO boot',e);$('load').textContent='此浏览器未能打开 WebGL，V12 仍可从下方访问。'}}
if(q)window.BOBO13QA={state:()=>({stage,mode,p:structuredClone(p),busy,pos:cam?.position.toArray(),yaw:turn,target:found?.id,gpu:renderer?.info.render,voiceAssets:voiceByLine.size,actor:!!actor,pending:[...pendingAssets]}),
 objects:()=>[...(objects?.values()||[])].map(e=>({id:e.id,center:center(e).toArray(),radius:e.radius,active:hideEnabled(e)})),bounds:()=>room?.bounds,blocks:()=>obstacles,
 position(x,z){if(!room||!legal(x,z)||mode!=='play')return false;cam.position.set(x,1.62,z);return true},aim(id){const e=objects.get(id);if(!e||!hideEnabled(e)||mode!=='play')return false;approach(e);scan();return found?.id===id},get ready(){return !$('start').disabled}};
boot();
})();
