from pathlib import Path
import sys
sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright
out=Path.cwd().parents[1]/'Correction'/'Phase-1B'
if '--shaheed-minar' in sys.argv:
 out=out/'Shaheed-Minar'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",headless=True)
 p=b.new_page(viewport={'width':1940,'height':2840},offline=True)
 p.on('pageerror',lambda e:print(e))
 p.goto((out/'Compare.html').as_uri())
 p.locator('#zoom').click()
 p.evaluate("""()=>{window.removeEventListener('resize',draw);document.querySelector('#checks').hidden=false; for(let x of document.querySelectorAll('figure')) x.hidden=false}""")
 p.evaluate("document.fonts.ready")
 results=p.evaluate("""()=>{
 let t=[...document.querySelectorAll('.txt')],fail=[],ratios=[]
 const lum=x=>x.match(/[0-9.]+/g).slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0)
 for(let x of t){
 let y=x.parentElement
 while(getComputedStyle(y).backgroundColor==='rgba(0, 0, 0, 0)')y=y.parentElement
 const l1=lum(getComputedStyle(x).color),l2=lum(getComputedStyle(y).backgroundColor),ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)
 if(ratio<4.5)fail.push(x.textContent)
 ratios.push(ratio)
 }
 const ex=[...document.querySelectorAll('.page div,.page img,.page svg')].filter(x=>!x.parentElement.classList.contains('page')&&!x.closest('[data-layer="River landscape"]')&&x.tagName!='svg'&&(x.offsetLeft+x.offsetWidth>x.parentElement.offsetWidth+1||x.offsetTop+x.offsetHeight>x.parentElement.offsetHeight+1)).map(x=>x.innerText?.slice(0,24))
 const overflow=t.filter(x=>x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1).map(x=>[x.closest('figure').dataset.idx,x.textContent,x.clientWidth,x.scrollWidth])
 const collision=[]
 for(let x of t)for(let y of x.parentElement.children){
 if(x===y||/Spelling highlight|Illustration/.test(y.dataset.layer))continue
 let a=x.getBoundingClientRect(),b=y.getBoundingClientRect()
 if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)collision.push([x.textContent,y.dataset.layer||y.tagName])
 }
 return {texts:t.length,overflow,failed:fail,minContrast:Math.min(...ratios),bounds:ex,collision}
}""")

 print(results)

 qa=p.add_style_tag(content="figure .board {position:fixed!important;left:0!important;top:0!important;z-index:999!important;box-shadow:none!important;outline:none!important}")
 for i,n in enumerate(p.locator('.board').all()):
  p.evaluate("""v=>{for(let t of document.querySelectorAll('figure')) t.hidden=Number(t.dataset.idx)!==v}""",i)
  name=['Reference-Desktop','B2.1-Desktop','Reference-Mobile','B2.1-Mobile','check320','check360'][i]
  n.screenshot(path=out/(name+'.png'))
  bounds=n.bounding_box()
  print(name,bounds['width'],bounds['height'])
  if '--shaheed-minar' in sys.argv and i in [1,3]:
   art=n.locator('[data-layer^="Shaheed Minar"]')
   box=art.bounding_box()
   assert box['width']==(216 if i==3 else 352) and box['height']==(80 if i==3 else 124)
   assert abs(box['x']+box['width']/2-bounds['width']/2)<0.1
   assert bounds['height']-box['y']-box['height']==(208 if i==3 else 132)
   p.screenshot(path=out/(name+'-Footer.png'),clip={'x':0,'y':box['y']-24,'width':bounds['width'],'height':bounds['height']-box['y']+24})
 qa.evaluate("node=>node.remove()")
 p.evaluate("""()=>{window.addEventListener('resize',draw);document.querySelector('#checks').hidden=true}""")
 p.set_viewport_size({'width':1464,'height':970})
 p.locator('[data-device="both"]').click()
 p.locator('[data-v="new"]').click()
 p.locator('.sheet').screenshot(path=out/'B2.1-Pair.png')
 for dev in ['d','m']:
  p.locator('[data-device="'+dev+'"]').click()
  assert p.locator('.board:visible').count()==2
  p.locator('.sheet').screenshot(path=out/('Compare-'+dev+'.png'))
 b.close()
 assert not any(results[k] for k in ('overflow','failed','bounds','collision'))
