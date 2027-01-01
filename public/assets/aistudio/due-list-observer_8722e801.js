(() => {
  'use strict';
  if(window.top!==window)return;
  if(!/\/htax\/HTAX\/htaxcollTop20\.do$/i.test(location.pathname))return;
  const D=globalThis.EVDueList;
  if(!D)return;
  let lastSig='',busy=false;

  async function scan(){
    if(busy||document.visibilityState==='hidden')return;
    busy=true;
    try{
      const data=D.read(document);
      if(!data.rows.length)return;
      const sig=data.meta.gp+'|'+data.rows.length+'|'+data.rows[0].asmt+'|'+data.rows.at(-1).asmt;
      if(sig===lastSig)return;
      lastSig=sig;
      await chrome.storage.local.set({[D.KEY]:data});
    }catch{}finally{busy=false;}
  }

  scan();
  setTimeout(scan,1000);
  setTimeout(scan,3000);
  document.addEventListener('DOMContentLoaded',scan);
  window.addEventListener('load',scan);
})();
