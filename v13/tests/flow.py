#!/usr/bin/env python3
"""Real Chromium workflow; seeks legal camera poses with read-only fixture geometry.
Not a human blind playtest; explicitly retains WebGL rendering and real DOM/key events."""
import os,sys,math,json,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/v13/'
shots=os.getenv('BOBO_SHOTS')
def js(p,expr,arg=None):return p.evaluate(expr,arg)
def state(p):return js(p,'BOBO13QA.state()')
def click(p,s):p.locator(s).evaluate('e=>e.click()')
def skip(p):
 for _ in range(3):
  if p.locator('#skip').is_visible():click(p,'#skip')
  else:break
def go(p,i,skip_intro=True):
 p.wait_for_function('(i)=>{const s=BOBO13QA.state();return s.stage===i&&!s.busy&&["play","cinema","ending"].includes(s.mode)}',arg=i,timeout=65000)
 if skip_intro:skip(p)
def resume_gym(p):
 p.reload(wait_until='domcontentloaded');p.wait_for_function('window.BOBO13QA?.ready');p.locator('#start').click();go(p,2,skip_intro=False)
def assert_gym_gate(p,expected):
 assert bool(state(p)['p']['flags'].get('2:truth'))==expected
 assert coords(p,'exit')['o']['active']==expected
def coords(p,k):
 return js(p,'(k)=>({o:BOBO13QA.objects().find(e=>e.id===k),b:BOBO13QA.bounds(),x:BOBO13QA.blocks()})',k)
def spots(d):
 x,y,z=d['o']['center'];b=d['b'];a=d['x'];out=[]
 for r in [.66,.93,1.22,1.62,2,2.34,2.6]:
  for n in range(24):
   s=n*math.pi/12;u=x+r*math.cos(s);w=z+r*math.sin(s);m=math.hypot(r,y-1.62)
   if not b[0]+.2<u<b[1]-.2 or not b[2]+.2<w<b[3]-.2 or m>=d['o']['radius']-.03:continue
   if not any(abs(u-i)<hx+.2 and abs(w-j)<hz+.2 for i,j,hx,hz in a):out.append((u,w))
 return out
def action(p,k):
 skip(p);d=coords(p,k);assert d['o'] and d['o']['active'],(k,d,state(p))
 a=spots(d)
 got=js(p,"([k,ps])=>{for(const [x,z] of ps)if(BOBO13QA.position(x,z)&&BOBO13QA.aim(k)){window.dispatchEvent(new KeyboardEvent('keydown',{key:'e'}));return BOBO13QA.state().mode}return null}",[k,a])
 assert got,(k,state(p),d,a[:6]);return got
def take(p):
 expect(p.locator('#inspection')).to_be_visible(timeout=15000);click(p,'#flip');click(p,'#keep')
def snap(p,filename):
 if not shots:return
 Path(shots).mkdir(parents=True,exist_ok=True);p.wait_for_timeout(400);p.screenshot(path=str(Path(shots)/filename),timeout=65000)
with sync_playwright() as w:
 proxy=os.environ.get('HTTPS_PROXY');use_proxy=bool(os.getenv('BOBO_TEST_PROXY') and proxy)
 browser=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']+(['--proxy-server='+proxy] if use_proxy else []))
 context=browser.new_context(viewport={'width':850,'height':540},ignore_https_errors=use_proxy,reduced_motion='reduce')
 p=context.new_page();p.set_default_timeout(55000);err=[];bad=[];logs=[];loaded=set()
 p.on('pageerror',lambda e:err.append(str(e)))
 p.on('console',lambda m:logs.append(m.text) if m.type=='error' and 'favicon' not in m.text else None)
 p.on('response',lambda r:bad.append((r.status,r.url)) if r.status>=400 and '/favicon.ico' not in r.url else loaded.add(r.url.split('/')[-1].split('?')[0]) if r.status<400 else None)
 p.goto(BASE.split('#')[0]+'#qa',wait_until='domcontentloaded',timeout=65000);p.wait_for_function('window.BOBO13QA?.ready',timeout=65000);p.locator('#start').click(timeout=65000);go(p,0)
 snap(p,'01-mansion.jpg');action(p,'wish');action(p,'duck');action(p,'music');action(p,'hide');action(p,'clue');take(p);action(p,'frame');click(p,'#flip');click(p,'#close-object');skip(p)
 assert action(p,'lock')=='lock'
 click(p,'text=按下箱扣');assert '还没有对齐' in p.locator('#body').inner_text()
 js(p,"()=>{const a=document.querySelectorAll('[data-wheel]');[2,5,1].forEach((v,i)=>{while(v--)a[i].click()})}")
 click(p,'text=按下箱扣');skip(p);action(p,'memory');click(p,'#flip');click(p,'#close-object');skip(p);action(p,'exit');skip(p);go(p,1)
 print('Mansion: real mechanisms, an incorrect lock attempt, flip/read, easter egg and transition',flush=True)
 snap(p,'02-tea.jpg');action(p,'wish');action(p,'duck');action(p,'menu');p.locator('select').first.select_option('恋爱脑特调');click(p,'text=记在杯身上');skip(p)
 for k in ['prep','ice','seal','seat']:action(p,k)
 skip(p);assert state(p)['p']['flags']['1:forget']; action(p,'exit');skip(p);go(p,2)
 print('Tea: custom order, physical preparation, ice, sealing, date, and clock reveal',flush=True)
 p.reload(wait_until='domcontentloaded');p.wait_for_function('window.BOBO13QA?.ready');p.locator('#start').click();go(p,2)
 assert state(p)['p']['step']==4
 snap(p,'03-gym.jpg');action(p,'wish');action(p,'duck');action(p,'hide');skip(p);action(p,'clue');take(p);action(p,'lift');skip(p);action(p,'mirror');skip(p);action(p,'apartment')
 expect(p.locator('#voice-line')).to_contain_text('这是我们的玄关')
 assert_gym_gate(p,False)
 click(p,'#next')
 resume_gym(p);expect(p.locator('#voice-line')).to_contain_text('这是我们的玄关');assert_gym_gate(p,False)
 for _ in range(4):p.locator('#next').click()
 expect(p.locator('#voice-line')).to_contain_text('我不是在地球出生的');assert_gym_gate(p,False)
 p.locator('#next').click()
 resume_gym(p);expect(p.locator('#voice-line')).to_contain_text('我不是在地球出生的');assert_gym_gate(p,False)
 p.locator('#skip').click();assert_gym_gate(p,True)
 resume_gym(p);assert_gym_gate(p,True);assert state(p)['mode']=='play'
 action(p,'exit');skip(p);go(p,3)
 print('Gym: reload mid-apartment and mid-reveal, intentional skip, completed save, and gated exit',flush=True)
 snap(p,'04-ocean.jpg')
 d=coords(p,'approach');near=spots(d)
 assert js(p,'(a)=>a.some(([x,z])=>BOBO13QA.position(x,z))',near)
 p.wait_for_function('BOBO13QA.state().p.flags["3:approach"]',timeout=22000);skip(p);action(p,'wish');action(p,'duck');action(p,'planet');action(p,'reach');skip(p);action(p,'embrace');skip(p)
 for i,path in enumerate('AB'):
  expect(p.locator('[data-ending="'+str(i)+'"]')).to_be_visible(timeout=22000);click(p,'[data-ending="'+str(i)+'"]');skip(p);action(p,'exit'+path)
  p.wait_for_function('BOBO13QA.state().mode==="cinema"',timeout=30000);snap(p,'ending-'+path+'.jpg');skip(p);p.wait_for_function('BOBO13QA.state().mode==="ending"',timeout=30000)
  assert state(p)['p']['end']==i+1
  assert len([x for x in state(p)['p']['catalog'] if x.endswith(':wish')])==4
  if i==0:
   click(p,'text=回到最后的选择');p.wait_for_function('BOBO13QA.state().stage===3 && !BOBO13QA.state().busy',timeout=30000)
 print('Ocean: automatic proximity dialogue, gestures, both routes, distinct epilogues, four wishes and bonus',flush=True)
 assert not err,err
 assert not bad,bad
 assert not [s for s in logs if 'Failed to load resource' not in s],logs
 print('Rendered screenshots:',bool(shots),'assets loaded:',len(loaded),'actor:',state(p)['actor'],'voice index:',state(p)['voiceAssets'])
 browser.close()
