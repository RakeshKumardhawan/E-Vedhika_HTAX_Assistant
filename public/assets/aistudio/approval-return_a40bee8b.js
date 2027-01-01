(() => {
  'use strict';
  const key='evAfterApproval',base='/htax/HTAX/';
  const page=location.pathname.slice(base.length);
  const isUpdatePage=/^haprovupdate\.do$/i.test(page);
  let marker=null;
  try{marker=JSON.parse(sessionStorage.getItem(key));}catch{}
  if(marker)sessionStorage.removeItem(key);

  const age=marker?Date.now()-marker.at:Infinity;
  const validMarker=marker&&Number.isFinite(age)&&age>=0&&age<=180000&&marker.activation===(sessionStorage.getItem('evedhikaTabActivation')||'');
  const panelOpen=sessionStorage.getItem('evedhikaAssistantPanelMode')==='open';
  const onApprovalScreen=sessionStorage.getItem('evedhikaAssistantScreen')==='approval';
  const autoApprove=sessionStorage.getItem('evContinuousAutoApprove')!=='0';

  if(['aprovcolljsp.do','htaxapprovcoll.do'].includes(page)){
    if(validMarker&&panelOpen&&onApprovalScreen)globalThis.evApprovalReturn=true;
    return;
  }
  if(!document.body||document.querySelector('input[type=password]')||/login|logout|signout/i.test(page)||['addRcptBookEntry.do','htaxfieldcoll.do','addfieldcoll.do','fieldcolentry.do','bcremittjsp.do','bcremitcoll.do'].includes(page))return;

  const text=String(document.body.innerText||'').replace(/\s+/g,' ');
  const approvedMatch=text.match(/Records\s+Approved\s+(\d+)\s*\.\s*Records\s+Pending\s+(\d+)/i);
  const allApproved=!!approvedMatch&&Number(approvedMatch[1])>0&&Number(approvedMatch[2])===0;

  if(!isUpdatePage&&(!validMarker||!panelOpen||!onApprovalScreen))return;

  async function goRemittanceNow(){
    const state=(await chrome.storage.local.get('evedhikaHTAXPlan1')).evedhikaHTAXPlan1||{};
    const g=EVExtras.inspect(document);
    if(state.pendingSave||state.recheck?.running||g.conflict||!EVExtras.compareGP(state,g.actual).ok)throw Error('Check active GP or unfinished entries.');
    sessionStorage.setItem('evedhikaAssistantScreen','remittance');
    sessionStorage.setItem('evedhikaAssistantPanelMode','open');
    sessionStorage.setItem('evedhikaAssistantPanelOpenOnce','1');
    location.assign(base+'bcremittjsp.do');
  }

  // If on haprovupdate.do and all records approved (Records Approved > 0, Records Pending 0) with Auto-Approval ON, redirect automatically
  if(isUpdatePage&&allApproved&&autoApprove&&(panelOpen||validMarker)){
    const banner=document.createElement('div');
    banner.style.cssText='position:fixed;bottom:14px;right:14px;z-index:2147483647;font:13px/1.5 "Segoe UI",system-ui,sans-serif;color:#fff;background:linear-gradient(120deg,#0f4c3a,#156c52);border:1px solid #48b892;border-radius:14px;padding:14px 16px;width:280px;box-shadow:0 8px 24px #0d3a2c38';
    banner.innerHTML='<b>E-Vedhika · Approval Confirmed</b><p style="margin:6px 0 0;font-size:12px">Records Approved: '+approvedMatch[1]+' (Pending: 0). Opening Bill Collector Remittance…</p>';
    document.body.appendChild(banner);
    setTimeout(()=>{goRemittanceNow().catch(()=>{banner.remove();});},700);
    return;
  }

  const box=document.createElement('div');
  box.style.cssText='position:fixed;bottom:14px;right:14px;z-index:2147483647';
  const root=box.attachShadow({mode:'closed'});
  root.innerHTML='<style>section{font:13px/1.5 "Segoe UI",system-ui,sans-serif;color:#17324c;background:white;border:1px solid #bdd5e5;border-radius:14px;padding:14px;width:270px;box-shadow:0 4px 16px #17324c24}button{cursor:pointer;border:0;border-radius:8px;padding:9px;width:100%;color:#fff;background:#135a91;font-weight:600}#hide{float:right;width:auto;background:white;color:#17324c;padding:2px 6px}p{margin:8px 0}</style><section><button id="hide" aria-label="Hide">×</button><b>E-Vedhika · Tax Approval</b><p>'+(approvedMatch?'Records Approved '+approvedMatch[1]+', Pending '+approvedMatch[2]+'. ':'')+'Check the portal result. Continue to Remittance.</p><button id="next">Approval completed → Remittance</button></section>';
  root.getElementById('hide').onclick=()=>box.remove();
  root.getElementById('next').onclick=async()=>{
    try{await goRemittanceNow();}
    catch{root.querySelector('p').textContent='Check your active GP and unfinished entries before continuing.';}
  };
  document.body.appendChild(box);
  (()=>{
    const h=root.querySelector('b');
    if(!h)return;
    h.style.display='inline-block';h.style.cursor='move';h.style.userSelect='none';
    let drag=false,sx=0,sy=0,sl=0,st=0;
    h.addEventListener('pointerdown',e=>{
      drag=true;
      const r=box.getBoundingClientRect();
      sl=r.left;st=r.top;sx=e.clientX;sy=e.clientY;
      box.style.left=sl+'px';box.style.top=st+'px';box.style.right='auto';box.style.bottom='auto';
      try{h.setPointerCapture(e.pointerId);}catch{}
      e.preventDefault();
    });
    window.addEventListener('pointermove',e=>{
      if(!drag)return;
      const maxX=Math.max(0,window.innerWidth-box.offsetWidth);
      const maxY=Math.max(0,window.innerHeight-box.offsetHeight);
      box.style.left=Math.min(maxX,Math.max(0,sl+(e.clientX-sx)))+'px';
      box.style.top=Math.min(maxY,Math.max(0,st+(e.clientY-sy)))+'px';
    });
    window.addEventListener('pointerup',e=>{
      if(!drag)return;drag=false;
      try{h.releasePointerCapture(e.pointerId);}catch{}
    });
  })();
})();
