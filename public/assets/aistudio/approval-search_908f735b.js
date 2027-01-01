(() => {
  'use strict';
  const PATH='/htax/HTAX/aprovcolljsp.do';
  const trim=v=>String(v??'').trim();
  const code=v=>/^\d{1,10}$/.test(trim(v))&&Number(v)>0?trim(v):'';
  const collectorCode=v=>code(v)||code(trim(v).match(/^(\d+)\s*[-:.–]\s*\S/)?.[1]);
  const eligible=o=>!o.disabled&&!!code(o.value)&&!/^\s*(?:select|choose|all|--)/i.test(trim(o.textContent));
  function choices(field){
    if(!field||field.tagName!=='SELECT')return [];
    const out=[],seen=new Set();
    for(const o of field.options||[]){
      if(!eligible(o))continue;
      const v=code(o.value),display=collectorCode(o.textContent);
      if(display&&display!==v)throw Error('BC Code option value and label disagree. Select it manually in the portal.');
      if(seen.has(v))throw Error('Duplicate BC Code option. Select manually.');
      seen.add(v);out.push({code:v,label:trim(o.textContent)||v,selected:!!o.selected});
    }
    return out;
  }
  const norm=v=>trim(v).toLowerCase().replace(/[^a-z0-9]/g,'');
  const patterns={
    bc:{label:/^(?:bc\s*code|bill\s*collector(?:\s*code)?)[\s:*]*$/i,field:/^(?:bc(?:code|cd)|billcollector(?:code|id)?|collectorcode)$/},
    date:{label:/^approval\s*date[\s:*]*$/i,field:/^(?:approvaldate|approvdate|aprovdate|apprdate|dateofapproval)$/}
  };
  function visible(e){return !!e&&e.getClientRects().length>0&&!e.disabled&&!e.readOnly&&['INPUT','SELECT'].includes(e.tagName)&&!['hidden','button','submit','reset','checkbox','radio','password','file'].includes(e.type);}
  function find(doc,kind){
    const p=patterns[kind],predicate=e=>visible(e)&&(kind!=='date'||e.tagName==='INPUT');
    const candidates=new Set();
    for(const el of doc.querySelectorAll('label,td,th,span')){
      if(!p.label.test(trim(el.textContent)))continue;
      if(predicate(el.control))candidates.add(el.control);
      const cell=el.closest('td,th');if(!cell)continue;
      const own=[...cell.querySelectorAll('input,select')].filter(predicate);
      if(own.length===1){candidates.add(own[0]);continue;}
      const adjacent=cell.nextElementSibling,near=adjacent?[...adjacent.querySelectorAll('input,select')].filter(predicate):[];
      if(near.length===1)candidates.add(near[0]);
    }
    if(candidates.size>0)return candidates.size===1?[...candidates][0]:null;
    const matches=[...doc.querySelectorAll('input,select')].filter(e=>predicate(e)&&(p.field.test(norm(e.name))||p.field.test(norm(e.id))));
    return matches.length===1?matches[0]:null;
  }
  function todayValue(field,today){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(today)||EVExtras.dateKey(today)!==today)throw Error('Invalid approval date.');
    if(field.type==='date')return today;
    const [y,m,d]=today.split('-'),hint=trim(field.placeholder||field.value||'');
    const fmt=hint.toLowerCase();
    if(/yyyy-mm-dd|^\d{4}-\d{2}-\d{2}$/.test(fmt))return today;
    if(/dd-mm-yyyy|^\d{2}-\d{2}-\d{4}$/.test(fmt))return d+'-'+m+'-'+y;
    return d+'/'+m+'/'+y;
  }
  function set(field,v){
    if(!visible(field))throw Error('Portal field is not editable.');
    field.value=v;
    // Draft only: do not dispatch portal handlers, click buttons or submit a form.
    if(trim(field.value)!==v)throw Error('Portal field did not retain the expected value.');
  }
  function fillCode(field,value){
    const v=code(value);
    if(!v)throw Error('Select a valid BC Code.');
    if(field.tagName==='SELECT'&&!choices(field).some(x=>x.code===v))throw Error('BC Code is not in the current portal list.');
    set(field,v);
  }
  function fillDate(field,today){const v=todayValue(field,today);set(field,v);return v;}
  globalThis.EVApprovalSearch={PATH,code,collectorCode,choices,find,todayValue,fillCode,fillDate};
})();
