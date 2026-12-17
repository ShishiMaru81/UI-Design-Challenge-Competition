from pathlib import Path
def get(f):return Path(f).read_text('utf-8-sig')
def save(f,x):Path(f).write_text(x,encoding='utf8')
def bump(x):return x.replace('phase3a','phase3b').replace('Phase-3A','Phase-3B').replace('Phase 3A','Phase 3B').replace('A1.3','A1.4').replace('B2.3','B2.4').replace('11  /  A1.4','13  /  A1.4').replace('12  /  Prototype','14  /  Prototype')
s=bump(get('phase3a.mjs'))
def change(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
def replacepart(start,end,x):
 global s
 i=s.index(start)
 s=s[:i]+x+s[s.index(end,i+len(start)):]
change('পাব?', 'পাবো?')
change('করব?', 'করবো?')
change('সব ভুল একই আবেদনে যোগ করুন।','সব ভুল একসঙ্গে সংশোধন করুন।')
change('নামের বানান ভুল\'', 'নামের বানান ভুল?\'')
change('নমুনা সংশোধন বসান','নমুনা নাম ও কারণ বসান')
change('তথ্য মুছুন','নমুনা তথ্য মুছুন')
change('সংশোধন বদলান','সংশোধন সম্পাদনা করুন')
change('আগের ছবিটি রাখা হয়েছে','সংযুক্ত ছবিটি রাখা হয়েছে')
change('নমুনা ছবি আছে (৩৪০ কেবি)','নমুনা ছবি সংযুক্ত (৩৪০ কেবি)')
change('নাম, জন্মতারিখ বা ঠিকানা ঠিক করুন','নাম, জন্মতারিখ বা ঠিকানা সংশোধন')
change('নাম বা মৃত্যুর তারিখ ঠিক করুন','নাম বা মৃত্যুর তারিখ সংশোধন')
change('ছবির জায়গায় চাপ','ছবির ঘরে চাপ')
change('ছবির সব লেখা যেন পড়া যায়। চারপাশ কেটে গেছে কি না','ছবির সব লেখা যেন পড়া যায়। কোনো অংশ কাটা গেছে কি না')
change('দুটি ঘরই খালি।','দুটো ঘরই খালি।')
change("const explanation=m?(narrow?'কাছের কার্যালয়ের ঠিকানা ও\\nযোগাযোগের তথ্য দেখুন।':'কাছের কার্যালয়ের ঠিকানা ও\\nযোগাযোগের তথ্য দেখুন।'):'আপনার এলাকার নিবন্ধন কার্যালয়ের ঠিকানা\\nও যোগাযোগের তথ্য দেখুন।'",r"const explanation=m?'সনদে কার্যালয়ের নাম কোথায় পাবেন ও\nকীভাবে যোগাযোগ করবেন, জেনে নিন।':'আপনার নিবন্ধন কার্যালয় কীভাবে খুঁজে পাবেন\nও কোথায় ফোন করবেন, জেনে নিন।'")
change("const w=p.width-(m?32:192),fw=m?w:778,hh=narrow?72:m?54:60","const w=p.width-(m?32:192),fw=m?w:778,hh=narrow?76:m?64:64")
change("icon(content,'arrow_forward',fw-24,(hh-26)/2,sub)","icon(content,'arrow_forward',fw-24,(hh-26)/2,P)")
change("fw-36,'Label/L'","fw-36,m?'Label/L':'Title/S'")
change("m?112:156","m?124:156")
change("title,px,56,inner","title,px,58,inner")
change("col(b,6,px,10);prop(b,{paddingBottom:4})","col(b,8,px,10);prop(b,{paddingBottom:10})")
change("const hintWidth=m?340:460","const hintWidth=m?350:500")
change("const hx=m?152:214,bw2=m?180:238","const hx=m?150:230,bw2=m?192:262")
change("h=m?134:166","h=m?124:166")
change("m?44:46,m?w:w-160,m?(narrow?'Headline/S':'Headline/M')","m?43:46,m?w:w-160,m?'Headline/S'")
change("0,84,124,'Label/M'","0,78,124,'Label/M'")
change("w-180,82,180,'Label/L'","w-180,76,180,'Label/L'")
change("i*(w+6)/4,115,(w-18)/4,5,i<=activeIndex?P:'outline-variant'","i*(w+6)/4,109,(w-18)/4,5,i<=activeIndex?P:'steps-muted'")
replacepart("   const r=card(area,'নির্বাচিত জন্ম নিবন্ধন'", " } else y=record", """   const r=card(area,'নির্বাচিত জন্ম নিবন্ধন',0,0,w,64,W,16,line)
   icon(r,'check_circle',12,21,P,22)
   txt(r,'নম্বরের শেষ ৪ অঙ্ক  ৪৫৬৭',42,19,196,'Label/M',D)
   link(action(r,w-116,8,104,'বদলান','refresh',{small:true,out:true,tw:56,center:true}),'change','OVERLAY')
   y=76
""")
change(" z=dropdown(a,inset,z,iw,'কী সংশোধন করবেন?',fieldName,true,m)+(m?14:20)", """ if(m){
   const sel=card(a,'Select / '+fieldName,inset,z+6,iw,56,W,10,'outline')
   txt(sel,fieldName,14,16,iw-54,'Body/S',ink)
   icon(sel,'expand_more',iw-36,16,sub)
   const label=card(a,'Field label',inset+10,z-6,134,24,W)
   txt(label,'সংশোধনের বিষয়',6,0,124,'Label/M',sub)
   z+=72
 }else z=dropdown(a,inset,z,iw,'কী সংশোধন করবেন?',fieldName,true,m)+18""")
change("const t=z+(i&&m?96:0)","const t=z+(i&&m?89:0)")
change("x,t+34,cw,56,i?W", "x,t+(m?30:34),cw,m?52:56,i?W")
change("else richName(b,!!i,14,12,cw-28,'Title/M')","""else richName(b,!!i,14,m?10:12,cw-(i?52:28),'Title/M')
   if(i)icon(b,'edit',cw-34,m?16:18,P,20)""")
change("z+=m?192:98","z+=m?178:98")
change("প্রমাণপত্রের সঙ্গে নতুন বানান মিলিয়ে নিন।","‘নি’ থেকে ‘নী’ হয়েছে। বানান মিলিয়ে নিন।")
change("নমুনা নাম বসাতে খালি ঘরে চাপ দিন।","ঘরে চাপ দিলে নমুনা নাম ও কারণ বসবে।")
change("z+=m?40:44","z+=m?38:44")
change("if(m)secondary('নিবন্ধন নম্বর কোথায় পাবো?','number','OVERLAY','help')","")
change(" finish('নিবন্ধন নম্বর কোথায় পাবো?',"," if(m)secondary('নিবন্ধন নম্বর কোথায় পাবো?','number','OVERLAY','help')\n finish('নিবন্ধন নম্বর কোথায় পাবো?',")
change("const G=new SceneGraph()", """Object.assign(ds.color,{'steps-muted':'#93AFA6',outline:'#576F65','outline-variant':'#B6CBC0','on-surface-variant':'#394F48'})
let high=false
const highMap={primary:'#003F2F','primary-pressed':'#001B13','primary-container':'#B7F2DB','on-primary-container':'#001C13','on-surface':'#06100C','on-surface-variant':'#172722',secondary:'#172722',outline:'#132C23','outline-variant':'#516B61','steps-muted':'#89A69B','surface':'#FFFFFF','surface-low':'#EBF2EE','mint-wash':'#E7F8F0','mint-card':'#E5F5ED','mint-active':'#C4F4DF','error':'#850018','warning':'#603000','link':'#002A8D','on-warning-container':'#381D00'}
for(let [k,v]of Object.entries(highMap))ds.color['contrast/'+k]=v
const toneKey=c=>high&&Object.hasOwn(highMap,c)?'contrast/'+c:c
const G=new SceneGraph()""")
change("const paint=c=>c==null?[]:[{type:'SOLID',color:rgb(c)","const paint=c=>c==null?[]:[{type:'SOLID',color:rgb(toneKey(c))")
change(" if(!ds.color[c])return"," c=toneKey(c)\n if(!ds.color[c])return")
change("const a=roles[role],i=lang==='bn'?0:2,h=a[i+1],weight=a[4]","const a=roles[role],i=lang==='bn'?0:2,h=a[i+1],weight=high?Math.max(a[4],500):a[4]")
change("...paint(l)[0],align:'INSIDE',weight:1","...paint(l)[0],align:'INSIDE',weight:high||l==='error'||l===P?2:1")
change("circle=card(cb,'Accessibility',6,6,36,36,'secondary-container',18)","circle=card(cb,'Accessibility',6,6,36,36,high?P:'secondary-container',18)")
change("icon(circle,'accessibility_new',6,6,D,24)","icon(circle,'accessibility_new',6,6,high?W:D,24)")
change("txt(ac,'প্রবেশগম্যতা',32,12,108,'Label/M',D)","txt(ac,high?'উচ্চ কনট্রাস্ট':'প্রবেশগম্যতা',32,12,108,'Label/M',D)")
change("const top=(m?2330:96)+(isSheet?(m?1000:1060):0)","const top=(high?4320:0)+(m?2330:96)+(isSheet?(m?1000:1060):0)")
change("start:id==='home'","start:!high&&id==='home'")
change("to:to==='close'?'close':device+to", "to:to==='close'?'close':to.startsWith('!')?to.slice(1):device+to")
change("overlay(/^প্রবেশগম্যতা/,'access')","overlay(/^প্রবেশগম্যতা/,'access'+id)")
replacepart(" modal('access',"," modal('english',",get('phase3b-read.inc')+'\n')
change("for(const mobile of [false,true]){\n m=mobile;device=m?'Mobile':'Desktop';","for(const mode of (staticSet?[false]:[false,true]))for(const mobile of [false,true]){\n high=mode;m=mobile;device=(high?'HC':'')+(m?'Mobile':'Desktop');")
change("const h=118+text.split('\\n').length*26+choices.length*60+20", """const large=id.startsWith('read')
 const lines=text.split('\\n').length,lh=large?32:26
 const h=118+lines*lh+choices.length*60+20""")
change("txt(a,text,pad,110,iw,'Body/S',sub)","txt(a,text,pad,110,iw,large?'Title/M':'Body/S',large?ink:sub)")
change("let y=110+text.split('\\n').length*26+10","let y=110+lines*lh+10")
change("const simple=op.mode==='PRESERVE'","const simple=op.mode==='PRESERVE'||op.from.startsWith('HC')||op.to.startsWith('HC')")
change("const clipData=await", """if(!staticSet){
 const small=[]
 for(const [id,op]of jumps){let n=G.getNode(id);if(n.width<48||n.height<48)small.push([op.from,n.name,n.width,n.height])}
 if(small.length)throw Error('undersized controls '+JSON.stringify(small.slice(0,6)))
}
const clipData=await""")
save('phase3b.mjs',s)
save('phase3b-package.mjs',bump(get('phase3a-package.mjs')))
save('phase3b-view.mjs',bump(get('phase3a-view.mjs')))
save('phase3b-check.py',bump(get('phase3a-check.py')))

change("icon(q,j===2?'arrow_forward':'expand_more'", "icon(q,'arrow_forward'")
change("z+=m?178:98","z+=m?(staticSet?178:194):98")
change("যাচাই করতে এগিয়ে যান","আবেদন যাচাই করুন")
change("নমুনা ছবি সংযুক্ত (৩৪০ কেবি)","নমুনা ছবি (৩৪০ কেবি)")
change("নাম, জন্মতারিখ বা ঠিকানা সংশোধন'", "নাম, জন্মতারিখ বা ঠিকানা ঠিক করুন'")
change("নাম বা মৃত্যুর তারিখ সংশোধন'", "নাম বা মৃত্যুর তারিখ ঠিক করুন'")
change("সনদে কার্যালয়ের নাম কোথায় পাবেন ও\\nকীভাবে যোগাযোগ করবেন, জেনে নিন।","সনদে কার্যালয়ের নাম খুঁজে নিন।\\nসহায়তার জন্য কোথায় ফোন করবেন দেখুন।")
change("অনুসন্ধান বন্ধ করুন","অনুসন্ধান বন্ধ করুন") if "অনুসন্ধান বন্ধ করুন" in s else None
change("এই নমুনায় শুধু একটি বানান দেখানো হয়েছে।","এই নমুনায় একটি বানান সংশোধন করা যায়।")
change("এখনও কোনো সংশোধন যোগ করা হয়নি।","এখনো কোনো সংশোধন যোগ করা হয়নি।")
change("কোনো অংশ কাটা গেছে কি না","কোনো অংশ কাটা পড়েছে কি না")
save('phase3b.mjs',s)
v=bump(get('phase3a-view.mjs'))
v=v.replace('const linkProps=link?',"""const nodesOf=n=>n.type==='TEXT'?n.text:n.childIds.map(id=>nodesOf(G.getNode(id))).filter(Boolean).join(' ')
 const altLabel=link?(n.name.startsWith('প্রবেশগম্যতা')?'প্রবেশগম্যতা':n.name==='Service search'?'সেবা খুঁজুন':nodesOf(n)||link.label.split(' / ')[0]):''
 const linkProps=link?""").replace("e(link.label)","e(altLabel.replaceAll('\\n',' '))")
v=v.replace("class=\"shade\" hidden","class=\"shade\" role=\"dialog\" aria-modal=\"true\" aria-label=\"নির্দেশনা\" hidden")
v=v.replace("div[role=button]:active{opacity:.8}","""div[role=button]:active{opacity:.8}
[role=button]:focus-visible,button:focus-visible{outline:3px solid #15459A!important;outline-offset:2px;box-shadow:0 0 0 3px white!important}
[role=button]{scroll-margin:8px}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}""")
v=v.replace('function closeSheet(){','''let focusReturn
function closeSheet(){''').replace('if(current)current.inert=false',"""if(current)current.inert=false
 q('header').inert=false
 if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true})
 focusReturn=null""")
v=v.replace(' closeSheet()\\n if(to',' closeSheet()\\n if(to').replace('modal=n;shade.append(n);shade.hidden=false;current.inert=true',"""focusReturn=document.activeElement
   q('header').inert=true;modal=n;shade.append(n);shade.hidden=false;current.inert=true
   shade.setAttribute('aria-label',n.querySelector('.txt')?.innerText||'নির্দেশনা')""")
v=v.replace("current=n;current.hidden=false;fit(n)","""current=n;current.hidden=false;fit(n)
   n.tabIndex=-1;n.setAttribute('aria-label',n.querySelector('.txt')?.textContent+' '+(n.querySelector('[data-layer^="Form /"] .txt')?.textContent||''))
   n.focus({preventScroll:true})""")
v=v.replace(" if(e.key==='Escape')closeSheet()", """ if(modal&&e.key==='Tab'){
 const items=[...modal.querySelectorAll('[data-go]')]
 const at=items.indexOf(document.activeElement)
 e.preventDefault()
 items[(at+(e.shiftKey?-1:1)+items.length)%items.length]?.focus()
 return
 }
 if(e.key==='Escape')closeSheet()""")
save('phase3b-view.mjs',v)

