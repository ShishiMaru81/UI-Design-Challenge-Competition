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
   side=card(r,right?'Parliament / Lake and shapla':'Riverside / Village and boat',right?width-sideWidth:0,dy,sideWidth,sideHeight)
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
 begin('Lakeshore / Trees')
 add('M1090 116C1094 106 1102 106 1108 106C1114 95 1125 95 1130 98C1137 81 1152 85 1157 89C1164 78 1177 81 1180 85C1188 78 1202 83 1206 87H1377C1390 68 1401 74 1410 78C1419 61 1436 66 1440 70V128H1182C1138 127 1117 122 1090 116Z','#C8E3D2')
 add('M1099 122C1114 116 1153 109 1218 109L1440 105V188H1151L1173 147C1164 137 1122 134 1099 122Z','#A9D0B9')
 begin('Jatiya Sangsad Bhaban / National Parliament')
 const building=Array.from(fs.readFileSync('parliament-original.svg','utf8').matchAll(/<path d="([^"]+)" fill="(#[A-Fa-f0-9]{6})"/g),([_,d,c])=>[d,c])
 if(building.length!==36)throw Error('Unexpected building geometry')
 const colors={'#B7BCAB':'#B6BEAD','#D4D1BC':'#DAD6C2','#8AAB9F':'#95ADA3','#416B61':'#50796F','#EBE5D1':'#F4EEDD'}
 const origin=1157,base=m?-6:-2
 const shore=(d,c,w)=>add(svgpath(d).translate(0,base-5).toString(),c,w)
 const draw=(d,c)=>add(svgpath(d).translate(origin,base).toString(),colors[c]||c)
 const section=(a,b,fn=d=>d)=>{
   for(let idx=a;idx<=b;idx++){
     if(m&&[5,6,14,16,20,22,32,36].includes(idx))continue
     const [d,c]=building[idx-1]
     draw(fn(d),c)
   }
 }
 // Rest the deeply recessed assembly chamber behind the long, low lake façade.
 draw('M77 57L72 25L86 22H194L208 25L203 57Z','#8AAB9F')
 draw('M76 29L204 29V52H76Z','#B7BCAB')
 draw('M84 29H196V51H84Z','#D4D1BC')
 draw('M100 28H180V50H100ZM85 29L77 31V50H85ZM195 29L203 31V50H195Z','#698D83')
 draw('M118 31H162V49H118Z','#416B61')
 draw('M124 36H156V50H124Z','#8AAB9F')
 draw('M73 24L89 21H191L207 24V27H73Z','#D4D1BC')
 draw('M73 24H207V25.5H73Z','#EBE5D1')
 if(!m){
    for(const x of [98,182]){
      const circle=building[14][0]
      draw(svgpath(circle).translate(-64,-75).scale(.62).translate(x,39).toString(),'#D4D1BC')
      draw(svgpath(circle).translate(-64,-75).scale(.52).translate(x,39).toString(),'#8AAB9F')
    }
    draw('M85 28H116V29H85ZM164 28H195V29H164Z','#F7F0DE')
 }
 // Reuse the curved fins and circular openings from the editable Figma illustration.
 section(1,6,d=>svgpath(d).translate(0,-104).scale(1,1.28).translate(0,104).toString())
 section(7,10)
 section(11,22)
 draw('M91 46H189V104H91Z','#B7BCAB')
 draw('M92 46H137V104H92ZM142 46H184V104H142Z','#D4D1BC')
 draw('M184 46H189V104H184ZM135 46H139V104H135Z','#8AAB9F')
 draw('M138 46H142V104H138Z','#416B61')
 if(!m){
    for(const y of [54,63,72,81,90,99]){
      draw('M92 '+y+'H138v1H92ZM142 '+y+'H184v1H142Z','#EBE5D1')
      draw('M138 '+y+'H142v1H138Z','#94AA98')
    }
    draw('M119 46H120V104H119ZM159 46H160V104H159Z','#EFE9D6')
 }
 section(31,32,d=>d.split('Z').filter(Boolean).map((piece,i)=>svgpath(piece+'Z').translate(i?15:-15,7).toString()).join(''))
 draw('M98 82H119V102H98ZM161 82H182V102H161Z','#416B61')
 draw('M98 82H102V102H98ZM161 82H164V102H161Z','#8AAB9F')
 draw('M92 45H189V47H92Z','#EBE5D1')
 section(35,36)
 draw('M0 106H280V109H0Z','#A48F79')
 begin('Lakeside gardens')
 shore('M1090 118C1093 111 1101 110 1109 111C1113 102 1121 102 1127 103C1127 96 1138 87 1146 91C1150 79 1165 79 1170 90C1180 90 1183 100 1179 106C1186 103 1195 108 1194 114L1151 121Z','#8ABA9B')
 shore('M1128 114C1129 105 1137 101 1143 105C1146 96 1158 96 1162 103C1174 101 1179 107 1181 112L1170 117Z','#639775')
 shore('M1393 113C1394 105 1400 103 1408 104C1406 96 1412 90 1419 91C1422 78 1431 76 1440 78V118Z','#8FBA98')
 shore('M1413 114C1416 107 1424 109 1426 100C1428 96 1434 94 1440 96V115Z','#639775')
 begin('Lake / Reflected façade')
 add('M1066 188C1094 169 1115 163 1156 155C1174 149 1091 147 1125 141C1156 134 1187 138 1192 129C1196 120 1109 117 1132 '+(112+base)+'C1186 '+(107+base)+' 1347 '+(109+base)+' 1440 '+(109+base)+'V188Z','#BFE4DA')
 shore('M1148 117H1440V126L1399 128L1417 132H1354L1344 136L1296 134L1274 139L1219 136L1226 132L1192 129L1184 123Z','#ACCFC2')
 shore('M1189 117H1388L1381 125H1396L1355 132L1346 129H1291L1298 134H1235L1246 128L1216 127L1219 124L1197 123Z','#C3D6CA')
 shore('M1198 117H1205L1207 123H1197ZM1244 117H1252L1256 130H1247ZM1257 117H1276V124H1256ZM1294 117H1300V132H1293ZM1319 117H1339L1334 124H1317ZM1343 117H1350V126H1343ZM1394 117H1400V122H1391Z','#91B8AD')
 add('M1138 163C1198 145 1265 156 1311 142C1363 129 1404 139 1440 135V156C1376 149 1329 154 1282 161C1224 170 1173 157 1138 163Z','#AADACF')
 add('M1116 173H1143M1251 143H1279M1175 146H1213M1341 132H1372M1141 181H1167','#EFFAF5',1.8)
 shore('M1208 122H1237M1294 125H1326M1340 120H1387','#EFFAF5',1.8)
 begin('Doyel on a reed')
 add('M1152 164C1185 157 1226 158 1236 188H1232C1225 165 1190 159 1152 164Z','#527F5D')
 add('M1232 184C1210 179 1200 179 1194 171C1209 170 1225 175 1232 184ZM1221 170C1211 166 1206 159 1205 154C1214 157 1220 163 1221 170Z','#709E6B')
 paint(60,68,d=>svgpath(d).translate(-1328,-114).scale(m?1.05:.94).translate(m?1163:1167,161.5).toString())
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
