from pathlib import Path
from base64 import b64encode
from PIL import Image
import json
home=Path(__file__).resolve().parents[2]
out=home/'Phase-1D'
screens=[]
for feature,base,src,page in [('Homepage','A1','Homepage/Phase-1A',('39-176','39-832')),('Birth correction','B2','Correction/Phase-1B/Shaheed-Minar',('39-603','39-1188'))]:
 for q,device in enumerate(['Desktop','Mobile']):
  data={'feature':feature,'device':device,'base':base,'id':page[q],'imgs':[]}
  for n,loc in [(1,home/src),(2,out)]:
   file=loc/(base+'.'+str(n)+'-'+device+'.png')
   with Image.open(file) as im:
    w,h=im.size
    assert w==(1440 if q==0 else 390)
   data['imgs'].append({'src':'data:image/png;base64,'+b64encode(file.read_bytes()).decode('ascii'),'width':w,'height':h})
  screens.append(data)
html="""<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BDRIS | Before and after</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#123a30;background:#eaf2ee;font:16px/1.4 "Segoe UI",Arial,sans-serif}
header{padding:12px 2.2vw;background:white;border-bottom:1px solid #bdcfc8;position:sticky;top:0;z-index:3}
nav,section,header,.group{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header,nav{justify-content:space-between}h1{font-size:21px;letter-spacing:-.5px;margin:0 12px 0 0}h1 span{font-weight:400;color:#4b675f}
.group{gap:2px;background:#edf3ef;border-radius:24px;padding:3px}button,a{font:inherit;font-weight:600;font-size:14px;color:#184f43;border:0;border-radius:24px;padding:10px 14px;background:none;cursor:pointer}button:hover,a:hover{background:#d1eadf}button[aria-pressed=true]{background:#00634e;color:white}button:focus-visible,a:focus-visible{outline:3px solid #184eab;outline-offset:2px}
main{padding:16px 2.2vw;display:flex;align-items:start;justify-content:center;gap:20px}
figure{flex:1;margin:0;max-width:var(--width);min-width:0}img{width:100%;display:block;box-shadow:0 0 0 1px #bbcec6}figcaption{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:42px;margin-bottom:6px;font-weight:600}small{color:#4a655f;font-weight:400}
[hidden]{display:none!important}
@media(max-width:820px){header{position:static}button,a{padding:10px 11px}main{gap:9px}figcaption{font-size:14px;flex-wrap:wrap}small{display:none}h1{width:100%}nav{gap:6px}.group{gap:0}}
</style><header><h1>BDRIS <span> / Before and after</span></h1>
<nav aria-label="Choose a screen"><div class="group"><button data-k="f" data-i="0">Homepage</button><button data-k="f" data-i="1">Birth correction</button></div>
<div class="group"><button data-k="d" data-i="0">Desktop</button><button data-k="d" data-i="1">Mobile</button></div></nav>
<section aria-label="Comparison"><div class="group"><button data-k="v" data-i="1">Before</button><button data-k="v" data-i="0">Side by side</button><button data-k="v" data-i="2">After</button></div><a id="fig" href="#" target="_blank" rel="noopener">View in Figma ↗</a></section></header>
<main aria-live="polite"><figure><figcaption></figcaption><img alt=""></figure><figure><figcaption></figcaption><img alt=""></figure></main>
<script>
const screens=DATA;
const state={f:0,d:0,v:0}
function draw(){
 const s=screens[2*state.f+state.d];
 document.querySelector('#fig').href='https://www.figma.com/design/DuAFseoveN0EIdG7E0AXbW/?node-id='+(state.v===1?'35-40':s.id);
 document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',state[b.dataset.k]===+b.dataset.i));
 document.querySelectorAll('figure').forEach((card,i)=>{
  const a=s.imgs[i],img=card.querySelector('img'),version=s.base+'.'+(i+1);
  card.hidden=state.v>0&&state.v!==i+1;
  card.style.setProperty('--width',a.width+'px');
  card.querySelector('figcaption').innerHTML='<span>'+version+' · '+(i?'After':'Before')+'</span><small>'+a.width+' × '+a.height+' px</small>';
  img.alt=[s.feature,s.device,version].join(' / ');
  img.src=a.src;
 });
}
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{state[b.dataset.k]=+b.dataset.i;draw();if(b.dataset.k!=='v')window.scrollTo(0,0)});
draw();
</script></html>""".replace('DATA',json.dumps(screens))
file=out/'Before and after.html'
file.write_text(html,'utf8')
print(file,file.stat().st_size)

