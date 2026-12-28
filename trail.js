// Each strand advances independently. Grades are starting points, not gates.
window.Trail=(()=>{
 const topics=['Number sense','Operations','Patterns & fractions','Geometry','Everyday math']
 const skills=[
  ['Count objects','Tens and ones','Hundreds','Round to tens','Digit values','Decimal places'],
  ['Within 5','Within 20','Within 100','Times and divide','Larger factors','Decimals & division'],
  ['Next number','Missing numbers','Skip counting','Fraction bars','Equivalent fractions','Fraction operations'],
  ['Shapes','Shape sides','Equal parts','Area and perimeter','Angles','Volume and coordinates'],
  ['Compare groups','Tell time','Count coins','Elapsed time','Unit conversion','Expressions and stories']
 ]
 const grade=n=>n?'Grade '+n:'Kindergarten'
 const int=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
 const pick=a=>a[int(0,a.length-1)]
 function mix(a){
  for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 function setup(kid){
  const m=kid.math
  const start=!m.turn?0:m.unlocked===4?3:m.unlocked===3?2:1
  return kid.trail??={turn:0,focus:-1,bag:[],review:[],tracks:topics.map(()=>({level:start,right:0,total:0,recent:[]}))}
 }
 function options(n,step=1,format=String,min=0,max=Infinity){
  const set=new Set([format(n)])
  for(const d of mix([1,-1,2,-2,3,-3,4,-4,5,-5])){
   const v=n+d*step
   if(v>=min&&v<=max)set.add(format(v))
   if(set.size===4)break
  }
  return mix([...set])
 }
 const svg=(body,w=180,h=48)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>'
 function dots(n,offset=0,color='#0ca88c'){
  return Array.from({length:n},(_,i)=>'<circle cx="'+(offset+10+18*(i%5))+'" cy="'+(12+23*Math.floor(i/5))+'" r="8" fill="'+color+'" stroke="#163953" stroke-width="1.5"/>').join('')
 }
 function bars(n,d){
  return svg(Array.from({length:d},(_,i)=>'<rect x="'+(2+i*176/d)+'" y="5" width="'+(176/d-2)+'" height="36" rx="3" fill="'+(i<n?'#10bda6':'#fff')+'" stroke="#15314b" stroke-width="2"/>').join(''))
 }
 function shape(n){
  const points=Array.from({length:n},(_,i)=>{const a=(i+(n%2?0:.5))*2*Math.PI/n;return (26+23*Math.sin(a))+','+(26-23*Math.cos(a))})
  return svg('<polygon points="'+points.join(' ')+'" fill="#56d8ce" stroke="#183e59" stroke-width="2.5"/>',52,52)
 }
 function clock(h,m){
  const hand=(v,r)=>'<path d="M50 50L'+(50+Math.sin(v*2*Math.PI)*r)+' '+(50-Math.cos(v*2*Math.PI)*r)+'" stroke="'+(r===26?'#163953':'#df5912')+'" stroke-width="5" stroke-linecap="round"/>'
  return svg('<circle cx="50" cy="50" r="47" fill="white" stroke="#163953" stroke-width="4"/>'+Array.from({length:12},(_,i)=>'<text text-anchor="middle" x="'+(50+Math.sin(i*Math.PI/6)*37)+'" y="'+(55-Math.cos(i*Math.PI/6)*37)+'" font-size="14">'+(i||12)+'</text>').join('')+hand((h+m/60)/12,26)+hand(m/60,32),100,100)
 }
 function puzzle(i,g,variant=int(0,1)){
  function q(prompt,answer,hint,example,art='',choices=options(answer),speech=prompt){
   return {strand:i,grade:g,skill:skills[i][g],prompt,answer:String(answer),hint,example,art,visual:art,choices:choices.map(String),speech}
  }
  if(i===0){
   if(!g){
    const n=int(1,10)
    return q('How many dots?',n,'Point to each dot once. Count left to right.',Array.from({length:n},(_,j)=>j+1).join(', ')+'. '+n+' dots.',svg(dots(n),94))
   }
   if(g===3){
    const n=int(11,98)*10+int(1,9),v=Math.round(n/10)*10
    return q('Round '+n+' to tens',v,'Look at the ones. Round up at 5 or more.',n%10+' ones means round '+(n%10>=5?'up':'down')+' to '+v+'.','',options(v,10))
   }
   const places=['ones','tens','hundreds','thousands','ten-thousands']
   const pos=[0,int(0,1),int(1,2),0,int(2,4),int(1,3)][g]
   const n=g===5?int(1001,9999):int(10**(g===4?4:g),10**(g===4?5:g+1)-1)
   const place=g===5?['','tenths','hundredths','thousandths'][pos]:places[pos]
   const digit=Math.floor(n/10**(g===5?3-pos:pos))%10
   const label=g===5?(n/1000).toFixed(3):String(n)
   return q('Which digit is in the '+place+' place?\n'+label,digit,g===5?'Count '+pos+' places right of the decimal point.':'Count '+(pos+1)+' places from the right.',label+' has '+digit+' in the '+place+' place.','',options(digit,1,String,0,9))
  }
  if(i===1){
   if(g<=2){
    const sum=int([2,7,21][g],[5,20,100][g]),a=int(1,sum-1),b=sum-a
    const prompt=variant?sum+' − '+a:a+' + '+b,v=variant?b:sum
    return q(prompt,v,variant?'Count back or use the matching addition fact.':'Add ones first, then tens.',a+' + '+b+' = '+sum+', so '+sum+' − '+a+' = '+b+'.',g===0?svg(variant?dots(sum):dots(a)+dots(b,92,'#ffac31')):'')
   }
   if(g===5){
    if(int(0,4)===0){
     const divisor=int(11,39),v=int(11,80)
     return q(divisor*v+' ÷ '+divisor,v,'Estimate with tens. Check by multiplying your answer by the divisor.',divisor+' × '+v+' = '+divisor*v+', so the quotient is '+v+'.')
    }
    const a=int(11,98),b=int(2,9),op=int(0,3),v=[a*b,a,a+b,a-b][op],left=op===1?a*b:a
    const f=x=>(x/10).toFixed(1),right=op<2?b:f(b),sign=['×','÷','+','−'][op]
    return q(f(left)+' '+sign+' '+right,f(v),'Calculate with tenths as whole numbers, then divide the result by 10.',left+' '+sign+' '+b+' = '+v+' tenths, or '+f(v)+'.','',options(v,1,f))
   }
   const a=int(2,g===3?10:9),b=g===3?int(2,10):int(12,95),v=variant?b:a*b
   return q(variant?a*b+' ÷ '+a:b+' × '+a,v,variant?'Think of the matching multiplication fact.':'Break a factor into smaller groups.',b+' × '+a+' = '+a*b+', so '+a*b+' ÷ '+a+' = '+b+'.')
  }
  if(i===2){
   if(g<3){
    const d=g===2?pick([2,5,10]):1,n=int(1,g===0?15:60),v=n+2*d
    return q(n+', '+(n+d)+', ?'+(g?', '+(n+3*d):''),v,'How big is each jump?','Jump by '+d+'. '+(n+d)+' + '+d+' = '+v+'.')
   }
   if(g===3){
    const d=pick([4,6,8]),a=int(1,d-1),f=x=>x+'/'+d
    return q('What fraction is green?',f(a),'Count all equal parts below. Count green parts on top.',a+' green parts out of '+d+' make '+f(a)+'.',bars(a,d),options(a,1,f,0,d))
   }
   if(g===4){
    const d=int(2,6),a=int(1,d-1),k=int(2,5)
    return q(a+'/'+d+' = ?/'+(d*k),a*k,'Multiply top and bottom by the same number.',d+' × '+k+' = '+d*k+', so the top is '+a+' × '+k+' = '+a*k+'.',bars(a,d))
   }
   const d=int(2,5),a=int(1,d-1),b=int(1,d*2-1)
   const denom=variant?2*d:2*d*d,v=variant?a*2+b:a*b,f=x=>x+'/'+denom
   return q(a+'/'+d+(variant?' + ':' × ')+b+'/'+(d*2),f(v),variant?'Double the first numerator and denominator to make equal parts.':'Multiply the numerators. Then multiply the denominators.',variant?2*a+'/'+denom+' + '+b+'/'+denom+' = '+f(v):a+' × '+b+' over '+d+' × '+(d*2)+' gives '+f(v)+'.','',options(v,1,f))
  }
  if(i===3){
   if(g<=1){
    const n=pick([3,4,5,6]),names=['Triangle','Square','Pentagon','Hexagon'],name=names[n-3]
    return q(g?'How many sides?':'Name this shape',g?n:name,'Trace each straight edge once.','A '+name.toLowerCase()+' has '+n+' sides.',shape(n),g?options(n):mix(names))
   }
   if(g===2){
    const d=pick([2,3,4])
    return q('How many equal parts?',d,'Count all the sections, including the white ones.','Each section is one of '+d+' equal parts.',bars(1,d))
   }
   if(g===4){
    const deg=pick([30,45,60,90,120,135,150,180]),a=deg*Math.PI/180
    const kind=deg<90?'Acute':deg===90?'Right':deg<180?'Obtuse':'Straight'
    const art=svg('<path d="M95 48H50L'+(50+45*Math.cos(a))+' '+(48-45*Math.sin(a))+'" fill="none" stroke="#047b94" stroke-width="5"/>',100,54)
    return q('Which angle is '+deg+'°?',kind,'Compare it to a square corner, which measures 90 degrees.',deg+' degrees is '+(deg===90?'exactly 90':deg<90?'less than 90':deg===180?'a straight line':'between 90 and 180')+'. Choose '+kind+'.',art,mix(['Right','Straight','Acute','Obtuse']))
   }
   if(g===5&&variant){
    const x=int(1,5),y=int(1,5),point=(a,b)=>'('+a+', '+b+')'
    const grid=Array.from({length:6},(_,j)=>'<path d="M12 '+(6+j*12)+'h60 M'+(12+j*12)+' 6v60" stroke="#8eafbc"/><text x="'+(9+j*12)+'" y="77">'+j+'</text><text x="1" y="'+(69-j*12)+'">'+j+'</text>').join('')
    return q('Find the point',point(x,y),'Read across first, then up.','Go right '+x+', then up '+y+'. That is '+point(x,y)+'.',svg('<g font-size="10">'+grid+'</g><circle cx="'+(12+x*12)+'" cy="'+(66-y*12)+'" r="4" fill="#ea5017"/>',80,80),mix([point(x,y),point(x-1,y),point(x,y-1),point(x-1,y-1)]))
   }
   const a=int(2,9),b=int(2,9),h=int(2,6),vol=g===5
   const formula=vol?a+' × '+b+' × '+h:variant?'2 × ('+a+' + '+b+')':a+' × '+b
   const v=vol?a*b*h:variant?2*(a+b):a*b
   return q(vol?'Box volume in cubes?\n'+formula:'Rectangle '+(variant?'perimeter':'area')+'?\n'+a+' by '+b,v,vol?'Multiply length, width and height.':variant?'Add all four sides.':'Multiply length by width.',formula+' = '+v+'.')
  }
  if(g===0){
   const a=int(1,8),b=(a+int(1,7)-1)%8+1,v=Math.max(a,b)
   return q('Count the bigger group',v,'Count each group separately.','There are '+a+' green and '+b+' orange. '+v+' is the larger count.',svg(dots(a)+dots(b,92,'#ffac31')),mix([a,b,...options(v).map(Number).filter(x=>x!==a&&x!==b).slice(0,2)]))
  }
  if(g===1){
   const h=int(1,12),m=variant?30:0,f=v=>v+':'+(m?'30':'00')
   return q('What time is it?',f(h),'The short hand tells the hour. The long hand tells minutes.', 'The hour is '+h+' and '+m+' minutes have passed. It is '+f(h)+'.',clock(h,m),mix([f(h),f(h%12+1),h+':'+(m?'00':'30'),f((h+10)%12+1)]))
  }
  if(g===2){
   const n=int(2,7),c=pick([5,10]),v=n*c+1
   return q(n+(c===5?' nickels':' dimes')+' and 1 penny.\nHow many cents?',v,'Each coin is worth '+c+' cents. Add one more cent.',n+' × '+c+' + 1 = '+v+' cents.','',options(v,5))
  }
  if(g===3){
   const h=int(1,9),m=int(1,5)*5,d=int(3,15)*5
   const clock=t=>(h+Math.floor(t/60))+':'+String(t%60).padStart(2,'0')
   return q(clock(m)+' to '+clock(m+d)+'\nHow many minutes?',d,'Count by fives. One hour has 60 minutes.',clock(m)+' plus '+d+' minutes is '+clock(m+d)+'.','',options(d,5))
  }
  if(g===4){
   const n=int(2,12),[a,b,k]=pick([['hours','minutes',60],['meters','cm',100],['feet','inches',12]])
   return q(n+' '+a+' = ? '+b,n*k,'One '+a.replace(/s$/,'').replace('feet','foot')+' equals '+k+' '+b+'.',n+' × '+k+' = '+n*k+' '+b+'.','',options(n*k,k))
  }
  const a=int(2,9),b=int(2,9),c=int(2,9),v=(a+b)*c
  return q(variant?'('+a+' + '+b+') × '+c:c+' nests each have '+a+' red and '+b+' blue eggs. How many eggs?',v,'Combine the two groups before multiplying.',a+' + '+b+' = '+(a+b)+'. Then '+(a+b)+' × '+c+' = '+v+'.')
 }
 function next(kid){
  const t=setup(kid)
  if(t.focus===-2)return MathQuest.question(kid.math)
  const due=t.review.findIndex(r=>r.due<=t.turn&&(t.focus<0||r.q.strand===t.focus)&&r.q.grade<=t.tracks[r.q.strand].level)
  if(due>=0)return {...t.review.splice(due,1)[0].q,turn:t.turn,replay:true}
  if(!t.bag.length)t.bag=mix([0,1,2,3,4])
  const i=t.focus<0?t.bag.pop():t.focus
  let item
  for(let j=0;j<8;j++){
   item=puzzle(i,t.tracks[i].level)
   if(item.prompt+item.art!==t.last)break
  }
  t.last=item.prompt+item.art
  return {...item,turn:t.turn}
 }
 function answer(kid,q,value){
  if(q.strand===undefined)return MathQuest.answer(kid.math,q,value)
  const t=setup(kid),correct=value===q.answer
  if(t.turn!==q.turn)return {correct}
  t.turn++
  const l=t.tracks[q.strand],ok=correct&&!q.helped
  l.total++
  if(ok)l.right++
  else{
   const copy={...q};delete copy.helped;delete copy.misses
   copy.choices=mix([...copy.choices])
   t.review.push({due:t.turn+2,q:copy})
   t.review=t.review.slice(-10)
  }
  if(q.grade===l.level){
   l.recent=[...l.recent.slice(-4),ok]
   const up=l.recent.slice(-3).filter(Boolean).length===3||l.recent.filter(Boolean).length>=4
   const down=l.recent.slice(-3).filter(x=>!x).length>=2
   if(up||down){l.level=Math.max(0,Math.min(5,l.level+(up?1:-1)));l.recent=[]}
  }
  return {correct}
 }
 return {topics,skills,grade,setup,puzzle,next,answer,mix,int}
})()
