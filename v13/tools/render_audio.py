import argparse, json, pathlib, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
R=32000
parser=argparse.ArgumentParser(description='Render original BOBO V13 scene audio; no external samples.')
parser.add_argument('output',type=pathlib.Path)
root=parser.parse_args().output
root.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(1301)
manifest=[]

def timeline(d): return np.arange(round(d*R))/R
def line(d): return np.zeros((round(R*d),2), np.float32)
def vel(sound): return np.clip(np.sqrt(np.mean(sound**2)), .00001, 100)
def linked(a,pan):
  p=(max(-1,min(1,pan))+1)*np.pi/4
  return np.column_stack((a*np.cos(p),a*np.sin(p)))
def add(mix,at,sound,gain=1.,pan=0.):
  left=round(at*R); arr=linked(sound,pan) if sound.ndim==1 else sound; arr=arr*gain
  mix[(left+np.arange(len(sound)))%len(mix)]+=arr
def band(t,lo,hi):
  return sosfilt(butter(2,[lo,hi],fs=R,btype='bandpass',output='sos'),rng.normal(0,1,len(t)))
def f(n): return 440*2**((n-69)/12)
def swell(t,att,rel,d):
  return np.minimum(1,t/att)*np.clip((d-t)/rel,0,1)
def voice(n,d,kind='piano',gain=1):
  t=timeline(d); cf=f(n)
  if kind=='string':
    vib = .0025*np.sin(2*np.pi*4.7*t+.35)+.0008*np.sin(2*np.pi*1.1*t)
    wave=sum((.9/h**1.3)*np.sin(2*np.pi*cf*t*h+cf*vib*h) for h in range(1,8))
    return wave*swell(t,min(.37,d/3),min(.72,d/3),d)*gain*.5
  if kind=='wood':
    wave=sum((.85/(h+1)**1.15)*np.sin(2*np.pi*cf*h*t) * np.exp(-t*(2.9+h*.54)) for h in range(1,8))
    return wave*np.minimum(t*250,1)*swell(t,.01,.23,d)*(.87+.12*np.cos(2*np.pi*cf*.003*t))*gain
  if kind=='box':
    wave=sum((.76/(h+1)**.89)*np.sin(2*np.pi*cf*h*t*ratio)*np.exp(-t*(2.8+h*1.76)) for h,ratio in [(1,1),(2,1.003),(3,1.126),(4,.987)])
    return wave*np.minimum(t*465,1)*swell(t,.007,.1,d)*gain
  wav=np.zeros(len(t))
  for h in range(1,9):
    amp=(1+.47*np.cos(h*.67))/h**1.47
    freq=(cf*h)*np.sqrt(1+.00071*h*h)
    wav+=amp*(.72*np.sin(2*np.pi*freq*t)+.14*np.sin(2*np.pi*freq*.998*t)+.14*np.sin(2*np.pi*freq*1.0021*t))*np.exp(-t*(.72+h*.38+cf/900))
  wav+=band(t,960,5900)*.13*np.exp(-t*32)
  if kind=='distant':
    wav=wav*.79+np.sin(2*np.pi*cf*.989*t)*np.exp(-t*2.8)*.21
  return wav*np.minimum(t*230,1)*swell(t,.012,.4,d)*gain*.65

def wet(mix,damp):
  base=mix.copy()
  for tau,k in [(0.073,.11),(.111,.125),(.161,.13),(.267,.087),(.389,.051),(.501,.038),(.652,.028)]:
    l=round(tau*R);mix[:,0]+=np.roll(base[:,1],l)*k*damp;mix[:,1]+=np.roll(base[:,0],l+431)*k*damp

names=['墙里的钟','还是老样子','没有听见你','海的另一岸']
descs=['稀疏断句钢琴，保留空拍与旧宅式回声','钢琴与木弦拨奏，稳定脉冲与第一次约会旋律','低频移位、微失谐和悬置断句','舒展钢琴叠立体声弦乐，前面残缺的主题在此完整落地']

def export(file, mix, kind, name, desc,loop=False,peak=.7):
  p=root/(file+'.mp3')
  mix=np.asarray(mix,dtype=np.float32)
  if mix.ndim==1:mix=mix[:,None]
  if not loop:
    n=min(round(.035*R),len(mix)//2)
    mix[:n]*=np.linspace(0,1,n)[:,None];mix[-n:]*=np.linspace(1,0,n)[:,None]
  m=np.max(np.abs(mix)); assert m>.0001
  mix*=peak/m
  command=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac',str(mix.shape[1]),'-i','pipe:0','-codec:a','libmp3lame','-b:a','96k' if mix.shape[1]==2 else '48k','-metadata','title='+name,'-metadata','artist=BOBO V13 Original Score',str(p)]
  subprocess.run(command,input=mix.astype('<f4').tobytes(),check=True)
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-i',str(p),'-f','null','-'],check=True)
  duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(p)],text=True))
  manifest.append({'id':file,'type':kind,'name':name,'path':'assets/audio/'+p.name,'durationSeconds':round(duration,3),'loop':loop,'source':'BOBO V13 原创程序化乐谱与音色/声效；未使用外部录音、素材库或可辨识改编','rights':'原创制作，授权在 BOBO 项目中使用、分发与编辑；第三方素材：无','status':'rendered-decoded','description':desc})

motif=[(.09,74,1.0),(1.,78,.75),(1.85,76,.62),(2.56,69,1.88),(4.7,71,.61),(5.37,73,.81),(6.24,66,1.8),(8.12,69,1.0),(9.9,74,1.2),(11.53,76,.8),(12.48,73,1.62),(14.54,69,.8),(15.32,66,1.88)]
chords=[[50,57,62,66],[47,54,62,69],[43,55,62,66],[45,52,61,64],[50,57,62,69],[47,54,62,66],[43,55,62,67],[45,57,64,67],[50,57,62,66],[47,54,61,66],[43,55,59,62],[45,52,61,64]]
for idx,bpm in enumerate([67,95,62,76]):
  beat=60/bpm; measures=[32,40,32,40][idx]
  m=line(beat*measures)
  for j in range(measures//4):
    ch=chords[j%len(chords)]
    if idx==2: ch=[ch[0]-2,ch[1]-2,ch[2]-1,ch[3]-1]
    p=j*4
    if idx==0:
      for k,a in enumerate([0,1.7,2.8]): add(m,beat*(p+a),voice(ch[min(k+1,3)]-(5 if j%3==2 and k==0 else 0),2.65),.062+k*.01,[-.4,.25,-.18][k])
    if idx==1:
      for k,a in enumerate([0,.63,1.28,1.94,2.69,3.37]): add(m,beat*(p+a),voice(ch[[0,2,1,3,1,2][k]],1.7,'wood'),.154 if k==0 else .106,[-.43,.38,-.24,.3,0,-.28][k])
      add(m,beat*(p+.09),voice(ch[0]-12,2.1),.08,0)
    if idx==2:
      for k,a in enumerate([0,1.22,3.11]): add(m,beat*(p+a),voice(ch[k]-(12 if k==0 else 0),3.2,'distant'),.147 if not k else .063,(-1)**k*.36)
      add(m,p*beat,voice(ch[0]-12,beat*4,'string'),.09,.17)
    if idx==3:
      for k,a in enumerate([0,1.54,2.15,3.11]): add(m,beat*(p+a),voice(ch[k],3.),.139 if not k else .096,[-.37,.21,-.23,.29][k])
      for k,n in enumerate(ch[1:]+[ch[1]+12]):add(m,beat*(p-.1+k*.19),voice(n,beat*(4.2+k*.035),'string'),.085 if j>=4 else .047,[-.76,-.45,.4,.68][k])
  for phrase in (0,16):
    for k,(tm,n,d) in enumerate(motif):
      if idx==0 and (k in [1,4,8,10,11] or (phrase and k==6)): continue
      if idx==2 and (k in [3,5,8,10] or (phrase and k==11)): continue
      if idx==2:n-=2 if k%4 else 14
      length=min(4.6,1.22+d*beat)
      add(m,beat*(phrase+tm)+(0.008*np.sin(k*3.2)),voice(n,length,'distant' if idx==2 else 'piano'),.25 if idx==3 else (.15 if idx==2 else .21),.16*np.sin(k*1.2))
      if idx==3 and phrase: add(m,beat*(phrase+tm+.05),voice(n-12,length*.95,'string'),.043,.46)
  wet(m,[1.1,.61,1.3,.98][idx]);export('theme-'+str(idx+1),m,'music',names[idx],descs[idx],True,.61)

m=line(10.2)
shuffle=[0,.27,.66,.9,1.16,1.67,2.13,2.32,2.88,3.18,3.7,4.27,4.63,5.52,5.78,6.04,6.53,7.02,7.45,7.81,8.11,8.44,8.70,9.04]
notes=[81,84,88,86,82,79,76,81,84,89,86,82,79,72,76,81,85,82,79,77,74,83,80,86]
for i,(ts,n) in enumerate(zip(shuffle,notes)):
  add(m,ts,voice(n,.84,'box'),.32,.25*np.sin(i*1.2))
  if i%3==0:
    add(m,ts,voice(n-24,.49,'wood'),.26,-.21)
    t=timeline(.15);add(m,ts,band(t,670,4500)*np.exp(-t*37),.13,.27)
wet(m,.79);export('music-box',m,'music','柜子里藏了一场迪斯科','不借用任何现有流行歌旋律；古典铃片突然进入原创切分舞曲，作《爱如火》授权前替代入口。',False,.66)

# Fourier-shaped periodic noise makes environmental loop edges phase-continuous before compression.
def pn(t,lo,hi):
  fr=np.fft.rfftfreq(len(t),d=1/R);s=(fr/lo)**2/(1+(fr/lo)**2)/(1+(fr/hi)**3)
  a=np.fft.rfft(rng.normal(0,1,len(t)))*s
  y=np.fft.irfft(a,len(t));return y/vel(y)
def cycles(t,f):
  count=max(1,round((len(t)/R)*f));return np.sin(2*np.pi*np.arange(len(t))*count/len(t))
for i in range(4):
 t=timeline([26,23,24,28][i]);m=line(len(t)/R)
 if i==0:
  add(m,0,pn(t,710,4400)*(1+.23*cycles(t,.18)),.16,-.25)
  add(m,0,pn(t,105,1050)*(1+.22*cycles(t,.21)),.095,.38)
  n=timeline(.156)
  for j in range(26):
    click=(band(n,195,2600)*.65+np.sin(2*np.pi*(430 if j%2 else 634)*n)*.35)*np.exp(-n*36)
    add(m,j+.14,click,.28 if j%2 else .20,.42)
  name='宅邸：窗雨与摆钟';desc='宽频窗雨与右侧高低交替摆钟。'
 if i==1:
  add(m,0,(pn(t,105,650)*.15+cycles(t,52)*.04)*(1+.21*cycles(t,.044)),1.,.53)
  add(m,0,pn(t,530,2400)*(.039+.015*cycles(t,.125)),1.,-.62)
  n=timeline(.52)
  for j in (1.91,4.4,4.8,9.53,13.32,17.45,23):
    a=(np.sin(2*np.pi*997*n)+np.sin(2*np.pi*1364*n)*.4)*np.exp(-n*11)
    add(m,j,a,.15,.3)
  name='奶茶店：门外的街与冷柜';desc='玻璃外柔和街道底噪、制冷机振动及间歇杯碰。无人声。'
 if i==2:
  add(m,0,pn(t,56,330)*(.08+.033*cycles(t,.54)),1.,.28)
  add(m,0,cycles(t,49)*.033+cycles(t,73)*.014,1.,-.11)
  m+=linked(pn(t,315,1300)*(.018+(.027*(.5+.5*cycles(t,.85))**2)), -.43)
  n=timeline(.42)
  for j in [2.41,7.2,11.97,13.25,17.15,21.1]:
    a=band(n,330,3050)*.38+np.sin(2*np.pi*440*n)*.62
    add(m,j,a*np.exp(-n*20),.21,-.47)
  name='健身房：空调与器械缓冲';desc='持续低频运转、跑步带磨擦和偶尔金属归位。无人声。'
 if i==3:
  a=(.5+.5*cycles(t,.214))**2; b=(.5+.5*cycles(t,.286))**3
  add(m,0,pn(t,83,1940)*(.04+.2*a),1.,-.53)
  add(m,0,pn(t,154,4050)*(.03+.15*b),1.,.51)
  add(m,0,cycles(t,39)*(.013+.03*a),1.,-.08)
  name='星空海面：涨落的浪';desc='两岸错拍的潮声与极浅低频涌动。'
 wet(m,.4);export('amb-'+str(i+1),m,'ambience',name,desc,True,.43)

for key,name,d,lo,hi,freq,steps in [
  ('open','木构件缓慢开启',.75,145,1900,89,[0,.18,.47]),('step','木板上短脚步',.27,105,1600,91,[0]),('cup','玻璃杯轻触',.58,820,2230,1272,[.02,.12]),
  ('seal','封口机闭合',.58,290,3900,413,[0,.32]),('ice','三枚冰落入杯',.91,760,4900,2110,[.02,.15,.25]),('weight','配重片滑落',.82,210,5030,531,[.02,.24,.39]),
  ('mirror','异常镜面的共振',1.36,340,2670,272,[0,.32,.70]),('tide','浪拍到脚前',1.84,70,2200,56,[0]),('reach','一小束星光回应',1.30,390,2310,406,[.02,.18,.37])]:
 t=timeline(d);m=line(d);sh=1.2 if key=='tide' else min(.28,d*.45)
 s=1 if key=='tide' else .55
 for j,at in enumerate(steps):
  z=timeline(min(d-at,max(.17,sh+.05)))
  if key=='tide':z=timeline(d-at)
  q=(band(z,lo,hi)*(.56 if key not in ('reach','mirror') else .15)+np.sin(2*np.pi*freq*z*(1 + .175*j)+z*z*(-19 if key not in ('mirror','reach') else 50))*.36+np.sin(2*np.pi*freq*2.461*z)*.13)
  contour=np.sin(np.pi*np.minimum(z/max(sh,.001),1))**1.35 if key=='tide' else np.exp(-z*(22 if key not in ('mirror','reach','cup') else 6+2*j))
  add(m,at,q*contour,s/(1+j*.25),.28*np.sin(j*1.9))
 if key in ('mirror','reach','cup','weight'):wet(m,.48)
 export('sfx-'+key,m,'sfx',name,'为场景交互独立合成。',False,.56)

(root/'audio-manifest.json').write_text(json.dumps({'schemaVersion':1,'integration':'可由章节播放器与空间声效系统引用；各条 integration 状态见实际游戏代码。','primaryTheme':'BOBO’s Theme / 记住我，不要替我决定。','licenseNotes':'未使用《爱如火》原录音、翻唱、取样或旋律；需另行取得授权方可替换音乐盒文件。','items':manifest},ensure_ascii=False,indent=2)+'\n')
print(len(manifest),'files',sum(x['durationSeconds'] for x in manifest),'seconds')
