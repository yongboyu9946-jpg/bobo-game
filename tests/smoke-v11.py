import os,sys,json,glob,itertools,re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
base=sys.argv[1] if len(sys.argv)>1 else "http://localhost:8765/"
from urllib.parse import urlsplit, urlunsplit
root=Path(__file__).resolve().parents[1]
compiled=json.loads((root / 'assets/v11/story.json').read_text())
source=compiled['chapters']
u=urlsplit(base)
story_url=urlunsplit((u.scheme,u.netloc,u.path.rsplit('/',1)[0]+'/assets/v11/story.json' if u.path.endswith('.html') else u.path.rstrip('/')+'/assets/v11/story.json','',''))
assert len(source)==8
family={x:y for words,y in [('order tile mosaic tone pulse chord','item'),('pair wire logic flow','match'),('grid network shutters','cell'),('switch','switch'),('trace route echo constellation horizon','node'),('balance valves anchor','mass'),('scrub','scrub'),('dial gears calibrate reflect spectrum','dial')] for x in words.split()}
def plan(p):
 t=p['type']; c=p['config']; s=c['solution']; f=family[t]
 if f=='match': return ['%s-%s'%(x,k) for i,j in enumerate(s) for x,k in [('left',i),('right',j)]]
 if t=='grid':
  n=c['size']; mask=[sum(1<<j for j in range(n*n) if abs(i//n-j//n)+abs(i%n-j%n)<=1) for i in range(n*n)]
  target=sum(1<<i for i in s)
  for count in range(n*n+1):
   for indices in itertools.combinations(range(n*n),count):
    bits=0
    for i in indices:bits^=mask[i]
    if bits==target:return ['cell-'+str(i) for i in indices]
  raise AssertionError('Unreachable ligths-out board')
 if f=='dial':
  v=[0]*len(s); moves=[]
  sizes=[len(c['frames'][i] if isinstance(c['frames'][0],list) else c['frames']) for i in range(len(s))]
  for i,j in enumerate(s):
   assert 0<=j<sizes[i]
   if t in ('calibrate','spectrum'):moves.append(('range-'+str(i),j));continue
   d=(j-v[i])%sizes[i]; moves+=['next-'+str(i)]*d
   if t=='gears' and i+1<len(s):v[i+1]=(v[i+1]-d)%sizes[i+1]
  return moves
 if f=='scrub':return [('scrub',s)]
 labels={'item':'notes' if t in ('tone','pulse','chord') else 'items','cell':None,'switch':'items','node':'nodes','mass':'items'}[f]
 assert all(0<=i<(len(c[labels]) if labels else c['size']**2) for i in s)
 return [f+'-'+str(i) for i in s]
for c in source:
 assert all(c[x] for x in ('title','room','intro','choice','puzzles','hidden','outro')) and len(c['puzzles'])==4 and len(c['choice']['options'])>=2
 for p in c['puzzles']:
  assert all(p[x] for x in ('title','type','prompt','hint','memory','fact'))
  plan(p)
print('Content: 8 chapters, 32 valid puzzles',flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']+(['--proxy-server='+os.environ['HTTPS_PROXY']] if os.getenv('BOBO_TEST_PROXY') else []),headless=True)
 errors=[]; failures=[]
 def setup(ctx):
  p=ctx.new_page()
  p.on('console', lambda m: print('Browser',m.type,m.text[:280],flush=True) if m.type=='error' and 'favicon' not in m.text else None)
  p.on('pageerror', lambda e: errors.append(str(e)))
  p.on('response',lambda r: failures.append(f'{r.status} {r.url}') if r.status>=400 and '/favicon.ico' not in r.url else None)
  p.set_default_timeout(40_000)
  r=p.request.get(story_url);assert r.ok, f'Failed {story_url}: {r.status}'
  d=r.json();assert len(d['chapters'])==8 and len(d['endings'])==4
  assert [[(p['type'],p['config']['solution']) for p in c['puzzles']] for c in d['chapters']]==[[(p['type'],p['config']['solution']) for p in c['puzzles']] for c in source]
  boot(p);return p
 def boot(p):
  p.goto(base.split('#')[0]+'#qa',wait_until='domcontentloaded')
  p.wait_for_function('window.BOBO_QA?.boot',timeout=65000)
 def go(p,s):
  q=p.locator(s)
  q.wait_for()
  if p.evaluate('navigator.maxTouchPoints > 0'):q.tap(timeout=40000)
  else:q.evaluate('(el)=>el.click()')
 def step(p,s):go(p,'[data-step="'+s+'"]')
 def skip(p):
  b=p.locator('#skip-lines')
  if b.is_visible():b.evaluate('(el)=>el.click()')
 def wait_controls(p):
  p.locator('#cinema').wait_for(state='hidden')
 def check_status(p):return p.evaluate('BOBO_QA.status()')
 def approach(p,i):
  p.wait_for_function('BOBO_QA.status().current >= 0 && !BOBO_QA.status().pending',timeout=65000)
  for attempt in range(3):
   skip(p)
   p.wait_for_function('!BOBO_QA.status().mode')
   assert p.evaluate('(i)=>BOBO_QA.approach(i)',i)
   p.wait_for_function('(i)=>BOBO_QA.status().target===i',arg=i)
   if p.evaluate('navigator.maxTouchPoints > 0'):
    p.locator('#use').tap(timeout=40000)
   else:
    p.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'e'}))")
   if p.locator('#dialog-title').is_visible() or p.locator('#skip-lines').is_visible():break
   p.wait_for_timeout(150)
 def solve(p,puzzle,first):
  check=p.locator('[data-step=check]')
  check.wait_for()
  if first:
   check.evaluate('(el)=>el.click()');expect(p.get_by_role('status').filter(has_text='机关还没有响应')).to_be_visible()
   step(p,'hint');expect(p.get_by_role('status').filter(has_text=puzzle['hint'])).to_be_visible()
   step(p,'reset')
  p.evaluate("""moves=>{
    for(const move of moves){
      if(typeof move==='string'){
        const b=document.querySelector('[data-step="'+move+'"]');
        if(!b||b.disabled)throw Error('Unavailable move '+move);
        b.click();
      }else{
        const f=document.querySelector('[data-step="'+move[0]+'"]');
        f.value=String(move[1]);f.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }
  }""",plan(puzzle))
  check.evaluate('(el)=>el.click()')
  assert not p.get_by_role('status').filter(has_text='机关还没有响应').is_visible(), puzzle['title']
  for _ in range(3):
   skip(p)
   if not p.locator('#dialog-title').is_visible():break
   if p.locator('#close').is_visible():p.locator('#close').evaluate('(el)=>el.click()')
 def ending(p,e):
  b=p.locator('[data-ending="'+e['id']+'"]');expect(b).to_be_enabled()
  go(p,'[data-ending="'+e['id']+'"]')
  p.wait_for_timeout(150)
  skip(p)
  expect(p.get_by_text(e['title'],exact=True).first).to_be_visible()
 desktop=browser.new_context(viewport={'width':650,'height':440},ignore_https_errors=bool(os.getenv('BOBO_TEST_PROXY')))
 p=setup(desktop)
 go(p,'#start')
 skip(p)
 for i,chapter in enumerate(source):
  print('Entering chapter',i+1,flush=True)
  for k,puzzle in enumerate(chapter['puzzles']):
   approach(p,k);solve(p,puzzle,i==0 and k==0)
   assert check_status(p)['solved'][i]==k+1,(i,k,check_status(p))
  approach(p,4);skip(p)
  if p.locator('#close').is_visible():p.locator('#close').evaluate('(el)=>el.click()')
  approach(p,5)
  if i!=7:
   go(p,'[data-choice="'+str(0 if i!=2 else 1)+'"]')
   skip(p)
  print(f'Completed chapter {i+1}: {chapter["title"]}; {check_status(p)}',flush=True)
  if i==3 and not os.getenv('BOBO_FAST'):
   p.reload(wait_until='domcontentloaded');p.wait_for_function('window.BOBO_QA?.boot', timeout=45000)
   go(p,'#start');skip(p)
   p.wait_for_function('BOBO_QA.status().current===4 && !BOBO_QA.status().pending')
   resumed=check_status(p);assert resumed['solved'][:4]==[4]*4 and len(resumed['choices'])==4
   print('Resume after chapter 4:',resumed['solved'][:4],flush=True)
 endings=compiled['endings']
 for i,e in enumerate(endings):
  if i: p.get_by_role('button',name='回到最后的选择').evaluate('(el)=>el.click()')
  ending(p,e)
 assert '4 / 4' in p.locator('#dialog-kicker').inner_text()
 mobile=browser.new_context(**{**pw.devices['iPhone 13'],'device_scale_factor':1},ignore_https_errors=bool(os.getenv('BOBO_TEST_PROXY')))
 m=setup(mobile);go(m,'#start');skip(m)
 m.wait_for_function('!BOBO_QA.status().pending && BOBO_QA.status().current===0');skip(m)
 expect(m.locator('#stick')).to_be_visible()
 stick=m.locator('#stick').bounding_box()
 startpos=check_status(m)['pos']
 cdp=mobile.new_cdp_session(m)
 x=stick['x']+stick['width']/2;y=stick['y']+stick['height']/2
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
 cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+22,'y':y-18}]})
 m.wait_for_timeout(150)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 assert check_status(m)['pos']!=startpos, 'mobile joystick moved no distance'
 approach(m,0);solve(m,source[0]['puzzles'][0],False)
 print('Desktop mechanics, four endings, save/reload, and mobile tap/joystick input exercised.')
 assert not errors,errors
 assert not failures,failures
