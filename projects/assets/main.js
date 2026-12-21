const $=id=>document.getElementById(id)
const bind=(id,fn)=>{
 const buttons=[...$(id).children]
 const choose=i=>buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 buttons.forEach((b,j)=>b.onclick=()=>{choose(j);fn(j)})
 return choose
}
$('copy').onclick=async()=>{
 const pre=document.querySelector('pre')
 try{
  await navigator.clipboard.writeText(pre.innerText)
  $('copy').textContent='Copied'
 }catch(e){
  const r=document.createRange();r.selectNodeContents(pre)
  const s=getSelection();s.removeAllRanges();s.addRange(r)
  $('copy').textContent=document.execCommand('copy')?'Copied':'Selected'
 }
 setTimeout(()=>$('copy').textContent='Copy',2200)
}
if($('field')){
 const labels=['Static','Density-60','DH-60']
 function route(i){
  $('field').src='../assets/'+['static','density','coupled'][i]+'.webp'
  $('field').alt='Mean congestion duration for '+labels[i]
  $('strategy').textContent=['Pedestrians follow a fixed shortest path to an exit throughout the simulation.','Routes update every 60 seconds to account for changing crowd density.','Routes update every 60 seconds using both crowd density and hazard intensity.'][i]
  $('risk').textContent=['Baseline','−38.3%','−78.2%'][i]
 }
 bind('strategies',route);route(2)
 function compare(j){
  const [vals,units]=[
   [['43.11','26.59','9.39'],'Mean cumulative risk score in millions of risk-score × person × time-step units.'],
   [['2,649.5','451.5','2.86'],'Mean count of agent–time-step pairs above a risk score of 4.5, in thousands.'],
   [['1,114 s','956 s','961 s'],'Mean time until 95% of agents have exited.'],
   [['1,431 s','1,228 s','1,191 s'],'Mean time until 99% of agents have exited.']
  ][j]
  const num=x=>parseFloat(x.replace(',',''))
  $('bars').innerHTML=vals.map((v,i)=>'<div class="bar">'+labels[i]+'<div><span style="width:'+100*num(v)/num(vals[0])+'%"></span></div><strong>'+v+'</strong></div>').join('')
  $('unit').textContent=units+' Values follow the paper’s rounded table for 50 runs per strategy.'
 }
 bind('metrics',compare);compare(0)
}else{
 const [plans,paired]=designs
 const presets=[375.19,747.52,3212.83].map(cost=>plans.findIndex(p=>p[0]===cost))
 const indicator=bind('presets',i=>plan(presets[i]))
 const markPlan=searchPlot(plans,plan)
 function plan(i){
  indicator(presets.indexOf(i));$('plan').value=i
  const [cost,score,widths]=plans[i]
  $('score').textContent=score.toFixed(2);$('cost').textContent=cost.toFixed(2)
  $('which').textContent='Plan '+(i+1)+' of 39'
  const names=[2,4].map(w=>{const ids=widths.flatMap((q,j)=>q===w?['R'+(j+1)]:[]);return ids.length?'+'+w+' m · '+ids.join(', '):''}).filter(Boolean)
  $('roads').textContent=names.join('   /   ')||'Original layout'
  $('overlay').innerHTML=widths.map((w,j)=>w?'<polyline points="'+streets[j].join(' ')+'" stroke="'+(w===2?'#ffdd70':'#ff8058')+'" stroke-width="'+(w+3)+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/>':'').join('')
  replay.select(i,widths)
  markPlan(i)
  $('selection').textContent='Plan '+(i+1)+' · Cost '+cost.toFixed(2)+' · Score '+score.toFixed(2)+' · '+$('roads').textContent
 }
 $('plan').oninput=e=>plan(+e.target.value)
 $('rows').innerHTML=paired.map(([a,b,c],i)=>'<tr><td>'+[50,80,95][i]+'%</td><td>'+a.toFixed(2)+' s</td><td>'+b.toFixed(2)+' s</td><td>'+c.toFixed(2)+'%</td></tr>').join('')
 plan(presets[1])
}