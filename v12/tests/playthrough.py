import os,sys,math,time,collections,json,itertools
from playwright.sync_api import sync_playwright,expect
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/v12/'
url=base.split('#')[0]+'#qa'
def disk(p,name):
 return p.screenshot(path='/tmp/bobo12/'+name+'.png',timeout=30000)
def skip(p):
 if p.locator('#skip-lines').is_visible():p.locator('#skip-lines').evaluate('e=>e.click()')
def click(p,s):
 p.locator(s).wait_for();p.locator(s).evaluate('e=>e.click()')
def status(p):return p.evaluate('BOBO12QA.status()')
def choose_positions(t,bounds,blocks,other):
 x,y,z=t['pt'];valid=[]
 def legal(px,pz):
  return bounds[0]+.21<px<bounds[1]-.21 and bounds[2]+.21<pz<bounds[3]-.21 and not any(abs(px-a)<c+.21 and abs(pz-b)<d+.21 for a,b,c,d in blocks)
 for r in [.82,1.05,1.38,1.70,2.00,2.30]:
  for i in range(16):
   a=i*math.pi/8;px=x+r*math.cos(a);pz=z+r*math.sin(a)
   if not legal(px,pz) or math.hypot(r,y-1.62)>=t['radius']+.12:continue
   dst=math.hypot(r,y-1.62);dir=((x-px)/dst,(y-1.62)/dst,(z-pz)/dst)
   score=1-.04*dst
   better=False
   for e in other:
    ex,ey,ez=e['pt'];dx,dy,dz=(ex-px,ey-1.62,ez-pz);d=math.sqrt(dx*dx+dy*dy+dz*dz)
    if d>0 and d<=e['radius']+.15:
     c=sum(a*b for a,b in zip(dir,(dx/d,dy/d,dz/d)))
     if c>.87 and c-.04*d>score:better=True;break
   if not better:valid.insert(0,(px,pz))
   else:valid.append((px,pz))
 return valid
def approach(p,ident):
 p.wait_for_function("(()=>{const s=BOBO12QA.status();return !s.spawning&&['play','cinema'].includes(s.mode)})()",timeout=60000);skip(p)
 d=p.evaluate("({o:BOBO12QA.objects(),b:BOBO12QA.bounds(),x:BOBO12QA.blocks()})");t=next(a for a in d['o'] if a['id']==ident)
 assert t['available'],(ident,t,status(p))
 candidates=choose_positions(t,d['b'],d['x'],[e for e in d['o'] if e['available'] and e['id']!=ident])
 assert candidates,(t,d['b'],d['x'])
 positioned=p.evaluate("([id,ps])=>{for(const [x,z] of ps){if(BOBO12QA.position(x,z,0)&&BOBO12QA.aim(id)){const before=BOBO12QA.status().active;window.dispatchEvent(new KeyboardEvent('keydown',{key:'e'}));return [before,BOBO12QA.status().mode,document.getElementById('object-title').textContent,document.getElementById('flip').hidden]}}return null}",[ident,candidates])
 assert positioned and positioned[0]==ident,(ident,t,d,status(p),positioned)
 if ident=='clue':assert positioned[1]=='inspect' and not positioned[3],(positioned,status(p))

def go(p,i):p.wait_for_function('(i)=>BOBO12QA.status().ch===i&&!BOBO12QA.status().spawning',arg=i,timeout=60000)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']+(['--proxy-server='+os.environ['HTTPS_PROXY']] if os.getenv('QUALITY_PROXY') else []))
 ctx=b.new_context(viewport={'width':720,'height':440},ignore_https_errors=bool(os.getenv('QUALITY_PROXY')))
 p=ctx.new_page();p.set_default_timeout(25000);errors=[];failed=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:failed.append((r.status,r.url)) if r.status>=400 and 'favicon' not in r.url else None)
 p.on('console', lambda m: print('CONSOLE', m.text[:280],flush=True) if m.type=='error' else None)
 p.goto(url,wait_until='domcontentloaded')
 p.wait_for_function('window.BOBO12QA?.ready',timeout=65000);p.locator('#start').click();go(p,0);skip(p)
 codes={1:[2,6,4],2:[3,1,8],3:[5,0,7],6:[4,2,9]}
 for i in range(8):
  go(p,i);skip(p);print('Ch',i+1,'start',status(p)['gpu'],flush=True)
  approach(p,'hide');assert status(p)['save']['rooms'][i]['open']
  approach(p,'clue');expect(p.locator('#inspection')).to_be_visible()
  click(p,'#flip');assert status(p)['save']['rooms'][i]['flipped']
  click(p,'#take')
  approach(p,'lock')
  if i in codes:
   expect(p.locator('#lockpanel')).to_be_visible()
   click(p,'#try-lock');expect(p.locator('#lock-note')).to_contain_text('卡住')
   p.evaluate("d=>{const b=document.querySelectorAll('[data-dial]');d.forEach((n,i)=>{for(let x=0;x<n;x++)b[i].click()})}",codes[i])
   click(p,'#try-lock')
  assert status(p)['save']['rooms'][i]['unlocked'],status(p)
  approach(p,'memory');skip(p)
  if p.locator('.choice').count() and p.locator('#overlay').is_visible():
   p.locator('.choice').first.evaluate('e=>e.click()');skip(p)
  assert status(p)['save']['rooms'][i]['remembered'],status(p)
  approach(p,'exit');skip(p)
  if i==2:
   go(p,3);p.reload(wait_until='domcontentloaded');p.wait_for_function('window.BOBO12QA?.ready',timeout=65000)
   assert all(r['remembered'] for r in status(p)['save']['rooms'][:3]);click(p,'#start');go(p,3);skip(p)
   print('Checkpoint Ch4 resumed with three earlier chapters intact',flush=True)
  print('Ch',i+1,'passed',flush=True)
  if os.getenv('FIRST_THREE') and i==2:break
 if not os.getenv('FIRST_THREE'):
  p.wait_for_function('BOBO12QA.status().mode==="ending"',timeout=65000)
  print('Ending:',status(p)['save']['ending'],flush=True)
 assert not errors,errors
 assert not failed,failed
 b.close()
