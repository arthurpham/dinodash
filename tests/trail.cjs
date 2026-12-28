const assert=require('node:assert/strict')
global.window={}
require('../math.js')
global.MathQuest=window.MathQuest
require('../trail.js')
const {puzzle,next,answer,setup}=window.Trail
for(let i=0;i<5;i++)for(let g=0;g<=5;g++)for(let j=0;j<400;j++){
 const q=puzzle(i,g,j%2)
 assert.equal(q.choices.length,4)
 assert.equal(new Set(q.choices).size,4)
 assert(q.choices.includes(q.answer),JSON.stringify(q))
 assert(q.example.toLowerCase().includes(q.answer.toLowerCase()),q.example+' vs '+q.answer)
 assert(!/undefined|NaN|Infinity/.test(JSON.stringify(q)))
 const n=Number(q.answer),nums=q.prompt.match(/\d+(?:\.\d+)?/g)?.map(Number)||[]
 const [x,y,z,w]=nums
 const circles=q.art.match(/<circle /g)?.length||0
 if(i===0&&g===0)assert.equal(n,circles)
 if(i===0&&g===3)assert.equal(n,10*Math.round(x/10))
 if(i===0&&[1,2,4,5].includes(g)){
  const places=['ones','tens','hundreds','thousands','ten-thousands','tenths','hundredths','thousandths']
  const pos=places.findIndex(p=>q.prompt.includes(' '+p+' place'))
  assert.equal(n,Number(q.prompt.split('\n')[1].split('.')[pos>4?1:0].at(pos>4?pos-5:-1-pos)))
 }
 if(i===1){
  const op=q.prompt.split(' ')[1]
  assert(Math.abs(n-({'+':x+y,'−':x-y,'×':x*y,'÷':x/y})[op])<1e-7,q.prompt)
 }
 if(i===2&&g<=2)assert.equal(n,2*y-x)
 if(i===2&&g===3)assert.equal(q.answer,(q.art.match(/#10bda6/g)||[]).length+'/'+q.art.match(/<rect/g).length)
 if(i===2&&g===4)assert.equal(n*y,x*z)
 if(i===2&&g===5){
  const [a,b]=q.answer.split('/').map(Number)
  assert.equal(a*y*w,b*(j%2?x*w+y*z:x*z))
 }
 if(i===3&&g===2)assert.equal(n,q.art.match(/<rect/g).length)
 if(i===3&&g===3)assert.equal(n,j%2?2*(x+y):x*y)
 if(i===3&&g===5&&j%2===0)assert.equal(n,x*y*z)
 if(i===4&&g===0)assert.equal(n,Math.max(q.art.match(/#0ca88c/g).length,q.art.match(/#ffac31/g).length))
 if(i===4&&g===2)assert.equal(n,x*(q.prompt.includes('nickels')?5:10)+1)
 if(i===4&&g===3)assert.equal(n,(z-x)*60+w-y)
 if(i===4&&g===4)assert.equal(n,x*(q.prompt.includes('feet')?12:q.prompt.includes('meters')?100:60))
 if(i===4&&g===5)assert.equal(n,j%2?(x+y)*z:x*(y+z))
}
const kid={math:MathQuest.fresh()},t=setup(kid)
for(let j=0;j<75;j++){
 const q=next(kid)
 answer(kid,q,q.answer);answer(kid,q,q.answer)
}
assert(t.tracks.every(l=>l.level===5&&l.total===15))
t.focus=1
const a=next(kid)
answer(kid,a,'wrong')
const b=next(kid)
b.helped=true
answer(kid,b,b.answer)
assert.equal(t.tracks[1].level,4)
assert.equal(t.tracks[2].level,5)
const other={math:MathQuest.fresh()}
const missed=next(other)
answer(other,missed,'no')
for(let i=0;i<2;i++){const q=next(other);answer(other,q,q.answer)}
const replay=next(other)
assert.equal(replay.prompt,missed.prompt)
assert.equal(replay.replay,true)
console.log('Passed 12,000 mixed trail cases, grade transitions, hints, reviews and independent skill levels.')
