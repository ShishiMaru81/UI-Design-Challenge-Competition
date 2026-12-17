import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {SceneGraph} from '@open-pencil/scene-graph'
import {parseSVGPath} from './node_modules/@open-pencil/scene-graph/dist/parse-path.js'
import svgpath from 'svgpath'
import {prefetchFigmaSchema,buildFigmaClipboardHTML} from './node_modules/@open-pencil/core/dist/clipboard.js'
import {exportFigFile} from './node_modules/@open-pencil/core/dist/io/formats/fig/export/index.js'
import {parseFigFile} from './node_modules/@open-pencil/core/dist/io/formats/fig/read.js'
import {fontManager} from './node_modules/@open-pencil/core/dist/text/font/manager.js'
import {river,weave} from './home-bands.mjs'
import {memorial} from './home-memorial.mjs'
import {writeReview} from './home-review.mjs'
await prefetchFigmaSchema()
const read=x=>fs.readFileSync(x,'utf8'),ds=JSON.parse(read('../../BDRIS/tokens.json')),roles=ds.type.roles
const dir='../../Homepage/'
fs.mkdirSync(dir,{recursive:true})
for(let [lang,family] of Object.entries(ds.type.family))for(let w of [400,500,600]){
 const buf=fs.readFileSync((lang==='bn'?'noto-sans-bengali':'roboto')+'-'+w+'.ttf')
 await fontManager.markLoaded(family,{400:'Regular',500:'Medium',600:'SemiBold'}[w],buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}
const G=new SceneGraph(),page=G.getPages()[0]
const sealPng=fs.readFileSync('bd-government-seal.png')
const sealHash=createHash('sha1').update(sealPng).digest('hex')
G.images.set(sealHash,new Uint8Array(sealPng))
G.updateNode(page.id,{name:'04  /  Homepage  •  High fidelity'})
const P='primary',W='surface-lowest',D='on-primary-container',F='surface',ink='on-surface',sub='on-surface-variant',line='outline-variant',leaf='primary-container'
const tokens=G.createCollection('BDRIS  /  Homepage'),vars=new Map()
const rgb=(s,a=1)=>{let v=parseInt((ds.color[s]||s).slice(1),16);if(!isFinite(v))throw Error(s);return {r:(v>>16)/255,g:((v>>8)&255)/255,b:(v&255)/255,a}}
const paint=c=>c==null?[]:[{type:'SOLID',color:rgb(c),opacity:1,visible:true}]
function bind(obj,c,field='fills/0/color'){
 if(!ds.color[c])return
 if(!vars.has(c))vars.set(c,G.createVariable('Color/'+c,'COLOR',tokens.id,rgb(c)).id)
 G.bindVariable(obj.id,field,vars.get(c))
}
const card=(p,n,x,y,width,height,c=null,r=0,l=null,t='FRAME')=>{
 const b=G.createNode(t,p.id,{x,y,width,height,name:n,clipsContent:false,cornerRadius:r,fills:paint(c),strokes:l==null?[]:[{...paint(l)[0],align:'INSIDE',weight:1}]})
 bind(b,c);bind(b,l,'strokes/0/color');return b
}
const rect=(p,n,x,y,w,h,c,r=0)=>card(p,n,x,y,w,h,c,r,null,'RECTANGLE')
const stack=(p,axis,gap,pt=0,pl=0)=>G.updateNode(p.id,{layoutMode:axis,primaryAxisAlign:'MIN',counterAxisAlign:'MIN',primaryAxisSizing:'FIXED',counterAxisSizing:'FIXED',itemSpacing:gap,paddingTop:pt,paddingLeft:pl,paddingRight:pl,paddingBottom:pt})
function elevate(o,type='raised'){
 const [_,y,r,a]=ds.elevation[type].match(/0 (\d+)px (\d+)px rgba\(20,35,31,([.\d]+)\)/)
 G.updateNode(o.id,{effects:[{type:'DROP_SHADOW',color:rgb(ink,+a),offset:{x:0,y:+y},radius:+r,spread:0,visible:true,blendMode:'NORMAL'}]})
}
function txt(p,s,x,y,w,role='Label/L',c=ink,align='LEFT',lang='bn'){
 const a=roles[role],i=lang==='bn'?0:2,h=a[i+1],weight=a[4]
 const styleRuns=lang==='bn'?[...s.matchAll(/[?,]/g)].map(({index})=>({start:index,length:1,style:{fontFamily:ds.type.family.en,fontWeight:weight,fontSize:a[i]}})):[]
 const t=G.createNode('TEXT',p.id,{name:s.replaceAll('\n',' '),x,y,width:w,height:h*s.split('\n').length,text:s,styleRuns,fontFamily:ds.type.family[lang],fontWeight:weight,fontSize:a[i],lineHeight:{unit:'PIXELS',value:h},textAlignHorizontal:align,textAutoResize:'NONE',textAlignVertical:'CENTER',fills:paint(c)})
 bind(t,c);return t
}
const paths=new Map()
function path(p,n,x,y,w,h,d,c){
 const v=G.createNode('VECTOR',p.id,{name:n,x,y,width:w,height:h,fills:paint(c),vectorNetwork:parseSVGPath(d,'NONZERO',{includeOpenRegions:true})})
 paths.set(n,d);bind(v,c);return v
}
function icon(p,s,x,y,c=P,z=ds.size.icon){
 const key='Material / '+s+' / '+z
 if(!paths.has(key)){
 const d=[...read('../../BDRIS/assets/icons/'+s+'.svg').matchAll(/<path[^>]* d="([^"]+)"/g)].map(m=>m[1]).join(' ')
 paths.set(key,svgpath(d).translate(0,960).scale(z/960).round(4).toString())
 }
 return path(p,key,x,y,z,z,paths.get(key),c)
}
const common=new Map()
function part(p,n,x,y,w,h,fill,r,border,draw){
 if(common.has(n))return G.createInstance(common.get(n).id,p.id,{x,y,name:n})
 const a=card(p,n,x,y,w,h,fill,r,border,'COMPONENT')
 draw(a);common.set(n,a);return a
}
function seal(p,x,y,z){G.createNode('RECTANGLE',p.id,{name:'সরকারি সিল • Government of Bangladesh',x,y,width:z,height:z,fills:[{...paint(W)[0],type:'IMAGE',imageHash:sealHash,imageScaleMode:'FIT'}]})}
function mast(p,m,v){
 const w=p.width,M=m?16:96,H=m?116:132
 const hd=card(p,'01 / Government and navigation',0,0,w,H,W)
 const fg=D
 const bar=card(hd,'Government identity and utilities',0,0,w,48,'surface-low')
 txt(bar,'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',M,12,m?217:420,'Label/M',fg)
 if(m){icon(bar,'language',w-102,14,fg,20);txt(bar,'English',w-76,12,60,'Label/L',fg,'RIGHT','en')}
 else{
 icon(bar,'accessibility_new',810,12,fg);txt(bar,'প্রবেশগম্যতা',842,12,110,'Label/M',fg)
 rect(bar,'Divider',972,14,1,20,line)
 icon(bar,'language',1002,13,fg,22);txt(bar,'বাংলা',1036,12,48,'Label/M',fg);rect(bar,'Selected language',1036,38,36,2,fg,1)
 txt(bar,'English',1102,12,70,'Label/L',fg,'LEFT','en');rect(bar,'Divider',1202,14,1,20,line)
 icon(bar,'lock',1248,13,fg,22);txt(bar,'লগইন',1280,12,64,'Label/M',fg)
 }
 const id=part(hd,'Brand / '+(m?'Compact':'Expanded'),M,m?58:62,m?240:380,m?48:56,null,0,null,o=>{
 const d=m?48:56
 seal(o,0,0,d)
 txt(o,'জন্ম ও মৃত্যু নিবন্ধন',d+12,0,o.width-d-12,m?'Title/S':'Headline/S',D)
 txt(o,'BDRIS',d+12,m?28:36,140,'Label/M',P,'LEFT','en')
 })
 if(m){
 part(hd,'Menu / Compact',286,58,88,48,W,24,'outline',b=>{
 icon(b,'menu',12,12);txt(b,'মেনু',42,10,42,'Label/L',P)})
 }else{
 const nav=card(hd,'Main navigation',670,66,674,48)
 for(const [i,[x,t,a]]of [[0,'হোম',76],[96,'জন্ম নিবন্ধন',128],[244,'মৃত্যু নিবন্ধন',128],[392,'সেবা নির্দেশিকা',152],[564,'সহায়তা',110]].entries()){
 const b=card(nav,t,x,0,a,48,i?null:(v?P:'#E0F4EC'),24)
 txt(b,t,0,10,a,'Label/L',i?ink:(v?W:P),'CENTER')
 }
 stack(nav,'HORIZONTAL',20)
 }
 return H
}
function hero(p,m,v,y){
 const w=p.width,h=m?148:188
 const f=card(p,'02 / নাগরিক সেবা',0,y,w,h,v?'primary-pressed':'#E3F6EF')
 G.updateNode(f.id,{clipsContent:true})
 ;(v?weave:river)(f,m,{path,rect,card,G})
 const q=m?358:664,bh=m?56:64
 txt(f,'নাগরিক সেবা',m?89:460,m?17:24,m?212:520,m?'Headline/M':'Display/S',v?W:D,'CENTER')
 const b=card(f,'Centered search', (w-q)/2,m?70:94,q,bh,W,bh/2,v?null:'outline')
 if(v)elevate(b)
 icon(b,'search',m?16:22,(bh-24)/2,P)
 txt(b,m?'প্রয়োজনীয় সেবা খুঁজুন':'আপনার প্রয়োজনীয় সেবা খুঁজুন',m?50:60,m?14:16,m?209:432,m?'Body/M':'Body/L',sub)
 const btn=card(b,'Search button',q-(m?88:118),m?4:8,m?84:110,48,v?leaf:P,24)
 txt(btn,'খুঁজুন',0,10,btn.width,'Label/L',v?D:W,'CENTER')
 return y+h
}
const guides=[['description','প্রয়োজনীয় কাগজপত্র'],['info','সরকারি ফি'],['location_on','নিবন্ধন কার্যালয়'],['public','প্রবাসীদের জন্য']]
function services(p,m,v,y,k){
 const n=k?'মৃত্যু':'জন্ম',M=m?16:96,w=p.width-2*M
 const a=card(p,n+' নিবন্ধন',M,y,w,m?274:212)
 const tone=v&&k?'tertiary':P
 txt(a,n+' নিবন্ধন',0,m?8:4,m?216:456,m?'Title/M':'Headline/M',v?tone:ink)
 const more=card(a,'সব সেবা',w-108,0,108,48)
 txt(more,'সব সেবা',0,10,76,'Label/L',tone,'RIGHT')
 icon(more,'expand_more',84,12,tone)
 for(let row=0;row<(m?2:1);row++){
 const tiles=card(a,'Service row '+(row+1),0,m?52+row*118:60,w,m?104:152)
 for(let j=0;j<(m?2:4);j++){
 const i=2*row+j,u=m?171:294
 const label=['নতুন '+n+' নিবন্ধন',n+' তথ্য সংশোধন',n+' নিবন্ধন আবেদনের অবস্থা',n+' নিবন্ধন যাচাই'][i]
 const b=card(tiles,label,j*(m?187:318),0,u,tiles.height,W,v?12:16,v?line:null)
 if(!v)elevate(b)
 const accent=v?tone:[P,'link','warning','tertiary'][i],tint=v?(k?'#F6EEFA':'#E4F5EE'):['#DCF7EB','info-container','warning-container','#F4E8FE'][i]
 const d=m?40:48,px=m?12:20,py=m?12:16,z=m?24:28
 const badge=card(b,'Action symbol',px,py,d,d,tint,v?d/2:12)
 icon(badge,['description','edit','schedule','verified'][i],(d-z)/2,(d-z)/2,accent,z)
 icon(b,'arrow_forward',u-px-24,py+d/2-12,v?tone:'secondary')
 txt(b,m&&i===2?'আবেদনের অবস্থা':label,px,m?62:76,u-2*px,m?'Label/L':'Title/M',ink)
 if(!m)txt(b,['নিবন্ধনের আবেদন করুন','সনদের ভুল তথ্য ঠিক করুন','আবেদনের অগ্রগতি দেখুন','সনদের তথ্য মিলিয়ে দেখুন'][i],px,112,u-2*px,'Body/S',sub)
 }
 stack(tiles,'HORIZONTAL',m?16:24)
 }
 return y+a.height
}
function related(p,m,v,y){
 const M=m?16:96,w=p.width-2*M
 const b=card(p,'Other services',M,y,w,m?184:80,v?'surface-low':'#E3F3ED',16)
 if(!m)txt(b,'অন্যান্য সেবা',24,24,172,'Title/M',D)
 for(let [i,s]of ['সনদ পুনর্মুদ্রণ','আবেদনপত্র প্রিন্ট','সনদ বাতিলের নির্দেশনা'].entries()){
  const x=m?16:[266,584,902][i]
  const r=card(b,s,x,m?8+i*56:12,m?w-32:[250,250,318][i],56)
  icon(r,['refresh','print','info'][i],0,16)
  txt(r,s,36,14,r.width-68,'Label/L',D)
  icon(r,'expand_more',r.width-24,16)
  if(m&&i<2)rect(b,'Divider',16,63+i*56,w-32,1,line)
  if(!m)rect(b,'Divider',x-34,24,1,32,'#B5CFC3')
 }
 return y+b.height
}
function guidance(p,m,v,y){
 const M=m?16:96,w=p.width-2*M
 const g=card(p,'Preparation and overseas guidance',M,y,w,m?296:124)
 txt(g,'আবেদনের আগে জেনে নিন',0,0,w,m?'Title/L':'Headline/S',D)
 const links=card(g,'Quick links',0,m?44:56,w,m?252:68)
 for(let [i,[ic,s]] of guides.entries()){
  const r=card(links,s,m?0:i*318,m?i*64:0,m?w:294,m?60:68,v?'surface-low':W,12,v?null:line)
  icon(r,ic,16,m?18:22,P)
  txt(r,s,52,m?16:20,r.width-102)
  icon(r,'arrow_forward',r.width-40,m?18:22,P)
 }
 stack(links,m?'VERTICAL':'HORIZONTAL',m?4:24)
 return y+g.height
}
function support(p,m,v,y){
 const M=m?16:96,w=p.width-2*M,qw=m?w:778
 const g=card(p,'Questions and support',M,y,w,m?432:236)
 part(g,'FAQ / '+(m?'Compact':'Expanded'),0,0,qw,232,null,0,null,f=>{
 txt(f,'সচরাচর জিজ্ঞাসা',0,0,qw,m?'Title/L':'Headline/S',D)
 const faq=card(f,'Questions',0,52,qw,180)
 for(let [i,s]of ['জন্ম নিবন্ধন নম্বর কোথায় পাব?','ভুল তথ্য কীভাবে সংশোধন করব?','বিদেশ থেকে কীভাবে আবেদন করব?'].entries()){
  const b=card(faq,s,0,i*60,qw,60)
  txt(b,s,0,16,qw-36,'Label/L')
  icon(b,'expand_more',qw-24,18)
  rect(b,'Divider',0,59,qw,1,line)
 }
 stack(faq,'VERTICAL',0)
 })
 const bg=v?P:'#DEF4EB',fg=v?W:D
 const a=card(g,'Help and contact',m?0:840,m?256:4,m?w:408,m?176:228,bg,16)
 const pad=m?20:28
 icon(a,'help',pad,m?22:30,fg,28)
 txt(a,'সহায়তা প্রয়োজন?',pad+40,m?20:28,a.width-2*pad-40,'Title/L',fg)
 txt(a,'প্রশ্ন থাকলে নিবন্ধন কার্যালয়ে যোগাযোগ করুন।',pad,m?60:78,a.width-2*pad,'Body/S',v?W:sub)
 const c=card(a,'Contact',pad,m?108:148,188,48,v?W:P,24)
 txt(c,'যোগাযোগ করুন',12,10,134,'Label/L',v?P:W,'CENTER')
 icon(c,'arrow_forward',148,12,v?P:W)
 return y+g.height
}
function footer(p,m,v,y){
 const M=m?16:96
 const a=card(p,'Footer / Registrar General',0,y,p.width,m?212:132,v?D:'primary-pressed')
 txt(a,'রেজিস্ট্রার জেনারেলের কার্যালয়',M,m?24:32,m?358:512,'Title/M',W)
 txt(a,'জন্ম ও মৃত্যু নিবন্ধন',M,m?60:72,m?358:470,'Body/S','secondary-container')
 for(let [j,t]of ['আইন ও বিধিমালা','গোপনীয়তা','প্রবেশগম্যতা','লগইন'].entries()){
 const ww=m?171:[158,112,116,66][j]
 const b=card(a,t,m?16+187*(j%2):[756,960,1118,1278][j],m?96+Math.floor(j/2)*48:42,ww,48)
 txt(b,t,0,12,ww,'Label/M',W,m?'LEFT':'RIGHT')
 }
 return y+a.height
}
const roots=[]
for(const v of [0,1])for(const m of [false,true]){
 const p=card(page,(v?'A2  /  Woven Green':'A1  /  River Light')+'  /  '+(m?'Mobile 390':'Desktop 1440'),v*2056+(m?1504:0),0,m?390:1440,2400,v?W:F)
 roots.push(p)
 let y=mast(p,m,v)
 y=hero(p,m,v,y)
 y=services(p,m,v,y+(m?12:24),0)
 y=services(p,m,v,y+(m?14:24),1)
 y=related(p,m,v,y+(m?24:36))
 y=guidance(p,m,v,y+(m?32:48))
 y=support(p,m,v,y+(m?32:52))
 if(!v){
   const artwork=memorial(p,m,y+(m?28:32),{path,card,G})
   y=artwork.y+artwork.height
 }else y+=m?36:56
 y=footer(p,m,v,y)
 G.updateNode(p.id,{height:y,clipsContent:true})
}
const fig=await exportFigFile(G,{documentName:'BDRIS • Homepage A'})
const round=await parseFigFile(fig.buffer.slice(fig.byteOffset,fig.byteOffset+fig.byteLength))
const all=[...round.getAllNodes()],texts=all.filter(n=>n.type==='TEXT')
const inspect=graph=>{const nodes=[...graph.getAllNodes()]
 console.log('Frames',graph.getChildren(graph.getPages()[0].id).map(n=>[n.width,n.height]))
 console.log('Nodes',Object.fromEntries([...new Set(nodes.map(n=>n.type))].map(t=>[t,nodes.filter(n=>n.type===t).length])), 'Variables',graph.variables.size,'Bindings',nodes.filter(n=>Object.keys(n.boundVariables).length).length,'Auto Layout',nodes.filter(n=>n.layoutMode!=='NONE').length,'Images',nodes.filter(n=>n.fills[0]?.imageHash).map(n=>[n.name,n.width]))}
inspect(G);inspect(round)
if(texts.some(n=>![ds.type.family.bn,ds.type.family.en].includes(n.fontFamily))||!round.images.has(sealHash)||round.getPages()[0].childIds.length!==4)throw Error('Figma round-trip validation failed')
if(all.filter(n=>n.type==='INSTANCE').some(n=>!round.getMainComponent(n.id)))throw Error('Missing component')
fs.writeFileSync(dir+'BDRIS Homepage.fig',fig)
const clip=await buildFigmaClipboardHTML(roots,G)
console.log('Clipboard bytes',clip.length,'text families',[...new Set(texts.map(n=>n.fontFamily))])
writeReview({dir,G,roots,paths,sealPng,clip,read})
// Standalone, editable landscapes for the two sizes of Homepage A1.
const scenes=roots.slice(0,2).map(p=>G.getChildren(G.getChildren(p.id).find(n=>n.name.startsWith('02 /')).id)[0])
const clips=[],panels=[]
for(const [i,f]of scenes.entries()){
 const name=i?'Mobile':'Desktop'
 const hx=c=>'#'+[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')
 function render(n){
   if(n.type==='VECTOR')return '<path transform="translate('+n.x+' '+n.y+')" fill="'+hx(n.fills[0].color)+'" d="'+paths.get(n.name)+'"/>'
   return '<g transform="translate('+n.x+' '+n.y+')">'+(n.fills.length?'<rect width="'+n.width+'" height="'+n.height+'" fill="'+hx(n.fills[0].color)+'"/>':'')+G.getChildren(n.id).map(render).join('\n')+'</g>'
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+f.width+'" height="'+f.height+'" viewBox="0 0 '+f.width+' '+f.height+'"><title>Jatiya Sangsad Bhaban, Bangladesh • '+name+'</title>'+render(f)+'</svg>'
 fs.writeFileSync(dir+'Parliament-'+name+'.svg',svg)
 const bank=G.getChildren(f.id).find(n=>n.name.startsWith('Parliament /'))
 if(!bank||bank.x+bank.width!==f.width)throw Error('Missing right bank')
 clips.push(await buildFigmaClipboardHTML([bank],G))
 panels.push('<section><button data-id="'+i+'">Copy '+name+' artwork</button><span>'+f.width+' × '+f.height+' px</span>'+svg+'</section>')
}
fs.writeFileSync(dir+'Artwork.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BDRIS • Parliament artwork</title><style>body{color:#00382b;font:16px system-ui;background:#fff;margin:4% auto;padding:0 3%;max-width:1440px}button{background:#00634e;color:white;font:600 16px system-ui;padding:14px 24px;border:0;border-radius:32px;margin-right:18px;cursor:pointer}svg{display:block;max-width:100%;height:auto;margin:16px 0 32px}p{min-height:24px}</style><h1>BDRIS &nbsp; / &nbsp; A1 &nbsp; / &nbsp; Parliament</h1><p role="status">Copy the right bank only to replace the existing bridge scene in Figma.</p>${panels.join('')}<script>const data=${JSON.stringify(clips)};for(const b of document.querySelectorAll('button'))b.onclick=async()=>{const status=document.querySelector('p');try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([data[b.dataset.id]],{type:'text/html'})})]);status.textContent=b.textContent.slice(5)+' copied'}catch{status.textContent='Use the companion SVG instead.'}}</script></html>`)
// Export the two native, transparent memorial frames.
{
const scenes=roots.slice(0,2).map(p=>G.getChildren(p.id).find(n=>n.name.startsWith('National Martyrs')))
const clips=[],panels=[]
for(const [i,f]of scenes.entries()){
 const name=i?'Mobile':'Desktop'
 const hx=c=>'#'+[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')
 function render(n){
   if(n.type==='VECTOR')return '<path transform="translate('+n.x+' '+n.y+')" fill="'+hx(n.fills[0].color)+'" d="'+paths.get(n.name)+'"/>'
   return '<g transform="translate('+(n===f?0:n.x)+' '+(n===f?0:n.y)+')">'+(n.fills.length?'<rect width="'+n.width+'" height="'+n.height+'" fill="'+hx(n.fills[0].color)+'"/>':'')+G.getChildren(n.id).map(render).join('\n')+'</g>'
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+f.width+'" height="'+f.height+'" viewBox="0 0 '+f.width+' '+f.height+'"><title>National Martyrs’ Memorial, Savar • '+name+'</title>'+render(f)+'</svg>'
 fs.writeFileSync(dir+'Memorial-'+name+'.svg',svg)
 clips.push(await buildFigmaClipboardHTML([f],G))
 panels.push('<section><button data-id="'+i+'">Copy '+name+' artwork</button><span>'+f.width+' × '+f.height+' px</span>'+svg+'</section>')
}
fs.writeFileSync(dir+'Memorial.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BDRIS • Memorial artwork</title><style>body{color:#00382b;font:16px system-ui;background:#fff;margin:4% auto;padding:0 3%;max-width:1440px}button{background:#00634e;color:white;font:600 16px system-ui;padding:14px 24px;border:0;border-radius:32px;margin-right:18px;cursor:pointer}svg{background:#F7FAF7;border-bottom:12px solid #004638;display:block;max-width:100%;height:auto;margin:16px 0 32px}p{min-height:24px}</style><h1>BDRIS &nbsp; / &nbsp; A1 &nbsp; / &nbsp; Memorial</h1><p role="status">Editable memorial illustration for the A1 footer.</p>${panels.join('')}<script>const data=${JSON.stringify(clips)};for(const b of document.querySelectorAll('button'))b.onclick=async()=>{const status=document.querySelector('p');try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([data[b.dataset.id]],{type:'text/html'})})]);status.textContent=b.textContent.slice(5)+' copied'}catch{status.textContent='Use the companion SVG instead.'}}</script></html>`)
}
