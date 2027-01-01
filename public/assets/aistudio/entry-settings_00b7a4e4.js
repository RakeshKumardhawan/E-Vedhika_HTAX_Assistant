(() => {
  'use strict';
  function today(now=new Date()){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    const get=type=>parts.find(p=>p.type===type).value;
    return get('year')+'-'+get('month')+'-'+get('day');
  }
  const validBook=b=>/^\d{1,15}$/.test(String(b??''))&&BigInt(b)>0n;
  function issues(s,limit=today()){
    const out=[];
    if(!String(s.collector??'').trim())out.push({field:'collectorPref',message:'Select Bill Collector (name or number).'});
    if(!validBook(s.book))out.push({field:'bookPref',message:s.book?'Book No must be a positive numeric issued book number.':'Enter or select the issued Book No.'});
    if(!s.date)out.push({field:'datePref',message:'Enter the actual date payment was received.'});
    else if(!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||EVExtras.dateKey(s.date)!==s.date)out.push({field:'datePref',message:'Collection Date is not a valid calendar date.'});
    else if(s.date>limit)out.push({field:'datePref',message:'Collection Date cannot be after '+limit.split('-').reverse().join('/')+' (India date).'});
    return out;
  }
  // Suggestions are restricted to an already selected official collector and its uniquely
  // displayed book. Never replace a user's existing setting or infer a date.
  function suggestions(saved,selected,books){
    const result={...saved};
    if(!selected)return result;
    const same=String(saved.collector??'').trim()===selected.value||String(saved.collector??'').trim()===selected.number||String(saved.collector??'').trim()===selected.name;
    if(!result.collector)result.collector=selected.value;
    if((!saved.collector||same)&&!result.book&&books.length===1&&validBook(books[0].book))result.book=books[0].book;
    return result;
  }
  globalThis.EVEntrySettings={today,issues,suggestions};
})();
