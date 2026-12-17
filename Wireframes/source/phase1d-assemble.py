"""Reuse the approved BDRIS artwork, typography and components without modifying phases 1A and 1B."""
from pathlib import Path
def block(file):
 lines=Path(file).read_text('utf-8').splitlines()
 return lambda a,b:'\n'.join(lines[a-1:b])+'\n'
a=block('a1-phase.mjs')
b=block('b2-phase.mjs')
s=b(1,11)+a(10,10)+"import {writeReview} from './phase1d-review.mjs'\n"+b(13,14)+"const dir='../../Phase-1D/'\n"+b(17,73)
s=s.replace("'change-blue':","'lilac-icon':'#F4E8FE','change-blue':").replace('07  /  B2  •  Correction comparison','09  /  A1.2 + B2.2  •  Phase 1D').replace('BDRIS  /  B2.1','BDRIS  /  Phase 1D')
s+=a(236,330).replace('function header(p,m,narrow)','function header(p,m,narrow,active=0)').replace("i?null:'mint-active'","i!==active?null:'mint-active'").replace("txt(t,label,0,10,width,'Label/L',i?ink:P,mid)\n    row(t,0,mid)","""txt(t,label,0,9,width,'Label/L',i===active?P:ink,mid)
    if(i===active) rect(t,'Active section indicator',(width-(i?64:30))/2,38,i?64:30,3,P,1.5)
    else row(t,0,mid)""").replace('মেনু / Services, preparation, overseas help','মেনু / সেবা, প্রবেশগম্যতা, সহায়তা ও প্রবাসীদের জন্য')
s=s.replace('m?117:526','m?117:704').replace('const ac=card(u,','''const locate=card(u,'কার্যালয় খুঁজুন',0,0,129,48)
  icon(locate,'location_on',0,13,D,22)
  txt(locate,'কার্যালয় খুঁজুন',30,12,99,'Label/M',D)
  row(locate,8);divider(153)
  const ac=card(u,''').replace("options',0,0,140","options',178,0,140").replace("divider(164)","divider(342)").replace("'Language',189","'Language',367").replace("divider(419)","divider(597)").replace("'লগইন',444","'লগইন',622")
s+=a(331,379).replace("const hint=narrow?'যেমন, নাম সংশোধন':'যেমন, নাম সংশোধন বা আবেদনের অবস্থা'","const hint=narrow?'যেমন, নামের বানান ভুল':m?'যেমন, নামের বানান ভুল বা আবেদনের অবস্থা':'যেমন, নামের বানান ভুল, নতুন জন্ম নিবন্ধন বা আবেদনের অবস্থা'").replace("return y+h","if(m) return shortcuts(p,y+h,narrow)\n return y+h")
s+=a(433,570).replace("['location_on','নিবন্ধন কার্যালয়']","['location_on','নিবন্ধন কার্যালয় খুঁজুন']").replace("m?4*h:h","m?2*h:h").replace("quickActions.forEach","quickActions.slice(0,m?2:4).forEach").replace('if(m&&j<3)','if(m&&j<1)').replace("function revised(p)","function home(p)")
s+=b(510,520).replace("Math.min(172,w-64)","Math.min(178,w-64)")
s+=b(521,528).replace('m?140:180','m?146:180')
s+="""
   const t=pin(card(main,'Application steps / ধাপ ২ এর ৪',0,92,w,40))
   const span=(w-3*28-6*6-142)/3
   let x=0
   for(let i=0;i<4;i++){
    if(i){grow(rect(t,'Step connector',x,19,span,2,i===1?P:'outline',1));x+=span+6}
    if(i===0) icon(t,'check_circle',0,6,P,28)
    else if(i===1){
      const active=card(t,'ধাপ ২ / তথ্য সংশোধন',x,0,142,40,leaf,20)
      const dot=card(active,'Active step',7,6,28,28,P,14)
      txt(dot,'২',0,2,28,'Label/M',W,mid);row(dot,0,mid)
      txt(active,'তথ্য সংশোধন',41,8,94,'Label/M',D);row(active,6,mid)
    }else{
      const n=card(t,i===2?'কাগজপত্র':'যাচাই ও জমা',x,6,28,28,W,14,'outline')
      txt(n,'১২৩৪'[i],0,2,28,'Label/M',sub,mid);row(n,0,mid)
    }
    x+=(i===1?142:28)+6
   }
   row(t,6)
"""
s+=b(536,558).replace("i===1?P:'outline-variant'","i===1?P:'outline'")
s+=b(612,623).replace("grow(txt(b,value,16,14,w-64,'Body/M'))","grow(txt(b,value,m?12:16,14,w-(m?56:64),m?'Body/S':'Body/M'))").replace('w-40,16,sub','w-(m?36:40),16,sub').replace("row(b,8,L,mid,16)","row(b,8,L,mid,m?12:16)")
s=s.replace('A1.1 / Government identity','BDRIS / Government identity').replace('A1.1','A1.2').replace('B2.1','B2.2')
s=s.replace('[?,()]','[?,()—]').replace('ধাপ ২ এর ৪','৪ ধাপের ২য় ধাপ')
s+=Path('phase1d-layout.inc').read_text('utf-8')
s+=b(815,826).replace('BDRIS • Correction B2.1','BDRIS • A1.2 and B2.2').replace('BDRIS B2 Comparison.fig','BDRIS Phase 1D.fig')
s=s[:s.rfind("const testRoots")] if "const testRoots" in s else s
s+="""
const testRoots=[]
for (let width of [320,360])for(let mode of [0,1]){
 const p=card(page,'Narrow layout test / '+width,0,0,width,2400,F)
 if(mode)correction(p);else home(p)
 testRoots.push(p)
}
writeReview({dir,G,roots,paths,sealPng,clip,read,testRoots})
"""
Path('phase1d.mjs').write_text(s,'utf8')
review=Path("b2-phase-review.mjs").read_text('utf8')
review=review.replace('B2 Correction Review','Phase 1D').replace('Correction review','A1.2 &amp; B2.2').replace('Compare</button>', 'Both pages</button>').replace('B2.1 · Refined','B2.2 · Correction').replace('B2 · Original','A1.2 · Homepage').replace("dev='both',v='new'","dev='both',v='both'").replace('Memorial illustration adapted from the supplied reference.', 'Memorial illustrations adapted from the supplied references.').replace("Names and partial numbers","Village and Parliament artwork from the A1.1 design. Names and partial numbers")
review=review.replace('if(n.type===\'TEXT\')return',"""let rich=e(n.text||'')
 if(n.type==='TEXT' && n.name.startsWith('Spelling /')){
   const run=n.styleRuns[0], word=n.text.slice(run.start,run.start+run.length)
   rich=rich.replace(word,'<span style="color:'+color(run.style.fills[0].color)+';text-decoration:underline;text-underline-offset:4px">'+word+'</span>')
 }
 if(n.type==='TEXT')return""").replace("+e(n.text)+","+rich+")
Path('phase1d-review.mjs').write_text(review,'utf8')

