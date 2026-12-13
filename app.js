const $=s=>document.querySelector(s),input=$('input'),dialog=$('dialog'),types=['All entries','Correspondence','Quotes','Events','Articles','Legislation'],icons=['M3 5h18M3 12h18M3 19h18','M2 5h20v14H2zM2 6l10 8 10-8','M4 13h6V6H3v8q0 5 6 5M15 13h6V6h-7v8q0 5 6 5','M3 5h18v16H3zM7 2v6m10-6v6M3 10h18','M5 2h10l5 5v15H5zM9 11h7m-7 4h7M14 2v6h6','M2 9l10-6 10 6H2zm3 3v6m5-6v6m5-6v6m5-6v6M2 21h20']
let active=0,reverse=false
function filter(i){active=i;render()}
function go(){filter(0);input.value='';render();$('#timeline').scrollIntoView()}
function toggleSearch(){$('#box').hidden=!$('#box').hidden;input.value='';render();if(!$('#box').hidden)input.focus()}
input.oninput=render
$('#tabs').innerHTML=types.map((t,i)=>`<button onclick="filter(${i})"><svg width=18 height=18 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=1.8 stroke-linejoin=round><path d="${icons[i]}"/></svg>${t}</button>`).join('')
function safe(s){return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function link(r){return r[9]?`<a target="_blank" rel="noopener" href="${safe(r[9])}">${safe(r[8])}</a>`:''}
function render(){
[...$('#tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
let items=records.filter(r=>(!active||(active===2?r[6]:r[1]===types[active]))&&r.join(' ').toLowerCase().replace(/\s/g,'').includes(input.value.toLowerCase().replace(/\s/g,'')))
if(reverse)items.reverse()
$('#sort').textContent=reverse?'Newest first':'Oldest first'
$('#count').textContent=items.length+' '+(items.length===1?'entry':'entries')
let year=''
$('#list').innerHTML=items.map(r=>{
let [d,t,h,p,n,s,q,a]=r.map(safe),y=d.slice(-4),newYear=y!==year;year=y
return `<div class=row><aside>${newYear?y:''}</aside><details><summary><div class=date>${d===y?'':d.slice(0,-5).replace(/,$/,'')+' <b>·</b> '}<span>${t}</span></div><h2>${h}</h2><p>${p}</p>${q?`<blockquote>“${q}”<cite>— ${a}</cite></blockquote>`:''}</summary><div class=note><p>${n}</p><small>${/^I/.test(s)?'Shupe correspondence · Vol. ':''}${s}</small>${link(r)}</div></details></div>`
}).join('')||'<p>No matching entries. <button onclick="go()">Clear filters</button></p>'
}
function show(html){$('article').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
function sources(){show('<h2>Sources</h2><p>Ali Hart’s <i>The Shupe–Heritage Foundation Email Archive</i> (December 13, 2026) provides the archive references. Volumes I and II refer to the two email collections, totaling 5,294 pages. Expand an entry for page numbers or attachment identifiers. The original email files are not hosted here.</p><h3>Public records and reporting</h3>'+records.filter(r=>r[9]).map(r=>link(r)).join(''))}
function about(){show('<h2>About the collection</h2><p>Ali Hart curated this timeline for The Autonomous Archive to document how personal testimony, editorial work and legal drafting came together in anti-trans campaigns.</p><p>The timeline begins with Shupe’s early correspondence and ends with disclosures and reporting in March 2023. Dates reflect the precision available in the research. The collection includes discussion of suicide and anti-trans rhetoric.</p><p>Quotations follow Hart’s transcriptions. The archive does not independently authenticate every email. A copied recipient alone tells us little about participation, and a shared phrase alone cannot establish who drafted a bill.</p><a href="https://are.na/autonomousarchive-ytveqyyhfmm/research-anti-trans-movement-shupe-emails">The Autonomous Archive on Are.na</a>')}
render()
