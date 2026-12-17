import fs from 'node:fs'
export function writeReview({dir,G,roots,paths,sealPng,clip,read,jumps,meta,staticSet}){
const color=c=>c?'rgba('+[c.r,c.g,c.b].map(t=>Math.round(t*255)).join(',')+','+c.a+')':'transparent'
const e=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function preview(n,root=false){
 const fg=color(n.fills?.[0]?.color)
 let style='position:absolute;left:'+(root?0:n.x)+'px;top:'+(root?0:n.y)+'px;width:'+n.width+'px;height:'+n.height+'px;'
 if(n.fills[0]?.imageHash)return '<img alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের সিল" style="'+style+'object-fit:contain" src="data:image/png;base64,'+sealPng.toString('base64')+'">'
 let rich=e(n.text||'')
 if(n.type==='TEXT' && n.name.startsWith('Spelling /')){
   const run=n.styleRuns[0], word=n.text.slice(run.start,run.start+run.length)
   rich=rich.replace(word,'<span style="color:'+color(run.style.fills[0].color)+';text-decoration:underline;text-underline-offset:4px">'+word+'</span>')
 }
 if(n.type==='TEXT')return '<div class="txt" style="'+style+'font:'+n.fontWeight+' '+n.fontSize+'px/'+n.lineHeight.value+'px '+n.fontFamily+',Roboto;text-align:'+n.textAlignHorizontal+';color:'+fg+'">'+rich+'</div>'
 if(n.type==='VECTOR'){
 if(!paths.has(n.name))throw Error(n.name)
 return '<svg aria-hidden="true" style="'+style+'fill:'+fg+'"><path d="'+paths.get(n.name)+'"/></svg>'
 }
 const shadows=n.strokes.map(t=>'inset 0 0 0 '+t.weight+'px '+color(t.color)).concat(n.effects.map(t=>'0 '+t.offset.y+'px '+t.radius+'px '+color(t.color)))
 if(shadows.length)style+='box-shadow:'+shadows.join(',')+';'
 if(n.clipsContent)style+='overflow:hidden;'
 const link=jumps.get(n.id)
 const nodesOf=n=>n.type==='TEXT'?n.text:n.childIds.map(id=>nodesOf(G.getNode(id))).filter(Boolean).join(' ')
 const altLabel=link?(n.name.startsWith('প্রবেশগম্যতা')?'প্রবেশগম্যতা':n.name==='Service search'?'সেবা খুঁজুন':nodesOf(n)||link.label.split(' / ')[0]):''
 const linkProps=link?' role="button" tabindex="0" data-go="'+link.to+'" data-mode="'+link.mode+'" aria-label="'+e(altLabel.replaceAll('\n',' '))+'"':''
 return '<div'+linkProps+' data-layer="'+e(n.name)+'" style="'+style+'border-radius:'+n.cornerRadius+'px;background:'+fg+'">'+n.childIds.map(id=>preview(G.getNode(id))).join('')+'</div>'
}
const fonts=['roboto','noto-sans-bengali'].map((file,i)=>'@font-face{font-family:'+(i?'Noto Sans Bengali':'Roboto')+';font-weight:100 900;src:url(data:font/woff2;base64,'+fs.readFileSync('../../BDRIS/assets/fonts/'+file+'.woff2').toString('base64')+')}').join('')
const pages=Object.entries(meta).map(([key,info],idx)=>'<article id="'+key+'" class="'+(info.sheet?'sheet':'stage')+'" data-width="'+info.width+'" data-height="'+info.height+'" hidden><div class="inside">'+preview(roots[idx],true)+'</div></article>').join('')
const html=`<!DOCTYPE html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BDRIS • Phase 3B</title><style>${fonts}
*{box-sizing:border-box}body{margin:0;background:#dce5e1;font:16px/1.5 Roboto,sans-serif;color:#00382b}header,nav{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}header{padding:8px 12px;min-height:60px;margin-bottom:10px;background:#fff}header b{margin-right:15px}button{cursor:pointer;font:inherit;padding:7px 15px;min-height:42px;border-radius:32px;border:1px solid #a4c2b6;background:white;color:#004638}button[aria-pressed=true],button:hover{background:#00634e;color:white}article{position:relative;margin:auto;box-shadow:0 4px 22px #1c483717}article.stage{overflow:hidden auto;scrollbar-width:none;overscroll-behavior:contain}article.sheet{border-radius:24px}.inside{position:relative;transform-origin:0 0}.txt{white-space:pre}[data-layer="Scroll / Content viewport"]{overflow:hidden auto!important;scrollbar-width:none;overscroll-behavior:contain}div[role=button]{cursor:pointer}div[role=button]:focus-visible,div[role=button]:hover{outline:2px solid #00634e;outline-offset:2px}div[role=button]:active{opacity:.8}
[role=button]:focus-visible,button:focus-visible{outline:3px solid #15459A!important;outline-offset:2px;box-shadow:0 0 0 3px white!important}
[role=button]{scroll-margin:8px}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}.shade{background:#082d2470;position:fixed;inset:0;display:grid;place-items:center;z-index:5}[hidden]{display:none!important}footer{max-width:920px;font:16px/1.6 Noto Sans Bengali;margin:12px auto 20px;text-align:center;padding:0 16px}body.hints div[role=button]{outline:2px dashed #2853a9;outline-offset:1px}@media(max-width:730px){header b{display:none}header{gap:5px;padding:4px;margin-bottom:4px}button{font-size:14px;padding:6px 10px}nav{gap:4px}}
</style><header lang="en"><b>BDRIS · Phase 3B</b><nav><button id="Desktop">Desktop</button><button id="Mobile">Mobile</button><button id="reset">Restart</button><button id="help">Show targets</button></nav></header><main>${pages}</main><div class="shade" role="dialog" aria-modal="true" aria-label="নির্দেশনা" hidden></div>
<footer>নমুনা সেবা। শুরু করতে জন্ম নিবন্ধন সংশোধন বেছে নিন। কোনো ব্যক্তিগত তথ্য প্রয়োজন নেই।</footer>
<script>
const q=s=>document.querySelector(s),by=id=>document.getElementById(id)
let current,modal,device=innerWidth<760?'Mobile':'Desktop'
const shade=q('.shade')
function fit(n){
 let w=+n.dataset.width,h=+n.dataset.height
 const scale=Math.min(1,(innerWidth-(innerWidth<760?0:32))/w,n.classList.contains('sheet')?(innerHeight-12)/h:1)
 const content=n.firstElementChild
 const viewport=n.querySelector('[data-layer="Scroll / Content viewport"]')
 if(viewport){
 const actual=Math.min(h,Math.floor((innerHeight-q('header').offsetHeight-20)/scale))
 viewport.style.height=(actual-84)+'px'
 viewport.nextElementSibling.style.top=(actual-84)+'px'
 content.firstElementChild.style.height=actual+'px'
 h=actual
 }
 content.style.transform='scale('+scale+')'
 content.style.width=w+'px'
 content.style.height=(+content.firstElementChild.style.height.replace('px','')||h)+'px'
 if(!n.classList.contains('sheet'))content.style.height=Math.round([...content.firstElementChild.children].reduce((a,b)=>Math.max(a,b.offsetTop+b.offsetHeight),h)*scale)+'px'
 content.firstElementChild.style.overflow='visible'
 n.style.width=w*scale+'px'
 n.style.height=(n.classList.contains('sheet')?h*scale:Math.min(h*scale,innerHeight-q('header').offsetHeight-20))+'px'
}
let focusReturn
function closeSheet(){
 if(modal){modal.hidden=true;modal=null}
 shade.hidden=true
 if(current)current.inert=false
 q('header').inert=false
 if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true})
 focusReturn=null
}
function navigate(to,mode){
 closeSheet()
 if(to==='close')return
 const n=by(to)
 if(mode==='OVERLAY'){
   focusReturn=document.activeElement
   q('header').inert=true;modal=n;shade.append(n);shade.hidden=false;current.inert=true
   shade.setAttribute('aria-label',n.querySelector('.txt')?.innerText||'নির্দেশনা')
   n.hidden=false;fit(n);n.querySelector('[data-go]')?.focus({preventScroll:true})
 }else{
   let previous=(current?.querySelector('[data-layer="Scroll / Content viewport"]')||current)?.scrollTop||0
   if(current)current.hidden=true
   current=n;current.hidden=false;fit(n)
   n.tabIndex=-1;n.setAttribute('aria-label',n.querySelector('.txt')?.textContent+' '+(n.querySelector('[data-layer^="Form /"] .txt')?.textContent||''))
   n.focus({preventScroll:true})
   const host=current.querySelector('[data-layer="Scroll / Content viewport"]')||current;host.scrollTop=mode==='PRESERVE'?previous:0
 }
}
function start(d){
 device=d;for(let id of ['Mobile','Desktop'])by(id).setAttribute('aria-pressed',id===device)
 navigate(device+'home','NAVIGATE')
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-go]')
 if(el)navigate(el.dataset.go,el.dataset.mode)
 else if(e.target===shade)closeSheet()
})
document.addEventListener('keydown',e=>{
 if(modal&&e.key==='Tab'){
 const items=[...modal.querySelectorAll('[data-go]')]
 const at=items.indexOf(document.activeElement)
 e.preventDefault()
 items[(at+(e.shiftKey?-1:1)+items.length)%items.length]?.focus()
 return
 }
 if(e.key==='Escape')closeSheet()
 if(['Enter',' '].includes(e.key)&&e.target.matches('[data-go]')){e.preventDefault();e.target.click()}
})
by('Mobile').onclick=()=>start('Mobile')
by('Desktop').onclick=()=>start('Desktop')
by('reset').onclick=()=>start(device)
by('help').onclick=()=>by('help').setAttribute('aria-pressed',document.body.classList.toggle('hints'))
onresize=()=>{fit(current);if(modal)fit(modal)}
start(device)
</script></html>`
fs.writeFileSync(dir+'Preview.html',staticSet?html.replace('<main>','<main style="display:flex;gap:48px;align-items:flex-start;padding:24px;width:max-content">').replaceAll(' hidden><div class="inside">','><div class="inside">').replace(/<script>[\s\S]*?<\/script>/,'').replace(/<header[\s\S]*?<\/header>/,'').replace(/<footer>[\s\S]*?<\/footer>/,'').replace('margin:auto;','margin:0;').replace('overflow:hidden auto;','overflow:hidden;').replace(/<article id="([^"]+)" class="stage" data-width="(\d+)"/g,(s,id,w)=>s+' style="width:'+w+'px;height:'+meta[id].height+'px"'):html)
const paste=`<!DOCTYPE html><html><meta charset="utf-8"><title>BDRIS • Phase 3B ${staticSet?'Screens':'Prototype'} transfer</title><style>body{margin:10%;font:18px/1.6 system-ui;background:#eaf6ef;color:#00382b}button{font:inherit;padding:10px 20px;border:0;border-radius:50px;color:white;background:#00634e;cursor:pointer}</style><h1>BDRIS · Phase 3B</h1><p>Desktop and mobile · ${roots.length} screens and overlays · ${jumps.size} interactions</p><button>Copy ${staticSet?'four screens':'prototype'}</button><p id="msg"></p><script>document.querySelector('button').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([${JSON.stringify(clip)}],{type:'text/html'})})]);document.querySelector('#msg').innerText='Copied prototype frames and interactions.'}catch(e){document.querySelector('#msg').innerText=e.message}}</script></html>`
fs.writeFileSync(dir+'Transfer.html',paste)
}
