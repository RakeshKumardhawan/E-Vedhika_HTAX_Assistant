'use strict';
const KEY='evedhikaHTAXPlan1',LEASE='evedhikaRecheckMonitorLease',STOP='evedhikaRecheckStopRequest',SHOW='evedhikaMonitorShow';
const $=id=>document.getElementById(id);
let state=null,stopRequest=null,visible=true,resetBusy=false;
function put(id,value){const el=$(id),s=String(value);if(el.textContent!==s)el.textContent=s;}
function active(){const r=state?.recheck;return r?.running&&!r.finished&&!r.repairing&&!r.stopped?r:null;}
function rowsFor(r){return r?.source==='register'?(r.rows||[]):(state?.rows||[]);}
function waitingCommand(run){return run&&stopRequest?.token===run.token&&stopRequest.id!==run.lastCommand&&!run.stopped&&!run.finished&&((run.running&&stopRequest.action!=='resume')||(!run.running&&run.manualPaused&&['resume','stop'].includes(stopRequest.action)));}
function render(){
  $('back').hidden=false;
  $('back').title=visible?'Back to Home':'Return to Recheck Monitor';
  $('back').setAttribute('aria-label',$('back').title);
  $('resumeLink').disabled=!state?.rows?.some(r=>!r.done&&!r.held)||!!state?.pendingSave||!!(state?.recheck&&!state.recheck.finished&&!state.recheck.stopped);
  put('homeGP',state?.gpName||'');
  put('planCount',state?.rows?.length||0);put('regCount',state?.registerSource?.rows?.length||0);
  put('monitorGP',!visible?'HTAX Assistant':state?.gpName?'Recheck & Verify • '+state.gpName:'Recheck & Verify');
  $('resetAll').disabled=resetBusy;
  const run=state?.recheck, rows=run?rowsFor(run):[], results=(run?.results||[]).filter(Boolean);
  const total=rows.length, done=results.length, percent=total?Math.round(done/total*100):0;
  const row=rows[run?.index], last=results.at(-1), running=!!active(), pendingCommand=waitingCommand(run);
  const paused=!!run?.manualPaused&&!run.stopped&&!run.finished;
  put('mode',!run?'Waiting for recheck':run.finished?'Recheck complete':run.stopped?'Stopped':run.repairing?'Repair in portal':pendingCommand?({pause:'Pausing…',resume:'Resuming…',stop:'Stopping…'}[stopRequest.action]||'Stopping…'):running?'Rechecking…':paused?'Paused':'Paused for review');
  put('percent',percent+'%');put('count',done+' / '+total);
  $('bar').style.width=percent+'%';$('bar').parentElement.setAttribute('aria-valuenow',percent);
  put('asmt',row?.asmt||'—');put('receipt',row?.receipt||'—');
  put('receiptLabel',run?.source==='register'?'Register Receipt No':'Planned Receipt No');
  put('paid',results.filter(x=>/Current Remitted$/.test(x.status)||x.status==='No dues / paid message').length);
  put('pending',results.filter(x=>/pending/i.test(x.status)).length);
  put('review',results.filter(x=>!x.advance).length);put('remaining',Math.max(0,total-done));
  put('lastStatus',last?last.asmt+' — '+last.status:'Not started');
  put('lastNote',last?.note||'Start Recheck from the portal assistant.');
  put('pause',paused?'Resume':'Pause');
  $('pause').disabled=(!running&&!paused)||!!pendingCommand;
  $('stop').disabled=!run||run.finished||run.stopped||run.repairing||!!pendingCommand;
  $('export').disabled=!results.length;
  $('reviewPortal').hidden=!run||running||paused||run.finished||run.stopped||run.repairing;
  put('notice',pendingCommand?'Request queued; waiting for the next safe portal step.':paused?'Progress saved. Resume continues with the next unchecked assessment.':run&&!running&&!run.finished&&!run.stopped?'Use Open portal review to inspect and continue.':run?.finished?'Finished. Register results are shown separately.':'');
  const audit=state?.auditCheck?.book===state?.settings?.book?state?.auditCheck:null,c=audit?.result?.counts;
  put('book',audit?'Book '+audit.book:'');
  put('matched',c?c.matched:'—');put('mismatch',c?audit.result.details.length-c.matched:'—');
  const match=audit?.result?.details?.find(x=>x.asmt===row?.asmt&&x.receipt===row?.receipt);
  put('auditNote',c?(match?'Current pair: '+match.status+'. ':'')+'Compared against the uploaded register; '+(c.bookUnverified||0)+' book unverified.':'Upload an independent entry plan and register in Home to compare exact identifiers.');
  $('exportAudit').disabled=!c;
}
async function heartbeat(){
  const run=state?.recheck;if(resetBusy||!visible||!run||run.repairing)return;
  try{await chrome.storage.local.set({[LEASE]:{token:run.token,until:Date.now()+8000}});}catch(e){put('notice','Monitor connection lost. Use the portal assistant.');}
}
function showMonitor(){visible=true;$('monitorMain').hidden=false;$('monitorHome').hidden=true;render();heartbeat();}
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local')return;
  if(changes[KEY]){
    const next=changes[KEY].newValue,changed=(state?.activationId||'')!==(next?.activationId||'');
    state=next;if(changed){put("uploadNote","");$("sideFile").value="";}
    if(changed){
      stopRequest=null;
      if(next?.resetId&&next.resetId===next.activationId){showMonitor();resetNotice('Reset complete. All local GP data and reports are cleared.');}
      else{visible=false;$('monitorMain').hidden=true;$('monitorHome').hidden=false;resetNotice('');}
    }
    render();heartbeat();
  }
  if(changes[STOP]){stopRequest=changes[STOP].newValue;render();}
  if(changes[SHOW]?.newValue)showMonitor();
});
function resetNotice(text,error=false){
  const el=$('resetNotice');el.textContent=text;el.hidden=!text;el.classList.toggle('error',error);
}
async function resetAll(){
  if(resetBusy)return;
  if(!confirm('Reset ALL assistant data?\n\nAll uploaded plans/registers, progress, receipt audits, saved GPs and settings will be permanently cleared. Export important reports first. Portal collections are NOT deleted. Continue?'))return;
  resetBusy=true;$('resetAll').disabled=true;resetNotice('Clearing assistant data…');
  try{
    const res=await chrome.runtime.sendMessage({type:'EV_RESET_ALL'});
    if(!res?.ok)throw new Error(res?.error||'Reset failed.');
    state=res.state;stopRequest=null;showMonitor();resetNotice('Reset complete. All local GP data and reports are cleared.');
  }catch(e){resetNotice(e.message,true);}
  finally{resetBusy=false;render();}
}
$('resetAll').onclick=resetAll;
async function sendCommand(action){
  const run=state?.recheck;if(resetBusy||!run||run.stopped||run.finished||run.repairing)return;
  try{stopRequest={token:run.token,id:crypto.randomUUID(),action,at:Date.now()};await chrome.storage.local.set({[STOP]:stopRequest});render();}
  catch(e){stopRequest=null;render();put('notice','Could not request '+action+'. Use the portal assistant.');}
}
$('pause').onclick=()=>sendCommand(state?.recheck?.manualPaused?'resume':'pause');
$('stop').onclick=()=>sendCommand('stop');
async function home(){
  visible=false;$('monitorMain').hidden=true;$('monitorHome').hidden=false;
  put('homeNote','');render();globalThis.scrollTo?.(0,0);
  if(active())await sendCommand('pause');
  await chrome.storage.local.set({[LEASE]:{token:state?.recheck?.token,until:0,home:true,view:'home'}});
}
async function portalView(view){
  if(visible)await home();
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    const reply=await chrome.tabs.sendMessage(tab.id,{type:'EV_SELECT_VIEW',view});
    if(!reply?.ok)throw new Error(reply?.error||'Open House Tax → Receipt Book Entry in this tab, then select this option again.');
    const note=view==='manual'?'Assistant fully hidden. Close the Chrome side panel with X when you finish.':'Opened in the HTAX page.';
    put('homeNote',note);put('uploadNote',note);
  }catch(e){const note=!e.message||/receiving end|could not establish connection|no tab/i.test(e.message)?'Open House Tax → Receipt Book Entry in this tab, then select this option again.':e.message;put('homeNote',note);put('uploadNote',note);}
}
$('back').onclick=()=>{if(visible)return home().catch(e=>put('homeNote',e.message));showMonitor();};
$('openAssistant').onclick=()=>portalView('home');
$('hideAssistant').onclick=()=>portalView('manual');
$('reviewPortal').onclick=()=>portalView('verify');
for(const view of ['entry','verify','import','gp'])$(view+'Link').onclick=()=>portalView(view);
$('returnMonitor').onclick=showMonitor;
function download(csv,name){
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const cell=x=>{let t=String(x??'');if(/^[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};
const csv=rows=>rows.map(row=>row.map(cell).join(',')).join('\r\n');
$('export').onclick=()=>{
  const run=state?.recheck;if(!run)return;
  download(csv([['Asmt No',run.source==='register'?'Register Receipt No':'Planned Receipt No','Portal Status','Note'],...(run.results||[]).filter(Boolean).map(r=>[r.asmt,r.receipt,r.status,r.note])]),'HTAX_Recheck_Status.csv');
};
$('exportAudit').onclick=()=>{
  const audit=state?.auditCheck;if(!audit||audit.book!==state.settings?.book)return;
  const fields=['asmt','receipt','expectedBook','status','registerAsmt','registerReceipt','registerBook','registerDate','registerAmount','localStatus'];
  download(csv([['Planned Asmt No','Planned Receipt No','Expected Book','Audit Status','Register Asmt No','Register Receipt No','Register Book No','Register Date','Register Total','Local Status'],...audit.result.details.map(r=>fields.map(k=>r[k]))]),'HTAX_Receipt_Cross_Check.csv');
};
(async()=>{try{const data=await chrome.storage.local.get([KEY,STOP]);state=data[KEY];stopRequest=data[STOP];render();await heartbeat();}catch(e){put('notice','Could not read saved progress. Reopen the monitor.');}})();
setInterval(heartbeat,2500);

$('pickExcel').onclick=()=>{$('sideFile').value='';$('sideFile').click();};
$('sideFile').onchange=async()=>{
  const f=$('sideFile').files[0],activationId=state?.activationId;if(!f)return;
  try{
    if(active())throw new Error('ముందుగా Recheck Pause చేయండి.');
    if(f.size>12000000)throw new Error('Maximum file size 12 MB.');
    put('uploadNote',f.name+' …');
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    const grid=/[.]xls$/i.test(f.name)?ReceiptAudit.xlsGrid(await f.arrayBuffer()):/[.]xlsx$/i.test(f.name)?await EntryImport.xlsxGrid(await f.arrayBuffer()):EntryImport.textGrid(await f.text());
    if(activationId!==state?.activationId)return;
    await home();
    const reply=await chrome.tabs.sendMessage(tab.id,{type:'EV_PREVIEW_UPLOAD',grid,name:f.name,activationId}).catch(()=>null);
    put('uploadNote',reply?.ok?'HTAX పేజీలో Preview చూడండి. వివరాలు సరిపోతే Load నొక్కండి.':reply?.error||'House Tax → Receipt Book Entry పేజీ తెరిచి మళ్లీ ఫైల్ ఎంచుకోండి.');
  }catch(e){put('uploadNote',e.message);}
};

$('demoLink').onclick=async()=>{try{const r=await chrome.runtime.sendMessage({type:'EV_OPEN_TAX_DEMO'});if(!r?.ok)throw Error(r?.error||'Unable to open demo.');}catch(e){put('uploadNote',e.message);}};

$('managementLink').onclick=async()=>{try{const r=await chrome.runtime.sendMessage({type:'EV_OPEN_MANAGEMENT'});if(!r?.ok)throw Error(r?.error||'Unable to open management.');}catch(e){put('uploadNote',e.message);}};
$('resumeLink').onclick=()=>portalView('resume');
