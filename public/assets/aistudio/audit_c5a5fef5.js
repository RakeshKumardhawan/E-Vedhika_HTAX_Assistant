(() => {
  'use strict';
  const clean=x=>String(x??'').trim();
  const key=x=>clean(x).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
  const asmtHeader=x=>/^(asmtno|asmntno|asmtnumber|assessmentno|assessmentnumber|assessmentid|propertyassessmentno|propertyassessmentnumber|అసెస్మెంట్నంబర్|అసెస్మెంట్నెం)$/.test(key(x));
  const receiptHeader=x=>/^(receipt|receiptno|receiptnumber|rcptno|rcptnumber|taxreceiptno|taxreceiptnumber|రసీదునంబర్|రసీదునెం)$/.test(key(x));
  const bookHeader=x=>/^(bookno|booknumber|receiptbookno|receiptbooknumber|rcptbookno|రసీదుపుస్తకంనంబర్)$/.test(key(x));
  function looksLikeRegister(grid){
    return grid.some(row=>{
      const ai=row.findIndex(asmtHeader),ri=row.findIndex(receiptHeader);
      return ai>=0&&ri>=0&&(row.some(bookHeader)||row.some(x=>/^(dtofcollection|dateofcollection|collectiondate|collperiod)$/.test(key(x)))||(ai===2&&ri===7));
    });
  }
  function registerSummary(register){
    const books=new Map(), receipts=new Map(), assessments=new Set();
    for(const r of register.rows){
      assessments.add(r.asmt);
      const k=r.book||'(book not supplied)';
      if(!books.has(k))books.set(k,new Set());
      books.get(k).add(r.receipt);
      const receiptKey=k+'|'+r.receipt;
      receipts.set(receiptKey,(receipts.get(receiptKey)||0)+1);
    }
    const ranges=[...books].map(([book,set])=>{
      const nums=[...set].map(Number), numericSet=new Set(nums);
      const valid=nums.every(Number.isSafeInteger);
      const min=valid?Math.min(...nums):null,max=valid?Math.max(...nums):null;
      const gaps=[];
      if(valid&&max-min<=10000)for(let i=min;i<=max;i++)if(!numericSet.has(i))gaps.push(i);
      return {book,count:set.size,min,max,gaps,rangeChecked:valid&&max-min<=10000};
    });
    return {count:register.rows.length,assessments:assessments.size,duplicateReceiptIds:[...receipts.values()].filter(n=>n>1).length,ranges};
  }
  function parseRegister(grid){
    const h=grid.findIndex(r=>r.some(asmtHeader)&&r.some(receiptHeader));
    if(h<0)throw new Error('Register must include Asmt No and Receipt No headings.');
    const head=grid[h], ai=head.findIndex(asmtHeader), ri=head.findIndex(receiptHeader), bi=head.findIndex(bookHeader);
    const dateHeader=x=>/^(dtofcollection|dateofcollection|collectiondate|date)$/.test(key(x));
    const amountHeader=x=>/^(total|totalamount|amount|amountrs)$/.test(key(x));
    const di=head.findIndex(dateHeader),ti=head.findIndex(amountHeader);
    if(head.filter(asmtHeader).length!==1||head.filter(receiptHeader).length!==1||head.filter(bookHeader).length>1)throw Error('Ambiguous register columns. Verify headings.');
    const rows=[];
    for(const row of grid.slice(h+1)){
      const asmt=clean(row[ai]),receipt=clean(row[ri]),book=bi<0?'':clean(row[bi]);
      if(!asmt&&!receipt)continue;
      if(!/^\d{1,12}$/.test(asmt)||!/^\d{1,16}$/.test(receipt)){
        if(/^total/i.test(asmt)||/^total/i.test(receipt))continue;
        throw new Error('Invalid register assessment/receipt: '+asmt+' / '+receipt);
      }
      rows.push({asmt,receipt,book,date:di<0?'':clean(row[di]),amount:ti<0?'':clean(row[ti])});
    }
    if(!rows.length)throw new Error('No valid receipt rows found in register.');
    return {rows,hasBook:bi>=0,hasDate:di>=0,hasAmount:ti>=0,ambiguousRecovery:head.filter(dateHeader).length>1||head.filter(amountHeader).length>1};
  }
  function crossCheck(plan,register,expectedBook,issuedStart="",issuedEnd=""){
    const byReceipt=new Map(), byAsmt=new Map();
    for(const row of register.rows){
      if(!byReceipt.has(row.receipt))byReceipt.set(row.receipt,[]);
      byReceipt.get(row.receipt).push(row);
      if(!byAsmt.has(row.asmt))byAsmt.set(row.asmt,[]);
      byAsmt.get(row.asmt).push(row);
    }
    const counts={matched:0,missing:0,wrongAssessment:0,wrongReceipt:0,duplicate:0,wrongBook:0,unassigned:0,bookUnverified:0};
    const details=[];
    for(const p of plan){
      const expected=clean(p.receipt);
      let candidates=byReceipt.get(expected)||[], status='', actual=candidates;
      if(!expected){status='unassigned';actual=[];}
      else if(candidates.length>1)status='duplicate';
      else if(!candidates.length){
        actual=byAsmt.get(p.asmt)||[];
        status=actual.length?'wrongReceipt':'missing';
      }else if(candidates[0].asmt!==p.asmt)status='wrongAssessment';
      else if(expectedBook&&register.hasBook&&candidates[0].book!==expectedBook)status='wrongBook';
      else if(expectedBook&&!register.hasBook)status='bookUnverified';
      else status='matched';
      counts[status]++;
      details.push({asmt:p.asmt,receipt:expected,expectedBook:expectedBook||'',status,registerAsmt:actual.map(x=>x.asmt).join('; '),registerReceipt:actual.map(x=>x.receipt).join('; '),registerBook:actual.map(x=>x.book).filter(Boolean).join('; '),registerDate:actual.map(x=>x.date).filter(Boolean).join('; '),registerAmount:actual.map(x=>x.amount).filter(Boolean).join('; '),localStatus:p.done?'Recorded':p.held?'Held':'Remaining'});
    }
    const plannedReceipts=new Set(plan.map(p=>p.receipt).filter(Boolean));
    const registerDuplicates=[...byReceipt].filter(([,v])=>v.length>1&&(!expectedBook||!register.hasBook||v.some(x=>x.book===expectedBook))).map(([receipt,v])=>({receipt,count:v.length,assessment:v.map(x=>x.asmt).join('; ')}));
    const otherCount=register.rows.filter(r=>(!expectedBook||!register.hasBook||r.book===expectedBook)&&!plannedReceipts.has(r.receipt)).length;
    let bookRange=null;
    if(expectedBook&&register.hasBook){
      const used=new Set(register.rows.filter(r=>r.book===expectedBook).map(r=>Number(r.receipt)));
      if(used.size){const observedMin=Math.min(...used),max=Math.max(...used),gaps=[];
        const min=issuedStart?Number(issuedStart):observedMin,end=issuedEnd?Number(issuedEnd):null;
        if(!Number.isSafeInteger(min)||min>observedMin||min<1||end!==null&&(!Number.isSafeInteger(end)||end<max||end<min))throw new Error('Issued receipt range conflicts with this register. Verify book start/end.');
        if(max-min<=10000){for(let n=min;n<=max;n++)if(!used.has(n))gaps.push(n);bookRange={min,max,gaps,observedMin,issuedStart:!!issuedStart,end,notYetRecorded:end===null?null:end-max};}
      }
    }
    return {counts,details,registerCount:register.rows.length,otherCount,registerDuplicates,hasBook:register.hasBook,expectedBook,bookRange};
  }
  function csv(result){
    const fields=['asmt','receipt','expectedBook','status','registerAsmt','registerReceipt','registerBook','registerDate','registerAmount','localStatus'];
    const header=['Planned Asmt No','Planned Receipt No','Expected Book','Audit Status','Register Asmt No','Register Receipt No','Register Book No','Register Date','Register Total','Local Status'];
    const cell=v=>{let t=String(v??'');if(/^[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};
    return [header.map(cell).join(','),...result.details.map(r=>fields.map(k=>cell(r[k])).join(','))].join('\r\n');
  }
  // Read binary CFB / BIFF8 files locally. No third-party code, network or upload.
  const END=0xfffffffe,FREE=0xffffffff;
  const decode16=bytes=>new TextDecoder('utf-16le').decode(bytes);
  function openCFB(buffer){
    const u=new Uint8Array(buffer), v=new DataView(buffer);
    if(u.length<512||[208,207,17,224,161,177,26,225].some((x,i)=>u[i]!==x))throw new Error('Not a binary .xls file. Save As .xlsx or paste the register.');
    const size=2**v.getUint16(30,true),miniSize=2**v.getUint16(32,true);
    if(![512,4096].includes(size)||miniSize!==64)throw new Error('Unsupported XLS compound file size.');
    const sector=id=>{const start=(id+1)*size;if(id>=END||start+size>u.length)throw new Error('Invalid XLS sector.');return u.subarray(start,start+size);};
    const uints=buf=>{const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);return Array.from({length:buf.length/4},(_,i)=>dv.getUint32(i*4,true));};
    const maxSectors=Math.ceil(u.length/size),fatIds=[];
    for(let i=0;i<109;i++){const x=v.getUint32(76+i*4,true);if(x<END)fatIds.push(x);}
    let d=v.getUint32(68,true),difCount=v.getUint32(72,true),seenD=new Set();
    if(difCount>maxSectors)throw new Error('Invalid XLS DIFAT.');
    for(let i=0;i<difCount;i++){if(seenD.has(d))throw new Error('Cyclic XLS DIFAT.');seenD.add(d);const ids=uints(sector(d));d=ids.pop();for(const x of ids)if(x<END)fatIds.push(x);}
    const fat=[];
    for(const id of fatIds.slice(0,v.getUint32(44,true)))fat.push(...uints(sector(id)));
    function chain(start,table,get,max){
      const chunks=[],seen=new Set();let length=0,id=start;
      while(id!==END&&id!==FREE){
        if(id>=table.length||seen.has(id)||chunks.length>max)throw new Error('Invalid XLS allocation chain.');
        seen.add(id);const part=get(id);chunks.push(part);length+=part.length;id=table[id];
      }
      const out=new Uint8Array(length);let pos=0;for(const x of chunks){out.set(x,pos);pos+=x.length;}return out;
    }
    const directory=chain(v.getUint32(48,true),fat,sector,maxSectors),dv=new DataView(directory.buffer),entries=[];
    for(let i=0;i+128<=directory.length;i+=128){
      const n=dv.getUint16(i+64,true);if(n<2||n>64)continue;
      entries.push({name:decode16(directory.subarray(i,i+n-2)),type:directory[i+66],start:dv.getUint32(i+116,true),length:dv.getUint32(i+120,true)+dv.getUint32(i+124,true)*4294967296});
    }
    const workbook=entries.find(x=>x.type===2&&/^(Workbook|Book)$/i.test(x.name));
    if(!workbook||workbook.length>12_000_000)throw new Error('Workbook stream not found or too large.');
    if(workbook.length>=v.getUint32(56,true))return chain(workbook.start,fat,sector,maxSectors).subarray(0,workbook.length);
    const root=entries.find(x=>x.type===5);if(!root)throw new Error('XLS root stream missing.');
    const miniStream=chain(root.start,fat,sector,maxSectors),miniFat=uints(chain(v.getUint32(60,true),fat,sector,maxSectors));
    return chain(workbook.start,miniFat,id=>{const p=id*miniSize;if(p+miniSize>miniStream.length)throw new Error('Invalid mini-sector.');return miniStream.subarray(p,p+miniSize);},Math.ceil(miniStream.length/miniSize)).subarray(0,workbook.length);
  }
  function decodeSST(chunks){
    let ci=0,p=0;
    const nextByte=()=>{while(ci<chunks.length&&p>=chunks[ci].length){ci++;p=0;}if(ci>=chunks.length)throw new Error('Truncated XLS string table.');return chunks[ci][p++];};
    const readN=n=>{let x=0;for(let i=0;i<n;i++)x+=nextByte()*2**(8*i);return x;};
    readN(4);const count=readN(4);
    if(count>250000)throw new Error('XLS string table too large.');
    const out=[];
    for(let n=0;n<count;n++){
      const length=readN(2),flags=nextByte();let wide=!!(flags&1);
      const rich=flags&8?readN(2):0,ext=flags&4?readN(4):0;
      let str='';
      for(let j=0;j<length;j++){
        if(p>=chunks[ci].length){ci++;p=0;if(ci>=chunks.length)throw new Error('Truncated XLS character continuation.');wide=!!(chunks[ci][p++]&1);}
        if(wide&&p+2>chunks[ci].length)throw new Error('Split XLS UTF-16 character. Convert to XLSX.');
        let code=chunks[ci][p++];if(wide)code|=chunks[ci][p++]<<8;str+=String.fromCharCode(code);
      }
      for(let j=0;j<rich*4+ext;j++)nextByte();
      out.push(str);
    }
    return out;
  }
  function rk(n){
    let value;if(n&2)value=(n|0)>>2;else{const b=new ArrayBuffer(8),v=new DataView(b);v.setUint32(4,n&0xfffffffc,true);value=v.getFloat64(0,true);}
    return n&1?value/100:value;
  }
  function xlsGrid(buffer){
    const stream=openCFB(buffer),v=new DataView(stream.buffer,stream.byteOffset,stream.byteLength);
    let sheet=-1,strings=[];
    const record=pos=>{if(pos+4>stream.length)throw new Error('Truncated XLS record.');const op=v.getUint16(pos,true),len=v.getUint16(pos+2,true),end=pos+4+len;if(end>stream.length)throw new Error('Invalid XLS record size.');return {op,start:pos+4,end};};
    let pos=0;
    while(pos<stream.length){
      let r=record(pos);pos=r.end;
      if(r.op===0x85&&sheet<0&&stream[r.start+5]===0)sheet=v.getUint32(r.start,true);
      if(r.op===0xfc){const chunks=[stream.subarray(r.start,r.end)];while(pos+4<=stream.length&&v.getUint16(pos,true)===0x3c){const c=record(pos);chunks.push(stream.subarray(c.start,c.end));pos=c.end;}strings=decodeSST(chunks);}
      if(r.op===0x0a)break;
    }
    if(sheet<0||sheet>=stream.length)throw new Error('No BIFF worksheet found.');
    const rows=[];
    const put=(r,c,val)=>{if(r>=20000||c>=256)throw new Error('Register exceeds supported dimensions.');(rows[r]??=[])[c]=val;};
    pos=sheet;
    while(pos<stream.length){
      const r=record(pos);pos=r.end;const p=r.start;
      if(r.op===0x0a)break;
      if(r.op===0xfd){const i=v.getUint32(p+6,true);if(i>=strings.length)throw new Error('Invalid XLS shared string.');put(v.getUint16(p,true),v.getUint16(p+2,true),strings[i]);}
      else if(r.op===0x203)put(v.getUint16(p,true),v.getUint16(p+2,true),v.getFloat64(p+6,true));
      else if(r.op===0x27e)put(v.getUint16(p,true),v.getUint16(p+2,true),rk(v.getUint32(p+6,true)));
      else if(r.op===0xbd){const row=v.getUint16(p,true),first=v.getUint16(p+2,true),last=v.getUint16(r.end-2,true);for(let c=first;c<=last;c++)put(row,c,rk(v.getUint32(p+6+6*(c-first),true)));}
      else if(r.op===0x204){const n=v.getUint16(p+6,true),wide=!!(stream[p+8]&1),bytes=stream.subarray(p+9,p+9+n*(wide?2:1));put(v.getUint16(p,true),v.getUint16(p+2,true),wide?decode16(bytes):String.fromCharCode(...bytes));}
    }
    return rows.filter(Boolean);
  }
  function fiscalYear(date=new Date()){
    const parts=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',year:'numeric',month:'numeric'}).formatToParts(date);
    const y=Number(parts.find(p=>p.type==='year').value),m=Number(parts.find(p=>p.type==='month').value);
    return m>=4?y:y-1;
  }
  const fiscalLabel=y=>y+'–'+String(y+1).slice(-2);
  function periodMatches(text,year){
    if(!Number.isInteger(year)||year<2000||year>2100)return false;
    return new RegExp('01[/.−-]04[/.−-]'+year+'(?![0-9])').test(text)&&new RegExp('31[/.−-]03[/.−-]'+(year+1)+'(?![0-9])').test(text);
  }
  function classifyStatus(text,dueOptions=[],year=fiscalYear()){
    text=String(text??'').replace(/\s+/g,' ').trim();
    if(/Approval\s*\/\s*Unremitted\s+Collections\s+Pending/i.test(text))
      return {status:'Approval/remittance pending',advance:true,note:'Portal reports an existing pending collection; receipt number is not verified.'};
    if(!/\b(?:not paid|unpaid)\b/i.test(text)&&/\b(?:no outstanding dues|no dues outstanding|no dues|tax fully paid|all dues paid|all taxes paid)\b/i.test(text))
      return {status:'No dues / paid message',advance:true,note:'Portal reports no dues or paid status; receipt number is not verified.'};
    // A remitted current year can still show an entry form for next year's advance.
    // Inspect actual Due Details options, not just the page's visible text.
    const periods=dueOptions.map(o=>String(o??'').replace(/\s+/g,' ').trim());
    const onlyNextAdvance=periods.length>0&&periods.every(o=>
      periodMatches(o,year+1)&&
      /\(\s*(?:advonly|adv|advance|advance only)\s*\)\s*$/i.test(o)&&
      !new RegExp('\\b'+year+'\\b').test(o));
    if(/Assessee\s+Details/i.test(text)&&/Due\s+Details/i.test(text)&&
      /\bCurrent\s+Remitted\b/i.test(text)&&! /\b(?:not paid|unpaid|not remitted)\b/i.test(text)&&onlyNextAdvance)
      return {status:fiscalLabel(year)+' Current Remitted',advance:true,note:'Current Remitted; only '+fiscalLabel(year+1)+' advance is available. Skipped without filling or saving. Exact receipt still requires register verification.'};
    if(/Assessee\s+Details|Due\s+Details/i.test(text))
      return {status:'Entry form still available',advance:false,note:'A payment-entry form is visible. Review dues and use the collection register before deciding whether an entry is missing.'};
    return {status:'Unknown portal status',advance:false,note:'No recognized collection status. Check session or portal response manually.'};
  }
  globalThis.ReceiptAudit={asmtHeader,receiptHeader,bookHeader,fiscalYear,fiscalLabel,periodMatches,looksLikeRegister,registerSummary,parseRegister,crossCheck,csv,xlsGrid,classifyStatus};
})();
