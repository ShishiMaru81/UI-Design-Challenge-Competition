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
G.updateNode(page.id,{name:'BDRIS   /   Birth registration corrections'})
const W=255,ink=32,sub=77,rule=194,soft=244,pale=233
const paint=c=>c==null?[]:[{type:'SOLID',color:{r:c/255,g:c/255,b:c/255,a:1},visible:true,opacity:1}]
const opt=(c,r,l)=>({fills:paint(c),cornerRadius:r||0,strokes:l==null?[]:[{...paint(l)[0],align:'INSIDE',weight:1}]})
const node=(type,p,name,x,y,width,height,props={})=>G.createNode(type,p.id,{name,x,y,width,height,clipsContent:false,...props})
function frame(p,n,x,y,w,h,c=null,r=0,l=null){return node('FRAME',p,n,x,y,w,h,opt(c,r,l))}
function rect(p,n,x,y,w,h,c=rule,r=0,l=null){return node('RECTANGLE',p,n,x,y,w,h,opt(c,r,l))}
function text(p,s,x,y,w,role='Label/L',c=ink,align='LEFT',lang='bn',tag=''){
 let spec=roles[role],idx=lang==='bn'?0:2,h=spec[idx+1]
 const styleRuns=lang==='bn' ? [...s.matchAll(/[,:?().\/]/g)].map(({index})=>({start:index,length:1,style:{fontFamily:ds.type.family.en,fontWeight:spec[4],fontSize:spec[idx]}})) : []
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
 if(!m){icon(util,'accessibility_new',w-554,12);text(util,'প্রবেশগম্যতা',w-524,12,108,'Label/M');rect(util,'Separator',w-409,15,1,18);text(util,'বাংলা',w-380,12,52,'Label/M');rect(util,'Active language',w-380,37,36,2,ink);text(util,'English',w-324,12,72,'Label/L',sub,'LEFT','en');icon(util,'lock',w-198,12);text(util,'লগইন',w-166,12,68,'Label/M')}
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
 let b=frame(nav,t,x,0,a,48,x===88?pale:null,24)
 text(b,t,0,10,a,'Label/L',ink,'CENTER')}}
 rect(hd,'Divider',0,hd.height-1,w,1,rule)
}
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
 for(let [x,l] of [[784,'আইন ও বিধিমালা'],[985,'গোপনীয়তা'],[1130,'প্রবেশগম্যতা'],[1290,'লগইন']])text(b,l,x,44,x===1290?68:140,'Label/M',sub)
 }
 return y+b.height
}

const sr=ds.radius, H=ds.size.control, muted=82, light=248
const num='০১২৩৪৫৬৭৮৯'
function top(p,m,kind){
 header(p,m,'A')
 const x=m?16:96,w=p.width-2*x,y=m?120:144
 const b=frame(p,'02   Service title and navigation',x,y,w,m?100:108)
 icon(b,'arrow_back',0,12,sub)
 text(b,'হোমে ফিরুন',34,10,112,'Label/L',sub)
 if(!m){
 rect(b,'Separator',154,12,1,24)
 text(b,'জন্ম নিবন্ধন',178,10,200,'Body/M',sub)
 }
 const help=frame(b,'সহায়তা',w-(m?100:124),m?0:54,m?100:124,48,m?W:soft,24)
 icon(help,'help',m?4:14,12);text(help,'সহায়তা',m?34:46,10,64,'Label/L')
 text(b,'জন্ম নিবন্ধন সংশোধন',0,m?52:54,m?w:900,m?'Headline/M':'Headline/L')
 return y+b.height+(m?12:24)
}
function field(p,x,y,w,label,value,symbol='',options={}){
 const h=92+(options.helper?32:0)
 const f=frame(p,'Field   /   '+label,x,y,w,h)
 text(f,label,0,0,w,'Label/L')
 const box=frame(f,'Input',0,36,w,H,W,sr.sm,113)
 text(box,value,16,14,w-(symbol?68:32),'Body/M',options.filled?ink:muted)
 if(symbol)icon(box,symbol,w-40,16,sub)
 if(options.helper)text(f,options.helper,0,98,w,'Body/S',sub)
 return f
}
function line(p,x,y,w){rect(p,'Divider',x,y,w,1,218)}
function fold(p,x,y,w,s,sym='help',h=60){
 let a=arrow(p,x,y,w,s,sym,h,'expand_more','Label/L')
 line(a,0,h-1,w)
 return a
}
function cta(p,x,y,w,label,symbol='arrow_forward'){
 const b=frame(p,'Primary   /   '+label,x,y,w,56,ink,28)
 const group=Math.min(w-24,Math.max(162,label.length*9+32))
 const start=(w-group)/2
 text(b,label,start,14,group-26,'Label/L',W,'CENTER')
 icon(b,symbol,start+group-24,16,W)
 return b
}
function smallNote(p,x,y,w,msg,sym='info'){
 const b=frame(p,'Notice',x,y,w,Math.max(56,24+msg.split('\n').length*26),soft,sr.md)
 icon(b,sym,14,14,sub)
 text(b,msg,48,12,w-60,'Body/S',sub)
 return b
}
function stage(p,x,y,i,t,active,width,fill=soft){
 let stage=frame(p,'Step '+i+'   /   '+t,x,y,width,48)
 let n=frame(stage,'Number',0,4,40,40,active?ink:W,20,active?null:162)
 text(n,num[i],0,6,40,'Label/L',active?W:sub,'CENTER')
 text(stage,t,52,10,width-52,'Label/L',active?ink:sub)
}
function progress(p,m,y){
 const w=m?358:1248,b=frame(p,'03   Application progress',m?16:96,y,w,m?60:88,m?null:soft,sr.lg)
 if(m){
  text(b,'ধাপ ১ / ৪',0,0,125,'Label/M',sub)
  text(b,'নিবন্ধন খুঁজুন',136,0,222,'Label/L',ink,'RIGHT')
  for(let i=0;i<4;i++)rect(b,'Progress '+(i+1),i*91.5,40,83.5,6,i?218:ink,3)
 }else{
  const steps=[[32,196,'নিবন্ধন খুঁজুন'],[344,184,'তথ্য সংশোধন'],[652,204,'কাগজপত্র ও পরিচয়'],[982,244,'যাচাই ও জমা']]
  steps.forEach(([x,width,t],i)=>{
   stage(b,x,20,i+1,t,!i,width)
   if(i<3)rect(b,'Connector',x+width+8,43,steps[i+1][0]-x-width-32,2,192)
  })
 }
 return y+b.height+(m?8:28)
}
function certificate(p,x,y,w){
 const b=frame(p,'Registration number locator',x,y,w,302,soft,sr.lg)
 icon(b,'description',24,24);text(b,'নিবন্ধন নম্বর কোথায় পাবেন?',60,20,w-84,'Title/M')
 text(b,'সনদের ওপরের দিকে ১৭ অঙ্কের নম্বরটি দেখুন।',24,64,w-48,'Body/M',sub)
 const paper=frame(b,'Example certificate   /   illustration',(w-380)/2,112,380,164,W,sr.sm,188)
 text(paper,'জন্ম নিবন্ধন সনদ',16,12,348,'Title/S',ink,'CENTER')
 line(paper,16,49,348)
 text(paper,'জন্ম নিবন্ধন নম্বর',16,68,132,'Label/M',sub)
 const box=frame(paper,'Number highlighted',152,60,212,40,soft,6,70)
 text(box,'XXXX XXXX XXXX XXXXX',0,10,212,'Label/M',ink,'CENTER','en')
 for(let i=0;i<2;i++){rect(paper,'Sample line',16,118+i*18,102,6,222,3);rect(paper,'Sample line',152,118+i*18,i?148:204,6,222,3)}
}
function wizard(p,m,y){
 y=progress(p,m,y)
 const x=m?16:96,w=m?358:660,pad=m?0:50,base=m?0:32,c=w-pad*2
 const f=frame(p,'04   Record lookup',x,y,w,m?524:624,W,m?0:sr.lg,m?null:rule)
 if(!m)text(f,'আপনার নিবন্ধন খুঁজুন',pad,base,c,'Headline/S')
 const z=m?0:88
 field(f,pad,z,c,'জন্ম নিবন্ধন নম্বর','১৭ অঙ্কের নম্বর লিখুন','',{helper:'বাংলা বা ইংরেজি অঙ্ক ব্যবহার করতে পারেন।'})
 field(f,pad,z+140,c,'জন্ম তারিখ','দিন / মাস / বছর','calendar_today')
 const token=frame(f,'Security code   /   sample only',pad,z+252,c,168)
 text(token,'নিরাপত্তা কোড',0,0,c,'Label/L')
 const code=frame(token,'Sample challenge',0,36,m?122:202,56,soft,sr.sm)
 text(code,'K 7 A 4',0,12,code.width,'Title/L',ink,'CENTER','en')
 action(token,m?130:222,40,m?136:160,'নতুন কোড','outline','refresh')
 action(token,m?274:396,40,m?84:164,'শুনুন','outline')
 const input=frame(token,'Security code input',0,104,c,56,W,sr.sm,113)
 text(input,'কোডটি লিখুন',16,14,c-32,'Body/M',muted)
 cta(f,pad,z+436,c,'নিবন্ধন খুঁজুন','search')
 if(m){
  const h=frame(p,'05   Help and preparation',16,y+524,358,350)
  smallNote(h,0,0,358,'দেশে মোবাইল নম্বর আর বিদেশে বাংলাদেশ\nমিশনে ইমেইল যুক্ত থাকতে হবে।','info')
  text(h,'সহায়তা ও নির্দেশনা',0,100,358,'Title/M')
  ;['নিবন্ধন নম্বর কোথায় পাব?','বাবা বা মায়ের নাম বদলাতে চাই','মোবাইল বা ইমেইল যুক্ত নেই','নিবন্ধন খুঁজে পাচ্ছি না'].forEach((s,i)=>fold(h,0,140+i*52,358,s,'',52))
  return y+524+350+32
 }
 const side=frame(p,'05   Help and preparation',792,y,552,624)
 certificate(side,0,0,552)
 text(side,'আবেদনের আগে জেনে নিন',0,334,552,'Title/L')
 text(side,'দেশে নিবন্ধনের সঙ্গে মোবাইল নম্বর যুক্ত থাকতে হবে। বিদেশে\nবাংলাদেশ মিশনের মাধ্যমে আবেদনে সংযুক্ত ইমেইল প্রয়োজন।',0,380,552,'Body/M',sub)
 ;['বাবা বা মায়ের নাম সংশোধনের নিয়ম','মোবাইল বা ইমেইল যুক্ত নেই','নিবন্ধন খুঁজে পাচ্ছি না'].forEach((s,i)=>fold(side,0,450+i*58,552,s,'',58))
 return y+624+48
}


function sectionTitle(p,x,y,w,i,label,collapsed=false){
 const s=frame(p,'Section   /   '+label,x,y,w,48)
 const b=frame(s,'Index',0,6,36,36,soft,18)
 text(b,num[i],0,4,36,'Label/L',ink,'CENTER')
 text(s,label,48,8,w-80,'Title/M')
 icon(s,collapsed?'expand_more':'expand_less',w-24,12,sub)
}
function single(p,m,y){
 const x=m?16:436,w=m?358:908,pad=m?16:28,c=w-2*pad
 if(!m){
  const nav=frame(p,'03   In-page section navigation',96,y,300,560)
  const links=frame(nav,'Section links',0,0,300,318,soft,16)
  text(links,'এই আবেদনে',20,20,260,'Title/M')
  ;['নিবন্ধনের তথ্য','যা সংশোধন করবেন','কাগজপত্র','আবেদনকারীর তথ্য'].forEach((v,i)=>{
   const a=frame(links,v,12,68+58*i,276,54,i===1?W:null,10)
   if(i===1)rect(a,'Active',0,8,4,38,ink,2)
   icon(a,['check_circle','edit','description','shield'][i],16,15,i===1?ink:sub)
   text(a,v,54,13,214,i===1?'Label/L':'Body/M',i===1?ink:sub)
  })
  text(nav,'কীভাবে সংশোধন করবেন?',0,350,300,'Title/S')
  text(nav,'সনদের বর্তমান তথ্যের সঙ্গে নতুন তথ্য\nমিলিয়ে নিন। একাধিক ভুল থাকলে একই\nআবেদনে সেগুলো যোগ করতে পারেন।',0,396,300,'Body/S',sub)
  arrow(nav,0,492,298,'সংশোধনের নিয়ম দেখুন','help',56,'open_in_new')
 }
 const verified=frame(p,'04   Record found   /   sample',x,y,w,84,soft,sr.md)
 icon(verified,'check_circle',m?14:24,16)
 text(verified,'নিবন্ধন পাওয়া গেছে',m?46:60,12,m?202:520,'Title/S')
 text(verified,'নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭',m?46:60,44,m?202:520,'Body/S',sub)
 action(verified,w-(m?100:172),18,m?88:148,m?'বদলান':'নিবন্ধন বদলান')
 y+=m?100:108
 const f=frame(p,'05   Correction   /   one spelling change',x,y,w,m?628:504,W,sr.lg,rule)
 sectionTitle(f,pad,m?12:20,c,1,'যা সংশোধন করবেন')
 let t=m?76:88
 field(f,pad,t,m?c:410,'তথ্যের ধরন','নিজের নাম (বাংলা)','expand_more',{filled:true})
 if(!m)field(f,pad+438,t,410,'সংশোধনের কারণ','বানান ভুল','expand_more',{filled:true})
 t+=116
 const old=frame(f,'Read-only   /   current name',pad,t,m?c:384,92,soft,10)
 text(old,'সনদে আছে',16,10,old.width-60,'Label/M',sub)
 text(old,'তাসনিম আক্তার',16,44,old.width-32,'Title/M')
 icon(old,'lock',old.width-40,12,sub)
 if(!m)icon(f,'arrow_forward',pad+398,t+42,sub)
 field(f,pad+(m?0:438),t+(m?108:0),m?c:410,'সঠিক নাম','তাসনীম আক্তার','',{filled:true})
 if(m)field(f,pad,t+216,c,'সংশোধনের কারণ','বানান ভুল','expand_more',{filled:true})
 const more=m?520:336
 action(f,pad,more,m?c:242,'আরও তথ্য যোগ করুন','outline','add')
 if(!m){line(f,pad,408,c);fold(f,pad,422,c,'ঠিকানাও সংশোধন করতে চাই','location_on',60)}
 else {fold(f,pad,572,c,'ঠিকানাও সংশোধন করতে চাই','location_on',52)}
 y+=f.height+(m?16:24)
 const docs=frame(p,'06   Supporting documents',x,y,w,m?270:216,W,16,rule)
 sectionTitle(docs,pad,m?12:18,c,2,'কাগজপত্র')
 text(docs,'সঠিক নামের প্রমাণপত্রের ছবি দিন।',pad,m?74:80,c,'Body/M',sub)
 const upload=frame(docs,'Evidence upload',pad,m?118:124,c,m?132:68,soft,12)
 action(upload,m?12:14,m?12:10,m?c-24:210,'ছবি নির্বাচন করুন','outline','add')
 const noteX=m?12:248
 text(upload,'JPG, JPEG, PNG',noteX,m?70:22,m?c-24:144,'Label/M',sub,m?'CENTER':'LEFT','en')
 text(upload,'প্রতি ছবি সর্বোচ্চ ২ মেগাবাইট',m?12:406,m?96:20,m?c-24:c-424,'Body/S',sub,m?'CENTER':'LEFT')
 y+=docs.height+(m?16:24)
 const person=frame(p,'07   Applicant   /   contact and verification',x,y,w,m?132:114,W,16,rule)
 sectionTitle(person,pad,m?12:18,c,3,'আবেদনকারীর তথ্য',true)
 text(person,m?'সম্পর্ক বেছে নিন। মোবাইল বা ইমেইলে\nপাওয়া কোড দিয়ে পরিচয় যাচাই করুন।':'সম্পর্ক বেছে নিন। মোবাইল বা ইমেইলে পাওয়া কোড দিয়ে পরিচয় যাচাই করুন।',pad+(m?0:48),m?64:70,c-(m?0:48),'Body/S',sub)
 y+=person.height+24
 const end=frame(p,'08   Review before submission',x,y,w,m?176:112)
 const caption=m?'আবেদন জমা দেওয়ার আগে সব তথ্য\nআরেকবার দেখে নিতে পারবেন।':'আবেদন জমা দেওয়ার আগে সব তথ্য আরেকবার দেখে নিতে পারবেন।'
 text(end,caption,0,m?0:16,m?w:560,'Body/S',sub,m?'CENTER':'LEFT')
 cta(end,m?0:w-266,m?72:0,m?w:266,'আবেদন দেখে নিন')
 return y+end.height
}


function optionRow(p,x,y,w,labels,chosen){
 const gap=8,c=(w-gap*(labels.length-1))/labels.length
 labels.forEach((v,i)=>{
  let sel=i===chosen
  const a=frame(p,'Option   /   '+v+(sel?'   /   Chosen':''),x+i*(c+gap),y,c,52,sel?soft:W,sr.md,sel?ink:165)
  if(sel)G.updateNode(a.id,{strokes:[{...paint(ink)[0],align:'INSIDE',weight:2}]})
  icon(a,sel?'radio_button_checked':'radio_button_unchecked',c<130?10:16,14,sel?ink:sub)
  const start=c<130?40:52
  text(a,v,start,12,c-start-6,'Label/L',ink)
 })
}
function guided(p,m,y){
 const x=m?16:96,w=m?358:1248
 const choice=frame(p,'03   Choose a correction type',x,y,w,m?254:152)
 text(choice,'কোন তথ্যটি ঠিক করতে চান?',0,0,w,m?'Title/L':'Headline/S')
 const cats=[['edit','নিজের নাম'],['description','বাবা বা মায়ের নাম'],['calendar_today','জন্ম তারিখ'],['more_horiz','ঠিকানা বা অন্য তথ্য']]
 cats.forEach(([sym,s],i)=>{
  const active=i===1
  const a=frame(choice,'Topic   /   '+s,m?184*(i%2):318*i,m?48+Math.floor(i/2)*104:56,m?174:294,m?94:88,active?soft:W,14,active?ink:166)
  if(active)G.updateNode(a.id,{strokes:[{...paint(ink)[0],align:'INSIDE',weight:2}]})
  icon(a,sym,m?14:18,m?12:32)
  if(active)icon(a,'check_circle',a.width-(m?36:42),m?12:32)
  text(a,s,m?12:56,m?50:30,m?152:194,m?'Label/M':'Title/S')
 })
 y+=choice.height+(m?16:32)
 const questions=frame(p,'04   Parent-specific questions',x,y,m?w:676,m?420:516)
 text(questions,'বাবা বা মায়ের নাম সংশোধন',0,0,questions.width,m?'Title/M':'Title/L')
 text(questions,'উত্তর অনুযায়ী পরের কাজটি জানতে পারবেন।',0,m?36:44,questions.width,'Body/S',sub)
 const qw=m?358:640
 const qs=[['কার নাম ঠিক করতে চান?',['বাবার','মায়ের'],1],['মায়ের নিজের জন্ম নিবন্ধন আছে কি?',['হ্যাঁ','না','জানি না'],0],['মায়ের নিজের সনদেও কি নাম ভুল?',['হ্যাঁ','না','জানি না'],0]]
 qs.forEach(([s,labels,chosen],i)=>{
  const q=frame(questions,'Question '+(i+1)+'   /   '+s,0,(m?84:104)+(m?112:132)*i,qw,m?96:108)
  text(q,s,0,0,qw,m?'Label/L':'Title/S')
  optionRow(q,0,m?40:48,qw,labels,chosen)
 })
 if(m)y+=questions.height+12
 const result=frame(p,'05   Guidance   /   correct the mother’s record first',m?x:808,y,m?w:536,m?492:504,soft,16)
 const d=m?18:32,c=result.width-2*d
 icon(result,'info',d,m?18:28)
 text(result,'আপনার জন্য নির্দেশনা',d+34,m?16:26,c-34,'Label/L',sub)
 text(result,m?'আগে মায়ের নিজের সনদে\nনাম ঠিক করুন':'আগে মায়ের নিজের সনদে নাম ঠিক করুন',d,m?60:76,c,m?'Title/L':'Headline/S')
 const steps=[
  [m?'মায়ের জন্ম নিবন্ধন নম্বর ও জন্ম তারিখ দিয়ে\nতাঁর নাম সংশোধনের আবেদন করুন।':'মায়ের জন্ম নিবন্ধন নম্বর ও জন্ম তারিখ দিয়ে তাঁর নাম\nসংশোধনের আবেদন করুন।'],
  [m?'সংশোধন হলে আপনার নিবন্ধনের সঙ্গে\nমায়ের নম্বর যুক্ত আছে কি না দেখুন।':'সংশোধন হলে আপনার নিবন্ধনের সঙ্গে মায়ের নম্বর\nযুক্ত আছে কি না দেখুন।'],
  [m?'মায়ের নম্বর যুক্ত থাকলে সনদ আবার\nপ্রিন্ট করুন। না থাকলে নিবন্ধন কার্যালয়ে\nযোগাযোগ করুন।':'যুক্ত থাকলে নিজের সনদ আবার প্রিন্ট করুন। যুক্ত না থাকলে\nনিবন্ধন কার্যালয়ে যোগাযোগ করুন।']
 ]
 steps.forEach(([msg],i)=>{
  const sy=(m?144:148)+i*(m?78:80)
  const n=frame(result,'Instruction '+(i+1),d,sy,30,30,W,15,176)
  text(n,num[i+1],0,3,30,'Label/M',ink,'CENTER')
  text(result,msg,d+40,sy,c-40,'Body/S')
 })
 cta(result,d,m?410:416,c,'মায়ের নিবন্ধন খুঁজুন','search')
 y+=m?result.height+24:questions.height+32
 const aid=frame(p,'06   Alternative routes',x,y,w,m?184:96)
 if(m){
  fold(aid,0,0,w,'মায়ের নিবন্ধন নম্বর জানা নেই','help',60)
  arrow(aid,0,64,w,'নিবন্ধন কার্যালয় খুঁজুন','location_on',60)
  arrow(aid,0,124,w,'সনদ পুনর্মুদ্রণ','print',56)
 }else{
  line(aid,0,0,w)
  fold(aid,0,12,432,'মায়ের নিবন্ধন নম্বর জানা নেই','help',64)
  arrow(aid,488,12,368,'নিবন্ধন কার্যালয় খুঁজুন','location_on',64)
  arrow(aid,912,12,336,'সনদ পুনর্মুদ্রণ','print',64)
 }
 return y+aid.height+24
}
const metadata=[
 ['A','Step by step','Find the record','A short first step keeps the registration number, birth date and security code together.','Applicants must move to another step to compare changes.'],
 ['B','Single page','Check a name correction','A fictional record shows the current and corrected spelling, evidence upload and review in one place.','The long mobile form takes more scrolling.'],
 ['C','Guided','Choose the right record','A parent-name example explains when to correct the mother’s own record first.','The questions add work for people who already know the procedure.']
]
const roots=[]
for(let [i,[k,name]] of metadata.entries())for(let m of [false,true]){
 const f=frame(page,k+'   /   '+name+'   /   '+(m?'Mobile 390':'Desktop 1440'),i*2040+(m?1504:0),0,m?390:1440,2400,W)
 roots.push(f)
 const y=[wizard,single,guided][i](f,m,top(f,m,k))
 const height=footer(f,m,y)
 G.updateNode(f.id,{height,clipsContent:true})
}


const all=[...G.getAllNodes()]
console.log('Layers',all.length,'text',all.filter(n=>n.type==='TEXT').length)
const fig=await exportFigFile(G,{documentName:'BDRIS • Birth registration correction'})
fs.writeFileSync('../BDRIS Correction.fig',fig)
const round=await parseFigFile(fig.buffer.slice(fig.byteOffset,fig.byteOffset+fig.byteLength))
console.log('Round trip',round.getPages()[0].childIds.length,[...round.getAllNodes()].filter(n=>n.type==='TEXT').length)
const embedded=[...round.getAllNodes()].filter(n=>n.fills?.[0]?.imageHash===sealHash)
console.log('Government seal',embedded.map(n=>[n.name,n.x,n.y,n.width,n.height,n.fills[0].imageScaleMode]))
if(embedded.length!==6||!round.images.has(sealHash))throw Error('Check the embedded seal')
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
let html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BDRIS • Birth registration correction</title><style>'+fonts+
'body{background:#ededed;font:16px/1.55 Roboto,sans-serif;color:#202020;margin:0}main{max-width:1910px;margin:auto;padding:20px 3vw 60px}header,nav,.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}header{margin-bottom:16px}h1,h2,p{margin:0}button{background:white;min-height:44px;padding:10px 18px;border:1px solid #999;border-radius:24px;font:500 15px Roboto;cursor:pointer}button[aria-pressed=true],button:hover{color:white;background:#222}button:focus-visible{outline:3px solid #444;outline-offset:3px}section{margin-top:24px}article{padding:18px 0;border-top:1px solid #aaa}.sheet{display:flex;align-items:flex-start;justify-content:space-between;gap:28px;overflow:auto;padding:4px}.board{flex:none;position:relative;background:white;box-shadow:0 0 0 1px #ccc}.page{position:absolute;transform-origin:0 0;top:0;left:0}.txt{white-space:pre;font-kerning:normal}summary{cursor:pointer}small{color:#555}b{font-weight:600}.notes{margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:20px}#status{min-height:24px}label{display:flex;gap:6px}h1{font-size:clamp(22px,3vw,34px)}@media(max-width:760px){.notes{display:block}.sheet{display:block}.board{margin:0 auto 20px}}</style><main><header><div><small>BDRIS &nbsp; / &nbsp; LOW FIDELITY &nbsp; • &nbsp; 1440 + 390</small><h1>Birth registration correction</h1></div><button data-copy="3">Copy all six Figma frames</button></header><nav><div>'+['A · Step by step','B · Single page','C · Guided','All concepts'].map((s,i)=>'<button data-tab="'+i+'">'+s+'</button>').join(' ')+'</div><div><button data-mode="pair">Pair</button> <button data-mode="desktop">Desktop</button> <button data-mode="mobile">Mobile</button> <button data-mode="actual">100%</button></div></nav><div id="status" role="status"></div>'+
metadata.map(([k,name,title,benefit,cost],i)=>'<section><article><div class="top"><h2>'+k+' &nbsp; / &nbsp; '+title+'</h2><button data-copy="'+i+'">Copy pair '+k+'</button></div><div class="notes"><p><b>Strength</b> &nbsp;'+benefit+'</p><p><b>Trade-off</b> &nbsp;'+cost+'</p></div></article><div class="sheet">'+roots.slice(i*2,i*2+2).map(n=>'<div class="board" lang="bn" data-w="'+n.width+'" data-h="'+n.height+'"><div class="page">'+preview(n,true)+'</div></div>').join('')+'</div></section>').join('')+'<p>Static wireframes. The BD circle reserves space for the government emblem. Copy a pair into an empty Figma canvas with Ctrl+V to edit it.</p><details><summary>Font and symbol licences</summary><pre style="white-space:pre-wrap">'+fs.readdirSync("../../BDRIS/assets/licenses").map(f=>e(read("../../BDRIS/assets/licenses/"+f))).join('\n')+'</pre></details></main><script>const data='+JSON.stringify(clips)+';'+read('controls.js')+'</script></html>'
html=html.replace('The BD circle reserves space for the government emblem.','Fictional examples only. No personal data is collected.')
fs.writeFileSync('../Correction.html',html)




