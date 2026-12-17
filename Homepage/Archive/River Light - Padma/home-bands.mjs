import fs from 'node:fs'
import svgpath from 'svgpath'
export function river(f,m,{path,card,G}){
 const width=f.width,h=f.height
 const r=card(f,'River landscape',0,0,width,h,'#EAF6EF')
 const src=fs.readFileSync('padma-original.svg','utf8')
 const shapes=[null,...Array.from(src.matchAll(/<path d="([^"]+)"([^>]+)>/g),([_,d,props])=>{
   const attr=k=>props.match(new RegExp(k+'="([^"]+)"'))?.[1]
   return [d,(attr('fill')||attr('stroke')).replace('white','#FFFFFF'),attr('stroke')?+(attr('stroke-width')||1):0]
 })]
 if(shapes.length!==90)throw new Error('Unexpected Padma source')
 const k=m?.293:1,dy=m?8:0
 const sideWidth=Math.ceil(376*k),sideHeight=Math.ceil(188*k)
 let side,group,index=0
 function bank(right){
   side=card(r,right?'Padma / Bridge and shapla':'Riverside / Village and boat',right?width-sideWidth:0,dy,sideWidth,sideHeight)
 }
 function begin(name){group=card(side,name,0,0,sideWidth,sideHeight)}
 // Closed contours keep hairlines editable when exchanged through Figma.
 const ribbon=(d,weight)=>{
   let a,out=''
   svgpath(d).abs().unshort().iterate(([cmd,...args])=>{
     if(cmd==='M'){a=args;return}
     let b=cmd==='H'?[args[0],a[1]]:cmd==='V'?[a[0],args[0]]:args.slice(-2),last=a
     for(let step=1;step<=(cmd==='C'?8:1);step++){
       let t=step/8,l=1-t,next=cmd==='C'?a.map((start,j)=>l*l*l*start+3*l*l*t*args[j]+3*l*t*t*args[j+2]+t*t*t*b[j]):b
       let [x,y]=last,[u,v]=next,ang=Math.atan2(v-y,u-x),rx=Math.sin(ang)*weight/2,ry=Math.cos(ang)*weight/2
       out+='M'+[x+rx,y-ry]+'L'+[u+rx,v-ry]+' '+[u-rx,v+ry]+' '+[x-rx,y+ry]+'Z'
       last=next
     }
     a=b
   })
   return out
 }
 function add(d,c,stroke=0){
   if(stroke)d=ribbon(d,m?Math.max(stroke,1.77):stroke)
   const shape=svgpath(d).scale(k).translate(side.x?sideWidth-1440*k:0,0).abs().round(3)
   // Give each editable path its own small selection bounds.
   let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity
   shape.iterate(([cmd,...pts])=>{
     for(let j=0;j<pts.length;j++){
       const val=pts[j]
       if(cmd==='V'||j%2){y=Math.min(y,val);v=Math.max(v,val)}
       else{x=Math.min(x,val);u=Math.max(u,val)}
     }
   })
   const local=svgpath(shape.toString()).translate(-x,-y).round(3).toString()
   path(group,group.name+' / '+(m?'Compact':'Full')+' '+(++index),x,y,u-x,v-y,local,c)
 }
 function paint(from,to,transform=d=>d){
   for(let i=from;i<=to;i++){
     if(m&&[6,13,21,27,29,31,35,36,41,45,72].includes(i))continue
     const [d,c,w]=shapes[i]
     add(transform(d),c,w)
   }
 }
 bank(false)
 begin('Floodplain')
 paint(2,3)
 add('M170 119C225 114 267 118 313 124C346 128 363 136 356 141C346 148 301 144 315 151C348 163 361 172 375 188H144Z','#C2E6DC')
 paint(5,5)
 add('M174 152C202 150 241 159 267 158C292 157 316 162 330 167C303 165 284 168 266 173C232 183 204 175 177 187Z','#A7DBD1')
 paint(6,7)
 begin('Paddy fields')
 paint(8,13)
 begin('Village homes')
 paint(14,29)
 begin('Coconut palms')
 paint(30,36)
 begin('Wooden sailboat')
 add('M214 158C239 155 270 157 292 159C266 163 234 162 214 158Z','#81B8AA')
 paint(37,45,d=>m?svgpath(d).translate(-253,-156).scale(1.08).translate(253,156).toString():d)
 bank(true)
 begin('Far bank and river')
 add(shapes[46][0].replace('M1090 123C1108 120','M1092 123C1108 120').replace('V145H1090V123Z','V150H1156C1177 128 1110 135 1092 123Z'),'#D2E8D6')
 add('M1105 134C1145 120 1211 125 1260 123C1320 120 1378 109 1440 109V188H1108C1131 150 1203 139 1105 134Z','#ACD3C0')
 add('M1066 188C1094 169 1115 163 1156 155C1174 149 1091 147 1125 141C1189 131 1244 139 1307 130C1358 124 1403 128 1440 121V188Z','#BFE4DA')
 add('M1138 163C1198 145 1265 156 1311 142C1363 129 1404 139 1440 135V156C1376 149 1329 154 1282 161C1224 170 1173 157 1138 163Z','#AADACF')
 add('M1116 173H1143M1251 143H1279M1175 146H1213M1341 132H1372M1141 181H1167','#EFFAF5',1.8)
 begin('Padma Bridge')
 const top=x=>92-(x-1104)*.151,bottom=x=>100-(x-1104)*.075
 const beams=[1104,1119,1137,1158,1183,1212,1245,1284,1329,1380,1440]
 for(const [x,w,base] of [[1120,4,125],[1158,6,130],[1212,8,137],[1284,11,140],[1380,15,142]]){
   const y=bottom(x)
   add('M'+[x-w*.58,y]+'L'+[x+w*.58,y]+' '+[x+w*.38,base]+' '+[x-w*.38,base]+'Z','#8BAE9F')
   add('M'+[x-w*.58,y]+'L'+[x,y]+' '+[x,base]+' '+[x-w*.38,base]+'Z','#B0C8B6')
   add('M'+[x-w,y]+'L'+[x+w,y-w*.12]+' '+[x+w*.72,y+w*.64]+' '+[x-w*.72,y+w*.74]+'Z','#9FB8A8')
   if(!m)add('M'+[x-w,base+2]+'h'+(w*1.9),'#96C6B9',1.35)
 }
 add('M1104 91L1440 39V44L1104 93ZM1104 98L1440 71V77L1104 101Z','#678B81')
 add('M1104 90L1440 37','#9BB8A8',1.3)
 for(let j=1;j<beams.length;j++){
   const a=beams[j-1],b=beams[j],t=(a+b)/2
   add('M'+[a,top(a)]+'L'+[t,bottom(t)-1.3]+' '+[b,top(b)],'#6C9389',1.2+j*.14)
   if(!m&&j<beams.length-1)add('M'+[b,top(b)]+'V'+(bottom(b)-1),'#96B1A4',1.15)
 }
 add('M1104 98L1440 70V72L1104 99Z','#B8CBB7')
 add('M1091 123C1099 118 1080 110 1096 103C1091 90 1106 84 1112 96C1121 95 1125 103 1123 110C1131 107 1143 117 1139 122L1160 125C1135 127 1111 127 1091 123Z','#C4DFCB')
 add('M1088 122C1088 117 1098 114 1103 118C1107 109 1119 111 1121 119C1132 117 1142 124 1145 126C1120 131 1096 128 1088 122Z','#A9CFB7')
 begin('Doyel on a reed')
 add('M1152 164C1185 157 1226 158 1236 188H1232C1225 165 1190 159 1152 164Z','#527F5D')
 add('M1232 184C1210 179 1200 179 1194 171C1209 170 1225 175 1232 184ZM1221 170C1211 166 1206 159 1205 154C1214 157 1220 163 1221 170Z','#709E6B')
 paint(60,68,d=>svgpath(d).translate(-1328,-114).scale(m?1.1:.94).translate(m?1163:1167,161.5).toString())
 begin('Shapla and lily pads')
 paint(69,85)
 if(!m)paint(86,89)
 for(const bank of G.getChildren(r.id))for(const part of G.getChildren(bank.id)){
   const elements=G.getChildren(part.id)
   const x=Math.min(...elements.map(el=>el.x)),y=Math.min(...elements.map(el=>el.y))
   const width=Math.max(...elements.map(el=>el.x+el.width))-x,height=Math.max(...elements.map(el=>el.y+el.height))-y
   G.updateNode(part.id,{x,y,width,height})
   for(const el of elements)G.updateNode(el.id,{x:el.x-x,y:el.y-y})
 }
}
export function weave(f,m,{path,card}){
 const w=f.width,h=f.height
 const band=card(f,'Jamdani-inspired border',0,0,w,h)
 const spacing=m?51:96,unit=spacing/24
 const inks=['#216253','#317664','#89B89D','#D7BD76','#0F5344','#165C4D']
 const layers=inks.map(()=>'')
 function stitch(i,x,y,a,b=a){
  const p=(j,k)=>[+(x+j*unit).toFixed(2),+(y+k*unit).toFixed(2)]
  layers[i]+='M'+p(0,-b)+'L'+p(a,0)+' '+p(0,b)+' '+p(-a,0)+'Z'
 }
 for(let flip of [-1,1]){
 for(let col=0;col<(m?2:4);col++)for(let row=-1;row<=1;row++){
   let x=(col+.45)*spacing;if(flip===1)x=w-x
   const y=(m?36:94)+row*spacing
   let faded=col>=(m?1:3)
   const dot=(i,a,b,r,s=r)=>stitch(faded?4+i%2:i,x+a*unit,y+b*unit,r,s)
   dot(1,0,0,2.55); dot(3,0,0,1.18)
   for(const s of [-1,1]){
    dot(1,0,s*6.1,1.96,3.2);dot(1,s*6.1,0,3.2,1.96)
    dot(2,0,s*6.1,.54,1.2);dot(2,s*6.1,0,1.2,.54)
    dot(2,s*10.1,0,.65);dot(2,0,s*10.1,.65)
    for(const t of [-1,1]){
     dot(1,3.5*s,t*3.5,1.58)
     dot(0,6*s,t*6,1.32)
     dot(1,8*s,t*8,.61)
     for(let j=1;j<8;j++){dot(0,s*(j*1.5),t*(12-j*1.5),.76)}
    }
   }
   dot(1,12,12,2.6);dot(3,12,12,1.1)
   for(let a of [-1,1]){dot(0,12+a*4,12,1.2);dot(0,12,12+a*4,1.2)}
 }
 }
 for(let [i,d]of layers.entries())if(d)path(band,'Weave / '+(m?'Compact':'Full')+' / '+(i+1),0,0,w,h,d,inks[i])
}
