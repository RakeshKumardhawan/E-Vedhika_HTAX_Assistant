(() => {
  'use strict';
  const str=x=>String(x??'').trim(), norm=x=>str(x).replace(/^0+(?=\d)/,''), digits=(s,n)=>new RegExp('^\\d{1,'+n+'}$').test(s)&&norm(s)!=='0';
  const unfinished=s=>!!(s?.recheck&&!s.recheck.finished&&!s.recheck.stopped);
  const blocked=s=>!!(s?.pendingSave||s?.recheck?.repairing||unfinished(s));
  function nextPending(s){
    const rows=s?.rows||[],start=Number.isInteger(s?.index)&&s.index>=0&&s.index<rows.length?s.index:0;
    for(let offset=0;offset<rows.length;offset++){const i=(start+offset)%rows.length;if(!rows[i].done&&!rows[i].held)return i;}
    return -1;
  }
  // Receipt status in local evidence; a missing register row never establishes unused status.
  function usedReceipt(s,receipt,book){
    if(!receipt||!book)return [];
    const source=s?.registerSource;
    return [...(source?.rows||[]),...(s?.activity||[])].filter(r=>norm(r.receipt)===norm(receipt)&&(!str(r.book)||norm(r.book)===norm(book)));
  }
  function planReview(rows,s,book){
    const issues=[],source=s?.registerSource,byReceipt=new Map(),byAsmt=new Map();
    for(const r of source?.rows||[]){
      if(str(r.book)&&book&&norm(r.book)!==norm(book))continue;
      for(const [map,k] of [[byReceipt,norm(r.receipt)],[byAsmt,norm(r.asmt)]]){
        if(!map.has(k))map.set(k,[]);map.get(k).push(r);
      }
    }
    const localAsmt=new Map(),localReceipt=new Map();
    if(!book||!s?.settings?.book||norm(book)===norm(s.settings.book))for(const r of s?.rows||[])if(r.done||r.held){localAsmt.set(norm(r.asmt),r);if(r.receipt)localReceipt.set(norm(r.receipt),r);}
    for(const row of rows){
      const prior=localReceipt.get(norm(row.receipt))||localAsmt.get(norm(row.asmt));
      if(prior)issues.push({row:row.row||0,level:'Review',message:'Existing saved plan has '+(prior.done?'a locally recorded':'a held')+' entry for assessment '+prior.asmt+' / receipt '+prior.receipt+'. Verify portal status before replacing the plan.'});
      const candidates=row.receipt?(byReceipt.get(norm(row.receipt))||[]):[];
      if(candidates.length){
        const same=candidates.every(x=>norm(x.asmt)===norm(row.asmt));
        issues.push({row:row.row||0,level:'Review',message:'Receipt '+row.receipt+' already appears in the uploaded register'+(same?' for this assessment.':' for assessment '+candidates.map(x=>x.asmt).join(', ')+'.')+' Do not submit it again without resolving this evidence.'});
      }else if(byAsmt.has(norm(row.asmt)))issues.push({row:row.row||0,level:'Review',message:'Assessment '+row.asmt+' appears with another receipt in the uploaded register. Verify payment period and receipt.'});
    }
    return issues;
  }
  function bookReport(s,book,first,last){
    book=str(book);first=str(first);last=str(last);
    if(!digits(book,16)||!digits(first,16)||!digits(last,16))throw Error('Enter a valid Book No and the actual first/last issued receipt numbers.');
    const start=BigInt(first),end=BigInt(last);
    if(end<start||end-start>9999n)throw Error('Receipt range must be ascending and contain 1–10,000 receipts.');
    const source=s?.registerSource,reg=source?.rows||[],selected=source?.hasBook?reg.filter(r=>str(r.book)&&norm(r.book)===norm(book)):[];
    const regBy=new Map(),localBy=new Map(),unknown=new Map(),outside=[];
    function add(map,k,r){if(!map.has(k))map.set(k,[]);map.get(k).push(r);}
    for(const r of selected){
      if(!digits(str(r.receipt),16))continue;
      const n=BigInt(r.receipt);if(n<start||n>end)outside.push(r.receipt);else add(regBy,norm(r.receipt),r);
    }
    const hasSource=regBy.size>0;
    for(const r of reg)if(!source?.hasBook||!str(r.book))add(unknown,norm(r.receipt),r);
    const sameBook=!!s?.settings?.book&&norm(s.settings.book)===norm(book);
    if(sameBook)for(const r of s.rows||[])if(digits(str(r.receipt),16))add(localBy,norm(r.receipt),r);
    const max=[...regBy.keys()].reduce((max,k)=>BigInt(k)>max?BigInt(k):max,0n);
    const counts={recorded:0,duplicate:0,localRecorded:0,held:0,assigned:0,gap:0,notListed:0,unverified:0};
    const rows=[];
    for(let n=start;n<=end;n++){
      const k=n.toString(),rr=regBy.get(k)||[],local=localBy.get(k)||[],uncertain=unknown.get(k)||[];
      let status,label;
      if(rr.length>1||local.length>1||rr.length&&uncertain.length||rr.length&&local.length&&norm(rr[0].asmt)!==norm(local[0].asmt)){status='duplicate';label='Duplicate or conflicting mapping';}
      else if(rr.length){status='recorded';label='In uploaded register';}
      else if(uncertain.length){status='unverified';label='Register book unverified';}
      else if(local.some(r=>r.done)){status='localRecorded';label='Locally recorded · verify register';}
      else if(local.some(r=>r.held)){status='held';label='Held · verify approval';}
      else if(local.length){status='assigned';label='Assigned in plan · verify physical receipt';}
      else if(!hasSource){status='unverified';label='No selected-book register evidence';}
      else if(n<=max){status='gap';label='Missing from register within sequence';}
      else{status='notListed';label='After latest receipt · not in register';}
      counts[status]++;
      rows.push({receipt:k.padStart(Math.max(first.length,last.length), '0'),status,label,registerAsmt:[...rr,...uncertain].map(r=>r.asmt).join(', '),planAsmt:local.map(r=>r.asmt).join(', ')});
    }
    return {rows,counts,hasSource,sameBook,outside,book,first,last,registerName:source?.name||'',importedAt:source?.importedAt||0};
  }
  const csvCell=x=>{let t=String(x??'');if(/^[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};
  const csv=rows=>rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
  function validateRegister(grid){
    const key=x=>str(x).toLowerCase().replace(/[^a-z0-9]/g,'');
    const a=ReceiptAudit.asmtHeader,r=ReceiptAudit.receiptHeader,b=ReceiptAudit.bookHeader;
    const h=grid.findIndex(row=>row.some(a)&&row.some(r)),issues=[],rows=[],add=(row,level,message)=>issues.push({row,level,message});
    if(h<0){add(0,'Error','Register must include Asmt No and Receipt No headings.');return {rows,issues};}
    const head=grid[h],ai=head.findIndex(a),ri=head.findIndex(r),bi=head.findIndex(b),seen=new Map();
    if(head.filter(a).length!==1||head.filter(r).length!==1||head.filter(b).length>1)add(h+1,'Error','Ambiguous register columns.');
    if(bi<0)add(h+1,'Warning','Book No heading missing. Exact book/receipt verification is unavailable.');
    for(let i=h+1;i<grid.length;i++){
      const x=grid[i],asmt=str(x[ai]),receipt=str(x[ri]),book=bi<0?'':str(x[bi]);
      if(!asmt&&!receipt||/^total/i.test(asmt)||/^total/i.test(receipt))continue;
      if(!digits(asmt,12)||!digits(receipt,16)){add(i+1,'Error','Invalid assessment or receipt: '+asmt+' / '+receipt);continue;}
      if(!book)add(i+1,'Warning','Receipt '+receipt+' has no Book No.');
      else if(!digits(book,16))add(i+1,'Error','Invalid Book No: '+book);
      const k=norm(book)+'|'+norm(receipt);
      if(seen.has(k))add(i+1,'Review','Duplicate register receipt '+receipt+' in book '+(book||'(unknown)')+' (also row '+seen.get(k)+')');
      else seen.set(k,i+1);
      rows.push({asmt,receipt,book,row:i+1});
    }
    if(!rows.length||rows.length>5000)add(0,'Error','Register must contain 1–5000 receipt rows.');
    return {rows,issues};
  }
  // Backups contain only assistant data; validate and rebuild known fields on restore.
  const object=(v,label)=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid '+label);return v;};
  const bounded=(v,n,label)=>{if(v===undefined||v===null)return '';if(typeof v!=='string'||v.length>n)throw Error('Invalid '+label);return v;};
  const array=(v,n,label)=>{if(!Array.isArray(v)||v.length>n)throw Error('Invalid '+label);return v;};
  const flag=(v,label)=>{if(v!==undefined&&typeof v!=='boolean')throw Error('Invalid '+label);return v===true;};
  const index=(v,n)=>{if(!Number.isInteger(v)||v<0||v>=Math.max(1,n))throw Error('Invalid saved queue index.');return v;};
  const stamp=v=>Number.isFinite(v)&&v>=0?v:0;
  function planRow(value){
    const r=object(value,'plan row'),asmt=bounded(r.asmt,12,'assessment'),receipt=bounded(r.receipt,16,'receipt');
    if(!digits(asmt,12)||receipt&&!digits(receipt,16))throw Error('Invalid backup assessment or receipt.');
    const done=flag(r.done,'recorded status'),held=flag(r.held,'held status');if(done&&held)throw Error('Conflicting saved record status.');
    const extra={};
    if(r.expectedAmount!==undefined){const a=bounded(r.expectedAmount,14,'expected amount');if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(a)||Number(a)<=0)throw Error('Invalid expected amount.');extra.expectedAmount=a;}
    if(r.expectedGP!==undefined)extra.expectedGP=bounded(r.expectedGP,80,'expected GP');
    return {asmt,receipt,done,held,...extra};
  }
  function registerRow(value){
    const r=object(value,'register row'),asmt=bounded(r.asmt,12,'assessment'),receipt=bounded(r.receipt,16,'receipt'),book=bounded(r.book,30,'book');
    if(!digits(asmt,12)||!digits(receipt,16))throw Error('Invalid backup register receipt.');
    return {asmt,receipt,book,date:bounded(r.date,100,'date'),amount:bounded(r.amount,100,'amount')};
  }
  function workspace(value){
    const s=object(value,'workspace');
    if(s.pendingSave)throw Error('Backup contains an unverified collection Save. Resolve the official portal result before restoring.');
    const rows=array(s.rows,5000,'entry plan').map(planRow),seenA=new Set(),seenR=new Set();
    for(const r of rows){const a=norm(r.asmt),b=norm(r.receipt);if(seenA.has(a)||b&&seenR.has(b))throw Error('Duplicate assessment or receipt in backup plan.');seenA.add(a);if(b)seenR.add(b);}
    const prefs=object(s.settings,'entry settings'),next={rows,index:index(s.index,rows.length),settings:{collector:bounded(prefs.collector,150,'collector'),book:bounded(prefs.book,16,'book'),date:bounded(prefs.date,10,'collection date')},gpName:bounded(s.gpName,80,'GP name'),workspaceId:bounded(s.workspaceId,100,'workspace ID')};
    if(next.settings.book&&!digits(next.settings.book,16)||next.settings.date&&!/^\d{4}-\d{2}-\d{2}$/.test(next.settings.date))throw Error('Invalid saved entry settings.');
    if(s.gpOfficeCode!==undefined&&s.gpOfficeCode!==null&&s.gpOfficeCode!==''){const code=bounded(s.gpOfficeCode,12,'GP office code');if(!digits(code,12))throw Error('Invalid saved GP office code.');next.gpOfficeCode=code;}
    if(s.activity!==undefined){
      next.activity=array(s.activity,50000,'activity history').map(v=>{
        const a=object(v,'activity record');return {id:bounded(a.id,100,'activity ID'),asmt:bounded(a.asmt,12,'assessment'),receipt:bounded(a.receipt,16,'receipt'),book:bounded(a.book,30,'book'),date:bounded(a.date,30,'date'),amount:bounded(a.amount,30,'amount'),collector:bounded(a.collector,150,'collector'),recordedAt:stamp(a.recordedAt)};
      });
    }
    if(s.registerSource){
      const x=object(s.registerSource,'register'),records=array(x.rows,5000,'register rows').map(registerRow);
      if(!records.length)throw Error('Empty saved register.');
      const r={rows:records,hasBook:flag(x.hasBook,'book header'),hasDate:flag(x.hasDate,'date header'),hasAmount:flag(x.hasAmount,'amount header')};
      next.registerSource={...r,name:bounded(x.name,260,'register file name'),importedAt:stamp(x.importedAt),summary:ReceiptAudit.registerSummary(r)};
    }
    if(s.recheck){
      const x=object(s.recheck,'recheck'),source=x.source==='register'?'register':x.source==='plan'?'plan':null;
      if(!source)throw Error('Invalid saved recheck source.');
      const records=source==='register'?array(x.rows,5000,'recheck rows').map(registerRow):rows;
      const results=array(x.results,records.length,'recheck results').map((v,i)=>{
        if(v===null||v===undefined)return null;
        const r=object(v,'recheck result'),expected=records[i];if(!expected||r.asmt!==expected.asmt||str(r.receipt)!==str(expected.receipt))throw Error('Saved recheck result does not match its source.');
        return {asmt:expected.asmt,receipt:expected.receipt,status:bounded(r.status,200,'recheck status'),advance:flag(r.advance,'recheck outcome'),note:bounded(r.note,2000,'recheck note')};
      });
      const finished=flag(x.finished,'finished status');
      next.recheck={source,index:index(x.index,records.length),results,startedAt:stamp(x.startedAt),running:false,finished,stopped:!finished,manualPaused:false,repairing:false};
      if(Number.isInteger(x.year)&&x.year>=2000&&x.year<=2100)next.recheck.year=x.year;
      if(source==='register')next.recheck.rows=records;
    }
    if(s.auditCheck&&next.registerSource&&next.settings.book&&s.auditCheck.book===next.settings.book){
      const old=s.auditCheck.result?.bookRange;
      const first=old?.issuedStart?String(old.min):'',last=old?.end!=null?String(old.end):'';
      try{next.auditCheck={checkedAt:stamp(s.auditCheck.checkedAt),book:next.settings.book,result:ReceiptAudit.crossCheck(rows,next.registerSource,next.settings.book,first,last)};}
      catch{next.auditCheck={checkedAt:stamp(s.auditCheck.checkedAt),book:next.settings.book,result:ReceiptAudit.crossCheck(rows,next.registerSource,next.settings.book)};}
    }
    return next;
  }
  function decodeBackup(value){
    const b=object(value,'backup file');
    if(b.format!=='E-Vedhika HTAX Backup'||b.schema!==1)throw Error('Unsupported backup format. Choose an E-Vedhika HTAX backup JSON.');
    const active=workspace(b.active),archive=array(b.archives,250,'saved GP workspaces').map(entry=>{
      const x=object(entry,'saved GP'),id=bounded(x.id,100,'saved workspace ID'),name=bounded(x.name,80,'saved GP name');
      if(!id||!name)throw Error('Saved GP is missing its workspace identity.');
      const state=workspace(x.state);state.workspaceId=id;state.gpName=name;
      return {id,name,savedAt:bounded(x.savedAt,80,'save date'),state};
    });
    const ids=new Set(active.workspaceId?[active.workspaceId]:[]);
    for(const x of archive){if(ids.has(x.id))throw Error('Duplicate GP workspace identity in backup.');ids.add(x.id);}
    return {active,archives:archive,createdAt:bounded(b.createdAt,80,'backup date')};
  }
  function createBackup(active,archives){
    const raw={format:'E-Vedhika HTAX Backup',schema:1,createdAt:new Date().toISOString(),active:active||{rows:[],index:0,settings:{collector:'',book:'',date:''}},archives:archives||[]};
    const checked=decodeBackup(raw);return {...raw,active:checked.active,archives:checked.archives};
  }
  globalThis.HTAXTools={nextPending,usedReceipt,planReview,bookReport,validateRegister,csv,createBackup,decodeBackup,blocked,unfinished};
})();
