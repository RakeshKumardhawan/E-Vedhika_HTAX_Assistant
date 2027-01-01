'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const SAMPLE=[['E-VEDHIKA DEMO ONLY',''],['Asmt No','Receipt No'],...Array.from({length:5},(_,i)=>['DEMO-A00'+(i+1),'DEMO-R00'+(i+1)])];
  const ids=/^DEMO-A[0-9]{3}$/i, receipts=/^DEMO-R[0-9]{3}$/i;
  let draft=null, rows=[], index=0, readVersion=0, opened=false;
  function parseDemo(grid){
    const cells=grid.map(r=>r.map(x=>String(x??'').trim())).filter(r=>r.some(Boolean));
    if(cells[0]?.[0]!=='E-VEDHIKA DEMO ONLY'||cells[1]?.[0]!=='Asmt No'||cells[1]?.[1]!=='Receipt No')throw Error('Please use the bundled DEMO ONLY sample file.');
    const seenA=new Set(),seenR=new Set();
    const result=cells.slice(2).map(([a,r])=>{
      if(!ids.test(a)||!receipts.test(r)||seenA.has(a.toUpperCase())||seenR.has(r.toUpperCase()))throw Error('Only unique DEMO-A and DEMO-R IDs are accepted.');
      seenA.add(a.toUpperCase());seenR.add(r.toUpperCase());return {asmt:a.toUpperCase(),receipt:r.toUpperCase(),done:false};
    });
    if(!result.length||result.length>50)throw Error('Use 1–50 sample demo records.');
    return result;
  }
  const status=(message,error=false)=>{$('status').textContent=message;$('status').classList.toggle('error',error);};
  const uploadStatus=(message,error=false)=>{$('uploadStatus').textContent=message;$('uploadStatus').classList.toggle('error',error);};
  const text=(id,t)=>{$(id).textContent=t;};
  const show=(id,visible)=>{$(id).hidden=!visible;};
  const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  function preview(grid,name){
    draft=parseDemo(grid);text('fileName',name);text('rowCount',draft.length+' demo rows · preview');
    $('sampleRows').replaceChildren(...draft.slice(0,5).map(r=>{const tr=document.createElement('tr');for(const value of [r.asmt,r.receipt]){const td=document.createElement('td');td.textContent=value;tr.append(td);}return tr;}));
    show('preview',true);uploadStatus('');
  }
  function render(){
    const done=rows.filter(r=>r.done).length,all=rows.length>0&&done===rows.length, r=rows[index];
    text('count',done+' / '+rows.length+' recorded');text('percent',(rows.length?Math.round(100*done/rows.length):0)+'%');
    $('progress').max=rows.length||1;$('progress').value=done;text('done',done);text('remaining',rows.length-done);
    $('queue').replaceChildren(...rows.map((row,i)=>{const item=document.createElement('div');item.className='queue-row'+(row.done?' saved':i===index?' current':'');const a=document.createElement('span'),s=document.createElement('b');a.textContent=row.asmt;s.textContent=row.done?'✓ Simulated':i===index?'Current':'Waiting';item.append(a,s);return item;}));
    show('empty',!rows.length);show('entry',!!r&&!all);show('complete',all);show('mockForm',opened&&!!r&&!all);show('open',!opened);
    text('asmt',r?.asmt||'—');text('receipt',r?.receipt||'—');
  }
  function prepare(){
    const r=rows[index];if(!r||r.done)return;
    opened=true;$('due').value='current';$('collector').value='DEMO';$('book').value='DEMO-BOOK';$('receiptInput').value=r.receipt;$('date').value=localDate();
    $('amount').value=(180+Number(r.asmt.slice(-3))*47).toFixed(2);$('verified').checked=false;
    text('owner','Demo property '+r.asmt+' · Sample GP');status('Sample form prepared. Verify the demo fields, then simulate Save & Next.');render();
  }
  function clearPreview(){draft=null;show('preview',false);}
  function restart(){
    readVersion++;rows=[];index=0;opened=false;clearPreview();$('file').value='';status('');uploadStatus('');render();
  }
  $('sample').onclick=()=>{readVersion++;clearPreview();preview(SAMPLE,'Built-in demo data');};
  $('pick').onclick=()=>{$('file').value='';$('file').click();};
  $('file').onchange=async()=>{
    const file=$('file').files?.[0];if(!file)return;
    const v=++readVersion;clearPreview();uploadStatus('Reading sample…');
    try{
      if(file.size>1000000)throw Error('Sample file must be smaller than 1 MB.');
      let grid;
      if(/\.xlsx$/i.test(file.name)){
        try{grid=await EntryImport.xlsxGrid(await file.arrayBuffer());}
        catch(e){throw Error('Cannot read this .xlsx Excel file. Download the new sample Excel (.xlsx) or open the file in Excel and use Save As → Excel Workbook (*.xlsx). '+e.message);}
      }else if(/\.xls$/i.test(file.name))grid=ReceiptAudit.xlsGrid(await file.arrayBuffer());
      else if(/\.(csv|tsv|txt)$/i.test(file.name))grid=EntryImport.textGrid(await file.text());
      else throw Error('Choose an Excel workbook (.xlsx) or the bundled demo sample.');
      if(v===readVersion)preview(grid,file.name);
    }catch(e){if(v===readVersion)uploadStatus(e.message,true);}
  };
  $('cancel').onclick=()=>{readVersion++;clearPreview();uploadStatus('');};
  $('load').onclick=()=>{if(!draft)return;if(rows.length&&rows.some(r=>r.done)&&!confirm('Replace demo practice progress?'))return;rows=draft.map(r=>({...r}));index=0;opened=false;clearPreview();status('Plan loaded. Click Start / Open assessment.');render();};
  $('open').onclick=prepare;
  $('save').onclick=()=>{
    const r=rows[index];if(!opened||!r||r.done)return;
    if($('due').value!=='current'||$('collector').value!=='DEMO'||!$('date').value||!$('verified').checked){status('Select 2026–27, Demo Collector, a date and verify the sample payment.',true);return;}
    r.done=true;index++;opened=false;
    if(index<rows.length){prepare();status(r.asmt+' simulated successfully. Next assessment prepared.');}
    else{render();status('Training complete. '+rows.length+' sample entries simulated.');}
  };
  $('reset').onclick=restart;$('again').onclick=restart;
  render();
})();
