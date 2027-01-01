(() => {
  'use strict';
  const clean=v=>String(v??'').trim();
  const money=v=>{
    const s=clean(v).replace(/^₹\s*/,'');
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?$/.test(s))return null;
    return EVExtras.rupees(s);
  };
  const value=cell=>clean(cell.querySelector('input:not([type=hidden]):not([type=checkbox])')?.value??cell.textContent);
  function read(doc){
    const groups=new Map(),totals=new Set();
    for(const tr of doc.querySelectorAll('tr')){
      const cells=Array.from(tr.cells);
      if(!cells.length)continue;
      if(cells.length<=3&&/^amount\s*\(?\s*rs\.?\s*\)?\s*[:*]?$/i.test(clean(cells[0].textContent))){
        const fields=tr.querySelectorAll('input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=checkbox])');
        if(fields.length===1)totals.add(fields[0]);
      }
      const checks=cells[0].querySelectorAll('input[type=checkbox]');
      if(!checks.length||checks[0].closest('tr')!==tr||cells[0].tagName==='TH')continue;
      if(cells.length===8&&/^(asmt|assessment)\s*(no\.?|number)$/i.test(value(cells[1])))continue;
      const table=tr.closest('table');
      if(!groups.has(table))groups.set(table,[]);
      groups.get(table).push({cells,checks});
    }
    if(groups.size!==1)throw Error('No unique receipt list found. Check the portal results.');
    const records=[],seen=new Set(),duplicates=new Set();
    for(const {cells,checks} of groups.values().next().value){
      if(cells.length!==8||checks.length!==1)throw Error('Unexpected receipt columns. Review the portal table.');
      const [asmt,book,receipt,from,to,amount,date]=cells.slice(1).map(value);
      const paise=money(amount);
      if(![asmt,book,receipt].every(x=>/^\d+$/.test(x))||![from,to].every(x=>/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(x))||!EVExtras.dateKey(date)||paise===null)throw Error('Receipt or amount could not be read. Check the portal rows.');
      const key=book+'/'+receipt;
      if(seen.has(key))duplicates.add(key);
      seen.add(key);
      records.push({asmt,book,receipt,paise,date,checked:checks[0].checked});
    }
    const selected=records.filter(r=>r.checked),sum=selected.reduce((a,r)=>a+r.paise,0);
    if(!Number.isSafeInteger(sum))throw Error('Check the total manually.');
    const portal=totals.size===1?money([...totals][0].value):null;
    return {records,selected,sum,portal,duplicates:[...duplicates]};
  }
  globalThis.EVRemitResults={read};
})();
