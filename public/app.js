const $=s=>document.querySelector(s), fmt=n=>n.toLocaleString('en-AU')
const metrics=['Impressions','Clicks','True views','Completed views','Completed listens']
const channels=['CTV','Video','Display','Audio']
let metric=0
async function start(){
 const data=window.sample||await fetch(database?database.replace(/\/$/,'')+'/report.json':'report.json').then(r=>r.json())
 if(!Array.isArray(data)||!data.length)throw Error('Missing report')
 $('#source').textContent=database?'Firebase · AU':'Local sample · AU'
 const filters=['Advertiser','Campaign','Channel','State','From','To'].map((name,i)=>{
 const label=document.createElement('label')
 label.textContent=name
 $('nav').append(label)
 const el=document.createElement(i<4?'select':'input')
 label.append(el)
 if(i<4){
 el.add(new Option('All',''))
 for(const v of [...new Set(data.map(r=>r[i+1]))].sort())el.add(new Option(v,v))
 }else{
 el.type='date';el.min='2026-01-01';el.max='2026-02-28';el.defaultValue=i===4?el.min:el.max
 }
 el.onchange=draw
 return el
 })
 $('#clear').onclick=()=>{filters.forEach((e,i)=>e.value=i<4?'':e.defaultValue);metric=0;draw()}
 function draw(){
 const f=filters.map(e=>e.value), days={},states=new Map(), sums=channels.map(()=>metrics.map(()=>0))
 for(const row of data){
 const [d,,,ch,st]=row
 if(f.slice(0,4).some((v,i)=>v&&row[i+1]!==v)||d<f[4]||(f[5]&&d>f[5]))continue
 const v=row[5+metric]
 days[d]=(days[d]||0)+v
 states.set(st,(states.get(st)||0)+v)
 sums[channels.indexOf(ch)].forEach((_,i)=>sums[channels.indexOf(ch)][i]+=row[i+5])
 }
 const total=metrics.map((_,i)=>sums.reduce((t,r)=>t+r[i],0))
 $('#cards').innerHTML=metrics.map((m,i)=>`<button class="${metric===i?'active':''}">${m}<strong>${fmt(total[i])}</strong></button>`).join('')
 Array.from($('#cards').children).forEach((e,i)=>e.onclick=()=>{metric=i;draw()})
 $('#title').textContent=metrics[metric]+' by day'
 const dates=Object.keys(days).sort(),max=Math.max(1,...Object.values(days)),w=600/dates.length
 $('#plot').innerHTML=!dates.length?'No matching rows. Check filters and dates.':`<svg viewBox="0 0 700 260">${[0,.5,1].map(t=>`<text x="0" y="${219-t*200}" font-size="13">${fmt(Math.round(t*max))}</text><path d="M90 ${215-t*200}h600" stroke="#dae3e5"/>`).join('')}${dates.map((d,i)=>{
 const h=200*days[d]/max,x=90+i*w
 return `<rect rx="2" x="${x}" y="${215-h}" width="${Math.min(42,w*.8)}" height="${h}" fill="#128779"><title>${d} · ${fmt(days[d])}</title></rect>`+(i%Math.ceil(dates.length/7)===0?`<text x="${x}" y="243" font-size="13">${d.slice(8)} ${d[6]==1?'Jan':'Feb'}</text>`:'')
 }).join('')}</svg>`
 $('#states').replaceChildren()
 for(const [s,v] of [...states].sort((a,b)=>b[1]-a[1])){
 const el=document.createElement('aside')
 el.textContent=s
 el.insertAdjacentHTML('beforeend',`<span>${fmt(v)}</span><b style="width:${100*v/Math.max(1,...states.values())}%"></b>`)
 $('#states').append(el)
 }
 $('table').innerHTML='<tr>'+['Channel',...metrics,'CTR'].map(m=>'<th>'+m+'</th>').join('')+'</tr>'+[...sums,total].map((r,i)=>`<tr><td>${channels[i]||'Total'}</td>${r.map(n=>'<td>'+fmt(n)+'</td>').join('')}<td>${r[0]?(100*r[1]/r[0]).toFixed(2)+'%':'—'}</td></tr>`).join('')
 }
 draw()
}
start().catch(e=>{$('#source').textContent='Load failed';$('#plot').textContent='Check your database URL, /report data and read rules. '+e.message})
