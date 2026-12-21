(()=>{
 const players=['sourceView','villageView'].map(id=>document.getElementById(id))
 const buttons=Array.from(document.querySelectorAll('#camera button')),rate=document.getElementById('filmSpeed')
 let active=0, poster=true
 const clock=document.getElementById('clock'), cells=[...document.querySelectorAll('.mobile-counts td')]
 const nf=new Intl.NumberFormat('en-US')
 function show(sec){
  const i=Math.max(0,Math.min(1080,Math.floor(sec+.0001)))
  if(clock.dataset.t===String(i))return
  clock.dataset.t=i
  clock.textContent=[Math.floor(i/60),i%60].map(v=>String(v).padStart(2,'0')).join(':')
  replayCounts[i].forEach((v,j)=>cells[j].textContent=nf.format(v))
 }
 show(480)
 players.forEach(v=>{
  function sync(){
   if(v===players[active]&&!poster)show(v.currentTime*30)
  }
  v.addEventListener('play',()=>{if(!v.hidden){poster=false;sync()}})
  v.addEventListener('seeking',()=>{if(!v.hidden){poster=false;sync()}})
  for(const event of ['timeupdate','seeked','pause','ended'])v.addEventListener(event,sync)
  if(v.requestVideoFrameCallback){
   const update=(_,frame)=>{
    if(v===players[active]&&!poster&&!v.paused&&!v.seeking)show(frame.mediaTime*30)
    v.requestVideoFrameCallback(update)
   }
   v.requestVideoFrameCallback(update)
  }
 })
 function move(v,t,play){
  const ready=()=>{
   if(v!==players[active])return
   v.currentTime=Math.min(t,v.duration-.02)
   v.playbackRate=Number(rate.value)
   if(play)v.play().catch(()=>{})
  }
  if(v.readyState>=1)ready()
  else{v.preload='auto';v.addEventListener('loadedmetadata',ready,{once:true});v.load()}
 }
 buttons.forEach((button,i)=>button.onclick=()=>{
  if(active===i)return
  const prev=players[active],t=prev.currentTime,wasPlaying=!prev.paused&&!prev.ended
  prev.pause();prev.hidden=true;active=i
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  players[i].hidden=false
  if(!poster)move(players[i],t,wasPlaying)
 })
 for(const btn of document.querySelectorAll('[data-second]'))btn.onclick=()=>{
  const v=players[active]
  poster=false
  show(Number(btn.dataset.second))
  move(v,Number(btn.dataset.second)/30,!v.paused&&btn.dataset.second!=='1080')
  if(btn.dataset.second==='1080')v.pause()
  if(!btn.closest('.jump'))v.scrollIntoView({block:'center'})
 }
 rate.onchange=()=>{players[active].playbackRate=Number(rate.value)}
 players.forEach(v=>v.addEventListener('play',()=>{if(v.hidden)v.pause()}))
})()
