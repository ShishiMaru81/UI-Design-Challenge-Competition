from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
sys.stdout.reconfigure(encoding='utf8')
folder=Path.cwd().parents[1]/'Phase-3A'/'Prototype'
data=json.loads((folder/'interactions.json').read_text('utf8'))
with sync_playwright() as playwright:
 b=playwright.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",headless=True)
 pg=b.new_page(viewport={'width':1560,'height':1000},offline=True)
 pg.goto((folder.parent/'Screens'/'Preview.html').as_uri())
 pg.evaluate('document.fonts.ready')
 for node in pg.locator('article').all():
  node.screenshot(path=folder.parent/'Screens'/(node.get_attribute('id')+'.png'),timeout=2200)
 pg.on('pageerror',lambda e:print('ERROR',e))
 pg.goto((folder/'Preview.html').as_uri())
 pg.evaluate("document.fonts.ready")
 pg.set_default_timeout(2400)
 errors=pg.evaluate("""()=>{let defects=[];for(let root of document.querySelectorAll("article")){
 let was=root.hidden;root.hidden=false;
 for(let x of root.querySelectorAll('.txt')){
 if(x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1)defects.push([root.id,x.textContent,x.clientWidth,x.scrollWidth])
 }
 root.hidden=was
 }
 return defects}""")
 print('Overflows',errors[:18],len(errors))
 for d in ['Desktop','Mobile']:
  pg.locator('#'+d).click()
  def validate(target):
   assert pg.locator('article:visible').last.get_attribute('id')==d+target,(d,target)
  def step(dest,expect=None):
   elem=pg.locator('article:visible:not([inert])').last.locator('[data-go="'+(d+dest if dest!='close' else dest)+'"]').first
   elem.scroll_into_view_if_needed()
   elem.click()
   validate(expect if expect else dest)
  validate('home')
  step('search');step('lookup');step('invalid');step('missing');step('close','invalid');step('found');step('before');step('edit')
  step('continueMenu');step('close','edit');step('remove');step('before');assert pg.locator('#'+d+'before [data-go='+d+'remove]').count()==0;step('edit');step('document');step('badfile');step('close','document')
  step('file');step('review');step('verify');step('ready');step('done');step('home')
  step('lookup');step('found');step('before');step('edit');step('change');step('close','edit')
  step('document');step('file');step('review');step('retained');step('file');step('preview');step('close','file');step('retained');step('abandon');step('home')
  print(d,'paths passed')
 for width,height in [(320,568),(320,640),(360,800),(390,844)]:
  pg.set_viewport_size(dict(width=width,height=height))
  pg.evaluate("navigate('Mobileedit','NAVIGATE')")
  bar=pg.locator('#Mobileedit [data-layer="Persistent action"]')
  pos=bar.bounding_box()
  shift=pg.locator('#Mobileedit [data-layer="Scroll / Content viewport"]').evaluate("e=>{e.scrollTop=470;return e.scrollTop}")
  assert shift>400 and pos==bar.bounding_box() and pos['y']+pos['height']<=height+1,(width,pos,shift)
  print(width,'dock test passed')
 pg.set_viewport_size(dict(width=1560,height=1000))
 for suffix in ['Mobilelookup','Mobilebefore','Mobilefile','Mobileverify','Mobiledone','Desktopfound','Desktopdocument','Desktopreview','Mobileedit']:
  pg.evaluate('target=>navigate(target,"NAVIGATE")',suffix)
  pg.locator('#'+suffix).screenshot(path=folder/(suffix+'.png'))
 b.close()
 assert not errors

