"use strict";
const $ = s => document.querySelector(s);
const svg = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const icons=['cap','fire','moon'], names=['蘑菇','火焰','月亮'], spots=[...document.querySelectorAll('.spot')];
const dialog=$('dialog'),board=$('#board'),feedback=$('#feedback'),actions=$('#actions');
let done=[false,false,false], sound=true, won=false, current=-1, generation=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function read(){
 try{
  const data=JSON.parse(localStorage.getItem('boboForest1'));
  if(Array.isArray(data?.done)&&data.done.length===3)done=data.done.map(Boolean);
  sound=data?.sound!==false;
 }catch{}
}
function save(){try{localStorage.setItem('boboForest1',JSON.stringify({done,sound}))}catch{}}
read();

// Soft bell partials and a sparse, slowly changing forest theme.
let context,master,step=0;
function wake(){
 if(!sound||!window.AudioContext)return;
 if(!context){
  context=new AudioContext();
  master=context.createGain();master.connect(context.destination);
  setInterval(theme,1550);
 }
 if(context.state==='suspended')context.resume();
 master.gain.value=.55;
}
function note(pitch,delay=0,volume=.15,length=1.4){
 if(!context||!sound||document.hidden)return;
 const t=context.currentTime+delay;
 for(const [ratio,amp] of [[1,1],[2.005,.19],[3,.046]]){
  const osc=context.createOscillator(),env=context.createGain();
  osc.frequency.value=440*2**((pitch-69)/12)*ratio;
  env.gain.setValueAtTime(0,t);
  env.gain.linearRampToValueAtTime(volume*amp,t+.025);
  env.gain.exponentialRampToValueAtTime(.00001,t+length/Math.sqrt(ratio));
  osc.connect(env);env.connect(master);osc.start(t);osc.stop(t+length+.05);
 }
}
function theme(){
 if(dialog.open||document.hidden||!sound)return;
 const bass=[50,45,47,43,50,45,43,45][Math.floor(step/2)%8];
 if(step%2===0){note(bass,0,.053,5);note(bass+7,.4,.027,4)}
 const tune=[78,81,76,74,71,0,74,76,78,86,81,0,79,78,76,0][step++%16];
 if(tune)note(tune,0,.043,3);
}
function chord(){[74,78,81,86].forEach((n,i)=>note(n,i*.105,.13,2))}
document.addEventListener('click',e=>{if(!e.target.closest('#audio'))wake()},true);
function soundIcon(){
 $('#audio').innerHTML=svg(sound?'sound':'mute');
 $('#audio').title=sound?'关闭声音':'开启声音';
 $('#audio').setAttribute('aria-label',$('#audio').title);
}
soundIcon();
$('#audio').onclick=()=>{
 sound=!sound;save();soundIcon();
 if(sound){wake();note(81)}else if(master)master.gain.value=0;
};
$('#restart').innerHTML=svg('reset');
$('#hint').innerHTML=svg('bulb')+'提示';
$('#dismiss').innerHTML=svg('close');

// Fireflies drift independently of the short-lived bursts.
const canvas=$('canvas'),ctx=canvas.getContext('2d');
let w,h,particles=[],lastFrame=0;
function resize(){
 w=innerWidth;h=innerHeight;
 let d=Math.min(devicePixelRatio,2);
 canvas.width=w*d;canvas.height=h*d;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.scale(d,d);
}
resize();addEventListener('resize',resize);
const flies=Array.from({length:87},()=>[Math.random(),.12+Math.random()*.78,Math.random()*6.28,Math.random()*1.8+.5]);
function glow(x,y,r,a){
 if(a<=0)return;
 ctx.globalAlpha=a;
 const g=ctx.createRadialGradient(x,y,0,x,y,r*6);
 g.addColorStop(0,'#ffffe4');g.addColorStop(.12,'#fff790');g.addColorStop(.24,'#ffc13180');g.addColorStop(1,'#ff980000');
 ctx.fillStyle=g;ctx.fillRect(x-r*6,y-r*6,r*12,r*12);
}
function burst(x,y,count=45){
 for(let i=0;i<count;i++){
  const angle=Math.random()*Math.PI*2,speed=Math.min(h,w)*(.08+Math.random()*.4);
  particles.push({x,y,vx:speed*Math.sin(angle),vy:speed*Math.cos(angle)-90,t:performance.now(),life:1+Math.random()*1.8});
 }
}
function frame(now){
 if(now-lastFrame<30 || (dialog.open && !particles.length)){requestAnimationFrame(frame);return}
 lastFrame=now;
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 const t=reduced?0:now*.001;
 for(const [x,y,p,r] of flies){
  glow(x*w+Math.sin(t*.32*r+p)*26,y*h+Math.cos(t*.5+p)*22,r,.45+.44*Math.sin(t*r+p));
 }
 particles=particles.filter(o=>{
  let a=(now-o.t)*.001,b=a/o.life;
  if(b>=1)return false;
  glow(o.x+o.vx*a,o.y+o.vy*a+115*a*a,3.4-b*2,1-b);
  return true;
 });
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
let toastTimer;
function toast(msg,time=3100){
 clearTimeout(toastTimer);
 $('#toast').textContent=msg;$('#toast').classList.add('show');
 toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),time);
}
const all=()=>done.every(Boolean);
function update(){
 spots.forEach((el,i)=>{
  el.disabled=done[i];
  const token=$('#token'+i);
  token.classList.toggle('lit',done[i]);
  token.setAttribute('aria-label',names[i]+'印记'+(done[i]?'已获得':'未获得'));
 });
 $('main').classList.toggle('ready',all());
 $('main').classList.toggle('won',won);
 $('#mission').innerHTML=all()?'点击<strong>金锁</strong>，解救 Bobo':'集齐三枚<strong>魔法印记</strong>，解救 Bobo';
 save();
}
const inv=$('#inventory');
inv.innerHTML=svg('flourish');
spots.forEach((el,i)=>{
 el.innerHTML='<i>'+svg('star')+'</i>';
 el.onclick=()=>openPuzzle(i);
 const token=document.createElement('button');
 token.className='token';token.id='token'+i;
 token.style.setProperty('--light',['#ff6363','#ffb336','#3ce3ff'][i]);
 token.innerHTML=svg(icons[i]);
 token.onclick=()=>done[i]?toast('已收集 · '+names[i]+'印记'):openPuzzle(i);
 inv.append(token);
});
inv.insertAdjacentHTML('beforeend',svg('flourish'));
update();
$('#hint').onclick=()=>{
 const i=done.indexOf(false);
 toast(['点击左侧的红蘑菇，记住它们的旋律。','看看树枝上发光的提灯。','右侧的月碑上刻着弯月的方向。'][i]||'三枚印记都亮了，点击笼子上的金锁！');
 if(i>=0)spots[i].querySelector('i').animate([{scale:1},{scale:1.65},{scale:1}],{duration:700,iterations:3});
 note(81);
};
$('#lock').onclick=()=>{
 if(!all()){
  note(57);toast('金锁还缺 '+done.filter(n=>!n).length+' 枚印记，找找森林里的星光吧。');
  $('.metal').animate([0,-5,4,-3,2,0].map(x=>({transform:'translateX('+x+'px)'})),{duration:360});
  return;
 }
 if(won)return;
 won=true;update();$('#toast').classList.remove('show');chord();
 burst(w*.5,h*.6,95);
 setTimeout(()=>{if(won){burst(w*.5,h*.38,130);[81,86,90,93,98].forEach((n,i)=>note(n,.16*i,.14,3))}},580);
};
function reset(){
 done=[false,false,false];won=false;particles=[];update();closePanel();note(74);
}
$('#again').onclick=reset;
function action(html,fn,primary=false){
 const el=document.createElement('button');el.innerHTML=html;el.className='action'+(primary?' primary':'');el.onclick=fn;actions.append(el);return el;
}
function panel(icon,title,description){
 generation++;$('#toast').classList.remove('show');
 $('#badge').innerHTML=svg('flourish')+svg(icon)+svg('flourish');
 $('dialog h2').textContent=title;$('#description').textContent=description;
 actions.replaceChildren();feedback.textContent='';board.className='';board.replaceChildren();
 dialog.showModal();note(74,0,.08);
}
function closePanel(){
 current=-1;generation++;dialog.close();
}
$('#restart').onclick=()=>{
 panel('reset','重新开始？','已收集的魔法印记将会消失。');
 action('继续游戏',closePanel);action('重新开始',reset,true);
};
$('#dismiss').onclick=closePanel;
dialog.oncancel=e=>{e.preventDefault();closePanel()};
dialog.onclick=e=>{if(e.target===dialog)closePanel()};
function later(fn,ms){
 const g=generation;
 setTimeout(()=>{if(generation===g)fn()},ms);
}
function openPuzzle(i){
 if(done[i]||won)return;
 current=i;
 panel(icons[i],['蘑菇的回声','萤火提灯','月影石碑'][i],[
 '记住蘑菇发光的顺序，再依次点击。','点亮所有星火。每次点击都会切换\n这颗星和它上、下、左、右的星火。','让三轮弯月都与上方印记方向一致。\n每次点击也会带动右边的一轮。'
 ][i]);
 [echo,lights,moons][i]();
}
function solved(){
 const i=current;
 done[i]=true;save();generation++;chord();
 board.querySelectorAll('button').forEach(b=>b.disabled=true);
 actions.replaceChildren();feedback.textContent='✦　获得'+names[i]+'印记　✦';
 update();
 const token=$('#token'+i);
 token.animate([{scale:1.5,filter:'brightness(2)'},{scale:1}],{delay:780,duration:650});
 later(()=>{
  closePanel();
  const r=token.getBoundingClientRect();burst(r.x+r.width/2,r.y+r.height/2,28);
  toast(all()?'金锁苏醒了，快救出 Bobo！':'获得'+names[i]+'印记　·　'+done.filter(Boolean).length+' / 3',2300);
 },820);
}
function cell(label,graphic,click){
 const b=document.createElement('button');b.setAttribute('aria-label',label);b.innerHTML=graphic;b.onclick=click;board.append(b);return b;
}
function echo(){
 board.className='song';
 const seq=[1,0,2,1,2],labels=['左','中','右'];
 let pos=0,playing=false;
 const mushrooms=labels.map((name,i)=>{
  const hue=[12,340,26][i];
  const art='<svg viewBox="0 0 100 100"><defs><radialGradient id="hat'+i+'" cx=".4" cy=".18" r=".82"><stop stop-color="hsl('+hue+',95%,76%)"/><stop offset=".7" stop-color="hsl('+hue+',80%,48%)"/><stop offset="1" stop-color="#8b302c"/></radialGradient></defs><g stroke="#ffdc9e"><ellipse cx="50" cy="56" rx="40" ry="11" fill="#ed9941"/><path d="M42 57Q45 68 37 81C27 100 76 100 63 81Q56 70 58 57Z" fill="#ffe9b5"/><path fill="url(#hat'+i+')" d="M10 58C2 44 30 10 50 10S98 44 90 58Q50 46 10 58Z"/><g fill="#fff3cb" stroke="none"><circle cx="50" cy="35" r="6"/>'+(i>0?'<circle cx="30" cy="40" r="4"/>':'')+(i>1?'<circle cx="70" cy="40" r="4"/>':'')+'</g></g></svg>';
  return cell(name+'边的蘑菇',art,()=>press(i));
 });
 function flash(i){
  const b=mushrooms[i];
  b.classList.add('active');note([67,74,81][i]);
  later(()=>b.classList.remove('active'),380);
 }
 function press(i){
  if(playing)return;
  flash(i);
  if(i!==seq[pos]){
   pos=0;feedback.textContent='回声有点不同，从头再试一次吧。';note(48,.14,.1);return;
  }
  pos++;
  feedback.textContent='✦  '.repeat(pos)+'◇  '.repeat(5-pos);
  if(pos===5)solved();
 }
 function play(){
  generation++;pos=0;playing=true;replay.disabled=true;help.disabled=true;
  feedback.textContent='仔细看，它们开始唱歌了…';
  mushrooms.forEach(b=>{b.classList.remove('active');b.disabled=true});
  seq.forEach((i,k)=>later(()=>flash(i),550+k*670));
  later(()=>{
   feedback.textContent='轮到你了　·　0 / 5';playing=false;replay.disabled=false;help.disabled=false;
   mushrooms.forEach(b=>b.disabled=false);
  },3880);
 }
 const help=action(svg('bulb')+'提示',()=>feedback.textContent='下一朵在'+labels[seq[pos]]+'边。');
 const replay=action(svg('reset')+'重听',play,true);
 play();
}
function lights(){
 board.className='grid';
 let on=[],moves;
 const labels=['左上','上方','右上','左侧','中央','右侧','左下','下方','右下'];
 const tiles=labels.map((label,i)=>cell(label,svg('star'),()=>{
  flip(i);paint();note(on[i]?76+i:57+i);
  feedback.textContent='已点亮 '+on.filter(Boolean).length+' / 9';
  if(on.every(Boolean))solved();
 }));
 // Flips commute and are self-inverse. Track their parity for adaptive hints.
 function flip(i){
  if(moves.has(i))moves.delete(i);else moves.add(i);
  on.forEach((_,j)=>{
   if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)on[j]=!on[j];
  });
 }
 function paint(){
  tiles.forEach((b,j)=>{b.classList.toggle('active',on[j]);b.setAttribute('aria-pressed',on[j])});
 }
 function start(){
  moves=new Set();on=Array(9).fill(true);
  [0,4,5,7].forEach(flip);
  paint();feedback.textContent='已点亮 '+on.filter(Boolean).length+' / 9';
 }
 action(svg('bulb')+'提示',()=>feedback.textContent='试着点击'+labels[[...moves][0]]+'的星火。');
 action(svg('reset')+'复原',start,true);start();
}
function moons(){
 board.className='phase';
 let turns;
 const labels=['左边','中间','右边'];
 const rings=labels.map((label,i)=>cell(label+'的弯月',svg('moon'),()=>{
  turns[i]++;if(i<2)turns[i+1]++;
  paint();note(69+i*5);
  if(turns.every(v=>v%4===0))solved();
 }));
 function paint(){
  rings.forEach((b,i)=>{
   b.firstElementChild.style.transform='rotate('+turns[i]*90+'deg)';
   b.classList.toggle('active',turns[i]%4===0);
   b.setAttribute('aria-label',labels[i]+'的弯月，已顺时针转动'+turns[i]%4*90+'度');
  });
  feedback.textContent='已对齐 '+turns.filter(n=>n%4===0).length+' / 3';
 }
 function start(){turns=[2,1,1];paint()}
 action(svg('bulb')+'提示',()=>{
  const i=turns.findIndex(v=>v%4);
  feedback.textContent='从左向右解，点击'+labels[i]+'的弯月 '+(4-turns[i]%4)+' 次。';
 });
 action(svg('reset')+'复原',start,true);start();
}
