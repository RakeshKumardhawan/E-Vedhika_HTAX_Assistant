(() => {
  'use strict';
  const KEY='evCapturedDueListV1';
  const trim=v=>String(v??'').trim().replace(/\s+/g,' ');
  const norm=v=>trim(v).toLowerCase().replace(/[^a-z0-9]/g,'');

  function readMeta(doc){
    let gp='', mandal='', district='';
    for(const tr of doc.querySelectorAll('tr')){
      const cells=[...tr.cells];
      for(let i=0;i<cells.length-1;i++){
        const h=norm(cells[i].textContent), val=trim(cells[i+1].textContent);
        if(h==='district'&&!district)district=val;
        if(h==='mandal'&&!mandal)mandal=val;
        if((h==='panchayat'||h==='gp'||h==='grampanchayat')&&!gp)gp=val;
      }
    }
    return {district,mandal,gp};
  }

  function read(doc){
    const meta=readMeta(doc);
    const items=[];
    const seen=new Set();
    for(const table of doc.querySelectorAll('table')){
      const rows=[...table.rows];
      for(let i=0;i<rows.length;i++){
        const heads=[...rows[i].cells].map(c=>norm(c.textContent));
        const ai=heads.findIndex(h=>['asmtno','assessmentno','asmt'].includes(h));
        if(ai<0)continue;
        const oi=heads.findIndex(h=>['owner','assesseename','name'].includes(h));
        const hi=heads.findIndex(h=>['hno','houseno','doorno'].includes(h));
        const di=heads.findIndex(h=>h.startsWith('totaldemand')||h==='demand'||h==='amount'||h.startsWith('amountrs'));
        for(const tr of rows.slice(i+1)){
          const cells=[...tr.cells];
          if(cells.length<=ai)continue;
          const asmt=trim(cells[ai]?.textContent);
          if(!/^\d{1,12}$/.test(asmt)||Number(asmt)<=0)continue;
          if(seen.has(asmt))continue;
          seen.add(asmt);
          items.push({
            asmt,
            owner:oi>=0?trim(cells[oi]?.textContent):'',
            hno:hi>=0?trim(cells[hi]?.textContent):'',
            demand:di>=0?trim(cells[di]?.textContent):''
          });
        }
        if(items.length)break;
      }
      if(items.length)break;
    }
    return {meta,rows:items,capturedAt:Date.now(),url:doc.location?.href||''};
  }

  function mapToBook(dueRows,startReceipt,count=100,bookNo='',gpName=''){
    const cleanStart=trim(startReceipt);
    if(!/^\d{1,16}$/.test(cleanStart)||BigInt(cleanStart)<=0n)throw Error('Enter a valid numeric Starting Receipt No.');
    const limit=Math.max(1,Math.min(500,Number(count)||100));
    const slice=(dueRows||[]).slice(0,limit);
    if(!slice.length)throw Error('No Due List assessments captured yet.');
    let cur=BigInt(cleanStart);
    const padLen=cleanStart.length;
    const planRows=[];
    for(const r of slice){
      const receipt=cur.toString().padStart(padLen,'0');
      const amt=r.demand?String(r.demand).replace(/^₹\s*/,'').replace(/,/g,''):'';
      planRows.push({
        asmt:r.asmt,
        receipt,
        done:false,
        ...(amt&&/^\d{1,10}(?:\.\d{1,2})?$/.test(amt)&&Number(amt)>0?{expectedAmount:amt}:{}),
        ...(gpName?{expectedGP:gpName}:{}),
        ...(bookNo?{book:String(bookNo)}:{}),
        ...(r.owner?{owner:r.owner}:{}),
        ...(r.hno?{hno:r.hno}:{})
      });
      cur+=1n;
    }
    return {
      rows:planRows,
      firstReceipt:cleanStart,
      lastReceipt:(cur-1n).toString().padStart(padLen,'0'),
      count:planRows.length
    };
  }

  globalThis.EVDueList={KEY,read,mapToBook};
})();
