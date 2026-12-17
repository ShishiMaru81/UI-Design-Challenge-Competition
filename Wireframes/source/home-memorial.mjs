import svgpath from 'svgpath'

// The supplied Savar illustration is redrawn in a 352 × 124 coordinate space.
// Preserve the flag, sun and seven pairs of planes as editable native layers.
export function memorial(page,m,top,{path,card,G}){
 const W=m?216:352,H=m?80:124
 const frame=card(page,'National Martyrs’ Memorial / জাতীয় স্মৃতিসৌধ',(page.width-W)/2,top,W,H)
 const k=H/124
 let group,idx=0
 const part=name=>{group=card(frame,name,0,0,W,H)}
 function add(name,d,c){
   const shape=svgpath(d).abs().unshort().unarc().scale(k).translate((W-352*k)/2,0).round(3)
   let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity
   shape.iterate(([cmd,...pts])=>{
     for(let j=0;j<pts.length;j++){
       const value=pts[j]
       if(cmd==='V'||j%2){y=Math.min(y,value);v=Math.max(v,value)}
       else{x=Math.min(x,value);u=Math.max(u,value)}
     }
   })
   if(![x,y,u,v].every(Number.isFinite)||x<-.02||y<-.02||u>W+.02||v>H+.02)throw Error(name+' exceeds the artwork bounds '+[x,y,u,v])
   const dLocal=svgpath(shape.toString()).translate(-x,-y).round(3).toString()
   path(group,name+' / '+(m?'Mobile':'Desktop')+' '+(++idx),x,y,u-x,v-y,dLocal,c)
 }
 const disk=(cx,cy,r)=>'M'+[cx-r,cy]+'a'+[r,r,0,1,0,2*r,0]+'a'+[r,r,0,1,0,-2*r,0]+'Z'
 part('Sun')
 add('Sun over Savar',disk(209,73,40),'#E4564D')
 part('Bangladesh flag')
 add('Flagstaff','M129.7 48.5H131.5V112H129.7Z','#968063')
 add('Finial',disk(130.6,48.2,1.5),'#AB8F60')
 add('Green field','M130 50C111 44 106 59 86 59L87.4 74C103 82 113 66 130 72Z','#006A4E')
 add('Fold at the fly','M86 59C91 59 95 58 98 57C95 61 95.5 70 99 75C94 76 90 75.5 87.4 74Z','#005941')
 add('Red disc',disk(110.2,62.1,8.55),'#F42A41')
 part('Savar / Seven pairs of walls')
 // Each succeeding wall is taller and narrower. The two faces catch different light.
 const planes=[[135,109,67],[147,98,90],[155,86,111],[162,71,129],[167,55,143],[172,36,155]]
 const light=['#78AE92','#57987A','#378567','#24785B','#167158','#06644E']
 const shadow=['#4C9378','#398364','#247256','#10674D','#005941','#004D3D']
 for(let n=0;n<planes.length;n++){
   const [x,y,b]=planes[n]
   const face='M'+[x,y]+'L'+[b,124]+'H'+(b+(m?1.65:1.18))+'Z'
   const mirrored=p=>svgpath(p).scale(-1,1).translate(352,0).toString()
   // Conceal the inner corners under the next pair.
   const plane='M'+[x,y]+'L'+[b,124]+'H176V'+(y+14)+'Z'
   add('West wall '+(n+1),plane,light[n])
   add('East wall '+(n+1),mirrored(plane),shadow[n])
   add('Stone edge '+(n+1),face+mirrored(face),'#D7E9DB')
 }
 add('Central west face','M176 8L161 124H176Z','#00634E')
 add('Central east face','M176 8V124H191Z','#004434')
 add('Central ridges','M176 8L160.3 124H161.8ZM176 8L191.7 124H190.2Z','#E9F1DD')
 add('Central seam','M176 8L175.55 119H176.45Z','#3A8B71')
 add('Inner lintel','M167.4 82H184.6L184.8 83.2H167.2Z','#AED4B7')
 add('Entrance','M165 124L176 115L187 124Z','#002E26')
 add('Plinth','M64 124C81 124 92 122 111 122H241C260 122 271 124 288 124Z','primary-pressed')
 part('Birds in flight')
 const swift='M0 9C3 8 7 8 10 9C11 4 15 1 19 0L16 4L17 4L13 10L15 10.5L12 11.5L9 15L8.6 12C5 12 2 11 0 9Z'
 const heron='M0 1C4 0 8 1 10 3L14 10L17 9L20 11L15 12L11 14L4 14L7 11L4 11L7 9L6 5L2 4L4 3Z'
 const birds=[[swift,36,16,.85,8],[heron,97,10,.86,-10],[heron,241,0,.96,9],[swift,292,18,.9,-12],[swift,261,43,.73,18]]
 for(const [i,[glyph,x,y,s,a]]of birds.entries()){
   if(m&&[0,4].includes(i))continue
   add('Bird '+(i+1),svgpath(glyph).scale(s).rotate(a).translate(x,y).toString(),i%2?'#245D4B':'#3A735D')
 }
 for(const g of G.getChildren(frame.id)){
   const nodes=G.getChildren(g.id),x=Math.min(...nodes.map(n=>n.x)),y=Math.min(...nodes.map(n=>n.y))
   G.updateNode(g.id,{x,y,width:Math.max(...nodes.map(n=>n.x+n.width))-x,height:Math.max(...nodes.map(n=>n.y+n.height))-y})
   for(const n of nodes)G.updateNode(n.id,{x:n.x-x,y:n.y-y})
 }
 return frame
}
