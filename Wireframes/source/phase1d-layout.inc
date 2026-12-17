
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
const roots=[]
for(const m of [false,true])for(const isB of [false,true]){
 const name=(isB?'B2.2  ·  Birth correction':'A1.2  ·  Homepage')+'  /  '+(m?'Mobile 390':'Desktop 1440')
 const p=card(page,name,(m?3120:0)+(isB?(m?454:1504):0),0,m?390:1440,2600,F)
 roots.push(p)
 if(isB)correction(p);else home(p)
}

