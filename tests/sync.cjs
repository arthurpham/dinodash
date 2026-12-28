const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try {
 const errors=[]
 const url=process.env.SYNC_TEST_URL
 if(!url) throw Error('Set SYNC_TEST_URL to a test deployment with a trailing slash')
 async function device(){
  const page=await b.newPage({viewport:{width:390,height:844}})
  page.setDefaultTimeout(8500)
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  await page.goto(url)
  return page
 }
 const a=await device(),c=await device()
 const solve=async page=>{
  await page.evaluate(()=>document.querySelectorAll('#answers button')[p.q.choices.indexOf(p.q.answer)].click())
  await page.waitForFunction(()=>!busy)
 }
 async function panel(page){await page.click('#settings');await page.click('#family')}
 async function settled(page){try{await page.waitForFunction(()=>!syncing&&!data.family.dirty.some(Boolean))}catch(e){console.log(await page.evaluate(()=>[statusText,syncing,data.family.dirty.map(Boolean),conflicts.map(Boolean)]));throw e}}
 await solve(a)
 await panel(a);await a.click('#createFamily')
 const code=await a.inputValue('#privateCode')
 await a.click('#close')
 await panel(c);await c.fill('#code',code);await c.click('#joinFamily');await c.waitForSelector('#privateCode')
 await c.click('#close')
 assert.equal(await c.evaluate(()=>p.stars),1)
 console.log('Existing save linked')
 await c.click('#profile');await c.click('#kid1')
 await Promise.all([solve(a),solve(c)])
 await Promise.all([settled(a),settled(c)])
 await Promise.all([a.evaluate(()=>refresh()),c.evaluate(()=>refresh())])
 for(const page of [a,c])assert.deepEqual(await page.evaluate(()=>data.kids.map(k=>k.stars)),[2,1])
 console.log('Both players synced independently')
 await c.click('#profile');await c.click('#kid0')
 await c.context().setOffline(true)
 await c.click('#hint');await c.click('#back')
 await solve(a);await settled(a)
 await c.context().setOffline(false)
 await c.waitForFunction(()=>!!conflicts[0])
 await panel(c);await c.click('#cloudSave')
 assert.equal(await c.evaluate(()=>p.stars),3)
 await c.reload()
 assert.equal(await c.evaluate(()=>p.stars),3)
 assert.deepEqual(errors,[])
 console.log('Offline concurrent save conflict resolved and persisted')
 } finally {await b.close()}
})()
