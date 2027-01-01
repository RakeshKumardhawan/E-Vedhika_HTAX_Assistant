(() => {
  'use strict';
  const PATH='/htax/HTAX/bcremittjsp.do', trim=v=>String(v??'').trim();
  const norm=v=>trim(v).toLowerCase().replace(/[^a-z0-9]/g,'');
  const specs={
    cashier:{tag:'INPUT',label:/^cashier\s*code[\s:*]*$/i,field:/^(?:cashiercode|cashiercd|cashierid|cashcode)$/},
    collector:{tag:'SELECT',label:/^bill\s*collector(?:\s*code)?[\s:*]*$/i,field:/^(?:bc(?:code|cd)|billcollector(?:code|id)?|collectorcode)$/},
    date:{tag:'INPUT',label:/^date\s*of\s*remittance[\s:*]*$/i,field:/^(?:dateofremittance|remittancedate|remittdate|remitdate|remdate)$/}
  };
  const visible=(e,tag)=>!!e&&e.tagName===tag&&e.getClientRects().length>0&&!['hidden','submit','button','reset','radio','checkbox','password','file'].includes(e.type);
  function find(doc,kind){
    const spec=specs[kind],ok=e=>visible(e,spec.tag);
    const hits=new Set();
    for(const el of doc.querySelectorAll('label,td,th,span')){
      if(!spec.label.test(trim(el.textContent)))continue;
      if(ok(el.control))hits.add(el.control);
      const cell=el.closest('td,th');if(!cell)continue;
      const local=[...cell.querySelectorAll('input,select')].filter(ok);
      if(local.length===1){hits.add(local[0]);continue;}
      const next=cell.nextElementSibling;
      const adjacent=next?[...next.querySelectorAll('input,select')].filter(ok):[];
      if(adjacent.length===1)hits.add(adjacent[0]);
    }
    if(hits.size)return hits.size===1?[...hits][0]:null;
    const fields=[...doc.querySelectorAll('input,select')].filter(e=>ok(e)&&(spec.field.test(norm(e.id))||spec.field.test(norm(e.name))));
    return fields.length===1?fields[0]:null;
  }
  function fields(doc){
    const f={cashier:find(doc,'cashier'),collector:find(doc,'collector'),date:find(doc,'date')};
    if(Object.values(f).some(x=>!x)||new Set(Object.values(f)).size!==3)throw Error('Could not uniquely identify the three official search fields. Use the portal form.');
    const forms=Object.values(f).map(x=>x.form).filter(Boolean);
    if(new Set(forms).size>1)throw Error('Search fields are not in the same official form.');
    return f;
  }
  function options(field){
    const out=[],seen=new Set();
    for(const o of field.options||[]){
      const value=trim(o.value),label=trim(o.textContent);
      if(!value||value==='0'||value==='-1'||o.disabled||o.parentElement?.disabled||!label||/^(?:select\b|choose\b|all(?:\s+bill\s+collectors?)?$|--)/i.test(label))continue;
      if(seen.has(value))throw Error('Duplicate Bill Collector selection. Use the portal dropdown.');
      seen.add(value);out.push({value,label});
    }
    return out;
  }
  function suggestedCollector(field,saved){
    const list=options(field),current=list.find(x=>x.value===String(field.value));
    if(current)return current.value;
    const wanted=trim(saved),code=EVApprovalSearch.collectorCode(wanted);
    if(!wanted)return '';
    const matches=list.filter(x=>x.value===wanted||x.label===wanted||(code&&x.value===code&&(!EVApprovalSearch.collectorCode(x.label)||EVApprovalSearch.collectorCode(x.label)===code)));
    return matches.length===1?matches[0].value:'';
  }
  function dateDraft(field,today){
    const raw=trim(field.value),date=EVExtras.dateKey(raw);
    return raw?(date&&date<=today?date:''):today;
  }
  function plan(f,values,today){
    const cashier=trim(values.cashier),collector=String(values.collector??''),date=trim(values.date);
    if(!cashier||cashier.length>50||/[\u0000-\u001f\u007f]/.test(cashier))throw Error('Enter the actual Cashier Code. Do not assume the GP or Collector Code.');
    if(!options(f.collector).some(o=>o.value===collector))throw Error('Select a Bill Collector from the official list.');
    if(!date||EVExtras.dateKey(date)!==date||date>today)throw Error('Choose a valid actual remittance date, not in the future.');
    const formatted=EVApprovalSearch.todayValue(f.date,date);
    const items=[[f.cashier,cashier],[f.collector,collector],[f.date,formatted]];
    for(const [field,value] of items){
      if(field.disabled||(field.readOnly&&trim(field.value)!==value))throw Error('An official field is not editable. Use its original portal control.');
      if(field.tagName==='INPUT'&&field.maxLength>0&&value.length>field.maxLength)throw Error('A value exceeds the official field length.');
    }
    return items;
  }
  function fill(f,values,today){
    const items=plan(f,values,today),prior=items.map(([field])=>field.value);
    try{
      for(const [field,value] of items){
        if(!field.readOnly)field.value=value;
        if(String(field.value)!==value)throw Error('Official field did not retain the requested value.');
      }
    }catch(e){items.forEach(([field],i)=>{if(!field.readOnly)field.value=prior[i];});throw e;}
    // Draft only; no click, change event, form submission or remittance.
    return items.map(x=>x[1]);
  }
  globalThis.EVRemittance={PATH,find,fields,options,suggestedCollector,dateDraft,plan,fill};
})();
