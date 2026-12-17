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
import {writeReview} from './b2-phase-review.mjs'
await prefetchFigmaSchema()
const read=x=>fs.readFileSync(x,'utf8'),ds=JSON.parse(read('../../BDRIS/tokens.json')),roles=ds.type.roles
const useMinar=process.argv.includes('--shaheed-minar')
const dir='../../Correction/Phase-1B/'+(useMinar?'Shaheed-Minar/':'')
fs.mkdirSync(dir,{recursive:true})
for(let [lang,family] of Object.entries(ds.type.family))for(let w of [400,500,600]){
 const buf=fs.readFileSync((lang==='bn'?'noto-sans-bengali':'roboto')+'-'+w+'.ttf')
 await fontManager.markLoaded(family,{400:'Regular',500:'Medium',600:'SemiBold'}[w],buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}
Object.assign(ds.color,{'mint-wash':'#EAF6EF','mint-card':'#DEF4EB','mint-active':'#DCF7EB','limit-wash':'#FFF4DC','change-blue':'#CBE4FF'})
const G=new SceneGraph(),page=G.getPages()[0]
const sealPng=fs.readFileSync('bd-government-seal.png')
const sealHash=createHash('sha1').update(sealPng).digest('hex')
G.images.set(sealHash,new Uint8Array(sealPng))
G.updateNode(page.id,{name:'07  /  B2  •  Correction comparison'})
const P='primary',W='surface-lowest',D='on-primary-container',F='surface',ink='on-surface',sub='on-surface-variant',line='outline-variant',leaf='primary-container'
const tokens=G.createCollection('BDRIS  /  B2.1'),vars=new Map()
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

// Reproduce the two reference frames with the original B2 layout and typography.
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
  action(a,M,z+20,L,'আরও তথ্য যোগ করুন','add','line',61)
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

 const v=1
 let y=title(p,m,v,mast(p,m,0))
 y=guided(p,m,y)
 const art=memorial(p,m,y+(m?28:36),{path,card,G})
 y=footer(p,m,0,art.y+art.height)
 G.updateNode(p.id,{height:y,clipsContent:true})
}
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
   const t=card(nav,label,x,0,width,48,i!==1?null:'mint-active',24)
   if(i===3){
    txt(t,label,11,10,122,'Label/L',ink,mid)
    icon(t,'expand_more',137,12,P,24)
    row(t,4,mid)
   }else{
    txt(t,label,0,10,width,'Label/L',i!==1?ink:P,mid)
    row(t,0,mid)
   }
   x+=width+20
  }
  row(nav,20)
 }
 row(b,0,gap)
 return H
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

// Correction, step 2. Shared actions, record controls and typographic comparison.
const present='তাসনিম আক্তার', proposed='তাসনীম আক্তার'
function button(p,x,y,w,label,symbol,kind='text',small=false){
 const filled=kind==='filled',outline=kind==='outline',text=kind==='text',h=filled?56:48
 const c=filled?W:P,role=small?'Label/M':'Label/L',lh=roles[role][1]
 return part(p,'B2.1 / '+kind+' / '+label+' / '+w,x,y,w,h,filled?P:outline?W:null,h/2,outline?'outline':null,b=>{
   const z=small?20:24,s=small?6:8,tw=text?w-(symbol?z+s:0):filled?Math.min(172,w-64):!symbol?w-16:label==='সহায়তা'?60:label==='অন্য নিবন্ধন খুঁজুন'?136:small?178:194,xx=(w-tw-(symbol?z+s:0))/2
   if(symbol&&!filled)icon(b,symbol,xx,(h-z)/2,c,z)
   txt(b,label,xx+(!filled&&symbol?z+s:0),(h-lh)/2,tw,role,c,text?'LEFT':mid)
   if(symbol&&filled)icon(b,symbol,w-xx-z,(h-z)/2,c,z)
   row(b,s,mid)
 })
}
function progress(p,m,narrow,y){
 const ma=m?16:96,w=p.width-ma*2,h=m?140:180
 const band=stretch(card(p,'02 / জন্ম নিবন্ধন সংশোধন',0,y,p.width,h,mint))
 const main=insetBox(band,'Correction and application progress',ma,0,w,h)
 button(main,0,m?0:4,136,'হোমে ফিরুন','arrow_back','text',m)
 pin(button(main,w-(m?80:132),m?0:48,m?80:132,'সহায়তা','help',m?'text':'outline',m),'MAX')
 pin(txt(main,'জন্ম নিবন্ধন সংশোধন',0,m?48:52,m?w:w-160,m?(narrow?'Headline/S':'Headline/M'):'Display/S',D))
 if(m){
   const r=pin(card(main,'Current step',0,92,w,24))
   txt(r,'৪ ধাপের ২য় ধাপ',0,0,130,'Label/M',P)
   txt(r,'তথ্য সংশোধন',w-144,0,144,'Label/M',D,'RIGHT')
   row(r,0,gap)
   const t=pin(card(main,'Progress / 2 of 4',0,122,w,6)),u=(w-18)/4
   for(let i=0;i<4;i++)grow(rect(t,['Complete','Current','Documents','Review'][i],(u+6)*i,0,u,6,i===0?'secondary':i===1?P:'outline-variant',3))
   row(t,6)
 }else{
   const rail=card(main,'Application steps',0,112,w,48)
   const items=[['নিবন্ধন খুঁজুন',152],['তথ্য সংশোধন',200],['কাগজপত্র',128],['যাচাই ও জমা দিন',184]]
   const span=(w-items.reduce((s,i)=>s+i[1],0)-6*20)/3
   let x=0
   for(let [i,[s,v]] of items.entries()){
     if(i){grow(rect(rail,'Connector '+i,x,23,span,2,i===1?P:'outline-variant',1));x+=span+20}
     const step=card(rail,'Step '+(i+1)+' / '+s,x,0,v,48,i===1?leaf:null,24)
     const l=i===1?16:0
     if(!i)icon(step,'check_circle',0,8,P,32)
     else{
       const a=card(step,'Step number',l,8,32,32,i===1?P:W,16,i===1?null:'outline')
       txt(a,'১২৩৪'[i],0,2,32,'Label/L',i===1?W:sub,mid)
       row(a,0,mid)
     }
     txt(step,s,l+42,10,v-l*2-42,'Label/L',i<2?D:sub)
     row(step,10,mid)
     x+=v+20
   }
   row(rail,20)
 }
 return y+h
}
function recordBar(p,m,narrow,x,y,w){
 const h=m?80:100,pad=m?(narrow?12:16):24
 const a=stretch(card(p,'03 / নির্বাচিত নিবন্ধন',x,y,w,h,W,16,line))
 if(m){
   const left=card(a,'Selected person and masked registration',pad,12,w-2*pad-(narrow?92:118),56)
   const z=card(left,'Found / '+present,0,0,left.width,28)
   icon(z,'check_circle',0,3,P,22)
   txt(z,present,28,0,z.width-28,'Title/S',D)
   row(z,6)
   txt(left,narrow?'শেষ ৪ অঙ্ক  ৪৫৬৭':'নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭',0,30,left.width,'Body/S',sub)
   col(left,2)
   const bw=narrow?90:114
   button(a,w-pad-bw,16,bw,narrow?'বদলান':'অন্যটি খুঁজুন',null,'outline',true)
 }else{
   const person=card(a,'Selected person and masked number',pad,18,356,64)
   const tag=card(person,'Selected record',0,0,356,32)
   icon(tag,'check_circle',0,4,P)
   txt(tag,present,34,0,306,'Title/M',D)
   row(tag,10)
   const info=card(person,'Masked registration',0,36,356,28)
   txt(info,'জন্ম নিবন্ধন নম্বরের শেষ ৪ অঙ্ক',0,0,230,'Body/M',sub)
   txt(info,'৪৫৬৭',238,0,100,'Title/S',ink)
   row(info,8)
   notice(a,false,false,438,12,520)
   button(a,w-pad-208,26,208,'অন্য নিবন্ধন খুঁজুন','search','outline')
 }
 row(a,0,gap,mid,pad)
 return y+h
}
function notice(p,m,narrow,x,y,w){
 const pad=m?(narrow?12:16):20,left=pad+(m?32:36)
 const width=w-pad-left
 const title=m?'সর্বোচ্চ ৪ বার আবেদন করা যায়।':'সংশোধনের জন্য সর্বোচ্চ ৪ বার আবেদন করা যায়।'
 const body=narrow?'সব ভুল একসঙ্গে যোগ করুন।':m?'সব ভুল একই আবেদনে যোগ করুন।':'একাধিক ভুল থাকলে একই আবেদনে যোগ করুন।'
 const a=card(p,'Application limit / আগে জেনে নিন',x,y,w,76,'limit-wash',12)
 if(m)stretch(a)
 icon(a,'info',pad,13,'warning',24)
 const b=grow(card(a,'Limit and next action',left,11,width,54))
 stretch(txt(b,title,0,0,width,'Label/L','on-warning-container'))
 stretch(txt(b,body,0,28,width,'Body/S','on-warning-container'))
 col(b)
 row(a,m?8:12,L,L,pad,11)
 return y+a.height
}
function nameValue(p,x,y,after,large=false){
 const size=large?22:20,w=large?168:136
 return part(p,'B2.1 / Name / '+(after?'Proposed':'Current')+' / '+size,x,y,w,32,null,0,null,n=>{
    // A single editable word preserves Bengali shaping across the marked syllable.
    rect(n,'Spelling highlight / '+(after?'নী':'নি'),large?35:32,1,large?22:20,29,after?'change-blue':'warning-container',4)
    rect(n,'Spelling highlight / underline',large?35:32,29,large?22:20,2,after?'info':'warning',1)
    txt(n,after?proposed:present,0,0,w,large?'Title/L':'Title/M',after?D:ink)
 })
}
function dropdown(p,x,y,w,label,value,heading=false,m=false){
 const role=heading?(m?'Title/M':'Headline/S'):'Label/L'
 const lh=roles[role][1],ty=lh+8
 const a=stretch(card(p,'Selection / '+label,x,y,w,ty+56))
 stretch(txt(a,label,0,0,w,role,heading?D:ink))
 const b=stretch(card(a,'Select / '+value,0,ty,w,56,W,8,'outline'))
 grow(txt(b,value,16,14,w-64,'Body/M'))
 icon(b,'expand_more',w-40,16,sub)
 row(b,8,L,mid,16)
 col(a,8)
 return y+a.height
}
function compareFields(p,m,narrow,x,y,w){
 const locked=stretch(card(p,'Current registered name / read only',x,y,w,56,'surface-low',8))
 const pad=narrow?10:16
 nameValue(locked,pad,12,false)
 const l=card(locked,'Locked original',w-pad-(narrow?100:110),16,narrow?100:110,24)
 icon(l,'lock',0,2,sub,20)
 txt(l,'সনদে আছে',26,0,l.width-26,'Label/M',sub)
 row(l,6)
 row(locked,0,gap,mid,pad)
 y+=56+16
 const field=stretch(card(p,'Proposed name / active field',x,y,w,126))
 stretch(txt(field,'প্রস্তাবিত নাম',0,0,w,'Label/L',P))
 const box=stretch(card(field,'Name input / editing',0,36,w,56,W,8,P))
 prop(box,{strokes:[{...paint(P)[0],align:'INSIDE',weight:2}]})
 nameValue(box,pad,12,true)
 icon(box,'edit',w-pad-24,16,P,24)
 row(box,0,gap,mid,pad)
 stretch(txt(field,'প্রমাণপত্রের সঙ্গে বানান মিলিয়ে নিন।',0,100,w,'Body/S',sub))
 col(field,8)
 return y+126
}

function summary(p,x,y,w){
 const a=stretch(card(p,'Correction summary / proposed, pending review',x,y,w,252,W,20,line))
 const left=24,wide=w-left*2
 txt(a,'সংশোধনের সারসংক্ষেপ',left,22,wide,'Headline/S',D)
 txt(a,'নিজের নাম (বাংলা)',left,64,wide,'Body/M',sub)
 const band=card(a,'Compare the two spellings',left,110,wide,64)
 for(let i=0;i<2;i++){
   const u=card(band,i?'Proposed':'On certificate',i?wide-188:0,0,188,64)
   txt(u,i?'প্রস্তাবিত নাম':'সনদে আছে',0,0,188,'Label/M',i?P:sub)
   nameValue(u,0,32,!!i,true)
   col(u,8)
   if(!i)icon(band,'arrow_forward',wide/2-12,20,P)
 }
 row(band,0,gap)
 rect(a,'Divider',left,194,wide,1,line)
 const why=card(a,'Reason',left,207,wide,28)
 txt(why,'সংশোধনের কারণ',0,0,196,'Body/M',sub)
 txt(why,'বানান ভুল',wide-160,0,160,'Label/L',ink,'RIGHT')
 row(why,0,gap)
 return y+a.height
}
function verification(p,m,narrow,x,y,w){
 const pad=m?(narrow?12:16):24,ell=w-2*pad
 const msg=m?(narrow?'দেশে মোবাইল নম্বর আর বাংলাদেশ\nমিশনে ইমেইল যুক্ত থাকতে হবে। না\nথাকলে কার্যালয়ে যোগাযোগ করুন।':'দেশে মোবাইল নম্বর আর বাংলাদেশ মিশনে\nইমেইল যুক্ত থাকতে হবে। যুক্ত না থাকলে\nনিবন্ধন কার্যালয়ে যোগাযোগ করুন।'):'দেশে নিবন্ধন করলে মোবাইল নম্বর আর বাংলাদেশ মিশনে\nনিবন্ধন করলে ইমেইল যুক্ত থাকতে হবে। যুক্ত না থাকলে\nসংশ্লিষ্ট নিবন্ধন কার্যালয়ে যোগাযোগ করুন।'
 const top=m?12:20,ty=top+(m?36:40),th=msg.split('\n').length*(m?26:28),h=ty+th+(m?56:64)
 const a=stretch(card(p,'Verification / at home and overseas',x,y,w,h,mint,16))
 const k=stretch(card(a,'Verification guidance',pad,top,ell,m?28:32))
 icon(k,'shield',0,m?2:4,P)
 txt(k,'যাচাইয়ের জন্য যা লাগবে',32,0,ell-32,m?'Title/S':'Title/M',D)
 row(k,8)
 stretch(txt(a,msg,pad,ty,ell,m?'Body/S':'Body/M',ink))
 button(a,pad,ty+th+8,Math.min(ell,244),'নিবন্ধন কার্যালয় খুঁজুন','location_on','text',m)
 col(a,8,pad,top)
 prop(a,{paddingBottom:m?0:8})
 return y+h
}
function guidance(p,m,narrow,x,y,w){
 const pad=m?12:20,h=m?100:120,wide=w-2*pad
 const a=stretch(card(p,'Contextual assistance',x,y,w,h))
 button(a,pad,m?0:4,wide,'প্রবাসীদের জন্য নির্দেশনা','public','text',m)
 rect(a,'Divider',pad,h/2,wide,1,line)
 button(a,pad,h-48-(m?0:4),wide,'বাবা বা মায়ের নাম বদলানোর নিয়ম','help','text',m)
 return y+h
}
function documents(p,x,y,w){
 const a=stretch(card(p,'Documents / accepted formats',x,y,w,184,W,16,line))
 const head=card(a,'Prepare documents',24,18,w-48,32)
 icon(head,'description',0,4,P)
 txt(head,'প্রমাণপত্রের ছবি',32,0,w-80,'Title/M',D)
 row(head,8)
 txt(a,'সঠিক নামের প্রমাণপত্রের ছবি দিন।',24,60,w-48,'Body/M',sub)
 const rule=card(a,'Format and size',24,92,w-48,28)
 txt(rule,'JPG, JPEG, PNG',0,2,126,'Label/L',ink,'LEFT','en')
 rect(rule,'Divider',138,4,1,20,line)
 txt(rule,'প্রতি ছবি সর্বোচ্চ ২ মেগাবাইট',151,0,w-202,'Label/L',ink)
 row(rule,12)
 button(a,24,126,w-48,'কোন প্রমাণপত্র লাগবে?','help')
 return y+a.height
}
function upcoming(p,m,narrow,x,y,w,which){
 const pad=m?(narrow?12:16):24,inner=w-pad*2,top=m?14:18
 const cap=which?'যাচাই ও জমা দিন':'কাগজপত্র'
 const text=which?(m?(narrow?'আবেদনকারীর তথ্য দিন। কোড দিয়ে\nপরিচয় যাচাই করুন। জমা দেওয়ার\nআগে সব তথ্য মিলিয়ে নিন।':'আবেদনকারীর তথ্য ও যাচাই কোড দিন।\nজমা দেওয়ার আগে সব তথ্য মিলিয়ে নিন।'):'আবেদনকারীর তথ্য দিন। কোড দিয়ে পরিচয় যাচাই করে আবেদন জমা দিন।'):(m?(narrow?'সঠিক নামের প্রমাণপত্রের ছবি দিন।\nপ্রতি ছবি সর্বোচ্চ ২ মেগাবাইট।':'সঠিক নামের প্রমাণপত্রের ছবি দিন।\nপ্রতিটি ছবি সর্বোচ্চ ২ মেগাবাইট।'):'আপনার প্রস্তাবিত নামের পক্ষে প্রমাণপত্রের ছবি যোগ করুন।')
 const th=text.split('\n').length*(m?26:28)
 const extra=which?0:m?56:0
 const ty=top+(m?40:44)
 const h=ty+th+extra+(which||!m?top:8)
 const a=stretch(card(p,'Step '+(which?4:3)+' / '+cap,x,y,w,h,W,16,line))
 const t=pin(card(a,cap+' / Collapsed',pad,top-8,inner,48))
 const no=card(t,'Upcoming step',0,8,32,32,'surface-container',16)
 txt(no,which?'৪':'৩',0,2,32,'Label/L',D,mid)
 row(no,0,mid)
 grow(txt(t,cap,44,m?10:8,inner-80,m?'Title/S':'Title/M',D))
 icon(t,'expand_more',inner-24,12,P)
 row(t,12)
 const offset=m?0:44
 pin(txt(a,text,pad+offset,ty,inner-offset,m?'Body/S':'Body/M',sub))
 if(!which&&m){
   const q=ty+th
   txt(a,'JPG, JPEG, PNG',pad+offset,q+16,128,'Label/L',ink,'LEFT','en')
   button(a,pad+inner-(narrow?126:166),q+4,narrow?126:166,narrow?'কী লাগবে?':'কোন কাগজ লাগবে?','help','text',true)
 }
 return y+h
}
function editor(p,m,narrow,x,y,w){
 const pad=m?(narrow?12:16):32,wide=w-2*pad,top=m?16:28
 const a=stretch(card(p,'04 / তথ্য সংশোধন',x,y,w,1000,W,m?20:24,line))
 const group=stretch(card(a,'Correction fields',pad,top,wide,780))
 const between=m?12:20
 let t=dropdown(group,0,0,wide,'কী সংশোধন করবেন?','নিজের নাম (বাংলা)',true,m)
 const pair=stretch(card(group,'Compare registered and proposed name',0,t+between,wide,196))
 const hh=compareFields(pair,m,narrow,0,0,wide)
 prop(pair,{height:hh})
 col(pair,16)
 t=dropdown(group,0,t+2*between+hh,wide,'সংশোধনের কারণ','বানান ভুল')
 prop(group,{height:t})
 col(group,between)
 const more=stretch(card(a,'Add other corrections',pad,top+t+between,wide,m?104:48))
 const bw=m?wide:282
 button(more,0,0,bw,'আরও তথ্য সংশোধন করুন','add','outline',m)
 const addr=card(more,'Optional address changes',m?0:bw+28,m?56:0,m?wide:wide-bw-28,48)
 icon(addr,'check_box_outline_blank',0,12,P)
 txt(addr,'ঠিকানাও সংশোধন করতে চাই',34,m?12:10,addr.width-34,m?'Label/M':'Label/L',ink)
 row(addr,10)
 if(m)col(more,8)
 else row(more,28)
 t=top+t+between+more.height
 if(m)t=verification(a,m,narrow,pad,t+between,wide)
 const nav=stretch(card(a,'Continue to documents',pad,t+between,wide,m?56:84))
 if(!m){
   rect(nav,'Divider',0,0,wide,1,line)
   const prev=card(nav,'Review before submission',0,30,332,52)
   icon(prev,'visibility',0,14,sub)
   txt(prev,'জমা দেওয়ার আগে সব তথ্য\nআবার দেখে নিতে পারবেন।',34,0,298,'Body/S',sub)
   row(prev,10)
 }
 button(nav,m?0:wide-268,m?0:28,m?wide:268,'কাগজপত্র যোগ করুন','arrow_forward','filled')
 if(m)row(nav,0,mid)
 const h=t+between+nav.height+top
 prop(a,{height:h})
 col(a,between,pad,top)
 return y+h
}
function revised(p){
 const m=p.width<600,narrow=p.width<360,ma=m?16:96,w=p.width-ma*2
 const hy=header(p,m,narrow)
 const start=progress(p,m,narrow,hy)
 const top=m?12:24,between=m?12:20
 const area=stretch(card(p,'Correction application',0,start,p.width,1900))
 const after=recordBar(area,m,narrow,ma,top,w)
 const grid=stretch(card(area,'Editing and guidance',ma,after+between,w,1400))
 const lw=m?w:712,rw=w-lw-32
 const left=grow(card(grid,'Edit and continue',0,0,lw,1100))
 let ty=m?notice(left,m,narrow,0,0,lw)+between:0
 ty=editor(left,m,narrow,0,ty,lw)
 ty=upcoming(left,m,narrow,0,ty+between,lw,false)
 ty=upcoming(left,m,narrow,0,ty+between,lw,true)
 if(m)ty=guidance(left,m,narrow,0,ty+between,lw)
 prop(left,{height:ty})
 col(left,between)
 if(!m){
   const aside=card(grid,'05 / Summary and help',lw+32,0,rw,800)
   let h=summary(aside,0,0,rw)
   h=verification(aside,false,false,0,h+between,rw)
   h=documents(aside,0,h+between,rw)
   h=guidance(aside,false,false,0,h+between,rw)
   prop(aside,{height:h})
   col(aside,between)
 }
 prop(grid,{height:ty})
 row(grid,32,L,L)
 const height=after+between+ty+(m?16:32)
 prop(area,{height})
 col(area,between,ma,top)
 prop(area,{paddingBottom:m?16:32})
 const art=(useMinar?shaheedMinar:memorial)(p,m,start+height,{path,card,G})
 const h=foot(p,m,narrow,art.y+art.height)
 prop(p,{height:h,clipsContent:true})
 col(p,0,0,0,false,mid)
}
const roots=[]
for(const m of [false,true])for(const rev of [false,true]){
 const name=(rev?'Refined  ·  B2.1':'Original  ·  B2')+'  /  '+(m?'Mobile 390':'Desktop 1440')
 const p=card(page,name,(m?3120:0)+(rev?(m?454:1504):0),0,m?390:1440,2600,F)
 roots.push(p)
 if(rev)revised(p)
 else original(p,m)
}

const fig=await exportFigFile(G,{documentName:'BDRIS • Correction B2.1'})
const round=await parseFigFile(fig.buffer.slice(fig.byteOffset,fig.byteOffset+fig.byteLength))
const all=[...round.getAllNodes()],texts=all.filter(n=>n.type==='TEXT')
const inspect=graph=>{const nodes=[...graph.getAllNodes()]
 console.log('Frames',graph.getChildren(graph.getPages()[0].id).map(n=>[n.width,n.height]))
 console.log('Nodes',Object.fromEntries([...new Set(nodes.map(n=>n.type))].map(t=>[t,nodes.filter(n=>n.type===t).length])), 'Variables',graph.variables.size,'Bindings',nodes.filter(n=>Object.keys(n.boundVariables).length).length,'Auto Layout',nodes.filter(n=>n.layoutMode!=='NONE').length,'Images',nodes.filter(n=>n.fills[0]?.imageHash).map(n=>[n.name,n.width]))}
inspect(G);inspect(round)
if(texts.some(n=>![ds.type.family.bn,ds.type.family.en].includes(n.fontFamily))||!round.images.has(sealHash)||round.getPages()[0].childIds.length!==4)throw Error('Figma round-trip validation failed')
if(all.filter(n=>n.type==='INSTANCE').some(n=>!round.getMainComponent(n.id)))throw Error('Missing component')
fs.writeFileSync(dir+'BDRIS B2 Comparison.fig',fig)
const clip=await buildFigmaClipboardHTML(roots,G)
console.log('Clipboard bytes',clip.length,'text families',[...new Set(texts.map(n=>n.fontFamily))])
const testRoots=[320,360].map(w=>{
 const o=card(page,'Responsive check / '+w,0,0,w,2300,F)
 revised(o)
 return o
})
writeReview({dir,G,roots,paths,sealPng,clip,read,testRoots})
if(useMinar){
 const blocks=[]
 for(const [idx,label] of [[1,'Desktop'],[3,'Mobile']]){
   const art=G.getChildren(roots[idx].id).find(n=>n.name.startsWith('Shaheed Minar'))
   const copy=await buildFigmaClipboardHTML([art],G)
   if(!copy.includes('figma'))throw Error('Missing artwork')
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+art.width+'" height="'+art.height+'" viewBox="0 0 '+art.width+' '+art.height+'">'+G.getChildren(art.id).map(g=>'<g>'+G.getChildren(g.id).map(v=>{const c=v.fills[0].color;return '<path fill="rgb('+[c.r,c.g,c.b].map(t=>Math.round(255*t)).join(',')+')" transform="translate('+v.x+' '+v.y+')" d="'+paths.get(v.name)+'"/>'}).join('')+'</g>').join('')+'</svg>'
   fs.writeFileSync(dir+'Shaheed-Minar-'+label+'.svg',svg)
   blocks.push({copy,label,svg})
 }
 const title='B2.1 · Shaheed Minar'
 fs.writeFileSync(dir+'Artwork.html', '<!doctype html><html lang="en"><meta charset="utf-8"><title>'+title+'</title><style>body{font:16px system-ui;background:#eaf1ec;margin:5%;color:#00382b}section{display:flex;flex-wrap:wrap;gap:32px;align-items:end}article{background:white;padding:18px;border-radius:24px}svg{display:block;margin:auto}div{background:#f7faf7;border-bottom:40px solid #004638;width:412px;padding-top:24px}button{border:1px solid #00634e;border-radius:30px;background:#00634e;color:white;padding:14px 20px;font:inherit;cursor:pointer}</style><h1>'+title+'</h1><section>'+blocks.map(({label,svg},i)=>'<article><div>'+svg+'</div><p><button id="b'+i+'">Copy '+label+' artwork</button></p></article>').join('')+'</section><p role="status"></p><script>const shapes='+JSON.stringify(blocks.map(b=>b.copy))+'; document.querySelectorAll("button").forEach((b,i)=>b.onclick=async()=>{await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([shapes[i]],{type:"text/html"})})]);document.querySelector("p[role]").textContent=i?"Mobile copied":"Desktop copied"})</script></html>')
}
