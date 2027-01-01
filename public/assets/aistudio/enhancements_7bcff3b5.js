(() => {
  'use strict';
  const trim=v=>String(v??'').trim();
  const key=v=>trim(v).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
  const rupees=v=>{
    const s=trim(v).replace(/^₹\s*/,'').replace(/,/g,'');
    if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(s))return null;
    const [a,b='']=s.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));
  };
  function gpName(v){return key(trim(v).replace(/\s+book\s*(?:no\.?\s*)?\d+$/i,'').replace(/\s+(?:gram(?:a)?\s+panchayat|gram|gp)$/i,''));}
  const GP_HINT='evPortalLastSeenGP';
  const gpCode=x=>/^\d{1,12}$/.test(trim(x))&&Number(x)>0?trim(x):'';
  const validName=x=>/^[\p{L}\p{M}][\p{L}\p{M} .'-]{0,79}$/u.test(trim(x))&&!/^(?:select|choose|not named|unknown|gram panchayat)$/i.test(trim(x));
  function identities(text){
    const t=trim(text).replace(/\s+/g,' '),found=[];
    const add=(code,name)=>{code=gpCode(code);name=trim(name);if(code&&validName(name))found.push({code,name});};
    // An explicit office banner is authoritative. Never interpret an assessee's locality,
    // a GP report result, a dropdown, a receipt book number or a username as the logged-in office.
    const banner=/\bOffice\s*(?:ID|Code)\s*[:=\s]+(\d+)\s+User\s*Name\s*[:=\s]+\S+\s+(?:GP\s*Name\s*[:=]\s*)?([\p{L}\p{M}][\p{L}\p{M} .'-]{0,79}?)\s+Gram(?:a)?(?:\s+Panchayat)?\s+[\p{L}\p{M} .'-]{1,80}\s+Mandal\b/giu;
    for(const m of t.matchAll(banner))add(m[1],m[2]);
    // Explicit current/active office labels are also accepted, in the same short block.
    const nameLabel='(?:Current|Active|Logged[ -]?in)\\s+(?:GP|Gram(?:a)?\\s+Panchayat)\\s*(?:Name)?\\s*[:=]\\s*';
    const name='([\\p{L}\\p{M}][\\p{L}\\p{M} .\'\u2019-]{0,79}?)';
    const codeLabel='(?:Office\\s*(?:ID|Code)|(?:Current|Active|Logged[ -]?in)\\s+(?:GP|Gram(?:a)?\\s+Panchayat)\\s*(?:ID|Code))\\s*[:=]\\s*';
    const stop='(?=\\s+(?:Mandal|District|Date|User\\s*Name|Office\\s*(?:ID|Code)|(?:Current|Active|Logged[ -]?in)\\s+(?:GP|Gram(?:a)?\\s+Panchayat))\\b|[|;]|$)';
    for(const m of t.matchAll(new RegExp(codeLabel+'(\\d+)\\s*(?:[|;]\\s*)?'+nameLabel+name+stop,'giu')))add(m[1],m[2]);
    for(const m of t.matchAll(new RegExp(nameLabel+name+'\\s*(?:[|;]\\s*)?'+codeLabel+'(\\d+)\\b','giu')))add(m[2],m[1]);
    return found;
  }
  function uniqueIdentity(found){
    return found.length&&found.every(i=>i.code===found[0].code&&gpName(i.name)===gpName(found[0].name))?found[0]:null;
  }
  function identity(text){return uniqueIdentity(identities(text));}
  function inspect(doc){
    const docs=new Set([doc]);
    try{let w=doc.defaultView;while(w&&w.parent!==w&&docs.size<16){w=w.parent;docs.add(w.document);}}catch{}
    for(const d of docs){if(docs.size>=16)break;try{for(const f of d.querySelectorAll('frame,iframe')){if(docs.size>=16)break;if(f.contentDocument)docs.add(f.contentDocument);}}catch{}}
    const found=[];
    for(const d of docs){
      try{
        found.push(...identities(d.body?.innerText?.slice(0,24000)));
        for(const h of [...d.querySelectorAll('header,[role="banner"]')].slice(0,12))found.push(...identities(h.innerText?.slice(0,3000)));
      }catch{}
    }
    return {actual:uniqueIdentity(found),conflict:found.length>0&&!uniqueIdentity(found)};
  }
  function detect(doc){return inspect(doc).actual;}
  function rememberGP(storage,current,now=Date.now(),source){
    if(!current||!gpCode(current.code)||!validName(current.name))return;
    try{
      const prev=lastSeenGP(storage,now);
      const keep=prev&&prev.code===current.code?prev:{};
      storage.setItem(GP_HINT,JSON.stringify({...keep,...current,code:current.code,name:current.name,seenAt:now,...(source?{source}:keep.source?{source:keep.source}:{})}));
    }catch{}
  }
  function forgetGP(storage){try{storage.removeItem(GP_HINT);}catch{}}
  function validGPHint(h,now=Date.now()){
    return h&&gpCode(h.code)&&validName(h.name)&&Number.isFinite(h.seenAt)&&h.seenAt<=now&&now-h.seenAt<=12*3600000?h:null;
  }
  function lastSeenGP(storage,now=Date.now()){
    try{return validGPHint(JSON.parse(storage.getItem(GP_HINT)||'null'),now);}catch{return null;}
  }
  function matches(expected,actual){return !trim(expected)||!actual||(/^\d+$/.test(trim(expected))?trim(expected)===actual.code:gpName(expected)===gpName(actual.name));}
  function compareGP(state,actual){
    const names=[state.gpName,state.gpOfficeCode,...(state.rows||[]).map(r=>r.expectedGP)].filter(Boolean);
    if(!actual)return {ok:true,verified:false,message:'Portal GP not detected. Confirm the selected GP manually.'};
    const bad=names.find(n=>!matches(n,actual));
    return bad?{ok:false,verified:false,message:'GP mismatch: workspace/file '+bad+'; portal '+actual.name+' ('+actual.code+'). Switch to the correct GP.'}:{ok:true,verified:names.length>0,message:'Portal GP: '+actual.name+' ('+actual.code+')'+(names.length?' • matched':' • workspace unnamed')};
  }
  function failedIndexes(run){return (run?.results||[]).flatMap((r,i)=>r&&!r.advance?[i]:[]);}
  function logSuccess(state,row,pending,now=Date.now()){
    if(!pending?.token||pending.asmt!==row.asmt||pending.receipt!==row.receipt)return;
    const log=state.activity||[];
    if(log.some(x=>x.id===pending.token))return;
    state.activity=[...log,{id:pending.token,asmt:row.asmt,receipt:row.receipt,book:pending.book||state.settings?.book||'',date:pending.date||'',amount:pending.amount||'',collector:pending.collector||state.settings?.collector||'',recordedAt:now}];
  }
  function dateKey(v){
    const s=trim(v);
    let year,month,day;
    if(/^\d{4}-\d{2}-\d{2}$/.test(s)){[year,month,day]=s.split('-').map(Number);}
    else{const m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);if(m){day=Number(m[1]);month=Number(m[2]);year=Number(m[3]);}
      else if(/^\d{5}(?:\.0+)?$/.test(s)){const date=new Date(Date.UTC(1899,11,30)+Number(s)*86400000);year=date.getUTCFullYear();month=date.getUTCMonth()+1;day=date.getUTCDate();}else return null;}
    if(year<2000||year>2100||month<1||month>12||day<1||day>31)return null;
    const date=new Date(Date.UTC(year,month-1,day));
    return date.getUTCMonth()===month-1&&date.getUTCDate()===day?date.toISOString().slice(0,10):null;
  }
  const id=v=>trim(v).replace(/^0+(?=\d)/,'');
  function recoveryMatch(p,reg){
    const fail=message=>({ok:false,message});
    if(!p?.receipt||!p.book||!p.asmt||rupees(p.amount)===null||!dateKey(p.date))return fail('Pending Save lacks complete identifiers, amount or date. Verify manually; no automatic retry.');
    if(reg.ambiguousRecovery)return fail('Register has ambiguous date or amount columns. Use a uniquely labelled official register.');
    if(!reg.hasBook||!reg.hasDate||!reg.hasAmount)return fail('Fresh register needs Book No, Collection Date and Amount for exact recovery.');
    const candidates=reg.rows.filter(r=>id(r.receipt)===id(p.receipt)&&(!r.book||id(r.book)===id(p.book)));
    if(candidates.length!==1)return fail(candidates.length?'Duplicate or ambiguous register receipt. Review before continuing.':'Receipt not located. Absence is not proof Save failed. Keep pending and verify official portal.');
    const row=candidates[0];
    if(!row.book||id(row.asmt)!==id(p.asmt)||id(row.book)!==id(p.book)||rupees(row.amount)!==rupees(p.amount)||dateKey(row.date)!==dateKey(p.date))return fail('Receipt found but assessment, book, amount or date does not match. Review official records.');
    return {ok:true,row};
  }
  function priorReceipt(s,receipt,book){
    return (s?.activity||[]).filter(r=>id(r.receipt)===id(receipt)&&(!r.book||id(r.book)===id(book)));
  }
  globalThis.EVExtras={dateKey,recoveryMatch,priorReceipt,rupees,gpName,identity,inspect,detect,rememberGP,forgetGP,lastSeenGP,validGPHint,matches,compareGP,failedIndexes,logSuccess};
})();
