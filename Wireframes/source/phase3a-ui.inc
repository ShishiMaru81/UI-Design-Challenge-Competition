
let pendingDock
function finishDock(p){
 const {s,to,mode,sym}=pendingDock;pendingDock=null
 const old=G.getChildren(p.id).slice()
 const h=meta[current].content
 prop(p,{layoutMode:'NONE',height:Ht,clipsContent:true})
 const body=card(p,'Scroll / Content viewport',0,0,Wd,Ht-84,F)
 prop(body,{clipsContent:true,horizontalConstraint:'STRETCH',verticalConstraint:'STRETCH'})
 const content=card(body,'Application content',0,0,Wd,h,F)
 for(const n of old){let {x,y}=n;G.reparentNode(n.id,content.id);prop(n,{x,y})}
 const bar=card(p,'Persistent action',0,Ht-84,Wd,84,W)
 prop(bar,{verticalConstraint:'MAX',horizontalConstraint:'STRETCH'})
 rect(bar,'Top divider',0,0,Wd,1,line)
 link(action(bar,16,12,Wd-32,s,sym,{filled:true,tw:248,center:true}),to,mode,s)
 meta[current].dock=true
}
function controls(p,id){
 if(staticSet)return
 const overlay=(re,to)=>match(p,re,to,'OVERLAY',false)
 const dirty=['edit','retained','document','file','review','verify','ready'].includes(id)
 overlay(/^মেনু \/|^জন্ম নিবন্ধন$|^সেবা নির্দেশিকা$|^A1.3 \/ জন্ম নিবন্ধনের সব সেবা/,dirty||id==='before'?'continueMenu':'menu')
 if(dirty)overlay(/^Step 1 \//,'change')
 overlay(/^সহায়তা$|\/ সহায়তা \/|^Other ways to get help/,'help')
 overlay(/^কার্যালয় খুঁজুন$|^নিবন্ধন কার্যালয় খুঁজুন$|^A1.3 \/ Find office|\/ নিবন্ধন কার্যালয় খুঁজুন|\/ কার্যালয় খুঁজুন/,'office')
 overlay(/^প্রবাসী সেবা$|^প্রবাসীদের জন্য$|\/ প্রবাসীদের জন্য |^FAQ \/ বিদেশ/,'abroad')
 overlay(/\/ বাবা বা মায়ের/,'parents')
 overlay(/^প্রয়োজনীয় কাগজপত্র$|\/ কোন প্রমাণপত্র লাগবে/,'proof')
 overlay(/^প্রবেশগম্যতা/,'access')
 overlay(/^Switch to English$/,'english')
 overlay(/^লগইন$/,'login')
 overlay(/^গোপনীয়তা$/,'privacy')
 overlay(/^আইন ও বিধিমালা$/,'rules')
 overlay(/^মৃত্যু নিবন্ধন$|^A1.3 \/ মৃত্যু নিবন্ধনের সব সেবা/,'death')
 if(id!=='home')match(p,/^হোম$|\/ হোমে ফিরুন \/|^BDRIS \/ Government identity/,dirty?'abandon':'home',dirty?'OVERLAY':'NAVIGATE',false)
}
function makeHome(){
 const p=openFrame('home','A1.3 • নাগরিক সেবা',0)
 home(p)
 if(!staticSet){
  match(p,/^জন্ম নিবন্ধন সংশোধন$|^Quick \/ Spell/,'lookup')
  for(const [re,to] of [[/^Service search$/,'search'],[/^FAQ \/ সনদে ভুল/,'faqFix'],[/^FAQ \/ জন্ম/,'number'],[/^FAQ \/ মোবাইল/,'phone'],[/^সরকারি ফি$/,'fees'],[/^নতুন জন্ম নিবন্ধন$/,'newBirth'],[/^নতুন মৃত্যু নিবন্ধন$/,'newDeath'],[/^মৃত্যু নিবন্ধন সংশোধন$/,'deathEdit'],[/^Quick \/ Status|নিবন্ধন আবেদনের অবস্থা$/,'status'],[/সনদ যাচাই$/,'check'],[/^সনদ পুনর্মুদ্রণ$/,'reprint'],[/^আবেদনপত্র প্রিন্ট$/,'print'],[/^সনদ বাতিলের নির্দেশনা$/,'cancel']])match(p,re,to,'OVERLAY')
  controls(p,'home');closeFrame(p)
 }
}
function makeEdit(state){
 const empty=state==='before',keep=state==='retained'
 const p=openFrame(state,empty?'নাম লিখুন':keep?'সংশোধন • ছবি সংরক্ষিত':'B2.3 • তথ্য সংশোধন',4)
 const top=progress(p,m,false,header(p,m,false,1),2)
 const pad=m?16:96,w=Wd-2*pad
 const area=card(p,'Application • নাম সংশোধন',pad,top+(m?12:24),w,1450)
 const left=m?w:748,side=w-left-24
 let y=0
 if(m){
   const r=card(area,'নির্বাচিত জন্ম নিবন্ধন',0,0,w,92,W,16,line)
   icon(r,'check_circle',14,14,P,20)
   txt(r,'নিবন্ধন নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭',40,12,w-48,'Label/M',sub)
   txt(r,currentName,14,45,200,'Title/S',D)
   link(action(r,w-124,36,112,'বদলান','refresh',{small:true,out:true,tw:58,center:true}),'change','OVERLAY')
   y=104
 } else y=record(area,false,false,0,0,w)+20
 const firstY=y, inset=m?16:26, iw=left-2*inset
 const a=card(area,'সংশোধনের তথ্য',0,y,left,820,W,20,line)
 let z=m?16:24
 z=dropdown(a,inset,z,iw,'কী সংশোধন করবেন?',fieldName,true,m)+(m?14:20)
 const cw=m?iw:(iw-20)/2
 for(let i=0;i<2;i++){
   const x=inset+(i&&!m?cw+20:0)
   const t=z+(i&&m?96:0)
   if(!i)icon(a,'lock',x,t+4,sub,20)
   txt(a,i?'প্রস্তাবিত নাম':'সনদে থাকা নাম',x+(i?0:26),t,cw-(i?0:26),'Label/L',i?P:sub)
   const b=card(a,i?'নতুন বানান':'সনদে থাকা নাম',x,t+34,cw,56,i?W:'surface-low',10,i?P:null)
   if(i&&empty)txt(b,'সঠিক নাম লিখুন',14,14,cw-28,'Body/M',sub)
   else richName(b,!!i,14,12,cw-28,'Title/M')
   if(i)link(b,empty?'edit':keep?'fieldKept':'field',empty?'PRESERVE':'OVERLAY')
 }
 z+=m?192:98
 txt(a,empty?'নমুনা নাম বসাতে খালি ঘরে চাপ দিন।':'প্রমাণপত্রের সঙ্গে নতুন বানান মিলিয়ে নিন।',inset,z,iw,'Body/S',sub)
 z+=m?40:44
 z=dropdown(a,inset,z,iw,'সংশোধনের কারণ',empty?'কারণ বেছে নিন':'বানান ভুল',false,m)+12
 const more=action(a,inset,z,iw,'আরও তথ্য বা ঠিকানা সংশোধন','add',{small:m})
 link(more,'more','OVERLAY');z+=54
 if(m){
   const note=card(a,'আবেদনসীমা',inset,z,iw,70,'limit-wash',12)
   icon(note,'info',12,13,'warning',20)
   txt(note,'সর্বোচ্চ ৪ বার আবেদন করা যায়।\nসব ভুল একই আবেদনে যোগ করুন।',42,9,iw-50,'Body/S','on-warning-container')
   z+=84
   if(!empty){
    const sum=card(a,'সংশোধনের সারসংক্ষেপ',inset,z,iw,64,mint,12)
    icon(sum,'check_circle',10,21,P,22)
    txt(sum,'১টি সংশোধন',40,8,158,'Label/L',D)
    txt(sum,'নামের বানান',40,34,156,'Label/M',sub)
    link(action(sum,iw-98,8,94,'বাদ দিন','close',{small:true,colour:'error'}),keep?'removeKept':'remove','OVERLAY')
    z+=74
   }else{
    txt(a,'এখনও কোনো সংশোধন যোগ করা হয়নি।',inset,z,iw,'Body/S',sub)
    z+=36
   }
 }else{
   z=limit(a,inset,z,iw,false,false)+18
 }
 rect(a,'Divider',inset,z,iw,1,line);z+=14
 icon(a,keep?'check_circle':'description',inset,z+2,P,22)
 txt(a,keep?'আগের ছবিটি রাখা হয়েছে':'সঠিক নামের প্রমাণপত্র',inset+30,z,iw-30,'Title/S',D)
 z+=32
 if(keep)txt(a,'sample.jpg   •   340 KB',inset,z,iw,'Body/M',sub,'LEFT','en')
 else{
   txt(a,'JPG, JPEG, PNG',inset,z,124,'Label/M',sub,'LEFT','en')
   txt(a,'সর্বোচ্চ ২ মেগাবাইট',inset+128,z,iw-128,'Label/M',sub)
 }
 z+=32
 const cta=empty?'নমুনা সংশোধন বসান':keep?'সংযুক্ত ছবি দেখুন':'পরের ধাপ — কাগজপত্র'
 const dest=empty?'edit':keep?'file':'document',mode=empty?'PRESERVE':'NAVIGATE'
 link(action(a,inset,z+4,m?iw:282,'কোন প্রমাণপত্র লাগবে?','help',{small:m}),'proof','OVERLAY')
 if(!m)link(action(a,left-inset-310,z,310,cta,'arrow_forward',{filled:true,tw:228,center:true}),dest,mode)
 z+=m?66:80
 prop(a,{height:z})
 y+=z
 if(m){
   if(staticSet){link(action(area,0,y+12,w,cta,'arrow_forward',{filled:true,tw:218,center:true}),dest,mode);y+=80}
   const h=card(area,'সহায়তা ও নির্দেশনা',0,y+12,w,148,mint,16)
   for(const [i,[t,sym,to]] of [['মোবাইল নম্বর যুক্ত না থাকলে','phone','phone'],['প্রবাসীদের জন্য নির্দেশনা','public','abroad'],['বাবা বা মায়ের নাম সংশোধনের নিয়ম','help','parents']].entries()){
     link(action(h,14,2+48*i,w-28,t,i===0?'shield':sym,{small:true}),to,'OVERLAY')
     if(i<2)rect(h,'Divider',14,50+48*i,w-28,1,line)
   }
   y+=160
 }else{
   const x=left+24
   let r=firstY
   if(empty){
     const sum=card(area,'সংশোধনের সারসংক্ষেপ • খালি',x,r,side,168,W,16,line)
     txt(sum,'সংশোধনের সারসংক্ষেপ',22,18,side-44,'Headline/S',D)
     txt(sum,'এখনও কোনো সংশোধন যোগ করা হয়নি।\nসঠিক নাম ও কারণ দিলে এখানে পরিবর্তন দেখবেন।',22,72,side-44,'Body/M',sub)
     r+=168
   }else r=summaryCard(area,false,false,x,r,side)
   r=helpPanel(area,x,r+16,side)
   y=Math.max(y,r)
 }
 prop(area,{height:y})
 const art=shaheedMinar(p,m,area.y+y+(m?18:32),{path,card,G})
 prop(p,{height:foot(p,m,false,art.y+art.height),clipsContent:true})
 if(staticSet)return
 controls(p,state)
 match(p,/অন্য নিবন্ধন খুঁজুন \/|^Step 1 \//,'change','OVERLAY',false)
 match(p,/^Select \/ নিবন্ধিত|\/ সম্পাদনা করুন \//,empty?'fieldEmpty':keep?'fieldKept':'field','OVERLAY')
 match(p,/^Select \/ (বানান ভুল|কারণ বেছে)/,empty?'whyEmpty':keep?'whyKept':'why','OVERLAY')
 if(!m&&!empty)match(p,/\/ বাদ দিন \//,keep?'removeKept':'remove','OVERLAY')
 closeFrame(p)
 if(m){pendingDock={s:cta,to:dest,mode,sym:'arrow_forward'};finishDock(p)}
}

