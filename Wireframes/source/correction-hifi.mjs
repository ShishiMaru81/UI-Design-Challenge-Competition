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
import {writeReview} from './correction-review.mjs'
await prefetchFigmaSchema()
const read=x=>fs.readFileSync(x,'utf8'),ds=JSON.parse(read('../../BDRIS/tokens.json')),roles=ds.type.roles
const dir='../../Correction/'
fs.mkdirSync(dir,{recursive:true})
for(let [lang,family] of Object.entries(ds.type.family))for(let w of [400,500,600]){
 const buf=fs.readFileSync((lang==='bn'?'noto-sans-bengali':'roboto')+'-'+w+'.ttf')
 await fontManager.markLoaded(family,{400:'Regular',500:'Medium',600:'SemiBold'}[w],buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}
const G=new SceneGraph(),page=G.getPages()[0]
const sealPng=fs.readFileSync('bd-government-seal.png')
const sealHash=createHash('sha1').update(sealPng).digest('hex')
G.images.set(sealHash,new Uint8Array(sealPng))
G.updateNode(page.id,{name:'05  /  Correction  •  High fidelity'})
const P='primary',W='surface-lowest',D='on-primary-container',F='surface',ink='on-surface',sub='on-surface-variant',line='outline-variant',leaf='primary-container'
const tokens=G.createCollection('BDRIS  /  Correction'),vars=new Map()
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
 const b=card(nav,t,x,0,a,48,i!==1?null:(v?P:'#E0F4EC'),24)
 txt(b,t,0,10,a,'Label/L',i!==1?ink:(v?W:P),'CENTER')
 }
 stack(nav,'HORIZONTAL',20)
 }
 return H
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


const mint='#E5F6EE',tint='#D5F1E5',oldName='তাসনিম আক্তার',newName='তাসনীম আক্তার',none='surface-low'
const fld='নিজের নাম (বাংলা)',why='বানান ভুল',endNum='নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭'
function action(p,x,y,w,label,sym=null,kind='line',pad=0){
 const h=kind==='main'?56:48,fg=kind==='main'?W:P,fill=kind==='main'?P:kind==='soft'?mint:kind==='line'?W:null,edge=kind==='line'?'outline':null
 const right=sym==='arrow_forward'
 return part(p,'Button / '+kind+' / '+label+' / '+w,x,y,w,h,fill,h/2,edge,a=>{
  if(sym)icon(a,sym,right?w-pad-24:pad,(h-24)/2,fg)
  txt(a,label,!sym?4:right?pad:pad+28,(h-28)/2,w-(sym?pad*2+28:8),'Label/L',fg,'CENTER')
 })
}
function link(p,x,y,w,label,sym='help',fg=P){
 const a=card(p,'Link / '+label,x,y,w,48)
 icon(a,sym,0,12,fg)
 txt(a,label,32,10,w-32,'Label/L',fg)
 return a
}
function title(p,m,g,y){
 const w=p.width,M=m?16:96,inn=w-2*M
 const h=g?(m?180:208):(m?116:144)
 const a=card(p,'02 / Location and title',0,y,w,h,g?mint:null)
 link(a,M,m?4:14,m?146:140,'হোমে ফিরুন','arrow_back')
 if(!m){rect(a,'Breadcrumb divider',242,28,1,20,line);txt(a,'জন্ম নিবন্ধন',266,24,178,'Body/M',sub)}
 txt(a,'জন্ম নিবন্ধন সংশোধন',M,m?54:66,inn-(m?0:172),m?'Headline/M':'Display/S',D)
 action(a,w-M-(m?112:124),m?4:68,m?112:124,'সহায়তা','help',g?'line':'soft',m?10:16)
 if(g){
  const ls=['নিবন্ধন খুঁজুন','তথ্য সংশোধন','কাগজপত্র','আবেদনকারীর তথ্য']
  if(!m){
   const bar=card(a,'Progress / Change information',M,143,inn,36)
   const left=[0,364,728,1064]
   for(let i=0;i<4;i++){
    const x=left[i], fg=i<2?P:sub
    if(!i)icon(bar,'check_circle',x,0,P,36)
    else number(bar,x,2,i+1,i===1?'active':'later')
    txt(bar,ls[i],x+44,4,[106,120,80,140][i],'Label/L',fg)
    if(i<3)rect(bar,'Progress connector',x+[156,170,130][i],17,left[i+1]-x-[180,194,154][i],2,i===0?P:'#A4C7B6',1)
   }
  }else{
   txt(a,'৪ ধাপের ২য় ধাপ',M,109,144,'Label/M',P)
   txt(a,'তথ্য সংশোধন',168,109,206,'Label/M',P,'RIGHT')
   const bar=card(a,'Progress / Second of four',M,141,358,6)
   for(let j=0;j<4;j++)rect(bar,'Step '+(1+j),91*j,0,85,6,j<2?P:'#B8DCCB',3)
   stack(bar,'HORIZONTAL',6)
  }
 }
 return y+h
}
function number(p,x,y,k,state='active'){
 const a=state==='active'
 return part(p,'Step / '+k+' / '+state,x,y,32,32,a?P:W,16,a?null:'outline',o=>txt(o,'০১২৩৪'[k],0,2,32,'Title/S',a?W:sub,'CENTER'))
}
function record(p,m,x,y,w,g=false){
 const h=m?88:g?108:96
 const a=card(p,'Record found / Masked identifier',x,y,w,h,g?W:mint,16,g?line:null)
 const M=m?16:24
 if(g&&!m){
  icon(a,'check_circle',M,23,P,24)
  txt(a,'নিবন্ধন পাওয়া গেছে',M+34,20,192,'Title/S',D)
  txt(a,endNum,M,61,w-2*M,'Body/M',sub)
  action(a,w-112,10,96,'বদলান',null,'text')
 }else{
  icon(a,'check_circle',M,m?18:19,P,m?24:28)
  txt(a,'নিবন্ধন পাওয়া গেছে',M+(m?32:40),16,m?192:310,m?'Title/S':'Title/M',D)
  txt(a,endNum,M+(m?32:40),m?47:51,m?196:364,m?'Body/S':'Body/M',sub)
  action(a,w-M-(m?88:156),(h-48)/2,m?88:156,m?'বদলান':'নিবন্ধন বদলান',null,'line')
 }
 return y+h
}
function field(p,x,y,w,label,value,sym='expand_more',focus=false){
 const a=card(p,'Field / '+label,x,y,w,92)
 txt(a,label,0,0,w,'Label/L',ink)
 const b=card(a,'Input / '+(sym==='expand_more'?'Select':'Text'),0,36,w,56,W,8,focus?P:'outline')
 if(focus)G.updateNode(b.id,{strokes:[{...paint(P)[0],align:'INSIDE',weight:2}]})
 txt(b,value,16,14,w-(sym?64:32),focus?'Title/S':'Body/M',ink)
 if(sym)icon(b,sym,w-40,16,focus?P:sub)
 return y+92
}
function locked(p,x,y,w){
 return part(p,'Current value / Read only / '+w,x,y,w,92,none,12,null,a=>{
  txt(a,'সনদে আছে',16,12,w-68,'Label/M',sub);icon(a,'lock',w-36,14,sub,20)
  txt(a,oldName,16,44,w-32,'Title/M',ink)
 })
}
function section(p,x,y,w,m,k,label,h,collapsed=false){
 const a=card(p,'Section '+k+' / '+label,x,y,w,h,W,20,line)
 const M=m?16:28
 number(a,M,m?18:24,k,collapsed?'later':'active')
 txt(a,label,M+44,m?18:24,w-2*M-82,m?'Title/M':'Title/L',D)
 icon(a,collapsed?'expand_more':'expand_less',w-M-24,m?22:28,sub)
 return a
}
function address(a,x,y,w){
 const o=card(a,'Optional / Address correction',x,y,w,60)
 rect(o,'Rule',0,0,w,1,line)
 link(o,0,8,w-44,'ঠিকানাও সংশোধন করতে চাই','location_on',ink)
 icon(o,'expand_more',w-24,20,sub)
}
function warning(p,x,y,w,m){
 const h=m?86:112
 const a=card(p,'Limit / Four applications',x,y,w,h,'#FFF4DC',16)
 icon(a,'info',16,17,'warning')
 txt(a,m?'সর্বোচ্চ ৪ বার আবেদন করা যায়।\nসব ভুল একসঙ্গে সংশোধন করুন।':'সর্বোচ্চ ৪ বার সংশোধনের\nআবেদন করা যায়। সব ভুল\nএকসঙ্গে সংশোধন করুন।',52,15,w-66,'Body/S','on-warning-container')
 return y+h
}


function indexNav(p,y){
 const a=card(p,'Contents / Jump to section',96,y,300,306,W,20,line)
 txt(a,'এই আবেদনে',24,22,248,'Title/M',D)
 const b=card(a,'Section links',12,68,276,220)
 for(let [i,[label,s]] of [['নিবন্ধনের তথ্য','check_circle'],['যা সংশোধন করবেন','edit'],['কাগজপত্র','description'],['আবেদনকারীর তথ্য','shield']].entries()){
  const item=card(b,label,0,56*i,276,52,i===1?mint:null,26)
  icon(item,s,16,14,i<2?P:sub)
  txt(item,label,52,12,208,'Label/L',i===1?P:ink)
 }
 stack(b,'VERTICAL',4)
 warning(p,96,y+326,300,false)
 const c=card(p,'Help / Correction rules',96,y+464,300,236)
 txt(c,'সংশোধনের নিয়ম',8,0,280,'Title/M',D)
 link(c,8,44,286,'বাবা বা মায়ের নাম সংশোধন','help')
 link(c,8,100,286,'প্রবাসীদের জন্য নির্দেশনা','public')
 link(c,8,156,286,'নিবন্ধন কার্যালয় খুঁজুন','location_on')
}
function structured(p,m,y){
 if(!m)indexNav(p,y)
 const x=m?16:436,w=m?358:908,M=m?16:28,L=w-2*M,C=(L-28)/2,gap=m?16:24
 y=record(p,m,x,y,w)+gap
 if(m)y=warning(p,x,y,w,m)+gap
 const a=section(p,x,y,w,m,1,'যা সংশোধন করবেন',m?652:460)
 let z=field(a,M,m?70:80,m?L:C,'তথ্যের ধরন',fld)
 if(m){
  locked(a,M,z+20,L)
  z=field(a,M,z+130,L,'সঠিক নাম',newName,'check_circle',true)
  z=field(a,M,z+20,L,'সংশোধনের কারণ',why)
 }else{
  field(a,M+C+28,80,C,'সংশোধনের কারণ',why)
  locked(a,M,196,C-20)
  icon(a,'arrow_forward',M+C-8,232,sub)
  z=field(a,M+C+28,196,C,'সঠিক নাম',newName,'check_circle',true)
 }
 action(a,M,z+(m?20:24),m?L:232,'আরও তথ্য যোগ করুন','add','line',m?61:18)
 address(a,M,a.height-(m?72:76),L)
 y+=a.height+gap
 const b=section(p,x,y,w,m,2,'কাগজপত্র',m?274:210)
 txt(b,'সঠিক নামের প্রমাণপত্রের ছবি দিন।',M,m?64:74,L,'Body/M',sub)
 const upload=card(b,'Upload / Image files',M,m?106:118,L,m?152:68,none,12)
 action(upload,m?16:12,m?14:10,m?L-32:206,'ছবি বেছে নিন','add','line',m?69:24)
 txt(upload,'JPG, JPEG, PNG',m?8:242,m?76:22,m?L-16:142,'Label/M',sub,m?'CENTER':'LEFT','en')
 txt(upload,'প্রতি ছবি সর্বোচ্চ ২ মেগাবাইট',m?8:392,m?106:21,m?L-16:336,'Body/S',sub,m?'CENTER':'LEFT')
 y+=b.height+gap
 const c=section(p,x,y,w,m,3,'আবেদনকারীর তথ্য',m?292:254)
 field(c,M,m?72:80,m?L:C,'কে আবেদন করছেন?', 'নিজে')
 if(!m){
  txt(c,'পরিচয় যাচাই',M+C+28,80,C,'Label/L')
  const channel=card(c,'Registered mobile / Send code',M+C+28,116,C,56,none,8)
  icon(channel,'lock',14,17,sub,22)
  txt(channel,'মোবাইলের শেষে ৭৮৯০',46,14,C-190,'Label/L',sub)
  action(channel,C-144,4,140,'কোড পাঠান',null,'text')
  icon(c,'info',M,198,sub,22)
  txt(c,'দেশে নিবন্ধিত মোবাইলে এবং বিদেশে বাংলাদেশ মিশনের ক্ষেত্রে নিবন্ধিত ইমেইলে কোড যাবে।',M+32,196,L-32,'Body/S',sub)
 }else{
  txt(c,'মোবাইলের শেষে ৭৮৯০',M,194,L-138,'Label/L',sub)
  action(c,w-M-126,184,126,'কোড পাঠান',null,'line')
  link(c,M,236,L,'বিদেশে থাকলে কী করবেন?','public')
 }
 y+=c.height+gap
 const r=card(p,'Review before submission',x,y,w,m?112:56)
 txt(r,'জমা দেওয়ার আগে সব তথ্য দেখে নিতে পারবেন।',0,m?4:14,m?w:550,m?'Body/S':'Body/M',sub,m?'CENTER':'LEFT')
 action(r,m?0:w-244,m?56:0,m?w:244,'আবেদন দেখে নিন','arrow_forward','main',m?82:28)
 y+=r.height
 if(m)link(p,40,y+16,310,'বাবা বা মায়ের নাম সংশোধনের নিয়ম','help')
 return y+(m?64:0)
}


function aside(p,y){
 const x=940,w=404,M=24,L=w-M*2
 y=record(p,false,x,y,w,true)+20
 const a=card(p,'Summary / Check the change',x,y,w,346,W,20,line)
 txt(a,'আপনার পরিবর্তন',M,24,L,'Title/L',D)
 txt(a,fld,M,68,L,'Body/M',sub)
 const change=card(a,'Before and after / Name',M,114,L,176)
 rect(change,'Connector',11,24,2,75,line)
 card(change,'Before',5,10,14,14,W,7,'outline')
 txt(change,'সনদে আছে',36,4,L-36,'Label/M',sub)
 txt(change,oldName,36,36,L-36,'Title/M',ink)
 icon(change,'check_circle',0,99,P)
 txt(change,'সঠিক নাম',36,99,L-36,'Label/M',P)
 txt(change,newName,36,133,L-36,'Headline/S',D)
 rect(a,'Rule',M,300,L,1,line)
 txt(a,'কারণ',M,310,120,'Label/M',sub)
 txt(a,why,M+124,310,L-124,'Label/M',ink,'RIGHT')
 y+=366
 const b=card(p,'Preparation / Required attachment',x,y,w,232,mint,20)
 icon(b,'description',M,26,P,28)
 txt(b,'পরের ধাপে যা লাগবে',M+40,24,L-40,'Title/M',D)
 txt(b,'সঠিক নামের প্রমাণপত্রের ছবি রাখুন।\nপ্রতি ছবি সর্বোচ্চ ২ মেগাবাইট হতে পারে।',M,72,L,'Body/M',sub)
 txt(b,'JPG, JPEG, PNG',M,138,L,'Label/M',sub,'LEFT','en')
 link(b,M,174,L,'কোন কাগজ লাগবে?')
 link(p,x+M,y+252,L,'প্রবাসীদের জন্য নির্দেশনা','public')
 link(p,x+M,y+308,L,'নিবন্ধন কার্যালয় খুঁজুন','location_on')
}
function folded(p,x,y,w,m,i,s,ic,caption){
 const a=card(p,'Next / '+s,x,y,w,m?112:100,W,18,line)
 const M=m?16:28
 icon(a,ic,M,22,P)
 txt(a,s,M+36,18,w-2*M-72,m?'Title/S':'Title/M',ink)
 icon(a,'expand_more',w-M-24,22,sub)
 txt(a,caption,M+36,m?50:56,w-2*M-36,'Body/S',sub)
 return y+a.height
}
function guided(p,m,y){
 const x=m?16:96,w=m?358:812,M=m?16:36,L=w-2*M
 y+=m?16:32
 if(m)y=record(p,m,x,y,w,true)+16
 else aside(p,y)
 const a=card(p,'Guided form / Update one or more values',x,y,w,m?884:828,W,24,line)
 const badge=card(a,'Editing',M,m?20:32,m?40:48,m?40:48,leaf,24)
 icon(badge,'edit',m?8:12,m?8:12,D)
 txt(a,'কী সংশোধন করবেন?',M+(m?50:64),m?24:36,L-(m?50:64),m?'Title/L':'Headline/M',D)
 let z=field(a,M,m?84:108,L,'তথ্য বেছে নিন',fld)
 const help=link(a,M,z+4,L,'বাবা বা মায়ের নাম বদলানোর নিয়ম','help')
 rect(a,'Rule / Value',M,z+64,L,1,line)
 const block=card(a,'Name / Existing value',M,z+84,L,m?80:64,none,12)
 icon(block,'lock',16,m?18:20,sub,22)
 txt(block,'সনদে আছে',50,m?12:20,112,'Label/M',sub)
 txt(block,oldName,m?50:188,m?39:16,m?L-64:L-208,'Title/M',ink)
 z=field(a,M,z+84+block.height+20,L,'সঠিক নাম কী হবে?',newName,'edit',true)
 txt(a,'প্রমাণপত্রের সঙ্গে বানান মিলিয়ে নিন।',M+2,z+8,L-2,'Body/S',sub)
 z=field(a,M,z+54,L,'কেন সংশোধন করছেন?',why)
 if(!m){
  action(a,M,z+24,230,'আরও তথ্য যোগ করুন','add','line',18)
  link(a,M+262,z+24,L-262,'ঠিকানা সংশোধন করুন','location_on')
 }else{
  action(a,M,z+20,L,'আরও তথ্য যোগ করুন','add','line',60)
  link(a,M+4,z+76,L-6,'ঠিকানা সংশোধন করুন','location_on')
 }
 const pos=a.height-(m?134:124)
 rect(a,'Rule / Next',M,pos,L,1,line)
 icon(a,'info',M,pos+(m?16:38),'warning',22)
 txt(a,m?'সর্বোচ্চ ৪ বার আবেদন করা যায়।':'সর্বোচ্চ ৪ বার আবেদন করা যায়।\nঅন্য ভুল থাকলে এখনই যোগ করুন।',M+30,pos+(m?14:32),m?L-30:336,'Body/S','on-warning-container')
 action(a,m?M:w-M-266,pos+(m?56:34),m?L:266,'কাগজপত্র যোগ করুন','arrow_forward','main',m?62:26)
 y+=a.height+(m?16:20)
 y=folded(p,x,y,w,m,3,'কাগজপত্র','description',m?'সঠিক নামের প্রমাণপত্রের ছবি দিন।\nপ্রতি ছবি সর্বোচ্চ ২ মেগাবাইট।':'সঠিক নামের প্রমাণপত্রের ছবি দিন। প্রতি ছবি সর্বোচ্চ ২ মেগাবাইট।')+16
 y=folded(p,x,y,w,m,4,'আবেদনকারীর তথ্য','shield',m?'সম্পর্ক বেছে নিন। মোবাইল বা ইমেইলে\nপাওয়া কোড দিয়ে পরিচয় যাচাই করুন।':'সম্পর্ক বেছে নিন। মোবাইল বা ইমেইলে পাওয়া কোড দিয়ে পরিচয় যাচাই করুন।')
 if(m){
  link(p,32,y+12,326,'প্রবাসীদের জন্য নির্দেশনা','public')
  y+=64
 }
 const last=card(p,'Review reassurance',x,y+16,w,m?52:48)
 icon(last,'visibility',m?8:20,m?2:11,P)
 txt(last,m?'জমা দেওয়ার আগে সব তথ্য আবার\nদেখে নিতে পারবেন।':'জমা দেওয়ার আগে সব তথ্য আবার দেখে নিতে পারবেন।',m?42:56,m?0:10,w-(m?52:72),'Body/S',sub)
 return y+16+last.height
}
const roots=[]
for(const v of [0,1])for(const m of [false,true]){
 const p=card(page,(v?'B2  /  Guided':'B1  /  Structured')+'  /  '+(m?'Mobile 390':'Desktop 1440'),v*2056+(m?1504:0),0,m?390:1440,3000,F)
 roots.push(p)
 let y=title(p,m,v,mast(p,m,0))
 y=(v?guided:structured)(p,m,y)
 const art=memorial(p,m,y+(m?28:36),{path,card,G})
 y=footer(p,m,0,art.y+art.height)
 G.updateNode(p.id,{height:y,clipsContent:true})
}

const fig=await exportFigFile(G,{documentName:'BDRIS • Correction B'})
const round=await parseFigFile(fig.buffer.slice(fig.byteOffset,fig.byteOffset+fig.byteLength))
const all=[...round.getAllNodes()],texts=all.filter(n=>n.type==='TEXT')
const inspect=graph=>{const nodes=[...graph.getAllNodes()]
 console.log('Frames',graph.getChildren(graph.getPages()[0].id).map(n=>[n.width,n.height]))
 console.log('Nodes',Object.fromEntries([...new Set(nodes.map(n=>n.type))].map(t=>[t,nodes.filter(n=>n.type===t).length])), 'Variables',graph.variables.size,'Bindings',nodes.filter(n=>Object.keys(n.boundVariables).length).length,'Auto Layout',nodes.filter(n=>n.layoutMode!=='NONE').length,'Images',nodes.filter(n=>n.fills[0]?.imageHash).map(n=>[n.name,n.width]))}
inspect(G);inspect(round)
if(texts.some(n=>![ds.type.family.bn,ds.type.family.en].includes(n.fontFamily))||!round.images.has(sealHash)||round.getPages()[0].childIds.length!==4)throw Error('Figma round-trip validation failed')
if(all.filter(n=>n.type==='INSTANCE').some(n=>!round.getMainComponent(n.id)))throw Error('Missing component')
fs.writeFileSync(dir+'BDRIS Correction B.fig',fig)
const clip=await buildFigmaClipboardHTML(roots,G)
console.log('Clipboard bytes',clip.length,'text families',[...new Set(texts.map(n=>n.fontFamily))])
writeReview({dir,G,roots,paths,sealPng,clip,read})
