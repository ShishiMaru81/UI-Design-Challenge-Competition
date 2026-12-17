"""Compile an independent Figma presentation from the approved Phase 1D components."""
from pathlib import Path
base=Path('phase1d.mjs').read_text('utf8').split('const roots=[]')[0]
base=base.replace('../../Phase-1D/','../../Phase-2/').replace('09  /  A1.2 + B2.2  •  Phase 1D','10  /  Prototype  •  জন্ম নিবন্ধন সংশোধন').replace('BDRIS  /  Phase 1D','BDRIS  /  Prototype')
base=base.replace("import {writeReview} from './phase1d-review.mjs'","""import {writeReview} from './phase2-view.mjs'
import {parseFigmaClipboard,encodeFigmaClipboard} from '@open-pencil/fig/clipboard'
import {packageFile} from './phase2-package.mjs'""")
a=base.index('function part(')
b=base.index('function seal(',a)
base=base[:a]+"""function part(p,n,x,y,w,h,fill,r,border,draw){
 const a=card(p,n,x,y,w,h,fill,r,border);draw(a);return a
}
"""+base[b:]
a=base.index('function progress(')
b=base.index('function dropdown(',a)
part=base[a:b].replace('function progress(p,m,narrow,y){','function progress(p,m,narrow,y,step=2){\n const activeIndex=step-1')
part=part.replace('i===0) icon','i<activeIndex) icon').replace('if(!i)icon(step','if(i<activeIndex)icon(step').replace('i===1','i===activeIndex').replace('i<2?D','i<=activeIndex?D').replace("i===activeIndex?P:'outline'","i<=activeIndex?P:'outline'").replace("const a=card(step,'Step number',l,8,32,32,i===activeIndex?P:W,16,i<=activeIndex?P:'outline')","const a=card(step,'Step number',l,8,32,32,i===activeIndex?P:W,16,i===activeIndex?null:'outline')")
part=part.replace("txt(dot,'২',","txt(dot,'১২৩৪'[i],").replace("txt(active,'তথ্য সংশোধন',","txt(active,['নিবন্ধন খুঁজুন','তথ্য সংশোধন','কাগজপত্র','যাচাই ও জমা'][i],").replace("142,40,leaf","142,40,leaf").replace("'ধাপ ২ / তথ্য সংশোধন'","'Active step '+step").replace('Application steps / ৪ ধাপের ২য় ধাপ','Application progress').replace("['নিবন্ধন খুঁজুন',152],['তথ্য সংশোধন',200],['কাগজপত্র',128],['যাচাই ও জমা দিন',184]","['নিবন্ধন খুঁজুন',184],['তথ্য সংশোধন',188],['কাগজপত্র',164],['যাচাই ও জমা দিন',226]")
part=part.replace("icon(t,'check_circle',0,6","icon(t,'check_circle',x,6")
base=base[:a]+part+base[b:]
base=base.replace("const art=shaheedMinar(p,m,start+height","const art=shaheedMinar(p,m,start+height")
Path('phase2.mjs').write_text(base+Path('phase2-flow.inc').read_text('utf8'),'utf8')
source=Path('phase1d-review.mjs').read_text('utf8').split('const render=')[0].replace('testRoots','jumps,meta')
source=source.replace("return '<div data-layer=",'''const link=jumps.get(n.id)
 const linkProps=link?' role="button" tabindex="0" data-go="'+link.to+'" data-mode="'+link.mode+'" aria-label="'+e(link.label)+'"':''
 return '<div'+linkProps+' data-layer=''')
Path('phase2-view.mjs').write_text(source+Path('phase2-view.inc').read_text('utf8'),'utf8')

