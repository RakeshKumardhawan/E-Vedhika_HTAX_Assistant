(()=>{
'use strict';
const trim=v=>String(v??'').trim().replace(/\s+/g,' '),norm=v=>trim(v).toLowerCase().replace(/[^a-z0-9]/g,''),key='evBookCaptureV1';
const valid=v=>/^\d{1,15}$/.test(v)&&Number(v)>0;
function decode(label){
 const s=trim(label),m=s.match(/^(\d+)\s*[-:.–—]\s*(.+)$/);
 return {name:m?m[2]:s,number:m&&valid(m[1])?m[1]:''};
}
function read(doc){
 const books=[],people=[],forms=[];
 let tableSeen=false,masterSeen=false;
 for(const tr of doc.querySelectorAll('tr')){
  const cells=[...tr.cells],heads=cells.map(c=>norm(c.textContent));
  const code=heads.indexOf('billcollectorcode'),name=heads.indexOf('billcollectorname'),status=heads.indexOf('status');
  if(code>=0&&name>=0&&tr.getClientRects().length){
   const table=tr.closest('table');if(!table)continue;
   masterSeen=true;
   const rows=[...table.rows];
   for(const r of rows.slice(rows.indexOf(tr)+1)){
    if(!r.getClientRects().length||r.cells.length!==cells.length)continue;
    const number=trim(r.cells[code].textContent),person=trim(r.cells[name].textContent);
    if(!valid(number)||!person)continue;
    const flag=status<0?'':norm(r.cells[status].textContent);
    people.push({number,name:person,blocked:!!flag&&!['active','enabled','yes','y'].includes(flag),master:true});
   }
   continue;
  }
  const book=heads.findIndex(x=>['booknumber','bookno'].includes(x)),bc=heads.indexOf('billcollector'),end=heads.indexOf('dateofclose');
  if(book<0||bc<0||end<0||!tr.getClientRects().length)continue;
  const table=tr.closest('table');if(!table)continue;
  tableSeen=true;
  const rows=[...table.rows];
  for(const row of rows.slice(rows.indexOf(tr)+1)){
   if(!row.getClientRects().length||row.cells.length!==cells.length)continue;
   const cell=i=>trim(row.cells[i].textContent);
   const no=cell(book),person=decode(cell(bc)),close=cell(end);
   if(!valid(no)||!person.name||!['','-','—'].includes(close))continue;
   const last=heads.indexOf('lastusedreceiptno'),limit=heads.indexOf('endingreceiptno');
   if(last>=0&&limit>=0&&valid(cell(last))&&valid(cell(limit))&&BigInt(cell(last))>=BigInt(cell(limit)))continue;
   const start=heads.indexOf('startingreceiptno'),first=start<0?'':cell(start),final=limit<0?'':cell(limit),used=last<0?'':cell(last);
   const rangeOK=valid(first)&&valid(final)&&BigInt(first)<=BigInt(final);
   books.push({...person,book:no,first,final,used,rangeOK});
  }
 }
 for(const el of doc.querySelectorAll('select')){
  if(!el.getClientRects().length)continue;
  const row=el.closest('tr'),label=norm(el.closest('td,th')?.previousElementSibling?.textContent);
  if(!['billcollector','bccode'].includes(label)&&!['billcollector','bccode','billcollectorcode'].includes(norm(el.name||el.id)))continue;
  const list=EVCollectorSync.collectors(el.options).filter(c=>valid(c.number));
  people.push(...list);
  const selected=list.find(c=>c.value===el.value);
  if(!selected||!row||!doc.location?.pathname?.endsWith('/addfieldcoll.do'))continue;
  const fields=[...row.querySelectorAll('input,select')].filter(x=>x.getClientRects().length&&['booknumber','bookno'].includes(norm(x.closest('td,th')?.previousElementSibling?.textContent)));
  if(fields.length!==1)continue;
  const chosen=EVCollectorSync.books(fields[0]).filter(x=>x.selected);
  if(chosen.length===1)forms.push({name:selected.name,number:selected.number,book:chosen[0].book});
 }
 return {books,people,forms,tableSeen,masterSeen};
}
function combine(old,data,now){
 const keepMaster=!data.masterSeen&&old?.masterSeen&&now-old.peopleAt<43200000;
 const people=data.masterSeen?data.people.filter(p=>p.master):keepMaster?old.people:data.people.length?data.people.map(({number,name})=>({number,name})):old?.people||[];
 const tableSeen=data.tableSeen||!!(old?.tableSeen&&now-old.booksAt<43200000);
 const books=data.tableSeen?data.books:old?.books||[];
 const form=data.forms.length===1?data.forms[0]:old?.form;
 return {people,masterSeen:!!(data.masterSeen||keepMaster),tableSeen,books,form,seenAt:now,booksAt:data.tableSeen?now:old?.booksAt,formAt:data.forms.length===1?now:old?.formAt,peopleAt:!keepMaster&&(data.masterSeen||data.people.length)?now:old?.peopleAt};
}
function items(data){
 if(!data)return [];
 const list=data.tableSeen?data.books:data.form?[data.form]:[];
 return list.map(b=>{
   const key=x=>trim(x).normalize('NFC').toLowerCase().split(' ').sort().join(' ');
   const matches=data.people.filter(p=>key(p.name)===key(b.name));
   const match=matches.length===1?matches[0]:null;
   const ambiguous=matches.length>1||match?.blocked||(match&&b.number&&match.number!==b.number);
   const number=ambiguous?'':b.number||match?.number||'';
   const reordered=!!number&&!!match&&trim(match.name).toLowerCase()!==trim(b.name).toLowerCase();
   return {...b,number,reordered,masterName:match?.name,ambiguous};
 });
}
function describe(data){
 const list=items(data);
 if(!list.length)return data?.tableSeen?'No available open book found':'Open View Receipt Book Details to detect the book.';
 return list.map(b=>[
  (data.tableSeen?'Open book ':'Last selected ')+b.book+' · '+b.name,
  b.ambiguous?'Check collector in Masters':b.reordered?'Possible BC '+b.number+' · '+b.masterName+' (verify name order)':b.number?'BC '+b.number:'Open View Bill Collector for BC code',
  data.tableSeen?(b.rangeOK?'Receipts '+b.first+' – '+b.final+' · Last used '+(b.used||'—'):'Verify range in Receipt Book Details'):''
 ].filter(Boolean).join('\n')).join('\n\n');
}
function validCache(record,gp){
 const fresh=t=>Number.isFinite(t)&&t<=Date.now()&&Date.now()-t<43200000;
 if(!record||!gp||record.gp!==gp.code||EVExtras.gpName(record.name)!==EVExtras.gpName(gp.name)||!fresh(record.seenAt))return null;
 return {...record,tableSeen:record.tableSeen&&fresh(record.booksAt),people:fresh(record.peopleAt)?record.people:[],form:fresh(record.formAt)?record.form:null};
}
globalThis.EVBookCapture={key,read,items,combine,describe,validCache};
})();
