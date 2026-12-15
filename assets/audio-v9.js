/* The gesture that opens the game starts both audio tracks on mobile. */
const voiceTracks = {
 '第七夜。BOBO 留下的每一件东西，都在等待你。':'intro',
 '我从未忘记七月十九日。':'letter',
 '保险柜打开了。里面是一张不属于地球的星图。':'safe',
 '如果你听见了我的声音，就说明你找到了回家的路。':'astro',
 '我会回来。等我。':'true',
 '有些答案，仍在星空深处。':'false'
};
const score = new Audio('assets/audio/score.mp3');
const narration = new Audio();
const musicBox = new Audio('assets/audio/music-box.mp3');
for(const track of [score,narration,musicBox]) {
 track.preload='auto';track.playsInline=true;
 track.addEventListener('error',()=>{
  document.getElementById('snd').title='部分音频无法载入，剧情可通过字幕阅读';
 });
}
score.loop=true;
narration.volume=.94;
musicBox.volume=.75;
function audio(){
 if(muted||!active||document.hidden)return;
 if(score.paused)score.play().catch(()=>{
   document.getElementById('snd').title='请点击声音按钮以启用播放';
 });
}
function speak(text) {
 document.getElementById('sub').textContent=text;
 clearTimeout(window.st);
 window.st=setTimeout(()=>document.getElementById('sub').textContent='',8500);
 if(muted||!voiceTracks[text]||document.hidden)return;
 score.volume=.21;
 narration.pause();
 narration.src='assets/audio/'+voiceTracks[text]+'.mp3';
 narration.play().catch(()=>{score.volume=.46});
}
narration.addEventListener('ended',()=>{score.volume=.46});
narration.addEventListener('error',()=>{score.volume=.46});
score.volume=.46;
function playMusicBox() {
 if(muted||document.hidden)return;
 audio();
 musicBox.currentTime=0;
 musicBox.play().catch(()=>{});
}
function soundToggle() {
 muted=!muted;
 document.getElementById('snd').textContent='声音 '+(muted?'OFF':'ON');
 if(muted) {
  score.pause();narration.pause();musicBox.pause();
 } else {score.volume=.46;audio()}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){score.pause();narration.pause();musicBox.pause();score.volume=.46}
 else if(active&&!muted)audio();
});
document.addEventListener('pointerdown',()=>{if(active&&!muted&&score.paused)audio()},{capture:true});
