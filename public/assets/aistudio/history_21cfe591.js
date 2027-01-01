'use strict';
const $=id=>document.getElementById(id);
let workspaces=[], filtered=[],page=0;
const currency=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n/100);
function day(x){
  const s=String(x??'').trim();
  if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;
  const m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):'';
}
function localDay(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function rows(){
  const state=workspaces[Number($('gp').value)]?.state,reg=$('source').value==='register';
  const source=reg?state?.registerSource?.rows:state?.activity;
  const q=$('search').value.trim(),date=$('date').value;
  filtered=(source||[]).filter(r=>(!date||day(r.date)===date)&&(!q||String(r.asmt).includes(q)||String(r.receipt).includes(q)));
  let total=0,unknown=0;for(const r of filtered){const p=EVExtras.rupees(r.amount);if(p===null)unknown++;else total+=p;}
  $('count').textContent=filtered.length;$('amount').textContent=currency(total);$('unknown').textContent=unknown;
  $('note').textContent=reg?'Uploaded register snapshot only. Unknown dates are excluded when a date is selected. Duplicate rows may affect totals; verify against the official register.':'New assistant submissions confirmed by the portal success message. Earlier and manually entered payments are not included. Use a fresh official register for reconciliation. The two sources are never added together.';
  $('export').disabled=!filtered.length;page=0;render();
}
function render(){
  $('rows').replaceChildren();
  for(const r of filtered.slice(page*50,page*50+50)){
    const tr=document.createElement('tr');for(const v of [r.asmt,r.receipt,r.book,r.date,r.amount,r.recordedAt?new Date(r.recordedAt).toLocaleString():'—']){const td=document.createElement('td');td.textContent=v||'—';tr.append(td);} $('rows').append(tr);
  }
  $('page').textContent=(page+1)+' / '+Math.max(1,Math.ceil(filtered.length/50));$('prev').disabled=page===0;$('next').disabled=(page+1)*50>=filtered.length;
}
async function refresh(){
  try{
    const data=await chrome.storage.local.get(['evedhikaHTAXPlan1','evedhikaGPArchive1']);
    const old=$('gp').value;
    workspaces=[{state:data.evedhikaHTAXPlan1||{},name:data.evedhikaHTAXPlan1?.gpName||'Active GP (unnamed)'},...(data.evedhikaGPArchive1||[]).map(x=>({name:x.name,state:x.state}))];
    $('gp').replaceChildren(...workspaces.map((w,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=w.name;return o;}));
    if(workspaces[Number(old)])$('gp').value=old;
    rows();
  }catch(e){$('note').textContent='Unable to read history: '+e.message;}
}
$('date').value=localDay();
for(const x of ['gp','source','date'])$(x).onchange=rows;
$('search').oninput=rows;$('refresh').onclick=refresh;$('prev').onclick=()=>{page--;render();};$('next').onclick=()=>{page++;render();};
$('export').onclick=()=>{
  const quote=v=>{let s=String(v??'');if(/^[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const data=[['Assessment No','Receipt No','Book No','Actual Collection Date','Amount Rs','Collector','Recorded At'],...filtered.map(r=>[r.asmt,r.receipt,r.book,r.date,r.amount,r.collector,r.recordedAt?new Date(r.recordedAt).toISOString():''])].map(r=>r.map(quote).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='HTAX_Collection_History.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&(changes.evedhikaHTAXPlan1||changes.evedhikaGPArchive1))refresh();});
refresh();
