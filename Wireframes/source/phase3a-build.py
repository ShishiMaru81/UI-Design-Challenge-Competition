from pathlib import Path
def read(f):return Path(f).read_text('utf8')
s=read('phase2.mjs')
def part(a,b):return s[s.index(a):s.index(b,s.index(a)+1)]
def cut(t,start,end,new=''):
 i=t.index(start)
 return t[:i]+new+t[t.index(end,i+1):]
b=s[:s.index('function requirements(')]+part('function limit(','function nextStep(')+part('function helpPanel(','function finalReview(')+part('const roots=[],meta=','function controls(')
b=b.replace("const dir='../../Phase-2/'","const staticSet=process.argv.includes('--screens')\nconst dir='../../Phase-3A/'+(staticSet?'Screens/':'Prototype/')").replace("name:'10  /  Prototype  •  জন্ম নিবন্ধন সংশোধন'", "name:staticSet?'11  /  A1.3 + B2.3  •  Phase 3A':'12  /  Prototype  •  Phase 3A'").replace('BDRIS  /  Prototype','BDRIS  /  Phase 3A').replace("phase2-","phase3a-").replace('A1.2','A1.3').replace('B2.2','B2.3')
b=b.replace("h=m?164:188","h=m?176:200")
b=cut(b,' const hint=narrow?', ' if(m) return shortcuts',""" const hintWidth=m?340:460
 const hint=card(a,'Frequent searches',(w-hintWidth)/2,m?126:144,hintWidth,48)
 const hx=m?152:214,bw2=m?180:238
 const first=card(hint,'Quick / Spell',0,0,hx,48)
 const second=card(hint,'Quick / Status',hintWidth-bw2,0,bw2,48)
 txt(first,m?'নামের বানান ভুল':'নামের বানান ঠিক করুন',0,12,hx-12,'Label/M',P,'RIGHT')
 rect(hint,'Separator',hx+3,16,1,16,line)
 txt(second,'আবেদনের অবস্থা দেখুন',12,12,bw2-12,'Label/M',P)
""")
b=b.replace("icon(content,'expand_more'","icon(content,'arrow_forward'").replace("m?116:156","m?112:156").replace("x,0,cell,ht,W,16)","x,0,cell,ht,W,16,line)")
b=b.replace("m?146:180","m?134:166").replace("0,112,w,48","0,104,w,48").replace("0,m?48:52,m?w:w-160","0,m?44:46,m?w:w-160")
b=cut(b,"   const t=pin(card(main,'Application progress'",' }else{\n   const rail=',"""   const names=['নিবন্ধন খুঁজুন','তথ্য সংশোধন','কাগজপত্র','যাচাই ও জমা']
   txt(main,'ধাপ '+'১২৩৪'[activeIndex]+' (মোট ৪)',0,84,124,'Label/M',P)
   txt(main,names[activeIndex],w-180,82,180,'Label/L',D,'RIGHT')
   for(let i=0;i<4;i++)rect(main,'Progress '+(i+1),i*(w+6)/4,115,(w-18)/4,5,i<=activeIndex?P:'outline-variant',3)
""")
b=b.replace("function openFrame(","let flowNo=0,overlayNo=0\nfunction openFrame(")
b=cut(b,' const left=96+number*',' const a=card(page,device',""" number=isSheet?overlayNo++:flowNo++
 const left=96+number*(m?(isSheet?438:490):(isSheet?594:1540))
 const top=(m?2330:96)+(isSheet?(m?1000:1060):0)
""")
b=b.replace(" if(!n)throw Error('missing target '"," if(staticSet)return n\n if(!n)throw Error('missing target '")
b+=read("phase3a-ui.inc")
f=part('function screen(id,title,step,num){','function overlays()')
f=f.replace("   const h=place(56,12),bw=m?iw:316","   if(m){pendingDock={s,to,mode,sym};return}\n   const h=place(56,12),bw=316")
f=f.replace("   if(to)link(box,to,mode,label)","   if(to)link(box,to,mode,label)\n   if(colour==='error')body(label==='জন্মতারিখ'?'জন্মতারিখ দিন।':'১৭ অঙ্কের নিবন্ধন নম্বর দিন।','error',8)")
f=f.replace(" if(bad)body('নম্বর ও জন্মতারিখ দুটোই দিন।','error',12)"," if(bad)body('নমুনা তথ্য বসিয়ে আবার চেষ্টা করুন।','error',12)\n if(m)secondary('নিবন্ধন নম্বর কোথায় পাব?','number','OVERLAY','help')")
f=f.replace("filled?'before':bad?'found':'invalid'","filled?'before':bad?'missing':'invalid'").replace("filled?'NAVIGATE':'PRESERVE'","filled?'NAVIGATE':bad?'OVERLAY':'PRESERVE'")
f=f.replace("secondary('তথ্য সংশোধনে ফিরুন','edit')","secondary('তথ্য সংশোধনে ফিরুন',added?'retained':'edit')").replace("secondary('সংশোধন বদলান','edit'","secondary('সংশোধন বদলান','retained'").replace("if(step>1)match(p,/^Step 2 \\//,'edit'","if(step>1)match(p,/^Step 2 \\//,id==='document'?'edit':'retained'")
f=f.replace("   closeFrame(p)","   closeFrame(p)\n   if(m)finishDock(p)").replace("item('প্রমাণপত্র','নমুনা ছবি যুক্ত আছে'","item('প্রমাণপত্র','নমুনা ছবি আছে (৩৪০ কেবি)'")
f=f.replace(" if(!added)link(file,'file','PRESERVE')"," if(!added)link(file,'file','PRESERVE')\n else link(file,'preview','OVERLAY')")
f=f.replace(" const h=104+text.split"," const h=118+text.split").replace("  row(b,10,L,mid,18)","  prop(b,{layoutMode:'NONE'})")
f=f.replace("if(i)secondary('কোড নিয়ে সহায়তা'","if(i)secondary('কোড নিয়ে সহায়তা'")
f=f.replace("secondary('ছবি বাদ দিন','document','PRESERVE'","secondary('ছবি বাদ দিন','removeFile','OVERLAY'")
b+=f+read("phase3a-states.inc")
e=s[s.index('const reachable=new Set'):]
e=e.replace("if(reachable.size!==roots.length)","if(!staticSet&&reachable.size!==roots.length)").replace("   if(a.start)","   if(staticSet)continue\n   if(a.start)").replace("if(!a.sheet)record.scrollDirection='VERTICAL'","if(!a.sheet)record.scrollDirection=a.dock?'NONE':'VERTICAL'")
e=e.replace('  const tag=record.name?',"""  if(record.name==='Scroll / Content viewport')record.scrollDirection='VERTICAL'
  const tag=record.name?""").replace("count!==2","count!==(staticSet?0:2)").replace("a.flow+' • Birth correction'","a.flow+' • Phase 3A'")
e=e.replace("writeReview({dir,G,roots,paths,sealPng,clip,read,jumps,meta})","writeReview({dir,G,roots,paths,sealPng,clip,read,jumps,meta,staticSet})")
Path("phase3a.mjs").write_text(b+e,'utf8')
Path("phase3a-package.mjs").write_text(read('phase2-package.mjs').replace('Phase 2 • Interactive prototype','Phase 3A • A1.3 + B2.3').replace("dir+'BDRIS Prototype.fig'","dir+(dir.includes('Screens')?'BDRIS A1.3 + B2.3.fig':'BDRIS Phase 3A.fig')"),'utf8')
v=read('phase2-view.mjs').replace('read,jumps,meta})','read,jumps,meta,staticSet})').replace("Phase 2","Phase 3A").replace("transfer</title>","$"+"{staticSet?'Screens':'Prototype'} transfer</title>")
v=v.replace("Copy Figma prototype","Copy $"+"{staticSet?'four screens':'prototype'}").replace('Try the prototype.html', "Preview.html")
v=v.replace('.txt{white-space:pre}',""".txt{white-space:pre}[data-layer="Scroll / Content viewport"]{overflow:hidden auto!important;scrollbar-width:none;overscroll-behavior:contain}""")
v=v.replace(" const content=n.firstElementChild",""" const content=n.firstElementChild
 const viewport=n.querySelector('[data-layer="Scroll / Content viewport"]')
 if(viewport){
 const actual=Math.min(h,Math.floor((innerHeight-q('header').offsetHeight-20)/scale))
 viewport.style.height=(actual-84)+'px'
 viewport.nextElementSibling.style.top=(actual-84)+'px'
 content.firstElementChild.style.height=actual+'px'
 h=actual
 }""")
v=v.replace("let previous=current?.scrollTop||0","let previous=(current?.querySelector('[data-layer=\"Scroll / Content viewport\"]')||current)?.scrollTop||0").replace("current.scrollTop=mode","const host=current.querySelector('[data-layer=\"Scroll / Content viewport\"]')||current;host.scrollTop=mode")
v=v.replace("n.hidden=false;fit(n)","n.hidden=false;fit(n);n.querySelector('[data-go]')?.focus({preventScroll:true})")
v=v.replace("fs.writeFileSync(dir+'Preview.html',html)","""fs.writeFileSync(dir+'Preview.html',staticSet?html.replace('<main>','<main style="display:flex;gap:48px;align-items:flex-start;padding:24px;width:max-content">').replaceAll(' hidden><div class="inside">','><div class="inside">').replace(/<script>[\\s\\S]*?<\\/script>/,'').replace(/<header[\\s\\S]*?<\\/header>/,'').replace(/<footer>[\\s\\S]*?<\\/footer>/,'').replace('margin:auto;','margin:0;').replace('overflow:hidden auto;','overflow:hidden;').replace(/<article id="([^"]+)" class="stage" data-width="(\\d+)"/g,(s,id,w)=>s+' style="width:'+w+'px;height:'+meta[id].height+'px"'):html)""")
Path('phase3a-view.mjs').write_text(v,encoding='utf8')

