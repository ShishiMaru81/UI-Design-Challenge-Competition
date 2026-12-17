from pathlib import Path
from playwright.sync_api import sync_playwright
import fitz, subprocess, json, sys
sys.stdout.reconfigure(encoding="utf8")
out=Path.cwd().parents[1]/"Phase-3B"
src=out/"Screens"
doc=fitz.open()
meta=json.loads((src/'interactions.json').read_text())['meta']
with sync_playwright() as runner:
 b=runner.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
 pg=b.new_page(offline=True,viewport={'width':1650,'height':2390})
 pg.goto((src/'Preview.html').as_uri())
 pg.add_style_tag(content="""*{-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body,main{background:white!important;display:block!important;padding:0!important;margin:0!important;width:100%!important}
 article{box-shadow:none!important;display:none;margin:0!important;break-inside:avoid} article.chosen{display:block}""")
 toc=[]
 for i,name in enumerate(['Desktophome','Mobilehome','Desktopedit','Mobileedit'],1):
  m=meta[name]
  w,h=m['width'],m['height']
  pg.evaluate("""id=>{document.querySelectorAll('article').forEach(n=>n.classList.toggle('chosen',n.id===id))}""",name)
  pg.evaluate('document.fonts.ready')
  if name.endswith('home'):
   titles=pg.locator('#'+name+' [data-layer^="FAQ / "] .txt').all_inner_texts()
   assert len(titles)==4 and all(t.endswith('করবো?') if j else t.endswith('পাবো?') for j,t in enumerate(titles)), titles
  pg.add_style_tag(content='@page{size:%dpx %dpx;margin:0}'%(w,h))
  data=pg.pdf(width=f'{w}px',height=f'{h}px',print_background=True,prefer_css_page_size=True,display_header_footer=False,tagged=True)
  part=fitz.open(stream=data,filetype='pdf')
  assert len(part)==1
  assert abs(part[0].rect.width-.75*w)<1 and abs(part[0].rect.height-.75*h)<1
  doc.insert_pdf(part)
  toc.append([1,m['title'],i])
 b.close()
doc.set_toc(toc)
doc.set_metadata({'title':'BDRIS | Birth and Death Registration Information System','subject':'UI Design Challenge | Homepage and birth registration correction, desktop and mobile'})
fn=out/'BDRIS - UI Design Challenge.pdf'
doc.save(fn,garbage=4,deflate=True)
doc.close()
proof=fitz.open(fn)
assert len(proof)==4
for i,page in enumerate(proof):
 assert len(page.get_text())>360
 print(i+1,page.rect,len(page.get_text()),'characters',len(page.get_fonts()),'embedded font entries')
assert all('BDRIS' in p.get_text() for p in proof)
print(fn,fn.stat().st_size)
subprocess.run(['pdftoppm','-png','-r','55',str(fn),str(src/'proof')],check=True)
subprocess.run(['pdftoppm','-png','-r','115','-f','2','-l','2','-x','0','-y','1660','-W','466','-H','420','-singlefile',str(fn),str(src/'FAQ')],check=True)

