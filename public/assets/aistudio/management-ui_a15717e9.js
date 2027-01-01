'use strict';
(() => {
  const $=id=>document.getElementById(id), KEYS=['evedhikaHTAXPlan1','evedhikaGPArchive1'];
  let snapshot=null,bookResult=null,validationResult=null,backupDraft=null,bookPage=0,issuePage=0,readId=0,restoreReadId=0,stale=false;
  const PAGE=100;
  const text=(id,v)=>{$(id).textContent=String(v??'');};
  const show=(id,v)=>{$(id).hidden=!v;};
  const notice=(t,error=false)=>{text('notice',t);show('notice',!!t);$('notice').classList.toggle('error',error);};
  const request=async m=>{const r=await chrome.runtime.sendMessage(m);if(!r?.ok)throw Error(r?.error||'Assistant data is unavailable.');return r;};
  const download=(data,name,type)=>{const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1200);};
  const safeName=s=>String(s||'GP').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,70);
  function dateText(n){return n?new Date(n).toLocaleString():'Unknown import date';}
  function metrics(id,items){$(id).replaceChildren(...items.map(([label,value])=>{const d=document.createElement('div'),span=document.createElement('span'),b=document.createElement('strong');span.textContent=label;b.textContent=value;d.append(span,b);return d;}));}
  function tableRow(items,statusIndex=-1,statusClass=''){const tr=document.createElement('tr');items.forEach((v,i)=>{const td=document.createElement('td');if(i===statusIndex){const e=document.createElement('span');e.className='status '+statusClass;e.textContent=v;td.append(e);}else td.textContent=v||'—';tr.append(td);});return tr;}
  function renderSnapshot(){
    const s=snapshot.active;
    text('gp','Active GP: '+(s?.gpName||'Unnamed')+' • Book: '+(s?.settings?.book||'Not set'));
    text('planTotal',s?.rows?.length||0);text('doneTotal',s?.rows?.filter(r=>r.done).length||0);text('regTotal',s?.registerSource?.rows?.length||0);text('archiveTotal',snapshot.archives.length);
    $('book').value=s?.settings?.book||'';$('validationBook').value=s?.settings?.book||'';
    const r=s?.registerSource;text('source',r?'Uploaded register: '+r.name+' • '+r.rows.length+' rows • '+dateText(r.importedAt):'No register uploaded. Upload the current official Collection Register from Home to compare book receipts.');
  }
  function clearReports(){bookResult=null;validationResult=null;backupDraft=null;readId++;restoreReadId++;show('bookResults',false);show('validationResults',false);show('backupPreview',false);text('fileName','');}
  async function refresh(){
    clearReports();snapshot=null;stale=true;
    try{snapshot=await request({type:'EV_MANAGEMENT_GET'});stale=false;renderSnapshot();notice('');}
    catch(e){notice(e.message,true);}
  }
  function ensure(){if(!snapshot||stale)throw Error('Data changed or is not loaded. Click Refresh data before continuing.');}
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area==='local'&&KEYS.some(k=>changes[k])){
      stale=true;clearReports();notice('Assistant data changed. Click Refresh data before continuing.',true);
    }
  });
  const tabs={Book:'bookPanel',Validation:'validationPanel',Backup:'backupPanel'};
  for(const [key,panel] of Object.entries(tabs))$('tab'+key).onclick=()=>{for(const [k,p] of Object.entries(tabs)){show(p,p===panel);$('tab'+k).classList.toggle('selected',k===key);}notice(stale?'Assistant data changed. Click Refresh data.':'',stale);};
  $('refresh').onclick=refresh;
  function bookRender(){
    const filtered=bookResult.rows.filter(r=>$('receiptFilter').value==='all'||r.status===$('receiptFilter').value),pages=Math.max(1,Math.ceil(filtered.length/PAGE));bookPage=Math.min(bookPage,pages-1);
    const start=bookPage*PAGE;
    $('bookRows').replaceChildren(...filtered.slice(start,start+PAGE).map(r=>tableRow([r.receipt,r.label,r.registerAsmt,r.planAsmt],1,r.status)));
    if(!filtered.length)$('bookRows').append(tableRow(['—','No receipts in this category','','']));
    text('bookPage',filtered.length?(start+1)+'–'+Math.min(start+PAGE,filtered.length)+' of '+filtered.length:'0 receipts');$('bookPrev').disabled=bookPage===0;$('bookNext').disabled=bookPage+1>=pages;
  }
  $('scan').onclick=()=>{try{
    ensure();bookResult=HTAXTools.bookReport(snapshot.active,$('book').value,$('first').value,$('last').value);
    const c=bookResult.counts;metrics('bookMetrics',[['In register',c.recorded],['Missing within sequence',c.gap],['After latest receipt',c.notListed],['Plan assigned',c.assigned],['Locally recorded',c.localRecorded],['Held',c.held],['Conflicts / duplicates',c.duplicate],['Unverified',c.unverified]]);
    text('bookWarning',(!bookResult.hasSource?'No confirmed register rows for this book. ':'')+(!bookResult.sameBook?'Local plan is not associated with this selected book. ':'')+(bookResult.outside.length?bookResult.outside.length+' register receipts fall outside the entered range. Check your issued book details. ':'')+'Report based on uploaded/local evidence only.');
    bookPage=0;$('receiptFilter').value='all';show('bookResults',true);bookRender();notice('');
  }catch(e){bookResult=null;show('bookResults',false);notice(e.message,true);}};
  for(const id of ['book','first','last'])$(id).oninput=()=>{bookResult=null;show('bookResults',false);};
  $('receiptFilter').onchange=()=>{bookPage=0;if(bookResult)bookRender();};$('bookPrev').onclick=()=>{bookPage--;bookRender();};$('bookNext').onclick=()=>{bookPage++;bookRender();};
  $('downloadBook').onclick=()=>{try{ensure();if(!bookResult)return;const r=bookResult;download('\uFEFF'+HTAXTools.csv([['Book No','Receipt No','Status','Register Asmt','Plan Asmt'],...r.rows.map(x=>[r.book,x.receipt,x.label,x.registerAsmt,x.planAsmt])]),'HTAX_Book_'+safeName(r.book)+'_Review.csv','text/csv;charset=utf-8');}catch(e){notice(e.message,true);}};
  function issueRender(){
    const filtered=validationResult.issues.filter(x=>$('issueFilter').value==='all'||x.level===$('issueFilter').value),pages=Math.max(1,Math.ceil(filtered.length/PAGE));issuePage=Math.min(issuePage,pages-1);
    const start=issuePage*PAGE;$('issueRows').replaceChildren(...filtered.slice(start,start+PAGE).map(x=>tableRow([x.row||'File',x.level,x.message],1,x.level)));
    if(!filtered.length)$('issueRows').append(tableRow(['—','Pass','No issues in this filter.'],1,'success'));
    text('issuePage',filtered.length?(start+1)+'–'+Math.min(start+PAGE,filtered.length)+' of '+filtered.length:'0 issues');$('issuePrev').disabled=issuePage===0;$('issueNext').disabled=issuePage+1>=pages;
  }
  function validate(grid,name){
    ensure();const looks=ReceiptAudit.looksLikeRegister(grid),register=$('type').value==='register'||looks;
    if($('type').value==='plan'&&looks)throw Error('This is a collection register. Select Auto or Collection Register.');
    const result=register?HTAXTools.validateRegister(grid):EntryImport.inspect(grid);
    if(!register&&!result.errors)result.issues.push(...HTAXTools.planReview(result.rows,snapshot.active,$('validationBook').value.trim()));
    validationResult=result;metrics('validationMetrics',[['Rows',result.rows.length],['Errors',result.issues.filter(x=>x.level==='Error').length],['Warnings',result.issues.filter(x=>x.level==='Warning').length],['Needs review',result.issues.filter(x=>x.level==='Review').length]]);
    text('validationNote',(register?'Collection Register':'Tax Entry Plan')+' • '+name+' • '+(result.issues.some(x=>x.level==='Error')?'Fix errors before upload.':'No blocking format errors. Review any warnings and conflicts before use.')+' No assistant data was changed.');
    issuePage=0;$('issueFilter').value='all';show('validationResults',true);issueRender();notice('');
  }
  $('pick').onclick=()=>{$('file').value='';$('file').click();};
  $('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;const id=++readId;validationResult=null;show('validationResults',false);text('fileName',f.name);
    try{ensure();if(f.size>12000000)throw Error('Maximum file size 12 MB.');
      const grid=/\.xls$/i.test(f.name)?ReceiptAudit.xlsGrid(await f.arrayBuffer()):/\.xlsx$/i.test(f.name)?await EntryImport.xlsxGrid(await f.arrayBuffer()):EntryImport.textGrid(await f.text());
      if(id===readId)validate(grid,f.name);
    }catch(e){if(id===readId)notice(e.message,true);}
  };
  $('validate').onclick=()=>{readId++;validationResult=null;show('validationResults',false);try{validate(EntryImport.textGrid($('paste').value),'Pasted rows');}catch(e){notice(e.message,true);}};
  for(const id of ['type','validationBook','paste'])$(id).oninput=()=>{readId++;validationResult=null;show('validationResults',false);};
  $('issueFilter').onchange=()=>{issuePage=0;if(validationResult)issueRender();};$('issuePrev').onclick=()=>{issuePage--;issueRender();};$('issueNext').onclick=()=>{issuePage++;issueRender();};
  $('downloadIssues').onclick=()=>{try{ensure();if(validationResult)download('\uFEFF'+HTAXTools.csv([['Row','Severity','Finding'],...validationResult.issues.map(x=>[x.row||'File',x.level,x.message])]),'HTAX_Excel_Validation.csv','text/csv;charset=utf-8');}catch(e){notice(e.message,true);}};
  $('backup').onclick=()=>{try{ensure();const b=HTAXTools.createBackup(snapshot.active,snapshot.archives);download(JSON.stringify(b,null,2),'HTAX_Backup_'+safeName(snapshot.active?.gpName)+'_'+new Date().toISOString().slice(0,10)+'.json','application/json');notice('Backup prepared. Keep the JSON securely.');}catch(e){notice(e.message,true);}};
  $('restorePick').onclick=()=>{$('restoreFile').value='';$('restoreFile').click();};
  $('restoreFile').onchange=async()=>{
    const f=$('restoreFile').files[0],generation=++restoreReadId;if(!f)return;backupDraft=null;show('backupPreview',false);
    try{ensure();if(f.size>9*1024*1024)throw Error('Backup exceeds the local 9 MB restore limit.');
      const raw=JSON.parse(await f.text());if(generation!==restoreReadId)return;
      const b=HTAXTools.decodeBackup(raw);backupDraft={raw,signature:snapshot.signature};
      text('backupName',f.name);text('backupDetails','Backup date: '+(b.createdAt||'Unknown')+' • Active GP: '+(b.active.gpName||'Unnamed')+' • '+b.active.rows.length+' plan rows ('+b.active.rows.filter(r=>r.done).length+' locally recorded) • '+(b.active.registerSource?.rows.length||0)+' register rows • '+b.archives.length+' saved GP workspaces. Restore replaces all current assistant data.');show('backupPreview',true);notice('');
    }catch(e){if(generation===restoreReadId)notice(e.message,true);}
  };
  $('cancelRestore').onclick=()=>{restoreReadId++;backupDraft=null;show('backupPreview',false);};
  $('restore').onclick=async()=>{
    try{ensure();if(!backupDraft)return;
      if(HTAXTools.blocked(snapshot.active))throw Error('Stop the current recheck and verify pending Saves first.');
      if(!confirm('Replace ALL current local HTAX assistant data with this backup? Export your current backup first if needed. No portal transactions will be made.'))return;
      const d=backupDraft;$('restore').disabled=true;await request({type:'EV_RESTORE_BACKUP',backup:d.raw,expectedSignature:d.signature});await refresh();notice('Backup restored. Refresh any open HTAX portal tab and confirm the intended GP before resuming.');
    }catch(e){notice(e.message,true);}finally{$('restore').disabled=false;}
  };
  if(location.hash==='#validation')$('tabValidation').onclick();
  refresh();
})();
