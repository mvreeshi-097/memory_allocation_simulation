const $=id=>document.getElementById(id);
let TOTAL=512,blocks,pid,lastEnd,fails,timer=null;
function reset(){TOTAL=+$('total').value;blocks=[{start:0,size:TOTAL,pid:null}];pid=1;lastEnd=0;fails=0;$('log').innerHTML='';log('Memory initialised: '+TOTAL+' KB, one free hole.');render()}
function log(t,c){const li=document.createElement('li');if(c)li.className=c;li.textContent=t;const l=$('log');l.prepend(li)}
function color(p){return 'hsl('+((p*47)%360)+' 62% 72%)'}
function pickHole(n,algo){
  const holes=blocks.map((b,i)=>({b,i})).filter(h=>h.b.pid===null&&h.b.size>=n);
  if(!holes.length)return -1;
  if(algo==='first')return holes[0].i;
  if(algo==='best')return holes.reduce((a,h)=>h.b.size<a.b.size?h:a).i;
  if(algo==='worst')return holes.reduce((a,h)=>h.b.size>a.b.size?h:a).i;
  const after=holes.find(h=>h.b.start>=lastEnd);return (after||holes[0]).i;
}
function allocate(n){
  if(!(n>0)){log('Enter a size greater than 0.','err');return false}
  const i=pickHole(n,$('algo').value);
  if(i<0){
    fails++;const free=blocks.filter(b=>b.pid===null).reduce((s,b)=>s+b.size,0);
    log(free>=n?'Request '+n+' KB failed: '+free+' KB free but no single hole is large enough. Compaction would fix this.':'Request '+n+' KB failed: not enough free memory.','err');render();return false}
  const b=blocks[i],id=pid++;
  if(b.size>n)blocks.splice(i+1,0,{start:b.start+n,size:b.size-n,pid:null});
  b.size=n;b.pid=id;lastEnd=b.start+n;
  log('P'+id+' ('+n+' KB) placed at '+b.start+' using '+$('algo').selectedOptions[0].text.toLowerCase()+'.','ok');
  render(id);return true;
}
function free(id){
  const i=blocks.findIndex(b=>b.pid===id);if(i<0)return;
  log('P'+id+' freed ('+blocks[i].size+' KB at '+blocks[i].start+').');
  blocks[i].pid=null;
  for(let j=Math.max(0,i-1);j<blocks.length-1;){
    if(blocks[j].pid===null&&blocks[j+1].pid===null){blocks[j].size+=blocks[j+1].size;blocks.splice(j+1,1)}else j++;
    if(j>i+1)break}
  render();
}
function compact(){
  const procs=blocks.filter(b=>b.pid!==null);let pos=0;
  procs.forEach(b=>{b.start=pos;pos+=b.size});
  blocks=procs;if(pos<TOTAL)blocks.push({start:pos,size:TOTAL-pos,pid:null});
  lastEnd=pos;log('Compaction complete: all free space merged into one hole at the end.','ok');render();
}
function stepRandom(){
  const live=blocks.filter(b=>b.pid!==null);
  if(live.length>2&&Math.random()<0.45){free(live[Math.floor(Math.random()*live.length)].pid)}
  else allocate(Math.max(8,Math.round((Math.random()*TOTAL/5)/8)*8));
}
function render(flash){
  const mem=$('mem');mem.innerHTML='';
  blocks.forEach(b=>{
    const d=document.createElement('div');d.className='seg'+(b.pid===null?' hole':'')+(b.pid===flash?' pulse':'');
    d.style.flexBasis=(b.size/TOTAL*100)+'%';d.style.flexGrow=0;d.style.flexShrink=0;
    if(b.pid!==null)d.style.background=color(b.pid);
    d.title=(b.pid?'P'+b.pid:'Free hole')+': '+b.size+' KB at '+b.start;
    const w=b.size/TOTAL*mem.clientWidth;
    d.innerHTML=w>46?'<b>'+(b.pid?'P'+b.pid:'free')+'</b><span>'+b.size+' KB</span>':'';
    mem.appendChild(d)});
  $('endAxis').textContent=TOTAL+' KB';
  const holes=blocks.filter(b=>b.pid===null),fr=holes.reduce((s,b)=>s+b.size,0),big=holes.reduce((m,b)=>Math.max(m,b.size),0);
  $('sUsed').textContent=TOTAL-fr;$('sFree').textContent=fr;$('sHoles').textContent=holes.length;$('sLarge').textContent=big;
  $('sFrag').textContent=(fr?Math.round((1-big/fr)*100):0)+'%';$('sFail').textContent=fails;
  const tb=$('procs');tb.innerHTML='';
  blocks.filter(b=>b.pid!==null).forEach(b=>{
    const tr=document.createElement('tr');
    tr.innerHTML='<td><span class="sw" style="background:'+color(b.pid)+'"></span>P'+b.pid+'</td><td>'+b.size+' KB</td><td>'+b.start+'</td><td></td>';
    const btn=document.createElement('button');btn.textContent='Free';btn.onclick=()=>free(b.pid);tr.lastChild.appendChild(btn);tb.appendChild(tr)});
  if(!tb.children.length)tb.innerHTML='<tr><td colspan="4" style="color:var(--mute)">No processes yet. Enter a size and select Allocate.</td></tr>';
}
$('alloc').onclick=()=>allocate(+$('size').value);
$('size').addEventListener('keydown',e=>{if(e.key==='Enter')allocate(+$('size').value)});
$('step').onclick=stepRandom;
$('compact').onclick=compact;
$('reset').onclick=()=>{stop();reset()};
$('total').onchange=()=>{stop();reset()};
$('algo').onchange=()=>log('Strategy changed to '+$('algo').selectedOptions[0].text.toLowerCase()+'.');
function stop(){if(timer){clearInterval(timer);timer=null}$('auto').classList.remove('on');$('auto').textContent='Auto run'}
$('auto').onclick=()=>{if(timer)return stop();timer=setInterval(stepRandom,700);$('auto').classList.add('on');$('auto').textContent='Stop'};
addEventListener('resize',()=>render());
reset();
