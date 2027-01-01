(() => {
  'use strict';
  const PATH='/htax/HTAX/htaxapprovcoll.do', trim=x=>String(x??'').trim(), norm=x=>trim(x).toLowerCase().replace(/[^a-z0-9]/g,'');
  const names={status:['approvalstatus'],asmt:['asmtno','assessmentno','assessmentnumber'],date:['dateofcollection','collectiondate'],receipt:['booknoreceiptno','booknumberreceiptnumber'],amount:['amountrs','amount']};
  function header(row){
    const cells=Array.from(row.cells||[]),idx={};
    for(const [key,choices] of Object.entries(names)){
      const matches=cells.map((c,i)=>choices.includes(norm(c.textContent))?i:-1).filter(i=>i>=0);
      if(matches.length!==1)return null;idx[key]=matches[0];
    }
    return idx;
  }
  function read(doc){
    const headers=[...doc.querySelectorAll('tr')].map(row=>({row,idx:header(row)})).filter(x=>x.idx);
    if(headers.length!==1)throw Error('Collection Approval table not uniquely detected. Use the official Search page.');
    const {row,idx}=headers[0],table=row.closest('table');
    if(!table)throw Error('Approval table not found.');
    const rows=Array.from(table.rows),out=[];
    for(const tr of rows.slice(rows.indexOf(row)+1)){
      const cells=Array.from(tr.cells||[]);if(cells.length<=Math.max(...Object.values(idx)))continue;
      const selects=[...cells[idx.status].querySelectorAll('select')];if(!selects.length)continue;
      if(selects.length!==1)throw Error('Ambiguous approval status dropdown.');
      const select=selects[0],selected=[...select.options].find(o=>o.selected),approved=[...select.options].filter(o=>!o.disabled&&norm(o.textContent)==='approved');
      const text=k=>trim(cells[idx[k]].textContent);
      const pair=text('receipt').match(/^([1-9]\d*)\s*\/\s*([1-9]\d*)$/);
      out.push({select,from:trim(selected?.textContent),approved:approved.length===1?approved[0]:null,asmt:text('asmt'),book:pair?.[1]||'',receipt:pair?.[2]||'',date:EVExtras.dateKey(text('date')),amount:EVExtras.rupees(text('amount'))});
    }
    if(!out.length)throw Error('No approval dropdown rows found.');
    return out;
  }
  const pending=r=>norm(r.from)==='pending';
  function review(rows,ledger,context){
    const counts=new Map();
    for(const r of rows){const key=r.book+'/'+r.receipt;counts.set(key,(counts.get(key)||0)+1);}
    return rows.filter(pending).map(r=>{
      const matches=(ledger?.rows||[]).filter(x=>x.asmt===r.asmt&&x.receipt===r.receipt&&x.actualBook===r.book&&x.actualDate===r.date&&EVExtras.rupees(x.expectedAmount)===r.amount&&x.expectedGP===context?.gp&&x.actualCollector===context?.collector);
      const ok=!!(context?.gp&&context?.collector&&r.amount>0&&r.date&&r.approved&&r.select.getClientRects().length&&!r.select.disabled&&counts.get(r.book+'/'+r.receipt)===1&&matches.length===1);
      return {row:r,ok};
    });
  }
  function draft(rows,ledger,context){
    const matched=review(rows,ledger,context).filter(x=>x.ok).map(x=>x.row);
    if(!matched.length)throw Error('No pending entries exactly match the actual-payment ledger.');
    const previous=matched.map(r=>[r.select,r.select.value]);
    try{for(const r of matched){
      r.select.value=r.approved.value;
      if(!r.approved.selected||r.select.value!==r.approved.value)throw Error('Dropdown did not retain Approved.');
    }}catch(e){for(const [select,value] of previous)select.value=value;throw e;}
    // Set only draft dropdown values. Never fire a portal event or submit.
    return matched.length;
  }
  function approveAll(doc){
    const rows=read(doc).filter(pending);
    if(!rows.length)throw Error('No Pending rows found on this page.');
    const previous=rows.map(r=>[r.select,r.select.value]);
    try{
      for(const r of rows){
        if(!r.approved||r.select.disabled)throw Error('Approved option not available for Asmt '+r.asmt);
        r.select.value=r.approved.value;
        r.select.dispatchEvent(new Event('change',{bubbles:true}));
        if(!r.approved.selected||r.select.value!==r.approved.value)throw Error('Dropdown did not retain Approved for Asmt '+r.asmt);
      }
    }catch(e){
      for(const [select,value] of previous){
        select.value=value;
        select.dispatchEvent(new Event('change',{bubbles:true}));
      }
      throw e;
    }
    return rows.length;
  }
  globalThis.EVApprovalResults={PATH,read,pending,review,draft,approveAll};
})();
