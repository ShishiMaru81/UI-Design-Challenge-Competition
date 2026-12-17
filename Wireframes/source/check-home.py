from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path.cwd().parents[1]/'Homepage'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",headless=True)
 p=b.new_page(viewport={'width':1940,'height':1080},offline=True)
 p.on('pageerror',lambda e:print(e))
 p.goto((out/'Compare.html').as_uri())
 p.locator('[data-tab="3"]').click()
 p.locator('[data-mode="actual"]').click()
 p.evaluate("document.fonts.ready")
 print(p.evaluate("""()=>{
 let t=[...document.querySelectorAll('.txt')],fail=[],ratios=[]
 const lum=x=>x.match(/[0-9.]+/g).slice(0,3).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0)
 for(let x of t){
 let y=x.parentElement
 while(getComputedStyle(y).backgroundColor==='rgba(0, 0, 0, 0)')y=y.parentElement
 const l1=lum(getComputedStyle(x).color),l2=lum(getComputedStyle(y).backgroundColor),ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)
 if(ratio<4.5)fail.push(x.textContent)
 ratios.push(ratio)
 }
 const ex=[...document.querySelectorAll('.page div,.page img,.page svg')].filter(x=>!x.parentElement.classList.contains('page')&&x.tagName!='svg'&&(x.offsetLeft+x.offsetWidth>x.parentElement.offsetWidth+1||x.offsetTop+x.offsetHeight>x.parentElement.offsetHeight+1)).map(x=>x.innerText?.slice(0,24))
 const overflow=t.filter(x=>x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1).map(x=>[x.textContent,x.clientWidth,x.scrollWidth])
 const collision=[]
 for(let x of t)for(let y of x.parentElement.children){
 if(x===y||/River landscape|Jamdani/.test(y.dataset.layer))continue
 let a=x.getBoundingClientRect(),b=y.getBoundingClientRect()
 if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)collision.push([x.textContent,y.tagName])
 }
 return {texts:t.length,overflow,failed:fail,minContrast:Math.min(...ratios),bounds:ex,collision}
}"""))
 for i,n in enumerate(p.locator('.board').all()):
  n.screenshot(path=out/('A'+str(1+i//2)+('-mobile.png' if i%2 else '-desktop.png')))
  if i < 2:
   n.locator('[data-layer^="02 /"]').screenshot(path=out/('A1-banner'+('-mobile.png' if i else '.png')))
   art=n.locator('[data-layer^="National Martyrs"]').bounding_box()
   foot=n.locator('[data-layer^="Footer /"]').bounding_box()
   helpbox=n.locator('[data-layer="Questions and support"]').bounding_box()
   assert abs(foot["x"]+foot["width"]/2-art["x"]-art["width"]/2)<.1
   assert abs(foot["y"]-art["y"]-art["height"])<.1
   assert art["y"]-helpbox["y"]-helpbox["height"]>=28
   print('Memorial',art,'Footer',foot)
   sx,sy=p.evaluate("() => [scrollX,scrollY]")
   p.screenshot(path=out/('A1-footer'+('-mobile.png' if i else '.png')),full_page=True,clip={'x':round(foot['x']+sx),'y':round(art['y']+sy)-22,'width':foot['width'],'height':art['height']+22+foot['height']})
 p.set_viewport_size({'width':1370,'height':970})
 p.locator('[data-mode="pair"]').click()
 for i,s in enumerate(p.locator('.sheet').all()):
  s.screenshot(path=out/('A'+str(i+1)+'-pair.png'))
 p.set_viewport_size({'width':390,'height':844})
 p.locator('[data-mode="mobile"]').click()
 for t in [0,1]:
  p.locator('[data-tab="%d"]'%t).click()
  print('Phone review',t+1,p.locator('.board:visible').count(),p.evaluate('document.documentElement.scrollWidth'))
 b.close()
