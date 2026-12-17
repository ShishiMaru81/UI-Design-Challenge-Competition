const all=[...G.getAllNodes()]
console.log('Layers',all.length,'text',all.filter(n=>n.type==='TEXT').length)
const fig=await exportFigFile(G,{documentName:'BDRIS • Birth registration correction'})
fs.writeFileSync('../BDRIS Correction.fig',fig)
const round=await parseFigFile(fig.buffer.slice(fig.byteOffset,fig.byteOffset+fig.byteLength))
console.log('Round trip',round.getPages()[0].childIds.length,[...round.getAllNodes()].filter(n=>n.type==='TEXT').length)
const embedded=[...round.getAllNodes()].filter(n=>n.fills?.[0]?.imageHash===sealHash)
console.log('Government seal',embedded.map(n=>[n.name,n.x,n.y,n.width,n.height,n.fills[0].imageScaleMode]))
if(embedded.length!==6||!round.images.has(sealHash))throw Error('Check the embedded seal')
const mixed=[...round.getAllNodes()].filter(n=>n.type==='TEXT'&&n.styleRuns.some(run=>run.style.fontFamily===ds.type.family.en))
console.log('Punctuation runs preserved',mixed.length,mixed[0]?.styleRuns)
const color=c=>c?'rgb('+Math.round(c.r*255)+','+Math.round(c.g*255)+','+Math.round(c.b*255)+')':'transparent'
const e=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function preview(n,root=false){
 const fg=color(n.fills?.[0]?.color)
 let style='position:absolute;left:'+(root?0:n.x)+'px;top:'+(root?0:n.y)+'px;width:'+n.width+'px;height:'+n.height+'px;'
 if(n.fills[0]?.imageHash===sealHash)return '<img alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের সিল" style="'+style+'object-fit:contain" src="'+sealSrc+'">'
 if(n.type==='TEXT')return '<div class="txt" style="'+style+'font:'+n.fontWeight+' '+n.fontSize+'px/'+n.lineHeight.value+'px '+n.fontFamily+',Roboto;text-align:'+n.textAlignHorizontal+';color:'+fg+'">'+e(n.text)+'</div>'
 if(n.type==='VECTOR')return '<div style="'+style+'fill:'+fg+'">'+raw[n.name.split(' / ')[1]].replace('height="24"','height="100%"').replace('width="24"','width="100%"')+'</div>'
 if(n.strokes.length)style+='box-shadow:inset 0 0 0 1px '+color(n.strokes[0].color)+';'
 return '<div style="'+style+'border-radius:'+n.cornerRadius+'px;background:'+fg+'">'+n.childIds.map(id=>preview(G.getNode(id))).join('')+'</div>'
}
const clips=[]
for(let i=0;i<3;i++)clips.push(await buildFigmaClipboardHTML(roots.slice(i*2,i*2+2),G))
clips.push(await buildFigmaClipboardHTML(roots,G))
const fonts=['roboto','noto-sans-bengali'].map((file,i)=>'@font-face{font-family:'+(i?'Noto Sans Bengali':'Roboto')+';font-weight:100 900;src:url(data:font/woff2;base64,'+fs.readFileSync('../../BDRIS/assets/fonts/'+file+'.woff2').toString('base64')+')}').join('')
let html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BDRIS • Birth registration correction</title><style>'+fonts+
'body{background:#ededed;font:16px/1.55 Roboto,sans-serif;color:#202020;margin:0}main{max-width:1910px;margin:auto;padding:20px 3vw 60px}header,nav,.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}header{margin-bottom:16px}h1,h2,p{margin:0}button{background:white;min-height:44px;padding:10px 18px;border:1px solid #999;border-radius:24px;font:500 15px Roboto;cursor:pointer}button[aria-pressed=true],button:hover{color:white;background:#222}button:focus-visible{outline:3px solid #444;outline-offset:3px}section{margin-top:24px}article{padding:18px 0;border-top:1px solid #aaa}.sheet{display:flex;align-items:flex-start;justify-content:space-between;gap:28px;overflow:auto;padding:4px}.board{flex:none;position:relative;background:white;box-shadow:0 0 0 1px #ccc}.page{position:absolute;transform-origin:0 0;top:0;left:0}.txt{white-space:pre;font-kerning:normal}summary{cursor:pointer}small{color:#555}b{font-weight:600}.notes{margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:20px}#status{min-height:24px}label{display:flex;gap:6px}h1{font-size:clamp(22px,3vw,34px)}@media(max-width:760px){.notes{display:block}.sheet{display:block}.board{margin:0 auto 20px}}</style><main><header><div><small>BDRIS &nbsp; / &nbsp; LOW FIDELITY &nbsp; • &nbsp; 1440 + 390</small><h1>Birth registration correction</h1></div><button data-copy="3">Copy all six Figma frames</button></header><nav><div>'+['A · Step by step','B · Single page','C · Guided','All concepts'].map((s,i)=>'<button data-tab="'+i+'">'+s+'</button>').join(' ')+'</div><div><button data-mode="pair">Pair</button> <button data-mode="desktop">Desktop</button> <button data-mode="mobile">Mobile</button> <button data-mode="actual">100%</button></div></nav><div id="status" role="status"></div>'+
metadata.map(([k,name,title,benefit,cost],i)=>'<section><article><div class="top"><h2>'+k+' &nbsp; / &nbsp; '+title+'</h2><button data-copy="'+i+'">Copy pair '+k+'</button></div><div class="notes"><p><b>Strength</b> &nbsp;'+benefit+'</p><p><b>Trade-off</b> &nbsp;'+cost+'</p></div></article><div class="sheet">'+roots.slice(i*2,i*2+2).map(n=>'<div class="board" lang="bn" data-w="'+n.width+'" data-h="'+n.height+'"><div class="page">'+preview(n,true)+'</div></div>').join('')+'</div></section>').join('')+'<p>Static wireframes. The BD circle reserves space for the government emblem. Copy a pair into an empty Figma canvas with Ctrl+V to edit it.</p><details><summary>Font and symbol licences</summary><pre style="white-space:pre-wrap">'+fs.readdirSync("../../BDRIS/assets/licenses").map(f=>e(read("../../BDRIS/assets/licenses/"+f))).join('\n')+'</pre></details></main><script>const data='+JSON.stringify(clips)+';'+read('controls.js')+'</script></html>'
html=html.replace('The BD circle reserves space for the government emblem.','Fictional examples only. No personal data is collected.')
fs.writeFileSync('../Correction.html',html)

