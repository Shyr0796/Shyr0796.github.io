document.querySelectorAll('[data-gallery]').forEach(group=>{
 const id=group.dataset.gallery,figs=document.querySelectorAll('#'+id+' figure')
 function select(i){
  figs.forEach((fig,j)=>{
   fig.hidden=j!==i
   group.children[j].setAttribute('aria-pressed',String(i===j))
  })
  const src=figs[i].querySelector('a').getAttribute('href')
  document.getElementById(id+'File').href=src
  const pdf=document.getElementById(id+'Pdf')
  if(pdf)pdf.href=src.replace('.png','.pdf')
 }
 Array.from(group.children).forEach((btn,i)=>btn.onclick=()=>select(i))
 select(0)
})

function searchPlot(plans,selectPlan){
 const [samples,history]=searchLog
 const chart=$('front'),control=$('batch'),play=$('advance'),trace=$('trace')
 const targets=[0,375.19,747.52,1532.9,3212.83].map(c=>plans.findIndex(p=>p[0]===c))
 const palette=['#482475','#443983','#3a538b','#31688e','#287c8e','#21908d','#20a486','#35b779','#6dcd59','#aadc32','#e4d21a']
 const fmt=n=>n.toLocaleString('en-US')
 let latest=25,index=11,timer,coords=[],graphWidth
 const line=p=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)).join('')
 const initial=history[0][0],gain=history[25][0]-initial
 const hp=history.map(([v],i)=>[5+i*19.6,58-(v-initial)/gain*50])
 function layout(){
  const w=Math.round(chart.clientWidth)
  if(!w||graphWidth===w)return
  graphWidth=w
  const compact=w<560,h=compact?266:365,left=compact?40:54,right=w-20,base=h-53
  chart.setAttribute('viewBox','0 0 '+w+' '+h)
  const X=c=>left+(right-left)*c/5100,Y=v=>base-(v-1100)/400*(base-14)
  const path=(d,stroke,width)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" fill="none"/>'
  const text=(x,y,value,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+value+'</text>'
  let svg=''
  for(let v=1100;v<=1500;v+=100){
   svg+=path('M'+left+' '+Y(v)+'H'+right,'#dbe6ea',1)+text(left-7,Y(v)+4,fmt(v),'end')
  }
  for(let v=0;v<=5000;v+=1000){
   svg+=text(X(v),base+20,compact&&v?v/1000+'k':fmt(v))
  }
  svg+=text((left+right)/2,h-4,'Intervention cost proxy')
  coords=plans.map(([c,v])=>[X(c),Y(v)])
  for(let b=0;b<=25;b++){
   svg+='<g class="batchDots" fill="'+palette[Math.round(b*10/25)]+'" opacity=".72">'
   for(const [j,[c,v]] of samples.slice(b*40,(b+1)*40).entries())svg+='<circle data-call="'+(b*40+j)+'" cx="'+X(c).toFixed(2)+'" cy="'+Y(v).toFixed(2)+'" r="'+(compact?2.5:4)+'"/>'
   svg+='</g>'
  }
  svg+='<g id="kept">'+path(line(coords),'white',5)+path(line(coords),'#cd3650',2.3)
  coords.forEach(([x,y],i)=>{
   svg+='<circle data-plan="'+i+'" cx="'+x+'" cy="'+y+'" r="'+(compact?3.6:4.8)+'" fill="#cd3650" stroke="white"/>'
  })
  svg+='<circle id="point" r="'+(compact?6:8)+'" fill="#ffcb42" stroke="#0d2839" stroke-width="2"/></g>'
  chart.innerHTML=svg
  display(latest)
 }
 function marker(){
  if(!coords.length)return
  const [x,y]=coords[index]
  $('point').setAttribute('cx',x)
  $('point').setAttribute('cy',y)
 }
 function display(b){
  $('inspect').hidden=true
  latest=b;control.value=b
  const done=b===25
  const [hv,count]=history[b]
  chart.querySelectorAll('.batchDots').forEach((g,j)=>g.style.display=j>b?'none':'')
  if($('kept'))$('kept').style.display=done?'':'none'
  marker()
  $('frontKey').hidden=!done
  $('planner').hidden=!done
  $('size').textContent=count
  $('hv').textContent=(hv/1e6).toFixed(3)+'M'
  $('progressLabel').textContent=b?'Batch '+b+' / 25':'Initial pool'
  $('calls').textContent=fmt(40*(b+1))+' calls'
  control.setAttribute('aria-valuetext',$('progressLabel').textContent+', '+$('calls').textContent)
  $('phase').textContent=done?'Choose a red point or a representative plan to update the street map.':'Each step adds 40 evaluations. The retained front appears at batch 25.'
  const [x,y]=hp[b]
  trace.innerHTML='<path d="M5 60H495" stroke="#c5d6dc"/><path d="'+line(hp.slice(0,b+1))+'" stroke="#047974" stroke-width="3" vector-effect="non-scaling-stroke" fill="none"/><line x1="'+x+'" x2="'+x+'" y1="'+y+'" y2="60" stroke="#139e92" stroke-dasharray="3 3"/>'
  if(!timer)play.textContent=done?'Replay':'Play'
 }
 function stop(){
  clearInterval(timer);timer=undefined
  play.textContent=latest===25?'Replay':'Play'
 }
 play.onclick=()=>{
  if(timer){stop();return}
  if(latest===25)display(0)
  play.textContent='Pause'
  timer=setInterval(()=>{display(latest+1);if(latest===25)stop()},350)
 }
 control.oninput=()=>{stop();display(+control.value)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 bind('mode',i=>{
  stop();$('interactive').hidden=i===1;$('frontPaper').hidden=i===0
  if(!i)layout()
 })
 const tip=$('inspect')
 chart.onpointermove=e=>{
  const id=e.target.dataset.call,plan=e.target.dataset.plan
  if(timer||(id===undefined&&plan===undefined)){tip.hidden=true;return}
  const [c,v]=plan===undefined?samples[+id]:plans[+plan]
  const bounds=chart.getBoundingClientRect()
  const caption=plan===undefined?'Call '+(+id+1)+' · Batch '+Math.floor(+id/40):'Plan '+(+plan+1)+' · Final front'
  tip.textContent=caption+' · Cost '+c.toFixed(2)+' · Score '+v.toFixed(2)
  tip.hidden=false
  tip.style.left=Math.max(0,Math.min(e.clientX-bounds.left-90,bounds.width-tip.offsetWidth))+'px'
  tip.style.top=Math.max(0,e.clientY-bounds.top-tip.offsetHeight-10)+'px'
 }
 chart.onpointerleave=()=>{tip.hidden=true}
 chart.onclick=e=>{
  if(latest!==25)return
  if(e.target.dataset.plan!==undefined){selectPlan(+e.target.dataset.plan);return}
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.getScreenCTM().inverse())
  const dist=coords.map(([x,y])=>Math.hypot(x-p.x,y-p.y))
  if(Math.min(...dist)<23)selectPlan(dist.indexOf(Math.min(...dist)))
 }
 const activate=bind('options',i=>selectPlan(targets[i]))
 $('backPlan').onclick=()=>selectPlan(index-1)
 $('nextPlan').onclick=()=>selectPlan(index+1)
 new ResizeObserver(layout).observe(chart)
 layout()
 return i=>{
  index=i
  if(latest!==25){stop();display(25)}
  marker();activate(targets.indexOf(i))
  $('backPlan').disabled=i===0
  $('nextPlan').disabled=i===plans.length-1
 }
}
// The figure link still opens the original file if dialog support is absent.
if(typeof HTMLDialogElement!=='undefined'){
 const viewer=document.createElement('dialog')
 viewer.id='viewer'
 viewer.setAttribute('aria-label','Figure viewer')
 viewer.innerHTML='<div class="viewer-tools"><button aria-label="Zoom out">−</button><button>Fit</button><button aria-label="Zoom in">+</button><a target="_blank">Original ↗</a><button autofocus>Close</button></div><div class="pan" tabindex="0"><img draggable="false" alt=""></div>'
 document.body.append(viewer)
 const [minus,fit,plus,close]=viewer.querySelectorAll('button')
 const pan=viewer.querySelector('.pan'),image=pan.firstChild
 let level=1,drag
 function resize(scale,focusX=pan.clientWidth/2,focusY=pan.clientHeight/2){
  const relX=(pan.scrollLeft+focusX-image.offsetLeft)/Math.max(1,image.clientWidth)
  const relY=(pan.scrollTop+focusY-image.offsetTop)/Math.max(1,image.clientHeight)
  level=Math.min(6,Math.max(1,scale))
  const base=Math.min(pan.clientWidth,pan.clientHeight*image.naturalWidth/image.naturalHeight)
  image.style.width=Math.floor(base*level)+'px'
  pan.scrollLeft=relX*image.clientWidth+image.offsetLeft-focusX
  pan.scrollTop=relY*image.clientHeight+image.offsetTop-focusY
  minus.disabled=level===1
  plus.disabled=level===6
  pan.classList.toggle('expanded',level>1)
 }
 for(const link of document.querySelectorAll('a.enlarge,a.diagram,a:has(img.figure)')){
  link.setAttribute('aria-haspopup','dialog')
  link.title='Enlarge figure'
  link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   image.alt=link.querySelector('img').alt
   viewer.querySelector('a').href=link.href
   image.style.width='0'
   image.src=link.href
   viewer.showModal()
   image.decode().then(()=>resize(1)).catch(()=>viewer.close())
  })
 }
 close.onclick=()=>viewer.close()
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
 plus.onclick=()=>resize(level*1.65)
 minus.onclick=()=>resize(level/1.65)
 fit.onclick=()=>resize(1)
 window.addEventListener('resize',()=>{if(viewer.open)resize(level)})
 pan.onpointerdown=e=>{
  if(e.button!==0)return
  drag=[e.clientX,e.clientY,pan.scrollLeft,pan.scrollTop]
  pan.setPointerCapture(e.pointerId)
 }
 pan.onpointermove=e=>{
  if(!drag||level===1||e.pointerType==='touch')return
  pan.scrollLeft=drag[2]-e.clientX+drag[0]
  pan.scrollTop=drag[3]-e.clientY+drag[1]
 }
 pan.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
   const r=pan.getBoundingClientRect()
   resize(level===1?2.6:1,e.clientX-r.left,e.clientY-r.top)
  }
  drag=null
 }
 pan.onpointercancel=()=>{drag=null}
}
