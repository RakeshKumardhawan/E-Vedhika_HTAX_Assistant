(() => {
  'use strict';
  const BASE='/htax/HTAX/';
  const page=location.pathname.slice(BASE.length);
  const PAGES=['htaxarrregyearjsp.do','htaxArrRegyear.do','deletehtaxarrearsjsp.do','deletehtaxarrearsdetails.do','deletehtaxarrearsrecord.do'];
  if(!PAGES.includes(page))return;

  const Q_KEY='evArrearDeleteQueueV1';
  const RUN_KEY='evArrearDeleteRunV1';
  const YEAR_KEY='evArrearYearScanV1';

  const host=document.createElement('div');
  host.id='ev-arrear-helper';
  host.style.cssText='all:initial;position:fixed;right:14px;bottom:14px;z-index:2147483647';
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`
    <style>
      section{width:min(330px,calc(100vw - 28px));background:#fff;color:#17324c;border:1px solid #bfd6ea;border-radius:15px;box-shadow:0 10px 32px #12345633;font:12.5px/1.45 "Segoe UI",Arial,sans-serif;overflow:hidden}
      header{background:linear-gradient(120deg,#133c62,#195b94);color:#fff;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;font-weight:700}
      header button{all:unset;cursor:pointer;padding:2px 7px;border-radius:6px;background:#ffffff22}
      main{padding:12px;display:grid;gap:8px;background:#f6f9fc}
      .box{background:#fff;border:1px solid #dbe6f1;border-radius:10px;padding:9px 10px;font-size:11.5px}
      label{display:grid;gap:4px;font-size:11px;font-weight:600;color:#3d5b76}
      input,textarea{width:100%;box-sizing:border-box;padding:7px 8px;border:1px solid #c9d9e8;border-radius:8px;font:12px/1.4 "Segoe UI",Arial,sans-serif;color:#17324c;background:#fff}
      textarea{min-height:68px;resize:vertical}
      .row{display:flex;gap:6px}
      button{cursor:pointer;border:1px solid #c5d9ed;background:#fff;color:#194e7d;font:600 12px/1.3 "Segoe UI",Arial,sans-serif;padding:8px 10px;border-radius:8px;width:100%}
      button.primary{background:#1764b0;color:#fff;border-color:#1764b0}
      button.danger{background:#b42e34;color:#fff;border-color:#b42e34}
      .status{background:#eaf4ff;border:1px solid #cde2f7;color:#1a4f7c;padding:8px 10px;border-radius:8px;font-size:11.5px}
      .status.ok{background:#e9f8f1;border-color:#bce6d3;color:#0e6245}
    </style>
    <section>
      <header><span>E-Vedhika · Arrear Auto-Delete</span><button id="minBtn" title="Minimize">−</button></header>
      <main id="body">
        <div id="status" class="status">Ready</div>
        <div id="yearPanel" class="box" style="display:none">
          <b>Year Scan (2014 → Current)</b>
          <div class="row" style="margin-top:6px">
            <label>From<input id="yrFrom" value="2014" inputmode="numeric"></label>
            <label>To<input id="yrTo" value="2026" inputmode="numeric"></label>
          </div>
          <div class="row" style="margin-top:7px">
            <button class="primary" id="yrStart">Start Year Scan</button>
            <button id="yrStop">Stop</button>
          </div>
        </div>
        <div class="box">
          <b>Assessment Queue (from PDF / Demand)</b>
          <div class="row" style="margin:6px 0">
            <button id="pdfFetch" type="button">⚡ Auto-Detect PDF</button>
            <button id="pdfPickBtn" type="button">↑ PDF File</button>
            <input id="pdfFile" type="file" accept=".pdf" style="display:none">
          </div>
          <textarea id="asmtList" placeholder="Auto-detected or paste Asmt No list (e.g. 7, 33, 36, 42)"></textarea>
          <div class="row" style="margin-top:6px">
            <button class="primary" id="qStart">Start Auto-Delete</button>
            <button class="danger" id="qStop">Stop</button>
          </div>
          <button id="qOpenDelete" style="margin-top:6px">Open Delete Arrears Page ↗</button>
        </div>
      </main>
    </section>
  `;
  document.body.appendChild(host);


  // Anti-throttling port + Web Lock for background tab speed
  let evBgPort=null, evLockHeld=false;
  function acquireAntiThrottle(){
    if(!evLockHeld&&navigator.locks?.request){
      evLockHeld=true;
      navigator.locks.request('ev_arrear_anti_throttle',()=>new Promise(()=>{})).catch(()=>{evLockHeld=false;});
    }
    if(!evBgPort){
      try{
        evBgPort=chrome.runtime.connect({name:'ev-bg-keepalive'});
        evBgPort.onMessage.addListener(async msg=>{
          if(msg?.type!=='TICK')return;
          try{
            const {run,yr}=await loadQueue();
            if(yr?.running&&page==='htaxarrregyearjsp.do')runYearScan();
            else if(run&&page==='deletehtaxarrearsjsp.do')runDeleteSearch();
            else if(run&&page==='deletehtaxarrearsdetails.do')runDeleteDetails();
            else if(run&&page==='deletehtaxarrearsrecord.do'){const b=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(x=>!x.disabled&&/back/i.test(x.value||x.textContent));if(b)b.click();}
          }catch{}
        });
        evBgPort.onDisconnect.addListener(()=>{evBgPort=null;});
      }catch{evBgPort=null;}
    }
  }
  acquireAntiThrottle();

  setInterval(async()=>{
    try{
      const {q,run,yr}=await loadQueue();
      if(yr?.running&&page==='htaxarrregyearjsp.do')runYearScan();
      else if(run&&page==='deletehtaxarrearsjsp.do')runDeleteSearch();
      else if(run&&page==='deletehtaxarrearsdetails.do')runDeleteDetails();
    }catch{}
  },600);


  function makeDraggable(hostEl, handleEl){
    if(!hostEl||!handleEl)return;
    handleEl.style.cursor='move';
    handleEl.style.userSelect='none';
    let dragging=false,sx=0,sy=0,sl=0,st=0;
    handleEl.addEventListener('pointerdown',e=>{
      if(e.target&&e.target.closest('button,input,textarea,select,a'))return;
      dragging=true;
      const r=hostEl.getBoundingClientRect();
      sl=r.left; st=r.top; sx=e.clientX; sy=e.clientY;
      hostEl.style.left=sl+'px';
      hostEl.style.top=st+'px';
      hostEl.style.right='auto';
      hostEl.style.bottom='auto';
      try{handleEl.setPointerCapture(e.pointerId);}catch{}
      e.preventDefault();
    });
    window.addEventListener('pointermove',e=>{
      if(!dragging)return;
      const maxX=Math.max(0,window.innerWidth-hostEl.offsetWidth);
      const maxY=Math.max(0,window.innerHeight-hostEl.offsetHeight);
      const nx=Math.min(maxX,Math.max(0,sl+(e.clientX-sx)));
      const ny=Math.min(maxY,Math.max(0,st+(e.clientY-sy)));
      hostEl.style.left=nx+'px';
      hostEl.style.top=ny+'px';
    });
    window.addEventListener('pointerup',e=>{
      if(!dragging)return;
      dragging=false;
      try{handleEl.releasePointerCapture(e.pointerId);}catch{}
    });
  }

  makeDraggable(host, root.querySelector('header'));


  function syncRunFlag(isRunning){
    try{
      if(isRunning)document.documentElement.setAttribute('data-ev-arrear-run','1');
      else document.documentElement.removeAttribute('data-ev-arrear-run');
    }catch{}
  }
  chrome.storage.local.get([RUN_KEY],d=>syncRunFlag(!!d?.[RUN_KEY]));
  chrome.storage.onChanged?.addListener((changes,area)=>{
    if(area==='local'&&changes[RUN_KEY])syncRunFlag(!!changes[RUN_KEY].newValue);
  });

  const $=id=>root.getElementById(id);
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  let minimized=false;
  $('minBtn').onclick=()=>{minimized=!minimized;$('body').style.display=minimized?'none':'grid';$('minBtn').textContent=minimized?'+':'−';};

  function setStatus(txt,ok=false){$('status').textContent=txt;$('status').classList.toggle('ok',ok);}

  function parseAsmts(raw){
    const matches=String(raw||'').match(/\b\d{1,12}\b/g)||[];
    const seen=new Set(),out=[];
    for(const m of matches){
      if(Number(m)<=0||seen.has(m))continue;
      seen.add(m);out.push(m);
    }
    return out;
  }

  async function loadQueue(){
    const d=await chrome.storage.local.get([Q_KEY,RUN_KEY,YEAR_KEY]);
    const q=d[Q_KEY]||{rows:[],index:0};
    const run=!!d[RUN_KEY];
    const yr=d[YEAR_KEY]||null;
    if(q.rows?.length&&!$('asmtList').value)$('asmtList').value=q.rows.join(', ');
    return {q,run,yr};
  }


  function extractAsmtsLoose(text){
    const found=[];
    const seen=new Set();
    const add=v=>{if(/^\d{1,6}$/.test(v)&&Number(v)>0&&!seen.has(v)){seen.add(v);found.push(v);}};
    let m;
    // Match NIC Arrear Demand Register rows: SlNo (1..999) + AsmtNo + Owner/Name
    const rowRe=/(?:^|[\r\n\s])(\d{1,3})\s+(\d{1,6})\s+(?=[A-Za-z])/g;
    while((m=rowRe.exec(text))){
      const cand=m[2];
      if(!/^\d{2}[./-]\d{2}/.test(cand))add(cand);
    }
    const labelRe=/(?:Asmt\s*No|Assessment\s*No)[:\s#-]*(\d{1,6})/gi;
    while((m=labelRe.exec(text)))add(m[1]);
    if(!found.length){
      const lines=String(text||'').split(/\r?\n/);
      for(const line of lines){
        const parts=line.trim().split(/\s+/);
        if(parts.length>=3&&/^\d{1,3}$/.test(parts[0])&&/^\d{1,6}$/.test(parts[1])&&!/\d{2}\/\d{2}\/\d{4}/.test(line)){
          add(parts[1]);
        }
      }
    }
    return found;
  }

  async function mergeQueueAsmts(newList){
    if(!newList?.length)return [];
    const d=await chrome.storage.local.get([Q_KEY]);
    const prev=d[Q_KEY]||{rows:[],index:0};
    const seen=new Set();
    const merged=[];
    for(const x of [...(prev.rows||[]),...newList]){
      const v=String(x||'').trim();
      if(!v||seen.has(v))continue;
      seen.add(v);merged.push(v);
    }
    const token=prev.token||(String(Date.now())+'_'+Math.random().toString(36).slice(2,7));
    const nextQ={token,rows:merged,index:Math.min(Number(prev.index)||0,Math.max(0,merged.length-1))};
    await chrome.storage.local.set({[Q_KEY]:nextQ});
    $('asmtList').value=merged.join(', ');
    return merged;
  }

  async function autoDetectPdf(){
    try{
      if(navigator.clipboard?.readText){
        const clip=await navigator.clipboard.readText();
        const list=extractAsmtsLoose(clip);
        if(list.length){
          const merged=await mergeQueueAsmts(list);
          setStatus('✓ Auto-detected '+list.length+' Asmt Nos from clipboard (Queue total: '+merged.length+').',true);
          return;
        }
      }
    }catch{}
    const pageText=String(document.body?.innerText||'');
    const domList=extractAsmtsLoose(pageText);
    if(domList.length){
      const merged=await mergeQueueAsmts(domList);
      setStatus('✓ Auto-detected '+domList.length+' Asmt Nos (Queue total: '+merged.length+').',true);
      return;
    }
    setStatus('Chrome PDF viewer blocks direct JS read. Press Ctrl+A, Ctrl+C on the PDF, then click ⚡ Auto-Detect PDF (or click ↑ PDF File).');
  }

  $('pdfFetch').onclick=autoDetectPdf;
  $('pdfPickBtn').onclick=()=>{$('pdfFile').value='';$('pdfFile').click();};
  async function extractPdfTextWithInflate(buf){
    const bytes=new Uint8Array(buf);
    const latin=new TextDecoder('latin1').decode(bytes);
    const chunks=[latin];
    if(typeof DecompressionStream==='function'){
      const streamRe=/stream\r?\n([\s\S]*?)\r?\nendstream/g;
      let m;
      let count=0;
      while((m=streamRe.exec(latin))&&count<250){
        count++;
        const rawStr=m[1];
        const rawBytes=new Uint8Array(rawStr.length);
        for(let i=0;i<rawStr.length;i++)rawBytes[i]=rawStr.charCodeAt(i)&0xff;
        for(const fmt of ['deflate','deflate-raw']){
          try{
            const ds=new DecompressionStream(fmt);
            const writer=ds.writable.getWriter();
            writer.write(rawBytes);
            writer.close();
            const out=await new Response(ds.readable).arrayBuffer();
            const txt=new TextDecoder('latin1').decode(new Uint8Array(out));
            if(txt&&/[\x20-\x7e]{4,}/.test(txt)){chunks.push(txt);break;}
          }catch{}
        }
      }
    }
    const combined=chunks.join('\n');
    const tjParts=[];
    const litRe=/\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")/g;
    let tm;
    while((tm=litRe.exec(combined)))tjParts.push(tm[1].replace(/\\([()\\])/g,'$1'));
    const arrRe=/\[([\s\S]*?)\]\s*TJ/g;
    while((tm=arrRe.exec(combined))){
      const inner=tm[1];
      const subRe=/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
      let sm;
      const line=[];
      while((sm=subRe.exec(inner)))line.push(sm[1].replace(/\\([()\\])/g,'$1'));
      if(line.length)tjParts.push(line.join(''));
    }
    return combined+'\n'+tjParts.join('\n');
  }

  $('pdfFile').onchange=async()=>{
    const f=$('pdfFile').files?.[0];
    if(!f)return;
    setStatus('Reading PDF '+f.name+'…');
    try{
      const buf=await f.arrayBuffer();
      const extractedText=await extractPdfTextWithInflate(buf);
      let list=extractAsmtsLoose(extractedText);
      if(!list.length){
        // Fallback: look for NIC register triples (SlNo AsmtNo Name) in decoded text
        const seen=new Set();
        const re=/\b(\d{1,3})\s+(\d{1,6})\s+[A-Za-z]{2,}/g;
        let m;
        while((m=re.exec(extractedText))){
          const v=m[2];
          if(Number(v)>0&&!seen.has(v)){seen.add(v);list.push(v);}
        }
      }
      if(!list.length)return setStatus('Could not read Asmt Nos from '+f.name+' (scanned image PDF). Press Ctrl+A, Ctrl+C on PDF & click ⚡ Auto-Detect PDF.');
      const merged=await mergeQueueAsmts(list);
      setStatus('✓ Extracted '+list.length+' Asmt Nos from '+f.name+' (Total: '+merged.length+').',true);
    }catch(e){setStatus('Could not read PDF file. Press Ctrl+A, Ctrl+C on PDF & click ⚡ Auto-Detect PDF.');}
  };

  $('qOpenDelete').onclick=()=>location.assign(BASE+'deletehtaxarrearsjsp.do');
  $('qStop').onclick=async()=>{syncRunFlag(false);
    await chrome.storage.local.set({[RUN_KEY]:false});setStatus('Auto-Delete stopped.');};
  $('yrStop').onclick=async()=>{await chrome.storage.local.remove(YEAR_KEY);setStatus('Year scan stopped.');};

  $('asmtList').addEventListener('paste',()=>{
    setTimeout(async()=>{
      const raw=$('asmtList').value;
      if(/Sl\s*No|Arrear\s*Demand|Owner/i.test(raw)){
        const extracted=extractAsmtsLoose(raw);
        if(extracted.length){
          const merged=await mergeQueueAsmts(extracted);
          setStatus('✓ Extracted '+extracted.length+' Asmt Nos from pasted register (Total: '+merged.length+').',true);
        }
      }
    },40);
  });

  $('qStart').onclick=async()=>{
    const list=parseAsmts($('asmtList').value);
    if(!list.length)return setStatus('Enter at least one Asmt No.');
    const token=String(Date.now())+'_'+Math.random().toString(36).slice(2,7);
    syncRunFlag(true);
    await chrome.storage.local.set({[Q_KEY]:{token,rows:list,index:0},[RUN_KEY]:true});
    setStatus('Queue saved ('+list.length+' assessments). Starting…',true);
    if(page!=='deletehtaxarrearsjsp.do')location.assign(BASE+'deletehtaxarrearsjsp.do');
    else runDeleteSearch();
  };

  $('yrStart').onclick=async()=>{
    const from=Number($('yrFrom').value)||2014;
    const to=Number($('yrTo').value)||new Date().getFullYear();
    const years=[];
    for(let y=from;y<=to;y++)years.push(String(y));
    await chrome.storage.local.set({[YEAR_KEY]:{years,index:0,running:true}});
    runYearScan();
  };

  async function runYearScan(){
    if(page!=='htaxarrregyearjsp.do')return;
    const d=await chrome.storage.local.get(YEAR_KEY);
    const yr=d[YEAR_KEY];
    if(!yr?.running)return;
    const idx=Number(yr.index)||0;
    const curYr=yr.years[idx];
    if(!curYr){await chrome.storage.local.remove(YEAR_KEY);return setStatus('Year scan complete (2014 → '+$('yrTo').value+').',true);}

    const visibleInput=el=>el instanceof HTMLInputElement&&['text','number','tel',''].includes(el.type)&&!el.disabled&&!el.readOnly&&el.getClientRects().length>0;
    const textInputs=[...document.querySelectorAll('input')].filter(visibleInput);
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;

    const setField=(el,val)=>{
      if(!el)return;
      el.focus();
      if(setter)setter.call(el,String(val));
      else el.value=String(val);
      for(const ev of ['input','change','keyup','blur'])el.dispatchEvent(new Event(ev,{bubbles:true}));
    };

    const asmtRadio=document.querySelector('input[type="radio"][value*="asmt" i],input[type="radio"][id*="asmt" i]')||document.querySelector('input[type="radio"]');
    if(asmtRadio&&!asmtRadio.checked){
      asmtRadio.checked=true;
      asmtRadio.dispatchEvent(new Event('click',{bubbles:true}));
      asmtRadio.dispatchEvent(new Event('change',{bubbles:true}));
      await wait(80);
    }

    const fromInput=document.querySelector('input[name*="from" i],input[id*="from" i]')||textInputs[1]||textInputs[0]||null;
    const toInput=document.querySelector('input[name*="to" i],input[id*="to" i]')||textInputs.find(el=>el!==fromInput)||null;
    const yearInput=document.querySelector('input[name*="year" i],input[id*="year" i]')||null;

    if(yearInput)setField(yearInput,curYr);
    if(fromInput)setField(fromInput,'1');
    if(toInput){
      const maxLen=(toInput.maxLength&&toInput.maxLength>0&&toInput.maxLength<12)?toInput.maxLength:11;
      const toVal='10000000000'.slice(0,maxLen);
      setField(toInput,toVal);
    }

    if(!fromInput||!String(fromInput.value||'').trim()){
      return setStatus('From field could not be filled. Enter 1 manually and click Submit.');
    }

    const lockKey='evYrSubmit_'+curYr+'_'+idx;
    if(sessionStorage.getItem(lockKey)==='1'){
      const ts=Number(sessionStorage.getItem(lockKey+'_ts')||'0');
      if(Date.now()-ts<4000)return;
    }
    sessionStorage.setItem(lockKey,'1');
    sessionStorage.setItem(lockKey+'_ts',String(Date.now()));

    const submitBtn=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(b=>!b.disabled&&b.getClientRects().length>0&&/submit/i.test(b.value||b.textContent));
    if(!submitBtn)return setStatus('Submit button not found.');

    yr.index=idx+1;
    await chrome.storage.local.set({[YEAR_KEY]:yr});
    setStatus('Submitting Year '+curYr+' (From: '+fromInput.value+', To: '+(toInput?.value||'')+')…');
    await wait(120);
    submitBtn.click();
  }

  async function runDeleteSearch(){
    const {q,run}=await loadQueue();
    if(!run||!q?.rows?.length)return;
    const tok=q.token||'default';
    let idx=Number(q.index)||0;
    if(idx>=q.rows.length){
      syncRunFlag(false);
    await chrome.storage.local.set({[RUN_KEY]:false});
      setStatus('✓ All '+q.rows.length+' assessments processed!',true);
      return;
    }

    const asmt=String(q.rows[idx]||'').trim();
    const sentKey='evArrearSearchSent_'+tok+'_'+idx+'_'+asmt;
    const detailsKey='evArrearDetailsSeen_'+tok+'_'+idx+'_'+asmt;

    // If we already opened details/record for this assessment and returned to search, advance to next!
    if(sessionStorage.getItem(detailsKey)==='1'){
      idx++;
      q.index=idx;
      await chrome.storage.local.set({[Q_KEY]:q});
      if(idx>=q.rows.length){
        syncRunFlag(false);
    await chrome.storage.local.set({[RUN_KEY]:false});
        setStatus('✓ All '+q.rows.length+' assessments deleted!',true);
        chrome.runtime.sendMessage({type:'EV_NOTIFY',title:'Arrear Auto-Delete Completed',body:'All '+q.rows.length+' assessments deleted.'}).catch(()=>{});
        return;
      }
      setTimeout(runDeleteSearch,200);
      return;
    }

    const nextAsmt=String(q.rows[idx]||'').trim();
    const curSentKey='evArrearSearchSent_'+tok+'_'+idx+'_'+nextAsmt;
    if(sessionStorage.getItem(curSentKey)==='1'){
      // Wait briefly; if still on search page after 3.5s, allow retry once
      const ts=Number(sessionStorage.getItem(curSentKey+'_ts')||'0');
      if(Date.now()-ts<3500)return;
    }

    const visibleInput=el=>el instanceof HTMLInputElement&&['text','number','tel',''].includes(el.type)&&!el.disabled&&!el.readOnly&&el.getClientRects().length>0;
    const allInputs=[...document.querySelectorAll('input')].filter(visibleInput);

    function findAsmtInput(){
      for(const tr of document.querySelectorAll('tr')){
        const cells=[...tr.cells];
        for(let i=0;i<cells.length;i++){
          const txt=String(cells[i].textContent||'').replace(/\s+/g,' ').trim();
          if(/^(?:asmt|asmnt|assessment)\s*(?:no\.?|number)?$/i.test(txt)){
            const inputs=[...(cells[i+1]?.querySelectorAll('input')||[]),...(cells[i]?.querySelectorAll('input')||[])].filter(visibleInput);
            if(inputs.length)return inputs[0];
          }
        }
      }
      return allInputs.find(i=>/asmt|asmnt|assess/i.test((i.name||'')+' '+(i.id||'')))||allInputs[0]||null;
    }

    function findAsmtRadio(input){
      const radios=[...document.querySelectorAll('input[type="radio"]')].filter(r=>!r.disabled&&r.getClientRects().length>0);
      if(!radios.length)return null;
      const byAttr=radios.find(r=>/asmt|asmnt|assess/i.test((r.value||'')+' '+(r.name||'')+' '+(r.id||'')));
      if(byAttr)return byAttr;
      const tr=input?.closest('tr');
      if(tr){
        const rowRadio=[...tr.querySelectorAll('input[type="radio"]')].find(r=>!r.disabled);
        if(rowRadio)return rowRadio;
      }
      return radios[0];
    }

    const input=findAsmtInput();
    const searchBtn=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(b=>!b.disabled&&b.getClientRects().length>0&&/search/i.test(b.value||b.textContent));
    if(!input||!searchBtn)return setStatus('Asmt No field or Search button not found.');

    const radio=findAsmtRadio(input);
    if(radio&&!radio.checked){
      radio.checked=true;
      radio.dispatchEvent(new Event('click',{bubbles:true}));
      radio.dispatchEvent(new Event('change',{bubbles:true}));
      await wait(120);
    }

    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;
    for(let attempt=0;attempt<4;attempt++){
      input.focus();
      if(setter)setter.call(input,nextAsmt);
      else input.value=nextAsmt;
      for(const ev of ['input','change','keyup','keydown','blur'])input.dispatchEvent(new Event(ev,{bubbles:true}));
      await wait(100);
      if(String(input.value||'').trim()===nextAsmt)break;
    }

    if(String(input.value||'').trim()!==nextAsmt){
      return setStatus('Could not set Asmt No '+nextAsmt+' in portal input.',false);
    }

    sessionStorage.setItem(curSentKey,'1');
    sessionStorage.setItem(curSentKey+'_ts',String(Date.now()));
    setStatus('Searching Asmt '+nextAsmt+' ('+(idx+1)+'/'+q.rows.length+')…');
    await wait(80);
    searchBtn.click();
    const form=input.form||document.forms?.[0];
    if(form&&location.pathname.endsWith('deletehtaxarrearsjsp.do')){
      setTimeout(()=>{
        if(location.pathname.endsWith('deletehtaxarrearsjsp.do')){
          try{form.submit();}catch{}
        }
      },900);
    }
  }

  async function runDeleteDetails(){
    const {q,run}=await loadQueue();
    if(!run||!q?.rows?.length)return;
    const asmt=String(q.rows[q.index]||'').trim();
    const bodyText=String(document.body?.innerText||'').replace(/\s+/g,' ');
    const recordDeleted=/record\s*deleted|deleted\s*successfully|arrears\s*deleted/i.test(bodyText);

    const listbox=document.querySelector('select[multiple],select');
    const delBtn=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(b=>!b.disabled&&/delete/i.test(b.value||b.textContent));
    const backBtn=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(b=>!b.disabled&&/back/i.test(b.value||b.textContent));
    const realIdx=listbox?[...listbox.options].findIndex(o=>/\d{2}[./-]\d{2}[./-]\d{4}/.test(o.textContent)):-1;

    if(listbox&&realIdx>=0&&delBtn){
      listbox.selectedIndex=realIdx;
      listbox.options[realIdx].selected=true;
      listbox.dispatchEvent(new Event('change',{bubbles:true}));
      const periodText=listbox.options[realIdx].textContent.trim();
      const delKey='evArrearDelSent_'+(q.token||'run')+'_'+q.index+'_'+realIdx;
      const prevTs=Number(sessionStorage.getItem(delKey)||0);
      if(Date.now()-prevTs<900)return;
      sessionStorage.setItem(delKey,String(Date.now()));
      setStatus((recordDeleted?'Record Deleted. ':'')+'Deleting period ('+periodText.slice(0,26)+') for Asmt '+asmt+' ('+(q.index+1)+'/'+q.rows.length+')…');
      await wait(80);
      delBtn.click();
      return;
    }

    // If Record Deleted message is shown and Back button exists, click Back to verify/continue
    if(recordDeleted&&backBtn){
      const backKey='evArrearBackSent_'+(q.token||'run')+'_'+q.index;
      if(sessionStorage.getItem(backKey)!=='1'){
        sessionStorage.setItem(backKey,'1');
        setStatus('Record Deleted! Going back to check remaining periods for Asmt '+asmt+'…',true);
        await wait(100);
        backBtn.click();
        return;
      }
    }

    // No more periods left for this Asmt -> advance queue and return to Search page
    q.index++;
    await chrome.storage.local.set({[Q_KEY]:q});
    if(q.index>=q.rows.length){
      syncRunFlag(false);
    await chrome.storage.local.set({[RUN_KEY]:false});
      setStatus('✓ All '+q.rows.length+' assessments deleted!',true);
      chrome.runtime.sendMessage({type:'EV_NOTIFY',title:'Arrear Auto-Delete Completed',body:'All '+q.rows.length+' assessments deleted.'}).catch(()=>{});
      return;
    }
    setStatus('Asmt '+asmt+' done. Going back for next ('+(q.index+1)+'/'+q.rows.length+')…',true);
    await wait(100);
    if(backBtn)backBtn.click();
    else location.assign(BASE+'deletehtaxarrearsjsp.do');
  }

  chrome.runtime.onMessage?.addListener((req,sender,reply)=>{
    if(req?.type!=='EV_TOGGLE_ASSISTANT'||sender.id!==chrome.runtime.id)return;
    if(!req.openOnly&&!minimized){
      minimized=true;$('body').style.display='none';$('minBtn').textContent='+';
      reply({ok:true,hidden:true});
    }else{
      minimized=false;$('body').style.display='grid';$('minBtn').textContent='−';
      reply({ok:true,hidden:false});
    }
  });

  (async()=>{
    const {q,run,yr}=await loadQueue();
    if(page==='htaxarrregyearjsp.do'){
      $('yearPanel').style.display='grid';
      const curYear=new Date().getFullYear();
      $('yrTo').value=String(curYear);
      setStatus(yr?.running?'Scanning Arrear Demand Years…':'Enter From/To year (2014 → '+curYear+') and click Start Year Scan.');
      if(yr?.running)setTimeout(runYearScan,100);
    }else if(page==='htaxArrRegyear.do'){
      const bodyText=String(document.body?.innerText||'').replace(/\s+/g,' ');
      const noRecords=/no\s*records/i.test(bodyText);
      const hasReportData=/asmt\s*no|assessment\s*no|owner|demand|total|ward|door\s*no/i.test(bodyText)&&!noRecords;
      const isPdfEmbed=!!document.querySelector('embed[type*="pdf"],iframe[src*=".pdf"],object[type*="pdf"]');
      const backBtn=[...document.querySelectorAll('input[type="submit"],input[type="button"],button,a')].find(b=>!b.disabled&&/back/i.test(b.value||b.textContent));
      if(yr?.running&&noRecords&&!hasReportData&&!isPdfEmbed){
        setStatus('No Records! Going back for next year…',true);
        setTimeout(()=>{
          if(backBtn)backBtn.click();
          else location.assign(BASE+'htaxarrregyearjsp.do');
        },50);
      }else if(yr?.running&&(hasReportData||isPdfEmbed)){
        await chrome.storage.local.set({[YEAR_KEY]:{...yr,running:false}});
        setStatus('✓ Report data/PDF detected! Auto-back paused. Trying auto-detect…',true);
        setTimeout(autoDetectPdf,250);
      }else{
        setStatus(noRecords?'No Records. Click Back or paste Asmt Nos below.':'PDF Report opened. Press Ctrl+A, Ctrl+C then ⚡ Auto-Detect PDF (or click ↑ PDF File).',true);
        if(isPdfEmbed)setTimeout(autoDetectPdf,250);
      }
    }else if(page==='deletehtaxarrearsjsp.do'){
      setStatus(run?'Auto-Delete running ('+(q.index+1)+'/'+q.rows.length+')…':'Paste Asmt Nos and click Start Auto-Delete.');
      if(run)setTimeout(runDeleteSearch,60);
    }else if(page==='deletehtaxarrearsdetails.do'){
      const tok=q?.token||'default';
      const idx=Number(q?.index)||0;
      const asmt=String(q?.rows?.[idx]||'').trim();
      if(asmt)sessionStorage.setItem('evArrearDetailsSeen_'+tok+'_'+idx+'_'+asmt,'1');
      setStatus(run?'Processing Arrears Details ('+(idx+1)+'/'+q.rows.length+')…':'Review periods and click Delete.');
      if(run)setTimeout(runDeleteDetails,60);
    }else if(page==='deletehtaxarrearsrecord.do'){
      const bodyText=String(document.body?.innerText||'').replace(/\s+/g,' ');
      const backBtn=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(b=>!b.disabled&&/back/i.test(b.value||b.textContent));
      setStatus(/record\s*deleted/i.test(bodyText)?'Record Deleted! Going back automatically…':'Result page loaded. Going back…',true);
      if(run&&backBtn){
        setTimeout(()=>{try{backBtn.click();}catch{history.back();}},50);
      }else if(run){
        setTimeout(()=>{try{history.back();}catch{location.assign(BASE+'deletehtaxarrearsjsp.do');}},450);
      }
    }
  })();
})();
