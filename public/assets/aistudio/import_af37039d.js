(() => {
  const str=x=>String(x??'').trim(), norm=x=>str(x).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
  const isA=x=>/^(asmtno|asmntno|asmtnumber|assessmentno|assessmentnumber|assessmentid|propertyassessmentno|propertyassessmentnumber|అసెస్మెంట్నంబర్|అసెస్మెంట్నెం)$/.test(norm(x));
  const isR=x=>/^(receipt|receiptno|receiptnumber|rcptno|rcptnumber|taxreceiptno|taxreceiptnumber|రసీదునంబర్|రసీదునెం)$/.test(norm(x));
  const canonical=x=>str(x).replace(/^0+(?=\d)/,'');
  function inspect(grid){
    const rows=grid.map((cells,i)=>({cells,line:i+1})).filter(r=>r.cells.some(x=>str(x)));
    const issues=[],data=[],add=(row,level,message)=>issues.push({row,level,message});
    const h=rows.findIndex(r=>r.cells.some(isA)&&r.cells.some(isR));
    const head=h<0?null:rows[h].cells,a=h<0?0:head.findIndex(isA),b=h<0?1:head.findIndex(isR);
    if(rows.some(r=>r.cells.some(x=>/^E-VEDHIKA DEMO ONLY$/i.test(str(x)))))add(1,'Error','Demo file only. Open Tax Entry Demo.');
    if(head&&(head.filter(isA).length!==1||head.filter(isR).length!==1))add(rows[h].line,'Error','Ambiguous assessment or receipt headings.');
    if(h<0&&rows.some(r=>r.cells.filter(x=>str(x)).length>2))add(1,'Error','Multi-column file needs Asmt No and Receipt No headings.');
    const amountColumns=head?head.map((x,i)=>/^(amount|amountrs|paidamount|actualpayment|actualamount|collectionamount|expectedamount)$/.test(norm(x))?i:-1).filter(i=>i>=0):[];
    const gpColumns=head?head.map((x,i)=>/^(gp|gpname|gpcode|gramapanchayat|grampanchayat|panchayat)$/.test(norm(x))?i:-1).filter(i=>i>=0):[];
    if(amountColumns.length>1||gpColumns.length>1)add(0,'Error','Ambiguous optional Amount or GP headers.');
    const ids=new Map(),receipts=new Map(),gps=new Set();
    for(const {cells:r,line} of rows.slice(h+1)){
      const asmt=str(r[a]),receipt=str(r[b]),aid=canonical(asmt),rid=canonical(receipt);
      const aValid=/^\d{1,12}$/.test(asmt)&&aid!=='0',rValid=!receipt||/^\d{1,16}$/.test(receipt)&&rid!=='0';
      if(!aValid)add(line,'Error','Invalid assessment: '+(asmt||'(blank)'));
      if(!rValid)add(line,'Error','Invalid receipt: '+receipt);
      if(!receipt)add(line,'Warning','Missing receipt. Assign only a verified, valid receipt before entry.');
      if(aValid){if(ids.has(aid))add(line,'Error','Duplicate assessment '+asmt+' (also row '+ids.get(aid)+')');else ids.set(aid,line);}
      if(receipt&&rValid){if(receipts.has(rid))add(line,'Error','Duplicate receipt '+receipt+' (also row '+receipts.get(rid)+')');else receipts.set(rid,line);}
      const extra={};
      if(amountColumns.length===1&&str(r[amountColumns[0]])){
        const raw=str(r[amountColumns[0]]),n=raw.replace(/^₹\s*/,'').replace(/,/g,'');
        if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(n)||Number(n)<=0)add(line,'Error','Invalid actual payment amount.');
        else extra.expectedAmount=n;
      }
      if(gpColumns.length===1&&str(r[gpColumns[0]])){
        const gp=str(r[gpColumns[0]]);
        if(gp.length>80)add(line,'Error','GP name/code too long.');
        else {extra.expectedGP=gp;gps.add(gp.toLowerCase().replace(/\s+/g,' '));}
      }
      data.push({asmt,receipt,done:false,row:line,...extra});
    }
    if(gps.size>1)add(0,'Error','File contains multiple GP names/codes. Use a separate plan for each GP.');
    if(!data.length||data.length>5000)add(0,'Error','Plan must contain 1–5000 assessments.');
    return {rows:data,issues,errors:issues.filter(i=>i.level==='Error').length,warnings:issues.filter(i=>i.level==='Warning').length};
  }
  function parse(grid){
    const result=inspect(grid);
    if(result.errors){const e=result.issues.find(i=>i.level==='Error');throw new Error((e.row?'Row '+e.row+': ':'')+e.message+(result.errors>1?' • '+result.errors+' errors in total. Open Smart Excel Validation for all issues.':''));}
    return result.rows.map(({row,...r})=>r);
  }
  function textGrid(t){
    t=String(t).replace(/^\uFEFF/,'');if(!t.trim())return [];
    // Detect delimiter from the first non-empty physical line, ignoring quoted fields.
    const first=t.split(/\r?\n/).find(x=>x.trim())||'';
    const delimiter=first.includes('\t')||(!first.includes(',')&&t.includes('\t'))?'\t':',';
    const rows=[];let row=[],field='',quoted=false;
    for(let i=0;i<t.length;i++){
      const c=t[i];
      if(quoted){if(c==='"'){if(t[i+1]==='"'){field+='"';i++;}else quoted=false;}else field+=c;}
      else if(c==='"'&&field==='')quoted=true;
      else if(c===delimiter){row.push(field);field='';}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field='';}
      else field+=c;
    }
    if(quoted)throw Error('Unclosed quoted field in CSV/TSV.');
    if(row.length||field!==''){row.push(field);rows.push(row);}
    return rows;
  }
  async function xlsxGrid(buffer){
    const u=new Uint8Array(buffer), v=new DataView(buffer), td=new TextDecoder();
    let end=-1;for(let i=u.length-22;i>=Math.max(0,u.length-65557);i--)if(v.getUint32(i,true)===0x06054b50){end=i;break;}
    if(end<0)throw new Error('Not a valid XLSX ZIP file.');
    const entries=new Map();let pos=v.getUint32(end+16,true), count=v.getUint16(end+10,true);
    for(let i=0;i<count;i++){
      if(v.getUint32(pos,true)!==0x02014b50)throw new Error('Invalid XLSX directory.');
      const len=v.getUint16(pos+28,true), extra=v.getUint16(pos+30,true), comment=v.getUint16(pos+32,true);
      const name=td.decode(u.subarray(pos+46,pos+46+len));
      entries.set(name,{method:v.getUint16(pos+10,true),size:v.getUint32(pos+20,true),raw:v.getUint32(pos+24,true),offset:v.getUint32(pos+42,true)});
      pos+=46+len+extra+comment;
    }
    async function xml(path){
      const e=entries.get(path);if(!e)throw new Error('Missing workbook part: '+path);
      if(e.raw>30000000)throw new Error('Workbook component too large.');
      const p=e.offset;if(v.getUint32(p,true)!==0x04034b50)throw new Error('Invalid XLSX entry.');
      const start=p+30+v.getUint16(p+26,true)+v.getUint16(p+28,true);
      const bytes=u.subarray(start,start+e.size);
      let data;
      if(e.method===0)data=td.decode(bytes);
      else if(e.method===8)data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      else throw new Error('Unsupported XLSX compression.');
      const doc=new DOMParser().parseFromString(data,'application/xml');
      if(doc.querySelector('parsererror'))throw new Error('Invalid workbook XML.');
      return doc;
    }
    const el=(d,n)=>Array.from(d.getElementsByTagNameNS('*',n));
    let shared=[];
    if(entries.has('xl/sharedStrings.xml'))shared=el(await xml('xl/sharedStrings.xml'),'si').map(s=>el(s,'t').map(t=>t.textContent).join(''));
    const sheet=el(await xml('xl/workbook.xml'),'sheet')[0];
    if(!sheet)throw new Error('No worksheet.');
    const rid=sheet.getAttribute('r:id')||sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
    const rel=el(await xml('xl/_rels/workbook.xml.rels'),'Relationship').find(e=>e.getAttribute('Id')===rid);
    if(!rel)throw new Error('Worksheet reference missing.');
    const target=rel.getAttribute('Target'), path=target.startsWith('/')?target.slice(1):'xl/'+target;
    return el(await xml(path),'row').map(row=>{
      const a=[];
      for(const c of el(row,'c')){
        const col=(c.getAttribute('r')||'A').match(/^[A-Z]+/)[0];let n=0;
        for(const ch of col)n=n*26+ch.charCodeAt(0)-64;
        if(n>100)continue;
        const type=c.getAttribute('t'), value=el(c,'v')[0]?.textContent??'';
        a[n-1]=type==='s'?shared[+value]??'':type==='inlineStr'?el(c,'t').map(t=>t.textContent).join(''):value;
      }
      return a;
    });
  }
  globalThis.EntryImport={parse,inspect,textGrid,xlsxGrid};
})();
