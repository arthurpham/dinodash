// Three untimed activities share the same hatch and reward rules as Dash and Pop.
function bonusMenu(){
 const games=[
  ['go','Dino Dash','Jump for coins','coin',startRun],
  ['pop','Bubble Pop','Tap the bubbles','star',startPop],
  ['order','Egg Trail','Smallest first','egg',()=>playPuzzle('Trail')],
  ['dig','Fossil Pairs','Find the pairs','map',()=>playPuzzle('Pairs')],
  ['pattern','Spike Studio','Finish the pattern','bulb',()=>playPuzzle('Spikes')]
 ]
 show('You earned an egg!','<p>Choose your bonus</p><div class="grid arcade"></div>'+btn('hatch','Just hatch',''),true)
 const row=$('.arcade')
 for(const [id,title,detail,symbol,play] of games){
  row.insertAdjacentHTML('beforeend',btn(id,'<i>'+icon(symbol)+'</i>'+title+'<small>'+detail+'</small>',''))
  $('#'+id).onclick=play
 }
 $('#hatch').onclick=()=>finish(0,'')
}
function playPuzzle(mode){
 const {mix,int}=Trail
 const grade=Trail.setup(p).tracks[mode==='Spikes'?2:0].level
 const pairs=mode==='Pairs',order=mode==='Trail'
 const title=order?'Egg Trail':pairs?'Fossil Pairs':'Spike Studio'
 const instruction=order?'Tap the eggs from smallest to largest.':pairs?'Flip two tiles. Match equal values!':'Tap the next spike in the pattern.'
 show(title,'<p>'+instruction+'</p><div id="puzzle"></div><p id="cheer" role="status"></p>'+btn('done','Finish',''),true)
 let score=0,blocked=false
 const area=$('#puzzle'),cheer=$('#cheer')
 const live=()=>area.isConnected
 const done=()=>{if(live())finish(score,mode)}
 $('#done').onclick=done
 function say(text=''){cheer.textContent=text+'  '+score+' / 10'}
 function win(el,amount){
  score+=amount;say('Nice!');tone(660,884);burst(el)
  if(score===10){blocked=true;setTimeout(done,650)}
 }
 function tile(label,click){
  const b=document.createElement('button');b.innerHTML=label
  b.onclick=()=>{if(!blocked&&live())click(b)}
  area.append(b);return b
 }
 function label(n){return grade===5?(n/10).toFixed(1):String(n)}
 function eggs(){
  area.className='eggLine';area.replaceChildren()
  const base=int(0,[4,12,52,90,200,75][grade]),step=[1,1,2,5,11,3][grade]
  let next=0
  for(const n of mix([0,1,2,3,4])){
   const b=tile(icon('egg')+'<span>'+label(base+1+n*step)+'</span>',el=>{
    if(n!==next){say('Find a smaller egg.');tone(240);return}
    el.disabled=true;next++;win(el,1)
    if(next===5&&score<10){blocked=true;setTimeout(()=>{if(live()){blocked=false;eggs()}},500)}
   })
   b.ariaLabel=label(base+1+n*step)
  }
 }
 function fossils(){
  area.className='fossils'
  let first
  const base=int(2,6)
  const faces=Array.from({length:5},(_,j)=>{
   const a=base+j,n=grade>=3?a*3:a
   return [String(n),grade===0?String(n):grade>=3?a+' × 3':(n-1)+' + 1']
  })
  const cards=mix(faces.flatMap((pair,id)=>pair.map(text=>({id,text}))))
  function hide(b){b.innerHTML=icon('map');b.ariaLabel='Hidden fossil';b.classList.remove('up')}
  cards.forEach(({id,text})=>{
   const b=tile('',el=>{
    if(first?.el===el)return
    el.textContent=text;el.ariaLabel=text;el.classList.add('up')
    if(!first){first={el,id};tone(392);return}
    const prev=first;first=null
    if(prev.id===id){prev.el.disabled=el.disabled=true;win(el,2)}
    else{
     blocked=true;say('Remember their spots.')
     setTimeout(()=>{if(live()){hide(prev.el);hide(el);blocked=false}},1050)
    }
   });hide(b)
  })
 }
 function spikes(){
  area.className='spikes';area.replaceChildren()
  const symbols=['●','▲','★','■'],colors=['#007db2','#c54408','#8551ce','#048054']
  const count=grade<1?2:grade<3?3:4
  const palette=mix(Array.from({length:count},(_,i)=>i))
  const rule=(grade<1?[0,1]:grade<3?[[0,1,2],[0,0,1],[0,1,1]][int(0,2)]:[[0,1,2,1],[0,1,0,2],[0,1,2,3],[0,0,1,2]][int(0,3)]).map(i=>palette[i])
  const size=rule.length*2+int(0,1),target=rule[size%rule.length]
  const glyph=i=>'<span style="color:'+colors[i]+'">'+symbols[i]+'</span>'
  const line=document.createElement('div');line.className='train'
  line.innerHTML=Array.from({length:size},(_,i)=>glyph(rule[i%rule.length])).join('')+'<b>?</b>'
  area.append(line)
  for(let i=0;i<count;i++)tile(glyph(i),el=>{
   if(i!==target){say('Look for the repeat.');el.disabled=true;tone(247);return}
   line.lastChild.innerHTML=glyph(i);win(el,2);blocked=true
   if(score<10)setTimeout(()=>{if(live()){blocked=false;spikes()}},650)
  })
 }
 say()
 if(order)eggs()
 else if(pairs)fossils()
 else spikes()
}
