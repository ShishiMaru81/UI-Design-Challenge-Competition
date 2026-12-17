from pathlib import Path
s=Path('phase2-check.py').read_text('utf8').replace("'Phase-2'","'Phase-3A'/'Prototype'").replace('Try the prototype.html','Preview.html')
s=s.replace(' pg.on(',''' pg.goto((folder.parent/'Screens'/'Preview.html').as_uri())
 pg.evaluate('document.fonts.ready')
 for node in pg.locator('article').all():
  node.screenshot(path=folder.parent/'Screens'/(node.get_attribute('id')+'.png'),timeout=2200)
 pg.on(''').replace("step('invalid');step('found')","step('invalid');step('missing');step('close','invalid');step('found')").replace("step('remove');step('before');step('edit')","step('continueMenu');step('close','edit');step('remove');step('before');assert pg.locator('#'+d+'before [data-go='+d+'remove]').count()==0;step('edit')").replace("step('review');step('edit');step('abandon')","step('review');step('retained');step('file');step('preview');step('close','file');step('retained');step('abandon')").replace(" for suffix in",''' for width,height in [(320,640),(360,800),(390,844)]:
  pg.set_viewport_size(dict(width=width,height=height))
  pg.evaluate("navigate('Mobileedit','NAVIGATE')")
  bar=pg.locator('#Mobileedit [data-layer="Persistent action"]')
  pos=bar.bounding_box()
  shift=pg.locator('#Mobileedit [data-layer="Scroll / Content viewport"]').evaluate("e=>{e.scrollTop=470;return e.scrollTop}")
  assert shift>400 and pos==bar.bounding_box() and pos['y']+pos['height']<=height+1,(width,pos,shift)
  print(width,'dock test passed')
 pg.set_viewport_size(dict(width=1560,height=1000))
 for suffix in''')
Path('phase3a-check.py').write_text(s,'utf8')
