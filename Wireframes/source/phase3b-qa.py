from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
sys.stdout.reconfigure(encoding="utf8")
out=Path.cwd().parents[1]/"Phase-3B"/'Prototype'
x=json.loads((out/'interactions.json').read_text())
meta=x['meta']
assert len(x['jumps'])==1826
for key,v in meta.items():
 if not v['sheet']:
  assert any(j['from']==key and j['to'].endswith('access'+key.split(v['flow'])[-1]) for j in x['jumps']),key
  alt=key[2:] if key.startswith("HC") else 'HC'+key
  a=v['flow']+'access'+key[len(v['flow']):]
  assert any(j['from']==a and j['to']==alt for j in x['jumps'])
print('All 52 content states have reversible display controls')
with sync_playwright() as r:
 b=r.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
 pg=b.new_page(viewport={'width':1536,'height':1000},offline=True)
 pg.set_default_timeout(4000)
 pg.goto((out/'Preview.html').as_uri())
 pg.evaluate("document.fonts.ready")
 result=pg.evaluate("""()=>{
 const col=s=>s.match(/[\\d.]+/g).map(Number),lum=v=>v.slice(0,3).map(z=>z/255).map(z=>z<.04045?z/12.92:((z+.055)/1.055)**2.4).reduce((a,y,j)=>a+y*[.2126,.7152,.0722][j],0)
 const ratios=[],fail=[],copy=[],taps=[],low=[],sizes=[]
 for(const root of document.querySelectorAll('article')){
 for (const el of root.querySelectorAll('.txt, .txt span')){
  if(/(পাব|করব)\\?/.test(el.textContent))copy.push(el.innerText)
  const color=col(getComputedStyle(el).color)
  let p=el.parentElement,bg
  while(p){bg=col(getComputedStyle(p).backgroundColor);if(bg.length===3||bg[3]>0)break;p=p.parentElement}
  if(!p)continue
  let a=lum(color),b=lum(bg),cr=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
  if(cr<4.5)fail.push([root.id,el.textContent,cr])
  ratios.push(cr)
  if(root.id.startsWith('HC'))low.push(cr)
 }
 for(const el of root.querySelectorAll('[data-go]')){
  let w=parseFloat(el.style.width),h=parseFloat(el.style.height)
  if(!el.getAttribute('aria-label')||w<48||h<48)taps.push([root.id,w,h])
  sizes.push(Math.min(w,h))
 }
 }
 return [Math.min(...ratios),Math.min(...low),ratios.length,fail.slice(0,3),copy.slice(0,3),taps.slice(0,3),Math.min(...sizes),sizes.length]
}""")
 print(result)
 assert not any(result[3:6])
 for d in ['Desktop','Mobile']:
  def activate(id):
   pg.locator('article:visible:not([inert]) [data-go="'+id+'"]').first.click()
   assert pg.locator('#'+id).is_visible(),id
  pg.evaluate("""d=>navigate(d+'file','NAVIGATE')""",d)
  trigger=pg.locator('#'+d+'file [data-go="'+d+'accessfile"]').first
  trigger.focus()
  pg.keyboard.press('Enter')
  assert pg.locator('#'+d+'accessfile').is_visible()
  pg.keyboard.press('Shift+Tab')
  assert pg.evaluate('document.activeElement.closest("article").id')==d+'accessfile'
  pg.keyboard.press('Escape')
  assert trigger.evaluate('e=>e===document.activeElement')
  activate(d+'accessfile');activate('HC'+d+'file')
  assert 'sample.jpg' in pg.locator('#HC'+d+'file').inner_text()
  activate('HC'+d+'review');activate('HC'+d+'retained');activate('HC'+d+'accessretained');activate('HC'+d+'readretained')
  pg.keyboard.press('Escape')
  activate('HC'+d+'accessretained');activate(d+'retained');activate(d+'file')
  assert 'sample.jpg' in pg.locator('#'+d+'file').inner_text()
  print(d, 'focus, high contrast, large instructions, attachment persistence passed')
 b.close()
