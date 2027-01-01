(()=>{'use strict';
const trim=v=>String(v??'').trim().replace(/\s+/g,' ');
function collectors(options){
 const result=[],seen=new Set();
 for(const option of options||[]){
  const value=trim(option.value),label=trim(option.textContent);
  if(option.disabled||!label||!value||/^(?:select|choose|--)/i.test(label)||/^(?:0|-1)$/.test(value))continue;
  const match=label.match(/^(\d+)\s*[-:.–]\s*(.+)$/);
  if(!match&&!/^\d+$/.test(value))continue;
  const number=match?match[1]:value;
  if(seen.has(value))throw Error('Duplicate collector value. Verify the portal selector.');
  seen.add(value);result.push({value,number,name:match?match[2]:label,label:match?label:number+' — '+label});
 }
 return result;
}
function books(field){
 if(!field)return [];
 if(field.tagName==='SELECT'){
  const result=[],seen=new Set();
  for(const o of field.options||[]){
   const value=trim(o.value),label=trim(o.textContent);
   if(o.disabled||!value||/^(?:select|choose|--)/i.test(label)||/^(?:0|-1)$/.test(value))continue;
   const m=label.match(/^(\d+)\s*(?:[-:.–]\s*.+)?$/),book=m?m[1]:(/^\d+$/.test(value)?value:'');
   if(!book||seen.has(book))continue;seen.add(book);result.push({book,label:label||book,selected:!!o.selected});
  }
  return result;
 }
 const book=trim(field.value);return /^\d{1,15}$/.test(book)&&Number(book)>0?[{book,label:book,selected:true}]:[];
}
globalThis.EVCollectorSync={collectors,books};
})();
