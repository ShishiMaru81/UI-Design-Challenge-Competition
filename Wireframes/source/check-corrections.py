from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",headless=True)
 p=b.new_page(viewport={'width':1370,'height':900},offline=True)
 p.on('pageerror',lambda e:print(e))
 p.goto((Path.cwd().parent/'Correction.html').as_uri())
 p.evaluate("document.fonts.ready")
 p.locator('[data-tab="3"]').click()
 print('Overflow',p.evaluate("""[...document.querySelectorAll('.txt')].filter(x=>x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1).map(x=>[x.innerText,x.clientWidth,x.scrollWidth])"""))
 print('Extras',p.evaluate("""[...document.querySelectorAll('.page div')].filter(x=>!x.parentElement.classList.contains('page')&&(x.offsetLeft+x.offsetWidth>x.parentElement.offsetWidth+1||x.offsetTop+x.offsetHeight>x.parentElement.offsetHeight+1)).map(x=>x.innerText.slice(0,22))"""))
 print('Sibling collisions',p.evaluate("""[...document.querySelectorAll('.page div')].flatMap(parent=>[...parent.children].flatMap((a,i,els)=>els.slice(i+1).filter(b=>a.offsetLeft + a.offsetWidth>b.offsetLeft+1&&b.offsetLeft+b.offsetWidth>a.offsetLeft+1&&a.offsetTop+a.offsetHeight>b.offsetTop+1&&b.offsetTop+b.offsetHeight>a.offsetTop+1).map(b=>[a.innerText?.slice(0,30),b.innerText?.slice(0,30)])))"""))
 for i,s in enumerate(p.locator('.sheet').all()):
  s.screenshot(path='../'+('ABC'[i])+'-correction.png')
 b.close()

