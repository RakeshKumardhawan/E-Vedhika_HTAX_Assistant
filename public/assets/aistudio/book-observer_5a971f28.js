(()=>{
'use strict';
const B=globalThis.EVBookCapture;
const isHomePath=p=>/^\/deptLoginVerified(?:;[^/]*)?\/?$/i.test(p||'');
const isTop=window.top===window;
let topHome=false;
try{topHome=isHomePath(window.top.location.pathname);}catch{}
const home=isHomePath(location.pathname)||(topHome&&!isTop);
if(!isTop&&!home)return;

if(!home&&!isHomePath(location.pathname)&&/(?:^|\/)(?:userlogin|adminlogin|loginjsp|logout|signout)(?:\.do|\b)/i.test(location.pathname)){
  try{
    EVExtras.forgetGP(sessionStorage);
    chrome.storage.local.remove(['evCapturedGP','evBookCaptureV1']).catch(()=>{});
  }catch{}
}


function isPrimaryRenderFrame(){
  if(isTop){
    return !(document.body && document.body.tagName === 'FRAMESET');
  }
  try{
    const topDoc=window.top.document;
    const frames=[...topDoc.querySelectorAll('frame,iframe')];
    let bestDoc=null, bestArea=0;
    for(const f of frames){
      try{
        const d=f.contentDocument;
        if(!d||!d.body||d.body.tagName==='FRAMESET')continue;
        const r=f.getBoundingClientRect();
        const area=r.width*r.height;
        if(area>bestArea){bestArea=area;bestDoc=d;}
      }catch{}
    }
    if(bestDoc)return bestDoc===document;
    const rect=frameElement?.getBoundingClientRect?.();
    return rect ? (rect.width>=500 && rect.height>=300) : true;
  }catch{return true;}
}

function purgeDuplicateCards(keepHost){
  const docs=[document];
  try{if(window.top&&window.top!==window&&!docs.includes(window.top.document))docs.push(window.top.document);}catch{}
  for(const d of [...docs]){
    try{for(const f of d.querySelectorAll('frame,iframe')){if(f.contentDocument&&!docs.includes(f.contentDocument))docs.push(f.contentDocument);}}catch{}
  }
  for(const d of docs){
    try{
      for(const el of d.querySelectorAll('#ev-office-capture')){
        if(el!==keepHost)el.remove();
      }
    }catch{}
  }
}

let card,hidden=false,busy=false,last='',timer;

function mountTarget(){
 const docs=[document];
 if(document.body&&document.body.tagName!=='FRAMESET')return document.body;
 let bestDoc=null,bestArea=0;
 for(const f of document.querySelectorAll('frame,iframe')){
  try{
   const d=f.contentDocument;
   if(!d||!d.body||d.body.tagName==='FRAMESET')continue;
   const r=f.getBoundingClientRect();
   const area=r.width*r.height;
   if(area>bestArea){bestArea=area;bestDoc=d;}
  }catch{}
 }
 return bestDoc?.body||document.documentElement;
}

function inspectHome(){
 const result=EVExtras.inspect(document);
 if(result.actual||result.conflict||!home)return result;
 const docs=[document];
 for(const d of docs){
  if(docs.length<12)for(const f of d.querySelectorAll('frame,iframe')){try{if(f.contentDocument&&!docs.includes(f.contentDocument))docs.push(f.contentDocument);}catch{}}
 }
 const hits=[];
 for(const d of docs){
  for(const tr of d.querySelectorAll('tr')){
   if(tr.cells.length<3)continue;
   const line=Array.from(tr.cells,c=>String(c.innerText||c.textContent||'').trim()).join(' ').replace(/[|\u00a0]+/g,' ').replace(/\s+/g,' ').trim();
   if(line.length>650||!/^Office\s*(ID|Code)\b/i.test(line))continue;
   const found=EVExtras.identity(line);
   if(found)hits.push(found);
  }
 }
 if(!hits.length)return result;
 if(hits.some(x=>x.code!==hits[0].code||EVExtras.gpName(x.name)!==EVExtras.gpName(hits[0].name)))return {actual:null,conflict:true};
 return {actual:hits[0],conflict:false};
}

function show(gp,data,issue=''){
 if(!home||hidden||!isPrimaryRenderFrame())return;
 const container=mountTarget();
 if(!container)return;
 if(!card||!card.host.isConnected){
  const existing=container.querySelector('#ev-office-capture');
  if(existing)existing.remove();
  const host=document.createElement('div');
  host.id='ev-office-capture';
  host.style.cssText='all:initial!important;position:fixed!important;right:16px!important;bottom:16px!important;display:block!important;visibility:visible!important;z-index:2147483647!important';
  card=host.attachShadow({mode:'closed'});
  card.innerHTML='<style>section{font:13px/1.45 "Segoe UI",system-ui,sans-serif;color:#193957;background:#fff;padding:14px;width:min(305px,calc(100vw - 40px));border:1px solid #bfd6ea;border-radius:14px;box-shadow:0 8px 28px #1234562e}button{cursor:pointer;font:inherit;font-weight:600;background:#16598c;border:0;padding:9px 10px;border-radius:8px;width:100%;color:#fff;transition:filter .15s}button:hover:not(:disabled){filter:brightness(1.07)}#close{float:right;width:auto;background:transparent;color:#456;padding:0 6px;font-size:17px;line-height:1}p{margin:8px 0}#gp{font-weight:700;color:#0f3a60;font-size:13px}#book{white-space:pre-line;max-height:145px;overflow:auto;background:#edf6fc;border:1px solid #d5e8f7;padding:9px 10px;border-radius:9px;font-size:12px;line-height:1.5;color:#1c4468}#note{font-size:11px;color:#8a4b10;margin-top:4px}#note:empty{display:none}</style><section><button id="close" aria-label="Hide">×</button><strong id="heading" style="color:#16598c;font-size:13px">E-Vedhika · Home Capture</strong><p id="gp"></p><div id="book"></div><div style="display:grid;gap:6px;margin-top:9px"><button id="masters" style="background:#e8f3fc;color:#135282;border:1px solid #c3ddf2">View Masters (Book &amp; BC) ↗</button><button id="saveOnly" style="background:#0b7a58;color:#fff">✓ Save &amp; Lock Captured Data</button><button id="open">Capture GP &amp; Open Tax Entry</button><button id="retry" style="background:#f7fafd;color:#275882;border:1px solid #d6e4f0;padding:6px">↻ Re-scan Screen (No Reload)</button></div><p id="note" role="status"></p></section>';
  card.getElementById('retry').onclick=()=>{card.getElementById('note').textContent='Scanning current screen…';last='';scan();};
  card.getElementById('saveOnly').onclick=async()=>{
   const note=card.getElementById('note');
   try{
    const id=inspectHome().actual;
    if(!id)throw Error('GP banner not detected on screen.');
    const stored=await chrome.storage.local.get([B.key,'evCapturedGP','evedhikaHTAXPlan1']);
    const cached=B.validCache(stored[B.key],id);
    const list=cached?B.items(cached):[];
    const activeBook=list[0]||null;
    const prev=stored.evCapturedGP&&stored.evCapturedGP.code===id.code?stored.evCapturedGP:{};
    const hint={
      ...prev,
      code:id.code,
      name:id.name,
      seenAt:Date.now(),
      source:'home-locked',
      locked:true,
      ...(activeBook?{
        collectorCode:activeBook.number||prev.collectorCode||'',
        collectorName:activeBook.name||prev.collectorName||'',
        bookNo:activeBook.book||prev.bookNo||'',
        rangeFirst:activeBook.first||prev.rangeFirst||'',
        rangeLast:activeBook.final||prev.rangeLast||'',
        lastUsed:activeBook.used||prev.lastUsed||''
      }:{})
    };
    await chrome.storage.local.set({evCapturedGP:hint});
    EVExtras.rememberGP(sessionStorage,hint,hint.seenAt,'home-locked');
    const st=stored.evedhikaHTAXPlan1;
    if(st&&Array.isArray(st.rows)&&!st.pendingSave&&!st.recheck?.running){
      let changed=false;
      if(!st.gpOfficeCode){st.gpOfficeCode=id.code;changed=true;}
      if(!st.gpName){st.gpName=id.name;changed=true;}
      if(!st.settings)st.settings={collector:'',book:'',date:''};
      const colStr=hint.collectorCode||'';
      if(!st.settings.collector&&colStr){st.settings.collector=colStr;changed=true;}
      if(!st.settings.book&&hint.bookNo){st.settings.book=hint.bookNo;changed=true;}
      if(changed){
        st.writeRevision=(Number(st.writeRevision)||0)+1;
        await chrome.storage.local.set({evedhikaHTAXPlan1:st});
      }
    }
    note.style.color='#0b7a58';
    note.textContent='✓ Saved & Locked: '+id.name+' ('+id.code+')'+(hint.bookNo?' · Book '+hint.bookNo:'')+'. No refresh needed!';
   }catch(e){note.style.color='#9b3027';note.textContent=e.message;}
  };
  card.getElementById('masters').onclick=()=>window.open('/htax/viewPriMasterJsp.do','_blank','noopener');
  card.getElementById('close').onclick=()=>{hidden=true;host.remove();};
  card.getElementById('open').onclick=async()=>{
   const note=card.getElementById('note');
   try{
    const state=(await chrome.storage.local.get('evedhikaHTAXPlan1')).evedhikaHTAXPlan1||{};
    const id=inspectHome().actual;
    if(!id||id.code!==card.getElementById('gp').dataset.code)throw Error('GP changed. Refresh Home.');
    if(state.pendingSave||state.recheck?.running||state.recheck?.repairing||sessionStorage.getItem('evedhikaVerifiedBatchRun'))throw Error('Finish the active operation first.');
    const existingHint=(await chrome.storage.local.get('evCapturedGP')).evCapturedGP;
    const keepMeta=existingHint&&existingHint.code===id.code?existingHint:{};
    const hint={...keepMeta,code:id.code,name:id.name,seenAt:Date.now(),source:'home-auto'};
    await chrome.storage.local.set({evCapturedGP:hint});
    EVExtras.rememberGP(sessionStorage,id,hint.seenAt,'home-auto');
    sessionStorage.removeItem('evedhikaAutoPrepare');
    sessionStorage.setItem('evedhikaAssistantPanelMode','open');
    sessionStorage.setItem('evedhikaAssistantPanelOpenOnce','1');
    sessionStorage.setItem('evedhikaAssistantScreen','entry');
    if(state.activationId)sessionStorage.setItem('evedhikaTabActivation',state.activationId);
    location.assign('/htax/HTAX/addRcptBookEntry.do');
   }catch(e){note.textContent=e.message;}
  };
  purgeDuplicateCards(host);
  container.appendChild(host);
  (()=>{
    const h=card.getElementById('heading');
    if(!h)return;
    h.style.display='inline-block';h.style.cursor='move';h.style.userSelect='none';
    let drag=false,sx=0,sy=0,sl=0,st=0;
    h.addEventListener('pointerdown',e=>{
      drag=true;
      const r=host.getBoundingClientRect();
      sl=r.left;st=r.top;sx=e.clientX;sy=e.clientY;
      host.style.setProperty('left',sl+'px','important');
      host.style.setProperty('top',st+'px','important');
      host.style.setProperty('right','auto','important');
      host.style.setProperty('bottom','auto','important');
      try{h.setPointerCapture(e.pointerId);}catch{}
      e.preventDefault();
    });
    window.addEventListener('pointermove',e=>{
      if(!drag)return;
      const maxX=Math.max(0,window.innerWidth-host.offsetWidth);
      const maxY=Math.max(0,window.innerHeight-host.offsetHeight);
      host.style.setProperty('left',Math.min(maxX,Math.max(0,sl+(e.clientX-sx)))+'px','important');
      host.style.setProperty('top',Math.min(maxY,Math.max(0,st+(e.clientY-sy)))+'px','important');
    });
    window.addEventListener('pointerup',e=>{
      if(!drag)return;drag=false;
      try{h.releasePointerCapture(e.pointerId);}catch{}
    });
  })();
 }
 const id=card.getElementById('gp'),book=card.getElementById('book');
 card.getElementById('heading').textContent=gp?'E-Vedhika · GP & Book Capture':'E-Vedhika · Home Capture';
 card.getElementById('open').disabled=!gp;
 card.getElementById('open').style.opacity=gp?'1':'0.5';
 if(!gp){id.dataset.code='';id.textContent=issue||'Waiting for Office ID and GP name…';book.textContent='Refresh GP when the office banner appears.';return;}
 const changed=id.dataset.code!==gp.code;
 id.dataset.code=gp.code;id.textContent=gp.name+' · Office ID '+gp.code;
 if(issue)book.textContent=issue;
 else if(data!==undefined||changed)book.textContent=B?.describe(data)||'Open View Masters ↗ once to load Receipt Book & Bill Collector details.';
}

async function scan(){
 if(busy||document.visibilityState==='hidden')return;
 busy=true;
 let live=null;
 try{
  if(home&&(!card||!card.host.isConnected))show(null);
  const id=inspectHome();live=id.actual;
  if(id.conflict||home&&!live){show(null,null,id.conflict?'Conflicting GP details. Check portal Home.':'Office banner not detected yet.');return;}
  const gp=live||EVExtras.lastSeenGP(sessionStorage);
  const stored=await chrome.storage.local.get([B.key,'evCapturedGP']);
  const shared=EVExtras.validGPHint(stored.evCapturedGP);
  if(!gp&&!shared){if(home)show(live,null);return;}
  if(shared&&gp&&gp.code!==shared.code){
    last='';
    try{chrome.storage.local.remove(['evBookCaptureV1']).catch(()=>{});}catch{}
    if(id.actual)show(id.actual,null);
  }
  const office=gp||shared,old=B.validCache(stored[B.key],office);
  if(home)show(live||office,old);
  const all={people:[],books:[],forms:[],tableSeen:false,masterSeen:false};
  const docs=[document];
  try{if(window.top&&window.top!==window&&!docs.includes(window.top.document))docs.push(window.top.document);}catch{}
  for(const d of docs){
   if(docs.length<16)for(const f of d.querySelectorAll('frame,iframe')){try{if(f.contentDocument&&!docs.includes(f.contentDocument))docs.push(f.contentDocument);}catch{}}
   const part=B.read(d);
   for(const k of ['people','books','forms'])all[k].push(...part[k]);
   all.tableSeen||=part.tableSeen;all.masterSeen||=part.masterSeen;
  }
  const signature=office.code+JSON.stringify(all);
  let data=old;
  if(signature!==last&&(all.masterSeen||all.tableSeen||all.forms.length||all.people.length)){
   data={...B.combine(old,all,Date.now()),gp:office.code,name:office.name};
   await chrome.storage.local.set({[B.key]:data});last=signature;
  }
  if(home)show(live||office,data);
  if(office){
    const list=data?B.items(data):[];
    const activeBook=list[0]||null;
    const prev=shared&&shared.code===office.code?shared:{};
    const summaryHint={
      ...prev,
      code:office.code,
      name:office.name,
      seenAt:Date.now(),
      source:home?'home-auto':'portal-auto',
      ...(activeBook?{
        collectorCode:activeBook.number||prev.collectorCode||'',
        collectorName:activeBook.name||prev.collectorName||'',
        bookNo:activeBook.book||prev.bookNo||'',
        rangeFirst:activeBook.first||prev.rangeFirst||'',
        rangeLast:activeBook.final||prev.rangeLast||'',
        lastUsed:activeBook.used||prev.lastUsed||''
      }:{})
    };
    summaryHint.locked=true;
    const prevKey=JSON.stringify({...prev,seenAt:0,source:''});
    const nextKey=JSON.stringify({...summaryHint,seenAt:0,source:''});
    if(prevKey!==nextKey)await chrome.storage.local.set({evCapturedGP:summaryHint});
    EVExtras.rememberGP(sessionStorage,summaryHint,summaryHint.seenAt,summaryHint.source);
  }
 }catch(e){
   if(home)show(live,null,live?'Book details unavailable. GP capture is ready.':'Refresh the portal after reloading the extension.');
 }finally{busy=false;}
}

function schedule(){clearTimeout(timer);timer=setTimeout(scan,400);}
document.addEventListener('change',schedule,true);
window.addEventListener('focus',schedule);
window.addEventListener('pageshow',schedule);
document.addEventListener('load',e=>{if(/^(IFRAME|FRAME)$/.test(e.target?.tagName))schedule();},true);
if(home){
 show(null);
 chrome.runtime.onMessage.addListener((req,sender,reply)=>{
   if(req?.type!=='EV_TOGGLE_ASSISTANT'||sender.id!==chrome.runtime.id)return;
   if(!req.openOnly&&!hidden&&card?.host.isConnected){hidden=true;card.host.remove();}
   else{hidden=false;last='';show(null);scan();schedule();}
   reply({ok:true,hidden});
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
}
chrome.storage.onChanged.addListener((changes,area)=>{
 if(area!=='local'||busy)return;
 if(changes[B.key])schedule();
});
scan();setTimeout(scan,1200);setTimeout(scan,3500);
if(home)setInterval(scan,30000);

setInterval(()=>{
  if(!home||!isPrimaryRenderFrame()){
    try{document.querySelectorAll('#ev-office-capture').forEach(el=>el.remove());}catch{}
  }
},800);

})();
