let selected=0,mode='pair'
const q=s=>Array.from(document.querySelectorAll(s))
function draw(){
 q('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===selected))
 q('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 q('section').forEach((s,i)=>{
 s.hidden=selected!==3&&i!==selected
 if(s.hidden)return
 let room=s.querySelector('.sheet').clientWidth-12
 s.querySelectorAll('.board').forEach((b,j)=>{
 b.hidden=(mode==='mobile'&&!j)||(mode==='desktop'&&j)
 let k=mode==='actual'?1:Math.min(1,mode==='pair'&&innerWidth>760?(room-28)/1830:room/+b.dataset.w)
 b.style.width=b.dataset.w*k+'px';b.style.height=b.dataset.h*k+'px'
 b.querySelector('.page').style.transform='scale('+k+')'
 })
 })
}
q('[data-tab]').forEach(b=>b.onclick=()=>{selected=+b.dataset.tab;draw()})
q('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;draw()})
q('[data-copy]').forEach(b=>b.onclick=async()=>{
 let s=document.getElementById('status')
 try{const payload=data[+b.dataset.copy];await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([payload],{type:'text/html'})})]);s.textContent='Copied '+(+b.dataset.copy===3?'all six frames':'pair '+'ABC'[b.dataset.copy])+'. Paste into Figma.'}catch(e){s.textContent='Clipboard unavailable. Use the companion .fig file instead.'}
})
window.addEventListener('resize',draw);draw()
