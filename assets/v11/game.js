(() => {
'use strict';
const $=id=>document.getElementById(id), mk=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const noMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const QA=location.hash==='#qa';
const titles=['一','二','三','四','五','六','七','八'];
const base='assets/audio/v11/';
const positions=[[-3,1.2,-2.8],[3,1.2,-2.8],[-3,1.2,1.3],[3,1.2,1.3],[-5,1.1,3.5],[0,1.4,-5]];
let source,artChapter=-1,view,renderer,cam,lightMarkers,markers=[],current=-1,pending=false,playing=false,mode='',onClose=null,disposePuzzle=null;
let yaw=0,pitch=0,target=null,lastTarget=null,drag=null,joy=null,jx=0,jy=0,cinema=null,toastTimer=0,chapterTicket=0;
let frameTime=0,frames=0,rateTimer=0,density=QA ? .58 : touch?Math.min(devicePixelRatio,1.18):Math.min(devicePixelRatio,1.65);
const down=new Set();
const nudge=(m)=>{$('toast').textContent=m;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2900);};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const root=$('dialog-body');
const storeKey='bobo-beyond-v11-save', profileKey='bobo-beyond-v11-profile';
function read(k,f){try{return JSON.parse(localStorage.getItem(k))||f}catch(_){return f}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}}
const initial=()=>({version:11, chapter:0, solved:Array(8).fill(0), hidden:[], choices:{}, seen:[], ending:null});
let profile=read(profileKey,{endings:[],runs:0,maxChapter:0,sound:true,auto:true});
if(!Array.isArray(profile.endings))profile={endings:[],runs:0,maxChapter:0,sound:true,auto:true};
function valid(s){return s?.version===11&&Number.isInteger(s.chapter)&&s.chapter>=0&&s.chapter<8&&Array.isArray(s.solved)&&s.solved.length===8&&Array.isArray(s.hidden)&&Array.isArray(s.seen)&&s.choices&&typeof s.choices==='object'}
let state=read(storeKey,null);if(!valid(state))state=initial();
function save(){const ok=write(storeKey,state);profile.maxChapter=Math.max(profile.maxChapter||0,state.chapter);write(profileKey,profile);return ok}
function setStartLabel(){
 $ ('start').firstChild.nodeValue=state.ending?'查看结局 ':state.chapter||state.seen.length||state.solved[0]?'继续故事 ':'进入宅邸 ';
 $('new').hidden=!(state.ending||profile.endings.length||state.seen.length);
}
function button(label,fn,cls='',data={}){
 const b=mk('button',label,cls);b.type='button';b.onclick=fn;Object.assign(b.dataset,data);return b;
}
function item(k,v){
 const b=mk('button',null);b.append(mk('b',k),mk('small',v));return b;
}
function setSound(){
 $('sound').textContent=profile.sound?'♪':'静音';
 $('sound').setAttribute('aria-pressed',String(profile.sound));$('auto').setAttribute('aria-pressed',String(profile.auto));$('auto').textContent=profile.auto?'自动 ▸':'手动';
}
let audioCtx,bus;
const score=new Audio();score.loop=true;score.preload='none';score.playsInline=true;
let voiceMap={},voiceMapJob=null,voice=null,voiceStamp=0,voiceTimer=0,scorePath='',voiceCache=new Map(),voiceLoad=new Map();
function unlock(){
 if(!profile.sound)return;
 try{
   if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();bus=audioCtx.createGain();bus.gain.value=.86;bus.connect(audioCtx.destination)}
   if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
 }catch(_){}
 if(playing&&score.src&&score.paused&&!document.hidden)score.play().catch(()=>{});
}
function tone(hz,d=.18){
 if(!profile.sound)return;unlock();if(!audioCtx||!bus)return;
 const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),g=audioCtx.createGain();osc.type='sine';osc.frequency.value=hz;
 g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.095,now+.026);g.gain.exponentialRampToValueAtTime(.0001,now+d+.075);
 osc.connect(g);g.connect(bus);osc.start(now);osc.stop(now+d+.091);
}
function loadVoiceMap(){
 if(!voiceMapJob)voiceMapJob=fetch(base+'voice-map.json').then(r=>r.ok?r.json():{}).then(m=>{voiceMap=m||{};return voiceMap}).catch(()=>({}));
 return voiceMapJob;
}
function sprite(file){
 if(voiceCache.has(file)){
  const b=voiceCache.get(file);voiceCache.delete(file);voiceCache.set(file,b);return Promise.resolve(b);
 }
 if(!audioCtx)return Promise.reject(Error('No Web Audio'));
 if(!voiceLoad.has(file)){
  const p=fetch(base+file).then(r=>{if(!r.ok)throw Error('Audio '+r.status);return r.arrayBuffer()})
   .then(buf=>audioCtx.decodeAudioData(buf))
   .then(buf=>{voiceCache.set(file,buf);while(voiceCache.size>3)voiceCache.delete(voiceCache.keys().next().value);return buf})
   .finally(()=>voiceLoad.delete(file));
  voiceLoad.set(file,p);
 }
 return voiceLoad.get(file);
}
function preloadVoice(chapter){
 if(!profile.sound||!audioCtx||!source?.chapters[chapter])return;
 loadVoiceMap().then(m=>{
  const first=source.chapters[chapter].intro[0]?.[1];
  if(m[first])sprite(m[first][0]).catch(()=>{});
 });
}
function music(ch){
 const files=['../score.mp3','score-memory.mp3','../score.mp3','score-memory.mp3','score-orbit.mp3','score-memory.mp3','score-orbit.mp3','score-return.mp3'];
 const next=new URL(base+files[ch],document.baseURI).href;
 if(scorePath!==next){scorePath=next;score.src=next;}
 score.volume=cinema ? .26 : .49;
 if(profile.sound&&!document.hidden)score.play().catch(()=>{});
}
function stopVoice(){
 voiceStamp++;clearTimeout(voiceTimer);
 if(voice){try{voice.stop()}catch(_){}voice=null}
 if('speechSynthesis'in window)speechSynthesis.cancel();
 score.volume=.49;
}
function defaultDuration(text){return Math.max(2400,Math.min(10500,1000+[...text].length*180))}
function setNext(ms,call){clearTimeout(voiceTimer);if(profile.auto)voiceTimer=setTimeout(call,ms)}
async function narrate(who,line,next){
 stopVoice();
 const stamp=voiceStamp;
 const estimate=defaultDuration(line);
 setNext(estimate,next);
 if(!profile.sound||document.hidden)return;
 unlock();let m=voiceMap[line];
 if(!m){await loadVoiceMap();m=voiceMap[line]}
 if(stamp!==voiceStamp||!profile.sound)return;
 if(m&&audioCtx){
   try{
    const [file,start,end]=m,buf=await sprite(file);
    if(stamp!==voiceStamp||!profile.sound||document.hidden)return;
    if(end>start&&end<=buf.duration+.11){
     voice=audioCtx.createBufferSource();voice.buffer=buf;voice.connect(bus);
     score.volume=.19;voice.start(0,start,Math.min(end-start,buf.duration-start));
     setNext(Math.max(1150,(end-start)*1000+620),next);return;
    }
   }catch(_){}
 }
 if(stamp===voiceStamp&&profile.sound&&'speechSynthesis'in window){
  const vv=speechSynthesis.getVoices().find(v=>/^zh([-_]|$)/i.test(v.lang));
  if(vv){
   const u=new SpeechSynthesisUtterance(line);u.voice=vv;u.lang='zh-CN';u.rate=who==='BOBO'?.88:.96;u.pitch=who==='BOBO'?.90:1.08;
   u.onend=()=>{if(stamp===voiceStamp)setNext(500,next)};
   score.volume=.23;speechSynthesis.speak(u);
  }
 }
}
function clearMotion(){
 down.clear();jx=jy=0;joy=null;drag=null;$('stick').firstElementChild.style.transform='';
}
function setMode(m){
 mode=m;clearMotion();$('cross').hidden=!!mode||!playing;$('target').hidden=!!mode||!playing;
 $('touchbar').hidden=!(touch&&playing&&!mode);$('keys').hidden=touch||!playing||!!mode;
 $('hud').hidden=!playing;lastTarget=null;
}
function closePanel(){
 if(disposePuzzle){disposePuzzle();disposePuzzle=null}
 $('dialog').hidden=true;setMode('');
 const cb=onClose;onClose=null;if(cb)cb();
}
function panel(title,tag,build,{closable=true,after=null}={}){
 if(disposePuzzle){disposePuzzle();disposePuzzle=null}
 onClose=after;$('dialog-kicker').textContent=tag;$('dialog-title').textContent=title;$('dialog').hidden=false;$('close').hidden=!closable;
 root.replaceChildren();setMode('panel');build(root);$('dialog').querySelector('article').scrollTop=0;
}
function finishCinema(){
 if(!cinema)return;
 const cb=cinema.after;cinema=null;stopVoice();$('cinema').hidden=true;setMode('');if(cb)cb();
}
function showLine(){
 if(!cinema)return;
 if(cinema.index>=cinema.lines.length){finishCinema();return}
 const [who,line]=cinema.lines[cinema.index];
 $('speaker').textContent=who;$('line').textContent=line;
 $('actor').hidden=who!=='BOBO';
 const ticket=cinema.index;
 narrate(who,line,()=>{if(cinema&&cinema.index===ticket)advanceLine()});
}
function advanceLine(){if(cinema){cinema.index++;showLine()}}
function play(lines,after=null){
 if(!lines?.length){after?.();return}
 if(!$('dialog').hidden){if(disposePuzzle){disposePuzzle();disposePuzzle=null}$('dialog').hidden=true;onClose=null;}
 stopVoice();setMode('cinema');cinema={lines,index:0,after,started:performance.now(),yaw,pitch};
 $('cinema').hidden=false;showLine();
}
function recordIntros(i){
 if(state.seen.includes(i))return;
 state.seen.push(i);save();
}
function branchLines(i){
 if(!source.echoes?.[i])return [];
 const {chapter,trust,control}=source.echoes[i], key=state.choices[chapter];
 return key==='trust'?trust:key==='control'?control:[];
}
function updateHUD(){
 if(!source||current<0)return;
 const c=source.chapters[current],win=state.solved[current];
 $('where').textContent='CH '+String(current+1).padStart(2,'0')+' · '+c.room;
 $('objective').textContent=win>=4?(current===7?'完成抉择 · 星门已开启':'4 / 4 · 去下一处'):(win+' / 4 · '+c.puzzles[win].prop);
 if(view)paintMarkers();
}
function statusLabel(i){
 const c=source.chapters[current],s=state.solved[current];
 if(i===4)return state.hidden.includes(current)?'已归档的回忆':'不显眼的物件';
 if(i===5)return s===4?(current===7?'星门 · 最后的抉择':'通往下一处'):'门 · 仍有未完成的机关';
 if(i<s)return c.puzzles[i].prop+' · 已复位';
 return c.puzzles[i].prop+(i>s?' · 待解锁':'');
}
function inspect(i){
 if(!playing||pending||mode||current<0)return;unlock();
 const c=source.chapters[current],won=state.solved[current];
 if(i===4){
   const found=state.hidden.includes(current);
   if(!found){state.hidden.push(current);save();updateHUD();nudge('收藏 · '+c.hidden.name)}
   play(c.hidden.lines,()=>panel(c.hidden.name,'隐藏回忆',d=>{d.append(mk('p',c.hidden.description));d.append(button('收起',closePanel,'major'))}));
   return;
 }
 if(i===5){if(won<4){nudge('还有 '+(4-won)+' 处机关，目标在左上角。');return}
   if(current===7)endChoices();else chapterChoice();return;
 }
 const p=c.puzzles[i];
 if(i>won){nudge('先调查：'+c.puzzles[won].prop);return}
 if(i<won){
  panel(p.title,'已归档 · '+p.prop,d=>{
   d.append(mk('p',p.fact,'note'),button('重放这段记忆',()=>play(p.memory),'major'));
  });return;
 }
 panel(p.title,'调查 · '+p.prop,d=>{
  disposePuzzle=window.BOBO_PUZZLES.mount(d,p,{onTap:tone,fact:i>0?c.puzzles[i-1].fact:'',progress:'机关 '+(i+1)+' / 4',onSolved:()=>{
   state.solved[current]=Math.max(i+1,state.solved[current]);save();updateHUD();tone(659,.36);
   play(p.memory,()=>nudge('档案更新 · '+p.fact));
  }});
 });
}
function chapterChoice(){
 const ch=current,c=source.chapters[ch];
 const move=()=>go(ch+1,true);
 if(state.choices[ch]){move();return}
 panel('离开之前','与 BOBO 的关系',d=>{
   d.append(mk('p',c.choice.prompt,'note'));
   const menu=mk('div',null,'choices');
   c.choice.options.forEach((option,i)=>menu.append(button(option.label,()=>{
      state.choices[ch]=option.axis;save();const lines=[...option.lines,...c.outro];play(lines,move);
   },'',{choice:String(i)})));
   d.append(menu);
 });
}
function endChoices(){
 const trust=Object.values(state.choices).filter(k=>k==='trust').length, hidden=state.hidden.length;
 panel('你的回答','星辰彼岸 · 最后的抉择',d=>{
   d.append(mk('p','你无法替他归还已经失去的记忆。这一次，他把选择留给了你，也保留了自己的选择。','note'));
   const a=mk('div',null,'choices');
   source.endings.forEach(e=>{
      const b=item(e.label,e.description);b.dataset.ending=e.id;
      if(e.id==='bridge'&&(trust<4||hidden<5)){
       b.disabled=true;b.lastChild.textContent='需要可校准的共同回忆（至少 5 条）与双向同意（至少 4 次倾听）。';
      }else b.onclick=()=>{
       state.ending=e.id;if(!profile.endings.includes(e.id))profile.endings.push(e.id);
       save();const c=source.chapters[7];play([...c.outro,...e.lines],()=>endScreen(e));
      };
      a.append(b);
   });d.append(a);
 });
}
function endScreen(e){
 if(!e)return;
 setMode('');panel(e.title,'结局 · '+String(profile.endings.indexOf(e.id)+1).padStart(2,'0')+'　/　已收录 '+profile.endings.length+' / 4',d=>{
  const tail=e.lines.at(-1);d.append(mk('p',tail?.[1]||e.description,'note'),mk('p','这一周目收藏了 '+state.hidden.length+' / 8 件回忆。','muted'));
  const row=mk('div',null,'actions');
  row.append(button('重放结局',()=>play(e.lines,()=>endScreen(e))),button('回到最后的选择',()=>{
    state.ending=null;save();closePanel();endChoices();
  }),button('开启下一周目',()=>newRun(true),'major'));
  d.append(row);
 },{closable:false});
}
async function newRun(confirmed=false){
 if(!confirmed&&state.seen.length){panel('开启下一周目？','旧结局图鉴会保留',d=>{
  d.append(mk('p','当前调查和这一周目的收藏会清空。已经解锁的结局不会清空。'));
  d.append(button('开始新一轮',()=>newRun(true),'major'),button('继续现在的故事',closePanel));
 },{closable:playing});return;}
 state=initial();profile.runs=(profile.runs||0)+1;save();await start(true);
}
function journal(){
 if(!playing||mode||pending)return;
 const c=source.chapters[current];panel('调查档案','第 '+titles[current]+' 章 · '+c.room,d=>{
  d.append(mk('p','已归档线索 · '+state.solved.reduce((a,b)=>a+b,0)+' / 32','muted'));
  const f=mk('ul',null,'facts');source.chapters.forEach((ch,i)=>ch.puzzles.slice(0,state.solved[i]).forEach(p=>f.append(mk('li',p.fact))));d.append(f);
  d.append(mk('p','隐藏回忆 · '+state.hidden.length+' / 8','muted'));
  const h=mk('div',null,'choices');
  state.hidden.forEach(i=>{const x=source.chapters[i].hidden,b=item(x.name,x.description);b.onclick=()=>play(x.lines,journal);h.append(b)});
  if(!state.hidden.length)h.append(mk('p','有些东西藏在主路线之外。','muted'));d.append(h);
  if(profile.endings.length)d.append(mk('p','结局图鉴 · '+profile.endings.map(id=>source.endings.find(e=>e.id===id)?.title).filter(Boolean).join(' / '),'muted'));
 });
}
function checkpoints(){
 if(!playing||mode||pending)return;
 panel('章节存档','离开后会保留当前线索',d=>{
  d.append(mk('p','返回已抵达的章节会从该章起点重玩，之后的线索与本周目选择将被回退，结局图鉴保留。','muted'));
  const a=mk('div',null,'choices');source.chapters.forEach((c,i)=>{
    const b=item('第 '+titles[i]+' 章 · '+c.title,c.room+(i>current?' · 尚未抵达':i===current?' · 当前章节':''));
    b.dataset.chapter=String(i);b.disabled=i>=current;
    b.onclick=()=>panel('从这一章重玩？','章节回退',e=>{
      e.append(mk('p','将清除「'+c.title+'」及之后的本周目进度。'));
      e.append(button('从本章起点重玩',()=>{
        for(let j=i;j<8;j++){state.solved[j]=0;delete state.choices[j]}
        state.hidden=state.hidden.filter(j=>j<i);state.seen=state.seen.filter(j=>j<i);state.chapter=i;state.ending=null;save();go(i,true);
      },'major'),button('取消',()=>{closePanel();checkpoints()}));
    });a.append(b);
  });d.append(a);
  d.append(button('返回主菜单',()=>{closePanel();playing=false;setMode('menu');setStartLabel();$('menu').hidden=false;score.pause()}));
 });
}
function billboard(label,accent,hidden){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=112;
 const c=canvas.getContext('2d');c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='#07101be8';c.fillRect(44,18,424,76);
 c.strokeStyle=accent;c.lineWidth=2;c.strokeRect(44,18,424,76);
 if(!hidden){
  c.fillStyle='#f1e6cb';c.font='36px system-ui, sans-serif';c.fillText(label,256,57,406);
 }
 const tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,toneMapped:false}));
 s.scale.set(1.76,.38,1);return s;
}
function markerColor(i){
 if(i===4)return state.hidden.includes(current)?'#8eabc3':'#cba675';
 if(i===5)return state.solved[current]===4?'#ead6a2':'#788398';
 return i<state.solved[current]?'#80b2aa':i===state.solved[current]?'#f1ce88':'#7e8a9e';
}
function removeMarkers(){
 if(!lightMarkers)return;
 view.group.remove(lightMarkers);lightMarkers.traverse(x=>{
  if(x.material){x.material.map?.dispose();x.material.dispose()}
  x.geometry?.dispose();
 });markers=[];lightMarkers=null;
}
function paintMarkers(){
 removeMarkers();
 lightMarkers=new THREE.Group();lightMarkers.name='v11-interactions';view.group.add(lightMarkers);
 const c=source.chapters[current];
 markers=positions.map(([x,y,z],i)=>{
   const p=new THREE.Group();p.position.set(x,y,z);lightMarkers.add(p);
   const color=markerColor(i),hidden=i===4,solved=state.solved[current];
   const ring=new THREE.Mesh(new THREE.TorusGeometry(hidden?.104:.155,.012,8,36),new THREE.MeshBasicMaterial({color,transparent:true,opacity:hidden?.54:.92,toneMapped:false,depthTest:false}));
   const core=new THREE.Mesh(new THREE.OctahedronGeometry(hidden?.04:.067),new THREE.MeshBasicMaterial({color,transparent:true,opacity:hidden?.70:1,toneMapped:false,depthTest:false}));
   p.add(ring,core);const label=i<4?c.puzzles[i].prop:(i===5?(current===7?'星 门':'下 一 处'):'');
   if(label){const s=billboard(label,color,false);s.position.y=.32;s.material.opacity=i===solved||i===5?.92:.69;p.add(s)}
   return {p,ring,core,pos:p.position,i};
 });
}
async function go(ch,intro){
 if(!source)return;
 const ticket=++chapterTicket;pending=true;
 if(!$('dialog').hidden)closePanel();if(cinema){cinema=null;stopVoice();$('cinema').hidden=true}
 setMode('transition');$('loading-room').hidden=false; $('loading-room').textContent='正在打开「'+source.chapters[ch].room+'」……';
 try{
  const result=artChapter===ch?{current:true,failed:0}:await view.load(ch);
  if(ticket!==chapterTicket)return;
  if(!result?.current||result.failed>0)throw Error('部分场景资源未加载');
  artChapter=ch;current=ch;state.chapter=ch;save();
  cam.position.set(0,1.62,5.18);yaw=0;pitch=-.01;target=null;lastTarget=null;
  updateHUD();music(ch);preloadVoice(ch);
  const c=source.chapters[ch];$('chapter-kicker').textContent='CHAPTER '+String(ch+1).padStart(2,'0')+'  /  '+c.room;
  $('chapter-display').textContent=c.title;$('chapter-tagline').textContent=c.tagline;
  $('loading-room').hidden=true;$('chapter-card').classList.add('show');
  await delay(QA?130:(noMotion?450:1450));
  if(ticket!==chapterTicket)return;
  $('chapter-card').classList.remove('show');pending=false;setMode('');
  if(state.ending){endScreen(source.endings.find(e=>e.id===state.ending));return}
  if(intro&&!state.seen.includes(ch))play([...branchLines(ch),...c.intro],()=>recordIntros(ch));
 }catch(error){
  if(ticket!==chapterTicket)return;
  pending=false;console.error('BOBO chapter failed',ch,error);$('loading-room').hidden=true;
  panel('这一处暂时打不开','资源载入中断',d=>{
    d.append(mk('p','请重试。已保存的进度不会丢失。'));
    d.append(button('重新载入',()=>go(ch,intro),'major'),button('返回主菜单',()=>{closePanel();playing=false;setMode('menu');$('menu').hidden=false}));
  },{closable:false});
 }
}
async function start(force=false){
 if(!source||pending)return;
 if(!$('dialog').hidden)closePanel();playing=true;$('menu').hidden=true;unlock();music(state.chapter);
 await go(state.chapter,true);
}
const movementBounds=()=>view.bounds||{minX:-5.62,maxX:5.62,minZ:-5.56,maxZ:5.73};
function allowed(x,z){
 const b=movementBounds();
 if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)return false;
 const centers=positions.slice(0,4);
 if(centers.some(a=>Math.hypot(a[0]-x,a[2]-z)<.61))return false;
 if(current===4&&Math.abs(x)<.53&&z<-3.3&&z>-4.65)return false;
 return true;
}
function step(dt){
 const b=movementBounds();
 let dx=(down.has('d')||down.has('arrowright')?1:0)-(down.has('a')||down.has('arrowleft')?1:0)+jx;
 let dz=(down.has('s')||down.has('arrowdown')?1:0)-(down.has('w')||down.has('arrowup')?1:0)+jy;
 const norm=Math.max(1,Math.hypot(dx,dz));dx/=norm;dz/=norm;
 if(!dx&&!dz)return;
 const x=(dx*Math.cos(yaw)+dz*Math.sin(yaw))*dt*2.55,z=(-dx*Math.sin(yaw)+dz*Math.cos(yaw))*dt*2.55;
 const nx=clamp(cam.position.x+x,b.minX,b.maxX),nz=clamp(cam.position.z+z,b.minZ,b.maxZ);
 if(allowed(nx,cam.position.z))cam.position.x=nx;
 if(allowed(cam.position.x,nz))cam.position.z=nz;
}
const dir=new THREE.Vector3(),vec=new THREE.Vector3();
function targetUpdate(){
 target=null;let quality=0;
 if(!playing||mode||pending||!markers.length){if(lastTarget!==null){$('target').textContent='';$('use').disabled=true;lastTarget=null}return}
 cam.getWorldDirection(dir);
 for(const a of markers){
  vec.copy(a.pos).sub(cam.position);
  const distance=vec.length(),cos=dir.dot(vec.normalize());
  const threshold=(a.i===4?.982:(touch?.955:.966));
  if(distance>3.22||cos<threshold)continue;
  const q=cos-.039*distance;
  if(quality<q){quality=q;target=a.i}
 }
 if(target!==lastTarget){
  $('target').textContent=target==null?'':(touch?'调查　':'E · ')+statusLabel(target);
  $('use').disabled=target==null;lastTarget=target;
 }
}
function resize(){
 if(!renderer)return;
 cam.aspect=innerWidth/innerHeight;cam.fov=touch&&innerHeight>innerWidth?66:63;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
}
function cycle(now){
 requestAnimationFrame(cycle);
 if(QA&&frameTime&&now-frameTime<95)return;
 if(mode==='panel'&&frameTime&&now-frameTime<100)return;
 const dt=Math.min(.05,frameTime?Math.max(0,(now-frameTime)/1000):0);frameTime=now;
 if(!renderer||document.hidden)return;
 if(playing&&!mode&&!pending)step(dt);
 let rYaw=yaw,rPitch=pitch;
 if(cinema&&!noMotion){const elapsed=Math.min(2.5,(now-cinema.started)/1900);rYaw+=Math.sin(elapsed*.85)*.095;rPitch+=elapsed*.018}
 cam.rotation.set(rPitch,rYaw,0,'YXZ');cam.updateMatrixWorld();
 targetUpdate();const t=now/1000;
 view.animate(t,dt);
 if(markers.length){
   for(const a of markers){
    a.ring.quaternion.copy(cam.quaternion);
    if(!noMotion){a.core.rotation.set(t*.61,t*.77,0);const gain=.93+Math.sin(t*2+a.i)*.10;a.ring.scale.setScalar(gain)}
   }
 }
 renderer.render(view.group,cam);
 if(touch&&!QA&&playing&&!mode&&dt>0){
  frames++;rateTimer+=dt;
  if(rateTimer>=4.0){
   if(frames/rateTimer<29&&density>.78){density=Math.max(.78,density-.11);renderer.setPixelRatio(density);resize()}
   rateTimer=0;frames=0;
  }
 }
}
function handleControls(){
 const canvas=renderer.domElement,stick=$('stick'),knob=stick.firstElementChild;
 function joyMove(e){
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,len=Math.max(36,Math.hypot(x,y));
  jx=x/len;jy=y/len;knob.style.transform='translate('+jx*35+'px,'+jy*35+'px)';
 }
 stick.onpointerdown=e=>{if(joy!==null||mode)return;joy=e.pointerId;stick.setPointerCapture(joy);joyMove(e)};
 stick.onpointermove=e=>{if(e.pointerId===joy)joyMove(e)};
 for(const event of ['pointercancel','pointerup','lostpointercapture'])stick.addEventListener(event,e=>{if(e.pointerId===joy){joy=null;jx=jy=0;knob.style.transform=''}});
 canvas.onpointerdown=e=>{if(!playing||mode||drag||pending)return;unlock();drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  if(!drag||mode||e.pointerId!==drag.id)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(x)+Math.abs(y);
  yaw-=x*.0047;pitch=clamp(pitch-y*.0047,-1.16,1.16);
 };
 for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,ev=>{
  if(!drag||ev.pointerId!==drag.id)return;const click=e==='pointerup'&&drag.d<8&&!touch;drag=null;
  if(click&&target!=null)inspect(target);
 });
 window.addEventListener('keydown',e=>{
  if(!playing||e.target?.matches?.('input,textarea,select'))return;
  const k=e.key.toLowerCase();
  if(k==='escape'&&mode==='panel'&&!$('close').hidden){closePanel();return}
  if(mode||pending)return;
  if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(k)){e.preventDefault();down.add(k);}
  if(!e.repeat&&k==='e'&&target!=null)inspect(target);
  if(!e.repeat&&k==='j')journal();
 });
 window.addEventListener('keyup',e=>down.delete(e.key.toLowerCase()));
 window.addEventListener('blur',clearMotion);window.addEventListener('resize',resize);
 $('use').onclick=()=>{if(target!=null)inspect(target);};
}
async function boot(){
 setStartLabel();setSound();$('cross').hidden=true;
 try{
  const p=fetch('assets/v11/story.json').then(r=>{if(!r.ok)throw Error('Plot unavailable');return r.json()});
  renderer=new THREE.WebGLRenderer({antialias:!touch,powerPreference:'high-performance'});
  renderer.setPixelRatio(density);renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.91;
  renderer.shadowMap.enabled=false;
  $('stage').append(renderer.domElement);renderer.domElement.setAttribute('aria-label','可拖动视角的 3D 场景');
  cam=new THREE.PerspectiveCamera(63,innerWidth/innerHeight,.05,90);cam.position.set(0,1.62,5.18);resize();
  view=window.BOBOScenes(renderer);
  handleControls();requestAnimationFrame(cycle);
  const result=await Promise.all([p,view.load(0)]);source=result[0];
  if(source.chapters?.length!==8||source.endings?.length!==4)throw Error('Incomplete game data');
  if(result[1].failed>0)throw Error('Entrance assets failed');
  artChapter=0;
  $('start').disabled=false;$('load').textContent='支持触屏与键盘 · 自动保存进度';loadVoiceMap();
 }catch(error){
  console.error('BOBO startup',error);
  $('load').textContent='未能载入。请刷新页面，或确认浏览器允许 WebGL。';
 }
}
$('start').onclick=()=>start();$('new').onclick=()=>newRun();$('journal').onclick=journal;$('pause').onclick=checkpoints;
$('close').onclick=closePanel;$('next-line').onclick=advanceLine;$('skip-lines').onclick=finishCinema;
$('auto').onclick=()=>{profile.auto=!profile.auto;setSound();save();if(cinema){if(profile.auto)showLine();else clearTimeout(voiceTimer)}};
$('sound').onclick=()=>{
 profile.sound=!profile.sound;setSound();save();
 if(!profile.sound){score.pause();stopVoice();if(cinema)setNext(defaultDuration(cinema.lines[cinema.index][1]),advanceLine)}
 else{unlock();if(playing)music(current);if(cinema)showLine()}
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){score.pause();stopVoice();clearMotion()}
 else if(playing&&profile.sound){unlock();music(current);if(cinema)showLine()}
});
$('stage').addEventListener('webglcontextlost',e=>{e.preventDefault();save();nudge('WebGL 已中断。刷新后可以从存档继续。')},true);
if(QA)window.BOBO_QA={
 approach(i){
  if(!positions[i]||!cam||pending)return false;const [x,y,z]=positions[i];cam.position.set(x,1.62,z+(i===4?-.95:1.16));
  vec.set(x,y,z).sub(cam.position).normalize();yaw=Math.atan2(-vec.x,-vec.z);pitch=Math.asin(vec.y);
  return true;
 },
 status:()=>({...JSON.parse(JSON.stringify(state)),current,pending,mode,target,playing,voiceLines:Object.keys(voiceMap).length, pos:cam?.position.toArray(),yaw}),
 get boot(){return !!(source&&renderer&&!$('start').disabled)}
};
boot();
})();
