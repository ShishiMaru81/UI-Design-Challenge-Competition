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
import {writeReview} from './a1-phase-review.mjs'
await prefetchFigmaSchema()
const read=x=>fs.readFileSync(x,'utf8'),ds=JSON.parse(read('../../BDRIS/tokens.json')),roles=ds.type.roles
const dir='../../Homepage/Phase-1A/'
fs.mkdirSync(dir,{recursive:true})
for(let [lang,family] of Object.entries(ds.type.family))for(let w of [400,500,600]){
 const buf=fs.readFileSync((lang==='bn'?'noto-sans-bengali':'roboto')+'-'+w+'.ttf')
 await fontManager.markLoaded(family,{400:'Regular',500:'Medium',600:'SemiBold'}[w],buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}
Object.assign(ds.color,{'mint-wash':'#EAF6EF','mint-card':'#DEF4EB','mint-active':'#DCF7EB','lilac-icon':'#F4E8FE'})
const G=new SceneGraph(),page=G.getPages()[0]
const sealPng=fs.readFileSync('bd-government-seal.png')
const sealHash=createHash('sha1').update(sealPng).digest('hex')
G.images.set(sealHash,new Uint8Array(sealPng))
G.updateNode(page.id,{name:'06  /  A1  •  Homepage comparison'})
const P='primary',W='surface-lowest',D='on-primary-container',F='surface',ink='on-surface',sub='on-surface-variant',line='outline-variant',leaf='primary-container'
const tokens=G.createCollection('BDRIS  /  A1.1'),vars=new Map()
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
 const styleRuns=lang==='bn'?[...s.matchAll(/[?,()]/g)].map(({index})=>({start:index,length:1,style:{fontFamily:ds.type.family.en,fontWeight:weight,fontSize:a[i]}})):[]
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

function original(p,m){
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

 const v=0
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



// The source file and page 04 are immutable references. A1.1 has its own reusable controls.
const mint='mint-wash',pad=16,g=24,mid='CENTER',gap='SPACE_BETWEEN',L='MIN'
const prop=(n,x)=>{G.updateNode(n.id,x);return n}
const stretch=n=>prop(n,{layoutAlignSelf:'STRETCH'}),grow=n=>prop(n,{layoutGrow:1})
const pin=(n,h='STRETCH')=>prop(n,{horizontalConstraint:h})
const wrap=n=>prop(n,{textAutoResize:'HEIGHT'})
function flow(parent,axis,spacing=0,primary=L,counter=mid,padX=0,padY=0,hug=false){
 return prop(parent,{layoutMode:axis,primaryAxisAlign:primary,counterAxisAlign:counter,primaryAxisSizing:hug?'HUG':'FIXED',counterAxisSizing:'FIXED',itemSpacing:spacing,paddingTop:padY,paddingLeft:padX,paddingRight:padX,paddingBottom:padY})
}
const row=(p,...a)=>flow(p,'HORIZONTAL',...a)
const col=(p,s=0,x=0,y=0,hug=false,c=L)=>flow(p,'VERTICAL',s,L,c,x,y,hug)
function insetBox(p,name,x,y,w,h){
 return pin(card(p,name,x,y,w,h))
}
function idBlock(parent,m,narrow=0){
 const d=m?(narrow?40:48):56,w=m?(narrow?194:232):374
 return part(parent,'A1.1 / Government identity / '+w,0,(parent.height-(m?52:60))/2,w,m?52:60,null,0,null,a=>{
   seal(a,0,(a.height-d)/2,d)
   const h=m?52:60,slot=card(a,'Portal name',d+(narrow?8:12),0,w-d-(narrow?8:12),h)
   txt(slot,'জন্ম ও মৃত্যু নিবন্ধন',0,0,slot.width,narrow?'Label/M':m?'Title/S':'Headline/S',D)
   txt(slot,'BDRIS',0,narrow?24:m?28:36,124,'Label/M',P,'LEFT','en')
   col(slot,narrow?4:0)
   row(a,narrow?8:12)
 })
}
function utility(p,m,narrow){
 const w=p.width-2*(m?16:96)
 const bar=card(p,'Government and utilities',0,0,p.width,48,'surface-low')
 const a=insetBox(bar,'Utility bar',m?16:96,0,w,48)
 const actionsWidth=m?117:526
 const gov=grow(txt(a,'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',0,narrow?13:12,w-actionsWidth,narrow?'Label/S':'Label/M',D))
 const u=card(a,'Language and accessibility',w-actionsWidth,0,actionsWidth,48)
 function divider(x){rect(u,'Utility divider',x,14,1,20,line)}
 if(m){
  const cb=card(u,'প্রবেশগম্যতা / Accessibility options',0,0,48,48)
  const circle=card(cb,'Accessibility',6,6,36,36,'secondary-container',18)
  icon(circle,'accessibility_new',6,6,D,24)
  row(circle,0,mid);row(cb,0,mid)
  divider(51)
  const t=card(u,'Switch to English',55,0,62,48)
  txt(t,'English',0,12,62,'Label/L',D,'RIGHT','en')
  row(t,0)
  row(u,3)
 }else{
  const ac=card(u,'প্রবেশগম্যতা / Accessibility options',0,0,140,48)
  icon(ac,'accessibility_new',0,12,D)
  txt(ac,'প্রবেশগম্যতা',32,12,108,'Label/M',D)
  row(ac,8)
  divider(164)
  const lang=card(u,'Language',189,0,206,48)
  const bn=card(lang,'বাংলা / Active language',0,0,92,48)
  icon(bn,'language',0,13,D,22);txt(bn,'বাংলা',32,12,60,'Label/M',D)
  rect(bn,'Active language indicator',32,38,36,2,P,1)
  const en=card(lang,'Switch to English',100,0,106,48)
  txt(en,'English',0,12,106,'Label/L',D,mid,'en')
  row(lang,8)
  divider(419)
  const sign=card(u,'লগইন',444,0,82,48)
  icon(sign,'lock',0,13,D,22);txt(sign,'লগইন',30,12,52,'Label/M',D)
  row(sign,8)
  row(u,24)
 }
 row(a,0)
}
function header(p,m,narrow){
 const H=m?116:132,ma=m?16:96,w=p.width-2*ma
 const hd=stretch(card(p,'01 / সরকারি পরিচয় ও নেভিগেশন',0,0,p.width,H,W))
 utility(hd,m,narrow)
 const b=insetBox(hd,'Brand and primary navigation',ma,48,w,H-48)
 idBlock(b,m,narrow)
 if(m){
  const wide=narrow?84:92
  const menu=card(b,'মেনু / Services, preparation, overseas help',w-wide,10,wide,48,W,24,'outline')
  icon(menu,'menu',narrow?9:13,12)
  txt(menu,'মেনু',narrow?37:41,10,38,'Label/L',P,mid)
  row(menu,4,mid)
 }else{
  const nav=card(b,'Primary navigation',w-694,18,694,48)
  let x=0
  for(let [i,[label,width]] of [['হোম',76],['জন্ম নিবন্ধন',128],['মৃত্যু নিবন্ধন',128],['সেবা নির্দেশিকা',172],['সহায়তা',110]].entries()){
   const t=card(nav,label,x,0,width,48,i?null:'mint-active',24)
   if(i===3){
    txt(t,label,11,10,122,'Label/L',ink,mid)
    icon(t,'expand_more',137,12,P,24)
    row(t,4,mid)
   }else{
    txt(t,label,0,10,width,'Label/L',i?ink:P,mid)
    row(t,0,mid)
   }
   x+=width+20
  }
  row(nav,20)
 }
 row(b,0,gap)
 return H
}
function findService(p,m,narrow,y){
 const w=p.width,h=m?164:188
 const a=stretch(card(p,'02 / নাগরিক সেবা ও অনুসন্ধান',0,y,w,h,mint))
 const ab=card(a,'Illustration / Village and Parliament',0,0,w,h)
 river(ab,m,{path,card,G})
 pin(ab)
 let land=G.getChildren(ab.id)[0]
 pin(land)
 for(let bank of G.getChildren(land.id))pin(bank,bank.x?'MAX':'MIN')
 if(narrow){
  for(let bank of G.getChildren(land.id)){
   const right=bank.x>0
   G.updateNode(bank.id,{x:bank.x+(right?32:-32)})
  }
 }
 prop(a,{clipsContent:true})
 const sw=m?w-32:664,sh=m?56:64
 const title=txt(a,'নাগরিক সেবা',(w-(m?168:512))/2,m?17:12,m?168:512,m?'Headline/M':'Display/S',D,mid)
 pin(title,'CENTER')
 const search=pin(card(a,'Service search', (w-sw)/2,m?70:72,sw,sh,W,sh/2,'outline'),m?'STRETCH':'CENTER')
 const sx=m?16:22,bw=m?84:110,ins=m?4:8
 icon(search,'search',sx,(sh-24)/2,P,24)
 const tx=m?50:60
 pin(txt(search,'কী সেবা খুঁজছেন?',tx,(sh-(m?28:32))/2,sw-tx-bw-ins-8,m?'Body/M':'Body/L',sub))
 const go=pin(part(search,'A1.1 / Primary / Search '+bw,sw-bw-ins,ins,bw,48,P,24,null,v=>{
  txt(v,'খুঁজুন',0,10,bw,'Label/L',W,mid);row(v,0,mid)
 }),'MAX')
 const hint=narrow?'যেমন, নাম সংশোধন':'যেমন, নাম সংশোধন বা আবেদনের অবস্থা'
 pin(txt(a,hint,(w-sw)/2,m?132:146,sw,'Body/S',sub,mid),m?'STRETCH':'CENTER')
 return y+h
}


function badge(b,x,y,i,m){
 const value=['Register','Correction','Tracking','Verification'][i]
 const c=[P,'link','warning','tertiary'][i],bg=['mint-active','info-container','warning-container','lilac-icon'][i]
 const d=m?40:48,z=m?24:28
 return part(b,'A1.1 / Service icon / '+value+' / '+d,x,y,d,d,bg,12,null,o=>{
  if(i<2){
   icon(o,'description',m?6:7,m?6:7,c,z)
   const dot=m?16:18
   const stamp=card(o,i?'Edit':'Add',d-dot-(m?4:6),d-dot-(m?4:6),dot,dot,bg,dot/2)
   if(!i){
    rect(stamp,'Plus backing',1,1,dot-2,dot-2,c,dot/2)
    icon(stamp,'add',1,1,W,dot-2)
   }else icon(stamp,'edit',0,0,c,dot)
  }else icon(o,i===2?'schedule':'verified',(d-z)/2,(d-z)/2,c,z)
 })
}
function serviceGrid(p,m,narrow,k,y){
 const n=k?'মৃত্যু':'জন্ম',w=p.width,space=m?12:24
 const cell=narrow?w:m?(w-space)/2:294,hh=narrow?64:m?98:156
 const nc=narrow?1:m?2:4,nr=4/nc,rspace=narrow?8:12,top=m?52:60
 const extraHeight=m&&!narrow&&w<348?18:0
 const area=stretch(card(p,(k?'04':'03')+' / '+n+' নিবন্ধন',0,y,w,top+nr*hh+(nr-1)*rspace+extraHeight))
 const head=stretch(card(area,'Heading and category menu',0,0,w,48))
 grow(txt(head,n+' নিবন্ধন',0,m?8:4,w-108,m?'Title/M':'Headline/M',ink))
 const more=part(head,'A1.1 / '+n+' নিবন্ধনের সব সেবা',w-108,0,108,48,null,0,null,o=>{
   txt(o,'সব সেবা',0,10,76,'Label/L',P,'RIGHT');icon(o,'expand_more',84,12);row(o,8)
 })
 row(head)
 const list=stretch(card(area,'Service cards',0,top,w,area.height-top))
 const full=['নতুন '+n+' নিবন্ধন',n+' নিবন্ধন সংশোধন',n+' নিবন্ধন আবেদনের অবস্থা',n+' নিবন্ধন যাচাই']
 const names=m?[full[0],n+'সনদ সংশোধন',n+' আবেদনের অবস্থা',full[3]]:[full[0],full[1],'আবেদনের অবস্থা',full[3]]
 const copy=['প্রথমবার নিবন্ধনের আবেদন করুন',k?'নাম বা মৃত্যুর তারিখ ঠিক করুন':'নাম, জন্মতারিখ বা ঠিকানা ঠিক করুন','জমা দেওয়া আবেদনের অগ্রগতি দেখুন','নিবন্ধন নম্বর দিয়ে তথ্য মিলিয়ে দেখুন']
 for(let j=0;j<nr;j++){
  const line=stretch(card(list,'Services / Row '+(j+1),0,j*(hh+rspace),w,hh+(j===1?extraHeight:0)))
  for(let i=0;i<nc;i++){
   const q=j*nc+i,x=i*(cell+space),px=m?12:18,inner=cell-2*px
   const b=grow(card(line,full[q],x,0,cell,hh,W,16))
   elevate(b)
   if(narrow){
    badge(b,12,12,q,true)
    grow(wrap(txt(b,names[q],64,18,cell-112,'Label/L',ink)))
    icon(b,'arrow_forward',cell-36,20,'secondary')
    row(b,12,L,mid,12,12)
   }else{
    const r=stretch(card(b,'Action indicators',px,m?10:16,inner,m?40:48))
    badge(r,0,0,q,m)
    icon(r,'arrow_forward',inner-24,m?8:12,'secondary')
    row(r,0,gap)
    if(m){
      const twoLines=q===2&&p.width<348
      const title=twoLines?n+' নিবন্ধন\nআবেদনের অবস্থা':names[q]
      stretch(wrap(txt(b,title,px,58,inner,q===2?'Label/M':'Label/L',ink)))
      col(b,8,px,10)
      if(p.width<348&&j===1)prop(b,{height:116})
    }else{
      const detail=stretch(card(b,'Service and purpose',px,76,inner,64))
      stretch(wrap(txt(detail,names[q],0,0,inner,'Title/M',ink)))
      stretch(wrap(txt(detail,copy[q],0,38,inner,'Body/S',sub)))
      col(detail,6,0,0,true)
      col(b,12,px,16)
    }
   }
  }
  row(line,space)
 }
 col(list,rspace)
 col(area,top-48)
 return y+area.height
}
const quickActions=[['description','প্রয়োজনীয় কাগজপত্র'],['info','সরকারি ফি'],['location_on','নিবন্ধন কার্যালয়'],['public','প্রবাসীদের জন্য']]
function guide(p,m,narrow,y){
 const w=p.width-(m?32:192),h=m?50:68,top=m?44:52,sg=m?0:24
 const a=stretch(card(p,'05 / আবেদন প্রস্তুতি',m?16:96,y,w,top+(m?4*h:h)))
 stretch(txt(a,'আবেদনের আগে জেনে নিন',0,0,w,m?'Title/L':'Headline/S',D))
 const b=stretch(card(a,'Guidance shortcuts',0,top,w,a.height-top,m?W:null,12,m?line:null))
 quickActions.forEach(([i,s],j)=>{
   const bw=m?w:294
   const d=card(b,s,m?0:j*(bw+sg),m?j*h:0,bw,h,m?null:W,m?0:12,m?null:line)
   const c=m?pin(card(d,'Link',0,0,bw,h)):d
   icon(c,i,16,(h-24)/2,P)
   grow(txt(c,s,52,(h-28)/2,bw-104,'Label/L',ink))
   icon(c,'arrow_forward',bw-40,(h-24)/2,P)
   row(c,12,L,mid,16)
   if(m&&j<3)pin(rect(d,'Separator',16,h-1,bw-32,1,line))
   m?stretch(d):grow(d)
 })
 m?col(b,sg):row(b,sg)
 col(a,top-(m?32:36))
 return y+a.height
}
function extra(p,m,narrow,y){
 const w=p.width-(m?32:192),h=m?204:80
 const a=stretch(card(p,'06 / অন্যান্য সেবা',m?16:96,y,w,h,'mint-wash',16))
 txt(a,'অন্যান্য সেবা',m?16:24,m?14:24,m?w-32:196,'Title/M',D)
 const names=['সনদ পুনর্মুদ্রণ','আবেদনপত্র প্রিন্ট','সনদ বাতিলের নির্দেশনা']
 const xs=[256,574,892]
 for(let [j,n] of names.entries()){
   const px=m?16:xs[j],bw=m?w-32:[274,274,326][j],py=m?46+j*50:12,hh=m?50:56
   const q=card(a,n,px,py,bw,hh)
   icon(q,['refresh','print','info'][j],0,(hh-24)/2)
   grow(txt(q,n,36,(hh-28)/2,bw-72,'Label/L',D))
   icon(q,j===2?'arrow_forward':'expand_more',bw-24,(hh-24)/2,P)
   row(q,12)
   if(m)pin(q)
   if(m&&j<2)pin(rect(a,'Divider',16,py+hh-1,w-32,1,line))
   if(!m)rect(a,'Divider',px-22,24,1,32,line)
 }
 return y+h
}


function supportArea(p,m,narrow,y){
 const w=p.width-(m?32:192),fw=m?w:778,hh=narrow?72:m?54:60
 const qaHeight=48+4*hh,cw=m?w:408,ch=m?212:qaHeight,s= m?20:62
 const a=stretch(card(p,'07 / সচরাচর জিজ্ঞাসা ও সহায়তা',m?16:96,y,w,m?qaHeight+s+ch:qaHeight))
 const faq=card(a,'FAQ',0,0,fw,qaHeight)
 txt(faq,'সচরাচর জিজ্ঞাসা',0,0,fw,m?'Title/L':'Headline/S',D)
 const list=stretch(card(faq,'Questions',0,48,fw,4*hh))
 for(const [j,t] of ['জন্ম নিবন্ধন নম্বর কোথায় পাব?','সনদে ভুল থাকলে কীভাবে ঠিক করব?','মোবাইল নম্বর যুক্ত না থাকলে কী করব?','বিদেশ থেকে কীভাবে আবেদন করব?'].entries()){
  const q=stretch(card(list,'FAQ / '+t,0,j*hh,fw,hh))
  const content=pin(card(q,'Question',0,0,fw,hh-2))
  let value=t
  if(narrow&&j>0)value=['','সনদে ভুল থাকলে কীভাবে\nঠিক করব?','মোবাইল নম্বর যুক্ত না থাকলে\nকী করব?','বিদেশ থেকে কীভাবে\nআবেদন করব?'][j]
  grow(wrap(txt(content,value,0,(hh-2-(value.includes('\n')?56:28))/2,fw-36,'Label/L')))
  icon(content,'expand_more',fw-24,(hh-26)/2,sub)
  row(content,12)
  pin(rect(q,'Divider',0,hh-1,fw,1,line))
 }
 col(list)
 col(faq,m?16:12)
 const panel=card(a,'Help / Find a registration office',m?0:fw+s,m?qaHeight+s:0,cw,ch,'mint-card',16)
 const px=m?16:24,iw=cw-2*px
 const top=stretch(card(panel,'Office assistance',px,m?16:24,iw,32))
 icon(top,'help',0,2,D,28)
 grow(txt(top,'সহায়তা প্রয়োজন?',40,0,iw-40,'Title/L',D))
 row(top,12)
 const explanation=m?(narrow?'কাছের কার্যালয়ের ঠিকানা ও\nযোগাযোগের তথ্য দেখুন।':'কাছের কার্যালয়ের ঠিকানা ও\nযোগাযোগের তথ্য দেখুন।'):'আপনার এলাকার নিবন্ধন কার্যালয়ের ঠিকানা\nও যোগাযোগের তথ্য দেখুন।'
 const msg=pin(txt(panel,explanation,px,m?54:70,iw,'Body/S',sub))
 const primary=part(panel,'A1.1 / Find office / '+(m?iw:254),px,m?114:146,m?iw:254,48,P,24,null,b=>{
   const inset=(b.width-206)/2
   icon(b,'location_on',inset,12,W)
   txt(b,'নিবন্ধন কার্যালয় খুঁজুন',inset+32,10,174,'Label/L',W,mid)
   row(b,8,mid)
 })
 if(m)pin(primary)
 const help=card(panel,'Other ways to get help',px,m?162:208,m?iw:228,48)
 if(m)pin(help)
 const off=m?(iw-204)/2:0
 txt(help,'সহায়তার অন্যান্য উপায়',off,10,176,'Label/M',P,m?mid:'LEFT')
 icon(help,'arrow_forward',off+180,12)
 row(help,4,m?mid:L)
 if(m){stretch(faq);stretch(panel);col(a,s)}
 else row(a,s)
 return y+a.height
}
function foot(p,m,narrow,y){
 const w=p.width,ma=m?16:96,h=m?208:132
 const footer=stretch(card(p,'09 / রেজিস্ট্রার জেনারেলের কার্যালয়',0,y,w,h,'primary-pressed'))
 const width=w-2*ma,head=pin(card(footer,'Responsible office',ma,m?20:32,m?width:510,64))
 txt(head,'রেজিস্ট্রার জেনারেলের কার্যালয়',0,0,head.width,narrow?'Title/S':'Title/M',W)
 txt(head,'জন্ম ও মৃত্যু নিবন্ধন',0,narrow?34:38,head.width,'Body/S','secondary-container')
 col(head,6)
 const titles=['আইন ও বিধিমালা','গোপনীয়তা','প্রবেশগম্যতা','লগইন']
 const fw=m?width:588,links=card(footer,'Footer navigation',m?16:w-ma-fw,m?92:42,fw,m?96:48)
 pin(links,m?'STRETCH':'MAX')
 for(let j=0;j<(m?2:1);j++){
   const a=stretch(card(links,'Footer row '+(j+1),0,j*48,fw,48))
   const bw=(fw-16)/2
   const widths=m?[bw,bw]:[158,112,116,66],gap=m?16:(fw-452)/3
   let x=0
   for(let [i,q] of widths.entries()){
    const label=titles[j*2+i]
    const u=card(a,label,x,0,q,48)
    if(m)grow(u)
    grow(txt(u,label,0,12,q,narrow?'Label/S':'Label/M',W,m?'LEFT':'RIGHT'))
    row(u)
    x+=q+gap
   }
   row(a,gap)
 }
 col(links)
 return y+h
}
function revised(p){
 const m=p.width<600,narrow=p.width<360
 const head=header(p,m,narrow),banner=findService(p,m,narrow,head)
 const margin=m?16:96,top=m?8:20,sectionGap=m?24:36,between=m?12:20
 const main=stretch(card(p,'Citizen services and guidance',0,banner,p.width,1500))
 const services=stretch(card(main,'Birth and death registration',margin,top,p.width-2*margin,800))
 const w=main.width,ww=w-margin*2
 let y=serviceGrid(services,m,narrow,0,0)
 y=serviceGrid(services,m,narrow,1,y+between)
 prop(services,{height:y})
 col(services,between)
 y+=top+sectionGap
 y=guide(main,m,narrow,y)+sectionGap
 y=extra(main,m,narrow,y)+sectionGap
 y=supportArea(main,m,narrow,y)
 const padEnd=m?24:32
 prop(main,{height:y+padEnd})
 col(main,sectionGap,margin,top)
 prop(main,{paddingBottom:padEnd})
 const art=memorial(p,m,banner+main.height,{path,card,G})
 const h=foot(p,m,narrow,art.y+art.height)
 prop(p,{height:h,clipsContent:true})
 col(p,0,0,0,false,mid)
}
const roots=[]
for(const m of [false,true])for(const rev of [false,true]){
 const name=(rev?'Refined  ·  A1.1':'Original  ·  A1')+'  /  '+(m?'Mobile 390':'Desktop 1440')
 const p=card(page,name,(m?3120:0)+(rev?(m?454:1504):0),0,m?390:1440,2600,F)
 roots.push(p)
 if(rev)revised(p)
 else original(p,m)
}

const fig=await exportFigFile(G,{documentName:'BDRIS • Homepage A1.1'})
const round=await parseFigFile(fig.buffer.slice(fig.byteOffset,fig.byteOffset+fig.byteLength))
const all=[...round.getAllNodes()],texts=all.filter(n=>n.type==='TEXT')
const inspect=graph=>{const nodes=[...graph.getAllNodes()]
 console.log('Frames',graph.getChildren(graph.getPages()[0].id).map(n=>[n.width,n.height]))
 console.log('Nodes',Object.fromEntries([...new Set(nodes.map(n=>n.type))].map(t=>[t,nodes.filter(n=>n.type===t).length])), 'Variables',graph.variables.size,'Bindings',nodes.filter(n=>Object.keys(n.boundVariables).length).length,'Auto Layout',nodes.filter(n=>n.layoutMode!=='NONE').length,'Images',nodes.filter(n=>n.fills[0]?.imageHash).map(n=>[n.name,n.width]))}
inspect(G);inspect(round)
if(texts.some(n=>![ds.type.family.bn,ds.type.family.en].includes(n.fontFamily))||!round.images.has(sealHash)||round.getPages()[0].childIds.length!==4)throw Error('Figma round-trip validation failed')
if(all.filter(n=>n.type==='INSTANCE').some(n=>!round.getMainComponent(n.id)))throw Error('Missing component')
fs.writeFileSync(dir+'BDRIS A1 Comparison.fig',fig)
const clip=await buildFigmaClipboardHTML(roots,G)
console.log('Clipboard bytes',clip.length,'text families',[...new Set(texts.map(n=>n.fontFamily))])
const testRoots=[320,360].map(w=>{
 const o=card(page,'Responsive check / '+w,0,0,w,2300,F)
 revised(o)
 return o
})
writeReview({dir,G,roots,paths,sealPng,clip,read,testRoots})
