import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {SceneGraph} from '@open-pencil/scene-graph'
import {parseSVGPath} from './node_modules/@open-pencil/scene-graph/dist/parse-path.js'
import svgpath from 'svgpath'
import {prefetchFigmaSchema,buildFigmaClipboardHTML} from './node_modules/@open-pencil/core/dist/clipboard.js'
import {exportFigFile} from './node_modules/@open-pencil/core/dist/io/formats/fig/export/index.js'
import {parseFigFile} from './node_modules/@open-pencil/core/dist/io/formats/fig/read.js'
import {fontManager} from './node_modules/@open-pencil/core/dist/text/font/manager.js'
import {memorial} from './home-memorial.mjs'
import {shaheedMinar} from './b2-minar.mjs'
import {river,weave} from './home-bands.mjs'
import {writeReview} from './phase2-view.mjs'
import {parseFigmaClipboard,encodeFigmaClipboard} from '@open-pencil/fig/clipboard'
import {packageFile} from './phase2-package.mjs'
await prefetchFigmaSchema()
const read=x=>fs.readFileSync(x,'utf8'),ds=JSON.parse(read('../../BDRIS/tokens.json')),roles=ds.type.roles
const dir='../../Phase-2/'
fs.mkdirSync(dir,{recursive:true})
for(let [lang,family] of Object.entries(ds.type.family))for(let w of [400,500,600]){
 const buf=fs.readFileSync((lang==='bn'?'noto-sans-bengali':'roboto')+'-'+w+'.ttf')
 await fontManager.markLoaded(family,{400:'Regular',500:'Medium',600:'SemiBold'}[w],buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}
Object.assign(ds.color,{'mint-wash':'#EAF6EF','mint-card':'#DEF4EB','mint-active':'#DCF7EB','limit-wash':'#FFF4DC','lilac-icon':'#F4E8FE','change-blue':'#CBE4FF'})
const G=new SceneGraph(),page=G.getPages()[0]
const sealPng=fs.readFileSync('bd-government-seal.png')
const sealHash=createHash('sha1').update(sealPng).digest('hex')
G.images.set(sealHash,new Uint8Array(sealPng))
G.updateNode(page.id,{name:'10  /  Prototype  •  জন্ম নিবন্ধন সংশোধন'})
const P='primary',W='surface-lowest',D='on-primary-container',F='surface',ink='on-surface',sub='on-surface-variant',line='outline-variant',leaf='primary-container'
const tokens=G.createCollection('BDRIS  /  Prototype'),vars=new Map()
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
 const styleRuns=lang==='bn'?[...s.matchAll(/[?,()—]/g)].map(({index})=>({start:index,length:1,style:{fontFamily:ds.type.family.en,fontWeight:weight,fontSize:a[i]}})):[]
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
 const a=card(p,n,x,y,w,h,fill,r,border);draw(a);return a
}
function seal(p,x,y,z){G.createNode('RECTANGLE',p.id,{name:'সরকারি সিল • Government of Bangladesh',x,y,width:z,height:z,fills:[{...paint(W)[0],type:'IMAGE',imageHash:sealHash,imageScaleMode:'FIT'}]})}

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
 return part(parent,'BDRIS / Government identity / '+w,0,(parent.height-(m?52:60))/2,w,m?52:60,null,0,null,a=>{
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
 const actionsWidth=m?117:704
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
  const locate=card(u,'কার্যালয় খুঁজুন',0,0,129,48)
  icon(locate,'location_on',0,13,D,22)
  txt(locate,'কার্যালয় খুঁজুন',30,12,99,'Label/M',D)
  row(locate,8);divider(153)
  const ac=card(u,'প্রবেশগম্যতা / Accessibility options',178,0,140,48)
  icon(ac,'accessibility_new',0,12,D)
  txt(ac,'প্রবেশগম্যতা',32,12,108,'Label/M',D)
  row(ac,8)
  divider(342)
  const lang=card(u,'Language',367,0,206,48)
  const bn=card(lang,'বাংলা / Active language',0,0,92,48)
  icon(bn,'language',0,13,D,22);txt(bn,'বাংলা',32,12,60,'Label/M',D)
  rect(bn,'Active language indicator',32,38,36,2,P,1)
  const en=card(lang,'Switch to English',100,0,106,48)
  txt(en,'English',0,12,106,'Label/L',D,mid,'en')
  row(lang,8)
  divider(597)
  const sign=card(u,'লগইন',622,0,82,48)
  icon(sign,'lock',0,13,D,22);txt(sign,'লগইন',30,12,52,'Label/M',D)
  row(sign,8)
  row(u,24)
 }
 row(a,0)
}
function header(p,m,narrow,active=0){
 const H=m?116:132,ma=m?16:96,w=p.width-2*ma
 const hd=stretch(card(p,'01 / সরকারি পরিচয় ও নেভিগেশন',0,0,p.width,H,W))
 utility(hd,m,narrow)
 const b=insetBox(hd,'Brand and primary navigation',ma,48,w,H-48)
 idBlock(b,m,narrow)
 if(m){
  const wide=narrow?84:92
  const menu=card(b,'মেনু / সেবা, প্রবেশগম্যতা, সহায়তা ও প্রবাসীদের জন্য',w-wide,10,wide,48,W,24,'outline')
  icon(menu,'menu',narrow?9:13,12)
  txt(menu,'মেনু',narrow?37:41,10,38,'Label/L',P,mid)
  row(menu,4,mid)
 }else{
  const nav=card(b,'Primary navigation',w-694,18,694,48)
  let x=0
  for(let [i,[label,width]] of [['হোম',76],['জন্ম নিবন্ধন',128],['মৃত্যু নিবন্ধন',128],['সেবা নির্দেশিকা',172],['সহায়তা',110]].entries()){
   const t=card(nav,label,x,0,width,48,i!==active?null:'mint-active',24)
   if(i===3){
    txt(t,label,11,10,122,'Label/L',ink,mid)
    icon(t,'expand_more',137,12,P,24)
    row(t,4,mid)
   }else{
    txt(t,label,0,9,width,'Label/L',i===active?P:ink,mid)
    if(i===active) rect(t,'Active section indicator',(width-(i?64:30))/2,38,i?64:30,3,P,1.5)
    else row(t,0,mid)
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
 const go=pin(part(search,'A1.2 / Primary / Search '+bw,sw-bw-ins,ins,bw,48,P,24,null,v=>{
  txt(v,'খুঁজুন',0,10,bw,'Label/L',W,mid);row(v,0,mid)
 }),'MAX')
 const hint=narrow?'যেমন, নামের বানান ভুল':m?'যেমন, নামের বানান ভুল বা আবেদনের অবস্থা':'যেমন, নামের বানান ভুল, নতুন জন্ম নিবন্ধন বা আবেদনের অবস্থা'
 pin(txt(a,hint,(w-sw)/2,m?132:146,sw,'Body/S',sub,mid),m?'STRETCH':'CENTER')
 if(m) return shortcuts(p,y+h,narrow)
 return y+h
}


function badge(b,x,y,i,m){
 const value=['Register','Correction','Tracking','Verification'][i]
 const c=[P,'link','warning','tertiary'][i],bg=['mint-active','info-container','warning-container','lilac-icon'][i]
 const d=m?40:48,z=m?24:28
 return part(b,'A1.2 / Service icon / '+value+' / '+d,x,y,d,d,bg,12,null,o=>{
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
const quickActions=[['description','প্রয়োজনীয় কাগজপত্র'],['info','সরকারি ফি'],['location_on','নিবন্ধন কার্যালয় খুঁজুন'],['public','প্রবাসীদের জন্য']]
function guide(p,m,narrow,y){
 const w=p.width-(m?32:192),h=m?50:68,top=m?44:52,sg=m?0:24
 const a=stretch(card(p,'05 / আবেদন প্রস্তুতি',m?16:96,y,w,top+(m?2*h:h)))
 stretch(txt(a,'আবেদনের আগে জেনে নিন',0,0,w,m?'Title/L':'Headline/S',D))
 const b=stretch(card(a,'Guidance shortcuts',0,top,w,a.height-top,m?W:null,12,m?line:null))
 quickActions.slice(0,m?2:4).forEach(([i,s],j)=>{
   const bw=m?w:294
   const d=card(b,s,m?0:j*(bw+sg),m?j*h:0,bw,h,m?null:W,m?0:12,m?null:line)
   const c=m?pin(card(d,'Link',0,0,bw,h)):d
   icon(c,i,16,(h-24)/2,P)
   grow(txt(c,s,52,(h-28)/2,bw-104,'Label/L',ink))
   icon(c,'arrow_forward',bw-40,(h-24)/2,P)
   row(c,12,L,mid,16)
   if(m&&j<1)pin(rect(d,'Separator',16,h-1,bw-32,1,line))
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
 const primary=part(panel,'A1.2 / Find office / '+(m?iw:254),px,m?114:146,m?iw:254,48,P,24,null,b=>{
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
function home(p){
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
function button(p,x,y,w,label,symbol,kind='text',small=false){
 const filled=kind==='filled',outline=kind==='outline',text=kind==='text',h=filled?56:48
 const c=filled?W:P,role=small?'Label/M':'Label/L',lh=roles[role][1]
 return part(p,'B2.2 / '+kind+' / '+label+' / '+w,x,y,w,h,filled?P:outline?W:null,h/2,outline?'outline':null,b=>{
   const z=small?20:24,s=small?6:8,tw=text?w-(symbol?z+s:0):filled?Math.min(178,w-64):!symbol?w-16:label==='সহায়তা'?60:label==='অন্য নিবন্ধন খুঁজুন'?136:small?178:194,xx=(w-tw-(symbol?z+s:0))/2
   if(symbol&&!filled)icon(b,symbol,xx,(h-z)/2,c,z)
   txt(b,label,xx+(!filled&&symbol?z+s:0),(h-lh)/2,tw,role,c,text?'LEFT':mid)
   if(symbol&&filled)icon(b,symbol,w-xx-z,(h-z)/2,c,z)
   row(b,s,mid)
 })
}
function progress(p,m,narrow,y,step=2){
 const activeIndex=step-1
 const ma=m?16:96,w=p.width-ma*2,h=m?146:180
 const band=stretch(card(p,'02 / জন্ম নিবন্ধন সংশোধন',0,y,p.width,h,mint))
 const main=insetBox(band,'Correction and application progress',ma,0,w,h)
 button(main,0,m?0:4,136,'হোমে ফিরুন','arrow_back','text',m)
 pin(button(main,w-(m?80:132),m?0:48,m?80:132,'সহায়তা','help',m?'text':'outline',m),'MAX')
 pin(txt(main,'জন্ম নিবন্ধন সংশোধন',0,m?48:52,m?w:w-160,m?(narrow?'Headline/S':'Headline/M'):'Display/S',D))
 if(m){

   const t=pin(card(main,'Application progress',0,92,w,40))
   const span=(w-3*28-6*6-142)/3
   let x=0
   for(let i=0;i<4;i++){
    if(i){grow(rect(t,'Step connector',x,19,span,2,i<=activeIndex?P:'outline',1));x+=span+6}
    if(i<activeIndex) icon(t,'check_circle',x,6,P,28)
    else if(i===activeIndex){
      const active=card(t,'Active step '+step,x,0,142,40,leaf,20)
      const dot=card(active,'Active step',7,6,28,28,P,14)
      txt(dot,'১২৩৪'[i],0,2,28,'Label/M',W,mid);row(dot,0,mid)
      txt(active,['নিবন্ধন খুঁজুন','তথ্য সংশোধন','কাগজপত্র','যাচাই ও জমা'][i],41,8,94,'Label/M',D);row(active,6,mid)
    }else{
      const n=card(t,i===2?'কাগজপত্র':'যাচাই ও জমা',x,6,28,28,W,14,'outline')
      txt(n,'১২৩৪'[i],0,2,28,'Label/M',sub,mid);row(n,0,mid)
    }
    x+=(i===activeIndex?142:28)+6
   }
   row(t,6)
 }else{
   const rail=card(main,'Application steps',0,112,w,48)
   const items=[['নিবন্ধন খুঁজুন',184],['তথ্য সংশোধন',188],['কাগজপত্র',164],['যাচাই ও জমা দিন',226]]
   const span=(w-items.reduce((s,i)=>s+i[1],0)-6*20)/3
   let x=0
   for(let [i,[s,v]] of items.entries()){
     if(i){grow(rect(rail,'Connector '+i,x,23,span,2,i<=activeIndex?P:'outline',1));x+=span+20}
     const step=card(rail,'Step '+(i+1)+' / '+s,x,0,v,48,i===activeIndex?leaf:null,24)
     const l=i===activeIndex?16:0
     if(i<activeIndex)icon(step,'check_circle',0,8,P,32)
     else{
       const a=card(step,'Step number',l,8,32,32,i===activeIndex?P:W,16,i===activeIndex?null:'outline')
       txt(a,'১২৩৪'[i],0,2,32,'Label/L',i===activeIndex?W:sub,mid)
       row(a,0,mid)
     }
     txt(step,s,l+42,10,v-l*2-42,'Label/L',i<=activeIndex?D:sub)
     row(step,10,mid)
     x+=v+20
   }
   row(rail,20)
 }
 return y+h
}
function dropdown(p,x,y,w,label,value,heading=false,m=false){
 const role=heading?(m?'Title/M':'Headline/S'):'Label/L'
 const lh=roles[role][1],ty=lh+8
 const a=stretch(card(p,'Selection / '+label,x,y,w,ty+56))
 stretch(txt(a,label,0,0,w,role,heading?D:ink))
 const b=stretch(card(a,'Select / '+value,0,ty,w,56,W,8,'outline'))
 grow(txt(b,value,m?12:16,14,w-(m?56:64),m?'Body/S':'Body/M'))
 icon(b,'expand_more',w-(m?36:40),16,sub)
 row(b,8,L,mid,m?12:16)
 col(a,8)
 return y+a.height
}

// Mobile routes requiring assistance belong in reach before the service list.
function shortcuts(p,y,narrow){
 const w=p.width-32
 const bar=stretch(card(p,'সহায়তা ও প্রবাসী সেবা',0,y,p.width,52,W))
 const actions=pin(card(bar,'Support links',16,2,w,48))
 const sets=[['location_on',narrow?'কার্যালয়':'কার্যালয় খুঁজুন',narrow?84:124],['public',narrow?'প্রবাসী সেবা':'প্রবাসী সেবা',104],['help','সহায়তা',80]]
 const space=(w-sets.reduce((a,s)=>a+s[2],0)-2)/4
 let left=0
 for(const [i,[sym,name,width]] of sets.entries()){
   if(i){rect(actions,'Divider',left,14,1,20,line);left+=space+1}
   const b=card(actions,name,left,0,width,48)
   icon(b,sym,0,14,P,20)
   txt(b,name,24,12,width-24,'Label/M',P)
   row(b,4,mid);left+=width+space
 }
 row(actions,space,L);pin(rect(bar,'Support baseline',0,51,p.width,1,line))
 return y+52
}
function serviceGrid(p,m,narrow,k,y){
 const n=k?'মৃত্যু':'জন্ম',w=p.width,space=m?12:24
 const cell=narrow?w:m?(w-space)/2:294
 const nc=narrow?1:m?2:4,nr=4/nc,rs=narrow?8:12,top=m?52:60
 const ht=narrow?68:m?116:156
 const area=stretch(card(p,(k?'04':'03')+' / '+n+' নিবন্ধন',0,y,w,top+nr*ht+(nr-1)*rs))
 const head=stretch(card(area,'Heading and category menu',0,0,w,48))
 const morew=m?112:214
 grow(txt(head,n+' নিবন্ধন',0,m?8:4,w-morew,m?'Title/M':'Headline/M',ink))
 const category=n+' নিবন্ধনের সব সেবা'
 const more=part(head,'A1.2 / '+category+' / '+morew,w-morew,0,morew,48,null,0,null,o=>{
  txt(o,m?'আরও সেবা':category,0,10,morew-30,'Label/L',P,'RIGHT');icon(o,'expand_more',morew-24,12);row(o,6)
 })
 row(head)
 const list=stretch(card(area,'Service cards',0,top,w,area.height-top))
 const labels=['নতুন '+n+' নিবন্ধন',n+' নিবন্ধন সংশোধন',n+' নিবন্ধন আবেদনের অবস্থা',n+'সনদ যাচাই']
 const detail=['প্রথমবার নিবন্ধনের আবেদন করুন',k?'নাম বা মৃত্যুর তারিখ ঠিক করুন':'নাম, জন্মতারিখ বা ঠিকানা ঠিক করুন','আবেদন নম্বর দিয়ে অগ্রগতি দেখুন','নিবন্ধন নম্বর দিয়ে তথ্য মিলিয়ে দেখুন']
 for(let j=0;j<nr;j++){
  const r=stretch(card(list,'Service row '+(j+1),0,j*(ht+rs),w,ht))
  for(let i=0;i<nc;i++){
   const q=j*nc+i,x=i*(cell+space),px=m?12:18,inner=cell-2*px
   const b=grow(card(r,labels[q],x,0,cell,ht,W,16));elevate(b)
   if(narrow){
     badge(b,12,14,q,true)
     const title=q===2?n+' নিবন্ধন\nআবেদনের অবস্থা':labels[q]
     grow(wrap(txt(b,title,64,q===2?10:22,cell-112,'Label/M',ink)))
     icon(b,'arrow_forward',cell-36,22,'secondary')
     row(b,12,L,mid,12,10)
   }else{
    const rail=stretch(card(b,'Action indicators',px,m?10:16,inner,m?40:48))
    badge(rail,0,0,q,m)
    icon(rail,'arrow_forward',inner-24,m?8:12,'secondary')
    row(rail,0,gap)
    if(m){
     const title=[n+' নিবন্ধনের\nনতুন আবেদন',n+' নিবন্ধন\nসংশোধন',n+' নিবন্ধন\nআবেদনের অবস্থা',n+'সনদ\nযাচাই করুন'][q]
     stretch(wrap(txt(b,title,px,56,inner,'Label/L',ink)))
     col(b,6,px,10);prop(b,{paddingBottom:4})
    }else{
     const info=stretch(card(b,'Service and purpose',px,76,inner,64))
     stretch(wrap(txt(info,labels[q],0,0,inner,'Title/M',ink)))
     stretch(wrap(txt(info,detail[q],0,38,inner,'Body/S',sub)))
     col(info,6,0,0,true);col(b,12,px,16)
    }
   }
  }
  row(r,space)
 }
 col(list,rs);col(area,top-48)
 return y+area.height
}

const currentName='তাসনিম আক্তার চৌধুরী', proposedName='তাসনীম আক্তার চৌধুরী'
const fieldName='নিবন্ধিত ব্যক্তির নাম (বাংলা)'
function richName(parent,after,x,y,w,role='Title/M',highlight=true){
 const s=after?proposedName:currentName
 const node=wrap(txt(parent,s,x,y,w,role,after?D:ink))
 const needle=after?'নী':'নি'
 if(highlight)prop(node,{name:'Spelling / '+s,styleRuns:[{start:s.indexOf(needle),length:needle.length,style:{fills:paint(after?'link':'warning'),textDecoration:'UNDERLINE',fontWeight:600,fontSize:node.fontSize,fontFamily:node.fontFamily}}]})
 return node
}
const hugcol=(n,sp=0,px=0,py=0)=>col(n,sp,px,py,true)
function action(p,x,y,width,label,sym,{filled=false,out=false,small=false,colour=P,tw=null,center=false}={}){
 const h=filled?56:48,colr=filled?W:colour,z=small?20:24,s=small?6:8
 const t=tw??(width-(sym?z+s:0)),offset=center?(width-t-(sym?z+s:0))/2:0
 return part(p,'B2.2 / '+label+' / '+width,x,y,width,h,filled?P:out?W:null,h/2,out?'outline':null,b=>{
   if(sym&&!filled)icon(b,sym,offset,(h-z)/2,colr,z)
   txt(b,label,offset+(!filled&&sym?z+s:0),(h-(small?24:28))/2,t,small?'Label/M':'Label/L',colr,center?mid:'LEFT')
   if(filled&&sym)icon(b,sym,width-offset-z,(h-z)/2,colr,z)
   row(b,s,center?mid:L)
 })
}
function record(p,m,narrow,x,y,w){
 const px=m?(narrow?12:16):24,iw=w-px*2
 const h=m?140:116
 const a=stretch(card(p,'03 / নির্বাচিত নিবন্ধন ও যাচাই',x,y,w,h,W,16,line))
 const person=card(a,'Selected record',px,m?12:14,m?iw:378,88)
 const group=stretch(card(person,'Selected birth registration',0,0,person.width,24))
 icon(group,'check_circle',0,1,P,22)
 grow(txt(group,'নির্বাচিত জন্ম নিবন্ধন',28,0,group.width-28,'Label/M',P));row(group,6)
 stretch(richName(person,false,0,28,person.width,'Title/M',false))
 const meta=stretch(card(person,'Registration number ending in ৪৫৬৭',0,64,person.width,m?48:24))
 const number=m?(narrow?'শেষ ৪ অঙ্ক  ৪৫৬৭':'নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭'):'জন্ম নিবন্ধন নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭'
 grow(txt(meta,number,0,m?12:0,m?iw-130:meta.width,'Label/M',sub))
 if(m)action(meta,iw-122,0,122,'নিবন্ধন বদলান',null,{small:true,out:true,center:true})
 row(meta,8,L)
 prop(person,{height:m?112:88})
 hugcol(person,4)
 if(m){
  stretch(person);prop(a,{height:136});hugcol(a,0,px,12)
 }else{
  rect(a,'Divider',426,20,1,76,line)
  const v=card(a,'Verification and missing contact details',451,14,489,88)
  const first=stretch(card(v,'Verification channels',0,0,489,28))
  icon(first,'shield',0,2,P)
  grow(txt(first,'যাচাইয়ের জন্য যা লাগবে',32,0,457,'Title/S',D))
  row(first,8)
  stretch(txt(v,'দেশে নিবন্ধন করলে মোবাইল নম্বর আর বাংলাদেশ মিশনে নিবন্ধন\nকরলে ইমেইল যুক্ত থাকতে হবে।',0,32,489,'Body/M',sub))
  hugcol(v,4)
  action(a,w-px-214,34,214,'অন্য নিবন্ধন খুঁজুন','search',{out:true,tw:148,center:true})
  row(a,0,gap,mid,px)
 }
 return y+a.height
}
function requirements(parent,x,y,w,narrow){
 const a=stretch(card(parent,'যাচাই / দেশে ও বিদেশে',x,y,w,124,mint,14))
 const px=narrow?12:16,iw=w-2*px
 const message=narrow?'যাচাইয়ের জন্য দেশে মোবাইল নম্বর\nআর বাংলাদেশ মিশনে ইমেইল যুক্ত\nথাকতে হবে।':'যাচাইয়ের জন্য দেশে মোবাইল নম্বর আর\nবাংলাদেশ মিশনে ইমেইল যুক্ত থাকতে হবে।'
 const th=narrow?78:52
 const g=stretch(card(a,'Verification requirement',px,12,iw,th))
 icon(g,'shield',0,2,P,22)
 grow(wrap(txt(g,message,30,0,iw-30,'Body/S',ink)))
 row(g,8,L,L);prop(g,{counterAxisSizing:'HUG'})
 const b=stretch(card(a,'Help for unlinked accounts',px,12+th,iw,48))
 grow(txt(b,'যুক্ত নেই?',0,12,iw-146,'Label/M',sub))
 action(b,iw-138,0,138,'কার্যালয় খুঁজুন','location_on',{small:true})
 row(b,8)
 const h=12+th+48+2
 prop(a,{height:h});hugcol(a,0,px,12);prop(a,{paddingBottom:2})
 return y+h
}
function limit(parent,x,y,w,m,narrow){
 const px=m?12:18,iw=w-px*2-32
 const a=stretch(card(parent,'চারবার আবেদনের সীমা',x,y,w,74,'limit-wash',12))
 icon(a,'info',px,12,'warning',22)
 const b=grow(card(a,'Limit and advice',px+32,12,iw,50))
 stretch(txt(b,'সর্বোচ্চ ৪ বার আবেদন করা যায়।',0,0,iw,m?'Label/M':'Label/L','on-warning-container'))
 stretch(txt(b,narrow?'সব ভুল একসঙ্গে যোগ করুন।':'সব ভুল একই আবেদনে যোগ করুন।',0,m?24:28,iw,'Body/S','on-warning-container'))
 hugcol(b)
 prop(a,{height:m?74:78});prop(b,{height:m?50:54})
 row(a,10,L,L,px,12)
 return y+a.height
}

function comparison(parent,m,narrow,x,y,w){
 const pair=stretch(card(parent,'সনদে থাকা নাম ও প্রস্তাবিত নাম',x,y,w,240))
 let ty=0
 for(let i=0;i<2;i++){
   const title=stretch(card(pair,i?'New name':'Current name',0,ty,w,28))
   if(!i)icon(title,'lock',0,4,sub,20)
   grow(txt(title,i?'প্রস্তাবিত নাম':'সনদে থাকা নাম',i?0:26,0,w-(i?0:26),'Label/L',i?P:sub))
   row(title,6)
   const box=stretch(card(pair,i?'Proposed name / editable':'Registered name / read only',0,ty+34,w,56,i?W:'surface-low',8,i?P:null))
   if(i)prop(box,{strokes:[{...paint(P)[0],align:'INSIDE',weight:2}]})
   const px=narrow?12:16
   const name=stretch(richName(box,!!i,px,12,w-px*2))
   hugcol(box,0,px,12)
   ty+=96
 }
 const tip=stretch(txt(pair,'প্রমাণপত্রের সঙ্গে বানান মিলিয়ে নিন।',0,ty,w,'Body/S',sub))
 prop(pair,{height:ty+26});hugcol(pair,6)
 return y+pair.height
}
function summaryCard(parent,m,narrow,x,y,w){
 const px=m?(narrow?12:16):24,iw=w-px*2,sp=m?6:10
 const a=stretch(card(parent,'সংশোধনের সারসংক্ষেপ / ১টি',x,y,w,320,m?mint:W,16,m?null:line))
 const pt=m?8:18
 let ty=pt
 const heading=stretch(card(a,'Correction count and review',px,ty,iw,m?48:36))
 const label=narrow?'সারসংক্ষেপ':'সংশোধনের সারসংক্ষেপ'
 const extra=m?74:56
 grow(txt(heading,label,0,m?10:0,iw-extra,m?'Title/S':'Headline/S',D))
 const count=card(heading,'Number of changes',iw-extra+8,m?10:4,m?36:48,28,leaf,14)
 txt(count,'১টি',0,2,count.width,'Label/M',D,mid);row(count,0,mid)
 if(m)icon(heading,'expand_less',iw-22,13,P,22)
 row(heading,8)
 ty+=heading.height+sp
 stretch(txt(a,fieldName,px,ty,iw,m?'Label/M':'Label/L',sub))
 ty+=(m?24:28)+sp
 if(!m){
  const b=stretch(card(a,'Compare full spellings',px,ty,iw,68))
  const half=(iw-48)/2
  for(let i=0;i<2;i++){
    const block=grow(card(b,i?'Proposed change':'Original record',i?half+48:0,0,half,62))
    stretch(txt(block,i?'প্রস্তাবিত নাম':'সনদে থাকা নাম',0,0,half,'Label/M',i?P:sub))
    stretch(richName(block,!!i,0,30,half))
    hugcol(block,6)
    if(!i)icon(b,'arrow_forward',half+12,19,P)
  }
  row(b,12,L,L);prop(b,{primaryAxisSizing:'FIXED',counterAxisSizing:'HUG',height:62})
  ty+=62+sp
 }else{
   for(let i=0;i<2;i++){
    const b=stretch(card(a,i?'Proposed change':'Original record',px,ty,iw,28))
    txt(b,i?'প্রস্তাবিত':'সনদে',0,2,56,'Label/M',sub)
    grow(richName(b,!!i,64,0,iw-64,'Title/S'))
    row(b,8,L,L);prop(b,{counterAxisSizing:'HUG'})
    ty+=28+sp
   }
 }
 const reason=stretch(card(a,'Reason for correction',px,ty,iw,28))
 grow(txt(reason,'সংশোধনের কারণ',0,2,iw-102,'Label/M',sub))
 txt(reason,'বানান ভুল',iw-94,0,94,'Label/L',ink,'RIGHT')
 row(reason,8);ty+=28+sp
 stretch(rect(a,'Divider',px,ty,iw,1,line));ty+=1+sp
 const opts=stretch(card(a,'Edit or remove correction',px,ty,iw,48))
 const left=m?132:172,right=m?96:112
 action(opts,0,0,left,'সম্পাদনা করুন','edit',{small:m})
 action(opts,iw-right,0,right,'বাদ দিন','close',{small:m,colour:'error'})
 row(opts,0,gap)
 ty+=48+(m?4:12)
 prop(a,{height:ty});hugcol(a,sp,px,pt);prop(a,{paddingBottom:m?4:12})
 return y+ty
}
function nextStep(p,m,narrow,x,y,w){
 const px=m?0:0
 const a=stretch(card(p,'কাগজপত্র / What to prepare',x,y,w,166))
 const rule=stretch(card(a,'Proof for the next step',px,0,w,110))
 const top=stretch(card(rule,'Proof of correct spelling',0,0,w,28))
 icon(top,'description',0,3,P,22)
 grow(txt(top,m?'প্রমাণপত্রের ছবি প্রস্তুত রাখুন':'সঠিক নামের প্রমাণপত্রের ছবি প্রস্তুত রাখুন',30,0,w-30,'Label/L',D));row(top,8)
 let ty=32
 if(m){
   const ex=stretch(card(rule,'Accepted image formats and limit',0,ty,w,52))
   stretch(txt(ex,'JPG, JPEG, PNG',0,0,w,'Label/L',sub,'LEFT','en'))
   stretch(txt(ex,'প্রতি ছবি সর্বোচ্চ ২ মেগাবাইট',0,26,w,'Body/S',sub))
   hugcol(ex,2);ty+=52+4
   action(rule,0,ty,w,'কোন প্রমাণপত্র লাগবে?','help',{small:true})
   ty+=48
 }else{
   const ex=stretch(card(rule,'Accepted image formats and limit',0,ty,w,28))
   txt(ex,'JPG, JPEG, PNG',0,2,126,'Label/L',sub,'LEFT','en')
   rect(ex,'Divider',138,4,1,20,line)
   grow(txt(ex,'প্রতি ছবি সর্বোচ্চ ২ মেগাবাইট',151,0,w-151,'Body/M',sub))
   row(ex,12);ty+=28
 }
 prop(rule,{height:ty});hugcol(rule,4)
 const sp=m?8:20
 const nav=stretch(card(a,'পরের ধাপ',0,ty+sp,w,56))
 if(!m)action(nav,0,4,264,'কোন প্রমাণপত্র লাগবে?','help')
 const bw=m?w:274
 action(nav,w-bw,0,bw,'পরের ধাপ — কাগজপত্র','arrow_forward',{filled:true,tw:176,center:true})
 row(nav,0,gap)
 ty+=sp+56
 prop(a,{height:ty});hugcol(a,sp)
 return y+ty
}
function editForm(p,m,narrow,x,y,w){
 const pad=m?(narrow?12:16):32,iw=w-2*pad,top=m?16:28,sp=m?16:20
 const a=stretch(card(p,'04 / তথ্য সংশোধন',x,y,w,1100,W,m?20:24,line))
 let ty=dropdown(a,pad,top,iw,'কী সংশোধন করবেন?',fieldName,true,m)
 ty=comparison(a,m,narrow,pad,ty+sp,iw)
 ty=dropdown(a,pad,ty+sp,iw,'সংশোধনের কারণ','বানান ভুল',false,m)
 if(m)ty=limit(a,pad,ty+sp,iw,m,narrow)
 const more=stretch(card(a,'Add field or change address',pad,ty+sp,iw,m?100:48))
 const bw=m?iw:284
 action(more,0,0,bw,'আরও তথ্য সংশোধন করুন','add',{small:m,out:true,tw:m?174:196,center:true})
 const addr=card(more,'ঠিকানা / জন্মস্থান, স্থায়ী বা বর্তমান',m?0:bw+18,m?52:0,m?iw:iw-bw-18,48)
 icon(addr,'check_box_outline_blank',0,12,P)
 grow(txt(addr,'ঠিকানাও সংশোধন করতে চাই',32,m?12:10,addr.width-32,m?'Label/M':'Label/L',ink))
 row(addr,8)
 if(m)col(more,4);else row(more,18)
 ty+=sp+more.height
 if(m)ty=summaryCard(a,m,narrow,pad,ty+sp,iw)
 else{stretch(rect(a,'Divider',pad,ty+sp,iw,1,line));ty+=sp+1}
 ty=nextStep(a,m,narrow,pad,ty+sp,iw)
 prop(a,{height:ty+top});hugcol(a,sp,pad,top)
 return y+a.height
}
function helpPanel(p,x,y,w){
 const px=24,iw=w-48
 const a=stretch(card(p,'সহায়তা ও নির্দেশনা',x,y,w,302,'mint-card',16))
 const head=stretch(card(a,'Need help?',px,20,iw,32))
 icon(head,'help',0,3,D,26);grow(txt(head,'সহায়তা প্রয়োজন?',36,0,iw-36,'Title/M',D));row(head,10)
 stretch(txt(a,'মোবাইল নম্বর বা ইমেইল যুক্ত না থাকলে সংশ্লিষ্ট নিবন্ধন\nকার্যালয়ে যোগাযোগ করুন।',px,62,iw,'Body/M',ink))
 action(a,px,128,iw,'নিবন্ধন কার্যালয় খুঁজুন','location_on')
 stretch(rect(a,'Divider',px,186,iw,1,line))
 action(a,px,197,iw,'প্রবাসীদের জন্য নির্দেশনা','public')
 action(a,px,255,iw,'বাবা বা মায়ের নাম সংশোধনের নিয়ম','help')
 prop(a,{height:319});hugcol(a,10,px,20);prop(a,{paddingBottom:16})
 return y+a.height
}
function finalReview(p,m,narrow,x,y,w){
 const pad=m?12:20,iw=w-2*pad
 const msg=m?'কোড দিয়ে পরিচয় যাচাই করুন।\nজমা দেওয়ার আগে সব তথ্য মিলিয়ে নিন।':'আবেদনকারীর তথ্য দিন। কোড দিয়ে পরিচয় যাচাই করুন।\nজমা দেওয়ার আগে সব সংশোধন আবার মিলিয়ে নিন।'
 const h=16+28+6+msg.split('\n').length*(m?26:28)+16
 const a=stretch(card(p,'Review guidance / Step 4',x,y,w,h,'surface-low',16))
 const head=stretch(card(a,'Review before submitting',pad,16,iw,28))
 icon(head,'visibility',0,2,P)
 grow(txt(head,'শেষ ধাপে যাচাই ও জমা',32,0,iw-32,'Title/S',D));row(head,8)
 stretch(txt(a,msg,pad,50,iw,m?'Body/S':'Body/M',sub));hugcol(a,6,pad,16)
 return y+h
}
function correction(p){
 const m=p.width<600,narrow=p.width<360,ma=m?16:96,w=p.width-ma*2
 const start=progress(p,m,narrow,header(p,m,narrow,1))
 const top=m?12:24,between=m?12:20
 const area=stretch(card(p,'Correction application',0,start,p.width,1900))
 let ty=record(area,m,narrow,ma,top,w)
 if(m)ty=requirements(area,ma,ty+between,w,narrow)
 const grid=stretch(card(area,'Editing and guidance',ma,ty+between,w,1400))
 const lw=m?w:712,rw=w-lw-32
 const left=grow(card(grid,'Edit and continue',0,0,lw,1100))
 let t=m?-between:limit(left,0,0,lw,m,narrow)
 t=editForm(left,m,narrow,0,t+between,lw)
 if(m){
  t=finalReview(left,m,narrow,0,t+between,w)
  const help=stretch(card(left,'সহায়তা ও নির্দেশনা',0,t+between,w,97))
  action(help,8,0,w-16,'প্রবাসীদের জন্য নির্দেশনা','public',{small:true})
  rect(help,'Divider',8,48,w-16,1,line)
  action(help,8,49,w-16,'বাবা বা মায়ের নাম সংশোধনের নিয়ম','help',{small:true})
  t+=between+97
 }
 prop(left,{height:t});hugcol(left,between)
 if(!m){
  const aside=card(grid,'05 / Summary and help',lw+32,0,rw,800)
  let h=summaryCard(aside,m,narrow,0,0,rw)
  h=helpPanel(aside,0,h+between,rw)
  h=finalReview(aside,false,false,0,h+between,rw)
  prop(aside,{height:h});hugcol(aside,between)
  t=Math.max(t,h)
 }
 prop(grid,{height:t});row(grid,32,L,L);prop(grid,{counterAxisSizing:'HUG'})
 const height=ty+between+t+(m?16:32)
 prop(area,{height});hugcol(area,between,ma,top)
 prop(area,{paddingBottom:m?16:32})
 const art=shaheedMinar(p,m,start+height,{path,card,G})
 const h=foot(p,m,narrow,art.y+art.height)
 prop(p,{height:h,clipsContent:true})
 col(p,0,0,0,true,mid)
}

// Each viewport is a new top-level Figma frame. The original four exports are never opened for writing.
const roots=[],meta={},jumps=new Map(),active=new Map()
const menus=['search','menu','help','proof','empty','badfile','remove','change','abandon','field','more','why','otpHelp']
let device='',m=false,Wd=0,Ht=0,current='',topFrame
function openFrame(id,title,number,isSheet=false,height=0){
 current=device+id
 const ww=isSheet?(m?358:500):Wd
 const left=96+number*(m?494:1552)
 const top=(m?1800:96)+(isSheet?(m?964:1020):0)
 const a=card(page,device+'  /  '+String(number+1).padStart(2,'0')+'  /  '+title,left,top,ww,height||Ht,isSheet?W:F,isSheet?24:0)
 roots.push(a);active.set(current,a);topFrame=a
 meta[current]={id:a.id,width:ww,height:a.height,sheet:isSheet,title:a.name,start:id==='home',flow:device}
 return a
}
function closeFrame(a){
 if(!meta[current].sheet){
  meta[current].content=a.height
  prop(a,{height:Ht,clipsContent:true,primaryAxisSizing:'FIXED'})
  meta[current].height=Ht
 }
}
function link(n,to,mode='NAVIGATE',label=null){
 if(!n)throw Error('missing target '+current+' to '+to)
 if(jumps.has(n.id))throw Error('duplicate '+n.name+' / '+current)
 jumps.set(n.id,{from:current,to:to==='close'?'close':device+to,mode,label:label||n.name})
 return n
}
function layers(p){
 const all=[]
 for(const c of G.getChildren(p.id)){if(c.type==='FRAME')all.push(c);all.push(...layers(c))}
 return all
}
function match(p,pattern,to,mode='NAVIGATE',required=true){
 const ns=layers(p).filter(n=>pattern.test(n.name))
 if(!ns.length&&required)throw Error('missing '+pattern+' on '+current)
 for(let n of ns)if(!jumps.has(n.id))link(n,to,mode)
}
function controls(p,id){
 const overlay=(q,t)=>match(p,q,t,'OVERLAY',false)
 overlay(/^মেনু \/|^জন্ম নিবন্ধন$|^সেবা নির্দেশিকা$|^A1.2 \/ জন্ম নিবন্ধনের সব সেবা/,'menu')
 overlay(/^সহায়তা$|\/ সহায়তা \/|^কার্যালয় খুঁজুন$|^নিবন্ধন কার্যালয় খুঁজুন$|^A1.2 \/ Find office|^Other ways to get help|^প্রবাসী সেবা$|^প্রবাসীদের জন্য$|\/ প্রবাসীদের জন্য |\/ বাবা বা মায়ের|\/ নিবন্ধন কার্যালয় খুঁজুন|\/ কার্যালয় খুঁজুন/,'help')
 overlay(/^প্রয়োজনীয় কাগজপত্র$|\/ কোন প্রমাণপত্র লাগবে/,'proof')
 if(id!=='home'){
  const dirty=['edit','document','file','review','verify','ready'].includes(id)
  match(p,/^হোম$|\/ হোমে ফিরুন \/|^BDRIS \/ Government identity/,dirty?'abandon':'home',dirty?'OVERLAY':'NAVIGATE',false)
 }
}
function makeHome(){
 const p=openFrame('home','A1.2 • নাগরিক সেবা',0)
 home(p)
 match(p,/^জন্ম নিবন্ধন সংশোধন$/,'lookup')
 match(p,/^Service search$/,'search','OVERLAY')
 match(p,/^FAQ \/ সনদে ভুল/,'menu','OVERLAY')
 match(p,/^FAQ \/ (মোবাইল|বিদেশ|জন্ম)/,'help','OVERLAY')
 controls(p,'home')
 closeFrame(p)
}
function get(p,re){return layers(p).find(s=>re.test(s.name))}
function makeEdit(empty=false){
 const id=empty?'before':'edit'
 const p=openFrame(id,empty?'02 • নাম লিখুন':'B2.2 • তথ্য সংশোধন',empty?3:4)
 correction(p)
 if(empty){
  const vals=[...function* walk(a){for(const n of G.getChildren(a.id)){yield n;yield* walk(n)}}(p)]
  for(let n of vals.filter(n=>n.type==='TEXT')){
   const settext=(s,role='Body/M')=>prop(n,{text:s,name:s,styleRuns:[],fontSize:roles[role][0],fontWeight:roles[role][4],fills:paint(sub)})
   if(n.text===proposedName)settext(n.width>=240?'সঠিক নাম লিখুন':'এখনও লেখা হয়নি','Body/S')
   if(n.text==='বানান ভুল')settext(n.width>110?'কারণ বেছে নিন':'বাকি আছে','Body/S')
   if(n.text==='১টি')settext('০টি','Label/M')
   if(n.text==='প্রমাণপত্রের সঙ্গে বানান মিলিয়ে নিন।')settext('নমুনা নাম বসাতে ঘরে চাপ দিন।','Body/S')
   if(n.text==='পরের ধাপ — কাগজপত্র')settext('নমুনা সংশোধন বসান','Label/L'),prop(n,{fills:paint(W)})
  }
 }
 controls(p,id)
 match(p,/নিবন্ধন বদলান \/|অন্য নিবন্ধন খুঁজুন \/|^Step 1 \//,'change','OVERLAY',false)
 match(p,/^Proposed name \/ editable|\/ সম্পাদনা করুন \//,empty?'edit':'field',empty?'PRESERVE':'OVERLAY')
 match(p,/^Select \/ বানান ভুল/,'why','OVERLAY')
 match(p,/^Select \/ নিবন্ধিত/,'field','OVERLAY')
 match(p,/\/ বাদ দিন \//,empty?'field':'remove','OVERLAY')
 match(p,/\/ আরও তথ্য সংশোধন|^ঠিকানা \//,'more','OVERLAY')
 match(p,/\/ পরের ধাপ — কাগজপত্র \//,empty?'edit':'document',empty?'PRESERVE':'NAVIGATE')
 closeFrame(p)
}
function screen(id,title,step,num){
 const p=openFrame(id,title,num)
 const top=progress(p,m,false,header(p,m,false,1),step)
 const x=m?16:96,w=m?358:1248,px=m?16:32
 const paper=stretch(card(p,'প্রধান অংশ',0,top,Wd,600))
 const form=card(paper,'Form / '+title,x,m?16:28,m?w:712,568,W,m?20:24,line)
 const iw=form.width-px*2,gy=m?16:28
 let y=gy
 const place=(h,sp=12)=>{let t=y;y+=h+sp;return t}
 const titleRow=(s)=>txt(form,s,px,place(m?32:40,8),iw,m?'Title/L':'Headline/M',D)
 const body=(s,c=sub,sp=16)=>txt(form,s,px,place(s.split('\n').length*26,sp),iw,'Body/S',c)
 function pill(sym,t,bg=mint,fg=D){
   const h=24+26*t.split('\n').length
   const b=card(form,'Guidance / '+t,px,place(h,16),iw,h,bg,12)
   icon(b,sym,12,13,fg,22);grow(txt(b,t,44,12,iw-56,'Body/S',fg));row(b,10,L,L,12,12)
   return b
 }
 function field(label,value,iconName,to,mode,blank=false,colour=null){
   const holder=card(form,label,px,place(88,16),iw,88)
   stretch(txt(holder,label,0,0,iw,'Label/L',ink))
   const box=stretch(card(holder,'Field / '+label,0,34,iw,54,blank?W:'surface-low',9,colour||'outline'))
   grow(txt(box,value,14,13,iw-64,'Body/M',blank?sub:ink))
   icon(box,iconName,iw-38,15,P)
   row(box,12,L,mid,14);col(holder,6)
   if(to)link(box,to,mode,label)
   return box
 }
 function primary(s,to,mode='NAVIGATE',sym='arrow_forward'){
   const h=place(56,12),bw=m?iw:316
   return link(action(form,px+iw-bw,h,bw,s,sym,{filled:true,tw:bw-72,center:true}),to,mode,s)
 }
 function secondary(s,to,mode='NAVIGATE',sym='arrow_back'){
   return link(action(form,px,place(48,10),iw,s,sym,{small:m,tw:m?244:360}),to,mode,s)
 }
 function item(k,v,sym='check_circle',cross=false){
  const box=card(form,'Review / '+k,px,place(72,10),iw,72,'surface-low',12)
  icon(box,sym,12,22,P,26)
  const x=grow(card(box,'Details',50,8,iw-62,56))
  stretch(txt(x,k,0,0,x.width,'Label/M',sub))
  if(cross)stretch(richName(x,v===proposedName,0,24,x.width,'Title/S'))
  else stretch(txt(x,v,0,24,x.width,'Title/S',ink))
  col(x,0);row(box,12,L,mid,12)
  return box
 }
 function finish(sideTitle,lines,sym='shield'){
   const height=y-10+gy
   prop(form,{height})
   let content=height
   if(!m){
     const aside=card(paper,'এই ধাপে যা লাগবে',840,28,504,300,'mint-card',20)
     icon(aside,sym,24,24,P,28)
     txt(aside,sideTitle,64,22,416,'Title/L',D)
     let at=72
     for(let s of lines){let n=txt(aside,s,24,at,456,'Body/M',ink);at+=n.height+14}
     rect(aside,'Divider',24,at+2,456,1,line)
     link(action(aside,24,at+12,456,'সহায়তা নিন','help',{tw:320}),'help','OVERLAY')
     prop(aside,{height:at+76})
     content=Math.max(height,aside.height)
   }
   const h=content+(m?36:60)
   prop(paper,{height:h})
   const art=shaheedMinar(p,m,top+h,{path,card,G})
   const bottom=foot(p,m,false,art.y+art.height)
   prop(p,{height:bottom});col(p,0,0,0,false,mid)
   controls(p,id)
   if(step>1)match(p,/^Step 2 \//,'edit','NAVIGATE',false)
   if(step===4)match(p,/^Step 3 \//,'file','NAVIGATE',false)
   closeFrame(p)
 }
 return {p,form,px,iw,place,titleRow,body,pill,field,primary,secondary,item,finish}
}
function lookup(state){
 const id=['lookup','invalid','found'][state],filled=state===2,bad=state===1
 const {titleRow,body,pill,field,primary,secondary,finish}=screen(id,['01 • নিবন্ধন খুঁজুন','01 • অসম্পূর্ণ তথ্য','01 • নমুনা নিবন্ধন'][state],1,state===0?1:state===1?12:2)
 titleRow('জন্ম নিবন্ধন খুঁজুন')
 body(m?'সনদে থাকা ১৭ অঙ্কের নম্বর ও জন্মতারিখ দিন।':'সনদে থাকা ১৭ অঙ্কের জন্ম নিবন্ধন নম্বর ও জন্মতারিখ দিয়ে নিবন্ধন খুঁজুন।')
 pill('info',m?'এটি একটি নমুনা। নিজের তথ্য দেবেন না।\nঘরে চাপ দিলে নমুনা তথ্য বসবে।':'এটি একটি নমুনা। নিজের তথ্য দেবেন না। নমুনা তথ্য বসাতে যেকোনো ঘরে চাপ দিন।')
 field('জন্ম নিবন্ধন নম্বর',filled?'০০০০ ০০০০ ০০০০ ০৪৫৬৭':'১৭ অঙ্কের নম্বর','description',filled?null:'found','PRESERVE',!filled,bad?'error':null)
 field('জন্মতারিখ',filled?'০১ জানুয়ারি ২০০০':'দিন, মাস, বছর','calendar_today',filled?null:'found','PRESERVE',!filled,bad?'error':null)
 if(bad)body('নম্বর ও জন্মতারিখ দুটোই দিন।','error',12)
 primary('নিবন্ধন খুঁজুন',filled?'before':bad?'found':'invalid',filled?'NAVIGATE':'PRESERVE','search')
 secondary(filled?'তথ্য মুছুন':'নমুনা তথ্য বসান',filled?'lookup':'found','PRESERVE',filled?'refresh':'add')
 finish('নিবন্ধন নম্বর কোথায় পাব?',['জন্মসনদে নামের ওপরে ১৭ অঙ্কের জন্ম নিবন্ধন নম্বর দেখুন।','নম্বর বা জন্মতারিখ না মিললে সনদের সঙ্গে মিলিয়ে নিন।','দেশে নিবন্ধন করলে মোবাইল নম্বর আর বাংলাদেশ মিশনে\nনিবন্ধন করলে ইমেইল যুক্ত থাকতে হবে।'],'description')
}
function documents(added){
 const {form,iw,px,place,titleRow,body,pill,primary,secondary,item,finish}=screen(added?'file':'document',added?'03 • ছবি যোগ হয়েছে':'03 • প্রমাণপত্র',3,added?6:5)
 titleRow('প্রমাণপত্র যোগ করুন')
 body(m?'প্রস্তাবিত নামের সঙ্গে মেলে এমন প্রমাণপত্রের\nস্পষ্ট ছবি দিন।':'প্রস্তাবিত নামের সঙ্গে মেলে এমন প্রমাণপত্রের স্পষ্ট ছবি দিন।')
 item('প্রস্তাবিত নাম',proposedName,'edit',true)
 const file=card(form,'নমুনা ছবি',px,place(148,12),iw,148,added?mint:W,14,added?P:'outline')
 icon(file,added?'check_circle':'description',iw/2-18,16,P,36)
 txt(file,added?'নমুনা ছবি যোগ হয়েছে':'নমুনা ছবি যোগ করুন',8,60,iw-16,'Title/S',D,mid)
 if(added)txt(file,'sample.jpg   /   340 KB',8,96,iw-16,'Label/L',sub,mid,'en')
 else txt(file,'JPG, JPEG, PNG',8,96,iw-16,'Label/L',sub,mid,'en')
 if(!added)link(file,'file','PRESERVE')
 body('প্রতি ছবি সর্বোচ্চ ২ মেগাবাইট।')
 if(added)secondary('ছবি বাদ দিন','document','PRESERVE','close')
 else secondary('কোন প্রমাণপত্র লাগবে?','proof','OVERLAY','help')
 primary('যাচাই করতে এগিয়ে যান',added?'review':'badfile',added?'NAVIGATE':'OVERLAY')
 secondary('তথ্য সংশোধনে ফিরুন','edit')
 finish('ছবি যোগ করার আগে',['ছবির সব লেখা যেন পড়া যায়। চারপাশ কেটে গেছে কি না\nদেখে নিন।','এই নমুনায় কোনো ব্যক্তিগত ছবি আপলোড করা হয় না।\nছবির জায়গায় চাপ দিলে একটি নমুনা ছবি যোগ হবে।'],'description')
}
function review(i){
 const {titleRow,body,pill,field,primary,secondary,item,finish}=screen(['review','verify','ready'][i],['04 • আবেদন যাচাই','04 • নমুনা কোড','04 • জমা দেওয়ার আগে'][i],4,i+7)
 titleRow('আবেদন মিলিয়ে নিন')
 body('নিবন্ধন নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭')
 item('সনদে থাকা নাম',currentName,'lock',true)
 item('প্রস্তাবিত নাম',proposedName,'edit',true)
 item('সংশোধনের কারণ','বানান ভুল','description')
 secondary('সংশোধন বদলান','edit','NAVIGATE','edit')
 item('প্রমাণপত্র','নমুনা ছবি যুক্ত আছে','check_circle')
 secondary('প্রমাণপত্র বদলান','file','NAVIGATE','description')
 pill('shield',m?'নিজের জন্য নমুনা আবেদন।\nকোনো আসল কোড পাঠানো হবে না।':'নমুনা আবেদনকারী নিজেই আবেদন করছেন। কোনো আসল কোড পাঠানো হবে না।')
 if(i>0){
   field('নমুনা যাচাই কোড',i===1?'নমুনা কোড বসাতে চাপ দিন':'১২৩৪৫৬',i===1?'lock':'check_circle',i===1?'ready':null,'PRESERVE',i===1)
 }
 if(i===2)body('এটি একটি নমুনা। কোনো তথ্য জমা হবে না।',P)
 primary(['নমুনা কোড নিন','নমুনা কোড বসান','নমুনা আবেদন জমা দিন'][i],['verify','ready','done'][i],i===2?'NAVIGATE':'PRESERVE',i===2?'check_circle':'arrow_forward')
 if(i)secondary('কোড নিয়ে সহায়তা','otpHelp','OVERLAY','help')
 else secondary('আগের ধাপে ফিরুন','file')
 finish('জমা দেওয়ার আগে',['নাম, বানান ও প্রমাণপত্র ভালোভাবে মিলিয়ে নিন। ভুল থাকলে\nআগের ধাপে ফিরে সংশোধন করুন।','এটি একটি নমুনা। এখানে কোনো সরকারি আবেদন তৈরি হবে না।'],'visibility')
}

function done(){
 const p=openFrame('done','সম্পন্ন • নমুনা আবেদন',10)
 const top=header(p,m,false,1)
 const cp=card(p,'Completion',0,top,Wd,m?554:500)
 const w=m?358:688,box=card(cp,'নমুনা আবেদন সম্পন্ন',(Wd-w)/2,32,w,434,W,24,line)
 const pad=m?16:36,iw=w-2*pad
 const mark=card(box,'Success',w/2-36,28,72,72,leaf,36)
 icon(mark,'check_circle',12,12,P,48)
 txt(box,'নমুনা আবেদন সম্পন্ন',pad,114,iw,m?'Headline/S':'Headline/M',D,mid)
 txt(box,m?'এটি একটি অনুশীলন। কোনো তথ্য\nসরকারি দপ্তরে পাঠানো হয়নি।':'এটি একটি অনুশীলন। কোনো তথ্য সরকারি দপ্তরে পাঠানো হয়নি।',pad,166,iw,'Body/M',sub,mid)
 const info=card(box,'Sample reference',pad,232,iw,72,mint,12)
 txt(info,'নমুনা আবেদন নম্বর',0,8,iw,'Label/M',sub,mid)
 txt(info,'DEMO-04567',0,34,iw,'Title/M',P,mid,'en')
 link(action(box,pad,340,iw,'হোমে ফিরুন','arrow_forward',{filled:true,center:true,tw:158}),'home')
 const art=shaheedMinar(p,m,top+cp.height,{path,card,G})
 const bot=foot(p,m,false,art.y+art.height)
 prop(p,{height:bot});col(p,0,0,0,false,mid)
 controls(p,'done');closeFrame(p)
}
function sheet(id,title,text,choices,number,symbol='info'){
 const w=m?358:500,pad=m?20:28,iw=w-2*pad
 const h=104+text.split('\n').length*26+choices.length*60+20
 const a=openFrame(id,title,number,true,h)
 const close=card(a,'বন্ধ করুন',w-60,12,48,48)
 icon(close,'close',12,12,sub)
 link(close,'close','CLOSE')
 const iconbox=card(a,'Service symbol',pad,20,44,44,mint,14)
 icon(iconbox,symbol,10,10,P)
 txt(a,title,pad,72,iw,m?'Title/M':'Title/L',D)
 txt(a,text,pad,110,iw,'Body/S',sub)
 let y=110+text.split('\n').length*26+10
 for(const [i,[label,to,mode='NAVIGATE',iconName]]of choices.entries()){
  const b=card(a,label,pad,y,iw,50,i===0?P:W,25,i?line:null)
  const tone=i===0?W:P
  txt(b,label,18,11,iw-52,'Label/L',tone)
  icon(b,iconName||(to==='close'?'check_circle':'arrow_forward'),iw-40,13,tone)
  row(b,10,L,mid,18)
  link(b,to,to==='close'?'CLOSE':mode,label);y+=60
 }
}
function overlays(){
 let num=0
 sheet('search','সেবা খুঁজুন','নামের বানান ভুল',[['জন্ম নিবন্ধন সংশোধন','lookup'],['অনুসন্ধান বন্ধ করুন','close']],num++,'search')
 sheet('menu','জন্ম নিবন্ধন সেবা','এই নমুনায় জন্মসনদের নাম সংশোধনের ধাপগুলো\nদেখতে পারবেন।',[['জন্ম নিবন্ধন সংশোধন','lookup'],['ফিরে যান','close']],num++,'menu')
 sheet('help','নিবন্ধন সহায়তা','সনদে থাকা ১৭ অঙ্কের নম্বর দিয়ে নিবন্ধন খুঁজুন।\n\nমোবাইল নম্বর যুক্ত না থাকলে সংশ্লিষ্ট নিবন্ধন\nকার্যালয়ে যোগাযোগ করুন।\n\nবিদেশে নিবন্ধন করলে সংশ্লিষ্ট বাংলাদেশ মিশনে\nইমেইল যুক্ত আছে কি না নিশ্চিত করুন।',[['বুঝেছি','close']],num++,'help')
 sheet('proof','প্রমাণপত্রের ছবি','সঠিক নাম লেখা আছে এমন প্রমাণপত্রের স্পষ্ট\nছবি দিন। কী কী কাগজ লাগবে তা সংশ্লিষ্ট\nকার্যালয়ে নিশ্চিত করুন।\n\nছবির আকার সর্বোচ্চ ২ মেগাবাইট।',[['বুঝেছি','close']],num++,'description')
 sheet('badfile','ছবি যোগ করা হয়নি','পরের ধাপে যেতে একটি ছবি দরকার। নমুনা\nছবির জায়গায় চাপ দিয়ে ছবিটি যোগ করুন।',[['ছবি যোগ করতে ফিরুন','close']],num++,'error')
 sheet('remove','সংশোধন বাদ দেবেন?','প্রস্তাবিত নাম ও সংশোধনের কারণ মুছে যাবে।\nসনদে থাকা আসল নাম বদলাবে না।',[['সংশোধন রাখুন','close'],['বাদ দিন','before','PRESERVE']],num++,'close')
 sheet('change','নিবন্ধন বদলাবেন?','অন্য নিবন্ধন খুঁজলে এই নমুনার পরিবর্তনগুলো\nআর থাকবে না।',[['এখানেই থাকুন','close'],['অন্য নিবন্ধন খুঁজুন','lookup']],num++,'search')
 sheet('abandon','হোমে ফিরবেন?','এখন ফিরে গেলে এই নমুনা আবেদনের তথ্য\nআর থাকবে না।',[['আবেদনে থাকুন','close'],['হোমে ফিরুন','home']],num++,'arrow_back')
 sheet('field','নিবন্ধিত ব্যক্তির নাম','সনদে আছে  তাসনিম আক্তার চৌধুরী\nসঠিক নাম  তাসনীম আক্তার চৌধুরী\n\nনমুনায় নামের বানান সংশোধন করুন।',[['তাসনীম আক্তার চৌধুরী','edit','PRESERVE'],['পরিবর্তন মুছুন','before','PRESERVE']],num++,'edit')
 sheet('more','আরও তথ্য সংশোধন','একই আবেদনে একাধিক ভুল যোগ করা যায়।\nঠিকানার ক্ষেত্রে জন্মস্থান, স্থায়ী বা বর্তমান ঠিকানা\nবেছে নিতে হয়।\n\nএই নমুনায় শুধু বাংলা নামের বানান সংশোধন\nদেখানো হয়েছে।',[['নাম সংশোধনে ফিরুন','close']],num++,'add')
 sheet('why','সংশোধনের কারণ','নমুনা সনদে নামের বানান ভুল রয়েছে।',[['বানান ভুল','edit','PRESERVE'],['ফিরে যান','close']],num++,'description')
 sheet('otpHelp','যাচাই কোড','এই নমুনায় কোনো বার্তা পাঠানো হয় না।\nনমুনা কোড বসাতে কোডের ঘরে চাপ দিন।',[['বুঝেছি','close']],num++,'shield')
}
for(let mobile of [false,true]){
 m=mobile;device=m?'Mobile':'Desktop';Wd=m?390:1440;Ht=m?844:900
 makeHome();lookup(0);lookup(2);makeEdit(true);makeEdit(false);documents(false);documents(true);review(0);review(1);review(2);done();lookup(1);overlays()
}
for(let [id,op] of jumps){
 if(op.to!=='close'&&!meta[op.to])throw Error('missing: '+op.to)
 if(op.mode==='OVERLAY'&&!meta[op.to].sheet)throw Error('overlay mismatch')
 if(op.to===op.from)throw Error('self navigation: '+id)
}
const reachable=new Set(Object.keys(meta).filter(s=>meta[s].start))
for(let n=0;n<20;n++) for(let link of jumps.values())if(reachable.has(link.from)&&link.to!=='close')reachable.add(link.to)
if(reachable.size!==roots.length)throw Error('unreachable '+Object.keys(meta).filter(k=>!reachable.has(k)))
const allmeta=Object.entries(meta)
const names=new Map()
for(let [key,{id}]of allmeta)names.set(id,'@page-'+key+'@')
for(let [id,op]of jumps)names.set(id,'@click-'+id+'@')
for(let [id,tag] of names)prop(G.getNode(id),{name:tag+G.getNode(id).name})
function wire(records){
 const targets={},sources=[]
 const canvas=records.find(n=>n.type==='CANVAS'&&n.name.includes('Prototype'))
 if(canvas)canvas.prototypeBackgroundColor=rgb('#DCE5E1')
 for(let record of records){
  const tag=record.name?.match(/^@(page|click)-([^@]+)@/)
  if(!tag)continue
  record.name=record.name.slice(tag[0].length)
  if(tag[1]==='page'){
   const a=meta[tag[2]]
   targets[tag[2]]=record.guid
   if(a.start)record.prototypeStartingPoint={name:a.flow+' • Birth correction',description:'BDRIS • নাম সংশোধন',position:a.flow==='Desktop'?'!':'"'}
   if(!a.sheet)record.scrollDirection='VERTICAL'
   else{
    record.overlayPositionType='CENTER';record.overlayBackgroundInteraction='CLOSE_ON_CLICK_OUTSIDE'
    record.overlayBackgroundAppearance={backgroundType:'SOLID_COLOR',backgroundColor:rgb('#082D24',.44)}
   }
  }else sources.push([record,jumps.get(tag[2])])
 }
 if(sources.length!==jumps.size||Object.keys(targets).length!==roots.length)throw Error('Lost sources '+sources.length+'/'+jumps.size+' targets '+Object.keys(targets).length)
 let i=0
 for(let [r,op] of sources){
   if(r.prototypeInteractions?.length)throw Error('Unexpected existing interaction')
   let a=op.mode==='CLOSE'?{connectionType:'CLOSE'}:{connectionType:'INTERNAL_NODE',transitionNodeID:targets[op.to],navigationType:op.mode==='OVERLAY'?'OVERLAY':'NAVIGATE',transitionResetScrollPosition:op.mode!=='PRESERVE',transitionPreserveScroll:op.mode==='PRESERVE',transitionResetInteractiveComponents:false}
   const simple=op.mode==='PRESERVE'
   Object.assign(a,{transitionType:simple?'INSTANT_TRANSITION':'DISSOLVE',transitionDuration:simple?0:.16,easingType:'OUT_CUBIC'})
   r.prototypeInteractions=[{id:{sessionID:r.guid.sessionID,localID:900000+(++i)},event:{interactionType:'ON_CLICK'},actions:[a],isDeleted:false}]
 }
}
const clipData=await parseFigmaClipboard(await buildFigmaClipboardHTML(roots,G))
wire(clipData.nodes)
const clip=encodeFigmaClipboard(clipData.nodes,clipData.blobs,clipData.meta.pasteID)
const round=await parseFigmaClipboard(clip)
function check(records){
 const nodes=records.filter(n=>n.prototypeInteractions?.length)
 const count=records.filter(n=>n.prototypeStartingPoint).length
 if(nodes.length!==jumps.size||count!==2)throw Error('Failed link roundtrip '+nodes.length)
 for(const n of nodes){
  const op=n.prototypeInteractions[0]
  const action=op.actions[0],v=action.transitionNodeID
  if(op.event.interactionType!=='ON_CLICK')throw Error('missing trigger')
  if(action.connectionType!=='CLOSE'&&!records.find(r=>v&&r.guid?.sessionID===v.sessionID&&r.guid.localID===v.localID&&r.type==='FRAME'))throw Error('Invalid target '+n.name)
 }
 console.log('Verified '+nodes.length+' click interactions, '+count+' starts, '+records.filter(n=>n.scrollDirection==='VERTICAL').length+' scrolling pages')
}
check(round.nodes)
await packageFile(G,dir,wire,check,exportFigFile)
for(let [id,tag] of names)prop(G.getNode(id),{name:G.getNode(id).name.slice(tag.length)})
writeReview({dir,G,roots,paths,sealPng,clip,read,jumps,meta})
fs.writeFileSync(dir+'interactions.json',JSON.stringify({meta,jumps:[...jumps.values()]},null,2))

