const replay=(()=>{
 const el=id=>document.getElementById(id),host=el('replay'),play=el('play'),slider=el('progress')
 let active=[],pair=0,views=[],playing=false,last=0,frame=0,progress=0,visible=false,auto=false
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function street(i,width){
  const [w,h,packed,edges,rotated,shared]=tiles[i], buf=atob(packed)
  const card=document.createElement('div'), n=width*5
  card.className='street'
  card.innerHTML='<canvas role="img" aria-label="Street R'+(i+1)+' with a '+width+' meter widening"></canvas>'+
   '<div class="name">R'+(i+1)+' <span>+ '+width+' m</span></div><div class="measure">10 m<span></span></div>'+
   '<div class="north" style="transform:rotate('+(rotated?90:0)+'deg)">N<br>▲</div><output></output>'
  el('streetViews').append(card)
  card.querySelector('.measure span').style.width=(10000/w)+'cqw'
  const out=card.querySelector('output'),canvas=card.querySelector('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const source=ctx.createImageData(w,h), pixels=new Uint32Array(source.data.buffer)
  const overlap=new Set(shared[active.find(a=>a.i===12)?.w]||[])
  const layers=Array.from({length:n+1},()=>[])
  // The compact map holds original street cells and the distance of each removed cell from the seed polygon.
  let t=0,p=0
  while(t<buf.length){
   let val=0,k=0,byte
   do{byte=buf.charCodeAt(t++);val|=(byte&127)<<k;k+=7}while(byte>=128)
   const block=val&31,end=p+(val>>>5)
   pixels.fill(block===0?0xff392413:block===2?0xffcdde46:0xff795841,p,end)
   if(block>=3&&block<=n+3)for(let a=p;a<end;a++)layers[block-3].push(a)
   p=end
  }
  if(p!==w*h)throw Error('Unexpected raster dimensions')
  ctx.putImageData(source,0,0)
  ctx.lineJoin='round';ctx.lineWidth=w/530;ctx.strokeStyle='#0d2337bd'
  edges.forEach(q=>{ctx.beginPath();q.forEach(a=>ctx.lineTo(...a));ctx.closePath();ctx.stroke()})
  const base=ctx.getImageData(0,0,w,h),stable=new Uint32Array(base.data.buffer)
  const total=layers.reduce((sum,layer)=>sum+layer.length,0)
  let prev=-1
  function show(f){
   const z=f===0?-1:Math.min(n,Math.floor(f*n))
   if(prev===z)return
   prev=z
   pixels.set(stable)
   let count=0
   for(let d=0;d<=z;d++){
    const color=d===z&&z<n?0xff99eaff:0xff498cff
    for(const a of layers[d]){
     if(overlap.has(a))pixels[a]=0xff6aceff
     else {pixels[a]=color;count++}
    }
   }
   ctx.putImageData(source,0,0)
   out.textContent=(count/100).toFixed(2)+' m²'
  }
  return {show,total}
 }
 function seek(f){
  progress=Math.min(1,Math.max(0,f))
  slider.value=Math.round(progress*1000)
  slider.setAttribute('aria-valuetext',Math.round(progress*100)+'%')
  views.forEach(view=>view.show(progress))
  document.querySelectorAll('#overlay polyline').forEach(node=>{
   if(!node.dataset.width)node.dataset.width=node.getAttribute('stroke-width')
   node.setAttribute('stroke-width',2.1+(Number(node.dataset.width)-2.1)*progress)
  })
 }
 function stop(){
  playing=false;cancelAnimationFrame(frame)
  play.textContent=progress===1?'Replay':'Play'
 }
 function run(){
  if(!active.length)return
  cancelAnimationFrame(frame)
  if(progress===1)seek(0)
  playing=true;play.textContent='Pause';last=performance.now()-progress*4800
  const tick=now=>{
   if(!playing)return
   seek((now-last)/4800)
   if(progress>=1)stop()
   else frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 function drawPair(){
  stop();el('streetViews').replaceChildren()
  const selection=active.slice(2*pair,2*pair+2)
  views=selection.map(({i,w})=>street(i,w))
  el('pairNumber').textContent=(pair+1)+' / '+Math.ceil(active.length/2)
  el('rnav').hidden=active.length<=2
  el('noChange').hidden=!!active.length
  el('shared').hidden=!(active.some(a=>a.i===12)&&active.some(a=>a.i===14))
  host.classList.toggle('empty',!active.length)
  document.querySelectorAll('#overlay .roadID').forEach(e=>e.remove())
  selection.forEach(({i})=>{
   const a=streets[i],x=a.map(p=>p[0]),y=a.map(p=>p[1])
   const cx=(Math.min(...x)+Math.max(...x))/2,cy=Math.min(...y)-22
   el('overlay').insertAdjacentHTML('beforeend','<g class="roadID" transform="translate('+cx+' '+cy+')"><rect x="-24" y="-17" width="48" height="30" rx="6" fill="#061624" stroke="#fff"/><text y="5" text-anchor="middle" fill="#fff" font-size="19" font-weight="bold">R'+(i+1)+'</text></g>')
  })
  seek(1);stop()
  auto=!reduce.matches&&active.length>0
  if(visible&&auto){auto=false;run()}
 }
 function select(index,widths){
  active=widths.flatMap((w,i)=>w?[{i,w}]:[]);pair=0
  el('rplan').textContent='Plan '+(index+1)+' of 39  /  '+(index===11?'Balanced plan':active.length+' segment'+(active.length===1?'':'s'))
  drawPair()
 }
 new IntersectionObserver(entries=>{
  visible=entries[0].intersectionRatio>=0.36
  if(visible&&auto){auto=false;run()}
  if(!visible&&playing){seek(1);stop()}
 },{threshold:0.36}).observe(host)
 play.onclick=()=>{auto=false;playing?stop():run()}
 slider.oninput=()=>{auto=false;seek(+slider.value/1000);stop()}
 el('before').onclick=()=>{auto=false;seek(0);stop()}
 el('after').onclick=()=>{auto=false;seek(1);stop()}
 el('restore').onclick=()=>el('presets').children[1].click()
 for(const [btn,step] of [['prevPair',-1],['nextPair',1]])el(btn).onclick=()=>{
  const m=Math.ceil(active.length/2);pair=(pair+m+step)%m;drawPair()
 }
 return {select,seek}
})()