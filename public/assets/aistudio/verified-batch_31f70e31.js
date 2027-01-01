(() => {
  'use strict';
  const HEAD=['Assessment No','Receipt No','Actual Amount Received','Actual Collection Date','Issued Book No','GP Code','Bill Collector Number'];
  const str=x=>String(x??'').trim(), key=x=>str(x).toLowerCase().replace(/[^a-z0-9]/g,''), id=(x,max=16)=>{const s=str(x);return new RegExp('^[1-9][0-9]{0,'+(max-1)+'}$').test(s)?s:null;};
  const fail=m=>{throw Error(m);};
  function isLedger(grid){return grid.some(r=>r.some(x=>key(x)==='actualamountreceived')&&r.some(x=>key(x)==='actualcollectiondate'));}
  function parse(grid,today){
    const h=grid.findIndex(r=>HEAD.every(x=>r.some(y=>key(y)===key(x))));
    if(h<0)fail('Actual-payment ledger needs all 7 named columns. Download the blank template.');
    const head=grid[h];
    if(HEAD.some(x=>head.filter(y=>key(y)===key(x)).length!==1)||head.filter(x=>str(x)).length!==HEAD.length)fail('Use exactly the 7 ledger columns, without duplicates.');
    const ix=HEAD.map(x=>head.findIndex(y=>key(y)===key(x))),seenA=new Set(),seenR=new Set(),rows=[];
    const fiscal=Number(today.slice(0,4))-(Number(today.slice(5,7))<4?1:0);
    for(let i=h+1;i<grid.length;i++){
      const row=grid[i];if(!row.some(str))continue;
      const [a,r,m,d,b,g,c]=ix.map(j=>row[j]);
      const asmt=id(a,12),receipt=id(r),book=id(b),gp=id(g,12),collector=id(c,12),amount=EVExtras.rupees(m),date=EVExtras.dateKey(d);
      if(!asmt||!receipt||!book||!gp||!collector||amount===null||amount<=0||!date||date>today||date<fiscal+'-04-01')fail('Row '+(i+1)+': invalid identifiers, actual amount or current-year collection date.');
      if(seenA.has(asmt)||seenR.has(receipt))fail('Row '+(i+1)+': duplicate assessment or receipt.');
      seenA.add(asmt);seenR.add(receipt);
      rows.push({asmt,receipt,expectedAmount:(amount/100).toFixed(2),expectedGP:gp,actualBook:book,actualDate:date,actualCollector:collector,verifiedPayment:true});
    }
    if(!rows.length||rows.length>200)fail('A batch must contain 1–200 real, received payments.');
    const first=rows[0], meta={gp:first.expectedGP,book:first.actualBook,date:first.actualDate,collector:first.actualCollector};
    if(rows.some(r=>r.expectedGP!==meta.gp||r.actualBook!==meta.book||r.actualDate!==meta.date||r.actualCollector!==meta.collector))fail('Use one GP code, issued book, collector and actual date per batch.');
    return {rows,meta,total:rows.reduce((s,r)=>s+EVExtras.rupees(r.expectedAmount),0)};
  }
  function checkRow(r,meta,settings){
    return !!r?.verifiedPayment&&!!id(r.asmt,12)&&!!id(r.receipt)&&r.expectedGP===meta.gp&&r.actualBook===meta.book&&r.actualDate===meta.date&&r.actualCollector===meta.collector&&EVExtras.rupees(r.expectedAmount)>0&&settings.book===meta.book&&settings.collector===meta.collector&&settings.date===meta.date;
  }
  function checkEvidence(state,now=Date.now()){
    const b=state.verifiedBatch,reg=state.registerSource;
    if(!b||!reg?.hasBook||!reg.rows?.length||reg.importedAt!==b.registerAt||!Number.isFinite(reg.importedAt)||now<reg.importedAt||now-reg.importedAt>30*60000)fail('Upload a fresh official Collection Register with Book No (within 30 minutes), then load the payment ledger again.');
    if(reg.rows.some(r=>!id(r.book)||!id(r.asmt,12)||!id(r.receipt)))fail('Register contains unverified identifiers. Review before continuing.');
    if(!id(b.first)||!id(b.last)||BigInt(b.first)>BigInt(b.last))fail('Enter the physical issued book first and last receipt numbers.');
    if(!Array.isArray(state.rows)||!state.rows.length||state.rows.length>200||new Set(state.rows.map(r=>r.asmt)).size!==state.rows.length||new Set(state.rows.map(r=>r.receipt)).size!==state.rows.length)fail('Invalid or duplicate ledger rows.');
    for(const r of state.rows){
      if(!checkRow(r,b,state.settings)||BigInt(r.receipt)<BigInt(b.first)||BigInt(r.receipt)>BigInt(b.last))fail('Ledger or receipt-range mismatch: '+r.asmt+'.');
      if(r.held)fail('Held entry needs review: '+r.asmt+'.');
      if(!r.done&&(HTAXTools.usedReceipt(state,r.receipt,b.book).length||[...reg.rows,...(state.activity||[])].some(x=>String(x.asmt).replace(/^0+/,'')===r.asmt)))fail('Existing receipt or assessment in register/history: '+r.asmt+'. Review before submitting.');
    }
    return true;
  }
  function assess(doc){
    const seen=[];
    for(const tr of doc.querySelectorAll('tr')){
      const cells=Array.from(tr.cells||[]), i=cells.findIndex(c=>/^(?:asmt|assessment)\s*(?:no\.?|number)$/i.test(str(c.textContent)));
      if(i<0||cells.length<3)continue;
      const next=tr.nextElementSibling, val=str(next?.cells?.[i]?.textContent);
      if(id(val,12))seen.push(val);
    }
    return seen.length&&seen.every(v=>v===seen[0])?seen[0]:null;
  }
  function collectorMatches(el,n){const o=Array.from(el.options).find(o=>o.selected);return !!o&&!o.disabled&&(str(o.value)===n||str(o.textContent).match(/^(\d+)\s*[-:.]/)?.[1]===n);}
  globalThis.EVBatch={HEAD,isLedger,parse,checkRow,checkEvidence,assess,collectorMatches};
})();
