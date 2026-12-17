from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
sys.stdout.reconfigure(encoding='utf8')
folder=Path.cwd().parents[1]/'Phase-2'
data=json.loads((folder/'interactions.json').read_text('utf8'))
with sync_playwright() as playwright:
 b=playwright.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",headless=True)
 pg=b.new_page(viewport={'width':1560,'height':1000},offline=True)
 pg.on('pageerror',lambda e:print('ERROR',e))
 pg.goto((folder/'Try the prototype.html').as_uri())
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
  step('search');step('lookup');step('invalid');step('found');step('before');step('edit')
  step('remove');step('before');step('edit');step('document');step('badfile');step('close','document')
  step('file');step('review');step('verify');step('ready');step('done');step('home')
  step('lookup');step('found');step('before');step('edit');step('change');step('close','edit')
  step('document');step('file');step('review');step('edit');step('abandon');step('home')
  print(d,'paths passed')
 for suffix in ['Mobilelookup','Mobilebefore','Mobilefile','Mobileverify','Mobiledone','Desktopfound','Desktopdocument','Desktopreview','Mobileedit']:
  pg.evaluate('target=>navigate(target,"NAVIGATE")',suffix)
  pg.locator('#'+suffix).screenshot(path=folder/(suffix+'.png'))
 b.close()
 assert not errors

