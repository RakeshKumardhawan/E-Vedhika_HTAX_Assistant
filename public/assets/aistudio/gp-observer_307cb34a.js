(() => {
  'use strict';
  // Never infer GP from a collector, assessment, credentials, or receipt.
  // Only the visible authenticated office header is read. Cross-tab values
  // are display hints; they cannot authorize payment or establish live GP.
  if(location.origin!=='https://epanchayat.telangana.gov.in'||window.top!==window)return;
  const isHome=/^\/deptLoginVerified\/?$/i.test(location.pathname);
  const CAPTURE='evCapturedGP';
  let lastPublished='',cleared=false,writing=false;
  function clearCapture(){
    if(cleared)return;cleared=true;lastPublished='';
    try{
      EVExtras.forgetGP(sessionStorage);
      sessionStorage.removeItem('evPortalLastSeenGP');
      chrome.storage.local.remove([CAPTURE,'evBookCaptureV1']).catch(()=>{cleared=false;});
    }catch{}
  }
  async function publish(actual){
    if(!isHome||document.visibilityState==='hidden'||writing)return;
    const id=actual.code+'|'+EVExtras.gpName(actual.name);
    if(lastPublished===id)return;
    writing=true;
    try{
      const existing=(await chrome.storage.local.get(CAPTURE))[CAPTURE];
      const sameGP=existing&&existing.code===actual.code;
      const keep=sameGP?existing:{};
      const hint={...keep,code:actual.code,name:actual.name,seenAt:Date.now(),source:'home-auto'};
      const patch={[CAPTURE]:hint};
      if(!sameGP)patch.evBookCaptureV1=null;
      await chrome.storage.local.set(patch);
      lastPublished=id;cleared=false;
      EVExtras.rememberGP(sessionStorage,hint,hint.seenAt,'home-auto');
    }catch{}finally{writing=false;}
  }
  function scan(){
    const result=EVExtras.inspect(document);
    if(result.conflict){EVExtras.forgetGP(sessionStorage);if(isHome&&document.visibilityState!=='hidden')clearCapture();return;}
    if(result.actual){
      EVExtras.rememberGP(sessionStorage,result.actual,Date.now(),isHome?'home-auto':undefined);
      // Automatic and silent; no capture popup, no auto-navigation.
      if(isHome)void publish(result.actual);
      return;
    }
    if(!isHome&&!/deptLoginVerified/i.test(location.pathname)&&/(?:^|\/)(?:userlogin|adminlogin|loginjsp|logout|signout)(?:\.do|\b)/i.test(location.pathname)){
      EVExtras.forgetGP(sessionStorage);if(document.visibilityState!=='hidden')clearCapture();
    }
  }

  document.addEventListener('click',e=>{
    const a=e.target?.closest?.('a,button,input[type="submit"],input[type="button"]');
    if(!a)return;
    const txt=(a.textContent||a.value||a.href||'').toLowerCase();
    if(/logout|log\s*out|sign\s*out|signout/.test(txt)){
      cleared=false;clearCapture();
    }
  },true);

  scan();
  let n=0;
  const timer=setInterval(()=>{scan();if(++n>=24)clearInterval(timer);},2500);
  window.addEventListener('focus',scan);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')scan();});
  window.addEventListener('pageshow',scan);
  window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
})();
