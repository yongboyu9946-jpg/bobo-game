from playwright.sync_api import sync_playwright
import os,sys
url=sys.argv[1]
with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=user-gesture-required'])
  page=browser.new_page()
  errors=[]; failed=[]; requests=set()
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('response',lambda r: failed.append(r.url) if r.status>=400 else requests.add(r.url.rsplit('/',1)[-1]))
  page.add_init_script("""window.aa={starts:[],panners:0,rooms:0};
    const go=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...a){aa.starts.push([this.buffer.duration,this.loop]);return go.apply(this,a)};
    const pp=AudioContext.prototype.createPanner;
    AudioContext.prototype.createPanner=function(...a){aa.panners++;return pp.apply(this,a)};
    const rr=AudioContext.prototype.createConvolver;
    AudioContext.prototype.createConvolver=function(...a){aa.rooms++;return rr.apply(this,a)};
  """)
  page.goto(url+'audio-manifest.json')
  page.add_script_tag(url=url+'audio.js')
  page.evaluate("""()=>{document.body.innerHTML='<button id="play">Test audio</button>';document.querySelector('#play').onclick=async()=>{window.unlocked=await BOBO13Audio.unlock();BOBO13Audio.chapter(1)}}""")
  page.locator('#play').click()
  page.wait_for_function('unlocked&&aa.starts.length===2',timeout=15000)
  for i in range(2,5):
    page.evaluate('(n)=>BOBO13Audio.chapter(n)',i)
    page.wait_for_function('(n)=>aa.starts.length===n*2',arg=i,timeout=15000)
  assert page.evaluate("()=>BOBO13Audio.sfx('music-box')")
  assert page.evaluate("()=>BOBO13Audio.sfx('sfx-ice',{position:[1.2,0,-3]})")
  controls=page.evaluate("()=>{BOBO13Audio.duck(true);BOBO13Audio.duck(false);return BOBO13Audio.volumes({music:.3,ambience:.2})}")
  assert controls['music']==.3 and controls['ambience']==.2
  assert page.evaluate('aa.panners')==1 and page.evaluate('aa.rooms')==1
  assert not errors and not failed,(errors,failed)
  print('Audio browser smoke OK:',page.evaluate('aa'),sorted(requests))
  browser.close()
