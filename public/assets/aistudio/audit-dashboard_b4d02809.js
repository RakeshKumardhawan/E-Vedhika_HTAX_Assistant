'use strict';
const $=id=>document.getElementById(id);
function auditRows(state){
  const plan=state?.rows||[],reg=state?.registerSource,book=state?.settings?.book||'';
  const results=ReceiptAudit.crossCheck(plan,reg||{rows:[],hasBook:false},book).details;
  return results.map((x,i)=>{
    const p=plan[i],history=(state.activity||[]).filter(a=>a.asmt===p.asmt&&a.receipt===p.receipt&&a.book===book);
    const amounts=[p.expectedAmount,...history.map(a=>a.amount)].filter(v=>v!==undefined&&v!=='').map(EVExtras.rupees);
    const expected=amounts.length&&amounts.every(a=>a!==null&&a===amounts[0])?amounts[0]:null,actual=EVExtras.rupees(x.registerAmount);
    const portal=(state.recheck?.results||[]).filter(Boolean).find(r=>r.asmt===p.asmt&&r.receipt===p.receipt)?.status||'Not checked';
    let status='review',note=x.status;
    if(!reg)note='No register uploaded';
    else if(!book)note='Book not specified';
    else if(x.status==='matched'){
      if(amounts.length&&expected===null)note='Plan / local history amount conflict';
      else if(expected===null||actual===null){status='pair';note='Exact identifiers; amount unavailable';}
      else if(expected!==actual)note='Amount mismatch';
      else{status='verified';note='Exact identifiers and amount match';}
    }
    return {...x,status,note,portal,expected:expected===null?'':(expected/100).toFixed(2),actual:actual===null?'':(actual/100).toFixed(2)};
  });
}
globalThis.EVAuditDashboard={auditRows};
if(typeof document!=='undefined'){
let workspaces=[],view=[],filtered=[],page=0;
function card(name,n){const div=document.createElement('div'),label=document.createElement('span'),val=document.createElement('strong');label.textContent=name;val.textContent=n;div.append(label,val);return div;}
function recalc(){
  const state=workspaces[Number($('gp').value)]?.state||{},reg=state.registerSource;
  view=auditRows(state);
  $('metrics').replaceChildren(card('Plan rows',view.length),card('Exact + amount',view.filter(r=>r.status==='verified').length),card('Exact pair only',view.filter(r=>r.status==='pair').length),card('Needs review',view.filter(r=>r.status==='review').length),card('Portal pending',view.filter(r=>/approval|remittance pending/i.test(r.portal)).length));
  $('source').textContent='Book '+(state.settings?.book||'not specified')+' • '+(reg?reg.name+' / '+reg.rows.length+' register rows • imported '+new Date(reg.importedAt||0).toLocaleString():'No uploaded register');
  filter();
}
function filter(){const q=$('search').value.trim(),f=$('filter').value;filtered=view.filter(r=>(f==='all'||r.status===f)&&(!q||r.asmt.includes(q)||r.receipt.includes(q)));page=0;render();}
function render(){
 $('rows').replaceChildren();for(const r of filtered.slice(page*50,page*50+50)){const tr=document.createElement('tr');for(const v of [r.asmt,r.receipt,r.expectedBook,r.expected,r.actual,r.status==='verified'?'Exact + amount':r.status==='pair'?'Exact pair only':'Needs review',r.portal,r.note]){const td=document.createElement('td');td.textContent=v||'—';tr.append(td)}$('rows').append(tr)}
 $('page').textContent=(page+1)+' / '+Math.max(1,Math.ceil(filtered.length/50));$('prev').disabled=page===0;$('next').disabled=(page+1)*50>=filtered.length;$('export').disabled=!filtered.length;
}
async function refresh(){
 const d=await chrome.storage.local.get(['evedhikaHTAXPlan1','evedhikaGPArchive1']),old=$('gp').value;
 workspaces=[{name:d.evedhikaHTAXPlan1?.gpName||'Active GP',state:d.evedhikaHTAXPlan1||{}},...(d.evedhikaGPArchive1||[]).map(x=>({name:x.name,state:x.state}))];
 $('gp').replaceChildren(...workspaces.map((w,i)=>{const opt=document.createElement('option');opt.value=i;opt.textContent=w.name;return opt;}));if(workspaces[Number(old)])$('gp').value=old;recalc();
}
$('gp').onchange=recalc;$('filter').onchange=filter;$('search').oninput=filter;$('refresh').onclick=()=>refresh().catch(e=>$('source').textContent=e.message);$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};
$('export').onclick=()=>{const quote=v=>{let s=String(v??'');if(/^[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const csv=[['Asmt No','Receipt No','Book','Expected amount','Register amount','Status','Portal recheck','Note'],...filtered.map(r=>[r.asmt,r.receipt,r.expectedBook,r.expected,r.actual,r.status,r.portal,r.note])].map(r=>r.map(quote).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='HTAX_Advanced_Audit.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&(c.evedhikaHTAXPlan1||c.evedhikaGPArchive1))refresh().catch(e=>$('source').textContent=e.message);});
refresh().catch(e=>$('source').textContent=e.message);
}
