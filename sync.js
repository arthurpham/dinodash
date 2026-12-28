// Private family codes stay in the browser. The API only sees a derived
// mailbox ID, opaque revision IDs and encrypted player records.
const onlineGame=location.protocol==='https:' && !!crypto.subtle
const enc=new TextEncoder()
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
const randomId=()=>hex(crypto.getRandomValues(new Uint8Array(16)))
const snapshot=k=>JSON.stringify(k,(name,value)=>name==='visual'?undefined:value)
let previous=data.kids.map(snapshot)
let lastInput=Date.now()
let syncing=false, timer, statusText='', credentials
let conflicts=[null,null]
async function credentialsFor(code){
 if(credentials?.code===code)return credentials
 const id=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('Dino Dash mailbox '+code))))
 const secret=await crypto.subtle.importKey('raw',enc.encode(code),'AES-GCM',false,['encrypt','decrypt'])
 return credentials={code,id,secret}
}
async function pack(code,i,kid,version){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const {secret}=await credentialsFor(code)
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(i+version)},secret,enc.encode(snapshot(kid)))
 return {version,payload:btoa(String.fromCharCode(...iv,...new Uint8Array(body)))}
}
async function unpack(code,i,{version,payload}){
 const {secret}=await credentialsFor(code)
 const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0))
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:enc.encode(i+version)},secret,bytes.slice(12))
 const kid=JSON.parse(new TextDecoder().decode(plain))
 // Never take SVG or HTML from a remote save.
 const {name,...rest}=kid
 if(typeof name!=='string'||name.length>10||/[<>]/.test(JSON.stringify(rest))||
    kid.age!==[6,8][i]||!Number.isSafeInteger(kid.math?.turn)||!Number.isSafeInteger(kid.round))throw Error('Invalid save')
 if(kid.q){
  if(![0,1,2,3].includes(kid.q.i)||!kid.q.triple.every(n=>Number.isInteger(n)&&n>=0&&n<=999))throw Error('Invalid question')
  kid.q.visual=MathQuest.visual(kid.q.i,...kid.q.triple)
 }
 return kid
}
async function exchange(code,op){
 const {id}=await credentialsFor(code)
 const res=await fetch('/api/sync',{method:'POST',cache:'no-store',keepalive:true,signal:AbortSignal.timeout(12000),
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+id},body:JSON.stringify(op)})
 if(!res.ok)throw Error('Unavailable')
 return res.json()
}
function setStatus(message){
 statusText=message
 if($('#syncStatus'))$('#syncStatus').textContent=message
 $('#settings').classList.toggle('attention',conflicts.some(Boolean))
}
function schedule(ms=300){
 if(!onlineGame||!data.family)return
 clearTimeout(timer)
 timer=setTimeout(refresh,ms)
}
function syncChanged(){
 data.kids.forEach((kid,i)=>{
  const current=snapshot(kid)
  if(current===previous[i])return
  previous[i]=current
  if(!data.family)return
  data.family.dirty[i]=randomId()
  setStatus('Saving…')
  schedule()
 })
}
function applyKid(i,kid,version){
 data.kids[i]=kid
 previous[i]=snapshot(kid)
 data.family.base[i]=version
 data.family.dirty[i]=null
 conflicts[i]=null
 if(i===data.current)p=kid
}
async function refresh(){
 const f=data.family
 if(!f||!onlineGame)return
 if(syncing){schedule(700);return}
 syncing=true
 let retry=false, redraw=false, offline=false
 try{
  let rows
  for(let i=0;i<2;i++){
   if(!f.dirty[i]||conflicts[i])continue
   const version=f.dirty[i]
   const slot=await pack(f.code,i,data.kids[i],version)
   rows=await exchange(f.code,{action:'save',kid:i,slot,base:f.base[i]})
   if(rows[i]?.version===version){
    f.base[i]=version
    if(f.dirty[i]===version)f.dirty[i]=null
    else retry=true
    persist()
   }
  }
  rows??=await exchange(f.code,{action:'read'})
  if(rows.length!==2)throw Error('Missing family')
  for(let i=0;i<2;i++){
   if(rows[i].version===f.base[i])continue
   const kid=await unpack(f.code,i,rows[i])
   if(f.dirty[i]){
    if(previous[i]===snapshot(kid))applyKid(i,kid,rows[i].version)
    else conflicts[i]={kid,version:rows[i].version}
   }else if(busy||!$('#run').hidden||modal.open){
    retry=true
   }else{
    applyKid(i,kid,rows[i].version)
    redraw ||= data.current===i
   }
  }
  persist()
  if(redraw)draw()
  setStatus(conflicts.some(Boolean)?'Two saves · Choose one':retry?'Update waiting':f.dirty.some(Boolean)?'Saving…':'Synced')
 }catch{offline=true;setStatus('Offline · Will retry');retry=true}
 finally{
  syncing=false
  const pending=f.dirty.some((id,i)=>id&&!conflicts[i])
  if(pending&&!offline)schedule(200)
  else if(!document.hidden && (pending||Date.now()-lastInput<300000))schedule(retry?4000:25000)
 }
}
function syncButton(){
 if(!onlineGame)return ''
 return btn('family','Family sync'+(data.family?' · '+(statusText||'Linked'):''),'primary')
}
function pair(code,rows,kids){
 data.family={code,base:rows.map(r=>r.version),dirty:[null,null]}
 kids.forEach((kid,i)=>applyKid(i,kid,rows[i].version))
 persist()
 setStatus('Synced')
 closePanel();draw()
 if(!modal.open)familyPanel()
 schedule(25000)
}
function describe(k){return k.math.turn+' tries · '+k.coins+' coins · '+(k.round-1)+' eggs'}
function familyPanel(){
 const f=data.family
 if(!f){
  show('Family sync','<p>On the first device, save both players with a private code.</p>'+btn('createFamily','Create family code')+
   '<p>Already have a code?</p><input autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Family code" placeholder="Paste family code" id="code">'+btn('joinFamily','Link this device','')+
   '<p id="syncStatus" role="status"></p><small>Keep the code private. Anyone with it can read and change both saves.</small>')
  async function setup(create){
   if(!storage){setStatus('Allow browser storage first.');return}
   const code=create?randomId():$('#code').value.toLowerCase().replace(/[\s-]/g,'')
   if(!/^[0-9a-f]{32}$/.test(code)){setStatus('Enter all 32 letters and numbers.');return}
   $('#createFamily').disabled=$('#joinFamily').disabled=true
   setStatus('Connecting…')
   const panel=$('#code')
   try{
    if(create){
     for(const k of data.kids)k.q??=MathQuest.question(k.math)
     save()
    }
    const slots=create?await Promise.all(data.kids.map((k,i)=>pack(code,i,k,randomId()))):null
    const rows=await exchange(code,create?{action:'create',slots}:{action:'read'})
    if(rows.length!==2){setStatus('Code not found. Check it and try again.');return}
    const kids=await Promise.all(rows.map((row,i)=>unpack(code,i,row)))
    if(panel!==$('#code')||!modal.open)return
    if(!create&&data.kids.some((k,i)=>k.math.turn||k.name!=='Player '+(i+1))){
     show('Choose each save','<p>Keep the device or family progress for each player. Your choices will sync everywhere.</p>'+
      kids.map((k,i)=>'<p>Player '+(i+1)+'</p><select id="pick'+i+'" aria-label="Player '+(i+1)+'"><option value="cloud">Family · '+describe(k)+'</option><option value="local">Device · '+describe(data.kids[i])+'</option></select>').join('')+btn('confirmPair','Use selected saves'))
     $('#confirmPair').onclick=()=>{
      const local=data.kids.slice(),useLocal=kids.map((_,i)=>$('#pick'+i).value==='local')
      const chosen=kids.map((k,i)=>useLocal[i]?local[i]:k)
      pair(code,rows,chosen)
      useLocal.forEach((yes,i)=>{if(yes)data.family.dirty[i]=randomId()})
      save();schedule(0)
     }
    }else pair(code,rows,kids)
   }catch{setStatus('Could not connect. Check your connection and try again.')}
   finally{if($('#createFamily'))$('#createFamily').disabled=$('#joinFamily').disabled=false}
  }
  $('#createFamily').onclick=()=>setup(true)
  $('#joinFamily').onclick=()=>setup(false)
  return
 }
 const i=conflicts.findIndex(Boolean)
 if(i>=0){
  const remote=conflicts[i]
  show('Two saves for Player '+(i+1),'<p>Both devices played the same player. Which save should all devices keep?</p>'+
   btn('localSave','This device · '+describe(data.kids[i]),'')+btn('cloudSave','Family · '+describe(remote.kid),''))
  function resolve(local){
   if(syncing){setTimeout(()=>{if(modal.open&&$('#localSave')&&conflicts[i]===remote)resolve(local)},250);return}
   applyKid(i,local?data.kids[i]:remote.kid,remote.version)
   if(local)f.dirty[i]=randomId()
   persist();closePanel();draw();schedule(0)
  }
  $('#localSave').onclick=()=>resolve(true)
  $('#cloudSave').onclick=()=>resolve(false)
  return
 }
 show('Family sync','<p id="syncStatus" role="status">'+(statusText||'Linked')+'</p><p>On another device, open Settings → Family sync and paste this code.</p>'+
 '<input id="privateCode" readonly aria-label="Private family code" type="password" value="'+f.code+'">'+btn('copyCode','Copy code')+btn('reveal','Show code','')+
 '<small>Keep it private. Anyone with the code can read and change both saves. Use one device per player at a time.</small>'+btn('refreshNow','Sync now',''))
 $('#copyCode').onclick=async()=>{
  try{await navigator.clipboard.writeText(f.code);if($('#copyCode'))$('#copyCode').textContent='Copied!'}
  catch{$('#privateCode').type='text';$('#privateCode').select();setStatus('Select Copy on your device.')}
 }
 $('#reveal').onclick=()=>{
  const box=$('#privateCode')
  box.type=box.type==='text'?'password':'text'
  $('#reveal').textContent=box.type==='text'?'Hide code':'Show code'
  if(box.type==='text')box.select()
 }
 $('#refreshNow').onclick=()=>{closePanel();schedule(0)}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTimeout(timer);if(data.family?.dirty.some(Boolean))refresh()}
 else schedule(0)
})
window.addEventListener('online',()=>schedule(0))
function resumeSync(){
 if(Date.now()-lastInput>=300000)schedule(0)
 lastInput=Date.now()
}
window.addEventListener('pointerdown',resumeSync)
window.addEventListener('keydown',resumeSync)
window.addEventListener('focus',()=>{lastInput=Date.now();schedule(0)})
modal.addEventListener('close',()=>{if(!modal.open)schedule(150)})
draw()
schedule(0)
