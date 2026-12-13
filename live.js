const feedURL=document.querySelector('link[type="application/rss+xml"]').href
const rssStatus=$('#rssStatus')
function parseRSS(raw){
 const xml=new DOMParser().parseFromString(raw,'application/xml')
 const channel=xml.querySelector('rss > channel')
 if(!channel||xml.querySelector('parsererror')||channel.querySelector('title')?.textContent!=='The Shupe Archives')throw Error('Invalid feed')
 const nodes=Array.from(channel.querySelectorAll('item'))
 const get=(node,key)=>node.getElementsByTagName(key)[0]?.textContent||''
 if(!nodes.length||nodes.length!==Number(get(channel,'shupe:count')))throw Error('Incomplete feed')
 const rows=nodes.map(item=>{
  const field=k=>get(item,'shupe:'+k)
  const r=[field('date'),get(item,'category'),get(item,'title'),field('summary'),field('note'),field('source'),field('quote'),field('author'),field('label'),get(item,'link')]
  if(!r.slice(0,6).every(Boolean)||!/[0-9]{4}$/.test(r[0])||!['Correspondence','Events','Articles','Legislation'].includes(r[1])||(r[9]&&!/^https:\/\//i.test(r[9])))throw Error('Invalid entry')
  return {order:Number(field('order')),row:r}
 }).sort((a,b)=>a.order-b.order)
 if(rows.some((v,i)=>v.order!==i))throw Error('Missing entry')
 return rows.map(v=>v.row)
}
let lastVersion=''
async function refreshFeed(){
 const stop=new AbortController()
 const timer=setTimeout(()=>stop.abort(),15000)
 try{
  const response=await fetch(feedURL,{signal:stop.signal,cache:'no-store',credentials:'same-origin'})
  if(!response.ok)throw Error('Unavailable')
  const raw=await response.text()
  if(raw!==lastVersion){
   const next=parseRSS(raw)
   const opened=Array.from(document.querySelectorAll('details[open] h2'),el=>el.textContent)
   records.splice(0,records.length,...next)
   lastVersion=raw
   render()
   for(const detail of document.querySelectorAll('details'))if(opened.includes(detail.querySelector('h2').textContent))detail.open=true
  }
  rssStatus.textContent='Feed checked '+new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})
 }catch{
  rssStatus.textContent=lastVersion?'Showing the last successful update':'Showing the saved timeline'
 }finally{clearTimeout(timer)}
}
refreshFeed()
setInterval(refreshFeed,900000)
