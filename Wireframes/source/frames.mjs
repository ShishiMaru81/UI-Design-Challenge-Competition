import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {SceneGraph} from '@open-pencil/scene-graph'
import {parseSVGPath} from './node_modules/@open-pencil/scene-graph/dist/parse-path.js'
import svgpath from 'svgpath'
import {prefetchFigmaSchema,buildFigmaClipboardHTML} from './node_modules/@open-pencil/core/dist/clipboard.js'
import {exportFigFile} from './node_modules/@open-pencil/core/dist/io/formats/fig/export/index.js'
import {parseFigFile} from './node_modules/@open-pencil/core/dist/io/formats/fig/read.js'
import {fontManager} from './node_modules/@open-pencil/core/dist/text/font/manager.js'
await prefetchFigmaSchema()
const read=x=>fs.readFileSync(x,'utf8'),ds=JSON.parse(read('../../BDRIS/tokens.json')), roles=ds.type.roles
for(let [lang,family] of Object.entries(ds.type.family))for(let w of [400,500,600]){
 const buf=fs.readFileSync((lang==='bn'?'noto-sans-bengali':'roboto')+'-'+w+'.ttf')
 await fontManager.markLoaded(family,{400:'Regular',500:'Medium',600:'SemiBold'}[w],buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}
const G=new SceneGraph(),page=G.getPages()[0]
const sealPng=fs.readFileSync('bd-government-seal.png')
const sealHash=createHash('sha1').update(sealPng).digest('hex')
const sealSrc='data:image/png;base64,'+sealPng.toString('base64')
G.images.set(sealHash,new Uint8Array(sealPng))
const seals=[]
G.updateNode(page.id,{name:'BDRIS   /   Home explorations'})
const W=255,ink=32,sub=77,rule=194,soft=244,pale=233
const paint=c=>c==null?[]:[{type:'SOLID',color:{r:c/255,g:c/255,b:c/255,a:1},visible:true,opacity:1}]
const opt=(c,r,l)=>({fills:paint(c),cornerRadius:r||0,strokes:l==null?[]:[{...paint(l)[0],align:'INSIDE',weight:1}]})
const node=(type,p,name,x,y,width,height,props={})=>G.createNode(type,p.id,{name,x,y,width,height,clipsContent:false,...props})
function frame(p,n,x,y,w,h,c=null,r=0,l=null){return node('FRAME',p,n,x,y,w,h,opt(c,r,l))}
function rect(p,n,x,y,w,h,c=rule,r=0,l=null){return node('RECTANGLE',p,n,x,y,w,h,opt(c,r,l))}
function text(p,s,x,y,w,role='Label/L',c=ink,align='LEFT',lang='bn',tag=''){
 let spec=roles[role],idx=lang==='bn'?0:2,h=spec[idx+1]
 const styleRuns=lang==='bn' ? [...s.matchAll(/[,?]/g)].map(({index})=>({start:index,length:1,style:{fontFamily:ds.type.family.en,fontWeight:spec[4],fontSize:spec[idx]}})) : []
 return node('TEXT',p,tag||s.replaceAll('\n',' '),x,y,w,h*s.split('\n').length,{text:s,styleRuns,fontFamily:ds.type.family[lang],fontWeight:spec[4],fontSize:spec[idx],lineHeight:{unit:'PIXELS',value:h},textAlignHorizontal:align,textAutoResize:'NONE',textAlignVertical:'CENTER',fills:paint(c)})
}
const raw={},vec=new Map()
function icon(p,s,x,y,c=ink,z=24){
 let key=s+z
 if(!vec.has(key)){let svg=read('../../BDRIS/assets/icons/'+s+'.svg')
 raw[s]=svg
 const d=Array.from(svg.matchAll(/<path[^>]* d="([^"]+)"/g)).map(m=>m[1]).join(' ')
 const path=svgpath(d).translate(0,960).scale(z/960).round(4).toString()
 vec.set(key,parseSVGPath(path,'NONZERO',{includeOpenRegions:true}))}
 return node('VECTOR',p,'Material / '+s,x,y,z,z,{fills:paint(c),vectorNetwork:structuredClone(vec.get(key))})
}
function action(p,x,y,w,s,kind='outline',symbol='',h=48){
 const b=frame(p,s,x,y,w,h,kind==='fill'?ink:kind==='tint'?pale:W,24,kind==='outline'?118:null),c=kind==='fill'?W:ink
 if(symbol)icon(b,symbol,14,(h-24)/2,c)
 text(b,s,symbol?38:4,(h-28)/2,w-(symbol?48:8),'Label/L',c,'CENTER')
 return b
}
function search(p,x,y,w,prompt,go=false){
 let b=frame(p,'Service directory search',x,y,w,56,W,28,105)
 icon(b,'search',18,16)
 text(b,prompt,54,14,w-(go?166:72),'Body/M',sub)
 if(go)action(b,w-100,4,96,'খুঁজুন','fill')
}
function arrow(p,x,y,w,title,symbol=null,h=56,last='arrow_forward',role='Label/L'){
 let b=frame(p,title,x,y,w,h)
 if(symbol)icon(b,symbol,0,h/2-12)
 text(b,title,symbol?36:0,(h-roles[role][1])/2,w-(symbol?68:32),role)
 icon(b,last,w-24,h/2-12,sub)
 return b
}
function header(p,m,concept){
 let w=p.width,margin=m?16:96,c=w-margin*2
 let hd=frame(p,'01   Government and navigation',0,0,w,m?116:128,W)
 let util=frame(hd,'Government identity and utilities',0,0,w,48,soft)
 text(util,'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',margin,12,m?224:400,'Label/M',sub)
 if(!m){icon(util,'accessibility_new',w-554,12);text(util,'প্রবেশগম্যতা',w-524,12,126,'Label/M');rect(util,'Separator',w-409,15,1,18);text(util,'বাংলা',w-380,12,60,'Label/M');rect(util,'Active language',w-380,37,36,2,ink);text(util,'English',w-324,12,72,'Label/L',sub,'LEFT','en');icon(util,'lock',w-198,12);text(util,'লগইন',w-166,12,68,'Label/M')}
 else {icon(util,'language',w-108,12);text(util,'English',w-78,12,62,'Label/L',ink,'LEFT','en')}
 let yy=m?58:64
 if(concept==='A'){
  seals.push(node('RECTANGLE',hd,'Government of Bangladesh seal',margin,yy,48,48,{
   fills:[{...paint(W)[0],type:'IMAGE',imageHash:sealHash,imageScaleMode:'FIT'}]
  }))
 }else{
  const placeholder=frame(hd,'Emblem placeholder',margin,yy,48,48,pale,24,144)
  text(placeholder,'BD',0,14,48,'Label/M',sub,'CENTER','en')
 }
 text(hd,'জন্ম ও মৃত্যু নিবন্ধন',margin+60,yy-1,m?204:400,m?'Title/S':'Title/L')
 text(hd,'BDRIS',margin+60,yy+(m?26:30),130,'Label/M',sub,'LEFT','en')
 if(m){let nav=frame(hd,'মেনু',w-105,yy,89,48,W,24,135);icon(nav,'menu',10,12);text(nav,'মেনু',40,10,46)}
 else {let nav=frame(hd,'Primary navigation',w-716,64,620,48);for(let [x,a,t] of [[0,72,'হোম'],[88,124,'জন্ম নিবন্ধন'],[232,124,'মৃত্যু নিবন্ধন'],[380,133,'সেবা নির্দেশিকা'],[535,85,'সহায়তা']]){
 let b=frame(nav,t,x,0,a,48,x===0?pale:null,24)
 text(b,t,0,10,a,'Label/L',ink,'CENTER')}}
 rect(hd,'Divider',0,hd.height-1,w,1,rule)
}
const tasks=['নতুন নিবন্ধন','তথ্য সংশোধন','আবেদনের অবস্থা','নিবন্ধন যাচাই']
const glyph=['description','edit','schedule','verified']
const names=['জন্ম','মৃত্যু']
function fullTitle(kind,i){let n=names[kind];return ['নতুন '+n+' নিবন্ধন',n+' তথ্য সংশোধন',n+' নিবন্ধন আবেদনের অবস্থা',n+' নিবন্ধন যাচাই'][i]}
const guides=[['description','প্রয়োজনীয় কাগজপত্র'],['info','সরকারি ফি'],['location_on','নিবন্ধন কার্যালয়'],['public','প্রবাসীদের জন্য']]
function footer(p,m,y){
 let w=p.width,M=m?16:96,c=w-2*M
 let b=frame(p,'Official links',0,y,w,m?200:112,soft)
 if(m){
 text(b,'রেজিস্ট্রার জেনারেলের কার্যালয়',M,22,c,'Title/S')
 text(b,'জন্ম ও মৃত্যু নিবন্ধন',M,54,c,'Body/S',sub)
 for(let [j,l] of ['আইন ও বিধিমালা','গোপনীয়তা','প্রবেশগম্যতা','লগইন'].entries())text(b,l,M+(j%2)*187,100+Math.floor(j/2)*48,170,'Label/M',sub)
 }else{
 text(b,'রেজিস্ট্রার জেনারেলের কার্যালয়',M,26,580,'Title/S')
 text(b,'জন্ম ও মৃত্যু নিবন্ধন',M,60,540,'Body/S',sub)
 for(let [x,l] of [[784,'আইন ও বিধিমালা'],[985,'গোপনীয়তা'],[1130,'প্রবেশগম্যতা'],[1290,'লগইন']])text(b,l,x,44,x===1290?68:180,'Label/M',sub)
 }
 return y+b.height
}
function help(p,m,y){
 let M=m?16:96,w=p.width-2*M,fw=m?w:760
 let f=frame(p,'Questions and support',M,y,w,m?420:240)
 text(f,'সচরাচর জিজ্ঞাসা',0,0,fw,m?'Title/L':'Headline/S')
 for(let [i,s] of ['জন্ম নিবন্ধন নম্বর কোথায় পাব?','ভুল তথ্য কীভাবে সংশোধন করব?','বিদেশ থেকে কীভাবে আবেদন করব?'].entries()){
 arrow(f,0,48+i*56,fw,s,null,56,'expand_more');rect(f,'Divider',0,103+i*56,fw,1)}
 let b=frame(f,'Human assistance',m?0:824,m?248:0,m?w:424,m?172:216,soft,16)
 icon(b,'help',20,22);text(b,'সহায়তা প্রয়োজন?',56,18,b.width-76,'Title/M')
 text(b,'প্রশ্ন থাকলে নিবন্ধন কার্যালয়ে যোগাযোগ করুন।',20,m?58:68,b.width-40,'Body/S',sub)
 action(b,20,m?108:144,156,'যোগাযোগ করুন')
 return y+f.height+(m?32:40)
}
function guide(p,m,y){
 let M=m?16:96,w=p.width-2*M,f=frame(p,'Preparation and overseas applicants',M,y,w,m?288:122)
 text(f,'আবেদনের আগে জেনে নিন',0,0,w,m?'Title/L':'Headline/S')
 for(let [i,[ic,t]] of guides.entries()){
 let item=frame(f,t,m?0:i*318,m?48+i*60:52,m?w:294,m?56:64,soft,12)
 arrow(item,16,0,item.width-32,t,ic,item.height)}
 return y+f.height+(m?32:48)
}
function home(p,m,y){
 let M=m?16:96,w=p.width-2*M,f=frame(p,'Service directory',M,y,w,m?666:584)
 text(f,'নাগরিক সেবা',0,0,w,m?'Headline/M':'Headline/L',ink,'CENTER')
 const searchWidth=m?w:624
 search(f,(w-searchWidth)/2,m?52:64,searchWidth,'আপনার প্রয়োজনীয় সেবা খুঁজুন')
 for(let k=0;k<2;k++){
 let n=names[k],a=frame(f,n+' নিবন্ধন',0,(m?132:152)+k*(m?276:228),w,m?256:204)
 text(a,n+' নিবন্ধন',0,0,m?210:440,m?'Title/M':'Title/L')
 text(a,'সব সেবা',w-114,2,80,'Label/L',sub,'RIGHT');icon(a,'expand_more',w-24,4)
 for(let i=0;i<4;i++){
 let t=fullTitle(k,i),u=m?171:294,b=frame(a,t,m?(i%2)*187:i*318,m?44+Math.floor(i/2)*112:48,u,m?100:144,W,16,163)
 let ic=frame(b,'Icon container',m?12:20,m?12:16,m?36:44,m?36:44,soft,12);icon(ic,glyph[i],m?6:10,m?6:10)
 icon(b,'arrow_forward',u-(m?36:44),m?18:26,sub)
 text(b,m?tasks[i]:t,m?12:20,m?58:68,u-(m?24:40),m?'Label/L':'Title/S')
 if(!m)text(b,['নিবন্ধনের আবেদন করুন','সনদের ভুল তথ্য ঠিক করুন','জমা দেওয়া আবেদন দেখুন','সনদের তথ্য মিলিয়ে দেখুন'][i],20,102,u-40,'Body/S',sub)
 }
 }
 return y+f.height+(m?28:40)
}
function intro(p,m,y){
 let M=m?16:96,w=p.width-2*M
 let lead=frame(p,'Find by keyword',0,y,p.width,m?282:316,soft)
 text(lead,'কী সেবা খুঁজছেন?',M,m?26:40,w,m?'Headline/M':'Display/S',ink,'CENTER')
 let q=m?358:820
 search(lead,(p.width-q)/2,m?86:116,q,m?'সেবার নাম লিখুন':'সেবার নাম লিখুন, যেমন জন্ম তথ্য সংশোধন',true)
 let chips=frame(lead,'Suggested destinations',m?M:421,m?158:196,m?358:598,48)
 let x=0
 for(let [i,t] of (m?['জন্ম তথ্য সংশোধন','সরকারি ফি','প্রবাসী সেবা']:['জন্ম তথ্য সংশোধন','আবেদনের অবস্থা','সরকারি ফি','প্রবাসী সেবা']).entries()){
 let ww=(m?[146,94,102]:[174,160,112,116])[i];let q=frame(chips,t,x,0,ww,48,W,24,162)
 text(q,t,4,m?12:10,ww-8,m?'Label/M':'Label/L',ink,'CENTER')
 x+=ww+(m?8:12)}
 text(lead,'এখানে ব্যক্তিগত তথ্য বা নিবন্ধন নম্বর লিখবেন না।',M,m?222:260,w,'Body/S',sub,'CENTER')
 y+=lead.height+(m?28:40)
 let d=frame(p,'Browse by task',M,y,w,m?474:400)
 text(d,'কাজ অনুযায়ী সেবা',0,0,w,m?'Title/L':'Headline/M')
 for(let [i,s] of tasks.entries()){
 let b=frame(d,s,0,(m?48:64)+i*(m?108:84),w,m?100:76,W,12,rule)
 icon(b,glyph[i],m?16:24,m?12:26)
 text(b,s,m?52:68,m?9:22,m?284:264,m?'Title/S':'Title/M')
 if(!m)text(b,['প্রথমবার নিবন্ধনের জন্য আবেদন করুন','সনদে ভুল থাকলে ঠিক করার আবেদন করুন','জমা দেওয়া আবেদনের অগ্রগতি দেখুন','বিদ্যমান নিবন্ধনের তথ্য মিলিয়ে দেখুন'][i],344,24,450,'Body/M',sub)
 for(let k=0;k<2;k++){
 let label=names[k]+' নিবন্ধন',x=m?12+k*171:834+200*k
 let r=frame(b,fullTitle(k,i),x,m?44:14,m?163:186,48,soft,24)
 text(r,label,8,10,r.width-44,'Label/L',ink,'CENTER');icon(r,'arrow_forward',r.width-36,12)
 }
 }
 return y+d.height+(m?28:40)
}
function hybrid(p,m,y){
 let M=m?16:96,w=p.width-2*M
 let title=frame(p,'Direct access and service search',M,y,w,m?112:64)
 text(title,'কোন সেবা প্রয়োজন?',0,m?0:4,m?w:690,m?'Headline/M':'Headline/L')
 search(title,m?0:760,m?56:0,m?w:488,'সেবা খুঁজুন')
 y+=title.height+(m?20:32)
 let body=frame(p,'Direct and guided routes',M,y,w,m?664:480)
 let direct=frame(body,'Direct • choose a record type',0,0,m?w:760,m?346:480,W,16,166)
 let tab=(direct.width-16)/2
 for(let i=0;i<2;i++){
 let a=frame(direct,names[i]+' নিবন্ধন',8+tab*i,8,tab,m?48:56,!i?ink:soft,12)
 if(!i)icon(a,'check_circle',m?12:106,m?12:16,W)
 text(a,names[i]+' নিবন্ধন',i?0:12,m?10:14,tab-(i?0:12),'Label/L',i?ink:sub,'CENTER')
 if(!i){let l=G.getNode(a.childIds.at(-1));G.updateNode(l.id,{fills:paint(W)})}
 }
 for(let i=0;i<4;i++){
 let b=frame(direct,fullTitle(0,i),m?16:24,(m?64:84)+i*(m?56:80),direct.width-(m?32:48),m?56:80)
 icon(b,glyph[i],0,m?16:28)
 text(b,fullTitle(0,i),m?36:48,m?14:10,b.width-68,m?'Label/L':'Title/M')
 if(!m)text(b,['প্রথমবার জন্ম নিবন্ধনের জন্য আবেদন করুন','নাম বা অন্য কোনো তথ্য ভুল হলে সংশোধনের আবেদন করুন','আগে জমা দেওয়া আবেদনের অগ্রগতি দেখুন','সনদের তথ্য নিবন্ধনের সঙ্গে মিলিয়ে দেখুন'][i],48,44,b.width-92,'Body/S',sub)
 icon(b,'arrow_forward',b.width-24,m?16:28)
 rect(b,'Separator',0,b.height-1,b.width,1,pale)
 }
 arrow(direct,m?16:24,m?290:412,direct.width-(m?32:48),'জন্ম নিবন্ধনের আরও সেবা',null,m?48:56,'expand_more')
 let guide=frame(body,'Guided • preparation by context',m?0:792,m?366:0,m?w:456,m?298:480,soft,16)
 let x=m?20:32,c=guide.width-2*x
 icon(guide,'help',x,m?20:32,ink,m?24:32)
 text(guide,'কোথা থেকে শুরু করবেন?',m?x+36:x,m?16:84,m?c-36:c,m?'Title/M':'Headline/S')
 text(guide,'আপনার কী কী লাগবে তা জেনে নিন।',x,m?58:138,c,'Body/M',sub)
 for(let [i,s] of ['সন্তানের জন্য আবেদন করব','বিদেশ থেকে আবেদন করব','সনদে ভুল আছে'].entries()){
 let t=frame(guide,s,x,(m?124:228)+i*(m?56:76),c,m?48:64,W,12,rule)
 arrow(t,14,0,t.width-28,s,null,t.height)}
 return y+body.height+(m?32:40)
}
function extra(p,m,y,k){
 let M=m?16:96,w=p.width-2*M
 let b=frame(p,'More services and procedures',M,y,w,m?178:72,soft,12)
 if(!m)text(b,'অন্যান্য সেবা',20,20,260,'Title/M')
 for(let [i,s] of ['সনদ পুনর্মুদ্রণ','আবেদনপত্র প্রিন্ট','সনদ বাতিলের নির্দেশনা'].entries()){
 let x=m?16:[306,597,892][i]
 arrow(b,x,m?5+i*56:8,m?w-32:[246,252,330][i],s,['refresh','print','info'][i],56,'expand_more')
 if(m&&i!==2)rect(b,'Divider',16,60+i*56,w-32,1,rule)
 }
 return y+b.height+(m?28:40)
}
const metadata=[
 ['A','Service first','Eight direct service tiles','Compare birth and death services without opening a menu.','Repeated labels take more vertical space on phones.'],
 ['B','Search first','Search or browse by task','Familiar phrases lead to suggestions. Each task offers both record types.','Search quality matters. The paired choices can feel repetitive.'],
 ['C','Hybrid','Direct actions and optional guidance','Experienced users can act at once. Guidance is available for specific situations.','Death services require switching tabs and guidance sits lower on phones.']
]
const roots=[]
for(let [i,[k,name]] of metadata.entries())for(let m of [false,true]){
 let f=frame(page,k+'   /   '+name+'   /   '+(m?'Mobile 390':'Desktop 1440'),i*2040+(m?1504:0),0,m?390:1440,2000,W)
 roots.push(f);header(f,m,k)
 let y=[home,intro,hybrid][i](f,m,(m?116:128)+(i===1?0:m?24:36))
 y=extra(f,m,y,k);y=guide(f,m,y);y=help(f,m,y);y=footer(f,m,y);G.updateNode(f.id,{height:y,clipsContent:true})
}
const all=[...G.getAllNodes()]
console.log('Layers',all.length,'text',all.filter(n=>n.type==='TEXT').length)
const fig=await exportFigFile(G,{documentName:'BDRIS • Homepage wireframes'})
fs.writeFileSync('../BDRIS Home.fig',fig)
const round=await parseFigFile(fig.buffer.slice(fig.byteOffset,fig.byteOffset+fig.byteLength))
console.log('Round trip',round.getPages()[0].childIds.length,[...round.getAllNodes()].filter(n=>n.type==='TEXT').length)
const embedded=[...round.getAllNodes()].filter(n=>n.fills?.[0]?.imageHash===sealHash)
console.log('Government seal',embedded.map(n=>[n.name,n.x,n.y,n.width,n.height,n.fills[0].imageScaleMode]))
if(embedded.length!==2||!round.images.has(sealHash))throw Error('Check the embedded seal')
const mixed=[...round.getAllNodes()].filter(n=>n.type==='TEXT'&&n.styleRuns.some(run=>run.style.fontFamily===ds.type.family.en))
console.log('Punctuation runs preserved',mixed.length,mixed[0]?.styleRuns)
const color=c=>c?'rgb('+Math.round(c.r*255)+','+Math.round(c.g*255)+','+Math.round(c.b*255)+')':'transparent'
const e=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function preview(n,root=false){
 const fg=color(n.fills?.[0]?.color)
 let style='position:absolute;left:'+(root?0:n.x)+'px;top:'+(root?0:n.y)+'px;width:'+n.width+'px;height:'+n.height+'px;'
 if(n.fills[0]?.imageHash===sealHash)return '<img alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের সিল" style="'+style+'object-fit:contain" src="'+sealSrc+'">'
 if(n.type==='TEXT')return '<div class="txt" style="'+style+'font:'+n.fontWeight+' '+n.fontSize+'px/'+n.lineHeight.value+'px '+n.fontFamily+',Roboto;text-align:'+n.textAlignHorizontal+';color:'+fg+'">'+e(n.text)+'</div>'
 if(n.type==='VECTOR')return '<div style="'+style+'fill:'+fg+'">'+raw[n.name.split(' / ')[1]].replace('height="24"','height="100%"').replace('width="24"','width="100%"')+'</div>'
 if(n.strokes.length)style+='box-shadow:inset 0 0 0 1px '+color(n.strokes[0].color)+';'
 return '<div style="'+style+'border-radius:'+n.cornerRadius+'px;background:'+fg+'">'+n.childIds.map(id=>preview(G.getNode(id))).join('')+'</div>'
}
const clips=[]
for(let i=0;i<3;i++)clips.push(await buildFigmaClipboardHTML(roots.slice(i*2,i*2+2),G))
clips.push(await buildFigmaClipboardHTML(roots,G))
const fonts=['roboto','noto-sans-bengali'].map((file,i)=>'@font-face{font-family:'+(i?'Noto Sans Bengali':'Roboto')+';font-weight:100 900;src:url(data:font/woff2;base64,'+fs.readFileSync('../../BDRIS/assets/fonts/'+file+'.woff2').toString('base64')+')}').join('')
let html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BDRIS • Homepage wireframes</title><style>'+fonts+
'body{background:#ededed;font:16px/1.55 Roboto,sans-serif;color:#202020;margin:0}main{max-width:1910px;margin:auto;padding:20px 3vw 60px}header,nav,.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}header{margin-bottom:16px}h1,h2,p{margin:0}button{background:white;min-height:44px;padding:10px 18px;border:1px solid #999;border-radius:24px;font:500 15px Roboto;cursor:pointer}button[aria-pressed=true],button:hover{color:white;background:#222}button:focus-visible{outline:3px solid #444;outline-offset:3px}section{margin-top:24px}article{padding:18px 0;border-top:1px solid #aaa}.sheet{display:flex;align-items:flex-start;justify-content:space-between;gap:28px;overflow:auto;padding:4px}.board{flex:none;position:relative;background:white;box-shadow:0 0 0 1px #ccc}.page{position:absolute;transform-origin:0 0;top:0;left:0}.txt{white-space:pre;font-kerning:normal}summary{cursor:pointer}small{color:#555}b{font-weight:600}.notes{margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:20px}#status{min-height:24px}label{display:flex;gap:6px}h1{font-size:clamp(22px,3vw,34px)}@media(max-width:760px){.notes{display:block}.sheet{display:block}.board{margin:0 auto 20px}}</style><main><header><div><small>BDRIS &nbsp; / &nbsp; LOW FIDELITY &nbsp; • &nbsp; 1440 + 390</small><h1>Homepage wireframes</h1></div><button data-copy="3">Copy all six Figma frames</button></header><nav><div>'+['A · Service first','B · Search first','C · Hybrid','All concepts'].map((s,i)=>'<button data-tab="'+i+'">'+s+'</button>').join(' ')+'</div><div><button data-mode="pair">Pair</button> <button data-mode="desktop">Desktop</button> <button data-mode="mobile">Mobile</button> <button data-mode="actual">100%</button></div></nav><div id="status" role="status"></div>'+
metadata.map(([k,name,title,benefit,cost],i)=>'<section><article><div class="top"><h2>'+k+' &nbsp; / &nbsp; '+title+'</h2><button data-copy="'+i+'">Copy pair '+k+'</button></div><div class="notes"><p><b>Strength</b> &nbsp;'+benefit+'</p><p><b>Trade-off</b> &nbsp;'+cost+'</p></div></article><div class="sheet">'+roots.slice(i*2,i*2+2).map(n=>'<div class="board" lang="bn" data-w="'+n.width+'" data-h="'+n.height+'"><div class="page">'+preview(n,true)+'</div></div>').join('')+'</div></section>').join('')+'<p>Static wireframes. The BD circle reserves space for the government emblem. Copy a pair into an empty Figma canvas with Ctrl+V to edit it.</p><details><summary>Font and symbol licences</summary><pre style="white-space:pre-wrap">'+fs.readdirSync("../../BDRIS/assets/licenses").map(f=>e(read("../../BDRIS/assets/licenses/"+f))).join('\n')+'</pre></details></main><script>const data='+JSON.stringify(clips)+';'+read('controls.js')+'</script></html>'
html=html.replace('The BD circle reserves space for the government emblem.','Concept A uses the supplied government seal. The BD circles in B and C are placeholders.')
fs.writeFileSync('../Review.html',html)
const mark=await buildFigmaClipboardHTML([seals[0]],G)
fs.writeFileSync('seal.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>BDRIS • Government seal</title><body style="font:18px system-ui;margin:60px"><img width="128" height="128" src="'+sealSrc+'"><p>Government of Bangladesh seal · 48 × 48</p><button style="padding:12px 24px" id="copy">Copy Figma seal</button><p role="status"></p><script>document.getElementById("copy").onclick=async()=>{await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob(['+JSON.stringify(mark)+'],{type:"text/html"})})]);document.querySelector("[role=status]").textContent="Seal copied"}</script></body></html>')
console.log('Frames',roots.map(x=>[x.width,x.height]),'payloads',clips.map(v=>v.length))


