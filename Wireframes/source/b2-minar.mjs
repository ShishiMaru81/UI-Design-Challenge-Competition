import svgpath from 'svgpath'

// An editable silhouette for the B2.1 correction page. Native art frames share the
// original footer dimensions, baseline and centre without affecting the form.
export function shaheedMinar(page,m,top,{path,card}){
 const W=m?216:352,H=m?80:124,k=H/124
 const frame=card(page,'Shaheed Minar / কেন্দ্রীয় শহীদ মিনার',(page.width-W)/2,top,W,H)
 const deep='#083931',shade='#002F28',teal='#075848',stone='#E3F0E9',edge='#3A8067'
 let group,idx=0
 const part=name=>{group=card(frame,name,0,0,W,H)}
 function add(name,raw,c){
   const shape=svgpath(raw).abs().unshort().unarc().scale(k).translate((W-352*k)/2,0).round(3)
   let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity
   shape.iterate(([cmd,...pts])=>{
     for(let j=0;j<pts.length;j++){
       const a=pts[j]
       if(cmd==='V'||j%2){y=Math.min(y,a);v=Math.max(v,a)}
       else{x=Math.min(x,a);u=Math.max(u,a)}
     }
   })
   if(![x,y,u,v].every(Number.isFinite)||x<-.02||y<-.02||u>W+.02||v>H+.02)throw Error(name+' exceeds the artwork bounds '+[x,y,u,v])
   const d=svgpath(shape.toString()).translate(-x,-y).round(3).toString()
   path(group,name+' / '+(m?'Mobile':'Desktop')+' '+(++idx),x,y,u-x,v-y,d,c)
 }
 const mirror=d=>svgpath(d).abs().scale(-1,1).translate(352,0).round(3).toString()
 const both=d=>d+mirror(d)
 const disk=(x,y,r)=>'M'+[x-r,y]+'a'+[r,r,0,1,0,2*r,0]+'a'+[r,r,0,1,0,-2*r,0]+'Z'
 const bar=(x0,y0,x1,y1)=>'M'+[x0,y0]+'H'+x1+'V'+y1+'H'+x0+'Z'
 part('Background / Red sun')
 // The circle continues behind the raised platform.
 add('Red disc','M115.074 106A68 68 0 1 1 236.926 106Z','#E6524C')
 part('Flowing lines / সবুজ')
 add('Left sweep','M10 76C35 109 70 113 128 99C86 117 31 118 10 76Z','#C5DED2')
 add('Right sweep','M215 94C265 75 306 83 342 104C304 89 269 81 215 97Z','#C8E1D6')
 add('Crossing ribbon','M17 122C57 92 106 86 153 103C104 91 59 97 17 122Z M232 109C268 106 298 77 337 81C297 80 267 114 232 112Z','#9CC4B3')
 add('Low sweep','M26 88C41 105 70 110 106 106C69 114 44 109 26 88Z M196 97C234 81 278 88 311 104C275 91 234 88 196 100Z','#FFFFFF')
 part('Side pillars / দুই পাশের স্তম্ভ')
 const uprights='M114 106V65L129 67V106H125.5V70L117.5 69V106Z M134 106V53L149 55V106H145.5V58L137.5 57V106Z'
 add('Four open frames',both(uprights),deep)
 add('Outer edges',both('M114 65L115.25 66V105H114Z M134 53L135.35 54V105H134Z'),teal)
 const wire=m?1.55:1.08
 let sides=''
 for(const [x,y] of [[121.5,69],[141.5,57]])for(const dx of (m?[0]:[-1.35,1.35]))sides+=bar(x+dx-wire/2,y,x+dx+wire/2,105)
 add('Side railings',both(sides),deep)
 part('Central double frame / কেন্দ্রীয় স্তম্ভ')
 add('Outer bent columns',both('M152 25H156.3L161.8 51.5V106H157.5V52Z'),shade)
 add('Centre column',bar(174,27,178,106),shade)
 let rods=''
 for(let i=1;i<=(m?3:4);i++){
   const f=i/(m?4:5),x=156+18*f,u=161.5+12.5*f,z=m?1.5:1.08
   rods+='M'+[x-z/2,27]+'L'+[u-z/2,52]+'V105H'+(u+z/2)+'V52L'+[x+z/2,27]+'Z'
 }
 add('Folded vertical grilles',both(rods),shade)
 add('Lintel','M152 25H200L199.2 29H152.8Z',shade)
 add('Top catches the light','M152 25H200L199.25 26.2H152.75Z',teal)
 add('Stone reveals',both('M152 25L157.5 52V105H158.6V51.7L153.3 26.2Z'),teal)
 part('Stepped base / বেদি')
 add('Top platform',bar(97,104,255,108),shade)
 add('Treads','M97 107H255L264 109H88Z M88 112H264L274 114H78Z M78 117H274L286 119H66Z',stone)
 add('Risers',bar(88,108.6,264,112.6)+bar(78,113.6,274,117.6),deep)
 add('Lowest step',bar(66,118.5,286,124),'primary-pressed')
 add('Sunlit step edges',bar(88,108.5,264,109.4)+bar(78,113.5,274,114.5)+bar(66,118.4,286,119.4),edge)
 part('Floral tributes / শ্রদ্ধাঞ্জলি')
 const sprig='M108 105C103 102 95 104 92 99C101 99 104 100 108 105Z M114 105C106 102 106 96 102 94C110 95 113 100 114 105Z M121 105C124 100 127 99 133 100C130 104 126 104 121 105Z M220 105C215 100 212 99 210 99C213 104 215 105 220 105Z M234 105C238 99 244 97 251 98C246 103 241 104 234 105Z'
 add('Leaf sprays',sprig,'#318464')
 add('Foliage','M101 105C106 100 112 101 116 98C119 98 121 101 129 105Z M215 105C221 102 222 98 228 98C235 97 237 102 245 105Z','#14604A')
 const flowers=m?[[108,103,4.3],[116.5,99.8,5.4],[124,103,3.8],[220,103,4],[229,99.5,5.5],[237,102,4.2]]:[[104,104,2.8],[110,101.5,3.8],[116,98.5,3.4],[118,104,4.4],[124,100,3.2],[128,104,2.9],[217.5,103,3.4],[223.5,100,3.7],[229,104,4.1],[231,97.2,3.7],[236.5,102,3.4],[242,104,2.3]]
 let petals='',pollen=''
 for(const [i,[x,y,r]] of flowers.entries()){
   for(let j=0;j<5;j++){
     const a=j*2*Math.PI/5+i*.57
     petals+=disk(x+Math.cos(a)*r*.53,y+Math.sin(a)*r*.53,r*.454)
   }
   pollen+=disk(x,y,r*.27)
 }
 add('White blossoms',petals,'#FFFEF6')
 add('Flower centres',pollen,'#E4A44F')
 return frame
}
