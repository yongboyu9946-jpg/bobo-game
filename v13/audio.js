/* BOBO V13 original sound runtime. No external network calls. */
(() => {
  const urlBase = new URL('assets/audio/', document.currentScript?.src || document.baseURI);
  const numbers = [1, 2, 3, 4];
  const idRX = /^[a-z0-9-]+$/;
  let ac, buses, playing = [], ambientIndex = 0, rev, revWet, revSend, sceneEpoch = 0;
  let intended = 0, ducked = false, voiceSource, voiceEpoch = 0, paused = false, lastListenerUpdate = 0;
  let board = Object.assign({ music:.52, ambience:.47, sfx:.58, voice:.82 }, readVolume());
  const cache = new Map();
  function readVolume(){ try { return JSON.parse(localStorage.getItem('bobo-v13-volume')) || {}; } catch { return {}; } }
  function makeBus(gain){ const g=ac.createGain(); g.gain.value=gain; g.connect(ac.destination); return g; }
  function makeContext(){
    if(ac) return;
    const Context=window.AudioContext || window.webkitAudioContext;
    if(!Context) return;
    try {
      ac = new Context();
      buses = Object.fromEntries(['music','ambience','sfx','voice'].map(k=>[k,makeBus(board[k])]));
      rev=ac.createConvolver(); revWet=ac.createGain(); revSend=ac.createGain(); revWet.gain.value=.24;
      revSend.connect(rev); rev.connect(revWet); revWet.connect(buses.sfx); updateRoom(1);
    } catch { ac=null; }
  }
  function resume() {
    makeContext(); paused=false;
    if (!ac) return Promise.resolve(false);
    return ac.resume().then(()=>{
      if(intended&&!playing.length) activate(intended);
      return true;
    }).catch(()=>false);
  }
  function pause(){
    paused=true;
    try { ac?.suspend().catch(()=>{}); } catch {}
  }
  function gainFor(key) {
    return board[key] * (ducked ? (key==='music' ? .42 : key==='ambience' ? .55 : 1) : 1);
  }
  function changes() {
    if(!ac||!buses)return;
    const n=ac.currentTime;
    for(const key of Object.keys(buses)){const p=buses[key].gain;p.cancelScheduledValues(n);p.setTargetAtTime(gainFor(key),n,key==='voice'?.045:.22);}
  }
  function duck(yes){ ducked=!!yes; changes(); }
  function volumes(v){
    if(v&&typeof v==='object'){for(const k of Object.keys(board))if(Number.isFinite(v[k]))board[k]=Math.min(1,Math.max(0,v[k]));
      try{localStorage.setItem('bobo-v13-volume',JSON.stringify(board))}catch{} changes();
    }
    return {...board};
  }
  function download(id) {
    if(!ac||!idRX.test(id))return Promise.reject(new Error('Missing audio context'));
    if(!cache.has(id)) {
      cache.set(id,fetch(new URL(id+'.mp3',urlBase)).then(r=>{
        if(!r.ok)throw new Error('Audio '+r.status+' '+id);
        return r.arrayBuffer();
      }).then(bytes=>new Promise((resolve,reject)=>{
        // Callback form is required on older WebKit builds.
        ac.decodeAudioData(bytes,resolve,reject);
      })).catch(error=>{cache.delete(id);throw error}));
      if(cache.size>=31){for(const name of cache.keys()) if(name!==id&&!name.startsWith('sfx-')){cache.delete(name);break;}}
    }
    return cache.get(id);
  }
  function activate(n){
    const version=++sceneEpoch;
    Promise.all([download('theme-'+n),download('amb-'+n)]).then(([music,amb])=>{
      if(version!==sceneEpoch||paused||ac.state!=='running'||(ambientIndex===n&&playing.length))return;
      const now=ac.currentTime;
      for(const {source,mix} of playing){
        mix.gain.setTargetAtTime(0,now,.25);
        try{source.stop(now+1.6)}catch{}
      }
      const phase=playing[0] ? (now-playing[0].start)%playing[0].source.buffer.duration : 0;
      playing=[[music,'music'],[amb,'ambience']].map(([buffer,kind],i)=>{
        const source=ac.createBufferSource();source.loop=true;source.buffer=buffer;
        const mix=ac.createGain();mix.gain.setValueAtTime(0,now);mix.gain.linearRampToValueAtTime(1,now+1.35);
        source.connect(mix);mix.connect(buses[kind]);
        const start=kind==='music' ? ((phase*.31)%buffer.duration) : 0;
        source.start(now,start);return {source,mix,start:now-start};
      });
      ambientIndex=n;updateRoom(n);
    }).catch(()=>{});
  }
  function chapter(n){
    if(!numbers.includes(+n))return;
    intended=+n;
    if(!paused&&ac?.state==='running')activate(+n);
  }
  function updateRoom(n){
    if(!ac||!rev)return;
    const len=Math.round(ac.sampleRate*[.82,.32,.69,1.35][(n||1)-1]), b=ac.createBuffer(2,len,ac.sampleRate);
    for(let k=0;k<2;k++){
      const s=b.getChannelData(k);
      // Deterministic room response; no sampled third-party impulse.
      let seed = 4171+n*771+k*109;
      for(let i=0;i<len;i++){
        seed=(seed*16807)%2147483647;
        const ix=i/len;
        s[i] = ix>.015 ? ((seed/2147483647)-.5)*Math.pow(1-ix,3)*.40 : 0;
      }
    }
    rev.buffer=b;
    revWet.gain.value=[.19,.085,.14,.17][(n||1)-1];
  }
  function coordinates(p){
    if(Array.isArray(p))return p;
    if(p?.isVector3)return [p.x,p.y,p.z];
    return null;
  }
  function outlet(p, ref){
    const xyz=coordinates(p);
    if(!xyz)return buses.sfx;
    const a=ac.createPanner();
    a.panningModel='equalpower';a.distanceModel='inverse';a.refDistance=Math.max(.4,Number(ref)||1.5);a.rolloffFactor=1.4;a.maxDistance=28;
    if(a.positionX){a.positionX.value=xyz[0];a.positionY.value=xyz[1];a.positionZ.value=xyz[2];}
    else a.setPosition(...xyz);
    a.connect(buses.sfx);a.connect(revSend);
    return a;
  }
  function sfx(id,{position,volume=1,rate=1,refDistance}={}){
    if(!ac||ac.state!=='running'||paused)return Promise.resolve(false);
    return download(id).then(buffer=>{
      if(paused)return false;
      const source=ac.createBufferSource();source.buffer=buffer;source.playbackRate.value=Math.max(.35,Math.min(2.6,rate));
      const f=ac.createGain();f.gain.value=Math.max(0,Math.min(1.5,volume));const dest=outlet(position,refDistance);source.connect(f);f.connect(dest);
      source.onended=()=>{source.disconnect();f.disconnect(); if(dest!==buses.sfx)dest.disconnect()};
      source.start();return true;
    }).catch(()=>false);
  }
  function stopVoice(){
    voiceEpoch++;
    if(voiceSource){try{voiceSource.stop()}catch{}voiceSource=null;}
    duck(false);
  }
  function voice(path,{from=0,to=0}={}){
    stopVoice();
    if(!ac||ac.state!=='running'||paused||!path) return Promise.resolve(false);
    const current=voiceEpoch;
    const key='voice '+path;
    if(!cache.has(key))cache.set(key,fetch(path).then(r=>{
      if(!r.ok)throw new Error('Voice '+r.status);
      return r.arrayBuffer();
    }).then(a=>new Promise((ok,bad)=>ac.decodeAudioData(a,ok,bad))).catch(err=>{cache.delete(key);throw err}));
    return cache.get(key).then(buffer=>{
      if(paused||current!==voiceEpoch)return false;
      const source=ac.createBufferSource();source.buffer=buffer;source.connect(buses.voice);
      from=Math.max(0,Math.min(from,buffer.duration));if(from>=buffer.duration)return false;
      voiceSource=source;duck(true);source.onended=()=>{if(voiceSource===source){voiceSource=null;duck(false)}};
      source.start(0,from,to>from?Math.min(to-from,buffer.duration-from):buffer.duration-from);return true;
    }).catch(()=>false);
  }
  function listener(camera){
    if(!camera||!ac||ac.state!=='running'||!camera.matrixWorld)return;
    const n=ac.currentTime;
    if(n-lastListenerUpdate<.022)return;
    lastListenerUpdate=n;
    const e=camera.matrixWorld.elements, a=ac.listener;
    if(a.positionX){
      a.positionX.setTargetAtTime(e[12],n,.038);a.positionY.setTargetAtTime(e[13],n,.038);a.positionZ.setTargetAtTime(e[14],n,.038);
      a.forwardX.setTargetAtTime(-e[8],n,.038);a.forwardY.setTargetAtTime(-e[9],n,.038);a.forwardZ.setTargetAtTime(-e[10],n,.038);
      a.upX.setTargetAtTime(e[4],n,.038);a.upY.setTargetAtTime(e[5],n,.038);a.upZ.setTargetAtTime(e[6],n,.038);
    }else { a.setPosition(e[12],e[13],e[14]);a.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6]); }
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  window.BOBO13Audio={unlock:resume,resume,pause,chapter,volumes,duck,sfx,voice,stopVoice,listener};
})();
