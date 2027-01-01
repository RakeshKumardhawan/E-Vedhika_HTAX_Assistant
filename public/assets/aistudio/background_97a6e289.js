'use strict';
importScripts('audit.js','management.js');
const KEY='evedhikaHTAXPlan1',ARCHIVE='evedhikaGPArchive1',LEASE='evedhikaRecheckMonitorLease',STOP='evedhikaRecheckStopRequest',SHOW='evedhikaMonitorShow';
// Keep local workspace writes and resets in one queue, independent of the tab origin.
// A stale document cannot restore old data after a reset or GP switch.
let writes=Promise.resolve();
function enqueue(work){
  const task=writes.then(work);
  writes=task.catch(()=>{});
  return task;
}
const activation=s=>s?.activationId||'';
const unfinished=s=>!!(s?.recheck&&!s.recheck.finished&&!s.recheck.stopped);
function portalSender(sender){return sender.id===chrome.runtime.id&&!!sender.tab&&sender.frameId===0&&sender.url?.startsWith('https://epanchayat.telangana.gov.in/htax/HTAX/');}
function monitorSender(sender){return sender.id===chrome.runtime.id&&sender.url===chrome.runtime.getURL('monitor.html');}
async function commit(message){
  const data=await chrome.storage.local.get(KEY),current=data[KEY];
  if(activation(current)!==message.expectedActivation)throw new Error('Active GP changed or was reset. Refresh the HTAX tab.');
  const revision=Number(current?.writeRevision)||0;
  if(message.expectedRevision!==revision)throw Error('Workspace changed in another tab. Refresh before continuing; no Save sent.');
  const next=message.state;
  if(!next||!Array.isArray(next.rows))throw new Error('Invalid workspace data.');
  next.writeRevision=revision+1;
  if(message.mode==='switch'){
    if(current?.pendingSave||unfinished(current)||current?.recheck?.repairing)throw new Error('Verify pending Save or stop the current recheck before switching GP.');
    if(!Array.isArray(message.archives)||!activation(next)||activation(next)===activation(current))throw new Error('Invalid GP switch.');
    await chrome.storage.local.set({[KEY]:next,[ARCHIVE]:message.archives,[LEASE]:null,[STOP]:null,[SHOW]:null});
  }else{
    if(activation(next)!==activation(current))throw new Error('Invalid workspace version.');
    const pending=next.pendingSave,prior=current?.pendingSave;
    if(prior&&pending&&prior.token!==pending.token)throw Error('Another Save is pending. Verify the official result before continuing.');
    if(pending&&!prior){
      const row=current?.rows?.[current.index];
      if(!row||row.done||row.held||row.asmt!==pending.asmt||row.receipt!==pending.receipt||HTAXTools.usedReceipt(current,pending.receipt,pending.book).length)throw Error('Duplicate or changed receipt detected. No Save sent.');
    }
    await chrome.storage.local.set({[KEY]:next});
  }
  return {ok:true,writeRevision:next.writeRevision};
}
const managementSender=sender=>sender.id===chrome.runtime.id&&[chrome.runtime.getURL('management.html'),chrome.runtime.getURL('management.html')+'#validation'].includes(sender.url);
async function signature(data){
  const bytes=new TextEncoder().encode(JSON.stringify([data[KEY]||null,data[ARCHIVE]||[]]));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}
async function managementSnapshot(){
  const data=await chrome.storage.local.get([KEY,ARCHIVE]);
  return {ok:true,active:data[KEY]||null,archives:data[ARCHIVE]||[],signature:await signature(data)};
}
async function restoreBackup(message){
  const data=await chrome.storage.local.get([KEY,ARCHIVE]);
  if(await signature(data)!==message.expectedSignature)throw Error('Local data changed after preview. Review the current state and preview the backup again.');
  if(HTAXTools.blocked(data[KEY]))throw Error('Stop the recheck and verify any pending Save before restoring a backup.');
  const backup=HTAXTools.decodeBackup(message.backup);
  function activate(state){
    state.activationId=crypto.randomUUID();
    if(!state.workspaceId)state.workspaceId=crypto.randomUUID();
    if(state.recheck)state.recheck.token=crypto.randomUUID();
    return state;
  }
  const next=activate(backup.active),archives=backup.archives.map(x=>({...x,state:activate(x.state)}));
  await chrome.storage.local.set({[KEY]:next,[ARCHIVE]:archives,[LEASE]:null,[STOP]:null,[SHOW]:null});
  return {ok:true};
}
async function adoptRecheck(message){
  const data=await chrome.storage.local.get(KEY),current=data[KEY],r=current?.recheck;
  if(activation(current)!==message.expectedActivation||r?.token!==message.token||!HTAXTools.unfinished(current)||current.pendingSave||r.repairing)throw Error('Recheck state changed. Refresh and review before resuming.');
  // New activation and token stop all old documents; no automatic payment or navigation.
  const next={...current,activationId:crypto.randomUUID(),recheck:{...r,token:crypto.randomUUID(),running:false,manualPaused:true}};
  delete next.opened;
  await chrome.storage.local.set({[KEY]:next,[LEASE]:null,[STOP]:null,[SHOW]:null});
  return {ok:true,activationId:next.activationId,token:next.recheck.token};
}
async function resetAll(){
  const data=await chrome.storage.local.get(KEY);
  // Do not erase the only record of an unverified collection submission.
  if(data[KEY]?.pendingSave)throw new Error('A collection Save is awaiting verification. Check the portal result before resetting.');
  const id=crypto.randomUUID();
  const next={activationId:id,resetId:id,rows:[],index:0,settings:{collector:'',book:'',date:''}};
  // One atomic update replaces all assistant-owned stored records and transient controls.
  await chrome.storage.local.set({[KEY]:next,[ARCHIVE]:[],[LEASE]:null,[STOP]:null,[SHOW]:null,evCapturedGP:null,evBookCaptureV1:null});
  return {ok:true,state:next};
}
// The extension toolbar icon controls the on-page assistant. The Chrome side
// panel is only opened by the explicitly requested Recheck Monitor command.
function configureToolbar(){return chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:false}).catch(()=>{});}
configureToolbar();
chrome.runtime.onInstalled?.addListener(()=>{configureToolbar();});
// A rapid second click opens the Assistant without toggling it back off.
const pendingToolbarClicks=new Map();
const DOUBLE_CLICK_MS=400;
chrome.action.onClicked.addListener(tab=>{
  if(tab?.id==null)return;
  const prior=pendingToolbarClicks.get(tab.id);
  if(prior){
    clearTimeout(prior);
    pendingToolbarClicks.delete(tab.id);
    void runToolbarAction(tab,true);
    return;
  }
  const timer=setTimeout(()=>{
    pendingToolbarClicks.delete(tab.id);
    void runToolbarAction(tab,false);
  },DOUBLE_CLICK_MS);
  pendingToolbarClicks.set(tab.id,timer);
});
async function runToolbarAction(tab,openOnly){
  if(chrome.sidePanel.close&&Number.isInteger(tab.windowId)){
    try{await chrome.sidePanel.close({windowId:tab.windowId});}catch{}
  }
  let title='E-Vedhika HTAX Assistant — click to open or hide';
  let delivered=false;
  try{
    const response=await chrome.tabs.sendMessage(tab.id,{type:'EV_TOGGLE_ASSISTANT',openOnly},{frameId:0});
    if(response?.ok){
      delivered=true;
      title=response.hidden?'E-Vedhika — click or double-click to open Assistant':'E-Vedhika — click to hide; double-click to keep open';
    }
  }catch{}
  if(!delivered){
    try{
      const frames=await chrome.webNavigation?.getAllFrames?.({tabId:tab.id});
      if(Array.isArray(frames)){
        for(const fr of frames){
          if(fr.frameId===0)continue;
          try{
            const r=await chrome.tabs.sendMessage(tab.id,{type:'EV_TOGGLE_ASSISTANT',openOnly},{frameId:fr.frameId});
            if(r?.ok){delivered=true;break;}
          }catch{}
        }
      }
    }catch{}
  }
  if(!delivered){
    title='Opening E-Vedhika Monitor…';
    try{if(tab?.windowId!=null)await chrome.sidePanel.open({windowId:tab.windowId});}catch{}
  }
  try{await chrome.action.setTitle({tabId:tab.id,title});}catch{}
}
chrome.runtime.onMessage.addListener((message,sender,respond)=>{
  if(message?.type==='EV_BG_PING'&&portalSender(sender)){
    respond({ok:true,ts:Date.now()});return true;
  }

  if(message?.type==='EV_NOTIFY'&&portalSender(sender)){
    const title=String(message.title||'E-Vedhika HTAX Assistant').slice(0,120);
    const body=String(message.body||'').slice(0,500);
    if(chrome.notifications?.create){
      chrome.notifications.create('ev-htax-'+Date.now(),{
        type:'basic',
        iconUrl:chrome.runtime.getURL('icon-128.png'),
        title,
        message:body,
        priority:2
      },()=>respond({ok:!chrome.runtime.lastError}));
    }else{
      respond({ok:false,error:'Notifications unavailable'});
    }
    return true;
  }
  if(message?.type==='EV_OPEN_AUDIT_DASHBOARD'&&portalSender(sender)){
    chrome.tabs.create({url:chrome.runtime.getURL('audit-dashboard.html')}).then(()=>respond({ok:true}),e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_OPEN_COLLECTION_HISTORY'&&portalSender(sender)){
    chrome.tabs.create({url:chrome.runtime.getURL('history.html')}).then(()=>respond({ok:true}),e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_OPEN_MANAGEMENT'&&(portalSender(sender)||monitorSender(sender))){
    chrome.tabs.create({url:chrome.runtime.getURL('management.html')+(message.view==='validation'?'#validation':'')}).then(()=>respond({ok:true}),e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_MANAGEMENT_GET'&&managementSender(sender)){
    enqueue(managementSnapshot).then(respond,e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_RESTORE_BACKUP'&&managementSender(sender)){
    enqueue(()=>restoreBackup(message)).then(respond,e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_ADOPT_RECHECK'&&portalSender(sender)){
    enqueue(()=>adoptRecheck(message)).then(respond,e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_OPEN_TAX_DEMO'&&(portalSender(sender)||monitorSender(sender))){
    chrome.tabs.create({url:chrome.runtime.getURL('demo.html')}).then(()=>respond({ok:true}),e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_OPEN_RECHECK_MONITOR'&&portalSender(sender)){
    chrome.sidePanel.open({windowId:sender.tab.windowId}).then(()=>respond({ok:true}),e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_COMMIT_WORKSPACE'&&portalSender(sender)){
    enqueue(()=>commit(message)).then(respond,e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
  if(message?.type==='EV_RESET_ALL'&&(portalSender(sender)||monitorSender(sender))){
    enqueue(resetAll).then(respond,e=>respond({ok:false,error:String(e.message||e)}));return true;
  }
});


const activeAutoPorts = new Map();
chrome.runtime.onConnect?.addListener(port => {
  if (port.name !== 'ev-bg-keepalive') return;
  const tabId = port.sender?.tab?.id;
  if (tabId != null) activeAutoPorts.set(tabId, port);
  port.onMessage.addListener(msg => {
    if (msg?.type === 'PING') {
      try { port.postMessage({ type: 'PONG', ts: Date.now() }); } catch {}
    }
  });
  port.onDisconnect.addListener(() => {
    if (tabId != null && activeAutoPorts.get(tabId) === port) activeAutoPorts.delete(tabId);
  });
});

setInterval(() => {
  for (const [tabId, port] of activeAutoPorts.entries()) {
    try {
      port.postMessage({ type: 'TICK', ts: Date.now() });
    } catch {
      activeAutoPorts.delete(tabId);
    }
  }
}, 750);
