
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

