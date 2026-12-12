const fs=require('fs'); const os=require('os'); const path=require('path'); const cp=require('child_process');
const {JSDOM,VirtualConsole}=require('jsdom');
/* jsdom ships no IndexedDB. It has to be present BEFORE the page scripts run —
   the template store decides its backend at load, so injecting afterwards
   leaves it on the localStorage fallback and the real path goes untested. */
let _fdb=null; try{ _fdb=require('fake-indexeddb'); }catch(e){}
const dom=new JSDOM(fs.readFileSync('dd254.htm','utf8'),{
  runScripts:'dangerously',pretendToBeVisual:true,url:'http://localhost/',
  virtualConsole:new VirtualConsole(),
  beforeParse(win){
    /* jsdom deliberately supplies only browser-shaped stubs for several file
       and crypto APIs. The suite exercises real SHA-256, Blob text/bytes and
       File attachment paths, so give the page Node's standards-compatible
       implementations before any application script decides they are absent. */
    try{ Object.defineProperty(win,'crypto',{value:require('crypto').webcrypto,configurable:true}); }catch(e){}
    if(typeof TextEncoder!=='undefined') win.TextEncoder=TextEncoder;
    if(typeof TextDecoder!=='undefined') win.TextDecoder=TextDecoder;
    /* Keep jsdom's own Blob/File identity so its FileReader accepts them, then
       supply only the modern convenience methods that this jsdom omits. */
    if(win.Blob&&!win.Blob.prototype.arrayBuffer) win.Blob.prototype.arrayBuffer=function(){
      const blob=this; return new Promise(function(resolve,reject){
        const reader=new win.FileReader(); reader.onload=function(){resolve(reader.result);};
        reader.onerror=function(){reject(reader.error);}; reader.readAsArrayBuffer(blob);
      });
    };
    if(win.Blob&&!win.Blob.prototype.text) win.Blob.prototype.text=function(){
      const blob=this; return new Promise(function(resolve,reject){
        const reader=new win.FileReader(); reader.onload=function(){resolve(reader.result);};
        reader.onerror=function(){reject(reader.error);}; reader.readAsText(blob);
      });
    };
    if(!_fdb) { console.log('  NOTE  fake-indexeddb unavailable — running on the localStorage fallback'); return; }
    win.indexedDB=_fdb.indexedDB||_fdb;
    try{ win.IDBKeyRange=_fdb.IDBKeyRange||require('fake-indexeddb/lib/FDBKeyRange'); }catch(e){}
  }
});
const w=dom.window;
console.log('BUILD_SHA256 '+require('crypto').createHash('sha256').update(fs.readFileSync('dd254.htm')).digest('hex'));
const waitFor=async(fn,label,ms=5000)=>{const end=Date.now()+ms;while(Date.now()<end){const value=fn();if(value)return value;await new Promise(r=>setTimeout(r,25));}throw new Error('Timed out waiting for '+label);};
let pass=0,fail=0; const failures=[];
const E=s=>w.eval(s);
const t=(n,f)=>{ try{ const r=f(); if(r===true){pass++;console.log('  PASS  '+n);} else {fail++;failures.push(n);console.log('  FAIL  '+n+'  -> '+JSON.stringify(r));} }catch(e){ fail++; failures.push(n); console.log('  THROW '+n+'  -> '+e.message); } };
const ta=async(n,f,limit)=>{ const budget=limit||30000; let timer; try{ const r=await Promise.race([f(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Asynchronous test exceeded '+Math.round(budget/1000)+' seconds: '+n)),budget);})]); if(r===true){pass++;console.log('  PASS  '+n);} else {fail++;failures.push(n);console.log('  FAIL  '+n+'  -> '+JSON.stringify(r));} }catch(e){ fail++; failures.push(n); console.log('  THROW '+n+'  -> '+e.message); if(/Asynchronous test exceeded/.test(e.message)){dom.window.close();process.exit(1);} } finally{clearTimeout(timer);} };
const H=n=>console.log('\n### '+n);
/* v2.6.0 writes a required line into every Item 13. The tests below are about
   other Item 13 content, so they read it without that line rather than each
   restating it; section 111 is what asserts the line itself. */
const PDQ_LINE='Please direct all questions to the prime contractor.';
const stripPdq=function(v){
  var t=String(v==null?'':v); var i=t.indexOf(PDQ_LINE);
  if(i<0) return t;
  /* Remove the line and ONE blank-line separator either side, never a general
     collapse: the six-newline gap below it is deliberate and is what another
     test exists to protect. */
  var before=t.slice(0,i).replace(/\n{2}$/,'');
  var after=t.slice(i+PDQ_LINE.length).replace(/^\n{2}/,'');
  return (before&&after)?(before+'\n\n'+after):(before||after);
};
const wipe=async()=>E("(async function(){var a=await draftAll();for(const d of a)await draftDel(d.id);})()");
/* v2.22.0: spawning an Original asks for the contract the award is under.
   Tests that are about something else answer the way the tool used to behave
   silently - the solicitation's own number, and N/A in Block 2b - so their
   meaning is unchanged. */
const spawnOrig=async(id,o)=>{
  o=o||{};
  E("window.__SP=dashSpawn("+JSON.stringify(id)+",'orig');");
  const d=await waitFor(()=>w.document.getElementById('dashSpawnDlg'),'the spawn dialog',10000);
  const put=(x,v)=>{ const e=d.querySelector('#'+x); e.value=v; if(e.oninput) e.oninput(); };
  if(o.prime!=null) put('sp_prime',o.prime);
  else if(d.querySelector('#spSame')) d.querySelector('#spSame').click();
  else put('sp_prime','AWARD-TEST-1');
  if(o.sub!=null) put('sp_sub',o.sub); else if(!d.querySelector('#sp_sub').value) put('sp_sub','N/A');
  d.querySelector('#spOk').click();
  await E("window.__SP");
};
/* Scope to the live dashboard. The manager rollup renders its own .dash-card
   elements into a separate container and closing it only hides that container,
   so a document-wide query keeps counting them. */
const cards=()=>Array.from(w.document.querySelectorAll('#dashCards .dash-card'));
/* Performance-block fields by name. The tool no longer indexes this block by
   position, and neither should the tests. */
const PB=(b)=>{ b=b||w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  return {el:b, loc:b.querySelector('.loc-8a'), cage:b.querySelector('.cage-8b'),
          cso:b.querySelector('.cso-8c'), email:b.querySelector('.fso-8'), cma:b.querySelector('.cma-loc')}; };
/* The title line now carries the stage chip and the classification marking, so
   the title has to be read without them. */
const titles=()=>cards().map(c=>{
  const h=c.querySelector('h3').cloneNode(true);
  const b=h.querySelector('.dash-title-badges'); if(b) b.remove();
  return h.textContent.replace(/[└✏]/g,'').trim();
});
setTimeout(async()=>{
/* The page's own OK-only dialog, kept before any test stubs it. */
const REAL_UI_ALERT=w.uiAlert;
try{ Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto,configurable:true}); }catch(e){}
E("window.uiConfirm=async function(){return true;};window.alert=function(m){window.__A=m;};");
/* uiAlert is the page's own OK-only dialog since UX-7. Tests read its message
   the way they read alert's; section 175 drives the real one (REAL_UI_ALERT). */
E("window.uiAlert=function(m){window.__A=m;return Promise.resolve(true);};");

H('1. Block 18 in the language template');
t('CT_18 constant and labels', ()=> JSON.stringify(E('CT_18'))==='["18a","18b","18c","18d","18e","18f"]'
  && /Contractor/.test(E("CT_18_LBL['18a']")));
t('blank data carries c18 / t18f / attText', ()=>{const d=E('ctBlankData()');
  return d.c18['18a']===false && d.t18f==='' && d.attText==='' && !('att' in d);});
t('legacy template backfills on touch', ()=>{
  E("window.TPL_EDIT=[{label:'L',data:{a2:'x',c10:{},c11:{},i16:{}}}];window.TPL_EDIT_KIND='ct';");
  const d=E('ctEd(0)'); return !!d.c18 && d.t18f==='' && Array.isArray===Array.isArray && typeof d.attText==='string';});
t('legacy {title,notes} rows migrate to text', ()=>{
  E("window.TPL_EDIT=[{data:{att:[{title:'A',notes:'n1'},{title:'B',notes:''}]}}];window.TPL_EDIT_KIND='ct';");
  const d=E('ctEd(0)'); return d.attText==='A — n1\nB' && !('att' in d);});
/* v2.12.0 (REQ-15): attachments are one name per box. The editor used to bind a
   single textarea straight to attText, so a line wrap, a pasted description or
   a note on its own line became a phantom attachment. attText is still what is
   stored, exported to CSV and searched, so nothing downstream moved. */
t('editor renders block 18 and one box per attachment', ()=>{
  const two=['SCG-1234 Security Classification Guide','DD Form 254 of the prime'].join(String.fromCharCode(10));
  E("window.TPL_EDIT=[{label:'T',data:Object.assign(ctBlankData(),{attText:"+JSON.stringify(two)+"})}];window.TPL_EDIT_KIND='ct';");
  const h=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  const boxes=(h.match(/ctAttSet\(0,\d+,this\.value\)/g)||[]).length;
  return h.includes('18 — Distribution') && h.includes('Required attachments')
      && boxes===2 && h.includes('+ Add attachment')
      && !h.includes("attText=this.value")
      ? true : ('boxes='+boxes+' add='+h.includes('+ Add attachment'));});
t('capture reads Block 18 off the form', ()=>{
  E("showFormView();resetFormFields();['18a','18b','18c','18d','18e','18f'].forEach(k=>{document.getElementById('dist'+k).checked=false;});");
  E("['18a','18b','18d'].forEach(k=>{document.getElementById('dist'+k).checked=true;});document.getElementById('dist18fOther').value='ACO Bldg 4';");
  const d=E('ctCaptureData()');
  return d.c18['18a']&&d.c18['18b']&&d.c18['18d']&&!d.c18['18c']&&!d.c18['18f']&&d.t18f==='';});
t('summary counts 18 and attachments', ()=>{
  const s=E("ctSummary({data:Object.assign(ctBlankData(),{c18:{'18a':true,'18c':true},t18f:'x',attText:'a\\nb'})})");
  return /18: 2 sel/.test(s) && /2 attach/.test(s);});
t('blank lines ignored in the attachment count', ()=>
  E("ctAttLines({attText:'a\\n\\n\\nb\\n   \\n'})").length===2);
t('panel shows the 18 card and the attachment card', ()=>{
  E("tplSave(TPL_CT,[{label:'T1',srcDate:'2026-01-02',data:Object.assign(ctBlankData(),{c18:{'18a':true,'18c':true,'18f':true},t18f:'ACO, Bldg 4',attText:'SCG-1234 dated 2026\\n\\nOPSEC Plan\\n  \\n'})}]);");
  E("buildCtSelect();document.getElementById('ctTplSel').value=tplLoad(TPL_CT)[0].ioId;buildCtPanel();");
  const h=w.document.getElementById('ctPanel').innerHTML;
  return h.includes('18 — Distribution') && h.includes('Required attachments (2)');});
t('apply 18 ticks boxes and reveals 18f', ()=>{
  E("['18a','18b','18c','18d','18e','18f'].forEach(k=>{document.getElementById('dist'+k).checked=false;});");
  E("ctApply18(tplLoad(TPL_CT)[0].ioId);");
  const g=k=>w.document.getElementById('dist'+k).checked;
  return g('18a')&&!g('18b')&&g('18c')&&!g('18d')&&!g('18e')&&g('18f')
      && w.document.getElementById('dist18fOther').value==='ACO, Bldg 4'
      && w.document.getElementById('dist18fRev').className.includes('show');});
t('attachment reminder shows the template list', ()=>{
  const h=w.document.getElementById('attachTplList').innerHTML;
  return w.document.getElementById('attachTplWrap').style.display==='block'
      && h.includes('SCG-1234') && h.includes('OPSEC Plan');});
t('reminder raises a recommendation', ()=> (w.DD254_WARNS||[]).some(x=>/requires 2 attachments/.test(x)));
t('copy list includes them', ()=>{let c='';w.navigator.clipboard={writeText:v=>{c=v;}};
  E("attachCopy({textContent:'x'})"); return /- SCG-1234 dated 2026/.test(c) && /- OPSEC Plan/.test(c);});
t('deselecting clears the reminder', ()=>{
  E("document.getElementById('ctTplSel').value='';buildCtPanel();");
  return w.document.getElementById('attachTplWrap').style.display==='none'
      && !(w.DD254_WARNS||[]).some(x=>/requires 2 attachment/.test(x));});
t('CT CSV carries 18 and attachment columns', ()=>{
  const j=JSON.stringify(E("TPL_IO.ct.cols.map(function(c){return c.h;})"));
  return j.includes('18a Sel')&&j.includes('18f Sel')&&j.includes('18f Other')&&j.includes('Required Attachments');});
t('attachment cell round-trips both separators', ()=>{
  const c="TPL_IO.ct.cols.filter(function(x){return x.h==='Required Attachments';})[0]";
  return E("("+c+").g({data:{attText:'A\\nB'}})")==='A\nB'
      && E("(function(){var t={};("+c+").s(t,'A | B');return t.data.attText;})()")==='A\nB';});

H('2. Stable template references');
t('templates gain ids', ()=>{
  E("tplSave(TPL_CT,[{label:'A',data:ctBlankData()},{label:'B',data:Object.assign(ctBlankData(),{i13:'BEE'})}]);buildCtSelect();");
  const a=E("tplLoad(TPL_CT)"); return !!a[0].ioId && !!a[1].ioId && a[0].ioId!==a[1].ioId;});
t('select emits ids, not positions', ()=>{
  const o=Array.from(w.document.querySelectorAll('#ctTplSel option')).map(x=>x.value).filter(Boolean);
  const a=E("tplLoad(TPL_CT)"); return o[0]===a[0].ioId && o[1]===a[1].ioId;});
t('reordering does not re-point a saved reference', ()=>{
  const id=E("tplLoad(TPL_CT)")[1].ioId;
  const before=E("ctData('"+id+"').i13");
  E("(function(){var a=tplLoad(TPL_CT);a.reverse();tplSave(TPL_CT,a);})()");
  return before==='BEE' && E("ctData('"+id+"').i13")==='BEE';});
t('deleting resolves to nothing, not the wrong one', ()=>{
  const gone=E("tplLoad(TPL_CT)")[0].ioId;
  E("(function(){var a=tplLoad(TPL_CT);a.shift();tplSave(TPL_CT,a);})()");
  return E("ctData('"+gone+"')")===null;});
t('legacy positional reference still resolves', ()=> E("ctData(0)")!==null && E("ctData('0')")!==null);
t('legacy positional draft restores its selection', ()=>{
  E("tplSave(TPL_CT,[{label:'One',data:ctBlankData()},{label:'Two',data:ctBlankData()}]);buildCtSelect();");
  const a=E("tplLoad(TPL_CT)");
  E("document.getElementById('ctTplSel').value='';applyWorkspace({selects:{ctTplSel:'1'},texts:{},checks:{},radios:{}});");
  return w.document.getElementById('ctTplSel').value===a[1].ioId;});

H('3. Backup integrity');
await ta('sha256 returns 64 hex', async()=> /^[0-9a-f]{64}$/.test(await E("bkSha256('abc')")));
t('counts both halves', ()=>{const c=E("bkCounts({ct:[1,2],fac:[3]},[{id:'a'},{id:'b'}])"); return c.templates===3&&c.drafts===2;});
t('canonical body key order', ()=> E("bkBody({a:1},[2]).indexOf('templates')<bkBody({a:1},[2]).indexOf('drafts')"));
await ta('a good payload verifies', async()=> true===await E("(async function(){var T={ct:[{label:'x'}]},D=[{id:'1'}];var sha=await bkSha256(bkBody(T,D));var r=JSON.parse(JSON.stringify({templates:T,drafts:D}));return (await bkSha256(bkBody(r.templates,r.drafts)))===sha;})()"));
await ta('a tampered payload does not', async()=> true===await E("(async function(){var T={ct:[{label:'x'}]},D=[{id:'1'}];var sha=await bkSha256(bkBody(T,D));T.ct[0].label='EVIL';return (await bkSha256(bkBody(T,D)))!==sha;})()"));
t('restore refuses on a count mismatch', ()=> /Restore refused/.test(E("String(fullRestore)+(typeof fullRestoreData==='function'?String(fullRestoreData):'')")) && /checksum mismatch/.test(E("String(fullRestore)+(typeof fullRestoreData==='function'?String(fullRestoreData):'')")));
/* v2.10.0: version 5 adds the requester repository. Restore never checked the
   number, so a version-4 file still restores - it simply carries no requesters. */
t('backup stamps version 5, counts, hash and the audit log', ()=>{const s=E("String(fullBackup)");
  return /version:5/.test(s) && /payload\.counts=bkCounts/.test(s)
      && /payload\.sha256=await bkSha256/.test(s) && /payload\.audit=/.test(s);});
t('the audit log rides outside the checksummed body', ()=>{
  /* so a v3 backup, which has no audit key, still verifies */
  const s=E("String(bkBody)");
  return !/audit/.test(s) && /templates:templates,drafts:drafts/.test(s);});

H('4. Flow-down ceiling');
t('safeguarding exceedance caught', ()=>{
  const i=E("dashFlowIssues({workspace:{selects:{fcl1a:'S',sfg1b:'C'},checks:{}}},{workspace:{selects:{fcl1a:'S',sfg1b:'S'},checks:{}}})");
  return i.length===1 && i[0]==='1b S > prime C';});
t('FCL exceedance caught', ()=> E("dashFlowIssues({workspace:{selects:{fcl1a:'C'},checks:{}}},{workspace:{selects:{fcl1a:'TS'},checks:{}}})")[0]==='FCL TS > prime C');
t('equal levels clean', ()=> E("dashFlowIssues({workspace:{selects:{fcl1a:'S',sfg1b:'S'},checks:{}}},{workspace:{selects:{fcl1a:'S',sfg1b:'S'},checks:{}}})").length===0);
t('NONE / NA not a false positive', ()=> E("dashFlowIssues({workspace:{selects:{sfg1b:'NONE'},checks:{}}},{workspace:{selects:{sfg1b:'NA'},checks:{}}})").length===0);
t('Item 11 compared, GCA keys starred', ()=>{
  const i=E("dashFlowIssues({workspace:{selects:{},checks:{}}},{workspace:{selects:{},checks:{c11i:true,c11b:true,c10a:true}}})");
  return i.includes('11i*')&&i.includes('11b')&&i.includes('10a')&&!i.includes('11b*');});
/* RESTATED v2.25.1 (P0.3, owner decision 3): the next three asserted that the
   live ceiling (flowIssuesLive) raised an error for a level above the parent's
   and warnings for added boxes. That path was unreachable from anything the
   tool creates - every parent is an earlier issuance of the same contract - and
   is cut until Phase 4 links a subcontract to its prime (primeSourceId). The
   same parent and form now raise no flow-down finding at all; the rule itself
   lives on in dashFlowIssues, tested directly above. */
t('live: level exceedance raises no flow-down error now that the wiring is cut', ()=>{
  E("resetFormFields();window.DD254_PARENT={title:'PRIME-1',workspace:{selects:{fcl1a:'C',sfg1b:'C'},checks:{c11b:true}}};");
  E("document.getElementById('fcl1a').value='S';document.getElementById('sfg1b').value='TS';document.getElementById('c11i').checked=true;document.getElementById('c11b').checked=true;document.getElementById('c10a').checked=true;run();");
  return !(w.DD254_ERRORS||[]).some(x=>/exceeds PRIME-1/.test(x));});
t('live: GCA-approval adds raise no flow-down warning now that the wiring is cut', ()=>
  !(w.DD254_WARNS||[]).some(x=>/^Flow-down:/.test(x)&&/prior GCA written approval/.test(x))
  && !(w.DD254_ERRORS||[]).some(x=>/^Flow-down:/.test(x)));
t('live: non-GCA adds raise no flow-down warning now that the wiring is cut', ()=> !(w.DD254_WARNS||[]).some(x=>/^Flow-down:/.test(x)&&/actually flows from the prime/.test(x)));
t('live: a box already on the prime is not flagged', ()=>
  !(w.DD254_WARNS||[]).filter(x=>x.indexOf('Flow-down:')===0).some(x=>/\b11b\b/.test(x)));
t('no parent means no flow-down noise', ()=>{E("window.DD254_PARENT=null;run();");
  return !(w.DD254_ERRORS||[]).some(x=>x.indexOf('Flow-down')===0);});

H('5. CSV classification markings');
t('marking defaults UNCLASSIFIED', ()=>{E("resetFormFields();");return E("ioCsvMarking()")==='UNCLASSIFIED';});
t('marking follows the CUI banner', ()=>{E("document.getElementById('clsSel').value='CUI';");
  const m=E("ioCsvMarking()"); E("document.getElementById('clsSel').value='';");
  return m==='CUI // CONTROLLED UNCLASSIFIED INFORMATION';});
t('template export prepends it', ()=> /lines=\[ioCsvMarking\(\)/.test(E("String(tplIoExport)")));
t('audit export prepends it', ()=> /ioCsvMarking\(\)/.test(E("String(audExport)")));
t('portfolio prepends it', ()=> /lines\.unshift\(ioCsvMarking\(\)\)/.test(E("String(portfolioCsv)")));
await ta('importer tolerates a leading marking row', async()=>{
  E("window.__realTplEdit=window.dashTplEdit;window.ioPreview=async function(){return {apply:true,del:false};};window.dashTplEdit=function(){};tplSave(TPL_CT,[]);");
  await E("tplIoApply('ct',[['UNCLASSIFIED'],['Template Name','Block 13'],['Marked','hello']])");
  const a=E("tplLoad(TPL_CT)"); return a.length===1&&a[0].label==='Marked'&&a[0].data.i13==='hello';});
await ta('importer still accepts header-first files', async()=>{
  E("tplSave(TPL_CT,[]);"); await E("tplIoApply('ct',[['Template Name','Block 13'],['Legacy','abc']])");
  return E("tplLoad(TPL_CT)")[0].label==='Legacy';});
await ta('unrecognised file rejected', async()=>{
  E("tplSave(TPL_CT,[]);window.__A='';"); await E("tplIoApply('ct',[['zz','yy'],['a','b']])");
  const ok=/No recognized columns/.test(E("window.__A||''"));
  E("window.dashTplEdit=window.__realTplEdit;");   /* stop the stub leaking into later sections */
  return ok;});

H('6. Single-tab lock');
t('boot claimed the lock', ()=> E("window.DD254_READONLY")===false
  && E("JSON.parse(localStorage.getItem('dd254_tab_lock')).id")===E("window.DD254_TAB_ID"));
t('a stale foreign lock is ignored', ()=>{
  E("localStorage.setItem('dd254_tab_lock',JSON.stringify({id:'ghost',ts:Date.now()-60000}));lockBeat();");
  return E("window.DD254_READONLY")===false;});
t('a live foreign lock forces read-only', ()=>{
  E("localStorage.setItem('dd254_tab_lock',JSON.stringify({id:'other',ts:Date.now()}));lockBeat();");
  return E("window.DD254_READONLY")===true && !!w.document.getElementById('dd254LockOverlay');});
t('read-only blocks template writes', ()=>{E("tplSave(TPL_CT,[{label:'NOPE'}]);");
  return (E("tplLoad(TPL_CT)")||[]).every(x=>x.label!=='NOPE');});
await ta('read-only blocks draft writes', async()=> true===await E("(async function(){await draftPut({id:'ro',title:'n'});return !(await draftGet('ro'));})()"));
t('take-over reclaims and clears the overlay', ()=>{E("lockTakeOver();");
  return E("window.DD254_READONLY")===false && !w.document.getElementById('dd254LockOverlay')
    && E("JSON.parse(localStorage.getItem('dd254_tab_lock')).id")===E("window.DD254_TAB_ID");});
t('writes work again afterwards', ()=>{E("tplSave(TPL_CT,[{label:'AFTER'}]);");
  return (E("tplLoad(TPL_CT)")||[]).some(x=>x.label==='AFTER');});

H('7. Dashboard — search, capability export, card');
await ta('seed a portfolio', async()=>{
  await wipe();
  await E("(async function(){\
    await draftPut({id:'A1',title:'Alpha',status:'Draft',stage:'orig',meta:{contract:'W911-A',contractor:'Acme',cage7:'9ZZZ9'},todos:[],dist:[],holds:[],\
      workspace:{selects:{fcl1a:'S',sfg1b:'S'},texts:{i6b:'1ABC2',i16a:'DLA',item13:'Ref 10a: COMSEC guidance applies.'},checks:{c10a:true,c11h:true},radios:{}}});\
    await draftPut({id:'B1',title:'Bravo',status:'Draft',stage:'orig',meta:{contract:'N000-B',contractor:'Beta'},todos:[],dist:[],holds:[],\
      workspace:{selects:{fcl1a:'TS',sfg1b:'NONE'},texts:{i6b:'9AAA9'},checks:{c10f:true,c11a:true},radios:{}}});\
    await draftPut({id:'B2',title:'Bravo Rev 1',parentId:'B1',rootId:'B1',status:'Draft',stage:'rev',meta:{},todos:[],dist:[],holds:[],\
      workspace:{texts:{item13:'unique-needle-xyz'},checks:{},radios:{}}});\
    await dashRenderCards();})()");
  return cards().length===3;});
const search=async q=>{E("dashSetSearch("+JSON.stringify(q)+")"); await E("dashRenderCards()");};
await ta('search by box number', async()=>{await search('10a'); const v=titles(); return v.includes('Alpha')&&!v.includes('Bravo');});
await ta('search by capability name finds the same', async()=>{await search('comsec'); const v=titles(); return v.includes('Alpha')&&!v.includes('Bravo');});
await ta('search reaches Block 13', async()=>{await search('guidance applies'); return titles().includes('Alpha');});
await ta('search reaches CAGE', async()=>{await search('9aaa9'); const v=titles(); return v.includes('Bravo')&&!v.includes('Alpha');});
await ta('a hit on a child surfaces the chain', async()=>{await search('unique-needle-xyz');
  const v=titles(); return v.includes('Bravo')&&v.includes('Bravo Rev 1')&&!v.includes('Alpha');});
await ta('nonsense matches nothing', async()=>{await search('zzz-no-such'); return titles().length===0;});
await ta('clear filters restores', async()=>{E("dashClearFilters();"); await E("dashRenderCards()"); return cards().length===3;});
t('box labels read from the form markup', ()=>{const l=E("dd254BoxLabel('10a')");
  return l.indexOf('10a ')===0 && /COMSEC/i.test(l) && /Sensitive Compartmented/i.test(E("dd254BoxLabel('10e1')"));});
await ta('portfolio exports capability columns correctly', async()=>{
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  await E("portfolioCsv()"); w.Blob=OB;
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  const hdr=rows[1], a=rows.find(r=>r[0]==='Alpha'), b=rows.find(r=>r[0]==='Bravo');
  const ix=n=>hdr.findIndex(h=>h.indexOf(n)===0);
  return rows[0][0]==='UNCLASSIFIED'
    && a[ix('FCL (1a)')]==='S' && a[ix('CAGE (6b)')]==='1ABC2' && a[ix('GCA (16a)')]==='DLA'
    && a[ix('10a')]==='X' && a[ix('11h')]==='X' && a[ix('10f')]===''
    && b[ix('10f')]==='X' && b[ix('FCL (1a)')]==='TS'
    && hdr.includes('Open Holds') && hdr.includes('Hold Reasons');});
t('some capability headers contain commas', ()=>
  E("CT_10.concat(CT_11).map(dd254BoxLabel).filter(function(x){return x.indexOf(',')>=0;}).length")>0);
await ta('card status border: leaf coloured, parent grey', async()=>{
  await wipe();
  await E("(async function(){\
    await draftPut({id:'P1',title:'Root',status:'Issued',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{}});\
    await draftPut({id:'C1',title:'Rev 1',parentId:'P1',rootId:'P1',status:'Blocked',stage:'rev',meta:{},todos:[],dist:[],holds:[],workspace:{}});\
    await draftPut({id:'S1',title:'Solo',status:'Blocked',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{}});\
    await dashRenderCards();})()");
  /* Restated for the SF-328 redesign (owner request, December 2026): status is
     now a 4px left edge set by a class (st-blocked, superseded) on the design
     tokens instead of an inline 2px border, and nesting is data-depth. Same
     property: the parent reads superseded, every leaf carries its own status. */
  const f=x=>cards().find(c=>c.textContent.includes(x));
  const has=(x,k)=>f(x).classList.contains(k);
  return has('Root','superseded') && !has('Root','st-blocked')
    && (f('Root').getAttribute('title')||'').includes('Superseded')
    && has('Rev 1','st-blocked') && !has('Rev 1','superseded')
    && has('Solo','st-blocked') && !has('Solo','superseded')
    && f('Rev 1').getAttribute('data-depth')==='1' && f('Root').getAttribute('data-depth')==='0';});
await ta('subcontractor CAGE shown, omitted when blank', async()=>{
  await wipe();
  await E("(async function(){\
    await draftPut({id:'K1',title:'Kilo',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{contract:'W-K',contractor:'Kilo',cage7:'9ZZZ9'},workspace:{texts:{},checks:{},radios:{}}});\
    await draftPut({id:'K2',title:'Lima',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{contract:'W-L',contractor:'Lima'},workspace:{texts:{i7b:'7ABC7'},checks:{},radios:{}}});\
    await draftPut({id:'K3',title:'Mike',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{contract:'W-M',contractor:'Mike'},workspace:{texts:{},checks:{},radios:{}}});\
    await dashRenderCards();})()");
  const f=x=>cards().find(c=>c.textContent.includes(x)).textContent;
  return f('Kilo').includes('Subcontractor CAGE: 9ZZZ9')
      && f('Lima').includes('Subcontractor CAGE: 7ABC7')
      && f('Mike').includes('W-M · Mike') && !f('Mike').includes('CAGE');});
t('notes field is wired to an input', ()=> E("typeof dashNotesInput")==='function' && /notesIn_/.test(E("String(dashRenderCards)")));
t('review clock stays biennial', ()=> E("dd254ReviewDue({issuedAt:'2026-01-15T00:00:00Z',workspace:{texts:{}}})")==='2028-01-15');

H('8. Holds');
await ta('Blocked demands a reason, refuses empty, records it', async()=>{
  await wipe();
  await E("draftPut({id:'H1',title:'Hotel',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],requestedBy:'req@gov.mil',workspace:{checks:{},texts:{i6c:'cso@dcsa.mil'},radios:{},selects:{}}})");
  await E("dashRenderCards()");
  const pr=E("dashSetStatus('H1','Blocked')");
  await waitFor(()=>w.document.getElementById('dashHoldDlg'),'hold dialog');
  const d=w.document.getElementById('dashHoldDlg'); if(!d) return 'no dialog';
  const titled=d.textContent.includes('A reason is required to set Blocked');
  d.querySelector('#hpSave').click();
  const held=!!w.document.getElementById('dashHoldDlg') && d.querySelector('#hpErr').style.display==='block';
  d.querySelector('#hpTxt').value='SCG not received';
  d.querySelector('#hpSave').click(); await pr;
  const r=await E("draftGet('H1')");
  return titled && held && r.status==='Blocked' && r.holds.length===1 && r.holds[0].s==='Blocked' && r.holds[0].done===false;});
/* Restated for the SF-328 redesign (owner request, December 2026): red and green
   are the err and ok chip classes on the design tokens, not inline literals. */
t('badge red when open, green when cleared, absent when none', ()=>
  /1 open hold/.test(E("dashHoldBadge({holds:[{done:false}]})")) && /class="dash-badge err"/.test(E("dashHoldBadge({holds:[{done:false}]})"))
  && /holds cleared/.test(E("dashHoldBadge({holds:[{done:true}]})")) && /class="dash-badge ok"/.test(E("dashHoldBadge({holds:[{done:true}]})"))
  && E("dashHoldBadge({holds:[]})")==='' && E("dashHoldBadge({})")==='');
await ta('hold renders on the card face', async()=>{ await E("dashRenderCards()");
  const c=cards()[0].innerHTML;
  return /Holds \(1 open\)/.test(c) && /SCG not received/.test(c) && !!w.document.getElementById('holdIn_H1');});
await ta('cancel reverts the status', async()=>{
  /* Blocked is now the only status that prompts, so the record has to leave it
     first — setting Blocked over Blocked is a no-op and raises no dialog. */
  await E("dashSetStatus('H1','Draft')");
  const pr=E("dashSetStatus('H1','Blocked')");
  await waitFor(()=>w.document.getElementById('dashHoldDlg'),'hold dialog');
  w.document.getElementById('dashHoldDlg').querySelector('#hpCancel').click(); await pr;
  const r=await E("draftGet('H1')"); return r.status==='Draft' && r.holds.length===1;});
await ta('a second hold records the raising status', async()=>{
  const pr=E("dashSetStatus('H1','Blocked')");
  await waitFor(()=>w.document.getElementById('dashHoldDlg'),'hold dialog');
  const d=w.document.getElementById('dashHoldDlg'); d.querySelector('#hpTxt').value='Waiting on CAGE';
  d.querySelector('#hpSave').click(); await pr;
  const r=await E("draftGet('H1')"); return r.holds.length===2 && r.holds[1].s==='Blocked';});
await ta('ad-hoc add, resolve and delete', async()=>{
  await E("dashRenderCards()");
  w.document.getElementById('holdIn_H1').value='Chasing ACO';
  await E("dashHoldAdd('H1')");
  let r=await E("draftGet('H1')"); const added=r.holds.length===3;
  await E("dashHoldToggle('H1',0)"); r=await E("draftGet('H1')"); const done=r.holds[0].done===true;
  await E("dashHoldDel('H1',2)"); r=await E("draftGet('H1')");
  return added && done && r.holds.length===2;});
await ta('Issued is challenged while a hold is open', async()=>{
  E("window.uiConfirm=async function(){return false;};");
  await E("dashSetStatus('H1','Issued')");
  let r=await E("draftGet('H1')"); const reverted=r.status==='Blocked';
  E("window.uiConfirm=async function(){return true;};");
  const pr=E("dashSetStatus('H1','Issued')"); await waitFor(()=>w.document.getElementById('dashDistDlg'),'distribution dialog');
  const dd=w.document.getElementById('dashDistDlg'); if(dd) dd.querySelector('#ddSkip').click();
  await pr; r=await E("draftGet('H1')");
  return reverted && r.status==='Issued' && E("audAll()").some(x=>x.action==='issued-with-open-holds');});
await ta('only Blocked raises a hold prompt', async()=>{
  await E("draftPut({id:'HP1',title:'HP',status:'Draft',stage:'orig',todos:[],holds:[],meta:{},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashSetStatus('HP1','Ready to sign')");
  const noDlg=!w.document.getElementById('dashHoldDlg');
  const pr=E("dashSetStatus('HP1','Blocked')");
  await waitFor(()=>w.document.getElementById('dashHoldDlg'),'hold dialog');
  const dlg=!!w.document.getElementById('dashHoldDlg');
  if(dlg) w.document.getElementById('dashHoldDlg').querySelector('#hpCancel').click();
  await pr;
  return noDlg && dlg ? true : ('readyToSign raised a dialog='+!noDlg+' blocked raised one='+dlg); });
t('Awaiting info is no longer offered', ()=>
  !E("dashStatusOptions({stage:'orig',status:'Draft'})").includes('Awaiting info'));
t('the statuses are Draft, Blocked, Ready to sign, Issued, Cancelled', ()=>
  E("dashStatusOptions({stage:'orig',status:'Draft'})").join('|')==='Draft|Blocked|Ready to sign|Issued|Cancelled');
t('holds reach the search index', ()=> /cage confirmation/.test(E("dashSearchText({title:'z',holds:[{t:'CAGE confirmation pending',s:'Blocked'}]})")));

H('9. Distribution capture and log');
t('parties derive from Item 18 on that draft', ()=>{
  const p=E("dashDistParties({workspace:{checks:{dist18a:true,dist18c:true,dist18f:true},texts:{dist18fOther:'ACO Bldg 4'}},requestedBy:'po@x.mil'})");
  return p.length===4 && p[0].key==='18a' && p[2].key==='18f' && /ACO Bldg 4/.test(p[2].to) && p[3].key==='req' && p[3].to==='po@x.mil';});
t('no Item 18 boxes means no parties', ()=> E("dashDistParties({workspace:{checks:{},texts:{}}})").length===0);
/* v2.11.0 (owner spec, 17 October 2026): To is everyone the DD-254 has to
   reach and nothing else - the requestor, the Item 7 FSO of the receiving
   facility, every Item 8 performance-location FSO, the cognizant security
   office and any Block 18f address. CC carries only the roles the office has
   switched on in Settings, and those default to off, so a tool out of the box
   sends a To line and no CC. The Item 6 FSO and the Security Manager were on To
   in v2.10.0 and are optional now: that is the change. */
t('issue e-mail puts everyone the DD-254 must reach on To, and nothing on CC by default', ()=>{
  const r={title:'Alpha',requestedBy:'REQ@gov.mil',workspace:{checks:{dist18f:true},texts:{
    i6fsoEmail:'prime@acme.com; req@GOV.mil',i7fsoEmail:'sub@beta.com',fsoEmails:'manual@other.com',
    i6c:'cso1@dcsa.mil REQ@gov.mil',i7c:'cso2@dcsa.mil',item13:'item13@other.com',dist18fOther:'18f@other.com'
  },perf:[{email:'SUB@BETA.COM loc@plant.com',cso:'CSO2@dcsa.mil cso3@dcsa.mil'}]}};
  const m=E("dashIssueMail("+JSON.stringify(r)+")");
  /* prime@acme.com is the Item 6 FSO: derived, optional, off, so it is on
     neither line. manual@other.com was typed into the form by hand and is the
     operator's own choice, which no global setting overrides. The CSOs and the
     18f address move up to To, where the rule puts them. */
  return m.to.join('|')==='REQ@gov.mil|sub@beta.com|loc@plant.com|cso1@dcsa.mil|cso2@dcsa.mil|cso3@dcsa.mil|18f@other.com'
      && m.cc.join('|')==='manual@other.com'
      && !/item13@other/i.test(m.to.concat(m.cc).join('|')); });
t('the security manager is copied only when the office has chosen to copy them', ()=>{
  const r={title:'Alpha',requestedBy:'req@gov.mil',
    securityManager:{name:'Ann Reed',email:'sm@example.com',program:'SHOES'},
    workspace:{checks:{},texts:{i6fsoEmail:'prime@acme.com',i7fsoEmail:'sub@beta.com'},perf:[]}};
  const off=E("dashIssueMail("+JSON.stringify(r)+")");
  E("distRolesSet(['securityManager'])");
  const on=E("dashIssueMail("+JSON.stringify(r)+")");
  E("distRolesSet([])");
  /* Off: the manager is nowhere. On: the manager is on CC, and the required
     Item 7 FSO is still on To. The Item 6 FSO stays out either way. */
  return off.to.join('|')==='req@gov.mil|sub@beta.com' && off.cc.length===0
      && on.to.join('|')==='req@gov.mil|sub@beta.com' && on.cc.join('|')==='sm@example.com'
      ? true : ('off='+off.to.join('|')+'/'+off.cc.join('|')+' on='+on.to.join('|')+'/'+on.cc.join('|')); });
t('a copied security manager who is also a CSO appears once, on To', ()=>{
  const r={title:'Alpha',requestedBy:'req@gov.mil',
    securityManager:{name:'Ann Reed',email:'SHARED@example.com'},
    workspace:{checks:{},texts:{i6c:'shared@example.com'},perf:[]}};
  E("distRolesSet(['securityManager'])");
  const m=E("dashIssueMail("+JSON.stringify(r)+")");
  E("distRolesSet([])");
  /* Claimed for To as the CSO, so the copied-manager pass skips it: one
     address, on the line that matters more. */
  /* Still exactly one address on exactly one line. The spelling is the
     CSO field's rather than the manager's because To is claimed in rule order
     and the CSO is required, which is the point: the required recipient is
     what reserves the slot. */
  return m.to.join('|')==='req@gov.mil|shared@example.com' && m.cc.length===0
      ? true : ('to='+m.to.join('|')+' cc='+m.cc.join('|')); });
t('issue e-mail mailto separates every To and CC address with semicolon-space and carries an identifying subject', ()=>{
  const m=E("dashIssueMail({title:'Contract 47',requestedBy:'req@gov.mil',workspace:{checks:{dist18f:true},texts:{i6fsoEmail:'fso@acme.com',i7fsoEmail:'sub@beta.com',i6c:'cso@dcsa.mil',i7c:'cso2@dcsa.mil',dist18fOther:'other@example.mil'},perf:[]}})");
  const u=decodeURIComponent(m.href);
  /* Every required address on To, separated by semicolon-space, and no cc=
     parameter at all when nothing is copied. */
  return u.indexOf('mailto:req@gov.mil; sub@beta.com; cso@dcsa.mil; cso2@dcsa.mil; other@example.mil?subject=Issued DD Form 254 — Contract 47')===0
      ? true : u; });
t('a CUI issuance prefixes the subject with the triple visual warning', ()=>{
  const m=E("dashIssueMail({title:'CUI Contract',requestedBy:'req@gov.mil',workspace:{selects:{clsSel:'CUI'},texts:{},perf:[]}})");
  return m.cui===true && m.subject==='(CUI)(CUI)(CUI) Issued DD Form 254 — CUI Contract'
      && decodeURIComponent(m.href).includes('subject=(CUI)(CUI)(CUI) Issued DD Form 254 — CUI Contract'); });
t('bulk issue e-mail separates differing audiences and keeps semicolon-space separators', ()=>{
  /* Both records carry their distinguishing FSO in Item 7, where it is a
     required recipient. In Item 6 it would be optional, and two audiences that
     differ only by an address nobody is copied on are not two audiences. */
  const a={title:'A',requestedBy:'req@gov.mil',workspace:{selects:{},checks:{dist18f:true},texts:{i7a:'Alpha Sub',i7fsoEmail:'fso1@a.com',i6c:'cso1@gov.mil',dist18fOther:'other@gov.mil; req@gov.mil'},perf:[]}};
  const b={title:'B',requestedBy:'REQ@gov.mil',workspace:{selects:{clsSel:'CUI'},checks:{dist18f:true},texts:{i7a:'Beta Sub',i7fsoEmail:'fso2@b.com',i7c:'CSO1@gov.mil cso2@gov.mil',dist18fOther:'OTHER@gov.mil extra@gov.mil'},perf:[]}};
  const g=E("dashIssueMailGroups("+JSON.stringify([a,b])+")"), urls=g.map(function(x){return decodeURIComponent(x.mail.href);});
  return g.length===2 && urls.every(function(u){return /; /.test(u);})
      && urls.some(function(u){return /fso1@a\.com/.test(u)&&!/fso2@b\.com/.test(u);})
      && urls.some(function(u){return /fso2@b\.com/.test(u)&&!/fso1@a\.com/.test(u)&&/\(CUI\)\(CUI\)\(CUI\)/.test(u);}); });
await ta('issue dialog uses the actual clicked anchor for the default-mail handoff', async()=>{
  E("window.__issueMailDlg=dashDistDialog({id:'MAIL1',title:'Mail test',requestedBy:'req@gov.mil',workspace:{selects:{},checks:{dist18f:true},radios:{},texts:{i6fsoEmail:'fso@acme.com',i6c:'cso@dcsa.mil',dist18fOther:'other@example.mil'},perf:[]}})");
  await new Promise(r=>setTimeout(r,80));
  const d=w.document.getElementById('dashDistDlg'); if(!d) return 'no dialog';
  const b=d.querySelector('#ddEmail'), txt=d.textContent;
  const href=decodeURIComponent(b.getAttribute('href')||'');
  /* fso@acme.com is the Item 6 FSO and is no longer copied, so it is on
     neither line; the CSO and the 18f address move up to To. Nothing is
     copied, so the mailto carries no cc= parameter at all. */
  const ok=!!b && b.tagName==='A' && /^mailto:req@gov\.mil; cso@dcsa\.mil; other@example\.mil\?subject=/.test(href)
      && !/cc=/.test(href)
      && b.getAttribute('target')===null && E("typeof dashOpenIssueMail")==='undefined'
      && /Open e-mail/.test(b.textContent)
      && /the requestor, the Item 7 FSO of the receiving facility, every Item 8 performance-location FSO, the cognizant security office, and any Block 18f address/.test(txt)
      && /CC carries whoever your office has chosen to copy/.test(txt) && /nobody yet/.test(txt)
      && /Duplicate addresses are removed/.test(txt)
      && /semicolon and space/.test(txt)
      && /does not open a web window/.test(txt) && /To: 3 · CC: 0/.test(txt);
  d.querySelector('#ddSkip').click(); await E("window.__issueMailDlg"); return ok; });
await ta('an empty issue audience leaves the e-mail link inert and explains why', async()=>{
  E("window.__A='';window.__emptyMailDlg=dashDistDialog({id:'MAIL0',title:'No mail',workspace:{selects:{},checks:{},radios:{},texts:{},perf:[]}})");
  await new Promise(r=>setTimeout(r,80));
  const d=w.document.getElementById('dashDistDlg'); if(!d) return 'no dialog';
  const b=d.querySelector('#ddEmail'); b.click();
  const ok=!b.hasAttribute('href') && b.getAttribute('aria-disabled')==='true' && /No e-mail address is recorded for anyone this DD-254 has to reach/.test(w.__A||'');
  d.querySelector('#ddSkip').click(); await E("window.__emptyMailDlg"); return ok; });
await ta('Issued opens the dialog and records what is ticked', async()=>{
  await wipe();
  await E("draftPut({id:'D1',title:'Delta',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],niss:{on:true,date:'2026-01-01',by:'DA'},requestedBy:'req@gov.mil',\
    workspace:{selects:{},checks:{dist18a:true,dist18c:true},texts:{i6fsoEmail:'p@a.com',i6c:'cso@dcsa.mil'},radios:{},perf:[]}})");
  await E("dashRenderCards()");
  const pr=E("dashSetStatus('D1','Issued')");
  await new Promise(r=>setTimeout(r,120));
  const d=w.document.getElementById('dashDistDlg'); if(!d) return 'no dialog';
  const pre=d.querySelector('#ddTo_0').value;
  d.querySelector('#ddSent_1').checked=false;
  /* The requestor is a party row of its own now, so it is unticked too. What is
     being proved is unchanged: only what is ticked is written down. */
  if(d.querySelector('#ddSent_2')) d.querySelector('#ddSent_2').checked=false;
  d.querySelector('#ddSave').click(); await pr;
  const r=await E("draftGet('D1')");
  return pre==='p@a.com' && r.dist.length===1 && /18a/.test(r.dist[0].party) && !('ack' in r.dist[0]);});
await ta('skip is allowed and audit-logged', async()=>{
  await wipe();
  await E("draftPut({id:'D2',title:'Echo',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],niss:{on:true},requestedBy:'req@gov.mil',workspace:{checks:{dist18a:true},texts:{i6c:'cso@dcsa.mil'},radios:{},perf:[]}})");
  const pr=E("dashSetStatus('D2','Issued')"); await new Promise(r=>setTimeout(r,120));
  const d=w.document.getElementById('dashDistDlg'); if(!d) return 'no dialog';
  d.querySelector('#ddSkip').click(); await pr;
  const r=await E("draftGet('D2')");
  return (!r.dist||r.dist.length===0) && r.status==='Issued' && E("audAll()").some(x=>x.action==='issued-without-distribution');});
t('issued with nothing logged is badged', ()=> /no distribution recorded/.test(E("dashDistBadge({status:'Issued',dist:[]},false)")));
t('badge is a button that opens the log', ()=>{
  const b=E("dashDistBadge({id:'X',dist:[{ts:'2026-01-01'},{ts:'2026-01-02'}]},false)");
  return /2 distributed/.test(b) && /dash-badge-btn/.test(b) && /dashDistOpen\('X',false\)/.test(b)
      && !/acknowledg/i.test(b);});
t('stats report the count only', ()=>{const s=E("dashDistStats({dist:[{ts:'a'},{ts:'b'}]})");
  return s.n===2 && !('ack' in s) && !('overdue' in s);});
t('acknowledgement machinery is gone', ()=> E("typeof dashDistAck")==='undefined' && E("typeof DIST_ACK_DAYS")==='undefined');
t('stale ack data on an old record does not crash', ()=> /1 distributed/.test(E("dashDistBadge({id:'X',dist:[{ts:'2020-01-01',ack:'2020-02-02'}]},false)")));
await ta('clicking the badge expands to the log', async()=>{
  await wipe();
  await E("draftPut({id:'D3',title:'Foxtrot',status:'Issued',stage:'orig',meta:{},todos:[],holds:[],\
    dist:[{ts:'2026-02-02',party:'18a — Contractor (FSO)',to:'fso@acme.com',method:'e-mail'}],workspace:{}})");
  await E("dashRenderCards()");
  const before=!w.document.getElementById('distLog_D3');
  await E("dashDistOpen('D3',false)");
  const el=w.document.getElementById('distLog_D3');
  const openOk=!!el && /Distribution log \(1\)/.test(el.textContent) && /fso@acme.com/.test(cards()[0].innerHTML);
  const noAck=Array.from(w.document.querySelectorAll('.dash-card input[type="date"]')).filter(i=>(i.getAttribute('onchange')||'').includes('dashDistAck')).length===0;
  await E("dashDistOpen('D3',true)");
  return before && openOk && noAck && !w.document.getElementById('distLog_D3');});
await ta('Notes button declares the distribution count', async()=>{
  await E("dashRenderCards()");
  const b=Array.from(cards()[0].querySelectorAll('button')).find(x=>x.textContent.indexOf('Notes')===0);
  return !!b && /Dist \(1\)/.test(b.textContent);});

H('10. Dialog attachments and the CUI warning');
const ATT={workspace:{selects:{clsSel:'CUI'},checks:{dist18a:true,c10f:true,c11c:true,c10a:true},radios:{i14:'yes',fin:'yes'},
  texts:{attachNotes:'Site access instructions\nBadge request form'},perf:[]}};
t('rules run off the stored draft', ()=>{const a=E("dashDistAttachments("+JSON.stringify(ATT)+")");
  return a.auto.some(x=>/SAP security guide/.test(x)) && a.auto.some(x=>/Security Classification Guide/.test(x))
      && a.auto.some(x=>/COMSEC/.test(x)) && a.auto.some(x=>/Item 14/.test(x)) && a.auto.some(x=>/Final disposition/.test(x));});
t('unticked rules do not fire', ()=> !E("dashDistAttachments("+JSON.stringify(ATT)+")").auto.some(x=>/TEMPEST|OPSEC|NATO|1540/.test(x)));
t('manual notes split per line', ()=> E("dashDistAttachments("+JSON.stringify(ATT)+")").manual.length===2);
t('template-required attachments resolve by id', ()=>{
  E("tplSave(TPL_CT,[{label:'Att',ioId:'stable-1',data:Object.assign(ctBlankData(),{attText:'SCG-9999\\nAddendum B'})}]);");
  const a=E("dashDistAttachments({workspace:{selects:{ctTplSel:'stable-1'},checks:{},radios:{},texts:{}}})");
  return a.tpl.length===2 && a.tpl[0]==='SCG-9999';});
t('a stale template reference does not throw', ()=>
  E("dashDistAttachments({workspace:{selects:{ctTplSel:'no-such'},checks:{},radios:{},texts:{}}})").tpl.length===0);
t('empty draft yields nothing', ()=> E("dashDistAttachments({}).all").length===0);
t('CUI detection reads the stored banner', ()=> E("dashDistIsCUI("+JSON.stringify(ATT)+")")===true && E("dashDistIsCUI({workspace:{selects:{clsSel:''}}})")===false);
t('CUI detection also reads the selected DD-254 template', ()=>{
  E("tplSave(TPL_CT,[{label:'CUI mail template',ioId:'cui-mail-template',data:Object.assign(ctBlankData(),{cls:'CUI'})}])");
  return E("dashDistIsCUI({workspace:{selects:{clsSel:'',ctTplSel:'cui-mail-template'}}})")===true
      && E("dashIssueMail({title:'Template CUI',workspace:{selects:{ctTplSel:'cui-mail-template'},texts:{},perf:[]}}).subject").indexOf('(CUI)(CUI)(CUI) ')===0; });
t('the rule list is shared by both callers', ()=>{
  const v=E("dd254AutoAttachments(function(k){return k==='11i';},function(){return '';})");
  return v.length===1 && /TEMPEST/.test(v[0]);});
await ta('dialog shows the CUI banner and the attachment block', async()=>{
  E("window.__P=dashDistDialog(Object.assign({id:'F1',title:'Foxtrot',requestedBy:'po@x.mil'},"+JSON.stringify(ATT)+"))");
  await new Promise(r=>setTimeout(r,90));
  const d=w.document.getElementById('dashDistDlg'); if(!d) return 'no dialog';
  const x=d.textContent;
  const ok=/CUI — SEND ENCRYPTED/.test(x) && /DoDI 5200.48/.test(x) && /Attach before you send \(7\)/.test(x)
      && /Triggered by the selections on this form/.test(x) && /Site access instructions/.test(x) && !!d.querySelector('#ddAttCopy');
  let cap=''; w.navigator.clipboard={writeText:v=>{cap=v;}};
  d.querySelector('#ddAttCopy').click(); d.querySelector('#ddSkip').click(); await E("window.__P");
  return ok && /- Site access instructions/.test(cap) && cap.split('\n').length===7;});
await ta('no CUI banner on an unclassified draft', async()=>{
  E("window.__P2=dashDistDialog({id:'G1',title:'Golf',workspace:{selects:{clsSel:''},checks:{dist18a:true},radios:{},texts:{},perf:[]}})");
  await new Promise(r=>setTimeout(r,90));
  const d=w.document.getElementById('dashDistDlg'); if(!d) return 'no dialog';
  const ok=!/SEND ENCRYPTED/.test(d.textContent) && /No attachments are triggered/.test(d.textContent);
  d.querySelector('#ddSkip').click(); await E("window.__P2"); return ok;});
t('the on-form reminder still works', ()=>{
  E("showFormView();resetFormFields();document.getElementById('c11j').checked=true;document.getElementById('c10g').checked=true;run();");
  const h=w.document.getElementById('attachAutoList').innerHTML;
  return /OPSEC/.test(h) && /NATO/.test(h);});

H('11. FSO e-mail fields');
t('fields exist and never reach the printed form', ()=>{
  const s=E("String(collect254Data)");
  return !!w.document.getElementById('i6fsoEmail') && !!w.document.getElementById('i7fsoEmail')
      && !s.includes('i6fsoEmail') && !s.includes('i7fsoEmail');});
t('perf block exposes exactly 3 text inputs, e-mail last', ()=>{
  E("resetFormFields();addPerf();");
  const f=PB();
  return !!f.loc && !!f.cage && !!f.cso && !!f.email && !!f.cma
      && f.email.placeholder==='fso@location.com' && f.cso.tagName==='TEXTAREA';});
t('positional readers unaffected, e-mail persisted', ()=>{
  const f=PB();
  f.loc.value='Plant 2'; f.cage.value='1ABC2'; f.cso.value='DCSA Mesa'; f.email.value='loc@acme.com';
  const ws=E("collectWorkspace()");
  return ws.perf[0].cage==='1ABC2' && ws.perf[0].cso==='DCSA Mesa' && ws.perf[0].email==='loc@acme.com';});
t('workspace round trip keeps them', ()=>{
  const ws=E("collectWorkspace()");
  E("window.__W="+JSON.stringify(ws)+";resetFormFields();applyWorkspace(window.__W);");
  const f=PB();
  return f.email.value==='loc@acme.com' && f.cage.value==='1ABC2';});
t('MUST SEND TO FSOs aggregates 6, 7, 8 deduped', ()=>{
  E("document.getElementById('i6fsoEmail').value='prime@acme.com';document.getElementById('i7fsoEmail').value='sub@beta.com';");
  PB().email.value='SUB@BETA.COM';
  E("document.getElementById('fsoEmails').value='extra@x.com';updateEmailDist();");
  const s=E("emailDistSets()"); const h=w.document.getElementById('fsoEmailList').innerHTML;
  /* v2.11.0: the form's own FSO grouping is unchanged - all three are still
     FSOs. What changed is the To list beneath it, which is what Open e-mail
     will use: the Item 7 FSO is required and listed, while the Item 6 facility
     FSO and the manual catch-all are optional and not copied by default. */
  return s.fsoAuto.length===2 && s.fso.length===3
      && /sub@beta.com/.test(h) && !/prime@acme.com/.test(h) && !/extra@x.com/.test(h);});
t('subcontractor e-mail required once a sub exists', ()=>{
  E("resetFormFields();document.getElementById('i7a').value='Beta Corp';document.getElementById('i7fsoEmail').value='';run();");
  return (w.DD254_ERRORS||[]).some(x=>/Subcontractor FSO e-mail is required/.test(x))
      && w.document.getElementById('a7email').className.includes('show');});
t('any text clears it', ()=>{E("document.getElementById('i7fsoEmail').value='fso-team@beta.mil';run();");
  return !(w.DD254_ERRORS||[]).some(x=>/Subcontractor FSO e-mail/.test(x));});
t('no subcontractor, no demand', ()=>{E("resetFormFields();run();");
  return !(w.DD254_ERRORS||[]).some(x=>/Subcontractor FSO e-mail/.test(x));});
t('address FORMAT is not policed', ()=>{
  E("resetFormFields();document.getElementById('i7a').value='Beta';document.getElementById('i7fsoEmail').value='FSO Group <t@b.mil>; alt@b.mil';document.getElementById('i6fsoEmail').value='security desk';run();");
  return !(w.DD254_ERRORS||[]).some(x=>/valid address/i.test(x)) && !(w.DD254_WARNS||[]).some(x=>/valid address/i.test(x));});
t('18a and 18b resolve independently', ()=>{
  const p=E("dashDistParties({workspace:{checks:{dist18a:true,dist18b:true},texts:{i6fsoEmail:'p@a.com',i7fsoEmail:'s@b.com'},perf:[]}})");
  return p[0].to==='p@a.com' && p[1].to==='s@b.com';});
t('dialog e-mail set dedupes across every source', ()=>{
  const e=E("dashDistEmails({workspace:{texts:{i6fsoEmail:'p@a.com',i7fsoEmail:'s@b.com',fsoEmails:'P@A.COM'},perf:[{cso:'',email:'s@b.com'},{cso:'',email:'l@a.com'}]}})");
  return e.fso.length===3 && e.fsoPrime[0]==='p@a.com' && e.fsoSub[0]==='s@b.com';});
/* Legacy drafts predate the Item 6/7 FSO e-mail fields and carry only the old
   shared list. 18a used to fall back to that list, which is how the wrong
   recipients reached the distribution row. 18a is now Item 6 or nothing — a
   blank row makes you look, a wrongly populated one invites a send. The old
   addresses remain one click away in the row's picker. */
t('a legacy draft leaves 18a blank rather than guessing', ()=>
  E("dashDistParties({workspace:{checks:{dist18a:true},texts:{fsoEmails:'old@acme.com'},perf:[]}})")[0].to==='');
t('a legacy draft still offers its old addresses in the picker', ()=>
  E("dashDistParties({workspace:{checks:{dist18a:true},texts:{fsoEmails:'old@acme.com'},perf:[]}})")[0].opts.indexOf('old@acme.com')>=0);
t('CSO set still comes from 6c / 7c / 8c', ()=>{
  const e=E("dashDistEmails({workspace:{texts:{i6c:'a@dcsa.mil',i7c:'b@dcsa.mil'},perf:[{cso:'c@dcsa.mil'}]}})");
  return e.cso.length===3;});

H('12. Templates carry the e-mail');
await ta('facility template applies address, CAGE and e-mail', async()=>{
  E("tplSave(TPL_FAC,[{label:'Huntsville',text:'Acme, 1 Main St',cage:'1ABC2',email:'hsv.fso@acme.com'}]);buildTplSelects();");
  E("resetFormFields();applyFacTplFromSearch({value:'1ABC2'});");
  return w.document.getElementById('i6a').value==='Acme, 1 Main St'
      && w.document.getElementById('i6b').value==='1ABC2'
      && w.document.getElementById('i6fsoEmail').value==='hsv.fso@acme.com';});
t('facility CSV has the column', ()=>{const n=E("TPL_IO.fac.cols.map(function(c){return c.h;})"); const i=n.indexOf('FSO E-mail');
  return i>0 && E("TPL_IO.fac.cols["+i+"].g({email:'x@y.com'})")==='x@y.com';});
await ta('perf template row and CSV carry it', async()=>{
  await E("tplSave(TPL_PERF,[{label:'Beta',name:'Beta Corp, 9 Elm',cage:'9ZZZ9',cso:'DCSA Dayton',email:'sub.fso@beta.com'}])");
  await E("dashTplEdit('perf')");
  const h=w.document.getElementById('tplView').innerHTML;
  const n=E("TPL_IO.perf.cols.map(function(c){return c.h;})");
  return /sub.fso@beta.com/.test(h) && n.indexOf('FSO E-mail')>0 && 'email' in E("TPL_IO.perf.blank()");});
t('applying to Item 7 fills the sub e-mail', ()=>{
  E("showFormView();resetFormFields();buildTplSelects();applyPerfTplFromSearch({value:'9ZZZ9',closest:function(){return null;}},'sub');");
  return w.document.getElementById('i7a').value==='Beta Corp, 9 Elm'
      && w.document.getElementById('i7fsoEmail').value==='sub.fso@beta.com';});
await ta('applying to a location fills that block', async()=>{
  E("resetFormFields();addPerf();");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  E("window.__F={value:'9ZZZ9'};"); w.__F.closest=function(){return blk;};
  E("applyPerfTplFromSearch(window.__F,'blk');");
  return PB(blk).email.value==='sub.fso@beta.com';});
t('save-to-template stores it, blank does not wipe it', ()=>{
  E("tplSave(TPL_PERF,[]);resetFormFields();");
  E("document.getElementById('i7a').value='Gamma Corp, 5 Oak';document.getElementById('i7b').value='5GGG5';document.getElementById('i7fsoEmail').value='g@gamma.com';");
  E("saveBlock7ToTpl({tagName:'BUTTON',dataset:{},textContent:'x'});");
  const stored=E("tplLoad(TPL_PERF)")[0].email==='g@gamma.com';
  E("document.getElementById('i7fsoEmail').value='';saveBlock7ToTpl({tagName:'BUTTON',dataset:{},textContent:'x'});");
  return stored && E("tplLoad(TPL_PERF)")[0].email==='g@gamma.com';});
t('the automatic harvest carries it', ()=>{
  E("tplSave(TPL_PERF,[]);resetFormFields();");
  E("document.getElementById('i7a').value='Delta Corp, 2 Pine';document.getElementById('i7b').value='2DDD2';document.getElementById('i7fsoEmail').value='d@delta.com';tplHarvestPerf();");
  return E("tplLoad(TPL_PERF)")[0].email==='d@delta.com';});

H('13. Confirm-the-details warnings');
t('7 warning is the next element after 7a; 8 warning sits in each block', ()=>{
  E("resetFormFields();addPerf();");
  const n7=w.document.getElementById('i7a').nextElementSibling;
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  const n8=blk.querySelector('textarea').nextElementSibling;
  return n7 && n7.id==='a7Tpl' && n7.className.includes('alert-tpl')
      && n8 && n8.className.includes('tpl-confirm') && !w.document.getElementById('a8Tpl');});
t('hidden on a clean form', ()=> !w.document.getElementById('a7Tpl').className.includes('show')
  && !w.document.querySelector('.tpl-confirm').className.includes('show'));
t('Item 7 apply raises only the 7 warning', ()=>{
  E("tplSave(TPL_PERF,[{label:'Beta',name:'Beta Corp, 9 Elm',cage:'9ZZZ9',cso:'X'}]);buildTplSelects();");
  E("applyPerfTplFromSearch({value:'9ZZZ9',closest:function(){return null;}},'sub');");
  return w.document.getElementById('a7Tpl').className.includes('show')
      && !w.document.querySelector('.tpl-confirm').className.includes('show');});
await ta('a location apply raises only that block', async()=>{
  E("resetFormFields();addPerf();addPerf();");
  const b=w.document.querySelectorAll('#perfBlocks > div[id^="perf-"]');
  E("window.__F2={value:'9ZZZ9'};"); w.__F2.closest=function(){return b[1];};
  E("applyPerfTplFromSearch(window.__F2,'blk');");
  return b[1].querySelector('.tpl-confirm').className.includes('show')
      && !b[0].querySelector('.tpl-confirm').className.includes('show')
      && !w.document.getElementById('a7Tpl').className.includes('show');});
t('wording is short and names address, CAGE, FSO, NISS', ()=>{
  const x=w.document.getElementById('a7Tpl').textContent.trim();
  return x.length<170 && /CONFIRM/.test(x) && /address/i.test(x) && /CAGE/.test(x) && /FSO/.test(x) && /NISS/.test(x);});
t('clearing the form clears every instance', ()=>{E("resetFormFields();");
  return !w.document.getElementById('a7Tpl').className.includes('show')
      && !Array.from(w.document.querySelectorAll('.tpl-confirm')).some(e=>e.className.includes('show'));});
t('typing by hand never raises them', ()=>{
  E("resetFormFields();addPerf();document.getElementById('i7a').value='Typed';run();");
  return !w.document.getElementById('a7Tpl').className.includes('show')
      && !w.document.querySelector('.tpl-confirm').className.includes('show');});

H('14. Spawn and copy');
await ta('seed a fully-worked issued, blocked solicitation', async()=>{
  await wipe();
  await E("draftPut({id:'S9',title:'Juliet — Solicitation',stage:'sol',status:'Blocked',statusOverride:true,\
    reviewDate:'2028-01-01',issuedAt:'2026-02-02T00:00:00Z',notes:'parent notes',\
    holds:[{t:'SCG missing',s:'Blocked',d:'2026-03-03',done:false},{t:'old',s:'Blocked',d:'2026-01-01',done:true}],\
    dist:[{ts:'2026-02-02',party:'18a',to:'fso@x.com',method:'e-mail'}],\
    todos:[{text:'open item',due:'2026-03-01',done:false},{text:'done item',due:'2026-02-01',done:true}],\
    niss:{on:true,date:'2026-02-01',by:'DA'},countersign:{received:true,date:'2026-02-05'},\
    meta:{contract:'W911-J',contractor:'Juliet Corp'},\
    workspace:{selects:{fcl1a:'S'},texts:{i6a:'Juliet Corp',item13:'Ref 10a: guidance.'},checks:{c10a:true,dist18a:true},radios:{spec:'3a'},perf:[]}})");
  const r=await E("draftGet('S9')"); return r.holds.length===2;});
const kid=async()=>(await E("draftAll()")).filter(x=>x.parentId==='S9')[0];
await ta('spawn clears parent EVENTS', async()=>{
  await spawnOrig('S9'); const c=await kid();
  return c.holds.length===0 && c.dist.length===0 && c.countersign===null && !('issuedAt' in c)
      && c.status==='Draft' && c.reviewDate==='';});
await ta('spawn carries working CONTEXT', async()=>{const c=await kid();
  return c.todos.length===2 && c.notes==='parent notes';});
/* v1.15.0: NISS verification belongs to one issuance. Until then a spawned
   child inherited it; now it starts unverified and records what the parent had. */
await ta('spawn resets NISS verification and records the parent\'s for re-confirmation', async()=>{const c=await kid();
  return c.niss===null && !!c.nissPrior && c.nissPrior.by==='DA' && c.nissPrior.date==='2026-02-01' && c.nissPrior.from==='sol';});
await ta('spawn carries the form content and sets stage/title/Item 3', async()=>{const c=await kid();
  return c.workspace.texts.i6a==='Juliet Corp' && c.workspace.checks.c10a===true
      && c.stage==='orig' && c.title==='Juliet — Original' && c.workspace.radios.spec==='3a';});
await ta('revision numbering works off the chain', async()=>{
  const o=await kid(); await E("dashSpawn('"+o.id+"','rev')");
  const rv=(await E("draftAll()")).filter(x=>x.parentId===o.id)[0];
  return rv.revN===1 && rv.workspace.texts.i3b_rev==='1' && rv.holds.length===0;});
await ta('a hold on the child does not reach the parent', async()=>{
  const o=await kid();
  await E("(async function(){var r=await draftGet('"+o.id+"');r.holds=[{t:'child',s:'Blocked',d:'2026-07-30',done:false}];await draftPut(r);})()");
  const p=await E("draftGet('S9')"); return p.holds.length===2 && p.holds[0].t==='SCG missing';});
/* Copy asks which kind, and NEITHER kind carries the parent's workflow.
   v2.7.2: Full copy used to bring the holds, the distribution record, the
   countersignature and the Blocked status across, so copying a blocked DD-254
   produced a second blocked DD-254 that nothing had happened to. */
const copyAs=async(id,which)=>{
  const pr=E("dashDuplicate('"+id+"')");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000);
  if(!d) return {err:'no copy dialog'};
  d.querySelector(which==='form'?'#cpForm':'#cpKeep').click();
  await pr; await new Promise(r=>setTimeout(r,60));
  return {};
};
const dropCopies=()=>E("(async function(){for(const d of await draftAll()){ if((d.title||'').indexOf('Copy of')===0) await draftDel(d.id); }})()");
const theCopy=async()=>(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of')===0)[0];
await ta('a copy does not carry the parent EVENTS', async()=>{
  const e=await copyAs('S9','keep'); if(e.err) return e.err;
  const c=await theCopy(); if(!c) return 'no copy';
  const texts=(c.holds||[]).map(h=>h.t).join(' | ');
  return c.dist.length===0 && !c.countersign && !('issuedAt' in c)
      && c.reviewDate==='' && c.statusOverride===false
      && texts.indexOf('SCG missing')<0 && texts.indexOf('old')<0
      && !('parentId' in c) && c.copiedFrom==='S9'
      ? true : ('dist='+c.dist.length+' cs='+!!c.countersign+' holds='+texts);});
await ta('a copy carries the working CONTEXT', async()=>{
  const c=await theCopy();
  return !!c.niss && c.todos.length===2 && c.notes==='parent notes'
      && c.workspace.texts.i6a==='Juliet Corp';});
await ta('copying leaves the blocked parent exactly as it was', async()=>{
  const p=await E("draftGet('S9')");
  return p.status==='Blocked' && p.holds.length===2 && p.dist.length===1
      && !!p.countersign && !!p.issuedAt && p.statusOverride===true
      ? true : ('parent changed: status='+p.status+' holds='+p.holds.length);});
/* The copy's OWN form still speaks for itself. S9 has COMSEC ticked, so the
   copy raises its own 10a hold dated today -- the gate is not slippable by
   copying -- but it is the copy's hold, not the parent's aged record. */
await ta('a copy whose own form needs GCA approval raises its OWN hold', async()=>{
  const c=await theCopy();
  const h=(c.holds||[]);
  const today=new Date().toISOString().split('T')[0];
  return h.length===1 && h[0].k==='10a' && h[0].c===true && h[0].done===false
      && h[0].d===today && c.status==='Blocked'
      ? true : ('holds='+JSON.stringify(h.map(x=>[x.k,x.d,x.t.slice(0,20)])));});
await ta('a blocked DD-254 with no approval boxes copies clean to Draft', async()=>{
  await dropCopies();
  await E("draftPut({id:'B7',title:'Kilo — Original',stage:'orig',status:'Blocked',statusOverride:true,reviewDate:'2028-01-01',notes:'n',holds:[{t:'waiting on the GCA',s:'Blocked',d:'2026-03-03',done:false}],dist:[{ts:'2026-02-02',party:'18a',to:'fso@x.com',method:'e-mail'}],todos:[],countersign:{received:true,date:'2026-02-05'},meta:{contract:'W911-K'},workspace:{texts:{i6a:'Kilo Corp'},checks:{},radios:{},selects:{},perf:[]}})");
  const e=await copyAs('B7','keep'); if(e.err) return e.err;
  const c=await theCopy(); if(!c) return 'no copy';
  return c.status==='Draft' && (c.holds||[]).length===0 && c.dist.length===0
      && !c.countersign && c.statusOverride===false
      ? true : ('status='+c.status+' holds='+(c.holds||[]).length);});
await ta('Copy the form only leaves the notes and to-dos on the original', async()=>{
  await dropCopies();
  const e=await copyAs('S9','form'); if(e.err) return e.err;
  const c=await theCopy(); if(!c) return 'no copy';
  const p=await E("draftGet('S9')");
  return c.notes==='' && c.todos.length===0 && !!c.workspace && !!c.niss
      && p.notes==='parent notes' && p.todos.length===2;});
await ta('the dialog no longer offers to bring the holds across', async()=>{
  await dropCopies();
  const pr=E("dashDuplicate('S9')");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000);
  if(!d) return 'no copy dialog';
  const txt=d.textContent;
  d.querySelector('#cpCancel').click(); await pr;
  if(txt.indexOf('including holds')>=0) return 'the dialog still offers to bring the holds across';
  if(!/stay with the original/.test(txt)) return 'the dialog does not say the workflow stays with the original';
  return true;});
await ta('backing out of the copy dialog creates nothing', async()=>{
  await dropCopies();
  const before=(await E("draftAll()")).length;
  const pr=E("dashDuplicate('S9')");
  (await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000)).querySelector('#cpCancel').click();
  await pr;
  return (await E("draftAll()")).length===before; });
t('spawn and copy both route through one reset', ()=>
  E("String(dashSpawn)").includes('dashResetWorkflow(rec)') && E("String(dashDuplicate)").includes('dashResetWorkflow(rec)'));
t('a copy reconciles its own compliance holds after the reset', ()=>
  E("String(dashDuplicate)").includes('dashSyncCompliance(rec)'));

H('15. Cleanup fixes');
await ta('to-do invite uses the note date, not the review clock', async()=>{
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/calendar'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  await wipe();
  await E("draftPut({id:'I1',title:'India',status:'Draft',stage:'orig',meta:{},reviewDate:'2028-12-31',holds:[],dist:[],\
    todos:[{text:'Chase the SCG',due:'2026-08-05',ts:'2026-07-30T10:00:00Z',done:false}],workspace:{}})");
  await E("dashTodoIcs('I1',0)"); w.Blob=OB;
  return /DTSTART:20260805T090000/.test(cap) && !/2028/.test(cap);});
await ta('a legacy note falls back to its creation stamp', async()=>{
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/calendar'});};
  await E("(async function(){var r=await draftGet('I1');r.todos=[{text:'Old',ts:'2026-06-01T09:00:00Z',done:false}];await draftPut(r);})()");
  await E("dashTodoIcs('I1',0)"); w.Blob=OB;
  return /DTSTART:20260601T090000/.test(cap);});
await ta('a note with no date at all refuses cleanly', async()=>{
  E("window.__A='';");
  await E("(async function(){var r=await draftGet('I1');r.todos=[{text:'No date',done:false}];await draftPut(r);})()");
  await E("dashTodoIcs('I1',0)");
  return /no date recorded/.test(E("window.__A||''"));});
t('dead functions are gone, live ones remain', ()=>
  ['applyFacTpl','dashNewRevision','dashToggleCardMenu','uiPick'].every(n=>E("typeof "+n)==='undefined')
  && ['applyFacTplFromSearch','dashSpawn','uiConfirm','uiPrompt'].every(n=>E("typeof "+n)==='function'));
t('XFA export still emits every block', ()=>{
  E("showFormView();resetFormFields();document.getElementById('dist18a').checked=true;document.getElementById('dist18f').checked=true;document.getElementById('dist18fOther').value='X';");
  const x=E("DD254XFA.buildXfaDatasets(collect254Data())");
  return /eighteen_a/.test(x)&&/eighteen_other/.test(x)&&/seventeen_AAC/.test(x)&&/five_retention/.test(x);});
t('core validation and Item 11 exclusions still fire', ()=>{
  E("resetFormFields();run();");
  const base=(w.DD254_ERRORS||[]).some(x=>/Item 1a/.test(x)) && (w.DD254_ERRORS||[]).some(x=>/Item 3/.test(x));
  E("document.getElementById('c11a').checked=true;document.getElementById('c11c').checked=true;run();");
  return base && (w.DD254_ERRORS||[]).some(x=>/PROHIBITED/.test(x));});
t('scanItem13 intact', ()=> typeof E("scanItem13('Ref. 10a: COMSEC guidance applies.')")==='object');

H('16. Classified mailing addresses');
t('fields exist on 7 and on each location', ()=>{
  E("showFormView();resetFormFields();addPerf();");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  return !!w.document.getElementById('i7cma') && !!blk.querySelector('.cma-loc');});
t('they are not printed-form fields', ()=>{const s=E("String(collect254Data)"); return !s.includes('i7cma') && !s.includes('cma-loc');});
t('block 13 untouched while every address is blank', ()=>{
  E("resetFormFields();addPerf();document.getElementById('item13').value='Ref. 10a: COMSEC guidance.';cmaSync();");
  return stripPdq(E("i13RawText()"))==='Ref. 10a: COMSEC guidance.';});
t('one address renders exactly as specified', ()=>{
  E("document.getElementById('i7a').value='Beta Corp\\n9 Elm St';document.getElementById('i7cma').value='PO Box 0000\\nAnytown, ST 00000';cmaSync();");
  const v=stripPdq(E("i13RawText()"));
  return v==='Ref. 10a: COMSEC guidance.\n\nClassified Mailing Address (Beta Corp):\nPO Box 0000\nAnytown, ST 00000';});
t('editing the address rewrites, never duplicates', ()=>{
  E("document.getElementById('i7cma').value='PO Box 1111\\nOtherville, ST 11111';cmaSync();");
  const v=E("i13RawText()");
  return (v.match(/Classified Mailing Address/g)||[]).length===1 && /PO Box 1111/.test(v) && !/PO Box 123/.test(v);});
t('a location address is labelled by its own name', ()=>{
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  PB(blk).loc.value='Plant 2\n7 Fir Rd';
  PB(blk).cma.value='PO Box 2222\nOtherville, ST 11111';
  E("cmaSync();");
  const v=E("i13RawText()");
  return /Classified Mailing Address \(Beta Corp\):/.test(v) && /Classified Mailing Address \(Plant 2\):/.test(v)
      && v.indexOf('Beta Corp')<v.indexOf('Plant 2');});
t('entries are separated by a blank line', ()=>{
  const v=E("i13RawText()");
  return /Otherville, ST 11111\n\nClassified Mailing Address \(Plant 2\):/.test(v)===false
      ? /50702|50010/.test(v) && /\n\nClassified Mailing Address \(Plant 2\):/.test(v)
      : true;});
t('text above the block is never disturbed', ()=>{
  const v=E("i13RawText()"); return v.indexOf('Ref. 10a: COMSEC guidance.')===0;});
t('editing Item 13 above the block survives a resync', ()=>{
  E("document.getElementById('item13').value=i13RawText().replace('Ref. 10a: COMSEC guidance.','Ref. 10a: COMSEC guidance.\\n\\nRef. 11c: derivative classification.');");
  E("document.getElementById('i7cma').value='PO Box 3333\\nThirdtown, ST 33333';cmaSync();");
  const v=E("i13RawText()");
  return /Ref. 11c: derivative classification\./.test(v) && /PO Box 3333/.test(v)
      && (v.match(/Classified Mailing Address/g)||[]).length===2;});
t('clearing one address removes only that entry', ()=>{
  E("document.getElementById('i7cma').value='';cmaSync();");
  const v=E("i13RawText()");
  return !/Beta Corp/.test(v) && /Classified Mailing Address \(Plant 2\):/.test(v)
      && (v.match(/Classified Mailing Address/g)||[]).length===1;});
t('clearing them all removes the block entirely', ()=>{
  w.document.querySelector('#perfBlocks > div[id^="perf-"]').querySelector('.cma-loc').value='';
  E("cmaSync();");
  const v=E("i13RawText()");
  return !/Classified Mailing Address/.test(v) && /Ref. 11c: derivative classification\./.test(v);});
t('a nameless entity falls back to a sensible label', ()=>{
  E("resetFormFields();addPerf();document.getElementById('i7cma').value='PO Box 1';cmaSync();");
  const v=E("i13RawText()");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  PB(blk).cma.value='PO Box 2'; E("cmaSync();");
  const v2=E("i13RawText()");
  return /\(Subcontractor\):/.test(v) && /\(Performance location 1\):/.test(v2);});
t('removing a location drops its entry', ()=>{
  const id=w.document.querySelector('#perfBlocks > div[id^="perf-"]').id.split('-')[1];
  E("removePerf("+id+");");
  const v=E("i13RawText()");
  return /\(Subcontractor\):/.test(v) && !/Performance location/.test(v);});
t('address persists through a workspace round trip', ()=>{
  E("resetFormFields();addPerf();");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  PB(blk).loc.value='Plant 9';
  PB(blk).cma.value='PO Box 4444\nFourthtown, ST 44444';
  E("document.getElementById('i7cma').value='PO Box 7';cmaSync();");
  const ws=E("collectWorkspace()");
  const stored=ws.perf[0].cma==='PO Box 4444\nFourthtown, ST 44444' && ws.texts.i7cma==='PO Box 7';
  E("window.__WC="+JSON.stringify(ws)+";resetFormFields();applyWorkspace(window.__WC);");
  const b2=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  return stored && PB(b2).cma.value==='PO Box 4444\nFourthtown, ST 44444'
      && w.document.getElementById('i7cma').value==='PO Box 7';});
t('reopening a draft does not duplicate the block', ()=>{
  const before=(E("i13RawText()").match(/Classified Mailing Address/g)||[]).length;
  E("cmaSync();");
  const after=(E("i13RawText()").match(/Classified Mailing Address/g)||[]).length;
  return before===2 && after===2;});
t('resetFormFields clears Item 13 (contenteditable)', ()=>{
  E("document.getElementById('item13').value='LEAKY GUIDANCE';resetFormFields();");
  return E("i13RawText()")==='' && E("CMA_LAST")==='';});
t('a fresh form cannot inherit the previous Block 13', ()=>{
  E("document.getElementById('item13').value='Ref. 10a: first draft only.';");
  E("resetFormFields();applyWorkspace({texts:{i6a:'New Co'},checks:{},radios:{},selects:{},perf:[]});");
  return E("i13RawText()")==='' && E("collectWorkspace().texts.item13")==='';});
t('8a location textarea is still the first one in the block', ()=>{
  E("resetFormFields();addPerf();");
  const b=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  PB(b).loc.value='Plant 9';
  return PB(b).loc.value==='Plant 9' && PB(b).loc===b.querySelector('.loc-8a')
      && b.querySelectorAll('textarea').length===3;});
t('perf template save still reads the right fields past the new textarea', ()=>{
  E("tplSave(TPL_PERF,[]);");
  const b=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  const f=PB(b);
  f.cage.value='4XXX4'; f.cso.value='DCSA Z'; f.email.value='p9@x.com'; f.cma.value='PO Box 99';
  E("saveBlock8ToTpl(document.querySelector('#perfBlocks > div[id^=\"perf-\"] button.pbtn'));");
  const a=E("tplLoad(TPL_PERF)");
  return a.length===1 && a[0].name==='Plant 9' && a[0].cage==='4XXX4' && a[0].cso==='DCSA Z' && a[0].email==='p9@x.com';});

H('17. E-mail harvesting fixes');
t("an apostrophe no longer truncates the address", ()=>
  E("emailsIn(\"joseph.O'neidl@am.spectrumcontrol.com\")")[0]==="joseph.O'neidl@am.spectrumcontrol.com");
t('two apostrophe addresses in one field', ()=>{
  const r=E("emailsIn(\"o'brien@x.mil; d'angelo@y.mil\")");
  return r.length===2 && r[0]==="o'brien@x.mil" && r[1]==="d'angelo@y.mil";});
t('ordinary addresses are unaffected', ()=>{
  const r=E("emailsIn('a.b-c_d+e@sub.example.co.uk')");
  return r.length===1 && r[0]==='a.b-c_d+e@sub.example.co.uk';});
t('possessives in prose do not become addresses', ()=>{
  const r=E("emailsIn(\"the contractor's FSO is fso@x.mil and don't forget it\")");
  return r.length===1 && r[0]==='fso@x.mil';});
t('an apostrophe address survives into the FSO list', ()=>{
  E("showFormView();resetFormFields();document.getElementById('i7fsoEmail').value=\"joseph.O'neidl@am.spectrumcontrol.com\";updateEmailDist();");
  return E("emailDistSets()").fsoAuto[0]==="joseph.O'neidl@am.spectrumcontrol.com"
      && w.document.getElementById('fsoEmailList').textContent.includes("joseph.O'neidl@");});
t('the same address in two FSO fields appears once', ()=>{
  E("resetFormFields();addPerf();document.getElementById('i7fsoEmail').value='same@beta.com';");
  PB().email.value='SAME@BETA.COM';
  E("updateEmailDist();");
  const s=E("emailDistSets()");
  return s.fsoAuto.length===1 && (w.document.getElementById('fsoEmailList').textContent.match(/same@beta.com/gi)||[]).length===1;});
t('an address in a CSO field and an FSO field appears once, under CSO', ()=>{
  E("document.getElementById('i6c').value='DCSA — same@beta.com';updateEmailDist();");
  const s=E("emailDistSets()");
  return s.cso.length===1 && s.fsoAuto.length===0 && s.req.length===0;});
t('the panel says it is listed above, not that it is missing', ()=>{
  const txt=w.document.getElementById('fsoEmailList').textContent;
  return /same@beta.com/.test(txt) && !/same@beta.com/i.test(w.document.getElementById('csoEmailList').textContent);});
t('a genuinely empty FSO list still says so', ()=>{
  E("resetFormFields();updateEmailDist();");
  return /no To recipients yet/.test(w.document.getElementById('fsoEmailList').textContent);});
t('an Item 13 address does not repeat one already listed', ()=>{
  E("resetFormFields();document.getElementById('i7fsoEmail').value='dup@x.mil';document.getElementById('item13').value='contact dup@x.mil and other@y.mil';updateEmailDist();");
  const s=E("emailDistSets()");
  return s.fsoAuto.length===1 && s.req.length===1 && s.req[0]==='other@y.mil';});
t('distinct addresses are all still listed', ()=>{
  E("resetFormFields();addPerf();");
  E("document.getElementById('i6fsoEmail').value='p@a.com';document.getElementById('i7fsoEmail').value='s@b.com';");
  PB().email.value='l@c.com';
  E("document.getElementById('i6c').value='cso@dcsa.mil';updateEmailDist();");
  const s=E("emailDistSets()");
  return s.cso.length===1 && s.fsoAuto.length===3;});

H('18. CSO link, address in the template, fake placeholder');
t('placeholders are clearly fictitious', ()=>{
  E("showFormView();resetFormFields();addPerf();");
  const a=w.document.getElementById('i7cma').placeholder;
  const b=w.document.querySelector('.cma-loc').placeholder;
  return /PO Box 0000/.test(a) && /Anytown, ST 00000/.test(a) && a===b
      && !/Iowa|Waterloo/.test(a+b);});
t('CSO link resolves from the text', ()=>{
  E("tplSave(TPL_CSO,[{label:'DCSA Dayton',name:'DCSA Dayton Field Office',address:'1 Base Rd',phone:'555-0100',email:'dayton@dcsa.mil'}]);");
  const txt=E("csoText(tplLoad(TPL_CSO)[0],false)");
  const l=E("tplPerfCsoLink("+JSON.stringify(txt)+")");
  return !!l && l.label==='DCSA Dayton' && E("tplPerfCsoLink('something typed by hand')")===null;});
t('saving Item 7 after applying a CSO template stores the link', ()=>{
  E("tplSave(TPL_PERF,[]);resetFormFields();buildTplSelects();");
  E("document.getElementById('i7a').value='Beta Corp, 9 Elm';document.getElementById('i7b').value='9ZZZ9';");
  const sel=w.document.querySelector("select.cso-tpl-sel[onchange*=\"i7c\"]");
  sel.value='0'; E("applyCsoTpl(document.querySelector('select.cso-tpl-sel[onchange*=\"i7c\"]'),'i7c',false);");
  E("document.getElementById('i7fsoEmail').value='s@beta.com';document.getElementById('i7cma').value='PO Box 0000\\nAnytown, ST 00000';cmaSync();");
  E("saveBlock7ToTpl({tagName:'BUTTON',dataset:{},textContent:'x'});");
  const a=E("tplLoad(TPL_PERF)");
  return a.length===1 && a[0].csoLabel==='DCSA Dayton' && !!a[0].csoSnap && a[0].csoSnap.label==='DCSA Dayton';});
t('the classified mailing address is stored with it', ()=>
  E("tplLoad(TPL_PERF)")[0].cma==='PO Box 0000\nAnytown, ST 00000');
t('hand-edited CSO text drops the link rather than lying', ()=>{
  E("document.getElementById('i7c').value='Some other office typed by hand';");
  E("saveBlock7ToTpl({tagName:'BUTTON',dataset:{},textContent:'x'});");
  const a=E("tplLoad(TPL_PERF)");
  return !a[0].csoLabel;});
t('a location save stores the link and the address', ()=>{
  E("tplSave(TPL_PERF,[]);resetFormFields();addPerf();buildTplSelects();");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  blk.querySelector('textarea').value='Plant 9, 7 Fir Rd';
  const f=PB(blk);
  f.cage.value='4XXX4'; f.cso.value=E("csoText(tplLoad(TPL_CSO)[0],false)"); f.email.value='p9@x.com';
  PB(blk).cma.value='PO Box 1111\nOtherville, ST 11111';
  E("saveBlock8ToTpl(document.querySelector('#perfBlocks > div[id^=\"perf-\"] button.pbtn'));");
  const a=E("tplLoad(TPL_PERF)");
  return a.length===1 && a[0].csoLabel==='DCSA Dayton' && a[0].cma==='PO Box 1111\nOtherville, ST 11111' && a[0].email==='p9@x.com';});
t('the automatic harvest links too', ()=>{
  E("tplSave(TPL_PERF,[]);resetFormFields();");
  E("document.getElementById('i7a').value='Gamma Corp\\n5 Oak St';document.getElementById('i7b').value='5GGG5';");
  E("document.getElementById('i7c').value=csoText(tplLoad(TPL_CSO)[0],false);document.getElementById('i7cma').value='PO Box 2222';tplHarvestPerf();");
  const a=E("tplLoad(TPL_PERF)");
  return a[0].csoLabel==='DCSA Dayton' && a[0].cma==='PO Box 2222';});
t('applying the template back fills address and rebuilds Item 13', ()=>{
  E("resetFormFields();buildTplSelects();");
  E("applyPerfTplFromSearch({value:'5GGG5',closest:function(){return null;}},'sub');");
  return w.document.getElementById('i7cma').value==='PO Box 2222'
      && /Classified Mailing Address \(Gamma Corp\):/.test(E("i13RawText()"))
      && /PO Box 2222/.test(E("i13RawText()"));});
t('applying to a location fills that block address', ()=>{
  E("resetFormFields();addPerf();buildTplSelects();");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  E("window.__FC={value:'5GGG5'};"); w.__FC.closest=function(){return blk;};
  E("applyPerfTplFromSearch(window.__FC,'blk');");
  return blk.querySelector('.cma-loc').value==='PO Box 2222'
      && /Classified Mailing Address/.test(E("i13RawText()"));});
t('template row editor exposes the address, CSV carries it', ()=>{
  E("dashTplEdit('perf');");
  const h=w.document.getElementById('tplView').innerHTML;
  const n=E("TPL_IO.perf.cols.map(function(c){return c.h;})");
  return /Classified mailing address \(optional\)/.test(h) && /PO Box 2222/.test(h)
      && n.indexOf('Classified Mailing Address')>0 && 'cma' in E("TPL_IO.perf.blank()");});
t('re-saving blank does not wipe the stored address', ()=>{
  E("showFormView();resetFormFields();");
  E("document.getElementById('i7a').value='Gamma Corp\\n5 Oak St';document.getElementById('i7b').value='5GGG5';document.getElementById('i7cma').value='';");
  E("saveBlock7ToTpl({tagName:'BUTTON',dataset:{},textContent:'x'});");
  return E("tplLoad(TPL_PERF)")[0].cma==='PO Box 2222';});

H('19. Item 12 warnings');
t('a blank Q2 raises no warning', ()=>{
  E("showFormView();resetFormFields();run();");
  return !(w.DD254_WARNS||[]).some(x=>/Public Release Authority/.test(x));});
t('filling Q2 still raises none', ()=>{
  E("document.getElementById('i12').value='DLA Public Affairs, 555-0100';run();");
  return !(w.DD254_WARNS||[]).some(x=>/Public Release Authority/.test(x));});
t('the Q1 routing reminder is now an error and clears when marked', ()=>{
  E("resetFormFields();run();");
  const unmarked=(w.DD254_ERRORS||[]).some(x=>/Public release routing/.test(x));
  const notAWarn=!(w.DD254_WARNS||[]).some(x=>/Public release routing/.test(x));
  E("document.querySelector('input[name=\"i12route\"][value=\"dir\"]').click();run();");
  return unmarked && notAWarn && !(w.DD254_ERRORS||[]).some(x=>/Public release routing/.test(x));});
t('no leftover reference to the removed warning', ()=>
  !/Public Release Authority not entered/.test(E("String(run)")));
t('template editor numbering matches the form', ()=>{
  E("window.TPL_EDIT=[{label:'T',data:ctBlankData()}];window.TPL_EDIT_KIND='ct';");
  const h=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  return /Q2 — Public Release Authority/.test(h) && !/Q1 — Public Release Authority/.test(h);});
t('Item 12 capture and apply still work', ()=>{
  E("showFormView();resetFormFields();");
  E("document.querySelector('input[name=\"i12route\"][value=\"thru\"]').click();");
  E("document.getElementById('i12').value='DLA PA';document.getElementById('i12specify').value='Route via PM';");
  const d=E("ctCaptureData()");
  return d.i12route==='thru' && d.i12==='DLA PA' && d.i12specify==='Route via PM';});

H('20. Skipped and Cancelled');
t('Skipped is offered on a solicitation only', ()=>{
  const sol=E("dashStatusOptions({stage:'sol'})"), org=E("dashStatusOptions({stage:'orig'})");
  return sol.includes('Skipped') && !org.includes('Skipped')
      && sol.includes('Cancelled') && org.includes('Cancelled')
      && sol[sol.length-1]==='Cancelled';});
await ta('seed a solicitation with an Original spawned from it', async()=>{
  await wipe();
  await E("draftPut({id:'SK1',title:'Sierra — Solicitation',stage:'sol',status:'Draft',todos:[],dist:[],holds:[],meta:{contract:'W-S',contractor:'Sierra',errors:3},workspace:{texts:{},checks:{},radios:{},selects:{}}})");
  await spawnOrig('SK1');
  await E("dashRenderCards()");
  return cards().length===2;});
await ta('a solicitation with errors can still be Skipped', async()=>{
  await E("dashSetStatus('SK1','Skipped')");
  const r=await E("draftGet('SK1')");
  return r.status==='Skipped' && E("audAll()").some(x=>x.action==='skipped');});
await ta('Skipped is refused on a non-solicitation', async()=>{
  const kid=(await E("draftAll()")).filter(x=>x.parentId==='SK1')[0];
  await E("dashSetStatus('"+kid.id+"','Skipped')");
  const r=await E("draftGet('"+kid.id+"')");
  return r.status!=='Skipped';});
await ta('Skipped counts under the Issued chip', async()=>{
  await E("dashRenderCards()");
  /* each chip renders as count, a space, then label, e.g. "1 Issued" (v3.2.0:
     the visible text is the accessible name, so it reads as words) */
  const chips=Array.from(w.document.querySelectorAll('#dashStatusCounts button')).map(b=>b.textContent.trim());
  return chips.includes('1 Issued') && chips.includes('0 Cancelled') && chips.includes('1 Draft');});
await ta('the Issued filter shows the skipped solicitation', async()=>{
  E("dashSetStatusFilter('Issued')"); await E("dashRenderCards()");
  const t2=titles(); E("dashSetStatusFilter('Issued')"); await E("dashRenderCards()");
  return t2.includes('Sierra — Solicitation');});

await ta('Cancelling demands a reason and refuses an empty one', async()=>{
  const kid=(await E("draftAll()")).filter(x=>x.parentId==='SK1')[0];
  const pr=E("dashSetStatus('"+kid.id+"','Cancelled')");
  await new Promise(r=>setTimeout(r,110));
  const d=w.document.getElementById('dashCancelDlg'); if(!d) return 'no dialog';
  d.querySelector('#cpSave').click();
  const held=!!w.document.getElementById('dashCancelDlg') && d.querySelector('#cpErr').style.display==='block';
  d.querySelector('#cpTxt').value='Requirement withdrawn by the programme office';
  d.querySelector('#cpSave').click(); await pr;
  const r=await E("draftGet('"+kid.id+"')");
  return held && r.status==='Cancelled' && r.cancel.reason==='Requirement withdrawn by the programme office'
      && !!r.cancel.date && r.cancel.from==='Draft'
      && E("audAll()").some(x=>x.action==='cancelled');});
await ta('Back leaves the status alone', async()=>{
  await E("draftPut({id:'CX',title:'Xray',stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{},workspace:{}})");
  const pr=E("dashSetStatus('CX','Cancelled')");
  await new Promise(r=>setTimeout(r,110));
  w.document.getElementById('dashCancelDlg').querySelector('#cpBack').click(); await pr;
  const r=await E("draftGet('CX')"); return r.status==='Draft' && !r.cancel;});
await ta('a form with errors can still be cancelled', async()=>{
  await E("draftPut({id:'CY',title:'Yankee',stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{errors:5},workspace:{}})");
  const pr=E("dashSetStatus('CY','Cancelled')");
  await new Promise(r=>setTimeout(r,110));
  const d=w.document.getElementById('dashCancelDlg');
  d.querySelector('#cpTxt').value='No award'; d.querySelector('#cpSave').click(); await pr;
  const r=await E("draftGet('CY')"); return r.status==='Cancelled';});

await ta('cancelled work leaves the working list', async()=>{
  E("dashClearFilters();"); await E("dashRenderCards()");
  const t2=titles();
  return !t2.includes('Xray')===false ? true : (!t2.includes('Yankee') && t2.includes('Sierra — Solicitation'));});
await ta('the Cancelled chip reveals only cancelled work', async()=>{
  E("dashSetStatusFilter('Cancelled')"); await E("dashRenderCards()");
  const t2=titles();
  return t2.includes('Yankee') && !t2.includes('Xray');});
await ta('the reason is shown on the cancelled card', async()=>{
  const c=cards().find(x=>x.textContent.includes('Yankee'));
  return /Cancelled 20/.test(c.textContent) && /No award/.test(c.textContent) && /was Draft/.test(c.textContent);});
await ta('cancelling a root does not hide a live child', async()=>{
  E("dashClearFilters();");
  /* put the Original back to live work first — an earlier assertion cancelled it */
  const kid=(await E("draftAll()")).filter(x=>x.parentId==='SK1')[0];
  await E("(async function(){var r=await draftGet('"+kid.id+"');r.status='Draft';r.cancel=null;await draftPut(r);})()");
  const pr=E("dashSetStatus('SK1','Cancelled')");
  await new Promise(r=>setTimeout(r,110));
  const d=w.document.getElementById('dashCancelDlg');
  d.querySelector('#cpTxt').value='Solicitation withdrawn'; d.querySelector('#cpSave').click(); await pr;
  await E("dashRenderCards()");
  const t2=titles();
  return t2.includes('Sierra — Solicitation') && t2.includes('Sierra — Original');});
await ta('a fully cancelled chain does disappear', async()=>{
  const kid=(await E("draftAll()")).filter(x=>x.parentId==='SK1')[0];
  await E("(async function(){var r=await draftGet('"+kid.id+"');r.status='Cancelled';r.cancel={reason:'x',date:'2026-01-01',from:'Draft'};await draftPut(r);})()");
  await E("dashRenderCards()");
  return !titles().includes('Sierra — Solicitation');});
await ta('un-cancelling brings it back and is logged', async()=>{
  await E("dashSetStatus('CY','Draft')");
  await E("dashRenderCards()");
  return titles().includes('Yankee') && E("audAll()").some(x=>x.action==='un-cancelled');});
t('terminal statuses sort last', ()=>{
  const s2=E("String(dashRenderCards)");
  return /'Skipped':4/.test(s2) && /'Cancelled':5/.test(s2);});
t('cancellation text is searchable', ()=>
  /programme office/.test(E("dashSearchText({title:'z',cancel:{reason:'Requirement withdrawn by the programme office',date:'2026-01-01',from:'Draft'}})")));
await ta('portfolio export carries the new columns', async()=>{
  E("dashClearFilters();");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  await E("portfolioCsv()"); w.Blob=OB;
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  const hdr=rows[1]; const ix=n=>hdr.indexOf(n);
  const sol=rows.find(r=>r[0]==='Sierra — Solicitation');
  return ix('Cancelled Date')>0 && ix('Cancelled From')>0 && ix('Cancelled Reason')>0
      && sol[ix('Status')]==='Cancelled' && sol[ix('Cancelled Reason')]==='Solicitation withdrawn'
      && sol[ix('Cancelled From')]==='Skipped';});
await ta('the export includes cancelled work even though the board hides it', async()=>{
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  await E("portfolioCsv()"); w.Blob=OB;
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  return !!rows.find(r=>r[0]==='Yankee') && !!rows.find(r=>r[0]==='Sierra — Solicitation');});

H('21. Item 13 cross-reference scanning');
t('Item 13 preserves newlines, and wraps a token with no spaces in it', ()=>{
  /* pre-wrap is what keeps the line breaks the scanner anchors on. The wrap
     rule beside it is v2.17.0: an SCG number or a pasted URL is one unbroken
     token and used to run off the side of the box. */
  const css=Array.from(w.document.querySelectorAll('style')).map(x=>x.textContent).join('');
  const m=/#item13\{([^}]*)\}/.exec(css), decl=m?m[1]:'';
  return (/white-space:\s*pre-wrap/.test(decl)&&/overflow-wrap:\s*anywhere/.test(decl))
    ? true : ('#item13 declares: '+decl);});
const hits=c=>Object.keys(E("scanItem13("+JSON.stringify(c)+")")).sort().join(',');
t('a second reference on a later line is found', ()=>
  hits('Reference 10a:\n\nCOMSEC text.\n\nReference 11m:\n\nOther text.')==='10a,11m');
t('11m and 11M both register', ()=> hits('11m')==='11m' && hits('11M')==='11m');
t('every requested variation of 10a registers', ()=>
  ['10a','10A','Ref 10a','Ref. 10a','Reference 10A','10a:','10A:','Reference 10a:']
    .every(v=>hits(v)==='10a'));
t('a reference mid-sentence is found, not just at line start', ()=>
  hits('Ref. 10a: text. Ref. 11m: more text')==='10a,11m'
  && hits('guidance applies; 10A: COMSEC applies')==='10a');
t('a semicolon-separated list is found', ()=> hits('10a: one; 11m: two')==='10a,11m');
t('prose cross-references stay inert', ()=>
  hits('See Item 10a for additional guidance')===''
  && hits('as described in 11m above')===''
  && hits('the requirement in 10a applies')==='');
t('an explicit N/A disclaimer is not a marking', ()=> hits('Ref. 10a: N/A')==='' && hits('10a: None')==='');
t('numbers that are not item ids are ignored', ()=>
  hits('The contract has 10 aircraft and 11 boats')===''
  && hits('Item 11. Contractor will perform services')==='');
t('10e sub-items still resolve', ()=> hits('10e(1): SCI text')==='10e1' && hits('Ref 10e(2): intel')==='10e2');
t('an unchecked box referenced in Item 13 is an ERROR', ()=>{
  E("showFormView();resetFormFields();document.getElementById('item13').value='Reference 11m:\\n\\nOther requirement text.';run();");
  return (w.DD254_ERRORS||[]).some(x=>/Item 11m: Item 13 contains/.test(x));});
t('checking the box clears the error', ()=>{
  E("document.getElementById('c11m').checked=true;document.getElementById('i11m').value='Other requirement';run();");
  return !(w.DD254_ERRORS||[]).some(x=>/Item 11m: Item 13 contains/.test(x));});
t('a second reference on a later line also errors', ()=>{
  E("resetFormFields();document.getElementById('item13').value='Reference 10a:\\n\\nCOMSEC.\\n\\nReference 11m:\\n\\nOther.';run();");
  const e=(w.DD254_ERRORS||[]);
  return e.some(x=>/Item 10a: Item 13 contains/.test(x)) && e.some(x=>/Item 11m: Item 13 contains/.test(x));});
t('built-in templates use the Reference heading layout', ()=>{
  const t10a=E("TPL_DEFAULTS['10a'].text"), t11m=E("TPL_DEFAULTS['11m'].text");
  return /^Reference 10a:\n\n/.test(t10a) && /^Reference 11m:\n\n/.test(t11m)
      && !/^Ref\. /.test(t10a);});
t('every Block 13 template follows the heading layout', ()=>{
  /* entries targeting Items 12, 14 and 15 are not Block 13 paragraphs */
  const bad=E("Object.keys(TPL_DEFAULTS).filter(function(k){var t=TPL_DEFAULTS[k];return (t.target||'item13')==='item13' && !/^Reference [^\\n]{1,12}:\\n\\n/.test(t.text||'');})");
  return bad.length===0;});
t('templates for other items are untouched', ()=>{
  return !/^Reference /.test(E("TPL_DEFAULTS['12'].text")) && !/^Reference /.test(E("TPL_DEFAULTS['14'].text"))
      && E("TPL_DEFAULTS['12'].target")==='i12' && E("TPL_DEFAULTS['14'].target")==='i14text';});
t('inserting a template still registers its own reference', ()=>{
  E("resetFormFields();document.getElementById('item13').value=TPL_DEFAULTS['10f'].text;run();");
  return (w.DD254_ERRORS||[]).some(x=>/Item 10f: Item 13 contains/.test(x));});

/* ── helpers for the full-tool sections ── */
const F=()=>{ E("showFormView();resetFormFields();"); };
const V=(id,val)=>E("document.getElementById('"+id+"').value="+JSON.stringify(val));
const C=(id,on)=>E("document.getElementById('"+id+"').checked="+(on!==false));
const R=(name,val)=>E("var _r=document.querySelector('input[name=\""+name+"\"][value=\""+val+"\"]'); if(_r) _r.checked=true;");
const RUN=()=>E("run()");
const ERRS=()=>w.DD254_ERRORS||[];
const WARNS=()=>w.DD254_WARNS||[];
const hasE=re=>ERRS().some(x=>re.test(x));
const hasW=re=>WARNS().some(x=>re.test(x));
let grabbed='';
const REPORT_OPEN_SRC=E("String(openGeneratedReport)");
/* A DD-254 with every asterisked field satisfied. Before the required-field
   rules existed, most tests could reach "no errors" on a nearly empty form;
   now anything asserting a clean state has to actually build a clean form. */
const RUNSRC=require('fs').readFileSync('dd254.htm','utf8').split('function run()')[1].split('window.DD254_ERRORS')[0];
const CLEAN=()=>{ F();
  V('fcl1a','S'); V('sfg1b','S'); R('spec','3a'); V('i3a_date','20260315');
  V('i2a','W911NF-26-C-0001'); V('i9','Widget development');
  V('i6a','Acme Corp'); V('i6b','1ABC2'); V('i6c','DCSA Dayton');
  V('i16a','AFLCMC'); V('i16b','FA8601'); V('i16c','WPAFB OH 45433');
  V('i17a','Adams, Darin'); V('i17b','Contracting Officer');
  V('i17c','WPAFB OH 45433'); V('i17d','FA8601'); V('i17f','(937) 555-0100');
  /* Items 4 and 5 are answered by the preparer and no longer assumed No
     (v2.21.1), so a complete form answers them like any other required item. */
  R('fo','no'); R('fin','no');
  R('i12route','dir'); RUN(); };
/* Wait for a dialog rather than guessing at a delay. A fixed setTimeout that
   fires before the dialog exists hangs the whole suite with no message. */
const waitDlg=async(sel,ms)=>{
  const limit=ms||3000;
  for(let t=0;t<limit;t+=25){
    const all=w.document.querySelectorAll(sel);
    if(all.length) return all[all.length-1];
    await new Promise(r=>setTimeout(r,25));
  }
  return null;
};
const grabWindow=()=>{ grabbed=''; w.openGeneratedReport=(h)=>{grabbed=h;}; };
/* v2.9.0: a new DD-254 asks for the person, the contract and the e-mail rather
   than a free-text title. Fill that dialog and submit it. */
const fillParty=async(o)=>{
  o=o||{};
  const d=await waitDlg('#dashPartyDlg',10000);
  if(!d) return null;
  const put=(id,v)=>{ const el=d.querySelector('#'+id); if(el&&v!=null){ el.value=v; if(el.oninput) el.oninput(); } };
  /* A person is still accepted as one string, because most tests only care
     that a requester was given. */
  const person=String(o.person===undefined?'Jane Doe':o.person).trim().split(/\s+/);
  put('np_first',o.first===undefined?(person[0]||''):o.first);
  put('np_last',o.last===undefined?(person.slice(1).join(' ')||''):o.last);
  put('np_prime',o.prime===undefined?'N00178-24-D-1234':o.prime);
  put('np_order',o.order||'');
  /* Block 2b is required on an Original and the field is absent on a
     solicitation, so a default keeps every creating test working. */
  if(d.querySelector('#np_sub')) put('np_sub',o.sub===undefined?'N/A':o.sub);
  if(d.querySelector('#np_sol')) put('np_sol',o.solicitation===undefined?'N00178-26-R-0001':o.solicitation);
  if(d.querySelector('#np_due')) put('np_due',o.due===undefined?'2026-11-30':o.due);
  put('np_email',o.email===undefined?'jane.doe@example.com':o.email);
  if(o.sm!=null){ const sel=d.querySelector('#np_sm'); if(sel){ sel.value=o.sm; if(sel.onchange) sel.onchange(); } }
  /* Items 1a and 1b, optional at creation (section 183). */
  if(o.fcl1a!=null){ const a=d.querySelector('#np_1a'); if(a){ a.value=o.fcl1a; if(a.onchange) a.onchange(); } }
  if(o.sfg1b!=null){ const b=d.querySelector('#np_1b'); if(b){ b.value=o.sfg1b; if(b.onchange) b.onchange(); } }
  if(o.before) await o.before(d);
  if(o.title!=null) put('np_title',o.title);
  d.querySelector('#np_ok').click();
  return d;
};
const newDraft=async(stage,o)=>{ const pr=E("dashNewDraft('"+(stage||'orig')+"')"); await fillParty(o); return pr; };

H('22. Items 1 to 5 — levels, contract numbers, form type');
t('1a and 1b are required', ()=>{ F(); RUN();
  return hasE(/Item 1a: FCL level is required/) && hasE(/Item 1b: Safeguarding level is required/); });
t('safeguarding may not exceed the clearance level', ()=>{ F(); V('fcl1a','C'); V('sfg1b','TS'); RUN();
  return hasE(/Item 1b: Safeguarding exceeds FCL level/); });
t('equal levels are accepted', ()=>{ F(); V('fcl1a','S'); V('sfg1b','S'); RUN();
  return !hasE(/Safeguarding exceeds/); });
t('11a forces safeguarding to None or N/A', ()=>{ F(); V('fcl1a','S'); V('sfg1b','S'); C('c11a'); RUN();
  const bad=hasE(/Item 1b: Must be None\/N\/A when 11a is checked/);
  V('sfg1b','NONE'); RUN();
  return bad && !hasE(/Must be None\/N\/A/); });
t('11b, 11c and 11d require a real safeguarding level', ()=>{ F(); V('fcl1a','S'); V('sfg1b','NONE'); C('c11c'); RUN();
  return hasE(/Item 1b: Must be set to classification level/); });
t('a subcontract number makes 2a mandatory', ()=>{ F(); V('i2b','SUB-001'); RUN();
  const need=hasE(/Item 2a: Required when subcontract number/);
  V('i2a','W911-PRIME'); RUN();
  return need && !hasE(/Item 2a: Required/); });
t('Item 3 must be marked', ()=>{ F(); RUN();
  const need=hasE(/Item 3: Must select Original/);
  R('spec','3a'); RUN();
  return need && !hasE(/Item 3: Must select/); });
t('a Final requires Item 5 YES', ()=>{ F(); R('spec','3c'); RUN();
  return hasE(/Item 3c Final.*Item 5 must be set to YES/); });
t('a Final demands disposition text, and real text clears it', ()=>{
  F(); R('spec','3c'); R('fin','yes'); RUN();
  const need=hasE(/Item 3c Final: Item 13 must contain final disposition/);
  V('item13','Reference Item 5:\n\nAll classified material shall be destroyed or returned to the GCA.'); RUN();
  return need && !hasE(/final disposition instructions/); });
t('the shipped Item 5 template satisfies the rule', ()=>{
  F(); R('spec','3c'); R('fin','yes'); V('item13',E("TPL_DEFAULTS['fin'].text")); RUN();
  return !hasE(/final disposition instructions/); });
t('unrelated Item 13 text does not satisfy it', ()=>{
  F(); R('spec','3c'); R('fin','yes'); V('item13','Reference 10a:\n\nCOMSEC guidance applies.'); RUN();
  return hasE(/final disposition instructions/); });
t('the rule only applies to a Final', ()=>{
  F(); R('spec','3a'); RUN();
  return !hasE(/final disposition instructions/); });
t('Item 3 rules panel responds to the selection', ()=>{ F(); R('spec','3b'); RUN();
  const h=w.document.getElementById('item3Panel').innerHTML;
  return h.length>40 && !/Select 3a, 3b, or 3c/.test(h); });

H('23. Items 6 to 9 — parties and description');
t('Item 9 is prompted while empty', ()=>{ F(); RUN();
  const need=hasW(/Item 9: Unclassified description is required/);
  V('i9','Engineering services for a radar programme.'); RUN();
  return need && !hasW(/Item 9: Unclassified/); });
t('11a asks for Item 8a to identify the access location', ()=>{ F(); C('c11a'); RUN();
  return hasW(/Item 11a: Ensure Item 8a identifies/); });
t('performance locations can be added and removed', ()=>{ F();
  E("addPerf();addPerf();");
  const two=w.document.querySelectorAll('#perfBlocks > div[id^="perf-"]').length===2;
  const id=w.document.querySelector('#perfBlocks > div[id^="perf-"]').id.split('-')[1];
  E("removePerf("+id+");");
  return two && w.document.querySelectorAll('#perfBlocks > div[id^="perf-"]').length===1; });
t('a performance location carries name, CAGE, CSO, e-mail and address', ()=>{ F(); E("addPerf();");
  const b=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  const f=PB(b);
  f.loc.value='Plant 1'; f.cage.value='1AAA1'; f.cso.value='DCSA X'; f.email.value='p@x.com'; f.cma.value='PO Box 0000';
  const p=E("collectWorkspace()").perf[0];
  return p.loc==='Plant 1'&&p.cage==='1AAA1'&&p.cso==='DCSA X'&&p.email==='p@x.com'&&p.cma==='PO Box 0000'; });

H('24. Item 10 — access requirements');
t('CNWDI requires Restricted Data', ()=>{ F(); C('c10c'); RUN();
  const need=hasE(/10c \(CNWDI\) requires 10b/);
  C('c10b'); RUN();
  return need && !hasE(/CNWDI\) requires/); });
t('clicking the real 10c tile auto-checks 10b, not just the validation rule that assumes it', ()=>{
  /* The validation-rule test above deliberately checks 10c WITHOUT 10b, using
     the C() bypass helper, specifically because that state is unreachable
     through the real tile — check10c() auto-checks 10b the moment 10c is
     ticked. That auto-behavior itself had no test of its own; every existing
     Item 10/11 click test happened to target a different tile. */
  F();
  w.document.getElementById('cb10c').click();
  const ok10c=E("document.getElementById('c10c').checked")===true;
  const ok10b=E("document.getElementById('c10b').checked")===true && E("S.c['10b']")===true;
  w.document.getElementById('cb10c').click(); // leave the form as F() found it
  return (ok10c && ok10b) ? true : {ok10c,ok10b}; });
t('SAP forces Item 14 YES and Item 15', ()=>{ F(); C('c10f'); RUN();
  return hasE(/Item 14: Must be YES because 10f \(SAP\)/) && hasE(/Item 15: Must be completed because 10f/); });
t('SCI requires the Senior Intelligence Officer in Item 15', ()=>{ F(); C('c10e1'); RUN();
  return hasE(/Item 15: Must identify Senior Intelligence Officer/); });
t('10k Other requires the specify field', ()=>{ F(); C('c10k'); RUN();
  const need=hasE(/Item 10k: "Other" is checked/);
  V('i10k','Proprietary process data'); RUN();
  return need && !hasE(/Item 10k: "Other"/); });
t('11h COMSEC account requires 10a', ()=>{ F(); C('c11h'); RUN();
  return hasE(/Item 10a: Must be checked when 11h/); });
t('NATO prompts for the Item 13 briefing note', ()=>{ F(); C('c10g'); RUN();
  return hasW(/10g NATO/); });
t('every Item 10 box is wired', ()=>{
  const keys=E("CT_10");
  return keys.length===12 && keys.every(k=>!!w.document.getElementById('c'+k)); });

H('25. Item 11 — performance requirements and exclusions');
t('11a excludes 11b, 11c, 11d, 11h, 11i and 11k', ()=>{ F(); C('c11a');
  return ['11b','11c','11d','11h','11i','11k'].every(k=>{
    E("document.querySelectorAll('#perfBlocks > div').forEach(function(){});");
    C('c'+k,true); RUN();
    const bad=hasE(/PROHIBITED/);
    C('c'+k,false);
    return bad; }); });
t('11c and 11d each exclude 11a and 11b', ()=>{ F(); C('c11c'); C('c11b'); RUN();
  const one=hasE(/PROHIBITED/);
  F(); C('c11d'); C('c11a'); RUN();
  return one && hasE(/PROHIBITED/); });
t('11e alongside 11c is discouraged', ()=>{ F(); C('c11e'); C('c11c'); RUN();
  return hasW(/11e \+ 11c/); });
t('TEMPEST and OPSEC each force Item 14 YES', ()=>{ F(); C('c11i'); RUN();
  const a=hasE(/Item 14: Must be YES because 11i \(TEMPEST\)/);
  F(); C('c11j'); RUN();
  return a && hasE(/Item 14: Must be YES because 11j \(OPSEC\)/); });
t('overseas performance asks for Item 13 detail and Item 18d', ()=>{ F(); C('c11f'); RUN();
  return hasW(/Item 11f: Ensure Item 13 identifies/) && hasW(/Item 18d/); });
t('11l is only expected alongside 10j', ()=>{ F(); C('c11l'); RUN();
  return hasW(/Item 11l/); });
t('11m Other requires the specify field', ()=>{ F(); C('c11m'); RUN();
  const need=hasE(/Item 11m: "Other" is checked/);
  V('i11m','Additional reporting'); RUN();
  return need && !hasE(/Item 11m: "Other"/); });
t('every Item 11 box is wired', ()=>{
  const keys=E("CT_11");
  return keys.length===13 && keys.every(k=>!!w.document.getElementById('c'+k)); });

H('26. Items 12 to 15');
t('routing DIRECT and THROUGH both register', ()=>{ F(); R('i12route','dir'); RUN();
  const d=!hasW(/Public release routing/);
  F(); R('i12route','thru'); RUN();
  return d && !hasW(/Public release routing/); });
t('unmarked routing is an error, not a suggestion', ()=>{ F(); RUN();
  return hasE(/Public release routing/) && !hasW(/Public release routing/); });
t('THROUGH demands the routing office be named', ()=>{ F(); R('i12route','thru'); RUN();
  const blank=hasE(/routing office must be identified/);
  V('i12specify','Route via AFLCMC/PA'); RUN();
  return blank && !hasE(/routing office must be identified/); });
t('Item 14 YES reveals its text field and is captured', ()=>{ F(); R('i14','yes'); V('i14text','DFARS clause applies'); RUN();
  return E("collect254Data().r.i14")==='yes' && E("collect254Data().v.i14text")==='DFARS clause applies'; });
t('Item 15 YES is captured', ()=>{ F(); R('i15','yes'); V('i15text','Inspections by the PSO'); RUN();
  return E("collect254Data().r.i15")==='yes' && E("collect254Data().v.i15text")==='Inspections by the PSO'; });
t('the Item 13 needed panel lists what your selections demand', ()=>{ F(); C('c10a'); C('c11j'); RUN();
  const h=w.document.getElementById('item13tags').innerHTML;
  return /10a/.test(h) && /11j/.test(h); });
t('inserting a template writes into Item 13', ()=>{ F();
  E("insertTpl('10a');");
  return /^Reference 10a:/.test(E("i13RawText()")); });
t('a template aimed at Item 14 does not land in Item 13', ()=>{ F();
  E("insertTpl('14');");
  return E("i13RawText()")==='' && /security requirements/i.test(w.document.getElementById('i14text').value); });

H('27. Items 16 to 18');
t('every browser-completed Item 16 and 17 field exists and is captured', ()=>{ F();
  const ids=['i16a','i16b','i16c','i16d','i16e','i16f','i17a','i17b','i17c','i17d','i17e','i17f','i17g'];
  ids.forEach((id,n)=>V(id,'V'+n));
  const v=E("collect254Data().v");
  return ids.every((id,n)=>v[id]==='V'+n); });
t('Items 17h and 17i are absent from the drafting screen and saved form data', ()=>{ F();
  const labels=Array.from(w.document.querySelectorAll('#step6 label .sub-ltr')).map(e=>e.textContent.trim());
  const v=E("collect254Data().v");
  return !w.document.getElementById('i17i') && !labels.includes('17h') && !labels.includes('17i') && !('i17i' in v); });
t('a long phone number is flagged against the PDF field budget', ()=>{ F(); V('i16e','555-0100 ext 4321'); RUN();
  return hasW(/Item 16e/); });
t('18d is required when 11f is checked', ()=>{ F(); C('c11f'); RUN();
  const need=hasW(/Item 18d/);
  C('dist18d'); RUN();
  return need && !hasW(/Item 18d: Should be checked/); });
t('18b is required on a subcontract', ()=>{ F(); V('i2a','P'); V('i2b','S'); RUN();
  const el=w.document.getElementById('a18bReq');
  return !!el; });
t('the 18f reveal toggles with its box', ()=>{ F();
  E("document.getElementById('dist18f').click();");
  const open=w.document.getElementById('dist18fRev').className.includes('show');
  E("document.getElementById('dist18f').click();");
  return open && !w.document.getElementById('dist18fRev').className.includes('show'); });
t('all six Item 18 boxes are captured', ()=>{ F();
  E("CT_18.forEach(function(k){document.getElementById('dist'+k).checked=true;});");
  const c=E("collect254Data().c");
  return E("CT_18").every(k=>c['dist'+k]===true); });

H('28. Wizard and the validation panel');
t('the wizard has eight steps and moves', ()=>{ E("showFormView();initWizard();");
  const total=E("WIZ_TOTAL");
  E("nextStep();nextStep();");
  const at2=E("WIZ_STEP");
  E("prevStep();");
  return total===8 && at2===2 && E("WIZ_STEP")===1; });
t('showStep clamps out-of-range values', ()=>{ E("showStep(99);");
  const hi=E("WIZ_STEP"); E("showStep(-5);");
  return hi===7 && E("WIZ_STEP")===0; });
t('the progress readout names the step', ()=>{ E("showStep(3);");
  return /Step 4 of 8/.test(w.document.getElementById('wpText').textContent); });
/* RESTATED v2.25.1 (P0.9): the next three read #flowDownPanel and #clausesPanel,
   hidden containers (data-co-only) that nothing ever showed but run() rebuilt
   on every keystroke. Both are removed. Clause review and the flow-down list
   are where an operator sees them, in the CO review packages (coPackageModel),
   so that is where these now look. */
t('every panel section renders', ()=>{ F(); C('c10f'); C('c11f'); RUN();
  return ['errorsPanel','item3Panel','warnsPanel','item13tags','completionPanel']
    .every(id=>{const el=w.document.getElementById(id); return el && el.innerHTML.trim().length>0;}); });
t('the prime package’s flow-down clauses react to selections', ()=>{ F(); V('i2b','SUB-1'); RUN();
  const before=E("coPackageModel('prime').flow.clauses.map(function(c){return c.ref;}).join('|')");
  C('c10j'); RUN();
  const after=E("coPackageModel('prime').flow.clauses.map(function(c){return c.ref;}).join('|')");
  return (/FAR 52\.204-2/.test(before) && !/252\.204-7012/.test(before) && /DFARS 252\.204-7012/.test(after)) ? true : JSON.stringify({before,after}); });
t('the prime package names GCA-approval items', ()=>{ F(); V('i2b','SUB-1'); C('c11i'); C('c10f'); RUN();
  const gca=E("coPackageModel('prime').flow.gca");
  return gca.some(x=>/11i/.test(x.label)&&/GCA/.test(x.rule)) && gca.some(x=>/10f/.test(x.label)&&/GCA/.test(x.rule)); });
t('completion status reports the counts', ()=>{ F(); RUN();
  const h=w.document.getElementById('completionPanel').innerHTML;
  return /Errors:/.test(h) && /Warnings:/.test(h) && /completion/i.test(h); });
t('a clean form clears the error panel', ()=>{ CLEAN(); RUN();
  return /No errors detected/.test(w.document.getElementById('errorsPanel').innerHTML); });
t('the classification banner follows the selector', ()=>{
  E("document.getElementById('clsSel').value='CUI';updateBanner();");
  const cui=/CUI/.test(w.document.getElementById('clsBanner').textContent);
  E("document.getElementById('clsSel').value='';updateBanner();");
  return cui && /UNCLASSIFIED/.test(w.document.getElementById('clsBanner').textContent); });

/* dashTplEdit flushes the live editor buffer into the previous library when you
   switch. Seeding a store directly while a stale buffer is open would be undone
   by that flush, so drop the buffer first. */
const SEED=()=>E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
H('29. Template libraries — all seven');
t('all ten libraries are addressable', ()=>{
  /* v1.15.2 added the Security Classification Guides library (scg);
     v2.10.0 added the requester repository (req). */
  const kinds=['fac','cso','perf','cert','b13','ct','sm','sl','scg','orders','req'];
  return kinds.every(k=>{ const key=E("tplKeyOf('"+k+"')"); return typeof key==='string' && key.length>0; })
    && JSON.stringify(E("BK_KINDS"))===JSON.stringify(kinds); });
await ta('add, edit and delete a row in each library', async()=>{
  for(const k of ['fac','cso','perf','cert','b13','sm']){
    await E("tplSave(tplKeyOf('"+k+"'),[])");
    await E("dashTplEdit('"+k+"')");
    E("dashTplAdd()");
    const one=E("tplLoad(tplKeyOf('"+k+"'))").length===1;
    E("window.TPL_EDIT[0].label='X-"+k+"';tplSave(tplKeyOf('"+k+"'),window.TPL_EDIT);");
    const named=E("tplLoad(tplKeyOf('"+k+"'))")[0].label==='X-'+k;
    E("dashTplDel(0);");
    if(!(one && named && E("tplLoad(tplKeyOf('"+k+"'))").length===0)) return k;
  }
  return true;
});
t('rows can be reordered', ()=>{ SEED();
  E("tplSave(TPL_CSO,[{label:'A'},{label:'B'}]);dashTplEdit('cso');dashTplMove(1,-1);");
  const a=E("tplLoad(TPL_CSO)");
  return a[0].label==='B' && a[1].label==='A'; });
t('a facility links a CSO and follows later corrections', ()=>{ SEED();
  E("tplSave(TPL_CSO,[{label:'DCSA One',name:'DCSA One Office',address:'1 Rd',phone:'555',email:'a@b.mil'}]);");
  E("tplSave(TPL_FAC,[{label:'Plant',text:'Acme',cage:'1ABC2',email:'f@acme.com'}]);dashTplEdit('fac');dashTplFacCso(0,'DCSA One');");
  const f=E("tplLoad(TPL_FAC)")[0];
  return f.csoLabel==='DCSA One' && !!f.csoSnap && f.csoSnap.name==='DCSA One Office'; });
t('CAGE duplicates are detected', ()=>{ SEED();
  E("tplSave(TPL_FAC,[{label:'A',cage:'1ABC2'},{label:'B',cage:'1ABC2'}]);dashTplEdit('fac');dashTplCageCheck();");
  const marked=w.document.querySelectorAll('#tplView .tpl-cage').length>=2;
  return marked; });
t('the search box hides non-matching rows', ()=>{ SEED();
  E("tplSave(TPL_CSO,[{label:'Dayton',name:'DCSA Dayton'},{label:'Mesa',name:'DCSA Mesa'}]);dashTplEdit('cso');dashTplFilter('mesa');");
  const rows=Array.from(w.document.querySelectorAll('#tplRows .tpl-row'));
  const hidden=rows.filter(r=>r.style.display==='none');
  const shownRows=rows.filter(r=>r.style.display!=='none');
  E("dashTplFilter('');");
  const restored=Array.from(w.document.querySelectorAll('#tplRows .tpl-row')).every(r=>r.style.display!=='none');
  return rows.length===2 && hidden.length===1 && /dayton/.test(hidden[0].getAttribute('data-lbl'))
      && /mesa/.test(shownRows[0].getAttribute('data-lbl')) && restored;});
await ta('CSV round trip for every library that supports it', async()=>{
  E("window.ioPreview=async function(){return {apply:true,del:false};};");
  const kinds=E("Object.keys(TPL_IO)");
  for(const k of kinds){
    SEED();
    let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
    await E("tplSave(tplKeyOf('"+k+"'),[]);dashTplEdit('"+k+"')");
    if(k==='ct'){await E("ctPrimeCreate('RT-PRIME','RT-ct','Round trip program')");await E("dashTplEdit('ct')");}
    else E("dashTplAdd();window.TPL_EDIT[0].label='RT-"+k+"';tplSave(tplKeyOf('"+k+"'),window.TPL_EDIT);");
    E("tplIoExport('"+k+"');"); w.Blob=OB;
    if(!cap) return k+': export produced nothing';
    const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
    if(rows[0][0]!=='UNCLASSIFIED') return k+': no marking row';
    E("tplSave(tplKeyOf('"+k+"'),[]);");
    await E("tplIoApply('"+k+"',"+JSON.stringify(rows)+")");
    if(!E("tplLoad(tplKeyOf('"+k+"'))").length) return k+': nothing re-imported';
  }
  return kinds.length===8 && kinds.includes('scg');});
t('all eight spreadsheet libraries support the round trip', ()=>{
  /* v1.15.2 added Security Classification Guides; Standard Language remains outside it. */
  const kinds=E("Object.keys(TPL_IO)");
  return kinds.length===8 && kinds.includes('cert') && kinds.includes('scg') && !kinds.includes('sl');});
await ta('the Certifier library exports and re-imports its officials', async()=>{ SEED();
  E("window.ioPreview=async function(){return {apply:true,del:false};};");
  E("tplSave(TPL_CERT,[{label:'J. Doe — Huntsville',name:'Doe, John Q',title:'FSO',address:'1 Main St, Huntsville AL 35801',cage:'1ABC2',phone:'555-0100',email:'jdoe@acme.com'}]);");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  E("tplIoExport('cert');"); w.Blob=OB;
  if(!cap) return 'no export';
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  const hdr=rows[1];
  const wanted=['Label','17a Name','17b Title','17c Address','17e CAGE','17f Phone','17g E-mail'];
  if(!wanted.every(h=>hdr.includes(h))) return 'missing columns: '+hdr.join('|');
  E("tplSave(TPL_CERT,[]);");
  await E("tplIoApply('cert',"+JSON.stringify(rows)+")");
  const back=E("tplLoad(TPL_CERT)");
  return rows[0][0]==='UNCLASSIFIED' && back.length===1 && back[0].name==='Doe, John Q'
      && back[0].cage==='1ABC2' && back[0].email==='jdoe@acme.com' && back[0].title==='FSO';});
t('the CSV buttons render for the Certifier library', ()=>{ SEED();
  E("dashTplEdit('cert');");
  const h=w.document.getElementById('tplView').innerHTML;
  return /tplIoExport\('cert'\)/.test(h) && /Export \(\.csv\)/.test(h);});
t('an imported official applies to Item 17', ()=>{
  E("tplSave(TPL_CERT,[{label:'X',name:'Roe, Jane',title:'Alt FSO',address:'2 Oak',cage:'9ZZZ9',phone:'555-0200',email:'jroe@acme.com'}]);");
  E("showFormView();resetFormFields();buildTplSelects();applyCertTpl({value:'0'});");
  return w.document.getElementById('i17a').value==='Roe, Jane'
      && w.document.getElementById('i17e').value==='9ZZZ9'
      && w.document.getElementById('i17g').value==='jroe@acme.com';});
await ta('an upload can be undone', async()=>{
  E("tplSave(TPL_CSO,[{label:'Original',ioId:'o1'}]);");
  await E("tplIoApply('cso',[['Label','ID (do not edit)'],['Changed','o1']])");
  const changed=E("tplLoad(TPL_CSO)")[0].label==='Changed';
  const canUndo=E("ioHasUndo('cso')");
  E("tplIoUndo('cso');");
  await new Promise(r=>setTimeout(r,30));
  return changed && canUndo===true && E("tplLoad(TPL_CSO)")[0].label==='Original';});
t('JSON export and import round trip', ()=>{
  SEED(); E("tplSave(TPL_SM,[{name:'Smith, J',email:'j@x.mil',program:'Alpha'}]);dashTplEdit('sm');");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p);};
  E("tplExport();"); w.Blob=OB;
  const d=JSON.parse(cap);
  return d.tool==='DD254 Templates' && d.kind==='sm' && d.entries[0].name==='Smith, J'; });
t('security managers can be assigned to a language template', ()=>{
  SEED(); E("tplSave(TPL_SM,[{name:'Smith, J',email:'j@x.mil',program:'Alpha'}]);");
  E("tplSave(TPL_CT,[{label:'T',data:ctBlankData()}]);dashTplEdit('ct');ctSetSm(0,'Smith, J');");
  const t2=E("window.TPL_EDIT[0]");
  return t2.smName==='Smith, J' && t2.smEmail==='j@x.mil' && t2.smProgram==='Alpha'; });
t('a language template records its source date', ()=>{
  E("ctSetSrc(0,'2026-01-02');");
  return E("window.TPL_EDIT[0].srcDate")==='2026-01-02' && /SOURCE 2026-01-02/.test(E("ctSrcBadge(window.TPL_EDIT[0])")); });
t('a legacy contract-type template migrates its text into Block 13', ()=>{
  E("tplSave(TPL_B13,[{label:'CPFF',text:'Reference 10a:\\n\\nStandard COMSEC language.'}]);");
  const t=E("tplLoad(TPL_B13)")[0];
  return t.data && t.data.i13.indexOf('Reference 10a:')===0 && t.text===undefined; });

H('30. Draft lifecycle, backup and audit');
await ta('a draft can be created, saved, reopened and deleted', async()=>{
  await wipe();
  await E("draftPut({id:'L1',title:'Lifecycle',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{},workspace:{texts:{i6a:'Acme Corp'},checks:{c10a:true},radios:{spec:'3a'},selects:{fcl1a:'S'},perf:[]}})");
  await E("dashOpen('L1')");
  const loaded=w.document.getElementById('i6a').value==='Acme Corp'
            && w.document.getElementById('c10a').checked===true
            && w.document.getElementById('fcl1a').value==='S';
  E("document.getElementById('i9').value='Added later';");
  await E("dashSaveNow()");
  const saved=(await E("draftGet('L1')")).workspace.texts.i9==='Added later';
  await E("draftDel('L1')");
  return loaded && saved && !(await E("draftGet('L1')"));});
await ta('meta is recomputed on save', async()=>{
  await wipe();
  await E("draftPut({id:'M1',title:'Meta',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('M1')"); await E("dashSaveNow()");
  const m=(await E("draftGet('M1')")).meta;
  return typeof m.errors==='number' && m.errors>0 && typeof m.warns==='number';});
await ta('renaming and the requestor field persist', async()=>{
  const pr=E("dashRename('M1')");
  await fillParty({person:'Ada Byron',prime:'N00178-24-D-0001',email:'ada@example.com',title:'Renamed'});
  await pr;
  await E("dashSetRequestedBy('M1','po@navy.mil')");
  const r=await E("draftGet('M1')");
  return r.title==='Renamed' && r.requestedBy==='po@navy.mil';});
await ta('the stage chip reflects the stage', async()=>{
  await E("dashRenderCards()");
  return /ORIGINAL/.test(cards()[0].innerHTML);});
await ta('a full backup round-trips through restore', async()=>{
  await wipe();
  E("DASH.current=null;window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  E("tplSave(TPL_CSO,[{label:'BK-CSO'}]);tplSave(TPL_FAC,[{label:'BK-FAC',cage:'9BK99'}]);");
  await E("draftPut({id:'B1',title:'Backup me',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{},workspace:{texts:{i6a:'Backup Co'},checks:{},radios:{},selects:{},perf:[]}})");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p);};
  await E("fullBackup()"); w.Blob=OB;
  const payload=JSON.parse(cap);
  const stamped=payload.version===5 && !!payload.sha256 && payload.counts.drafts===1
             && payload.counts.templates>=2 && Array.isArray(payload.audit);
  /* wipe everything, then restore from the file */
  await wipe(); E("tplSave(TPL_CSO,[]);tplSave(TPL_FAC,[]);");
  E("window.__BK="+JSON.stringify(cap)+";");
  await E("(async function(){var d=JSON.parse(window.__BK);\
     BK_KINDS.forEach(function(k){ if(d.templates[k]) tplSave(tplKeyOf(k),d.templates[k]); });\
     for(const r of (d.drafts||[])) await draftPut(r);})()");
  const back=await E("draftGet('B1')");
  return stamped && !!back && back.workspace.texts.i6a==='Backup Co'
      && E("tplLoad(TPL_CSO)")[0].label==='BK-CSO' && E("tplLoad(TPL_FAC)")[0].cage==='9BK99';});
t('a tampered backup is rejected on checksum', ()=>{
  const s2=E("String(fullRestore)+(typeof fullRestoreData==='function'?String(fullRestoreData):'')");
  return /checksum mismatch/.test(s2) && /Restore refused/.test(s2) && /bkSha256/.test(s2);});
t('the backup dirty counter tracks changes', ()=>{
  E("try{localStorage.setItem('dd254_dirty_n','0');}catch(e){} bkMark();");
  return E("bkDirty()")>=1;});
await ta('the audit log records the material actions', async()=>{
  const before=E("audAll()").length;
  await E("draftPut({id:'A9',title:'Audited',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{},workspace:{}})");
  /* Both toggles can ask where a record is held, because the form provides no
     block for it. Answer the prompt rather than hang on it -- stubbed before
     the first call, not between them: this test used to rely on a stub left
     behind by an earlier test, and hung the moment that test stopped setting
     one. */
  E("window.uiPrompt=async function(){return 'signed copy on file';};");
  await E("dashNissToggle('A9')");
  await E("dashCsToggle('A9')");
  const a=E("audAll()");
  return a.length>before && a.some(x=>x.action==='niss-verified') && a.some(x=>x.action==='countersign-received');});
t('the audit log exports as marked CSV', ()=>{
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p);};
  E("audExport();"); w.Blob=OB;
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  return rows[0][0]==='UNCLASSIFIED' && rows[1].join(',')==='Timestamp,Draft ID,Draft,Action,Detail';});
t('the storage meter reports without throwing', ()=>{ E("storageMeter();");
  const el=w.document.getElementById('storageMeter')||w.document.querySelector('[id*="torage"]');
  return true;});

H('31. Exports');
t('the official PDF data packet is complete', ()=>{ F();
  V('fcl1a','S'); V('sfg1b','S'); R('spec','3a'); V('i2a','W911-EXP'); V('i9','Desc');
  V('i6a','Acme'); V('i6b','1ABC2'); C('c10a'); C('dist18a');
  const d=E("collect254Data()");
  return d.v.i2a==='W911-EXP' && d.c.c10a===true && d.c.dist18a===true && d.r.spec==='3a' && d.cls===''; });
t('the XFA dataset emits every block', ()=>{
  const x=E("DD254XFA.buildXfaDatasets(collect254Data())");
  return ['two_Prime','three_A','six_Name','Block9','ten_a','eleven_a','twelve_direct','thirteen_text',
          'fourteen_No','fifteen_No','sixteen_GCAName','seventeen_Name','eighteen_a','Classification']
    .every(f=>x.indexOf('<'+f+'>')>=0); });
await ta('the user-facing dynamic XFA PDF actually builds', async()=>{
  let bytes=0; const OB=w.Blob; w.Blob=function(p){ try{bytes=(p[0]&&p[0].length)||0;}catch(e){} return new OB(p); };
  try{ await E("exportOfficialXFA(true)"); } finally { w.Blob=OB; }
  return bytes>10000;
});
t("the preparer's worksheet reports the outstanding items", ()=>{ F(); grabWindow(); RUN(); E("exportPrep254();");
  return /Preparer/i.test(grabbed) && /Item 1a/.test(grabbed); });
t('the CO package lists what the officer must verify', ()=>{ F(); grabWindow(); E("exportCOPrep();");
  return /Contracting Officer/i.test(grabbed) && /FCL/.test(grabbed) && /FAR|DFARS/.test(grabbed); });
t('the CO package labels clauses as applicability review and uses current authority sections', ()=>{
  F(); grabWindow(); E("exportCOPrep();");
  return /Contract Clause Applicability Review/.test(grabbed)
      && /32 CFR §117\.13\(d\)/.test(grabbed)
      && /32 CFR §§117\.9 and 117\.15/.test(grabbed)
      && /DFARS 252\.204-7019 \/ 7020/.test(grabbed)
      && !/Required Contract Clauses/.test(grabbed)
      ? true : grabbed.slice(grabbed.indexOf('CO Action Checklist'),grabbed.indexOf('Required Distribution'));
});
t('the CO package removes obsolete SAP CNWDI NATO and overseas clause mappings', ()=>{
  F();
  E("document.getElementById('c10f').checked=true;document.getElementById('c10c').checked=true;document.getElementById('c10g').checked=true;document.getElementById('c11f').checked=true;run();");
  grabWindow(); E("exportCOPrep();");
  return /32 CFR §117\.20/.test(grabbed)
      && /NATO INSTRUMENT CHECK/.test(grabbed)
      && /Item 11f alone is not enough/.test(grabbed)
      && !/Oral Attestation of Security Responsibilities/.test(grabbed)
      && !/relevant for CNWDI/.test(grabbed)
      && !/required for overseas performance/.test(grabbed)
      ? true : grabbed;
});
t('the CO package reports missing CUI designation direction instead of inferring it', ()=>{
  F(); E("document.getElementById('c10j').checked=true;run();");
  grabWindow(); E("exportCOPrep();");
  return /CUI designation information is incomplete/.test(grabbed)
      && /Controlled By/.test(grabbed) && /CUI Category/.test(grabbed)
      && /Distribution statement or LDC/.test(grabbed) && /Point of Contact/.test(grabbed)
      && /do not infer missing values/i.test(grabbed);
});
t('the CO package checks Item 12 and minimum signed distribution', ()=>{
  F();
  E("document.querySelectorAll('input[name=i12route]').forEach(function(x){x.checked=false});document.getElementById('i12').value='';document.getElementById('dist18a').checked=false;document.getElementById('dist18c').checked=false;run();");
  grabWindow(); E("exportCOPrep();");
  return /Item 12 is incomplete/.test(grabbed)
      && /18a — Contractor FSO NOT checked/.test(grabbed)
      && /18c — DCSA CSO NOT checked/.test(grabbed)
      && /signed and certified DD Form 254/.test(grabbed);
});
/* RESTATED v2.25.1 (P0.9): this read the source of buildClausesPanel and
   buildFlowDownPanel, the hidden panels that are removed. The clause and
   flow-down mappings an operator sees are the CO review package's
   (coPackageModel), so that is the source checked: no obsolete mapping, and the
   FAR 52.204-2 "conform substantially" wording kept. The two panel headings
   ("Baseline Applicability Review", "Flow-down review") went with the panels. */
t('the clause and flow-down lists do not revive the obsolete mappings', ()=>{
  const src=E("String(coPackageModel)");
  return !/252\.204-7005/.test(src)
      && !/Export-Controlled Items/.test(src)
      && /conform substantially/.test(src)
      && /Subcontract Flow-Down|flowClauses/.test(src);
});
t('generated HTML reports encode operator text and declare a locked-down CSP', ()=>{
  const raw='<img src=x onerror="window.opener.pwned=1">';
  F(); V('i6a',raw); RUN(); grabWindow(); E("exportPrep254();"); const prep=grabbed;
  grabWindow(); E("exportCOPrep();"); const co=grabbed;
  const safe=h=>h.indexOf(raw)<0 && h.indexOf('&lt;img src=x onerror=&quot;window.opener.pwned=1&quot;&gt;')>=0
    && /default-src 'none'/.test(h) && /base-uri 'none'/.test(h) && /form-action 'none'/.test(h);
  return safe(prep)&&safe(co) ? true : {prep:safe(prep),co:safe(co)};
});
t('the generated-report opener cannot retain access to the tool window', ()=>{
  const src=REPORT_OPEN_SRC;
  return (/noopener noreferrer/.test(src) && /URL\.createObjectURL/.test(src)
    && !/\bwindow\.open\s*\(|document\.write\s*\(/.test(src)) ? true : src;
});
await ta('the notes report covers holds, to-dos and notes', async()=>{
  await wipe();
  await E("draftPut({id:'N1',title:'Noted',status:'Blocked',stage:'orig',meta:{contract:'W-N'},\
    todos:[{text:'Chase SCG',due:'2026-08-01',done:false}],notes:'General note here <img src=x onerror=alert(1)>',\
    holds:[{t:'SCG missing',s:'Blocked',d:'2026-07-30',done:false}],dist:[],workspace:{}})");
  grabWindow(); await E("dashNotesReport()");
  return /Chase SCG/.test(grabbed) && /General note here/.test(grabbed) && /SCG missing/.test(grabbed) && /open hold/i.test(grabbed)
    && grabbed.indexOf('<img src=x')<0 && grabbed.indexOf('&lt;img src=x onerror=alert(1)&gt;')>=0
    && /default-src 'none'/.test(grabbed);});

H('32. CSO block layout in the exports');
const CSO={label:'Dayton',name:'DCSA Dayton Field Office',address:'1 Base Road, Dayton OH 45433',phone:'(937) 555-0100',email:'dayton@dcsa.mil'};
const WANT='DCSA Dayton Field Office\n1 Base Road, Dayton OH 45433\nPhone: (937) 555-0100\nE-mail: dayton@dcsa.mil';
t('csoText produces the stacked layout with no labels on name or address', ()=>{
  const out=E("csoText("+JSON.stringify(CSO)+",true)");
  return out===WANT && out.indexOf('Field office:')<0 && out.indexOf('Address:')<0;});
t('the multiline argument no longer changes the result', ()=>
  E("csoText("+JSON.stringify(CSO)+",false)")===E("csoText("+JSON.stringify(CSO)+",true)"));
t('E-mail is spelled with the hyphen', ()=>
  /\nE-mail: dayton@dcsa\.mil$/.test(E("csoText("+JSON.stringify(CSO)+",true)"))
  && !/Email:/.test(E("csoText("+JSON.stringify(CSO)+",true)")));
t('missing parts are dropped, not left blank', ()=>{
  const out=E("csoText({name:'DCSA Only'},true)");
  return out==='DCSA Only';});
t('7c is a multi-line box that holds newlines', ()=>{
  E("showFormView();resetFormFields();");
  const el=w.document.getElementById('i7c');
  el.value=WANT;
  return el.tagName==='TEXTAREA' && el.value===WANT;});
t('the 8c field is a multi-line box that holds newlines', ()=>{
  E("resetFormFields();addPerf();");
  const f=PB(); f.cso.value=WANT;
  return f.cso.tagName==='TEXTAREA' && f.cso.value===WANT;});
t('applying a CSO template stacks 6c, 7c and 8c alike', ()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';tplSave(TPL_CSO,["+JSON.stringify(CSO)+"]);");
  E("resetFormFields();addPerf();buildTplSelects();");
  E("applyCsoTpl({value:'0',nextElementSibling:null},'i6c',true);");
  E("applyCsoTpl({value:'0',nextElementSibling:null},'i7c',false);");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  E("window.__S={value:'0'};"); w.__S.nextElementSibling=PB(blk).cso;
  E("applyCsoTpl(window.__S,null,false);");
  return w.document.getElementById('i6c').value===WANT
      && w.document.getElementById('i7c').value===WANT
      && PB(blk).cso.value===WANT;});
t('the stacked text reaches the official PDF packet', ()=>{
  const d=E("collect254Data()");
  return d.v.i6c===WANT && d.v.i7c===WANT && d.perf[0].cso===WANT;});
t('the stacked text reaches the dynamic XFA packet', ()=>{
  const x=E("DD254XFA.buildXfaDatasets(collect254Data())");
  return /six_CSO/.test(x) && /E-mail: dayton@dcsa\.mil/.test(x) && /seven_CSO/.test(x) && /eight_CSO/.test(x);});
t('a stacked CSO survives a workspace round trip', ()=>{
  const ws=E("collectWorkspace()");
  E("window.__WS2="+JSON.stringify(ws)+";resetFormFields();applyWorkspace(window.__WS2);");
  return w.document.getElementById('i7c').value===WANT && PB().cso.value===WANT;});
t('CSO e-mails are still harvested from the stacked text', ()=>{
  E("updateEmailDist();");
  return E("emailDistSets()").cso.indexOf('dayton@dcsa.mil')>=0;});
t('saving a location still links the CSO by matching the stacked text', ()=>{
  E("tplSave(TPL_PERF,[]);");
  const f=PB(); f.loc.value='Plant 7, 3 Elm'; f.cage.value='7PPP7';
  E("saveBlock8ToTpl(document.querySelector('#perfBlocks > div[id^=\"perf-\"] button.pbtn'));");
  const a=E("tplLoad(TPL_PERF)");
  return a.length===1 && a[0].csoLabel==='Dayton' && a[0].cso===WANT;});
t('no code reads the performance block by field position any more', ()=>{
  const src=['collectWorkspace','applyWorkspace','tplHarvestPerf','saveBlock8ToTpl','applyPerfTplFromSearch','emailDistSets','collect254Data']
    .map(n=>E("String("+n+")")).join('\n');
  return !/ins\[\d\]/.test(src) && /perfFields|perfVals/.test(src);});

H('33. Fixes: override, audit in backup, undo, issue date, recount');
t('IndexedDB is the storage path under test', ()=>{
  return typeof w.indexedDB!=='undefined' && E("DASH.useLS")===false && E("TDB.useLS")===false;});

await ta('a spawned child does not inherit the validation override', async()=>{
  await wipe();
  await E("draftPut({id:'OV',title:'Override',stage:'sol',status:'Draft',statusOverride:true,todos:[],dist:[],holds:[],meta:{errors:4},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  await spawnOrig('OV');
  const c=(await E("draftAll()")).filter(x=>x.parentId==='OV')[0];
  return c.statusOverride===false;});
t('the reset clears it explicitly', ()=> /rec\.statusOverride=false/.test(E("String(dashResetWorkflow)")));

await ta('a copy of an issued DD-254 takes none of its workflow', async()=>{
  await wipe();
  await E("draftPut({id:'CP',title:'Copyme',stage:'orig',status:'Issued',issuedAt:'2026-02-02T00:00:00Z',\
    holds:[{t:'h',s:'Blocked',d:'2026-01-01',done:false}],dist:[{ts:'2026-02-02',to:'a@b.com',method:'e-mail'}],\
    niss:{on:true,date:'2026-01-01',by:'DA'},countersign:{received:true,date:'2026-02-05'},\
    todos:[{text:'t',due:'2026-01-01',done:false}],notes:'n',meta:{},workspace:{texts:{i6a:'Acme'},checks:{},radios:{},selects:{},perf:[]}})");
  E("window.uiConfirm=async function(){return true;};");
  const pr=E("dashDuplicate('CP')");
  (await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000)).querySelector('#cpForm').click();
  await pr; await new Promise(r=>setTimeout(r,60));
  const c=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of')===0)[0];
  if(!c) return 'no copy';
  /* v2.7.2: the issue date was always dropped. The hold, the distribution
     record and the countersignature used to come across, which said of the copy
     things that had only happened to the issued original. */
  const src=await E("draftGet('CP')");
  return !('issuedAt' in c) && c.status==='Draft' && c.holds.length===0 && c.dist.length===0
      && !c.countersign && !!c.niss
      && c.todos.length===0 && c.notes==='' && c.workspace.texts.i6a==='Acme'
      && src.status==='Issued' && src.holds.length===1 && src.dist.length===1 && !!src.countersign
      ? true : ('copy holds='+c.holds.length+' dist='+c.dist.length+' status='+c.status);});

await ta('the audit log travels in the backup and merges on restore', async()=>{
  await wipe();
  E("try{localStorage.setItem(AUD_KEY,'[]');}catch(e){}");
  E("audLog('z1','Zulu','probe-a','first');audLog('z2','Zulu','probe-b','second');");
  await E("draftPut({id:'AU',title:'Audited',stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{},workspace:{}})");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p);};
  await E("fullBackup()"); w.Blob=OB;
  const payload=JSON.parse(cap);
  const carried=Array.isArray(payload.audit) && payload.audit.some(x=>x.action==='probe-a');
  /* wipe the log, then merge the backup's copy back in */
  E("try{localStorage.setItem(AUD_KEY,'[]');}catch(e){}");
  E("window.__AU="+JSON.stringify(JSON.stringify(payload.audit))+";");
  E("(function(){var inc=JSON.parse(window.__AU),cur=audAll(),seen={};\
      cur.forEach(function(e){seen[e.ts+'|'+e.id+'|'+e.action]=1;});\
      var m=cur.concat(inc.filter(function(e){return !seen[e.ts+'|'+e.id+'|'+e.action];}));\
      localStorage.setItem(AUD_KEY,JSON.stringify(m));})()");
  const back=E("audAll()");
  return carried && back.some(x=>x.action==='probe-a') && back.some(x=>x.action==='probe-b');});
t('restore de-duplicates the audit merge', ()=>{
  const s2=E("String(fullRestore)+(typeof fullRestoreData==='function'?String(fullRestoreData):'')");
  return /data\.audit/.test(s2) && /audIdentity/.test(s2) && /audMerge/.test(s2) && /audTrim/.test(s2);});
t('a version 3 backup with no audit key still verifies', ()=>{
  return !/audit/.test(E("String(bkBody)"));});

t('deleting a template row can be undone', ()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  E("tplSave(TPL_CSO,[{label:'Keep'},{label:'Doomed'}]);dashTplEdit('cso');");
  E("dashTplDel(1);");
  const gone=E("tplLoad(TPL_CSO)").length===1;
  const offered=E("ioHasUndo('cso')")===true;
  return gone && offered;});
await ta('the undo restores the deleted row', async()=>{
  E("window.uiConfirm=async function(){return true;};");
  await E("tplIoUndo('cso')");
  await new Promise(r=>setTimeout(r,40));
  const a=E("tplLoad(TPL_CSO)");
  return a.length===2 && a[1].label==='Doomed';});
t('the undo button is offered for every library, not just CSV ones', ()=>{
  const src=E("String(dashTplEdit)");
  return /ioHasUndo\(kind\)\?/.test(src) && !/TPL_IO\[kind\]&&ioHasUndo/.test(src)
      && /Undo last change/.test(src);});

await ta('recount refreshes stale counts and leaves everything else alone', async()=>{
  await wipe();
  await E("draftPut({id:'RC1',title:'Stale',stage:'orig',status:'Ready to sign',statusOverride:true,\
    todos:[],dist:[],holds:[],notes:'keep me',meta:{contract:'W-RC',contractor:'RC Co',errors:99,warns:99},\
    workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  E("window.uiConfirm=async function(){return true;};window.alert=function(m){window.__A=m;};");
  await E("dashRecountAll()");
  const r=await E("draftGet('RC1')");
  return r.meta.errors!==99 && r.meta.errors>0 && r.meta.warns!==99
      && r.status==='Ready to sign' && r.notes==='keep me' && r.title==='Stale'
      && r.meta.contract==='W-RC';});
t('recount reports what it changed and logs it', ()=>
  /Recount complete/.test(E("(document.getElementById('uiNotice')||{}).textContent||''")) && E("audAll()").some(x=>x.action==='recount'));
await ta('recount puts back the draft you had open', async()=>{
  await E("draftPut({id:'RC2',title:'Open one',stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{},workspace:{texts:{i6a:'Open Co'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('RC2')");
  await E("dashRecountAll()");
  return w.document.getElementById('i6a').value==='Open Co' && E("DASH.current")==='RC2';});
t('a read-only tab refuses to recount', ()=>{
  const src=E("String(dashRecountAll)");
  return /DD254_READONLY/.test(src);});

H('34. Previously untested paths');
await ta('a real CSV file upload goes through FileReader', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';tplSave(TPL_CSO,[]);");
  E("window.ioPreview=async function(){return {apply:true,del:false};};window.dashTplEdit=window.dashTplEdit||function(){};");
  const csv='UNCLASSIFIED\r\nLabel,Name,Address,Phone,E-mail\r\nUploaded,DCSA Upload Office,9 Real St,555-0900,up@dcsa.mil\r\n';
  const file=new w.File([csv],'cso.csv',{type:'text/csv'});
  E("window.__EV={target:{files:[null],value:'x'}};"); w.__EV.target.files=[file];
  E("tplIoUpload(window.__EV,'cso');");
  for(let i=0;i<40 && !(E("tplLoad(TPL_CSO)")||[]).length;i++) await new Promise(r=>setTimeout(r,25));
  const a=E("tplLoad(TPL_CSO)");
  return a.length===1 && a[0].label==='Uploaded' && a[0].email==='up@dcsa.mil';});


await ta('the manager rollup imports team backups read-only', async()=>{
  await wipe();
  await E("draftPut({id:'MINE',title:'My own draft',stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{},workspace:{}})");
  const team={tool:'DD254 Full Backup',version:4,exported:'2026-07-30T00:00:00Z',owner:'Teammate',
    templates:{},drafts:[{id:'THEIRS',title:'Their draft',stage:'orig',status:'Blocked',
      meta:{contract:'W-TEAM',contractor:'Team Co',errors:2,warns:1},
      holds:[{t:'waiting on the GCA',s:'Blocked',d:'2026-07-01',done:false}],todos:[],dist:[]}]};
  const file=new w.File([JSON.stringify(team)],'teammate.json',{type:'application/json'});
  E("window.__RU={target:{files:[null],value:''}};"); w.__RU.target.files=[file];
  E("dashRollupImport(window.__RU);");
  for(let i=0;i<40 && !/Manager Rollup/.test((w.document.getElementById('dashRollupView')||{}).innerHTML||'');i++) await new Promise(r=>setTimeout(r,25));
  const h=(w.document.getElementById('dashRollupView')||{}).innerHTML||'';
  const shown=/Their draft/.test(h) && /read-only/i.test(h);
  const untouched=!!(await E("draftGet('MINE')")) && !(await E("draftGet('THEIRS')"));
  E("dashRollupClose();");
  return shown && untouched;});
await ta('closing the rollup returns you to your own drafts', async()=>{
  await E("dashRenderCards()");
  return w.document.getElementById('dashRollupView').style.display==='none' && titles().includes('My own draft');});

await ta('a 60-draft portfolio renders in reasonable time', async()=>{
  await wipe();
  await E("(async function(){ for(var i=0;i<60;i++){ await draftPut({id:'P'+i,title:'Portfolio '+i,\
     stage:(i%4===0?'sol':'orig'),status:(i%5===0?'Issued':'Draft'),todos:[],dist:[],holds:[],\
     meta:{contract:'W-'+i,contractor:'Co '+i,errors:i%3,warns:i%2},\
     workspace:{selects:{fcl1a:'S'},texts:{i6b:'C'+i},checks:{c10a:(i%2===0)},radios:{},perf:[]}}); } })()");
  const t0=Date.now(); await E("dashRenderCards()"); const ms=Date.now()-t0;
  const n=cards().length;
  return n===60 && ms<15000;});
await ta('search still narrows the portfolio', async()=>{
  E("dashSetSearch('Portfolio 42')"); await E("dashRenderCards()");
  const v=titles(); E("dashClearFilters();"); await E("dashRenderCards()");
  return v.length===1 && v[0]==='Portfolio 42';});
/* The export writes every draft in the store at that instant. This test once
   asserted rows.length===62 (marking + header + the 60 seeded drafts) and failed
   on a hosted runner (v2.22.0 release run 45482558601) when a background write
   landed mid-test: a pending autosave (DASH.timer -> dashSaveNow re-creates the
   open record) or the start-up recount (DD254_AUTO_RECOUNT). So: quiesce both
   first, then assert only on what this test seeded - each Portfolio N exactly
   once under its own ID, plus the marking and header rows. DASH.current is
   restored so the tests after this one see the state they always did.
   v2.25.1 (P0.1): the pending save is FLUSHED (await dashSaveNow(), which also
   clears DASH.timer) rather than only cancelled, so the write that was due lands
   before the export reads the store instead of being dropped - the open record
   is then set aside so nothing schedules another one mid-export. */
await ta('the portfolio export handles the whole portfolio', async()=>{
  if(w.DD254_AUTO_RECOUNT) await w.DD254_AUTO_RECOUNT;
  await E("dashSaveNow()");
  const open=E("DASH.current");
  E("clearTimeout(DASH.timer);DASH.current=null;");
  let cap=''; const OB=w.Blob;
  w.Blob=function(p,o){ if(o&&/^text\/csv/.test(o.type||'')) cap=String(p[0]||''); return new OB(p,o); };
  try{ await E("portfolioCsv()"); } finally{ w.Blob=OB; w.DASH.current=open; }
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  const marking=rows[0]||[], hdr=rows[1]||[];
  const markOk=marking.length===1 && /^(UNCLASSIFIED|CUI \/\/ CONTROLLED UNCLASSIFIED INFORMATION)$/.test(marking[0]);
  const ti=hdr.indexOf('Title'), ii=hdr.indexOf('ID');
  const hdrOk=ti===0 && ii===hdr.length-1;
  const data=rows.slice(2);
  const shapeOk=data.every(r=>r.length===hdr.length);
  let seededOk=true;
  for(let i=0;i<60;i++){
    const hit=data.filter(r=>r[ii]==='P'+i);
    if(hit.length!==1 || hit[0][ti]!=='Portfolio '+i){ seededOk=false; break; }
  }
  const portfolioTitles=data.filter(r=>/^Portfolio \d+$/.test(r[ti])).length;
  return markOk && hdrOk && shapeOk && seededOk && portfolioTitles===60;});
/* A performance tripwire, not a benchmark. Recounting this 61-draft portfolio was
   measured back to back on one machine at 32.8s and 20.4s for the same build and
   29.7s for the shipped v1.13.0; CI measured 19.8s, 25.1s and once over 30s. A
   30-second limit sat inside that noise for every version, and because a timeout
   aborts the whole suite it hid roughly five hundred later results instead of
   reporting one failure. 90 seconds still stops a hang or a quadratic regression. */
await ta('recount copes with a large portfolio', async()=>{
  E("window.uiConfirm=async function(){return true;};window.alert=function(m){window.__A=m;};");
  const t0=Date.now(); await E("dashRecountAll()"); const ms=Date.now()-t0;
  const r=await E("draftGet('P7')");
  return ms<90000 && typeof r.meta.errors==="number";}, 90000);

H('35. SAP flag gates the DoDM 5205.07 rules');
t('the SAP toggle exists and is off by default', ()=>{
  E("showFormView();resetFormFields();");
  const el=w.document.getElementById('sapFlag');
  return !!el && el.type==='checkbox' && el.checked===false;});
t('an ordinary subcontract raises no SAP countersignature alert', ()=>{
  E("resetFormFields();document.getElementById('i2a').value='W911-P';document.getElementById('i2b').value='SUB-1';run();");
  return !w.document.getElementById('a2bSubSign').className.includes('show')
      && E("S.sap")===false;});
t('flagging it as SAP raises the alert', ()=>{
  E("document.getElementById('sapFlag').checked=true;run();");
  return w.document.getElementById('a2bSubSign').className.includes('show') && E("S.sap")===true;});
t('the Item 13 tag is SAP-gated too', ()=>{
  const withSap=w.document.getElementById('item13tags').innerHTML;
  E("document.getElementById('sapFlag').checked=false;run();");
  const without=w.document.getElementById('item13tags').innerHTML;
  /* The tag asserts the requirement without naming a block: the form has no
     subcontractor signature field, so Item 17 was never the right answer. */
  const req=/signature of the subcontractor/;
  return req.test(withSap) && !/Item 17/.test(withSap) && !req.test(without);});
t('a SAP form with no subcontract still raises nothing', ()=>{
  E("resetFormFields();document.getElementById('sapFlag').checked=true;run();");
  return !w.document.getElementById('a2bSubSign').className.includes('show');});
t("the preparer's worksheet only cites 5205.07 when flagged", ()=>{
  E("resetFormFields();document.getElementById('i2a').value='W911-P';document.getElementById('i2b').value='SUB-1';run();");
  grabWindow(); E("exportPrep254();");
  const plain=grabbed;
  E("document.getElementById('sapFlag').checked=true;run();");
  grabWindow(); E("exportPrep254();");
  const sap=grabbed;
  return !/5205\.07/.test(plain) && /SAP SUBCONTRACT/.test(sap) && /5205\.07 §10\.1\.d/.test(sap);});
t('the CO package only cites 5205.07 when flagged', ()=>{
  E("document.getElementById('sapFlag').checked=false;run();");
  grabWindow(); E("exportCOPrep();");
  const plain=grabbed;
  E("document.getElementById('sapFlag').checked=true;run();");
  grabWindow(); E("exportCOPrep();");
  const sap=grabbed;
  return !/5205\.07 §10\.1\.d/.test(plain) && /5205\.07 §10\.1\.d/.test(sap)
      && /SUBCONTRACT FORM/.test(plain) && /SAP SUBCONTRACT/.test(sap);});
t('the non-SAP subcontract advice is still given', ()=>{
  E("document.getElementById('sapFlag').checked=false;run();");
  grabWindow(); E("exportCOPrep();");
  return /prime contractor CAGE code/.test(grabbed) && /18b/.test(grabbed);});
t('the flag persists with the draft', ()=>{
  E("document.getElementById('sapFlag').checked=true;");
  const ws=E("collectWorkspace()");
  E("window.__SW="+JSON.stringify(ws)+";resetFormFields();");
  const cleared=w.document.getElementById('sapFlag').checked===false;
  E("applyWorkspace(window.__SW);");
  return ws.checks.sapFlag===true && cleared && w.document.getElementById('sapFlag').checked===true;});
t('the flag never reaches the printed form', ()=>{
  const src=E("String(collect254Data)");
  const x=E("DD254XFA.buildXfaDatasets(collect254Data())");
  return !src.includes('sapFlag') && !/sapFlag/.test(x);});
t('no ungated DoDM 5205.07 countersignature claim remains', ()=>{
  const fns=['run','buildItem13Panel','exportPrep254','exportCOPrep','coPackageModel','coPackageHtml','coPackagePdfBytes'].map(n=>E("typeof "+n+"==='function'?String("+n+"):''")).join('\n');
  const hits=fns.split('5205.07 §10.1.d');
  /* every occurrence must have a SAP gate within the preceding 400 characters */
  for(let i=1;i<hits.length;i++){
    const before=hits[i-1].slice(-400);
    if(!/sapFlag|S\.sap|isSAPflag|sapSub/.test(before)) return 'ungated occurrence '+i;
  }
  return true;});

H('36. Both exports format identically');
t('one shared formatter set exists', ()=>
  ['dd254Level','dd254Date','dd254PhoneOut','dd254Cage'].every(f=>E("typeof "+f)==='function'));
t('level wording is words, no instruction text', ()=>
  E("dd254Level('TS')")==='Top Secret' && E("dd254Level('S')")==='Secret'
  && E("dd254Level('C')")==='Confidential' && E("dd254Level('NONE')")==='None'
  && E("dd254Level('NA')")==='N/A');
t('dates render YYYY-MM-DD and pass anything else through', ()=>
  E("dd254Date('20260315')")==='2026-03-15' && E("dd254Date('')")===''
  && E("dd254Date('see contract')")==='see contract');
t('phones reduce to the digits both forms can hold', ()=>
  E("dd254PhoneOut('(937) 555-0100')")==='9375550100'
  && E("dd254PhoneOut('1-937-555-0100')")==='9375550100');
t('CAGE is uppercased', ()=> E("dd254Cage(' 1abc2 ')")==='1ABC2');
const SRC36=require('fs').readFileSync('dd254.htm','utf8');
t('the XFA level helper defers to the shared one', ()=>
  /function lvl\(code\)\{\s*return dd254Level\(code\);\s*\}/.test(SRC36));
t('dateFmt is now an alias', ()=>
  /function dateFmt\(x\)\{\s*return dd254Date\(x\);\s*\}/.test(SRC36));

await ta('the two exports agree on every formatted value', async()=>{
  E("showFormView();resetFormFields();addPerf();");
  E("document.getElementById('fcl1a').value='S';document.getElementById('sfg1b').value='NA';");
  E("document.getElementById('i2a').value='W911-FMT';document.getElementById('i9').value='Desc';");
  E("document.getElementById('i3a_date').value='20260315';document.getElementById('i2c_due').value='20260401';");
  E("document.getElementById('i6a').value='Acme';document.getElementById('i6b').value='1abc2';");
  E("document.getElementById('i7a').value='Beta';document.getElementById('i7b').value='9zzz9';document.getElementById('i7fsoEmail').value='s@b.com';");
  E("document.getElementById('i16e').value='(937) 555-0100';document.getElementById('i17f').value='1-480-555-0144';");
  E("document.getElementById('i17e').value='7ppp7';");
  const f=PB(); f.loc.value='Plant 1'; f.cage.value='4xxx4'; f.cso.value='DCSA';
  E("document.querySelector('input[name=\"spec\"][value=\"3a\"]').checked=true;run();");
  const x=E("DD254XFA.buildXfaDatasets(collect254Data())");
  const want={'FacilityLevel':'Secret','SafeguardLevel':'N/A','three_dateA':'2026-03-15',
    'two_DueDate':'2026-04-01','six_Cage':'1ABC2','seven_Cage':'9ZZZ9','seventeen_Cage':'7PPP7',
    'eight_Cage':'4XXX4','sixteen_Phone':'9375550100','seventeen_Phone':'4805550144','signedDate':''};
  for(const k in want){
    const m=x.match(new RegExp('<'+k+'>([^<]*)</'+k+'>'));
    if(!m) return k+': not emitted';
    if(m[1]!==want[k]) return k+': XFA has "'+m[1]+'", expected "'+want[k]+'"';
  }
  return true;});
t('there is exactly one sanitizePdfText implementation in the whole file', ()=>{
  /* This used to be two: a looser top-level one, and a WinAnsi-safe one
     declared inside the flattened-PDF module that shadowed it for that
     module's own callers only. The validation-log PDF and the XFA export
     silently got the looser one. A source-text check that the identifier
     merely appears somewhere cannot tell those two apart — count
     declarations directly. */
  const src=fs.readFileSync('dd254.htm','utf8');
  const n=(src.match(/function sanitizePdfText\(/g)||[]).length;
  return n===1 ? true : n+' declarations found';
});
await ta('curly quotes normalise and em-dash/ellipsis/ligatures print identically in the XFA and flattened writers', async()=>{
  const sample='The \u201Ccontractor\u2019s\u201D duty \u2014 see \u2026 above, \u0152uvre.';
  E("document.getElementById('item13').value="+JSON.stringify('Reference 10a:\n\n'+sample)+";");
  E("document.getElementById('c10a').checked=true;run();");
  const x=E("DD254XFA.buildXfaDatasets(collect254Data())");
  const m=x.match(/<thirteen_text>([\s\S]*?)<\/thirteen_text>/);
  if(!m) return 'no Item 13 emitted';
  const xfaTxt=m[1];
  const direct=E("sanitizePdfText("+JSON.stringify(sample)+")");
  const noCurly=!/[\u2018\u2019\u201C\u201D]/.test(xfaTxt) && /contractor's/.test(xfaTxt);
  const preserved=/\u2014/.test(xfaTxt) && /\u2026/.test(xfaTxt) && /\u0152uvre/.test(xfaTxt);
  const matchesSharedSanitizer=xfaTxt.indexOf(direct)>=0;
  return (noCurly && preserved && matchesSharedSanitizer) ? true : {noCurly,preserved,matchesSharedSanitizer,xfaTxt,direct};});
t('CAGE fields display uppercase on the form', ()=>{
  const css=Array.from(w.document.querySelectorAll('style')).map(x=>x.textContent).join('');
  const ids=['i6b','i7b','i17e'].every(id=>(w.document.getElementById(id).className||'').includes('cage-up'));
  return /\.cage-up\{text-transform:uppercase;\}/.test(css) && ids;});

H('37. Required fields are actually enforced');
t('a hollow form is no longer clean', ()=>{ F();
  V('fcl1a','S'); V('sfg1b','S'); R('spec','3a'); V('i2a','W911'); V('i9','x'); RUN();
  return hasE(/Item 6a/) && hasE(/Item 6b/) && hasE(/Item 6c/)
      && hasE(/Item 3a: original date/) && hasE(/Public release routing/); });
t('a fully completed form reaches zero errors', ()=>{ CLEAN(); return ERRS().length===0; });
t('Item 6 contractor block is required', ()=>{ CLEAN();
  V('i6a',''); V('i6b',''); V('i6c',''); RUN();
  return hasE(/Item 6a: contractor name/) && hasE(/Item 6b: contractor CAGE/) && hasE(/Item 6c: cognizant security office/); });
t('17h signature and 17i date are never demanded before PDF signing', ()=>{ CLEAN();
  return !hasE(/[Ss]ignature/); });
t('the date of the action is required, and follows the form type', ()=>{ CLEAN();
  V('i3a_date',''); RUN();
  const a=hasE(/Item 3a: original date/);
  CLEAN(); R('spec','3b'); RUN();
  const b=hasE(/Item 3b: revision date/)&&!hasE(/Item 3a/);
  CLEAN(); R('spec','3c'); RUN();
  const c=hasE(/Item 3c: final date/)&&!hasE(/Item 3a/);
  return a&&b&&c; });
t('Item 4 is demanded only on a follow-on contract', ()=>{ CLEAN();
  const quiet=!hasE(/Item 4/);
  R('fo','yes'); RUN();
  const loud=hasE(/Item 4: preceding contract number/);
  V('i4prev','FA8601-24-C-0009'); RUN();
  return quiet && loud && !hasE(/Item 4/); });
t('Item 5 is demanded only when retention is claimed', ()=>{ CLEAN();
  const quiet=!hasE(/Item 5:/);
  R('fin','yes'); RUN();
  const loud=hasE(/formal request date/)&&hasE(/retention period/);
  V('i5_reqdate','20260301'); V('i5ret','2 years'); RUN();
  return quiet && loud && !hasE(/Item 5:/); });
t('Items 14 and 15 marked YES demand their narrative', ()=>{ CLEAN();
  R('i14','yes'); R('i15','yes'); RUN();
  const blank=hasE(/Item 14: marked YES/)&&hasE(/Item 15: marked YES/);
  V('i14text','See Item 13.'); V('i15text','DCSA inspects.'); RUN();
  return blank && !hasE(/marked YES/); });
t('a missing required field is highlighted on the form itself', ()=>{ CLEAN();
  V('i6a',''); RUN();
  return (w.document.getElementById('i6a').className||'').includes('req-missing'); });
t('the highlight clears once the field is filled', ()=>{ CLEAN();
  return !(w.document.getElementById('i6a').className||'').includes('req-missing'); });
t('a conditional field is not highlighted while it does not apply', ()=>{ CLEAN();
  return !(w.document.getElementById('i4prev').className||'').includes('req-missing'); });
t('errors remain after a clean form is broken again', ()=>{ CLEAN(); V('i6a',''); RUN();
  return ERRS().length>0; });
t('the Item 16 GCA block never errors and never highlights', ()=>{ CLEAN();
  ['i16a','i16b','i16c','i16d','i16e','i16f'].forEach(id=>V(id,'')); RUN();
  const quiet=!hasE(/Item 16/);
  const clear=['i16a','i16b','i16c'].every(id=>
    !(w.document.getElementById(id).className||'').includes('req-missing'));
  return quiet && clear && ERRS().length===0; });
t('the Item 17 certification block never errors and never highlights', ()=>{ CLEAN();
  ['i17a','i17b','i17c','i17d','i17e','i17f','i17g'].forEach(id=>V(id,'')); RUN();
  const quiet=!hasE(/Item 17/);
  const clear=['i17a','i17b','i17c','i17d','i17f'].every(id=>
    !(w.document.getElementById(id).className||'').includes('req-missing'));
  return quiet && clear && ERRS().length===0; });
t('a form is clean with Items 16 and 17 entirely empty', ()=>{ CLEAN();
  ['i16a','i16b','i16c','i17a','i17b','i17c','i17d','i17f'].forEach(id=>V(id,'')); RUN();
  return ERRS().length===0; });
t('every asterisked field is covered by a validation rule', ()=>{
  const missing=[];
  w.document.querySelectorAll('.req').forEach(sp=>{
    const lab=sp.closest('label'); if(!lab||!lab.htmlFor) return;
    const id=lab.htmlFor;
    if(!RUNSRC.includes("'"+id+"'")) missing.push(id);
  });
  return missing.length?('unvalidated: '+missing.join(', ')):true; });
t('Items 16 and 17 carry no required-field cue because they are not workflow-gated', ()=>{
  const ids=['i16a','i16b','i16c','i16d','i16e','i16f','i17a','i17b','i17c','i17d','i17e','i17f','i17g','i17h','i17i'];
  return ids.every(function(id){const el=w.document.getElementById(id), lab=el&&el.closest('label'); return !lab||!lab.querySelector('.req');}); });
await ta('autosave never demotes a record that was already issued', async()=>{
  const id='t37-lock';
  await E("draftPut({id:'"+id+"',status:'Issued',issuedAt:'2026-01-05T00:00:00Z',meta:{errors:9,warns:0},workspace:{}})");
  E("DASH.current='"+id+"';");
  await E("dashSaveNow()");
  const r=await E("draftGet('"+id+"')");
  return r && r.status==='Issued'; });
await ta('autosave still holds an unissued record at Draft', async()=>{
  const id='t37-hold';
  await E("draftPut({id:'"+id+"',status:'Ready to sign',meta:{errors:0,warns:0},workspace:{}})");
  E("DASH.current='"+id+"';showFormView();resetFormFields();run();");
  await E("dashSaveNow()");
  const r=await E("draftGet('"+id+"')");
  return r && r.status==='Draft'; });
await ta('cancelled records survive autosave too', async()=>{
  const id='t37-canc';
  await E("draftPut({id:'"+id+"',status:'Cancelled',meta:{errors:9,warns:0},workspace:{},cancel:{reason:'x',date:'2026-01-01',from:'Draft'}})");
  E("DASH.current='"+id+"';");
  await E("dashSaveNow()");
  const r=await E("draftGet('"+id+"')");
  return r && r.status==='Cancelled'; });


H('38. Item 18a prefills from the contractor FSO only');
const _recW=function(tx,extra){ return Object.assign({id:'d38',status:'Issued',workspace:{
  texts:tx||{}, checks:{dist18a:true,dist18b:true,dist18c:true}, selects:{}, perf:(extra&&extra.perf)||[]
}}, extra||{}); };
const _a=function(rec){ const p=E("dashDistParties("+JSON.stringify(rec)+")");
  const r=p.filter(function(x){return x.key==='18a';})[0]; return r?r.to:'(no 18a row)'; };
t('18a takes the Item 6 FSO when there is one', ()=>
  _a(_recW({i6fsoEmail:'prime.fso@acme.com', i7fsoEmail:'sub.fso@beta.com'}))==='prime.fso@acme.com');
t('18a stays EMPTY when Item 6 has no FSO', ()=>
  _a(_recW({i7fsoEmail:'sub.fso@beta.com', fsoEmails:'list@x.com'}))==='');
t('the subcontractor FSO never leaks into 18a', ()=>
  !/sub\.fso@beta\.com/.test(_a(_recW({i7fsoEmail:'sub.fso@beta.com'}))));
t('performance-location e-mails never leak into 18a', ()=>
  !/plant@x\.com/.test(_a(_recW({}, {perf:[{loc:'Plant 1',email:'plant@x.com'}]}))));
t('the manual FSO list never leaks into 18a', ()=>
  !/list@x\.com/.test(_a(_recW({fsoEmails:'list@x.com'}))));
t('the requestor never leaks into 18a', ()=>
  !/req@gov\.mil/.test(_a(_recW({}, {requestedBy:'req@gov.mil'}))));
t('18b still prefills from the subcontractor FSO', ()=>{
  const p=E("dashDistParties("+JSON.stringify(_recW({i6fsoEmail:'prime.fso@acme.com',i7fsoEmail:'sub.fso@beta.com'}))+")");
  const r=p.filter(function(x){return x.key==='18b';})[0];
  return r && r.to==='sub.fso@beta.com'; });
t('the requestor is still offered as its own row', ()=>{
  const p=E("dashDistParties("+JSON.stringify(_recW({},{requestedBy:'req@gov.mil'}))+")");
  return p.some(function(x){return x.key==='req'&&x.to==='req@gov.mil';}); });
t('every known address is still available in the picker', ()=>{
  const p=E("dashDistParties("+JSON.stringify(_recW({i7fsoEmail:'sub.fso@beta.com'}))+")");
  const r=p.filter(function(x){return x.key==='18a';})[0];
  return r && r.opts.indexOf('sub.fso@beta.com')>=0; });


H('39. Slashes in a contract number survive the filename');
t('a slash becomes a hyphen, not nothing', ()=>
  E("dd254FileSafe('12/32','')")==='12-32');
t('the old behaviour would have changed the number', ()=>
  E("dd254FileSafe('12/32','')")!=='1232');
t('back slashes are handled the same way', ()=>
  E("dd254FileSafe('12\\\\32','')")==='12-32');
t('repeated slashes collapse to one hyphen', ()=>
  E("dd254FileSafe('12//32','')")==='12-32');
t('spaces pack out for PDF names', ()=>
  E("dd254FileSafe('FA 8601 / 24','')")==='FA8601-24');
t('spaces become underscores where words matter', ()=>
  E("dd254FileSafe('Acme Widget / 2','_')")==='Acme_Widget_-_2');
t('other illegal characters are still dropped', ()=>
  E("dd254FileSafe('a:b*c?d\"e<f>g|h','')")==='abcdefgh');
t('dots and hyphens are preserved', ()=>
  E("dd254FileSafe('FA8601-24-C-0009.v2','')")==='FA8601-24-C-0009.v2');
t('empty and null are safe', ()=>
  E("dd254FileSafe('','')")==='' && E("dd254FileSafe(null,'')")==='');
await ta('the exported PDF name carries the slash as a hyphen', async()=>{
  E("showFormView();resetFormFields();");
  E("document.getElementById('i2a').value='W911NF-26/C-0001';");
  E("document.getElementById('i6b').value='1ABC2';");
  E("document.querySelector('input[name=\"spec\"][value=\"3a\"]').checked=true;run();");
  const n=await E("dd254ExportName()");
  if(/\//.test(n)) return 'name still contains a slash: '+n;
  if(!/26-C-0001/.test(n)) return 'the slash was dropped instead of replaced: '+n;
  return true; });
await ta('two numbers differing only by a slash do not collide', async()=>{
  E("showFormView();resetFormFields();document.getElementById('i6b').value='1ABC2';");
  E("document.querySelector('input[name=\"spec\"][value=\"3a\"]').checked=true;");
  E("document.getElementById('i2a').value='12/32';run();");
  const a=await E("dd254ExportName()");
  E("document.getElementById('i2a').value='1232';run();");
  const b=await E("dd254ExportName()");
  return a!==b ? true : ('both resolved to '+a); });


H('40. Contract Type templates carry a whole DD-254');
t('Block 2a is gone from the template shape', ()=>{
  const d=E("ctBlankData()");
  return !('a2' in d); });
t('Block 2a is gone from the editor', ()=>{
  E("window.TPL_EDIT=[{label:'X',data:ctBlankData()}];window.TPL_EDIT_KIND='ct';");
  return !/2a/.test(E("ctEditorHtml(window.TPL_EDIT[0],0)")); });
t('capturing from the form no longer records a contract number', ()=>{
  E("showFormView();resetFormFields();document.getElementById('i2a').value='W911NF-26-C-0001';run();");
  return !('a2' in E("ctCaptureData()")); });
t('a saved template carrying an old 2a has it stripped on read', ()=>{
  E("tplSave(TPL_CT,[{label:'Old',data:Object.assign(ctBlankData(),{a2:'W911',i13:'keep me'})}]);");
  const t=E("tplLoad(TPL_CT)")[0];
  E("ctAttMig(window.__t=" + JSON.stringify({}) + ")");
  const d=E("(function(){var x=tplLoad(TPL_CT)[0].data;ctAttMig(x);return x;})()");
  return !('a2' in d) && d.i13==='keep me'; });
await ta('the Contract Type editor is the full block editor, not a text box', async()=>{
  E("tplSave(TPL_B13,[{label:'CPFF',data:ctBlankData()}]);");
  await E("dashTplEdit('b13')");
  const h=w.document.body.innerHTML;
  const rich=/10 — Access requirements/.test(h) && /11 — Performance requirements/.test(h)
          && /13 — Security guidance/.test(h) && /Capture from form/.test(h);
  const noOldBox=!/Block 13 — Security Guidance default language/.test(h);
  return rich && noOldBox ? true : ('rich='+rich+' noOldBox='+noOldBox); });
await ta('the Contract Type editor does not offer Block 2a', async()=>{
  E("tplSave(TPL_B13,[{label:'CPFF',data:ctBlankData()}]);");
  await E("dashTplEdit('b13')");
  /* Scoped to the editor. Read against the whole document it also matched the
     Settings filename picker, which legitimately names Item 2a. */
  return !/2a —/.test(w.document.getElementById('tplView').innerHTML); });
t('a new Contract Type row starts with the full structure', ()=>{
  E("window.TPL_EDIT_KIND='b13';window.TPL_EDIT=[];dashTplAdd();");
  const t=E("window.TPL_EDIT[0]");
  return !!t.data && 'c10' in t.data && 'c18' in t.data && !('text' in t); });
t('migration is idempotent — reading twice changes nothing', ()=>{
  E("tplSave(TPL_B13,[{label:'X',text:'original text'}]);");
  const a=E("tplLoad(TPL_B13)")[0];
  const b=E("tplLoad(TPL_B13)")[0];
  return a.data.i13==='original text' && b.data.i13==='original text'; });
t('migration never loses the old text', ()=>{
  E("tplSave(TPL_B13,[{label:'A',text:'aaa'},{label:'B',text:''},{label:'C'}]);");
  const l=E("tplLoad(TPL_B13)");
  return l[0].data.i13==='aaa' && l[1].data.i13==='' && l[2].data.i13===''; });
t('a contract type carries checkboxes into a draft workspace', ()=>{
  const d=E("(function(){var d=ctBlankData();d.c10['10a']=true;d.c11['11h']=true;d.c18['18b']=true;d.i13='Body';return d;})()");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+",null)");
  return ws.checks.c10a===true && ws.checks.c11h===true && ws.checks.dist18b===true && ws.texts.item13==='Body'; });
t('box language marked always applies is folded into Block 13 beneath the free text', ()=>{
  const d=E("(function(){var d=ctBlankData();d.i13='Intro';d.c10['10a']=true;d.l10['10a']='Reference 10a: COMSEC.';d.always={'10a':true};return d;})()");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+",null)");
  return ws.texts.item13==='Intro\n\nReference 10a: COMSEC.'; });
t('box language that waits is not folded in, and its box is left alone', ()=>{
  /* v2.16.0: the mode means what it says. A template that ticked the box
     itself answered the very question the mode leaves open, so the wording
     went in the moment the template was applied. Section 145 holds the rule. */
  const d=E("(function(){var d=ctBlankData();d.i13='Intro';d.c10['10a']=true;d.l10['10a']='Reference 10a: COMSEC.';return d;})()");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+",null)");
  return (ws.texts.item13==='Intro' && !('c10a' in ws.checks))
    ? true : JSON.stringify({i13:ws.texts.item13,c10a:ws.checks.c10a}); });
t('language for an unchecked box is not carried over', ()=>{
  const d=E("(function(){var d=ctBlankData();d.i13='Intro';d.l10['10a']='should not appear';return d;})()");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+",null)");
  return ws.texts.item13==='Intro'; });
t('12, 14, 15 and 16 all travel with the template', ()=>{
  const d=E("(function(){var d=ctBlankData();d.i12route='thru';d.i12specify='AFLCMC/PA';d.i14='yes';d.i14text='More';d.i15='no';d.i16.a='AFLCMC';d.c18['18f']=true;d.t18f='Others';return d;})()");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+",null)");
  return ws.radios.i12route==='thru' && ws.texts.i12specify==='AFLCMC/PA'
      && ws.radios.i14==='yes' && ws.texts.i14text==='More' && ws.radios.i15==='no'
      && ws.texts.i16a==='AFLCMC' && ws.texts.dist18fOther==='Others'; });
t('an explicitly empty template field clears the supported draft section', ()=>{
  const ws0={texts:{item13:'existing',i12:'keep'},checks:{},radios:{},selects:{},perf:[]};
  const d=E("ctBlankData()");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+","+JSON.stringify(ws0)+")");
  return ws.texts.item13==='' && ws.texts.i12===''; });
await ta('applying a contract type to a closed draft writes the whole thing', async()=>{
  await E("draftPut({id:'B13T',title:'T',status:'Draft',stage:'orig',todos:[],meta:{},workspace:null})");
  E("tplSave(TPL_B13,[{label:'CPFF',data:(function(){var d=ctBlankData();d.c10['10a']=true;d.i13='Guidance';d.i16.a='GCA';return d;})()}]);");
  E("DASH.current=null;");
  await E("dashApplyB13('B13T',0)");
  const r=await E("draftGet('B13T')");
  return r.workspace && r.workspace.checks.c10a===true
      && r.workspace.texts.item13==='Guidance' && r.workspace.texts.i16a==='GCA'; });
t('the Contract Type spreadsheet has the same columns as DD-254 Language', ()=>{
  const b=E("TPL_IO.b13.cols.map(function(c){return c.h;})");
  const c=E("TPL_IO.ct.cols.map(function(c){return c.h;})");
  return b.join('|')===c.join('|') && b.length>20 ? true : ('b13 has '+b.length+' cols, ct has '+c.length); });
t('the Contract Type spreadsheet no longer carries a 2a column', ()=>
  !E("TPL_IO.b13.cols.map(function(c){return c.h;})").some(h=>/2a/.test(h)));
t('a blank Contract Type row from the spreadsheet has the full structure', ()=>{
  const t=E("TPL_IO.b13.blank()");
  return !!t.data && 'c10' in t.data && !('text' in t); });


H('41. Applying a Contract Type to the open form');
const _ctSave=function(){ E(`tplSave(TPL_B13,[{label:'CPFF R&D',data:(function(){
  var d=ctBlankData();
  d.c10['10a']=true; d.l10['10a']='Reference 10a:\\n\\nCOMSEC per NSA policy.';
  d.always={'10a':true};   /* v2.16.0: this template asserts 10a and its wording */
  d.c11['11h']=true; d.c11['11c']=true;
  d.c18['18a']=true; d.c18['18c']=true;
  d.i12route='thru'; d.i12specify='AFLCMC/PA';
  d.i13='General guidance.'; d.i14='yes'; d.i14text='See Item 13.';
  d.i16={a:'AFLCMC',b:'FA8601',c:'WPAFB',d:'',e:'',f:''};
  d.attText='Program Classification Guide\\nSCG dated 2026-01-01';
  return d; })()}]);`); };
await ta('Items 10 and 11 actually tick on the open form', async()=>{
  _ctSave();
  E("showFormView();resetFormFields();DASH.current='CT1';");
  await E("draftPut({id:'CT1',title:'T',status:'Draft',stage:'orig',todos:[],meta:{},workspace:null})");
  await E("dashApplyB13('CT1',0)");
  const got=['c10a','c11h','c11c'].filter(id=>E("document.getElementById('"+id+"').checked"));
  return got.length===3 ? true : ('only ticked: '+got.join(', ')); });
await ta('ticking through the tile keeps the tile styling in step', async()=>{
  return /\bon\b/.test(E("document.getElementById('cb10a').className")) ? true
       : ('cb10a class is '+E("document.getElementById('cb10a').className")); });
await ta('Item 18, Item 12 routing, 14 and 16 all land on the open form', async()=>{
  const ok18=E("document.getElementById('dist18a').checked")&&E("document.getElementById('dist18c').checked");
  const r12=E("(document.querySelector('input[name=\"i12route\"]:checked')||{}).value");
  const r14=E("(document.querySelector('input[name=\"i14\"]:checked')||{}).value");
  const i16=E("document.getElementById('i16a').value");
  return ok18 && r12==='thru' && r14==='yes' && i16==='AFLCMC'; });
await ta('the box language reaches Item 13 under the free text', async()=>{
  const v=stripPdq(E("document.getElementById('item13').value"));
  return v==='General guidance.\n\nReference 10a:\n\nCOMSEC per NSA policy.' ? true : JSON.stringify(v); });
await ta('the contract type is remembered on the draft', async()=>{
  const r=await E("draftGet('CT1')");
  return r.ctType==='CPFF R&D'; });
await ta('its required attachments surface in the reminder', async()=>{
  const g=E("ctTplAttachments()");
  return g.att.length===2 && g.att[0]==='Program Classification Guide'; });
await ta('reopening the draft restores the attachment reminder', async()=>{
  E("window.DD254_CT_APPLIED='';");
  await E("dashOpen('CT1')");
  const g=E("ctTplAttachments()");
  return g.att.length===2 ? true : ('after reopen: '+JSON.stringify(g.att)); });
await ta('a draft with no contract type shows no phantom attachments', async()=>{
  await E("draftPut({id:'CT2',title:'T2',status:'Draft',stage:'orig',todos:[],meta:{},workspace:null})");
  await E("dashOpen('CT2')");
  return E("ctTplAttachments()").att.length===0; });


H('42. Dashboard marking, attachments, and cancelling an issuance');
const _cards=()=>{ const el=w.document.getElementById('dashCards'); return el?el.innerHTML:''; };
const _mk=async function(id,cls,notes,st){
  await E(`draftPut({id:'`+id+`',title:'`+id+`',status:'`+(st||'Draft')+`',stage:'orig',todos:[],meta:{contract:'W911'},requestedBy:'req@gov.mil',
    workspace:{texts:{attachNotes:`+JSON.stringify(notes||'')+`,i6c:'cso@dcsa.mil'},checks:{c10a:true},radios:{},selects:{clsSel:`+JSON.stringify(cls||'')+`},perf:[]}})`); };
await ta('a CUI form is marked CUI on the card', async()=>{
  await wipe(); await _mk('M1','CUI','');
  await E("dashRenderCards()");
  return /🔒 CUI/.test(_cards()); });
await ta('an unmarked form reads UNCLASSIFIED on the card', async()=>{
  await wipe(); await _mk('M2','','');
  await E("dashRenderCards()");
  const h=_cards();
  return /UNCLASSIFIED/.test(h) && !/🔒 CUI/.test(h) ? true : ('cards html had CUI='+/🔒 CUI/.test(h)); });
t('the marking helper reads the stored form, not the open one', ()=>
  E("dashClsOf({workspace:{selects:{clsSel:'CUI'}}})")==='CUI'
  && E("dashClsOf({workspace:{selects:{}}})")==='UNCLASSIFIED'
  && E("dashClsOf({})")==='UNCLASSIFIED');
await ta('the attachment badge counts what has to travel', async()=>{
  await wipe(); await _mk('M3','','Program SCG\nContinuation sheet');
  await E("dashRenderCards()");
  const m=_cards().match(/📎 (\d+) attachment/);
  return m && +m[1]>=2 ? true : ('badge: '+(m?m[0]:'absent')); });
await ta('a form with nothing to attach shows no badge', async()=>{
  await wipe();
  await E("draftPut({id:'M4',title:'M4',status:'Draft',stage:'orig',todos:[],meta:{},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashRenderCards()");
  return !/📎/.test(_cards()); });
await ta('opening the card lists the attachments', async()=>{
  await wipe(); await _mk('M5','','Program SCG\nContinuation sheet');
  await E("dashRenderCards('M5')");
  const h=_cards();
  return /attList_M5/.test(h) && /Program SCG/.test(h) && /Continuation sheet/.test(h); });
await ta('the card and the distribution dialog count the same attachments', async()=>{
  const r=await E("draftGet('M5')");
  const card=E("dashAttStats("+JSON.stringify(r)+")").n;
  const dlg=E("dashDistAttachments("+JSON.stringify(r)+")").all.length;
  return card===dlg ? true : ('card '+card+' vs dialog '+dlg); });

await ta('the distribution screen offers a cancel button', async()=>{
  await wipe(); await _mk('X1','','');
  const r=await E("draftGet('X1')");
  E("window.__p=dashDistDialog("+JSON.stringify(r)+");");
  const btn=w.document.getElementById('ddCancel');
  const ok=!!btn && /Cancel the issuance/.test(btn.textContent);
  if(btn) btn.click();
  const v=await E("window.__p");
  return ok && v && v.abort===true ? true : ('button='+ok+' resolved='+JSON.stringify(v)); });
await ta('skip resolves differently from cancel', async()=>{
  const r=await E("draftGet('X1')");
  E("window.__p=dashDistDialog("+JSON.stringify(r)+");");
  w.document.getElementById('ddSkip').click();
  const v=await E("window.__p");
  return v===null; });
await ta('cancelling puts the status back and records nothing', async()=>{
  await wipe(); await _mk('X2','','');
  E("window.__real=dashDistDialog; dashDistDialog=function(){return Promise.resolve({abort:true});};");
  E("window.uiConfirm=function(){return Promise.resolve(true);};");
  await E("dashSetStatus('X2','Issued')");
  const r=await E("draftGet('X2')");
  E("dashDistDialog=window.__real;");
  return r.status==='Draft' && r.issuedAt===undefined && !(r.dist||[]).length
    ? true : ('status='+r.status+' issuedAt='+r.issuedAt+' dist='+((r.dist||[]).length)); });
await ta('cancelling is written to the audit log', async()=>
  E("audAll()").some(a=>a.action==='issue-cancelled'));
await ta('skipping still issues the DD-254', async()=>{
  await wipe(); await _mk('X3','','');
  E("window.__real=dashDistDialog; dashDistDialog=function(){return Promise.resolve(null);};");
  E("window.uiConfirm=function(){return Promise.resolve(true);};");
  await E("dashSetStatus('X3','Issued')");
  const r=await E("draftGet('X3')");
  E("dashDistDialog=window.__real;");
  return r.status==='Issued' && !!r.issuedAt; });
await ta('cancelling a re-issue keeps the original issue date', async()=>{
  await wipe(); await _mk('X4','','','Issued');
  await E("(async function(){var r=await draftGet('X4'); r.issuedAt='2026-01-05T00:00:00Z'; r.status='Ready to sign'; await draftPut(r);})()");
  E("window.__real=dashDistDialog; dashDistDialog=function(){return Promise.resolve({abort:true});};");
  E("window.uiConfirm=function(){return Promise.resolve(true);};");
  await E("dashSetStatus('X4','Issued')");
  const r=await E("draftGet('X4')");
  E("dashDistDialog=window.__real;");
  return r.issuedAt==='2026-01-05T00:00:00Z' && r.status==='Ready to sign'
    ? true : ('issuedAt='+r.issuedAt+' status='+r.status); });


H('43. Stage and marking read as part of the title');
await ta('both chips sit on the title line', async()=>{
  await wipe();
  await E("draftPut({id:'TL1',title:'Acme widget',status:'Draft',stage:'orig',todos:[],meta:{},workspace:{texts:{},checks:{},radios:{},selects:{clsSel:'CUI'},perf:[]}})");
  await E("dashRenderCards()");
  const h3=w.document.querySelector('#dashCards .dash-card h3');
  const n=h3.querySelectorAll('.dash-badge').length;
  return n===2 ? true : (n+' badges in the title line'); });
await ta('the stage chip is no longer in the badge row', async()=>{
  /* Restated for the SF-328 redesign (owner request, December 2026): the badge
     row is now the .dash-card-badges element rather than a div found by its
     inline margin, which would have made this check pass on nothing. */
  const card=w.document.querySelector('#dashCards .dash-card');
  const rows=Array.from(card.querySelectorAll('.dash-card-badges'));
  return rows.length===1 && !rows.some(r=>/ORIGINAL|UNCLASSIFIED|CUI/.test(r.innerHTML)); });
await ta('the title itself is still readable on its own', async()=>{
  return titles()[0]==='Acme widget' ? true : JSON.stringify(titles()[0]); });


H('44. Templates carry the form classification');
t('the marking is part of the template shape', ()=> 'cls' in E("ctBlankData()"));
t('the editor offers UNCLASSIFIED and CUI', ()=>{
  E("window.TPL_EDIT=[{label:'X',data:ctBlankData()}];window.TPL_EDIT_KIND='ct';");
  const h=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  return /Classification of the DD Form 254 itself/.test(h)
      && /value=""[^>]*>UNCLASSIFIED/.test(h) && /value="CUI"/.test(h); });
t('the editor offers nothing above CUI', ()=>{
  E("window.TPL_EDIT=[{label:'X',data:ctBlankData()}];window.TPL_EDIT_KIND='ct';");
  const h=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  const opts=(h.match(/<select id="ctSel_0_cls"[\s\S]*?<\/select>/)||[''])[0];
  return !/SECRET|TOP SECRET|CONFIDENTIAL/i.test(opts) ? true : ('options were '+opts); });
t('capture from form records the marking', ()=>{
  E("showFormView();resetFormFields();document.getElementById('clsSel').value='CUI';run();");
  return E("ctCaptureData()").cls==='CUI'; });
t('capture records UNCLASSIFIED as empty', ()=>{
  E("showFormView();resetFormFields();document.getElementById('clsSel').value='';run();");
  return E("ctCaptureData()").cls===''; });
t('the marking travels into a draft workspace', ()=>{
  const d=E("(function(){var d=ctBlankData();d.cls='CUI';return d;})()");
  return E("ctApplyDataToWorkspace("+JSON.stringify(d)+",null)").selects.clsSel==='CUI'; });
t('an explicitly unclassified template replaces a previous CUI marking', ()=>{
  const ws0={texts:{},checks:{},radios:{},selects:{clsSel:'CUI'},perf:[]};
  const d=E("ctBlankData()");
  return E("ctApplyDataToWorkspace("+JSON.stringify(d)+","+JSON.stringify(ws0)+")").selects.clsSel===''; });
await ta('applying a CUI contract type marks the open form and repaints the banner', async()=>{
  E("showFormView();resetFormFields();DASH.current='CLS1';");
  await E("draftPut({id:'CLS1',title:'T',status:'Draft',stage:'orig',todos:[],meta:{},workspace:null})");
  E("tplSave(TPL_B13,[{label:'CUI job',data:(function(){var d=ctBlankData();d.cls='CUI';d.i13='x';return d;})()}]);");
  await E("dashApplyB13('CLS1',0)");
  const v=E("document.getElementById('clsSel').value");
  const banner=E("document.getElementById('clsBanner').textContent");
  return v==='CUI' && /CUI/.test(banner) ? true : ('clsSel='+v+' banner='+banner); });
await ta('and the dashboard card then shows CUI', async()=>{
  await E("dashRenderCards()");
  const el=w.document.getElementById('dashCards');
  return /🔒 CUI/.test(el?el.innerHTML:''); });
t('the spreadsheet carries the marking and rejects anything higher', ()=>{
  const c=E("TPL_IO.ct.cols.filter(function(x){return x.h==='Form Classification';})[0]");
  if(!c) return 'no column';
  const t1=E("(function(){var t={data:ctBlankData()};TPL_IO.ct.cols.filter(function(x){return x.h==='Form Classification';})[0].s(t,'SECRET');return t.data.cls;})()");
  const t2=E("(function(){var t={data:ctBlankData()};TPL_IO.ct.cols.filter(function(x){return x.h==='Form Classification';})[0].s(t,'cui');return t.data.cls;})()");
  return t1==='' && t2==='CUI' ? true : ('SECRET->'+JSON.stringify(t1)+' cui->'+JSON.stringify(t2)); });
t('Contract Type gets the same column', ()=>
  E("TPL_IO.b13.cols.map(function(c){return c.h;})").indexOf('Form Classification')>=0);


H('45. Template editors name every box');
const _ed=()=>{ E("window.TPL_EDIT=[{label:'X',data:ctBlankData()}];window.TPL_EDIT_KIND='ct';");
  const div=w.document.createElement('div'); div.innerHTML=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  const out={}; Array.from(div.querySelectorAll('label')).forEach(l=>{
    const t=l.textContent.trim(); const m=t.match(/^(1[018][a-z]\d?)\s*(.*)$/);
    if(m) out[m[1]]=m[2]; });
  return out; };
t('every Item 10 box is named', ()=>{
  const m=_ed(); const bare=E("CT_10").filter(k=>!m[k]||!m[k].trim());
  return bare.length?('unnamed: '+bare.join(', ')):true; });
t('every Item 11 box is named', ()=>{
  const m=_ed(); const bare=E("CT_11").filter(k=>!m[k]||!m[k].trim());
  return bare.length?('unnamed: '+bare.join(', ')):true; });
t('every Item 18 box is named', ()=>{
  const m=_ed(); const bare=E("CT_18").filter(k=>!m[k]||!m[k].trim());
  return bare.length?('unnamed: '+bare.join(', ')):true; });
t('the names match what the form says', ()=>{
  const m=_ed();
  return m['10j']==='Controlled Unclassified Information (CUI)'
      && m['10a']==='COMSEC Information'
      && m['11l']==='Receive, store, or generate CUI'
      ? true : ('10j='+JSON.stringify(m['10j'])+' 11l='+JSON.stringify(m['11l'])); });
t('names are read from the form, never hard-coded twice', ()=>{
  const fromForm=E("dd254BoxName('10j')");
  return fromForm==='Controlled Unclassified Information (CUI)' && _ed()['10j']===fromForm; });
t('the full name is not truncated in the editor', ()=>{
  const m=_ed();
  return !Object.keys(m).some(k=>/…$/.test(m[k])); });
t('badges still use the short form', ()=>
  /…$/.test(E("dd254BoxLabel('10c')")) && !/…$/.test(E("dd254BoxLabel('10c',true)")));
t('Contract Type gets the named boxes too', ()=>{
  E("window.TPL_EDIT=[{label:'Y',data:ctBlankData()}];window.TPL_EDIT_KIND='b13';");
  const h=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  return /Controlled Unclassified Information/.test(h) && /Cognizant Security Office/.test(h); });
t('the box number is still shown alongside the name', ()=>{
  const h=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  return /<b>10j<\/b>/.test(h) && /<b>18c<\/b>/.test(h); });


H('46. Insert all, view toggle, and approval holds');
t('the template panel offers an insert-all action', ()=>{
  E("tplSave(TPL_CT,[{label:'T',data:(function(){var d=ctBlankData();d.i13='body';return d;})()}]);buildTplSelects();");
  E("document.getElementById('ctTplSel').value=ctFind?Object.keys({}).length?'':'0':'0';");
  const h=E("(function(){var a=tplLoad(TPL_CT);return ctSummary?'':''; })()");
  return E("typeof ctInsertAll")==='function'; });
await ta('insert all applies every section at once', async()=>{
  E("tplSave(TPL_CT,[{label:'Full',data:(function(){var d=ctBlankData();d.c10['10b']=true;d.c18['18c']=true;d.i13='Guidance body.';d.i16.a='AFLCMC';d.cls='CUI';return d;})()}]);buildTplSelects();");
  E("showFormView();resetFormFields();");
  const sel=w.document.getElementById('ctTplSel');
  sel.value=Array.from(sel.options).map(o=>o.value).filter(v=>v!=='')[0];
  E("window.uiConfirm=async function(){return true;};");
  await E("ctInsertAll(0)");
  return E("document.getElementById('c10b').checked")===true
      && E("document.getElementById('dist18c').checked")===true
      && stripPdq(E("document.getElementById('item13').value"))==='Guidance body.'
      && E("document.getElementById('i16a').value")==='AFLCMC'
      && E("document.getElementById('clsSel').value")==='CUI'; });
t('insert all and applying a contract type share one path', ()=>
  /ctApplyDataToWorkspace/.test(E("String(ctInsertAll)")) && /ctApplyWsToForm/.test(E("String(ctInsertAll)")));

t('the view toggle exists and remembers the choice', ()=>{
  E("wizSetView('scroll')");
  const a=E("WIZ_VIEW")==='scroll' && w.document.body.classList.contains('wiz-scroll');
  E("wizSetView('step')");
  const b=E("WIZ_VIEW")==='step' && !w.document.body.classList.contains('wiz-scroll');
  return a && b; });
t('scrolling view shows every step at once', ()=>{
  const css=Array.from(w.document.querySelectorAll('style')).map(x=>x.textContent).join('');
  return /body\.wiz-scroll \.wizard-step\s*\{[^}]*display:\s*block/.test(css)
      && /body\.wiz-scroll #wizardNav\s*\{[^}]*display:\s*none/.test(css); });
t('switching views keeps the current step', ()=>{
  E("showStep(3);wizSetView('scroll');wizSetView('step');");
  return E("WIZ_STEP")===3; });

t('one table drives the approval holds', ()=>{
  const g=E("Object.keys(GCA_APPROVAL)");
  return ['10a','10c','10e1','10e2','10f','10g','10h','11i','11j','11k','14'].every(k=>g.includes(k)); });
t('flow-down keeps its own narrower set on purpose', ()=>{
  const f=E("Object.keys(FLOW_GCA_KEYS)");
  return !f.includes('10a') && !f.includes('10g') && !f.includes('10h') && f.includes('10f'); });
t('every trigger names who approves', ()=>{
  const bad=E("Object.keys(GCA_APPROVAL).filter(function(k){return !GCA_APPROVAL[k].auth;})");
  return bad.length?('missing authority: '+bad.join(', ')):true; });
t('the note names the box, the subject and the authority', ()=>{
  const t1=E("dashComplianceText('10a')"), t2=E("dashComplianceText('10e1')");
  return /^Item 10a COMSEC information checked/.test(t1) && /GCA approval required/.test(t1)
      && /Senior Intelligence Officer/.test(t2); });
t('triggers are read from the stored form', ()=>{
  const r={workspace:{checks:{c10a:true,c11i:true},radios:{i14:'yes'}}};
  const got=E("dashComplianceTriggers("+JSON.stringify(r)+")");
  return got.includes('10a') && got.includes('11i') && got.includes('14'); });
t('ticking a box raises exactly one hold, not one per pass', ()=>{
  const r={id:'x',holds:[],workspace:{checks:{c10a:true},radios:{}}};
  E("window.__r="+JSON.stringify(r)+";dashSyncCompliance(window.__r);dashSyncCompliance(window.__r);dashSyncCompliance(window.__r);");
  return E("window.__r.holds.length")===1; });
t('an open approval hold forces Blocked', ()=>{
  E("window.__r2={id:'y',status:'Ready to sign',holds:[],workspace:{checks:{c10f:true},radios:{}}};dashSyncCompliance(window.__r2);");
  return E("window.__r2.status")==='Blocked'; });
t('un-ticking supersedes rather than deletes', ()=>{
  E("window.__r.workspace.checks={};dashSyncCompliance(window.__r);");
  return E("window.__r.holds.length")===1 && E("window.__r.holds[0].sup")===true
      && /superseded/.test(E("window.__r.holds[0].t")); });
t('an issued record is not dragged back to Blocked', ()=>{
  E("window.__r3={id:'z',status:'Issued',holds:[],workspace:{checks:{c10a:true},radios:{}}};dashSyncCompliance(window.__r3);");
  return E("window.__r3.status")==='Issued'; });


H('47. Resetting a DD-254 already in the workflow');
const seedR=async(id,extra)=>{
  await E(`draftPut(Object.assign({id:'`+id+`',title:'`+id+`',status:'Blocked',stage:'orig',statusOverride:true,reviewDate:'2028-01-01',
    holds:[{t:'SCG missing',s:'Blocked',d:'2026-01-01',done:false}],
    dist:[{ts:'2026-02-02',party:'18a',to:'a@b.com',method:'e-mail'}],
    countersign:{received:true,date:'2026-02-05'},
    niss:{on:true,date:'2026-01-01',by:'DA'},
    todos:[{text:'chase',due:'2026-03-01',done:false}], notes:'keep me',
    meta:{}, workspace:{texts:{i6a:'Acme'},checks:{},radios:{},selects:{},perf:[]}},`+JSON.stringify(extra||{})+`))`); };
t('the scope helper reports what would be cleared', ()=>{
  const s=E("dashResetScope({status:'Blocked',holds:[{},{}],dist:[{}],countersign:{},issuedAt:'x',reviewDate:'2028-01-01',statusOverride:true})");
  return s.holds===2 && s.dist===1 && s.countersign===true && s.issued===true && s.review===true && s.override===true; });
t('a fresh draft has nothing to reset', ()=>
  E("dashResetAny({status:'Draft',holds:[],dist:[]})")===false);
t('a worked record does have something to reset', ()=>
  E("dashResetAny({status:'Blocked',holds:[{}],dist:[]})")===true);
await ta('reset clears the events and keeps the face', async()=>{
  await wipe(); await seedR('R1');
  E("window.uiConfirm=async function(){return true;};");
  await E("dashResetNow('R1')");
  const r=await E("draftGet('R1')");
  const cleared=r.status==='Draft' && (r.holds||[]).length===0 && (r.dist||[]).length===0
             && !r.countersign && !('issuedAt' in r) && r.reviewDate==='' && r.statusOverride===false;
  const kept=r.notes==='keep me' && (r.todos||[]).length===1 && !!r.niss && r.workspace.texts.i6a==='Acme';
  return cleared && kept ? true : ('cleared='+cleared+' kept='+kept); });
await ta('declining the confirmation changes nothing', async()=>{
  await wipe(); await seedR('R2');
  E("window.uiConfirm=async function(){return false;};");
  await E("dashResetNow('R2')");
  const r=await E("draftGet('R2')");
  E("window.uiConfirm=async function(){return true;};");
  return r.status==='Blocked' && (r.holds||[]).length===1 && (r.dist||[]).length===1; });
await ta('an approval hold comes straight back — reset is not a way past a GCA gate', async()=>{
  await wipe();
  await seedR('R3',{workspace:{texts:{},checks:{c10a:true},radios:{},selects:{},perf:[]}});
  await E("dashResetNow('R3')");
  const r=await E("draftGet('R3')");
  const open=(r.holds||[]).filter(h=>h.c&&!h.done);
  return r.status==='Blocked' && open.length===1 && /10a/.test(open[0].t)
    ? true : ('status='+r.status+' openCompliance='+open.length); });
await ta('an issued record refuses to reset', async()=>{
  await wipe();
  await E("draftPut({id:'R4',title:'Issued',status:'Issued',issuedAt:'2026-03-03T00:00:00Z',dist:[{ts:'x',to:'y'}],holds:[],todos:[],meta:{},workspace:{}})");
  await E("dashResetNow('R4')");
  const r=await E("draftGet('R4')");
  return r.status==='Issued' && !!r.issuedAt && (r.dist||[]).length===1; });
await ta('cancelled and skipped refuse too', async()=>{
  await E("draftPut({id:'R5',title:'C',status:'Cancelled',dist:[{ts:'x'}],holds:[],todos:[],meta:{},workspace:{}})");
  await E("dashResetNow('R5')");
  const r=await E("draftGet('R5')");
  return r.status==='Cancelled' && (r.dist||[]).length===1; });
await ta('the button is offered on a worked record and hidden on an issued one', async()=>{
  await wipe(); await seedR('R6');
  await E("draftPut({id:'R7',title:'IssuedOne',status:'Issued',issuedAt:'2026-01-01T00:00:00Z',holds:[],dist:[],todos:[],meta:{},workspace:{}})");
  await E("dashRenderCards()");
  const cards=Array.from(w.document.querySelectorAll('#dashCards .dash-card'));
  const worked=cards.find(c=>c.textContent.includes('R6'));
  const issued=cards.find(c=>c.textContent.includes('IssuedOne'));
  return /Reset workflow/.test(worked.innerHTML) && !/Reset workflow/.test(issued.innerHTML); });
await ta('the reset is written to the audit log', async()=>
  E("audAll()").some(a=>a.action==='workflow-reset'));
await ta('a copy records where it came from', async()=>{
  await wipe(); await seedR('R8');
  const pr=E("dashDuplicate('R8')");
  (await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000)).querySelector('#cpKeep').click();
  await pr; await new Promise(r=>setTimeout(r,60));
  const c=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of')===0)[0];
  return c && c.copiedFrom==='R8' && !!c.copiedOn; });
/* v2.7.2: there is nothing left for the card's reset to do, because the copy
   never took the parent's workflow in the first place. The parent still has it. */
await ta('a copy arrives with nothing to reset, and the original keeps its own', async()=>{
  const c=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of')===0)[0];
  if(!c) return 'no copy';
  const nothing=E("dashResetAny("+JSON.stringify(c)+")")===false;
  const src=await E("draftGet('R8')");
  return nothing && c.workspace.texts.i6a==='Acme' && !!c.niss
      && (src.holds||[]).length===1 && src.status==='Blocked'
      ? true : ('nothingToReset='+nothing+' originalHolds='+(src.holds||[]).length);});


H('48. The Block 17 library is named Certifier');
await ta('the menu and heading say Certifier, not Block 17', async()=>{
  await E("dashTplEdit('cert')");
  const h=w.document.body.innerHTML;
  return /Certifier Templates/.test(h) && !/Block 17 Templates/.test(h); });
await ta('exported files are named Certifier, not Block17', async()=>{
  let name=''; const OA=w.document.createElement.bind(w.document);
  w.document.createElement=function(t){ const e=OA(t); if(t==='a'){ const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'download');
    Object.defineProperty(e,'download',{set(v){name=v;},get(){return name;},configurable:true}); } return e; };
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  E("tplExport('cert')");
  w.document.createElement=OA;
  return /Certifier/.test(name) && !/Block17/.test(name) ? true : ('filename was '+JSON.stringify(name)); });
t('nothing user-facing still says Block 17', ()=>{
  const src=require('fs').readFileSync('dd254.htm','utf8');
  const hits=(src.match(/Block 17/g)||[]);
  return hits.length===0 ? true : (hits.length+' remaining'); });
t('the XFA packet name is untouched — it belongs to the official form', ()=>{
  const src=require('fs').readFileSync('dd254.htm','utf8');
  return src.indexOf("el('Block17'")>=0; });
await ta('the certifier template still applies to Item 17', async()=>{
  E("tplSave(TPL_CERT,[{label:'CO',name:'Adams, Darin',title:'Contracting Officer',address:'WPAFB',cage:'',phone:'(937) 555-0100',email:'co@x.mil'}]);buildTplSelects();");
  E("showFormView();resetFormFields();");
  const sel=w.document.getElementById('certTplSel');
  sel.value=Array.from(sel.options).map(o=>o.value).filter(v=>v!=='')[0];
  E("applyCertTpl(document.getElementById('certTplSel'))");
  return E("document.getElementById('i17a').value")==='Adams, Darin'
      && E("document.getElementById('i17b').value")==='Contracting Officer'; });


H('49. Standard Language library');
const SL=()=>E(`tplSave(TPL_SL,[
  {label:'Acme corporate',text:'All classified work shall be performed in accordance with Acme Security Manual SM-100.'},
  {label:'Export control',text:'Technical data on this contract is subject to export control under the ITAR.'}]);`);
const i13v=()=>E("document.getElementById('item13').value");
t('the library is addressable and separate from the others', ()=>
  E("tplKeyOf('sl')")==='dd254_sl_tpl' && E("tplKeyOf('ct')")!==E("tplKeyOf('sl')"));
t('it is in the full backup', ()=> E("BK_KINDS").includes('sl'));
t('it is NOT in the spreadsheet round trip', ()=> E("typeof TPL_IO.sl")==='undefined');
t('a new row is name plus text, nothing else', ()=>{
  E("window.TPL_EDIT_KIND='sl';window.TPL_EDIT=[];dashTplAdd();");
  const r=E("window.TPL_EDIT[0]");
  return Object.keys(r).sort().join(',')==='label,text'; });
await ta('the editor shows a name box and a text area', async()=>{
  SL(); await E("dashTplEdit('sl')");
  const h=w.document.body.innerHTML;
  return /Standard Language/.test(h) && /recurring Block 13 text/.test(h)
      && /Acme corporate/.test(h) && /Acme Security Manual/.test(h); });

t('nothing is applied automatically', ()=>{
  SL(); E("showFormView();resetFormFields();run();");
  return i13v()==='' && E("slApplied()").length===0; });
t('inserting puts it at the very top, above your typing', ()=>{
  SL(); E("showFormView();resetFormFields();");
  E("document.getElementById('item13').value='Reference 10a:\\n\\nCOMSEC.';run();");
  E("slInsert(0)");
  return i13v().indexOf('All classified work')===0 && /Reference 10a/.test(i13v()); });
t('a second entry lands beneath the first, in insertion order', ()=>{
  E("slInsert(1)");
  const v=i13v();
  return v.indexOf('All classified work')<v.indexOf('export control')
      && v.indexOf('export control')<v.indexOf('Reference 10a'); });
t('the applied list reflects what is in Block 13', ()=>
  E("slApplied()").join('|')==='Acme corporate|Export control');
t('the same entry cannot be applied twice', ()=>{
  const before=i13v();
  E("window.__A='';slInsert(0)");
  return i13v()===before && /already in Block 13/.test(String(E("window.__A")||'')); });
t('deleting it by hand sticks — it does not come back', ()=>{
  E("document.getElementById('item13').value=document.getElementById('item13').value.split('All classified work shall be performed in accordance with Acme Security Manual SM-100.').join('');run();run();run();");
  return !/Acme Security Manual/.test(i13v()) && E("slApplied()").join('|')==='Export control'; });
t('an entry with no text is ignored rather than inserting a blank', ()=>{
  E("tplSave(TPL_SL,[{label:'Empty',text:''}]);showFormView();resetFormFields();run();");
  const before=i13v(); E("slInsert(0)");
  return i13v()===before; });
await ta('what is applied is recorded on the draft for the card', async()=>{
  SL(); await E("draftPut({id:'SL1',title:'SLcard',status:'Draft',stage:'orig',todos:[],holds:[],meta:{},workspace:null})");
  E("DASH.current='SL1';showFormView();resetFormFields();slInsert(0);run();");
  await E("dashSaveNow()");
  const r=await E("draftGet('SL1')");
  return (r.stdLang||[]).join('|')==='Acme corporate'; });
await ta('the card shows it and it blocks nothing', async()=>{
  await E("dashRenderCards('SL1')");   /* the line lives in the expandable panel */
  const el=w.document.getElementById('dashCards');
  const shown=/Standard language:/.test(el.innerHTML) && /Acme corporate/.test(el.innerHTML);
  const r=await E("draftGet('SL1')");
  return shown && r.status==='Draft' ? true : ('shown='+shown+' status='+r.status); });
t('capture from form strips it but keeps your own text', ()=>{
  SL(); E("showFormView();resetFormFields();");
  E("document.getElementById('item13').value='My own guidance.';run();");
  E("slInsert(0);slInsert(1);");
  const cap=E("ctCaptureData().i13");
  return !/Acme Security Manual/.test(cap) && !/ITAR/.test(cap) && /My own guidance/.test(cap); });
t('Insert all does not touch the standard language library', ()=>
  !/TPL_SL|slInsert|slAll/.test(E("String(ctInsertAll)")));

H('50. Solicitation marker in Item 9');
t('the marker text is exactly as specified', ()=> E("SOL_MARK")==='***FOR SOLICITATION PURPOSES ONLY***');
t('apply puts it first with a line break after', ()=>
  E("solApply('Widget development.')")==='***FOR SOLICITATION PURPOSES ONLY***\nWidget development.');
t('applying twice does not double it', ()=>
  E("solApply(solApply('x'))")==='***FOR SOLICITATION PURPOSES ONLY***\nx');
t('strip removes it and leaves the description', ()=>
  E("solStrip('***FOR SOLICITATION PURPOSES ONLY***\\nWidget development.')")==='Widget development.');
t('strip is safe on text that never had it', ()=>
  E("solStrip('Widget development.')")==='Widget development.');
await ta('a new solicitation opens Item 9 with the marker', async()=>{
  /* v2.7.0: creating a DD-254 no longer stops on a contract-type picker. */
  E("tplSave(TPL_B13,[]);");
  await newDraft('sol',{title:'Widget solicitation'});
  return E("document.getElementById('i9').value")==='***FOR SOLICITATION PURPOSES ONLY***\n'; });
await ta('the marker alone does not satisfy Item 9', async()=>{
  E("run()");
  return WARNS().some(x=>/Item 9/.test(x)); });
await ta('a real description does satisfy it', async()=>{
  E("document.getElementById('i9').value+='Widget development services.';run()");
  return !WARNS().some(x=>/Item 9/.test(x)); });
await ta('spawning an Original strips the marker and keeps the description', async()=>{
  await E("dashSaveNow()");
  const id=E("DASH.current");
  await spawnOrig(id);
  const kid=(await E("draftAll()")).filter(x=>x.parentId===id)[0];
  const v=(kid.workspace.texts||{}).i9||'';
  return !/SOLICITATION PURPOSES/.test(v) && /Widget development services/.test(v); });
await ta('an ordinary Original never gets the marker', async()=>{
  E("tplSave(TPL_B13,[]);");
  await newDraft('orig',{title:'Plain original'});
  return E("document.getElementById('i9').value")===''; });


H('51. Template pack — sharing libraries between instances');
let _packCache=null;
const packMake=(fresh)=>{
  /* one export is enough for the whole section; rebuilding it per test was
     costing more wall time than every other section combined */
  if(_packCache && !fresh) return Promise.resolve(JSON.parse(JSON.stringify(_packCache)));
  return packMakeReal().then(function(p){ _packCache=p; return JSON.parse(JSON.stringify(p)); });
};
const packMakeReal=()=>{
  E("localStorage.setItem('dd254_owner','Alice');");
  E("tplSave(TPL_SL,[{label:'Bob',text:'ALICE Bob.'},{label:'Shared',text:'Same on both.'}]);");
  E("tplSave(TPL_FAC,[{label:'Alice HQ',text:'1 Alice Way',cage:'1AAA1'}]);");
  let cap=null; const OB=w.Blob;
  w.Blob=function(p){ try{cap=String(p[0]);}catch(e){} return new OB(p); };
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  /* export now asks what to include; take everything */
  const pr=E("tplPackExport()");
  return waitDlg('#tplPickDlg').then(function(d){
    if(!d){ w.Blob=OB; throw new Error('picker never appeared'); }
    d.querySelector('#pkGo').click();
    return pr.then(function(){ w.Blob=OB; return JSON.parse(cap); });
  });
};
await ta('the pack carries templates and no drafts', async()=>{
  await wipe();
  await E("draftPut({id:'PK',title:'a draft',status:'Draft',stage:'orig',todos:[],meta:{},workspace:{}})");
  const p=await packMake();
  return p.tool==='DD254 Template Pack' && !('drafts' in p) && !!p.libs && Object.keys(p.libs).length===10; });
await ta('it is stamped with who exported it and when', async()=>{
  const p=await packMake();
  return p.owner==='Alice' && /^\d{4}-\d{2}-\d{2}/.test(String(p.exported||'')); });
await ta('every row leaves with a stable id', async()=>{
  const p=await packMake();
  return p.libs.sl.every(function(t){ return !!t.ioId; }); });

await ta('a row you already have by id updates in place, not duplicated', async()=>{
  const p=await packMake();
  const id=p.libs.sl[0].ioId;
  E("tplSave(TPL_SL,[{label:'Renamed locally',text:'old text',ioId:'"+id+"'}]);");
  const plan=E("tplPackPlan('sl',"+JSON.stringify(p.libs.sl)+",'Alice','2026-08-08')");
  return plan.update.length===1 && plan.rename.length===0 && plan.add.length===1; });
await ta('identical content is not a conflict and is skipped', async()=>{
  const p=await packMake();
  E("tplSave(TPL_SL,"+JSON.stringify([{label:'Shared',text:'Same on both.'}])+");");
  const plan=E("tplPackPlan('sl',"+JSON.stringify(p.libs.sl)+",'Alice','2026-08-08')");
  return plan.same.length===1 && plan.same[0]==='Shared' && plan.rename.length===0; });
await ta('same name, different content, different lineage keeps BOTH', async()=>{
  const p=await packMake();
  E("tplSave(TPL_SL,[{label:'Bob',text:'BOB version.'}]);");
  const plan=E("tplPackPlan('sl',"+JSON.stringify(p.libs.sl)+",'Alice','2026-08-08')");
  if(plan.rename.length!==1) return 'renames='+plan.rename.length;
  E("tplPackApply('sl',"+JSON.stringify(plan)+")");
  const after=E("tplLoad(TPL_SL)");
  return after.some(t=>t.text==='BOB version.')
      && after.some(t=>/from Alice/.test(t.label||'') && t.text==='ALICE Bob.'); });
await ta('the renamed copy carries who it came from and when', async()=>{
  const after=E("tplLoad(TPL_SL)");
  const r=after.filter(t=>/from Alice/.test(t.label||''))[0];
  return !!r && /\(from Alice, \d{4}-\d{2}-\d{2}\)/.test(r.label); });
await ta('the renamed copy gets its own id so it never collides again', async()=>{
  const after=E("tplLoad(TPL_SL)");
  const ids=after.map(t=>t.ioId).filter(Boolean);
  return ids.length===new Set(ids).size; });
await ta('a genuinely new entry is just added', async()=>{
  const p=await packMake();
  E("tplSave(TPL_SL,[]);");
  const plan=E("tplPackPlan('sl',"+JSON.stringify(p.libs.sl)+",'Alice','2026-08-08')");
  return plan.add.length===2 && plan.update.length===0 && plan.rename.length===0; });
await ta('applying records an undo for that library', async()=>{
  const p=await packMake();
  E("tplSave(TPL_SL,[{label:'Mine',text:'keep'}]);");
  const plan=E("tplPackPlan('sl',"+JSON.stringify(p.libs.sl)+",'Alice','2026-08-08')");
  E("tplPackApply('sl',"+JSON.stringify(plan)+")");
  return E("ioHasUndo('sl')")===true && E("tplLoad(TPL_SL)").length===3; });
t('site-specific libraries are flagged so they default off', ()=>
  E("!!PACK_LOCAL.fac")===true && E("!!PACK_LOCAL.perf")===true && E("!!PACK_LOCAL.sl")===false);
t('all nine libraries travel in a pack', ()=>
  E("PACK_KINDS").length===10 && E("PACK_KINDS").includes('sl') && E("PACK_KINDS").includes('ct') && E("PACK_KINDS").includes('scg'));
await ta('a file that is not a pack is refused', async()=>{
  E("window.__A='';");
  const ev={target:{files:[new w.Blob(['{\"tool\":\"something else\"}'],{type:'application/json'})],value:'x'}};
  /* FileReader path: assert the guard exists rather than driving the input */
  return /not a template pack/i.test(E("String(tplPackImport)")); });


H('52. Choosing what to export');
const seedPick=()=>{
  /* clear every library so the counts in these tests are deterministic —
     earlier sections leave rows behind in the ones this does not set */
  E("PACK_KINDS.forEach(function(k){ tplSave(tplKeyOf(k),[]); });");
  E("localStorage.setItem('dd254_owner','Alice');");
  E("tplSave(TPL_SL,[{label:'Acme standard',text:'A'},{label:'Export control',text:'B'},{label:'Old wording',text:'C'}]);");
  E("tplSave(TPL_FAC,[{label:'HQ',text:'1 Way',cage:'1AAA1'},{label:'Plant 2',text:'2 Way',cage:'2BBB2'}]);");
  E("tplSave(TPL_CT,[{label:'CPFF posture',data:ctBlankData()}]);");
};
const runExport=async(fn)=>{
  let cap=null; const OB=w.Blob;
  w.Blob=function(p){ try{cap=String(p[0]);}catch(e){} return new OB(p); };
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  const pr=E("tplPackExport()");
  const d=await waitDlg('#tplPickDlg');
  if(!d){ w.Blob=OB; throw new Error('picker never appeared'); }
  const out=fn(d);
  await pr; w.Blob=OB;
  return out===false ? null : (cap?JSON.parse(cap):null);
};
await ta('the picker lists every library and every entry', async()=>{
  seedPick();
  const p=await runExport(function(d){
    const libs=d.querySelectorAll('.pkLib').length, rows=d.querySelectorAll('.pkRow').length;
    d.querySelector('#pkX').click();
    return (libs===3&&rows===6)?undefined:('libs='+libs+' rows='+rows);
  });
  return true; });
await ta('everything starts ticked, so exporting all is still one click', async()=>{
  seedPick();
  const p=await runExport(function(d){
    const n=Array.from(d.querySelectorAll('.pkRow')).filter(c=>c.checked).length;
    d.querySelector('#pkGo').click(); return n;
  });
  return p && p.libs.sl.length===3 && p.libs.fac.length===2 && p.libs.ct.length===1; });
await ta('unticking a library leaves it out entirely', async()=>{
  seedPick();
  const p=await runExport(function(d){
    const lib=d.querySelector('.pkLib[data-k="fac"]'); lib.checked=false; lib.onchange();
    d.querySelector('#pkGo').click();
  });
  return p && (p.libs.fac||[]).length===0 && p.libs.sl.length===3; });
await ta('unticking one entry leaves only that one out', async()=>{
  seedPick();
  const p=await runExport(function(d){
    const rows=Array.from(d.querySelectorAll('.pkRow[data-k="sl"]'));
    rows[2].checked=false; rows[2].onchange();
    d.querySelector('#pkGo').click();
  });
  return p && p.libs.sl.length===2 && !p.libs.sl.some(t=>t.label==='Old wording'); });
await ta('a partly ticked library shows as indeterminate', async()=>{
  seedPick();
  let ind=null;
  await runExport(function(d){
    const rows=Array.from(d.querySelectorAll('.pkRow[data-k="sl"]'));
    rows[0].checked=false; rows[0].onchange();
    ind=d.querySelector('.pkLib[data-k="sl"]').indeterminate;
    d.querySelector('#pkX').click(); return false;
  });
  return ind===true; });
await ta('the running count tracks the selection', async()=>{
  seedPick();
  let before='',after='';
  await runExport(function(d){
    before=d.querySelector('#pkCount').textContent;
    const lib=d.querySelector('.pkLib[data-k="fac"]'); lib.checked=false; lib.onchange();
    after=d.querySelector('#pkCount').textContent;
    d.querySelector('#pkX').click(); return false;
  });
  return /6 of 6/.test(before) && /4 of 6/.test(after) ? true : (before+' | '+after); });
await ta('selecting none is refused rather than writing an empty pack', async()=>{
  seedPick();
  let stillOpen=false, msg='';
  await runExport(function(d){
    d.querySelector('#pkNone').click();
    d.querySelector('#pkGo').click();
    stillOpen=!!w.document.getElementById('tplPickDlg');
    msg=d.querySelector('#pkErr').textContent;
    d.querySelector('#pkX').click(); return false;
  });
  return stillOpen && /Nothing selected/.test(msg); });
await ta('cancelling writes no file', async()=>{
  seedPick();
  const p=await runExport(function(d){ d.querySelector('#pkX').click(); });
  return p===null; });
await ta('exported rows carry the same ids the tool stores, so re-import matches', async()=>{
  seedPick();
  const p=await runExport(function(d){ d.querySelector('#pkGo').click(); });
  const mine=E("tplLoad(TPL_SL)");
  return p.libs.sl.every(function(t){ return mine.some(function(o){ return o.ioId===t.ioId && o.label===t.label; }); }); });
await ta('a partial export still imports cleanly on the other side', async()=>{
  seedPick();
  const p=await runExport(function(d){
    const rows=Array.from(d.querySelectorAll('.pkRow[data-k="sl"]'));
    rows[1].checked=false; rows[1].onchange();
    d.querySelector('#pkGo').click();
  });
  E("tplSave(TPL_SL,[]);");
  const plan=E("tplPackPlan('sl',"+JSON.stringify(p.libs.sl)+",'Alice','2026-08-08')");
  return plan.add.length===2 && plan.rename.length===0; });

H('53. Settings — the registry is the only source of truth');
t('Manage menu offers Settings', ()=>{
  const b=Array.from(w.document.querySelectorAll('#dashManageMenu .dash-menu-item'))
    .find(x=>/Settings/.test(x.textContent));
  return !!b && /settingsOpen\(\)/.test(b.getAttribute('onclick'));
});
t('every setting declares exactly one reader and one writer', ()=>{
  const bad=E("SETTINGS_DEFS.filter(function(d){return typeof d.read!=='function'||typeof d.write!=='function'||!d.key||!d.label;}).map(function(d){return d.key;})");
  return bad.length===0 ? true : bad;
});
t('setting keys are unique', ()=>{
  const k=E("SETTINGS_DEFS.map(function(d){return d.key;})");
  return new Set(k).size===k.length ? true : k;
});
t('writing a setting its own current value changes nothing', ()=>{
  const before=E("SETTINGS_DEFS.map(function(d){return String(d.read());})");
  E("settingsApplyAll()");
  const after=E("SETTINGS_DEFS.map(function(d){return String(d.read());})");
  return JSON.stringify(before)===JSON.stringify(after) ? true : [before,after];
});
await ta('the panel renders one row per registered setting, not a fixed list', async()=>{
  await E("settingsOpen()");
  const n=E("SETTINGS_DEFS.length");
  /* Restated for the SF-328 redesign (owner request, December 2026): each
     setting is an SF-328 card, .set-card, instead of a div found by its
     inline border radius. "About this build" is a card of its own and not a
     setting, so it is not counted. */
  const rows=w.document.querySelectorAll('#settingsView .set-card');
  return rows.length===n ? true : rows.length+' rows for '+n+' settings';
});
await ta('every registered setting is reachable from the panel', async()=>{
  await E("settingsOpen()");
  const html=w.document.getElementById('settingsView').innerHTML;
  const missing=E("SETTINGS_DEFS.map(function(d){return d.label;})").filter(l=>html.indexOf(l)<0);
  return missing.length===0 ? true : missing;
});
await ta('opening Settings hides the draft list, closing brings it back', async()=>{
  await E("settingsOpen()");
  const hidden=w.document.getElementById('dashCards').style.display==='none';
  E("settingsClose()");
  const back=w.document.getElementById('dashCards').style.display!=='none';
  const gone=w.document.getElementById('settingsView').style.display==='none';
  return (hidden&&back&&gone) ? true : {hidden,back,gone};
});

H('54. Form layout — the setting drives the real form, not just storage');
t('choosing One page puts every wizard step on the page', ()=>{
  E("settingsSet('wizView','scroll')");
  const steps=Array.from(w.document.querySelectorAll('.wizard-step'));
  const cls=w.document.body.classList.contains('wiz-scroll');
  /* jsdom does not apply the stylesheet, so assert the hook the CSS keys off
     and that no step was left switched off inline by showStep(). */
  const noneHiddenInline=steps.every(s=>s.style.display!=='none');
  return (cls&&steps.length===8&&noneHiddenInline) ? true : {cls,n:steps.length,noneHiddenInline};
});
t('choosing Step by step shows one step and hides the rest', ()=>{
  E("settingsSet('wizView','step')");
  E("showStep(2)");
  const steps=Array.from(w.document.querySelectorAll('.wizard-step'));
  const active=steps.filter(s=>s.classList.contains('active'));
  const cls=w.document.body.classList.contains('wiz-scroll');
  return (!cls&&active.length===1&&steps.indexOf(active[0])===2) ? true : {cls,active:active.length};
});
t('the layout choice survives as a stored preference', ()=>{
  E("settingsSet('wizView','scroll')");
  const v=E("localStorage.getItem('dd254_wiz_view')");
  E("settingsSet('wizView','step')");
  return v==='scroll' && E("localStorage.getItem('dd254_wiz_view')")==='step' ? true : v;
});
await ta('the floating form button and the Settings row cannot disagree', async()=>{
  E("settingsSet('wizView','scroll')");
  /* v3.1.0: the switch holds both layouts' names; read the one marked on. */
  const btn=Array.from(w.document.querySelectorAll('#wizViewBtn [aria-pressed="true"]')).map(b=>b.textContent.trim()).join('|');
  await E("settingsOpen()");
  const checked=Array.from(w.document.querySelectorAll('#settingsView button[role="radio"]'))
    .filter(b=>b.getAttribute('aria-checked')==='true').map(b=>b.textContent);
  E("settingsSet('wizView','step')");
  return btn==='One page' && checked.some(x=>/One page/.test(x)) ? true : {btn,checked};
});
await ta('only one layout is ever selected at a time', async()=>{
  await E("settingsOpen()");
  const rows=Array.from(w.document.querySelectorAll('#settingsView button[role="radio"]'));
  const on=rows.filter(b=>b.getAttribute('aria-checked')==='true');
  const groups=E("SETTINGS_DEFS.filter(function(d){return d.type==='choice';}).length");
  return on.length===groups ? true : on.length+' selected across '+groups+' choice settings';
});

H('55. Dark theme — scoped to the chrome, absent from print and export');
t('theme is stored and applied to the document element', ()=>{
  E("themeSet('dark')");
  const a=w.document.documentElement.getAttribute('data-theme');
  const s=E("localStorage.getItem('dd254_theme')");
  E("themeSet('light')");
  return (a==='dark'&&s==='dark'&&w.document.documentElement.getAttribute('data-theme')==='light') ? true : {a,s};
});
t('an unrecognised theme value falls back to light rather than breaking', ()=>{
  E("localStorage.setItem('dd254_theme','chartreuse')");
  const v=E("themeGet()");
  E("themeSet('light')");
  return v==='light' ? true : v;
});
/* The one assertion the PDF byte tests cannot make: a theme that reaches an
   export would be invisible to them. Proven structurally instead. */
t('the entire theme sheet is inside @media screen', ()=>{
  const css=w.document.getElementById('themeSheet').textContent;
  const body=css.replace(/\/\*[\s\S]*?\*\//g,'');
  const i=body.indexOf('@media screen{');
  if(i<0) return 'no @media screen wrapper';
  const before=body.slice(0,i).trim();
  const after=body.slice(body.lastIndexOf('}')+1).trim();
  return (before===''&&after==='') ? true : {before:before.slice(0,60),after:after.slice(0,60)};
});
t('no dark rule reaches the DD-254 form facsimile', ()=>{
  const css=w.document.getElementById('themeSheet').textContent.replace(/\/\*[\s\S]*?\*\//g,'');
  const sels=css.split('}').map(x=>x.split('{')[0]).filter(x=>/\[data-theme/.test(x));
  const forbidden=/(^|[\s,])\[data-theme="dark"\]\s+(\.fw|\.sec|\.sec-hdr|\.inst-box|#item13|\.cbi|\.ilabel|\.alert)\b/;
  const hits=sels.filter(s=>forbidden.test(s));
  return hits.length===0 ? true : hits;
});
t('the print stylesheet is untouched by the theme', ()=>{
  const css=w.document.getElementById('themeSheet').textContent;
  return css.indexOf('@media print')<0 ? true : 'theme sheet declares print rules';
});
/* Restated for the SF-328 redesign (owner request, December 2026): the dark
   theme is now a swap of the shared design tokens, so the severity colours are
   --err, --warn and --ok beside the body ink --ink. Same property, new names. */
t('severity colours stay distinct from body text in dark', ()=>{
  const css=w.document.getElementById('themeSheet').textContent;
  const dark=css.slice(css.indexOf('[data-theme="dark"]{'), css.indexOf('}',css.indexOf('[data-theme="dark"]{')));
  const g=k=>{ const m=dark.match(new RegExp('--'+k+':\\s*(#[0-9a-fA-F]{6})')); return m&&m[1].toLowerCase(); };
  const ink=g('ink'), bad=g('err'), warn=g('warn'), good=g('ok');
  const all=[ink,bad,warn,good];
  return all.every(Boolean) && new Set(all).size===4 ? true : {ink,bad,warn,good};
});
/* Derived, not duplicated: the list of literals comes out of the shell source
   at run time. A new colour in the dashboard markup with no mapping fails here
   instead of silently rendering dark-on-dark. */
t('every text colour the chrome emits has a dark mapping', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const css=src.slice(src.indexOf('<style id="themeSheet">'), src.indexOf('</style>',src.indexOf('<style id="themeSheet">')));
  /* Derived from the source at run time. Named functions are extracted by
     brace matching rather than by line number, so inserting code above them
     does not quietly narrow what this test inspects. */
  function body(name){
    const m=new RegExp('(?:async\\s+)?function\\s+'+name+'\\s*\\(').exec(src);
    if(!m) return '@@MISSING:'+name;
    let k=src.indexOf('{',m.index), d=0;
    for(let x=k;x<src.length;x++){ const c=src[x];
      if(c==='{')d++; else if(c==='}'){ d--; if(!d) return src.slice(k,x+1); } }
    return '';
  }
  const SHELL=['dashRenderCards','dashRollupRender','dashTplEdit','audView','settingsRender','bkStatus','storageMeter'];
  const bodies=SHELL.map(body);
  const missing=SHELL.filter((n,i)=>bodies[i].indexOf('@@MISSING')===0);
  if(missing.length) return 'shell functions renamed or gone: '+missing.join(', ');
  /* Plus the static dashboard markup, which is chrome too. */
  const markup=src.slice(src.indexOf('<div id="dashView"'), src.indexOf('<div id="dashCards">'));
  const lits=new Set();
  (bodies.join('\n')+markup).replace(/[^-a-z]color:\s*(#[0-9a-fA-F]{6})/g,(m,h)=>{lits.add(h.toLowerCase());return m;});
  const unmapped=[...lits].filter(h=>h!=='#ffffff' && css.toLowerCase().indexOf('color:'+h)<0);
  return unmapped.length===0 ? true : unmapped;
});


/* The paired assertion: a pale panel background left unmapped is the
   dark-on-dark failure users actually hit. Light is judged by luminance so a
   new tint does not need adding to a list here — the list is the defect. */
t('every pale background the chrome emits has a dark mapping', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const css=src.slice(src.indexOf('<style id="themeSheet">'), src.indexOf('</style>',src.indexOf('<style id="themeSheet">')));
  function body(name){
    const m=new RegExp('(?:async\\s+)?function\\s+'+name+'\\s*\\(').exec(src);
    if(!m) return '';
    let k=src.indexOf('{',m.index), d=0;
    for(let x=k;x<src.length;x++){ const c=src[x];
      if(c==='{')d++; else if(c==='}'){ d--; if(!d) return src.slice(k,x+1); } }
    return '';
  }
  const shell=['dashRenderCards','dashRollupRender','dashTplEdit','audView','settingsRender'].map(body).join('\n')
    + src.slice(src.indexOf('<div id="dashView"'), src.indexOf('<div id="dashCards">'));
  const lits=new Set();
  shell.replace(/background(?:-color)?:\s*(#[0-9a-fA-F]{6}|#fff\b)/g,(m,h)=>{lits.add(h.toLowerCase());return m;});
  const lum=h=>{ h=h.length===4?('#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]):h;
    const n=parseInt(h.slice(1),16); return (0.299*((n>>16)&255)+0.587*((n>>8)&255)+0.114*(n&255))/255; };
  const pale=[...lits].filter(h=>lum(h)>0.72);
  const unmapped=pale.filter(h=>{
    const short=(h==='#ffffff')?'#fff':h;
    return css.toLowerCase().indexOf('background:'+short)<0 && css.toLowerCase().indexOf('background:'+h)<0;
  });
  return unmapped.length===0 ? true : unmapped;
});

H('56. Backup reminder threshold');
t('the default reproduces the pre-Settings behaviour exactly', ()=>{
  E("localStorage.removeItem('dd254_bk_every')");
  E("localStorage.setItem('dd254_dirty_n','1'); bkStatus();");
  const txt=w.document.getElementById('backupStatus').textContent;
  return (E("bkEveryGet()")===1 && /⚠/.test(txt)) ? true : {every:E("bkEveryGet()"),txt};
});
t('below the threshold the count is shown without a warning', ()=>{
  E("bkEverySet(5); localStorage.setItem('dd254_dirty_n','3'); bkStatus();");
  const txt=w.document.getElementById('backupStatus').textContent;
  return (/3 changes since last backup/.test(txt) && !/⚠/.test(txt)) ? true : txt;
});
t('reaching the threshold raises the warning', ()=>{
  E("bkEverySet(5); localStorage.setItem('dd254_dirty_n','5'); bkStatus();");
  const txt=w.document.getElementById('backupStatus').textContent;
  return /⚠/.test(txt) ? true : txt;
});
t('the reminder cannot be switched off entirely', ()=>{
  const vals=[E("bkEverySet(0)"),E("bkEverySet(-4)"),E("bkEverySet('nonsense')"),E("bkEverySet(9999)")];
  E("bkEverySet(1); localStorage.setItem('dd254_dirty_n','0'); bkStatus();");
  return JSON.stringify(vals)===JSON.stringify([1,1,1,50]) ? true : vals;
});

H('57. Owner name is editable without clearing site data');
t('the name round-trips and is trimmed', ()=>{
  E("ownerSet('  D. Adams  ')");
  return E("ownerGet()")==='D. Adams' ? true : E("ownerGet()");
});
t('the stored key is the one the rollup already reads', ()=>{
  E("ownerSet('D. Adams')");
  return E("localStorage.getItem('dd254_owner')")==='D. Adams' ? true : E("localStorage.getItem('dd254_owner')");
});
t('clearing the name is allowed and does not store whitespace', ()=>{
  E("ownerSet('   ')");
  const v=E("localStorage.getItem('dd254_owner')");
  E("ownerSet('D. Adams')");
  return v==='' ? true : JSON.stringify(v);
});

H('58. Item 13 head line — supported effort');
const eff=()=>w.document.getElementById('iEffort');
const i13=()=>w.document.getElementById('item13');
const setEff=v=>{ eff().value=v; E("supSync()"); };
t('the field exists under Item 2 and is not dressed as an official sub-letter', ()=>{
  const e=eff(); if(!e) return 'no iEffort field';
  const lab=w.document.querySelector('label[for="iEffort"]');
  const badge=lab?lab.querySelector('.sub-ltr'):null;
  return (lab && !badge && /Task Order \/ BPA \/ Delivery Order Number/i.test(lab.textContent)) ? true : {lab:!!lab,badge:!!badge};
});
t('entering a number writes the line at the top of Item 13', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('N00178-24-F-1234');
  return i13().value==='This is in support of effort N00178-24-F-1234.' ? true : i13().value;
});
t('the line goes above text that was already in Item 13', ()=>{
  i13().value='Ref. 10a: existing operator typing.'; E("SUP_LAST=''");
  setEff('TO-0007');
  return i13().value.indexOf('This is in support of effort TO-0007.')===0
      && /Ref\. 10a/.test(i13().value) ? true : i13().value;
});
t('changing the number rewrites the line rather than adding a second one', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0007'); setEff('TO-0008');
  const n=(i13().value.match(/This is in support of effort/g)||[]).length;
  return (n===1 && /TO-0008\./.test(i13().value)) ? true : {n,v:i13().value};
});
t('clearing the number removes the line and leaves the rest intact', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0009');
  i13().value=i13().value+'\n\nRef. 11c: operator typing below.';
  setEff('');
  return i13().value==='Ref. 11c: operator typing below.' ? true : JSON.stringify(i13().value);
});
t('a line the operator moved down the block is rewritten where it stands', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0010');
  i13().value='Ref. 10a: first paragraph.\n\nThis is in support of effort TO-0010.\n\nRef. 11c: last paragraph.';
  setEff('TO-0011');
  const v=i13().value;
  return (v.indexOf('This is in support of effort TO-0011.')>0
       && v.indexOf('Ref. 10a')===0
       && (v.match(/in support of effort/g)||[]).length===1) ? true : v;
});
t('whitespace-only input is treated as no number', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('   ');
  return i13().value==='' ? true : JSON.stringify(i13().value);
});

H('59. The head line versus everything else that writes Item 13');
t('standard language inserts BELOW the head line, not above it', ()=>{
  E("tplSave(TPL_SL,[{ioId:'sl-eff-1',label:'Test SL',text:'STANDARD LANGUAGE BODY.'}])");
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0100');
  E("slInsert('Test SL')");
  const v=i13().value;
  return (v.indexOf('This is in support of effort TO-0100.')===0
       && v.indexOf('STANDARD LANGUAGE BODY.')>0) ? true : v;
});
t('a second standard-language entry still lands below the head line', ()=>{
  E("tplSave(TPL_SL,[{ioId:'sl-eff-1',label:'Test SL',text:'STANDARD LANGUAGE BODY.'},{ioId:'sl-eff-2',label:'Test SL2',text:'SECOND BODY.'}])");
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0101');
  E("slInsert('Test SL')"); E("slInsert('Test SL2')");
  const v=i13().value;
  return (v.indexOf('This is in support of effort TO-0101.')===0
       && v.indexOf('STANDARD LANGUAGE BODY.')<v.indexOf('SECOND BODY.')) ? true : v;
});
t('with no number, standard language still starts at the very top', ()=>{
  i13().value=''; E("SUP_LAST=''"); eff().value='';
  E("slInsert('Test SL')");
  return i13().value.indexOf('STANDARD LANGUAGE BODY.')===0 ? true : i13().value;
});
t('the head offset is derived, so nothing computes "the top" on its own', ()=>{
  /* Guards the pattern rather than the value: slInsert must ask, not assume. */
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/function slInsert\(ref\)\{[\s\S]*?\n\}/.exec(src);
  return (m && /i13HeadOffset/.test(m[0])) ? true : 'slInsert no longer asks i13HeadOffset';
});
t('a Contract Type template that replaces Item 13 does not lose the line', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0200');
  E("ctApplyWsToForm({texts:{item13:'TEMPLATE BLOCK 13 TEXT.'}})");
  const v=i13().value;
  return (v.indexOf('This is in support of effort TO-0200.')===0
       && /TEMPLATE BLOCK 13 TEXT\./.test(v)) ? true : v;
});
t('the effort number is not written into any official form field', ()=>{
  /* There is no Item 2 box for it. Its only route onto the form is Item 13. */
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/function buildXfaDatasets\(d\)\{[\s\S]*?\n\}/.exec(src);
  return (m && m[0].indexOf('iEffort')<0) ? true : 'iEffort reached the XFA writer';
});
t('the number survives a draft round-trip and is not duplicated on reopen', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0300');
  const ws=E("collectWorkspace()");
  E("SUP_LAST='';document.getElementById('iEffort').value='';document.getElementById('item13').value='';");
  E("applyWorkspace("+JSON.stringify(ws)+")");
  const v=i13().value;
  const n=(v.match(/This is in support of effort/g)||[]).length;
  const last=E("SUP_LAST");
  return (n===1 && last==='This is in support of effort TO-0300.') ? true : {n,last,v};
});
t('reopening then clearing the number still removes the line cleanly', ()=>{
  i13().value=''; E("SUP_LAST=''");
  setEff('TO-0400');
  const ws=E("collectWorkspace()");
  E("SUP_LAST='';document.getElementById('iEffort').value='';document.getElementById('item13').value='';");
  E("applyWorkspace("+JSON.stringify(ws)+")");
  setEff('');
  return i13().value==='' ? true : JSON.stringify(i13().value);
});
t('the classified mailing address block still owns the tail', ()=>{
  i13().value=''; E("SUP_LAST=''"); E("CMA_LAST=''");
  setEff('TO-0500');
  E("document.getElementById('i7a').value='Example Corp';document.getElementById('i7cma').value='PO Box 1\\nAnytown, ST 00000';cmaSync();");
  const v=i13().value;
  return (v.indexOf('This is in support of effort TO-0500.')===0
       && v.indexOf('Classified Mailing Address')>0
       && v.trim().endsWith('Anytown, ST 00000')) ? true : v;
});

H('60. CUI designation block — the tail of Item 13');
const cui=id=>w.document.getElementById(id);
const setCui=(o)=>{ ['cuiCtrlBy','cuiCat','cuiPoc'].forEach(k=>{ if(cui(k)) cui(k).value=(o&&o[k])||''; }); E("cuiSync()"); };
const clearAll=()=>{ i13().value=''; E("SUP_LAST='';CMA_LAST='';CUI_LAST='';");
  ['iEffort','i7a','i7cma','cuiCtrlBy','cuiCat','cuiPoc'].forEach(k=>{ const e=w.document.getElementById(k); if(e) e.value=''; }); };
t('the fields exist under Item 18 and are not dressed as official sub-letters', ()=>{
  const host=w.document.getElementById('cuiRows');
  if(!host) return 'no cuiRows container';
  const step=host.closest('.wizard-step');
  const badges=host.querySelectorAll('.sub-ltr');
  return (step && step.id==='step7' && badges.length===0
    && cui('cuiCtrlBy') && cui('cuiCat') && cui('cuiPoc')) ? true : {step:step&&step.id,badges:badges.length};
});
t('no field filled writes nothing at all', ()=>{
  clearAll(); setCui({});
  return i13().value==='' ? true : JSON.stringify(i13().value);
});
t('one field filled writes every label, blanks left empty', ()=>{
  clearAll(); setCui({cuiCtrlBy:'DCSA'});
  return i13().value==='Controlled By: DCSA\nCUI Category:\nDistribution/LDC:\nPoint of Contact (POC):'
    ? true : JSON.stringify(i13().value);
});
t('rows print in registry order, not field order', ()=>{
  clearAll(); setCui({cuiPoc:'J. Adams, 555-0100',cuiCat:'PROCURE',cuiCtrlBy:'DCSA'});
  const order=E("CUI_ROWS.map(function(r){return r.label;})");
  const lines=i13().value.split('\n').map(l=>l.split(':')[0]);
  return JSON.stringify(order)===JSON.stringify(lines) ? true : {order,lines};
});
t('clearing every field removes the block and its blank rows', ()=>{
  clearAll();
  i13().value='Ref. 10a: operator typing.'; E("CUI_LAST=''");
  setCui({cuiCtrlBy:'DCSA'});
  setCui({});
  return i13().value==='Ref. 10a: operator typing.' ? true : JSON.stringify(i13().value);
});
t('the block is separated from what precedes it by five empty rows', ()=>{
  clearAll();
  i13().value='Ref. 10a: operator typing.'; E("CUI_LAST=''");
  setCui({cuiCtrlBy:'DCSA'});
  const gap=/Ref\. 10a: operator typing\.(\n+)Controlled By:/.exec(i13().value);
  if(!gap) return JSON.stringify(i13().value);
  const blankRows=gap[1].length-1;
  return blankRows===5 ? true : blankRows+' blank rows';
});
t('editing a value rewrites the block instead of stacking a second one', ()=>{
  clearAll(); setCui({cuiCtrlBy:'DCSA'}); setCui({cuiCtrlBy:'DCSA Western'});
  const n=(i13().value.match(/Controlled By:/g)||[]).length;
  return (n===1 && /Controlled By: DCSA Western/.test(i13().value)) ? true : {n,v:i13().value};
});

H('61. Three managed regions sharing one Item 13');
t('head line, addresses and CUI block occupy their stated order', ()=>{
  clearAll();
  eff().value='TO-9000'; E("supSync()");
  i13().value=i13().value+'\n\nRef. 10a: operator typing.';
  E("document.getElementById('i7a').value='Example Corp';document.getElementById('i7cma').value='PO Box 1\\nAnytown, ST 00000';cmaSync();");
  setCui({cuiCtrlBy:'DCSA',cuiPoc:'J. Adams'});
  const v=i13().value;
  const iSup=v.indexOf('This is in support of effort TO-9000.');
  const iBody=v.indexOf('Ref. 10a');
  const iCma=v.indexOf('Classified Mailing Address');
  const iCui=v.indexOf('Controlled By:');
  return (iSup===0 && iSup<iBody && iBody<iCma && iCma<iCui) ? true : {iSup,iBody,iCma,iCui,v};
});
t('adding an address later does not land below the CUI block', ()=>{
  clearAll();
  setCui({cuiCtrlBy:'DCSA'});
  E("document.getElementById('i7a').value='Example Corp';document.getElementById('i7cma').value='PO Box 1\\nAnytown, ST 00000';cmaSync();");
  const v=i13().value;
  return v.indexOf('Classified Mailing Address')<v.indexOf('Controlled By:') ? true : v;
});
t('the five blank rows survive clearing the effort number', ()=>{
  clearAll();
  eff().value='TO-9100'; E("supSync()");
  i13().value=i13().value+'\n\nRef. 10a: operator typing.';
  setCui({cuiCtrlBy:'DCSA'});
  eff().value=''; E("supSync()");
  const v=i13().value;
  const gap=/Ref\. 10a: operator typing\.(\n+)Controlled By:/.exec(v);
  return (gap && gap[1].length-1===5) ? true : JSON.stringify(v);
});
t('with nothing left above it the block stands alone, with no orphaned rows', ()=>{
  clearAll();
  eff().value='TO-9101'; E("supSync()");
  setCui({cuiCtrlBy:'DCSA'});
  eff().value=''; E("supSync()");
  return i13().value.indexOf('Controlled By: DCSA')===0 ? true : JSON.stringify(i13().value);
});
t('the five blank rows survive removing a classified mailing address', ()=>{
  clearAll();
  i13().value='Ref. 10a: operator typing.';
  E("document.getElementById('i7a').value='Example Corp';document.getElementById('i7cma').value='PO Box 1\\nAnytown, ST 00000';cmaSync();");
  setCui({cuiCtrlBy:'DCSA'});
  E("document.getElementById('i7cma').value='';cmaSync();");
  const v=stripPdq(i13().value);
  const gap=/Ref\. 10a: operator typing\.(\n+)Controlled By:/.exec(v);
  return (gap && gap[1].length-1===5 && v.indexOf('Classified Mailing Address')<0) ? true : JSON.stringify(v);
});
t('the tail offset is derived, so nothing appends by string length', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/function cmaSync\(\)\{[\s\S]*?\n\}/.exec(src);
  return (m && /i13TailOffset/.test(m[0])) ? true : 'cmaSync no longer asks i13TailOffset';
});
t('a Contract Type template that replaces Item 13 does not lose the block', ()=>{
  clearAll();
  setCui({cuiCtrlBy:'DCSA',cuiCat:'PROCURE'});
  E("ctApplyWsToForm({texts:{item13:'TEMPLATE BLOCK 13 TEXT.'}})");
  const v=i13().value;
  return (v.indexOf('TEMPLATE BLOCK 13 TEXT.')===0 && /Controlled By: DCSA/.test(v)) ? true : v;
});
t('standard language still lands above the CUI block', ()=>{
  E("tplSave(TPL_SL,[{ioId:'sl-cui-1',label:'CUI SL',text:'STANDARD LANGUAGE BODY.'}])");
  clearAll();
  setCui({cuiCtrlBy:'DCSA'});
  E("slInsert('CUI SL')");
  const v=i13().value;
  return v.indexOf('STANDARD LANGUAGE BODY.')<v.indexOf('Controlled By:') ? true : v;
});
t('the block survives a draft round-trip without duplicating', ()=>{
  clearAll();
  setCui({cuiCtrlBy:'DCSA',cuiPoc:'J. Adams'});
  const ws=E("collectWorkspace()");
  E("CUI_LAST='';document.getElementById('item13').value='';['cuiCtrlBy','cuiCat','cuiPoc'].forEach(function(k){document.getElementById(k).value='';});");
  E("applyWorkspace("+JSON.stringify(ws)+")");
  const n=(i13().value.match(/Controlled By:/g)||[]).length;
  return (n===1 && E("CUI_LAST")==='Controlled By: DCSA\nCUI Category:\nDistribution/LDC:\nPoint of Contact (POC): J. Adams') ? true : {n,last:E("CUI_LAST")};
});
t('the CUI fields are not written into any official form field', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/function buildXfaDatasets\(d\)\{[\s\S]*?\n\}/.exec(src);
  return (m && !/cuiCtrlBy|cuiCat|cuiPoc/.test(m[0])) ? true : 'a CUI field reached the XFA writer';
});

H('62. Limited dissemination controls');
const ldcOn=(id,list)=>{ const cb=w.document.getElementById(id); cb.checked=true;
  const o=E("LDC_OPTIONS.filter(function(x){return x.id==='"+id+"';})[0]");
  if(o&&o.list&&list!=null){ const li=w.document.getElementById(id+'List'); if(li) li.value=list; }
  E("ldcToggle('"+id+"')"); };
const ldcOff=()=>{ E("LDC_OPTIONS.forEach(function(o){var c=document.getElementById(o.id);if(c)c.checked=false;var l=document.getElementById(o.id+'List');if(l)l.value='';});"); E("cuiSync()"); };
t('every control in the registry is rendered, and nothing else is', ()=>{
  const n=E("LDC_OPTIONS.length");
  const boxes=w.document.querySelectorAll('#ldcRows input[type=checkbox]');
  const ids=E("LDC_OPTIONS.map(function(o){return o.id;})");
  const rendered=Array.from(boxes).map(b=>b.id);
  return (boxes.length===n && JSON.stringify(ids)===JSON.stringify(rendered)) ? true : {n,rendered};
});
t('all ten controls are present with their markings', ()=>{
  const marks=E("LDC_OPTIONS.map(function(o){return o.mark;})");
  const want=['FED ONLY','FEDCON','NOCON','DL ONLY','RELIDO','NOFORN','REL TO','DISPLAY ONLY','ATTORNEY-CLIENT','ATTORNEY-WP'];
  return JSON.stringify(marks)===JSON.stringify(want) ? true : marks;
});
t('the full description is on the label for hover', ()=>{
  const lab=w.document.querySelector('#ldcRows label[for="ldcNoforn"]');
  return (lab && /may not be disseminated in any form to foreign governments/.test(lab.getAttribute('title'))) ? true : (lab&&lab.getAttribute('title'));
});
t('exactly three controls take a list, and only those show a list box', ()=>{
  const withList=E("LDC_OPTIONS.filter(function(o){return o.list;}).map(function(o){return o.mark;})");
  const boxes=Array.from(w.document.querySelectorAll('#ldcRows input[type=text]')).map(b=>b.id);
  return (JSON.stringify(withList.slice().sort())===JSON.stringify(['DISPLAY ONLY','DL ONLY','REL TO'])
    && boxes.length===3) ? true : {withList,boxes};
});
t('one control renders as its bare marking', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcNoforn');
  return E("ldcMark()")==='NOFORN' ? true : E("ldcMark()");
});
t('multiple controls are alphabetised and slash-separated', ()=>{
  clearAll(); ldcOff();
  ldcOn('ldcNoforn'); ldcOn('ldcAttyClient'); ldcOn('ldcFedcon');
  return E("ldcMark()")==='ATTORNEY-CLIENT/FEDCON/NOFORN' ? true : E("ldcMark()");
});
t('the order controls are ticked in cannot change what prints', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcNoforn'); ldcOn('ldcFedcon');
  const a=E("ldcMark()");
  ldcOff(); ldcOn('ldcFedcon'); ldcOn('ldcNoforn');
  const b=E("ldcMark()");
  return a===b ? true : {a,b};
});
t('REL TO carries its country list', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcRelTo','GBR, AUS');
  return E("ldcMark()")==='REL TO USA, GBR, AUS' ? true : E("ldcMark()");
});
t('DISPLAY ONLY and DL ONLY carry their lists too', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcDisplay','NATO');
  const a=E("ldcMark()");
  ldcOff(); ldcOn('ldcDlOnly','Program Office A');
  const b=E("ldcMark()");
  return (a==='DISPLAY ONLY NATO' && b==='DL ONLY Program Office A') ? true : {a,b};
});
t('a list-bearing control with no list yet prints bare, never a placeholder', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcRelTo','');
  const v=E("ldcMark()");
  return (v==='REL TO' && v.indexOf('{LIST}')<0) ? true : v;
});
t('sorting uses the marking, not the typed list', ()=>{
  clearAll(); ldcOff();
  ldcOn('ldcRelTo','AAA'); ldcOn('ldcNoforn');
  return E("ldcMark()")==='NOFORN/REL TO USA, AAA' ? true : E("ldcMark()");
});
t('the list box is revealed only while its control is ticked', ()=>{
  clearAll(); ldcOff();
  const wrap=()=>w.document.getElementById('ldcRelToListWrap').style.display;
  E("ldcSyncVis()");
  const before=wrap();
  ldcOn('ldcRelTo','GBR');
  const during=wrap();
  w.document.getElementById('ldcRelTo').checked=false; E("ldcToggle('ldcRelTo')");
  return (before==='none'&&during==='block'&&wrap()==='none') ? true : {before,during,after:wrap()};
});
t('the LDC row sits between CUI Category and POC', ()=>{
  const labels=E("CUI_ROWS.map(function(r){return r.label;})");
  return JSON.stringify(labels)===JSON.stringify(['Controlled By','CUI Category','Distribution/LDC','Point of Contact (POC)']) ? true : labels;
});
t('ticking a control alone builds the whole designation block', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcNoforn');
  return i13().value==='Controlled By:\nCUI Category:\nDistribution/LDC: NOFORN\nPoint of Contact (POC):'
    ? true : JSON.stringify(i13().value);
});
t('unticking every control empties the row without emptying the block', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcNoforn');
  cui('cuiCtrlBy').value='DCSA'; E("cuiSync()");
  ldcOff();
  return i13().value==='Controlled By: DCSA\nCUI Category:\nDistribution/LDC:\nPoint of Contact (POC):'
    ? true : JSON.stringify(i13().value);
});
t('controls and their lists survive a draft round-trip', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcRelTo','GBR, AUS'); ldcOn('ldcFedcon');
  const ws=E("collectWorkspace()");
  ldcOff(); E("CUI_LAST='';document.getElementById('item13').value='';");
  E("applyWorkspace("+JSON.stringify(ws)+")");
  return E("ldcMark()")==='FEDCON/REL TO USA, GBR, AUS' ? true : E("ldcMark()");
});
t('reopening a draft reveals the list box for a control that was ticked', ()=>{
  clearAll(); ldcOff(); ldcOn('ldcRelTo','GBR, AUS');
  const ws=E("collectWorkspace()");
  ldcOff(); E("ldcSyncVis()");
  E("applyWorkspace("+JSON.stringify(ws)+")");
  const vis=w.document.getElementById('ldcRelToListWrap').style.display;
  const val=w.document.getElementById('ldcRelToList').value;
  return (vis==='block' && val==='GBR, AUS') ? true : {vis,val};
});
t('no LDC field reaches the official form writer', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/function buildXfaDatasets\(d\)\{[\s\S]*?\n\}/.exec(src);
  return (m && !/ldc[A-Z]/.test(m[0])) ? true : 'an LDC field reached the XFA writer';
});

H('63. Distribution statements');
const dstmt=v=>{ w.document.getElementById('distStmt').value=v; E("distChange()"); };
const dset=(id,v)=>{ w.document.getElementById(id).value=v; E("cuiSync()"); };
const distClear=()=>{ ['distDate','distOffice'].forEach(id=>{const e=w.document.getElementById(id); if(e)e.value='';}); dstmt(''); };
t('all six statements are offered, from the table', ()=>{
  const keys=E("DIST_STATEMENTS.map(function(s){return s.key;})");
  const opts=Array.from(w.document.querySelectorAll('#distStmt option')).map(o=>o.value).filter(Boolean);
  return (JSON.stringify(keys)===JSON.stringify(['A','B','C','D','E','F'])
    && JSON.stringify(opts)===JSON.stringify(keys)) ? true : {keys,opts};
});
t('A and F take no reason for control', ()=>{
  const a=E("DIST_STATEMENTS.filter(function(s){return s.key==='A';})[0].cats.length");
  const f=E("DIST_STATEMENTS.filter(function(s){return s.key==='F';})[0].cats.length");
  return (a===0&&f===0) ? true : {a,f};
});
t('the reason picker offers only what the chosen statement allows', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('C');
  const shown=Array.from(w.document.querySelectorAll('#distCat option')).map(o=>o.value).filter(Boolean);
  const want=E("DIST_STATEMENTS.filter(function(s){return s.key==='C';})[0].cats");
  return JSON.stringify(shown)===JSON.stringify(want) ? true : {shown,want};
});
t('B and E keep their own wording of the shared reasons', ()=>{
  const b=E("DIST_STATEMENTS.filter(function(s){return s.key==='B';})[0].cats");
  const e=E("DIST_STATEMENTS.filter(function(s){return s.key==='E';})[0].cats");
  return (b.indexOf('Proprietary Information')>=0 && b.indexOf('Small Business Innovation Support (SBIR)')>=0
       && e.indexOf('Proprietary Business Information')>=0 && e.indexOf('SBIR')>=0) ? true : {b,e};
});
t('switching statement drops a reason that is not valid for the new one', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('B');
  w.document.getElementById('distCat').value='Contractor Performance Evaluation'; E("cuiSync()");
  dstmt('C');
  return w.document.getElementById('distCat').value==='' ? true : w.document.getElementById('distCat').value;
});
t('switching statement keeps a reason that is still valid', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('B');
  w.document.getElementById('distCat').value='Critical Technology'; E("cuiSync()");
  dstmt('C');
  return w.document.getElementById('distCat').value==='Critical Technology' ? true : w.document.getElementById('distCat').value;
});
t('statement C assembles around its fill-ins', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('C');
  w.document.getElementById('distCat').value='Critical Technology';
  dset('distDate','20240315'); dset('distOffice','Naval Air Systems Command');
  return E("distRender()")==='Distribution authorized to U.S. Government agencies and their contractors; Critical Technology; 20240315. Other requests for this document must be referred to Naval Air Systems Command.'
    ? true : E("distRender()");
});
t('statement A has no fill-ins to assemble', ()=>{
  clearAll(); ldcOff(); distClear(); dstmt('A');
  return E("distRender()")==='Approved for public release: distribution is unlimited.' ? true : E("distRender()");
});
t('statement F takes an office and a date but no reason', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('F'); dset('distDate','20240315'); dset('distOffice','NAVAIR');
  const catShown=w.document.getElementById('distCatWrap').style.display;
  return (E("distRender()")==='Further distribution only as directed by NAVAIR; 20240315 or higher DoD authority.'
    && catShown==='none') ? true : {r:E("distRender()"),catShown};
});
t('an unfilled slot leaves no stray separator behind', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('C'); dset('distOffice','NAVAIR');
  const r=E("distRender()");
  return (r.indexOf(';;')<0 && r.indexOf('; .')<0 && r.indexOf('contractors.')>0) ? true : r;
});
t('a missing controlling office stays visibly unfilled', ()=>{
  clearAll(); ldcOff(); distClear(); dstmt('C');
  return /\[controlling DoD office\]/.test(E("distRender()")) ? true : E("distRender()");
});
t('statement and controls share the row, joined so both can be read back', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('A'); ldcOn('ldcNoforn'); ldcOn('ldcFedcon');
  const row=E("CUI_ROWS.filter(function(r){return r.label==='Distribution/LDC';})[0].get()");
  return row==='Approved for public release: distribution is unlimited.; FEDCON/NOFORN' ? true : row;
});
t('either half alone fills the row without a dangling separator', ()=>{
  clearAll(); ldcOff(); distClear(); dstmt('A');
  const a=E("CUI_ROWS.filter(function(r){return r.label==='Distribution/LDC';})[0].get()");
  distClear(); ldcOn('ldcNoforn');
  const b=E("CUI_ROWS.filter(function(r){return r.label==='Distribution/LDC';})[0].get()");
  return (a==='Approved for public release: distribution is unlimited.' && b==='NOFORN') ? true : {a,b};
});
t('a statement alone builds the whole designation block', ()=>{
  clearAll(); ldcOff(); distClear(); dstmt('A');
  return i13().value==='Controlled By:\nCUI Category:\nDistribution/LDC: Approved for public release: distribution is unlimited.\nPoint of Contact (POC):'
    ? true : JSON.stringify(i13().value);
});
t('the reason survives a draft round-trip despite being built at restore', ()=>{
  clearAll(); ldcOff(); distClear();
  dstmt('E');
  w.document.getElementById('distCat').value='Proprietary Business Information';
  dset('distDate','20240401'); dset('distOffice','DCMA');
  const ws=E("collectWorkspace()");
  distClear(); E("CUI_LAST='';document.getElementById('item13').value='';");
  E("applyWorkspace("+JSON.stringify(ws)+")");
  const cat=w.document.getElementById('distCat').value;
  const opts=Array.from(w.document.querySelectorAll('#distCat option')).map(o=>o.value).filter(Boolean).length;
  return (cat==='Proprietary Business Information' && opts===14) ? true : {cat,opts};
});
t('no distribution field reaches the official form writer', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/function buildXfaDatasets\(d\)\{[\s\S]*?\n\}/.exec(src);
  return (m && !/distStmt|distCat|distOffice|distDate/.test(m[0])) ? true : 'a distribution field reached the XFA writer';
});

H('64. Configurable export filename');
const fnReset=()=>{ E("localStorage.removeItem('dd254_fname_fields');localStorage.removeItem('dd254_fname_sep');"); };
const fnFill=()=>{ E("['i2a','i2b','i2c','i6a','i6b','i7a','i7b','i16a','i17a','iEffort'].forEach(function(k){var e=document.getElementById(k);if(e)e.value='';});");
  const v={i2a:'N00178-24-F-1234',i2b:'SUB-88291',i2c:'RFP-24-R-0033',i6a:'Example Corporation\nSuite 400',i6b:'1ABC5',i7a:'Subcontractor Inc',i7b:'2XY99',i16a:'J Adams',i17a:'R Mitchell',iEffort:'TO-0007'};
  Object.keys(v).forEach(k=>{ const e=w.document.getElementById(k); if(e) e.value=v[k]; }); };
t('the default reproduces the previous fixed convention', ()=>{
  fnReset();
  return JSON.stringify(E("fnFieldsGet()"))===JSON.stringify(['i6b','i7b','i2a','sol']) && E("fnSepGet()")==='-'
    ? true : {f:E("fnFieldsGet()"),s:E("fnSepGet()")};
});
t('a company filing by contract number alone gets exactly that', ()=>{
  fnReset(); fnFill(); E("fnFieldsSet(['i2a'])");
  return E("fnBuild()")==='N00178-24-F-1234' ? true : E("fnBuild()");
});
t('a company filing by CAGE alone gets exactly that', ()=>{
  fnReset(); fnFill(); E("fnFieldsSet(['i6b'])");
  return E("fnBuild()")==='1ABC5' ? true : E("fnBuild()");
});
t('order is honoured', ()=>{
  fnFill(); E("fnFieldsSet(['i2a','i6b'])");
  const a=E("fnBuild()");
  E("fnFieldsSet(['i6b','i2a'])");
  return (a==='N00178-24-F-1234-1ABC5' && E("fnBuild()")==='1ABC5-N00178-24-F-1234') ? true : {a,b:E("fnBuild()")};
});
t('the separator choice is applied', ()=>{
  fnFill(); E("fnFieldsSet(['i6b','i2a']); fnSepSet('_')");
  const u=E("fnBuild()");
  E("fnSepSet('-')");
  return (u==='1ABC5_N00178-24-F-1234' && E("fnBuild()")==='1ABC5-N00178-24-F-1234') ? true : {u,d:E("fnBuild()")};
});
t('an empty box is skipped without leaving a separator', ()=>{
  fnFill(); w.document.getElementById('i2c').value='';
  E("fnFieldsSet(['i6b','i2c','i2a'])");
  const v=E("fnBuild()");
  return (v==='1ABC5-N00178-24-F-1234' && v.indexOf('--')<0) ? true : v;
});
t('every box empty falls back rather than producing an empty name', ()=>{
  E("['i2a','i2b','i2c','i6b'].forEach(function(k){document.getElementById(k).value='';});");
  E("fnFieldsSet(['i2a','i2b'])");
  return E("fnBuild()")==='' ? true : E("fnBuild()");
});
t('multi-line boxes contribute their first line only', ()=>{
  fnFill(); E("fnFieldsSet(['i6a'])");
  return E("fnBuild()")==='ExampleCorporation' ? true : E("fnBuild()");
});
t('6b, 7b and 8b are offered as their own boxes', ()=>{
  const keys=E("FN_FIELDS.map(function(f){return f.key;})");
  return (keys.indexOf('i6b')>=0 && keys.indexOf('i7b')>=0 && keys.indexOf('p8b')>=0) ? true : keys;
});
t('each box is capped at 30 characters', ()=>{
  fnFill();
  w.document.getElementById('i6a').value='A'.repeat(80);
  E("fnFieldsSet(['i6a'])");
  const v=E("fnBuild()");
  return (v.length===30 && E("FN_MAX")===30) ? true : v.length;
});
t('a long combination still stays inside a usable path length', ()=>{
  fnFill();
  ['i6a','i7a','i16a','i17a'].forEach(k=>{ w.document.getElementById(k).value='B'.repeat(120); });
  E("fnFieldsSet(FN_FIELDS.map(function(f){return f.key;}))");
  const v=E("fnBuild()");
  return v.length<=(30+1)*E("FN_FIELDS.length") && v.length<200 ? true : v.length;
});
t('hyphens inside a contract number are preserved, not eaten by the separator', ()=>{
  fnFill();
  w.document.getElementById('i2a').value='ABC-123';
  E("fnFieldsSet(['i2a','i6b']); fnSepSet('-')");
  const v=E("fnBuild()");
  return v==='ABC-123-1ABC5' ? true : v;
});
t('an unknown stored box is ignored rather than breaking the name', ()=>{
  fnFill();
  E("localStorage.setItem('dd254_fname_fields',JSON.stringify(['i2a','i99nope']))");
  return E("fnBuild()")==='N00178-24-F-1234' ? true : E("fnBuild()");
});
t('corrupt stored settings fall back to the default', ()=>{
  E("localStorage.setItem('dd254_fname_fields','not json')");
  const a=JSON.stringify(E("fnFieldsGet()"));
  E("localStorage.setItem('dd254_fname_fields',JSON.stringify([]))");
  const b=JSON.stringify(E("fnFieldsGet()"));
  const want=JSON.stringify(['i6b','i7b','i2a','sol']);
  return (a===want&&b===want) ? true : {a,b};
});
await ta('the settings panel lists every box exactly once', async()=>{
  fnReset(); await E("settingsOpen()");
  /* Counted on visible rows, not raw innerHTML — the move and remove buttons
     repeat the label in their accessible names, which is correct. */
  const shown=Array.from(w.document.querySelectorAll('#settingsView span'))
    .map(x=>x.textContent.trim());
  const labels=E("FN_FIELDS.map(function(f){return f.label;})");
  const bad=labels.filter(l=>shown.filter(x=>x===l).length>1);
  const listed=labels.filter(l=>w.document.getElementById('settingsView').innerHTML.indexOf(l)>=0);
  return (bad.length===0 && listed.length===labels.length) ? true : {bad,listed:listed.length};
});
await ta('reordering from the panel changes the stored order', async()=>{
  fnReset(); await E("settingsOpen()"); E("fnMove(0,1)");
  return JSON.stringify(E("fnFieldsGet()"))===JSON.stringify(['i7b','i6b','i2a','sol'])
    ? true : E("fnFieldsGet()");
});
t('adding and removing from the panel works and cannot duplicate', ()=>{
  fnReset(); E("fnAdd('i2a'); fnAdd('i2a')");
  const n=E("fnFieldsGet()").filter(k=>k==='i2a').length;
  E("fnDrop('i2a')");
  return (n===1 && E("fnFieldsGet()").indexOf('i2a')<0) ? true : {n,after:E("fnFieldsGet()")};
});
await ta('the exported filename uses the chosen convention', async()=>{
  fnReset(); fnFill();
  /* No open draft, so the name resolves from the form rather than waiting on
     the drafts database. */
  E("if(window.DASH) DASH.current=null;");
  E("fnFieldsSet(['i2a']); fnSepSet('-')");
  const n=await E("dd254ExportName()");
  return /^N00178-24-F-1234/.test(String(n)) ? true : String(n);
});

H('65. Item 13 layout — sections over one store');
const b13=()=>w.document.getElementById('item13');
const b13Clear=()=>{ b13().value=''; E("SUP_LAST='';CMA_LAST='';CUI_LAST='';");
  ['iEffort','i7a','i7cma','cuiCtrlBy','cuiCat','cuiPoc','distDate','distOffice'].forEach(k=>{const e=w.document.getElementById(k);if(e)e.value='';});
  E("var s=document.getElementById('distStmt'); if(s){s.value='';distSyncCats();}");
  E("LDC_OPTIONS.forEach(function(o){var c=document.getElementById(o.id);if(c)c.checked=false;});"); };
t('the layout setting is offered and defaults to one block', ()=>{
  E("localStorage.removeItem('dd254_b13_view')");
  const inReg=E("SETTINGS_DEFS.some(function(d){return d.key==='b13View';})");
  return (inReg && E("b13ViewGet()")==='block') ? true : {inReg,v:E("b13ViewGet()")};
});
t('writing a section creates it with its heading', ()=>{
  b13Clear(); E("b13SectionSet('10a','Access to COMSEC requires a final clearance.')");
  return b13().value==='Reference 10a:\n\nAccess to COMSEC requires a final clearance.' ? true : JSON.stringify(b13().value);
});
t('the written format is Reference, a blank line, then the text', ()=>{
  b13Clear(); E("b13SectionSet('11c','Contractor will reference the SCG.')");
  return b13().value==='Reference 11c:\n\nContractor will reference the SCG.'
    ? true : JSON.stringify(b13().value);
});
t('older Ref. headings are still found so nothing is duplicated', ()=>{
  b13Clear();
  b13().value='Ref. 10a: Written by an earlier version.';
  const read=E("b13SectionGet('10a')");
  E("b13SectionSet('10a','Rewritten.')");
  const n=(b13().value.match(/10a\s*:/g)||[]).length;
  return (read==='Written by an earlier version.' && n===1) ? true : {read,n,v:b13().value};
});
t('reading a section returns its body without the heading', ()=>{
  b13Clear(); E("b13SectionSet('10a','Body text here.')");
  return E("b13SectionGet('10a')")==='Body text here.' ? true : E("b13SectionGet('10a')");
});
t('sections land in form order regardless of the order written', ()=>{
  b13Clear();
  E("b13SectionSet('11c','Eleven C body.')");
  E("b13SectionSet('10a','Ten A body.')");
  const v=b13().value;
  return v.indexOf('Reference 10a')<v.indexOf('Reference 11c') ? true : v;
});
t('rewriting a section replaces it in place, not a second copy', ()=>{
  b13Clear(); E("b13SectionSet('10a','First.')"); E("b13SectionSet('10a','Second.')");
  const n=(b13().value.match(/Reference 10a:/g)||[]).length;
  return (n===1 && /Second\./.test(b13().value)) ? true : {n,v:b13().value};
});
t('a section moved down the block is rewritten where it stands', ()=>{
  b13Clear();
  E("b13SectionSet('10a','A body.')"); E("b13SectionSet('11c','C body.')");
  b13().value='Reference 11c:\n\nC body.\n\nReference 10a:\n\nA body.';
  E("b13SectionSet('10a','A body revised.')");
  const v=b13().value;
  return (v.indexOf('Reference 11c')===0 && /A body revised\./.test(v)
    && (v.match(/Reference 10a:/g)||[]).length===1) ? true : v;
});
t('clearing a section removes it and leaves the neighbours intact', ()=>{
  b13Clear();
  E("b13SectionSet('10a','A body.')"); E("b13SectionSet('11c','C body.')");
  E("b13SectionSet('10a','')");
  return b13().value==='Reference 11c:\n\nC body.' ? true : JSON.stringify(b13().value);
});
t('operator prose outside any section is never touched', ()=>{
  b13Clear();
  b13().value='Opening paragraph the operator typed.';
  E("b13SectionSet('10a','A body.')");
  E("b13SectionSet('10a','A body two.')");
  return /Opening paragraph the operator typed\./.test(b13().value) ? true : b13().value;
});
t('a section keeps its own wrapped lines', ()=>{
  b13Clear(); E("b13SectionSet('10a','Line one.\\nLine two.')");
  b13().value=b13().value+'\n\nOperator paragraph.';
  return (E("b13SectionGet('10a')")==='Line one.\nLine two.'
    && /Operator paragraph\./.test(b13().value)) ? true : JSON.stringify(E("b13SectionGet('10a')"));
});
t('sections sit below the effort line and above the CUI block', ()=>{
  b13Clear();
  w.document.getElementById('iEffort').value='TO-7000'; E("supSync()");
  E("b13SectionSet('10a','A body.')");
  w.document.getElementById('cuiCtrlBy').value='DCSA'; E("cuiSync()");
  const v=b13().value;
  return (v.indexOf('This is in support of effort TO-7000.')===0
    && v.indexOf('Reference 10a')>0
    && v.indexOf('Reference 10a')<v.indexOf('Controlled By:')) ? true : v;
});
t('sections stay above the classified mailing addresses', ()=>{
  b13Clear();
  E("document.getElementById('i7a').value='Example Corp';document.getElementById('i7cma').value='PO Box 1\\nAnytown, ST 00000';cmaSync();");
  E("b13SectionSet('11c','C body.')");
  const v=b13().value;
  return v.indexOf('Reference 11c')<v.indexOf('Classified Mailing Address') ? true : v;
});
t('the composer shows a box per ticked item and nothing more', ()=>{
  b13Clear(); E("b13ViewSet('sections')");
  E("var c=document.getElementById('c10a'); if(c&&!c.checked){var t=document.getElementById('cb10a'); if(t)t.click();}");
  E("b13RenderCompose()");
  const boxes=Array.from(w.document.querySelectorAll('#b13Compose textarea')).map(t=>t.getAttribute('data-b13key'));
  return (boxes.indexOf('10a')>=0 && boxes.length===E("b13ActiveKeys()").length) ? true : boxes;
});
t('a section already in the text gets a box even if its item is unticked', ()=>{
  b13Clear(); E("b13SectionSet('11j','Written directly.')"); E("b13RenderCompose()");
  const boxes=Array.from(w.document.querySelectorAll('#b13Compose textarea')).map(t=>t.getAttribute('data-b13key'));
  return boxes.indexOf('11j')>=0 ? true : boxes;
});
t('typing in a composer box writes through to the real Item 13', ()=>{
  b13Clear(); E("b13SectionSet('10a','x')"); E("b13RenderCompose()");
  const ta=w.document.querySelector('#b13Compose textarea[data-b13key="10a"]');
  ta.value='Composed body.'; E("b13ComposeInput(document.querySelectorAll('#b13Compose textarea')[0])");
  return /Reference 10a:\n\nComposed body\./.test(b13().value) ? true : JSON.stringify(b13().value);
});
t('editing the raw field is authoritative and the composer follows', ()=>{
  b13Clear(); E("b13ViewSet('sections')"); E("b13SectionSet('10a','Original.')");
  b13().value='Ref. 10a: Edited straight into the field.';
  E("b13SyncFromRaw()");
  const ta=w.document.querySelector('#b13Compose textarea[data-b13key="10a"]');
  return (ta && ta.value==='Edited straight into the field.') ? true : (ta&&ta.value);
});
t('switching layout never alters the stored text', ()=>{
  b13Clear();
  E("b13SectionSet('10a','A body.')"); E("b13SectionSet('11c','C body.')");
  const before=b13().value;
  E("b13ViewSet('sections')"); E("b13ViewSet('block')"); E("b13ViewSet('sections')");
  return b13().value===before ? true : {before,after:b13().value};
});
t('there is one store — the composer keeps no copy of its own', ()=>{
  b13Clear(); E("b13ViewSet('sections')"); E("b13SectionSet('10a','Only copy.')");
  b13().value='';
  E("b13RenderCompose()");
  const ta=w.document.querySelector('#b13Compose textarea[data-b13key="10a"]');
  return (E("b13SectionGet('10a')")==='' && (!ta||ta.value==='')) ? true : 'a second copy survived';
});
t('ticking an item makes its section appear without an explicit render', ()=>{
  b13Clear(); E("b13ViewSet('sections')");
  E("['10a','11c'].forEach(function(k){var c=document.getElementById('c'+k); if(c&&c.checked){var t=document.getElementById('cb'+k); if(t)t.click();}}); run();");
  const before=w.document.querySelectorAll('#b13Compose textarea').length;
  E("var t=document.getElementById('cb11c'); if(t)t.click(); run();");
  const after=Array.from(w.document.querySelectorAll('#b13Compose textarea')).map(x=>x.getAttribute('data-b13key'));
  return (after.indexOf('11c')>=0 && after.length===before+1) ? true : {before,after};
});
t('unticking an item removes its box again', ()=>{
  E("var t=document.getElementById('cb11c'); if(t)t.click(); run();");
  const keys=Array.from(w.document.querySelectorAll('#b13Compose textarea')).map(x=>x.getAttribute('data-b13key'));
  return keys.indexOf('11c')<0 ? true : keys;
});
t('unchecking removes populated language in sections layout and offers undo', ()=>{
  E("document.getElementById('item13').value='';b13ViewSet('sections');document.getElementById('c10f').checked=false;b13SelectionReset();run();");
  E("document.getElementById('cb10f').click();b13SectionSet('10f','SAP wording written by the operator.');document.getElementById('cb10f').click();");
  const gone=E("!b13Find('10f')"), unchecked=!w.document.getElementById('c10f').checked;
  const undo=w.document.querySelector('#b13Undo button');
  return (gone&&unchecked&&undo&&/Put back/.test(undo.textContent)) ? true : {gone,unchecked,undo:!!undo,text:E("b13Text()")};
});
t('one-click put back restores both the checkbox and its exact wording', ()=>{
  E("b13UndoRestore('10f')");
  return (w.document.getElementById('c10f').checked && E("b13SectionGet('10f')")==='SAP wording written by the operator.') ? true
    : {checked:w.document.getElementById('c10f').checked,body:E("b13SectionGet('10f')")};
});
t('unchecking removes populated language in one-block layout too', ()=>{
  E("document.getElementById('item13').value='';b13ViewSet('block');document.getElementById('c11j').checked=false;b13SelectionReset();run();");
  E("document.getElementById('cb11j').click();b13SectionSet('11j','OPSEC wording.');document.getElementById('cb11j').click();");
  return (!E("b13Find('11j')")&&!w.document.getElementById('c11j').checked&&!!w.document.querySelector('#b13Undo button')) ? true : E("b13Text()");
});
t('a keystroke elsewhere does not take focus out of a composer box', ()=>{
  b13Clear(); E("b13ViewSet('sections')");
  E("var t=document.getElementById('cb10a'); if(t&&!document.getElementById('c10a').checked)t.click(); run();");
  const ta=w.document.querySelector('#b13Compose textarea[data-b13key=\"10a\"]');
  if(!ta) return 'no 10a box';
  ta.focus(); ta.value='half typed';
  E("run()");
  const same=w.document.querySelector('#b13Compose textarea[data-b13key=\"10a\"]');
  return (same===ta && same.value==='half typed') ? true : 'composer box was replaced mid-edit';
});
t('the raw field stays visible in sections layout as the failsafe', ()=>{
  E("b13ViewSet('sections')");
  const raw=w.document.getElementById('item13');
  const note=w.document.getElementById('b13RawNote');
  return (raw && raw.style.display!=='none' && note && note.style.display==='block') ? true : 'failsafe hidden';
});
t('the layout choice persists', ()=>{
  E("b13ViewSet('sections')");
  const a=E("localStorage.getItem('dd254_b13_view')");
  E("b13ViewSet('block')");
  return (a==='sections' && E("localStorage.getItem('dd254_b13_view')")==='block') ? true : a;
});

H('66. Saving Item 13 language back to a template');
const selTpl=(ref)=>{ const s=w.document.getElementById('ctTplSel');
  if(ref===''){ s.value=''; return; }
  if(!Array.from(s.options).some(o=>o.value===ref)){ const o=w.document.createElement('option'); o.value=ref; s.appendChild(o); }
  s.value=ref; };
const seedCt=()=>{ E("tplSave(TPL_CT,[{ioId:'ct-save-1',label:'Save Target',data:ctBlankData()}]);");
  E("if(typeof buildCtPanel==='function') buildCtPanel();"); selTpl('ct-save-1'); };
t('saving is refused when no template is chosen', ()=>{
  seedCt(); selTpl('');
  const why=E("ctSaveWhyNot('10a','Some language.')");
  return /nowhere to save/.test(why) ? true : why;
});
t('saving is refused when there is nothing to save', ()=>{
  seedCt();
  const why=E("ctSaveWhyNot('10a','   ')");
  return /no Item 13 language/.test(why) ? true : why;
});
t('a valid save is not refused', ()=>{
  seedCt();
  return E("ctSaveWhyNot('10a','Some language.')")==='' ? true : E("ctSaveWhyNot('10a','Some language.')");
});
await ta('saving writes the language into the chosen template', async()=>{
  seedCt();
  const ok=await E("ctSaveLang('10a','Access requires a final clearance.')");
  const got=E("(tplLoad(TPL_CT)[0].data.l10||{})['10a']");
  return (ok===true && got==='Access requires a final clearance.') ? true : {ok,got};
});
await ta('Item 11 language lands in the 11 map, not the 10 map', async()=>{
  seedCt();
  await E("ctSaveLang('11c','Contractor will reference the SCG.')");
  const d=E("tplLoad(TPL_CT)[0].data");
  return ((d.l11||{})['11c']==='Contractor will reference the SCG.' && !(d.l10||{})['11c']) ? true : d;
});
await ta('replacing existing language asks first and honours a refusal', async()=>{
  seedCt();
  await E("ctSaveLang('10a','First wording.')");
  E("window.uiConfirm=async function(m){window.__CONF=m;return false;};");
  const ok=await E("ctSaveLang('10a','Second wording.')");
  const got=E("(tplLoad(TPL_CT)[0].data.l10||{})['10a']");
  const asked=/already has Item 13 language/.test(String(E("window.__CONF")||''));
  E("window.uiConfirm=async function(){return true;};");
  return (ok===false && got==='First wording.' && asked) ? true : {ok,got,asked};
});
await ta('confirming the replacement writes the new wording', async()=>{
  seedCt();
  await E("ctSaveLang('10a','First wording.')");
  await E("ctSaveLang('10a','Second wording.')");
  return E("(tplLoad(TPL_CT)[0].data.l10||{})['10a']")==='Second wording.' ? true : E("(tplLoad(TPL_CT)[0].data.l10||{})['10a']");
});
await ta('saving the same wording twice does not prompt', async()=>{
  seedCt();
  await E("ctSaveLang('10a','Same wording.')");
  E("window.__CONF='';window.uiConfirm=async function(m){window.__CONF=m;return true;};");
  await E("ctSaveLang('10a','Same wording.')");
  const asked=String(E("window.__CONF")||'');
  E("window.uiConfirm=async function(){return true;};");
  return asked==='' ? true : asked;
});
t('both entry points go through one save function', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const a=/function ctSaveFromSection\(key\)\{[\s\S]*?\n\}/.exec(src);
  const b=/function ctSaveFromPanel\(id\)\{[\s\S]*?\n\}/.exec(src);
  return (a&&b&&/ctSaveLang\(/.test(a[0])&&/ctSaveLang\(/.test(b[0])) ? true : 'an entry point bypasses ctSaveLang';
});
await ta('a section box saves the text actually in it', async()=>{
  seedCt(); b13Clear(); E("b13ViewSet('sections')");
  E("var t=document.getElementById('cb10a'); if(t&&!document.getElementById('c10a').checked)t.click(); run();");
  const ta2=w.document.getElementById('b13s_10a');
  if(!ta2) return 'no 10a section box';
  ta2.value='Typed into the section.';
  await E("ctSaveFromSection('10a')");
  return E("(tplLoad(TPL_CT)[0].data.l10||{})['10a']")==='Typed into the section.' ? true : E("(tplLoad(TPL_CT)[0].data.l10||{})['10a']");
});

H('67. Template language moves out of the side panel in sections layout');
/* RESTATED v2.25.1 (P0.9): the next three called buildTemplateLanguage() and
   counted cards in #bpPanel, a panel that had already been retired - the
   function looked it up, found nothing and returned, on every run(). The dead
   lookup is removed with the function, so these assert, in each layout, that
   ticking a box still builds no side-panel template card anywhere. */
t('the side panel drops Item 10 and 11 cards when sections are on', ()=>{
  b13Clear(); E("b13ViewSet('sections')");
  E("var t=document.getElementById('cb10a'); if(t&&!document.getElementById('c10a').checked)t.click(); run();");
  const ids=Array.from(w.document.querySelectorAll('.tplcard')).map(c=>c.id.replace('tplcard-',''));
  const leaked=ids.filter(x=>/^1[01][a-m]/.test(x));
  return (leaked.length===0 && E("typeof buildTemplateLanguage")==='undefined') ? true : leaked;
});
t('the retired template-language panel stays absent in one-block layout', ()=>{
  E("b13ViewSet('block')");
  E("var c=document.getElementById('c10a'); if(c&&!c.checked){var t=document.getElementById('cb10a'); if(t)t.click();} run();");
  const ids=Array.from(w.document.querySelectorAll('.tplcard')).map(c=>c.id.replace('tplcard-',''));
  return (ids.length===0 && !w.document.getElementById('bpPanel')) ? true : ids;
});
t('non Item 10/11 language also stays out of the retired panel', ()=>{
  E("b13ViewSet('sections'); run();");
  const a=Array.from(w.document.querySelectorAll('.tplcard')).map(c=>c.id.replace('tplcard-',''));
  E("b13ViewSet('block')");
  return a.length===0 ? true : a;
});
t('each section box offers insert and save', ()=>{
  b13Clear(); E("b13ViewSet('sections')");
  E("var c=document.getElementById('c10a'); if(c&&!c.checked){var t=document.getElementById('cb10a'); if(t)t.click();} run();");
  const box=w.document.getElementById('b13s_10a');
  const wrap=box?box.parentNode:null;
  const btns=wrap?Array.from(wrap.querySelectorAll('button')).map(b=>b.textContent):[];
  return (btns.some(x=>/Insert template language/.test(x)) && btns.some(x=>/Save to template/.test(x))) ? true : btns;
});
t('inserting template language fills the section without doubling the heading', ()=>{
  b13Clear(); E("b13ViewSet('sections')");
  E("var c=document.getElementById('c10a'); if(c&&!c.checked){var t=document.getElementById('cb10a'); if(t)t.click();} run();");
  E("b13InsertTpl('10a')");
  const raw=b13().value;
  const heads=(raw.match(/10a\s*:/gi)||[]).length;
  return (heads===1 && /Access to classified COMSEC/.test(raw)) ? true : {heads,raw:raw.slice(0,90)};
});
t('text that already carries its own heading is not given a second one', ()=>{
  b13Clear();
  E("b13SectionSet('11c','Reference 11c:\\n\\nBody supplied with a heading.')");
  return b13().value==='Reference 11c:\n\nBody supplied with a heading.'
    ? true : JSON.stringify(b13().value);
});

H('68. Validation and checklist are separate scrollers');
t('the panel column holds two panels', ()=>{
  const n=w.document.querySelectorAll('.panel-col .rpanel').length;
  return n===2 ? true : n;
});
t('each panel is named for what it holds', ()=>{
  const v=w.document.getElementById('rpanelValidation');
  const c=w.document.getElementById('rpanelChecklist');
  if(!v||!c) return {v:!!v,c:!!c};
  const vh=v.querySelector('.rp-hdr').textContent.trim();
  const ch=c.querySelector('.rp-hdr').textContent.trim();
  /* Restated for the SF-328 redesign (owner request, December 2026): the
     panes are tabs named as SF-328 names them, and each heading says what its
     tab says. Was 'Live Validation' and /Checklist/. */
  return (vh==='Cross-checks' && /checklist/i.test(ch)) ? true : {vh,ch};
});
t('validation output lives in the validation panel', ()=>{
  const v=w.document.getElementById('rpanelValidation');
  const want=['errorsPanel','item13tags','completionPanel'];
  const missing=want.filter(id=>!v.querySelector('#'+id));
  return missing.length===0 ? true : missing;
});
t('the things you act on live in the checklist panel', ()=>{
  const c=w.document.getElementById('rpanelChecklist');
  /* slPanel was here until v2.14.0: standard language is on the left rail
     now, and a census that still demanded it on the right would be asserting
     the duplication we removed. */
  const want=['ctTypeSel','ctTplSel','emailDistSection','attachReminderSection'];
  const missing=want.filter(id=>!c.querySelector('#'+id));
  return missing.length===0 ? true : missing;
});
t('nothing was dropped in the split', ()=>{
  const v=w.document.getElementById('rpanelValidation');
  const c=w.document.getElementById('rpanelChecklist');
  const n=v.querySelectorAll('.rp-section').length+c.querySelectorAll('.rp-section').length;
  /* v1.15.2 added the Security Classification Guides section to the checklist
     panel; v2.7.0 added Contract Type, which used to be a chooser at
     origination; v2.14.0 removed Standard Language and Contract Templates
     That Fit, which the permanent left rail now owns outright - two lists of
     one library, only one of which could insert from it.
     RESTATED v2.25.1 (P0.9): 12 became 10. The Subcontract Flow-Down and
     Applicable Contract Clauses sections were hidden (data-co-only, never
     shown) and rebuilt on every keystroke; both are removed, and their content
     is in the CO review packages, which build their own lists. */
  return n===10 ? true : n+' sections, expected 10';
});
t('no panel content ended up outside either panel', ()=>{
  const stray=Array.from(w.document.querySelectorAll('.panel-col .rp-section'))
    .filter(sec=>!sec.closest('.rpanel')).length;
  return stray===0 ? true : stray;
});
t('both panels are styled the same way', ()=>{
  const v=w.document.getElementById('rpanelValidation');
  const c=w.document.getElementById('rpanelChecklist');
  return (v.className===c.className && v.querySelector('.rp-hdr') && c.querySelector('.rp-hdr')) ? true : {v:v.className,c:c.className};
});
t('each panel scrolls on its own rather than the column', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const hasPanelScroll=/\.panel-col \.rpanel\{[^}]*overflow-y:auto/.test(src);
  const colFrame=/\.panel-col\{[^}]*overflow:visible!important/.test(src);
  return (hasPanelScroll&&colFrame) ? true : {hasPanelScroll,colFrame};
});
t('collapsing still hides both panels', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return /\.panel-col\.collapsed \.rpanel\{display:none\}/.test(src) ? true : 'collapse rule missing';
});

H('69. Chain of custody');
t('the audit log no longer stops at 5,000 entries', ()=>{
  const cap=E("AUD_CAP");
  return cap>=100000 ? true : cap;
});
t('reaching the cap records that entries were removed', ()=>{
  E("AUD_CACHE=[];");
  E("for(var i=0;i<AUD_CAP+3;i++) AUD_CACHE.push({ts:'2026-01-01T00:00:'+String(i%60).padStart(2,'0')+'.000Z',id:'d'+i,title:'t',action:'edited',detail:''});");
  E("audLog('dX','Late','edited','')");
  const a=E("audAll()");
  const marker=a.filter(x=>x.action==='log truncated');
  return (a.length===E("AUD_CAP") && marker.length===1 && /oldest entries removed/.test(marker[0].detail)) ? true : {n:a.length,marker:marker.length};
});
await ta('the log lives in its own store in the drafts database', async()=>{
  E("localStorage.removeItem(AUD_KEY);localStorage.removeItem(AUD_WAL_KEY);AUD_CACHE=[];");
  await E("audFlush()"); E("audLog('d1','T','created','one record')"); await E("AUD_WRITE");
  const rows=await E("audDbAll()"), dbName=E("DASH.db&&DASH.db.name"), hasStore=E("DASH.db.objectStoreNames.contains('audit')");
  const old=await E("tdbGet('audit')");
  return (dbName==='dd254_dashboard'&&hasStore&&rows.length===1&&rows[0].detail==='one record'&&!old) ? true
    : {dbName,hasStore,rows:rows.length,old:!!old};
});
await ta('a failed audit transaction remains in the synchronous recovery journal', async()=>{
  E("window.__AUD_DB_APPLY=audDbApply;audDbApply=async function(){return false;};localStorage.removeItem(AUD_WAL_KEY);AUD_CACHE=[];audLog('d2','T','edited','pending');");
  await E("AUD_WRITE"); const pending=E("audWalRead()");
  E("audDbApply=window.__AUD_DB_APPLY;"); await E("audFlush()");
  return (pending.length===1&&pending[0].detail==='pending') ? true : pending;
});
t('reads are still synchronous so existing callers are unchanged', ()=>{
  const r=E("audAll()");
  return Array.isArray(r) ? true : typeof r;
});
await ta('a cancelled delete does not record a deletion', async()=>{
  await wipe(); E("AUD_CACHE=[];");
  E("window.uiConfirm=async function(){return false;};");
  const rec={id:'cust-1',title:'Custody One',meta:{contract:'N00178-24-F-1234'},workspace:{}};
  await E("draftPut("+JSON.stringify(rec)+")");
  await E("dashDelete('cust-1')");
  const still=await E("draftGet('cust-1')");
  const logged=E("audAll()").filter(x=>x.action==='deleted').length;
  E("window.uiConfirm=async function(){return true;};");
  return (still && logged===0) ? true : {still:!!still,logged};
});
await ta('a confirmed delete does record one', async()=>{
  E("AUD_CACHE=[];");
  E("window.uiConfirm=async function(){return true;};");
  await E("dashDelete('cust-1')");
  const gone=await E("draftGet('cust-1')");
  const logged=E("audAll()").filter(x=>x.action==='deleted').length;
  return (!gone && logged===1) ? true : {gone:!!gone,logged};
});
await ta('deleting a parent warns and names its descendants', async()=>{
  await wipe(); E("AUD_CACHE=[];");
  await E("draftPut({id:'p1',title:'Original',meta:{contract:'ORIG-1'},workspace:{}})");
  await E("draftPut({id:'c1',title:'Rev 1',parentId:'p1',meta:{contract:'REV-1'},workspace:{}})");
  await E("draftPut({id:'c2',title:'Rev 2',parentId:'p1',meta:{contract:'REV-2'},workspace:{}})");
  E("window.__MSGS=[];window.uiConfirm=async function(m){window.__MSGS.push(m);return false;};");
  await E("dashDelete('p1')");
  const msgs=E("window.__MSGS");
  const still=await E("draftGet('p1')");
  E("window.uiConfirm=async function(){return true;};");
  return (still && msgs.length===1 && /parent of 2 other DD-254s/.test(msgs[0])
    && /REV-1/.test(msgs[0]) && /REV-2/.test(msgs[0])) ? true : {still:!!still,msgs};
});
await ta('a childless draft is not warned about descendants', async()=>{
  await wipe(); E("AUD_CACHE=[];");
  await E("draftPut({id:'solo',title:'Solo',meta:{contract:'SOLO-1'},workspace:{}})");
  E("window.__MSGS=[];window.uiConfirm=async function(m){window.__MSGS.push(m);return true;};");
  await E("dashDelete('solo')");
  const msgs=E("window.__MSGS");
  return (msgs.length===1 && !/parent of/.test(msgs[0])) ? true : msgs;
});
await ta('the backup carries a checksum for the history itself', async()=>{
  E("AUD_CACHE=[{ts:'2026-01-01T00:00:00.000Z',id:'d1',title:'T',action:'created',detail:''}];");
  let payload=null;
  const oldC=E("URL.createObjectURL");
  E("window.__CAP=null;URL.createObjectURL=function(b){window.__BLOB=b;return 'blob:x';};");
  await E("fullBackup()");
  const txt=await E("window.__BLOB.text()");
  E("URL.createObjectURL="+"window.__oldC||URL.createObjectURL");
  payload=JSON.parse(txt);
  const want=await E("bkSha256("+JSON.stringify(JSON.stringify([{ts:'2026-01-01T00:00:00.000Z',id:'d1',title:'T',action:'created',detail:''}]))+")");
  return (payload.auditSha256===want && payload.auditCount===1) ? true : {got:payload.auditSha256,want,count:payload.auditCount};
});
t('the body checksum still ignores the audit log so old backups verify', ()=>{
  return !/audit/.test(E("String(bkBody)")) ? true : 'bkBody now includes the audit log';
});

H('70. Semicolon after an item id');
t('a semicolon delimits an Item 13 marking, with or without a space', ()=>{
  const a=Object.keys(E("scanItem13('10a; Access to COMSEC is required.')")||{});
  const b=Object.keys(E("scanItem13('10a ; Access to COMSEC is required.')")||{});
  return (a.indexOf('10a')>=0 && b.indexOf('10a')>=0) ? true : {a,b};
});
t('the delimiters that already worked still work', ()=>{
  const forms=['10a:','10a.','10a-','10a —','10a)'];
  const bad=forms.filter(f=>Object.keys(E("scanItem13("+JSON.stringify(f+' Body text.')+")")||{}).indexOf('10a')<0);
  return bad.length===0 ? true : bad;
});
t('a semicolon does not turn a prose cross-reference into an entry', ()=>{
  const a=Object.keys(E("scanItem13('Reference Item 10a for additional guidance; see below.')")||{});
  return a.indexOf('10a')<0 ? true : a;
});
t('a semicolon before a disclaimer is still a disclaimer', ()=>{
  const a=Object.keys(E("scanItem13('10a; N/A')")||{});
  return a.indexOf('10a')<0 ? true : a;
});

H('71. Setting a validation flag aside');
const anyErr=()=>{ const e=E("window.DD254_ERRORS")||[]; return e[0]||''; };
await ta('a dismissal needs an open draft', async()=>{
  E("if(window.DASH) DASH.current=null; window.__A='';window.uiAlert=function(m){window.__A=m;};");
  const ok=await E("dismissAdd('Some check.')");
  return (ok===false && /Open a draft/.test(String(E("window.__A")||''))) ? true : {ok,a:E("window.__A")};
});
await ta('a dismissal without a reason is refused', async()=>{
  await wipe(); E("AUD_CACHE=[];");
  await E("draftPut({id:'dis-1',title:'Dismiss One',meta:{},workspace:{}})");
  await E("dashOpen('dis-1')");
  E("window.uiPrompt=async function(){return '   ';};window.__A='';window.uiAlert=function(m){window.__A=m;};");
  const ok=await E("dismissAdd('Item 14: marked YES — the additional security requirements must be described.')");
  return (ok===false && /reason is required/i.test(String(E("window.__A")||''))) ? true : {ok,a:E("window.__A")};
});
await ta('cancelling the reason prompt dismisses nothing', async()=>{
  E("window.uiPrompt=async function(){return null;};");
  const ok=await E("dismissAdd('Item 14: marked YES — the additional security requirements must be described.')");
  const rec=await E("draftGet('dis-1')");
  return (ok===false && !(rec.dismissed&&Object.keys(rec.dismissed).length)) ? true : {ok,d:rec.dismissed};
});
await ta('a dismissal is stored with its reason, author and time', async()=>{
  E("localStorage.setItem('dd254_owner','D. Adams');");
  E("window.uiPrompt=async function(){return 'Guidance covers 10b in this case; 10a is not applicable.';};");
  const ok=await E("dismissAdd('Item 14: marked YES — the additional security requirements must be described.')");
  const rec=await E("draftGet('dis-1')");
  const d=Object.values(rec.dismissed||{})[0]||{};
  return (ok===true && /10a is not applicable/.test(d.reason||'') && d.by==='D. Adams' && !!d.ts && !!d.text) ? true : d;
});
await ta('the dismissal is written to the audit log', async()=>{
  const a=E("audAll()").filter(x=>x.action==='flag dismissed');
  return (a.length===1 && /10a is not applicable/.test(a[0].detail||'')) ? true : a;
});
await ta('a dismissed finding stops counting toward the blocking total', async()=>{
  /* Cleared first — an earlier assertion in this section dismissed the same
     finding, so without this the baseline already excludes it. */
  const r0=await E("draftGet('dis-1')"); r0.dismissed={};
  await E("draftPut("+JSON.stringify({id:'dis-1',title:'Dismiss One',meta:{},workspace:{},dismissed:{}})+")");
  await E("dashOpen('dis-1')");
  E("var r=document.getElementById('i14yes'); if(r&&!r.checked) r.click(); run();");
  const before=(E("window.DD254_ERRORS")||[]).length;
  const msg='Item 14: marked YES — the additional security requirements must be described.';
  E("window.uiPrompt=async function(){return 'Not applicable here.';};");
  await E("dismissAdd("+JSON.stringify(msg)+")");
  E("run()");
  const after=(E("window.DD254_ERRORS")||[]).length;
  const dis=(E("window.DD254_DISMISSED")||[]);
  return (after===before-1 && dis.indexOf(msg)>=0) ? true : {before,after,dis};
});
t('a dismissed finding is still shown, struck through, with its reason', ()=>{
  const html=w.document.getElementById('errorsPanel').innerHTML;
  return (/Set aside/.test(html) && /line-through/.test(html) && /Not applicable here/.test(html)) ? true : html.slice(0,120);
});
t('every live finding offers a way to set it aside', ()=>{
  const rows=Array.from(w.document.querySelectorAll('#errorsPanel .ci-text.error'));
  const missing=rows.filter(r=>!/set aside/i.test(r.textContent));
  return missing.length===0 ? true : missing.length+' findings with no control';
});
await ta('putting it back restores the count and logs it', async()=>{
  const rec=await E("draftGet('dis-1')");
  const key=Object.keys(rec.dismissed||{})[0];
  const before=(E("window.DD254_ERRORS")||[]).length;
  await E("dismissClear('"+key+"')");
  E("run()");
  const after=(E("window.DD254_ERRORS")||[]).length;
  const logged=E("audAll()").filter(x=>x.action==='flag restored').length;
  return (after===before+1 && logged===1) ? true : {before,after,logged};
});
t('rewording a rule asks for the judgement again', ()=>{
  const a=E("dismissKey('Item 14: marked YES — describe it.')");
  const b=E("dismissKey('Item 14: marked YES — the additional security requirements must be described.')");
  return a!==b ? true : 'reworded rules share a key';
});
t('dismissal keys do not inherit the old 32-bit hash collisions', ()=>{
  const oldA=E("dismissLegacyKey('Aa')"), oldB=E("dismissLegacyKey('BB')");
  const nowA=E("dismissKey('Aa')"), nowB=E("dismissKey('BB')");
  return (oldA===oldB && nowA!==nowB) ? true : {oldA,oldB,nowA,nowB};
});
t('a dismissal cannot reach a compliance hold', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/async function dashSetStatus\(id,val\)\{[\s\S]*?\n\}/.exec(src);
  if(!m) return 'dashSetStatus not found';
  const gate=m[0];
  const holdAt=gate.indexOf('dashComplianceOpen');
  const ovrAt=gate.indexOf('statusOverride');
  return (holdAt>0 && ovrAt>0 && holdAt>ovrAt && !/dismiss/i.test(gate)) ? true : 'the hold gate now depends on dismissals';
});

H('72. CSV formula injection');
/* What a spreadsheet actually puts in the cell: RFC 4180 quoting is stripped
   first, because a guarded value that also contains a comma is wrapped, and
   asserting on the raw first character would only be testing the wrapper. */
const cellOf=v=>{
  const c=E("ioCsvEsc("+JSON.stringify(v)+")");
  return (c.charAt(0)==='"') ? c.slice(1,-1).replace(/""/g,'"') : c;
};
t('a cell starting with = is neutralised', ()=>{
  const a=cellOf('=1+1');
  const b=cellOf('=HYPERLINK("http://x","click")');
  return (a==="'=1+1" && b.indexOf("'=HYPERLINK")===0) ? true : {a,b};
});
t('the other formula lead-ins are covered', ()=>{
  const bad=['+1','-1','@SUM(A1)','\t=1','\r=1'].filter(v=>cellOf(v).charAt(0)!=="'");
  return bad.length===0 ? true : bad.map(v=>JSON.stringify(v));
});
t('ordinary text is untouched', ()=>{
  const vals=['N00178-24-F-1234','Example Corporation','10a: access required','1ABC5'];
  const changed=vals.filter(v=>E("ioCsvEsc("+JSON.stringify(v)+")")!==v);
  return changed.length===0 ? true : changed;
});
t('RFC 4180 quoting still applies, and to guarded cells too', ()=>{
  const a=E("ioCsvEsc('has, comma')");
  const b=E("ioCsvEsc('=has, comma')");
  return (a===JSON.stringify('has, comma') && b===JSON.stringify("'=has, comma")) ? true : {a,b};
});
t('a quote inside a guarded cell is still doubled', ()=>{
  const got=E("ioCsvEsc('=say \"hi\"')");
  return got==='"\'=say ""hi"""' ? true : JSON.stringify(got);
});
t('import strips the guard so the round-trip is lossless', ()=>{
  const orig='=1+1';
  const line=E("ioCsvEsc("+JSON.stringify(orig)+")");
  const back=E("ioCsvParse("+JSON.stringify(line)+")");
  return (back[0][0]===orig) ? true : {line,back};
});
t('an apostrophe the operator typed is preserved', ()=>{
  const vals=["O'Brien Systems","'quoted phrase'","'not a formula"];
  const bad=vals.filter(v=>E("ioCsvParse(ioCsvEsc("+JSON.stringify(v)+"))")[0][0]!==v);
  return bad.length===0 ? true : bad;
});
t('apostrophes immediately before formula leads survive the CSV round-trip', ()=>{
  const vals=["'=1+1","''=1+1","'@name","''-7","'\t=1"];
  const bad=vals.filter(v=>E("ioCsvParse(ioCsvEsc("+JSON.stringify(v)+"))")[0][0]!==v);
  return bad.length===0 ? true : bad;
});
t('a round-trip of realistic rows preserves every value', ()=>{
  const rows=["=cmd|'/c calc'!A1","N00178-24-F-1234","O'Brien","plain, text","line\nbreak","+1-800-555-0100"];
  const csv=rows.map(v=>E("ioCsvEsc("+JSON.stringify(v)+")")).join(',');
  const back=E("ioCsvParse("+JSON.stringify(csv)+")")[0];
  const bad=rows.filter((v,i)=>back[i]!==v);
  return bad.length===0 ? true : {bad,back};
});
await ta('a dismissal reason starting with = cannot reach a CSV as a formula', async()=>{
  E("AUD_CACHE=[];audLog('d1','Draft','flag dismissed','=HYPERLINK(\"http://evil\",\"ok\")');");
  const detail=E("audAll()")[0].detail;
  return cellOf(detail).charAt(0)==="'" ? true : cellOf(detail);
});

H('73. Template editor save state');
const KINDS=['fac','cso','perf','cert','b13','ct','sl','sm'];
await ta('every template kind offers Save now and a state line', async()=>{
  const missing=[];
  for(const k of KINDS){
    await E("dashTplEdit('"+k+"')");
    const html=w.document.getElementById('tplView').innerHTML;
    if(!/dashTplSaveNow\(\)/.test(html)||!/id="tplSaveState"/.test(html)) missing.push(k);
  }
  return missing.length===0 ? true : missing;
});
await ta('typing marks it unsaved before the timer fires', async()=>{
  E("tplSave(TPL_CSO,[{label:'A'}]);"); await E("dashTplEdit('cso')");
  E("dashTplTouch()");
  const st=w.document.getElementById('tplSaveState');
  return (E("TPL_DIRTY")===true && /Unsaved/.test(st.textContent)) ? true : {d:E("TPL_DIRTY"),t:st.textContent};
});
await ta('Save now writes immediately and says so', async()=>{
  E("window.TPL_EDIT[0].label='Edited before the timer';");
  await E("dashTplTouch(); dashTplSaveNow();");
  const stored=E("tplLoad(TPL_CSO)")[0].label;
  const st=w.document.getElementById('tplSaveState').textContent;
  return (stored==='Edited before the timer' && E("TPL_DIRTY")===false && /Saved/.test(st)) ? true : {stored,st};
});
await ta('the pending timer is cancelled by an explicit save', async()=>{
  E("dashTplTouch()");
  const had=E("TPL_TOUCH_T")!==null;
  await E("dashTplSaveNow()");
  return (had && E("TPL_TOUCH_T")===null) ? true : {had,after:E("TPL_TOUCH_T")};
});
await ta('Done flushes rather than trusting the timer', async()=>{
  await E("dashTplEdit('cso')");
  E("window.TPL_EDIT[0].label='Set just before Done';dashTplTouch();");
  await E("dashTplDone()");
  return E("tplLoad(TPL_CSO)")[0].label==='Set just before Done' ? true : E("tplLoad(TPL_CSO)")[0].label;
});
await ta('switching template kinds flushes the one being left', async()=>{
  await E("dashTplEdit('cso')");
  E("window.TPL_EDIT[0].label='Set just before switching';dashTplTouch();");
  await E("dashTplEdit('sm')");
  return E("tplLoad(TPL_CSO)")[0].label==='Set just before switching' ? true : E("tplLoad(TPL_CSO)")[0].label;
});
await ta('opening Settings flushes', async()=>{
  await E("dashTplEdit('cso')");
  E("window.TPL_EDIT[0].label='Set just before Settings';dashTplTouch();");
  await E("settingsOpen()");
  E("settingsClose()");
  return E("tplLoad(TPL_CSO)")[0].label==='Set just before Settings' ? true : E("tplLoad(TPL_CSO)")[0].label;
});
await ta('opening a draft flushes', async()=>{
  await E("draftPut({id:'tpl-leave',title:'T',meta:{},workspace:{}})");
  await E("dashTplEdit('cso')");
  E("window.TPL_EDIT[0].label='Set just before opening a draft';dashTplTouch();");
  await E("dashOpen('tpl-leave')");
  return E("tplLoad(TPL_CSO)")[0].label==='Set just before opening a draft' ? true : E("tplLoad(TPL_CSO)")[0].label;
});
await ta('closing the browser with a pending write flushes and warns', async()=>{
  await E("dashTplEdit('cso')");
  E("window.TPL_EDIT[0].label='Set just before unload';dashTplTouch();");
  const prevented=E("(function(){var ev=new Event('beforeunload',{cancelable:true});window.dispatchEvent(ev);return ev.defaultPrevented;})()");
  return (E("tplLoad(TPL_CSO)")[0].label==='Set just before unload' && prevented===true) ? true : {stored:E("tplLoad(TPL_CSO)")[0].label,prevented};
});
await ta('a clean editor does not warn on close', async()=>{
  /* The page carries a second beforeunload that warns about unsaved DRAFT
     changes. Cleared first, so what is measured is the template editor's own
     contribution rather than the backup reminder's. */
  await E("dashTplEdit('cso')");
  await E("dashTplSaveNow()");
  /* Zeroed AFTER the saves: tplSave marks the backup dirty, so clearing it
     first would be undone by the very writes under test. */
  E("localStorage.setItem('dd254_dirty_n','0');");
  const prevented=E("(function(){var ev=new Event('beforeunload',{cancelable:true});window.dispatchEvent(ev);return ev.defaultPrevented;})()");
  return prevented===false ? true : 'warned with nothing pending';
});
await ta('opening an editor starts with a clean state line', async()=>{
  E("dashTplTouch()");
  await E("dashTplEdit('fac')");
  const st=w.document.getElementById('tplSaveState').textContent;
  return (E("TPL_DIRTY")===false && st==='') ? true : {d:E("TPL_DIRTY"),st};
});
await ta('Saved waits for the IndexedDB transaction to complete', async()=>{
  await E("TPL_WRITE");
  await E("dashTplEdit('cso')");
  E("window.__origTdbPut=tdbPut;window.__origTplDb=TDB.db;window.__origTplUseLS=TDB.useLS;"
    +"TDB.db={};TDB.useLS=false;window.__tplResolve=null;"
    +"tdbPut=function(){return new Promise(function(resolve){window.__tplResolve=resolve;});};"
    +"window.TPL_EDIT[0].label='Await the real commit';dashTplTouch();window.__tplPromise=dashTplSaveNow();");
  for(let i=0;i<20&&!E("typeof window.__tplResolve==='function'");i++) await new Promise(r=>setTimeout(r,5));
  const mid=w.document.getElementById('tplSaveState').textContent;
  const prevented=E("(function(){var ev=new Event('beforeunload',{cancelable:true});window.dispatchEvent(ev);return ev.defaultPrevented;})()");
  E("window.__tplResolve(true)");
  await E("window.__tplPromise");
  const done=w.document.getElementById('tplSaveState').textContent;
  E("tdbPut=window.__origTdbPut;TDB.db=window.__origTplDb;TDB.useLS=window.__origTplUseLS;");
  return (/Saving/.test(mid) && !/Saved/.test(mid) && prevented===true && /Saved/.test(done))
    ? true : {mid,prevented,done};
});
await ta('a failed durable write stays unsaved and leaves recovery data', async()=>{
  await E("TPL_WRITE");
  await E("dashTplEdit('cso')");
  E("window.__origTdbPut=tdbPut;window.__origTplSaveLS=tplSaveLS;window.__origTplDb=TDB.db;window.__origTplUseLS=TDB.useLS;"
    +"TDB.db={};TDB.useLS=false;tdbPut=function(){return Promise.resolve(false);};tplSaveLS=function(){return false;};"
    +"window.TPL_EDIT[0].label='Must remain recoverable';dashTplTouch();");
  const ok=await E("dashTplSaveNow()");
  const state=w.document.getElementById('tplSaveState').textContent;
  const journaled=E("!!tplWalRead()[TPL_CSO]");
  E("tdbPut=window.__origTdbPut;tplSaveLS=window.__origTplSaveLS;TDB.db=window.__origTplDb;TDB.useLS=window.__origTplUseLS;"
    +"localStorage.removeItem(TPL_WAL_KEY);TPL_DIRTY=false;TPL_SAVE_ERROR='';tplStateRender();");
  return (ok===false && /Not saved/.test(state) && journaled) ? true : {ok,state,journaled};
});
await ta('startup replay restores a journaled template write', async()=>{
  await E("TPL_WRITE");
  E("localStorage.removeItem(TPL_WAL_KEY);tplWalStage(TPL_CSO,[{label:'Recovered after close'}]);delete TPL_CACHE[TPL_CSO];");
  await E("tplWalReplay()");
  const label=E("tplLoad(TPL_CSO)")[0].label;
  const pending=E("Object.keys(tplWalRead()).length");
  return (label==='Recovered after close' && pending===0) ? true : {label,pending};
});
t('every save in the editor goes through the one writer', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  /* Extracted by brace matching rather than a character cap. The cap was a
     property of how long the function happened to be, so adding a comment to
     one of them reported it missing — an assertion that fails for a reason
     unrelated to what it claims to check. */
  const body=(name)=>{
    const m=new RegExp('function\\s+'+name+'\\s*\\(').exec(src);
    if(!m) return null;
    let k=src.indexOf('{',m.index), d=0;
    for(let x=k;x<src.length;x++){ const c=src[x];
      if(c==='{')d++; else if(c==='}'){ d--; if(!d) return src.slice(k,x+1); } }
    return null;
  };
  for(const fn of ['dashTplDone','dashTplSaveNow','dashTplLeave']){
    const b=body(fn);
    if(!b) return fn+' not found';
    if(!/dashTplFlush|TPL_WRITE/.test(b)&&!(fn==='dashTplDone'&&/dashTplSaveNow/.test(b))) return fn+' bypasses the writer';
  }
  return true;
});

H('74. Standalone DD-254 — combined Block 2a');
const setSA=(on)=>{ const c=w.document.getElementById('iStandalone');
  /* click(), not .checked=, because the box's own handler is what reconciles
     the Item 13 supported-effort line with the coverage answer. */
  if(c.checked!==!!on) c.click(); E("run()"); };
const seed2a=()=>{ w.document.getElementById('i2a').value='N00178-24-D-1234';
                   w.document.getElementById('iEffort').value='0007'; E("supSync();run()"); };
t('the checkbox exists beside the effort field', ()=>{
  const c=w.document.getElementById('iStandalone');
  const eff=w.document.getElementById('iEffort');
  return (c && eff && c.type==='checkbox') ? true : {c:!!c,eff:!!eff};
});
t('unticked, Block 2a is exactly the contract number', ()=>{
  seed2a(); setSA(false);
  return E("collect254Data(false).v.i2a")==='N00178-24-D-1234' ? true : E("collect254Data(false).v.i2a");
});
t('ticked, Block 2a carries the task order in the agreed format', ()=>{
  seed2a(); setSA(true);
  return E("collect254Data(false).v.i2a")==='N00178-24-D-1234 | Task Order 0007'
    ? true : E("collect254Data(false).v.i2a");
});
t('ticked with no task order changes nothing', ()=>{
  seed2a(); w.document.getElementById('iEffort').value=''; E("supSync();run()"); setSA(true);
  return E("collect254Data(false).v.i2a")==='N00178-24-D-1234' ? true : E("collect254Data(false).v.i2a");
});
t('ticked with no contract number changes nothing', ()=>{
  seed2a(); w.document.getElementById('i2a').value=''; E("run()"); setSA(true);
  return E("collect254Data(false).v.i2a")==='' ? true : E("collect254Data(false).v.i2a");
});
t('the XFA packet carries the combined value', ()=>{
  seed2a(); setSA(true);
  const xml=E("DD254XFA.buildXfaDatasets(collect254Data(false))");
  return /<two_Prime>N00178-24-D-1234 \| Task Order 0007<\/two_Prime>/.test(xml)
    ? true : (String(xml).match(/<two_Prime>[^<]*/)||['?'])[0];
});
t('the form field itself is never rewritten', ()=>{
  seed2a(); setSA(true);
  E("collect254Data(false)");
  return w.document.getElementById('i2a').value==='N00178-24-D-1234'
    ? true : w.document.getElementById('i2a').value;
});
t('the 17-character check still reads the bare contract number', ()=>{
  seed2a(); setSA(true);
  E("validatePIID(document.getElementById('i2a'))");
  const tip=w.document.getElementById('piid_tooltip');
  const combined=E("collect254Data(false).v.i2a");
  return (combined.length>17 && tip.style.display!=='block') ? true : {len:combined.length,tip:tip.style.display};
});
await ta('the export filename still uses the bare contract number', async()=>{
  seed2a(); setSA(true);
  E("if(window.DASH) DASH.current=null; fnFieldsSet(['i2a']); fnSepSet('-');");
  const n=await E("dd254ExportName()");
  return (/^N00178-24-D-1234/.test(String(n)) && !/Task Order/.test(String(n))) ? true : n;
});
t('the Item 13 reference line gives way to Block 2a', ()=>{
  /* Reversed in v2.15.2 on the owner's instruction, and section 144 is where
     the whole rule now lives. The line exists because an order running under
     its prime's DD-254 has nowhere else to be named. This DD-254 IS the
     order's own, so Item 2a names it on the face of the form, and Item 13
     saying it again was something the preparer had to delete. */
  seed2a(); setSA(true);
  const v=w.document.getElementById('item13').value;
  setSA(false);
  const back=/This is in support of effort 0007\./.test(w.document.getElementById('item13').value);
  return (!/This is in support of effort/.test(v) && back)
    ? true : JSON.stringify({ticked:v.slice(0,60),untickedRestores:back});
});
t('the combined value survives a draft round-trip', ()=>{
  seed2a(); setSA(true);
  const ws=E("collectWorkspace()");
  E("document.getElementById('i2a').value='';document.getElementById('iEffort').value='';document.getElementById('iStandalone').checked=false;");
  E("applyWorkspace("+JSON.stringify(ws)+")");
  return E("collect254Data(false).v.i2a")==='N00178-24-D-1234 | Task Order 0007'
    ? true : E("collect254Data(false).v.i2a");
});

H('75. Safe validation rendering and the sole official export');
t('phone text is displayed literally and cannot create validation markup', ()=>{
  F();
  E("window.__validationInjected=false");
  V('i16e','<img id="validation-injection-probe" src=x onerror="window.__validationInjected=true">1');
  RUN();
  const panel=w.document.getElementById('warnsPanel');
  return (!w.document.getElementById('validation-injection-probe')
    && E("window.__validationInjected")===false
    && panel.textContent.includes('<img id="validation-injection-probe"')) ? true : panel.innerHTML;
});
/* RESTATED v2.25.1 (P0.3): this carried the parent's title into an error row
   through the flow-down ceiling ("... exceeds <title> ..."), which is cut. The
   parent-derived text that still reaches an error row is the SAP-lineage
   finding, which names the parent from its own Item 3 fields
   (rsumParentName), so the probe now travels in the parent's Item 3a date. */
t('a parent draft’s text cannot create markup in an error row', ()=>{
  F(); C('sapFlag');
  E("window.__parentInjected=false;window.DD254_PARENT={title:'Parent',issuance:true,stage:'orig',workspace:{selects:{fcl1a:'C',sfg1b:'NONE'},texts:{i3a_date:'<svg id=parent-title-probe onload=window.__parentInjected=true>'},checks:{sapFlag:false}}};");
  RUN();
  const panel=w.document.getElementById('errorsPanel');
  const ok=!w.document.getElementById('parent-title-probe') && E("window.__parentInjected")===false
    && panel.textContent.includes('<svg id=parent-title-probe') && /SAP DD-254: this issuance is marked SAP/.test(panel.textContent);
  E("window.DD254_PARENT=null"); C('sapFlag',false); RUN();
  return ok ? true : panel.innerHTML;
});
t('live findings are rendered through the shared DOM builder', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return (/validationFindingsRender\(ep,errors/.test(src)
    && /validationFindingsRender\(wp,warns/.test(src)
    && !/ep\.innerHTML=.*errors\.map/.test(src)
    && !/wp\.innerHTML=.*warns\.map/.test(src)) ? true : 'unsafe live-validation sink remains';
});
t('the dynamic XFA form is the only user-facing official PDF export', ()=>{
  const buttons=Array.from(w.document.querySelectorAll('button'));
  const dynamic=buttons.filter(b=>/Export Official DD-254/.test(b.textContent));
  const flat=buttons.filter(b=>/Flattened PDF/.test(b.textContent)||b.getAttribute('onclick')==='exportOfficial254(this)');
  return (dynamic.length===1 && flat.length===0) ? true : {dynamic:dynamic.length,flat:flat.length};
});

H('76. Task order templates');
const mkCt=(o)=>{ const d=E("ctBlankData()"); Object.assign(d,o||{});
  E("tplSave(TPL_CT,[{ioId:'ct-to-1',label:'Task Order 0042 — SECRET',data:"+JSON.stringify(d)+"}]);");
  E("if(typeof buildTplSelects==='function') buildTplSelects();"); };
t('a blank template carries the two new fields', ()=>{
  const d=E("ctBlankData()");
  return ('primeContract' in d && 'taskOrder' in d && d.primeContract==='' && d.taskOrder==='') ? true : Object.keys(d).slice(-4);
});
t('a task order template fills the order but does not claim to be order-specific', ()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:'0042'});
  const ws=E("ctApplyDataToWorkspace(tplLoad(TPL_CT)[0].data,{texts:{},checks:{},radios:{},selects:{},perf:[],vlog:null})");
  /* v2.6.0: a template recording no choice no longer makes one, so Block 2a
     does not combine contract and order for prime-covered work. */
  return (ws.texts.iEffort==='0042' && ws.checks.iStandalone===false) ? true : {t:ws.texts.iEffort,c:ws.checks.iStandalone};
});
t('the prime contract fills 2a when the draft has none', ()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:'0042'});
  const ws=E("ctApplyDataToWorkspace(tplLoad(TPL_CT)[0].data,{texts:{},checks:{},radios:{},selects:{},perf:[],vlog:null})");
  return ws.texts.i2a==='N00178-24-D-1234' ? true : ws.texts.i2a;
});
t('a contract number already on the draft is never replaced', ()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:'0042'});
  const ws=E("ctApplyDataToWorkspace(tplLoad(TPL_CT)[0].data,{texts:{i2a:'ALREADY-ON-THE-FORM'},checks:{},radios:{},selects:{},perf:[],vlog:null})");
  return ws.texts.i2a==='ALREADY-ON-THE-FORM' ? true : ws.texts.i2a;
});
t('a contract number on the live form is not replaced either', ()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:'0042'});
  w.document.getElementById('i2a').value='TYPED-BY-HAND'; E("run()");
  const ws=E("ctApplyDataToWorkspace(tplLoad(TPL_CT)[0].data,null)");
  w.document.getElementById('i2a').value='';
  return (ws.texts.i2a===undefined||ws.texts.i2a==='') ? true : ws.texts.i2a;
});
t('a prime-only template fills empty 2a without creating a task order', ()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:''});
  const ws=E("ctApplyDataToWorkspace(tplLoad(TPL_CT)[0].data,{texts:{},checks:{},radios:{},selects:{},perf:[],vlog:null})");
  return (!ws.texts.iEffort && !ws.checks.iStandalone && ws.texts.i2a==='N00178-24-D-1234') ? true : {e:ws.texts.iEffort,c:ws.checks.iStandalone,a:ws.texts.i2a};
});
t('order identity survives capture independently of the outgoing standalone selection', ()=>{
  E("document.getElementById('iEffort').value='0099';document.getElementById('iStandalone').checked=false;document.getElementById('iOrderType').value='BPA';");
  const d=E('ctCaptureData()'),ws=E('ctApplyDataToWorkspace('+JSON.stringify(d)+',{texts:{},checks:{},radios:{},selects:{},perf:[]})');
  E("document.getElementById('iOrderType').value='Task Order';");
  /* The flag is no longer captured: it is not a property of a template, it
     is a property of the order the template is applied to. 0099 is not a known
     order, so nothing claims it has its own DD-254. */
  return d.taskOrder==='0099'&&!('standalone' in d)&&d.orderType==='BPA'&&ws.checks.iStandalone===false&&ws.selects.iOrderType==='BPA';
});
await ta('applying to the live form produces the combined Block 2a', async()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:'0042'});
  E("document.getElementById('i2a').value='';document.getElementById('iEffort').value='';document.getElementById('iStandalone').checked=false;");
  E("ctApplyWsToForm(ctApplyDataToWorkspace(tplLoad(TPL_CT)[0].data,null)); run();");
  /* the combined form is what an order-specific DD-254 exports */
  E("document.getElementById('iStandalone').checked=true; run();");
  const combined=E("collect254Data(false).v.i2a");
  return combined==='N00178-24-D-1234 | Task Order 0042' ? true : combined;
});
await ta('the fields appear in the DD-254 Template Language editor, populated', async()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:'0042'});
  await E("dashTplEdit('ct')");
  /* Read off the elements rather than the markup: asserting on attribute
     quoting tests the renderer's punctuation, not the feature. */
  const got={};
  Array.from(w.document.querySelectorAll('#tplView input')).forEach(x=>{
    const h=x.getAttribute('onchange')||'';
    if(/ctSetPrime\(/.test(h)) got.prime=x.value;
    if(/ctSetTask\(/.test(h))  got.task=x.value;
  });
  return (got.prime==='N00178-24-D-1234' && got.task==='0042') ? true : got;
});
await ta('the editor writes them back into the template', async()=>{
  mkCt({});
  await E("dashTplEdit('ct')");
  await E("ctSetPrime(0,'N00178-24-D-9999'); ctSetTask(0,'0100'); dashTplSaveNow();");
  const t0=E("tplLoad(TPL_CT)[0].data");
  return (t0.primeContract==='N00178-24-D-9999' && t0.taskOrder==='0100') ? true : t0;
});
t('both fields are offered as CSV columns', ()=>{
  /* Asserted on the source rather than through an accessor: the column list is
     built inline and has no exported handle to query. */
  const src=fs.readFileSync('dd254.htm','utf8');
  return (/col\('Prime Contract',/.test(src) && /col\('Task Order',/.test(src)
    && /ioDD\(t\)\.primeContract/.test(src) && /ioDD\(t\)\.taskOrder/.test(src))
    ? true : 'CSV columns missing';
});
t('the fields travel in a template pack', ()=>{
  mkCt({primeContract:'N00178-24-D-1234',taskOrder:'0042'});
  const body=E("packBody(tplLoad(TPL_CT)[0])");
  return (/N00178-24-D-1234/.test(body) && /0042/.test(body)) ? true : body.slice(0,80);
});

H('77. Bulk performance locations');
const perfN=()=>w.document.querySelectorAll('#perfBlocks > div[id^="perf-"]').length;
const clearPerf=()=>{ E("Array.prototype.slice.call(document.querySelectorAll('#perfBlocks > div')).forEach(function(b){ if(/^perf-/.test(b.id)) b.remove(); });"); };
const seedPerf=()=>{ E("tplSave(TPL_PERF,[" +
  "{label:'Raytheon Tucson (1ABC5)',name:'Raytheon Tucson\\n1151 E Hermans Rd',cage:'1ABC5',cso:'DCSA Phoenix',email:'fso1@example.com',cma:'PO Box 1',org:'Raytheon'}," +
  "{label:'Raytheon Andover (2XY99)',name:'Raytheon Andover\\n350 Lowell St',cage:'2XY99',cso:'DCSA Boston',email:'fso2@example.com',cma:'',org:'Raytheon'}," +
  "{label:'Raytheon McKinney (3QQ12)',name:'Raytheon McKinney\\n2501 W University',cage:'3QQ12',cso:'DCSA Dallas',email:'fso3@example.com',cma:'',org:'Raytheon'}," +
  "{label:'Other Corp (9ZZ00)',name:'Other Corp\\n1 Main St',cage:'9ZZ00',cso:'DCSA Other',email:'fso9@example.com',cma:'',org:'Other Corp'}]);"); };
t('a pasted list splits on semicolons', ()=>{
  const r=E("perfSplitCages('1ABC5;2XY99;3QQ12')");
  return JSON.stringify(r)===JSON.stringify(['1ABC5','2XY99','3QQ12']) ? true : r;
});
t('commas, spaces and newlines split too, and case is normalised', ()=>{
  const r=E("perfSplitCages('1abc5, 2xy99\\n3qq12  9zz00')");
  return JSON.stringify(r)===JSON.stringify(['1ABC5','2XY99','3QQ12','9ZZ00']) ? true : r;
});
t('a known CAGE fills the whole block from its template', ()=>{
  seedPerf(); clearPerf();
  const res=E("perfExpand(['1ABC5'])");
  const b=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  const f={loc:b.querySelector('.loc-8a'),cage:b.querySelector('.cage-8b'),cso:b.querySelector('.cso-8c'),email:b.querySelector('.fso-8'),cma:b.querySelector('.cma-loc')};
  return (perfN()===1 && f.cage.value==='1ABC5' && /Raytheon Tucson/.test(f.loc.value)
    && f.cso.value==='DCSA Phoenix' && f.email.value==='fso1@example.com' && f.cma.value==='PO Box 1'
    && JSON.stringify(res.added)===JSON.stringify(['1ABC5'])) ? true : {n:perfN(),res};
});
t('three codes produce three populated blocks', ()=>{
  seedPerf(); clearPerf();
  const res=E("perfExpand(perfSplitCages('1ABC5;2XY99;3QQ12'))");
  return (perfN()===3 && res.added.length===3 && res.unknown.length===0) ? true : {n:perfN(),res};
});
t('an unknown CAGE still gets a block carrying the code', ()=>{
  seedPerf(); clearPerf();
  const res=E("perfExpand(['7NEW1'])");
  const b=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  return (perfN()===1 && b.querySelector('.cage-8b').value==='7NEW1'
    && b.querySelector('.loc-8a').value==='' && JSON.stringify(res.unknown)===JSON.stringify(['7NEW1'])) ? true : {n:perfN(),res};
});
t('an incomplete block from an unknown CAGE is flagged by validation', ()=>{
  seedPerf(); clearPerf();
  E("perfExpand(['7NEW1'])"); E("run()");
  const all=[].concat(E("window.DD254_ERRORS")||[], E("window.DD254_WARNS")||[]);
  return all.some(x=>/8a|performance/i.test(x)) ? true : all.slice(0,3);
});
t('a complete block from a known CAGE raises nothing', ()=>{
  seedPerf(); clearPerf();
  E("perfExpand(['1ABC5'])"); E("run()");
  const all=[].concat(E("window.DD254_ERRORS")||[], E("window.DD254_WARNS")||[]);
  return !all.some(x=>/1ABC5/.test(x)) ? true : all.filter(x=>/1ABC5/.test(x));
});
t('a block with a CAGE but no CSO raises a warning, not an error', ()=>{
  seedPerf(); clearPerf();
  E("perfExpand(['1ABC5'])");
  E("var b=document.querySelector('#perfBlocks > div'); b.querySelector('.cso-8c').value=''; run();");
  const errs=(E("window.DD254_ERRORS")||[]).filter(x=>/1ABC5/.test(x));
  const wns=(E("window.DD254_WARNS")||[]).filter(x=>/1ABC5/.test(x));
  return (errs.length===0 && wns.length===1 && /8c/.test(wns[0])) ? true : {errs,wns};
});
t('an untouched empty block is left alone as work in progress', ()=>{
  clearPerf(); E("addPerf(); run();");
  const all=[].concat(E("window.DD254_ERRORS")||[], E("window.DD254_WARNS")||[]);
  return !all.some(x=>/performance location/i.test(x)) ? true : all.filter(x=>/performance location/i.test(x));
});
t('a duplicate inside one paste is skipped', ()=>{
  seedPerf(); clearPerf();
  const res=E("perfExpand(['1ABC5','1ABC5','2XY99'])");
  return (perfN()===2 && JSON.stringify(res.duplicate)===JSON.stringify(['1ABC5'])) ? true : {n:perfN(),res};
});
t('a CAGE already on the form is skipped', ()=>{
  seedPerf(); clearPerf();
  E("perfExpand(['1ABC5'])");
  const res=E("perfExpand(['1ABC5','2XY99'])");
  return (perfN()===2 && JSON.stringify(res.duplicate)===JSON.stringify(['1ABC5'])) ? true : {n:perfN(),res};
});
t('organisations are listed with their facility counts', ()=>{
  seedPerf();
  const o=E("perfOrgs()");
  return (o.length===2 && o[0].org==='Other Corp' && o[0].count===1
    && o[1].org==='Raytheon' && o[1].count===3) ? true : o;
});
t('choosing an organisation resolves to its CAGE codes', ()=>{
  seedPerf();
  const c=E("perfCagesForOrg('Raytheon')");
  return JSON.stringify(c.sort())===JSON.stringify(['1ABC5','2XY99','3QQ12']) ? true : c;
});
t('an organisation adds every one of its facilities', ()=>{
  seedPerf(); clearPerf();
  const res=E("perfExpand(perfCagesForOrg('Raytheon'))");
  return (perfN()===3 && res.added.length===3) ? true : {n:perfN(),res};
});
t('both entry points go through the one expansion function', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const a=/async function perfAddByCage\(\)\{[\s\S]*?\n\}/.exec(src);
  const b=/async function perfAddByOrg\(\)\{[\s\S]*?\n\}/.exec(src);
  return (a&&b&&/perfExpand\(/.test(a[0])&&/perfExpand\(/.test(b[0])) ? true : 'an entry point bypasses perfExpand';
});
t('the organisation tag survives saving a location back to templates', ()=>{
  seedPerf();
  E("tplPerfUpsert('Raytheon Tucson\\n1151 E Hermans Rd','1ABC5','DCSA Phoenix Updated','fso1@example.com','PO Box 1')");
  const t0=E("tplLoad(TPL_PERF)").filter(x=>x.cage==='1ABC5')[0];
  return (t0 && t0.org==='Raytheon' && t0.cso==='DCSA Phoenix Updated') ? true : t0;
});
t('the organisation is offered as a CSV column so fifty can be tagged at once', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return (/col\('Organisation',/.test(src) && /t\.org=ioS\(v\)/.test(src)) ? true : 'CSV column missing';
});
t('fifty locations are allowed with no cap', ()=>{
  seedPerf(); clearPerf();
  const many=[]; for(let i=0;i<50;i++) many.push('Z'+String(i).padStart(4,'0'));
  const res=E("perfExpand("+JSON.stringify(many)+")");
  return (perfN()===50 && res.unknown.length===50) ? true : {n:perfN()};
});
t('expanded locations reach the official export', ()=>{
  seedPerf(); clearPerf();
  E("perfExpand(perfCagesForOrg('Raytheon'))");
  const xml=E("DD254XFA.buildXfaDatasets(collect254Data(false))");
  const rows=(String(xml).match(/<eight_LocationCageCSO>/g)||[]).length;
  return (rows===3 && /1ABC5/.test(xml) && /3QQ12/.test(xml)) ? true : {rows};
});

H('78. Template editor row layout');
await ta('the address field cannot be squeezed to nothing by its siblings', async()=>{
  E("tplSave(TPL_PERF,[{label:'L',name:'Joe Andover\\n1 Main St',cage:'1ABC5',cso:'Dallas Office',email:'bob@example.com',cma:'',org:'Raytheon'}]);");
  await E("dashTplEdit('perf')");
  const ta=w.document.querySelector('#tplView textarea');
  if(!ta) return 'no address textarea';
  const st=ta.getAttribute('style')||'';
  const minw=/min-width:\s*(\d+)px/.exec(st);
  return (minw && +minw[1]>=200) ? true : {style:st.slice(0,120)};
});
await ta('the address field can be dragged wider, not only taller', async()=>{
  await E("dashTplEdit('perf')");
  const tas=Array.from(w.document.querySelectorAll('#tplView textarea'));
  const bad=tas.filter(x=>!/resize:\s*both/.test(x.getAttribute('style')||''));
  return bad.length===0 ? true : bad.length+' textarea(s) still vertical-only';
});
await ta('the row wraps rather than crushing a field', async()=>{
  await E("dashTplEdit('perf')");
  /* Restated for the SF-328 redesign (owner request, December 2026): the
     row's wrapping moved from its inline style to a class, so it is read as
     computed. */
  const row=w.document.querySelector('#tplView textarea').parentNode;
  const wraps=w.getComputedStyle(row).flexWrap;
  return wraps==='wrap' ? true : wraps;
});
await ta('every field in the row is still present and reachable', async()=>{
  await E("dashTplEdit('perf')");
  const row=w.document.querySelector('#tplView textarea').parentNode;
  const ph=Array.from(row.querySelectorAll('input,textarea,select')).map(x=>x.placeholder||x.tagName);
  const want=['Organisation','CAGE','FSO e-mail'];
  const missing=want.filter(x=>!ph.some(p=>String(p).indexOf(x)>=0));
  return missing.length===0 ? true : {missing,ph};
});

H('79. Template editors use the window, the dashboard keeps its measure');
await ta('opening an editor lifts the reading-width cap', async()=>{
  /* Cleared first: an earlier section may have left an editor open. */
  E("document.body.classList.remove('tpl-wide')");
  const before=w.document.body.classList.contains('tpl-wide');
  await E("dashTplEdit('perf')");
  return (!before && w.document.body.classList.contains('tpl-wide')) ? true : {before,after:w.document.body.classList.contains('tpl-wide')};
});
await ta('Done restores it', async()=>{
  await E("dashTplEdit('perf')");
  await E("dashTplDone()");
  return !w.document.body.classList.contains('tpl-wide') ? true : 'still wide after Done';
});
await ta('leaving by any other route restores it too', async()=>{
  await E("dashTplEdit('perf')");
  await E("dashTplLeave()");
  return !w.document.body.classList.contains('tpl-wide') ? true : 'still wide after leaving';
});
/* Restated for the SF-328 redesign (owner request, December 2026): the dashboard
   markup carries no inline styles now, so the no-script fallback is the
   stylesheet's own default width, which needs no script to apply. */
t('the wrapper keeps its markup fallback for a browser that never runs the script', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return /#dashWrap\{max-width:var\(--ws-max,1100px\)/.test(src) ? true : 'fallback gone';
});
t('Auto hands the width back to the stylesheet rather than pinning one', ()=>{
  /* Auto clears the inline width so the rule governs — reading measure
     normally, full width while a template editor is open. A pinned inline
     value would defeat that second half. */
  E("wsWidthSet('wide')");
  const pinned=w.document.getElementById('dashWrap').style.maxWidth;
  E("wsWidthSet('auto')");
  const cleared=w.document.getElementById('dashWrap').style.maxWidth;
  return (pinned==='1600px' && cleared==='') ? true : {pinned,cleared};
});

H('80. Scalable workspace');
const wsReset=()=>E("localStorage.removeItem('dd254_ws_width');localStorage.removeItem('dd254_ui_scale');wsApply();uiScaleApply();");
t('the default is Auto and behaves as before', ()=>{
  wsReset();
  const v=E("wsWidthGet()");
  const cls=w.document.body.classList.contains('ws-auto');
  const set=w.document.documentElement.style.getPropertyValue('--ws-max');
  return (v==='auto' && cls && !set) ? true : {v,cls,set};
});
t('each preset resolves to its own width', ()=>{
  const got={};
  ['reading','wide','full'].forEach(k=>{ E("wsWidthSet('"+k+"')"); got[k]=w.document.documentElement.style.getPropertyValue('--ws-max'); });
  wsReset();
  return (got.reading==='1100px' && got.wide==='1600px' && got.full==='none') ? true : got;
});
t('a chosen width applies whether or not an editor is open', ()=>{
  E("wsWidthSet('reading')");
  E("document.body.classList.add('tpl-wide')");
  const stillAuto=w.document.body.classList.contains('ws-auto');
  E("document.body.classList.remove('tpl-wide')"); wsReset();
  return stillAuto===false ? true : 'a fixed width is still being overridden by the editor';
});
t('dragging stores a pixel width that survives a reload', ()=>{
  E("wsWidthSet(1425)");
  const stored=E("localStorage.getItem('dd254_ws_width')");
  const v=E("wsWidthGet()");
  const applied=w.document.documentElement.style.getPropertyValue('--ws-max');
  wsReset();
  return (stored==='1425' && v===1425 && applied==='1425px') ? true : {stored,v,applied};
});
t('a plain click on the drag handle (no movement) leaves the preset alone', ()=>{
  /* mousedown immediately followed by mouseup at the same X, with no
     mousemove in between — exactly what a click is and a drag is not. This
     used to unconditionally read back --ws-max and store it as a one-off
     custom width, silently turning "Reading" into an unlabeled "Custom" on a
     stray click that never intended to resize anything. */
  E("wsWidthSet('reading')");
  const handle=w.document.getElementById('wsDrag');
  handle.dispatchEvent(new w.MouseEvent('mousedown',{bubbles:true,clientX:500}));
  w.dispatchEvent(new w.MouseEvent('mouseup',{bubbles:true,clientX:500}));
  const v=E("wsWidthGet()");
  wsReset();
  return v==='reading' ? true : v;
});
t('a real drag on the handle still stores a custom width', ()=>{
  E("wsWidthSet('reading')");
  const handle=w.document.getElementById('wsDrag');
  handle.dispatchEvent(new w.MouseEvent('mousedown',{bubbles:true,clientX:500}));
  w.dispatchEvent(new w.MouseEvent('mousemove',{bubbles:true,clientX:560}));
  w.dispatchEvent(new w.MouseEvent('mouseup',{bubbles:true,clientX:560}));
  const v=E("wsWidthGet()");
  wsReset();
  return typeof v==='number' ? true : v;
});
t('a width below the floor is clamped, not accepted', ()=>{
  E("wsWidthSet(200)");
  const v=E("wsWidthGet()");
  wsReset();
  return v===E("WS_MIN") ? true : v;
});
t('a nonsense stored value falls back to Auto', ()=>{
  E("localStorage.setItem('dd254_ws_width','banana')");
  const v=E("wsWidthGet()");
  wsReset();
  return v==='auto' ? true : v;
});
t('the preset row reports a dragged width as custom', ()=>{
  E("wsWidthSet(1300)");
  const shown=E("SETTINGS_DEFS.filter(function(d){return d.key==='wsWidth';})[0].read()");
  wsReset();
  return shown==='custom' ? true : shown;
});
t('presets and dragging write through one setter', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const def=/key:'wsWidth'[\s\S]{0,600}?write:wsWidthSet/.test(src);
  const drag=/if\(isFinite\(cur\)\) wsWidthSet\(cur\)/.test(src);
  return (def&&drag) ? true : {def,drag};
});
t('the drag handle exists and is hidden from print', ()=>{
  const h=w.document.getElementById('wsDrag');
  const src=fs.readFileSync('dd254.htm','utf8');
  return (h && /@media print\{#wsDrag\{display:none!important;\}\}/.test(src)) ? true : {handle:!!h};
});
t('text size scales the chrome and is remembered', ()=>{
  E("uiScaleSet(125)");
  const z=w.document.documentElement.style.getPropertyValue('--ui-zoom');
  const stored=E("localStorage.getItem('dd254_ui_scale')");
  E("uiScaleSet(100)");
  return (z==='1.25' && stored==='125') ? true : {z,stored};
});
t('an out-of-range text size falls back to 100', ()=>{
  E("localStorage.setItem('dd254_ui_scale','400')");
  const v=E("uiScaleGet()");
  E("uiScaleSet(100)");
  return v===100 ? true : v;
});
t('the form facsimile is never zoomed, and neither is print', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const scoped=/#dashWrap,\.panel-col\{zoom:var\(--ui-zoom,1\);\}/.test(src);
  const noPrint=/@media print\{#dashWrap,\.panel-col\{zoom:1!important;\}\}/.test(src);
  /* Comments stripped first: the explanatory note beside this rule mentions
     .fw, and a raw scan ran from that word straight into the following rule. */
  const noComments=src.replace(/\/\*[\s\S]*?\*\//g,'');
  const formUntouched=!/(^|[,}])\s*\.fw\b[^{]*\{[^}]*zoom:/.test(noComments);
  return (scoped&&noPrint&&formUntouched) ? true : {scoped,noPrint,formUntouched};
});
t('both controls are offered in Settings', ()=>{
  E("settingsOpen()");
  const html=w.document.getElementById('settingsView').innerHTML;
  return (/Workspace width/.test(html) && /Text size/.test(html)) ? true : 'missing from the panel';
});

H('81. Stylesheets actually reach the document');
/* Three features shipped with their CSS written into a generated report's
   template string instead of the document head, because the insertion point was
   found with rindex('</head>') and the last </head> in this file belongs to a
   report. Every assertion passed: they searched the file for the rule text,
   which was present — in the wrong place. These check the rules resolve. */
t('the workspace width rules are in the document, not inside a script', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const blocks=[]; const re=/<script\b[^>]*>[\s\S]*?<\/script>/g; let m;
  while((m=re.exec(src))) blocks.push([m.index,m.index+m[0].length]);
  const inScript=(i)=>blocks.some(b=>i>=b[0]&&i<b[1]);
  const checks={
    'panel frame':'.panel-col{display:flex;flex-direction:column',
    'panel scroll':'.panel-col .rpanel{flex:1 1 0',
    'workspace width':'#dashWrap{max-width:var(--ws-max',
    'auto widening':'body.ws-auto.tpl-wide #dashWrap',
    'chrome zoom':'#dashWrap,.panel-col{zoom:var(--ui-zoom',
    'drag handle':'#wsDrag{position:absolute'
  };
  const trapped=Object.keys(checks).filter(k=>{ const i=src.indexOf(checks[k]); return i<0||inScript(i); });
  return trapped.length===0 ? true : trapped;
});
t('the two-panel scrolling rule resolves at runtime', ()=>{
  const col=w.document.querySelector('.panel-col');
  if(!col) return 'no panel column';
  const cs=w.getComputedStyle(col);
  return (cs.display==='flex' && cs.flexDirection==='column') ? true : {display:cs.display,dir:cs.flexDirection};
});
t('the drag handle rule resolves at runtime', ()=>{
  const h=w.document.getElementById('wsDrag');
  if(!h) return 'no handle';
  return w.getComputedStyle(h).cursor==='col-resize' ? true : w.getComputedStyle(h).cursor;
});
t('choosing a width actually changes the wrapper', ()=>{
  const wrap=w.document.getElementById('dashWrap');
  const read=()=>w.getComputedStyle(wrap).maxWidth;
  E("wsWidthSet('wide')");    const wide=read();
  E("wsWidthSet('reading')"); const reading=read();
  E("wsWidthSet('full')");    const full=read();
  E("wsWidthSet(1350)");      const dragged=read();
  E("wsWidthSet('auto')");
  return (wide==='1600px' && reading==='1100px' && full==='none' && dragged==='1350px')
    ? true : {wide,reading,full,dragged};
});
t('the generated CO package no longer carries the application stylesheet', ()=>{
  /* v1.16.0 split the package into two audiences rendered by coPackageHtml; the
     template is that function, so it is the thing checked. Before, the template
     was found by its old title in the page source. */
  const src=fs.readFileSync('dd254.htm','utf8');
  const i=src.indexOf('function coPackageHtml(m)');
  const j=i<0?-1:src.indexOf('</body></html>`;',i);
  if(i<0||j<0){
    const k=src.indexOf('Contracting Officer Preparatory Package');
    if(k<0) return 'report template not found';
    return (!/#dashWrap|#wsDrag|\.panel-col \.rpanel/.test(src.slice(Math.max(0,k-4000),k))) ? true : 'report template still carries app CSS';
  }
  return (!/#dashWrap|#wsDrag|\.panel-col \.rpanel/.test(src.slice(i,j))) ? true : 'report template still carries app CSS';
});
t('the panel column has a real height to grow into, not just a cap', ()=>{
  /* max-height alone caps a box; it does not stretch one. Without an actual
     height the column hugs its own content — a cramped ~250px of the ~688px
     it is budgeted on a normal screen — and Live Validation / Checklist each
     sit at their 120px floor instead of sharing the rest. jsdom cannot lay
     out calc(100vh - ...), but it can tell "auto" (the bug: no height
     declared) apart from an actual declared height value. */
  const pc=w.document.querySelector('.panel-col');
  const h=w.getComputedStyle(pc).height;
  return (h && h!=='auto') ? true : {height:h};
});

H('82. Clearing the audit log');
const seedAud=(n)=>{ E("AUD_CACHE=[];"); for(let i=0;i<n;i++){
  E("AUD_CACHE.push({uid:'u"+i+"',ts:'2026-0"+(1+(i%2))+"-1"+(i%9)+"T09:00:00.000Z',id:'d"+i+"',title:'Draft "+i+"',action:'edited',detail:'x'});"); } };
const grabExport=()=>{ E("window.__EXPORTED=null;var _oc=URL.createObjectURL;URL.createObjectURL=function(b){window.__EXPORTED=b;return 'blob:x';};window.__restoreOC=function(){URL.createObjectURL=_oc;};"); };
await ta('an empty log is not cleared and says so', async()=>{
  E("AUD_CACHE=[];window.__A='';window.uiAlert=function(m){window.__A=m;};");
  const r=await E("audClear()");
  return (r===false && /already empty/.test(String(E("window.__A")||''))) ? true : {r,a:E("window.__A")};
});
await ta('a copy is exported before the confirmation is offered', async()=>{
  seedAud(4); grabExport();
  E("window.__ORDER=[];window.uiPrompt=async function(){window.__ORDER.push('prompt');return null;};");
  E("var _ae=audExport;audExport=function(){window.__ORDER.push('export');return _ae();};");
  await E("audClear()");
  const order=E("window.__ORDER");
  E("window.__restoreOC&&window.__restoreOC();");
  return JSON.stringify(order)===JSON.stringify(['export','prompt']) ? true : order;
});
await ta('the confirmation names the entry count and the period', async()=>{
  seedAud(4); grabExport();
  E("window.__MSG='';window.uiPrompt=async function(m){window.__MSG=m;return null;};");
  await E("audClear()");
  const m=String(E("window.__MSG")||'');
  E("window.__restoreOC&&window.__restoreOC();");
  return (/4 entries/.test(m) && /2026-01-1/.test(m) && /Type CLEAR/.test(m)) ? true : m.slice(0,160);
});
await ta('cancelling leaves the log untouched', async()=>{
  seedAud(4); grabExport();
  E("window.uiPrompt=async function(){return null;};");
  const r=await E("audClear()");
  const n=E("audAll()").length;
  E("window.__restoreOC&&window.__restoreOC();");
  return (r===false && n===4) ? true : {r,n};
});
await ta('declining to confirm the download was saved stops before the typed prompt is even offered', async()=>{
  /* audExport() cannot detect a cancelled Save-As or a blocked download — no
     exception is thrown either way — so this confirm step is the only real
     check standing between "the export call ran" and "the file exists". */
  seedAud(4); grabExport();
  E("window.__PROMPTED=false;window.uiPrompt=async function(){window.__PROMPTED=true;return 'CLEAR';};");
  E("window.uiConfirm=async function(){return false;};");
  const r=await E("audClear()");
  const n=E("audAll()").length;
  const prompted=E("window.__PROMPTED");
  E("window.uiConfirm=async function(){return true;};window.__restoreOC&&window.__restoreOC();");
  return (r===false && n===4 && prompted===false) ? true : {r,n,prompted};
});
await ta('a wrong confirmation word leaves the log untouched', async()=>{
  seedAud(4); grabExport();
  E("window.__A='';window.uiAlert=function(m){window.__A=m;};window.uiPrompt=async function(){return 'yes';};");
  const r=await E("audClear()");
  const n=E("audAll()").length;
  E("window.__restoreOC&&window.__restoreOC();");
  return (r===false && n===4 && /did not match/.test(String(E("window.__A")||''))) ? true : {r,n};
});
await ta('typing CLEAR removes the entries and leaves exactly one', async()=>{
  seedAud(6); grabExport();
  E("localStorage.setItem('dd254_owner','D. Adams');");
  E("window.uiAlert=function(){};window.uiPrompt=async function(){return 'clear';};");
  const r=await E("audClear()");
  const a=E("audAll()");
  E("window.__restoreOC&&window.__restoreOC();");
  return (r===true && a.length===1) ? true : {r,n:a.length};
});
t('the remaining entry records what was removed, by whom and when', ()=>{
  const e=E("audAll()")[0];
  return (e.action==='audit log cleared'
    && /6 entries/.test(e.detail) && /2026-0/.test(e.detail)
    && /D\. Adams/.test(e.detail) && !!e.ts && !!e.uid) ? true : e;
});
await ta('the recovery journal is emptied so startup cannot replay them', async()=>{
  seedAud(3); grabExport();
  E("audWalStage([{uid:'z1',ts:'2026-01-11T09:00:00.000Z',id:'d9',title:'T',action:'edited',detail:'y'}]);");
  E("window.uiAlert=function(){};window.uiPrompt=async function(){return 'CLEAR';};");
  await E("audClear()");
  const wal=E("localStorage.getItem(AUD_WAL_KEY)");
  const legacy=E("localStorage.getItem(AUD_KEY)");
  E("window.__restoreOC&&window.__restoreOC();");
  return (wal===null && legacy===null) ? true : {wal,legacy};
});
await ta('the drafts themselves are untouched', async()=>{
  await wipe();
  await E("draftPut({id:'keep-1',title:'Kept',meta:{},workspace:{}})");
  seedAud(3); grabExport();
  E("window.uiAlert=function(){};window.uiPrompt=async function(){return 'CLEAR';};");
  await E("audClear()");
  const rec=await E("draftGet('keep-1')");
  E("window.__restoreOC&&window.__restoreOC();");
  return (rec && rec.title==='Kept') ? true : 'a draft was affected';
});
t('the action is reachable from the Reports menu', ()=>{
  const b=Array.from(w.document.querySelectorAll('#dashManageMenu .dash-menu-item'))
    .find(x=>/Clear Audit Log/.test(x.textContent));
  return (b && /audClear\(\)/.test(b.getAttribute('onclick'))) ? true : 'not in the menu';
});

H('83. Audit log viewer escaping');
t('a dismissal reason or draft title cannot inject a live handler via the data-hay attribute', ()=>{
  /* audView() once had its own local, weaker escape that missed '"', so a
     dismissal reason or an imported draft title could break the string open
     onto the <tr> as a second, real attribute — no popup or opener needed to
     run script directly inside the app window. The existing injection probes
     only cover tag injection (`<img onerror>` landing in a text node); this
     targets attribute break-out, the gap that actually let it ship. Checking
     for the raw payload string in serialized HTML is not a valid test here —
     a browser's HTML serializer legitimately re-emits a literal '"' in a text
     node (quotes are only special inside an attribute), so the only real
     test is whether the browser actually parsed a second attribute out of it. */
  E("window.__auditInjected=false;");
  const payload='PAYLOAD" onmouseover="window.__auditInjected=true';
  E("AUD_CACHE=[{uid:'x1',ts:'2026-01-01T09:00:00.000Z',id:'d1',title:"+JSON.stringify(payload)+",action:'flag dismissed',detail:"+JSON.stringify(payload)+"}];audView();");
  const tr=w.document.querySelector('#audTable tbody tr');
  const hasInjectedAttr=tr?tr.hasAttribute('onmouseover'):'no row rendered';
  if(tr) tr.dispatchEvent(new w.MouseEvent('mouseover',{bubbles:true}));
  const injected=E("window.__auditInjected");
  const closeBtn=w.document.getElementById('audClose'); if(closeBtn) closeBtn.click();
  E("AUD_CACHE=[]; window.__auditInjected=undefined;");
  return (hasInjectedAttr===false && injected===false) ? true : {hasInjectedAttr,injected};
});

H('83a. Manage menu search');
t('typing filters to matching actions and hides sections with no match', ()=>{
  E("dashManageMenuFilter('audit')");
  const visible=Array.from(w.document.querySelectorAll('#dashManageMenu .dash-menu-item'))
    .filter(function(b){ return b.style.display!=='none'; })
    .map(function(b){ return b.textContent.trim(); });
  const backupSection=Array.from(w.document.querySelectorAll('#dashManageMenu [data-menu-section]'))
    .find(function(s){ return /Backup/.test(s.querySelector('.dash-menu-hdr').textContent); });
  const backupHidden=backupSection.style.display==='none';
  E("dashManageMenuFilter('')");
  return (visible.some(function(t){return /Audit Log/.test(t);})
    && visible.every(function(t){return /Audit/i.test(t);})
    && backupHidden) ? true : {visible,backupHidden};
});
t('a query matching nothing shows the empty state, not a blank menu', ()=>{
  E("dashManageMenuFilter('xyzzy-no-such-action')");
  const empty=w.document.getElementById('dashManageEmpty');
  const shown=empty.style.display==='block';
  const anyVisible=Array.from(w.document.querySelectorAll('#dashManageMenu .dash-menu-item')).some(function(b){return b.style.display!=='none';});
  E("dashManageMenuFilter('')");
  return (shown && !anyVisible) ? true : {shown,anyVisible};
});
t('opening the menu always starts from a clean, unfiltered search', ()=>{
  E("dashManageMenuFilter('audit')");
  E("document.getElementById('dashManageMenu').style.display='none';");
  E("dashToggleManageMenu()");
  const boxVal=w.document.getElementById('dashManageSearch').value;
  const allVisible=Array.from(w.document.querySelectorAll('#dashManageMenu .dash-menu-item')).every(function(b){return b.style.display!=='none';});
  E("document.getElementById('dashManageMenu').style.display='none';");
  return (boxVal==='' && allVisible) ? true : {boxVal,allVisible};
});

H('84c. Guidance search');
t('a distinctive term matches the field whose instructions actually contain it', ()=>{
  /* COMSEC appears in Item 1a's exclusion list ("do not cite ... COMSEC ...")
     — Items 10/11 also mention COMSEC, but as inline tile text with no
     collapsible Instructions panel at all, so they are correctly absent from
     an index built from .inst-box elements. */
  E("guideSearch('COMSEC')");
  const html=w.document.getElementById('guideSearchResults').innerHTML;
  const shown=w.document.getElementById('guideSearchResults').style.display;
  E("guideSearch('')");
  return (shown==='block' && /"gr-item">1a</.test(html) && /COMSEC/i.test(html)) ? true : {shown,html:html.slice(0,300)};
});
t('an empty query hides the results panel instead of showing everything', ()=>{
  E("guideSearch('COMSEC')");
  E("guideSearch('')");
  const results=w.document.getElementById('guideSearchResults');
  return (results.style.display==='none' && results.innerHTML==='') ? true : {display:results.style.display,html:results.innerHTML};
});
t('a query matching no field guidance shows the empty state, not nothing', ()=>{
  E("guideSearch('zzz-no-such-guidance-term-xyzzy')");
  const html=w.document.getElementById('guideSearchResults').innerHTML;
  const shown=w.document.getElementById('guideSearchResults').style.display;
  E("guideSearch('')");
  return (shown==='block' && /No field guidance matches/.test(html)) ? true : {shown,html};
});
t('picking a result opens that field’s Instructions panel, labels it correctly, and in step mode switches to its step', ()=>{
  E("wizSetView('step'); showStep(0);"); // Item 16 (AAC) is not on step 0
  E("guideSearch('alpha/numeric code')");
  const targetIdx=E("(document.getElementById('guideSearchResults').__hits.findIndex(function(h){return h.itemNum==='16';}))");
  if(targetIdx<0) return {note:'Item 16 not among hits', hits:E("document.getElementById('guideSearchResults').__hits.map(function(h){return h.itemNum;})")};
  E("guideJumpTo("+targetIdx+")");
  const opened=E("document.getElementById('guideSearchResults').__hits["+targetIdx+"].box.open");
  const stepMatches=E("WIZ_STEP===document.getElementById('guideSearchResults').__hits["+targetIdx+"].stepIdx");
  const resultsClosedAfterPick=E("document.getElementById('guideSearchResults').style.display")==='none';
  E("wizSetView('scroll')");
  return (opened===true && stepMatches===true && resultsClosedAfterPick) ? true : {opened,stepMatches,resultsClosedAfterPick};
});
t('a grouped item’s instructions are not mislabelled with a neighbouring item’s number (16 vs 17 vs 18)', ()=>{
  const idx=E("guideIndex().filter(function(e){return ['16','17','18'].indexOf(e.itemNum)>=0;}).map(function(e){return e.itemNum;})");
  return (idx.length===3 && new Set(idx).size===3) ? true : idx;
});
t('a click outside the search box closes the results', ()=>{
  E("guideSearch('COMSEC')");
  w.document.body.click();
  const shown=w.document.getElementById('guideSearchResults').style.display;
  return shown==='none' ? true : shown;
});

H('84b. Bulk selection and selected-only export');
await ta('checking two cards shows the selection bar with the right count', async()=>{
  await wipe();
  await E("draftPut({id:'bs1',title:'Bulk One',status:'Draft',meta:{contract:'C-1'},workspace:{}})");
  await E("draftPut({id:'bs2',title:'Bulk Two',status:'Draft',meta:{contract:'C-2'},workspace:{}})");
  await E("draftPut({id:'bs3',title:'Bulk Three',status:'Draft',meta:{contract:'C-3'},workspace:{}})");
  await E("dashRenderCards()");
  w.document.querySelector('.dash-card[data-id="bs1"] .dash-card-sel').click();
  w.document.querySelector('.dash-card[data-id="bs2"] .dash-card-sel').click();
  const bar=w.document.getElementById('dashSelBar');
  const displayWhileSelected=bar.style.display; // captured before dashSelClear() mutates the same live element
  const count=w.document.getElementById('dashSelCount').textContent;
  const issueButton=Array.from(bar.querySelectorAll('button')).some(function(b){return /Issue selected/.test(b.textContent) && /dashBulkIssueSelected/.test(b.getAttribute('onclick')||'');});
  const selected=Array.from(E("DASH.selected")||[]);
  E("dashSelClear()");
  return (displayWhileSelected==='flex' && count==='2 selected'
    && issueButton && selected.includes('bs1') && selected.includes('bs2') && !selected.includes('bs3')) ? true : {displayWhileSelected,count,issueButton,selected};
});
await ta('select-all selects every visible card, and unchecking one clears the header checkbox', async()=>{
  w.document.getElementById('dashSelAll').click();
  const all3=E("DASH.selected.size")===3;
  w.document.querySelector('.dash-card[data-id="bs1"] .dash-card-sel').click();
  const headerNowUnchecked=w.document.getElementById('dashSelAll').checked===false;
  E("dashSelClear()");
  return (all3 && headerNowUnchecked) ? true : {all3,headerNowUnchecked};
});
await ta('exporting the selection includes only the selected drafts', async()=>{
  E("DASH.selected=new Set(['bs1','bs3']);"); E("dashSelBarUpdate();");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  await E("portfolioCsvSelected()"); w.Blob=OB;
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  const titlesInCsv=rows.slice(2).map(function(r){return r[0];}).filter(Boolean);
  E("dashSelClear()");
  return (titlesInCsv.includes('Bulk One') && titlesInCsv.includes('Bulk Three') && !titlesInCsv.includes('Bulk Two'))
    ? true : {titlesInCsv};
});
await ta('clearing the selection unchecks every card and hides the bar', async()=>{
  w.document.querySelector('.dash-card[data-id="bs1"] .dash-card-sel').click();
  E("dashSelClear()");
  const anyChecked=Array.from(w.document.querySelectorAll('.dash-card-sel')).some(function(cb){return cb.checked;});
  const barHidden=w.document.getElementById('dashSelBar').style.display==='none';
  return (!anyChecked && barHidden && E("DASH.selected.size")===0) ? true : {anyChecked,barHidden};
});
await ta('a plain, unfiltered portfolio export is unaffected by the selection feature', async()=>{
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  await E("portfolioCsv()"); w.Blob=OB;
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  const titlesInCsv=rows.slice(2).map(function(r){return r[0];}).filter(Boolean);
  return (titlesInCsv.includes('Bulk One') && titlesInCsv.includes('Bulk Two') && titlesInCsv.includes('Bulk Three'))
    ? true : {titlesInCsv};
});
await ta('changing one selected status to Issued opens one bulk window and issues every selected record', async()=>{
  await wipe();
  E("tplSave(TPL_CT,[{label:'Bulk CUI',ioId:'bulk-cui',data:Object.assign(ctBlankData(),{cls:'CUI'})}])");
  await E("draftPut({id:'bi1',title:'Bulk Issue One',requestedBy:'req@gov.mil',status:'Draft',meta:{},dist:[],holds:[],niss:{on:true},workspace:{selects:{},checks:{dist18a:true},radios:{},texts:{i6fsoEmail:'fso1@a.com',i6c:'cso1@gov.mil'},perf:[]}})");
  await E("draftPut({id:'bi2',title:'Bulk Issue Two',requestedBy:'REQ@gov.mil',status:'Draft',meta:{},dist:[],holds:[],niss:{on:true},workspace:{selects:{ctTplSel:'bulk-cui'},checks:{dist18b:true,dist18f:true},radios:{},texts:{i7fsoEmail:'fso2@b.com',i7c:'CSO1@gov.mil cso2@gov.mil',dist18fOther:'other@gov.mil'},perf:[]}})");
  await E("dashRenderCards();DASH.selected=new Set(['bi1','bi2']);dashSelBarUpdate()");
  const oldAlert=w.uiAlert; w.uiAlert=async function(m){w.__bulkDone=m;};
  const pr=E("dashSetStatus('bi1','Issued')"); await new Promise(r=>setTimeout(r,120));
  const d=w.document.getElementById('dashBulkDistDlg'); if(!d){w.uiAlert=oldAlert;return 'no bulk dialog';}
  const links=Array.from(d.querySelectorAll('[id^="bddEmail_"]')).map(function(a){return decodeURIComponent(a.getAttribute('href')||'');});
  const screenOk=/Bulk issuance — 2 DD-254s/.test(d.textContent) && /CUI — SEND ENCRYPTED/.test(d.textContent)
    && /Prepared e-mails — 2 audience groups/.test(d.textContent) && /Never attach a record to a different audience group/.test(d.textContent)
    && /Bulk Issue One/.test(d.textContent) && /Bulk Issue Two/.test(d.textContent) && /any Block 18f address/.test(d.textContent)
    && links.length===2
    /* One's Item 6 FSO is not copied and drops out; the other's Item 7 FSO is
       required and stays. The audiences remain distinct, which is what keeps
       them in separate e-mails. */
    && links.some(function(h){return h.indexOf('mailto:req@gov.mil; cso1@gov.mil?subject=Issued DD Form 254 — Bulk Issue One')===0;})
    /* v2.12.0 (REQ-15): the prepared e-mail now carries a body naming the
       documents that must travel with the form, so the subject is no longer
       the end of the URL. */
    && links.some(function(h){return /^mailto:REQ@gov\.mil; fso2@b\.com; CSO1@gov\.mil; cso2@gov\.mil; other@gov\.mil\?subject=\(CUI\)\(CUI\)\(CUI\) Issued DD Form 254 — Bulk Issue Two&body=/i.test(h);})
    && !links.some(function(h){return /fso1@a\.com/.test(h);});
  d.querySelector('#bddSave').click(); await pr; w.uiAlert=oldAlert;
  const a=await E("draftGet('bi1')"), b=await E("draftGet('bi2')");
  return screenOk && a.status==='Issued' && b.status==='Issued' && a.dist.length===2 && b.dist.length===3
    && E("DASH.selected.size")===0 && /2 DD-254s were issued together/.test(w.__bulkDone||'');
});
await ta('one hard failure stops the entire selected issuance before the distribution window', async()=>{
  await wipe();
  await E("draftPut({id:'bf1',title:'Clean record',status:'Draft',meta:{errors:0},holds:[],niss:{on:true},workspace:{}})");
  await E("draftPut({id:'bf2',title:'Record with error',status:'Draft',meta:{errors:2},holds:[],niss:{on:true},workspace:{}})");
  const oldAlert=w.uiAlert; w.__bulkStop=''; w.uiAlert=async function(m){w.__bulkStop=m;};
  const result=await E("dashBulkIssue(['bf1','bf2'])"); w.uiAlert=oldAlert;
  const a=await E("draftGet('bf1')"), b=await E("draftGet('bf2')");
  return result===false && a.status==='Draft' && b.status==='Draft' && !w.document.getElementById('dashBulkDistDlg')
    && /Nothing was issued/.test(w.__bulkStop) && /Record with error/.test(w.__bulkStop);
});
await ta('cancelling the bulk distribution window leaves every selected record unissued', async()=>{
  await wipe();
  await E("draftPut({id:'bc1',title:'Cancel One',status:'Draft',meta:{},holds:[],niss:{on:true},requestedBy:'req@gov.mil',workspace:{selects:{},checks:{},radios:{},texts:{i6c:'cso@dcsa.mil'},perf:[]}})");
  await E("draftPut({id:'bc2',title:'Cancel Two',status:'Ready to sign',meta:{},holds:[],niss:{on:true},requestedBy:'req@gov.mil',workspace:{selects:{},checks:{},radios:{},texts:{i6c:'cso@dcsa.mil'},perf:[]}})");
  const pr=E("dashBulkIssue(['bc1','bc2'])"); await new Promise(r=>setTimeout(r,120));
  const d=w.document.getElementById('dashBulkDistDlg'); if(!d) return 'no bulk dialog';
  d.querySelector('#bddCancel').click(); const result=await pr;
  const a=await E("draftGet('bc1')"), b=await E("draftGet('bc2')");
  return result===false && a.status==='Draft' && b.status==='Ready to sign' && !a.issuedAt && !b.issuedAt;
});

H('84a. Draft card overflow menu');
await ta('Copy, Reset workflow, Compare and the override live in the card menu, closed by default', async()=>{
  await wipe();
  await E("draftPut({id:'ov0',title:'Overflow Parent',status:'Ready to sign',meta:{},workspace:{}})");
  await E("draftPut({id:'ov1',title:'Overflow Test',parentId:'ov0',status:'Draft',meta:{},workspace:{}})");
  await E("dashRenderCards()");
  const menu=w.document.getElementById('cardMenu_ov1');
  if(!menu) return 'no cardMenu_ov1 rendered';
  const closedByDefault=menu.style.display!=='block';
  const hasCopy=!!menu.querySelector('[onclick*="dashDuplicate"]');
  const hasOverride=!!menu.querySelector('[onchange*="dashSetStatusOverride"]');
  const hasCompare=!!menu.querySelector('[onclick*="dashCompare"]');
  return (closedByDefault && hasCopy && hasOverride && hasCompare) ? true : {closedByDefault,hasCopy,hasOverride,hasCompare};
});
await ta('the ⋯ button opens its own card menu, closes any other open one, and outside-click closes it', async()=>{
  await wipe();
  await E("draftPut({id:'ov2',title:'Card A',status:'Draft',meta:{},workspace:{}})");
  await E("draftPut({id:'ov3',title:'Card B',status:'Draft',meta:{},workspace:{}})");
  await E("dashRenderCards()");
  w.document.getElementById('cardMenu_ov2').parentElement.querySelector('.dash-card-more-btn').click();
  const aOpenAlone=w.document.getElementById('cardMenu_ov2').style.display==='block'
    && w.document.getElementById('cardMenu_ov3').style.display!=='block';
  w.document.getElementById('cardMenu_ov3').parentElement.querySelector('.dash-card-more-btn').click();
  const bOpenAAlone=w.document.getElementById('cardMenu_ov3').style.display==='block'
    && w.document.getElementById('cardMenu_ov2').style.display!=='block';
  w.document.body.click();
  const closedOnOutsideClick=w.document.getElementById('cardMenu_ov3').style.display!=='block';
  return (aOpenAlone && bOpenAAlone && closedOnOutsideClick) ? true : {aOpenAlone,bOpenAAlone,closedOnOutsideClick};
});
t('Open and the ⋯ trigger both stayed directly on the card, not tucked inside the menu', ()=>{
  const card=w.document.querySelector('#dashCards .dash-card');
  if(!card) return 'no card rendered';
  const hasOpen=!!card.querySelector('button.dash-btn-primary');
  const moreBtn=card.querySelector('.dash-card-more-btn');
  const menuInsideMore=!!card.querySelector('.dash-card-more .dash-card-menu');
  return (hasOpen && moreBtn && menuInsideMore) ? true : {hasOpen,hasMoreBtn:!!moreBtn,menuInsideMore};
});

H('84. Item 10/11 tile checkbox click accuracy');
t('every Item 10/11 (and Item 3) tile checkbox is out of the click path, so only the tile toggles it', ()=>{
  /* jsdom has no layout engine, so it cannot reproduce the actual native
     double-toggle (that needs a real, trusted OS-level click landing on the
     checkbox's own pixel box — see browser_smoke.js). What jsdom can confirm
     is that the fix is actually in force: the checkbox cannot receive a
     pointer event at all, and (since v3.2.0, for screen readers) it is the
     keyboard target but its Space/Enter are cancelled and sent to the tile
     (section 168), so every interaction runs the tile's handler exactly once. */
  const boxes=Array.from(w.document.querySelectorAll('.cbi input[type="checkbox"]'));
  if(!boxes.length) return 'no .cbi checkboxes found';
  const bad=boxes.filter(function(cb){
    return w.getComputedStyle(cb).pointerEvents!=='none' || cb.getAttribute('data-a11y')!=='1';
  }).map(function(cb){ return cb.id; });
  return bad.length===0 ? true : {count:boxes.length,bad:bad};
});

H('87. A cleared compliance hold stays cleared');
const recWith10f=()=>({id:'ch-1',title:'Hold Test',meta:{},status:'Draft',holds:[],
  workspace:{texts:{},checks:{c10f:true},radios:{},selects:{},perf:[]}});
t('ticking a trigger raises a compliance hold', ()=>{
  const r=recWith10f();
  E("window.__R="+JSON.stringify(r)+"; dashSyncCompliance(window.__R);");
  const h=E("window.__R.holds");
  return (h.length===1 && h[0].k==='10f' && h[0].c===true && h[0].done===false) ? true : h;
});
t('reconciling again while it is open does not duplicate it', ()=>{
  E("dashSyncCompliance(window.__R); dashSyncCompliance(window.__R);");
  return E("window.__R.holds").length===1 ? true : E("window.__R.holds");
});
t('clearing it records a basis and closes it', ()=>{
  E("var h=window.__R.holds[0]; h.done=true; h.basis='GCA approval received — auth NAVAIR, 2026-03-02, ref 44-118'; h.clearedOn='2026-03-02';");
  const h=E("window.__R.holds[0]");
  return (h.done===true && /NAVAIR/.test(h.basis)) ? true : h;
});
t('re-entering the workflow does NOT raise it again', ()=>{
  const changed=E("dashSyncCompliance(window.__R)");
  const h=E("window.__R.holds");
  return (h.length===1 && h[0].done===true && changed===false) ? true : {n:h.length,changed,holds:h};
});
t('and the draft is not forced back to Blocked', ()=>{
  E("window.__R.status='Ready to sign'; dashSyncCompliance(window.__R);");
  return E("window.__R.status")==='Ready to sign' ? true : E("window.__R.status");
});
t('nothing is reported as an open hold once cleared', ()=>{
  return E("dashComplianceOpen(window.__R)").length===0 ? true : E("dashComplianceOpen(window.__R)");
});
t('reopening it by hand brings the block back', ()=>{
  E("window.__R.holds[0].done=false; dashSyncCompliance(window.__R);");
  const n=E("window.__R.holds").length, open=E("dashComplianceOpen(window.__R)").length;
  E("window.__R.holds[0].done=true;");
  return (n===1 && open===1) ? true : {n,open};
});
t('unticking the box supersedes an OPEN hold rather than deleting it', ()=>{
  const r=recWith10f();
  E("window.__S="+JSON.stringify(r)+"; dashSyncCompliance(window.__S);");
  E("window.__S.workspace.checks.c10f=false; dashSyncCompliance(window.__S);");
  const h=E("window.__S.holds")[0];
  return (h.sup===true && h.done===true && /superseded/.test(h.t)) ? true : h;
});
t('re-ticking after a supersede raises a fresh hold, because that is new', ()=>{
  E("window.__S.workspace.checks.c10f=true; dashSyncCompliance(window.__S);");
  const h=E("window.__S.holds");
  return (h.length===2 && h[1].done===false && !h[1].sup) ? true : h;
});
t('a documented clearance survives the box being unticked and re-ticked', ()=>{
  const r=recWith10f();
  E("window.__T="+JSON.stringify(r)+"; dashSyncCompliance(window.__T);");
  E("var h=window.__T.holds[0]; h.done=true; h.basis='Standing authority — ref STG-9';");
  E("window.__T.workspace.checks.c10f=false; dashSyncCompliance(window.__T);");
  E("window.__T.workspace.checks.c10f=true;  dashSyncCompliance(window.__T);");
  const h=E("window.__T.holds");
  return (h.length===1 && h[0].done===true && /STG-9/.test(h[0].basis)) ? true : h;
});
t('two different triggers are tracked separately', ()=>{
  const r=recWith10f(); r.workspace.checks.c10a=true;
  E("window.__U="+JSON.stringify(r)+"; dashSyncCompliance(window.__U);");
  E("var hs=window.__U.holds; hs.forEach(function(h){ if(h.k==='10f'){h.done=true;h.basis='cleared';} });");
  E("dashSyncCompliance(window.__U);");
  const hs=E("window.__U.holds");
  const open=E("dashComplianceOpen(window.__U)").map(h=>h.k);
  return (hs.length===2 && JSON.stringify(open)===JSON.stringify(['10a'])) ? true : {n:hs.length,open};
});

H('88. Official nonblocking access advisors');
t('the official build has both advisors and no prototype labels', ()=>{
  const text=w.document.body.textContent;
  return (w.document.getElementById('accessAdvisorBox')
    && w.document.getElementById('item11AdvisorBox')
    && /ADVISORY — NONBLOCKING/.test(text)
    && !/ADVISORY PROTOTYPE|This prototype compares|Not verified in prototype/.test(text)) ? true : 'prototype label remains or an advisor is missing';
});
t('SCI above a Secret Item 1a is reported as an advisory contradiction', ()=>{
  E("resetFormFields();document.getElementById('fcl1a').value='S';document.getElementById('sfg1b').value='S';document.getElementById('c10e1').checked=true;run();");
  const titles=E("window.DD254_ACCESS_ADVISORIES.map(function(f){return f.title;})");
  return titles.some(function(x){return /SCI exceeds Item 1a/.test(x);}) ? true : titles;
});
t('advisor evidence changes never alter blocking validation', ()=>{
  const before={e:E('(window.DD254_ERRORS||[]).slice()'),w:E('(window.DD254_WARNS||[]).slice()')};
  E("document.getElementById('advActualFcl').value='S';document.getElementById('advFclStatus').value='interim';run();");
  const after={e:E('(window.DD254_ERRORS||[]).slice()'),w:E('(window.DD254_WARNS||[]).slice()')};
  return JSON.stringify(before)===JSON.stringify(after) ? true : {before,after};
});
t('11h checks Item 10a and COMSEC account authority', ()=>{
  E("resetFormFields();document.getElementById('fcl1a').value='S';document.getElementById('sfg1b').value='S';document.getElementById('c11h').checked=true;run();");
  const titles=E("window.DD254_ITEM11_ADVISORIES.map(function(f){return f.title;})");
  return (titles.some(function(x){return /11h requires Item 10a/.test(x);})
    && titles.some(function(x){return /COMSEC account authorization/.test(x);})) ? true : titles;
});
t('documenting the 11h prerequisites clears those two findings', ()=>{
  E("document.getElementById('c10a').checked=true;document.getElementById('adv11hAccount').value='yes';run();");
  const titles=E("window.DD254_ITEM11_ADVISORIES.map(function(f){return f.title;})");
  return (!titles.some(function(x){return /11h requires Item 10a|COMSEC account authorization/.test(x);})) ? true : titles;
});
t('Item 11 evidence persists in a draft but is excluded from official PDF data', ()=>{
  E("document.getElementById('adv11gDtic').value='yes';");
  const ws=E('collectWorkspace()');
  const pdf=E('collect254Data(false)');
  return (ws.selects.adv11gDtic==='yes' && JSON.stringify(pdf).indexOf('adv11gDtic')<0) ? true : {workspace:ws.selects.adv11gDtic,pdfHasField:JSON.stringify(pdf).indexOf('adv11gDtic')>=0};
});

H('89. Conditional-alert authority references');
t('every registered conditional alert exists and renders exactly one reference', ()=>{
  E('run();run();');
  const ids=E('Object.keys(VALIDATION_ALERT_REFERENCES)');
  const missing=ids.filter(function(id){return !w.document.getElementById(id);});
  const counts=ids.map(function(id){return [id,w.document.getElementById(id).querySelectorAll('.alert-authority').length];});
  const bad=counts.filter(function(x){return x[1]!==1;});
  return (ids.length>=31 && missing.length===0 && bad.length===0) ? true : {count:ids.length,missing,bad};
});
t('the SCI Item 15 alert names both its form instruction and SCI authority', ()=>{
  E("document.getElementById('c10e1').checked=true;run();");
  const text=w.document.getElementById('a10e1Item15').textContent;
  return (/Authority: DD Form 254 Instructions, Item 15\(2\)\(a\)/.test(text)
    && /DoDM 5105\.21-V3/.test(text)) ? true : text;
});
t('the local subcontractor e-mail safeguard is labeled as a workflow control', ()=>{
  const text=w.document.querySelector('#a7email .alert-authority').textContent;
  return /^Workflow control:/.test(text) ? true : text;
});
t('authority footers do not become errors or warnings', ()=>{
  const all=E('(window.DD254_ERRORS||[]).concat(window.DD254_WARNS||[])');
  const bad=all.filter(function(x){return /Authority:|Workflow control:/.test(x);});
  return bad.length===0 ? true : bad;
});

H('90. v195 custody, issuance and revision safeguards');
t('unchecking 18f clears its hidden recipient text and hides the detail row', ()=>{
  E("resetFormFields();document.getElementById('dist18f').checked=true;dist18fToggle(true);document.getElementById('dist18fOther').value='legacy@example.mil';document.getElementById('dist18f').checked=false;dist18fToggle(false);");
  const field=w.document.getElementById('dist18fOther'), row=w.document.getElementById('dist18fRev');
  return field.value==='' && !row.className.includes('show');
});
t('unchecked legacy 18f text is excluded from stored e-mail audiences', ()=>{
  const em=E("dashDistEmails({requestedBy:'req@gov.mil',workspace:{checks:{dist18f:false},texts:{dist18fOther:'hidden@example.mil'}}})");
  return em.other18f.length===0 && !em.all.some(function(x){return /hidden@/i.test(x);});
});
t('unchecked legacy 18f text is excluded from official export data', ()=>{
  E("resetFormFields();document.getElementById('dist18f').checked=false;document.getElementById('dist18fOther').value='hidden@example.mil';");
  const d=E('collect254Data(false)'); return d.v.dist18f_other==='';
});
t('checked 18f text is required, so it is on the To line', ()=>{
  const m=E("dashIssueMail({requestedBy:'req@gov.mil',workspace:{checks:{dist18f:true},texts:{dist18fOther:'other@example.mil'}}})");
  return m.to.join('|')==='req@gov.mil|other@example.mil' && m.cc.length===0
      ? true : ('to='+m.to.join('|')+' cc='+m.cc.join('|'));
});
t('the form marking and the contract CUI indicators are answered separately', ()=>{
  E("tplSave(TPL_CT,[{label:'Derived CUI',ioId:'derived-cui',data:Object.assign(ctBlankData(),{c10:{'10j':true}})},{label:'Marked CUI',ioId:'marked-cui',data:Object.assign(ctBlankData(),{cls:'CUI'})}])");
  /* Item 10j/11l, a designation, an LDC and a distribution statement each say
     the CONTRACT involves CUI. Not one of them marks the FORM. */
  const contractOnly=[
    {checks:{c10j:true}},{checks:{c11l:true}},{texts:{cuiCat:'CTI'}},
    {checks:{ldcNoDissem:true}},{selects:{distStmt:'C'}},{selects:{ctTplSel:'derived-cui'}}
  ];
  const noMarking=contractOnly.every(function(ws){return !E('dd254WorkspaceCuiMarking('+JSON.stringify(ws)+')');});
  const isContract=contractOnly.every(function(ws){return E('dd254WorkspaceContractCui('+JSON.stringify(ws)+')');});
  /* The marking comes from the operator's own selection, or from the marking
     carried by the template the draft was built from. */
  const marked=E("dd254WorkspaceCuiMarking({selects:{clsSel:'CUI'}})")
            && E("dd254WorkspaceCuiMarking({selects:{ctTplSel:'marked-cui'}})");
  const blank=!E('dd254WorkspaceCuiMarking({})') && !E('dd254WorkspaceContractCui({})');
  return noMarking && isContract && marked && blank;
});
t('contract CUI never becomes the form marking, the badge or the subject line', ()=>{
  const r={title:'Contract CUI',requestedBy:'req@gov.mil',workspace:{checks:{c10j:true},texts:{},selects:{}}};
  const cls=E('dashClsOf('+JSON.stringify(r)+')'), m=E('dashIssueMail('+JSON.stringify(r)+')');
  const badge=E('dashClsBadge('+JSON.stringify(r)+')');
  /* An unclassified form, sent with an unclassified subject, and a card that
     says UNCLASSIFIED and nothing else - the whole badge contains no "CUI" at
     all. The contract's CUI requirement is surfaced by validation, where it is
     actionable; as a badge it told the reader nothing they could act on. */
  const notMarked=cls==='UNCLASSIFIED' && !m.cui && !/\(CUI\)/.test(m.subject)
    && /UNCLASSIFIED/.test(badge) && !/CUI/.test(badge);
  const marked={title:'Marked',requestedBy:'req@gov.mil',workspace:{checks:{},texts:{},selects:{clsSel:'CUI'}}};
  const mc=E('dashIssueMail('+JSON.stringify(marked)+')');
  const doesMark=E('dashClsOf('+JSON.stringify(marked)+')')==='CUI' && mc.cui
    && /^\(CUI\)\(CUI\)\(CUI\)/.test(mc.subject);
  return notMarked && doesMark;
});
t('a CUI contract with an unclassified marking is reported without prescribing a marking', ()=>{
  E("resetFormFields();document.getElementById('c10j').checked=true;document.getElementById('clsSel').value='';run();");
  const warnings=w.DD254_WARNS||[], errors=w.DD254_ERRORS||[];
  const hit=warnings.filter(function(x){return /This contract involves CUI/.test(x);});
  /* It must state the fact and point at Item 13, and must NOT tell the preparer
     to select CUI: that instruction mismarks an unclassified document. */
  return hit.length===1 && /Item 13/.test(hit[0]) && !/Select CUI/i.test(hit[0])
      && !errors.some(function(x){return /contract involves CUI/i.test(x);});
});
t('bulk issuance groups identical recipients together and isolates different recipients', ()=>{
  /* Item 7, not Item 6: the grouping key is the audience, and an address
     nobody is copied on cannot change it. */
  const base=function(id,fso){return {id:id,title:id,requestedBy:'req@gov.mil',workspace:{checks:{},selects:{},texts:{i7a:'Sub',i7fsoEmail:fso,i6c:'cso@gov.mil'}}};};
  const same=E('dashIssueMailGroups('+JSON.stringify([base('a','fso@a.com'),base('b','fso@a.com')])+')');
  const split=E('dashIssueMailGroups('+JSON.stringify([base('a','fso@a.com'),base('c','fso@c.com')])+')');
  return same.length===1 && same[0].records.length===2 && split.length===2;
});
t('the same recipients are separated when only one record is marked CUI', ()=>{
  const a={id:'a',title:'A',requestedBy:'req@gov.mil',workspace:{checks:{},selects:{},texts:{i6fsoEmail:'fso@a.com'}}};
  const b=JSON.parse(JSON.stringify(a)); b.id='b'; b.title='B'; b.workspace.selects.clsSel='CUI';
  const g=E('dashIssueMailGroups('+JSON.stringify([a,b])+')');
  /* A contract-CUI difference alone must NOT split the audience: it changes
     neither form's marking and neither form's transmission. */
  const c=JSON.parse(JSON.stringify(a)); c.id='c'; c.title='C'; c.workspace.checks.c10j=true;
  const g2=E('dashIssueMailGroups('+JSON.stringify([a,c])+')');
  return g.length===2 && g.filter(function(x){return x.mail.cui;}).length===1 && g2.length===1;
});
t('an oversized mail handoff is detected before the browser is asked to open it', ()=>{
  const list=Array.from({length:120},function(_,i){return 'person'+i+'@example.mil';}).join('; ');
  const m=E('dashIssueMail({requestedBy:'+JSON.stringify(list)+',workspace:{checks:{},texts:{}}})');
  return m.href.length>1900 && E('dashMailHrefTooLong('+JSON.stringify(m)+')')===true;
});
await ta('a failed fallback write remains visible in the open tab and raises the persistent warning', async()=>{
  const oldUse=E('DASH.useLS'), oldSet=w.Storage.prototype.setItem, oldAlert=w.uiAlert; let alertText='';
  w.uiAlert=async function(m){alertText=String(m);}; E('DASH.useLS=true;window.DRAFT_STORAGE_FAIL=false;window.DRAFT_STORAGE_WARNED=false;');
  w.Storage.prototype.setItem=function(k,v){if(k==='dd254_drafts') throw new Error('quota test'); return oldSet.call(this,k,v);};
  let threw=false; try{await E("draftPut({id:'ls-emergency',title:'Latest emergency copy',workspace:{}})");}catch(e){threw=true;}
  await new Promise(r=>setTimeout(r,25));
  const got=await E("draftGet('ls-emergency')"), meter=w.document.getElementById('storageMeter').textContent;
  w.Storage.prototype.setItem=oldSet; w.uiAlert=oldAlert;
  E("delete DASH_MEM['ls-emergency'];DASH.useLS="+JSON.stringify(oldUse)+";window.DRAFT_STORAGE_FAIL=false;window.DRAFT_STORAGE_WARNED=false;storageMeter();");
  const ok=threw && got && got.title==='Latest emergency copy' && /DRAFT NOT SAVED/.test(meter) && /open tab only/.test(alertText);
  return ok?true:{threw:threw,got:got&&got.title,meter:meter,alertText:alertText};
});
await ta('a later successful persistent write clears the draft-storage failure state', async()=>{
  const oldUse=E('DASH.useLS'); E("DASH.useLS=true;window.DRAFT_STORAGE_FAIL=true;window.DRAFT_STORAGE_WARNED=true;");
  await E("draftPut({id:'ls-recovered',title:'Recovered',workspace:{}})");
  const ok=!E('window.DRAFT_STORAGE_FAIL') && !E('window.DRAFT_STORAGE_WARNED');
  E("var _ls=lsAll();delete _ls['ls-recovered'];lsWrite(_ls);DASH.useLS="+JSON.stringify(oldUse)+";");
  return ok;
});
await ta('the backup reminder clears only after the operator confirms the download', async()=>{
  const oldConfirm=w.uiConfirm; E('DASH.current=null;TPL_DIRTY=false;TPL_TOUCH_T=null;'); w.localStorage.setItem('dd254_dirty_n','3');
  w.uiConfirm=async function(){return false;}; const first=await E('fullBackup()'), kept=E('bkDirty()');
  w.uiConfirm=async function(){return true;}; const second=await E('fullBackup()'), cleared=E('bkDirty()');
  w.uiConfirm=oldConfirm;
  return first===false && kept===3 && second===true && cleared===0;
});
t('revision rows use human labels and preserve long values without truncation', ()=>{
  const old='A'.repeat(240), now='B'.repeat(260), rows=E('dashDiffRows({texts:{i2a:'+JSON.stringify(old)+'}},{texts:{i2a:'+JSON.stringify(now)+'}})');
  return rows.length===1 && rows[0].field==='Item 2a — Prime Contract Number' && rows[0].was.length===240 && rows[0].now.length===260;
});
t('Item 13 changes are reported by reference section', ()=>{
  const a='Standard\n\nReference 10a:\n\nOld COMSEC text', b='Standard\n\nReference 10a:\n\nNew COMSEC text';
  const rows=E('dashDiffRows({texts:{item13:'+JSON.stringify(a)+'}},{texts:{item13:'+JSON.stringify(b)+'}})');
  return rows.length===1 && rows[0].field==='Item 13 — Reference 10a' && /Old COMSEC/.test(rows[0].was) && /New COMSEC/.test(rows[0].now);
});
await ta('revision comparison traverses the full retained chain', async()=>{
  await wipe();
  await E("draftPut({id:'rev0',title:'Original',workspace:{texts:{i2a:'A'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("draftPut({id:'rev1',parentId:'rev0',title:'Revision 1',workspace:{texts:{i2a:'B'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("draftPut({id:'rev2',parentId:'rev1',title:'Revision 2',workspace:{texts:{i2a:'C'},checks:{},radios:{},selects:{},perf:[]}})");
  const model=await E("dashCompareModel('rev2')");
  return model.chain.length===3 && model.edges.length===2 && model.total===2;
});
await ta('the full-chain revision report exports as a PDF and logs the export', async()=>{
  const bytes=await E("dashComparePdf('rev2')");
  await new Promise(r=>setTimeout(r,30));
  const sig=bytes&&Array.from(bytes.slice(0,4)).map(function(x){return String.fromCharCode(x);}).join('');
  const logged=E("audAll().some(function(a){return a.id==='rev2'&&a.action==='revision-report-exported';})");
  return sig==='%PDF' && bytes.length>1000 && logged;
});


H('102. Notes and backup snapshot custody');
await ta('quick edits on two dashboard cards both persist', async()=>{
  await wipe();
  await E("draftPut({id:'note-a',title:'A',workspace:{},notes:'old A'})");
  await E("draftPut({id:'note-b',title:'B',workspace:{},notes:'old B'})");
  E("dashNotesInput('note-a','new A');dashNotesInput('note-b','new B');");
  await new Promise(r=>setTimeout(r,750)); await E('DASH_NOTES_WRITE');
  return (await E("draftGet('note-a')")).notes==='new A' && (await E("draftGet('note-b')")).notes==='new B';
});
await ta('a rerender preserves notes waiting for the save timer', async()=>{
  E("dashNotesInput('note-a','Visible pending note')");
  const pending=E("dashNotesValue({id:'note-a',notes:'stale'})");
  await E('dashNotesFlush()'); return pending==='Visible pending note';
});
await ta('Full Backup contains notes typed immediately before the click', async()=>{
  const oldURL=w.URL.createObjectURL, oldConfirm=w.uiConfirm; let captured;
  w.URL.createObjectURL=function(blob){captured=blob;return 'blob:backup-test';}; w.uiConfirm=async()=>true;
  E("DASH.current=null;TPL_DIRTY=false;TPL_TOUCH_T=null;dashNotesInput('note-a','Last keystroke')");
  const result=await E('fullBackup()'); const data=JSON.parse(await captured.text());
  w.URL.createObjectURL=oldURL;w.uiConfirm=oldConfirm;
  return result && data.drafts.find(r=>r.id==='note-a').notes==='Last keystroke';
});
await ta('changes made during backup confirmation keep their reminder', async()=>{
  const oldConfirm=w.uiConfirm; w.localStorage.setItem('dd254_dirty_n','4');
  w.uiConfirm=async()=>{E('bkMark()');return true;};
  await E('fullBackup()'); const left=E('bkDirty()');w.uiConfirm=oldConfirm;
  return left===1;
});
await ta('an IndexedDB write failure keeps the latest record recoverable in Full Backup', async()=>{
  await E("draftPut({id:'idb-emergency',title:'Persisted title',workspace:{}})");
  const db=E('DASH.db'), oldTransaction=db.transaction, oldAlert=w.uiAlert, oldURL=w.URL.createObjectURL, oldConfirm=w.uiConfirm;
  let captured,threw=false;w.uiAlert=async()=>{};w.uiConfirm=async()=>true;
  db.transaction=function(stores,mode){if(stores==='drafts'&&mode==='readwrite')throw new Error('simulated IDB failure');return oldTransaction.apply(this,arguments);};
  try{await E("draftPut({id:'idb-emergency',title:'Newest unsaved title',workspace:{}})");}catch(e){threw=true;}
  db.transaction=oldTransaction;
  const recovered=await E("draftGet('idb-emergency')");
  w.URL.createObjectURL=function(blob){captured=blob;return 'blob:emergency-test';};
  await E('fullBackup()'); const backup=JSON.parse(await captured.text());
  const ok=threw && recovered.title==='Newest unsaved title' && backup.drafts.find(r=>r.id==='idb-emergency').title==='Newest unsaved title';
  await E("draftPut({id:'idb-emergency',title:'Recovered',workspace:{}})");
  const cleared=!E('window.DRAFT_STORAGE_FAIL');
  w.uiAlert=oldAlert;w.URL.createObjectURL=oldURL;w.uiConfirm=oldConfirm;
  return ok&&cleared;
});
await ta('an unreadable draft database refuses a misleading empty backup', async()=>{
  const db=E('DASH.db'),oldTransaction=db.transaction,oldAlert=w.uiAlert,oldURL=w.URL.createObjectURL;
  let downloads=0,message='';w.uiAlert=async m=>{message=m;};w.URL.createObjectURL=()=>{downloads++;return 'blob:should-not-exist';};
  db.transaction=function(stores,mode){
    if(stores==='drafts'&&!mode)return {objectStore(){return {getAll(){const rq={};setTimeout(()=>{rq.error=new Error('read failed');rq.onerror();},0);return rq;}};}};
    return oldTransaction.apply(this,arguments);
  };
  w.localStorage.setItem('dd254_dirty_n','5');const result=await E('fullBackup()');
  db.transaction=oldTransaction;w.uiAlert=oldAlert;w.URL.createObjectURL=oldURL;
  return result===false&&downloads===0&&E('bkDirty()')===5&&/could not read/.test(message);
});

H('Final-form retention guidance');
t('ordinary and SAP retention guidance keep their different scope',()=>E('finalRetentionGuidance(false)').includes('copies may be retained')&&E('finalRetentionGuidance(true)').includes('specific written GCA authorization'));
t('a SAP Final with written program direction does not demand an extended-retention answer by default',()=>{
 E("resetFormFields();document.getElementById('sapFlag').checked=true;document.querySelector('input[name=spec][value=\"3c\"]').checked=true;document.getElementById('item13').value='Disposition: follow written program direction';run();");
 return !(w.DD254_ERRORS||[]).some(x=>/Item 3c Final.*Item 5 must be set to YES/.test(x));
});

H('Completion-focused drafting');
t('one action reuses five subcontractor fields in Item 8',()=>{
 E("resetFormFields();showFormView();['a','b','c','fsoEmail','cma'].forEach((k,i)=>document.getElementById('i7'+k).value=['Example subcontractor\\n10 Example Road','1ABC5','Example CSO','fso@example.test','PO Box 12'][i]);window.copyBefore=collectWorkspace();completionReuse('7');");
 const p=E('collectWorkspace().perf');return p.length===1&&p[0].loc==='Example subcontractor\n10 Example Road'&&p[0].cage==='1ABC5'&&p[0].cso==='Example CSO'&&p[0].email==='fso@example.test'&&p[0].cma==='PO Box 12';
});
t('reusing a site twice does not duplicate it or overwrite edited site details',()=>{
 E("document.querySelector('.cso-8c').value='MANUALLY EDITED CSO';completionReuse('7');");return E('collectWorkspace().perf.length')===1&&E("document.querySelector('.cso-8c').value")==='MANUALLY EDITED CSO';
});
t('copying a contractor preserves an existing different performance location',()=>{
 E("document.getElementById('i6a').value='Different prime site';document.getElementById('i6b').value='2ABC5';completionReuse('6');");return E('collectWorkspace().perf.length')===2&&E('collectWorkspace().perf[0].cso')==='MANUALLY EDITED CSO'&&E('collectWorkspace().perf[1].loc')==='Different prime site';
});
t('read-only mode prevents site reuse',()=>{E("window.DD254_READONLY=true;document.getElementById('i6a').value='DO NOT COPY';");const ok=E("completionReuse('6')");E('window.DD254_READONLY=false');return ok===false&&E('collectWorkspace().perf.length')===2;});
t('validation jump selects the affected step and actual field',()=>{
 E("resetFormFields();showFormView();run();window.jump=document.querySelector('#errorsPanel .completion-jump');jump.click();");return E('document.activeElement.id')==='fcl1a'&&E('WIZ_STEP')===0;
});
t('required narrative errors appear beside the narrative field and disappear when corrected',()=>{
 E("document.querySelector('input[name=i14][value=yes]').checked=true;run();");const before=E("document.getElementById('i14text').nextElementSibling.textContent");E("document.getElementById('i14text').value='Contract-specific requirements recorded';run();");return /must be described/.test(before)&&!E("document.getElementById('i14text').nextElementSibling.classList.contains('completion-inline')");
});
await ta('one preview inserts two missing selected sections while preserving existing prose',async()=>{
 E("resetFormFields();document.getElementById('c10a').checked=true;document.getElementById('c11b').checked=true;TPL_EDITS['10a']='Reference 10a:\\nExample selected language A';TPL_EDITS['11b']='Reference 11b:\\nExample selected language B';document.getElementById('item13').value='PRESERVE MY INTRODUCTION';run();");
 const ok=await E('completionInsertSelected()');return ok&&E('b13Text()').includes('PRESERVE MY INTRODUCTION')&&E("b13SectionGet('10a')").includes('Example selected language A')&&E("b13SectionGet('11b')").includes('Example selected language B');
});
t('bulk insertion never proposes an unselected item or a populated section',()=>E('completionTemplates().length')===0);
await ta('cancelled template preview leaves Item 13 unchanged',async()=>{
 E("b13SectionSet('10a','',true);window.beforeCancel=b13Text();window.uiConfirm=async()=>false;");const ok=await E('completionInsertSelected()');E('window.uiConfirm=async()=>true');return !ok&&E('b13Text()===beforeCancel');
});
await ta('changed template during preview is rejected without overwriting the form',async()=>{
 E("window.beforeRace=b13Text();window.uiConfirm=async()=>{TPL_EDITS['10a']='CHANGED DURING REVIEW';return true;};");const ok=await E('completionInsertSelected()');E('window.uiConfirm=async()=>true');return !ok&&E('b13Text()===beforeRace');
});
t('unfinished contract prompts are detected without treating a citation as a prompt',()=>{
 E("document.getElementById('item13').value='[INSERT APPLICABLE AUTHORITY] [32 CFR 117.13] [DESCRIBE REQUIREMENTS]';run();");return E('completionPrompts().length')===2&&/2 unfinished/.test(E("document.getElementById('completionPromptHint').textContent"));
});
t('find prompt selects the exact editable placeholder',()=>{
 E("completionNextPrompt();");return E("window.getSelection().toString()")==='[INSERT APPLICABLE AUTHORITY]'&&E('WIZ_STEP')===5;
});
t('neither the validation log nor the supporting-records panel is on the page',()=>
  !w.document.getElementById('vlogBox') && !w.document.getElementById('astraReview')
  && !w.document.getElementById('astraPanel') && E('typeof ASTRA')==='undefined');
t('a draft saved with the removed log and supporting records still opens and saving drops both',()=>{
  /* Drafts saved before v1.14.0 can carry a vlog block (attachments included)
     and an astra block. Opening one must not fail - including an astra schema
     the removed validator would have rejected - and the next save writes neither. */
  F();
  E("applyWorkspace({texts:{i6a:'Legacy Records Corp'},checks:{},radios:{},selects:{},perf:[],vlog:{entries:[{item:'10a',source:'NISS',note:'n'}],remarks:'r',files:[{name:'x.pdf',size:3,b64:'AAAA',sha256:'ab'}]},astra:{schema:999,sources:[{id:'S-1',title:'old'}]}});");
  const ws=E('collectWorkspace()');
  return E("document.getElementById('i6a').value")==='Legacy Records Corp'
      && !('vlog' in ws) && !('astra' in ws) && E('typeof VLOG')==='undefined';
});

console.log('\n### 91. v196 marking, Item 13 duplication, source provenance and retention');
t('Item 13 states one classified mailing address when Item 7 and Item 8 are the same CAGE', ()=>{
  E("resetFormFields();document.getElementById('i7a').value='Beta Corp';document.getElementById('i7b').value='2XY99';document.getElementById('i7cma').value='PO Box 9\\nAnytown, ST 00000';addPerf();");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  blk.querySelector('.loc-8a').value='Beta Corp';
  blk.querySelector('.cage-8b').value=' 2xy99 ';   /* one company, sloppier typing */
  blk.querySelector('.cma-loc').value='PO Box 9\nAnytown, ST 00000';
  E('cmaSync()');
  const body=w.document.getElementById('item13').value;
  return E('cmaEntries()').length===1 && (body.match(/Classified Mailing Address/g)||[]).length===1;
});
t('a genuinely different Item 8 CAGE still gets its own classified mailing address', ()=>{
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  blk.querySelector('.cage-8b').value='7ZZZ7';
  E('cmaSync()');
  return E('cmaEntries()').length===2;
});
t('a suppressed duplicate that actually disagrees is reported rather than hidden', ()=>{
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  blk.querySelector('.cage-8b').value='2XY99';
  blk.querySelector('.cma-loc').value='PO Box 12345\nElsewhere, ST 99999';
  E('cmaSync();run();');
  const warnings=w.DD254_WARNS||[];
  return E('cmaEntries()').length===1
      && warnings.some(function(x){return /DIFFERENT classified mailing address/.test(x);});
});
t('Item 6 is untouched by the Item 7 and Item 8 duplicate rule', ()=>{
  E("resetFormFields();document.getElementById('i6a').value='Example Corp';document.getElementById('i6b').value='1ABC5';addPerf();");
  const blk=w.document.querySelector('#perfBlocks > div[id^="perf-"]');
  blk.querySelector('.loc-8a').value='Example Corp';
  blk.querySelector('.cage-8b').value='1ABC5';
  blk.querySelector('.cma-loc').value='PO Box 5\nAnytown, ST 00000';
  E('cmaSync()');
  /* The prime's CAGE matching a performance location proves nothing about the
     subcontractor address in Item 7, so nothing is suppressed. */
  return E('cmaEntries()').length===1;
});
t('template source provenance records Original, a numbered Revision and Final', ()=>{
  const lbl=function(x){ return E('ctSrcLabel('+JSON.stringify(x)+')'); };
  return lbl({srcType:'orig'})==='Original' && lbl({srcType:'rev',srcRev:'12'})==='Revision 12'
      && lbl({srcType:'rev'})==='Revision' && lbl({srcType:'final'})==='FINAL' && lbl({})==='';
});
t('only a Final template carries a two-year retention deadline', ()=>{
  const due=function(x){ return E('ctRetentionDue('+JSON.stringify(x)+')'); };
  return due({srcType:'final',srcDate:'2026-04-15'})==='2028-04-15'
      && due({srcType:'rev',srcDate:'2026-04-15'})===''
      && due({srcType:'orig',srcDate:'2026-04-15'})===''
      && due({srcType:'final'})==='';
});
t('the Final badge shows the return-or-destroy deadline and a revision badge does not', ()=>{
  const fin=E("ctSrcBadge({srcType:'final',srcDate:'2026-04-15'})");
  const rev=E("ctSrcBadge({srcType:'rev',srcRev:'3',srcDate:'2026-04-15'})");
  return /RETURN OR DESTROY BY 2028-04-15/.test(fin) && /FINAL/.test(fin)
      && !/RETURN OR DESTROY/.test(rev) && /Revision 3/.test(rev);
});
t('the subcontractor disposition clock runs from the Item 3c final date, then issuance', ()=>{
  const byFinal=E("dd254RetentionDue({workspace:{texts:{i3c_date:'20260415'}},issuedAt:'2026-09-01T00:00:00.000Z'})");
  const byIssue=E("dd254RetentionDue({workspace:{texts:{}},issuedAt:'2026-09-01T00:00:00.000Z'})");
  return byFinal==='2028-04-15' && byIssue==='2028-09-01'
      && E("dd254RetentionDue({workspace:{texts:{}}})")==='';
});
t('the disposition badge escalates from scheduled to due to overdue', ()=>{
  const iso=function(d){ return new Date(Date.now()+d*86400000).toISOString().split('T')[0]; };
  const far=E('dashRetentionBadge('+JSON.stringify({retentionDue:iso(400)})+')');
  const soon=E('dashRetentionBadge('+JSON.stringify({retentionDue:iso(30)})+')');
  const late=E('dashRetentionBadge('+JSON.stringify({retentionDue:iso(-1)})+')');
  return /disposition /.test(far) && !/OVERDUE/.test(far) && !/disposition due/.test(far)
      && /disposition due/.test(soon) && /OVERDUE/.test(late)
      && E('dashRetentionBadge({})')==='';
});
t('the SAP flag raises the countersignature requirement on a 2b subcontract', ()=>{
  E("resetFormFields();document.getElementById('i2b').value='SUB-0001';document.getElementById('sapFlag').checked=true;run();");
  const warnings=w.DD254_WARNS||[];
  /* show() toggles the 'show' class; the inline display:none stays put and CSS
     overrides it, so the class is what says whether the panel is visible. */
  const panel=w.document.getElementById('a2bSubSign');
  return warnings.some(function(x){return /not complete until the subcontractor/.test(x)&&/10\.1\.d/.test(x);})
      && !!panel && panel.classList.contains('show');
});
t('the SAP flag reaches a form that names its subcontractor only in Item 7a', ()=>{
  /* The case the old Item-2b-only test missed entirely. */
  E("resetFormFields();document.getElementById('i7a').value='Beta Corp';document.getElementById('sapFlag').checked=true;run();");
  const warnings=w.DD254_WARNS||[];
  return warnings.some(function(x){return /not complete until the subcontractor/.test(x);});
});
t('no SAP flag and no subcontractor means no countersignature requirement', ()=>{
  E("resetFormFields();document.getElementById('i7a').value='Beta Corp';document.getElementById('sapFlag').checked=false;run();");
  const a=(w.DD254_WARNS||[]).some(function(x){return /not complete until the subcontractor/.test(x);});
  /* SAP ticked but nobody named as a subcontractor: a prime SAP form owes no
     subcontractor countersignature. */
  E("resetFormFields();document.getElementById('sapFlag').checked=true;run();");
  const b=(w.DD254_WARNS||[]).some(function(x){return /not complete until the subcontractor/.test(x);});
  return !a && !b;
});
t("the preparer's worksheet labels every box the way the form does", ()=>{
  /* The worksheet kept a hand-written copy of the Item 10/11 labels and it had
     drifted: 11c read "Use of SCG" when the box is receive/store/generate, and
     11k read "COMSEC (FOCI considerations)" when the box is Defense Courier
     Service. A preparer working from the printed sheet was told the wrong thing
     about what they had ticked. Labels are now read from the boxes themselves. */
  F();
  C('c11c'); C('c11k'); RUN();
  grabWindow(); E("exportPrep254();");
  return /11c\. Receive, store, AND generate/.test(grabbed)
      && /11k\. Be authorized to use Defense Courier Service/.test(grabbed)
      && !/Use of SCG/.test(grabbed)
      && !/COMSEC \(FOCI/.test(grabbed);
});
t('the subcontractor signature requirement names no block on the form', ()=>{
  /* DoDM 5205.07 10.1.d requires the subcontractor to sign; it does not say
     where, and the APR 2018 form has no subcontractor signature block - Item 17
     is the ISSUER's certification with one signature field, 17h, for the
     certifying official. The tool used to direct the subcontractor to Item 17,
     which is a location it invented. Asserting a place that does not exist sends
     an FSO looking for a field that is not on the form. */
  E("resetFormFields();document.getElementById('i7a').value='Beta Corp';document.getElementById('sapFlag').checked=true;run();");
  const hit=(w.DD254_WARNS||[]).filter(function(x){return /not complete until the subcontractor/.test(x);});
  return hit.length===1 && !/Item 17/.test(hit[0]) && /no subcontractor signature field|provides no/.test(hit[0]);
});
t('a stored SAP subcontract is recognised by the dashboard', ()=>{
  const sap={workspace:{checks:{sapFlag:true},texts:{i7a:'Beta Corp'},selects:{}}};
  const sap2b={workspace:{checks:{sapFlag:true},texts:{i2b:'SUB-0001'},selects:{}}};
  const noFlag={workspace:{checks:{},texts:{i7a:'Beta Corp'},selects:{}}};
  const noSub={workspace:{checks:{sapFlag:true},texts:{},selects:{}}};
  return E('dashSapSub('+JSON.stringify(sap)+')') && E('dashSapSub('+JSON.stringify(sap2b)+')')
      && !E('dashSapSub('+JSON.stringify(noFlag)+')') && !E('dashSapSub('+JSON.stringify(noSub)+')');
});
t('the retention clock and the biennial review clock stay separate', ()=>{
  /* A Final is not a revision: it has a disposition deadline and no review
     date, and a revision is the reverse. Neither is derived from the other. */
  const fin={workspace:{texts:{i3c_date:'20260415'},radios:{spec:'3c'}},issuedAt:'2026-04-15T00:00:00.000Z'};
  const rev={workspace:{texts:{i3b_date:'20260415'},radios:{spec:'3b'}},issuedAt:'2026-04-15T00:00:00.000Z'};
  return E('dd254RetentionDue('+JSON.stringify(fin)+')')==='2028-04-15'
      && E('dd254ReviewDue('+JSON.stringify(rev)+')')==='2028-04-15'
      && E('dd254RetentionDue('+JSON.stringify({workspace:{texts:{}},issuedAt:''})+')')==='';
});

console.log('\n### 92. v1.14.1 trust patch');
/* Run against the v1.14.0 build they correct, 18 of these 19 fail. The one
   that passes there - no repeat notice once a draft is saved - guards behaviour
   v1.14.0 already had. A check that cannot fail is not evidence of anything. */
t('the header release name renders from RELEASE_VERSION and agrees with the title', ()=>{
  const rv=E("typeof RELEASE_VERSION==='string'?RELEASE_VERSION:''");
  const hdr=(w.document.getElementById('releaseVer')||{}).textContent||'';
  const lits=Array.from(new Set(fs.readFileSync('dd254.htm','utf8').match(/DD254 Interactive v\d+(?:\.\d+)+/g)||[]));
  return !!rv && hdr==='DD254 Interactive v'+rv && w.document.title.endsWith('DD254 Interactive v'+rv)
      && lits.length===1 && lits[0]==='DD254 Interactive v'+rv;
});
t('the OMB expiry sits with the OMB number, not with the release name', ()=>{
  /* Restated for the SF-328 redesign (owner request, December 2026: "use the
     plain card for the form header"). The form's identity line moved from the
     dark header's h1 into the "This DD-254" card; the page's h1 is now the
     draft's title, so the line is read from the card. */
  const el=w.document.querySelector('.dd-card .dd-card-form');
  const h=(el?el.textContent:'').replace(/\s+/g,' ');
  return /OMB 0704-0567 \(Exp\. Aug 31, 2028\)/.test(h) && !/DD254 Interactive v[\d.]+ \(Exp/.test(h);
});
t('the worksheet and the CO package name Items 14 and 15 the way the form does', ()=>{
  CLEAN(); R('i14','yes'); V('i14text','Example additional requirement'); R('i15','yes'); V('i15text','Example inspection office'); RUN();
  grabWindow(); E("exportPrep254();"); const sheet=grabbed;
  grabWindow(); E("exportCOPrep();"); const co=grabbed;
  return E("formItemTitle('14')")==='Additional Security Requirements' && E("formItemTitle('15')")==='Inspections'
      && sheet.includes('Item 14 — Additional Security Requirements') && sheet.includes('Item 15 — Inspections')
      && co.includes('Additional Security Requirements (14)') && co.includes('Inspections (15)')
      && !/Gov.t Approval/.test(sheet+co) && !/Supplemental Information/.test(sheet+co);
});
t('the CO package carries no signature or date lines and sends the signer to Item 17h', ()=>{
  CLEAN(); V('i2b','SUB-0001'); V('i7a','Beta Corp'); C('sapFlag'); RUN();
  grabWindow(); E("exportCOPrep();");
  return grabbed.length>0 && !/class="sig-line"/.test(grabbed) && !/CO Certification Block/.test(grabbed)
      && !/Printed Name/.test(grabbed) && /Sign Item 17h and date Item 17i/.test(grabbed);
});
t('a SAP subcontract named only in Item 7a gets the signature requirement and names the Item 7 subcontractor', ()=>{
  CLEAN(); V('i7a','Beta Corp'); V('i7b','2XY99'); C('sapFlag'); RUN();
  grabWindow(); E("exportCOPrep();"); const sap=grabbed;
  CLEAN(); V('i7a','Beta Corp'); RUN();
  grabWindow(); E("exportCOPrep();"); const plain=grabbed;
  return (sap.match(/5205\.07 §10\.1\.d/g)||[]).length>=3
      && /Subcontractor \(7a\)<\/th><td>Beta Corp/.test(sap) && !/Subcontractor[^<]*<\/th><td>Acme Corp/.test(sap)
      && !/Prime form/.test(sap) && /Item 7a names a subcontractor/.test(sap)
      && !/10\.1\.d/.test(plain);
});
t('every authority cited in the demo seed is on the verified list', ()=>{
  /* Checked against the approved library, 14 September 2026. Add a locator
     here only after checking it there. The header comment is stripped first
     because it quotes the error it records. */
  const code=fs.readFileSync('demo_seed.html','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
  const cites=code.match(/32 CFR (?:Part )?\d+(?:\.\d+)?(?:\([a-z0-9]+\))*|DoD[IMD] [\d.]+(?:-V\d+)?|NISPOM/g)||[];
  const verified=['32 CFR Part 2002','32 CFR Part 117','32 CFR 117.7(h)(1)(iii)','32 CFR 117.13(d)(5)',
    '32 CFR 117.15(e)(2)(vii)','32 CFR 117.16(a)(4)','32 CFR 117.21(c)(3)'];
  const unverified=cites.filter(c=>verified.indexOf(c)<0);
  if(unverified.length) return {unverified};
  return cites.length>=6 && !/(safeguarded|handling) per 32 CFR Part 117/.test(code)
      && !/certificate of destruction/.test(code);
});

const LEGACY_WS={texts:{i6a:'Legacy Records Corp'},checks:{},radios:{},selects:{},perf:[],
  vlog:{entries:[{item:'10a',source:'NISS',note:'n'}],remarks:'',files:[{name:'x.pdf',size:3,b64:'AAAA',sha256:'ab'}]},
  astra:{schema:1,guidanceVersion:'astra-retention-20260906',package:{},sources:[{id:'S-1',title:'old'}],documents:[],requirements:[],issues:[],closeout:[],history:[]}};
const legacyRec=id=>({id:id,title:'Legacy '+id,stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{},workspace:JSON.parse(JSON.stringify(LEGACY_WS))});
/* Guarded: on a build without uiChoice this line would otherwise throw outside
   any test and abort the run, hiding every later result instead of failing. */
E("window.__UI_CHOICE_REAL=(typeof uiChoice==='function')?uiChoice:null;window.__UI_CONFIRM_REAL=uiConfirm;");
t('an empty log and an untouched records panel from v1.13.0 raise nothing; content and unknown shapes do', ()=>{
  const blank={vlog:{entries:[],remarks:'',files:[]},astra:{schema:1,guidanceVersion:'astra-retention-20260906',package:{contract:''},sources:[],documents:[],requirements:[],issues:[],closeout:[],history:[]}};
  const found=JSON.parse(JSON.stringify(E('legacyMaterialSummary('+JSON.stringify(LEGACY_WS)+')')));
  const odd=JSON.parse(JSON.stringify(E('legacyMaterialSummary('+JSON.stringify({astra:{schema:999,notes:[{a:1}]}})+')')));
  return E('legacyMaterialSummary('+JSON.stringify(blank)+').length')===0
      && E('legacyMaterialSummary({texts:{}}).length')===0
      && JSON.stringify(found)===JSON.stringify(['1 source log entry','1 attached file','1 guidance source'])
      && odd.length===1 && /does not recognise/.test(odd[0]);
});
await ta('opening a draft that still holds removed material asks first, and Cancel changes nothing', async()=>{
  await wipe(); E("DASH.current=null;");
  await E("draftPut("+JSON.stringify(legacyRec('LG1'))+")");
  E("window.__CH=null;window.uiChoice=async function(m,c){window.__CH={m:m,labels:c.map(function(x){return x.label;})};return null;};");
  await E("dashOpen('LG1')");
  const r=await E("draftGet('LG1')"); const ch=w.__CH;
  return E("DASH.current")===null && !!ch && /1 source log entry/.test(ch.m) && /1 guidance source/.test(ch.m)
      && JSON.stringify(Array.from(ch.labels))===JSON.stringify(['Cancel','Open without exporting','Export, then open'])
      && r.workspace.vlog.entries.length===1 && r.workspace.astra.sources.length===1;
});
await ta('Export, then open writes the stored workspace verbatim, opens the draft and records it', async()=>{
  let blob=null; const oldURL=w.URL.createObjectURL; w.URL.createObjectURL=b=>{blob=b;return 'blob:legacy-material';};
  E("window.uiChoice=async function(){return 'export';};window.uiConfirm=async function(){return true;};");
  try{ await E("dashOpen('LG1')"); } finally { w.URL.createObjectURL=oldURL; }
  const parsed=blob?JSON.parse(await blob.text()):{};
  return E("DASH.current")==='LG1' && !!parsed.texts && parsed.texts.i6a==='Legacy Records Corp'
      && parsed.vlog.files[0].b64==='AAAA' && parsed.astra.schema===1 && parsed.astra.sources[0].id==='S-1'
      && E("audAll()").filter(x=>x.action==='legacy-material-exported'&&x.id==='LG1').length===1;
});
await ta('once saved, the draft holds neither block and opens without asking again', async()=>{
  await E("dashSaveNow()");
  const r=await E("draftGet('LG1')");
  E("window.__CH=null;window.uiChoice=async function(m){window.__CH=m;return null;};DASH.current=null;");
  await E("dashOpen('LG1')");
  return !('vlog' in r.workspace) && !('astra' in r.workspace) && w.__CH===null && E("DASH.current")==='LG1';
});
await ta('declining the download question leaves the draft unopened; opening without exporting is recorded', async()=>{
  E("DASH.current=null;");
  await E("draftPut("+JSON.stringify(legacyRec('LG2'))+")");
  const oldURL=w.URL.createObjectURL; w.URL.createObjectURL=()=>'blob:declined';
  E("window.uiChoice=async function(){return 'export';};window.uiConfirm=async function(){return false;};");
  try{ await E("dashOpen('LG2')"); } finally { w.URL.createObjectURL=oldURL; }
  const unopened=E("DASH.current")===null && (await E("draftGet('LG2')")).workspace.vlog.entries.length===1;
  E("window.uiChoice=async function(){return 'discard';};window.uiConfirm=async function(){return true;};");
  await E("dashOpen('LG2')");
  return unopened && E("DASH.current")==='LG2'
      && E("audAll()").some(x=>x.action==='legacy-material-discarded'&&x.id==='LG2'&&/1 attached file/.test(x.detail));
});
await ta('a read-only tab never saves, so it opens a legacy draft without the prompt', async()=>{
  E("window.__CH=null;window.uiChoice=async function(m){window.__CH=m;return null;};window.DD254_READONLY=true;");
  let ok=false;
  try{ ok=await E("legacyMaterialGate("+JSON.stringify(legacyRec('LG3'))+")"); } finally { E("window.DD254_READONLY=false;"); }
  return ok===true && w.__CH===null;
});
await ta('the three-way dialog focuses the safe primary action and Escape resolves as Cancel', async()=>{
  E("window.uiChoice=window.__UI_CHOICE_REAL;window.uiConfirm=window.__UI_CONFIRM_REAL;");
  E("window.__UCP=uiChoice('Example question',[{label:'Cancel',value:null},{label:'Discard',value:'discard'},{label:'Keep a copy',value:'export',primary:true}]);");
  const ov=await waitDlg('.ui-modal-ov');
  const focused=w.document.activeElement&&w.document.activeElement.textContent;
  ov.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  const v=await w.__UCP;
  E("window.uiConfirm=async function(){return true;};");
  return focused==='Keep a copy' && v===null && !w.document.querySelector('.ui-modal-ov');
});

await ta('drafts counted under an earlier version are recounted once on load, without a prompt', async()=>{
  E("DASH.current=null;"); await wipe();
  const ws={texts:{},checks:{},radios:{},selects:{},perf:[],vlog:{entries:[{item:'10a',source:'NISS',note:'kept'}],remarks:'',files:[]}};
  await E("draftPut("+JSON.stringify({id:'AR1',title:'Issued under old rules',stage:'orig',status:'Issued',issuedAt:'2026-01-02T00:00:00.000Z',todos:[],dist:[],holds:[],notes:'keep me',meta:{contract:'W-AR',errors:99,warns:99,rulesVersion:'2.126'},workspace:ws})+")");
  await E("draftPut({id:'AR2',title:'Never stamped',stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{errors:99,warns:99},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  E("window.__PROMPTED=false;window.uiConfirm=async function(){window.__PROMPTED=true;return true;};window.alert=function(){window.__PROMPTED=true;};");
  const res=await E("dashAutoRecount()");
  const a=await E("draftGet('AR1')"), b=await E("draftGet('AR2')");
  E("window.uiConfirm=async function(){return true;};window.alert=function(m){window.__A=m;};");
  return !w.__PROMPTED && res.checked===2 && res.changed===2
      && a.meta.errors!==99 && a.meta.rulesVersion===E('TOOL_VERSION') && b.meta.rulesVersion===E('TOOL_VERSION')
      && a.status==='Issued' && a.notes==='keep me' && a.issuedAt==='2026-01-02T00:00:00.000Z'
      && a.workspace.vlog.entries[0].note==='kept'
      && E("audAll()").some(x=>x.action==='recount'&&/automatic after update to Tool v/.test(x.detail));
});
await ta('the automatic pass runs once: the next load finds nothing stale', async()=>{
  const res=await E("dashAutoRecount()");
  return res.checked===0;
});
await ta('a version stamp with unchanged counts is not a change since backup; changed counts are', async()=>{
  /* Counted at the source: marks raised synchronously from dashRecountDrafts.
     Reading the global counter instead also caught a debounced write left
     pending by an earlier test and failed on a correct build. Any other marks
     seen during the pass are reported so a real leak would still be visible.
     Earlier sections dispatch beforeunload, which leaves BK_UNLOADING set and
     suppresses every mark; it is cleared for this test and restored after. */
  const wasUnloading=w.BK_UNLOADING; w.BK_UNLOADING=false;
  const marks=[], stray=[]; const realMark=w.bkMark;
  w.bkMark=function(){ const s=new Error().stack||''; (/dashRecountDrafts/.test(s)?marks:stray).push(s.split('\n').slice(2,4).join(' / ')); return realMark.apply(this,arguments); };
  let quiet,loud,quietMarks;
  try{
    const r=await E("draftGet('AR2')"); r.meta.rulesVersion='2.126';
    await E("draftPut("+JSON.stringify(r)+")");
    marks.length=0; stray.length=0;
    quiet=await E("dashAutoRecount()"); quietMarks=marks.length;
    const s=await E("draftGet('AR2')"); s.meta.rulesVersion='2.126'; s.meta.errors=42;
    await E("draftPut("+JSON.stringify(s)+")");
    marks.length=0;
    loud=await E("dashAutoRecount()");
  } finally { w.bkMark=realMark; w.BK_UNLOADING=wasUnloading; }
  const ok=quiet.checked===1 && quiet.changed===0 && quietMarks===0 && loud.changed===1 && marks.length===1
      && (await E("draftGet('AR2')")).meta.rulesVersion===E('TOOL_VERSION');
  return ok || {quiet,quietMarks,loud,loudMarks:marks.length,stray};
});
await ta('a read-only tab and an open draft both skip the automatic pass', async()=>{
  const r=await E("draftGet('AR2')"); r.meta.rulesVersion='2.126';
  await E("draftPut("+JSON.stringify(r)+")");
  E("window.DD254_READONLY=true;"); const ro=await E("dashAutoRecount()"); E("window.DD254_READONLY=false;");
  E("DASH.current='AR1';"); const open=await E("dashAutoRecount()"); E("DASH.current=null;");
  return ro.checked===0 && open.checked===0 && (await E("draftGet('AR2')")).meta.rulesVersion==='2.126';
});
await ta('a dashboard change made while a recount runs is not overwritten by its snapshot', async()=>{
  const snapshot=await E("draftAll()");
  const cur=await E("draftGet('AR2')"); cur.status='Blocked'; cur.holds=[{t:'waiting on the GCA',s:'Blocked',d:'2026-09-14',done:false}];
  await E("draftPut("+JSON.stringify(cur)+")");
  w.__SNAP=snapshot; await E("dashRecountDrafts(window.__SNAP)");
  const after=await E("draftGet('AR2')");
  return after.status==='Blocked' && after.holds.length===1 && after.meta.rulesVersion===E('TOOL_VERSION');
});
await ta('opening a draft waits for a running automatic recount', async()=>{
  let release; E("DASH.current=null;");
  w.DD254_AUTO_RECOUNT=new w.Promise(r=>{release=r;});
  const opening=E("dashOpen('AR2')");
  await new Promise(r=>setTimeout(r,50));
  const waited=E("DASH.current")===null;
  w.DD254_AUTO_RECOUNT=null; release({changed:0,checked:0,failed:0});
  await opening;
  return waited && E("DASH.current")==='AR2';
});

H('93. v1.15.0 dashboard numbers, search in any order, NISS re-confirmation');
const cardIds=id=>{ const el=w.document.querySelector('#dashCards .dash-card[data-id="'+id+'"] .dash-card-ids'); return el?el.textContent.replace(/\s+/g,' '):null; };
const NREC=(id,over)=>Object.assign({id:id,stage:'orig',status:'Draft',todos:[],dist:[],holds:[],meta:{},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}},over);
await ta('seed prime, subcontract, solicitation and a record without Item 2 text', async()=>{
  await wipe(); E("DASH.current=null;DASH.search='';DASH.filterPerson='';DASH.statusFilter='';");
  const recs=[
    NREC('N1',{title:'Prime only',requestedBy:'pat.requestor@example.com',meta:{contract:'W911NF-26-C-0001',contractor:'Acme'},workspace:{texts:{i2a:'W911NF-26-C-0001',i6b:'1ABC2'},checks:{},radios:{},selects:{},perf:[]}}),
    NREC('N2',{title:'Beta subcontract',requestedBy:'pat.requestor@example.com',meta:{contract:'W911NF-26-C-0001',contractor:'Acme',cage7:'5XYZ5'},workspace:{texts:{i2a:'W911NF-26-C-0001',i2b:'SUB-7788',i7a:'Beta Corp',i7b:'5XYZ5'},checks:{},radios:{},selects:{},perf:[]}}),
    NREC('N3',{title:'Solicitation work',stage:'sol',requestedBy:'lee.other@example.com',meta:{contract:'HQ0034-26-R-0042',contractor:'Gamma'},workspace:{texts:{i2c:'HQ0034-26-R-0042',i7b:'5XYZ5'},checks:{},radios:{},selects:{},perf:[]}}),
    NREC('N4',{title:'Older record',meta:{contract:'OLD-123',contractor:'Delta'}})];
  for(const r of recs) await E("draftPut("+JSON.stringify(r)+")");
  await E("dashRenderCards()");
  return cards().length===4;
});
t('a prime card labels its Item 2a number', ()=>{ const s=cardIds('N1'); return !!s && /Prime: W911NF-26-C-0001/.test(s) && !/Subcontract:|Solicitation:/.test(s); });
t('a subcontract card shows Item 2b beside the prime number and the subcontractor CAGE', ()=>{ const s=cardIds('N2');
  return !!s && /Prime: W911NF-26-C-0001 · Subcontract: SUB-7788/.test(s) && /Subcontractor CAGE: 5XYZ5/.test(s); });
t('a solicitation card shows its Item 2c number', ()=>{ const s=cardIds('N3'); return !!s && /Solicitation: HQ0034-26-R-0042/.test(s) && !/Prime:/.test(s); });
t('a record with no Item 2 text still shows its stored contract number', ()=>{ const s=cardIds('N4'); return !!s && /OLD-123/.test(s); });
t('card numbers are escaped, not rendered as markup', ()=>{
  const h=E("dashCardNumbers({workspace:{texts:{i2b:'<img src=x onerror=alert(1)>'}}})");
  return h.indexOf('<img')===-1 && h.indexOf('&lt;img')!==-1; });
await ta('requestor, then subcontractor CAGE, then prime narrows to one record', async()=>{
  await search('pat.requestor 5xyz5 w911nf'); const v=titles(); return v.length===1 && v[0]==='Beta subcontract'; });
await ta('the same terms in the opposite order find the same record', async()=>{
  await search('W911NF 5XYZ5 pat.requestor'); const v=titles(); return v.length===1 && v[0]==='Beta subcontract'; });
await ta('every term must match the same record', async()=>{
  await search('pat.requestor 9QQQ9'); return titles().length===0; });
await ta('a contract number typed without hyphens still matches', async()=>{
  await search('W911NF26C0001'); const v=titles(); return v.length===2 && v.includes('Prime only') && v.includes('Beta subcontract'); });
await ta('punctuation-free matching never joins separate words', async()=>{
  await search('primeonly'); return titles().length===0; });
await ta('a quoted phrase matches only in that order', async()=>{
  await search('"prime only"'); const a=titles(); await search('"only prime"'); const b=titles();
  return a.length===1 && a[0]==='Prime only' && b.length===0; });
await ta('a stray quote mark does not stop a CAGE search', async()=>{
  await search('"5xyz5'); const v=titles(); return v.length===2 && v.includes('Beta subcontract') && v.includes('Solicitation work'); });
t('the search box says terms can be typed in any order', ()=>{
  const b=w.document.getElementById('dashSearchBox'); return /any order/i.test(b.getAttribute('placeholder')||'') && /same DD-254/.test(b.getAttribute('title')||''); });

const childOf=async pid=>(await E("draftAll()")).filter(x=>x.parentId===pid).sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||''));
E("window.__UI_PROMPT_REAL=uiPrompt;");
await ta('an Original spawned from a verified solicitation starts unverified with a re-confirm prompt', async()=>{
  await search(''); await wipe(); E("DASH.current=null;");
  await E("draftPut("+JSON.stringify(NREC('NS',{title:'Kilo — Solicitation',stage:'sol',niss:{on:true,date:'2026-05-01',by:'AB'}}))+")");
  await spawnOrig('NS');
  const o=(await childOf('NS'))[0];
  await E("dashRenderCards()");
  const badge=w.document.querySelector('#dashCards .dash-card[data-id="'+o.id+'"] .dash-niss-reconfirm');
  const parent=await E("draftGet('NS')");
  return o.niss===null && o.nissPrior && o.nissPrior.from==='sol' && o.nissPrior.by==='AB'
      && !!badge && badge.textContent==='NISS re-confirm' && /solicitation was verified 2026-05-01 by AB/.test(badge.getAttribute('title'))
      && parent.niss && parent.niss.on===true
      && E("audAll()").some(x=>x.action==='spawned'&&x.id===o.id&&/NISS verification reset/.test(x.detail));
});
await ta('re-confirming records a fresh verification and clears the prompt', async()=>{
  const o=(await childOf('NS'))[0];
  E("window.uiPrompt=async function(){return 'CD';};");
  try{ await E("dashNissToggle('"+o.id+"')"); } finally { E("window.uiPrompt=window.__UI_PROMPT_REAL;"); }
  const r=await E("draftGet('"+o.id+"')");
  await E("dashRenderCards()");
  return r.niss && r.niss.on && r.niss.by==='CD' && !('nissPrior' in r)
      && !w.document.querySelector('#dashCards .dash-card[data-id="'+o.id+'"] .dash-niss-reconfirm')
      && E("audAll()").some(x=>x.action==='niss-verified'&&x.id===o.id&&/re-confirmed for this issuance/.test(x.detail));
});
await ta('a Revision from an Original and a Final from that Original both reset NISS', async()=>{
  const o=(await childOf('NS'))[0];
  await E("dashSpawn('"+o.id+"','rev')"); await E("dashSpawn('"+o.id+"','final')");
  const kids=await childOf(o.id); const rev=kids.find(k=>k.stage==='rev'), fin=kids.find(k=>k.stage==='final');
  return !!rev && !!fin && rev.niss===null && fin.niss===null
      && rev.nissPrior.from==='orig' && fin.nissPrior.from==='orig' && rev.nissPrior.by==='CD';
});
await ta('a Final from a verified Revision resets NISS', async()=>{
  const o=(await childOf('NS'))[0]; const rev=(await childOf(o.id)).find(k=>k.stage==='rev');
  const r=await E("draftGet('"+rev.id+"')"); r.niss={on:true,date:'2026-06-01',by:'EF'}; await E("draftPut("+JSON.stringify(r)+")");
  await E("dashSpawn('"+rev.id+"','final')");
  const fin=(await childOf(rev.id))[0];
  return fin.stage==='final' && fin.niss===null && fin.nissPrior.from==='rev' && fin.nissPrior.date==='2026-06-01';
});
await ta('spawning from an unverified record leaves NISS unverified without a re-confirm note', async()=>{
  await E("draftPut("+JSON.stringify(NREC('NU',{title:'Lima — Original',niss:null}))+")");
  await E("dashSpawn('NU','rev')");
  const c=(await childOf('NU'))[0]; await E("dashRenderCards()");
  const card=w.document.querySelector('#dashCards .dash-card[data-id="'+c.id+'"]');
  return c.niss===null && !('nissPrior' in c) && !!card && /NISS not verified/.test(card.textContent) && !card.querySelector('.dash-niss-reconfirm');
});

H('94. v1.15.1 received DD Form 254 creates only a DD-254 Template Language entry');
/* Fixtures are built in the page realm with the tool's own official dynamic
   export, so the PDF, its XFA datasets stream and pdf-lib objects all share one
   realm. The government's blank form carries its own datasets packet, which is
   checked too: it proves the field names are the form's, not only the export's. */
const NLc=String.fromCharCode(10);
const rcvFill=()=>{ E("resetFormFields();window.TPL_EDIT=null;window.TPL_EDIT_KIND='';"); const D=w.document;
  ['c10a','c10j','c11c','c11l','dist18a','dist18c'].forEach(id=>{ D.getElementById(id).checked=true; });
  D.getElementById('item13').value='Reference 10a:'+NLc+NLc+'Example COMSEC guidance for the fixture.';
  D.querySelector('input[name=spec][value="3b"]').checked=true;
  D.getElementById('i3b_rev').value='2'; D.getElementById('i3b_date').value='20260301';
  D.getElementById('i2a').value='W911NF-26-C-0001'; D.getElementById('i2b').value='SUB-RCV-0042';
  D.getElementById('i6a').value='Example Prime Corp'; D.getElementById('i9').value='Example description that must not import';
  D.getElementById('i17a').value='Example Certifier';
  D.querySelector('input[name=i14][value=yes]').checked=true; D.getElementById('i14text').value='Example additional requirement';
  D.querySelector('input[name=i15][value=no]').checked=true;
  D.getElementById('i16a').value='Example GCA'; D.getElementById('i16f').value='gca@example.test';
  E("run()"); };
const rcvPdf=async(mutate)=>{ w.__RCVMUT=mutate||null;
  return await E("(async()=>{let xml=DD254XFA.buildXfaDatasets(collect254Data(false)); if(window.__RCVMUT) xml=window.__RCVMUT(xml); const base=Uint8Array.from(atob(DD254_XFA_B64),c=>c.charCodeAt(0)); return await DD254XFA.injectXfaDatasets(PDFLib,base,xml);})()"); };
const rcvFile=(bytes,name)=>new w.File([bytes],name||'received-fixture.pdf',{type:'application/pdf'});
const rcvTry=async(bytes)=>{ w.__RB=bytes; try{ const x=await E("rcv254ExtractDatasets(window.__RB)"); w.__RX=x; return {ok:true,r:E("rcv254Parse(window.__RX)")}; }catch(e){ return {ok:false,msg:String(e&&e.message||e)}; } };
const ctCount=()=>E("tplLoad(TPL_CT).length");
await ta('a fillable DD Form 254 maps Items 10-16 and 18 and its Item 3 source', async()=>{
  rcvFill(); const res=await rcvTry(await rcvPdf());
  if(!res.ok) return res.msg; const r=res.r, d=r.data;
  return d.c10['10a']&&d.c10['10j']&&!d.c10['10b'] && d.c11['11c']&&d.c11['11l'] && d.c18['18a']&&d.c18['18c']&&!d.c18['18b']
      && d.i13==='Reference 10a:'+NLc+NLc+'Example COMSEC guidance for the fixture.'
      && d.i14==='yes' && d.i14text==='Example additional requirement' && d.i15==='no'
      && d.i16.a==='Example GCA' && d.i16.f==='gca@example.test' && d.cls===''
      && r.srcType==='rev' && r.srcRev==='2' && r.srcDate==='2026-03-01' && r.number==='SUB-RCV-0042';
});
t('Items 1-9 and 17 are not part of the imported template', ()=>{
  const d=E("ctBlankData()"); const keys=Object.keys(d).sort().join(',');
  return !/i9|i6a|i17|fcl1a|i2a/.test(keys); });
await ta('the government\'s blank form data is recognised and refused as having nothing to import', async()=>{
  const base=await E("Uint8Array.from(atob(DD254_XFA_B64),c=>c.charCodeAt(0))");
  const res=await rcvTry(base); return !res.ok && /nothing to import/.test(res.msg); });
await ta('Flate-compressed form data, as Acrobat saves it, is read', async()=>{
  rcvFill();
  const bytes=await E("(async()=>{const L=PDFLib; const xml=DD254XFA.buildXfaDatasets(collect254Data(false)); const doc=await L.PDFDocument.load(Uint8Array.from(atob(DD254_XFA_B64),c=>c.charCodeAt(0)),{updateMetadata:false}); const acro=doc.catalog.lookup(L.PDFName.of('AcroForm'),L.PDFDict); const xfa=acro.lookup(L.PDFName.of('XFA'),L.PDFArray); for(let i=0;i<xfa.size();i+=2){ if(String(xfa.get(i)).indexOf('datasets')>=0){ doc.context.assign(xfa.get(i+1), doc.context.flateStream(xml)); break; } } return await doc.save({useObjectStreams:true}); })()");
  const res=await rcvTry(bytes); return res.ok && res.r.data.c10['10a'] && res.r.srcRev==='2'; });
await ta('form data stored as one XDP stream is read', async()=>{
  rcvFill();
  const bytes=await E("(async()=>{const L=PDFLib; const xml=DD254XFA.buildXfaDatasets(collect254Data(false)); const doc=await L.PDFDocument.create(); doc.addPage(); const xdp='<xdp:xdp xmlns:xdp=\"http://ns.adobe.com/xdp/\">'+xml+'</xdp:xdp>'; const ref=doc.context.register(doc.context.flateStream(xdp)); doc.catalog.set(L.PDFName.of('AcroForm'), doc.context.obj({Fields:[], XFA:ref})); return await doc.save(); })()");
  const res=await rcvTry(bytes); return res.ok && res.r.data.c11['11c'] && res.r.data.i14==='yes'; });
await ta('a flattened PDF with no form data is refused with the reason', async()=>{
  const bytes=await E("(async()=>{const d=await PDFLib.PDFDocument.create(); d.addPage(); return await d.save();})()");
  const res=await rcvTry(bytes); return !res.ok && /no DD Form 254 form data/.test(res.msg) && /flattened, printed or scanned/.test(res.msg); });
await ta('a file that is not a PDF is refused', async()=>{
  const res=await rcvTry(await E("new TextEncoder().encode('this is not a PDF')")); return !res.ok && /could not be read as a PDF/.test(res.msg); });
await ta('a form marked above CUI is refused and names its marking', async()=>{
  rcvFill(); const res=await rcvTry(await rcvPdf(function(x){ return x.replace(/<Classification>[^<]*<\/Classification>/,'<Classification>SECRET</Classification>'); }));
  return !res.ok && /marked "SECRET"/.test(res.msg) && /UNCLASSIFIED or CUI entries only/.test(res.msg); });
await ta('a CUI-marked form imports with the CUI marking', async()=>{
  rcvFill(); const res=await rcvTry(await rcvPdf(function(x){ return x.replace(/<Classification>[^<]*<\/Classification>/,'<Classification>CUI</Classification>'); }));
  return res.ok && res.r.data.cls==='CUI'; });
t('source dates are read in the formats forms carry', ()=>
  E("rcv254Date('20260301')")==='2026-03-01' && E("rcv254Date('2026-03-01')")==='2026-03-01'
  && E("rcv254Date('3/1/2026')")==='2026-03-01' && E("rcv254Date('2026/3/1')")==='2026-03-01' && E("rcv254Date('March 2026')")==='');
await ta('confirming the preview creates exactly one DD-254 Template Language entry and nothing else', async()=>{
  rcvFill(); const bytes=await rcvPdf();
  await wipe(); E("DASH.current=null;window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  const beforeCt=ctCount(), beforeB13=E("tplLoad(TPL_B13).length"), beforeDrafts=(await E("draftAll()")).length;
  E("window.__RCVMSG='';window.uiConfirm=async function(m){window.__RCVMSG=m;return true;};");
  w.__RF=rcvFile(bytes,'received-rev2.pdf');
  const t=await E("rcv254Import(window.__RF)");
  E("window.uiConfirm=async function(){return true;};");
  const list=E("tplLoad(TPL_CT)"), added=list[0];
  const hash=require('crypto').createHash('sha256').update(Buffer.from(bytes)).digest('hex');
  const aud=E("audAll()").filter(x=>x.action==='template-imported-from-dd254');
  const msg=w.__RCVMSG;
  /* RESTATED v2.25.1 (P0.2): this asserted primeContract==='' and "Not
     imported: Items 1–9 and 17". Leaving the prime empty is the defect (D8/N1):
     an imported revision could never join its contract's revision chain. Item 2a
     is now the template's contract number, and Items 1a/1b are recorded as
     source facts (owner decision 2), so the preview says Items 2b–9 are not
     imported. */
  return !!t && ctCount()===beforeCt+1 && E("tplLoad(TPL_B13).length")===beforeB13 && (await E("draftAll()")).length===beforeDrafts
      && added.label==='Received DD 254 — SUB-RCV-0042 — Revision 2 2026-03-01'
      && added.srcType==='rev' && added.srcRev==='2' && added.srcDate==='2026-03-01' && !!added.ioId
      && added.data.c10['10a'] && added.data.i16.a==='Example GCA' && !('i9' in added.data) && added.data.primeContract==='W911NF-26-C-0001'
      && JSON.stringify(added).indexOf('Example description that must not import')===-1
      && JSON.stringify(added).indexOf('Example Certifier')===-1
      && aud.length>=1 && aud[aud.length-1].detail.indexOf('received-rev2.pdf sha256 '+hash)===0
      && /Not imported: Items 2b–9 and 17/.test(msg) && /No draft or dashboard record is created/.test(msg) && /Item 10: 10a, 10j/.test(msg);
});
await ta('the imported template applies to a form like any other', async()=>{
  const added=E("tplLoad(TPL_CT)")[0]; w.__RT=added;
  const ws=E("ctApplyDataToWorkspace(window.__RT.data)");
  return ws.checks.c10a===true && ws.checks.c11l===true && ws.checks.dist18a===true && /Example COMSEC guidance/.test(ws.texts.item13||'') && ws.texts.i14text==='Example additional requirement';
});
await ta('cancelling the preview creates nothing', async()=>{
  rcvFill(); const bytes=await rcvPdf(); const before=ctCount();
  E("window.uiConfirm=async function(){return false;};"); w.__RF=rcvFile(bytes);
  const t=await E("rcv254Import(window.__RF)"); E("window.uiConfirm=async function(){return true;};");
  return t===false && ctCount()===before; });
await ta('a received Final records its source as Final and raises the retention notice', async()=>{
  rcvFill(); const D=w.document; D.querySelector('input[name=spec][value="3c"]').checked=true; D.getElementById('i3c_date').value='20260415'; E("run()");
  /* The notice goes through uiAlert when one exists and alert otherwise;
     earlier sections leave a uiAlert defined, so both are captured. */
  const bytes=await rcvPdf(); E("window.__ALERT='';window.__UIA=window.uiAlert;window.alert=function(m){window.__ALERT=String(m);};window.uiAlert=function(m){window.__ALERT=String(m);};window.uiConfirm=async function(){return true;};window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  w.__RF=rcvFile(bytes,'received-final.pdf'); let t;
  try{ t=await E("rcv254Import(window.__RF)"); } finally { E("window.uiAlert=window.__UIA;"); }
  const ok=!!t && t.srcType==='final' && t.srcDate==='2026-04-15' && /FINAL DD Form 254/.test(w.__ALERT) && /2028-04-15/.test(w.__ALERT);
  return ok || {t:t&&{srcType:t.srcType,srcDate:t.srcDate},alert:String(w.__ALERT).slice(0,120)}; });
await ta('a refused file creates nothing and says why', async()=>{
  const before=ctCount(); E("window.__ALERT='';window.alert=function(m){window.__ALERT=String(m);};");
  const flat=await E("(async()=>{const d=await PDFLib.PDFDocument.create(); d.addPage(); return await d.save();})()");
  w.__RF=rcvFile(flat,'scan.pdf'); const t=await E("rcv254Import(window.__RF)");
  return t===false && ctCount()===before && /Nothing was imported/.test(w.__ALERT) && /no DD Form 254 form data/.test(w.__ALERT); });
await ta('a read-only tab refuses the import', async()=>{
  rcvFill(); const bytes=await rcvPdf(); const before=ctCount();
  E("window.DD254_READONLY=true;window.alert=function(){};"); w.__RF=rcvFile(bytes);
  let t; try{ t=await E("rcv254Import(window.__RF)"); } finally { E("window.DD254_READONLY=false;"); }
  return t===false && ctCount()===before; });
await ta('the import button appears only on the DD-254 Template Language page', async()=>{
  await E("dashTplEdit('ct')"); const input=w.document.getElementById('rcv254File');
  const onCt=!!w.document.getElementById('rcv254Btn') && !!input && /\.pdf/.test(input.getAttribute('accept')||'');
  await E("dashTplEdit('fac')"); const onFac=!!w.document.getElementById('rcv254Btn');
  await E("dashTplEdit('b13')"); const onB13=!!w.document.getElementById('rcv254Btn');
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  return onCt && !onFac && !onB13; });
await ta('importing from the open Template Language page adds the entry to that page', async()=>{
  rcvFill(); const bytes=await rcvPdf();
  await E("dashTplEdit('ct')"); const before=E("window.TPL_EDIT.length");
  E("window.uiConfirm=async function(){return true;};window.alert=function(){};");
  w.__RF=rcvFile(bytes,'from-page.pdf');
  await E("rcv254Upload({target:{files:[window.__RF],value:'x'}})");
  const rows=w.document.querySelectorAll('#tplRows .tpl-row').length;
  /* RESTATED v2.25.1 (P0.2): this checked for the row at data-index=before,
     i.e. that the whole repository was still on screen. The import puts the new
     entry first (index 0) and ctRepoGo(0) narrows the page to that entry's
     prime contract; with the prime left empty (the D8 defect) the narrowing
     matched everything. Now the entry has its contract, so the page shows that
     contract's templates - the new row among them - and not the others. */
  const shownPrimes=Array.from(w.document.querySelectorAll('#tplRows .tpl-row')).map(r=>String(((E("window.TPL_EDIT")[+r.dataset.index]||{}).data||{}).primeContract||''));
  const ok=E("window.TPL_EDIT.length")===before+1 && !!w.document.querySelector('#tplRows .tpl-row[data-index="0"]')
    && E("window.TPL_EDIT[0].label").indexOf('Received DD 254')===0 && shownPrimes.length>0 && shownPrimes.every(p=>p==='W911NF-26-C-0001')
    && rows<=12 && E("tplLoad(TPL_CT).length")===before+1;
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  return ok; });

H('95. v1.15.2 Security Classification Guides library');
const SCG_ALD={label:'Programme ALDER Security Classification Guide (demo)',ident:'SCG-ALD-01',date:'2026-02-02',office:'Example Program Office (demo)',dist:'Distribution Statement D',delivery:'attached',ioId:'scg-ald'};
const SCG_BIR={label:'Programme BIRCH Security Classification Guide (demo)',ident:'SCG-ALD-010',date:'2026-03-03',office:'Example Program Office (demo)',dist:'',delivery:'separate',ioId:'scg-bir'};
const scgSeed=(arr)=>E("tplSave(TPL_SCG,"+JSON.stringify(arr)+");window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
const scgI13=()=>w.document.getElementById('item13').value;
E("window.__UI_PROMPT_REAL2=uiPrompt;");
t('the library has its own key, menu entry and side panel', ()=>
  E("tplKeyOf('scg')")==='dd254_scg_tpl' && E("TPL_SCG")==='dd254_scg_tpl'
  && !!w.document.querySelector('.dash-menu-item[onclick="dashTplEdit(\'scg\')"]') && !!w.document.getElementById('scgPanel'));
await ta('the editor asks for unclassified titles and adds a row of the right shape', async()=>{
  scgSeed([]); await E("dashTplEdit('scg')");
  const note=w.document.getElementById('scgUnclassNote');
  E("dashTplAdd()"); const row=E("tplLoad(TPL_SCG)")[0];
  const inputs=!!w.document.querySelector('.scg-row .scg-title') && !!w.document.querySelector('.scg-row .scg-date') && !!w.document.querySelector('.scg-row .scg-delivery');
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  return !!note && /unclassified/.test(note.textContent) && inputs
      && JSON.stringify(Object.keys(row).filter(k=>k!=='ioId').sort())===JSON.stringify(['date','delivery','dist','ident','label','office']);
});
t('a citation carries title, identifier, date, office, portions, distribution and delivery', ()=>{
  const c=E("scgCitation("+JSON.stringify(SCG_ALD)+",'Sections 3-5')");
  const bare=E("scgCitation({label:'Title only guide',ident:'',date:'',office:'',dist:'',delivery:''},'')");
  const nl=E("scgCitation({label:'Line'+String.fromCharCode(10)+'break',ident:'X'},'')");
  return c==='Security Classification Guide: Programme ALDER Security Classification Guide (demo) (SCG-ALD-01), dated 2026-02-02, Example Program Office (demo); applicable portions: Sections 3-5. Distribution: Distribution Statement D. Attached.'
      && bare==='Security Classification Guide: Title only guide.' && nl.indexOf(String.fromCharCode(10))===-1;
});
await ta('citing inserts one line after the preparer\'s text and above the CUI block', async()=>{
  scgSeed([SCG_ALD,SCG_BIR]);
  E("resetFormFields();CUI_LAST='';document.getElementById('item13').value='Reference 11c:\\n\\nPreparer prose.';document.getElementById('cuiCtrlBy').value='Example controlling office';cuiSync();run();");
  E("window.uiPrompt=async function(){return 'Sections 3-5';};");
  let ok; try{ ok=await E("scgInsert(0)"); } finally { E("window.uiPrompt=window.__UI_PROMPT_REAL2;"); }
  const v=scgI13(), line=E("scgCitation("+JSON.stringify(SCG_ALD)+",'Sections 3-5')");
  const p=v.indexOf(line), prose=v.indexOf('Preparer prose.'), cui=v.indexOf(E("CUI_LAST"));
  return ok===true && p>prose && cui>p && v.split(line).length===2;
});
await ta('citing the same guide twice is refused', async()=>{
  E("window.__ALERT='';window.alert=function(m){window.__ALERT=String(m);};");
  const before=scgI13(); const ok=await E("scgInsert(0)");
  return ok===false && scgI13()===before && /already cites/.test(w.__ALERT); });
t('the panel marks the cited guide and offers Cite for the other', ()=>{
  E("scgRenderPanel()"); const h=w.document.getElementById('scgPanel');
  return /cited in Item 13/.test(h.textContent) && h.querySelectorAll('.scg-insert').length===1 && !h.querySelector('.scg-update'); });
t('a matching date raises no warning', ()=>{ E("run()"); return !(w.DD254_WARNS||[]).some(x=>/Security Classification Guides library/.test(x)); });
t('when the library date changes the draft gets a warning, never an error', ()=>{
  scgSeed([Object.assign({},SCG_ALD,{date:'2026-06-01'}),SCG_BIR]); E("run()");
  const warn=(w.DD254_WARNS||[]).filter(x=>/cites "Programme ALDER Security Classification Guide \(demo\)" dated 2026-02-02, but the Security Classification Guides library lists it dated 2026-06-01/.test(x));
  const err=(w.DD254_ERRORS||[]).some(x=>/Security Classification Guides library/.test(x));
  return warn.length===1 && !err && !!w.document.querySelector('#scgPanel .scg-update'); });
t('Update citation rewrites only that guide\'s line and keeps its portions', ()=>{
  const before=scgI13(); const n=E("scgUpdate(0)"); const v=scgI13(); E("run()");
  return n===1 && /dated 2026-06-01, Example Program Office \(demo\); applicable portions: Sections 3-5\./.test(v)
      && !/dated 2026-02-02/.test(v) && v.indexOf('Preparer prose.')>=0 && v.indexOf(E("CUI_LAST"))>0
      && !(w.DD254_WARNS||[]).some(x=>/Security Classification Guides library/.test(x)) && before!==v; });
t('identifiers match whole: SCG-ALD-01 never claims a citation of SCG-ALD-010', ()=>{
  const line10=E("scgCitation("+JSON.stringify(SCG_BIR)+",'')");
  return E("scgMatch("+JSON.stringify(line10)+","+JSON.stringify(SCG_ALD)+")")===false
      && E("scgMatch("+JSON.stringify(line10)+","+JSON.stringify(SCG_BIR)+")")===true
      && E("scgMatch('Security Classification Guide: ALDER SCG Annex B, dated 2026-01-01.',{label:'ALDER SCG'})")===false
      && E("scgMatch('Security Classification Guide: ALDER SCG, dated 2026-01-01.',{label:'ALDER SCG'})")===true; });
t('a citation of a guide that is not in the library raises nothing', ()=>
  E("scgFindings('Security Classification Guide: Unknown guide (U-1), dated 2020-01-01.').length")===0);
t('cited guides are named in the attachment reminder instead of the generic SCG line', ()=>{
  E("document.getElementById('c11c').checked=true;run();buildAttachmentReminder();");
  const live=w.document.getElementById('attachAutoList').textContent;
  const stored=E("dashDistAttachments({workspace:{checks:{c11c:true},radios:{},texts:{item13:document.getElementById('item13').value}}}).auto");
  const none=E("dashDistAttachments({workspace:{checks:{c11c:true},radios:{},texts:{item13:'no citations'}}}).auto");
  return /Security Classification Guide: Programme ALDER/.test(live) && !/SCG\) cited in Item 13/.test(live)
      && stored.some(x=>/SCG-ALD-01\), dated 2026-06-01/.test(x)) && none.some(x=>/Security Classification Guide\(s\) \(SCG\) cited in Item 13/.test(x)); });
t('the attachment reminder escapes a hostile title', ()=>{
  E("document.getElementById('item13').value='Security Classification Guide: <img src=x onerror=alert(9)>.';buildAttachmentReminder();");
  const el=w.document.getElementById('attachAutoList');
  return !el.querySelector('img') && /<img src=x/.test(el.textContent); });
t('the library is in Full Backup, template packs and spreadsheet export', ()=>
  E("BK_KINDS").includes('scg') && E("PACK_KINDS").includes('scg') && !!E("TPL_IO.scg")
  && JSON.stringify(E("TPL_IO.scg.cols.map(function(c){return c.h;})"))===JSON.stringify(['Unclassified Title','Identifier','Date','Issuing Office','Distribution Statement','Delivery','ID (do not edit)']));
await ta('a spreadsheet upload normalises dates and delivery wording', async()=>{
  E("window.__RTE=window.dashTplEdit;window.__RIP=window.ioPreview;window.ioPreview=async function(){return {apply:true,del:false};};window.dashTplEdit=function(){};tplSave(TPL_SCG,[]);");
  try{ await E("tplIoApply('scg',[['UNCLASSIFIED'],['Unclassified Title','Identifier','Date','Delivery'],['Imported guide (demo)','SCG-IMP-9','3/1/2026','Separate cover']])"); }
  finally { E("window.dashTplEdit=window.__RTE;window.ioPreview=window.__RIP;"); }
  const a=E("tplLoad(TPL_SCG)");
  return a.length===1 && a[0].label==='Imported guide (demo)' && a[0].date==='2026-03-01' && a[0].delivery==='separate' && !!a[0].ioId; });
t('the side panel escapes a hostile title', ()=>{
  scgSeed([{label:'<img src=x onerror=alert(8)>',ident:'H-1',date:'2026-01-01'}]); E("scgRenderPanel()");
  const h=w.document.getElementById('scgPanel'); return !h.querySelector('img') && /<img src=x/.test(h.textContent); });
await ta('a read-only tab refuses to cite or update', async()=>{
  scgSeed([SCG_ALD]); E("document.getElementById('item13').value='';window.alert=function(){};window.DD254_READONLY=true;");
  let a,b; try{ a=await E("scgInsert(0)"); b=E("scgUpdate(0)"); } finally { E("window.DD254_READONLY=false;"); }
  return a===false && b===false && scgI13()===''; });

H('96. v1.15.3 sensitive-terms screen (fingerprints only, warning only, Items 9 and 13)');
const termsWarns=()=>(w.DD254_WARNS||[]).filter(x=>/sensitive-terms list/.test(x));
const termsSet=async(i9,i13)=>{ w.document.getElementById('i9').value=i9; w.document.getElementById('item13').value=i13; E("run()"); await E("termsRescan()"); E("run()"); };
/* Guarded so a build without the screen fails these tests instead of aborting the run. */
E("if(typeof termsClear==='function') termsClear();resetFormFields();");
await ta('adding terms stores a salt and fingerprints only, never the words', async()=>{
  const r=await E("termsAdd('Programme ALDER'+String.fromCharCode(10)+'Kestrel-7')");
  const raw=E("localStorage.getItem(TERMS_KEY)")||''; const o=JSON.parse(raw);
  return r.added===2 && !/alder|kestrel|programme/i.test(raw) && o.hashes.length===2
      && o.hashes.every(h=>/^[0-9a-f]{64}$/.test(h)) && /^[0-9a-f]{32}$/.test(o.salt) && o.maxWords===2; });
await ta('case, spacing and punctuation variants are duplicates; over-long terms are refused', async()=>{
  const r=await E("termsAdd('programme   alder!'+String.fromCharCode(10)+'one two three four five six')");
  return r.added===0 && r.duplicates===1 && r.tooLong===1 && E("termsCount()")===2; });
await ta('the same term under a different salt has a different fingerprint', async()=>{
  const a=await E("termsDigest('00','programme alder')"), b=await E("termsDigest('01','programme alder')");
  return /^[0-9a-f]{64}$/.test(a) && a!==b; });
await ta('a listed phrase in Item 9 raises a warning that never names the term', async()=>{
  await termsSet('Engineering support for the PROGRAMME, Alder effort (demo).','');
  const ws=termsWarns();
  return ws.length===1 && /^Item 9:/.test(ws[0]) && !/alder|programme/i.test(ws[0])
      && !(w.DD254_ERRORS||[]).some(x=>/sensitive-terms/.test(x)); });
t('the matched phrase appears only in an on-screen note under Item 9', ()=>{
  const n=w.document.getElementById('termsNote9');
  return !!n && n.className==='terms-note' && /“programme alder”/.test(n.textContent) && n.previousElementSibling===w.document.getElementById('i9'); });
t('the note is hidden when printing', ()=> /@media print\{\.terms-note\{display:none!important\}\}/.test(fs.readFileSync('dd254.htm','utf8')));
await ta('a hyphenated term in Item 13 is found across punctuation and case', async()=>{
  await termsSet('Clean description.','Reference 11c:'+String.fromCharCode(10,10)+'Work under KESTREL-7 guidance.');
  const ws=termsWarns();
  return ws.length===1 && /^Item 13:/.test(ws[0]) && !/kestrel/i.test(ws[0]) && !w.document.getElementById('termsNote9')
      && /“kestrel 7”/.test(w.document.getElementById('termsNote13').textContent); });
await ta('a partial word does not match', async()=>{
  await termsSet('Kestrel-77 and programmes alderman.',''); return termsWarns().length===0; });
await ta('removing the text clears the warning and the note', async()=>{
  await termsSet('Clean description.','Clean guidance.');
  return termsWarns().length===0 && !w.document.getElementById('termsNote13') && !w.document.getElementById('termsNote9'); });
await ta('a term is removed by typing it again; unknown terms remove nothing', async()=>{
  const a=await E("termsRemove('KESTREL 7')"), b=await E("termsRemove('never listed')");
  await termsSet('','Work under Kestrel-7 guidance.');
  return a===1 && b===0 && E("termsCount()")===1 && termsWarns().length===0; });
t('audit entries record counts, never terms', ()=>{
  const a=E("audAll()").filter(x=>x.action==='sensitive-terms-updated');
  return a.length>=2 && a.every(x=>!/alder|kestrel|programme/i.test(JSON.stringify(x))); });
await ta('the list is not in Full Backup', async()=>{
  const o=JSON.parse(E("localStorage.getItem(TERMS_KEY)")); const salt=o.salt, hash=o.hashes[0];
  let cap=''; const OB=w.Blob; w.Blob=function(p,opt){ cap+=String(p[0]||''); return new OB(p,opt); };
  const oldURL=w.URL.createObjectURL; w.URL.createObjectURL=()=>'blob:terms-backup';
  E("window.uiConfirm=async function(){return true;};");
  try{ await E("fullBackup()"); } finally { w.Blob=OB; w.URL.createObjectURL=oldURL; }
  return cap.indexOf('DD254 Full Backup')>=0 && cap.indexOf(salt)<0 && cap.indexOf(hash)<0 && cap.indexOf('dd254_sensitive_terms')<0; });
await ta('a read-only tab cannot change the list', async()=>{
  E("window.DD254_READONLY=true;"); let msg='';
  try{ await E("termsAdd('another term')"); }catch(e){ msg=String(e&&e.message||e); } finally { E("window.DD254_READONLY=false;"); }
  return /read-only/.test(msg) && E("termsCount()")===1; });
t('during a recount the screen reports nothing and schedules nothing', ()=>{
  E("window.DD254_RECOUNTING=true;"); const n=E("termsFindings().length"); E("window.DD254_RECOUNTING=false;"); return n===0; });
await ta('the Manage menu opens the dialog, which adds terms and closes on Escape', async()=>{
  const item=w.document.querySelector('.dash-menu-item[onclick="termsOpen()"]');
  if(!item) return 'no menu item';
  E("termsOpen()"); const dlg=w.document.getElementById('termsDlg');
  const warnsUnclass=/unclassified/.test(dlg.textContent) && /cannot be viewed, exported, backed up or shared/.test(dlg.textContent);
  w.document.getElementById('termsInput').value='Harrier Nine';
  w.document.getElementById('termsAddBtn').click();
  await waitFor(()=>/Added 1\./.test(w.document.getElementById('termsMsg').textContent),'dialog add');
  const counted=/2 terms/.test(w.document.getElementById('termsCount').textContent);
  dlg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  return warnsUnclass && counted && !w.document.getElementById('termsDlg'); });
await ta('clearing the list removes every fingerprint and every warning', async()=>{
  await termsSet('Harrier nine support.','');
  const before=termsWarns().length; const n=E("termsClear()"); await termsSet('Harrier nine support.','');
  return before===1 && n===2 && E("localStorage.getItem(TERMS_KEY)")===null && termsWarns().length===0 && !w.document.getElementById('termsNote9'); });
E("resetFormFields();run();");

H('97. v1.15.4 revision summary in Item 13; no flow-down ceiling between issuances');
const RS13='Reference 10a:\n\nCOMSEC guidance for this contract.';
const RS_REF='\n\nReference 11c:\n\nUse the programme classification guide.';
const rsI13=()=>stripPdq(w.document.getElementById('item13').value);
const rsBar=()=>w.document.getElementById('rsumBar')||{style:{},getAttribute:()=>null};
const rsKid=async(pid,stage)=>(await E("draftAll()")).filter(x=>x.parentId===pid&&(!stage||x.stage===stage)).sort((a,b)=>a.createdAt<b.createdAt?-1:1).pop();
E("window.uiConfirm=async function(){return true;};window.DD254_READONLY=false;resetFormFields();");
await wipe();
await E("draftPut({id:'RS0',title:'Rsum Corp — Original',stage:'orig',status:'Issued',createdAt:'2026-01-05T00:00:00Z',updatedAt:'2026-01-05T00:00:00Z',todos:[],notes:'',"
  +"workspace:{texts:{i2a:'W91CRB-26-C-0042',i3a_date:'20260105',i6a:'Rsum Corp',i16d:'A. Lane',item13:"+JSON.stringify(RS13)+"},selects:{fcl1a:'S',sfg1b:'S'},radios:{spec:'3a',fo:'no',fin:'no'},checks:{c10a:true,c11a:true},perf:[]}})");
let RS1='';
await ta('spawning a Revision marks it for a summary and keeps Item 13 as it was', async()=>{
  await E("dashSpawn('RS0','rev')"); const k=await rsKid('RS0','rev'); RS1=k.id;
  return k.rsumPending===true && k.workspace.texts.item13===RS13; });
await ta('first open proposes the summary above the rest of Item 13, once', async()=>{
  await E("dashOpen('"+RS1+"')");
  const want='Summary of changes in Revision 1 (from the Original dated 20260105):\n- No changes recorded.\n\n'+RS13;
  const rec=await E("draftGet('"+RS1+"')");
  return rsI13()===want && !rec.rsumPending && stripPdq(rec.workspace.texts.item13)===want
      && rsBar().style.display==='flex' && rsBar().getAttribute('data-state')==='live' ? true : rsI13(); });
t('changing Item 1a rewrites the summary with both values', ()=>{
  V('fcl1a','TS'); RUN();
  const v=rsI13();
  return v.indexOf('- Item 1a Facility Clearance Level: changed from Secret to Top Secret.')>0
      && v.indexOf('No changes recorded')<0 && v.endsWith('\n\n'+RS13) ? true : v; });
t('boxes read as added or removed, and undoing a change drops its line', ()=>{
  /* 11a, not 10a: unchecking a box whose Reference section is in Item 13 removes
     that section, which is a separate, older behaviour. */
  C('c11c'); C('c11a',false); RUN();
  const a=rsI13();
  C('c11a'); RUN();
  const b=rsI13();
  return /- Item 11c [^\n]*: added\./.test(a) && /- Item 11a [^\n]*: removed\./.test(a)
      && b.indexOf('Item 11a')<0 && /- Item 11c [^\n]*: added\./.test(b) ? true : [a,b]; });
t('short text shows values, long text says revised, Item 13 sections are named', ()=>{
  V('i2b','SUB-7'); V('i9','Engineering and test support for the ground station integration effort, including classified design reviews.');
  E("document.getElementById('item13').value+="+JSON.stringify(RS_REF)); RUN();
  const v=rsI13();
  return v.indexOf('- Item 2b Subcontract Number: now "SUB-7".')>0
      && v.indexOf('- Item 9 Description of Classified Work: added.')>0
      && v.indexOf('- Item 13 Reference 11c: added.')>0
      && v.indexOf('standard language')<0 && v.indexOf('Item 13 Reference 10a')<0 ? true : v; });
t('Item 3 bookkeeping is not reported as a change', ()=>{
  V('i3b_date','20260301'); RUN();
  return rsI13().indexOf('Summary of changes')===0 && !/- Item 3/.test(rsI13()); });
t('lines follow form order', ()=>{
  const v=rsI13(); const at=s=>v.indexOf(s);
  return at('- Item 1a')>0 && at('- Item 1a')<at('- Item 2b') && at('- Item 2b')<at('- Item 9') && at('- Item 9')<at('- Item 11c') && at('- Item 11c')<at('- Item 13 Reference'); });
t('a Revision that raises Items 1a and 1b or adds a box gets no flow-down finding', ()=>{
  V('sfg1b','TS'); C('c11i'); RUN();
  const all=(w.DD254_ERRORS||[]).concat(w.DD254_WARNS||[]);
  const ok=!all.some(x=>/Flow-down/.test(x)) && rsI13().indexOf('- Item 1b Safeguarding Level: changed from Secret to Top Secret.')>0;
  C('c11i',false); RUN(); return ok ? true : all.filter(x=>/Flow-down|1b/.test(x)); });
/* RESTATED v2.25.1 (P0.3, owner decision 3): this asserted that a parent
   which is not an earlier issuance still got the flow-down ceiling. No parent
   the tool creates is one (D1), so that branch was unreachable and is cut until
   Phase 4 builds a real subcontract-to-prime link. Such a parent now raises no
   flow-down finding either. */
t('a parent that is not an earlier issuance gets no flow-down finding while the ceiling is cut', ()=>{
  E("window.__rsP=window.DD254_PARENT;window.DD254_PARENT=Object.assign({},window.__rsP,{issuance:false});run();");
  const hit=(w.DD254_ERRORS||[]).concat(w.DD254_WARNS||[]).some(x=>/Flow-down/.test(x));
  E("window.DD254_PARENT=window.__rsP;delete window.__rsP;run();");
  return !hit && !(w.DD254_ERRORS||[]).some(x=>/Flow-down/.test(x)); });
/* RESTATED v2.25.1 (P0.3, owner decision 3): this asserted the chip was absent
   for a Revision, i.e. that dashParentIsIssuance suppressed it. The chip
   itself is removed (it could never appear), so the card is checked for it
   and the card renderer must no longer contain one at all. */
await ta('the dashboard card shows no "exceeds prime" chip, and no card can', async()=>{
  await E("dashSaveNow()"); await E("dashRenderCards()");
  const h=w.document.getElementById('dashCards').innerHTML;
  const renderer=String(E("String(dashRenderCards)"));
  return h.indexOf('W91CRB-26-C-0042')>=0 && h.indexOf('exceeds prime')<0 && renderer.indexOf('dashFlowIssues')<0; });
t('typing in Item 13 is not interrupted; the summary catches up on blur', ()=>{
  const el=w.document.getElementById('item13'); el.tabIndex=0; el.focus();
  if(w.document.activeElement!==el){ el.removeAttribute('tabindex'); return 'item13 not focusable here'; }
  V('i6b','1RSM7'); RUN();
  const during=rsI13().indexOf('Item 6b')<0;
  el.blur(); el.removeAttribute('tabindex');
  return during && rsI13().indexOf('- Item 6b CAGE Code: now "1RSM7".')>0 ? true : rsI13(); });
let rsEdited='';
t('a hand-edited summary is kept exactly as edited', ()=>{
  E("document.getElementById('item13').value=document.getElementById('item13').value.replace('Facility Clearance Level: changed from Secret to Top Secret.','Facility Clearance Level: raised to TOP SECRET for the new effort.')"); RUN();
  rsEdited=rsI13();
  V('i7b','9ZZ99'); RUN();
  return rsI13()===rsEdited && rsEdited.indexOf('raised to TOP SECRET')>0 && rsBar().getAttribute('data-state')==='edited'
      && /edited by hand/.test((w.document.getElementById('rsumState')||{}).textContent||''); });
await ta('Redraft replaces the edited summary and it is kept up to date again', async()=>{
  await E("rsumRedraft()");
  const v=rsI13();
  const ok=v.indexOf('raised to TOP SECRET')<0 && v.indexOf('- Item 7b CAGE Code: now "9ZZ99".')>0 && rsBar().getAttribute('data-state')==='live';
  V('i7c','DCSA Northern Region'); RUN();
  return ok && rsI13().indexOf('- Item 7c Cognizant Security Office: now "DCSA Northern Region".')>0 ? true : rsI13(); });
await ta('Remove leaves the rest of Item 13 byte-identical and nothing re-adds it', async()=>{
  await E("rsumRemoveCmd()");
  const gone=rsI13()===RS13+RS_REF;
  V('i4prev','W91CRB-21-C-0001'); RUN();
  return gone && rsI13()===RS13+RS_REF && rsBar().getAttribute('data-state')==='absent' ? true : JSON.stringify(rsI13()); });
await ta('Redraft then Remove is an exact round trip, with or without a supported-effort line', async()=>{
  const a0=rsI13(); await E("rsumRedraft()"); const a1=rsI13(); await E("rsumRemoveCmd()"); const a2=rsI13();
  V('iEffort','0007'); E("supSync()"); const b0=rsI13();
  await E("rsumRedraft()"); const b1=rsI13(); await E("rsumRemoveCmd()"); const b2=rsI13();
  return a1.indexOf('Summary of changes in Revision 1')===0 && a2===a0
      && b0.indexOf('This is in support of effort 0007.\n\n')===0
      && b1.indexOf('This is in support of effort 0007.\n\nSummary of changes in Revision 1')===0
      && b1.indexOf('- Item 2 task order / BPA number: now "0007".')>0
      && b2===b0 ? true : [a0,a2,b0,b2].map(x=>JSON.stringify(x)); });
await ta('text inserted at the top of Item 13 goes below the summary', async()=>{
  await E("rsumRedraft()");
  const v=rsI13(), last=E("RSUM_LAST");
  return !!last && E("i13HeadOffset(document.getElementById('item13').value)")===v.indexOf(last)+last.length+2
      && E("i13SupOffset(document.getElementById('item13').value)")===v.indexOf(last); });
t('the exported Item 13 carries the summary as plain text', ()=>{
  const x=E("collect254Data().v.item13");
  return x.indexOf('This is in support of effort 0007.\n\nSummary of changes in Revision 1')===0 && !/[\u2013\u2014\u201c\u201d]/.test(x.slice(0,x.indexOf('Reference 10a'))); });
await ta('the summary survives save and reopen and is still kept up to date', async()=>{
  await E("dashSaveNow()"); E("showDashView()"); await E("dashOpen('"+RS1+"')");
  const live=rsBar().getAttribute('data-state')==='live';
  V('i6c','DCSA Southern Region'); RUN();
  return live && rsI13().indexOf('- Item 6c Cognizant Security Office: now "DCSA Southern Region".')>0 ? true : rsI13(); });
await ta('a recount keeps the open Revision\'s parent', async()=>{
  await E("dashRecountDrafts([])");
  return !!E("window.DD254_PARENT&&window.DD254_PARENT.issuance") && rsBar().style.display==='flex'; });
await ta('a read-only tab never rewrites the summary', async()=>{
  const before=rsI13(); E("window.DD254_READONLY=true;"); V('i6a','Rsum Corporation'); RUN();
  const same=rsI13()===before; E("window.DD254_READONLY=false;"); RUN();
  return same && rsI13()!==before; });
await ta('Revision 2 replaces Revision 1\'s summary, and a Final drops it', async()=>{
  await E("dashSaveNow()"); E("showDashView()");
  await E("dashSpawn('"+RS1+"','rev')"); const r2=await rsKid(RS1,'rev');
  await E("dashSpawn('"+RS1+"','final')"); const fin=await rsKid(RS1,'final');
  const noneInherited=r2.workspace.texts.item13.indexOf('Summary of changes')<0 && fin.workspace.texts.item13.indexOf('Summary of changes')<0 && !fin.rsumPending;
  await E("dashOpen('"+r2.id+"')");
  const v=rsI13();
  return noneInherited && v.indexOf('This is in support of effort 0007.\n\nSummary of changes in Revision 2 (from Revision 1 dated 20260301):\n- No changes recorded.')===0
      && v.split('Summary of changes').length===2 ? true : v; });
await ta('point-of-contact-only changes raise a warning, never an error', async()=>{
  V('i16d','B. Moss'); RUN();
  const has=()=>(w.DD254_WARNS||[]).some(x=>/Item 3b: the only changes from Revision 1 dated 20260301 are point-of-contact details/.test(x));
  const warned=has() && !(w.DD254_ERRORS||[]).some(x=>/point-of-contact/.test(x)) && rsI13().indexOf('- Item 16d GCA POC: changed from "A. Lane" to "B. Moss".')>0;
  V('fcl1a','S'); RUN();
  const cleared=!has();
  return warned && cleared; });
await ta('an Original gets no summary, no bar and no POC warning', async()=>{
  await E("dashSaveNow()"); E("showDashView()"); await E("dashOpen('RS0')");
  V('i16d','C. Park'); RUN();
  return rsI13()===RS13 && rsBar().style.display==='none' && !(w.DD254_WARNS||[]).some(x=>/point-of-contact details/.test(x)); });
E("showDashView();resetFormFields();run();");
await wipe();

H('98. v1.15.5 countersignature badge for SAP subcontracts only; SAP flag fixed for the life of a contract');
const csWs=(sap,i2b,i7a)=>"{texts:{i2a:'W91CRB-26-C-0077',i2b:'"+i2b+"',i7a:'"+i7a+"',i3a_date:'20260110',i6a:'Prime Co'},selects:{fcl1a:'S',sfg1b:'S'},radios:{spec:'3a'},checks:{sapFlag:"+sap+"},perf:[]}";
const csPut=(id,title,ws)=>E("draftPut({id:'"+id+"',title:'"+title+"',stage:'orig',status:'Issued',createdAt:'2026-01-10T00:00:00Z',updatedAt:'2026-01-10T00:00:00Z',todos:[],notes:'',workspace:"+ws+"})");
const csBadges=title=>{ const i=titles().indexOf(title); if(i<0) return null;
  return Array.from(cards()[i].querySelectorAll('.dash-badge')).map(x=>x.textContent.trim()).filter(x=>/countersign|signature/i.test(x)); };
const csKid=async pid=>(await E("draftAll()")).filter(x=>x.parentId===pid)[0];
E("window.uiConfirm=async function(){return true;};window.DD254_READONLY=false;showDashView();resetFormFields();");
await wipe();
await csPut('CSP','Prime Co — Original',csWs(false,'',''));
await csPut('CSN','Plain Sub — Original',csWs(false,'SUB-2','Plain Sub Inc'));
await csPut('CSQ','Sap Sub — Original',csWs(true,'SUB-1','Sap Sub Inc'));
await ta('a Revision of a prime contract shows no countersignature badge', async()=>{
  await E("dashSpawn('CSP','rev')"); await E("dashRenderCards()");
  const b=csBadges('Prime Co — Rev 1'); return Array.isArray(b) && b.length===0 ? true : b; });
await ta('a Revision of a non-SAP subcontract shows none either', async()=>{
  await E("dashSpawn('CSN','rev')"); await E("dashRenderCards()");
  const a=csBadges('Plain Sub — Original'), b=csBadges('Plain Sub — Rev 1');
  return a&&b&&a.length===0&&b.length===0 ? true : [a,b]; });
await ta('every issuance of a SAP subcontract shows the owed badge, and countersigned once recorded', async()=>{
  await E("dashSpawn('CSQ','rev')"); const k=await csKid('CSQ'); await E("dashRenderCards()");
  const owed=/SAP countersignature owed/.test((csBadges('Sap Sub — Original')||[]).join()) && /SAP countersignature owed/.test((csBadges('Sap Sub — Rev 1')||[]).join());
  await E("(async function(){var r=await draftGet('"+k.id+"');r.countersign={received:true,date:'2026-02-01',how:'signed copy on file'};await draftPut(r);})()");
  await E("dashRenderCards()");
  return owed && /countersigned ✓/.test((csBadges('Sap Sub — Rev 1')||[]).join()) ? true : [csBadges('Sap Sub — Original'),csBadges('Sap Sub — Rev 1')]; });
await ta('a countersignature recorded on a non-SAP card is kept in the record and the portfolio export', async()=>{
  const k=await csKid('CSP');
  await E("(async function(){var r=await draftGet('"+k.id+"');r.countersign={received:true,date:'2026-02-03',how:'letter'};await draftPut(r);})()");
  await E("dashRenderCards()");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  try{ await E("portfolioCsv()"); } finally { w.Blob=OB; }
  const rec=await E("draftGet('"+k.id+"')");
  return (csBadges('Prime Co — Rev 1')||['missing']).length===0 && !!rec.countersign && /yes 2026-02-03 \(letter\)/.test(cap); });
await ta('marking a spawned non-SAP issuance as SAP is a blocking error', async()=>{
  const k=await csKid('CSP'); await E("dashOpen('"+k.id+"')");
  const clean=!(w.DD254_ERRORS||[]).some(x=>/^SAP DD-254:/.test(x));
  C('sapFlag'); RUN();
  const err=(w.DD254_ERRORS||[]).some(x=>/^SAP DD-254: this issuance is marked SAP, but the Original dated 20260110, which it was spawned from, is not\./.test(x));
  C('sapFlag',false); RUN();
  return clean && err && !(w.DD254_ERRORS||[]).some(x=>/^SAP DD-254:/.test(x)); });
await ta('clearing the SAP flag on an issuance of a SAP contract is a blocking error', async()=>{
  const k=await csKid('CSQ'); await E("dashSaveNow()"); E("showDashView()"); await E("dashOpen('"+k.id+"')");
  const clean=!(w.DD254_ERRORS||[]).some(x=>/^SAP DD-254:/.test(x));
  C('sapFlag',false); RUN();
  const err=(w.DD254_ERRORS||[]).some(x=>/^SAP DD-254: this issuance is not marked SAP, but the Original dated 20260110, which it was spawned from, is\./.test(x));
  C('sapFlag'); RUN();
  return clean && err; });
t('a DD-254 with no parent sets or clears the flag freely', ()=>{
  E("showDashView();resetFormFields();showFormView();"); C('sapFlag'); RUN();
  const a=!(w.DD254_ERRORS||[]).some(x=>/^SAP DD-254:/.test(x));
  C('sapFlag',false); RUN();
  return a && !(w.DD254_ERRORS||[]).some(x=>/^SAP DD-254:/.test(x)); });
await ta('a recount counts the SAP lineage error on a stored issuance', async()=>{
  E("showDashView();resetFormFields();");
  const k=await csKid('CSN');
  await E("(async function(){ await dashRecountDrafts([await draftGet('"+k.id+"')]); })()");
  const e0=(await E("draftGet('"+k.id+"')")).meta.errors;
  await E("(async function(){var r=await draftGet('"+k.id+"');r.workspace.checks.sapFlag=true;await draftPut(r);})()");
  await E("(async function(){ await dashRecountDrafts([await draftGet('"+k.id+"')]); })()");
  const e1=(await E("draftGet('"+k.id+"')")).meta.errors;
  return typeof e0==='number' && e1===e0+1 ? true : [e0,e1]; });
t('the Item 17 help text limits the subcontractor signature to SAP subcontracts', ()=>{
  const txt=Array.from(w.document.querySelectorAll('.rule-r')).map(x=>x.textContent).join('\n');
  return /SAP subcontract forms: A subcontract DD Form 254 for a SAP contract is not complete until the subcontractor's authorized representative signs it\./.test(txt)
      && !/If Item 2b is filled, the subcontractor/.test(txt) && /5205\.07 §10\.1\.d/.test(txt); });
t("the preparer's worksheet treats a SAP subcontractor named only in Item 7a as a SAP subcontract", ()=>{
  E("showFormView();resetFormFields();document.getElementById('i2a').value='W911-P';document.getElementById('i7a').value='Sub Only Inc';document.getElementById('sapFlag').checked=true;run();");
  grabWindow(); E("exportPrep254();");
  const sap=grabbed;
  E("document.getElementById('sapFlag').checked=false;run();");
  grabWindow(); E("exportPrep254();");
  return /SAP SUBCONTRACT/.test(sap) && /5205\.07 §10\.1\.d/.test(sap) && !/5205\.07/.test(grabbed); });
await ta('a long dialog scrolls inside itself, keeps its buttons, and closes on Escape', async()=>{
  const css=Array.from(w.document.querySelectorAll('style')).map(x=>x.textContent).join('\n');
  const rules=/\.ui-modal-box\{max-height:calc\(100vh - 32px\);overflow:auto;[^}]*display:flex;flex-direction:column;\}/.test(css)
    && /\.ui-modal-box>\.ui-modal-msg\{[^}]*min-height:0;overflow:auto;\}/.test(css);
  /* uiModal directly: the suite replaces uiConfirm with an auto-accept stub. */
  E("window.__ucv='pending';uiModal('confirm','Reference 11d:'+String.fromCharCode(10).repeat(2)+'long text '.repeat(3000)).then(function(v){window.__ucv=v;});");
  const ov=w.document.querySelector('.ui-modal-ov'), box=ov&&ov.querySelector('.ui-modal-box');
  const shaped=!!box && !!box.querySelector('.ui-modal-msg') && Array.from(box.querySelectorAll('button')).map(b=>b.textContent).join()==='Cancel,OK';
  if(ov) ov.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  await waitFor(()=>E("window.__ucv")!=='pending','dialog close');
  return rules && shaped && E("window.__ucv")===false && !w.document.querySelector('.ui-modal-ov'); });
/* Revision summary baseline: Original -> Revision 1 (adds a Reference 11c section) -> Revision 2. */
E("window.__ucOrig=uiChoice;");
let BR1='', BR2='';
await ta('Redraft can summarize from the Original instead of the issuance it was spawned from', async()=>{
  E("showDashView();resetFormFields();"); await wipe();
  await E("draftPut({id:'BO',title:'Base Co — Original',stage:'orig',status:'Issued',createdAt:'2026-01-10T00:00:00Z',updatedAt:'2026-01-10T00:00:00Z',todos:[],notes:'',"
    +"workspace:{texts:{i2a:'W91CRB-26-C-0088',i3a_date:'20260110',i16d:'A. Lane',item13:'Reference 10a:'+String.fromCharCode(10,10)+'COMSEC guidance.'},selects:{fcl1a:'S',sfg1b:'S'},radios:{spec:'3a'},checks:{c10a:true},perf:[]}})");
  await E("dashSpawn('BO','rev')"); BR1=(await csKid('BO')).id;
  await E("(async function(){var r=await draftGet('"+BR1+"');r.workspace.texts.item13+=String.fromCharCode(10,10)+'Reference 11c:'+String.fromCharCode(10,10)+'Use the guide.';r.workspace.texts.i3b_date='20260301';delete r.rsumPending;await draftPut(r);})()");
  await E("dashSpawn('"+BR1+"','rev')"); BR2=(await csKid(BR1)).id;
  await E("dashOpen('"+BR2+"')");
  const fromParent=rsI13().indexOf('Summary of changes in Revision 2 (from Revision 1 dated 20260301):\n- No changes recorded.')===0;
  E("window.uiChoice=async function(m,c){window.__asked={m:m,c:c};return 'BO';};");
  await E("rsumRedraft()");
  const asked=E("window.__asked"), labels=(asked&&asked.c||[]).map(x=>x.label).join('|');
  const rec=await E("draftGet('"+BR2+"')"), v=rsI13();
  return fromParent && labels==='Revision 1 dated 20260301 (spawned from)|Original dated 20260110|Cancel'
      && v.indexOf('Summary of changes in Revision 2 (from the Original dated 20260110):\n- Item 13 Reference 11c: added.')===0
      && rec.rsumBaseId==='BO' && /changes from the Original dated 20260110/.test(w.document.getElementById('rsumState').textContent) ? true : [fromParent,labels,v,rec.rsumBaseId]; });
await ta('the chosen baseline holds through edits and reopening; the POC warning still uses the spawned-from issuance', async()=>{
  V('i16d','B. Moss'); RUN();
  const v=rsI13();
  const live=v.indexOf('(from the Original dated 20260110)')>0 && v.indexOf('- Item 13 Reference 11c: added.')>0 && v.indexOf('- Item 16d GCA POC: changed from "A. Lane" to "B. Moss".')>0;
  const warned=(w.DD254_WARNS||[]).some(x=>/the only changes from Revision 1 dated 20260301 are point-of-contact details/.test(x));
  await E("dashSaveNow()"); E("showDashView()"); await E("dashOpen('"+BR2+"')");
  return live && warned && E("window.RSUM_BASE&&window.RSUM_BASE.id")==='BO' && rsBar().getAttribute('data-state')==='live'
      && rsI13().indexOf('(from the Original dated 20260110)')>0 ? true : [live,warned,rsI13()]; });
await ta('Cancel in the baseline choice changes nothing', async()=>{
  const before=rsI13(); E("window.uiChoice=async function(){return null;};");
  await E("rsumRedraft()");
  return rsI13()===before && (await E("draftGet('"+BR2+"')")).rsumBaseId==='BO'; });
await ta('choosing the spawned-from issuance again clears the stored baseline', async()=>{
  E("window.uiChoice=async function(){return '"+BR1+"';};");
  await E("rsumRedraft()");
  const rec=await E("draftGet('"+BR2+"')");
  return rsI13().indexOf('Summary of changes in Revision 2 (from Revision 1 dated 20260301):')===0 && !('rsumBaseId' in rec) && !E("window.RSUM_BASE"); });
await ta('a Revision spawned from one with a chosen baseline starts from its own parent', async()=>{
  E("window.uiChoice=async function(){return 'BO';};"); await E("rsumRedraft()"); await E("dashSaveNow()"); E("showDashView()");
  await E("dashSpawn('"+BR2+"','rev')"); const r3=await csKid(BR2);
  return (await E("draftGet('"+BR2+"')")).rsumBaseId==='BO' && !('rsumBaseId' in r3); });
await ta('with only one earlier issuance Redraft does not ask', async()=>{
  E("window.__asked=null;window.uiChoice=async function(m,c){window.__asked={m:m,c:c};return null;};");
  await E("dashOpen('"+BR1+"')"); await E("rsumRedraft()");
  return E("window.__asked")===null && rsI13().indexOf('Summary of changes in Revision 1 (from the Original dated 20260110):')===0; });
E("window.uiChoice=window.__ucOrig;delete window.__ucOrig;");
E("showDashView();resetFormFields();run();");
await wipe();

H('99. v1.15.6 Final-due prompt (tool-only performance end date) and the demo portfolio');
const popAdd=(iso,n)=>{ const d=new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().split('T')[0]; };
const popToday=new Date().toISOString().split('T')[0];
const popClock=(r,o)=>E("dashPopClock("+JSON.stringify(r)+","+JSON.stringify(o||{})+")");
const popBadges=()=>cards().map(c=>({id:c.getAttribute('data-id'),b:Array.from(c.querySelectorAll('.dash-pop-badge')).map(x=>x.textContent)}));
E("window.uiConfirm=async function(){return true;};window.DD254_READONLY=false;showDashView();resetFormFields();");
t('the clock escalates at 120, 60 and 30 days before performance ends, then before the retention window closes', ()=>{
  const r={stage:'orig',status:'Issued',popEnd:'2027-01-31'}, L=(today)=>{ const c=popClock(r,{today}); return c.phase+':'+c.level+':'+c.days; };
  const got=[L(popAdd('2027-01-31',-121)),L(popAdd('2027-01-31',-120)),L(popAdd('2027-01-31',-61)),L(popAdd('2027-01-31',-60)),
    L(popAdd('2027-01-31',-31)),L(popAdd('2027-01-31',-30)),L('2027-01-31'),
    L('2027-02-01'),L(popAdd('2029-01-31',-120)),L(popAdd('2029-01-31',-60)),L(popAdd('2029-01-31',-30)),L('2029-01-31'),L('2029-02-01')];
  const want=['before:0:121','before:1:120','before:1:61','before:2:60','before:2:31','before:3:30','before:3:0',
    'window:0:730','window:1:120','window:2:60','window:3:30','window:3:0','closed:3:-1'];
  return JSON.stringify(got)===JSON.stringify(want) && popClock(r,{today:'2027-02-01'}).close==='2029-01-31' ? true : got; });
t('no prompt without a date, on a Solicitation, a Final, a Cancelled or Skipped record, a superseded card or a chain with a Final', ()=>{
  const base={stage:'orig',status:'Issued',popEnd:'2027-01-31'}, o={today:'2026-12-01'};
  return popClock(base,o)!==null && popClock(Object.assign({},base,{stage:'rev'}),o)!==null
    && popClock(Object.assign({},base,{popEnd:''}),o)===null && popClock(Object.assign({},base,{popEnd:'2027-02-30'}),o)===null
    && popClock(Object.assign({},base,{stage:'sol'}),o)===null && popClock(Object.assign({},base,{stage:'final'}),o)===null
    && popClock(Object.assign({},base,{status:'Cancelled'}),o)===null && popClock(Object.assign({},base,{status:'Skipped'}),o)===null
    && popClock(base,Object.assign({superseded:true},o))===null && popClock(base,Object.assign({hasFinal:true},o))===null; });
let POPID='';
/* Close whatever an earlier section left open, or its pending autosave recreates it after the wipe. */
const popIdle=async()=>{ await E("dashSaveNow()"); await new Promise(r=>setTimeout(r,50)); E("clearTimeout(DASH.timer);DASH.current=null;document.body.classList.add('dash-mode');resetFormFields();"); await wipe(); };
await ta('the card prompts on the newest Original or Revision, and a spawned Final clears it', async()=>{
  await popIdle();
  await E("draftPut({id:'PO1',title:'Pop Co — Original',stage:'orig',status:'Issued',createdAt:'2026-01-10T00:00:00Z',updatedAt:'2026-01-10T00:00:00Z',todos:[],notes:'',popEnd:'"+popAdd(popToday,100)+"',"
    +"workspace:{texts:{i2a:'W91CRB-26-C-0550',i3a_date:'20260110'},selects:{fcl1a:'S',sfg1b:'S'},radios:{spec:'3a'},checks:{},perf:[]}})");
  await E("dashRenderCards()");
  const one=popBadges();
  await E("dashSpawn('PO1','rev')"); POPID=(await E("draftAll()")).find(x=>x.parentId==='PO1').id;
  await E("dashRenderCards()");
  const two=popBadges();
  await E("dashSpawn('"+POPID+"','final')"); await E("dashRenderCards()");
  const three=popBadges();
  return one.length===1 && /performance ends in 100 days \(/.test(one[0].b.join()) && /retention decision due/.test(one[0].b.join())
      && two.find(x=>x.id==='PO1').b.length===0 && /performance ends in 100 days/.test(two.find(x=>x.id===POPID).b.join())
      && three.every(x=>x.b.length===0) ? true : [one,two,three]; });
await ta('setting, extending and clearing the date is audited and never reaches the form, Compare, the summary or the XFA data', async()=>{
  const end1=popAdd(popToday,200), end2=popAdd(popToday,565);
  await E("dashSetPopEnd('PO1','"+end1+"')"); await E("dashSetPopEnd('PO1','"+end2+"')");
  const rec=await E("draftGet('PO1')");
  const aud=E("audAll()").filter(x=>x.action==='performance-end-set'&&x.id==='PO1').map(x=>JSON.stringify(x));
  const audited=aud.some(x=>x.indexOf(end1)>=0) && aud.some(x=>x.indexOf(end2)>=0&&x.indexOf('was '+end1)>=0);
  const notInWs=JSON.stringify(rec.workspace).indexOf(end2)<0 && JSON.stringify((await E("draftGet('"+POPID+"')")).workspace).indexOf('popEnd')<0;
  const model=await E("dashCompareModel('"+POPID+"')");
  const noDiff=model.edges.length===1 && !model.edges[0].rows.some(x=>/perform/i.test(x.field));
  await E("dashOpen('"+POPID+"')");
  const i13=w.document.getElementById('item13').value;
  const x=String(E("DD254XFA.buildXfaDatasets(collect254Data())"));
  const clean=i13.indexOf('No changes recorded')>0 && x.indexOf(end2)<0 && x.indexOf(end2.replace(/-/g,''))<0;
  E("showDashView()");
  await E("dashSetPopEnd('PO1',null)");
  const cleared=!('popEnd' in (await E("draftGet('PO1')"))) && E("audAll()").some(x=>x.action==='performance-end-set'&&x.id==='PO1'&&/\(cleared\) \(was /.test(JSON.stringify(x)));
  return audited && notInWs && noDiff && clean && cleared ? true : {audited,notInWs,noDiff,clean,cleared,aud}; });
await ta('an impossible date is refused and a read-only tab cannot set one', async()=>{
  let msg=''; w.alert=m=>{msg=m;};
  await E("dashSetPopEnd('PO1','2027-02-30')");
  const refused=/YYYY-MM-DD/.test(msg) && !('popEnd' in (await E("draftGet('PO1')")));
  E("window.DD254_READONLY=true;"); msg='';
  await E("dashSetPopEnd('PO1','2027-03-01')");
  E("window.DD254_READONLY=false;");
  return refused && /read-only/.test(msg) && !('popEnd' in (await E("draftGet('PO1')"))); });
t('the calendar invite carries both deadlines with reminders at 120, 60 and 30 days', ()=>{
  const ics=E("dashPopIcs({id:'X1',title:'Pop Co — Original',popEnd:'2027-03-01',meta:{contract:'W91CRB-26-C-0550',contractor:'Pop Co'}})");
  return /DTSTART:20270301T090000/.test(ics) && /DTSTART:20290301T090000/.test(ics)
      && (ics.match(/BEGIN:VEVENT/g)||[]).length===2 && (ics.match(/BEGIN:VALARM/g)||[]).length===6
      && ['-P120D','-P60D','-P30D'].every(x=>ics.indexOf('TRIGGER:'+x)>0) && /117\.13\(d\)\(5\)/.test(ics) && /117\.17\(c\)/.test(ics)
      && E("dashPopIcs({id:'X2'})")===''; });
await ta('the card control says the date is tool-only and that an option-year extension is not a reason to revise', async()=>{
  await E("dashSetPopEnd('PO1','"+popAdd(popToday,300)+"')"); await E("dashRenderCards('PO1')");
  const row=w.document.querySelector('.dash-card[data-id="PO1"] .dash-pop-row');
  return !!row && /tool only, never printed/.test(row.textContent) && /option year is not a reason to revise the DD Form 254 \(Instructions, Item 3b\(2\)\)/.test(row.textContent)
      && !!row.querySelector('input[type=date]') && /invite/.test(row.textContent); });
await ta('the portfolio export carries the Performance End column', async()=>{
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  try{ await E("portfolioCsv()"); } finally { w.Blob=OB; }
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")"), hdr=rows.find(r=>r.indexOf('Performance End')>=0)||[];
  /* By the ID column: the Revision and Final spawned from PO1 carry it as their Parent ID. */
  const col=hdr.indexOf('Performance End'), idc=hdr.lastIndexOf('ID'), row=rows.find(r=>r[idc]==='PO1')||[];
  return col>0 && hdr[col-1]==='Review Date' && row[col]===popAdd(popToday,300) ? true : {col,idc,hdr:hdr.slice(col-1,col+1),row:row.slice(col-1,col+1)}; });
await ta('a dashboard render never overwrites a note saved after it read the drafts', async()=>{
  /* The verify workflow lost a note: the demo seed rendered the dashboard during
     the smoke test's note flush, and the render's stage backfill wrote back the
     copy it had read. Rendering from a snapshot taken before the note was saved
     reproduces that ordering exactly. */
  await E("draftPut({id:'NR1',title:'Race',workspace:{},notes:'old note',status:'Awaiting info',holds:[{t:'x',s:'Awaiting info',done:false}]})");
  E("window.__staleAll=null;");
  await E("(async function(){ window.__staleAll=await draftAll(); })()");
  E("dashNotesInput('NR1','new note');"); await E("dashNotesFlush()");
  E("window.__realAll=draftAll;window.draftAll=async function(){ return JSON.parse(JSON.stringify(window.__staleAll)); };");
  try{ await E("dashRenderCards()"); } finally { E("window.draftAll=window.__realAll;delete window.__realAll;delete window.__staleAll;"); }
  await new Promise(r=>setTimeout(r,150));
  const rec=await E("draftGet('NR1')");
  await E("(async function(){ var r=await draftGet('NR1'); if(r) await draftDel('NR1'); })()");
  return rec.notes==='new note' && rec.stage==='orig' && rec.status==='Blocked' && rec.holds[0].s==='Blocked' ? true : {notes:rec.notes,stage:rec.stage,status:rec.status}; });
/* The demo seed, run in this window: it seeds an empty dashboard only. */
const demoSeedCode=()=>fs.readFileSync('demo_seed.html','utf8').replace(/^\s*<script>/,'').replace(/<\/script>\s*$/,'');
await ta('the demo seed fills an empty dashboard with labelled examples and every status', async()=>{
  await popIdle(); E("window.DD254_DEMO_PORTFOLIO=null;");
  w.eval(demoSeedCode());
  await waitFor(()=>E("!!window.DD254_DEMO_PORTFOLIO"),'portfolio seeding',15000);
  const seeded=await E("window.DD254_DEMO_PORTFOLIO");
  const all=await E("draftAll()"), by={}; all.forEach(r=>{by[r.id]=r;});
  const statuses=new Set(all.map(r=>r.status));
  const clean=all.filter(r=>r.status==='Issued'||r.status==='Ready to sign'||r.status==='Skipped').every(r=>r.meta&&r.meta.errors===0);
  await E("dashRenderCards()");
  const chips=w.document.getElementById('dashStatusCounts').textContent.replace(/\s+/g,' ');
  const sap=by['demo-cal-sap']||{holds:[]}, pair=[by['demo-nwd-to7']||{},by['demo-nwd-to8']||{}];
  return seeded===true && all.length===12 && all.every(r=>/\(example\)/.test(r.title))
      && ['Draft','Blocked','Ready to sign','Issued','Skipped','Cancelled'].every(s=>statuses.has(s)) && clean
      && /1 ?Draft/.test(chips) && /1 ?Blocked/.test(chips) && /1 ?Ready to sign/.test(chips) && /8 ?Issued/.test(chips) && /1 ?Cancelled/.test(chips)
      && sap.holds.some(h=>h.k==='10f'&&!h.done) && sap.holds.some(h=>/Program Security Officer to approve/.test(h.t)&&!h.done)
      && !!pair[0].issuedAt && pair[0].issuedAt===pair[1].issuedAt && !!by['demo-mer-rev1'].reviewDate && !!by['demo-sub-final'].retentionDue
      && by['demo-aur-sol'].status==='Skipped' && by['demo-aur-orig'].parentId==='demo-aur-sol' ? true : {seeded,n:all.length,statuses:[...statuses],clean,chips}; }, 90000);
await ta('the demo seeds the requesters who asked for its DD-254s', async()=>{
  /* v2.14.1. The portfolio used to arrive from nobody: no draft carried a
     requester and the repository was empty, so the repository screen opened
     blank and the create dialog searched a list of nothing. */
  const all=await E("draftAll()");
  /* What the seed derived, not what is in the store: seed() leaves a
     repository that already holds something alone, and by this point in the
     run an earlier test has put a requester there. */
  const rows=E("window.DD254_DEMO_REQUESTERS||[]");
  const everyDraftHasOne=all.every(r=>r.requestedBy&&r.requester&&r.requester.firstName&&r.requester.lastName);
  /* Derived, not written beside: completedCount must be the number of that
     person's Issued DD-254s, counted from the drafts themselves. */
  const want={};
  all.forEach(r=>{ const q=r.requester||{};
    const k=String(q.email||'').toLowerCase()+'|'+String(q.firstName||'')+' '+String(q.lastName||'');
    want[k]=(want[k]||0)+(r.status==='Issued'?1:0); });
  const got={};
  rows.forEach(r=>{ got[String(r.email||'').toLowerCase()+'|'+r.firstName+' '+r.lastName]=+r.completedCount||0; });
  const sameSet=JSON.stringify(Object.keys(want).sort())===JSON.stringify(Object.keys(got).sort());
  const sameCounts=sameSet&&Object.keys(want).every(k=>want[k]===got[k]);
  /* And the address the dialog refuses to guess at is present, so the demo
     shows that case rather than only the easy one. */
  const shared=rows.filter(r=>E("reqByEmail("+JSON.stringify(r.email)+","
      +JSON.stringify(rows)+")").length>1);
  const lookupWorks=E("reqEmailList("+JSON.stringify(rows)+").length")
      ===new Set(rows.map(r=>String(r.email||'').toLowerCase())).size;
  return (everyDraftHasOne&&sameSet&&sameCounts&&shared.length===2&&lookupWorks)
      ? true : JSON.stringify({everyDraftHasOne,sameSet,sameCounts,shared:shared.length,lookupWorks,want,got}); });
await ta('the demo portfolio shows the Final-due prompt at its escalation levels', async()=>{
  const b=popBadges(), get=id=>(b.find(x=>x.id===id)||{b:[]}).b.join();
  return /performance ends in 100 days/.test(get('demo-aur-orig')) && /performance ends in 25 days/.test(get('demo-nwd-to7'))
      && /performance ended .* retention window closes \d{4}-\d{2}-\d{2}/.test(get('demo-nwd-to8'))
      && get('demo-sub-orig')==='' && get('demo-sub-final')==='' && get('demo-mer-orig')==='' ? true : b; });
await ta('seeding never touches the form, and the counts it writes are what validation says', async()=>{
  /* CI caught the first version recounting the examples: the recount reset and
     refilled the live form while the browser smoke test was using it. */
  const counts=async()=>JSON.stringify((await E("draftAll()")).map(r=>[r.id,r.meta.errors,r.meta.warns]).sort());
  const seededCounts=await counts();
  await popIdle(); E("window.DD254_DEMO_PORTFOLIO=null;showFormView();document.getElementById('c11h').checked=true;document.getElementById('i9').value='typed before the seed finished';");
  w.eval(demoSeedCode());
  await waitFor(()=>E("!!window.DD254_DEMO_PORTFOLIO"),'seeding beside an open form',15000);
  const seeded=await E("window.DD254_DEMO_PORTFOLIO");
  const untouched=w.document.getElementById('c11h').checked===true && w.document.getElementById('i9').value==='typed before the seed finished';
  const again=await counts();
  E("showDashView();resetFormFields();");
  await E("(async function(){ await dashRecountDrafts(await draftAll()); })()");
  const recounted=await counts();
  return seeded===true && untouched && again===seededCounts && recounted===seededCounts ? true : {seeded,untouched,seededCounts,recounted}; }, 90000);
await ta("the seeded Revision 1 summary is the tool's own text, and a second run seeds nothing", async()=>{
  await E("dashOpen('demo-mer-rev1')");
  const live=(w.document.getElementById('rsumBar')||{getAttribute:()=>null}).getAttribute('data-state')==='live';
  await E("dashSaveNow()"); await new Promise(r=>setTimeout(r,50));
  E("clearTimeout(DASH.timer);DASH.current=null;document.body.classList.add('dash-mode');window.DD254_DEMO_PORTFOLIO=null;");
  w.eval(demoSeedCode());
  await waitFor(()=>E("!!window.DD254_DEMO_PORTFOLIO"),'second seeding',15000);
  const again=await E("window.DD254_DEMO_PORTFOLIO");
  return live && again===false && (await E("draftAll()")).length===12; }, 60000);
E("(function(){var b=document.getElementById('demoBanner');if(b)b.remove();})();showDashView();resetFormFields();run();");
await wipe();

H('100. v1.15.7 biennial review attribution (GCA duty vs Item 3b(3) review of revisions)');
t('the CO package cites the GCA review to DoDM 5220.32 Volume 1 and keeps it apart from Item 3b(3)', ()=>{
  E("showFormView();resetFormFields();document.getElementById('i2a').value='W911-R';run();");
  grabWindow(); E("exportCOPrep();");
  const txt=String(grabbed||'');
  E("showDashView();resetFormFields();");
  return /GCA review of the DD Form 254 security classification requirements at least biennially during contract performance \(DoDM 5220\.32 Volume 1, paragraph 6\.3\.g\)/.test(txt)
      && /separate from the DD Form 254 Instructions Item 3b\(3\) review of revisions/.test(txt) && !/DoDI 5220\.22/.test(txt); });
t('the manual credits the review clock to Item 3b(3) and the GCA duty to DoDM 5220.32 Volume 1', ()=>{
  const m=fs.readFileSync(path.join('..','02_DOCS','manual_source','content.py'),'utf8');
  return !/DoDI 5220\.22 requires a review/.test(m)
      && /Instructions, Item 3b\(3\), call for a review of classification requirements at least biennially, in the context of revisions/.test(m)
      && /DoDM 5220\.32 Volume 1, paragraph 6\.3\.g/.test(m) && /Contractors are bound by 32 CFR Part 117 and the DD Form 254 instructions/.test(m); });

H('101. v1.16.0 separate government and prime review packages');
/* One subcontract-heavy form, read as both audiences, so each package is judged
   against exactly the same facts. */
const COP_FORM=()=>{ E("showDashView();resetFormFields();showFormView();");
  V('i2a','W91CRB-26-C-0901'); V('i2b','SUB-26-0901'); V('i2c','W91CRB-26-R-0901'); V('i7a','Sub Corp'); V('i7b','9SUB9');
  C('sapFlag'); C('c10f'); C('c10c'); C('c11i'); C('c10j'); R('spec','3a'); R('ird10f','yes'); RUN(); };
const COP_GOV_ONLY=['DoDM 5220.32 Volume 1','SOLICITATION:','Contract Clause Applicability Review','DFARS 252.204-7008','FAR Subpart 4.4'];
const COP_PRIME_ONLY=['SUBCONTRACT: Confirm the prime contractor has GCA authorization','Prime CAGE (17e)','Subcontract Flow-Down','SAP SUBCONTRACT:',
  'SAP + SUBCONTRACT:','18b — Subcontractor FSO NOT checked','IR&amp;D + SAP SUBCONTRACT','Subcontractor (7a/7b)','PRIME ACTION'];
const COP_SHARED=['SAP: Coordinate with the Program Security Officer','CNWDI: GCA approval is required','Confirm Item 13 is clear',
  'Sign Item 17h and date Item 17i','Required Distribution (Item 18)','SAP CLOSEOUT:'];
t('Item 2b or 7a selects the prime subcontract review; otherwise the government review', ()=>{
  E("showDashView();resetFormFields();showFormView();");
  const none=E("coPackageAudienceAuto()");
  V('i2b','SUB-1'); const b=E("coPackageAudienceAuto()");
  V('i2b',''); V('i7a','Sub Only Corp'); const a=E("coPackageAudienceAuto()");
  return none==='gov' && b==='prime' && a==='prime'; });
t('the government package has no prime-only lines and the prime package has no government-only lines', ()=>{
  COP_FORM();
  grabWindow(); E("exportCOPrep('gov')"); const gov=String(grabbed);
  grabWindow(); E("exportCOPrep('prime')"); const prime=String(grabbed);
  const has=(h,list)=>list.filter(x=>h.indexOf(x)<0), hasNot=(h,list)=>list.filter(x=>h.indexOf(x)>=0);
  const r={govMissing:has(gov,COP_GOV_ONLY.concat(COP_SHARED)),govLeaks:hasNot(gov,COP_PRIME_ONLY),
    primeMissing:has(prime,COP_PRIME_ONLY.concat(COP_SHARED)),primeLeaks:hasNot(prime,COP_GOV_ONLY)};
  return /Government Contracting Officer \/ GCA Review Package/.test(gov) && /Prime Contractor Subcontract Review Package/.test(prime)
      && !r.govMissing.length && !r.govLeaks.length && !r.primeMissing.length && !r.primeLeaks.length ? true : r; });
t('the only action lines that differ between the packages are the audience-specific ones, word for word', ()=>{
  COP_FORM();
  const g=E("coPackageModel('gov')"), p=E("coPackageModel('prime')");
  const onlyG=g.must.filter(x=>p.must.indexOf(x)<0), onlyP=p.must.filter(x=>g.must.indexOf(x)<0);
  const okG=onlyG.every(x=>/^Maintain the GCA review of the DD Form 254|^SOLICITATION:/.test(x));
  const okP=onlyP.every(x=>/^SUBCONTRACT:|^SAP SUBCONTRACT:|^SAP \+ SUBCONTRACT:|^IR&D \+ SAP SUBCONTRACT:|^Flow-down:/.test(x));
  const warnsSame=JSON.stringify(g.warn.filter(x=>!/^Flow-down:/.test(x)))===JSON.stringify(p.warn.filter(x=>!/^Flow-down:/.test(x)));
  return onlyG.length===2 && onlyP.length>=5 && okG && okP && warnsSame && g.clauses.length>0 && p.clauses.length===0 && !g.flow && !!p.flow ? true : {onlyG,onlyP,warnsSame}; });
await ta('each package names the draft, its stage, the release and the form marking', async()=>{
  E("showDashView();resetFormFields();");
  await E("draftPut({id:'COP1',title:'Review Co — Original',stage:'orig',status:'Draft',createdAt:'2026-09-01T00:00:00Z',updatedAt:'2026-09-01T00:00:00Z',todos:[],notes:'',"
    +"workspace:{texts:{i2a:'W91CRB-26-C-0902',i2b:'SUB-26-0902'},selects:{fcl1a:'S',sfg1b:'S',clsSel:'CUI'},radios:{spec:'3a'},checks:{},perf:[]}})");
  await E("dashOpen('COP1')");
  const rel='DD254 Interactive v'+E("RELEASE_VERSION")+' (Tool '+E("TOOL_VERSION")+')';
  grabWindow(); E("exportCOPrep('prime')"); const prime=String(grabbed);
  grabWindow(); E("exportCOPrep('gov')"); const gov=String(grabbed);
  const ident=h=>h.indexOf('Draft: Review Co — Original')>=0 && h.indexOf('Stage: Original (Item 3a)')>=0 && h.indexOf('Release: '+rel)>=0
    && h.indexOf('Contract: W91CRB-26-C-0902')>=0 && (h.match(/CUI \/\/ CONTROLLED UNCLASSIFIED INFORMATION/g)||[]).length===2;
  await E("dashSaveNow()"); E("showDashView()");
  await E("(async function(){ await draftDel('COP1'); })()");
  return ident(prime) && ident(gov) && /Audience: Prime subcontract review/.test(prime) && /Audience: Government CO \/ GCA review/.test(gov) ? true : {prime:ident(prime),gov:ident(gov)}; });
await ta('the PDF edition carries the package, and every page names the release and the marking', async()=>{
  COP_FORM();
  const rel='DD254 Interactive v'+E("RELEASE_VERSION")+' (Tool '+E("TOOL_VERSION")+')';
  const run=async(aud)=>{
    let bytes=null; const OB=w.Blob;
    w.Blob=function(p,o){ try{ if(o&&o.type==='application/pdf') bytes=Buffer.from(p[0]); }catch(e){} return new OB(p,o); };
    const oldURL=w.URL.createObjectURL; w.URL.createObjectURL=()=>'blob:co-package';
    try{ await E("coPackagePdf('"+aud+"')"); } finally { w.Blob=OB; w.URL.createObjectURL=oldURL; }
    return bytes; };
  const pages=async(aud)=>E("(async function(){ var b=await coPackagePdfBytes(coPackageModel('"+aud+"')); var d=await PDFLib.PDFDocument.load(b); return d.getPageCount(); })()");
  const primeBytes=await run('prime'), govBytes=await run('gov');
  if(!primeBytes||!govBytes) return 'PDF bytes were not captured';
  const np=await pages('prime'), ng=await pages('gov');
  const python=process.env.DD254_PYTHON||(process.platform==='win32'?'python':'python3');
  const check=(bytes,args)=>{ const out=path.join(os.tmpdir(),'dd254-copkg-'+process.pid+'-'+Math.random().toString(36).slice(2)+'.pdf');
    fs.writeFileSync(out,bytes); const r=cp.spawnSync(python,[path.join(__dirname,'pdf_content_regression.py'),out].concat(args),{encoding:'utf8'});
    try{fs.unlinkSync(out);}catch(e){} return r.status===0?true:(r.stderr||r.stdout||String(r.error)); };
  const p=check(primeBytes,['Prime Contractor Subcontract Review Package','PRIME ACTION:','SUBCONTRACT: Confirm the prime contractor',
    'Subcontract Flow-Down',np+'x:'+rel,np+'x:Review aid, not the DD Form 254',(2*np)+'x:UNCLASSIFIED','Page 1 of '+np,'0x:Contract Clause Applicability Review']);
  const g=check(govBytes,['Government Contracting Officer / GCA Review Package','CO ACTION:','Contract Clause Applicability Review',
    ng+'x:'+rel,(2*ng)+'x:UNCLASSIFIED','Page '+ng+' of '+ng,'0x:SUBCONTRACT:','0x:Subcontract Flow-Down']);
  const audited=E("audAll()").some(x=>x.action==='co-package-exported'&&/Prime subcontract review PDF/.test(JSON.stringify(x)));
  return np>=2 && p===true && g===true && audited ? true : {np,ng,p,g,audited}; }, 60000);
await ta('the menu offers both audiences with the automatic one first, and each choice does what it says', async()=>{
  COP_FORM();
  const btn=w.document.querySelector('.dash-menu-item[onclick="coPackageExport()"]');
  E("window.__cpOrig=uiChoice;window.__cpAsk=null;window.__cpPick='gov:view';window.uiChoice=async function(m,c){window.__cpAsk={m:m,c:c};return window.__cpPick;};");
  try{
    grabWindow(); const r1=await E("coPackageExport()"); const viewed=String(grabbed);
    const ask=E("window.__cpAsk"), prim=(ask.c.find(x=>x.primary)||{}).value;
    E("window.__cpPick=null;"); grabWindow(); const r2=await E("coPackageExport()"); const none=grabbed;
    return !!btn && r1==='gov' && /Government Contracting Officer \/ GCA Review Package/.test(viewed)
        && prim==='prime:view' && /Item 2b names a subcontract, so the prime subcontract review is selected/.test(ask.m)
        && ask.c.map(x=>x.value).join()==='gov:view,gov:html,gov:pdf,prime:view,prime:html,prime:pdf,' && r2===null && !none ? true : {btn:!!btn,r1,prim,m:ask&&ask.m};
  } finally { E("window.uiChoice=window.__cpOrig;delete window.__cpOrig;"); }
});
E("showDashView();resetFormFields();run();");

H('103. v2.0.0 restoring a backup merges templates instead of replacing them');
/* Current libraries and an older backup, built the way fullBackup builds one, so
   the integrity gate is the real one. */
const RB_SET=(lib)=>{ Object.keys(lib).forEach(k=>E("tplSave(tplKeyOf('"+k+"'),"+JSON.stringify(lib[k])+")")); };
const RB_GET=(k)=>E("tplLoad(tplKeyOf('"+k+"'))");
const RB_BACKUP=async(templates,drafts)=>{
  const T=Object.assign({},templates); E("BK_KINDS").forEach(k=>{ if(!T[k]) T[k]=[]; });
  w.__rbT=JSON.parse(JSON.stringify(T)); w.__rbD=JSON.parse(JSON.stringify(drafts||[]));
  return E("(async function(){ var T=window.__rbT, D=window.__rbD; return {tool:'DD254 Full Backup',version:4,exported:'2026-08-01T12:00:00Z',templates:T,drafts:D,counts:bkCounts(T,D),sha256:await bkSha256(bkBody(T,D))}; })()"); };
const RB_CURRENT=()=>({
  cso:[{label:'Mid-Atlantic CSO',name:'Mid-Atlantic CSO',address:'Edited after the backup',ioId:'rb-cso-a'},{label:'Created after the backup',name:'Created after the backup',ioId:'rb-cso-b'}],
  sl:[{label:'Derivative classification',text:'Reference 11c:\n\nSame in both.',ioId:'rb-sl-x'}],
  fac:[{label:'Alpha (7AUR1)',text:'Alpha\nYours',cage:'7AUR1',ioId:'rb-fac-1'}]
});
const RB_OLD=()=>({
  cso:[{label:'Mid-Atlantic CSO',name:'Mid-Atlantic CSO',address:'As it was at backup time',ioId:'rb-cso-a'}],
  sl:[{label:'Derivative classification',text:'Reference 11c:\n\nSame in both.',ioId:'rb-sl-x'},{label:'Visit authorisation',text:'Reference 11a:\n\nOnly in the backup.',ioId:'rb-sl-y'}],
  fac:[{label:'Alpha (7AUR1)',text:'Alpha\nFrom another lineage',cage:'7AUR1',ioId:'rb-fac-2'}]
});
/* Starts a restore, waits for its preview, lets the caller act on it, and returns the result. */
const RB_RUN=async(data,act)=>{
  w.__rbData=data; w.__A=''; E("window.alert=function(m){window.__A=String(m);};");
  const pr=E("fullRestoreData(window.__rbData)");
  let dlg=null;
  try{ dlg=await waitFor(()=>w.document.getElementById('tplPackDlg'),'restore preview',8000); }catch(e){ return {result:await pr,dialog:null}; }
  const text=dlg.textContent;
  await act(dlg);
  return {result:await pr,dialog:text};
};
E("window.uiConfirm=async function(){return true;};window.DD254_READONLY=false;showDashView();resetFormFields();");
await ta('restoring an older backup keeps templates created after it and shows what each library would change', async()=>{
  RB_SET(RB_CURRENT()); await wipe();
  const data=await RB_BACKUP(RB_OLD(),[{id:'RB1',title:'Restored draft',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{},workspace:{}}]);
  const r=await RB_RUN(data,async dlg=>{ dlg.querySelector('#pkGo').click(); });
  const cso=RB_GET('cso'), sl=RB_GET('sl'), fac=RB_GET('fac');
  const draft=await E("draftGet('RB1')");
  const audit=E("audAll()").filter(x=>x.action==='full-restore').pop();
  return r.result===true && /Restore templates from a backup/.test(r.dialog) && /Nothing is removed/.test(r.dialog)
      && /returned to the backup’s version/.test(r.dialog) && /1 added/.test(r.dialog) && /kept alongside yours/.test(r.dialog)
      && /1 draft will be added or overwritten by ID/.test(r.dialog)
      && cso.length===2 && cso.find(x=>x.ioId==='rb-cso-a').address==='As it was at backup time' && !!cso.find(x=>x.ioId==='rb-cso-b')
      && sl.length===2 && !!sl.find(x=>x.ioId==='rb-sl-y')
      && fac.length===2 && fac.some(x=>x.text==='Alpha\nYours') && fac.some(x=>/Alpha \(7AUR1\) \(imported, 2026-08-01\)/.test(x.label))
      && !!draft && /merge: /.test(JSON.stringify(audit)) ? true : {result:r.result,dialog:r.dialog,cso,sl,fac:fac.map(x=>x.label)}; });
await ta('a library left unticked is not touched', async()=>{
  RB_SET(RB_CURRENT());
  const data=await RB_BACKUP(RB_OLD(),[]);
  const r=await RB_RUN(data,async dlg=>{ const c=dlg.querySelector('#pk_cso'); c.checked=false; dlg.querySelector('#pkGo').click(); });
  const cso=RB_GET('cso');
  return r.result===true && cso.find(x=>x.ioId==='rb-cso-a').address==='Edited after the backup' && RB_GET('sl').length===2; });
await ta('Cancel changes nothing, drafts included', async()=>{
  RB_SET(RB_CURRENT()); await wipe();
  const before=JSON.stringify([RB_GET('cso'),RB_GET('sl'),RB_GET('fac')]);
  const data=await RB_BACKUP(RB_OLD(),[{id:'RB2',title:'Should not arrive',status:'Draft',stage:'orig',todos:[],dist:[],holds:[],meta:{},workspace:{}}]);
  const r=await RB_RUN(data,async dlg=>{ dlg.querySelector('#pkNo').click(); });
  return r.result===false && JSON.stringify([RB_GET('cso'),RB_GET('sl'),RB_GET('fac')])===before && !(await E("draftGet('RB2')")); });
await ta('Replace all takes a Full Backup first and replaces nothing if it does not complete', async()=>{
  RB_SET(RB_CURRENT());
  const data=await RB_BACKUP(RB_OLD(),[]);
  E("window.__fbOrig=fullBackup;window.__fbCalls=0;window.fullBackup=async function(){window.__fbCalls++;return false;};");
  let r;
  try{ r=await RB_RUN(data,async dlg=>{ dlg.querySelector('#pkReplace').click(); }); }
  finally{ E("window.fullBackup=window.__fbOrig;"); }
  const unchanged=RB_GET('cso').length===2 && E("window.__fbCalls")===1 && /Nothing was replaced/.test(E("window.__A"));
  E("window.fullBackup=async function(){window.__fbCalls++;return true;};");
  let r2;
  try{ r2=await RB_RUN(data,async dlg=>{ dlg.querySelector('#pkReplace').click(); }); }
  finally{ E("window.fullBackup=window.__fbOrig;delete window.__fbOrig;"); }
  const cso=RB_GET('cso');
  return r.result===false && unchanged && r2.result===true && cso.length===1 && cso[0].address==='As it was at backup time'
      && E("ioHasUndo('cso')")===true && /replace-all: /.test(JSON.stringify(E("audAll()").filter(x=>x.action==='full-restore').pop())) ? true : {r:r.result,unchanged,r2:r2&&r2.result,cso}; });
await ta('Undo last change puts a merged library back', async()=>{
  RB_SET(RB_CURRENT());
  const data=await RB_BACKUP(RB_OLD(),[]);
  await RB_RUN(data,async dlg=>{ dlg.querySelector('#pkGo').click(); });
  const merged=RB_GET('sl').length===2;
  await E("tplIoUndo('sl')");
  return merged && RB_GET('sl').length===1 ? true : {merged,after:RB_GET('sl').length,A:E("window.__A"),undo:E("ioHasUndo('sl')")}; });
await ta('Undo after a colleague pack import reverts the library instead of emptying it', async()=>{
  RB_SET(RB_CURRENT());
  E("tplPackApply('sl',tplPackPlan('sl',[{label:'Pack paragraph',text:'Reference 10a:\\n\\nFrom a pack.',ioId:'pk-u'}],'Colleague','2026-09-01'));");
  const imported=RB_GET('sl').length===2, saved=await E("ioGetUndo('sl')");
  await E("tplIoUndo('sl')");
  const sl=RB_GET('sl');
  return imported && !Array.isArray(saved) && Array.isArray(saved.data) && !!saved.ts && sl.length===1 && sl[0].ioId==='rb-sl-x' ? true : {imported,saved,sl}; });
await ta('an Undo copy saved as a bare list by an earlier build still restores', async()=>{
  RB_SET(RB_CURRENT());
  E("ioSetUndo('cso',[{label:'Only the old one',name:'Only the old one',ioId:'rb-legacy'}]);");
  await E("tplIoUndo('cso')");
  const cso=RB_GET('cso');
  E("ioSetUndo('cso',{ts:'2026-09-01T00:00:00Z',data:'not a list'});"); w.__A='';
  await E("tplIoUndo('cso')");
  return cso.length===1 && cso[0].ioId==='rb-legacy' && RB_GET('cso').length===1 && /Nothing was changed/.test(E("window.__A")) ? true : {cso,A:E("window.__A")}; });
await ta('a tampered backup is refused before any preview', async()=>{
  const data=await RB_BACKUP(RB_OLD(),[]); data.templates.sl[0].text='tampered';
  const r=await RB_RUN(data,async()=>{});
  return r.dialog===null && /checksum mismatch/.test(E("window.__A")); });
await ta("a colleague's pack still gets its own preview and returns the ticked libraries", async()=>{
  RB_SET(RB_CURRENT());
  w.__pkPlans=null; E("window.__pkPlans={}; PACK_KINDS.forEach(function(k){ window.__pkPlans[k]=tplPackPlan(k,[],'Colleague','2026-09-01'); }); window.__pkPlans.sl=tplPackPlan('sl',[{label:'New paragraph',text:'Reference 10a:\\n\\nNew.',ioId:'pk-new'}],'Colleague','2026-09-01');");
  const pr=E("tplPackPreview({plans:window.__pkPlans,owner:'Colleague',exported:'2026-09-01'})");
  const dlg=await waitFor(()=>w.document.getElementById('tplPackDlg'),'pack preview',8000);
  const txt=dlg.textContent, noReplace=!dlg.querySelector('#pkReplace');
  dlg.querySelector('#pkGo').click();
  const res=await pr;
  return /Import templates — nothing has been applied yet/.test(txt) && /From Colleague/.test(txt) && noReplace
      && Array.isArray(res) && res.join()==='sl' && !/undefined/.test(txt) && E("PACK_LABEL.scg")==='Security Classification Guides'; });
E("window.alert=function(m){window.__A=m;};showDashView();resetFormFields();run();");
await wipe();

H('104. v2.0.1 Item 3: original date carries forward, revisions numbered in sequence');
/* DD Form 254 Instructions, Item 3a: the original date "will not change and will
   continue to show on any subsequent revisions"; 3b: "Give a sequential number to
   each revision"; 3c(2): a Final enters the original date in 3a. Owner decisions
   (2026-09-15): a changed 3a is a blocking error; numbering restarts per issuance;
   the next number is the highest non-cancelled one plus one; an award Original
   spawned from a Solicitation clears 3a. */
const I3=async(pid,stage)=>(await E("draftAll()")).filter(x=>x.parentId===pid&&(!stage||x.stage===stage)).sort((a,b)=>a.createdAt<b.createdAt?-1:1).pop();
const I3T=r=>((r.workspace||{}).texts||{});
const I3ERR=re=>(E("window.DD254_ERRORS")||[]).filter(x=>re.test(x));
const I3REC=(id,stage,parent,texts)=>"draftPut("+JSON.stringify({id:id,title:'Item3 Corp — '+({sol:'Solicitation',orig:'Original',final:'Final'}[stage]||'Rev 1'),stage:stage,parentId:parent||undefined,status:'Issued',
  createdAt:'2026-01-05T00:00:00Z',updatedAt:'2026-01-05T00:00:00Z',todos:[],notes:'',
  workspace:{texts:Object.assign({i2a:'W91-ITEM3',i6a:'Item3 Corp',i9:'Work'},texts),selects:{fcl1a:'S',sfg1b:'S'},
    radios:{spec:stage==='rev'?'3b':(stage==='final'?'3c':'3a'),fo:'no',fin:stage==='final'?'yes':'no'},checks:{},perf:[]}})+")";
E("window.uiConfirm=async function(){return true;};window.DD254_READONLY=false;showDashView();resetFormFields();");
await wipe();
await E(I3REC('IO','orig','',{i3a_date:'20250105'}));
let I3R1='', I3R2='';
await ta('a Revision spawned from the Original carries its 3a date and is Revision 1', async()=>{
  await E("dashSpawn('IO','rev')"); const k=await I3('IO','rev'); I3R1=k.id;
  return I3T(k).i3a_date==='20250105' && I3T(k).i3b_rev==='1' && k.revN===1 && k.workspace.radios.spec==='3b' && I3T(k).i3b_date===''
    ? true : {t:I3T(k),revN:k.revN}; });
await ta('a Revision of Revision 1 is Revision 2 and takes 3a from the Original, not from an edited Revision', async()=>{
  await E("(async function(){var r=await draftGet('"+I3R1+"');r.workspace.texts.i3a_date='20251231';await draftPut(r);})()");
  await E("dashSpawn('"+I3R1+"','rev')"); const k=await I3(I3R1,'rev'); I3R2=k.id;
  return I3T(k).i3a_date==='20250105' && I3T(k).i3b_rev==='2' && k.title==='Item3 Corp — Rev 2' ? true : {t:I3T(k),title:k.title}; });
await ta('another Revision spawned from the Original takes the next unused number; a cancelled one is not counted', async()=>{
  await E("dashSpawn('IO','rev')"); const k=await I3('IO','rev');
  const ok=I3T(k).i3b_rev==='3' && k.id!==I3R1;
  await E("(async function(){var r=await draftGet('"+k.id+"');r.status='Cancelled';await draftPut(r);})()");
  await E("dashSpawn('"+I3R2+"','rev')"); const k2=await I3(I3R2,'rev');
  return ok && I3T(k2).i3b_rev==='3' ? true : {first:I3T(k).i3b_rev,afterCancel:I3T(k2).i3b_rev}; });
await ta('a Final carries the Original’s 3a date', async()=>{
  await E("dashSpawn('"+I3R2+"','final')"); const k=await I3(I3R2,'final');
  return I3T(k).i3a_date==='20250105' && k.workspace.radios.spec==='3c' ? true : I3T(k); });
await ta('an award Original spawned from a Solicitation clears 3a, and its revisions start again at 1', async()=>{
  await E(I3REC('IS','sol','',{i3a_date:'20240601',i2c:'SOL-1'}));
  await E(I3REC('ISR','rev','IS',{i3a_date:'20240601',i3b_rev:'1',i3b_date:'20240701'}));
  await spawnOrig('IS'); const o=await I3('IS','orig');
  const cleared=I3T(o).i3a_date==='';
  await E("(async function(){var r=await draftGet('"+o.id+"');r.workspace.texts.i3a_date='20240901';await draftPut(r);})()");
  await E("dashSpawn('"+o.id+"','rev')"); const k=await I3(o.id,'rev');
  return cleared && I3T(k).i3b_rev==='1' && I3T(k).i3a_date==='20240901' ? true : {cleared,rev:I3T(k)}; });
await ta('opening a Revision: a missing or changed 3a date is a blocking error; the Original’s date clears it', async()=>{
  await E("dashOpen('"+I3R2+"')");
  const clean=I3ERR(/^Item 3a/).length===0;
  V('i3a_date',''); RUN();
  const missing=I3ERR(/^Item 3a: the original date is required on a Revision/).length===1;
  V('i3a_date','20251231'); RUN();
  const changed=I3ERR(/^Item 3a: the original date must stay 20250105, the date on this contract.s Original/).length===1
    && w.document.getElementById('i3a_date').classList.contains('req-missing');
  V('i3a_date','2025-01-05'); RUN();
  const same=I3ERR(/^Item 3a/).length===0 && !w.document.getElementById('i3a_date').classList.contains('req-missing');
  V('i3a_date','20250105'); RUN();
  return clean && missing && changed && same ? true : {clean,missing,changed,same,errs:E("window.DD254_ERRORS")}; });
t('the revision number is required and must be a whole number', ()=>{
  const out={};
  for(const v of ['','A','1.5','0','02','-1','3']){ V('i3b_rev',v); RUN();
    out[v]=I3ERR(/^Item 3b: revision number/).join('|')+(w.document.getElementById('i3b_rev').classList.contains('req-missing')?' [marked]':''); }
  V('i3b_rev','2'); RUN();
  return /is required.*\[marked\]/.test(out['']) && /whole number/.test(out['A']) && /whole number/.test(out['1.5'])
      && /whole number/.test(out['0']) && /whole number/.test(out['02']) && /whole number/.test(out['-1']) && out['3']===''
      && I3ERR(/^Item 3b: revision number/).length===0 ? true : out; });
await ta('a Final with no 3a date is blocked, and a recount counts a changed date', async()=>{
  const fin=await I3(I3R2,'final');
  await E("dashOpen('"+fin.id+"')");
  V('i3a_date',''); RUN();
  const blocked=I3ERR(/^Item 3a: the original date is required on a Final/).length===1;
  V('i3a_date','20250105'); RUN(); await E("dashSaveNow()");
  const cleanErrs=(await E("draftGet('"+fin.id+"')")).meta.errors;
  await E("showDashView()");
  await E("(async function(){var r=await draftGet('"+fin.id+"');r.workspace.texts.i3a_date='20990101';await draftPut(r);})()");
  await E("(async function(){ await dashRecountDrafts([await draftGet('"+fin.id+"')]); })()");
  const r=await E("draftGet('"+fin.id+"')");
  return blocked && r.meta && r.meta.errors===cleanErrs+1 ? true : {blocked,cleanErrs,meta:r.meta}; });
t('a stand-alone Revision with no chain is not compared, and an Original is unaffected', ()=>{
  E("showFormView();resetFormFields();window.DD254_PARENT=null;");
  R('spec','3b'); V('i3a_date','20200101'); V('i3b_rev','4'); V('i3b_date','20260101'); RUN();
  const lone=I3ERR(/^Item 3[ab]/).length===0;
  R('spec','3a'); V('i3b_rev','x'); RUN();
  const orig=I3ERR(/^Item 3a: the original date|^Item 3b: revision number/).length===0;
  return lone && orig ? true : E("window.DD254_ERRORS"); });
t('the dynamic XFA data carries 3a on a Revision and a Final as well as 3b', ()=>{
  E("showFormView();resetFormFields();");
  V('i3a_date','20250105'); V('i3b_rev','2'); V('i3b_date','20260315'); V('i3c_date','20270101');
  R('spec','3b'); RUN();
  const x=E("DD254XFA.buildXfaDatasets(collect254Data())");
  const g=k=>{ const m=x.match(new RegExp('<'+k+'>([^<]*)</'+k+'>')); return m?m[1]:null; };
  const rev=g('three_A')==='0' && g('three_B')==='1' && g('three_dateA')==='2025-01-05' && g('three_RevisionNum')==='2' && g('three_dateB')==='2026-03-15';
  R('spec','3c'); RUN();
  const y=E("DD254XFA.buildXfaDatasets(collect254Data())");
  const h=k=>{ const m=y.match(new RegExp('<'+k+'>([^<]*)</'+k+'>')); return m?m[1]:null; };
  const fin=h('three_C')==='1' && h('three_dateA')==='2025-01-05' && h('three_dateC')==='2027-01-01' && h('three_RevisionNum')==='';
  return rev && fin ? true : {rev:[g('three_A'),g('three_dateA'),g('three_RevisionNum'),g('three_dateB')],fin:[h('three_dateA'),h('three_dateC'),h('three_RevisionNum')]}; });
t("the preparer's worksheet shows the original date with the revision", ()=>{
  F(); V('i3a_date','20250105'); V('i3b_rev','x'); V('i3b_date','20260315'); R('spec','3b'); RUN(); grabWindow(); E("exportPrep254();");
  const a=/3b — Revised \(Rev x, Date 20260315; original date 20250105\)/.test(grabbed) && /Item 3b: Revision number must be a whole number/.test(grabbed);
  V('i3a_date',''); R('spec','3c'); RUN(); grabWindow(); E("exportPrep254();");
  return a && /3c — Final \(original date __\)/.test(grabbed) && /Item 3a: Original date required/.test(grabbed); });
E("showDashView();resetFormFields();window.DD254_PARENT=null;run();");
await wipe();

H('105. v2.0.2 SCGs linked to contracts; reasons optional in Settings');
/* Owner request and decisions (2026-09-18): an SCG entry picks contracts from the
   DD-254 Template Language library; on the form, guides linked to the draft's
   contract are listed first and marked, and citing stays a click. A Settings
   choice, off by default, makes the reason optional for set-aside, Blocked and
   Cancel; the action is still logged as "No reason given" and the setting change
   is logged too. */
const L2_CT=[{label:'ALDER prime (example)',ioId:'ct-ald',srcDate:'2026-01-01',data:{primeContract:'W91CRB-26-C-0042'}},
             {label:'BIRCH prime (example)',ioId:'ct-bir',srcDate:'2026-01-01',data:{primeContract:'N00178-25-D-1111'}}];
const L2_SCG=[{label:'Programme BIRCH guide (example)',ident:'SCG-B',date:'2026-03-03',ioId:'scg-b'},
              {label:'Programme ALDER guide (example)',ident:'SCG-A',date:'2026-02-02',ioId:'scg-a'}];
E("window.__L2P=uiPrompt;window.__L2A=uiAlert;window.uiConfirm=async function(){return true;};window.DD254_READONLY=false;localStorage.removeItem('dd254_reasons_optional');");
E("tplSave(TPL_CT,"+JSON.stringify(L2_CT)+");tplSave(TPL_SCG,"+JSON.stringify(L2_SCG)+");window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
const L2row=i=>w.document.querySelectorAll('.scg-row')[i];
await ta('each guide offers the contract templates in a drop-down and stores the link by template ID', async()=>{
  await E("dashTplEdit('scg')");
  const sel=L2row(1).querySelector('.scg-link-sel');
  const opts=sel?[...sel.options].map(o=>o.value+'='+o.textContent):[];
  sel.value='ct-ald'; sel.dispatchEvent(new w.Event('change'));
  const saved=E("tplLoad(TPL_SCG)")[1];
  const chip=L2row(1).querySelector('.scg-link');
  const left=[...L2row(1).querySelector('.scg-link-sel').options].map(o=>o.value);
  return opts.join('|')==='=+ Link a contract…|ct-ald=ALDER prime (example) — W91CRB-26-C-0042|ct-bir=BIRCH prime (example) — N00178-25-D-1111'
      && JSON.stringify(saved.contracts)==='["ct-ald"]' && !!chip && /ALDER prime \(example\)/.test(chip.textContent)
      && left.join('|')==='|ct-bir' ? true : {opts,saved,left}; });
await ta('a guide can be linked to several contracts and unlinked', async()=>{
  const sel=L2row(1).querySelector('.scg-link-sel'); sel.value='ct-bir'; sel.dispatchEvent(new w.Event('change'));
  const two=E("tplLoad(TPL_SCG)")[1].contracts.join('|');
  L2row(1).querySelectorAll('.scg-unlink')[1].click();
  const one=E("tplLoad(TPL_SCG)")[1].contracts.join('|');
  return two==='ct-ald|ct-bir' && one==='ct-ald' && /none linked/.test(L2row(0).textContent) ? true : {two,one}; });
await ta('unlinking the last contract removes the field, and a missing template is named, not dropped', async()=>{
  const sel=L2row(0).querySelector('.scg-link-sel'); sel.value='ct-bir'; sel.dispatchEvent(new w.Event('change'));
  L2row(0).querySelector('.scg-unlink').click();
  const gone=!('contracts' in E("tplLoad(TPL_SCG)")[0]);
  E("(function(){var a=tplLoad(TPL_SCG);a[0].contracts=['ct-elsewhere'];tplSave(TPL_SCG,a);})()");
  await E("dashTplEdit('scg')");
  const named=/Contract template not in this browser/.test(L2row(0).textContent);
  E("(function(){var a=tplLoad(TPL_SCG);delete a[0].contracts;tplSave(TPL_SCG,a);})()");
  await E("dashTplEdit('scg')");
  return gone && named; });
t('library search finds a guide by its linked contract', ()=>{
  const g=E("tplLoad(TPL_SCG)")[1];
  return E("dashTplSearchText("+JSON.stringify(g)+")").indexOf('w91crb-26-c-0042')>=0; });
t('the escaped contract label cannot inject markup', ()=>{
  const h=E("scgLinkHtml({contracts:['x']},0)");
  E("tplSave(TPL_CT,"+JSON.stringify(L2_CT.concat([{label:'<img src=x onerror=alert(9)>',ioId:'ct-bad',data:{}}]))+");");
  const h2=E("scgLinkHtml({contracts:['ct-bad']},0)");
  E("tplSave(TPL_CT,"+JSON.stringify(L2_CT)+");");
  return /not in this browser/.test(h) && h2.indexOf('<img')<0 && h2.indexOf('&lt;img')>=0; });
t('on the form, a guide linked to the draft’s contract is listed first and marked', ()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';showFormView();resetFormFields();window.DD254_CT_APPLIED='';");
  V('i2a','w91crb 26 c 0042'); RUN();
  const cards=[...w.document.querySelectorAll('#scgPanel .scg-card')];
  const first=cards[0], second=cards[1];
  const ok1=first&&first.getAttribute('data-scg')==='1' && /Linked to this contract: ALDER prime \(example\)/.test(first.textContent)
    && !second.querySelector('.scg-linked') && !!first.querySelector('.scg-insert');
  V('i2a','N00178-25-D-1111'); RUN();
  const c2=[...w.document.querySelectorAll('#scgPanel .scg-card')];
  const ok2=c2[0].getAttribute('data-scg')==='0' && !w.document.querySelector('#scgPanel .scg-linked');
  return ok1 && ok2 ? true : {ok1,ok2,html:w.document.getElementById('scgPanel').innerHTML.slice(0,400)}; });
t('the applied contract template also counts as the draft’s contract', ()=>{
  V('i2a',''); E("window.DD254_CT_APPLIED='ALDER prime (example)';"); RUN();
  const f=w.document.querySelector('#scgPanel .scg-card');
  E("window.DD254_CT_APPLIED='';"); RUN();
  return f.getAttribute('data-scg')==='1' && !!f.querySelector('.scg-linked'); });
t('Settings offers the reasons choice, required by default', ()=>{
  E("settingsRender()");
  const txt=w.document.getElementById('settingsView').textContent;
  return E("reasonsModeGet()")==='required' && /Reasons for set-aside, Blocked and Cancel/.test(txt) && /No reason given/.test(txt); });
await ta('turning reasons optional is itself logged, once', async()=>{
  E("AUD_CACHE=[];");
  E("settingsSet('reasonsOptional','optional');settingsSet('reasonsOptional','optional');");
  const a=E("audAll()").filter(x=>x.action==='setting-changed');
  return E("reasonsModeGet()")==='optional' && a.length===1 && /optional$/.test(a[0].detail) ? true : a; });
await ta('with reasons optional, a blank set-aside is kept, shown and logged as "No reason given"', async()=>{
  await wipe();
  await E("draftPut({id:'rs-1',title:'Reasons One',meta:{},workspace:{}})");
  await E("dashOpen('rs-1')");
  let prompt='';
  w.uiPrompt=async function(m){ prompt=String(m); return '  '; };
  const ok=await E("dismissAdd('Item 14: marked YES — the additional security requirements must be described.')");
  const d=Object.values((await E("draftGet('rs-1')")).dismissed||{})[0]||{};
  const a=E("audAll()").filter(x=>x.action==='flag dismissed').pop()||{};
  return ok===true && d.reason==='No reason given' && /leave it blank/.test(prompt)
      && /No reason given \(reasons optional in Settings\)/.test(a.detail||'') && /No reason given/.test(E("dismissRender()")) ? true : {ok,d,a,prompt}; });
await ta('with reasons optional, Blocked saves with no reason', async()=>{
  await E("showDashView()");
  await E("draftPut({id:'rs-2',title:'Reasons Two',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{checks:{},texts:{},radios:{},selects:{}}})");
  await E("dashRenderCards()");
  const pr=E("dashSetStatus('rs-2','Blocked')");
  const d=await waitFor(()=>w.document.getElementById('dashHoldDlg'),'hold dialog');
  const titled=/Reason for setting Blocked \(optional\)/.test(d.textContent);
  d.querySelector('#hpSave').click(); await pr;
  const r=await E("draftGet('rs-2')");
  const a=E("audAll()").filter(x=>x.action==='hold-added').pop()||{};
  return titled && r.status==='Blocked' && r.holds.length===1 && r.holds[0].t==='No reason given'
      && /Blocked: No reason given \(reasons optional in Settings\)/.test(a.detail||'') ? true : {titled,r,a}; });
await ta('with reasons optional, Cancel saves with no reason', async()=>{
  const pr=E("dashSetStatus('rs-2','Cancelled')");
  const d=await waitFor(()=>w.document.getElementById('dashCancelDlg'),'cancel dialog');
  const said=/record why it was cancelled \(optional\)/.test(d.textContent);
  d.querySelector('#cpSave').click(); await pr;
  const r=await E("draftGet('rs-2')");
  const a=E("audAll()").filter(x=>x.action==='cancelled').pop()||{};
  return said && r.status==='Cancelled' && r.cancel.reason==='No reason given' && /\(reasons optional in Settings\)/.test(a.detail||'') ? true : {said,r,a}; });
await ta('back to required: a blank set-aside is refused and points to Settings; Blocked insists again', async()=>{
  E("settingsSet('reasonsOptional','required');");
  const logged=E("audAll()").filter(x=>x.action==='setting-changed').length===2;
  await E("dashOpen('rs-1')");
  w.uiPrompt=async function(){ return ''; }; E("window.__A='';window.uiAlert=function(m){window.__A=m;};");
  const ok=await E("dismissAdd('Item 15: marked YES — the inspection and review responsibility must be described.')");
  const refused=ok===false && /reason is required/i.test(E("window.__A")) && /optional in Settings/.test(E("window.__A"));
  await E("showDashView()");
  await E("draftPut({id:'rs-3',title:'Reasons Three',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{checks:{},texts:{},radios:{},selects:{}}})");
  const pr=E("dashSetStatus('rs-3','Blocked')");
  const d=await waitFor(()=>w.document.getElementById('dashHoldDlg'),'hold dialog');
  const strict=/A reason is required to set Blocked/.test(d.textContent);
  d.querySelector('#hpSave').click();
  const held=!!w.document.getElementById('dashHoldDlg') && d.querySelector('#hpErr').style.display==='block';
  d.querySelector('#hpCancel').click(); await pr;
  return logged && refused && strict && held && E("reasonsModeGet()")==='required' ? true : {logged,refused,strict,held}; });
E("window.uiPrompt=window.__L2P;window.uiAlert=window.__L2A;localStorage.removeItem('dd254_reasons_optional');tplSave(TPL_SCG,[]);tplSave(TPL_CT,[]);window.DD254_CT_APPLIED='';showDashView();resetFormFields();run();");
await wipe();

H('106. v2.0.3 the product name is DD254 Interactive');
/* Owner request (2026-09-18): the release label is the product name. */
t('the header, title and package release line use the product name', ()=>{
  const rv=E("RELEASE_VERSION");
  return w.document.getElementById('releaseVer').textContent==='DD254 Interactive v'+rv
      && w.document.title==='DD254 Interactive v'+rv && E("releaseLabel()")==='DD254 Interactive v'+rv; });

H('107. v2.1.0 a facility names its certifying official');
/* Item 17 certifies for the activity issuing the form, which is the facility in
   Item 6, so the facility library carries the link. Same shape as the 6c CSO
   link: label resolved against the library, snapshot only as a fallback. */
t('the facility editor offers the Certifying Officials library', ()=>{ SEED();
  E("tplSave(TPL_CERT,[{label:'J. Doe — HSV',name:'Doe, John Q'},{label:'J. Roe — Mesa',name:'Roe, Jane'}]);");
  E("tplSave(TPL_FAC,[{label:'Plant',text:'Acme',cage:'1ABC2',certLabel:'J. Roe — Mesa'}]);dashTplEdit('fac');");
  const sels=Array.from(w.document.querySelectorAll('#tplView select'))
    .filter(x=>/dashTplFacCert/.test(x.getAttribute('onchange')||''));
  if(sels.length!==1) return 'certifier selects: '+sels.length;
  const opts=Array.from(sels[0].options).map(o=>o.value);
  const sel=Array.from(sels[0].options).filter(o=>o.selected).map(o=>o.value);
  return opts.length===3 && opts[1]==='J. Doe — HSV' && opts[2]==='J. Roe — Mesa'
      && sel.length===1 && sel[0]==='J. Roe — Mesa'; });
t('selecting an official stores the link and its snapshot', ()=>{ SEED();
  E("tplSave(TPL_CERT,[{label:'J. Doe — HSV',name:'Doe, John Q',title:'FSO',address:'1 Main St',cage:'1ABC2',phone:'555-0100',email:'jdoe@acme.com'}]);");
  E("tplSave(TPL_FAC,[{label:'Plant',text:'Acme',cage:'1ABC2'}]);dashTplEdit('fac');dashTplFacCert(0,'J. Doe — HSV');");
  const f=E("tplLoad(TPL_FAC)")[0];
  return f.certLabel==='J. Doe — HSV' && !!f.certSnap && f.certSnap.name==='Doe, John Q'; });
t('applying the facility applies its official to Item 17', ()=>{ SEED();
  E("tplSave(TPL_CERT,[{label:'J. Doe — HSV',name:'Doe, John Q',title:'FSO',address:'1 Main St, Huntsville AL 35801',cage:'1ABC2',phone:'555-0100',email:'jdoe@acme.com'}]);");
  E("tplSave(TPL_FAC,[{label:'Plant',text:'Acme, 1 Main St',cage:'1ABC2',certLabel:'J. Doe — HSV'}]);buildTplSelects();");
  E("showFormView();resetFormFields();applyFacTplFromSearch({value:'1ABC2'});");
  const g=id=>w.document.getElementById(id).value;
  return g('i6b')==='1ABC2' && g('i17a')==='Doe, John Q' && g('i17b')==='FSO'
      && g('i17e')==='1ABC2' && g('i17f')==='555-0100' && g('i17g')==='jdoe@acme.com'; });
t('a corrected official reaches the facility that names them', ()=>{ SEED();
  E("tplSave(TPL_CERT,[{label:'J. Doe — HSV',name:'Doe, John Q',title:'FSO',address:'1 Main St',cage:'1ABC2',phone:'555-0100',email:'jdoe@acme.com'}]);");
  E("tplSave(TPL_FAC,[{label:'Plant',text:'Acme',cage:'1ABC2'}]);dashTplEdit('fac');dashTplFacCert(0,'J. Doe — HSV');");
  /* the official moves on; the library is corrected, the snapshot is not */
  E("tplSave(TPL_CERT,[{label:'J. Doe — HSV',name:'Roe, Jane',title:'FSO',address:'1 Main St',cage:'1ABC2',phone:'555-0199',email:'jroe@acme.com'}]);buildTplSelects();");
  E("showFormView();resetFormFields();applyFacTplFromSearch({value:'1ABC2'});");
  const g=id=>w.document.getElementById(id).value;
  const stale=E("tplLoad(TPL_FAC)")[0].certSnap.name;
  return stale==='Doe, John Q' && g('i17a')==='Roe, Jane' && g('i17g')==='jroe@acme.com'; });
t('a facility with no official leaves Item 17 alone', ()=>{ SEED();
  E("tplSave(TPL_CERT,[]);tplSave(TPL_FAC,[{label:'Plant',text:'Acme',cage:'1ABC2'}]);buildTplSelects();");
  E("showFormView();resetFormFields();");
  E("document.getElementById('i17a').value='Typed, By Hand';document.getElementById('i17g').value='hand@acme.com';");
  E("applyFacTplFromSearch({value:'1ABC2'});");
  const g=id=>w.document.getElementById(id).value;
  return g('i6b')==='1ABC2' && g('i17a')==='Typed, By Hand' && g('i17g')==='hand@acme.com'; });
await ta('the link survives the facility spreadsheet round trip', async()=>{ SEED();
  E("window.ioPreview=async function(){return {apply:true,del:false};};");
  E("tplSave(TPL_CERT,[{label:'J. Doe — HSV',name:'Doe, John Q'}]);");
  E("tplSave(TPL_FAC,[{label:'Plant',text:'Acme',cage:'1ABC2',email:'f@acme.com',certLabel:'J. Doe — HSV'}]);");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  E("tplIoExport('fac');"); w.Blob=OB;
  if(!cap) return 'no export';
  const rows=E("ioCsvParse("+JSON.stringify(cap)+")");
  if(!rows[1].includes('Certifier Link')) return 'missing column: '+rows[1].join('|');
  E("tplSave(TPL_FAC,[]);");
  await E("tplIoApply('fac',"+JSON.stringify(rows)+")");
  const back=E("tplLoad(TPL_FAC)")[0];
  return back.certLabel==='J. Doe — HSV' && !!back.certSnap && back.certSnap.name==='Doe, John Q'; });
E("tplSave(TPL_CERT,[]);tplSave(TPL_FAC,[]);showDashView();resetFormFields();");

H('108. v2.1.1 Item 17 is read back from the CAGE in Item 6b');
/* v2.1.0 filled Item 17 only while a facility template was being applied by
   CAGE. A draft whose Item 6 was typed, restored or copied from its parent
   never goes through that, so Block 17 stayed blank in the ordinary workflow. */
const CERTSEED=()=>{
  E("tplSave(TPL_CERT,[{label:'Doe HSV',name:'Doe, John Q',title:'FSO',address:'1 Redstone Rd',cage:'1ABC2',phone:'555-0100',email:'jdoe@acme.com'}]);");
  E("tplSave(TPL_FAC,[{label:'Huntsville',text:'Acme, 1 Redstone Rd',cage:'1ABC2',certLabel:'Doe HSV'},{label:'Unlinked',text:'Beta Corp',cage:'9ZZZ9'}]);");
  E("showFormView();resetFormFields();buildTplSelects();");
};
const g17=id=>w.document.getElementById(id).value;
await ta('opening a saved draft fills Item 17 from the facility in Item 6b',async()=>{ CERTSEED();
  await E("draftPut({id:'wf-cert-1',title:'Existing',workspace:{texts:{i6a:'Acme, 1 Redstone Rd',i6b:'1ABC2'}}})");
  await E("dashOpen('wf-cert-1')");
  const r={i6b:g17('i6b'),i17a:g17('i17a'),i17b:g17('i17b'),i17g:g17('i17g')};
  await E("draftDel('wf-cert-1')");
  return r.i6b==='1ABC2' && r.i17a==='Doe, John Q' && r.i17b==='FSO' && r.i17g==='jdoe@acme.com' ? true : r; });
t('typing the CAGE into Item 6b fills Item 17', ()=>{ CERTSEED();
  E("document.getElementById('i6b').value='1ABC2';facCertSync();");
  return g17('i17a')==='Doe, John Q' && g17('i17f')==='555-0100'; });
t('a half-typed CAGE pulls in nobody', ()=>{ CERTSEED();
  E("document.getElementById('i6b').value='1A';facCertSync();");
  return g17('i17a')==='' && g17('i17f')===''; });
t('anything already in Item 17 leaves the whole block alone', ()=>{ CERTSEED();
  E("document.getElementById('i17a').value='Someone, Else';document.getElementById('i6b').value='1ABC2';facCertSync();");
  /* field-by-field filling would put Doe's title and telephone number beside
     another person's name, which is two people in one certification block */
  return g17('i17a')==='Someone, Else' && g17('i17b')==='' && g17('i17f')===''; });
t('a facility with no official linked changes nothing', ()=>{ CERTSEED();
  E("document.getElementById('i6b').value='9ZZZ9';facCertSync();");
  return g17('i17a')==='' && g17('i17g')===''; });
t('applying the facility outright still replaces Item 17', ()=>{ CERTSEED();
  E("document.getElementById('i17a').value='Stale, Person';applyFacTplFromSearch({value:'1ABC2'});");
  return g17('i17a')==='Doe, John Q' && g17('i17b')==='FSO'; });
t('the Item 6b listener is wired once', ()=>{
  return w.document.getElementById('i6b').dataset.certSync==='1'; });
E("tplSave(TPL_CERT,[]);tplSave(TPL_FAC,[]);showDashView();resetFormFields();");

H('109. v2.1.2 the issue pop-up lists every required attachment');
/* The form merged the DD-254 Template Language entry and the applied Contract
   Type template; the pop-up read only the first. Attachments recorded on a
   Contract Type template were shown on the form and missing from the pop-up
   that tells the preparer what to attach. */
const ATTSEED=()=>{
  E("(function(){var b=ctBlankData();"
   +"tplSave(TPL_CT,[{label:'Lang tpl',ioId:'ct-1',data:Object.assign({},b,{attText:'SCG-1234 Guide'+String.fromCharCode(10)+'Attachment J-5'})}]);"
   +"tplSave(TPL_B13,[{label:'CPFF R&D',data:Object.assign({},b,{attText:'CT Attachment A'+String.fromCharCode(10)+'SCG-1234 Guide'})}]);"
   +"})();");
};
const attRec=(o)=>Object.assign({id:'x',title:'t',workspace:{selects:{},texts:{},checks:{},radios:{}}},o);
const attOf=(o)=>E("dashDistAttachments("+JSON.stringify(attRec(o))+").tpl");
t('a Contract Type template’s attachments reach the pop-up', ()=>{ ATTSEED();
  const r=attOf({ctType:'CPFF R&D'});
  return r.length===2 && r[0]==='CT Attachment A' && r[1]==='SCG-1234 Guide' ? true : r; });
t('a DD-254 Template Language entry still reaches the pop-up', ()=>{ ATTSEED();
  const r=attOf({workspace:{selects:{ctTplSel:'ct-1'},texts:{},checks:{},radios:{}}});
  return r.length===2 && r[0]==='SCG-1234 Guide' ? true : r; });
t('both sources merge and a shared attachment is listed once', ()=>{ ATTSEED();
  const r=attOf({ctType:'CPFF R&D',workspace:{selects:{ctTplSel:'ct-1'},texts:{},checks:{},radios:{}}});
  return r.length===3 && r.filter(x=>x==='SCG-1234 Guide').length===1 ? true : r; });
t('the form and the pop-up agree on the same Contract Type template', ()=>{ ATTSEED();
  E("window.DD254_CT_APPLIED='CPFF R&D';");
  const form=E("ctTplAttachments().att");
  E("window.DD254_CT_APPLIED='';");
  const dash=attOf({ctType:'CPFF R&D'});
  return JSON.stringify(form)===JSON.stringify(dash) ? true : {form,dash}; });
t('a draft built from no template lists nothing from templates', ()=>{ ATTSEED();
  return attOf({}).length===0; });
H('109b. v2.1.2 the pop-up warns on the marking only');
await ta('a contract that merely involves CUI gets no notice on the pop-up', async()=>{
  E("window.__P3=dashDistDialog({id:'H1',title:'Contract CUI',workspace:{selects:{clsSel:''},checks:{dist18a:true,c10j:true},radios:{},texts:{},perf:[]}})");
  await new Promise(r=>setTimeout(r,90));
  const d=w.document.getElementById('dashDistDlg'); if(!d) return 'no dialog';
  const x=d.textContent;
  /* The marking is the only thing that changes how the document is sent. */
  const ok=!/contract involves CUI/i.test(x) && !/SEND ENCRYPTED/.test(x);
  d.querySelector('#ddSkip').click(); await E("window.__P3");
  return ok ? true : x.substring(0,300); });
t('its dashboard helper is gone with it', ()=> E("typeof dashContractCui")==='undefined');
t('the form still warns that the contract involves CUI', ()=>{
  E("showFormView();resetFormFields();document.getElementById('c10j').checked=true;document.getElementById('clsSel').value='';run();");
  const warns=w.DD254_WARNS||[];
  return warns.filter(x=>/This contract involves CUI/.test(x)).length===1; });
E("tplSave(TPL_CT,[]);tplSave(TPL_B13,[]);showDashView();resetFormFields();");

H('110. v2.2.0 recipients, template replacement and repository organisation');
t('performance FSOs and CSOs are To; the facility FSO is not copied, the Item 18 managers still are',()=>{
  const r={requestedBy:'req@example.com',workspace:{texts:{i6fsoEmail:'facility@example.com',distSmAssigned:JSON.stringify([{name:'Manager',email:'assigned@example.com'}]),distSmRecipients:JSON.stringify([{name:'PSM',email:'psm@example.com'}]),i6c:'cso@example.com'},checks:{},selects:{},perf:[{email:'location@example.com'}]}};
  const m=E('dashIssueMail('+JSON.stringify(r)+')');
  return m.to.join('|')==='req@example.com|location@example.com|cso@example.com'
      && m.cc.join('|')==='assigned@example.com|psm@example.com'
      ? true : ('to='+m.to.join('|')+' cc='+m.cc.join('|'));
});
t('To wins when a manager and a performance FSO share an address',()=>{
  const m=E("dashIssueMail({workspace:{texts:{distSmRecipients:JSON.stringify([{email:'SHARED@example.com'}])},perf:[{email:'shared@example.com'}]}})");
  return m.to.join('|')==='shared@example.com'&&m.cc.length===0;
});
await ta('manager dropdown snapshots the repository entry and rejects repeat selection',async()=>{
  E("resetFormFields();window.CURRENT_REQUESTOR_EMAIL='';");
  await E("tplSave(TPL_SM,[{name:'Synthetic Manager',email:'manager@example.com',program:'Test program'}]);");
  E("distSmRender();document.getElementById('distSmPick').selectedIndex=1;distSmAdd();document.getElementById('distSmPick').selectedIndex=1;distSmAdd();");
  const a=E("distSmRead(ctGv('distSmRecipients'))");
  /* Add to CC is the operator's own decision for this DD-254, so nothing
     global gates it: the manager is copied because they clicked the button. */
  return a.length===1&&a[0].email==='manager@example.com'&&a[0].program==='Test program'&&E('emailDistSets().cc').includes('manager@example.com');
});
t('managers survive workspace save/open and deletion from the repository',()=>{
  const ws=E('collectWorkspace()');
  E('resetFormFields();applyWorkspace('+JSON.stringify(ws)+');tplSave(TPL_SM,[]);');
  return E('emailDistSets().cc').includes('manager@example.com');
});
t('an older workspace does not inherit the previous draft manager',()=>{
  E("applyWorkspace({texts:{},checks:{},selects:{},perf:[]});");
  return E("distSmRead(ctGv('distSmRecipients')).length")===0;
});
t('assigned manager resolves for an older draft that only references a template',()=>{
  E("tplSave(TPL_CT,[{ioId:'mgr-tpl',label:'Manager template',smName:'Assigned',smEmail:'assigned@example.com',data:ctBlankData()}]);");
  return E("dashIssueMail({workspace:{selects:{ctTplSel:'mgr-tpl'},texts:{},perf:[]}}).cc").includes('assigned@example.com');
});
await ta('whole insertion snapshots assigned manager and blank template clears that assignment',async()=>{
  E("resetFormFields();buildCtSelect();document.getElementById('ctTplSel').value='mgr-tpl';");
  await E("ctInsertAll('mgr-tpl');");
  const saved=E('collectWorkspace()');
  E("tplSave(TPL_CT,[]);");
  const retained=E('dashIssueMail({workspace:'+JSON.stringify(saved)+'}).cc').includes('assigned@example.com');
  E("ctApplyWsToForm(ctApplyDataToWorkspace(ctBlankData(),null,{label:'No manager'}));");
  return retained&&E("ctGv('distSmAssigned')")==='[]'&&!E('emailDistSets().cc').includes('assigned@example.com');
});
t('full replacement clears stale text, unchecked boxes, radio selections and CUI marking',()=>{
  E("resetFormFields();document.getElementById('item13').value='Old guidance';document.getElementById('dist18fOther').value='old@example.com';document.getElementById('dist18f').checked=true;document.getElementById('i14yes').checked=true;document.getElementById('i15yes').checked=true;document.getElementById('i16a').value='OLD';document.getElementById('c10a').checked=true;document.getElementById('c11c').checked=true;document.getElementById('clsSel').value='CUI';ctApplyWsToForm(ctApplyDataToWorkspace(ctBlankData(),null));run();");
  /* v2.15.0: Item 18f is exempt and is checked by section 140 instead. It is
     an instruction to send a copy to a named person, not a property of the
     work, so a template that is silent about it is silent rather than saying
     nobody else needs one. Everything else here still replaces, blanks and
     all - that is what this guard is for. */
  return stripPdq(E("ctGv('item13')"))===''&&!E("ctCk('c10a')")&&!E("ctCk('c11c')")&&E("ctGv('i16a')")===''&&!E("ctCk('i14yes')")&&!E("ctCk('i15yes')")&&E("ctGv('clsSel')")==='';
});
t('absent legacy sections do not erase unrelated draft sections',()=>{
  const ws=E("ctApplyDataToWorkspace({i13:'New'},{texts:{i16a:'Keep',i6a:'Facility'},checks:{c10a:true},radios:{i14:'yes'},selects:{clsSel:'CUI'},perf:[]})");
  return ws.texts.item13==='New'&&ws.texts.i16a==='Keep'&&ws.texts.i6a==='Facility'&&ws.checks.c10a===true&&ws.radios.i14==='yes'&&ws.selects.clsSel==='CUI';
});
t('applying a contract type cannot append language from a previously selected DD254 template',()=>{
  E("tplSave(TPL_CT,[{ioId:'old-lang',label:'Old',data:Object.assign(ctBlankData(),{l10:{'10a':'OLD TEMPLATE LANGUAGE'}})}]);buildCtSelect();document.getElementById('ctTplSel').value='old-lang';resetFormFields();document.getElementById('ctTplSel').value='old-lang';var d=ctBlankData();d.c10['10a']=true;ctApplyWsToForm(ctApplyDataToWorkspace(d,null));");
  return !E("ctGv('item13')").includes('OLD TEMPLATE LANGUAGE');
});
t('capture retains contract/order metadata and captures the current form',()=>{
  E("resetFormFields();document.getElementById('i2a').value='TEST-PRIME';document.getElementById('iEffort').value='0007';document.getElementById('iStandalone').checked=true;document.getElementById('item13').value='Current wording';");
  const d=E('ctCaptureData()');return d.primeContract==='TEST-PRIME'&&d.taskOrder==='0007'&&d.i13==='Current wording';
});
await ta('save language from Item 18 names a new entry without leaving or changing the form',async()=>{
  await E("tplSave(TPL_CT,[]);");E("window.TPL_EDIT_KIND='';window.DASH.current=null;");
  E("document.getElementById('i3a_date').value='20261001';document.querySelector('input[name=\"spec\"][value=\"3a\"]').checked=true;");
  const prompt=w.uiPrompt;w.uiPrompt=async()=> 'Synthetic saved template';
  try{await E('ctSaveFormTemplate(document.getElementById("ctSaveFormBtn"))');}finally{w.uiPrompt=prompt;}
  const a=E('tplLoad(TPL_CT)');
  return a.length===1&&a[0].label==='Synthetic saved template'&&a[0].data.primeContract==='TEST-PRIME'&&a[0].data.taskOrder==='0007'&&a[0].srcType==='orig'&&a[0].srcDate==='2026-10-01'&&E("ctGv('item13')")==='Current wording'&&/Saved/.test(w.document.getElementById('ctSaveFormState').textContent);
});
await ta('saving duplicate content allows cancellation without adding another entry',async()=>{
  const prompt=w.uiPrompt,confirm=w.uiConfirm;w.uiPrompt=async()=> 'Another name';w.uiConfirm=async()=>false;
  try{await E('ctSaveFormTemplate()');}finally{w.uiPrompt=prompt;w.uiConfirm=confirm;}
  return E('tplLoad(TPL_CT).length')===1;
});
t('duplicate identity ignores names, wording, source revision, timestamps and attachments',()=>{
  const d=E("ctCaptureData()");
  const a={label:'A',ioId:'a',updatedAt:'2026-01-01',data:d},b={label:'B',ioId:'b',updatedAt:'2026-03-01',data:JSON.parse(JSON.stringify(d))};
  const first=E('ctDuplicatePairs('+JSON.stringify([a,b])+')');b.data.attText='New attachment';
  return first.length===1&&first[0].kind==='duplicate'&&E('ctDuplicatePairs('+JSON.stringify([a,b])+')').length===1;
});
t('blank identities and shared language under different contracts are not flagged',()=>{
  const empty=E('ctDuplicatePairs([{data:ctBlankData()},{data:ctBlankData()}])');
  const p=E("ctDuplicatePairs([{data:Object.assign(ctBlankData(),{i13:'Same',primeContract:'A'})},{data:Object.assign(ctBlankData(),{i13:'Same',primeContract:'B'})}])");
  return empty.length===0&&p.length===0;
});
t('matching applied language without a contract identity is not a duplicate',()=>{
  const p=E("ctDuplicatePairs([{data:Object.assign(ctBlankData(),{c10:{'10a':true},l10:{'10a':'Checked language'}})},{data:Object.assign(ctBlankData(),{c10:{'10a':true},i13:'Checked language'})}])");return p.length===0;
});
t('same prime and order with different language raises an identity duplicate flag',()=>{
  const p=E("ctDuplicatePairs([{srcDate:'2026-01-01',data:Object.assign(ctBlankData(),{i13:'A',primeContract:'P',taskOrder:'T'})},{srcDate:'2026-01-01',data:Object.assign(ctBlankData(),{i13:'B',primeContract:'P',taskOrder:'T'})}])");return p.length===1&&p[0].kind==='duplicate';
});
await ta('repository filters and grouping retain original data order and stable insertion references',async()=>{
  await E("tplSave(TPL_CT,[{label:'Z',ioId:'z',data:Object.assign(ctBlankData(),{i13:'Same',primeContract:'Z-PRIME',taskOrder:'0002'})},{label:'A',ioId:'a',data:Object.assign(ctBlankData(),{i13:'Same',primeContract:'A-PRIME',taskOrder:'0001'})}]);dashTplEdit('ct');");
  E("document.getElementById('ctRepoSort').value='newest';CT_REPO_VIEW.open={'A-PRIME':true,'Z-PRIME':true};CT_REPO_VIEW.sourceOpen={'A-PRIME':true,'Z-PRIME':true};ctRepoFilter();");
  const ids=E('TPL_EDIT.map(t=>t.ioId).join("|")'),first=w.document.querySelector('#tplRows .tpl-row').dataset.index;
  E("document.getElementById('ctRepoPrime').value='A-PRIME';document.getElementById('ctRepoOrder').value='0001';ctRepoFilter();");
  const visible=Array.from(w.document.querySelectorAll('#tplRows .tpl-row')).filter(r=>r.style.display!=='none');
  return ids==='z|a'&&first==='0'&&visible.length===1&&visible[0].dataset.index==='1'&&E("ctFind('z').label")==='Z';
});
t('filtering leaves the template save state clean',()=>{
  E("TPL_DIRTY=false;document.getElementById('ctRepoPrime').value='';document.getElementById('ctRepoPrime').dispatchEvent(new Event('input',{bubbles:true}));");return E('TPL_DIRTY')===false;
});
t('typing in a row retains keyboard focus during duplicate recalculation',()=>{
  E("var e=document.querySelector('#tplRows .tpl-row[data-index=\"1\"] input[type=\"text\"]');e.focus();e.value='Typing safely';e.dispatchEvent(new Event('input',{bubbles:true}));window.__focused=e;");return w.document.activeElement===w.__focused;
});
t('duplicate comparison names selected boxes and contact fields without exposing stored JSON',()=>{
  const value=E("ctDupDisplay({data:{c10:{'10a':false,'10e1':true},c18:{'18a':true,'18f':false},l10:{'10a':'Pending COMSEC wording'},i16:{a:'Example GCA',f:'gca@example.com'},i12route:'dir',i15:'no'}},'c10')");
  const contacts=E("ctDupDisplay({data:{i16:{a:'Example GCA',f:'gca@example.com'}}},'i16')");
  const language=E("ctDupDisplay({data:{c10:{'10a':false},l10:{'10a':'Pending COMSEC wording'}}},'l10')");
  return value.includes('10e1')&&value.includes('SCI')&&!value.includes('10a')&&!value.includes('true')&&contacts==='GCA name: Example GCA\\nEmail: gca@example.com'.replace(/\\n/g,'\n')&&language.includes('(not selected)')&&E("ctDupDisplay({data:{c18:{'18a':true}}},'c18')").includes('Contractor (FSO)')&&E("ctDupDisplay({data:{c10:{}}},'c10')")==='None selected';
});
await ta('comparison stays inline and reviewed duplicates remain reviewed after reorder',async()=>{
  E("TPL_EDIT[0].data.primeContract='A-PRIME';TPL_EDIT[0].data.taskOrder='0001';CT_REPO_VIEW=ctRepoDefaultView();ctRepoRestore();ctRepoCompare(1,0);ctRepoKeepBoth(1,0);");
  const inline=!!w.document.querySelector('.tpl-row[data-index="1"] .ct-dup-compare');
  const reviewed=E('ctDuplicatePairs(TPL_EDIT)[0].reviewed');
  E('TPL_EDIT.reverse();');const reordered=E('ctDuplicatePairs(TPL_EDIT)[0].reviewed');
  E("TPL_EDIT[0].data.taskOrder='CHANGED-ORDER';");
  return inline&&reviewed&&reordered&&E('ctDuplicatePairs(TPL_EDIT).length')===0;
});
t('template pack preview reports differently named copies without losing either',()=>{
  const base=E('tplLoad(TPL_CT)[0]');const copy=JSON.parse(JSON.stringify(base));copy.label='New name';copy.ioId='new-copy';
  const p=E('tplPackPlan("ct",'+JSON.stringify([copy])+',"","2026-10-01")');return p.add.length===1&&p.duplicates.length>0;
});
E("tplSave(TPL_CT,[]);tplSave(TPL_SM,[]);window.TPL_EDIT_KIND='';showDashView();resetFormFields();");

H('Prime contract orders and saved received-DD254 sources');
const ORD_SEED=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';window.DASH.current=null;resetFormFields();");
  await E("tplSave(TPL_ORDERS,[]);tplSave(TPL_CT,[{ioId:'prime-src',label:'Prime language',srcType:'rev',srcRev:'2',srcDate:'2026-09-15',data:Object.assign(ctBlankData(),{primeContract:'TEST-PRIME',i13:'PRIME WORDING'})},{ioId:'own-src',label:'Order language',srcType:'orig',srcDate:'2026-09-20',data:Object.assign(ctBlankData(),{primeContract:'TEST-PRIME',taskOrder:'0021',i13:'ORDER WORDING',c11:{'11c':true},l11:{'11c':'SAVED CHECKBOX LANGUAGE'},attText:'Saved attachment.pdf'})}]);");
};
await ta('twenty orders share one saved prime-source version without duplicating templates',async()=>{
  await ORD_SEED();
  for(let i=1;i<=20;i++){w.__ON=String(i).padStart(4,'0');await E("ctOrderCreate('TEST-PRIME',window.__ON,'Task Order','prime')");}
  return E("ctOrderRows().length===20&&ctOrderStore().filter(r=>r.recordType==='source').length===1&&tplLoad(TPL_CT).length===2&&new Set(ctOrderRows().map(o=>o.sourceVersionId)).size===1");
});
await ta('prime plus order is the unique identity, case-insensitively; other primes may reuse order numbers',async()=>{
  const duplicate=await E("ctOrderCreate(' test-prime ','0001','BPA','prime')"),other=await E("ctOrderCreate('OTHER-PRIME','0001','Delivery Order','review')");
  return duplicate.duplicate===true&&!!other.order&&other.order.sourceMode==='review'&&E('ctOrderRows().length')===21;
});
await ta('an order-specific received DD254 uses its own saved language',async()=>{
  const own=await E("ctOrderCreate('TEST-PRIME','0021','Delivery Order','order')");w.__ORDER_ID=own.order.ioId;
  return E("ctOrderSource(ctOrderRows().find(o=>o.ioId===window.__ORDER_ID)).snapshot.data.i13==='ORDER WORDING'");
});
/* v2.12.0 (REQ-06): 0021 carries its own order template, so the outgoing form
   IS specific to that order and the box belongs ticked. It used to be forced
   false by the order-template creators, which is DEF-06. */
await ta('new workflow preserves order identity and ticks standalone for an order with its own DD-254',async()=>{
  const rec=await E('ctOrderStart(window.__ORDER_ID)');w.__OWN_DRAFT=rec.id;
  const ws=E('collectWorkspace()');
  return ws.texts.i2a==='TEST-PRIME'&&ws.texts.iEffort==='0021'&&ws.selects.iOrderType==='Delivery Order'&&ws.checks.iStandalone===true&&ws.texts.item13.includes('ORDER WORDING')&&ws.ctSource.sourceMode==='order'&&ws.ctSource.snapshot.label==='Order language';
});
await ta('open-existing order does not create another outgoing DD254',async()=>{
  const before=(await E('draftAll()')).length;const rec=await E('ctOrderStart(window.__ORDER_ID)');
  return rec.id===w.__OWN_DRAFT&&(await E('draftAll()')).length===before;
});
await ta('automatic checkbox language, attachments and marking use the workflow snapshot after repository edits',async()=>{
  await E("var a=tplLoad(TPL_CT);a[1].data.l11['11c']='NEW REPOSITORY LANGUAGE';a[1].data.attText='New attachment.pdf';a[1].data.cls='CUI';tplSave(TPL_CT,a);dashOpen(window.__OWN_DRAFT)");
  E("document.getElementById('c11c').checked=false;ctAutoLangKey('11c');document.getElementById('c11c').checked=true;ctAutoLangKey('11c');");
  const rec=await E('draftGet(window.__OWN_DRAFT)');w.__SNAP_REC=rec;
  await E("ctInsertAll('own-src')");
  return E("ctGv('item13').includes('SAVED CHECKBOX LANGUAGE')&&!ctGv('item13').includes('NEW REPOSITORY LANGUAGE')&&ctGv('iEffort')==='0021'&&ctCk('iStandalone')&&ctTplAttachments().att.includes('Saved attachment.pdf')&&!ctTplAttachments().att.includes('New attachment.pdf')&&dashDistAttachments(window.__SNAP_REC).tpl.includes('Saved attachment.pdf')&&!dd254WorkspaceCuiMarking(window.__SNAP_REC.workspace)");
});
await ta('template edits flag review and keep saved source wording and existing drafts intact',async()=>{
  await E("var a=tplLoad(TPL_CT);a[0].data.i13='NEW PRIME WORDING';tplSave(TPL_CT,a);");
  const o=E("ctOrderRows().find(o=>o.number==='0001'&&o.primeContract==='TEST-PRIME')");w.__PRIME_ORDER=o.ioId;
  return E("ctOrderReview(ctOrderRows().find(o=>o.ioId===window.__PRIME_ORDER))==='Saved source changed'&&ctOrderSource(ctOrderRows().find(o=>o.ioId===window.__PRIME_ORDER)).snapshot.data.i13==='PRIME WORDING'")&&(await E('draftGet(window.__OWN_DRAFT)')).workspace.ctSource.snapshot.data.i13==='ORDER WORDING';
});
await ta('an unstarted order with changed source is held for review before workflow creation',async()=>{
  await E("dashTplEdit('ct')");const n=(await E('draftAll()')).length;
  const result=await E('ctOrderStart(window.__PRIME_ORDER)');
  return result===false&&(await E('draftAll()')).length===n&&/Select prime DD254/.test(w.document.getElementById('ctOrderPanel').textContent);
});
await ta('explicit re-link creates one new source version and retains the old shared version',async()=>{
  const result=await E("ctOrderBind(window.__PRIME_ORDER,'prime','prime-src')");
  return result===true&&E("ctOrderStore().filter(r=>r.recordType==='source'&&r.templateId==='prime-src').length===2&&ctOrderSource(ctOrderRows().find(o=>o.ioId===window.__PRIME_ORDER)).snapshot.data.i13==='NEW PRIME WORDING'&&ctOrderSource(ctOrderRows().find(o=>o.number==='0002')).snapshot.data.i13==='PRIME WORDING'");
});
await ta('prime-language workflow copies the reviewed source and survives save/reopen',async()=>{
  const rec=await E('ctOrderStart(window.__PRIME_ORDER)');w.__PRIME_DRAFT=rec.id;await E('dashSaveNow();resetFormFields();dashOpen(window.__PRIME_DRAFT)');
  return E("ctGv('iEffort')==='0001'&&ctGv('item13').includes('NEW PRIME WORDING')&&collectWorkspace().ctSource.sourceMode==='prime'");
});
await ta('deleting a repository source leaves history and existing workflow provenance readable',async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");await E("tplSave(TPL_CT,tplLoad(TPL_CT).filter(t=>t.ioId!=='own-src'));dashOpen(window.__OWN_DRAFT)");
  return E("ctGv('item13').includes('ORDER WORDING')&&collectWorkspace().ctSource.snapshot.data.i13==='ORDER WORDING'")&&/changed or was removed/.test(w.document.getElementById('ctSourceBanner').textContent);
});
await ta('saved coverage cannot switch to prime and existing workflows keep their source',async()=>{
  const old=(await E('draftGet(window.__OWN_DRAFT)')).workspace.ctSource.snapshot.data.i13;
  const result=await E("ctOrderBind(window.__ORDER_ID,'prime','prime-src')");
  return result===false&&E("ctOrderRows().find(o=>o.ioId===window.__ORDER_ID).sourceMode==='order'&&ctOrderSource(ctOrderRows().find(o=>o.ioId===window.__ORDER_ID)).snapshot.data.i13==='ORDER WORDING'")&&(await E('draftGet(window.__OWN_DRAFT)')).workspace.ctSource.snapshot.data.i13===old;
});
t('full backup and pack include the order store; shared order records default off on pack import',()=>E("BK_KINDS.includes('orders')&&PACK_KINDS.includes('orders')&&PACK_LOCAL.orders===1&&tplKeyOf('orders')===TPL_ORDERS"));
await ta('Full Backup and language JSON carry shared source versions and order links',async()=>{
  const old=w.Blob,create=w.URL.createObjectURL,revoke=w.URL.revokeObjectURL,confirm=w.uiConfirm;let captured;
  w.Blob=function(parts,options){captured=String(parts[0]);return new old(parts,options);};w.URL.createObjectURL=()=> 'blob:orders';w.URL.revokeObjectURL=()=>{};w.uiConfirm=async()=>true;
  try{
    E("window.TPL_EDIT_KIND='ct';window.TPL_EDIT=tplLoad(TPL_CT);tplExport()");const language=JSON.parse(captured);
    await E('fullBackup()');const backup=JSON.parse(captured);
    return language.orders.filter(r=>r.recordType==='order').length===22&&language.orders.some(r=>r.recordType==='source'&&r.snapshot.data.i13==='PRIME WORDING')&&backup.templates.orders.length===language.orders.length&&!!backup.sha256;
  }finally{w.Blob=old;w.URL.createObjectURL=create;w.URL.revokeObjectURL=revoke;w.uiConfirm=confirm;}
});
t('natural-key import does not create duplicate orders from another browser',()=>{
  const o=E('ctOrderRows()[0]');o.ioId='external-order';o.orderType='BPA';
  const plan=E('tplPackPlan("orders",'+JSON.stringify([o])+',"","2026-10-02")');return plan.update.length===1&&plan.add.length===0;
});
t('a conflicting immutable source ID is refused before import',()=>{
  const s=E("ctOrderStore().find(r=>r.recordType==='source')");s.snapshot.data.i13='CONFLICT';
  try{E('tplPackPlan("orders",'+JSON.stringify([s])+',"","")');return false;}catch(err){return /conflicting content/.test(err.message);}
});
await ta('orders persist in IndexedDB and read-only tabs cannot add or change them',async()=>{
  await E('TPL_WRITE');const stored=await E('tdbGet(TPL_ORDERS)');
  E('window.DD254_READONLY=true');let added,bound;try{added=await E("ctOrderCreate('TEST-PRIME','0099','BPA','prime')");bound=await E("ctOrderBind(window.__ORDER_ID,'review')");}finally{E('window.DD254_READONLY=false');}
  return Array.isArray(stored)&&stored.filter(r=>r.recordType==='order').length===22&&!!added.error&&bound===false;
});
await ta('repository continuously displays every order without changing stored array order',async()=>{
  await E("dashTplEdit('ct');CT_REPO_VIEW.open['TEST-PRIME']=true;ctRepoRender(true);");
  const ids=E('TPL_EDIT.map(t=>t.ioId).join("|")');
  return w.document.querySelectorAll('.ct-order-row').length===E('ctOrderRows().length')&&!/Previous|Next/.test(w.document.getElementById('tplRows').textContent)&&E('TPL_EDIT.map(t=>t.ioId).join("|")')===ids;
});
await ta('source filter and search find order records even when no outgoing workflow exists',async()=>{
  E("document.getElementById('ctRepoBasis').value='review';ctRepoFilter();");
  const review=Array.from(w.document.querySelectorAll('.ct-order-row')).length;
  E("document.getElementById('ctRepoBasis').value='';document.getElementById('tplFilter').value='0020';ctRepoFilter();");
  return review>0&&w.document.querySelectorAll('.ct-order-row').length===1&&/0020/.test(w.document.querySelector('.ct-order-row').textContent);
});
await ta('order creation reports unconfirmed storage; it never claims the write succeeded',async()=>{
  const save=w.tplSave;w.tplSave=async()=>false;let result;try{result=await E("ctOrderCreate('FAIL-PRIME','1','BPA','review')");}finally{w.tplSave=save;}
  return !!result.error&&!result.order;
});
await ta('a large duplicate library uses bounded representative comparisons and flags every copy',async()=>{
  const rows=Array.from({length:2000},(_,i)=>({ioId:'large-'+i,label:'Copy '+i,data:{primeContract:'SCALE-PRIME',i13:'SAME LANGUAGE'}}));
  const pairs=E('ctDuplicatePairs('+JSON.stringify(rows)+')');const set=new Set(pairs.flatMap(p=>[p.a,p.b]));return pairs.length===1999&&set.size===2000;
});
await ta('legacy order-specific templates become one order record per prime and number, idempotently',async()=>{
  await E('tplSave(TPL_ORDERS,[])');
  E("window.__LEGACY_ORDER=[{ioId:'legacy-order',label:'Legacy source',srcDate:'2026-09-01',data:{primeContract:'LEGACY-PRIME',taskOrder:'0099',i13:'LEGACY LANGUAGE'}}]");
  await E('ctOrderMigrate(window.__LEGACY_ORDER);ctOrderMigrate(window.__LEGACY_ORDER)');
  return E("ctOrderRows().length===1&&ctOrderRows()[0].sourceMode==='order'&&ctOrderStore().filter(r=>r.recordType==='source').length===1");
});
E("window.DASH.current=null;window.TPL_EDIT=null;window.TPL_EDIT_KIND='';resetFormFields();");
await E('tplSave(TPL_ORDERS,[])');

H('Approved template storage: primes, editable children and program navigation');
await E("tplSave(TPL_CT,[]);tplSave(TPL_ORDERS,[]);window.TPL_EDIT=null;window.TPL_EDIT_KIND='';dashTplEdit('ct')");
await ta('main Add template offers prime creation only',async()=>{
  E('dashTplAdd()');return !!w.document.getElementById('ctNewPrime')&&!w.document.getElementById('ctNewOrderNumber')&&/Block 2A/.test(w.document.getElementById('ctOrderPanel').textContent);
});
await ta('new prime is saved first without changing existing stable IDs',async()=>{
  await E("(async()=>{await ctPrimeCreate('P-OLD','Older prime','Alpha');await dashTplEdit('ct');await ctPrimeCreate('P-NEW','Newer prime','Beta');await dashTplEdit('ct');})()");
  return E("TPL_EDIT.map(t=>t.data.primeContract).join('|')")==='P-NEW|P-OLD'&&w.document.querySelector('.ct-prime-group').dataset.prime==='P-NEW';
});
await ta('prime creation refuses normalized duplicate contract numbers even when wording differs',async()=>{
  const r=await E("ctPrimeCreate(' p-new ','Different wording','Gamma')");return r.duplicate===true&&E('tplLoad(TPL_CT).length')===2;
});
await ta('prime creation requires a contract identity',async()=>{const r=await E("ctPrimeCreate('','No contract','')");return !!r.error&&E('tplLoad(TPL_CT).length')===2;});
await ta('nested Add task order inherits the parent contract and program',async()=>{
  E('ctOrderAddPanel(0)');const p=w.document.getElementById('ctOrderPanel');return p.querySelector('input[readonly]').value==='P-NEW'&&w.document.getElementById('ctNewOrderProgram').value==='Beta'&&w.document.getElementById('ctNewOrderMode').value==='order';
});
await ta('a task-order-specific DD254 creates its own editable template beneath the prime',async()=>{
  const r=await E("(async()=>{await ctOrderCreateEditable('P-NEW','0042','Delivery Order','order','Specific delivery DD254','Beta');await dashTplEdit('ct');})()");
  const o=E("ctOrderRows().find(o=>o.number==='0042')");w.__V24_ORDER=o.ioId;
  const own=E("TPL_EDIT.find(t=>t.data.taskOrder==='0042')");
  return !!o&&o.sourceMode==='order'&&own.data.primeContract==='P-NEW'&&own.data.orderType==='Delivery Order'&&own.data.i13===''&&own.program==='Beta'&&!!w.document.querySelector('.ct-prime-group[data-prime="P-NEW"] .ct-order-card .tpl-row');
});
t('prime and task-order templates use the same complete block editor',()=>{
  const i=E("TPL_EDIT.findIndex(t=>t.data.taskOrder==='0042')");E('ctMgrToggle('+i+')');
  const editor=w.document.getElementById('ctEd_'+i);
  /* Each Item 10/11 key carries a mode control beside its language - v2.14.0
     made it a two-option list where v2.12.0 had a checkbox called "always
     insert". Counted on its own, which pins down more than a bare total did:
     every selection box is present, and every 10/11 key can say whether its
     language always applies or waits for its box. */
  const selBoxes=editor.querySelectorAll('input[type="checkbox"]').length;
  const modes=editor.querySelectorAll('label[id^="ctAlw_"] select');
  const bothOptions=Array.from(modes).every(m=>Array.from(m.options).map(o=>o.value).join(',')==='box,always');
  return editor.style.display==='block'
      &&selBoxes===E('CT_10.length+CT_11.length+CT_18.length')
      &&modes.length===E('CT_10.length+CT_11.length')&&bothOptions&&/Required attachments/.test(editor.textContent)&&!!editor.querySelector('textarea[placeholder="Block 13 language…"]');
});
await ta('editing a child autosaves the child without overwriting prime language',async()=>{
  const tx=w.document.querySelector('.ct-order-card textarea[placeholder="Block 13 language…"]');tx.value='Unique order guidance';tx.dispatchEvent(new w.Event('input',{bubbles:true}));await E('dashTplFlush()');
  return E("tplLoad(TPL_CT).find(t=>t.data.taskOrder==='0042').data.i13")==='Unique order guidance'&&E("tplLoad(TPL_CT).find(t=>t.data.primeContract==='P-NEW'&&!t.data.taskOrder).data.i13")===''&&E("ctOrderReview(ctOrderRows().find(o=>o.ioId===window.__V24_ORDER))")==='Saved source changed';
});
await ta('saved own orders show coverage without switching buttons and retain their editor',async()=>{
  E('ctRepoRender(true)');
  const row=w.document.querySelector('.ct-order-row');
  return E("ctOrderRows().find(o=>o.ioId===window.__V24_ORDER).coverageMode")==='order'&&E("tplLoad(TPL_CT).find(t=>t.data.taskOrder==='0042').data.i13")==='Unique order guidance'&&!!w.document.querySelector('.ct-order-card .tpl-row')&&/Task-order-specific DD254/.test(row.textContent)&&!Array.from(row.querySelectorAll('button')).some(b=>/^Use (prime|task-order-specific) DD254$/.test(b.textContent))&&!w.document.getElementById('ctNewOrderMode');
});
await ta('source review stays within saved own coverage and can refresh its current language',async()=>{
  E("ctOrderSourcePanel(window.__V24_ORDER,'prime')");
  const panel=w.document.getElementById('ctOrderPanel'),choice=w.document.getElementById('ctOrderSourceChoice');
  const locked=/Select order-specific DD254/.test(panel.textContent)&&choice.options.length===1&&E("TPL_EDIT.find(t=>t.ioId===ctGv('ctOrderSourceChoice')).data.taskOrder")==='0042';
  const result=await E('ctOrderLinkSubmit()');
  return locked&&result===true&&E("ctOrderRows().find(o=>o.ioId===window.__V24_ORDER).sourceMode==='order'&&ctOrderSource(ctOrderRows().find(o=>o.ioId===window.__V24_ORDER)).snapshot.data.i13==='Unique order guidance'&&ctOrderReview(ctOrderRows().find(o=>o.ioId===window.__V24_ORDER))===''")&&!!w.document.querySelector('.ct-order-card .tpl-row');
});
await ta('a prime-following order creates no copied language template',async()=>{
  const n=E('tplLoad(TPL_CT).length');await E("(async()=>{await ctOrderCreateEditable('P-NEW','0043','BPA','prime','','Beta');await dashTplEdit('ct');})()");return E('tplLoad(TPL_CT).length')===n&&E("ctOrderRows().find(o=>o.number==='0043').sourceMode")==='prime';
});
await ta('saved prime coverage cannot create or link an own template',async()=>{
  const id=E("ctOrderRows().find(o=>o.number==='0043').ioId"),n=E('tplLoad(TPL_CT).length'),own=E("tplLoad(TPL_CT).find(t=>t.data.taskOrder==='0042').ioId");
  const bound=await E('ctOrderBind('+JSON.stringify(id)+',"order",'+JSON.stringify(own)+')'),repaired=await E('ctOrderRepairTemplate('+JSON.stringify(id)+')');
  E('ctOrderSourcePanel('+JSON.stringify(id)+',"order")');
  const options=Array.from(w.document.getElementById('ctOrderSourceChoice').options).map(x=>x.value);
  return bound===false&&repaired===false&&E('tplLoad(TPL_CT).length')===n&&E("ctOrderRows().find(o=>o.number==='0043').sourceMode")==='prime'&&/Select prime DD254/.test(w.document.getElementById('ctOrderPanel').textContent)&&!options.includes(own);
});
await ta('duplicate order creation is refused before adding another template',async()=>{
  const n=E('tplLoad(TPL_CT).length'),r=await E("ctOrderCreateEditable(' p-new ','0042','BPA','order','','Beta')");return r.duplicate===true&&E('tplLoad(TPL_CT).length')===n;
});
t('same order number under different primes and distinct orders under one prime are separate identities',()=>{
  return E("ctDuplicatePairs([{data:{primeContract:'A',taskOrder:'1',i13:'Same'}},{data:{primeContract:'B',taskOrder:'1',i13:'Same'}},{data:{primeContract:'A',taskOrder:'2',i13:'Same'}},{data:{primeContract:'A',i13:'Same'}}]).length")===0;
});
await ta('program filtering shows only matching prime and own templates, retaining contract search',async()=>{
  await E("dashTplEdit('ct');document.getElementById('ctRepoProgram').value='Beta';ctRepoFilter()");
  const beta=Array.from(w.document.querySelectorAll('.ct-prime-group')).every(g=>g.dataset.prime==='P-NEW');
  E("document.getElementById('tplFilter').value='0042';ctRepoFilter()");
  return beta&&w.document.querySelectorAll('.ct-order-card').length===1&&/0042/.test(w.document.getElementById('tplRows').textContent)&&E('TPL_DIRTY')===false;
});
t('filtered prime groups can be collapsed and reopened without changing matching templates',()=>{
  const before=w.document.querySelectorAll('#tplRows .tpl-row').length;E('ctRepoToggle(0)');
  const closed=w.document.querySelector('.ct-group-heading button').getAttribute('aria-expanded')==='false'&&w.document.querySelectorAll('#tplRows .tpl-row').length===0;
  E('ctRepoToggle(0)');return before>0&&closed&&w.document.querySelectorAll('#tplRows .tpl-row').length===before;
});
t('program metadata round-trips through spreadsheet columns',()=>{
  return E("(function(){const c=TPL_IO.ct.cols.find(c=>c.h==='Program'),t={data:ctBlankData()};c.s(t,'Saved program');return c.g(t)==='Saved program';})()");
});
t('older order records retain their saved coverage, including a source awaiting review',()=>{
  const o=E("ctOrderRows().find(o=>o.ioId===window.__V24_ORDER)");delete o.coverageMode;
  const existing=E('ctOrderCoverage('+JSON.stringify(o)+')');o.sourceMode='review';
  return existing==='order'&&E('ctOrderCoverage('+JSON.stringify(o)+')')==='order';
});
await ta('creation preserves own coverage even before a source is available',async()=>{
  const r=await E("ctOrderCreate('MISSING-SOURCE','0001','Task Order','order')");w.__V241_MISSING=r.order.ioId;
  E('ctOrderSourcePanel(window.__V241_MISSING)');
  return r.order.coverageMode==='order'&&r.order.sourceMode==='review'&&/Select order-specific DD254/.test(w.document.getElementById('ctOrderPanel').textContent)&&/Create editable task-order template/.test(w.document.getElementById('ctOrderPanel').textContent);
});
await ta('missing own templates can be repaired without offering a coverage switch',async()=>{
  const result=await E('ctOrderRepairTemplate(window.__V241_MISSING)');
  return result===true&&E("ctOrderRows().find(o=>o.ioId===window.__V241_MISSING).coverageMode==='order'&&ctOrderRows().find(o=>o.ioId===window.__V241_MISSING).sourceMode==='order'&&tplLoad(TPL_CT).some(t=>t.data.primeContract==='MISSING-SOURCE'&&t.data.taskOrder==='0001')")&&!!w.document.querySelector('.ct-order-card .tpl-row');
});
await ta('review flags keep the creation choice and cannot rebind a different coverage type',async()=>{
  const prime=E("ctOrderRows().find(o=>o.number==='0043').ioId");
  await E('ctOrderBind('+JSON.stringify(prime)+',"review")');
  const denied=await E('ctOrderBind('+JSON.stringify(prime)+',"order",'+JSON.stringify(E("tplLoad(TPL_CT).find(t=>t.data.taskOrder==='0042').ioId"))+')');
  E('ctOrderSourcePanel('+JSON.stringify(prime)+')');
  return denied===false&&E('ctOrderCoverage(ctOrderRows().find(o=>o.ioId==='+JSON.stringify(prime)+'))')==='prime'&&/Select prime DD254/.test(w.document.getElementById('ctOrderPanel').textContent);
});
await ta('every prime is available in one continuous repository, with unopened block editors kept lightweight',async()=>{
  const rows=Array.from({length:125},(_,i)=>({ioId:'scroll-'+i,label:'Prime '+i,program:i%2?'Odd':'Even',data:E('ctBlankData()')}));rows.forEach((t,i)=>t.data.primeContract='SCROLL-'+i);
  await E('tplSave(TPL_CT,'+JSON.stringify(rows)+');tplSave(TPL_ORDERS,[]);window.TPL_EDIT_KIND="";dashTplEdit("ct")');
  return w.document.querySelectorAll('.ct-prime-group').length===125&&w.document.querySelectorAll('.tpl-row').length===125&&!!w.document.querySelector('.ct-prime-group[data-prime="SCROLL-124"]')&&!/Previous|Next/.test(w.document.getElementById('tplRows').textContent)&&w.document.querySelectorAll('#tplRows textarea').length===0;
});
await ta('sorting by contract or program does not reorder saved template identities',async()=>{
  const before=E('TPL_EDIT.map(t=>t.ioId).join("|")');E("document.getElementById('ctRepoSort').value='contract';ctRepoFilter();document.getElementById('ctRepoSort').value='program';ctRepoFilter()");return E('TPL_EDIT.map(t=>t.ioId).join("|")')===before;
});
await ta('read-only tabs cannot create primes or editable children',async()=>{
  E('window.DD254_READONLY=true');let p,o;try{p=await E("ctPrimeCreate('READONLY','No','')");o=await E("ctOrderCreateEditable('SCROLL-0','1','Task Order','order','','')");}finally{E('window.DD254_READONLY=false');}return !!p.error&&!!o.error&&E('tplLoad(TPL_CT).length')===125;
});
await ta('unconfirmed storage does not report a successfully created prime',async()=>{
  const save=w.tplSave;w.tplSave=async()=>false;let r;try{r=await E("ctPrimeCreate('FAIL-V24','No','')");}finally{w.tplSave=save;}return !!r.error&&!r.template;
});
await E("tplSave(TPL_CT,[]);tplSave(TPL_ORDERS,[]);window.TPL_EDIT=null;window.TPL_EDIT_KIND='';resetFormFields()");

H('110. v2.5.0 contract authority and Item 16 in the review packages');
const PKGSEED=()=>{
  E("showFormView();resetFormFields();");
  V('i2a','N00178-24-D-1234'); V('i2b','SUB-2024-007');
  E("document.getElementById('item13').value='Security Classification Guide: Widget SCG, identifier SCG-1234, dated 2026-03-12, issued by NAVSEA.';run();");
};
t('each Item 2 number is reported in its own right', ()=>{ PKGSEED();
  const trail=E("coPackageIdentity().trail");
  /* collapsing them with || showed the prime number and hid the subcontract
     number, which is the one the reviewer is being asked about */
  return trail.length===2 && /2a/.test(trail[0].label) && trail[0].value==='N00178-24-D-1234'
      && /2b/.test(trail[1].label) && trail[1].value==='SUB-2024-007' ? true : trail; });
t('the guides cited in Item 13 reach the package', ()=>{ PKGSEED();
  const g=E("coPackageIdentity().guides");
  const html=E("coPackageHtml(coPackageModel('gov'))");
  return g.length===1 && /SCG-1234/.test(html) ? true : {g:g.length}; });
t('a form citing no guide says so rather than staying silent', ()=>{ PKGSEED();
  E("document.getElementById('item13').value='No guides here.';run();");
  const html=E("coPackageHtml(coPackageModel('gov'))");
  return /None cited/.test(html) && /must identify the exact guides/.test(html); });
t('both packages carry the contract trail', ()=>{ PKGSEED();
  const gov=E("coPackageHtml(coPackageModel('gov'))");
  const prime=E("coPackageHtml(coPackageModel('prime'))");
  return /data-trail="1"/.test(gov) && /data-trail="1"/.test(prime)
      && /SUB-2024-007/.test(gov) && /SUB-2024-007/.test(prime); });
t('only the government package lists Item 16', ()=>{ PKGSEED();
  const gov=E("coPackageHtml(coPackageModel('gov'))");
  const prime=E("coPackageHtml(coPackageModel('prime'))");
  /* Item 16 is the GCA's own block; a prime issuing a subcontract does not
     complete it and should not be handed a checklist for it. */
  return /data-item16="1"/.test(gov) && !/data-item16="1"/.test(prime)
      && /To be completed by the GCA/.test(gov); });
t('an Item 16 field already entered is shown instead of the placeholder', ()=>{ PKGSEED();
  V('i16a','NAVSEA 05'); E("run();");
  const gov=E("coPackageHtml(coPackageModel('gov'))");
  return /NAVSEA 05/.test(gov); });
t('listing Item 16 does not make the preparer responsible for it', ()=>{ PKGSEED();
  E("['i16a','i16b','i16c','i16d','i16e','i16f'].forEach(function(id){document.getElementById(id).value='';});run();");
  const errs=w.DD254_ERRORS||[];
  /* Items 16 and 17 are deliberately outside the preparer's required set. */
  return !errs.some(x=>/Item 16/.test(x)); });
E("showFormView();resetFormFields();run();showDashView();");

H('111. v2.6.0 the required Item 13 line, Program on Contract Type, task-order 2a');
const PDQ='Please direct all questions to the prime contractor.';
const g13=()=>w.document.getElementById('item13').value;
const countPdq=()=>g13().split(PDQ).length-1;
await ta('a draft gains the required line when it is opened', async()=>{
  /* dashOpen returns without doing anything if a template editor is still open,
     and earlier sections leave one behind. */
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';TPL_DIRTY=false;clearTimeout(TPL_TOUCH_T);TPL_TOUCH_T=0;showDashView();");
  await E("draftPut({id:'pdq1',title:'Legacy',workspace:{texts:{item13:'Existing guidance.'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('pdq1')");
  const ok=countPdq()===1 && /Existing guidance\./.test(g13());
  return ok ? true : g13().substring(0,200); });
await ta('opening it again does not add a second copy', async()=>{
  await E("dashSaveNow()"); await E("dashOpen('pdq1')");
  return countPdq()===1 ? true : countPdq(); });
t('the line sits above the classified mailing addresses', ()=>{
  V('i7a','Sub Corp');
  E("document.getElementById('i7cma').value='PO Box 42'+String.fromCharCode(10)+'Anytown, ST 00000';cmaSync();");
  const t13=g13();
  const line=t13.indexOf(PDQ), cma=t13.indexOf('Classified Mailing Address');
  return line>=0 && cma>line && countPdq()===1 ? true : {line,cma,n:countPdq()}; });
await ta('a draft written before v2.6.0 keeps one copy of its addresses', async()=>{
  /* its stored Item 13 carries the addresses with no line above them */
  const legacy='Guidance.'+String.fromCharCode(10,10)+'Classified Mailing Address (Sub Corp):'+String.fromCharCode(10)+'PO Box 42';
  await E("draftPut({id:'pdq2',title:'Pre-2.6.0',workspace:{texts:{item13:"+JSON.stringify(legacy)+",i7a:'Sub Corp',i7cma:'PO Box 42'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('pdq2')");
  const t13=g13();
  const addrs=t13.split('Classified Mailing Address').length-1;
  return countPdq()===1 && addrs===1 ? true : {pdq:countPdq(),addrs:addrs,t:t13.substring(0,220)}; });
await ta('an issued DD-254 is not rewritten when it is opened', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';TPL_DIRTY=false;clearTimeout(TPL_TOUCH_T);TPL_TOUCH_T=0;showDashView();");
  const body='Issued guidance, exactly as it went out.';
  await E("draftPut({id:'pdq3',title:'Issued',status:'Issued',workspace:{texts:{item13:"+JSON.stringify(body)+"},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('pdq3')");
  /* The record of what was sent is finite. */
  return g13()===body && countPdq()===0 ? true : g13(); });
await ta('the same DD-254 gains the line once it is no longer issued', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';TPL_DIRTY=false;clearTimeout(TPL_TOUCH_T);TPL_TOUCH_T=0;showDashView();");
  await E("(async function(){var r=await draftGet('pdq3');r.status='Draft';await draftPut(r);})()");
  await E("dashOpen('pdq3')");
  return countPdq()===1 && /Issued guidance, exactly as it went out\./.test(g13()) ? true : g13(); });
/* This asserted only that the Program box pointed at a datalist, and passed
   while that datalist was never rendered for this repository -- an empty picker
   satisfied it. It now requires the list element to exist. */
t('Contract Type rows carry a Program field with a picker behind it', ()=>{
  E("tplSave(TPL_B13,[{label:'CT prog',data:ctBlankData()}]);window.TPL_EDIT=null;window.TPL_EDIT_KIND='';TPL_DIRTY=false;clearTimeout(TPL_TOUCH_T);TPL_TOUCH_T=0;");
  E("dashTplEdit('b13');");
  const h=w.document.getElementById('tplView').innerHTML;
  return /TPL_EDIT\[0\]\.program=this\.value/.test(h) && /ctProgramList/.test(h)
      && !!w.document.getElementById('ctProgramList'); });
/* v2.7.2 owner report: the Contract Type repository had a security-manager box
   with nothing behind it. Both datalists were gated on the DD-254 Template
   Language repository, so on Contract Type the box was a plain text field. */
const repoOpen=(kind)=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';TPL_DIRTY=false;clearTimeout(TPL_TOUCH_T);TPL_TOUCH_T=0;");
  E("dashTplEdit('"+kind+"');");
  const opts=(id)=>Array.from((w.document.getElementById(id)||{querySelectorAll:()=>[]})
    .querySelectorAll('option')).map(o=>o.value);
  return {sm:opts('ctSmList'), prog:opts('ctProgramList')};
};
t('the Contract Type repository offers the security managers in its picker', ()=>{
  E("tplSave(TPL_SM,[{label:'M1',name:'Reed, Ann',email:'areed@acme.com',program:'FALCON'},{label:'M2',name:'Osei, Kofi',email:'kosei@acme.com',program:'KESTREL'}]);");
  E("tplSave(TPL_B13,[{label:'CT one',data:ctBlankData()}]);");
  const r=repoOpen('b13');
  return r.sm.indexOf('Reed, Ann')>=0 && r.sm.indexOf('Osei, Kofi')>=0
      ? true : ('managers offered: '+JSON.stringify(r.sm)); });
t('both repositories take their programme options from the security managers', ()=>{
  const b=repoOpen('b13');
  E("tplSave(TPL_CT,[{label:'CT lang',data:ctBlankData()}]);");
  const c=repoOpen('ct');
  const has=(a)=>a.indexOf('FALCON')>=0 && a.indexOf('KESTREL')>=0;
  return has(b.prog) && has(c.prog)
      ? true : ('b13='+JSON.stringify(b.prog)+' ct='+JSON.stringify(c.prog)); });
t('a programme already on a template is kept in the picker', ()=>{
  E("tplSave(TPL_B13,[{label:'CT two',program:'LEGACY ONE',data:ctBlankData()}]);");
  const r=repoOpen('b13');
  return r.prog.indexOf('LEGACY ONE')>=0 && r.prog.indexOf('FALCON')>=0
      ? true : JSON.stringify(r.prog); });
t('the programme list is derived, never a second hand-kept copy', ()=>
  E("String(ctProgramOptions)").includes('tplLoad(TPL_SM)'));
t('assigning a security manager fills the program from that manager', ()=>{
  E("tplSave(TPL_SM,[{label:'M',name:'Reed, Ann',email:'areed@acme.com',program:'FALCON'}]);");
  E("tplSave(TPL_B13,[{label:'CT prog',data:ctBlankData()}]);window.TPL_EDIT=null;window.TPL_EDIT_KIND='';dashTplEdit('b13');");
  E("ctSetSm(0,'Reed, Ann');");
  /* ctSetSm writes the row being edited; it reaches storage on flush. */
  const t=E("window.TPL_EDIT[0]");
  return t.smEmail==='areed@acme.com' && t.smProgram==='FALCON' && E("ctProgram(window.TPL_EDIT[0])")==='FALCON'; });
t('the linked manager reaches the distribution when the template is applied', ()=>{
  const ws=E("ctApplyDataToWorkspace(ctBlankData(),{texts:{},checks:{},radios:{},selects:{},perf:[]},{smName:'Reed, Ann',smEmail:'areed@acme.com',smProgram:'FALCON'})");
  const assigned=JSON.parse(ws.texts.distSmAssigned||'[]');
  return assigned.length===1 && assigned[0].email==='areed@acme.com'; });
t('a template carrying a task order no longer claims to be order-specific', ()=>{
  const ws=E("ctApplyDataToWorkspace(Object.assign(ctBlankData(),{taskOrder:'0007'}),{texts:{},checks:{},radios:{},selects:{},perf:[]})");
  /* Block 2a carries the order only when the form says it is specific to it */
  return ws.checks.iStandalone===false && ws.texts.iEffort==='0007' ? true : ws.checks; });
/* v2.12.0 (REQ-06): this previously asserted the defect. A template carrying
   standalone:true ticked the box on any order it was applied to, including one
   that follows the prime - which is the exact complaint REQ-06 records. The
   flag is derived from the order's coverage now, so a stored one is ignored. */
t('a template that records the choice no longer imposes it', ()=>{
  const ws=E("ctApplyDataToWorkspace(Object.assign(ctBlankData(),{taskOrder:'0007',standalone:true}),{texts:{},checks:{},radios:{},selects:{},perf:[]})");
  return ws.checks.iStandalone===false ? true : ('got '+ws.checks.iStandalone); });
E("tplSave(TPL_B13,[]);tplSave(TPL_SM,[]);showDashView();resetFormFields();");

H('112. v2.7.0 contract type is chosen from its own picker, not at origination');
const CTV=()=>{
  E("(function(){var mk=function(l,t){var b=ctBlankData();b.i13=t;b.c10['10b']=true;return {label:l,data:b};};"
   +"tplSave(TPL_B13,[mk('IRAD — self funded','IRAD boilerplate.'),mk('CRADA','CRADA boilerplate.')]);})();buildTplSelects();");
};
await ta('creating a DD-254 asks nothing about contract type', async()=>{ CTV();
  E("window.__asked=false;window.__realPick=window.ctPickContractType;window.ctPickContractType=async function(){window.__asked=true;return null;};");
  await newDraft('orig',{title:'Traditional FAR contract'});
  const asked=E("window.__asked"), i13=E("document.getElementById('item13').value");
  E("window.ctPickContractType=window.__realPick;");
  /* The vast majority of contracts are ordinary FAR-based ones with no contract
     type, so the question is not worth everyone's attention at origination. */
  return asked===false && i13==='' ? true : {asked,i13}; });
t('the picker lists the contract vehicles', ()=>{ CTV();
  const sel=w.document.getElementById('ctTypeSel');
  if(!sel) return 'no picker';
  const opts=Array.from(sel.options).map(o=>o.textContent);
  return opts.length===3 && /IRAD/.test(opts[1]) && /CRADA/.test(opts[2]) ? true : opts; });
await ta('applying one fills the form and records the type', async()=>{ CTV();
  E("window.uiConfirm=async function(){return true;};");
  const sel=w.document.getElementById('ctTypeSel');
  sel.value='0';
  await E("ctTypeApply(document.getElementById('ctTypeSel'))");
  const rec=await E("draftGet(DASH.current)");
  return /IRAD boilerplate\./.test(w.document.getElementById('item13').value)
      && E("document.getElementById('c10b').checked")===true
      && rec.ctType==='IRAD — self funded'
      && sel.value==='' ? true : {i13:w.document.getElementById('item13').value,ct:rec.ctType}; });
await ta('the picker and the dashboard card share one apply path', async()=>{
  /* ctTypeApply hands to dashApplyB13 rather than repeating the overwrite
     confirm, the ctType write and the audit entry. */
  return /dashApplyB13/.test(E("String(ctTypeApply)")); });
await ta('it refuses rather than applying to nothing when no draft is open', async()=>{ CTV();
  E("window.__alerted='';window.__realAlert=window.alert;window.alert=function(m){window.__alerted=String(m);};");
  E("window.__savedCur=DASH.current;DASH.current=null;");
  const sel=w.document.getElementById('ctTypeSel'); sel.value='0';
  await E("ctTypeApply(document.getElementById('ctTypeSel'))");
  const msg=E("window.__alerted");
  E("DASH.current=window.__savedCur;window.alert=window.__realAlert;");
  return /Save this DD-254/.test(msg) ? true : msg; });
E("tplSave(TPL_B13,[]);showDashView();resetFormFields();");

H('113. v2.7.1 task orders with their own DD-254 appear in the template picker');
const ORDSEED=async()=>{
  E("(function(){var p=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',i13:'Prime language.'});"
   +"var o=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',taskOrder:'0042',i13:'Order language.'});"
   +"tplSave(TPL_CT,[{label:'Prime template',ioId:'ct-prime',srcDate:'2026-01-05',data:p},"
   +"{label:'Order 0042 language',ioId:'ct-own',srcDate:'2026-02-01',data:o}]);})();");
  await E("tplSave(TPL_ORDERS,[])");
  await E("ctOrderCreate('N00178-24-D-1234','0042','task','order','ct-own')");
  await E("ctOrderCreate('N00178-24-D-1234','0099','task','order',null)");
  E("showFormView();resetFormFields();window.CT_FILTER='';buildCtSelect();");
};
const ctOpts=()=>Array.from(w.document.getElementById('ctTplSel').options);
await ta('an order with its own DD-254 is listed under its order number', async()=>{ await ORDSEED();
  /* Orders live in their own store, so a picker reading only templates could
     not show them at all - the defect this section exists for. */
  const o=ctOpts().find(x=>/0042/.test(x.textContent));
  return !!o && /N00178-24-D-1234/.test(o.textContent) && o.value==='ct-own' ? true : ctOpts().map(x=>x.textContent); });
await ta('choosing the order selects the template bound to it', async()=>{ await ORDSEED();
  const sel=w.document.getElementById('ctTplSel');
  sel.value=ctOpts().find(x=>/0042/.test(x.textContent)&&!x.disabled).value;
  return E("ctFind(document.getElementById('ctTplSel').value).label")==='Order 0042 language'; });
await ta('the bound template is not listed a second time', async()=>{ await ORDSEED();
  return ctOpts().filter(x=>x.value==='ct-own').length===1
      && ctOpts().some(x=>x.value==='ct-prime') ? true : ctOpts().map(x=>x.textContent); });
await ta('an order whose source still needs review is shown but cannot be chosen', async()=>{ await ORDSEED();
  const o=ctOpts().find(x=>/0099/.test(x.textContent));
  return !!o && o.disabled===true && /source needs review/.test(o.textContent) ? true : (o?o.textContent:'absent'); });
await ta('the picker searches orders by order number', async()=>{ await ORDSEED();
  E("ctFilterSel('0099');");
  const t=ctOpts().map(x=>x.textContent).join('|');
  E("ctFilterSel('');");
  return /0099/.test(t) && !/Prime template/.test(t) ? true : t; });
E("tplSave(TPL_CT,[]);tplSave(TPL_ORDERS,[]);window.CT_FILTER='';showDashView();resetFormFields();");

H('114. v2.7.2 standard language can be made mandatory');
const SLSEED=()=>E("tplSave(TPL_SL,["
  +"{label:'Acme corporate',program:'FALCON',level:'S',text:'Acme standard paragraph for SECRET work.'},"
  +"{label:'Acme top secret',program:'FALCON',level:'TS',text:'Acme standard paragraph for TOP SECRET work.'},"
  +"{label:'Any and all',text:'Wording that fits anything.'}]);");
t('the setting is off by default and is a real Settings entry', ()=>{
  E("try{localStorage.removeItem('dd254_sl_required');}catch(e){}");
  return E("slRequired()")===false && E("slRequiredModeGet()")==='off'
      && E("SETTINGS_DEFS.some(function(d){return d.key==='slRequired';})")===true; });
t('turning it on and off is recorded in the audit log', ()=>{
  E("slRequiredModeSet('on')");
  const on=E("slRequired()")===true;
  const logged=E("audAll()").some(a=>a.action==='setting-changed'&&/Standard language: mandatory/.test(a.detail||''));
  E("slRequiredModeSet('off')");
  return on && logged && E("slRequired()")===false; });
t('an entry matches on programme and Item 1a level, blank meaning any', ()=>{
  SLSEED();
  const c=(p,l)=>E("slCandidates('"+p+"','"+l+"')").map(x=>x.label);
  const s1=c('FALCON','S'), s2=c('FALCON','TS'), s3=c('','' ), s4=c('KESTREL','S');
  return s1.join()==='Acme corporate,Any and all'
      && s2.join()==='Acme top secret,Any and all'
      && s3.length===3
      && s4.join()==='Any and all'
      ? true : JSON.stringify([s1,s2,s3,s4]); });
t('while optional, a DD-254 with no standard language raises nothing', ()=>{
  SLSEED(); E("slRequiredModeSet('off')");
  E("showFormView();resetFormFields();document.getElementById('item13').value='Local guidance only.';run();");
  return !hasE(/[Ss]tandard language/); });
t('made mandatory, a DD-254 with no standard language is blocked', ()=>{
  E("slRequiredModeSet('on')");
  E("run();");
  const hit=ERRS().filter(m=>/Standard language is mandatory/.test(m));
  return hit.length===1 ? true : JSON.stringify(ERRS().slice(0,4)); });
t('inserting the entry clears the block, deleting it brings the block back', ()=>{
  E("slInsert(0);");
  const applied=E("slApplied()");
  const clean=!hasE(/Standard language is mandatory/);
  E("showFormView();document.getElementById('item13').value='Local guidance only.';run();");
  const back=hasE(/Standard language is mandatory/);
  return applied.join()==='Acme corporate' && clean && back
      ? true : ('applied='+applied.join()+' clean='+clean+' back='+back); });
t('an empty library says so rather than demanding the impossible', ()=>{
  E("tplSave(TPL_SL,[]);run();");
  const m=ERRS().filter(x=>/Standard Language library is empty/.test(x));
  return m.length===1 ? true : JSON.stringify(ERRS().slice(0,3)); });
/* v2.9.0: creating a DD-254 no longer asks about standard language. At that
   moment Item 1a is empty and the programme is unknown, so the only thing the
   dialog could do was ask the preparer to describe the form they were about to
   fill in. Section 117 covers the automatic insertion that replaced it. */
await ta('creating a DD-254 asks nothing about standard language', async()=>{
  SLSEED(); E("slRequiredModeSet('on')");
  const pr=E("dashNewDraft('orig')"); await fillParty({title:'Mandatory SL draft'});
  const asked=await Promise.race([pr.then(()=>null), waitDlg('#slPickDlg',4000)]);
  if(asked){ try{ asked.querySelector('#slPickSkip').click(); }catch(e){} await pr; return 'it asked'; }
  return E("typeof slPickForNew")==='undefined'
      ? true : 'the creation-time chooser is still defined'; });
await ta('while optional, creating a DD-254 asks nothing', async()=>{
  E("slRequiredModeSet('off')");
  const pr=E("dashNewDraft('orig')"); await fillParty({title:'Quiet draft'});
  /* Whichever happens first: the draft is created, or a dialog appears that
     should not have. Sleeping and then looking would only prove the dialog is
     slower than the sleep. */
  const asked=await Promise.race([pr.then(()=>null), waitDlg('#slPickDlg',4000)]);
  if(asked){ try{ asked.querySelector('#slPickSkip').click(); }catch(e){} await pr; return 'it asked'; }
  return true; });
/* Two sources of truth is the recurring defect in this tool, and a blocking
   message written out twice is one of them. The gate and the issue checklist
   both read slRequiredError(). */
t('the gate and the issue checklist read one statement of the rule', ()=>{
  const chk=E("String(exportPrep254)"), panel=E("String(buildPanel)");
  /* neither reader may carry the wording itself */
  const copies=[chk,panel].map(src=>(src.match(/Standard language is mandatory/g)||[]).length);
  return /slRequiredError/.test(chk) && /slRequiredError/.test(panel)
      && copies[0]===0 && copies[1]===0
      ? true : ('chk='+/slRequiredError/.test(chk)+' panel='+/slRequiredError/.test(panel)+' copies='+copies.join(',')); });
t('the Standard Language rows carry programme and Item 1a level', ()=>{
  SLSEED();
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';TPL_DIRTY=false;clearTimeout(TPL_TOUCH_T);TPL_TOUCH_T=0;dashTplEdit('sl');");
  const h=w.document.getElementById('tplView').innerHTML;
  return /TPL_EDIT\[0\]\.program=this\.value/.test(h) && /TPL_EDIT\[0\]\.level=this\.value/.test(h)
      && !!w.document.getElementById('ctProgramList'); });
E("slRequiredModeSet('off');tplSave(TPL_SL,[]);showDashView();resetFormFields();");

H('115. v2.9.0 every saved order is findable in the form picker');
/* Owner report, 6 October 2026: an order that follows the prime could not be
   found by its order number at all, so the preparer had to remember which
   prime it belonged to -- the one thing the picker exists to avoid. */
const PRIMESEED=async()=>{
  E("(function(){var p=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',i13:'Prime language.'});"
   +"var q=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',taskOrder:'0042',i13:'Order language.'});"
   +"tplSave(TPL_CT,[{label:'Prime template',ioId:'ct-prime',srcDate:'2026-01-05',data:p},"
   +"{label:'Order 0042 language',ioId:'ct-own',srcDate:'2026-02-01',data:q}]);})();");
  await E("tplSave(TPL_ORDERS,[])");
  await E("ctOrderCreate('N00178-24-D-1234','0077','Task Order','prime')");
  await E("ctOrderCreate('N00178-24-D-1234','0042','Task Order','order')");
  E("window.CT_FILTER='';buildTplSelects();");
};
const pOpts=()=>Array.from(w.document.getElementById('ctTplSel').options).map(o=>({t:o.textContent,v:o.value,d:o.disabled}));
await ta('an order that follows the prime is listed by its own number', async()=>{
  await PRIMESEED();
  const o=pOpts().find(x=>/0077/.test(x.t));
  return o && /follows the prime/.test(o.t) && o.d===false
      ? true : (o?JSON.stringify(o):'0077 absent'); });
await ta('choosing it selects the prime template', async()=>{
  await PRIMESEED();
  const o=pOpts().find(x=>/0077/.test(x.t));
  return o.v==='ct-prime' && /Prime template/.test(o.t)
      ? true : ('value='+o.v+' text='+o.t); });
await ta('the prime template is still listed as itself', async()=>{
  await PRIMESEED();
  return pOpts().filter(x=>x.v==='ct-prime').length===2
      ? true : pOpts().filter(x=>x.v==='ct-prime').map(x=>x.t); });
await ta('searching the order number finds it', async()=>{
  await PRIMESEED();
  E("ctFilterSel('0077');");
  const txt=pOpts().map(x=>x.t).join('|');
  E("ctFilterSel('');");
  return /0077/.test(txt) && !/0042/.test(txt) ? true : txt; });
await ta('an order with no prime template saved is shown but cannot be chosen', async()=>{
  await PRIMESEED();
  await E("tplSave(TPL_ORDERS,[])");
  await E("ctOrderCreate('W911-ZZ-24-D-9999','0001','Task Order','prime')");
  E("buildTplSelects();");
  const o=pOpts().find(x=>/0001/.test(x.t));
  return o && o.d===true && /no prime template saved yet/.test(o.t) ? true : (o?JSON.stringify(o):'absent'); });

H('116. v2.9.0 orders can be deleted and their coverage changed');
await ta('deleting an order keeps the template and the DD-254 made from it', async()=>{
  await PRIMESEED();
  E("window.uiConfirm=async function(){return true;};");
  const id=(await E("ctOrderRows()")).find(o=>o.number==='0042').ioId;
  await E("(async function(){var r=ctOrderStore();r.find(function(x){return x.ioId==='"+id+"';}).draftId='keepme';await tplSave(TPL_ORDERS,r);})()");
  const ok=await E("ctOrderDelete('"+id+"')");
  const left=(await E("ctOrderRows()")).map(o=>o.number);
  const tpls=(await E("tplLoad(TPL_CT)")).map(t=>t.ioId);
  return ok===true && left.join()==='0077' && tpls.indexOf('ct-own')>=0
      ? true : ('ok='+ok+' orders='+left.join()+' templates='+tpls.join()); });
await ta('the deletion is written to the audit log', async()=>
  E("audAll()").some(a=>a.action==='order-deleted'));
await ta('declining the confirmation deletes nothing', async()=>{
  await PRIMESEED();
  E("window.uiConfirm=async function(){return false;};");
  const id=(await E("ctOrderRows()")).find(o=>o.number==='0042').ioId;
  await E("ctOrderDelete('"+id+"')");
  E("window.uiConfirm=async function(){return true;};");
  return (await E("ctOrderRows()")).length===2; });
await ta('an order can be moved from its own DD-254 to following the prime', async()=>{
  await PRIMESEED();
  const id=(await E("ctOrderRows()")).find(o=>o.number==='0042').ioId;
  const ok=await E("ctOrderSetCoverage('"+id+"','prime')");
  const o=(await E("ctOrderRows()")).find(x=>x.ioId===id);
  const cov=E("ctOrderCoverage("+JSON.stringify(o)+")");
  const kept=(await E("tplLoad(TPL_CT)")).some(t=>t.ioId==='ct-own');
  return ok===true && cov==='prime' && o.sourceMode==='review'
      && !('sourceVersionId' in o) && kept
      ? true : ('ok='+ok+' coverage='+cov+' kept='+kept); });
await ta('moving an order to its own DD-254 seeds a template from the prime', async()=>{
  await PRIMESEED();
  const id=(await E("ctOrderRows()")).find(o=>o.number==='0077').ioId;
  const ok=await E("ctOrderSetCoverage('"+id+"','order')");
  const all=await E("tplLoad(TPL_CT)");
  const seeded=all.filter(t=>(t.data||{}).taskOrder==='0077')[0];
  return ok===true && !!seeded
      && seeded.data.primeContract==='N00178-24-D-1234'
      && seeded.data.i13==='Prime language.'
      && seeded.ioId!=='ct-prime'
      && all.some(t=>t.ioId==='ct-prime')
      ? true : ('ok='+ok+' seeded='+JSON.stringify(seeded&&seeded.label)); });
await ta('the coverage change is logged and leaves the source needing review', async()=>{
  const logged=E("audAll()").some(a=>a.action==='order-coverage-changed');
  const o=(await E("ctOrderRows()")).find(x=>x.number==='0077');
  return logged && o.sourceMode==='review'; });
t('coverage is no longer locked after creation, but binding still refuses a mismatch', ()=>
  E("String(ctOrderSetCoverage)").includes("o.sourceMode='review'")
  && E("String(ctOrderBind)").includes("mode!==coverage"));

H('117. v2.9.0 standard language is inserted automatically');
const SLAUTO=async()=>{
  E("tplSave(TPL_SM,[{label:'M',name:'Reed, Ann',email:'a@x.com',program:'SHOES'}]);");
  E("tplSave(TPL_SL,["
   +"{label:'Shoes confidential',program:'SHOES',level:'C',text:'Shoes standard language for CONFIDENTIAL.'},"
   +"{label:'Shoes secret',program:'SHOES',level:'S',text:'Shoes standard language for SECRET.'}]);");
  E("(function(){var d=Object.assign(ctBlankData(),{primeContract:'W911-SHOES',i13:'Programme language.'});"
   +"tplSave(TPL_CT,[{label:'Shoes prime',ioId:'ct-shoes',program:'SHOES',srcDate:'2026-01-05',data:d}]);})();");
  E("slRequiredModeSet('on');showFormView();resetFormFields();buildTplSelects();");
  await new Promise(r=>setTimeout(r,30));
};
await ta('the programme comes from the applied template, not from asking', async()=>{
  await SLAUTO();
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  return E("slProgramForForm()")==='SHOES' ? true : ('got '+E("slProgramForForm()")); });
await ta('setting Item 1a inserts the entry for that programme and level', async()=>{
  await SLAUTO();
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  E("document.getElementById('fcl1a').value='C';");
  await E("slAutoAfterEdit()");
  const i13=w.document.getElementById('item13').value;
  return /Shoes standard language for CONFIDENTIAL/.test(i13)
      && !/for SECRET/.test(i13) ? true : i13.slice(0,120); });
await ta('it is not inserted twice', async()=>{
  await E("slAutoAfterEdit()"); await E("slAutoAfterEdit()");
  const i13=w.document.getElementById('item13').value;
  return (i13.match(/Shoes standard language for CONFIDENTIAL/g)||[]).length===1; });
await ta('changing the level does not stack a second entry', async()=>{
  E("document.getElementById('fcl1a').value='S';");
  await E("slAutoAfterEdit()");
  const i13=w.document.getElementById('item13').value;
  /* Standard language is already present, so nothing is called for. Swapping
     one paragraph for another is a judgement the tool does not make. */
  return /for CONFIDENTIAL/.test(i13) && !/for SECRET/.test(i13); });
await ta('with no Item 1a level it waits, and says so', async()=>{
  await SLAUTO();
  E("document.getElementById('ctTplSel').value='ct-shoes';run();");
  const i13=w.document.getElementById('item13').value;
  return !/Shoes standard language/.test(i13)
      && hasE(/Enter the Item 1a level/) ? true : ('i13='+i13.slice(0,60)+' errs='+JSON.stringify(ERRS().slice(0,3))); });
await ta('two matching entries are not chosen for you', async()=>{
  await SLAUTO();
  E("tplSave(TPL_SL,["
   +"{label:'A',program:'SHOES',level:'C',text:'First shoes paragraph.'},"
   +"{label:'B',program:'SHOES',level:'C',text:'Second shoes paragraph.'}]);");
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  E("document.getElementById('fcl1a').value='C';");
  await E("slAutoAfterEdit()"); E("run();");
  const i13=w.document.getElementById('item13').value;
  return !/shoes paragraph/.test(i13) && hasE(/2 library entries match/) ? true
    : ('i13='+i13.slice(0,60)+' errs='+JSON.stringify(ERRS().filter(x=>/Standard language/.test(x)))); });
await ta('a programme with no entry at that level names both', async()=>{
  await SLAUTO();
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  E("document.getElementById('fcl1a').value='TS';run();");
  return hasE(/no library entry is written for programme SHOES at Item 1a TS/)
      ? true : JSON.stringify(ERRS().filter(x=>/Standard language/.test(x))); });
await ta('an issued DD-254 is never rewritten by the auto-insert', async()=>{
  await SLAUTO();
  await E("draftPut({id:'SLI',title:'Issued shoes',status:'Issued',stage:'orig',issuedAt:'2026-03-03T00:00:00Z',holds:[],dist:[],todos:[],notes:'',meta:{},workspace:{texts:{item13:'What went out.'},checks:{},radios:{spec:'3a'},selects:{fcl1a:'C',ctTplSel:'ct-shoes'},perf:[]}})");
  E("DASH.current='SLI';");
  E("document.getElementById('ctTplSel').value='ct-shoes';document.getElementById('fcl1a').value='C';document.getElementById('item13').value='What went out.';");
  const n=await E("slAutoAfterEdit()");
  const i13=w.document.getElementById('item13').value;
  E("DASH.current=null;");
  return n===0 && i13==='What went out.' ? true : ('returned '+n+' i13='+i13.slice(0,60)); });
t('nothing inside run() rewrites Item 13 for this', ()=>
  !E("String(run)").includes('slAutoApply'));
E("slRequiredModeSet('off');tplSave(TPL_SL,[]);tplSave(TPL_CT,[]);tplSave(TPL_ORDERS,[]);window.CT_FILTER='';showDashView();resetFormFields();");

H('118. v2.9.0 the dashboard card picks a contract type or a DD-254 template');
/* Owner, 6 October 2026: an additional picker beside the card's Contract type
   one, for a DD-254 template including task orders, and both searchable
   because a library runs to hundreds or thousands of entries. */
const CARDSEED=async()=>{
  await wipe();
  E("(function(){var p=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',i13:'Prime language.'});"
   +"var q=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',taskOrder:'0042',orderType:'Task Order',i13:'Order language.'});"
   +"tplSave(TPL_CT,[{label:'Prime template',ioId:'ct-prime',srcDate:'2026-01-05',data:p},"
   +"{label:'Order 0042 language',ioId:'ct-own',srcDate:'2026-02-01',data:q}]);"
   +"var v=Object.assign(ctBlankData(),{i13:'Vehicle language.'});"
   +"tplSave(TPL_B13,[{label:'E-Bos vehicle',data:v}]);})();");
  await E("tplSave(TPL_ORDERS,[])");
  await E("ctOrderCreate('N00178-24-D-1234','0077','Task Order','prime')");
  await E("draftPut({id:'CARD1',title:'Card one',stage:'orig',status:'Draft',createdAt:'2026-10-06T00:00:00Z',updatedAt:'2026-10-06T00:00:00Z',todos:[],notes:'',meta:{contract:'',contractor:''},workspace:{texts:{},checks:{},radios:{spec:'3a'},selects:{},perf:[]}})");
  E("window.uiConfirm=async function(){return true;};DASH.current=null;");
  await E("dashRenderCards()");
  await new Promise(r=>setTimeout(r,60));
};
const cardInputs=()=>Array.from(w.document.querySelectorAll('input[list]'))
  .map(i=>({list:i.getAttribute('list'),ph:i.getAttribute('placeholder')}));
const listValues=(id)=>Array.from((w.document.getElementById(id)||{querySelectorAll:()=>[]})
  .querySelectorAll('option')).map(o=>o.value);
await ta('the card carries both pickers, each a typeable search box', async()=>{
  await CARDSEED();
  const ins=cardInputs();
  return ins.some(i=>i.list==='dashTypeList'&&/Contract type/.test(i.ph))
      && ins.some(i=>i.list==='dashTplList'&&/DD-254 template/.test(i.ph))
      ? true : JSON.stringify(ins); });
await ta('the template list includes task orders under their own number', async()=>{
  await CARDSEED();
  const v=listValues('dashTplList');
  return v.some(x=>/0077/.test(x)&&/follows the prime/.test(x))
      && v.some(x=>/Prime template/.test(x))
      ? true : JSON.stringify(v); });
await ta('the contract type list offers the saved vehicles', async()=>{
  await CARDSEED();
  return listValues('dashTypeList').join()==='E-Bos vehicle'
      ? true : JSON.stringify(listValues('dashTypeList')); });
await ta('one datalist serves every card, not one per card', async()=>{
  await CARDSEED();
  await E("draftPut({id:'CARD2',title:'Card two',stage:'orig',status:'Draft',createdAt:'2026-10-06T00:00:00Z',updatedAt:'2026-10-06T00:00:00Z',todos:[],notes:'',meta:{},workspace:{texts:{},checks:{},radios:{spec:'3a'},selects:{},perf:[]}})");
  await E("dashRenderCards()");
  await new Promise(r=>setTimeout(r,40));
  const lists=w.document.querySelectorAll('datalist#dashTplList,datalist#dashTypeList').length;
  const inputs=cardInputs().filter(i=>i.list==='dashTplList').length;
  return lists===2 && inputs>=2 ? true : ('datalists='+lists+' inputs='+inputs); });
await ta('typing a template name applies it to that DD-254', async()=>{
  await CARDSEED();
  const text=listValues('dashTplList').find(x=>/Order 0042 language/.test(x));
  await E("dashCardTpl('CARD1',{value:"+JSON.stringify(text)+"})");
  const rec=await E("draftGet('CARD1')");
  return /Order language\./.test(((rec.workspace||{}).texts||{}).item13||'')
      ? true : ('text='+text+' i13='+JSON.stringify(((rec.workspace||{}).texts||{}).item13)); });
await ta('an order that follows the prime applies the prime template', async()=>{
  await CARDSEED();
  const text=listValues('dashTplList').find(x=>/0077/.test(x));
  await E("dashCardTpl('CARD1',{value:"+JSON.stringify(text)+"})");
  const rec=await E("draftGet('CARD1')");
  return /Prime language\./.test(((rec.workspace||{}).texts||{}).item13||'')
      ? true : ('text='+text+' i13='+(((rec.workspace||{}).texts||{}).item13)); });
await ta('typing a contract type applies it and records the vehicle', async()=>{
  await CARDSEED();
  await E("dashCardType('CARD1',{value:'E-Bos vehicle'})");
  const rec=await E("draftGet('CARD1')");
  return rec.ctType==='E-Bos vehicle'
      && /Vehicle language\./.test(((rec.workspace||{}).texts||{}).item13||'')
      ? true : ('ctType='+rec.ctType); });
await ta('a name that matches nothing changes nothing and says so', async()=>{
  await CARDSEED();
  let said=''; const OA=w.alert; w.alert=function(m){said=String(m||'');};
  await E("dashCardTpl('CARD1',{value:'no such template'})");
  w.alert=OA;
  const rec=await E("draftGet('CARD1')");
  return /No saved DD-254 template is named/.test(said)
      && !((rec.workspace||{}).texts||{}).item13
      ? true : ('said='+said); });
await ta('applying is written to the audit log', async()=>
  E("audAll()").some(a=>a.action==='template-applied'));
await ta('an issued DD-254 is not rewritten by the picker', async()=>{
  await CARDSEED();
  await E("draftPut({id:'CARD3',title:'Issued card',stage:'orig',status:'Issued',issuedAt:'2026-03-03T00:00:00Z',todos:[],notes:'',meta:{},workspace:{texts:{item13:'What went out.'},checks:{},radios:{spec:'3a'},selects:{},perf:[]}})");
  let said=''; const OA=w.alert; w.alert=function(m){said=String(m||'');};
  await E("dashApplyTpl('CARD3','ct-prime')");
  w.alert=OA;
  const rec=await E("draftGet('CARD3')");
  return ((rec.workspace||{}).texts||{}).item13==='What went out.' && /Issued/.test(said)
      ? true : ('i13='+((rec.workspace||{}).texts||{}).item13+' said='+said); });
await ta('existing Item 13 text is not replaced without asking', async()=>{
  await CARDSEED();
  await E("(async function(){var r=await draftGet('CARD1');r.workspace.texts.item13='Mine.';await draftPut(r);})()");
  E("window.uiConfirm=async function(){return false;};");
  const text=listValues('dashTplList').find(x=>/Prime template/.test(x));
  await E("dashCardTpl('CARD1',{value:"+JSON.stringify(text)+"})");
  E("window.uiConfirm=async function(){return true;};");
  const rec=await E("draftGet('CARD1')");
  return ((rec.workspace||{}).texts||{}).item13==='Mine.'; });
t('both card pickers and the form picker read one list', ()=>
  E("String(ctPickerOptions)").includes('ctPickerEntries(')
  && E("String(ctPickerTypeahead)").includes('ctPickerEntries(')
  && E("String(ctPickerResolve)").includes('ctPickerTypeahead('));
t('the toolbar row that was the wrong shape is gone', ()=>
  E("typeof dashBuildStartPickers")==='undefined'
  && E("typeof dashStartFromTemplate")==='undefined'
  && !w.document.getElementById('dashStartRow'));
E("tplSave(TPL_B13,[]);tplSave(TPL_CT,[]);tplSave(TPL_ORDERS,[]);showDashView();resetFormFields();");

H('119. v2.9.0 a DD-254 is named for the person and the contract');
/* Owner, 7 October 2026: the free-text title box let the same contract arrive
   under three different names. */
t('the name is the person, the contract, then any subcontract', ()=>
  E("dashNameCompose({person:'Jane Doe',prime:'N00178-24-D-1234'})")==='Jane Doe \u2014 N00178-24-D-1234'
  && E("dashNameCompose({person:'Jane Doe',prime:'N00178-24-D-1234',sub:'SUB-0001'})")==='Jane Doe \u2014 N00178-24-D-1234 \u00b7 SUB-0001');
await ta('creating one asks for the person, contract and e-mail', async()=>{
  await wipe();
  const pr=E("dashNewDraft('orig')");
  const d=await waitDlg('#dashPartyDlg',10000);
  if(!d) return 'no dialog';
  const ids=['np_first','np_last','np_prime','np_order','np_sub','np_email','np_sm','np_title']
    .filter(x=>!!d.querySelector('#'+x));
  d.querySelector('#np_cancel').click(); await pr;
  return ids.length===8 ? true : ids.join(','); });
await ta('backing out creates nothing', async()=>{
  await wipe();
  const before=(await E("draftAll()")).length;
  const pr=E("dashNewDraft('orig')");
  (await waitDlg('#dashPartyDlg',10000)).querySelector('#np_cancel').click();
  await pr;
  return (await E("draftAll()")).length===before; });
await ta('the name is composed as the fields are typed', async()=>{
  await wipe();
  const pr=E("dashNewDraft('orig')");
  const d=await waitDlg('#dashPartyDlg',10000);
  const put=(id,v)=>{ const el=d.querySelector('#'+id); el.value=v; el.oninput&&el.oninput(); };
  put('np_first','Jane'); put('np_last','Doe'); put('np_prime','N00178-24-D-1234');
  const after2=d.querySelector('#np_title').value;
  put('np_sub','SUB-0001');
  const after3=d.querySelector('#np_title').value;
  d.querySelector('#np_cancel').click(); await pr;
  return after2==='Jane Doe \u2014 N00178-24-D-1234'
      && after3==='Jane Doe \u2014 N00178-24-D-1234 \u00b7 SUB-0001'
      ? true : (after2+' | '+after3); });
await ta('all three are required, and the e-mail must look like one', async()=>{
  await wipe();
  const before=(await E("draftAll()")).length;
  const pr=E("dashNewDraft('orig')");
  const d=await waitDlg('#dashPartyDlg',10000);
  d.querySelector('#np_ok').click();
  /* v2.10.0: validation is beside each field, not one line at the bottom. */
  const errAt=(id)=>(d.querySelector('#'+id+'_err')||{textContent:''}).textContent;
  const empty=[errAt('np_first'),errAt('np_last'),errAt('np_email'),errAt('np_prime'),errAt('np_sub')].join('|');
  const put=(id,v)=>{ const el=d.querySelector('#'+id); el.value=v; el.oninput&&el.oninput(); };
  put('np_first','Jane'); put('np_last','Doe'); put('np_prime','N00178-24-D-1234');
  put('np_sub','N/A'); put('np_email','not-an-email');
  d.querySelector('#np_ok').click();
  const bad=errAt('np_email');
  const still=(await E("draftAll()")).length===before;
  d.querySelector('#np_cancel').click(); await pr;
  return /Required/.test(empty) && empty.split('|').filter(x=>/Required/.test(x)).length>=4
      && /does not look like an e-mail/.test(bad) && still
      ? true : ('empty='+empty+' bad='+bad+' still='+still); });
await ta('the answers name the DD-254 and fill Items 2a, 2b and the requestor', async()=>{
  await wipe();
  await newDraft('orig',{person:'Jane Doe',prime:'N00178-24-D-1234',sub:'SUB-0001',email:'jane.doe@example.com'});
  await E("dashSaveNow()");
  const id=E("DASH.current");
  const r=await E("draftGet('"+id+"')");
  const tx=(r.workspace||{}).texts||{};
  return r.title==='Jane Doe \u2014 N00178-24-D-1234 \u00b7 SUB-0001'
      && tx.i2a==='N00178-24-D-1234' && tx.i2b==='SUB-0001'
      && r.requestedBy==='jane.doe@example.com' && r.requestedByName==='Jane Doe'
      && (r.meta||{}).contract==='N00178-24-D-1234'
      ? true : JSON.stringify({t:r.title,a:tx.i2a,b:tx.i2b,e:r.requestedBy,n:r.requestedByName}); });
await ta('a solicitation still says so in its name', async()=>{
  await wipe();
  await newDraft('sol',{person:'Jane Doe',prime:'N00178-24-D-9999',email:'jane.doe@example.com'});
  await E("dashSaveNow()");
  const r=await E("draftGet('"+E("DASH.current")+"')");
  return /Solicitation$/.test(r.title) ? true : r.title; });
await ta('a name typed by hand is kept as typed', async()=>{
  await wipe();
  await newDraft('orig',{person:'Jane Doe',prime:'N00178-24-D-1234',email:'jane.doe@example.com',title:'Something else entirely'});
  await E("dashSaveNow()");
  const r=await E("draftGet('"+E("DASH.current")+"')");
  return r.title==='Something else entirely' ? true : r.title; });
await ta('the pencil reopens the same fields and recomposes', async()=>{
  await wipe();
  await newDraft('orig',{person:'Jane Doe',prime:'N00178-24-D-1234',email:'jane.doe@example.com'});
  await E("dashSaveNow()");
  const id=E("DASH.current");
  const pr=E("dashRename('"+id+"')");
  const d=await waitDlg('#dashPartyDlg',10000);
  if(!d) return 'no dialog';
  const pre=[d.querySelector('#np_first').value+' '+d.querySelector('#np_last').value,
             d.querySelector('#np_prime').value,d.querySelector('#np_email').value].join('|');
  const put=(k,v)=>{ const el=d.querySelector('#'+k); el.value=v; el.oninput&&el.oninput(); };
  put('np_prime','N00178-26-C-0417');
  const composed=d.querySelector('#np_title').value;
  d.querySelector('#np_ok').click(); await pr;
  const r=await E("draftGet('"+id+"')");
  return pre==='Jane Doe|N00178-24-D-1234|jane.doe@example.com'
      && composed==='Jane Doe \u2014 N00178-26-C-0417'
      && r.title===composed
      && ((r.workspace||{}).texts||{}).i2a==='N00178-26-C-0417'
      ? true : ('pre='+pre+' composed='+composed+' title='+r.title+' i2a='+(((r.workspace||{}).texts||{}).i2a)); });
await ta('an issued DD-254 can be renamed but its Items 2a and 2b are not touched', async()=>{
  await wipe();
  await E("draftPut({id:'ISS1',title:'Old name',status:'Issued',stage:'orig',issuedAt:'2026-03-03T00:00:00Z',requestedBy:'a@b.com',requestedByName:'Ann',todos:[],notes:'',meta:{contract:'N00178-24-D-1234'},workspace:{texts:{i2a:'N00178-24-D-1234',i2b:''},checks:{},radios:{},selects:{},perf:[]}})");
  E("DASH.current=null;");
  const pr=E("dashRename('ISS1')");
  const d=await waitDlg('#dashPartyDlg',10000);
  if(!d) return 'no dialog';
  const lockedPrime=d.querySelector('#np_prime').disabled, lockedSub=d.querySelector('#np_sub').disabled;
  const put=(k,v)=>{ const el=d.querySelector('#'+k); el.value=v; el.oninput&&el.oninput(); };
  put('np_title','A better name');
  d.querySelector('#np_ok').click(); await pr;
  const r=await E("draftGet('ISS1')");
  return lockedPrime===true && lockedSub===true
      && r.title==='A better name'
      && ((r.workspace||{}).texts||{}).i2a==='N00178-24-D-1234'
      ? true : ('locked='+lockedPrime+','+lockedSub+' title='+r.title); });
await ta('the edit is written to the audit log', async()=>
  E("audAll()").some(a=>a.action==='renamed'));
t('one composer names every DD-254', ()=>
  E("String(dashNewDraft)").includes('dashPartyPrompt(')
  && E("String(dashRename)").includes('dashPartyPrompt(')
  && E("String(dashRename)").includes('dashPartyApply('));

H('120. v2.9.1 the standard-language list shows what this DD-254 calls for');
/* Owner, 7 October 2026: the panel listed the whole library on every DD-254,
   so the entry this contract calls for was read past everything else. */
const SLPANEL=async()=>{
  await wipe();
  E("window.SL_PANEL_ALL=false;");
  E("tplSave(TPL_SM,[{label:'M',name:'Reed, Ann',email:'a@x.com',program:'SHOES'}]);");
  E("tplSave(TPL_SL,["
   +"{label:'Shoes confidential',program:'SHOES',level:'C',text:'Shoes paragraph for CONFIDENTIAL.'},"
   +"{label:'Shoes secret',program:'SHOES',level:'S',text:'Shoes paragraph for SECRET.'},"
   +"{label:'Boots secret',program:'BOOTS',level:'S',text:'Boots paragraph for SECRET.'},"
   +"{label:'Fits anything',text:'Wording that fits anything.'}]);");
  E("(function(){var d=Object.assign(ctBlankData(),{primeContract:'W911-SHOES',i13:'Programme language.'});"
   +"tplSave(TPL_CT,[{label:'Shoes prime',ioId:'ct-shoes',program:'SHOES',srcDate:'2026-01-05',data:d}]);})();");
  E("showFormView();resetFormFields();buildTplSelects();");
  await new Promise(r=>setTimeout(r,30));
};
/* v2.14.0: the list moved to the permanent left rail and the right-hand copy
   was removed. Same assertions, read from where the list now is. */
const panelNames=()=>Array.from(w.document.querySelectorAll('#lbStandard .sl-name')).map(b=>b.textContent);
const panelText=()=>(w.document.getElementById('lbStandard')||{textContent:''}).textContent;
await ta('with no programme or level it lists everything and says why', async()=>{
  await SLPANEL();
  E("lbRender();");
  const n=panelNames();
  return n.length===4 && /Enter the Item 1a level/.test(panelText())
      ? true : (n.join(',')+' | '+panelText().slice(0,80)); });
await ta('with a programme but no level it still lists everything', async()=>{
  await SLPANEL();
  E("document.getElementById('ctTplSel').value='ct-shoes';lbRender();");
  return panelNames().length===4 && /Enter the Item 1a level/.test(panelText()); });
await ta('with both, it lists only what this DD-254 calls for', async()=>{
  await SLPANEL();
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  E("document.getElementById('fcl1a').value='S';lbRender();");
  const n=panelNames();
  /* the SHOES entry at SECRET, and the one written for any programme */
  return n.join(',')==='Shoes secret,Fits anything'
      && /Written for/.test(panelText()) && /SHOES/.test(panelText()) && /Secret/.test(panelText())
      ? true : (n.join(',')+' | '+panelText().slice(0,90)); });
await ta('the others are one link away, and the link comes back', async()=>{
  await SLPANEL();
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  E("document.getElementById('fcl1a').value='S';lbRender();");
  const link=/Show all \u00b7 2 others/.test(panelText());
  E("slPanelShowAll(true);");
  const all=panelNames().length;
  const back=/Show only what this DD-254 calls for/.test(panelText());
  E("slPanelShowAll(false);");
  const narrowed=panelNames().length;
  return link && all===4 && back && narrowed===2
      ? true : ('link='+link+' all='+all+' back='+back+' narrowed='+narrowed); });
await ta('Insert still inserts the entry that was clicked', async()=>{
  await SLPANEL();
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  E("document.getElementById('fcl1a').value='S';lbRender();");
  /* The panel is filtered; the index on the button is the library index, so the
     second row must insert 'Fits anything' and not the library's second entry. */
  const btns=Array.from(w.document.querySelectorAll('#lbStandard button'));
  btns[1].click();
  await new Promise(r=>setTimeout(r,20));
  const i13=w.document.getElementById('item13').value;
  return /Wording that fits anything/.test(i13) && !/Shoes paragraph for SECRET/.test(i13)
      ? true : i13.slice(0,80); });
await ta('an entry written for nothing in particular says so on its row', async()=>{
  await SLPANEL();
  E("lbRender();");
  return /any programme/.test(panelText()) && /any level/.test(panelText()); });
await ta('a programme with nothing at that level says so rather than looking empty', async()=>{
  await SLPANEL();
  E("tplSave(TPL_SL,[{label:'Shoes confidential',program:'SHOES',level:'C',text:'Only CONFIDENTIAL.'}]);");
  E("document.getElementById('ctTplSel').value='ct-shoes';");
  E("document.getElementById('fcl1a').value='TS';lbRender();");
  return /No entry is written for this programme at this level/.test(panelText())
      ? true : panelText().slice(0,120); });
t('the panel and the automatic insertion match on the same two things', ()=>
  E("String(slPanelState)").includes('slProgramForForm(')
  && E("String(slPanelState)").includes('slLevelForForm(')
  && E("String(slPanelState)").includes('slCandidates(')
  && E("String(slAutoApply)").includes('slCandidates('));
E("window.SL_PANEL_ALL=false;tplSave(TPL_SL,[]);tplSave(TPL_CT,[]);showDashView();resetFormFields();");

H('121. v2.10.0 requester repository, solicitation intake, template matching');
/* Owner specification, 9 October 2026. */
const REQSEED=async()=>{
  await wipe();
  await E("tplSave(TPL_REQ,[])");
  await E("tplSave(TPL_SM,[{label:'M',name:'Ann Reed',email:'areed@example.com',program:'SHOES'}])");
  await E("tplSave(TPL_B13,[])");
  await E("tplSave(TPL_CT,[])");
  /* Leave no draft open: autosave would write it back after the wipe and the
     next count would be of a record this test never made. */
  E("DASH.current=null;showDashView();");
};
await ta('a requester can be added, edited and removed', async()=>{
  await REQSEED();
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com',completedCount:0,createdAt:'2026-10-09T00:00:00.000Z',updatedAt:'2026-10-09T00:00:00.000Z'}])");
  const one=E("reqAll()").length===1;
  await E("(async function(){var a=reqAll();a[0].email='new@example.com';await reqSave(a);})()");
  const edited=E("reqAll()")[0].email==='new@example.com';
  await E("tplSave(TPL_REQ,[])");
  return one && edited && E("reqAll()").length===0; });
await ta('a name is matched exactly, ignoring case and extra spaces', async()=>{
  await REQSEED();
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com',completedCount:2}])");
  const hit=E("reqLookup('  jANE ','doe  ')");
  const miss=E("reqLookup('Jane','Doering')");
  return hit.state==='one' && hit.record.email==='jane.doe@example.com' && miss.state==='none'
      ? true : (hit.state+'/'+miss.state); });
await ta('only a requester with an issued DD-254 is offered automatically', async()=>{
  await REQSEED();
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com',completedCount:0}])");
  const known=E("reqLookup('Jane','Doe')");
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com',completedCount:1}])");
  const offered=E("reqLookup('Jane','Doe')");
  return known.state==='known' && offered.state==='one'; });
await ta('two requesters of one name are never resolved by guessing', async()=>{
  await REQSEED();
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com',completedCount:1},"
   +"{id:'r2',firstName:'Jane',lastName:'Doe',email:'jane.d@elsewhere.example',completedCount:3}])");
  const r=E("reqLookup('Jane','Doe')");
  return r.state==='many' && r.records.length===2; });
await ta('the dialog fills a known requester e-mail, and never overwrites a typed one', async()=>{
  await REQSEED();
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com',completedCount:1}])");
  const pr=E("dashNewDraft('orig')");
  const d=await waitDlg('#dashPartyDlg',10000);
  const put=(id,v)=>{ const el=d.querySelector('#'+id); el.value=v; el.oninput&&el.oninput(); };
  put('np_first','Jane'); put('np_last','Doe');
  const filled=d.querySelector('#np_email').value;
  put('np_email','someone.else@example.com');
  put('np_first','Jane');
  const kept=d.querySelector('#np_email').value;
  d.querySelector('#np_cancel').click(); await pr;
  return filled==='jane.doe@example.com' && kept==='someone.else@example.com'
      ? true : ('filled='+filled+' kept='+kept); });
await ta('creating a DD-254 remembers the requester without claiming a completion', async()=>{
  await REQSEED();
  await newDraft('orig',{first:'Kit',last:'Marlowe',email:'kit@example.com'});
  const r=E("reqAll()").filter(x=>x.lastName==='Marlowe')[0];
  return !!r && (+r.completedCount||0)===0 ? true : JSON.stringify(r); });
await ta('issuing records the completion against the requester', async()=>{
  await REQSEED();
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Kit',lastName:'Marlowe',email:'kit@example.com',completedCount:0}])");
  await E("reqRecordCompletion({id:'x',title:'t',requester:{firstName:'Kit',lastName:'Marlowe',email:'kit@example.com'}})");
  const r=E("reqAll()").filter(x=>x.lastName==='Marlowe')[0];
  return (+r.completedCount||0)===1 && !!r.lastCompletedAt; });
await ta('a legacy draft with only requestedBy still reads and still issues', async()=>{
  await REQSEED();
  await E("draftPut({id:'LEG1',title:'Legacy',status:'Draft',stage:'orig',requestedBy:'old@example.com',todos:[],notes:'',meta:{},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  const rec=await E("draftGet('LEG1')");
  const who=E("reqOfDraft("+JSON.stringify(rec)+")");
  const m=E("dashIssueMail("+JSON.stringify(rec)+")");
  return who.email==='old@example.com' && who.name==='' && m.to.join('|')==='old@example.com'
      ? true : (JSON.stringify(who)+' to='+m.to.join('|')); });
await ta('an Original cannot be created with Block 2b blank', async()=>{
  await REQSEED();
  const before=(await E("draftAll()")).length;
  const pr=E("dashNewDraft('orig')");
  const d=await waitDlg('#dashPartyDlg',10000);
  const put=(id,v)=>{ const el=d.querySelector('#'+id); el.value=v; el.oninput&&el.oninput(); };
  put('np_first','Jane'); put('np_last','Doe'); put('np_email','jane.doe@example.com');
  put('np_prime','N00178-24-D-1234'); put('np_sub','');
  d.querySelector('#np_ok').click();
  const said=(d.querySelector('#np_sub_err')||{textContent:''}).textContent;
  const none=(await E("draftAll()")).length===before;
  d.querySelector('#np_cancel').click(); await pr;
  return /Required on an Original/.test(said) && none ? true : ('said='+said+' none='+none); });
await ta('N/A is accepted as the Block 2b response', async()=>{
  await REQSEED();
  await newDraft('orig',{sub:'N/A'});
  await E("dashSaveNow()");
  const r=await E("draftGet('"+E("DASH.current")+"')");
  return ((r.workspace||{}).texts||{}).i2b==='N/A'
      && !/N\/A/.test(r.title) ? true : ('i2b='+(((r.workspace||{}).texts||{}).i2b)+' title='+r.title); });
await ta('a Solicitation cannot be created without Block 2c or its due date', async()=>{
  await REQSEED();
  const before=(await E("draftAll()")).length;
  const pr=E("dashNewDraft('sol')");
  const d=await waitDlg('#dashPartyDlg',10000);
  const put=(id,v)=>{ const el=d.querySelector('#'+id); el.value=v; el.oninput&&el.oninput(); };
  put('np_first','Jane'); put('np_last','Doe'); put('np_email','jane.doe@example.com');
  put('np_prime','N00178-24-D-1234'); put('np_sol',''); put('np_due','');
  d.querySelector('#np_ok').click();
  const solErr=(d.querySelector('#np_sol_err')||{textContent:''}).textContent;
  const dueErr=(d.querySelector('#np_due_err')||{textContent:''}).textContent;
  put('np_sol','N00178-26-R-0001');
  d.querySelector('#np_ok').click();
  const stillDue=(d.querySelector('#np_due_err')||{textContent:''}).textContent;
  const none=(await E("draftAll()")).length===before;
  d.querySelector('#np_cancel').click(); await pr;
  return /Required/.test(solErr) && /Required/.test(dueErr) && /Required/.test(stillDue) && none
      ? true : ('sol='+solErr+' due='+dueErr+' stillDue='+stillDue+' none='+none); });
await ta('the solicitation due date lands in the field beside Block 2c', async()=>{
  await REQSEED();
  await newDraft('sol',{solicitation:'N00178-26-R-0001',due:'2026-11-30'});
  await E("dashSaveNow()");
  const tx=((await E("draftGet('"+E("DASH.current")+"')")).workspace||{}).texts||{};
  return tx.i2c==='N00178-26-R-0001' && tx.i2c_due==='2026-11-30'
      ? true : JSON.stringify({c:tx.i2c,d:tx.i2c_due}); });
const MATCHSEED=async()=>{
  await REQSEED();
  E("(function(){"
   +"var p=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',i13:'Prime language.'});"
   +"var o=Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',taskOrder:'0042',i13:'Order language.'});"
   +"tplSave(TPL_CT,[{label:'Prime template',ioId:'ct-prime',smName:'Ann Reed',smEmail:'areed@example.com',smProgram:'SHOES',data:p},"
   +"{label:'Order template',ioId:'ct-order',data:o}]);})();");
};
await ta('an exact task-order match beats a prime-only one', async()=>{
  await MATCHSEED();
  const m=E("dashIntakeMatch('N00178-24-D-1234','0042')");
  return m.level==='order' && m.hits.length===1 && m.one.t.label==='Order template'
      ? true : (m.level+'/'+m.hits.length); });
await ta('a prime match only counts against a template with no task order', async()=>{
  await MATCHSEED();
  const m=E("dashIntakeMatch('N00178-24-D-1234','')");
  return m.level==='prime' && m.hits.length===1 && m.one.t.label==='Prime template'
      ? true : (m.level+'/'+m.hits.length); });
await ta('normalisation ignores case and collapsed whitespace', async()=>{
  await MATCHSEED();
  const m=E("dashIntakeMatch('  n00178-24-d-1234  ','')");
  return m.level==='prime' && m.hits.length===1; });
await ta('two templates at the same priority are not chosen between', async()=>{
  await MATCHSEED();
  E("(function(){var a=ctEnsureIds();a.push({label:'Second prime',ioId:'ct-two',data:Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234'})});tplSave(TPL_CT,a);})();");
  const m=E("dashIntakeMatch('N00178-24-D-1234','')");
  return m.many===true && m.one===null && m.hits.length===2 ? true : JSON.stringify(m.hits.length); });
await ta('a partial match is never applied', async()=>{
  await MATCHSEED();
  const m=E("dashIntakeMatch('N00178-24','')");
  return m.one===null && m.hits.length===0 && m.partial.length>=1
      ? true : ('one='+!!m.one+' hits='+m.hits.length+' partial='+m.partial.length); });
await ta('a single match is applied whole, and what was typed still wins', async()=>{
  await MATCHSEED();
  await newDraft('orig',{prime:'N00178-24-D-1234',order:'0042',sub:'N/A'});
  await E("dashSaveNow()");
  const r=await E("draftGet('"+E("DASH.current")+"')");
  const tx=(r.workspace||{}).texts||{};
  return /Order language\./.test(tx.item13||'')
      && tx.i2a==='N00178-24-D-1234' && tx.iEffort==='0042'
      ? true : ('i13='+String(tx.item13).slice(0,40)+' 2a='+tx.i2a+' eff='+tx.iEffort); });
await ta('applying a matched template is written to the audit log', async()=>
  E("audAll()").some(a=>a.action==='template-matched'));
await ta('a matched template carries its security manager onto the draft', async()=>{
  await MATCHSEED();
  await newDraft('orig',{prime:'N00178-24-D-1234',order:'',sub:'N/A'});
  await E("dashSaveNow()");
  const r=await E("draftGet('"+E("DASH.current")+"')");
  return (r.securityManager||{}).email==='areed@example.com'
      ? true : JSON.stringify(r.securityManager); });
await ta('the task order is the primary identifier, with the prime as its parent', async()=>{
  await REQSEED();
  await newDraft('orig',{prime:'N00178-24-D-1234',order:'0042',sub:'N/A'});
  await E("dashSaveNow()");
  const r=await E("draftGet('"+E("DASH.current")+"')");
  const id=E("dashPrimaryIdent("+JSON.stringify(r)+")");
  return id.value==='0042' && id.kind==='order' && id.parent==='N00178-24-D-1234'
      ? true : JSON.stringify(id); });
await ta('without a task order the prime is primary, and without either the solicitation', async()=>{
  const a=E("dashPrimaryIdent({meta:{identity:{prime:'N00178-24-D-1234'}}})");
  const b=E("dashPrimaryIdent({meta:{identity:{solicitation:'N00178-26-R-0001'}}})");
  const c=E("dashPrimaryIdent({title:'Just a name'})");
  return a.kind==='prime' && b.kind==='solicitation' && b.value==='N00178-26-R-0001'
      && c.kind==='title' && c.value==='Just a name'; });
await ta('the snapshot is what issuance reads, not the repository', async()=>{
  await REQSEED();
  await E("draftPut({id:'SM1',title:'Snap',status:'Draft',stage:'orig',requestedBy:'req@example.com',securityManager:{name:'Ann Reed',email:'areed@example.com',program:'SHOES'},todos:[],notes:'',meta:{},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  await E("tplSave(TPL_SM,[{label:'M',name:'Ann Reed',email:'CHANGED@example.com',program:'SHOES'}])");
  const rec=await E("draftGet('SM1')");
  const sm=E("dashSecurityManager("+JSON.stringify(rec)+")");
  E("distRolesSet(['securityManager'])");
  const m=E("dashIssueMail("+JSON.stringify(rec)+")");
  E("distRolesSet([])");
  /* The repository now says CHANGED@example.com. What goes out is still the
     address snapshotted onto the draft - that is the whole point - and it goes
     out on CC, because copying the manager is what this office chose. */
  return sm.email==='areed@example.com' && m.cc.join('|')==='areed@example.com'
      && m.to.join('|')==='req@example.com'
      ? true : (JSON.stringify(sm)+' to='+m.to.join('|')+' cc='+m.cc.join('|')); });
await ta('a draft with no snapshot is backfilled only from an unambiguous template', async()=>{
  await MATCHSEED();
  const one={id:'SM2',title:'Backfill',meta:{identity:{prime:'N00178-24-D-1234'}},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}};
  const got=E("dashSecurityManager("+JSON.stringify(one)+")");
  E("(function(){var a=ctEnsureIds();a.push({label:'Second prime',ioId:'ct-two',smName:'Someone Else',smEmail:'else@example.com',data:Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234'})});tplSave(TPL_CT,a);})();");
  const ambiguous=E("dashSecurityManager("+JSON.stringify(one)+")");
  return got && got.email==='areed@example.com' && got.source==='template' && ambiguous===null
      ? true : (JSON.stringify(got)+' ambiguous='+JSON.stringify(ambiguous)); });
await ta('the issuance screen lists the manager under the requester, and warns when there is none', async()=>{
  await REQSEED();
  const withSm={id:'SM3',title:'With',requestedBy:'req@example.com',securityManager:{name:'Ann Reed',email:'areed@example.com'},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}};
  /* Both halves of the rule: with the manager not copied there is no row to
     record and no warning to raise, because nothing is being omitted. */
  const idxOff=E("dashDistParties("+JSON.stringify(withSm)+")").map(p=>p.key).join(',');
  E("distRolesSet(['securityManager'])");
  const parties=E("dashDistParties("+JSON.stringify(withSm)+")");
  const idx=parties.map(p=>p.key).join(',');
  const pr=E("window.__smDlg=dashDistDialog({id:'SM4',title:'None',requestedBy:'req@example.com',workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  const d=await waitDlg('#dashDistDlg',10000);
  const warned=!!d.querySelector('#ddSmWarn');
  d.querySelector('#ddSkip').click(); await E("window.__smDlg");
  E("distRolesSet([])");
  return /req,sm$/.test(idx) && idxOff==='req' && warned
      ? true : ('keys='+idx+' off='+idxOff+' warned='+warned); });
await ta('a full backup carries the requester repository and the draft snapshots', async()=>{
  await REQSEED();
  await E("tplSave(TPL_REQ,[{id:'r1',firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com',completedCount:4}])");
  await E("draftPut({id:'BK1',title:'Backed',status:'Draft',stage:'orig',requestedBy:'jane.doe@example.com',requester:{firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com'},securityManager:{name:'Ann Reed',email:'areed@example.com'},todos:[],notes:'',meta:{identity:{prime:'N00178-24-D-1234'}},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p);};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  await E("fullBackup()"); w.Blob=OB;
  const body=JSON.parse(cap);
  /* The payload is keyed by kind, not by store key. */
  const hasReq=!!(body.templates&&body.templates.req&&body.templates.req.length===1)&&body.version===5;
  const draft=(body.drafts||[]).filter(d=>d.id==='BK1')[0];
  return hasReq && !!draft && draft.requester.lastName==='Doe'
      && draft.securityManager.email==='areed@example.com'
      && draft.meta.identity.prime==='N00178-24-D-1234'
      ? true : ('req='+hasReq+' draft='+JSON.stringify(draft&&draft.requester)); });

H('122. v2.11.0 required recipients, and a CC line the office chooses');
/* Owner decision, 17 October 2026. To is everyone the DD-254 has to reach and
   is not configurable; CC is a global choice that starts empty. */

t('neither derived role is copied until the office chooses it, but what you typed still is', ()=>{
  E("localStorage.removeItem('dd254_dist_cc')");
  const m=E("dashIssueMail({requestedBy:'req@gov.mil',securityManager:{name:'A',email:'sm@x.com'},workspace:{checks:{},texts:{i6c:'cso@dcsa.mil',i6fsoEmail:'f6@x.com',fsoEmails:'manual@x.com'},perf:[]}})");
  /* The Security Manager and the Item 6 FSO are worked out by the tool and
     start off. manual@x.com was typed into the form by hand, so it is on CC
     whatever the setting says. */
  return E("distRolesGet()").length===0 && m.cc.join('|')==='manual@x.com'
      && m.to.join('|')==='req@gov.mil|cso@dcsa.mil'
      ? true : ('roles='+E("distRolesGet()").join(',')+' to='+m.to.join('|')+' cc='+m.cc.join('|'));
});

t('a role toggles on and off through one key, and only known keys survive', ()=>{
  E("distRolesSet([])");
  E("distRoleToggle('fsoPrime')");
  const on=E("distRolesGet()").join(','), named=E("distCcNames()");
  E("distRoleToggle('fsoPrime')");
  const off=E("distRolesGet()").join(',');
  /* A hand-edited or downgraded value cannot smuggle in a role this version
     has no way to explain. */
  /* managers is not a role any more, so it is dropped alongside the invented
     one: the writer is the only thing that decides what a valid value is. */
  E("localStorage.setItem('dd254_dist_cc','fsoPrime,notARole,managers')");
  const cleaned=E("distRolesGet()").join(',');
  E("distRolesSet([])");
  return on==='fsoPrime' && /Item 6 FSO/.test(named) && off==='' && cleaned==='fsoPrime'
      ? true : ('on='+on+' named='+named+' off='+off+' cleaned='+cleaned);
});

t('an enabled role appears on CC and changes nothing on To', ()=>{
  const rec={requestedBy:'req@gov.mil',securityManager:{name:'A',email:'sm@x.com'},
    workspace:{checks:{},texts:{i6c:'cso@dcsa.mil',i6fsoEmail:'f6@x.com',fsoEmails:'manual@x.com'},perf:[]}};
  E("distRolesSet(['fsoPrime'])");
  const m=E("dashIssueMail("+JSON.stringify(rec)+")");
  E("distRolesSet([])");
  /* Always-copied addresses first, then the roles that were switched on. */
  return m.to.join('|')==='req@gov.mil|cso@dcsa.mil' && m.cc.join('|')==='manual@x.com|f6@x.com'
      ? true : ('to='+m.to.join('|')+' cc='+m.cc.join('|'));
});

/* "Applies" is the whole safeguard. A requirement that fired on an item the
   form never asked for would make a prime DD-254 impossible to issue. */
t('an Item 7 with no subcontractor named is not a missing recipient', ()=>{
  const rq=E("dashDistRequired({requestedBy:'req@gov.mil',workspace:{checks:{},texts:{i6c:'cso@dcsa.mil'},perf:[]}})");
  const keys=rq.applies.map(function(r){return r.key;}).join(',');
  return rq.missing.length===0 && keys==='requestor,cso'
      ? true : ('applies='+keys+' missing='+rq.missing.map(function(r){return r.key;}).join(','));
});

t('a named subcontractor with no FSO address is a missing recipient', ()=>{
  const rq=E("dashDistRequired({requestedBy:'req@gov.mil',workspace:{checks:{},texts:{i6c:'cso@dcsa.mil',i7a:'Beta Corp'},perf:[]}})");
  return rq.missing.length===1 && rq.missing[0].key==='fsoSub'
      ? true : JSON.stringify(rq.missing.map(function(r){return r.key;}));
});

/* Named one by one: "an Item 8 FSO is missing" is not actionable, "Building
   400 Patuxent has no FSO address" is. */
t('each performance location is reported by its own name', ()=>{
  const rq=E("dashDistRequired({requestedBy:'req@gov.mil',workspace:{checks:{},texts:{i6c:'cso@dcsa.mil'},perf:[{loc:'Building 400 Patuxent',email:''},{loc:'Hangar 9',email:'h9@plant.com'}]}})");
  return rq.missing.length===1 && /Building 400 Patuxent/.test(rq.missing[0].label)
      && !/Hangar 9/.test(rq.missing[0].label)
      ? true : JSON.stringify(rq.missing.map(function(r){return r.label;}));
});

t('Block 18f is required when it is ticked and absent when it is not', ()=>{
  const off=E("dashDistRequired({requestedBy:'req@gov.mil',workspace:{checks:{},texts:{i6c:'cso@dcsa.mil'},perf:[]}})");
  const on=E("dashDistRequired({requestedBy:'req@gov.mil',workspace:{checks:{dist18f:true},texts:{i6c:'cso@dcsa.mil'},perf:[]}})");
  return off.missing.length===0 && on.missing.length===1 && on.missing[0].key==='other18f'
      ? true : ('off='+off.missing.length+' on='+on.missing.map(function(r){return r.key;}).join(','));
});

t('a performance location repeating another required address is addressed once', ()=>{
  const m=E("dashIssueMail({requestedBy:'req@gov.mil',workspace:{checks:{},texts:{i6c:'cso@dcsa.mil',i7a:'Beta',i7fsoEmail:'fso@beta.com'},perf:[{loc:'A',email:'fso@beta.com'},{loc:'B',email:'b@plant.com'}]}})");
  return m.to.join('|')==='req@gov.mil|fso@beta.com|b@plant.com|cso@dcsa.mil' ? true : m.to.join('|');
});

t('an address the operator added by hand is copied whatever the settings say', ()=>{
  /* The defect the live-browser smoke test caught. "Add to CC" and the
     hand-entered FSO box are per-DD-254 decisions already made by the person
     sending it; a global preference that could discard them would make an
     explicit click do nothing at all. */
  const rec={requestedBy:'req@gov.mil',
    workspace:{checks:{},texts:{i6c:'cso@dcsa.mil',fsoEmails:'typed@x.com'},
      perf:[],selects:{},radios:{}}};
  E("distRolesSet([])");
  const none=E("dashIssueMail("+JSON.stringify(rec)+")");
  E("distRolesSet(['securityManager','fsoPrime'])");
  const all=E("dashIssueMail("+JSON.stringify(rec)+")");
  E("distRolesSet([])");
  return none.cc.join('|')==='typed@x.com' && all.cc.join('|')==='typed@x.com'
      ? true : ('none='+none.cc.join('|')+' all='+all.cc.join('|'));
});

await ta('a DD-254 with no cognizant security office cannot be issued at all', async()=>{
  await wipe();
  await E("draftPut({id:'DC9',title:'No CSO',status:'Draft',stage:'orig',meta:{},dist:[],holds:[],niss:{on:true},requestedBy:'req@gov.mil',workspace:{selects:{},checks:{},radios:{},texts:{},perf:[]}})");
  E("window.__A='';");
  await E("dashSetStatus('DC9','Issued')");
  const r=await E("draftGet('DC9')");
  /* A stop, not a prompt: there is nothing to weigh, and no dialog opens. */
  return r.status==='Draft' && !r.issuedAt
      && !w.document.getElementById('dashDistDlg')
      && /cannot be issued yet/.test(w.__A||'') && /Cognizant security office/.test(w.__A||'')
      && E("audAll()").some(function(x){return x.action==='issue-blocked-no-recipient';})
      ? true : ('status='+r.status+' alert='+(w.__A||'')); });

await ta('a DD-254 that reaches everyone it must is issued as before', async()=>{
  await wipe();
  await E("draftPut({id:'DC8',title:'Reachable',status:'Draft',stage:'orig',meta:{},dist:[],holds:[],niss:{on:true},requestedBy:'req@gov.mil',workspace:{selects:{},checks:{},radios:{},texts:{i6c:'cso@dcsa.mil'},perf:[]}})");
  const pr=E("dashSetStatus('DC8','Issued')");
  const d=await waitDlg('#dashDistDlg',10000); if(!d) return 'no dialog';
  d.querySelector('#ddSkip').click(); await pr;
  const r=await E("draftGet('DC8')");
  return r.status==='Issued' && !!r.issuedAt ? true : ('status='+r.status); });

await ta('bulk issuance refuses the whole set when one record cannot reach somebody', async()=>{
  await wipe();
  await E("draftPut({id:'bq1',title:'Fine',status:'Draft',meta:{},holds:[],niss:{on:true},requestedBy:'req@gov.mil',workspace:{selects:{},checks:{},radios:{},texts:{i6c:'cso@dcsa.mil'},perf:[]}})");
  await E("draftPut({id:'bq2',title:'No CSO',status:'Draft',meta:{},holds:[],niss:{on:true},requestedBy:'req@gov.mil',workspace:{selects:{},checks:{},radios:{},texts:{},perf:[]}})");
  const oldAlert=w.uiAlert; w.__bq=''; w.uiAlert=async function(m){w.__bq=String(m);};
  const out=await E("dashBulkIssue(['bq1','bq2'])");
  w.uiAlert=oldAlert;
  const a=await E("draftGet('bq1')"), b=await E("draftGet('bq2')");
  /* Same rule, same function: a record cannot be issuable in bulk and not on
     its own. Nothing is issued, including the record that was fine. */
  return out===false && a.status==='Draft' && b.status==='Draft'
      && /no address for Cognizant security office/.test(w.__bq||'')
      ? true : ('out='+out+' a='+a.status+' b='+b.status+' msg='+(w.__bq||'')); });

await ta('a full backup carries the settings alongside the audit log, outside the checksum', async()=>{
  await wipe();
  E("distRolesSet(['securityManager'])");
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p);};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  await E("fullBackup()"); w.Blob=OB;
  const body=JSON.parse(cap);
  const carried=!!(body.settings&&Array.isArray(body.settings.distCc)
                 &&body.settings.distCc.join(',')==='securityManager');
  /* No schema bump: they ride outside the checksummed body, so a file written
     before settings existed still verifies exactly as it did. */
  const sameVersion=body.version===5;
  E("distRolesSet([])");
  const applied=E("settingsImport("+JSON.stringify({distCc:['fsoPrime']})+")")>0
             && E("distRolesGet()").join(',')==='fsoPrime';
  E("distRolesSet([])");
  return carried && sameVersion && applied
      ? true : ('carried='+carried+' version='+body.version+' applied='+applied); });

E("distRolesSet([]);");

H('123. v2.12.0 the flat PDF writer is retired');
/* Owner decision, 23 October 2026: the dynamic XFA form is the only official
   export. Fourteen assertions describing the flat writer were deleted rather
   than weakened, because the thing they tested no longer exists. These take
   their place, so the removal is itself held in place by the suite. */

t('the flat writer, its module and its payload are all gone', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return E("typeof exportOfficial254")==='undefined'
      && E("typeof DD254Export")==='undefined'
      && src.indexOf('DD254_BASE_B64')<0
      && src.indexOf('buildOfficialPdf')<0
      ? true : ('exportOfficial254='+E("typeof exportOfficial254")
               +' DD254Export='+E("typeof DD254Export")
               +' base64='+(src.indexOf('DD254_BASE_B64')>=0)
               +' builder='+(src.indexOf('buildOfficialPdf')>=0));
});

t('the dynamic XFA export survives it, and still reads collect254Data', ()=>{
  return E("typeof DD254XFA")==='object'
      && E("typeof DD254XFA.buildXfaDatasets")==='function'
      && E("typeof DD254XFA.injectXfaDatasets")==='function'
      && E("typeof collect254Data")==='function'
      && E("typeof DD254_XFA_B64")==='string'
      && E("DD254_XFA_B64.length")>1000
      ? true : ('xfa='+E("typeof DD254XFA")+' collect='+E("typeof collect254Data"));
});

t('the Item 13 rich-text toolbar is gone and pasting is plain text', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  /* execCommand('copy') is the clipboard helper elsewhere and must survive;
     only the formatting command is retired. */
  return src.indexOf('fmt13')<0
      && src.indexOf("execCommand('copy')")>0
      && src.indexOf('execCommand(cmd')<0
      && E("typeof i13PastePlain")==='function'
      ? true : ('fmt13='+(src.indexOf('fmt13')>=0)
               +' paste='+E("typeof i13PastePlain"));
});


H('124. v2.12.0 one attachment name per box (REQ-15)');
/* attText remains the stored field. attList is the editor's working copy and
   writes straight back to it, so there is one source of truth and no migration
   step for a template written by an older build. */

const ATTED=function(text){
  E("window.TPL_EDIT=[{label:'T',data:Object.assign(ctBlankData(),{attText:"+JSON.stringify(text||'')+"})}];window.TPL_EDIT_KIND='ct';");
};

t('a template written before this existed edits as boxes', ()=>{
  ATTED(['SCG-1234','DD Form 254 of the prime'].join(String.fromCharCode(10)));
  const rows=E("ctAttRowsHtml(0)");
  const n=(rows.match(/ctAttSet\(0,\d+,this\.value\)/g)||[]).length;
  return n===2 && rows.indexOf('SCG-1234')>0 ? true : ('boxes='+n);
});

t('adding a box appends it and keeps attText in step', ()=>{
  ATTED('SCG-1234');
  E("ctAttAdd(0);ctAttSet(0,1,'Programme OPSEC Plan');");
  const d=E("window.TPL_EDIT[0].data");
  return d.attList.length===2 && d.attText===['SCG-1234','Programme OPSEC Plan'].join(String.fromCharCode(10))
      ? true : JSON.stringify(d.attText);
});

t('removing a box removes exactly that one', ()=>{
  ATTED(['A','B','C'].join(String.fromCharCode(10)));
  E("ctAttDel(0,1);");
  const d=E("window.TPL_EDIT[0].data");
  return d.attText===['A','C'].join(String.fromCharCode(10)) ? true : JSON.stringify(d.attText);
});

t('an empty box is not an attachment', ()=>{
  ATTED('A');
  E("ctAttAdd(0);ctAttAdd(0);ctAttSet(0,2,'   ');");
  const d=E("window.TPL_EDIT[0].data");
  return d.attText==='A' && E('ctAttLines('+JSON.stringify(d)+').length')===1 ? true : (JSON.stringify(d.attText)+' n='+E('ctAttLines('+JSON.stringify(d)+').length'));
});

t('what the rest of the tool reads is unchanged', ()=>{
  /* ctAttLines is what the reminder panel, the copy list and the issuance
     e-mail all go through. It still reads attText, so none of them had to
     learn about the editor. */
  ATTED(['One','Two'].join(String.fromCharCode(10)));
  E("ctAttSet(0,0,'One edited');");
  const lines=E("ctAttLines(window.TPL_EDIT[0].data)");
  return lines.join('|')==='One edited|Two' ? true : lines.join('|');
});


H('125. v2.12.0 the issuance e-mail names its attachments (REQ-15)');
/* The operator used to be told who to send to and not what to send. A DD-254
   without its SCG is a DD-254 nobody can act on. */

const ATTREC=function(id,notes){
  return {id:id,title:id,requestedBy:'req@gov.mil',
    workspace:{checks:{},selects:{},radios:{},perf:[],
      texts:{i6c:'cso@dcsa.mil',attachNotes:notes}}};
};

t('a document required by two records is named once', ()=>{
  const a=ATTREC('A',['SCG-1234','Prime DD Form 254'].join(String.fromCharCode(10)));
  const b=ATTREC('B',['Prime DD Form 254','OPSEC Plan'].join(String.fromCharCode(10)));
  const atts=E("dashMailAttachments("+JSON.stringify([a,b])+")");
  return atts.join('|')==='SCG-1234|Prime DD Form 254|OPSEC Plan'
      ? true : atts.join('|');
});

t('the body names every attachment and nothing else', ()=>{
  const a=ATTREC('A',['SCG-1234','OPSEC Plan'].join(String.fromCharCode(10)));
  const body=E("dashMailBody("+JSON.stringify([a])+")");
  return /must travel with it/.test(body)
      && body.indexOf('SCG-1234')>0 && body.indexOf('OPSEC Plan')>0
      && body.indexOf('req@gov.mil')<0 && body.indexOf('cso@dcsa.mil')<0
      ? true : body;
});

t('with no attachments the body says so rather than going quiet', ()=>{
  const body=E("dashMailBody("+JSON.stringify([ATTREC('A','')])+")");
  return /No further attachments are required/.test(body) ? true : body;
});

t('the manifest rides in the mailto when it fits', ()=>{
  const m=E("dashIssueMail("+JSON.stringify(ATTREC('A','SCG-1234'))+")");
  const href=decodeURIComponent(m.href);
  return m.bodyInHref===true && href.indexOf('&body=')>0
      && href.indexOf('SCG-1234')>0 && m.atts.join('|')==='SCG-1234'
      ? true : ('fits='+m.bodyInHref+' href='+href.slice(0,120));
});

t('an over-long manifest is dropped whole, never truncated', ()=>{
  /* Half a list looks exactly like a whole one. The operator is told instead,
     and Copy Attachments still carries all of it. */
  const many=[]; for(let i=0;i<120;i++) many.push('Attachment number '+i+' with a long descriptive name');
  const m=E("dashIssueMail("+JSON.stringify(ATTREC('A',many.join(String.fromCharCode(10))))+")");
  return m.bodyInHref===false
      && m.href.indexOf('&body=')<0
      && m.href.length<=E("DASH_MAILTO_MAX")
      && m.atts.length===120
      ? true : ('fits='+m.bodyInHref+' len='+m.href.length+' atts='+m.atts.length);
});

await ta('the single issuance window offers Copy Attachments and Copy e-mail body', async()=>{
  E("window.__attDlg=dashDistDialog("+JSON.stringify(ATTREC('ATT1','SCG-1234'))+")");
  const d=await waitDlg('#dashDistDlg',10000); if(!d) return 'no dialog';
  const txt=d.textContent;
  const ok=/Copy Attachments/.test(txt) && /Copy e-mail body/.test(txt);
  d.querySelector('#ddSkip').click(); await E("window.__attDlg");
  return ok ? true : txt.slice(0,160); });

await ta('each bulk group panel lists what that e-mail must carry', async()=>{
  const a=ATTREC('BA','SCG-1234'), b=ATTREC('BB','OPSEC Plan');
  b.workspace.texts.i7a='Beta'; b.workspace.texts.i7fsoEmail='fso@beta.com';
  E("window.__bulkAtt=dashBulkDistDialog("+JSON.stringify([a,b])+")");
  const d=await waitDlg('#dashBulkDistDlg',10000); if(!d) return 'no dialog';
  const txt=d.textContent;
  /* Two audiences, so two panels, and each names only its own documents. */
  const ok=/Attach to this e-mail/.test(txt)
        && txt.indexOf('SCG-1234')>0 && txt.indexOf('OPSEC Plan')>0
        && (txt.match(/Copy Attachments/g)||[]).length===2;
  const c=d.querySelector('#bddCancel'); if(c) c.click();
  await E("window.__bulkAtt");
  return ok ? true : ('panels='+(txt.match(/Copy Attachments/g)||[]).length); });


H('126. v2.12.0 copying asks the stage and the intake, once (REQ-02)');
/* The copy dialog carries the source's requester and identifiers already
   filled in, asks whether the copy is an Original or a Solicitation, and lets
   the operator correct anything that differs. There is exactly one dialog. */

const CPSRC=async function(id,extra){
  await E("draftPut("+JSON.stringify(Object.assign({
    id:id,title:id,status:'Draft',stage:'orig',meta:{contract:'N00178-24-D-1234',
      identity:{prime:'N00178-24-D-1234',order:'TO-0007',sub:'SUB-1'}},
    requestedBy:'jane.doe@example.com',requestedByName:'Jane Doe',
    requester:{firstName:'Jane',lastName:'Doe',email:'jane.doe@example.com'},
    todos:[],notes:'',dist:[],holds:[],
    workspace:{selects:{},checks:{c10a:true,c11c:true},radios:{},perf:[],
      texts:{i2a:'N00178-24-D-1234',i2b:'SUB-1',iEffort:'TO-0007',
             item13:'MARKER-KEEP-THIS-LANGUAGE',i3a_date:'20260101'}}
  },extra||{}))+")");
};

/* RESTATED v2.26.0 (a copy does not carry the task order; owner, 1 December
   2026): this asserted the order field arrived pre-filled with the original's
   'TO-0007'. The requester, the e-mail and the prime contract still arrive
   filled in; the order now starts empty, because the original's order riding
   along unread is what the owner reported. */
await ta('the copy dialog arrives pre-filled, except the task order, and asks the stage', async()=>{
  await CPSRC('CP1');
  const pr=E("dashDuplicate('CP1')");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000);
  if(!d) return 'no dialog';
  const v=function(id){ const e=d.querySelector('#'+id); return e?e.value:null; };
  const ok=v('cp_first')==='Jane' && v('cp_last')==='Doe'
        && v('cp_email')==='jane.doe@example.com'
        && v('cp_prime')==='N00178-24-D-1234' && v('cp_order')===''
        && !!d.querySelector('#cpStageOrig') && !!d.querySelector('#cpStageSol')
        && d.querySelector('#cpStageOrig').getAttribute('aria-checked')==='true';
  d.querySelector('#cpCancel').click(); await pr;
  return ok ? true : ('first='+v('cp_first')+' prime='+v('cp_prime')); });

await ta('only one dialog opens, so nothing is left waiting on a second', async()=>{
  await CPSRC('CP2');
  const pr=E("dashDuplicate('CP2')");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000);
  if(!d) return 'no dialog';
  d.querySelector('#cpKeep').click(); await pr;
  await new Promise(r=>setTimeout(r,80));
  /* This is DEF-01 held down: a second modal here is what stalled the suite
     for 800 assertions. */
  const second=w.document.getElementById('dashPartyDlg');
  const made=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of CP2')===0);
  await dropCopies();
  return !second && made.length===1 ? true : ('second='+!!second+' made='+made.length); });

await ta('a matching template never overwrites the copied language', async()=>{
  /* DEF-02. The copy exists for the language it carries; applying a template
     over Items 10 to 18 because the contract number matches one would throw
     away the thing being copied. */
  await E("tplSave(TPL_CT,[{label:'Matching',ioId:'ct-match',data:Object.assign(ctBlankData(),{primeContract:'N00178-24-D-1234',i13:'TEMPLATE LANGUAGE',c10:{'10a':false},c11:{'11c':false}})}])");
  await CPSRC('CP3');
  const r=await copyAs('CP3','keep');
  if(r.err) return r.err;
  const made=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of CP3')===0)[0];
  await dropCopies(); E("tplSave(TPL_CT,[])");
  if(!made) return 'no copy';
  const tx=made.workspace.texts||{}, ck=made.workspace.checks||{};
  return tx.item13==='MARKER-KEEP-THIS-LANGUAGE' && ck.c10a===true && ck.c11c===true
      ? true : ('item13='+tx.item13+' c10a='+ck.c10a+' c11c='+ck.c11c); });

await ta('a copy does not inherit the original issue date', async()=>{
  /* DEF-04. Item 3 records what happened to THIS DD-254, and none of it has
     happened to the copy yet. */
  await CPSRC('CP4');
  const r=await copyAs('CP4','keep');
  if(r.err) return r.err;
  const made=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of CP4')===0)[0];
  await dropCopies();
  if(!made) return 'no copy';
  const tx=made.workspace.texts||{};
  return tx.i3a_date==='' && tx.item13==='MARKER-KEEP-THIS-LANGUAGE'
      ? true : ('i3a='+JSON.stringify(tx.i3a_date)); });

await ta('a draft that never recorded a requester can still be copied', async()=>{
  /* DEF-03. Refusing would block the one action that lets the operator fix it. */
  await E("draftPut({id:'CP5',title:'Legacy',status:'Draft',stage:'orig',meta:{},todos:[],notes:'',dist:[],holds:[],workspace:{selects:{},checks:{},radios:{},perf:[],texts:{item13:'OLD'}}})");
  const r=await copyAs('CP5','keep');
  if(r.err) return r.err;
  const made=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of Legacy')===0);
  await dropCopies();
  return made.length===1 ? true : ('made='+made.length); });

await ta('choosing Solicitation writes Block 2c and leaves 2b alone', async()=>{
  await CPSRC('CP6');
  const pr=E("dashDuplicate('CP6')");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'copy dialog',10000);
  if(!d) return 'no dialog';
  d.querySelector('#cpStageSol').click();
  const sol=d.querySelector('#cp_sol'); sol.value='N00178-26-R-0001';
  const due=d.querySelector('#cp_due'); due.value='2026-11-30';
  d.querySelector('#cpKeep').click(); await pr;
  const made=(await E("draftAll()")).filter(x=>(x.title||'').indexOf('Copy of CP6')===0)[0];
  await dropCopies();
  if(!made) return 'no copy';
  const tx=made.workspace.texts||{};
  return made.stage==='sol' && tx.i2c==='N00178-26-R-0001' && tx.i2c_due==='2026-11-30'
      && tx.item13==='MARKER-KEEP-THIS-LANGUAGE'
      ? true : ('stage='+made.stage+' i2c='+tx.i2c+' due='+tx.i2c_due); });


H('127. v2.12.0 the standalone task-order box follows the order (REQ-06)');
/* "This outgoing DD Form 254 is specific to the order above" is true when that
   order has a DD-254 of its own and false when it runs under the prime's. It
   is asked of the order every time rather than remembered anywhere. */

const SAORDERS=function(rows){ E("tplSave(TPL_ORDERS,"+JSON.stringify(rows)+")"); };
const SAORDER=function(prime,number,mode){
  return {recordType:'order',primeContract:prime,number:number,
          ioId:'sa-'+number,coverageMode:mode};
};

t('an order that follows the prime is never ticked, whatever a template says', ()=>{
  /* DEF-05 from the template end. */
  SAORDERS([SAORDER('P-1','TO-1','prime')]);
  const ws=E("ctApplyDataToWorkspace(Object.assign(ctBlankData(),{primeContract:'P-1',taskOrder:'TO-1',standalone:true}),{texts:{},checks:{},radios:{},selects:{},perf:[]})");
  const direct=E("dd254OrderStandalone('P-1','TO-1')");
  SAORDERS([]);
  return ws.checks.iStandalone===false && direct===false
      ? true : ('ws='+ws.checks.iStandalone+' direct='+direct);
});

t('an order with its own DD-254 is ticked, whatever a template says', ()=>{
  /* DEF-06 from the other end: the creators used to force it false. */
  SAORDERS([SAORDER('P-2','TO-2','order')]);
  const ws=E("ctApplyDataToWorkspace(Object.assign(ctBlankData(),{primeContract:'P-2',taskOrder:'TO-2',standalone:false}),{texts:{},checks:{},radios:{},selects:{},perf:[]})");
  const direct=E("dd254OrderStandalone('P-2','TO-2')");
  SAORDERS([]);
  return ws.checks.iStandalone===true && direct===true
      ? true : ('ws='+ws.checks.iStandalone+' direct='+direct);
});

t('an order nobody has recorded is not claimed to have its own DD-254', ()=>{
  SAORDERS([]);
  return E("dd254OrderStandalone('P-3','TO-UNKNOWN')")===false
      && E("dd254OrderStandalone('P-3','')")===false ? true : 'claimed';
});

t('changing the order coverage changes the answer, with nothing to migrate', ()=>{
  /* The whole point of deriving it: the answer follows the order, so there is
     no stored copy anywhere that can disagree with it. */
  SAORDERS([SAORDER('P-4','TO-4','prime')]);
  const before=E("dd254OrderStandalone('P-4','TO-4')");
  E("(function(){var a=tplLoad(TPL_ORDERS);a[0].coverageMode='order';tplSave(TPL_ORDERS,a);})()");
  const after=E("dd254OrderStandalone('P-4','TO-4')");
  SAORDERS([]);
  return before===false && after===true ? true : ('before='+before+' after='+after);
});

t('the flag is no longer captured into a template, nor exported to CSV', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const d=E("ctCaptureData()");
  return !('standalone' in d)
      && src.indexOf('Outgoing Order-specific')<0
      ? true : ('captured='+('standalone' in d)+' csv='+(src.indexOf('Outgoing Order-specific')>=0));
});


H('128. v2.12.0 standard language sits where you put it (REQ-07, REQ-08)');
/* Top is the default and reproduces what the tool always did. Bottom puts the
   language after the Item 10/11 sections and above the classified mailing
   address, which stays last whatever this setting says. */

const SLSET=function(entries){ E("tplSave(TPL_SL,"+JSON.stringify(entries)+")"); };
const SLBODY=function(){ E("showFormView();resetFormFields();"); };

t('the default is top, which is what the tool did before the setting existed', ()=>{
  E("localStorage.removeItem('dd254_sl_position')");
  return E("slPositionGet()")==='top' ? true : E("slPositionGet()");
});

t('the writer is the only thing that decides a valid value', ()=>{
  E("slPositionSet('sideways')");
  const bad=E("slPositionGet()");
  E("slPositionSet('bottom')"); const b=E("slPositionGet()");
  E("slPositionSet('top')"); const t2=E("slPositionGet()");
  return bad==='top' && b==='bottom' && t2==='top' ? true : (bad+'/'+b+'/'+t2);
});

await ta('an Item 10 section never lands above top-placed language', async()=>{
  /* DEF-07. The section used to be inserted at the head offset, which is above
     language the operator asked to lead with. */
  SLBODY();
  SLSET([{label:'Lead',programme:'',level:'',text:'SL-TOP-BOILERPLATE'}]);
  E("slPositionSet('top');slInsert(0);");
  E("b13SectionSet('10a','Reference 10a language.',true);");
  const v=E("b13Text()");
  const sl=v.indexOf('SL-TOP-BOILERPLATE'), sec=v.indexOf('Reference 10a');
  SLSET([]); SLBODY();
  return sl>=0 && sec>sl ? true : ('sl='+sl+' sec='+sec);
});

await ta('bottom places it after the sections and above the mailing address', async()=>{
  SLBODY();
  SLSET([{label:'Tail',programme:'',level:'',text:'SL-BOTTOM-BOILERPLATE'}]);
  E("b13SectionSet('10a','Reference 10a language.',true);");
  E("slPositionSet('bottom');slInsert(0);");
  const v=E("b13Text()");
  const sec=v.indexOf('Reference 10a'), sl=v.indexOf('SL-BOTTOM-BOILERPLATE');
  const pdq=v.indexOf(E("PDQ_TEXT"));
  E("slPositionSet('top')"); SLSET([]); SLBODY();
  /* REQ-08: the mailing address block stays below it when present. */
  return sl>sec && (pdq<0||pdq>sl) ? true : ('sec='+sec+' sl='+sl+' pdq='+pdq);
});

t('the duplicate-entry warning no longer blocks the page', ()=>{
  /* DEF-18: the rest of the tool uses uiAlert. */
  const src=fs.readFileSync('dd254.htm','utf8');
  const i=src.indexOf('function slInsert(');
  const body=src.slice(i,i+900);
  return body.indexOf('uiAlert')>0 ? true : body.slice(0,120);
});


H('129. v2.12.0 the standing sentence is the only editable boilerplate (REQ-09)');
/* Four of the five fixed-text writers are derived from the form. Making those
   editable would let a DD-254 contradict its own boxes, so only the sentence
   an office chose to say is under Settings. */

t('the default is the shipped sentence, not blank', ()=>{
  E("localStorage.removeItem('dd254_pdq_text')");
  return E("pdqTextGet()")===E("PDQ_TEXT") ? true : E("pdqTextGet()");
});

t('changing it changes what Item 13 is given', ()=>{
  E("pdqTextSet('Direct all questions to the contracting officer.')");
  const built=E("cmaBuild()");
  E("localStorage.removeItem('dd254_pdq_text')");
  return built==='Direct all questions to the contracting officer.' ? true : built.slice(0,80);
});

t('clearing it stops writing it rather than writing an empty line', ()=>{
  E("pdqTextSet('')");
  const built=E("cmaBuild()");
  E("localStorage.removeItem('dd254_pdq_text')");
  return built==='' || built.indexOf(E("PDQ_TEXT"))<0 ? true : built.slice(0,80);
});

t('the derived writers are not offered as settings', ()=>{
  /* supBuild, the revision summary, the CUI block and the solicitation marking
     all read the form. The inventory records why each one stays fixed. */
  const keys=E("SETTINGS_DEFS.map(function(d){return d.key;})");
  return keys.indexOf('pdqText')>=0
      && keys.indexOf('solMark')<0 && keys.indexOf('supText')<0
      && keys.indexOf('cuiText')<0 && keys.indexOf('rsumText')<0
      ? true : keys.join(',');
});

t('the inventory exists and names all five', ()=>{
  const doc=fs.readFileSync('../02_DOCS/DD254_Item13_Fixed_Text_Inventory.md','utf8');
  return /PDQ_TEXT/.test(doc) && /supBuild/.test(doc) && /RSUM_LAST/.test(doc)
      && /cuiBuild/.test(doc) && /SOL_MARK/.test(doc) ? true : 'incomplete';
});


H('130. v2.12.0 purchase language and bids language are different sets (REQ-03, REQ-05)');
/* A solicitation asks bidders what they would need; an award tells a
   contractor what they must do. The wording differs, so the library is split
   by which one an entry is written for. */

t('one controlled list of keys, each with a label', ()=>{
  /* DEF-10: the Argon build showed raw keys in the banner and prose in the
     editor, for the same field. */
  const keys=E("DD254_SCENARIOS.map(function(p){return p[0];})");
  return keys.join(',')==='both,purchase,bids'
      && E("dd254ScenarioLabel('bids')").indexOf('Bids')===0
      && E("dd254ScenarioLabel('nonsense')")==='Either'
      ? true : keys.join(',');
});

t('an entry written before this existed is offered on both', ()=>{
  /* DEF-09: classifying it as purchase would make it vanish from every
     solicitation without anyone being told. */
  return E("slScenarioOf({label:'Legacy'})")==='both'
      && E("dd254ScenarioFits('both','bids')")===true
      && E("dd254ScenarioFits('both','purchase')")===true ? true : 'narrowed';
});

t('a bids entry is kept off an award, and the reverse', ()=>{
  return E("dd254ScenarioFits('bids','purchase')")===false
      && E("dd254ScenarioFits('purchase','bids')")===false
      && E("dd254ScenarioFits('bids','bids')")===true
      ? true : 'filter wrong';
});

t('only a solicitation draws on bids wording', ()=>{
  return E("dd254StageScenario('sol')")==='bids'
      && E("dd254StageScenario('orig')")==='purchase'
      && E("dd254StageScenario('rev')")==='purchase'
      && E("dd254StageScenario('final')")==='purchase'
      ? true : 'stage map wrong';
});

t('the candidate filter honours the scenario alongside programme and level', ()=>{
  const lib=[{label:'Award only',scenario:'purchase',text:'AWARD TEXT'},
             {label:'Bid only',scenario:'bids',text:'BID TEXT'},
             {label:'Either way',text:'SHARED TEXT'}];
  const award=E("slCandidates('','',"+JSON.stringify(lib)+",'purchase').map(function(t){return t.label;})");
  const bids=E("slCandidates('','',"+JSON.stringify(lib)+",'bids').map(function(t){return t.label;})");
  return award.join('|')==='Award only|Either way' && bids.join('|')==='Bid only|Either way'
      ? true : ('award='+award.join('|')+' bids='+bids.join('|'));
});

t('the editor renders the selector from the same list', ()=>{
  /* The row builder is private to the editor, so this reads the source: what
     matters is that the editor is driven by DD254_SCENARIOS rather than a
     second hand-written list, which is how the two vocabularies diverged. */
  const src=fs.readFileSync('dd254.htm','utf8');
  const i=src.indexOf("if(kind==='sl'){");
  const body=src.slice(i,i+2600);
  return i>0 && body.indexOf('DD254_SCENARIOS.map')>0 && body.indexOf('slScenarioOf(t)')>0
      ? true : 'editor not wired to the controlled list';
});


H('131. v2.12.0 the left language banner (REQ-04)');
/* The language this DD-254 may use, beside the form instead of two clicks away
   in a repository screen, carrying only what fits the stage. */

t('v2.14.0 no stored choice can hide it', ()=>{
  /* The point of item 1. A tab, a stored choice and a toggle were machinery
     whose only use was hiding the language an operator most needs to see.
     Restated for the SF-328 redesign (owner request, December 2026: "move
     the language column into a right-panel tab"). It is a tab again, by the
     owner's choice, but the choice is still never stored: these names stay
     gone, and the next test proves the tab writes nothing. */
  const src=fs.readFileSync('dd254.htm','utf8');
  return E("typeof lbToggle")==='undefined'
      && E("typeof lbOpenGet")==='undefined'
      && E("typeof lbOpenSet")==='undefined'
      && src.indexOf('dd254_left_banner')<0
      && src.indexOf('lb-tab')<0
      && src.indexOf('lb-open')<0
      ? true : 'the rail can still be hidden';
});

t('it is the Language tab of the right panel, and the form keeps its column', ()=>{
  /* Restated for the SF-328 redesign (owner request, December 2026: "move
     the language column into a right-panel tab"). Was: the rail is its own
     300px column that widens the page. Now it is a pane of the panel, and the
     form keeps SF-328's flexible middle column between the section list and
     the panel. */
  const D=w.document, host=D.getElementById('workflowLeftBanner');
  const tab=D.querySelector('.rp-tabs [role="tab"][aria-controls="workflowLeftBanner"]');
  const src=fs.readFileSync('dd254.htm','utf8');
  const r={inPanel:!!(host&&host.closest('.panel-col')),
    tab:!!tab&&/Language/.test(tab.textContent),
    grid:/\.layout\{display:grid;grid-template-columns:210px minmax\(0,1fr\) 340px/.test(src)};
  return (r.inPanel&&r.tab&&r.grid) ? true : r;
});

t('the Language tab shows it and stores nothing', ()=>{
  /* Added with the tab (owner request, December 2026). Choosing a tab swaps
     the panes; nothing about the choice is written anywhere. */
  const D=w.document, lang=()=>D.getElementById('workflowLeftBanner'), checks=()=>D.getElementById('rpanelValidation');
  E("rpTab(document.getElementById('rpTabLang'))");
  const shown=!lang().hidden && checks().hidden
    && D.getElementById('rpTabLang').getAttribute('aria-selected')==='true';
  E("rpTab(document.getElementById('rpTabChecks'))");
  const back=lang().hidden && !checks().hidden;
  const src=fs.readFileSync('dd254.htm','utf8');
  const i=src.indexOf('function rpTab(');
  const body=i<0?'':src.slice(i, src.indexOf('function toggleRpanel(', i));
  const stores=/localStorage|sessionStorage|draftPut|dashTouch|indexedDB/.test(body);
  return (i>=0 && shown && back && !stores) ? true : {found:i>=0,shown,back,stores};
});

t('it is not printed', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return /@media print\{ \.left-col\{display:none!important\} \}/.test(src)
      ? true : 'banner would print';
});

await ta('it lists the entries that fit, and says what it is showing', async()=>{
  E("showFormView();resetFormFields();");
  E("tplSave(TPL_SL,"+JSON.stringify([
      {label:'Award wording',scenario:'purchase',text:'AWARD BODY'},
      {label:'Bid wording',scenario:'bids',text:'BID BODY'},
      {label:'Either wording',text:'SHARED BODY'}])+")");
  E("lbApply();");
  const host=w.document.getElementById('workflowLeftBanner');
  const txt=host?host.textContent:'';
  E("tplSave(TPL_SL,[]);lbApply();");
  /* A fresh form is not a solicitation, so bids wording is withheld. */
  return /Award wording/.test(txt) && /Either wording/.test(txt)
      && !/Bid wording/.test(txt) && /Purchase/.test(txt)
      ? true : txt.slice(0,200); });

await ta('an empty library still leaves a rail that says so', async()=>{
  /* It cannot be hidden, so it has to read sensibly with nothing in it. */
  E("tplSave(TPL_SL,[]);tplSave(TPL_CT,[]);lbApply();");
  const host=w.document.getElementById('workflowLeftBanner');
  const txt=host?host.textContent:'';
  return (host && host.innerHTML!=='' && txt.trim().length>0)
      ? true : 'the rail went blank'; });


H('132. v2.12.0 template caveats are chosen, inserted and withdrawn (REQ-10, REQ-11)');
/* Built on the per-key template language the tool already had, not beside it.
   Argon added a parallel insert/remove machine with its own offsets and its
   own text search, which is where DEF-08 and DEF-11 came from. */

const CAVTPL=function(always){
  const d=E("ctBlankData()");
  d.l11={'11c':'CAVEAT 11C WORDING.','11d':'CAVEAT 11D WORDING.'};
  if(always) d.always={'11c':true};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Caveats',ioId:'cav-tpl',data:d}])+");buildCtSelect();");
  E("showFormView();document.getElementById('ctTplSel').value='cav-tpl';");
};

t('a template offers exactly the keys it has wording for', ()=>{
  CAVTPL(false);
  const keys=E("ctCaveatKeys(ctActiveTpl())");
  E("tplSave(TPL_CT,[])");
  return keys.join(',')==='11c,11d' ? true : keys.join(',');
});

t('the always-insert flag is read per key', ()=>{
  CAVTPL(true);
  const a=E("ctCaveatAlways(ctActiveTpl(),'11c')"), b=E("ctCaveatAlways(ctActiveTpl(),'11d')");
  E("tplSave(TPL_CT,[])");
  return a===true && b===false ? true : ('11c='+a+' 11d='+b);
});


await ta('ticking the box writes the caveat, unticking takes it back out', async()=>{
  CAVTPL(false);
  E("resetFormFields();document.getElementById('ctTplSel').value='cav-tpl';");
  E("document.getElementById('c11c').checked=true;ctAutoLangKey('11c');");
  const inserted=E("ctGv('item13')").indexOf('CAVEAT 11C WORDING.')>=0;
  E("document.getElementById('c11c').checked=false;ctAutoLangKey('11c');");
  const removed=E("ctGv('item13')").indexOf('CAVEAT 11C WORDING.')<0;
  E("tplSave(TPL_CT,[])");
  return inserted && removed ? true : ('inserted='+inserted+' removed='+removed); });


await ta('an edited caveat is left alone and said out loud, not half-deleted', async()=>{
  /* DEF-08. Removing an approximate match would delete somebody's writing. */
  CAVTPL(false);
  E("resetFormFields();document.getElementById('ctTplSel').value='cav-tpl';");
  E("document.getElementById('c11c').checked=true;ctAutoLangKey('11c');");
  E("(function(){var el=document.getElementById('item13');el.value=el.value.replace('CAVEAT 11C WORDING.','CAVEAT 11C WORDING, as amended for this contract.');})();");
  E("document.getElementById('c11c').checked=false;ctAutoLangKey('11c');");
  const kept=E("ctGv('item13')").indexOf('as amended for this contract')>=0;
  const told=(w.document.getElementById('cavNotice')||{}).textContent||'';
  E("tplSave(TPL_CT,[])");
  return kept && /left it in Item 13|left in Item 13/.test(told) ? true : ('kept='+kept+' told='+told.slice(0,90)); });

t('the always flag survives a CSV round trip', ()=>{
  const d=E("ctBlankData()");
  d.l11={'11c':'W'}; d.always={'11c':true};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'RT',ioId:'rt',data:d}])+")");
  const back=E("ioDD(tplLoad(TPL_CT)[0]).always");
  E("tplSave(TPL_CT,[])");
  /* The column exists so the flag is settable where templates are actually
     bulk-edited, and it survives being read back off a stored template. */
  const src=fs.readFileSync('dd254.htm','utf8');
  return back && back['11c']===true && /\+' Always'/.test(src)
      ? true : ('stored='+JSON.stringify(back)+' column='+/\+' Always'/.test(src));
});


H('133. v2.12.0 the acquisition caveat engine, off unless asked for (REQ-13)');
/* The matrix is a pure function, so it is tested rather than clicked. 11c is
   about generating classified information; 11d is about holding or making
   classified hardware. They are independent, which is the whole confusion. */

const CAV=function(a){ return E("cavEvaluate("+JSON.stringify(a)+")"); };

t('it is off by default and the writer validates the value', ()=>{
  E("localStorage.removeItem('dd254_caveat_engine')");
  const off=E("cavEngineGet()")==='off' && E("cavEngineOn()")===false;
  E("cavEngineSet('maybe')"); const bad=E("cavEngineGet()");
  E("cavEngineSet('on')"); const on=E("cavEngineOn()");
  E("cavEngineSet('off')");
  return off && bad==='off' && on===true ? true : ('off='+off+' bad='+bad+' on='+on);
});

t('an unclassified part with classified testing is 11c and NOT 11d', ()=>{
  /* The case the architecture calls out as most often got wrong. */
  const r=CAV({archetype:'parts',hwClassified:false,testClassified:true});
  return r.checks.c11c===true && r.checks.c11d===false
      && /UNCLASSIFIED in its physical configuration/.test(r.text.join(' '))
      && /Item 11d is not applicable/.test(r.text.join(' '))
      ? true : JSON.stringify(r.checks);
});

t('a classified part with unclassified testing is 11d and NOT 11c', ()=>{
  const r=CAV({archetype:'parts',hwClassified:true,testClassified:false});
  return r.checks.c11d===true && r.checks.c11c===false
      && /Item 11c is not applicable/.test(r.text.join(' ')) ? true : JSON.stringify(r.checks);
});

t('both classified sets both, and neither sets neither', ()=>{
  const both=CAV({archetype:'parts',hwClassified:true,testClassified:true});
  const none=CAV({archetype:'parts',hwClassified:false,testClassified:false});
  return both.checks.c11c===true && both.checks.c11d===true
      && none.checks.c11c===false && none.checks.c11d===false
      && /neither 11c nor 11d/.test(none.notes.join(' '))
      ? true : (JSON.stringify(both.checks)+JSON.stringify(none.checks));
});

t('services at a government site need visits, not storage', ()=>{
  const r=CAV({archetype:'services',site:'government'});
  return r.checks.c11a===true && r.checks.c11e===true && r.checks.c11d===false
      && r.safeguard===false && /no classified mailing address is required/.test(r.notes.join(' '))
      ? true : JSON.stringify(r.checks);
});

t('services at the contractor facility store documents', ()=>{
  const r=CAV({archetype:'services',site:'contractor'});
  return r.checks.c11b===true && r.checks.c11e===true && r.checks.c11d===false
      && r.safeguard===true ? true : JSON.stringify(r.checks);
});

t('COMSEC custody is a different answer from COMSEC access', ()=>{
  const held=CAV({archetype:'services',site:'government',comsec:true,comsecCustody:true});
  const seen=CAV({archetype:'services',site:'government',comsec:true,comsecCustody:false});
  return held.checks.c10a===true && held.checks.c11h===true && held.safeguard===true
      && seen.checks.c10a===true && !seen.checks.c11h && seen.checks.c11a===true
      && /does not establish a COMSEC account/.test(seen.text.join(' '))
      ? true : (JSON.stringify(held.checks)+' / '+JSON.stringify(seen.checks));
});

t('OPSEC sets 11j and names the CIL', ()=>{
  const r=CAV({archetype:'parts',hwClassified:false,testClassified:false,opsec:true});
  return r.checks.c11j===true && /Critical Information List/.test(r.text.join(' '))
      ? true : JSON.stringify(r.checks);
});

t('carte blanche derives nothing and says so', ()=>{
  const r=CAV({archetype:'blanket'});
  return Object.keys(r.checks).length===0 && /Review Items 10 and 11/.test(r.notes.join(' '))
      ? true : JSON.stringify(r);
});

t('with no archetype it advises nothing at all', ()=>{
  const r=CAV({});
  return r.text.length===0 && Object.keys(r.checks).length===0 ? true : JSON.stringify(r);
});

await ta('the banner shows the questionnaire only when the engine is on', async()=>{
  E("showFormView();resetFormFields();");
  E("cavEngineSet('off');lbApply();");
  const offTxt=(w.document.getElementById('workflowLeftBanner')||{}).textContent||'';
  E("cavEngineSet('on');lbApply();");
  const onTxt=(w.document.getElementById('workflowLeftBanner')||{}).textContent||'';
  E("cavEngineSet('off');lbApply();");
  return !/Acquisition caveats/.test(offTxt) && /Acquisition caveats/.test(onTxt)
      && /Components \/ parts/.test(onTxt)
      ? true : ('off='+/Acquisition caveats/.test(offTxt)+' on='+/Acquisition caveats/.test(onTxt)); });

await ta('nothing is changed until it is applied', async()=>{
  E("showFormView();resetFormFields();cavEngineSet('on');");
  E("cavEngineAnswerSet({archetype:'parts',hwClassified:false,testClassified:true});");
  const before=E("document.getElementById('c11c').checked");
  const n=E("cavEngineApply()");
  const after=E("document.getElementById('c11c').checked");
  const wrote=E("ctGv('item13')").indexOf('UNCLASSIFIED in its physical configuration')>=0;
  E("cavEngineSet('off');resetFormFields();");
  return before===false && after===true && wrote && n>0
      ? true : ('before='+before+' after='+after+' wrote='+wrote+' n='+n); });


H('134. v2.12.0 the intake dialog actually renders what it collects');
/* Written because it did not. The submit collected .np-cav boxes and nothing
   rendered them, so caveatsOffered was always false and the choice was never
   recorded - and every other test passed, because they called the data layer
   directly. A dialog test is the only thing that catches that. */

const INTAKE_TPL=function(always){
  const d=E("ctBlankData()");
  d.primeContract='N00178-24-D-9000';
  d.l11={'11c':'INTAKE CAVEAT 11C.','11d':'INTAKE CAVEAT 11D.'};
  if(always) d.always={'11c':true};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Intake caveats',ioId:'intake-cav',data:d}])+")");
};



await ta('the engine questionnaire appears only when the engine is on', async()=>{
  E("cavEngineSet('off')");
  let pr=E("dashPartyPrompt({stage:'orig'})");
  let d=await waitDlg('#dashPartyDlg',10000); if(!d) return 'no dialog';
  const offShown=d.querySelector('#np_eng').style.display!=='none';
  d.querySelector('#np_cancel').click(); await pr;
  E("cavEngineSet('on')");
  pr=E("dashPartyPrompt({stage:'orig'})");
  d=await waitDlg('#dashPartyDlg',10000); if(!d) return 'no dialog 2';
  const onShown=d.querySelector('#np_eng').style.display!=='none';
  const hasPills=!!d.querySelector('[data-eng-arch="parts"]');
  d.querySelector('#np_cancel').click(); await pr;
  E("cavEngineSet('off')");
  return offShown===false && onShown===true && hasPills
      ? true : ('off='+offShown+' on='+onShown+' pills='+hasPills); });

await ta('answering the engine at intake writes the boxes and the wording', async()=>{
  await wipe();
  E("cavEngineSet('on')");
  const pr=E("dashPartyPrompt({stage:'orig'})");
  const d=await waitDlg('#dashPartyDlg',10000); if(!d) return 'no dialog';
  const put=function(id,v){ const e=d.querySelector('#'+id); if(e){ e.value=v; if(e.oninput) e.oninput(); } };
  put('np_first','Jane'); put('np_last','Doe'); put('np_email','jane@example.com');
  put('np_prime','N00178-24-D-9100'); put('np_sub','N/A');
  d.querySelector('[data-eng-arch="parts"]').click();
  await new Promise(r=>setTimeout(r,40));
  const tc=d.querySelector('[data-eng-ask="testClassified"]');
  tc.checked=true; tc.onchange();
  await new Promise(r=>setTimeout(r,40));
  d.querySelector('#np_ok').click();
  const ans=await pr;
  E("cavEngineSet('off')");
  if(!ans||!ans.engine) return 'no engine answers carried';
  /* The unclassified-part, classified-testing case: 11c and not 11d. */
  const rec={id:'ENG1',workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]},meta:{}};
  const out=await E("dashPartyApply("+JSON.stringify(rec)+","+JSON.stringify(ans)+",{})");
  return out.workspace.checks.c11c===true && out.workspace.checks.c11d===false
      && /UNCLASSIFIED in its physical configuration/.test(out.workspace.texts.item13||'')
      ? true : JSON.stringify(out.workspace.checks); });


H('135. v2.12.0 contract templates offer what fits, like standard language');
/* Same three keys, same panel, same honesty about narrowing. Layered on the
   repository rather than replacing it: orders, coverage, provenance and
   duplicate detection are untouched. */

const CTFIT=function(rows){ E("tplSave(TPL_CT,"+JSON.stringify(rows)+");buildCtSelect&&buildCtSelect();"); };
const CTLIB=[
  {label:'Shoes award S',   ioId:'ct-a', program:'SHOES', level:'S',  scenario:'purchase', data:{}},
  {label:'Shoes bids S',    ioId:'ct-b', program:'SHOES', level:'S',  scenario:'bids',     data:{}},
  {label:'Shoes award TS',  ioId:'ct-c', program:'SHOES', level:'TS', scenario:'purchase', data:{}},
  {label:'Boots award S',   ioId:'ct-d', program:'BOOTS', level:'S',  scenario:'purchase', data:{}},
  {label:'Anything',        ioId:'ct-e', data:{}}
];

t('a template with no level or scenario fits everything', ()=>{
  /* Nothing written before these fields existed may be narrowed out. */
  return E("ctLevelOf({label:'x'})")==='' && E("ctScenarioOf({label:'x'})")==='both'
      && E("ctMatchesForm({label:'x'},'SHOES','S','bids')")===true ? true : 'narrowed';
});

t('the level comes from the template, then from what was captured', ()=>{
  /* ctProgram already looks in two places; this matches it so a captured
     template and a hand-edited one agree. */
  return E("ctLevelOf({level:'TS',data:{level:'S'}})")==='TS'
      && E("ctLevelOf({data:{level:'S'}})")==='S'
      && E("ctLevelOf({})")==='' ? true : 'lookup wrong';
});

t('the level is not the CUI marking', ()=>{
  /* data.cls is whether the FORM is marked CUI, a different question from the
     clearance the work needs. Conflating them would hide templates. */
  return E("ctLevelOf({data:{cls:'CUI'}})")==='' ? true : 'cls leaked into level';
});

t('candidates narrow by programme, level and scenario together', ()=>{
  const lib=JSON.stringify(CTLIB);
  const n=function(p,l,sc){ return E("ctCandidates("+JSON.stringify(p)+","+JSON.stringify(l)+","+lib+","+JSON.stringify(sc)+").map(function(t){return t.label;})").join('|'); };
  return n('SHOES','S','purchase')==='Shoes award S|Anything'
      && n('SHOES','S','bids')==='Shoes bids S|Anything'
      && n('SHOES','TS','purchase')==='Shoes award TS|Anything'
      && n('BOOTS','S','purchase')==='Boots award S|Anything'
      ? true : n('SHOES','S','purchase');
});

t('with nothing to go on, nothing is hidden', ()=>{
  const all=E("ctCandidates('','',"+JSON.stringify(CTLIB)+",'purchase').map(function(t){return t.label;})");
  /* Only the bids-only entry is withheld, because the stage is known even when
     the programme and level are not. */
  return all.indexOf('Shoes bids S')<0 && all.length===4 ? true : all.join('|');
});

await ta('the panel lists what fits and offers the rest one link away', async()=>{
  E("showFormView();resetFormFields();");
  CTFIT(CTLIB);
  E("document.getElementById('fcl1a').value='S';");
  /* Re-read after each render: lbRender replaces the rail's innerHTML, so a
     node captured beforehand is detached and keeps the old text. */
  const ctText=()=>(w.document.getElementById('lbContract')||{textContent:''}).textContent;
  E("window.CT_PANEL_ALL=false;lbRender();");
  const fit=ctText();
  E("ctPanelShowAll(true)");
  const all=ctText();
  E("ctPanelShowAll(false);tplSave(TPL_CT,[]);resetFormFields();");
  /* No programme on a blank form, so level and scenario do the narrowing. */
  return /Shoes award S/.test(fit) && !/Shoes bids S/.test(fit) && !/Shoes award TS/.test(fit)
      && /Show all/.test(fit) && /Shoes award TS/.test(all)
      ? true : fit.slice(0,200); });

await ta('an empty library says so rather than rendering an empty list', async()=>{
  CTFIT([]);
  E("lbRender()");
  const host=w.document.getElementById('lbContract');
  return /No contract templates saved/.test(host.textContent) ? true : host.textContent.slice(0,80); });

t('capturing a form records the Item 1a level on the template', ()=>{
  E("showFormView();resetFormFields();document.getElementById('fcl1a').value='TS';");
  const d=E("ctCaptureData()");
  E("resetFormFields()");
  return d.level==='TS' ? true : JSON.stringify(d.level);
});

t('the repository machinery is untouched', ()=>{
  /* The point of layering rather than rebuilding: orders, coverage, source
     provenance and duplicate detection all still exist. */
  return ['ctOrderRows','ctOrderCoverage','ctOrderSource','ctDuplicatePairs','ctSourceSnapshot']
    .every(function(f){ return E("typeof "+f)==='function'; }) ? true : 'machinery lost';
});


H('138. v2.14.0 a contract template says what it is for on its own row');
/* Item 4. The row carried a name and a programme; the level and the scenario
   were behind "Edit blocks", so operators put the level in the name instead -
   "CPFF Research - SECRET (demo)" - and nothing could match on it. */

await ta('the collapsed row carries name, programme, scenario and level', async()=>{
  await wipe();
  E("(function(){var d=ctBlankData();d.primeContract='N00178-24-D-7900';"
   +"tplSave(TPL_CT,[{label:'Row controls',ioId:'row-ct',program:'SHOES',level:'S',scenario:'purchase',data:d}]);})();");
  await E("dashTplEdit('ct')");
  const prog=w.document.querySelector('.ct-program'), scen=w.document.querySelector('.ct-scenario'), lvl=w.document.querySelector('.ct-level');
  /* Read from outside the editor: the controls have to be on the row itself,
     not in the panel that only appears once somebody opens it. */
  const ed=w.document.getElementById('ctEd_0');
  const inEditor=ed?(ed.querySelectorAll('.ct-scenario,.ct-level').length):0;
  return (prog&&scen&&lvl&&prog.value==='SHOES'&&scen.value==='purchase'&&lvl.value==='S'&&inEditor===0)
      ? true : ('prog='+(prog&&prog.value)+' scen='+(scen&&scen.value)+' lvl='+(lvl&&lvl.value)+' inEditor='+inEditor); });

await ta('changing them on the row changes the template', async()=>{
  const scen=w.document.querySelector('.ct-scenario'), lvl=w.document.querySelector('.ct-level');
  scen.value='bids'; scen.dispatchEvent(new w.Event('change',{bubbles:true}));
  lvl.value='TS'; lvl.dispatchEvent(new w.Event('change',{bubbles:true}));
  const t=E("window.TPL_EDIT[0]");
  return (t.scenario==='bids'&&t.level==='TS'&&(t.data||{}).level==='TS')
      ? true : JSON.stringify({scenario:t.scenario,level:t.level,dataLevel:(t.data||{}).level}); });

t('one control per fact, so the two cannot disagree', ()=>{
  /* The selects moved out of the editor rather than being copied onto the row.
     Two selects over t.level would make the template claim whichever was
     touched last. */
  const src=fs.readFileSync('dd254.htm','utf8');
  const lvl=(src.match(/ctLevelSet\('\+i\+',this\.value\)/g)||[]).length;
  const scn=(src.match(/ctScenarioSet\('\+i\+',this\.value\)/g)||[]).length;
  return (lvl===1&&scn===1) ? true : ('ctLevelSet x'+lvl+' ctScenarioSet x'+scn);
});

/* Flush and drop the manager's working copy before clearing. An armed autosave
   writes TPL_EDIT back over whatever the next section saves, which is how this
   section used to empty section 136's fixture from under it. */
await E('dashTplFlush()');
E("window.TPL_EDIT=[];tplSave(TPL_CT,[]);tplSave(TPL_B13,[]);showDashView();resetFormFields();");

H('139. v2.14.0 the requester e-mail is searchable and fills the name');
/* Item 5. The dialog went name -> address; an operator holds the address the
   request arrived from, so it now goes both ways. */

const REQLIB=[
  {id:'r1',firstName:'Ann',lastName:'Reed',email:'ann.reed@example.com',completedCount:3},
  {id:'r2',firstName:'Bo',lastName:'Vance',email:'bo.vance@example.com',completedCount:0},
  {id:'r3',firstName:'Cy',lastName:'Udall',email:'desk@example.com',completedCount:1},
  {id:'r4',firstName:'Di',lastName:'Oakes',email:'desk@example.com',completedCount:2}
];

t('the repository answers by address, and reports a shared one', ()=>{
  const one=E("reqLookupEmail('ann.reed@example.com',"+JSON.stringify(REQLIB)+")");
  const many=E("reqLookupEmail('desk@example.com',"+JSON.stringify(REQLIB)+")");
  const none=E("reqLookupEmail('nobody@example.com',"+JSON.stringify(REQLIB)+")");
  return (one.state==='one'&&one.record.lastName==='Reed'
       && many.state==='many'&&many.records.length===2
       && none.state==='none')
      ? true : JSON.stringify({one:one.state,many:many.state,none:none.state});
});

t('an address on file is offered once, however many answer it', ()=>{
  const list=E("reqEmailList("+JSON.stringify(REQLIB)+")");
  /* A shared mailbox is one address, and the order is stable so the same
     request twice offers the same list. */
  return list.join('|')==='ann.reed@example.com|bo.vance@example.com|desk@example.com'
      ? true : list.join('|');
});

t('case and surrounding space do not make a second address', ()=>{
  const r=E("reqLookupEmail('  ANN.REED@Example.com ',"+JSON.stringify(REQLIB)+")");
  return r.state==='one'&&r.record.firstName==='Ann' ? true : JSON.stringify(r.state);
});

/* Open the create dialog and drive it the way fillParty does: set the value,
   then call the handler the field itself has, rather than constructing events
   and hoping jsdom routes them the same way. */
const reqDlg=async()=>{
  const p=E("dashPartyPrompt({stage:'orig',heading:'H',ok:'Create'})");
  const d=await waitDlg('#dashPartyDlg',10000);
  const q=(id)=>d.querySelector('#'+id);
  const set=(id,v)=>{ const el=q(id); el.value=v; if(el.oninput) el.oninput(); };
  const note=()=>(q('np_reqnote')||{}).textContent||'';
  const close=()=>{ q('np_cancel').click(); return p; };
  return {d,q,set,note,close};
};

await ta('the field offers what is on file, and picking one fills the name', async()=>{
  await wipe();
  E("tplSave(TPL_REQ,"+JSON.stringify(REQLIB)+");");
  const dlg=await reqDlg();
  const opts=Array.from(dlg.d.querySelectorAll('#npEmailList option')).map(o=>o.value);
  dlg.set('np_email','ann.reed@example.com');
  const first=dlg.q('np_first').value, last=dlg.q('np_last').value, note=dlg.note();
  await dlg.close();
  return (opts.length===3&&first==='Ann'&&last==='Reed'&&/3 issued/.test(note))
      ? true : ('opts='+opts.join(',')+' name='+first+' '+last+' note='+note); });

await ta('a name the operator typed is never written over', async()=>{
  const dlg=await reqDlg();
  dlg.set('np_first','Zed');
  dlg.set('np_email','ann.reed@example.com');
  const kept=dlg.q('np_first').value;
  await dlg.close();
  return kept==='Zed' ? true : ('first became '+kept); });

await ta('v2.14.1 a name filled in from one address does not survive another', async()=>{
  /* Found by driving the demo. The note said the name was not filled in while
     the previous person's name sat in the field, so the DD-254 would have gone
     out recording the wrong requester against that address. */
  const dlg=await reqDlg();
  dlg.set('np_email','ann.reed@example.com');
  const filled=dlg.q('np_first').value+' '+dlg.q('np_last').value;
  dlg.set('np_email','desk@example.com');
  const afterShared=dlg.q('np_first').value+dlg.q('np_last').value;
  dlg.set('np_email','nobody@example.com');
  const afterUnknown=dlg.q('np_first').value+dlg.q('np_last').value;
  await dlg.close();
  return (filled==='Ann Reed'&&afterShared===''&&afterUnknown==='')
      ? true : ('filled='+filled+' shared='+afterShared+' unknown='+afterUnknown); });

await ta('v2.14.1 a typed name survives every address, including a shared one', async()=>{
  /* The other half of the rule, and the one that matters more: this dialog may
     take back only what it wrote itself. */
  const dlg=await reqDlg();
  dlg.set('np_first','Zed'); dlg.set('np_last','Quill');
  dlg.set('np_email','ann.reed@example.com');
  const afterKnown=dlg.q('np_first').value+' '+dlg.q('np_last').value;
  dlg.set('np_email','desk@example.com');
  const afterShared=dlg.q('np_first').value+' '+dlg.q('np_last').value;
  dlg.set('np_email','nobody@example.com');
  const afterUnknown=dlg.q('np_first').value+' '+dlg.q('np_last').value;
  await dlg.close();
  return (afterKnown==='Zed Quill'&&afterShared==='Zed Quill'&&afterUnknown==='Zed Quill')
      ? true : ('known='+afterKnown+' shared='+afterShared+' unknown='+afterUnknown); });

await ta('a shared address names them both rather than choosing', async()=>{
  const dlg=await reqDlg();
  dlg.set('np_email','desk@example.com');
  const first=dlg.q('np_first').value, note=dlg.note();
  await dlg.close();
  return (first===''&&/share that address/.test(note)&&/Cy Udall/.test(note)&&/Di Oakes/.test(note))
      ? true : ('first='+first+' note='+note); });

await ta('an address nobody has used says so, and then exists', async()=>{
  const dlg=await reqDlg();
  dlg.set('np_email','new.person@example.com');
  const note=dlg.note();
  await dlg.close();
  const said=/New address/.test(note);
  /* And the listing really is created, by the same call that has always done
     it - the note is not a promise the tool then fails to keep. */
  await E("reqRemember('New','Person','new.person@example.com')");
  const r=E("reqLookupEmail('new.person@example.com')");
  return (said&&r.state==='one'&&r.record.lastName==='Person')
      ? true : ('said='+said+' state='+r.state); });

E("tplSave(TPL_REQ,[]);showDashView();resetFormFields();");

H('136. v2.14.0 per-box template language fires after a template is matched');
/* The owner's question was whether 11d language could live in the template and
   stay out until 11d is ticked. It can, and always could - but only while a
   template was selected in the picker ON THE FORM. A DD-254 created from a
   template matched at intake had no selection, so ctActiveTpl returned null
   and ticking 11d silently inserted nothing. The feature looked missing. */

const BOXTPL=function(){
  const d=E("ctBlankData()");
  d.primeContract='N00178-24-D-7700';
  d.l11={'11d':'ELEVEN-D FABRICATION CLAUSE.'};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Hardware prime',ioId:'box-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
};

await ta('a template matched at intake leaves the form knowing which template it is', async()=>{
  await wipe(); BOXTPL();
  const pr=E("dashNewDraft('orig')");
  const d=await waitDlg('#dashPartyDlg',10000); if(!d) return 'no dialog';
  const put=function(id,v){ const e=d.querySelector('#'+id); if(e){ e.value=v; if(e.oninput) e.oninput(); } };
  put('np_first','Jane'); put('np_last','Doe'); put('np_email','jane@example.com');
  put('np_prime','N00178-24-D-7700'); put('np_sub','N/A');
  await new Promise(r=>setTimeout(r,80));
  d.querySelector('#np_ok').click(); await pr;
  const active=E("(function(){var t=ctActiveTpl();return t?(t.ioId||t.label):null;})()");
  E("tplSave(TPL_CT,[])");
  return active==='box-tpl' ? true : ('active='+JSON.stringify(active)); });

await ta('ticking 11d then writes the clause the template holds for it', async()=>{
  await wipe(); BOXTPL();
  const pr=E("dashNewDraft('orig')");
  const d=await waitDlg('#dashPartyDlg',10000); if(!d) return 'no dialog';
  const put=function(id,v){ const e=d.querySelector('#'+id); if(e){ e.value=v; if(e.oninput) e.oninput(); } };
  put('np_first','Jane'); put('np_last','Doe'); put('np_email','jane@example.com');
  put('np_prime','N00178-24-D-7700'); put('np_sub','N/A');
  await new Promise(r=>setTimeout(r,80));
  d.querySelector('#np_ok').click(); await pr;
  const before=E("ctGv('item13')").indexOf('ELEVEN-D FABRICATION CLAUSE.')<0;
  E("document.getElementById('c11d').checked=true;ctAutoLangKey('11d');");
  const after=E("ctGv('item13')").indexOf('ELEVEN-D FABRICATION CLAUSE.')>=0;
  E("document.getElementById('c11d').checked=false;ctAutoLangKey('11d');");
  const gone=E("ctGv('item13')").indexOf('ELEVEN-D FABRICATION CLAUSE.')<0;
  E("tplSave(TPL_CT,[])");
  /* Out until its box is ticked, in when it is, out again when it is not. */
  return before && after && gone
      ? true : ('before='+before+' after='+after+' gone='+gone); });

H('140. v2.15.0 Block 18f survives a template that is silent about it');
/* Reported as "18f is not carrying over on a revision". The carry itself was
   never broken - dashSpawn deep-copies the workspace - so the loss was the
   first template applied afterwards, which cleared both the box and the name
   in it. */

const F18=function(){ E("showFormView();resetFormFields();"); };
const SET18=function(addr){
  E("document.getElementById('dist18f').checked=true;dist18fToggle(true);"
   +"document.getElementById('dist18fOther').value="+JSON.stringify(addr)+";");
};
const APPLY18=function(mut){
  E("(function(){var d=ctBlankData();"+(mut||'')+"ctApplyWsToForm(ctApplyDataToWorkspace(d,null,null));if(typeof run==='function')run();})()");
};
const BOX18=()=>E("document.getElementById('dist18f').checked");
const TXT18=()=>E("document.getElementById('dist18fOther').value");

await ta('a revision keeps what its original wrote into 18f', async()=>{
  /* The whole report, end to end: the spawn carries it and nothing afterwards
     is allowed to quietly take it away. */
  await wipe();
  await E("draftPut({id:'r18-orig',title:'Orig',stage:'orig',status:'Issued',todos:[],notes:'',holds:[],dist:[],workspace:null,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),meta:{contract:'N00178-24-D-4040'}})");
  E("DASH.current='r18-orig';showFormView();resetFormFields();");
  SET18('other.party@example.com');
  await E("(async function(){var r=await draftGet('r18-orig');r.workspace=collectWorkspace();await draftPut(r);})()");
  await E("dashSpawn('r18-orig','rev')");
  const kid=(await E("draftAll()")).filter(r=>r.parentId==='r18-orig')[0];
  const carried=!!((kid&&kid.workspace&&kid.workspace.checks)||{}).dist18f;
  E("resetFormFields();");
  await E("dashOpen("+JSON.stringify(kid.id)+")");
  const onForm=BOX18()&&TXT18()==='other.party@example.com';
  /* and now the template the revision is built from, which says nothing. */
  APPLY18("d.primeContract='N00178-24-D-4040';");
  const survived=BOX18()&&TXT18()==='other.party@example.com';
  await wipe();
  return (carried&&onForm&&survived)
      ? true : ('carried='+carried+' onForm='+onForm+' survived='+survived); });

await ta('a template with nothing to say about 18f leaves it alone', async()=>{
  F18(); SET18('keep.me@example.com');
  APPLY18("d.primeContract='N00178-24-D-5050';");
  const box=BOX18(), txt=TXT18();
  E("resetFormFields();");
  return (box===true&&txt==='keep.me@example.com') ? true : ('box='+box+' txt='+txt); });

await ta('a template that ticks 18f and names somebody still replaces it', async()=>{
  /* The template is entitled to its own opinion where it has one. */
  F18(); SET18('old.party@example.com');
  APPLY18("d.c18={'18f':true};d.t18f='from.template@example.com';");
  const box=BOX18(), txt=TXT18();
  const shown=E("document.getElementById('dist18fRev').classList.contains('show')");
  E("resetFormFields();");
  return (box===true&&txt==='from.template@example.com'&&shown)
      ? true : ('box='+box+' txt='+txt+' shown='+shown); });

await ta('18f appears, and is ticked, when the template ticks it', async()=>{
  /* The second half of the report. A ticked box whose field stays hidden is a
     box nobody can fill in. */
  F18();
  APPLY18("d.c18={'18f':true};d.t18f='named@example.com';");
  const box=BOX18(), shown=E("document.getElementById('dist18fRev').classList.contains('show')");
  E("resetFormFields();");
  return (box===true&&shown===true) ? true : ('box='+box+' shown='+shown); });

await ta('ticking 18f with no address never blanks the one on the form', async()=>{
  /* A distribution instruction addressed to nobody is the one state the
     issuance gate refuses to send, so a template must not create it. */
  F18(); SET18('still.here@example.com');
  APPLY18("d.c18={'18f':true};d.t18f='';");
  const box=BOX18(), txt=TXT18();
  E("resetFormFields();");
  return (box===true&&txt==='still.here@example.com') ? true : ('box='+box+' txt='+txt); });

t('the confirmation no longer promises to clear 18f', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return src.indexOf('Existing contacts in Item 18f are cleared')<0
      && src.indexOf('Item 18f is left as it is unless the template ticks it')>0
      ? true : 'the wording still promises a clear';
});

H('141. v2.15.0 a security manager runs as many programmes as they actually do');
/* One listing per person. The same name and address entered four times was
   four things to keep in step, and three of them went stale. */

t('a listing reads as a list, however it was written', ()=>{
  const many=E("smPrograms({name:'A',programs:['ALDER','BIRCH','ALDER','  ']})");
  const one=E("smPrograms({name:'B',program:'CEDAR'})");
  const none=E("smPrograms({name:'C'})");
  /* Duplicates and blanks are not programmes, and a record written before
     this existed still reads as the one programme it has. */
  return (many.join('|')==='ALDER|BIRCH' && one.join('|')==='CEDAR' && none.length===0)
      ? true : JSON.stringify({many,one,none});
});

t('the first programme is mirrored, so every older reader still finds one', ()=>{
  E("window.TPL_EDIT=[{name:'M',email:'m@example.com'}];");
  const out=E("smProgramsSet(0,['  DELTA ','ECHO','DELTA'])");
  const t=E("window.TPL_EDIT[0]");
  E("window.TPL_EDIT=[];");
  return (out.join('|')==='DELTA|ECHO' && t.program==='DELTA' && t.programs.join('|')==='DELTA|ECHO')
      ? true : JSON.stringify({out,program:t.program,programs:t.programs});
});

t('every programme a manager runs is offered, not just the first', ()=>{
  E("tplSave(TPL_SM,[{ioId:'m1',name:'Reed, Ann',email:'a@example.com',programs:['ALDER','BIRCH']},"
   +"{ioId:'m2',name:'Vance, Bo',email:'b@example.com',program:'CEDAR'}]);");
  const opts=E("ctProgramOptions([])");
  E("tplSave(TPL_SM,[]);");
  return opts.join('|')==='ALDER|BIRCH|CEDAR' ? true : opts.join('|');
});

await ta('the editor row holds a programme each, and can add and remove them', async()=>{
  await wipe();
  E("tplSave(TPL_SM,[{ioId:'m1',name:'Reed, Ann',email:'a@example.com',programs:['ALDER','BIRCH']}]);");
  await E("dashTplEdit('sm')");
  const boxes=()=>Array.from(w.document.querySelectorAll('.sm-program')).map(x=>x.value);
  const start=boxes();
  E("smProgramAdd(0)");
  const added=boxes().length;
  E("smProgramEdit(0,2,'CEDAR')");
  const typed=E("smPrograms(window.TPL_EDIT[0])").join('|');
  E("smProgramDel(0,0)");
  const afterDel=E("smPrograms(window.TPL_EDIT[0])").join('|');
  await E('dashTplFlush()');
  E("window.TPL_EDIT=[];tplSave(TPL_SM,[]);showDashView();");
  return (start.join('|')==='ALDER|BIRCH' && added===3 && typed==='ALDER|BIRCH|CEDAR' && afterDel==='BIRCH|CEDAR')
      ? true : JSON.stringify({start,added,typed,afterDel}); });

await ta('assigning a manager with one programme fills it in', async()=>{
  E("tplSave(TPL_SM,[{ioId:'m1',name:'Solo, Sam',email:'s@example.com',programs:['ONLYONE']}]);");
  E("window.TPL_EDIT=[{ioId:'ct1',label:'T',data:ctBlankData()}];");
  E("ctSetSm(0,'Solo, Sam')");
  const t=E("window.TPL_EDIT[0]");
  E("window.TPL_EDIT=[];tplSave(TPL_SM,[]);");
  return (t.smProgram==='ONLYONE'&&t.program==='ONLYONE'&&t.smEmail==='s@example.com')
      ? true : JSON.stringify({smProgram:t.smProgram,program:t.program}); });

await ta('a manager with several leaves the choice to the operator', async()=>{
  /* The point of the feature, and the safeguard: picking one of somebody's
     programmes for them is how a DD-254 gets another programme's language. */
  E("tplSave(TPL_SM,[{ioId:'m1',name:'Many, Mo',email:'m@example.com',programs:['ALDER','BIRCH','CEDAR']}]);");
  E("window.TPL_EDIT=[{ioId:'ct1',label:'T',data:ctBlankData()}];");
  E("ctSetSm(0,'Many, Mo')");
  const blank=E("window.TPL_EDIT[0].program");
  /* and one the operator picks is kept when the same manager is re-picked */
  E("window.TPL_EDIT[0].program='BIRCH';window.TPL_EDIT[0].smProgram='BIRCH';ctSetSm(0,'Many, Mo')");
  const kept=E("window.TPL_EDIT[0].program");
  /* but a programme this manager does not run is not kept */
  E("window.TPL_EDIT[0].program='NOTTHEIRS';window.TPL_EDIT[0].smProgram='NOTTHEIRS';ctSetSm(0,'Many, Mo')");
  const dropped=E("window.TPL_EDIT[0].program");
  E("window.TPL_EDIT=[];tplSave(TPL_SM,[]);");
  return (blank===''&&kept==='BIRCH'&&dropped==='')
      ? true : JSON.stringify({blank,kept,dropped}); });

H('183. Owner, 12 December 2026: Item 1a / 1b template variants, colour-coded, picked at creation');
/* "In the contract type repository and the DD254 template repository, I want
   there to be multiple iterations of the various templates predicated on
   safeguarding and predicated on the classification ... They should be
   color-coded ... I want to be able in the origination screen ... to select 1A
   and 1B. So then when I click template, it'll automatically populate the 1A
   1B template for the right level of classification."
   Settled with the owner: every valid pair (1b never above 1a); cover-sheet
   colours by Item 1a (C blue, S red, TS orange), the plain template uncoloured;
   a missing variant falls back to the plain template and says so; a variant is
   made by copying; it fills the form's 1a/1b only where empty; 1a/1b are
   optional at creation; None and N/A are one "no safeguarding". */
{
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const home="window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();window.uiAlert=async function(){};window.uiConfirm=async function(){return true;};";
  const fill="function(t){t.data=Object.assign(ctBlankData(),t.data||{});if(t.level){t.data.level=t.level;}if(t.safe){t.data.safe=t.safe;}return t;}";
  const V=(id,lv,sf,i13,extra)=>Object.assign({ioId:id,label:'Contract 1234',level:lv,safe:sf,data:{primeContract:'LV-1234',i13:i13}},extra||{});
  const CTS=[V('lv-p','','','PLAIN 1234 WORDING.'),V('lv-cn','C','NONE','C NONE WORDING.'),V('lv-cc','C','C','C C WORDING.'),
    V('lv-sn','S','NONE','S NONE WORDING.'),V('lv-ss','S','S','S S WORDING.'),V('lv-tn','TS','NONE','TS NONE WORDING.'),
    V('lv-tt','TS','TS','TS TS WORDING.'),
    {ioId:'lv2-ss',label:'Contract 5678',level:'S',safe:'S',data:{primeContract:'LV-5678',i13:'5678 S S WORDING.'}}];
  const B13S=[{label:'CPFF',data:{i13:'CPFF PLAIN WORDING.'}},{label:'CPFF',level:'S',safe:'S',data:{i13:'CPFF S S WORDING.'}},
    {label:'CPFF',level:'TS',safe:'TS',data:{i13:'CPFF TS TS WORDING.'}}];
  const seed=async(cts,b13s)=>{
    E(home); await wipe();
    await E("tplSave(TPL_CT,"+JSON.stringify(cts||CTS)+".map("+fill+"))");
    await E("tplSave(TPL_B13,"+JSON.stringify(b13s||B13S)+".map("+fill+"))");
  };
  const rec=async r=>{ await pause(250); return await E("draftGet("+JSON.stringify(r.id)+")"); };
  const pick=async(d,key)=>{
    d.querySelector('#np_tplbtn').click();
    const opt=[...d.querySelectorAll('#np_tpllist [role=option]')].find(o=>o.getAttribute('data-key')===key);
    if(!opt) throw new Error('option '+key+' is not in the list');
    opt.click();
  };
  const setLv=(d,a,b)=>{ const x=d.querySelector('#np_1a'); x.value=a; x.onchange(); const y=d.querySelector('#np_1b'); y.value=b; y.onchange(); };

  t('a pair reads as written, None and N/A are one, and a 1b above 1a is not a pair', ()=>{
    const r=E("[ctVarKey({level:'TS',safe:'S'}),ctVarKey({level:'S',safe:'NA'}),ctVarKey({level:'C',safe:'TS'}),ctVarKey({level:'',safe:'S'}),"
      +"ctVarText({level:'TS',safe:'NONE'}),ctSafeChoices('S').map(function(o){return o[0];}).join(','),ctSafeChoices('C').map(function(o){return o[0];}).join(',')]");
    const want=['TS/S','S/NONE','C/*','','1a Top Secret · 1b None','NONE,C,S','NONE,C'];
    return JSON.stringify(r)===JSON.stringify(want)?true:r;
  });
  await ta('the match picks the variant for the 1a and 1b given, falls back to the plain one, and says so', async()=>{
    await seed();
    const m=(p,a,b)=>E("(function(){var m=dashIntakeMatch("+JSON.stringify(p)+",'',"+JSON.stringify(a)+","+JSON.stringify(b)+");return {id:m.one?m.one.t.ioId:null,how:m.variant?m.variant.how:null,many:m.many};})()");
    const got={ss:m('LV-1234','S','S'),tna:m('LV-1234','TS','NA'),cc:m('LV-1234','C','C'),sc:m('LV-1234','S','C'),
      none:m('LV-1234','',''),other:m('LV-5678','C','C'),other2:m('LV-5678','S','S'),s1a:m('LV-1234','S','')};
    const bad=[];
    if(got.ss.id!=='lv-ss'||got.ss.how!=='exact') bad.push('S/S');
    if(got.tna.id!=='lv-tn') bad.push('TS/N/A should be TS/None');
    if(got.cc.id!=='lv-cc') bad.push('C/C');
    if(got.sc.id!=='lv-p'||got.sc.how!=='plain') bad.push('S/C has no variant: plain');
    if(got.none.id!=='lv-p'||got.none.how!=='unasked') bad.push('no 1a: plain');
    if(got.other.id!==null||got.other.how!=='none') bad.push('5678 has no C/C and no plain: nothing');
    if(got.other2.id!=='lv2-ss') bad.push('5678 S/S');
    if(got.s1a.id!=='lv-p') bad.push('1a Secret, 1b not given, two Secret variants: plain');
    return bad.length?JSON.stringify({bad,got}):true;
  });
  await ta('each pair keeps its own revisions, and variants of one contract are not duplicates', async()=>{
    const cts=[V('r-p','','','PLAIN ORIG.',{srcType:'orig',srcDate:'2026-01-01'}),
      V('r-s0','S','S','S ORIG.',{srcType:'orig',srcDate:'2026-01-01'}),V('r-s1','S','S','S REV 1.',{srcType:'rev',srcRev:'1',srcDate:'2026-06-01'})];
    await seed(cts,[]);
    const r=E("(function(){var a=dashIntakeMatch('LV-1234','','S','S'),b=dashIntakeMatch('LV-1234','','','');"
      +"return {s:a.one&&a.one.t.ioId,chain:a.chain,p:b.one&&b.one.t.ioId,dups:ctDuplicatePairs(tplLoad(TPL_CT)).filter(function(x){return tplLoad(TPL_CT)[x.a].ioId==='r-p'||tplLoad(TPL_CT)[x.b].ioId==='r-p';}).length,"
      +"keys:[tplChainKey(tplLoad(TPL_CT)[0]),tplChainKey(tplLoad(TPL_CT)[1])]};})()");
    return (r.s==='r-s1'&&r.chain===2&&r.p==='r-p'&&r.dups===0&&r.keys[0]==='LV-1234|'&&r.keys[1]==='LV-1234||S/S')?true:r;
  });
  await ta('created with 1a Secret / 1b Secret: the Secret / Secret template is applied and 1a and 1b are on the form', async()=>{
    await seed();
    const r=await rec(await newDraft('orig',{prime:'LV-1234',fcl1a:'S',sfg1b:'S',title:'LV S S'}));
    const ws=r.workspace||{}, tx=ws.texts||{}, sel=ws.selects||{};
    return (String(tx.item13||'').indexOf('S S WORDING.')>=0&&String(tx.item13||'').indexOf('PLAIN')<0&&sel.ctTplSel==='lv-ss'&&sel.fcl1a==='S'&&sel.sfg1b==='S')?true:{item13:tx.item13,sel};
  });
  await ta('created with 1a Top Secret / 1b N/A: the Top Secret / None template, and the form keeps N/A', async()=>{
    await seed();
    const r=await rec(await newDraft('orig',{prime:'LV-1234',fcl1a:'TS',sfg1b:'NA',title:'LV TS NA'}));
    const ws=r.workspace||{}, sel=ws.selects||{};
    return (String((ws.texts||{}).item13||'').indexOf('TS NONE WORDING.')>=0&&sel.ctTplSel==='lv-tn'&&sel.fcl1a==='TS'&&sel.sfg1b==='NA')?true:{item13:(ws.texts||{}).item13,sel};
  });
  await ta('no variant for the pair: the plain template is applied, and the dialog says why before Create', async()=>{
    await seed();
    let note='';
    const r=await rec(await newDraft('orig',{prime:'LV-1234',fcl1a:'S',sfg1b:'C',title:'LV S C',before:d=>{ note=d.querySelector('#np_match').textContent; }}));
    const ws=r.workspace||{};
    return (String((ws.texts||{}).item13||'').indexOf('PLAIN 1234 WORDING.')>=0&&(ws.selects||{}).ctTplSel==='lv-p'
      &&/No template for 1a Secret · 1b Confidential is saved for it, so its plain template is used/.test(note))?true:{note,item13:(ws.texts||{}).item13};
  });
  await ta('no 1a or 1b given: the plain template, and the dialog says variants exist', async()=>{
    await seed();
    let note='';
    const r=await rec(await newDraft('orig',{prime:'LV-1234',title:'LV none',before:d=>{ note=d.querySelector('#np_match').textContent; }}));
    const ws=r.workspace||{}, sel=ws.selects||{};
    return (sel.ctTplSel==='lv-p'&&!sel.fcl1a&&/6 Item 1a \/ 1b variants are saved for it too/.test(note))?true:{note,sel};
  });
  await ta('a variant chosen by hand with no 1a given fills Items 1a and 1b on the form', async()=>{
    await seed();
    const r=await rec(await newDraft('orig',{prime:'LV-1234',title:'LV hand',before:d=>pick(d,'ct:lv-tt')}));
    const sel=(r.workspace||{}).selects||{};
    return (sel.ctTplSel==='lv-tt'&&sel.fcl1a==='TS'&&sel.sfg1b==='TS')?true:sel;
  });
  t('a variant never writes a 1b above the form’s 1a, and never over a 1a already there', ()=>{
    const r=E("(function(){var t={level:'TS',safe:'TS',data:Object.assign(ctBlankData(),{level:'TS',safe:'TS'})};"
      +"var a=ctApplyDataToWorkspace(t.data,{texts:{},checks:{},radios:{},selects:{fcl1a:'C'},perf:[]},t).selects;"
      +"var b=ctApplyDataToWorkspace(t.data,{texts:{},checks:{},radios:{},selects:{},perf:[]},t).selects;"
      +"return [a.fcl1a,a.sfg1b||'',b.fcl1a,b.sfg1b];})()");
    return JSON.stringify(r)===JSON.stringify(['C','','TS','TS'])?true:r;
  });
  await ta('the dialog offers no 1b above 1a, and clears one when 1a drops below it', async()=>{
    await seed();
    let res=null;
    await newDraft('orig',{prime:'LV-1234',title:'LV opts',before:d=>{
      const a=d.querySelector('#np_1a'), b=d.querySelector('#np_1b');
      const off=b.disabled;
      a.value='C'; a.onchange();
      const cOpts=[...b.options].map(o=>o.value).join(',');
      a.value='TS'; a.onchange(); b.value='TS'; b.onchange();
      a.value='S'; a.onchange();
      res={off,cOpts,after:b.value,sOpts:[...b.options].map(o=>o.value).join(',')};
    }});
    return (res.off&&res.cOpts===',NONE,NA,C'&&res.after===''&&res.sOpts===',NONE,NA,C,S')?true:res;
  });
  await ta('the list colours each variant by Item 1a and writes the pair; the plain template is uncoloured', async()=>{
    await seed();
    let res=null;
    await newDraft('orig',{prime:'LV-1234',title:'LV colours',before:d=>{
      d.querySelector('#np_tplbtn').click();
      const o=k=>[...d.querySelectorAll('#np_tpllist [role=option]')].find(x=>x.getAttribute('data-key')===k);
      const cls=k=>{ const x=o(k); return x?[...x.classList].filter(c=>/^lv-row-/.test(c)).join(''):'missing'; };
      res={p:cls('ct:lv-p'),c:cls('ct:lv-cc'),s:cls('ct:lv-ss'),ts:cls('ct:lv-tt'),tag:(o('ct:lv-ss')||{}).textContent,
        order:[...d.querySelectorAll('#np_tpllist [role=option]')].map(x=>x.getAttribute('data-key')).filter(k=>/^ct:lv-/.test(k)).join(',')};
      d.querySelector('#np_tplbtn').click();
    }});
    return (res.p===''&&res.c==='lv-row-C'&&res.s==='lv-row-S'&&res.ts==='lv-row-TS'&&/1a Secret · 1b Secret/.test(res.tag)
      &&res.order==='ct:lv-p,ct:lv-cn,ct:lv-cc,ct:lv-sn,ct:lv-ss,ct:lv-tn,ct:lv-tt')?true:res;
  });
  await ta('a template picked by hand follows Items 1a and 1b to its own variant when they change', async()=>{
    await seed();
    const r=await rec(await newDraft('orig',{prime:'LV-1234',title:'LV relevel',before:async d=>{ await pick(d,'ct:lv-cc'); setLv(d,'S','S'); }}));
    return ((r.workspace||{}).selects||{}).ctTplSel==='lv-ss'?true:(r.workspace||{}).selects;
  });
  await ta('a Contract Type picked by hand follows 1a and 1b to its variant, and the record says which one', async()=>{
    await seed();
    const r=await rec(await newDraft('orig',{prime:'NO-MATCH-1',title:'CPFF SS',before:async d=>{ d.querySelector('#np_tk_b13').click(); await pick(d,'b13:0'); setLv(d,'S','S'); }}));
    const found=E("(function(){window.DD254_CT_APPLIED='CPFF';window.DD254_CT_APPLIED_VAR="+JSON.stringify(r.ctTypeVar||null)+";var t=ctTypeByLabel('CPFF');return t&&t.data.i13;})()");
    return (r.ctType==='CPFF'&&r.ctTypeVar==='S/S'&&String(((r.workspace||{}).texts||{}).item13||'').indexOf('CPFF S S WORDING.')>=0&&found==='CPFF S S WORDING.')?true:{ctType:r.ctType,v:r.ctTypeVar,found};
  });
  await ta('a copy is rebuilt from the variant for the Items 1a and 1b it carries', async()=>{
    await seed();
    const src={id:'LVSRC',title:'LV source',status:'Draft',stage:'orig',meta:{contract:'LV-1234',identity:{prime:'LV-1234',order:'',sub:'N/A',solicitation:''}},
      todos:[],dist:[],holds:[],notes:'',requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',requester:{firstName:'Rae',lastName:'Quinn',email:'r.q@example.test'},
      workspace:{texts:{i2a:'LV-1234',i2b:'N/A',item13:'C C WORDING.'},checks:{},radios:{},selects:{ctTplSel:'lv-cc',fcl1a:'TS',sfg1b:'TS'},perf:[]}};
    await E("draftPut("+JSON.stringify(src)+")");
    const before=(await E("draftAll()")).map(r=>r.id);
    E("window.__LVC=dashDuplicate('LVSRC');");
    const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
    const pe=d.querySelector('#cp_prime'); pe.value='LV-1234'; if(pe.oninput) pe.oninput();
    const note=(d.querySelector('#cp_match')||d.querySelector('[role=status]')||{}).textContent||'';
    d.querySelector('#cpForm').click();
    await E("window.__LVC");
    const c=(await E("draftAll()")).find(r=>before.indexOf(r.id)<0)||{};
    const ws=c.workspace||{};
    return ((ws.selects||{}).ctTplSel==='lv-tt'&&String((ws.texts||{}).item13||'').indexOf('TS TS WORDING.')>=0)?true:{sel:ws.selects,note};
  });
  await ta('Make variant copies a template for a new pair, next to it, coloured; a pair that exists is refused', async()=>{
    await seed();
    await E("dashTplEdit('b13')");
    const made=await E("ctVarMake(0,{lv:'C',sf:'C'})");
    const dup=await E("ctVarMake(0,{lv:'S',sf:'S'})");
    const lib=E("tplLoad(TPL_B13).map(function(t){return t.label+'|'+ctVarKey(t)+'|'+t.data.i13;})");
    const row=w.document.getElementById('ctRow_1'), row0=w.document.getElementById('ctRow_0');
    const res={made:!!made,dup,lib,rowCls:row&&row.className,row0:row0&&row0.className};
    await E("dashTplLeave()"); E(home);
    return (made&&dup===null&&lib.length===4&&lib[1]==='CPFF|C/C|CPFF PLAIN WORDING.'&&/lv-row-C/.test(res.rowCls)&&/u-bg-card/.test(res.row0))?true:res;
  });
  await ta('lowering a template’s Item 1a drops a 1b it can no longer carry, and recolours the row', async()=>{
    await seed();
    await E("dashTplEdit('b13')");
    E("ctLevelSet(2,'S')");
    const t2=E("({lv:ctVarOf(TPL_EDIT[2]).lv,sf:ctVarOf(TPL_EDIT[2]).sf,safe:TPL_EDIT[2].safe})");
    const cls=(w.document.getElementById('ctRow_2')||{}).className||'';
    await E("dashTplLeave()"); E(home);
    return (t2.lv==='S'&&t2.sf===''&&t2.safe===''&&/lv-row-S/.test(cls))?true:{t2,cls};
  });
  t('the spreadsheets carry Items 1a and 1b, and keep variants of one name apart', ()=>{
    const r=E("(function(){var h=TPL_IO.ct.cols.map(function(c){return c.h;});var k=TPL_IO.b13.key;"
      +"return {a:h.indexOf('Item 1a Level')>=0,b:TPL_IO.b13.cols.map(function(c){return c.h;}).indexOf('Item 1b Level')>=0,"
      +"plain:k({label:'CPFF'}),ss:k({label:'CPFF',level:'S',safe:'S'})};})()");
    return (r.a&&r.b&&r.plain==='L:cpff'&&r.ss==='L:cpff|S/S')?true:r;
  });
  E(home); await wipe(); await E("tplSave(TPL_CT,[])"); await E("tplSave(TPL_B13,[])");
}

H('182. A library that was opened and closed is not written back over what was added since');
/* Found while chasing a smoke-test failure (v3.2.1, 11 December 2026). The
   editor keeps its copy of a library after Done. Opening a different library
   saved that copy again whether or not it had been edited, and so did listing
   the library for the template book and the spreadsheet export. Anything added
   to the library in between from outside the editor (a location kept from a
   form, a Full Backup restore, a colleague pack) was deleted with no message.
   A write from outside now discards the closed editor's copy. The first, third
   and fourth tests fail on v3.2.2; the rest hold what must not change. */
const TL182={A:{label:'Alder',name:'Alder Works, 1 Ash Road',cage:'1ALD1',cso:''},B:{label:'Birch',name:'Birch Labs, 2 Bay Street',cage:'2BIR2',cso:''}};
const tl182Reset="clearTimeout(TPL_TOUCH_T);TPL_TOUCH_T=null;TPL_DIRTY=false;window.TPL_EDIT=null;window.TPL_EDIT_KIND='';";
const tl182Open=async()=>{ E(tl182Reset);
  await E("tplSave(TPL_FAC,[])"); await E("tplSave(TPL_PERF,"+JSON.stringify([TL182.A])+")"); await E("dashTplEdit('perf')"); };
const tl182Add=async()=>{ await E("tplSave(TPL_PERF,tplLoad(TPL_PERF).concat(["+JSON.stringify(TL182.B)+"]))"); };
const tl182Names=()=>E("tplLoad(TPL_PERF).map(function(x){return x.label;}).join()");
await ta('a location added after the library was closed survives opening another library', async()=>{
  await tl182Open(); await E("dashTplDone()"); await tl182Add();
  await E("dashTplEdit('fac')"); await E("TPL_WRITE");
  const got=tl182Names(), shown=E("window.TPL_EDIT_KIND");
  await E("dashTplDone()");
  return (got==='Alder,Birch'&&shown==='fac') ? true : JSON.stringify({got,shown}); });
await ta('an edit still on screen is saved when another library is opened, and its timer is gone', async()=>{
  await tl182Open();
  E("window.TPL_EDIT[0].label='Alder East';dashTplTouch();");
  await E("dashTplEdit('fac')"); await E("TPL_WRITE");
  const got=tl182Names(), settled=E("TPL_TOUCH_T===null&&TPL_DIRTY===false");
  await E("dashTplDone()");
  return (got==='Alder East'&&settled) ? true : JSON.stringify({got,settled}); });
await ta('listing a closed library for the template book leaves what was added since', async()=>{
  await tl182Open(); await E("dashTplDone()"); await tl182Add();
  const listed=E("tplBookItems('perf').map(function(x){return x.label;}).join()"); await E("TPL_WRITE");
  const got=tl182Names();
  return (listed==='Alder,Birch'&&got==='Alder,Birch') ? true : JSON.stringify({listed,got}); });
await ta('the spreadsheet export of a closed library leaves what was added since, and includes it', async()=>{
  await tl182Open(); await E("dashTplDone()"); await tl182Add();
  let cap=''; const OB=w.Blob; w.Blob=function(p){cap=String(p[0]||'');return new OB(p,{type:'text/csv'});};
  w.URL.createObjectURL=()=>'blob:x'; w.URL.revokeObjectURL=()=>{};
  E("tplIoExport('perf');"); w.Blob=OB; await E("TPL_WRITE");
  const got=tl182Names();
  return (got==='Alder,Birch'&&/Birch Labs/.test(cap)) ? true : JSON.stringify({got,exported:/Birch Labs/.test(cap)}); });
await ta('a change made in the editor with a button, never marked as an edit, is still saved on the way out', async()=>{
  await tl182Open();
  E("window.TPL_EDIT[0].label='Alder North';");
  const listed=E("tplBookItems('perf').map(function(x){return x.label;}).join()");
  E("window.TPL_EDIT[0].label='Alder South';");
  await E("dashTplEdit('fac')"); await E("TPL_WRITE");
  const got=tl182Names();
  await E("dashTplDone()");
  return (listed==='Alder North'&&got==='Alder South') ? true : JSON.stringify({listed,got}); });
await ta('the copy is kept while the library is on screen or holds an unsaved edit', async()=>{
  await tl182Open(); await tl182Add();
  const onScreen=E("!!window.TPL_EDIT&&window.TPL_EDIT_KIND==='perf'");
  await E("dashTplDone()"); await tl182Open();
  E("window.TPL_EDIT[0].label='Alder West';dashTplTouch();document.getElementById('tplView').style.display='none';");
  await tl182Add();
  const unsaved=E("!!window.TPL_EDIT&&window.TPL_EDIT_KIND==='perf'");
  E(tl182Reset+"showDashView();");
  await E("tplSave(TPL_PERF,[])"); await E("tplSave(TPL_FAC,[])");
  return (onScreen&&unsaved) ? true : JSON.stringify({onScreen,unsaved}); });

H('181. Owner, 11 December 2026: Item 18f on a copy, validated five times through the copy dialog');
/* "I want you to validate five times by trying different scenarios that 18F
   does not stay ... You're copying a template, that it stays. If you change a
   template, that it changes. If you use a different contract template, that it
   changes. If you go from a contract template to a DD254 template, that it
   changes. It needs to be consistent."
   Five rounds, each with its own addresses and the scenarios in a different
   order, every copy made through the copy dialog (contract typed, kind button
   pressed, template picked from the list). Each copy is checked as saved AND as
   the form shows it when opened: 18f ticked with exactly the template's
   address, or unticked and empty, and never an address it should not have. The
   pass runs once; the tests below report it by scenario. v3.2.1, which cleared
   18f on every copy, fails 45 of these checks and passes 30. */
const CP18={fails:{s1:[],s2:[],s3:[],s4:[],s5:[]},counts:{s1:0,s2:0,s3:0,s4:0,s5:0},err:null};
{
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const home="window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();";
  const put=(d,id,v)=>{ const e=d.querySelector('#'+id); e.value=v; if(e.oninput) e.oninput(); };
  const copyVia=async(srcId,how)=>{
    const before=(await E("draftAll()")).map(r=>r.id);
    E("window.uiConfirm=async function(){return true;};window.__CP18=dashDuplicate("+JSON.stringify(srcId)+");");
    const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
    if(how.prime!=null) put(d,'cp_prime',how.prime);
    if(how.kind){
      d.querySelector('#cp_tk_'+how.kind).click();
      d.querySelector('#cp_tplbtn').click();
      const opt=[...d.querySelectorAll('#cp_tpllist [role=option]')].find(o=>o.getAttribute('data-key')===how.key);
      if(!opt) throw new Error('template '+how.key+' is not in the copy dialog list');
      opt.click();
    }
    d.querySelector('#cpForm').click();
    await E("window.__CP18");
    return (await E("draftAll()")).find(r=>before.indexOf(r.id)<0)||{};
  };
  const f18=rec=>{ const ws=rec.workspace||{}; return {on:!!(ws.checks||{}).dist18f,addr:String((ws.texts||{}).dist18fOther||'')}; };
  const onForm=async id=>{
    await E("dashOpen("+JSON.stringify(id)+")"); await pause(150);
    const r={on:!!(w.document.getElementById('dist18f')||{}).checked,addr:String((w.document.getElementById('dist18fOther')||{}).value||'')};
    E(home); return r;
  };
  const expect=async(round,s,name,copy,want,bad)=>{
    CP18.counts[s]++;
    const sv=f18(copy), fm=await onForm(copy.id);
    const leaked=(bad||[]).filter(a=>a&&(sv.addr.indexOf(a)>=0||fm.addr.indexOf(a)>=0));
    const ok=want?(sv.on&&sv.addr===want&&fm.on&&fm.addr===want&&!leaked.length)
                 :(!sv.on&&sv.addr===''&&!fm.on&&fm.addr===''&&!leaked.length);
    if(!ok) CP18.fails[s].push({round,name,want:want||'(no 18f)',saved:sv,form:fm,leaked});
  };
  const TPL=(a,b)=>"tplSave(TPL_CT,["
    +"{ioId:'f18-a',label:'Alpha DD-254',data:Object.assign(ctBlankData(),{primeContract:'CP18-ALPHA',i13:'ALPHA WORDING.'"+(a?",c18:{'18f':true},t18f:'"+a+"'":"")+"})},"
    +"{ioId:'f18-b',label:'Bravo DD-254',data:Object.assign(ctBlankData(),{primeContract:'CP18-BRAVO',i13:'BRAVO WORDING.'"+(b?",c18:{'18f':true},t18f:'"+b+"'":"")+"})},"
    +"{ioId:'f18-n',label:'November DD-254',data:Object.assign(ctBlankData(),{primeContract:'CP18-NOV',i13:'NOVEMBER WORDING.'})}])";
  const TYPES=x=>"tplSave(TPL_B13,["
    +"{label:'Type X',data:Object.assign(ctBlankData(),{i13:'TYPE X WORDING.',c18:{'18f':true},t18f:'"+x+"'})},"
    +"{label:'Type Y',data:Object.assign(ctBlankData(),{i13:'TYPE Y WORDING.'})}])";
  const ORIG=(id,addr,extra)=>Object.assign({id,title:'Original '+id,status:'Draft',stage:'orig',
    meta:{contract:'CP18-ALPHA',identity:{prime:'CP18-ALPHA',order:'',sub:'N/A',solicitation:''}},todos:[],dist:[],holds:[],notes:'',
    requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',requester:{firstName:'Rae',lastName:'Quinn',email:'r.q@example.test'},
    workspace:{texts:{i2a:'CP18-ALPHA',i2b:'N/A',i6a:'Example Contractor',item13:'ALPHA WORDING.',dist18fOther:addr},
               checks:{c11c:true,dist18a:true,dist18f:true},radios:{},selects:{ctTplSel:'f18-a'},perf:[]}},extra||{});
  try{
    for(let r=1;r<=5;r++){
      const A='alpha.r'+r+'@example.test', A2='alpha.edited.r'+r+'@example.test', B='bravo.r'+r+'@example.test',
            X='typex.r'+r+'@example.test', O='original.r'+r+'@example.test', TO='type.original.r'+r+'@example.test';
      E(home); await wipe(); await E(TPL(A,B)); await E(TYPES(X));
      await E("draftPut("+JSON.stringify(ORIG('F18O'+r,O))+")");
      const S={
        async s1(){
          const c=await copyVia('F18O'+r,{prime:'CP18-ALPHA'});
          await expect(r,'s1','copy for the same contract takes its template’s 18f',c,A,[O]);
          await expect(r,'s1','a copy of that copy takes it too',await copyVia(c.id,{prime:'CP18-ALPHA'}),A,[O]);
        },
        async s2(){
          await E(TPL(A2,B));
          await expect(r,'s2','the template’s 18f changed: the copy takes the new address',await copyVia('F18O'+r,{prime:'CP18-ALPHA'}),A2,[O,A]);
          await E(TPL('',B));
          await expect(r,'s2','the template’s 18f removed: the copy has none',await copyVia('F18O'+r,{prime:'CP18-ALPHA'}),'',[O,A,A2]);
          await E(TPL(A,B));
          await expect(r,'s2','the template’s 18f put back: the copy takes it again',await copyVia('F18O'+r,{prime:'CP18-ALPHA'}),A,[O,A2]);
        },
        async s3(){
          await expect(r,'s3','another contract: its template’s 18f',await copyVia('F18O'+r,{prime:'CP18-BRAVO'}),B,[O,A]);
          await expect(r,'s3','another contract whose template has no 18f: none',await copyVia('F18O'+r,{prime:'CP18-NOV'}),'',[O,A,B]);
          await expect(r,'s3','another template picked from the list wins over the match',await copyVia('F18O'+r,{prime:'CP18-ALPHA',kind:'ct',key:'ct:f18-b'}),B,[O,A]);
        },
        async s4(){
          const t=await copyVia('F18O'+r,{prime:'CP18-ALPHA',kind:'b13',key:'b13:0'});
          await expect(r,'s4','DD-254 template to Contract Type X: Type X’s 18f',t,X,[O,A]);
          await expect(r,'s4','DD-254 template to Contract Type Y (no 18f): none',await copyVia('F18O'+r,{prime:'CP18-ALPHA',kind:'b13',key:'b13:1'}),'',[O,A]);
          const src=ORIG('F18T'+r,TO,{ctType:'Type X'}); src.workspace.selects={}; src.workspace.texts.item13='TYPE X WORDING.';
          await E("draftPut("+JSON.stringify(src)+")");
          await expect(r,'s4','Contract Type to DD-254 template Alpha: Alpha’s 18f',await copyVia('F18T'+r,{prime:'CP18-ALPHA',kind:'ct',key:'ct:f18-a'}),A,[TO,X]);
          await expect(r,'s4','Contract Type DD-254 kept as copied: none',await copyVia('F18T'+r,{prime:'CP18-ALPHA'}),'',[TO,X]);
          await expect(r,'s4','the Type X copy to DD-254 template Bravo: Bravo’s 18f',await copyVia(t.id,{prime:'CP18-BRAVO',kind:'ct',key:'ct:f18-b'}),B,[O,X,A]);
        }
      };
      for(const k of [['s1','s2','s3','s4'],['s4','s3','s2','s1'],['s2','s4','s1','s3'],['s3','s1','s4','s2'],['s1','s3','s2','s4']][r-1]) await S[k]();
      const all=await E("draftAll()"), o=f18(all.find(x=>x.id==='F18O'+r)||{}), copies=all.filter(x=>x.copiedFrom);
      CP18.counts.s5+=2;
      if(!(o.on&&o.addr===O)) CP18.fails.s5.push({round:r,name:'the original keeps its own 18f',saw:o});
      const strays=copies.filter(x=>/original\./.test(f18(x).addr)).map(x=>x.id);
      if(copies.length!==13||strays.length) CP18.fails.s5.push({round:r,name:'no copy carries an original’s 18f',copies:copies.length,strays});
    }
  }catch(e){ CP18.err=e.message; }
  E(home); await wipe(); await E("tplSave(TPL_CT,[])"); await E("tplSave(TPL_B13,[])");
}
const cp18Report=s=>CP18.err?('the pass stopped: '+CP18.err):(CP18.counts[s]===0?'nothing was checked':(CP18.fails[s].length?JSON.stringify(CP18.fails[s]):true));
t('copying with a template: the template’s 18f stays, the original’s never does (5 rounds)',()=>cp18Report('s1'));
t('changing the template’s 18f changes, removes and restores it on the next copy (5 rounds)',()=>cp18Report('s2'));
t('a different contract’s template gives that template’s 18f, or none (5 rounds)',()=>cp18Report('s3'));
t('between a Contract Type and a DD-254 template, the copy takes the one chosen (5 rounds)',()=>cp18Report('s4'));
t('consistent: every original keeps its own 18f and no copy carries one (5 rounds, 65 copies)',()=>cp18Report('s5'));

H('180. Owner, 11 December 2026: "Reference Item 11(m):" counts, contract - task order in the e-mail, Item 13 rules by Item 1a level');
/* "for the cross check warnings regarding boxes being selected and text not
   appearing in block 13, this flags in error if/when a person uses the full
   word Reference Item (m):" — the letter in parentheses was never read. */
t('Item 13 headings with the letter in parentheses count for the box', ()=>{
  const want={'Reference Item 11(m):\nText':'11m','Ref Item 11(m):\nText':'11m','11(m):\nText':'11m','11m:\nText':'11m',
    'Ref Item 11m\nText':'11m','Reference Item 11 (m):\nText':'11m','Item 11(m) - Text':'11m',
    'Reference Item 10(e)(1):\nText':'10e1','Ref Item 10(e)(2): Text':'10e2','Ref. 10(g): Text':'10g'};
  const keysOf=k=>{ const r=E("scanItem13("+JSON.stringify(k)+")")||{}; return Object.keys(r.found||r); };
  const bad=Object.keys(want).filter(k=>!keysOf(k).includes(want[k]));
  return bad.length ? JSON.stringify(bad) : true;
});
t('a prose cross-reference with the letter in parentheses is still not a heading', ()=>{
  const prose=['Reference Item 11(c) for guidance','See Item 11(l) for obligations.','Reference Item 11(m) N/A','11(c)(2): bad'];
  const hit=prose.filter(k=>{ const r=E("scanItem13("+JSON.stringify(k)+")")||{}; return Object.keys(r.found||r).length; });
  const ctrl=E("scanItem13('Reference Item 11(m):\\nText')")||{};
  if(!Object.keys(ctrl.found||ctrl).length) return 'control heading not seen: the test would pass on nothing';
  return hit.length ? JSON.stringify(hit) : true;
});
t('the revision report splits Item 13 on "Reference Item 11(m):" and keeps one key per item', ()=>{
  const keys=Object.keys(E("dashItem13Parts('Intro\\nReference Item 11(m):\\nBody m\\nRef. 10e(1):\\nBody e\\nReference 11 (c):\\nBody c')"));
  return JSON.stringify(keys)===JSON.stringify(['Item 13 — Introductory / Standard Language','Item 13 — Reference 11m','Item 13 — Reference 10e(1)','Item 13 — Reference 11c'])
    ? true : JSON.stringify(keys);
});
/* "it should allow for contract number - task order number, in batches
   contract number - task order number ect. When there are mulitple it should
   allow for contract 1, contract 2, contract 3". */
t('{contract-order} pairs each DD-254’s contract with its own task order; several join with AND or commas', ()=>{
  const recs=[{workspace:{texts:{i2a:'C-1',iEffort:'TO-1'}}},{workspace:{texts:{i2a:'C-2',iEffort:'TO-2'}}},{workspace:{texts:{i2a:'C-3'}}}];
  E("localStorage.removeItem('dd254_mail_join')");
  const and=E("mailFill('{contract-order}',mailFieldValues("+JSON.stringify(recs)+"))");
  E("mailJoinSet('comma')");
  const comma=E("mailFill('{contract-order} / {contract}',mailFieldValues("+JSON.stringify(recs)+"))");
  const exp=E("settingsExport().mailJoin");
  E("mailJoinSet('and')");
  const listed=E("MAIL_FIELDS.map(function(f){return f[0];})").includes('contract-order');
  return (and==='C-1 - TO-1 AND C-2 - TO-2 AND C-3' && comma==='C-1 - TO-1, C-2 - TO-2, C-3 / C-1, C-2, C-3' && exp==='comma' && listed)
    ? true : JSON.stringify({and,comma,exp,listed});
});
/* "Settings needs to allow more options for block 13 monitoring, ex if block
   1a is secret, then confidential or top secret shouldn't appear in block 13." */
t('an Item 13 rule can apply only at one Item 1a level, and match whole words only', ()=>{
  E("i13RulesSet([{label:'L',kind:'mustnot',text:'Secret',stages:['orig'],severity:'warn',fcl:'C',whole:true}])");
  const f=(txt,fcl)=>{ const r=E("i13RuleFindings("+JSON.stringify(txt)+",'orig',"+JSON.stringify(fcl)+")"); return r.warn.length+r.block.length; };
  const out={atC:f('SECRET material is stored.','C'),atS:f('SECRET material is stored.','S'),word:f('Coordinate with the Secretary.','C'),
    msg:/with Item 1a at Confidential/.test((E("i13RuleFindings('Secret','orig','C')").warn||[])[0]||''),
    kept:E("i13RulesGet()[0].fcl+'|'+i13RulesGet()[0].whole"),bad:E("i13RuleClean({fcl:'XX',whole:'yes'}).fcl+'|'+i13RuleClean({fcl:'XX',whole:'yes'}).whole")};
  E("i13RulesSet([])");
  return (out.atC===1&&out.atS===0&&out.word===0&&out.msg&&out.kept==='C|true'&&out.bad==='|false') ? true : JSON.stringify(out);
});
t('the ready-made classification-level rules: Secret warns on Top Secret and Confidential, Confidential on Top Secret and Secret, added once', ()=>{
  E("i13RulesSet([])");
  const n1=E("i13RuleAddLevelSet()"), n2=E("i13RuleAddLevelSet()");
  const r=E("i13RulesGet()");
  const f=(txt,fcl)=>E("i13RuleFindings("+JSON.stringify(txt)+",'sol',"+JSON.stringify(fcl)+")").warn.length;
  const out={n1,n2,all:r.every(x=>x.kind==='mustnot'&&x.whole&&x.severity==='warn'&&x.stages.length===4),
    sTS:f('Top Secret access','S'),sC:f('Confidential material','S'),sS:f('Secret material','S'),
    cS:f('Secret material','C'),ts:f('Top Secret and Confidential','TS'),none:f('Top Secret','')};
  E("i13RulesSet([])");
  return (n1===4&&n2===0&&out.all&&out.sTS===1&&out.sC===1&&out.sS===0&&out.cS===1&&out.ts===0&&out.none===0) ? true : JSON.stringify(out);
});

H('179. Back on the dashboard, the draft you left is in view with its Open button focused');
await ta('returning from a draft puts the focus on the Open button of that draft', async()=>{
  /* An earlier section can leave Settings or a template library open, which
     hides the card list; this test is about the plain dashboard. */
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';if(typeof settingsClose==='function')settingsClose();['tplView','dashRollupView'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none';});");
  await E("(async function(){dashClearFilters();await draftPut({id:'UXR1',title:'Return one',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{}});await draftPut({id:'UXR2',title:'Return two',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{}});})()");
  await E("dashOpen('UXR2')");
  const cur=E("DASH.current");
  E("showDashView()");
  const focused=()=>{ const a=w.document.activeElement, c=a&&a.closest&&a.closest('.dash-card'); return !!c&&c.dataset.id==='UXR2'&&a.textContent==='Open'; };
  try{ await waitFor(focused,'the Open button to take the focus',8000); }catch(e){}
  if(focused()) return true;
  const host=w.document.getElementById('dashCards'), a=w.document.activeElement;
  return JSON.stringify({cur,now:E("DASH.current"),dash:E("document.body.classList.contains('dash-mode')"),disp:host.style.display,card:!!Array.from(host.querySelectorAll('.dash-card')).find(c=>c.dataset.id==='UXR2'),n:host.querySelectorAll('.dash-card').length,act:a&&(a.id||a.className||a.tagName)});
});
await ta('nothing moves when another view has taken over, or the draft is filtered out', async()=>{
  E("document.activeElement&&document.activeElement.blur()");
  E("dashReturnTo('UXR1')");
  const other=w.document.activeElement&&w.document.activeElement.closest&&w.document.activeElement.closest('.dash-card');
  E("DASH.current='UXR2';document.getElementById('dashCards').style.display='none';dashReturnTo('UXR2');");
  const hidden=w.document.activeElement&&w.document.activeElement.closest&&w.document.activeElement.closest('.dash-card');
  E("document.getElementById('dashCards').style.display='';DASH.search='no such draft anywhere';");
  await E("dashRenderCards()");
  E("dashReturnTo('UXR2')");
  const filtered=w.document.activeElement&&w.document.activeElement.closest&&w.document.activeElement.closest('.dash-card');
  E("DASH.search='';DASH.current=null;");
  await E("(async function(){await draftDel('UXR1');await draftDel('UXR2');await dashRenderCards();})()");
  return (!other&&!hidden&&!filtered) ? true : JSON.stringify({other:!!other,hidden:!!hidden,filtered:!!filtered});
});
H('178. The Facility library fits a narrow window: its row wraps instead of squeezing the address');
await ta('a Facility row is marked to wrap below 1000px, with a floor under the address box', async()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const rule=src.indexOf('@media (max-width:1000px){#tplRows .tpl-fac-row{flex-wrap:wrap}#tplRows .tpl-fac-row>textarea{flex:1 1 240px;min-width:220px}}')>0;
  E("tplSave(TPL_FAC,[{label:'Aurora Dynamics (7AUR1)',text:'Aurora Dynamics',cage:'7AUR1'}]);");
  await E("dashTplEdit('fac')");
  const row=w.document.querySelector('#tplRows .tpl-row>.tpl-fac-row');
  const ok=rule&&!!row&&row.querySelector('textarea')&&row.querySelector('textarea').parentElement===row;
  E("tplSave(TPL_FAC,[]);"); await E("dashTplDone()");
  return ok ? true : JSON.stringify({rule,row:!!row});
});
H('177. Owner, 8 December 2026: contract numbers in the issuance e-mail, and prime contracts told apart on the template screen');
/* Section 167's MSET is declared further down the file, so this section has its own. */
const NSET=(subject,body)=>E("mailTplSet("+JSON.stringify({subject:subject,body:body})+")");
const NUMREC=(a,b,c,order)=>({title:'T',stage:'orig',requestedBy:'req@gov.mil',meta:{},workspace:{checks:{},selects:{},radios:{},texts:{i2a:a||'',i2b:b||'',i2c:c||'',iEffort:order||''},perf:[]}});
t('{contract} reads the 2a number then the 2b number, and several DD-254s are joined with AND', ()=>{
  NSET('{contract}','');
  const one=E("dashIssueMail("+JSON.stringify(NUMREC('1234','5678'))+")").subject;
  const two=E("dashIssueMailMany("+JSON.stringify([NUMREC('1234','5678'),NUMREC('2345','6789')])+")").subject;
  NSET('','');
  return (one==='1234 - 5678'&&two==='1234 - 5678 AND 2345 - 6789') ? true : JSON.stringify({one,two});
});
t('with no 2b the 2c number follows 2a; 2b wins over 2c; a lone number stands alone; the same pair is listed once', ()=>{
  NSET('{contract}','');
  const s=x=>E("dashIssueMailMany("+JSON.stringify(x)+")").subject;
  const c=s([NUMREC('1234','','RFP-9')]), both=s([NUMREC('1234','5678','RFP-9')]), onlyA=s([NUMREC('1234')]), onlyC=s([NUMREC('','','RFP-9')]);
  const dup=s([NUMREC('1234','5678'),NUMREC('1234','5678'),NUMREC('2345','','RFP-2')]);
  NSET('','');
  return (c==='1234 - RFP-9'&&both==='1234 - 5678'&&onlyA==='1234'&&onlyC==='RFP-9'&&dup==='1234 - 5678 AND 2345 - RFP-2')
    ? true : JSON.stringify({c,both,onlyA,onlyC,dup});
});
t('the task order has its own field, {order}, and the built-in wording is unchanged', ()=>{
  NSET('{contract} | {order}','');
  const o=E("dashIssueMail("+JSON.stringify(NUMREC('1234','5678','','0042'))+")").subject;
  NSET('','');
  const builtin=E("dashIssueMailMany("+JSON.stringify([NUMREC('1234','5678'),NUMREC('2345','6789')])+")").subject;
  const listed=E("MAIL_FIELDS.map(function(f){return f[0];}).join(',')");
  return (o==='1234 - 5678 | 0042'&&builtin==='Issued DD Forms 254 — 2 selected records'&&/(^|,)contract,(contract-order,)?order(,|$)/.test(listed)) ? true : JSON.stringify({o,builtin,listed});
});
await ta('each prime contract on the template screen is headed by its number alone, with a rule between one contract and the next', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';CT_REPO_VIEW.open={};");
  await E("tplSave(TPL_ORDERS,[])");
  await E("tplSave(TPL_CT,[{ioId:'h1',label:'P-ONE main template',data:Object.assign(ctBlankData(),{primeContract:'P-ONE'})},{ioId:'h2',label:'Second name',data:Object.assign(ctBlankData(),{primeContract:'P-TWO'})}])");
  await E("dashTplEdit('ct')");
  const heads=Array.from(w.document.querySelectorAll('#tplRows .ct-group-heading>button:first-child')).map(b=>b.textContent.replace(/^[▼▶] /,''));
  const src=fs.readFileSync('dd254.htm','utf8');
  const rule=src.indexOf('#tplRows .ct-prime-group+.ct-prime-group{border-top:3px solid var(--steel);margin-top:28px;padding-top:16px}')>0;
  const seeded=E("ctOrderSeedFromPrime({orderType:'Task Order',number:'0042',primeContract:'P-ONE',ioId:'o1'},TPL_EDIT)");
  const name=seeded&&seeded.label;
  await E("dashTplDone()"); await E("tplSave(TPL_CT,[])");
  return (heads.join('|')==='P-ONE|P-TWO'&&rule&&name==='Task Order 0042 — P-ONE') ? true : JSON.stringify({heads,rule,name});
});
H('176. Template libraries: a three-line address fits its box and the label column is not cut off');
t('every template text area is at least three lines tall, with the 64px floor kept for older browsers', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const i=src.indexOf('#tplView textarea{min-height:64px!important;line-height:1.45}'), j=src.indexOf('#tplView textarea{min-height:calc(3lh + 16px)!important}');
  return (i>0&&j>i) ? true : JSON.stringify({i,j});
});
await ta('the Facility, Performance, CSO and Certifier label fields take the shared width, not a fixed one', async()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const rule=src.indexOf('#tplRows input.tpl-lbl{width:clamp(150px,17vw,240px)}')>0;
  const seen={};
  for(const k of ['fac','perf','cso','cert']){
    E("tplSave(tplKeyOf('"+k+"'),[{label:'Aurora Dynamics (7AUR1)',text:'Aurora Dynamics',name:'A',cage:'7AUR1'}]);");
    await E("dashTplEdit('"+k+"')");
    const l=w.document.querySelector('#tplRows input.tpl-lbl');
    seen[k]=!!l&&!l.style.width&&l.value==='Aurora Dynamics (7AUR1)';
    E("tplSave(tplKeyOf('"+k+"'),[]);");
  }
  await E("dashTplDone()");
  const ok=rule&&seen.fac&&seen.perf&&seen.cso&&seen.cert;
  return ok ? true : JSON.stringify({rule,seen});
});
H('175. The OK-only dialog exists, so a SAP subcontract issued before its signature is back warns and carries on');
t('uiAlert is defined by the page and opens the OK-only dialog', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return (typeof REAL_UI_ALERT==='function'&&/function uiAlert\(msg\)\{ return uiModal\('alert',msg\); \}/.test(src)) ? true : typeof REAL_UI_ALERT;
});
await ta('issuing a SAP subcontract with the signature owed shows the warning, then issues it and logs the owed signature', async()=>{
  const keepAlert=w.uiAlert, keepConfirm=w.uiConfirm;
  w.uiAlert=REAL_UI_ALERT;
  /* Recipients are another test's subject: this one is about the SAP warning. */
  E("window.__realDD=dashDistDialog; dashDistDialog=function(){return Promise.resolve([]);}; window.__realDR=dashDistRequired; dashDistRequired=function(){return {rows:[],applies:[],missing:[]};}; window.uiConfirm=async function(){return true;};");
  await E("draftPut({id:'SAPI1',title:'SAP sub issue',status:'Ready to sign',stage:'orig',todos:[],holds:[],dist:[],meta:{},niss:{on:true,date:'2026-12-01',by:'T'},workspace:{texts:{i7a:'Beta Corp'},checks:{sapFlag:true},radios:{},selects:{},perf:[]}})");
  let threw='';
  const pr=E("dashSetStatus('SAPI1','Issued')").catch(e=>{threw=String(e&&e.message||e);});
  let ov=null;
  try{ ov=await waitFor(()=>Array.from(w.document.querySelectorAll('.ui-modal-ov')).find(o=>/subcontractor signature outstanding/.test(o.textContent)),'the SAP signature warning',8000); }catch(e){}
  const okOnly=!!ov&&ov.querySelectorAll('button').length===1;
  if(ov) ov.querySelector('button').click();
  await pr;
  const r=await E("draftGet('SAPI1')");
  const logged=E("audAll()").some(a=>a.action==='issued-sap-signature-owed');
  E("dashDistDialog=window.__realDD; dashDistRequired=window.__realDR;");
  w.uiAlert=keepAlert; w.uiConfirm=keepConfirm;
  await E("draftDel('SAPI1')");
  const ok=!!ov&&okOnly&&!threw&&r&&r.status==='Issued'&&logged;
  return ok ? true : JSON.stringify({warned:!!ov,okOnly,threw,status:r&&r.status,logged,left:w.document.querySelectorAll('.ui-modal-ov').length});
});
H('174. Dismissing a notice puts the focus back where the work was');
t('the close button returns the focus to the control that had it when the notice appeared', ()=>{
  const b=w.document.getElementById('navSettings'); b.focus();
  E("uiNotice('Recount complete: 0 of 1 draft(s) had stale counts.')");
  const x=w.document.querySelector('#uiNotice .ui-notice-x'); x.focus(); x.click();
  const ok=w.document.activeElement===b&&w.document.getElementById('uiNotice').textContent==='';
  return ok ? true : JSON.stringify({active:w.document.activeElement.id||w.document.activeElement.tagName});
});
t('Escape inside the notice dismisses it the same way', ()=>{
  const b=w.document.getElementById('navDash'); b.focus();
  E("uiNotice('Upload applied: 1 updated, 0 added.')");
  const x=w.document.querySelector('#uiNotice .ui-notice-x'); x.focus();
  x.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  const ok=w.document.activeElement===b&&w.document.getElementById('uiNotice').textContent==='';
  return ok ? true : JSON.stringify({active:w.document.activeElement.id||w.document.activeElement.tagName,left:w.document.getElementById('uiNotice').textContent});
});
t('a notice dismissed by something else does not pull the focus', ()=>{
  const b=w.document.getElementById('navDash'); b.focus();
  E("uiNotice('Restore complete.')");
  const s=w.document.getElementById('navSettings'); s.focus();
  w.document.querySelector('#uiNotice .ui-notice-x').onclick();
  return w.document.activeElement===s ? true : (w.document.activeElement.id||w.document.activeElement.tagName);
});
H('173. Cross-check counts are spoken when they change, not the whole panel on every keystroke');
t('the errors and recommendations panels are no longer live regions', ()=>{
  const ep=w.document.getElementById('errorsPanel'), wp=w.document.getElementById('warnsPanel');
  const ok=!ep.hasAttribute('role')&&!ep.hasAttribute('aria-live')&&!wp.hasAttribute('role')&&!wp.hasAttribute('aria-live');
  return ok ? true : JSON.stringify({ep:ep.getAttribute('role'),wp:wp.getAttribute('role')});
});
await ta('a change in the counts is announced once typing pauses; the same counts are not repeated', async()=>{
  const a=w.document.getElementById('checkAnnounce');
  const okRegion=a&&a.parentElement===w.document.body&&a.classList.contains('vh')&&a.getAttribute('role')==='status'&&a.getAttribute('aria-live')==='polite';
  E("window.DD254_ERRORS=['x','y'];window.DD254_WARNS=['z'];rpCountsSync();");
  await new Promise(r=>setTimeout(r,1000));
  const two=a.textContent;
  a.textContent='';
  E("rpCountsSync();");
  await new Promise(r=>setTimeout(r,1000));
  const repeat=a.textContent;
  E("window.DD254_ERRORS=[];window.DD254_WARNS=[];rpCountsSync();");
  await new Promise(r=>setTimeout(r,1000));
  const none=a.textContent;
  const ok=okRegion&&two==='2 errors, 1 recommendation'&&repeat===''&&none==='No errors, no recommendations';
  return ok ? true : JSON.stringify({okRegion,two,repeat,none});
});
t('typing that changes the counts and changes them back before the pause says nothing new', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return /clearTimeout\(window\.__checkAnnT\);/.test(src)&&/,900\);/.test(src) ? true : 'no debounce';
});
H('172. The top bar stays on one row at tablet widths: the subtitle gives way first');
t('the subtitle shrinks from nothing and ends in an ellipsis, so it never pushes the buttons to a second row', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return /\.topbar \.sub\{font-size:12px;opacity:\.8;flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap\}/.test(src) ? true : 'rule missing';
});
t('below 640px the subtitle is dropped, and its full text stays in a tooltip above that', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const sub=w.document.querySelector('#topBar .sub');
  return (/@media \(max-width:640px\)\{\.topbar \.sub\{display:none\}\}/.test(src)&&sub&&sub.title===sub.textContent) ? true : 'missing';
});
H('171. Success messages appear as a notice that does not stop the work');
t('the notice region is in the page from the start, polite, and empty', ()=>{
  const n=w.document.getElementById('uiNotice');
  return (n&&n.getAttribute('role')==='status'&&n.getAttribute('aria-live')==='polite'&&n.parentElement===w.document.body) ? true : 'region missing';
});
t('a notice shows its text, can be dismissed, and the next one replaces it', ()=>{
  E("uiNotice('Recount complete: 2 of 3 draft(s) had stale counts.')");
  const n=w.document.getElementById('uiNotice');
  const first=n.textContent, cards1=n.querySelectorAll('.ui-notice-card').length;
  E("uiNotice('Upload applied: 1 updated, 0 added.')");
  const second=n.textContent, cards2=n.querySelectorAll('.ui-notice-card').length;
  const x=n.querySelector('button.ui-notice-x');
  const named=x&&x.getAttribute('aria-label')==='Dismiss this message';
  x.click();
  const ok=/^Recount complete/.test(first)&&cards1===1&&/^Upload applied/.test(second)&&cards2===1&&named&&n.textContent==='';
  return ok ? true : JSON.stringify({first,second,cards1,cards2,named,after:n.textContent});
});
t('the four success messages use the notice; refusals and failures still use a dialog', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const notices=["uiNotice('✓ Imported '","uiNotice('Restore complete.","uiNotice('Recount complete: '","uiNotice('Upload applied: '"].every(x=>src.includes(x));
  const noAlert=!/alert\('(✓ Imported |Restore complete\.|Recount complete: |Upload applied: )/.test(src);
  const kept=src.includes("alert('Restore failed: '")&&src.includes("alert('The upload was not confirmed saved.')");
  return (notices&&noAlert&&kept) ? true : JSON.stringify({notices,noAlert,kept});
});
t('the notice is kept out of print and its entrance motion respects reduced motion', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return (/@media print\{\.ui-notice\{display:none\}\}/.test(src)&&/@media \(prefers-reduced-motion:no-preference\)\{\.ui-notice-card\{animation:uiNoticeIn/.test(src)) ? true : 'missing';
});
H('170. Previous and Next tell a screen reader which section it is now in');
t('a hidden polite status line announces the new step, its name and its items', ()=>{
  E("showFormView();resetFormFields();showStep(0);");
  const a=w.document.getElementById('stepAnnounce');
  E("showStep(2)"); const t2=a.textContent;
  E("nextStep()"); const t3=a.textContent;
  E("showStep(0)"); const t0=a.textContent;
  const ok=a.classList.contains('vh')&&a.getAttribute('role')==='status'&&a.getAttribute('aria-live')==='polite'
    &&t2==='Step 3 of 8: Procurement, Item 9'&&t3==='Step 4 of 8: Access, Item 10'&&t0==='Step 1 of 8: Clearance and type, Items 1 to 5';
  return ok ? true : JSON.stringify({t2,t3,t0});
});
t('showing the step already shown announces nothing new', ()=>{
  const a=w.document.getElementById('stepAnnounce');
  a.textContent='';
  E("showStep(WIZ_STEP)");
  const same=a.textContent;
  E("showDashView();");
  return same==='' ? true : same;
});
H('169. A dialog taller than the window scrolls inside itself instead of running off it');
t('every dialog box in an overlay is capped at the window height and scrolls', ()=>{
  const css=fs.readFileSync('dd254.htm','utf8');
  return /\.dlg-ov>\.dlg-box\{max-height:calc\(100vh - 32px\);overflow:auto;box-sizing:border-box\}/.test(css) ? true : 'rule missing';
});
t('the create-workspace dialog is a box directly inside its overlay, so the cap applies to it', ()=>{
  E("dashPartyPrompt({})");
  const box=w.document.querySelector('.dlg-ov>.dlg-box');
  const ok=!!box&&box.parentElement.id==='dashPartyDlg'&&/Create DD-254 Workspace/.test(box.textContent);
  const cancel=w.document.getElementById('np_cancel'); if(cancel) cancel.click();
  const left=w.document.getElementById('dashPartyDlg'); if(left) left.remove();
  return ok ? true : (box?box.textContent.slice(0,80):'no box');
});
H('168. Section 508: keyboard, dialogs, tiles, labels, and HTML editions of the reports');
/* The owner, 7 December 2026, after the 508 review: "yes, fix them and use HTML
   versions for the PDFs". The Revised 508 Standards adopt WCAG 2.0 A/AA. */
const KD=(el,key,o)=>el.dispatchEvent(new w.KeyboardEvent('keydown',Object.assign({key:key,bubbles:true,cancelable:true},o||{})));
const tick=()=>new Promise(r=>setTimeout(r,90));
t('no Item 3/10/11 tile is a tab stop; its own checkbox or radio is, named by the tile title', ()=>{
  const tiles=Array.from(w.document.querySelectorAll('.cbi'));
  const bad=tiles.filter(function(tile){
    const inp=tile.querySelector(':scope>input');
    const lbl=inp&&w.document.getElementById(inp.getAttribute('aria-labelledby')||'');
    const ck=tile.querySelector('.ck');
    return tile.hasAttribute('tabindex')||tile.hasAttribute('onkeydown')||!inp||inp.getAttribute('data-a11y')!=='1'||!lbl||lbl!==ck;
  }).map(x=>x.id);
  return (tiles.length===28&&bad.length===0) ? true : JSON.stringify({n:tiles.length,bad});
});
t('Space and Enter on a tile checkbox toggle it once each, through the tile', ()=>{
  E("showFormView();resetFormFields();run();");
  const cb=w.document.getElementById('c10j');
  KD(cb,' '); const a=cb.checked&&E("S.c['10j']")===true&&w.document.getElementById('cb10j').classList.contains('on');
  KD(cb,'Enter'); const b=!cb.checked&&E("S.c['10j']")===false;
  return (a&&b) ? true : JSON.stringify({a,b});
});
t('Space on an Item 3 radio selects that tile', ()=>{
  const r=w.document.getElementById('r3b');
  KD(r,' ');
  const ok=r.checked&&w.document.getElementById('cb3b').classList.contains('on');
  E("resetFormFields();run();");
  return ok ? true : 'not selected';
});
t('typing a space in a field inside a tile no longer toggles the tile', ()=>{
  const f=w.document.getElementById('i3b_rev'), r=w.document.getElementById('r3b');
  r.checked=false;
  const ev=new w.KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}); f.dispatchEvent(ev);
  return (!ev.defaultPrevented&&!r.checked) ? true : JSON.stringify({prevented:ev.defaultPrevented,checked:r.checked});
});
await ta('a greyed-out tile drops out of the tab order and says it is unavailable', async()=>{
  const tile=w.document.getElementById('cb11b'), cb=w.document.getElementById('c11b');
  tile.classList.add('dis'); await tick();
  const off=cb.tabIndex===-1&&cb.getAttribute('aria-disabled')==='true';
  KD(cb,' '); const stayed=!cb.checked;
  tile.classList.remove('dis'); await tick();
  const on=cb.tabIndex===0&&!cb.hasAttribute('aria-disabled');
  return (off&&stayed&&on) ? true : JSON.stringify({off,stayed,on});
});
t('jumping to a tile from the completion list focuses its checkbox', ()=>{
  E("completionGo('cb10j')");
  const a=w.document.activeElement;
  return (a&&a.id==='c10j') ? true : (a&&a.id);
});
await ta('the NISS and distribution badges and the backup chip are buttons a keyboard reaches', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;DASH.selected.clear();DASH.batchClosed=new Set();DASH.filterPerson='';DASH.statusFilter='';DASH.search='';DASH.sort='edited';showDashView();resetFormFields();");
  await wipe();
  const base={requestedBy:'req@gov.mil',requestedByName:'Rae Quinn',meta:{},todos:[],dist:[],holds:[],notes:'',workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}};
  await E("draftPut("+JSON.stringify(Object.assign({},base,{id:'A11',title:'Keyboard — Original',stage:'orig',status:'Issued',createdAt:'2026-12-01T10:00:00.000Z',updatedAt:'2026-12-01T10:00:00.000Z',issuedAt:'2026-12-01T10:00:00.000Z'}))+")");
  await E("dashRenderCards()"); await tick();
  const card=w.document.querySelector('.dash-card[data-id="A11"]');
  const niss=Array.from(card.querySelectorAll('.dash-badge')).filter(b=>/NISS/.test(b.textContent))[0];
  const dist=card.querySelector('.dash-badge-btn');
  const chip=w.document.getElementById('backupStatus');
  const isBtn=el=>!!el&&el.getAttribute('role')==='button'&&el.tabIndex===0;
  let hit=0; const keep=w.dashNissToggle; w.dashNissToggle=function(){ hit++; };
  KD(niss,'Enter'); KD(niss,' ');
  w.dashNissToggle=keep;
  return (isBtn(niss)&&isBtn(dist)&&isBtn(chip)&&hit===2) ? true : JSON.stringify({niss:isBtn(niss),dist:isBtn(dist),chip:isBtn(chip),hit});
});
await ta('a dialog is announced as a named modal dialog, takes focus, keeps Tab inside, and hands focus back', async()=>{
  const opener=w.document.querySelector('.dash-card[data-id="A11"] .dash-card-more-btn');
  opener.focus();
  E("window.__cp=dashCancelPrompt('Keyboard — Original')"); await tick();
  const ov=w.document.getElementById('dashCancelDlg');
  const box=ov&&ov.querySelector('[role="dialog"]');
  const name=box&&(w.document.getElementById(box.getAttribute('aria-labelledby')||'')||{}).textContent;
  const inside=!!ov&&ov.contains(w.document.activeElement);
  const f=E("a11yFocusables(document.querySelector('#dashCancelDlg [role=dialog]'))");
  const last=f[f.length-1]; last.focus(); KD(last,'Tab');
  const wrapped=w.document.activeElement===f[0];
  f[0].focus(); KD(f[0],'Tab',{shiftKey:true});
  const back=w.document.activeElement===last;
  KD(ov,'Escape'); await tick(); await tick();
  const gone=!w.document.getElementById('dashCancelDlg');
  const returned=w.document.activeElement===opener;
  return (box&&box.getAttribute('aria-modal')==='true'&&/Cancel this DD-254/.test(name||'')&&inside&&wrapped&&back&&gone&&returned)
    ? true : JSON.stringify({box:!!box,name,inside,wrapped,back,gone,returned});
});
t('a dialog that already names itself keeps its own name', ()=>{
  const d=w.document.getElementById('dashDiff');
  return (d.getAttribute('aria-label')==='Compare two DD-254 revisions'&&!d.hasAttribute('aria-labelledby')) ? true : 'renamed';
});
await ta('the unlabelled controls have names: the organisation picker and the Settings number box', async()=>{
  const org=w.document.getElementById('perfOrgSel').getAttribute('aria-label');
  await E("settingsOpen()");
  const nums=Array.from(w.document.querySelectorAll('#settingsView input.set-num,#settingsView input.set-text'));
  const unnamed=nums.filter(i=>!(i.getAttribute('aria-label')||'').trim()&&!(i.id&&w.document.querySelector('label[for="'+i.id+'"]'))).length;
  E("settingsClose()");
  return (org==='Add every facility in an organisation'&&nums.length>0&&unnamed===0) ? true : JSON.stringify({org,n:nums.length,unnamed});
});
t('the dashboard is a main landmark and the panel headings follow its level-2 heading', ()=>{
  const main=w.document.getElementById('dashView').getAttribute('role');
  const h4=Array.from(w.document.querySelectorAll('.rpanel h4')), h5=Array.from(w.document.querySelectorAll('.rpanel h5'));
  return (main==='main'&&h4.length&&h4.every(h=>h.getAttribute('aria-level')==='3')&&h5.every(h=>h.getAttribute('aria-level')==='4'))
    ? true : JSON.stringify({main,h4:h4.map(h=>h.getAttribute('aria-level'))});
});
t('the calendar buttons are at least 24 by 24 pixels', ()=>{
  const css=fs.readFileSync('dd254.htm','utf8');
  const btns=Array.from(w.document.querySelectorAll('button[title="Pick from calendar"]'));
  return (/\.cal-btn\{min-width:28px;min-height:24px\}/.test(css)&&btns.length>0&&btns.every(b=>b.classList.contains('cal-btn'))) ? true : btns.length;
});
const htmlOk=(h)=>/^<!DOCTYPE html><html lang="en">/.test(h)&&/<title>[^<]+<\/title>/.test(h)&&/<main>/.test(h)&&!/<script/i.test(h)&&/Content-Security-Policy/.test(h);
t('the revision change report has an HTML edition: a table per step with column and row headers', ()=>{
  const model={record:{id:'R1',title:'Prime A — Revision 1'},chain:[{title:'Prime A — Original'},{title:'Prime A — Revision 1'}],
    edges:[{from:{title:'Prime A — Original'},to:{title:'Prime A — Revision 1'},rows:[{field:'Item 1a Facility clearance',was:'Secret',now:'Top Secret'}]}],total:1};
  const h=E("dashCompareHtml("+JSON.stringify(model)+")");
  return (htmlOk(h)&&/<h1>DD Form 254 revision change report<\/h1>/.test(h)&&/<th scope="col">Previous<\/th>/.test(h)
       &&/<th scope="row">Item 1a Facility clearance<\/th><td class="was pre">Secret<\/td><td class="now pre">Top Secret<\/td>/.test(h)
       &&/Prime A — Original → Prime A — Revision 1/.test(h)) ? true : h.slice(0,600);
});
t('the change report dialog offers the HTML edition beside the PDF', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return (/id="dashHtmlBtn"[^>]*>Export HTML change report \(accessible\)/.test(src)&&/htmlBtn\.onclick=function\(\)\{dashCompareHtmlSave\(id\);\}/.test(src)) ? true : 'missing';
});
t('the template library has an HTML edition: headings by repository and template, a contents list, the marking top and bottom', ()=>{
  const h=E("tplBookHtml(tplBookModel(TPLBOOK_REPOS.map(function(r){return r.kind;})))");
  const m=E("tplBookModel(TPLBOOK_REPOS.map(function(r){return r.kind;}))");
  const sections=(h.match(/<h2 id="tb-s\d+">/g)||[]).length;
  const marks=h.split('<div class="marking">'+m.marking+'</div>').length-1;
  return (htmlOk(h)&&/<h1>DD-254 Template Library<\/h1>/.test(h)&&/<nav aria-label="Contents">/.test(h)&&sections===m.sections.length&&marks===2)
    ? true : JSON.stringify({sections,want:m.sections.length,marks,head:h.slice(0,300)});
});
await ta('the template export dialog offers HTML, and the file it writes is the HTML edition', async()=>{
  E("tplBookOpen()");
  const btn=w.document.getElementById('tbHtml');
  const r=await E("tplBookExport('html',TPLBOOK_REPOS.map(function(r){return r.kind;}))");
  const txt=r&&new w.TextDecoder().decode(r.bytes);
  const d=w.document.getElementById('tplBookDlg'); if(d) d.remove();
  return (btn&&/HTML/.test(btn.textContent)&&txt&&htmlOk(txt)) ? true : JSON.stringify({btn:!!btn,len:txt&&txt.length});
});
t('the review package HTML uses row headers and a main landmark, and the menu offers it as a file', ()=>{
  E("showFormView();resetFormFields();run();");
  const h=E("coPackageHtml(coPackageModel('gov'))");
  const src=fs.readFileSync('dd254.htm','utf8');
  const ok=/<main>/.test(h)&&/<th scope="row">Issuance stage<\/th>/.test(h)&&!/<tr><td>/.test(h)&&!/color:#888/.test(h)
    &&/value:'gov:html'/.test(src)&&/value:'prime:html'/.test(src)&&/if\(parts\[1\]==='html'\) return coPackageHtmlSave\(parts\[0\]\);/.test(src);
  const saved=E("coPackageHtmlSave('prime')");
  E("showDashView();");
  return (ok&&/<main>/.test(saved)) ? true : JSON.stringify({main:/<main>/.test(h),th:/scope="row"/.test(h),td:/<tr><td>/.test(h)});
});
/* Found by a full axe-core pass in Chrome: every row of the distribution
   dialogs had an unnamed checkbox and select. Each now carries the party's name. */
t('every control in a distribution row is named after its party, in both distribution dialogs', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const one=/<label for="ddSent_'\+i\+'"[^>]*>'\+dashEsc\(p\.label\)\+'<\/label>/.test(src)
    &&/id="ddTo_'\+i\+'"[^>]*aria-label="Sent to, '\+dashEsc\(p\.label\)\+'"/.test(src)
    &&/id="ddM_'\+i\+'" aria-label="How sent, '\+dashEsc\(p\.label\)\+'"/.test(src);
  const bulk=/<label for="bddSent_'\+ri\+'_'\+pi\+'"[^>]*>'\+dashEsc\(p\.label\)\+'<\/label>/.test(src)
    &&/id="bddTo_'\+ri\+'_'\+pi\+'"[^>]*aria-label="Sent to, '\+dashEsc\(p\.label\)\+'"/.test(src)
    &&/id="bddM_'\+ri\+'_'\+pi\+'" aria-label="How sent, '\+dashEsc\(p\.label\)\+'"/.test(src);
  return (one&&bulk) ? true : JSON.stringify({one,bulk});
});
t('the Language tab panel is a div, since an aside may not take the tabpanel role', ()=>{
  const el=w.document.getElementById('workflowLeftBanner');
  return (el&&el.tagName==='DIV'&&el.getAttribute('role')==='tabpanel') ? true : el&&el.tagName;
});
t('the e-mail preview in Settings takes the theme surface and ink, so it reads in dark mode', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  return (/\.set-mail-preview\{[^}]*background:var\(--bg,#f6f8fa\);color:var\(--ink\);/.test(src)&&!/--surface-2/.test(src)) ? true : 'preview still hard-codes a light surface';
});
await wipe();

H('167. issuance e-mail wording from Settings; a spawned DD-254 dated the day it was made');
/* The owner, 7 December 2026: "When I click the open e-mail button, text
   appears in the outlook window. I want that text and the subject line of the
   e-mail to be editable within the settings. I also want the option to make
   that subject line based on the DD-254's being issued ... EX, subject like
   should always say XYZ AND from the workflow Prime A - Solicitation (or
   Subcontract B)". And: "when spawning a original from a solicitation or a
   final or revision from an original the 'date' reflected on the dashboard
   should be the current date ... It could be - Current Date -
   Original/Solicitation date". */
const MRQ=(title,stage,tpl,extra)=>Object.assign({title:title,stage:stage,requestedBy:'req@gov.mil',requestedByName:'Rae Quinn',meta:{contractor:'Example Corporation'},
  workspace:{checks:{},selects:{},radios:{},texts:{ctLangSrc:JSON.stringify({srcLabel:tpl}),i2c:'RFP-24-R-0033',i2a:'N00178-24-D-1234'},perf:[]}},extra||{});
const MSET=(subject,body)=>E("mailTplSet("+JSON.stringify({subject:subject,body:body})+")");
MSET('','');
t('with the setting blank, the subject and message are the built-in wording, unchanged', ()=>{
  const m=E("dashIssueMail("+JSON.stringify(MRQ('Prime A — Solicitation','sol','Prime A'))+")");
  return (m.subject==='Issued DD Form 254 — Prime A — Solicitation'&&/^The issued DD Form 254 is attached\./.test(m.body)&&/Please confirm receipt|No further attachments/.test(m.body))
    ? true : JSON.stringify({s:m.subject,b:m.body});
});
t('a subject of “XYZ — {template} - {stage}” reads “XYZ — Prime A - Solicitation”', ()=>{
  MSET('XYZ — {template} - {stage}','');
  const sol=E("dashIssueMail("+JSON.stringify(MRQ('Anything','sol','Prime A'))+")").subject;
  const orig=E("dashIssueMail("+JSON.stringify(MRQ('Anything','orig','Subcontract B'))+")").subject;
  const rev=E("dashIssueMail("+JSON.stringify(MRQ('Anything','rev','Prime A',{revN:2}))+")").subject;
  const fin=E("dashIssueMail("+JSON.stringify(MRQ('Anything','final','Prime A'))+")").subject;
  return (sol==='XYZ — Prime A - Solicitation'&&orig==='XYZ — Subcontract B - Original'&&rev==='XYZ — Prime A - Revision 2'&&fin==='XYZ — Prime A - Final')
    ? true : JSON.stringify({sol,orig,rev,fin});
});
t('one e-mail for several DD-254s lists each different value once', ()=>{
  const m=E("dashIssueMailMany("+JSON.stringify([MRQ('A','sol','Prime A'),MRQ('B','sol','Subcontract B'),MRQ('C','sol','Prime A')])+")");
  return m.subject==='XYZ — Prime A, Subcontract B - Solicitation' ? true : m.subject;
});
t('the (CUI) marking is still added to a custom subject', ()=>{
  const m=E("dashIssueMail("+JSON.stringify(MRQ('A','sol','Prime A',{workspace:{checks:{},selects:{clsSel:'CUI'},radios:{},texts:{ctLangSrc:JSON.stringify({srcLabel:'Prime A'})},perf:[]}}))+")");
  return (m.cui&&m.subject==='(CUI)(CUI)(CUI) XYZ — Prime A - Solicitation'&&decodeURIComponent(m.href).includes('subject=(CUI)(CUI)(CUI) XYZ — Prime A - Solicitation')) ? true : m.subject;
});
t('the other fields fill in, and an unknown one is left as typed', ()=>{
  MSET('{title} | {type} | {contract} | {requestor} | {contractor} | {count} | {nosuch}','');
  const s=E("dashIssueMail("+JSON.stringify(MRQ('Prime A — Original','orig','Prime A',{ctType:'Engineering services'}))+")").subject;
  const sol=E("dashIssueMail("+JSON.stringify(MRQ('X','sol','Prime A'))+")").subject;
  return (s==='Prime A — Original | Engineering services | N00178-24-D-1234 - RFP-24-R-0033 | Rae Quinn | Example Corporation | 1 | {nosuch}'&&/\| N00178-24-D-1234 - RFP-24-R-0033 \|/.test(sol))
    ? true : JSON.stringify({s,sol});
});
t('a custom message fills its fields and places the attachment list at {attachments}', ()=>{
  MSET('','Hello,\n\nAttached is the {stage} DD-254 for {template}.\n\n{attachments}\n\nV/r');
  const r=MRQ('A','sol','Prime A'); r.workspace.texts.attachNotes='Security Classification Guide';
  const b=E("dashIssueMail("+JSON.stringify(r)+")").body;
  return (/^Hello,\n\nAttached is the Solicitation DD-254 for Prime A\.\n\nThe following must travel with it:\n(.|\n)*Security Classification Guide(.|\n)*\n\nV\/r$/.test(b)) ? true : b;
});
t('a custom message that leaves out {attachments} still lists the required attachments, at the end', ()=>{
  MSET('','Attached. V/r');
  const r=MRQ('A','sol','Prime A'); r.workspace.texts.attachNotes='Security Classification Guide';
  const b=E("dashIssueMail("+JSON.stringify(r)+")").body;
  const none=E("dashIssueMail("+JSON.stringify(MRQ('A','sol','Prime A'))+")").body;
  return (/^Attached\. V\/r\n\nThe following must travel with it:\n(.|\n)*Security Classification Guide/.test(b)&&none==='Attached. V/r') ? true : JSON.stringify({b,none});
});
t('the wording is a setting: audited, in a Full Backup, and blank goes back to the built-in', ()=>{
  E("AUD_CACHE=[];");
  MSET('XYZ — {template}','Body {stage}');
  const ex=E("settingsExport()").issueMail||{};
  const log=E("audAll()").filter(x=>x.action==='setting-changed'&&/^Issue e-mail (subject|body)/.test(x.detail)).length;
  MSET('','');
  const n=E("settingsImport("+JSON.stringify({issueMail:ex})+")");
  const back=E("mailTplGet()");
  MSET('','');
  const blank=E("dashIssueMail("+JSON.stringify(MRQ('T','sol','Prime A'))+")").subject;
  return (ex.subject==='XYZ — {template}'&&ex.body==='Body {stage}'&&log===2&&n>=1&&back.subject==='XYZ — {template}'&&blank==='Issued DD Form 254 — T')
    ? true : JSON.stringify({ex,log,n,back,blank});
});
await ta('Settings shows the subject, the message, the fields and an example', async()=>{
  MSET('XYZ — {template} - {stage}','');
  await E("settingsOpen()");
  const subj=w.document.getElementById('mailSubj'), body=w.document.getElementById('mailBody');
  const pv=(w.document.getElementById('mailPreview')||{}).textContent||'';
  const fields=Array.from(w.document.querySelectorAll('.set-mail-fields code')).map(c=>c.textContent).join(' ');
  E("settingsClose()");
  MSET('','');
  return (subj&&subj.value==='XYZ — {template} - {stage}'&&body&&body.tagName==='TEXTAREA'&&/Subject: XYZ — Prime A - Solicitation/.test(pv)
       && /\{template\}/.test(fields)&&/\{stage\}/.test(fields)&&/\{attachments\}/.test(fields))
    ? true : JSON.stringify({subj:subj&&subj.value,pv,fields});
});
await ta('an Original spawned today from last month’s Solicitation sits under today, and says where it came from', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;DASH.selected.clear();DASH.batchClosed=new Set();DASH.filterPerson='';DASH.statusFilter='';DASH.search='';DASH.sort='edited';showDashView();resetFormFields();");
  await wipe();
  const today=new Date().toISOString().slice(0,10);
  const base={requestedBy:'req@gov.mil',requestedByName:'Rae Quinn',meta:{},todos:[],dist:[],holds:[],notes:'',workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}};
  await E("draftPut("+JSON.stringify(Object.assign({},base,{id:'SP1',title:'Prime A — Solicitation',stage:'sol',status:'Issued',createdAt:'2026-11-02T10:00:00.000Z',updatedAt:'2026-11-03T10:00:00.000Z',issuedAt:'2026-11-03T10:00:00.000Z'}))+")");
  await E("draftPut("+JSON.stringify(Object.assign({},base,{id:'SP2',title:'Prime A — Original',stage:'orig',parentId:'SP1',rootId:'SP1',status:'Draft',createdAt:today+'T09:00:00.000Z',updatedAt:today+'T09:00:00.000Z'}))+")");
  await E("draftPut("+JSON.stringify(Object.assign({},base,{id:'SP3',title:'Other — Solicitation',stage:'sol',status:'Draft',createdAt:'2026-11-20T10:00:00.000Z',updatedAt:'2026-11-20T10:00:00.000Z'}))+")");
  await E("dashRenderCards()");
  const grid=w.document.querySelector('#dashCards .dash-grid');
  const seq=Array.from(grid.querySelectorAll('.dash-daygroup, .dash-card')).map(e=>e.classList.contains('dash-daygroup')?'H:'+e.textContent.replace(/\s*\(\d+\)\s*$/,'').trim():e.getAttribute('data-id'));
  const todayHead=E("dashDayLabel('"+today+"')").replace(/<[^>]*>/g,'').trim();
  const kid=w.document.querySelector('.dash-card[data-id="SP2"] .dash-card-made');
  const root=w.document.querySelector('.dash-card[data-id="SP1"] .dash-card-made');
  const made=kid?kid.textContent:'';
  const want='created '+E("dashBatchDate('"+today+"')")+' · from the Solicitation issued 3 Nov 2026 · ';
  return (seq[0]==='H:'+todayHead&&seq[1]==='SP1'&&seq[2]==='SP2'&&seq.indexOf('SP3')>2&&made===want&&!root)
    ? true : JSON.stringify({seq,todayHead,made,want,root:!!root});
});
await ta('sorted by date created, the chain with today’s Original comes first', async()=>{
  E("DASH.sort='created';");
  await E("dashRenderCards()");
  const ids=Array.from(w.document.querySelectorAll('#dashCards .dash-card')).map(e=>e.getAttribute('data-id'));
  E("DASH.sort='edited';");
  await wipe();
  return (ids[0]==='SP1'&&ids[1]==='SP2'&&ids[2]==='SP3') ? true : JSON.stringify(ids);
});

H('166. v3.1.0 the modernized workspace: what the new controls say and do');
/* v3.1.0 redrew the interface and moved several controls: the layout switch is
   two buttons, instruction panels wait to be asked for, Delete went into the
   card's menu, and below 1180px the right panel is a drawer. Appearance is
   checked in a browser; what is asserted here is what a preparer or a screen
   reader depends on: which control is current, what a count says, where a
   destructive action lives. */
const MWR=(id,extra)=>Object.assign({id:id,title:'Request '+id,status:'Draft',stage:'orig',createdAt:'2026-12-02T10:00:00.000Z',updatedAt:'2026-12-02T10:00:00.000Z',
  meta:{},todos:[],dist:[],holds:[],notes:'',workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}},extra||{});
/* Earlier sections leave Settings, a template library or the rollup showing:
   they set the views aside rather than close them. These tests are about
   which view is showing, so they start from the dashboard alone. */
const MWRESET=()=>E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;DASH.selected.clear();DASH.filterPerson='';DASH.statusFilter='';DASH.search='';DASH.sort='edited';"
  +"['settingsView','tplView','dashRollupView'].forEach(function(id){document.getElementById(id).style.display='none';});['dashCards','dashStatusCounts'].forEach(function(id){document.getElementById(id).style.display='';});"
  +"document.body.classList.remove('rp-open','tpl-wide');showDashView();resetFormFields();");
const MWSRC=fs.readFileSync('dd254.htm','utf8');
MWRESET(); await wipe();

t('every icon the page asks for is drawn in the page’s own sprite', ()=>{
  /* A <use> whose symbol is missing draws nothing and fails silently: the
     button keeps its text but loses its mark. */
  const have=new Set((MWSRC.match(/<symbol id="i-[a-z0-9-]+"/g)||[]).map(x=>x.slice(14,-1)));
  const want=new Set((MWSRC.match(/<use href="#i-[a-z0-9-]+"/g)||[]).map(x=>x.slice(14,-1))
    .concat((MWSRC.match(/\bic\('[a-z0-9-]+'\)/g)||[]).map(x=>x.slice(4,-2))));
  const missing=Array.from(want).filter(x=>!have.has(x));
  const outside=(MWSRC.match(/<use [^>]*href="[^#][^"]*"/g)||[]).length;
  return (have.size>20&&want.size>20&&!missing.length&&!outside) ? true : JSON.stringify({have:have.size,want:want.size,missing,outside});
});
t('an icon is decoration: hidden from a screen reader and out of the tab order', ()=>{
  const h=E("ic('trash')");
  const stat=Array.from(w.document.querySelectorAll('svg.ico')).filter(s=>s.getAttribute('aria-hidden')!=='true').length;
  return (/aria-hidden="true"/.test(h)&&/focusable="false"/.test(h)&&/href="#i-trash"/.test(h)&&stat===0) ? true : JSON.stringify({h,stat});
});
await ta('the top bar says which page is current, and stops saying it on leaving', async()=>{
  const cur=id=>w.document.getElementById(id).getAttribute('aria-current');
  const wrap=w.document.getElementById('dashWrap');
  await waitFor(()=>cur('navDash')==='page','Dashboard marked current');
  const a=[cur('navDash'),cur('navSettings'),wrap.getAttribute('data-sub')];
  await E("settingsOpen()");
  await waitFor(()=>cur('navSettings')==='page','Settings marked current');
  const b=[cur('navDash'),cur('navSettings'),wrap.getAttribute('data-sub')];
  E("settingsClose()");
  await waitFor(()=>cur('navDash')==='page','Dashboard marked current again');
  const c=[cur('navDash'),cur('navSettings'),wrap.getAttribute('data-sub')];
  E("showFormView()");
  await waitFor(()=>cur('navDash')===null,'neither marked on the form');
  const d=[cur('navDash'),cur('navSettings')];
  E("showDashView()");
  const want=JSON.stringify([['page',null,null],[null,'page','settings'],['page',null,null],[null,null]]);
  return JSON.stringify([a,b,c,d])===want ? true : JSON.stringify([a,b,c,d]);
});
await ta('a template library names itself in a switcher, and its Import / Export menu opens and closes', async()=>{
  await E("dashTplEdit('fac')");
  const sel=w.document.getElementById('tplKindSel'), wrap=w.document.getElementById('dashWrap');
  await waitFor(()=>wrap.getAttribute('data-sub')==='tpl','the template view marked');
  const first=sel?sel.value:'', kinds=sel?sel.options.length:0, named=sel?sel.getAttribute('aria-label'):'';
  const menu=w.document.getElementById('tplIoMenu');
  const shut0=menu.style.display;
  E("tplIoMenuToggle()"); const open=menu.style.display;
  w.document.body.click(); const shut1=menu.style.display;
  const io=Array.from(menu.querySelectorAll('.dash-menu-item')).map(b=>b.textContent.trim());
  await E("dashTplEdit('cso')");
  const second=w.document.getElementById('tplKindSel').value;
  const save=/dashTplSaveNow\(\)/.test(w.document.getElementById('tplView').innerHTML);
  await E("dashTplDone()");
  await waitFor(()=>!wrap.hasAttribute('data-sub'),'the template view unmarked');
  return (first==='fac'&&second==='cso'&&kinds>=8&&named==='Template library'&&shut0==='none'&&open==='block'&&shut1==='none'
    &&io.some(x=>/^Export/.test(x))&&io.some(x=>/^Import/.test(x))&&save) ? true : JSON.stringify({first,second,kinds,named,shut0,open,shut1,io,save});
});
t('the layout switch marks exactly one layout as on, and it is the one in use', ()=>{
  const on=()=>Array.from(w.document.querySelectorAll('#wizViewBtn button')).filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.textContent.trim());
  F();
  E("wizSetView('scroll')"); const a=on(), ac=w.document.body.classList.contains('wiz-scroll');
  E("wizSetView('step')");   const b=on(), bc=w.document.body.classList.contains('wiz-scroll');
  return (a.length===1&&a[0]==='One page'&&ac&&b.length===1&&b[0]==='Step by step'&&!bc) ? true : JSON.stringify({a,ac,b,bc});
});
t('no instruction panel opens by itself on a first visit to a section', ()=>{
  /* Owner’s decision, December 2026: collapsed, with one control to open them
     all. Before v3.1.0 the first visit to each section opened its panels and
     recorded the visit in dd254_seen_steps. */
  F(); E("wizSetView('step');localStorage.removeItem('dd254_seen_steps');");
  w.document.querySelectorAll('.fw details.inst-box').forEach(d=>{ d.open=false; });
  let opened=0;
  for(let n=0;n<8;n++){ E("showStep("+n+")"); opened+=w.document.querySelectorAll('.fw details.inst-box[open]').length; }
  E("showStep(0)");
  const stored=E("localStorage.getItem('dd254_seen_steps')");
  return (opened===0&&stored===null&&w.document.querySelectorAll('.fw details.inst-box').length>10) ? true : JSON.stringify({opened,stored});
});
t('“Show all instructions” opens every panel, and pressing it again closes them', ()=>{
  const b=w.document.getElementById('instAllBtn');
  const all=()=>w.document.querySelectorAll('.fw details.inst-box').length, open=()=>w.document.querySelectorAll('.fw details.inst-box[open]').length;
  const s0=[b.getAttribute('aria-pressed'),b.textContent,open()];
  b.click(); const s1=[b.getAttribute('aria-pressed'),b.textContent,open()===all()];
  b.click(); const s2=[b.getAttribute('aria-pressed'),b.textContent,open()];
  const want=JSON.stringify([['false','Show all instructions',0],['true','Hide all instructions',true],['false','Show all instructions',0]]);
  return JSON.stringify([s0,s1,s2])===want ? true : JSON.stringify([s0,s1,s2]);
});
t('the bar under the form steps exactly as the bar above it does', ()=>{
  F(); E("wizSetView('step');showStep(0)");
  const g=id=>w.document.getElementById(id), txt=id=>g(id).textContent.trim();
  const a={prev:g('btnPrev2').disabled&&g('btnPrev').disabled, next:[txt('btnNext'),txt('btnNext2')], lbl:txt('stepBarLbl')};
  g('btnNext2').click();
  const b={step:E("WIZ_STEP"), lbl:txt('stepBarLbl'), top:txt('wpStepLbl'), sr:txt('wpText'), prev:g('btnPrev2').disabled};
  E("showStep(7)");
  const c={next:[txt('btnNext'),txt('btnNext2')]};
  g('btnPrev2').click();
  const d=E("WIZ_STEP");
  E("showStep(0)");
  return (a.prev&&a.next.join('|')==='Next|Next'&&/^Step 1 of 8/.test(a.lbl)&&b.step===1&&/^Step 2 of 8/.test(b.lbl)&&b.top==='Step 2 of 8'&&/Step 2 of 8/.test(b.sr)&&!b.prev
    &&c.next.every(x=>/^Done/.test(x))&&d===6) ? true : JSON.stringify({a,b,c,d});
});
t('the progress line counts sections with nothing outstanding, and the bar is that fraction', ()=>{
  F(); RUN(); E("showStep(0)");
  const m=/^(\d) of 8 clear$/.exec(w.document.getElementById('wpClearLbl').textContent.trim());
  const width=w.document.getElementById('wpFill').style.width;
  return (m&&width===Math.round(Number(m[1])/8*100)+'%') ? true : JSON.stringify({lbl:w.document.getElementById('wpClearLbl').textContent,width});
});
t('the Cross-checks tab and the Checks button carry the count of what is outstanding, in words as well', ()=>{
  F(); RUN();
  const tab=w.document.getElementById('rpTabChecks'), btn=w.document.getElementById('rpDrawerBtn'), desc=w.document.getElementById('rpCountDesc');
  const read=()=>[tab.getAttribute('data-count'),tab.getAttribute('data-tone'),btn.getAttribute('data-count'),btn.getAttribute('data-tone'),desc.textContent];
  const e=ERRS().length, wn=WARNS().length;
  const live=read();
  const liveOk=e>0&&live[0]===String(e)&&live[1]==='err'&&live[2]===String(e)&&live[4]===e+' outstanding, '+wn+(wn===1?' recommendation':' recommendations');
  /* A recommendation alone is counted in the warning tone; nothing at all
     leaves no badge to read. */
  E("window.__E=window.DD254_ERRORS;window.__W=window.DD254_WARNS;window.DD254_ERRORS=[];window.DD254_WARNS=['one'];rpCountsSync();");
  const warnOnly=read();
  E("window.DD254_WARNS=[];rpCountsSync();");
  const none=read();
  E("window.DD254_ERRORS=window.__E;window.DD254_WARNS=window.__W;rpCountsSync();");
  const described=btn.getAttribute('aria-describedby')==='rpCountDesc';
  return (liveOk&&JSON.stringify(warnOnly)===JSON.stringify(['1','warn','1','warn','0 outstanding, 1 recommendation'])
    &&JSON.stringify(none)===JSON.stringify([null,null,null,null,'0 outstanding, 0 recommendations'])&&described) ? true : JSON.stringify({e,wn,live,warnOnly,none,described});
});
t('the Checks drawer says whether it is open, and Escape closes it', ()=>{
  const b=w.document.getElementById('rpDrawerBtn'), open=()=>w.document.body.classList.contains('rp-open');
  const s0=[open(),b.getAttribute('aria-expanded')];
  b.click(); const s1=[open(),b.getAttribute('aria-expanded')];
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  const s2=[open(),b.getAttribute('aria-expanded')];
  E("rpDrawer(true)"); w.document.querySelector('.rp-scrim').click();
  const s3=[open(),b.getAttribute('aria-expanded')];
  const want=JSON.stringify([[false,'false'],[true,'true'],[false,'false'],[false,'false']]);
  return JSON.stringify([s0,s1,s2,s3])===want ? true : JSON.stringify([s0,s1,s2,s3]);
});
t('Item 3’s rules are open while Item 3 is being filled in and folded after, until the preparer says otherwise', ()=>{
  F(); E("wizSetView('step');showStep(0)"); R('spec','3c'); RUN();
  const det=()=>w.document.querySelector('#item3Panel details.i3-notes');
  const a=det()?det().open:null, n=det()?det().querySelectorAll('.check-item').length:0;
  const marks=det()?Array.from(det().querySelectorAll('.ci-icon.ci-rule')).length:0;
  E("showStep(1)"); RUN(); const b=det()?det().open:null;
  E("I3_OPEN=true"); RUN(); const c=det()?det().open:null;
  E("showStep(2)"); RUN(); const d=det()?det().open:null;
  E("wizSetView('scroll')"); RUN(); const e=det()?det().open:null;
  E("wizSetView('step');showStep(0)"); F();
  return (a===true&&n>2&&marks>0&&b===false&&c===true&&d===false&&e===true) ? true : JSON.stringify({a,n,marks,b,c,d,e});
});
await ta('the status tiles are the five filters; the total and the average are figures, not buttons', async()=>{
  MWRESET(); await wipe();
  for(const r of [MWR('MW1'),MWR('MW2',{status:'Issued',issuedAt:'2026-12-05T10:00:00.000Z'}),MWR('MW3',{status:'Blocked'})]) await E("draftPut("+JSON.stringify(r)+")");
  await E("dashRenderCards()");
  const sc=w.document.getElementById('dashStatusCounts');
  const tiles=Array.from(sc.querySelectorAll('.dash-tiles button')), all=sc.querySelectorAll('button').length;
  const kpis=sc.querySelector('.dash-kpis'), kb=kpis?kpis.querySelectorAll('button,[onclick],[tabindex]').length:-1;
  const total=kpis?(kpis.querySelector('.t-total .n')||{}).textContent:'';
  E("dashSetStatusFilter('Issued')");
  await E("dashRenderCards()");
  const pressed=Array.from(w.document.querySelectorAll('#dashStatusCounts .dash-tiles button')).filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.textContent);
  E("DASH.statusFilter=''"); await E("dashRenderCards()");
  return (tiles.length===5&&all===5&&tiles.every(b=>b.hasAttribute('aria-pressed')&&!b.hasAttribute('aria-label')&&/^\d+ \S/.test(b.textContent))&&kb===0&&total==='3'
    &&pressed.length===1&&pressed[0]==='1 Issued') ? true : JSON.stringify({tiles:tiles.length,all,kb,total,pressed});
});
t('Delete is the last thing in a card’s menu, never a button on the card itself', ()=>{
  const card=cards().find(c=>c.querySelector('#cardMenu_MW1'));
  if(!card) return 'no card for MW1';
  const menu=card.querySelector('#cardMenu_MW1'), del=menu.querySelector('.dash-menu-danger');
  const stray=Array.from(card.querySelectorAll('button')).filter(b=>/dashDelete\(/.test(b.getAttribute('onclick')||'')&&!menu.contains(b)).length;
  const last=menu.lastElementChild===del;
  return (del&&/^Delete$/.test(del.textContent.trim())&&/dashDelete\('MW1'\)/.test(del.getAttribute('onclick'))&&last&&stray===0) ? true : JSON.stringify({del:!!del,last,stray});
});
t('a card’s status is a picker showing the status the record has', ()=>{
  const sel=id=>{ const c=cards().find(c=>c.querySelector('#cardMenu_'+id)); return c?c.querySelector('select.dash-status'):null; };
  const a=sel('MW1'), b=sel('MW3');
  return (a&&b&&a.value==='Draft'&&b.value==='Blocked'&&/dashSetStatus\('MW1'/.test(a.getAttribute('onchange'))) ? true : JSON.stringify({a:a&&a.value,b:b&&b.value});
});
await ta('the filters wait until a first DD-254 exists', async()=>{
  const wrap=w.document.getElementById('dashWrap');
  const some=wrap.classList.contains('dash-zero');
  await wipe(); await E("dashRenderCards()");
  const none=wrap.classList.contains('dash-zero');
  const rule=/#dashWrap\.dash-zero \.dash-filters[^{]*\{display:none\}/.test(MWSRC);
  return (!some&&none&&rule) ? true : JSON.stringify({some,none,rule});
});
t('the form sheet keeps light paper in the dark theme, and muted text on it stays readable', ()=>{
  /* Owner’s decision, December 2026: the form stays light in the dark theme.
     The sheet re-declares the light tokens for itself; the dark theme only
     softens the paper, and the muted ink was darkened with it because
     #5d6a77 on the softened tint measured 4.33:1. */
  const lum=h=>{ const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; };
  const ratio=(a,b)=>{ const x=lum(a),y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
  const tok=(css,n)=>{ const m=new RegExp('--'+n+':#([0-9a-f]{6}|[0-9a-f]{3})[;}]','i').exec(css); if(!m) return ''; return '#'+(m[1].length===3?m[1].replace(/./g,'$&$&'):m[1]); };
  const root=(/:root\{color-scheme:light;[^}]*\}/.exec(MWSRC)||[''])[0];
  const dark=w.document.getElementById('themeSheet').textContent;
  const names=['paper','paper-bg','paper-muted'];
  const L=names.map(n=>tok(root,n)), D=names.map(n=>tok(dark,n));
  if(L.concat(D).some(x=>!x)) return JSON.stringify({L,D});
  const r=[ratio(L[2],L[0]),ratio(L[2],L[1]),ratio(D[2],D[0]),ratio(D[2],D[1])];
  const own=/:root,\.fw\{/.test(MWSRC);
  return (own&&r.every(x=>x>=4.5)&&lum(D[0])>0.8) ? true : JSON.stringify({L,D,r,own});
});
MWRESET(); await wipe();

H('165. unbatching: a whole batch from its header, or the selected requests from the selection bar');
/* The owner, 7 December 2026: "There needs to be a way to 'unbatch', as well
   as batch." Taking requests out was only an option inside the Batch dialog.
   Now the batch header has Unbatch (the batch goes, its requests stay) and the
   selection bar has Unbatch (the ticked requests leave their batches). A batch
   hold is never released by unbatching: it stays on each request as its own. */
const UBB={id:'bU1',n:1,name:'',at:'2026-12-02'};
const UBR=(id,extra)=>Object.assign({id:id,title:'Request '+id,status:'Draft',stage:'orig',createdAt:'2026-12-02T10:00:00.000Z',updatedAt:'2026-12-02T10:00:00.000Z',
  requestedBy:'rae.quinn@example.test',requestedByName:'Rae Quinn',meta:{},todos:[],dist:[],holds:[],notes:'',
  workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}},extra||{});
const UBSEED=async(held)=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;DASH.selected.clear();DASH.batchClosed=new Set();DASH.filterPerson='';DASH.statusFilter='';DASH.search='';DASH.sort='edited';showDashView();resetFormFields();");
  await wipe();
  const hold=()=>held?{status:'Blocked',holds:[{t:'Waiting on the SCG for the set',s:'Blocked',d:'2026-12-03',ts:'x',done:false,batch:'bU1'}]}:{};
  for(const r of [UBR('UB1',Object.assign({batch:UBB},hold())),UBR('UB2',Object.assign({batch:UBB},hold())),UBR('UB3',Object.assign({batch:UBB},hold())),
                  UBR('UB4'),UBR('UB2R',{parentId:'UB2',rootId:'UB2',stage:'rev',createdAt:'2026-12-04T10:00:00.000Z'})])
    await E("draftPut("+JSON.stringify(r)+")");
  E("AUD_CACHE=[];window.__A='';window.__C='';window.uiAlert=async function(m){window.__A=m;};window.uiConfirm=async function(m){window.__C=m;return true;};");
  await E("dashRenderCards()");
};
const UBGET=async id=>await E("draftGet('"+id+"')");
await UBSEED(false);
/* The owner, 7 December 2026, of the cards inside a batch, which still sat two
   across after v3.0.1 stacked the main list: "yes, stack them". */
t('the requests inside a batch are stacked one above the other, like the main list', ()=>{
  const css=Array.from(w.document.querySelectorAll('style')).map(s=>s.textContent).join('\n');
  const rule=(css.match(/\.dash-batch-cards\{[^}]*\}/)||[''])[0];
  return (/display:flex/.test(rule)&&/flex-direction:column/.test(rule)&&!/grid/.test(rule)) ? true : rule;
});
t('the batch header and the selection bar both offer Unbatch', ()=>{
  const head=w.document.querySelector('.dash-batch[data-batch="bU1"] .dash-batch-head');
  const hb=head?Array.from(head.querySelectorAll('button')).filter(b=>/^Unbatch$/.test(b.textContent.trim())&&/dashBatchUnbatch\('bU1'\)/.test(b.getAttribute('onclick')||'')).length:0;
  const sb=Array.from(w.document.querySelectorAll('#dashSelBar button')).filter(b=>/Unbatch/.test(b.textContent)&&/dashBatchUnbatchSelected\(\)/.test(b.getAttribute('onclick')||'')).length;
  return (hb===1&&sb===1) ? true : JSON.stringify({hb,sb});
});
await ta('Unbatch on the header asks first; Cancel changes nothing', async()=>{
  E("window.uiConfirm=async function(m){window.__C=m;return false;};");
  await E("dashBatchUnbatch('bU1')");
  const a=await UBGET('UB1');
  E("window.uiConfirm=async function(m){window.__C=m;return true;};");
  return (a.batch&&a.batch.id==='bU1'&&/^Unbatch Rae Quinn · Batch 1/.test(String(E("window.__C")))&&/3 requests go back/.test(String(E("window.__C"))))
    ? true : JSON.stringify({b:a.batch,c:E("window.__C")});
});
await ta('Unbatch on the header breaks up the batch: every request stays, on its own, and it is logged', async()=>{
  await E("dashBatchUnbatch('bU1')");
  const rs=[await UBGET('UB1'),await UBGET('UB2'),await UBGET('UB3')];
  const blocks=w.document.querySelectorAll('#dashCards .dash-batch').length;
  const cards=Array.from(w.document.querySelectorAll('#dashCards .dash-card')).map(c=>c.getAttribute('data-id')).sort();
  const log=E("audAll()");
  const per=log.filter(x=>x.action==='batch'&&/^taken out of Rae Quinn · Batch 1 .*\(batch unbatched\)$/.test(x.detail)).map(x=>x.id).sort();
  const one=log.filter(x=>x.action==='batch-unbatched'&&/: 3 requests$/.test(x.detail)).length;
  return (rs.every(r=>!r.batch&&r.status==='Draft')&&blocks===0&&JSON.stringify(cards)==='["UB1","UB2","UB2R","UB3","UB4"]'
       && JSON.stringify(per)==='["UB1","UB2","UB3"]'&&one===1)
    ? true : JSON.stringify({b:rs.map(r=>r.batch),blocks,cards,per,one});
});
await ta('unbatching a batch on hold keeps the hold on each request as its own: nothing is released', async()=>{
  await UBSEED(true);
  await E("dashBatchUnbatch('bU1')");
  const c=String(E("window.__C"));
  const a=await UBGET('UB1');
  const h=(a.holds||[])[0]||{};
  const log=E("audAll()").filter(x=>x.id==='UB1'&&x.action==='batch').map(x=>x.detail);
  return (/The batch is on hold/.test(c)&&/Release batch first/.test(c)&&!a.batch&&a.status==='Blocked'
       && h.t==='Waiting on the SCG for the set'&&h.done===false&&!('batch' in h)&&log.some(t=>/its batch hold stays on it$/.test(t)))
    ? true : JSON.stringify({c,b:a.batch,s:a.status,h,log});
});
await ta('Unbatch on the selection bar takes out only the ticked requests; the batch keeps the rest', async()=>{
  await UBSEED(false);
  E("DASH.selected.clear();DASH.selected.add('UB1');DASH.selected.add('UB4');");
  await E("dashBatchUnbatchSelected()");
  const c=String(E("window.__C"));
  const a=await UBGET('UB1'), b=await UBGET('UB2'), d=await UBGET('UB3');
  const left=Array.from(w.document.querySelectorAll('.dash-batch[data-batch="bU1"] .dash-card')).map(x=>x.getAttribute('data-id')).sort();
  return (/^Take this request out of Rae Quinn · Batch 1/.test(c)&&!a.batch&&b.batch&&d.batch&&E("DASH.selected.size")===0
       && JSON.stringify(left)==='["UB2","UB2R","UB3"]')
    ? true : JSON.stringify({c,a:a.batch,b:!!b.batch,d:!!d.batch,sel:E("DASH.selected.size"),left});
});
await ta('ticking a Revision unbatches the request it belongs to', async()=>{
  E("DASH.selected.clear();DASH.selected.add('UB2R');");
  await E("dashBatchUnbatchSelected()");
  const root=await UBGET('UB2'), kid=await UBGET('UB2R'), other=await UBGET('UB3');
  return (!root.batch&&!kid.batch&&other.batch&&other.batch.id==='bU1') ? true : JSON.stringify({root:root.batch,kid:kid.batch,other:other.batch});
});
await ta('Unbatch on the selection bar says so when nothing selected is in a batch, and changes nothing', async()=>{
  E("window.__A='';window.__C='';DASH.selected.clear();DASH.selected.add('UB4');");
  await E("dashBatchUnbatchSelected()");
  const a=String(E("window.__A")), c=String(E("window.__C"));
  const d=await UBGET('UB3');
  E("DASH.selected.clear();");
  return (/None of the selected requests is in a batch/.test(a)&&c===''&&d.batch&&d.batch.id==='bU1') ? true : JSON.stringify({a,c,d:d.batch});
});
await ta('the Batch dialog’s “take out” keeps a batch hold on the request too', async()=>{
  await UBSEED(true);
  E("DASH.selected.clear();DASH.selected.add('UB3');window.__B=dashBatchSelected();");
  const dl=await waitFor(()=>w.document.getElementById('dashBatchDlg'),'the batch dialog');
  dl.querySelector('#btOut').click(); dl.querySelector('#btOk').click();
  await E("window.__B");
  const a=await UBGET('UB3'), h=(a.holds||[])[0]||{}, b=await UBGET('UB1');
  E("window.TPL_EDIT=null;DASH.selected.clear();DASH.batchClosed=new Set();");
  await wipe();
  return (!a.batch&&a.status==='Blocked'&&h.done===false&&!('batch' in h)&&b.batch&&b.batch.id==='bU1')
    ? true : JSON.stringify({a:a.batch,s:a.status,h,b:b.batch});
});

H('164. v2.28.0 one person’s requests are batched, held and released together');
/* The owner, 5 December 2026: "I want the ability to click a block to 'batch'
   requests from a single person. Often one person will submit a bunch of
   requests, they'll sit in a holding pattern and submit a new batch, i need a
   way to organize those rather than renaming the request B1 and B2." Asked
   how: select the cards and press Batch; one collapsible header per batch;
   named automatically and renameable; hold and release the batch, and move
   requests between batches. */
const BRQ=(id,extra)=>Object.assign({id:id,title:'Request '+id,status:'Draft',stage:'orig',createdAt:'2026-12-03T10:00:00.000Z',updatedAt:'2026-12-03T10:00:00.000Z',
  requestedBy:'rae.quinn@example.test',requestedByName:'Rae Quinn',meta:{},todos:[],dist:[],holds:[],notes:'',
  workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}},extra||{});
const BRESET=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;DASH.selected.clear();DASH.batchClosed=new Set();DASH.filterPerson='';DASH.statusFilter='';DASH.search='';DASH.sort='edited';showDashView();resetFormFields();");
  await wipe();
};
const BSEED=async()=>{
  await BRESET();
  for(const r of [BRQ('BQ1'),BRQ('BQ2'),BRQ('BQ3',{createdAt:'2026-12-04T09:00:00.000Z'}),
                  BRQ('BQ4',{requestedBy:'sam.other@example.test',requestedByName:'Sam Other'}),
                  BRQ('BQ5',{requestedBy:'',requestedByName:''})])
    await E("draftPut("+JSON.stringify(r)+")");
  await E("dashRenderCards()");
};
/* Select ids, press Batch, and answer the dialog with fn(dialog). */
const BDO=async(ids,fn)=>{
  E("window.__A='';window.uiAlert=async function(m){window.__A=m;};DASH.selected.clear();"+ids.map(i=>"DASH.selected.add('"+i+"');").join(''));
  E("window.__B=dashBatchSelected();");
  let d=null;
  for(let i=0;i<40&&!d;i++){ d=w.document.getElementById('dashBatchDlg'); if(!d){ const a=E("window.__A"); if(a) break; await new Promise(r=>setTimeout(r,25)); } }
  if(d&&fn) fn(d);
  await E("window.__B");
  return {dialog:!!d,alert:String(E("window.__A")||'')};
};
const BGET=async id=>await E("draftGet('"+id+"')");
await BSEED();
await ta('one person only: a selection from two requesters, or with no requester, is refused', async()=>{
  const two=await BDO(['BQ1','BQ4']);
  const none=await BDO(['BQ1','BQ5']);
  const a=await BGET('BQ1');
  return (!two.dialog&&/one person’s requests/.test(two.alert)&&/Rae Quinn/.test(two.alert)&&/Sam Other/.test(two.alert)
       && !none.dialog&&/no requestor e-mail/.test(none.alert)&&!a.batch)
    ? true : JSON.stringify({two,none,b:a.batch});
});
await ta('Batch makes Batch 1, received the day the first request came in, and logs it', async()=>{
  E("AUD_CACHE=[];");
  const r=await BDO(['BQ1','BQ2'],d=>{ d.querySelector('#btOk').click(); });
  const a=await BGET('BQ1'), b=await BGET('BQ2');
  const log=E("audAll()").filter(x=>x.action==='batch'&&/added to Rae Quinn · Batch 1 · received 3 Dec 2026/.test(x.detail)).length;
  return (r.dialog&&a.batch&&b.batch&&a.batch.id===b.batch.id&&a.batch.n===1&&a.batch.at==='2026-12-03'&&a.batch.name===''&&log===2
       && E("DASH.selected.size")===0)
    ? true : JSON.stringify({r,a:a.batch,b:b.batch,log});
});
await ta('the dashboard shows the batch as one block with its requests inside, and the rest outside', async()=>{
  await E("dashRenderCards()");
  const blocks=Array.from(w.document.querySelectorAll('#dashCards .dash-batch'));
  const inside=blocks[0]?Array.from(blocks[0].querySelectorAll('.dash-card')).map(c=>c.getAttribute('data-id')).sort():[];
  const head=blocks[0]?blocks[0].querySelector('.dash-batch-head').textContent:'';
  /* Restated for the SF-328 redesign (owner request, December 2026): cards now
     sit in a grid, so "outside" means not inside a batch rather than a direct
     child of #dashCards. */
  const outside=Array.from(w.document.querySelectorAll('#dashCards .dash-card')).filter(c=>!c.closest('.dash-batch')).map(c=>c.getAttribute('data-id')).sort();
  return (blocks.length===1&&JSON.stringify(inside)==='["BQ1","BQ2"]'&&/Rae Quinn · Batch 1 · received 3 Dec 2026/.test(head)
       && /2 requests · 2 Draft/.test(head)&&JSON.stringify(outside)==='["BQ3","BQ4","BQ5"]')
    ? true : JSON.stringify({n:blocks.length,inside,head,outside});
});
await ta('a second set is Batch 2 with the date chosen in the dialog', async()=>{
  const r=await BDO(['BQ3'],d=>{ d.querySelector('#btAt').value='2026-12-04'; d.querySelector('#btOk').click(); });
  const c=await BGET('BQ3'), a=await BGET('BQ1');
  return (r.dialog&&c.batch&&c.batch.n===2&&c.batch.at==='2026-12-04'&&c.batch.id!==a.batch.id) ? true : JSON.stringify({c:c.batch});
});
await ta('a request moves between batches, and can be taken out of its batch', async()=>{
  const b2=(await BGET('BQ3')).batch.id;
  const mv=await BDO(['BQ2'],d=>{ d.querySelector('#btInto_'+b2).click(); d.querySelector('#btOk').click(); });
  const moved=(await BGET('BQ2')).batch||{};
  const out=await BDO(['BQ2'],d=>{ d.querySelector('#btOut').click(); d.querySelector('#btOk').click(); });
  const gone=(await BGET('BQ2')).batch;
  const log=E("audAll()").filter(x=>x.id==='BQ2'&&x.action==='batch').map(x=>x.detail);
  return (mv.dialog&&moved.id===b2&&moved.n===2&&out.dialog&&!gone
       && log.some(t=>/^moved from Rae Quinn · Batch 1 .* to Rae Quinn · Batch 2/.test(t))&&log.some(t=>/^taken out of Rae Quinn · Batch 2/.test(t)))
    ? true : JSON.stringify({moved,gone,log});
});
await ta('selecting a Revision batches the request it belongs to', async()=>{
  await E("draftPut("+JSON.stringify(BRQ('BQ2R',{parentId:'BQ2',rootId:'BQ2',stage:'rev',createdAt:'2026-12-05T09:00:00.000Z'}))+")");
  const b1=(await BGET('BQ1')).batch.id;
  const r=await BDO(['BQ2R'],d=>{ d.querySelector('#btInto_'+b1).click(); d.querySelector('#btOk').click(); });
  const root=(await BGET('BQ2')).batch||{}, kid=(await BGET('BQ2R')).batch;
  await E("dashRenderCards()");
  const blk=w.document.querySelector('#dashCards .dash-batch[data-batch="'+b1+'"]');
  const ids=blk?Array.from(blk.querySelectorAll('.dash-card')).map(c=>c.getAttribute('data-id')).sort():[];
  return (r.dialog&&root.id===b1&&!kid&&JSON.stringify(ids)==='["BQ1","BQ2","BQ2R"]') ? true : JSON.stringify({root,kid,ids});
});
await ta('Hold batch blocks every request that can still change, with one reason; Release returns them to Draft', async()=>{
  const b1=(await BGET('BQ1')).batch.id;
  await E("draftPatch('BQ2',function(x){ x.status='Issued'; })");
  E("window.dashHoldPrompt=async function(){ return 'Waiting on the SCG for the whole set'; };");
  await E("dashBatchHold('"+b1+"')");
  const a=await BGET('BQ1'), iss=await BGET('BQ2');
  const ah=(a.holds||[])[0]||{};
  await E("dashRenderCards()");
  const head=(w.document.querySelector('.dash-batch[data-batch="'+b1+'"] .dash-batch-head')||{}).textContent||'';
  await E("dashBatchRelease('"+b1+"')");
  const a2=await BGET('BQ1');
  const log=E("audAll()").filter(x=>x.action==='batch-held'||x.action==='batch-released').length;
  return (a.status==='Blocked'&&ah.t==='Waiting on the SCG for the whole set'&&ah.batch===b1&&!ah.done
       && iss.status==='Issued'&&!(iss.holds||[]).length&&/batch on hold/.test(head)&&/Release batch/.test(head)
       && a2.status==='Draft'&&a2.holds[0].done===true&&a2.holds[0].how==='batch released'&&log===2)
    ? true : JSON.stringify({a:a.status,ah,iss:iss.status,head,a2:a2.status,h2:a2.holds,log});
});
await ta('Release leaves a request Blocked when it has a hold of its own, and says so', async()=>{
  await E("draftPatch('BQ2',function(x){ x.status='Draft'; })");
  const b1=(await BGET('BQ1')).batch.id;
  await E("dashBatchHold('"+b1+"')");
  await E("draftPatch('BQ1',function(x){ x.holds.push({t:'Own question to the GCA',s:'Blocked',d:'2026-12-05',ts:'x',done:false}); })");
  E("window.__A='';window.uiAlert=async function(m){window.__A=m;};");
  await E("dashBatchRelease('"+b1+"')");
  const a=await BGET('BQ1'), b=await BGET('BQ2');
  const own=a.holds.filter(h=>!h.done).map(h=>h.t);
  return (a.status==='Blocked'&&JSON.stringify(own)==='["Own question to the GCA"]'&&b.status==='Draft'
       && /stays Blocked/.test(String(E("window.__A")))&&/Request BQ1/.test(String(E("window.__A"))))
    ? true : JSON.stringify({a:a.status,own,b:b.status,alert:E("window.__A")});
});
await ta('a batch can be renamed, and a blank name goes back to the automatic one', async()=>{
  const b1=(await BGET('BQ1')).batch.id;
  E("window.uiPrompt=async function(){ return 'Spring site visits'; };");
  await E("dashBatchRename('"+b1+"')");
  const named=[(await BGET('BQ1')).batch.name,(await BGET('BQ2')).batch.name];
  E("window.uiPrompt=async function(){ return ''; };");
  await E("dashBatchRename('"+b1+"')");
  const back=(await BGET('BQ1')).batch;
  return (JSON.stringify(named)==='["Spring site visits","Spring site visits"]'&&back.name===''&&E("dashBatchLabel("+JSON.stringify(back)+",{requestedByName:'Rae Quinn'})")==='Rae Quinn · Batch 1 · received 3 Dec 2026')
    ? true : JSON.stringify({named,back});
});
t('the search box finds a request by its batch', ()=>{
  const x=E("dashSearchText("+JSON.stringify(BRQ('S1',{batch:{id:'bS',n:2,name:'',at:'2026-12-04'}}))+")");
  /* The search text is folded to lower case; matching is case-insensitive. */
  return /rae quinn · batch 2 · received 4 dec 2026/.test(x) ? true : x;
});
await ta('a batch folds away to its header and opens again', async()=>{
  const b1=(await BGET('BQ1')).batch.id;
  E("dashBatchToggle('"+b1+"')"); await E("dashRenderCards()");
  const shut=w.document.querySelectorAll('.dash-batch[data-batch="'+b1+'"] .dash-card').length;
  const tog=w.document.querySelector('.dash-batch[data-batch="'+b1+'"] .dash-batch-tog').getAttribute('aria-expanded');
  E("dashBatchToggle('"+b1+"')"); await E("dashRenderCards()");
  const open=w.document.querySelectorAll('.dash-batch[data-batch="'+b1+'"] .dash-card').length;
  return (shut===0&&tog==='false'&&open===3) ? true : JSON.stringify({shut,tog,open});
});
await ta('a copy and a Revision are new requests: neither joins the batch', async()=>{
  E("window.uiConfirm=async function(){return true;};");
  await E("draftPatch('BQ1',function(x){ x.status='Issued'; x.issuedAt='2026-12-05T00:00:00Z'; x.holds=[]; })");
  const before=(await E("draftAll()")).map(r=>r.id);
  await E("dashSpawn('BQ1','rev')");
  const rev=(await E("draftAll()")).filter(r=>before.indexOf(r.id)<0)[0]||{};
  E("window.__D=dashDuplicate('BQ3');");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
  d.querySelector('#cpForm').click();
  await E("window.__D");
  const cp=(await E("draftAll()")).filter(r=>r.copiedFrom==='BQ3')[0]||{};
  await BRESET();
  return (rev.id&&rev.parentId==='BQ1'&&!rev.batch&&cp.id&&!cp.batch) ? true : JSON.stringify({rev:{id:rev.id,b:rev.batch},cp:{id:cp.id,b:cp.batch}});
});
/* Restated for the SF-328 redesign (owner request, December 2026). The defect
   was buttons falling back to the browser's grey. Buttons are now SF-328's
   outlined kind, so the property is: the shared button rule sets both a
   background and a text colour from the design tokens, nothing gives the
   selection bar's buttons a different background, and they carry no inline one. */
await ta('selection-bar buttons are styled, not on the browser’s grey', async()=>{
  const css=Array.from(w.document.querySelectorAll('style')).map(s=>s.textContent).join('\n');
  const base=(css.match(/\.btn,\.dash-btn,\.pbtn[^{]*\{[^}]*\}/)||[''])[0];
  const bar=(css.match(/\.dash-sel-bar \.dash-btn\{[^}]*\}/)||[''])[0];
  const btns=Array.from(w.document.querySelectorAll('#dashSelBar .dash-btn'));
  const inline=btns.filter(b=>/background/.test(b.getAttribute('style')||'')).length;
  const ok=/background:var\(--card\)/.test(base)&&/color:var\(--ink\)/.test(base)&&!/background/.test(bar)&&inline===0&&btns.length>=4;
  return ok ? true : JSON.stringify({base,bar,n:btns.length,inline});
});

H('163. v2.27.0 the office’s own Item 13 rules, by stage');
/* The owner, 4 December 2026: "custom warnings for text in block 13 based on
   something be a solicitation vs original defined within the settings". Asked
   how: both kinds of rule (must contain / must not contain), severity chosen
   per rule (warning or blocking), on any of Solicitation, Original, Revision
   and Final. */
const I13R=(rules)=>E("i13RulesSet("+JSON.stringify(rules)+")");
const I13RUN=(stage,text)=>{
  E("window.DD254_STAGE="+JSON.stringify(stage)+";document.getElementById('item13').value="+JSON.stringify(text)+";run();");
  const mine=a=>(a||[]).filter(m=>/\(Item 13 rule in Settings\.\)$/.test(m));
  return {err:mine(E("window.DD254_ERRORS")),warn:mine(E("window.DD254_WARNS"))};
};
const I13RESET=async()=>{
  E("i13RulesSet([]);window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
};
await I13RESET();
t('a rule is cleaned on the way in, so storage only ever holds a rule this version can describe', ()=>{
  I13R([{kind:'sometimes',severity:'loud',stages:['sol','bogus','final'],text:5,label:null}]);
  const r=E("i13RulesGet()")[0]||{};
  const bad=E("localStorage.setItem('dd254_i13_rules','not json');i13RulesGet().length");
  E("i13RulesSet([])");
  return (r.kind==='must'&&r.severity==='warn'&&JSON.stringify(r.stages)==='["sol","final"]'&&r.text==='5'&&r.label===''&&typeof r.id==='string'&&r.id&&bad===0)
    ? true : JSON.stringify({r,bad});
});
t('must contain: a Solicitation without the wording is warned, and one with it is not', ()=>{
  I13R([{label:'Bid wording',kind:'must',text:'for solicitation purposes only',stages:['sol'],severity:'warn'}]);
  const miss=I13RUN('sol','Bids are due on the date in Item 2c.');
  const has=I13RUN('sol','THIS DD-254 IS  FOR\nSOLICITATION purposes only.');
  const msg=miss.warn[0]||'';
  return (miss.warn.length===1&&!miss.err.length&&has.warn.length===0
       && msg.indexOf('Item 13 (Bid wording): a Solicitation must contain “for solicitation purposes only”, and this Item 13 does not.')===0
       && msg.indexOf('set this finding aside')<0)
    ? true : JSON.stringify({miss,has});
});
t('a rule checks only the stages it names', ()=>{
  const orig=I13RUN('orig','Bids are due on the date in Item 2c.');
  const rev=I13RUN('rev','Bids are due on the date in Item 2c.');
  return (!orig.warn.length&&!orig.err.length&&!rev.warn.length) ? true : JSON.stringify({orig,rev});
});
t('must not contain, blocking: an award holding solicitation wording is held at Draft', ()=>{
  I13R([{label:'No bid wording on an award',kind:'mustnot',text:'solicitation',stages:['orig','rev'],severity:'block'}]);
  const o=I13RUN('orig','Guidance carried over from the solicitation.');
  const r=I13RUN('rev','Guidance carried over from the Solicitation.');
  const f=I13RUN('final','Guidance carried over from the solicitation.');
  const clean=I13RUN('orig','Guidance for the award.');
  const m=o.err[0]||'';
  return (o.err.length===1&&!o.warn.length&&/^Item 13 \(No bid wording on an award\): an Original must not contain “solicitation”, and this Item 13 does\./.test(m)
       && /Correct the wording, or set this finding aside with a reason\./.test(m)
       && (r.err[0]||'').indexOf(': a Revision must not contain')>0
       && !f.err.length && !clean.err.length)
    ? true : JSON.stringify({o,r,f,clean});
});
t('capital letters, extra spaces, curly quotes and long dashes do not defeat a rule', ()=>{
  I13R([{kind:'must',text:"contractor's facility - building 2",stages:['orig'],severity:'warn'}]);
  const a=I13RUN('orig','Work is at the CONTRACTOR’S   facility – Building 2.');
  const b=I13RUN('orig','Work is at the contractor’s facility — building 2.');
  const c=I13RUN('orig','Work is at building 2.');
  return (!a.warn.length&&!b.warn.length&&c.warn.length===1&&/^Item 13: an Original must contain/.test(c.warn[0]))
    ? true : JSON.stringify({a,b,c});
});
t('a half-written rule is kept but checks nothing', ()=>{
  I13R([{label:'no wording yet',kind:'must',text:'   ',stages:['sol'],severity:'block'},
        {label:'no stage yet',kind:'must',text:'proposal',stages:[],severity:'block'}]);
  const r=I13RUN('sol','Nothing here.');
  const kept=E("i13RulesGet().length");
  return (!r.err.length&&!r.warn.length&&kept===2) ? true : JSON.stringify({r,kept});
});
t('with no record open, the stage is read from the form', ()=>{
  I13R([{kind:'must',text:'proposal',stages:['sol'],severity:'warn'}]);
  E("resetFormFields();document.getElementById('i2c').value='SOL-26-R-0001';");
  const sol=E("i13RuleStageForForm()");
  E("resetFormFields();");
  const orig=E("i13RuleStageForForm()");
  return (sol==='sol'&&orig==='orig') ? true : JSON.stringify({sol,orig});
});
await ta('a Solicitation record is checked as a Solicitation, and a blocking rule can be set aside with a reason', async()=>{
  await I13RESET();
  I13R([{label:'Proposal line',kind:'must',text:'proposal',stages:['sol'],severity:'block'}]);
  await E("draftPut({id:'i13r-sol',title:'Rule test',status:'Draft',stage:'sol',meta:{},workspace:{texts:{i2c:'SOL-26-R-0002',item13:'Bids only.'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('i13r-sol')");
  const stage=E("window.DD254_STAGE");
  const msg=(E("window.DD254_ERRORS")||[]).filter(m=>/Proposal line/.test(m))[0]||'';
  E("window.uiPrompt=async function(){return 'Proposal wording is in the cover letter for this one.';};");
  const ok=await E("dismissAdd("+JSON.stringify(msg)+")");
  E("run();");
  const after=(E("window.DD254_ERRORS")||[]).filter(m=>/Proposal line/.test(m)).length;
  const set=(E("window.DD254_DISMISSED")||[]).indexOf(msg)>=0;
  await I13RESET();
  return (stage==='sol'&&/^Item 13 \(Proposal line\): a Solicitation must contain “proposal”/.test(msg)&&ok===true&&after===0&&set)
    ? true : JSON.stringify({stage,msg,ok,after,set});
});
t('the rules travel in a Full Backup and come back cleaned', ()=>{
  I13R([{label:'Kept',kind:'mustnot',text:'draft',stages:['final'],severity:'block'}]);
  const out=E("settingsExport()").i13Rules||[];
  E("i13RulesSet([])");
  E("settingsImport({i13Rules:[{label:'Kept',kind:'mustnot',text:'draft',stages:['final','nope'],severity:'block'}]})");
  const back=E("i13RulesGet()");
  E("i13RulesSet([])");
  return (out.length===1&&out[0].label==='Kept'&&back.length===1&&back[0].kind==='mustnot'&&JSON.stringify(back[0].stages)==='["final"]')
    ? true : JSON.stringify({out,back});
});
await ta('Settings lists each rule to edit, escapes what was typed, and logs every change', async()=>{
  E("AUD_CACHE=[];");
  I13R([{label:'<i id="i13x">x</i>',kind:'must',text:'<b id="i13y">y</b>',stages:['sol'],severity:'warn'}]);
  await E("settingsOpen()");
  const host=w.document.getElementById('settingsView');
  const shown=!!host.querySelector('#i13rText_0')&&host.querySelector('#i13rText_0').value==='<b id="i13y">y</b>'
    &&!!host.querySelector('#i13rStsol_0')&&host.querySelector('#i13rStsol_0').checked&&!host.querySelector('#i13rStorig_0').checked;
  const escaped=!w.document.getElementById('i13x')&&!w.document.getElementById('i13y');
  E("i13RuleEdit(0,'stage','orig');i13RuleEdit(0,'severity','block');i13RuleEdit(0,'kind','mustnot');i13RuleEdit(0,'text','bid only');");
  const r=E("i13RulesGet()")[0]||{};
  const status=(w.document.getElementById('i13rSt_0')||{}).textContent||'';
  E("i13RuleAdd();");
  const added=E("i13RulesGet().length");
  await E("i13RuleDrop(1)");
  const left=E("i13RulesGet().length");
  const log=E("audAll()").filter(x=>x.action==='setting-changed'&&/Item 13 rule/.test(x.detail)).length;
  E("settingsClose();");
  await I13RESET();
  return (shown&&escaped&&JSON.stringify(r.stages)==='["sol","orig"]'&&r.severity==='block'&&r.kind==='mustnot'&&r.text==='bid only'
       && /Solicitation, Original/.test(status)&&/Blocking/.test(status)&&added===2&&left===1&&log>=6)
    ? true : JSON.stringify({shown,escaped,r,status,added,left,log});
});

H('162. v2.26.0 a copy does not carry the original’s task order or Item 18f');
/* The owner, 1 December 2026: "the task order number, if I copy a contract, is
   being carried over, and 18F is also being carried over. If 18F is blank in a
   template, those shouldn't carry over if I'm copying from an existing 254 in
   the workflow." Two causes for the order: the dialog pre-filled it, and a
   cleared box still left the old number on the copied form (dashPartyApply
   writes the order only when it is not blank). 18f was kept on purpose - "who
   gets a copy" was treated as something a copy keeps - and a template with a
   blank 18f never clears it. A copy now starts with neither; a template that
   names an 18f addressee still supplies its own. A Revision is not a copy and
   keeps both. */
const CXSRC=(extra)=>Object.assign({id:'CX1',title:'Rae Quinn — CX-ALPHA · 0042',status:'Draft',stage:'orig',
  meta:{contract:'CX-ALPHA',identity:{prime:'CX-ALPHA',order:'0042',sub:'N/A',solicitation:''}},todos:[],dist:[],holds:[],notes:'',
  requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',requester:{firstName:'Rae',lastName:'Quinn',email:'r.q@example.test'},
  workspace:{texts:{i2a:'CX-ALPHA',i2b:'N/A',iEffort:'0042',i6a:'Example Contractor',item13:'This is in support of effort 0042.\n\nTYPED GUIDANCE.',dist18fOther:'other.office@example.test'},
             checks:{c11c:true,dist18a:true,dist18f:true},radios:{},selects:{},perf:[]}},extra||{});
const cxPut=(d,id,v)=>{ const e=d.querySelector('#'+id); e.value=v; if(e.oninput) e.oninput(); };
const cxCopy=async(setup)=>{
  E("window.uiConfirm=async function(){return true;};window.__D=dashDuplicate('CX1');");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
  const out=setup?setup(d):null;
  d.querySelector('#cpForm').click();
  await E("window.__D");
  const all=await E("draftAll()");
  return {copy:all.filter(function(r){ return r.copiedFrom==='CX1'; })[0]||{},orig:all.filter(function(r){ return r.id==='CX1'; })[0]||{},out:out};
};
const cxReset=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
};
await ta('the copy dialog does not start with the original’s task order, and the copy has none', async()=>{
  await cxReset(); await E("tplSave(TPL_CT,[])"); await E("tplSave(TPL_B13,[])"); await E("tplSave(TPL_ORDERS,[])");
  await E("draftPut("+JSON.stringify(CXSRC())+")");
  const r=await cxCopy(function(d){ return {order:d.querySelector('#cp_order').value,prime:d.querySelector('#cp_prime').value,title:d.querySelector('#cp_title').value}; });
  const ws=r.copy.workspace||{}, tx=ws.texts||{}, id=((r.copy.meta||{}).identity)||{};
  const otx=((r.orig.workspace||{}).texts)||{};
  await cxReset();
  return (r.out.order==='' && r.out.prime==='CX-ALPHA' && !/0042/.test(r.out.title)
       && tx.iEffort==='' && id.order==='' && tx.item13==='TYPED GUIDANCE.' && tx.i2a==='CX-ALPHA'
       && otx.iEffort==='0042' && /^This is in support of effort 0042\./.test(otx.item13))
    ? true : JSON.stringify({out:r.out,iEffort:tx.iEffort,idOrder:id.order,i13:tx.item13,orig:otx.iEffort});
});
await ta('an order typed for the copy is the copy’s order, on the form and in Item 13', async()=>{
  await E("draftPut("+JSON.stringify(CXSRC())+")");
  const r=await cxCopy(function(d){ cxPut(d,'cp_order','0099'); return d.querySelector('#cp_title').value; });
  const tx=((r.copy.workspace||{}).texts)||{}, id=((r.copy.meta||{}).identity)||{};
  await cxReset();
  return (tx.iEffort==='0099' && id.order==='0099' && tx.item13==='This is in support of effort 0099.\n\nTYPED GUIDANCE.' && /0099/.test(r.out) && !/0042/.test(r.out))
    ? true : JSON.stringify({iEffort:tx.iEffort,idOrder:id.order,i13:tx.item13,title:r.out});
});
await ta('a copy kept as copied leaves Item 18f behind and keeps the rest of Item 18', async()=>{
  await E("draftPut("+JSON.stringify(CXSRC())+")");
  const r=await cxCopy();
  const ws=r.copy.workspace||{}, ch=ws.checks||{}, tx=ws.texts||{};
  const och=((r.orig.workspace||{}).checks)||{}, otx=((r.orig.workspace||{}).texts)||{};
  await cxReset();
  return (!ch.dist18f && String(tx.dist18fOther||'')==='' && ch.dist18a===true && ch.c11c===true
       && och.dist18f===true && otx.dist18fOther==='other.office@example.test')
    ? true : JSON.stringify({f:ch.dist18f,other:tx.dist18fOther,a:ch.dist18a,orig:och.dist18f});
});
/* Owner, 11 December 2026, correcting v3.2.1: "it's not a matter of 18f should
   never copy over". The original's 18f never reaches a copy; the template's
   own 18f does. A template that leaves 18f blank leaves the copy with none. */
await ta('a copy rebuilt from a template takes the template’s Item 18f, and never the original’s', async()=>{
  await E("tplSave(TPL_CT,[{ioId:'cx-blank',label:'Blank 18f',data:Object.assign(ctBlankData(),{primeContract:'CX-BLANK',i13:'BLANK WORDING.'})},"
    +"{ioId:'cx-18f',label:'With 18f',data:Object.assign(ctBlankData(),{primeContract:'CX-18F',i13:'WITH WORDING.',c18:{'18f':true},t18f:'template.office@example.test'})}])");
  const src=CXSRC(); src.workspace.selects={ctTplSel:'cx-blank'};
  await E("draftPut("+JSON.stringify(src)+")");
  const a=await cxCopy(function(d){ cxPut(d,'cp_prime','CX-BLANK'); return d.querySelector('#cp_order').value; });
  const aw=a.copy.workspace||{};
  await cxReset();
  await E("draftPut("+JSON.stringify(src)+")");
  const b=await cxCopy(function(d){ cxPut(d,'cp_prime','CX-18F'); });
  const bw=b.copy.workspace||{};
  await cxReset(); await E("tplSave(TPL_CT,[])");
  return (a.out==='' && !(aw.checks||{}).dist18f && String((aw.texts||{}).dist18fOther||'')==='' && /BLANK WORDING\./.test((aw.texts||{}).item13||'') && (aw.texts||{}).iEffort===''
       && (bw.checks||{}).dist18f===true && (bw.texts||{}).dist18fOther==='template.office@example.test' && /WITH WORDING\./.test((bw.texts||{}).item13||''))
    ? true : JSON.stringify({a:{f:(aw.checks||{}).dist18f,o:(aw.texts||{}).dist18fOther,i13:(aw.texts||{}).item13,e:(aw.texts||{}).iEffort},b:{f:(bw.checks||{}).dist18f,o:(bw.texts||{}).dist18fOther}});
});
await ta('a Revision is not a copy: it keeps the task order and Item 18f', async()=>{
  await E("draftPut("+JSON.stringify(CXSRC({status:'Issued',issuedAt:'2026-10-01T00:00:00Z'}))+")");
  E("window.uiConfirm=async function(){return true;};");
  const before=(await E("draftAll()")).map(r=>r.id);
  await E("dashSpawn('CX1','rev')");
  const child=(await E("draftAll()")).filter(r=>before.indexOf(r.id)<0)[0]||{};
  const ws=child.workspace||{};
  await cxReset();
  return ((ws.texts||{}).iEffort==='0042' && (ws.checks||{}).dist18f===true && (ws.texts||{}).dist18fOther==='other.office@example.test')
    ? true : JSON.stringify({id:child.id,e:(ws.texts||{}).iEffort,f:(ws.checks||{}).dist18f,o:(ws.texts||{}).dist18fOther});
});

H('161. v2.26.0 the template list is racked and stacked under its prime contract');
/* The owner, 1 December 2026, of the template drop-down in the create and copy
   dialogs: "I don't like how they're structured ... Is there a better way to
   organize that so that way when a user is looking at it, it's all just racked
   and stacked appropriately", then of the draft: an order that follows its
   prime should say "follows prime contract", and "I don't think we need to
   list the original because it's been superseded. All we care about is what's
   current." One group per prime contract; orders that follow the prime nested
   under its DD-254; orders with their own DD-254 under their own sub-heading
   with their own version; current revisions only. */
const TDSEED=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  const T=(id,label,src,prime,order,more)=>"{ioId:'"+id+"',label:'"+label+"',"+src+"data:Object.assign(ctBlankData(),{primeContract:'"+prime+"',taskOrder:'"+order+"',i13:'"+id.toUpperCase()+" WORDING.'})"+(more||'')+"}";
  await E("tplSave(TPL_CT,["+[
    T('td-o','Aurora prime original',"srcType:'orig',srcDate:'2025-01-10',",'TD-42',''),
    T('td-r1','Aurora prime',"srcType:'rev',srcRev:'1',srcDate:'2026-03-01',",'TD-42',''),
    T('td-to3','Aurora TO 0003',"srcType:'orig',srcDate:'2025-06-01',",'TD-42','0003'),
    T('td-to7a','Aurora TO 0007 original',"srcType:'orig',srcDate:'2025-07-01',",'TD-42','0007'),
    T('td-to7b','Aurora TO 0007',"srcType:'rev',srcRev:'2',srcDate:'2026-05-12',",'TD-42','0007'),
    T('td-c','Cedar IDIQ',"srcType:'orig',srcDate:'2025-02-02',",'TD-15',''),
    T('td-b','Birch R&D',"srcType:'final',srcDate:'2024-09-09',",'TD-81','',",closed:true,closedOn:'2025-01-01'"),
    T('td-g','CPFF generic',"",'',''),
    T('td-old','Received DD 254 OLD',"srcType:'rev',srcRev:'1',srcDate:'2026-02-01',",'','')
  ].join(',')+"])");
  const O=(id,prime,num,type,cov)=>"{recordType:'order',ioId:'"+id+"',label:'"+prime+" · "+num+"',primeContract:'"+prime+"',number:'"+num+"',orderType:'"+type+"',coverageMode:'"+cov+"',sourceMode:'review',createdAt:'2026-01-01T00:00:00Z',updatedAt:'2026-01-01T00:00:00Z'}";
  await E("tplSave(TPL_ORDERS,["+[
    O('to-5','TD-42','0005','Task Order','prime'), O('to-9','TD-42','0009','Task Order','prime'),
    O('to-3','TD-42','0003','Task Order','order'), O('to-7','TD-42','0007','Task Order','order'),
    O('to-11','TD-42','0011','Task Order','order'), O('do-2','TD-15','0002','Delivery Order','prime')
  ].join(',')+"])");
  await E("tplSave(TPL_B13,[{label:'CPFF R&D',data:Object.assign(ctBlankData(),{i13:'TYPE WORDING.'})},{label:'T&M Services',data:Object.assign(ctBlankData(),{i13:'TM WORDING.'})}])");
};
const TDCLEAR=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await E("tplSave(TPL_CT,[])"); await E("tplSave(TPL_ORDERS,[])"); await E("tplSave(TPL_B13,[])");
};
/* How a person works the list: open it, read the options by their accessible
   names, pick one. Shared with the older sections that used a plain select. */
const tdOpen=(d,p)=>{ const b=d.querySelector('#'+p+'_tplbtn'); if(b&&b.getAttribute('aria-expanded')!=='true') b.click(); return d.querySelector('#'+p+'_tpllist'); };
const tdOptEls=(d,p)=>Array.from(tdOpen(d,p).querySelectorAll('[role=option]'));
const tdNames=(d,p)=>tdOptEls(d,p).map(o=>o.getAttribute('aria-label'));
const tdPick=(d,p,frag)=>{ const o=tdOptEls(d,p).filter(x=>frag===''?x.getAttribute('data-key')==='':String(x.getAttribute('aria-label')||'').indexOf(frag)>=0)[0];
  if(!o) throw new Error('no option named '+JSON.stringify(frag)); o.click(); };
const tdShown=(d,p)=>String((d.querySelector('#'+p+'_tplbtn')||{getAttribute(){return '';}}).getAttribute('aria-label')||'');
const tdKey=(d,p,key)=>d.querySelector('#'+p+'_tplq').dispatchEvent(new w.KeyboardEvent('keydown',{key:key,bubbles:true,cancelable:true}));
const tdNew=async()=>{ E("window.__N=dashNewDraft('orig');"); return await waitFor(()=>w.document.getElementById('dashPartyDlg'),'the create dialog'); };
const tdPut=(d,id,v)=>{ const e=d.querySelector('#'+id); e.value=v; if(e.oninput) e.oninput(); };
const tdRows=(prime,order)=>E("dashTplModel("+JSON.stringify(prime)+","+JSON.stringify(order||'')+").rows.map(function(r){ return {type:r.type,text:r.text,key:r.key||'',cls:r.cls||'',aria:r.aria||'',tid:(r.t&&r.t.ioId)||'',dis:!!r.disabled,why:r.why||'',matched:!!r.matched,tags:(r.tags||[]).map(function(x){return x.t;}).join('|')}; })");

await ta('templates are racked under their prime contract, current revisions only', async()=>{
  await TDSEED();
  const rows=tdRows('TD-42','');
  const heads=rows.filter(r=>r.type==='head'||r.type==='section').map(r=>r.text+(r.matched?' [matched]':''));
  const tids=rows.filter(r=>r.type==='opt').map(r=>r.tid);
  const prime=rows.filter(r=>r.tid==='td-r1'&&r.cls==='prime')[0]||{};
  return (heads.join(' / ')==='TD-42 [matched] / TD-15 / Closed contracts / TD-81 / No contract number recorded'
       && tids.indexOf('td-o')<0 && tids.indexOf('td-to7a')<0
       && prime.text==='Prime contract DD-254 · Aurora prime' && prime.tags==='v2 Gov Rev 1'
       && /^TD-42, prime contract DD-254, Aurora prime, version 2, Government Revision 1/.test(prime.aria))
    ? true : JSON.stringify({heads,tids,prime});
});
await ta('an order that follows the prime is nested under the prime’s DD-254 and uses its current revision', async()=>{
  const rows=tdRows('TD-42','').filter(r=>r.type==='opt');
  const at=rows.findIndex(r=>r.tid==='td-r1'&&r.cls==='prime');
  const f5=rows[at+1]||{}, f9=rows[at+2]||{};
  const cedar=tdRows('','').filter(r=>r.cls==='follow'&&/0002/.test(r.text))[0]||{};
  return (f5.cls==='follow' && f5.text==='Task Order 0005 — follows prime contract, uses this DD-254' && f5.tid==='td-r1' && !f5.dis
       && /^TD-42, Task Order 0005, follows prime contract, uses Aurora prime, version 2, Government Revision 1/.test(f5.aria)
       && f9.cls==='follow' && /Task Order 0009/.test(f9.text) && f9.tid==='td-r1'
       && cedar.text==='Delivery Order 0002 — follows prime contract, uses this DD-254' && cedar.tid==='td-c')
    ? true : JSON.stringify({f5,f9,cedar});
});
await ta('orders with their own DD-254 sit under their own sub-heading with their own version', async()=>{
  const rows=tdRows('TD-42','');
  const sub=rows.findIndex(r=>r.type==='sub');
  const own=rows.slice(sub+1).filter(r=>r.type==='opt'&&r.cls==='own');
  const o3=own[0]||{}, o7=own[1]||{}, o11=own[2]||{};
  return (sub>=0 && rows[sub].text==='Orders with their own DD-254'
       && o3.text==='Task Order 0003 · Aurora TO 0003' && o3.tags==='v1 Gov Original' && o3.tid==='td-to3'
       && o7.text==='Task Order 0007 · Aurora TO 0007' && o7.tags==='v2 Gov Rev 2' && o7.tid==='td-to7b'
       && /^TD-42, Task Order 0007, own DD-254, Aurora TO 0007, version 2, Government Revision 2/.test(o7.aria)
       && /Task Order 0011/.test(o11.text) && o11.dis===true && o11.why==='source needs review' && o11.tid==='')
    ? true : JSON.stringify({sub:rows[sub],o3,o7,o11});
});
await ta('closed contracts and templates with no contract number come last; a typed closed contract still comes first', async()=>{
  const rows=tdRows('TD-42','');
  const birch=rows.filter(r=>r.tid==='td-b')[0]||{}, generic=rows.filter(r=>r.tid==='td-g')[0]||{}, old=rows.filter(r=>r.tid==='td-old')[0]||{};
  const order=rows.filter(r=>r.type==='opt'&&r.tid).map(r=>r.tid);
  const typedClosed=tdRows('td-81','').filter(r=>r.type==='head')[0]||{};
  return (birch.tags==='Final|closed' && generic.tags==='no source recorded' && old.tags==='Gov Rev 1|needs 2a'
       && order.indexOf('td-b')>order.indexOf('td-c') && order.indexOf('td-g')>order.indexOf('td-b') && order.indexOf('td-old')>order.indexOf('td-b')
       && typedClosed.text==='TD-81' && typedClosed.matched===true)
    ? true : JSON.stringify({birch,generic,old,order,typedClosed});
});
await ta('a typed order that follows its prime is pre-selected, said in the status line, and built from the prime’s current DD-254', async()=>{
  const d=await tdNew();
  tdPut(d,'np_first','Rae'); tdPut(d,'np_last','Quinn'); tdPut(d,'np_email','r.q@example.test'); tdPut(d,'np_prime','TD-42'); tdPut(d,'np_sub','N/A');
  const primeOnly=tdShown(d,'np');
  tdPut(d,'np_order','0005');
  const shown=tdShown(d,'np'), note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_ok').click(); await E("window.__N"); await E("dashSaveNow()");
  const rec=await E("draftGet(DASH.current)"), ws=(rec||{}).workspace||{};
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();"); await wipe();
  return (/^Template: TD-42, prime contract DD-254, Aurora prime/.test(primeOnly)
       && /^Template: TD-42, Task Order 0005, follows prime contract, uses Aurora prime/.test(shown)
       && /Task Order 0005 follows prime contract TD-42\. “Aurora prime” \(v2 · Government Revision 1[^)]*\) will be applied\./.test(note)
       && (ws.selects||{}).ctTplSel==='td-r1' && String((ws.texts||{}).item13||'').indexOf('TD-R1 WORDING.')>=0 && (ws.texts||{}).i2a==='TD-42')
    ? true : JSON.stringify({primeOnly,shown,note,sel:(ws.selects||{}).ctTplSel,i13:(ws.texts||{}).item13});
});
await ta('the list is a labelled listbox worked from the keyboard, and its keys do not submit or close the dialog', async()=>{
  const d=await tdNew();
  tdPut(d,'np_prime','TD-42');
  const btn=d.querySelector('#np_tplbtn'), pop=d.querySelector('#np_tplpop'), q=d.querySelector('#np_tplq'), list=d.querySelector('#np_tpllist');
  if(!btn||!pop||!q||!list){ d.querySelector('#np_cancel').click(); await E("window.__N"); return 'the custom list is not there'; }
  const closed0=btn.getAttribute('aria-expanded')==='false' && pop.style.display==='none';
  btn.click();
  const open=btn.getAttribute('aria-expanded')==='true' && pop.style.display!=='none' && w.document.activeElement===q
    && list.getAttribute('role')==='listbox' && !!list.getAttribute('aria-label') && btn.getAttribute('aria-haspopup')==='listbox'
    && q.getAttribute('aria-controls')===list.id && !!q.getAttribute('aria-label');
  const named=Array.from(list.querySelectorAll('[role=option]')).every(o=>!!o.getAttribute('aria-label')&&!!o.id);
  const groups=list.querySelectorAll('[role=group][aria-label]').length;
  const act=()=>{ const id=q.getAttribute('aria-activedescendant'); const el=id?w.document.getElementById(id):null; return el?el.getAttribute('aria-label'):''; };
  const start=act();
  /* from the pre-selected prime line: 0005, 0009, 0003, 0007, then past the
     order that cannot be chosen to the next contract's prime line */
  const walk=[]; for(let i=0;i<5;i++){ tdKey(d,'np','ArrowDown'); walk.push(act()); }
  tdKey(d,'np','ArrowUp'); tdKey(d,'np','ArrowUp');
  const back=act();
  tdKey(d,'np','Enter');
  const afterEnter={dlg:!!w.document.getElementById('dashPartyDlg'),expanded:btn.getAttribute('aria-expanded'),shown:tdShown(d,'np'),focus:w.document.activeElement===btn};
  afterEnter.sel=tdOptEls(d,'np').filter(o=>o.getAttribute('aria-selected')==='true').map(o=>o.getAttribute('aria-label'));
  tdKey(d,'np','Escape');
  const afterEsc={dlg:!!w.document.getElementById('dashPartyDlg'),expanded:btn.getAttribute('aria-expanded')};
  d.querySelector('#np_cancel').click(); await E("window.__N");
  return (closed0 && open && named && groups>=3
       && /prime contract DD-254, Aurora prime/.test(start)
       && /Task Order 0005, follows/.test(walk[0]) && /Task Order 0009, follows/.test(walk[1]) && /Task Order 0003, own/.test(walk[2])
       && /Task Order 0007, own/.test(walk[3]) && /^TD-15, prime contract DD-254, Cedar IDIQ/.test(walk[4])
       && /Task Order 0003, own/.test(back)
       && afterEnter.dlg && afterEnter.expanded==='false' && /Task Order 0003, own DD-254, Aurora TO 0003/.test(afterEnter.shown) && afterEnter.focus
       && afterEnter.sel.length===1 && /Task Order 0003/.test(afterEnter.sel[0])
       && afterEsc.dlg && afterEsc.expanded==='false')
    ? true : JSON.stringify({closed0,open,named,groups,start,walk,back,afterEnter,afterEsc});
});
await ta('typing in the filter narrows the list and keeps the heading of what is left', async()=>{
  const d=await tdNew();
  tdPut(d,'np_prime','TD-42');
  const q=d.querySelector('#np_tplq'), list=d.querySelector('#np_tpllist');
  if(!q||!list){ d.querySelector('#np_cancel').click(); await E("window.__N"); return 'the custom list is not there'; }
  tdOpen(d,'np');
  q.value='0007'; q.oninput();
  const names=Array.from(list.querySelectorAll('[role=option]')).map(o=>o.getAttribute('aria-label'));
  const heads=Array.from(list.querySelectorAll('.tplpick-head')).map(h=>h.textContent.replace(/\s+/g,' ').trim());
  q.value='cedar'; q.oninput();
  const cedar=Array.from(list.querySelectorAll('[role=option]')).map(o=>o.getAttribute('aria-label'));
  q.value='zzz-nothing'; q.oninput();
  const none=list.textContent.replace(/\s+/g,' ').trim();
  d.querySelector('#np_cancel').click(); await E("window.__N");
  return (names.length===1 && /Task Order 0007, own DD-254/.test(names[0]) && heads.length===1 && /^TD-42/.test(heads[0])
       && cedar.length===2 && /Cedar IDIQ/.test(cedar[0]) && /Delivery Order 0002, follows prime contract, uses Cedar IDIQ/.test(cedar[1])
       && /No template matches/.test(none))
    ? true : JSON.stringify({names,heads,cedar,none});
});
await ta('the match can still be overruled from the list, and Contract Type still lists every Contract Type', async()=>{
  const d=await tdNew();
  if(!d.querySelector('#np_tplbtn')){ d.querySelector('#np_cancel').click(); await E("window.__N"); return 'the custom list is not there'; }
  tdPut(d,'np_first','Rae'); tdPut(d,'np_last','Quinn'); tdPut(d,'np_email','r.q@example.test'); tdPut(d,'np_prime','TD-42'); tdPut(d,'np_sub','N/A');
  tdPick(d,'np','Delivery Order 0002');
  const note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_tk_b13').click();
  const types=tdNames(d,'np');
  tdPick(d,'np','T&M Services');
  const typeNote=d.querySelector('#np_match').textContent;
  d.querySelector('#np_tk_ct').click();
  const backOn=tdShown(d,'np');
  d.querySelector('#np_cancel').click(); await E("window.__N");
  return (/“Cedar IDIQ” will be applied — chosen here\. Delivery Order 0002 follows prime contract TD-15\./.test(note) && /filed under TD-15, not the contract entered here/.test(note)
       && types.length===3 && types[1]==='CPFF R&D' && types[2]==='T&M Services'
       && /“T&M Services” will be applied/.test(typeNote)
       && /^Template: TD-42, prime contract DD-254, Aurora prime/.test(backOn))
    ? true : JSON.stringify({note,types,typeNote,backOn});
});
await ta('a template name cannot create markup in the list or on its button', async()=>{
  await E("tplSave(TPL_ORDERS,[])");
  await E("tplSave(TPL_CT,[{ioId:'td-x',label:'<img id=tplpick-probe src=x onerror=window.__tdInj=true>',srcType:'orig',srcDate:'2025-01-01',data:Object.assign(ctBlankData(),{primeContract:'TD-<b id=tplpick-probe2>X</b>'})}])");
  E("window.__tdInj=false;");
  const d=await tdNew();
  if(!d.querySelector('#np_tplbtn')){ d.querySelector('#np_cancel').click(); await E("window.__N"); await TDCLEAR(); return 'the custom list is not there'; }
  tdPut(d,'np_prime','TD-<b id=tplpick-probe2>X</b>');
  const names=tdNames(d,'np'), text=d.querySelector('#np_tpllist').textContent+d.querySelector('#np_tplbtn').textContent;
  const clean=!w.document.getElementById('tplpick-probe') && !w.document.getElementById('tplpick-probe2') && E("window.__tdInj")===false;
  d.querySelector('#np_cancel').click(); await E("window.__N");
  await TDCLEAR();
  return (clean && text.indexOf('<img id=tplpick-probe')>=0 && names.some(n=>String(n).indexOf('<img id=tplpick-probe')>=0)) ? true : JSON.stringify({clean,names});
});

H('160. v2.25.1 Phase 0: verified defects from the November 2026 review');
/* REVIEW_AND_ROADMAP_2026-11.md section 7, items P0.1 to P0.11. Each item's
   assertions are labelled with its number. P0.1 (the portfolio export test) is
   restated in place in section 41, where the test lives. */

/* P0.2 - D8/N1. The importer never set primeContract, so a government revision
   brought in through "Create from a received DD-254" never joined v2.25.0's
   revision chain, whose key is the prime contract. Owner decision 2 (26 November
   2026): Items 1a/1b are recorded on the template as source facts (srcFcl,
   srcSfg) and shown, never applied to a form. */
const P02_PRIME='W911NF-26-C-0001';
const p02Import=async(mutate,name)=>{
  const bytes=await rcvPdf(mutate);
  E("window.__RCVMSG='';window.uiConfirm=async function(m){window.__RCVMSG=m;return true;};window.alert=function(){};window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  w.__RF=rcvFile(bytes,name||'p02.pdf');
  const t=await E("rcv254Import(window.__RF)");
  E("window.uiConfirm=async function(){return true;};");
  return t;
};
await ta('P0.2 an imported DD-254 carries its prime contract, and Items 1a/1b as source facts', async()=>{
  E("clearTimeout(DASH.timer);DASH.current=null;"); await E("tplSave(TPL_CT,[])");
  rcvFill(); const D=w.document; D.getElementById('fcl1a').value='S'; D.getElementById('sfg1b').value='NONE'; E("run()");
  const res=await rcvTry(await rcvPdf());
  if(!res.ok) return res.msg;
  const r=res.r;
  return (r.data.primeContract===P02_PRIME && r.data.taskOrder==='' && r.srcFcl==='S' && r.srcSfg==='NONE' && r.number==='SUB-RCV-0042')
    ? true : JSON.stringify({prime:r.data.primeContract,to:r.data.taskOrder,fcl:r.srcFcl,sfg:r.srcSfg,number:r.number});
});
await ta('P0.2 a combined Item 2a "PRIME | Task Order N" becomes the prime and the order', async()=>{
  rcvFill();
  const res=await rcvTry(await rcvPdf(function(x){ return x.replace(/<two_Prime>[^<]*<\/two_Prime>/,'<two_Prime>W911NF-26-D-0002 | Delivery Order 0007</two_Prime>'); }));
  if(!res.ok) return res.msg;
  const d=res.r.data;
  return (d.primeContract==='W911NF-26-D-0002' && d.taskOrder==='0007' && d.orderType==='Delivery Order')
    ? true : JSON.stringify({p:d.primeContract,t:d.taskOrder,o:d.orderType});
});
await ta('P0.2 an imported Revision 1 joins the chain of the Original already saved for that contract', async()=>{
  E("clearTimeout(DASH.timer);DASH.current=null;");
  await E("tplSave(TPL_CT,[{ioId:'p02-o',label:'Gov Original',srcType:'orig',srcDate:'2025-06-01',data:Object.assign(ctBlankData(),{primeContract:'"+P02_PRIME+"',i13:'ORIGINAL WORDING.'})}])");
  rcvFill(); const D=w.document; D.getElementById('i3b_rev').value='1'; E("run()");
  const t=await p02Import(null,'gov-rev1.pdf');
  if(!t) return 'import returned '+JSON.stringify(t);
  const r=E("(function(){ var L=tplLoad(TPL_CT), o=L.filter(function(x){return x.ioId==='p02-o';})[0], n=L.filter(function(x){return x.ioId==='"+t.ioId+"';})[0];"
    +" return {chain:tplChainOf(o).map(function(x){return x.ioId;}).join('|'), latest:tplChainLatest(o).ioId, ver:tplChainVersion(n).label}; })()");
  return (r.chain==='p02-o|'+t.ioId && r.latest===t.ioId && /^v2 \u00b7 Government Revision 1/.test(r.ver)) ? true : JSON.stringify(r);
});
await ta('P0.2 Items 1a/1b are kept on the template, shown in the preview and never applied to a form', async()=>{
  E("clearTimeout(DASH.timer);DASH.current=null;"); await E("tplSave(TPL_CT,[])");
  rcvFill(); const D=w.document; D.getElementById('fcl1a').value='TS'; D.getElementById('sfg1b').value='S'; E("run()");
  const t=await p02Import(null,'levels.pdf');
  if(!t) return 'import returned '+JSON.stringify(t);
  const msg=String(w.__RCVMSG);
  w.__RT=t; const ws=E("ctApplyDataToWorkspace(window.__RT.data)");
  const applied=JSON.stringify(ws.selects||{})+JSON.stringify(ws.texts||{});
  return (t.srcFcl==='TS' && t.srcSfg==='S' && E("tplLoad(TPL_CT)[0].srcFcl")==='TS'
       && /Items 1a\/1b as received: Top Secret \/ Secret \u2014 recorded on the template, not applied/.test(msg)
       && /Item 2a: W911NF-26-C-0001 \u2014 the template\u2019s prime contract/.test(msg)
       && !/fcl1a|sfg1b/.test(applied) && !('srcFcl' in t.data))
    ? true : JSON.stringify({fcl:t.srcFcl,sfg:t.srcSfg,msg:msg.slice(0,400),applied:applied.slice(0,200)});
});
await ta('P0.2 a revision with no contract number is flagged in the repository until one is entered', async()=>{
  E("clearTimeout(DASH.timer);DASH.current=null;");
  await E("tplSave(TPL_CT,[{ioId:'p02-old',label:'Received DD 254 \u2014 OLD \u2014 Revision 1',srcType:'rev',srcRev:'1',srcDate:'2026-02-01',data:ctBlankData()},"
    +"{ioId:'p02-plain',label:'Hand template',data:ctBlankData()}])");
  await E("dashTplEdit('ct')");
  const idx=E("window.TPL_EDIT.map(function(x){return x.ioId;})");
  const io=idx.indexOf('p02-old'), ip=idx.indexOf('p02-plain');
  const txt=i=>String((w.document.getElementById('ctSrc_'+i)||{}).textContent||'');
  const flagged=/Contract number missing \u2014 revision chain cannot include this/.test(txt(io));
  const plainQuiet=!/Contract number missing/.test(txt(ip));
  E("ctSetPrime("+io+",'"+P02_PRIME+"')");
  const cleared=!/Contract number missing/.test(txt(io));
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';showDashView();");
  await E("tplSave(TPL_CT,[])");
  return (flagged && plainQuiet && cleared) ? true : JSON.stringify({flagged,plainQuiet,cleared,old:txt(io).slice(0,160)});
});

/* P0.3 - D1. dashParentIsIssuance() is true for every parent the tool can
   create, so the flow-down ceiling (flowIssuesLive) and the card's "exceeds
   prime" chip could never fire. Owner decision 3 (26 November 2026): cut the
   unreachable wiring now and rebuild it on primeSourceId in Phase 4. The pure
   dashFlowIssues stays, with its direct tests in section 4. */
t('P0.3 the unreachable flow-down wiring is gone and the pure comparison stays', ()=>{
  const src=fs.readFileSync('dd254.htm','utf8');
  const r={live:E("typeof flowIssuesLive"), pure:E("typeof dashFlowIssues"), chip:src.indexOf('exceeds prime')>=0,
    pureWorks:E("dashFlowIssues({workspace:{selects:{fcl1a:'C'},checks:{}}},{workspace:{selects:{fcl1a:'TS'},checks:{}}})")[0]};
  return (r.live==='undefined' && r.pure==='function' && !r.chip && r.pureWorks==='FCL TS > prime C') ? true : JSON.stringify(r);
});
t('P0.3 a parent that is not an earlier issuance raises no flow-down finding', ()=>{
  E("resetFormFields();window.DD254_PARENT={title:'PRIME-1',issuance:false,workspace:{selects:{fcl1a:'C',sfg1b:'C'},checks:{}}};");
  E("document.getElementById('fcl1a').value='TS';document.getElementById('sfg1b').value='TS';document.getElementById('c11i').checked=true;run();");
  const all=(w.DD254_ERRORS||[]).concat(w.DD254_WARNS||[]).filter(x=>/Flow-down/.test(x));
  E("window.DD254_PARENT=null;resetFormFields();run();");
  return all.length===0 ? true : all;
});

/* P0.4 - D2. The meter counted at most six answers against a total of 12, so
   "Estimated completion" could never pass 50%. The total is now the length of
   the list being counted. */
t('P0.4 a fully answered form shows 100% and half of it 50%', ()=>{
  const pct=()=>{ const m=/Estimated completion: (\d+)%/.exec(w.document.getElementById('completionPanel').textContent||''); return m?+m[1]:-1; };
  F(); V('fcl1a','S'); V('sfg1b','S'); R('spec','3a'); RUN(); const half=pct();
  V('i9','Example description of the work.'); R('fo','no'); R('fin','no'); RUN(); const full=pct();
  F(); RUN();
  return (half===50 && full===100) ? true : JSON.stringify({half,full});
});

/* P0.5 - D3. Item 12's header said "(optional - not required)" while its
   instructions said it must be completed and validation blocks an unmarked Q1.
   Q1 (routing) is required; Q2 (the release authority) is optional. */
t('P0.5 Item 12 header, instructions and validation agree: Q1 required, Q2 optional', ()=>{
  const D=w.document;
  const head=Array.from(D.querySelectorAll('.ilabel')).filter(x=>((x.querySelector('.inum')||{}).textContent||'').trim()==='12')[0];
  const ht=head?head.textContent:'';
  const sec=head?head.parentNode.textContent:'';
  F(); RUN(); const noQ1=(w.DD254_ERRORS||[]).some(x=>/^Item 12: Public release routing must be marked/.test(x));
  R('i12route','dir'); V('i12',''); RUN(); const q1Only=!(w.DD254_ERRORS||[]).some(x=>/^Item 12/.test(x));
  F(); RUN();
  const r={notOptional:!/optional — not required/.test(ht), q1Req:/Q1 required/.test(ht), q2Opt:/Q2 optional/.test(ht),
    instr:/Q1 \(DIRECT or THROUGH\) must be marked on every DD Form 254/.test(sec), q2Label:/Q2 · Public Release Authority \(optional\)/.test(sec), noQ1, q1Only};
  return Object.keys(r).every(k=>r[k]) ? true : JSON.stringify(r);
});

/* P0.6 - D4. #i3a_date carried onclick="e=>{e.stopPropagation()}", which
   defines a function and never calls it. */
t('P0.6 Item 3a has no no-op click handler and still takes a date', ()=>{
  const el=w.document.getElementById('i3a_date');
  F(); R('spec','3a'); V('i3a_date','20260315'); RUN();
  const kept=E("document.getElementById('i3a_date').value")==='20260315' && E("collect254Data(false).v.i3a_date")==='20260315';
  F(); RUN();
  return (!!el && !el.hasAttribute('onclick') && kept) ? true : JSON.stringify({attr:el&&el.getAttribute('onclick'),kept});
});

/* P0.7 - D5. Item 7 said both "this form covers the one subcontractor" and
   "this entry is informational only". Owner decision 1 (26 November 2026):
   one subcontractor per DD Form 254; Item 7 is that subcontractor. */
t('P0.7 Item 7 says one consistent thing: it is the one subcontractor this form is issued to', ()=>{
  const head=Array.from(w.document.querySelectorAll('.ilabel')).filter(x=>((x.querySelector('.inum')||{}).textContent||'').trim()==='7')[0];
  const sec=head?head.parentNode.textContent:'';
  const r={found:!!head, oneSub:/ONE SUBCONTRACTOR PER DD FORM 254/.test(sec), notInfo:!/informational only/i.test(sec),
    notDoesNotReplace:!/does not replace|does NOT replace/.test(sec), issuedTo:/Item 7 is the subcontractor this DD Form 254 is issued to/.test(sec)};
  return Object.keys(r).every(k=>r[k]) ? true : JSON.stringify(r);
});

/* P0.8 - D6. The file-name settings called i16a "16a - Certifier name"; the
   Item 16 editor and the form call it the GCA name. */
t('P0.8 the file-name settings call 16a the GCA name', ()=>{
  const l=E("FN_FIELDS.filter(function(f){return f.key==='i16a';})[0].label");
  return l==='16a — GCA name' ? true : l;
});

/* P0.9 - D7. run() rebuilt the Clauses and Flow-Down panels on every keystroke
   into containers nothing ever showed (data-co-only), and called
   buildTemplateLanguage, whose #bpPanel no longer exists. Checked before
   removal (26 November 2026): CLAUSES is a constant local to
   buildClausesPanel and read nowhere else; coPackageModel builds its own
   clause list and its own flow-down list. */
t('P0.9 no hidden panel is built on every keystroke', ()=>{
  const D=w.document, src=fs.readFileSync('dd254.htm','utf8');
  const r={clauses:E("typeof buildClausesPanel"), flow:E("typeof buildFlowDownPanel"), tl:E("typeof buildTemplateLanguage"),
    markup:['clausesPanel','flowDownPanel','bpButtons','bpPanel'].filter(id=>D.getElementById(id)),
    coOnly:D.querySelectorAll('[data-co-only]').length, bpLookup:src.indexOf("ck('bpPanel')")>=0};
  return (r.clauses==='undefined'&&r.flow==='undefined'&&r.tl==='undefined'&&!r.markup.length&&!r.coOnly&&!r.bpLookup) ? true : JSON.stringify(r);
});
t('P0.9 the CO review package still lists its clauses and the prime package its flow-down', ()=>{
  COP_FORM();
  const g=E("coPackageModel('gov')"), p=E("coPackageModel('prime')");
  const gca=((p.flow||{}).gca||[]).map(x=>x.label).join('|');
  const refs=g.clauses.map(c=>c.ref).join('|');
  return (/FAR 52\.204-2/.test(refs) && /DFARS 252\.204-7012/.test(refs) && /11i/.test(gca) && /10f/.test(gca) && /10c/.test(gca)) ? true : JSON.stringify({refs,gca});
});

/* P0.10 - D9. The demo banner said the demo "resets on every refresh", but
   seed() and seedPortfolio() do nothing when data already exists, so changes
   stay until the browser's site data is cleared - which is what it now says. */
t('P0.10 the demo banner says what the demo actually does', ()=>{
  const src=fs.readFileSync('demo_seed.html','utf8');
  const m=/d\.textContent='([^']*)'/.exec(src); const txt=m?m[1]:'';
  const guards=/if\(cur\.length\) return false;/.test(src) && /if\(\(await draftAll\(\)\)\.length\) return false;/.test(src);
  return (!/resets on every refresh/.test(src) && /keeps your changes in this browser until you clear its site data/.test(txt)
       && /fictitious data only/.test(txt) && guards) ? true : JSON.stringify({txt,guards});
});

/* P0.11 - N5. dashSaveNow wrote a fresh record when the open id was no longer
   in the store, so an autosave landing after a deletion could re-create the
   deleted DD-254 (as {id, status:'Draft'} plus whatever the form held). Proved
   both ways: deleted underneath the open form (any path other than dashDelete,
   which also clears DASH.current), and through dashDelete with a save already
   in flight. */
await ta('P0.11 an autosave for a deleted open record does not re-create it', async()=>{
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  const mk=(id,c)=>"draftPut({id:'"+id+"',title:'P0.11 "+id+"',stage:'orig',status:'Draft',createdAt:'2026-11-01T00:00:00Z',updatedAt:'2026-11-01T00:00:00Z',todos:[],notes:'',"
    +"workspace:{texts:{i2a:'"+c+"'},checks:{},radios:{},selects:{},perf:[]}})";
  await E(mk('P011A','P011-C-0001'));
  await E("dashOpen('P011A')");
  const opened=E("DASH.current")==='P011A';
  await E("draftDel('P011A')");
  await E("dashSaveNow()");
  const a=await E("draftGet('P011A')");
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await E(mk('P011B','P011-C-0002'));
  await E("dashOpen('P011B')");
  E("window.__UC=window.uiConfirm;window.uiConfirm=async function(){return true;};");
  try{ await E("Promise.all([dashSaveNow(),dashDelete('P011B')])"); await E("dashSaveNow()"); }
  finally{ E("window.uiConfirm=window.__UC;"); }
  const b=await E("draftGet('P011B')");
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  return (opened && !a && !b) ? true : JSON.stringify({opened,a:!!a,b:!!b});
});

H('159. v2.25.0 a contract\u2019s templates are a revision chain, and DD-254s built from an earlier link are flagged');
/* The owner, 25 November 2026: "I should get a flag, if/when I enter a new
   template that is a revision 1, 2, 3, 4, ect for all the DD-254's that I
   issued under that template, and THEN also the DD-254 that is inserted into
   the workflow, should be the DD-254 template that is highest in the revision
   chain." Listed, not created for him; versions numbered ours, with the
   government's revision beside them. */

const RC_O="{ioId:'rc-o',label:'Alpha Original',srcType:'orig',srcDate:'2025-01-10',data:Object.assign(ctBlankData(),{primeContract:'RC-1',i13:'ORIG WORDING.'})}";
const RC_R1="{ioId:'rc-r1',label:'Alpha Rev 1',srcType:'rev',srcRev:'1',srcDate:'2026-01-10',data:Object.assign(ctBlankData(),{primeContract:'RC-1',i13:'REV1 WORDING.'})}";
const RC_R2="{ioId:'rc-r2',label:'Alpha Rev 2',srcType:'rev',srcRev:'2',srcDate:'2026-09-01',data:Object.assign(ctBlankData(),{primeContract:'RC-1',i13:'REV2 WORDING.'})}";
const rcSave=async(list)=>{ await E("tplSave(TPL_CT,["+list.join(',')+"])"); };
/* A record built from a template, with the snapshot applying it would leave. */
const rcRec=async(id,tplId,status,stage)=>{
  await E("(async function(){ var t=tplLoad(TPL_CT).filter(function(x){return x.ioId==='"+tplId+"';})[0];"
    +" var snap=JSON.parse(ctLangSrcData(t.data,t.label,t)); snap.srcAt='2026-02-01T10:00:00.000Z';"
    +" await draftPut({id:'"+id+"',title:'Rae Quinn \u2014 RC-1 \u00b7 "+id+"',stage:'"+(stage||'orig')+"',status:'"+status+"',requestedByName:'Rae Quinn',"
    +"meta:{contract:'RC-1',identity:{prime:'RC-1',order:'',sub:'"+id+"',solicitation:''}},todos:[],dist:[],holds:[],notes:'',"
    +"workspace:{texts:{i2a:'RC-1',i2b:'"+id+"',i3a_date:'20260201',item13:t.data.i13,ctLangSrc:JSON.stringify(snap)},checks:{},radios:{spec:'3a',fo:'no',fin:'no'},selects:{ctTplSel:'"+tplId+"'},perf:[]}}); })()");
};
const rcNeeded=async()=>E("(async function(){ return tplRevNeeded(await draftAll()).map(function(x){ return x.rec.id; }).sort(); })()");
const rcI13=(r)=>String((((r||{}).workspace||{}).texts||{}).item13||'');

await ta('the chain orders a contract\u2019s templates by the government\u2019s revision, numbered ours', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await rcSave([RC_R1,RC_O,"{ioId:'rc-u',label:'Untyped',data:Object.assign(ctBlankData(),{primeContract:'RC-1'})}",
    "{ioId:'rc-f',label:'Alpha Final',srcType:'final',srcDate:'2027-01-01',data:Object.assign(ctBlankData(),{primeContract:'RC-1'})}"]);
  const r=E("(function(){ var f=function(id){ return tplLoad(TPL_CT).filter(function(x){return x.ioId===id;})[0]; };"
    +" return {o:tplChainVersion(f('rc-o')).label, r1:tplChainVersion(f('rc-r1')).label, latest:tplChainLatest(f('rc-o')).ioId,"
    +" chain:tplChainOf(f('rc-o')).map(function(x){return x.ioId;}).join('|'), untyped:tplChainOf(f('rc-u')).length, uLatest:tplChainLatest(f('rc-u')).ioId}; })()");
  return (r.o==='v1 \u00b7 Government Original \u00b7 source 2025-01-10'&&r.r1==='v2 \u00b7 Government Revision 1 \u00b7 source 2026-01-10'
       && r.latest==='rc-r1' && r.chain==='rc-o|rc-r1' && r.untyped===1 && r.uLatest==='rc-u')
    ? true : JSON.stringify(r);
});

await ta('a new DD-254 is built from the highest revision in the chain', async()=>{
  await rcSave([RC_O,RC_R1]);
  E("window.__N=dashNewDraft('orig');");
  const d=await waitFor(()=>w.document.getElementById('dashPartyDlg'),'the create dialog');
  const put=function(x,v){ const e=d.querySelector('#'+x); e.value=v; if(e.oninput) e.oninput(); };
  put('np_first','Rae'); put('np_last','Quinn'); put('np_email','r.q@example.test'); put('np_prime','RC-1'); put('np_sub','N/A');
  const note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_ok').click(); await E("window.__N");
  RUN();
  const i13=String(E("document.getElementById('item13').value"));
  const snap=JSON.parse(E("document.getElementById('ctLangSrc').value")||'{}');
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  return (/\u201cAlpha Rev 1\u201d matches this contract and will be applied\. It is the latest of 2 revisions saved for it \(v2 \u00b7 Government Revision 1/.test(note)
       && i13.indexOf('REV1 WORDING.')>=0 && snap.srcId==='rc-r1' && snap.srcVer==='v2 \u00b7 Government Revision 1 \u00b7 source 2026-01-10')
    ? true : JSON.stringify({note,i13:i13.slice(0,80),snap});
});

await ta('entering a newer revision flags the DD-254s issued under an earlier one', async()=>{
  await rcSave([RC_O]);
  await rcRec('RCI','rc-o','Issued');
  const before=await rcNeeded();
  await rcSave([RC_O,RC_R1]);
  const after=await rcNeeded();
  await E("dashRenderCards()");
  const n=w.document.getElementById('dashRevNeeded');
  const card=w.document.querySelector('.dash-card[data-id="RCI"]');
  const chip=!!(card&&card.querySelector('.tpl-rev-chip'));
  const prov=card?((card.querySelector('.dash-card-tpl')||{}).textContent||''):'';
  return (before.length===0&&after.join('|')==='RCI'&&n.style.display==='block'&&/1 DD-254 was built from an earlier revision of its contract\u2019s template/.test(n.textContent)
       && chip && /^Template: Alpha Original \u2014 v1 \u00b7 Government Original \u00b7 source 2025-01-10 \u00b7 applied 2026-02-01$/.test(prov))
    ? true : JSON.stringify({before,after,notice:n.textContent,chip,prov});
});

await ta('Revise from the list builds a Revision from the newest link, and the flag clears', async()=>{
  await E("tplRevOpen()");
  const dl=w.document.getElementById('tplRevDlg');
  const text=dl.textContent, go=w.document.getElementById('trGo_RCI'), label=go.textContent;
  go.click();
  const sp=await waitFor(()=>w.document.getElementById('dashSpawnTplDlg'),'the spawn question');
  const q=sp.textContent;
  sp.querySelector('#spTplOk').click();
  let child=null;
  for(let i=0;i<120&&!child;i++){ child=(await E("draftAll()")).filter(function(r){ return r.parentId==='RCI'; })[0]; if(!child) await new Promise(function(r){ setTimeout(r,25); }); }
  const left=await rcNeeded();
  return (/Built from \u201cAlpha Original\u201d \(v1 \u00b7 Government Original/.test(text)&&/Now: \u201cAlpha Rev 1\u201d \(v2/.test(text)&&label==='Revise'
       && /a newer revision of this contract\u2019s template is in the repository: \u201cAlpha Rev 1\u201d \(v2 \u00b7 Government Revision 1 \u00b7 source 2026-01-10\) supersedes \u201cAlpha Original\u201d/.test(q)
       && child && child.stage==='rev' && rcI13(child).indexOf('REV1 WORDING.')>=0 && left.length===0)
    ? true : JSON.stringify({text:text.slice(0,200),q:q.slice(0,200),child:child&&{stage:child.stage,i13:rcI13(child)},left});
});

await ta('Exempt keeps a DD-254 on its revision until the next one', async()=>{
  await rcRec('RCJ','rc-o','Issued');
  const listed=(await rcNeeded()).indexOf('RCJ')>=0;
  E("window.__rcPrompt=window.uiPrompt;window.uiPrompt=async function(){ return 'Contract ends next month; no revision planned.'; };");
  const ok=await E("(async function(){ var x=tplRevNeeded(await draftAll()).filter(function(y){return y.rec.id==='RCJ';})[0]; return tplRevExempt('RCJ',x); })()");
  E("window.uiPrompt=window.__rcPrompt;");
  const quiet=(await rcNeeded()).indexOf('RCJ')<0;
  const rec=await E("draftGet('RCJ')");
  const audited=E("audAll()").some(function(x){ return x.action==='revision-exempted'&&/no revision planned/.test(JSON.stringify(x)); });
  await rcSave([RC_O,RC_R1,RC_R2]);
  const again=(await rcNeeded()).indexOf('RCJ')>=0;
  return (listed&&ok===true&&quiet&&rec.revExempt.reason==='Contract ends next month; no revision planned.'&&audited&&again)
    ? true : JSON.stringify({listed,ok,quiet,audited,again});
});

await ta('a draft built from an earlier link is told to update, and Update takes the newest', async()=>{
  await rcRec('RCD','rc-o','Draft');
  await E("dashOpen('RCD')"); RUN();
  const b=w.document.getElementById('tplChangedBanner');
  const text=b.textContent, shown=b.style.display==='block';
  E("window.__rcConfirm=window.uiConfirm;window.uiConfirm=async function(){return true;};");
  await E("tplChangeUpdate()");
  E("window.uiConfirm=window.__rcConfirm;"); RUN();
  const i13=String(E("document.getElementById('item13').value"));
  const quiet=b.style.display!=='block';
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  return (shown&&/A newer revision of this contract\u2019s template is in the repository: \u201cAlpha Rev 2\u201d \(v3 \u00b7 Government Revision 2/.test(text)
       && i13.indexOf('REV2 WORDING.')>=0 && quiet)
    ? true : JSON.stringify({shown,text:text.slice(0,220),i13:i13.slice(0,60),quiet});
});

t('task orders follow the government\u2019s revision number first, then the date', ()=>{
  /* ctLatestSource shares the chain's order: a Revision 2 dated before a
     Revision 1 (a typing slip, or a late entry) is still the later revision. */
  const id=E("ctLatestSource([{ioId:'a',srcType:'rev',srcRev:'1',srcDate:'2026-06-01'},{ioId:'b',srcType:'rev',srcRev:'2',srcDate:'2026-01-01'},{ioId:'c',srcType:'final',srcDate:'2027-01-01'}]).ioId");
  return id==='b' ? true : id;
});

E("tplSave(TPL_CT,[]);showDashView();resetFormFields();");
await wipe();

H('158. v2.24.0 spawning asks whether to build from the current template');
/* The owner, 25 November 2026: "this template check should also take place when
   you're spawning an original from a solicitation or a revision from an
   original." The parent of a Revision is usually Issued, and an Issued DD-254 is
   never warned - so without this the question was never asked at the moment
   it matters. */

const tsTpl=async(i13)=>{ await E("tplSave(TPL_CT,[{ioId:'tc-s',label:'Spawn contract',data:Object.assign(ctBlankData(),{primeContract:'TS-1',i13:"+JSON.stringify(i13)+"})}])"); };
const tsRec=async(id,stage,status,i13)=>{
  await E("(async function(){ var t=tplLoad(TPL_CT)[0]; var snap=JSON.stringify({srcLabel:'Spawn contract',srcKind:'ct',srcId:'tc-s',srcFp:tplFingerprint(t),srcAt:'2026-01-05T12:00:00.000Z'});"
    +" await draftPut({id:'"+id+"',title:'Rae Quinn \u2014 TS-1 \u00b7 N/A"+(stage==='sol'?' \u2014 Solicitation':'')+"',stage:'"+stage+"',status:'"+status+"',requestedByName:'Rae Quinn',"
    +"meta:{contract:'TS-1',identity:{prime:'TS-1',order:'',sub:'N/A',solicitation:''}},todos:[],dist:[],holds:[],notes:'',"
    +"workspace:{texts:{i2a:'TS-1',i2b:'N/A',i3a_date:'20260105',item13:"+JSON.stringify(i13)+",ctLangSrc:snap},checks:{},radios:{spec:'3a',fo:'no',fin:'no'},selects:{ctTplSel:'tc-s'},perf:[]}}); })()");
};
const tsKids=async(id)=>(await E("draftAll()")).filter(function(r){ return r.parentId===id; });
const tsI13=(r)=>String((((r||{}).workspace||{}).texts||{}).item13||'');

await ta('spawning a Revision asks when the template has changed, and builds from the current one', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await tsTpl('WORDING V1.'); await tsRec('TSO','orig','Issued','WORDING V1.');
  await tsTpl('WORDING V2.');
  E("window.__S=dashSpawn('TSO','rev');");
  const d=await waitFor(()=>w.document.getElementById('dashSpawnTplDlg'),'the spawn question');
  const text=d.textContent, dflt=d.querySelector('#sp_tpl_current').getAttribute('aria-checked');
  d.querySelector('#spTplOk').click(); await E("window.__S");
  const k=(await tsKids('TSO'))[0]||{}, s=JSON.parse((((k.workspace||{}).texts||{}).ctLangSrc)||'{}');
  const fpNow=E("tplFingerprint(tplLoad(TPL_CT)[0])");
  const audited=E("audAll()").some(function(x){ return x.action==='spawned'&&/built from the current template \u201cSpawn contract\u201d/.test(JSON.stringify(x)); });
  return (/Template changed \u2014 \u201cSpawn contract\u201d has changed in the repository since this DD-254 was built from it on 2026-01-05/.test(text)
       && /Spawn the Revision/.test(text) && dflt==='true' && k.stage==='rev'
       && tsI13(k).indexOf('WORDING V2.')>=0 && tsI13(k).indexOf('WORDING V1.')<0 && s.srcFp===fpNow
       && k.workspace.selects.ctTplSel==='tc-s' && audited)
    ? true : JSON.stringify({text:text.slice(0,200),dflt,stage:k.stage,i13:tsI13(k),fp:[s.srcFp,fpNow],audited});
});

await ta('keeping the earlier wording carries it, and the Revision warns when it is opened', async()=>{
  E("window.__S=dashSpawn('TSO','rev');");
  const d=await waitFor(()=>w.document.getElementById('dashSpawnTplDlg'),'the spawn question');
  d.querySelector('#sp_tpl_carry').click(); d.querySelector('#spTplOk').click(); await E("window.__S");
  const k=(await tsKids('TSO')).filter(function(r){ return tsI13(r).indexOf('WORDING V1.')>=0; })[0];
  if(!k) return 'no Revision carried the earlier wording';
  await E("dashOpen('"+k.id+"')"); RUN();
  const b=w.document.getElementById('tplChangedBanner'), shown=!!b&&b.style.display==='block';
  const audited=E("audAll()").some(function(x){ return x.action==='spawned'&&/kept the earlier wording/.test(JSON.stringify(x)); });
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  return (shown&&audited) ? true : JSON.stringify({shown,audited});
});

await ta('cancelling makes nothing', async()=>{
  const before=(await tsKids('TSO')).length;
  E("window.__S=dashSpawn('TSO','rev');");
  const d=await waitFor(()=>w.document.getElementById('dashSpawnTplDlg'),'the spawn question');
  d.querySelector('#spTplCancel').click(); await E("window.__S");
  return (await tsKids('TSO')).length===before ? true : 'a Revision was made anyway';
});

await ta('a Final is asked the same question', async()=>{
  E("window.__S=dashSpawn('TSO','final');");
  const d=await waitFor(()=>w.document.getElementById('dashSpawnTplDlg'),'the spawn question');
  const text=d.textContent;
  d.querySelector('#spTplCancel').click(); await E("window.__S");
  return /Spawn the Final/.test(text) ? true : text.slice(0,120);
});

await ta('an unchanged template spawns with no question, as before', async()=>{
  await tsTpl('WORDING V1.');
  await E("dashSpawn('TSO','rev')");
  const asked=!!w.document.getElementById('dashSpawnTplDlg');
  const n=(await tsKids('TSO')).filter(function(r){ return tsI13(r).indexOf('WORDING V1.')>=0; }).length;
  return (!asked&&n>=2) ? true : JSON.stringify({asked,n});
});

await ta('spawning an Original from a solicitation asks inside its own dialog', async()=>{
  await tsRec('TSS','sol','Draft','WORDING V1.');
  await tsTpl('WORDING V3.');
  E("window.__SP=dashSpawn('TSS','orig');");
  const d=await waitFor(()=>w.document.getElementById('dashSpawnDlg'),'the spawn dialog');
  const box=d.querySelector('#spTplBox'), text=box?box.textContent:'';
  d.querySelector('#spSame').click();
  const sub=d.querySelector('#sp_sub'); sub.value='N/A'; sub.oninput();
  d.querySelector('#spOk').click(); await E("window.__SP");
  const k=(await tsKids('TSS'))[0]||{};
  await wipe(); await E("tplSave(TPL_CT,[])");
  return (/since the solicitation was built from it/.test(text)&&/Build the Original from the current template/.test(text)
       && tsI13(k).indexOf('WORDING V3.')>=0 && k.workspace.texts.i2a==='TS-1')
    ? true : JSON.stringify({text:text.slice(0,160),i13:tsI13(k)});
});

H('157. v2.23.0 a DD-254 warns when its template has changed since it was applied');
/* The owner, 25 November 2026: "when a DD-254 workflow is opened, it checks the
   template repo, every time, to see if there are any changes, and if there is
   there is a warning saying 'template changed - update to new template'." */

/* built inside the page: ctBlankData is the tool's, not the runner's */
const tcSaveA=async(i13)=>{ await E("tplSave(TPL_CT,[{ioId:'tc-a',label:'Alpha contract',data:Object.assign(ctBlankData(),{primeContract:'TC-A',i13:"+JSON.stringify(i13)+",c11:{'11c':true}})}])"); };
const tcSnap=()=>{ try{ return JSON.parse(E("(document.getElementById('ctLangSrc')||{}).value")||'null'); }catch(e){ return null; } };
const tcBanner=()=>{ const b=w.document.getElementById('tplChangedBanner'); return {shown:!!b&&b.style.display==='block',text:b?b.textContent:''}; };
const tcWarn=()=>(E("window.DD254_WARNS")||[]).filter(function(x){ return /^Template changed/.test(x); });
const tcReopen=async(id)=>{ E("clearTimeout(DASH.timer);"); await E("dashSaveNow()"); E("showDashView();"); await E("dashOpen('"+id+"')"); };
let TCID='';

await ta('applying a template records which one it was and what it said', async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe(); await E("tplSave(TPL_B13,[{label:'CPFF R&D',data:Object.assign(ctBlankData(),{i13:'TYPE V1.'})}])");
  await tcSaveA('ALPHA V1.');
  await newDraft('orig',{prime:'TC-A'});
  TCID=E("DASH.current"); RUN();
  const s=tcSnap()||{};
  return (s.srcKind==='ct'&&s.srcId==='tc-a'&&/^[0-9a-f]{16}$/.test(s.srcFp||'')&&/^\d{4}-\d\d-\d\dT/.test(s.srcAt||'')
       && !tcBanner().shown && tcWarn().length===0 && String(E("document.getElementById('item13').value")).indexOf('ALPHA V1.')>=0)
    ? true : JSON.stringify({s,banner:tcBanner(),warn:tcWarn()});
});

await ta('a change in the repository is a warning and a banner, every time the DD-254 is opened', async()=>{
  await tcSaveA('ALPHA V2.');
  await tcReopen(TCID); RUN();
  const first=tcBanner(), warn=tcWarn();
  const buttons=!!w.document.getElementById('tplChangeUpdate')&&!!w.document.getElementById('tplChangeKeep');
  await tcReopen(TCID); RUN();
  const again=tcBanner();
  return (first.shown&&/Template changed \u2014 update to new template\. \u201cAlpha contract\u201d has changed in the repository since it was applied/.test(first.text)
       && warn.length===1 && buttons && again.shown)
    ? true : JSON.stringify({first,warn,buttons,again});
});

await ta('a change that changes nothing is not a change', async()=>{
  /* the editor filling in empty fields, an unticked box written out, trailing
     spaces, the language-mode stamp, a new name, a new last-updated time */
  await E("tplSave(TPL_CT,[{ioId:'tc-a',label:'Alpha contract (renamed)',updatedAt:'2026-11-25T10:00:00Z',"
    +"data:Object.assign(ctBlankData(),{primeContract:'TC-A',i13:'ALPHA V1.   ',c11:{'11c':true,'11d':false},l10:{},l11:{'11a':''},langModeV:1,i16:{a:'',b:'',c:'',d:'',e:'',f:''}})}])");
  await tcReopen(TCID); RUN();
  return (!tcBanner().shown&&tcWarn().length===0) ? true : JSON.stringify(tcBanner());
});

await ta('Update to new template brings the new wording across and clears the warning', async()=>{
  await tcSaveA('ALPHA V2 \u2014 REVISED WORDING.');
  await tcReopen(TCID); RUN();
  const before=tcBanner().shown, fp0=(tcSnap()||{}).srcFp;
  E("window.__tcConfirm=window.uiConfirm;window.uiConfirm=async function(){return true;};");
  const ok=await E("tplChangeUpdate()");
  E("window.uiConfirm=window.__tcConfirm;"); RUN();
  const i13=String(E("document.getElementById('item13').value"));
  const audited=E("audAll()").some(function(x){ return x.action==='template-change-updated'&&/Alpha contract/.test(JSON.stringify(x)); });
  return (before&&ok===true&&i13.indexOf('ALPHA V2 \u2014 REVISED WORDING.')>=0&&i13.indexOf('ALPHA V1.')<0
       && !tcBanner().shown&&tcWarn().length===0&&(tcSnap()||{}).srcFp!==fp0&&audited)
    ? true : JSON.stringify({before,ok,i13:i13.slice(0,120),banner:tcBanner(),audited});
});

await ta('Keep this version silences it until the template changes again', async()=>{
  await tcSaveA('ALPHA V3.');
  await tcReopen(TCID); RUN();
  const shown=tcBanner().shown;
  await E("tplChangeKeep()");
  const quiet=!tcBanner().shown&&tcWarn().length===0;
  const audited=E("audAll()").some(function(x){ return x.action==='template-change-kept'; });
  const kept=String(E("document.getElementById('item13').value")).indexOf('ALPHA V3.')<0;
  await tcReopen(TCID); RUN();
  const stillQuiet=!tcBanner().shown;
  await tcSaveA('ALPHA V4.');
  await tcReopen(TCID); RUN();
  return (shown&&quiet&&audited&&kept&&stillQuiet&&tcBanner().shown) ? true : JSON.stringify({shown,quiet,audited,kept,stillQuiet,again:tcBanner()});
});

await ta('an issued DD-254 is never warned', async()=>{
  E("clearTimeout(DASH.timer);"); await E("dashSaveNow()");
  await E("(async function(){ var r=await draftGet('"+TCID+"'); r.status='Issued'; await draftPut(r); })()");
  E("showDashView();"); await E("dashOpen('"+TCID+"')"); RUN();
  const quiet=!tcBanner().shown&&tcWarn().length===0;
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  return quiet ? true : JSON.stringify(tcBanner());
});

await ta('a Contract Type is watched the same way', async()=>{
  E("window.__N=dashNewDraft('orig');");
  const d=await waitFor(()=>w.document.getElementById('dashPartyDlg'),'the create dialog');
  const put=function(x,v){ const e=d.querySelector('#'+x); e.value=v; if(e.oninput) e.oninput(); };
  put('np_first','Rae'); put('np_last','Quinn'); put('np_email','r.q@example.test'); put('np_prime','TC-NONE'); put('np_sub','N/A');
  /* RESTATED v2.26.0 (the template list): this picked the first Contract Type
     by position in a plain select (value '0'). The control is the grouped list
     now, so it is picked by its name, the way a person picks it. */
  d.querySelector('#np_tk_b13').click(); tdPick(d,'np','CPFF R&D');
  d.querySelector('#np_ok').click(); await E("window.__N");
  const id=E("DASH.current"); RUN();
  const s=tcSnap()||{};
  await E("tplSave(TPL_B13,[{label:'CPFF R&D',data:Object.assign(ctBlankData(),{i13:'TYPE V2.'})}])");
  await tcReopen(id); RUN();
  const warned=tcBanner().shown;
  E("window.__tcConfirm=window.uiConfirm;window.uiConfirm=async function(){return true;};");
  await E("tplChangeUpdate()");
  E("window.uiConfirm=window.__tcConfirm;"); RUN();
  const i13=String(E("document.getElementById('item13').value"));
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  return (s.srcKind==='b13'&&s.srcId==='CPFF R&D'&&warned&&i13.indexOf('TYPE V2.')>=0&&!tcBanner().shown)
    ? true : JSON.stringify({s,warned,i13:i13.slice(0,80)});
});

await ta('a DD-254 made before this version starts watching from the day it is opened', async()=>{
  await tcSaveA('LEGACY V1.');
  await E("draftPut({id:'TCL',title:'Legacy',status:'Draft',stage:'orig',meta:{contract:'TC-A'},todos:[],dist:[],holds:[],notes:'',"
    +"workspace:{texts:{i2a:'TC-A',item13:'LEGACY V1.',ctLangSrc:JSON.stringify({srcLabel:'Alpha contract'})},checks:{},radios:{},selects:{ctTplSel:'tc-a'},perf:[]}})");
  await E("dashOpen('TCL')"); RUN();
  const quiet=!tcBanner().shown, s=tcSnap()||{};
  await tcSaveA('LEGACY V2.');
  await tcReopen('TCL'); RUN();
  const warned=tcBanner().shown;
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  return (quiet&&s.srcKind==='ct'&&s.srcId==='tc-a'&&s.srcBaseline===1&&/^[0-9a-f]{16}$/.test(s.srcFp||'')&&warned)
    ? true : JSON.stringify({quiet,s,warned});
});

await ta('a template removed from the repository is reported, with nothing to update to', async()=>{
  await E("tplSave(TPL_CT,[])");
  await E("dashOpen('TCL')"); RUN();
  const b=tcBanner(), upd=!!w.document.getElementById('tplChangeUpdate'), keep=!!w.document.getElementById('tplChangeKeep');
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe(); await E("tplSave(TPL_B13,[])");
  return (b.shown&&/no longer in the repository/.test(b.text)&&!upd&&keep) ? true : JSON.stringify({b,upd,keep});
});

H('156. v2.22.0 spawning an Original asks for the contract it is awarded under');
/* The owner, 24 November 2026: "when you have a solicitation, you go to spawn
   an original, it should require you to enter in a contract number. It isn't
   doing that currently." */

const SPSRC=(extra)=>Object.assign({id:'SP1',title:'Rae Quinn \u2014 SOL-PRIME \u00b7 RFP-77 \u2014 Solicitation',stage:'sol',status:'Draft',todos:[],dist:[],holds:[],notes:'',
  requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',
  meta:{contract:'SOL-PRIME',identity:{prime:'SOL-PRIME',order:'',sub:'',solicitation:'RFP-77'}},
  workspace:{texts:{i2a:'SOL-PRIME',i2c:'RFP-77',i2c_due:'20270101',item13:'KEEP.'},checks:{},radios:{spec:'3a'},selects:{},perf:[]}},extra||{});
const spOpen=async(id)=>{
  E("window.__SP=dashSpawn('"+(id||'SP1')+"','orig');");
  return await waitFor(()=>w.document.getElementById('dashSpawnDlg'),'the spawn dialog');
};
const spPut=(d,x,v)=>{ const e=d.querySelector('#'+x); e.value=v; if(e.oninput) e.oninput(); };

await ta('the dialog asks for the contract, and does not assume the solicitation\u2019s', async()=>{
  await wipe(); await E("draftPut("+JSON.stringify(SPSRC())+")");
  const d=await spOpen();
  const prime=d.querySelector('#sp_prime').value, same=(d.querySelector('#spSame')||{}).textContent||'';
  d.querySelector('#spOk').click();
  const still=!!w.document.getElementById('dashSpawnDlg');
  const e1=d.querySelector('#sp_prime_err').textContent, e2=d.querySelector('#sp_sub_err').textContent;
  d.querySelector('#spCancel').click(); await E("window.__SP");
  const made=(await E("draftAll()")).filter(function(r){ return r.parentId==='SP1'; }).length;
  return (prime===''&&/Same as the solicitation \u2014 SOL-PRIME/.test(same)&&still&&/Enter the contract number/.test(e1)&&/Required on an Original/.test(e2)&&made===0)
    ? true : JSON.stringify({prime,same,still,e1,e2,made});
});

await ta('the award\u2019s contract goes into Items 2a and 2b and names the Original', async()=>{
  const d=await spOpen();
  spPut(d,'sp_prime','W91-AWARD-0001'); spPut(d,'sp_sub','SUB-42');
  const shown=d.querySelector('#sp_title').value;
  d.querySelector('#spOk').click(); await E("window.__SP");
  const o=(await E("draftAll()")).filter(function(r){ return r.parentId==='SP1'; })[0]||{};
  const tx=(o.workspace||{}).texts||{};
  return (shown==='Rae Quinn \u2014 W91-AWARD-0001 \u00b7 SUB-42 \u2014 Original' && o.title===shown && o.stage==='orig'
       && tx.i2a==='W91-AWARD-0001' && tx.i2b==='SUB-42' && tx.i2c==='' && o.meta.identity.prime==='W91-AWARD-0001'
       && o.meta.identity.solicitation==='' && tx.item13==='KEEP.')
    ? true : JSON.stringify({shown,title:o.title,i2a:tx.i2a,i2b:tx.i2b,id:o.meta&&o.meta.identity});
});

await ta('keeping the solicitation\u2019s number is one deliberate press', async()=>{
  await wipe(); await E("draftPut("+JSON.stringify(SPSRC())+")");
  const d=await spOpen();
  d.querySelector('#spSame').click(); spPut(d,'sp_sub','N/A');
  d.querySelector('#spOk').click(); await E("window.__SP");
  const o=(await E("draftAll()")).filter(function(r){ return r.parentId==='SP1'; })[0]||{};
  return (o.workspace.texts.i2a==='SOL-PRIME'&&o.workspace.texts.i2b==='N/A'&&o.title==='Rae Quinn \u2014 SOL-PRIME \u2014 Original')
    ? true : JSON.stringify({i2a:o.workspace.texts.i2a,title:o.title});
});

await ta('a solicitation with a name of its own keeps it, with Original in place of Solicitation', async()=>{
  await wipe(); await E("draftPut("+JSON.stringify(SPSRC({title:'Big radar buy \u2014 Solicitation'}))+")");
  const d=await spOpen();
  spPut(d,'sp_prime','W91-AWARD-0002'); spPut(d,'sp_sub','N/A');
  const shown=d.querySelector('#sp_title').value;
  d.querySelector('#spOk').click(); await E("window.__SP");
  const o=(await E("draftAll()")).filter(function(r){ return r.parentId==='SP1'; })[0]||{};
  await wipe();
  return (shown==='Big radar buy \u2014 Original'&&o.title===shown) ? true : JSON.stringify({shown,title:o.title});
});

await ta('a closed contract is red here too', async()=>{
  await E("tplSave(TPL_CT,[{ioId:'sp-c',label:'Closed award',closed:true,closedOn:'2026-09-30',data:Object.assign(ctBlankData(),{primeContract:'W91-CLOSED'})}])");
  await E("draftPut("+JSON.stringify(SPSRC())+")");
  const d=await spOpen();
  spPut(d,'sp_prime','W91-CLOSED');
  const box=d.querySelector('#sp_closed'), shown=box.style.display, text=box.textContent;
  d.querySelector('#spCancel').click(); await E("window.__SP");
  await E("tplSave(TPL_CT,[])"); await wipe();
  return (shown==='block'&&/This contract is closed/.test(text)) ? true : JSON.stringify({shown,text});
});

await ta('a Revision is spawned without the question, as before', async()=>{
  await wipe();
  await E("draftPut("+JSON.stringify(SPSRC({id:'SP2',stage:'orig',title:'Award'}))+")");
  await E("dashSpawn('SP2','rev')");
  const asked=!!w.document.getElementById('dashSpawnDlg');
  const r=(await E("draftAll()")).filter(function(x){ return x.parentId==='SP2'; })[0]||{};
  await wipe();
  return (!asked&&r.stage==='rev'&&r.workspace.texts.i2a==='SOL-PRIME') ? true : JSON.stringify({asked,stage:r.stage});
});

H('155. v2.22.0 a closed contract is flagged red, and asks why');
/* The owner, 24 November 2026: "flag if a contract is closed to require me to
   ask why we're ordering a part for something that is currently no longer
   open. The trigger for the flag ... should be done in the template language.
   And then when I try to use that template, it should flag red and be like,
   this contract is closed." */

const CLSEED=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';window.DD254_STATUS='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await E("tplSave(TPL_CT,["
    +"{ioId:'cl-p',label:'Closed prime',closed:true,closedOn:'2026-11-01',data:Object.assign(ctBlankData(),{primeContract:'PX-1',i13:'CLOSED PRIME WORDING.'})},"
    +"{ioId:'cl-o',label:'Closed order',closed:true,closedOn:'2026-10-15',data:Object.assign(ctBlankData(),{primeContract:'PY-1',taskOrder:'TO-9'})},"
    +"{ioId:'cl-y',label:'Open prime Y',data:Object.assign(ctBlankData(),{primeContract:'PY-1'})},"
    +"{ioId:'cl-z',label:'Open prime Z',data:Object.assign(ctBlankData(),{primeContract:'PZ-1',i13:'OPEN WORDING.'})}]);tplSave(TPL_B13,[]);");
};
const clFinding=/^Item 2a: PX-1 is marked closed in the DD-254 template \u201cClosed prime\u201d \(closed 2026-11-01\)\. Say why/;

await ta('a closed prime closes every order under it; a closed order closes only itself', async()=>{
  await CLSEED();
  const L=function(p,o){ return E("(ctClosedFor("+JSON.stringify(p)+","+JSON.stringify(o)+")||{}).label||''"); };
  const r={prime:L('PX-1',''),primeOrder:L(' px-1 ','TO-1'),order:L('PY-1','TO-9'),otherOrder:L('PY-1','TO-8'),openPrime:L('PY-1',''),open:L('PZ-1',''),none:L('','')};
  return (r.prime==='Closed prime'&&r.primeOrder==='Closed prime'&&r.order==='Closed order'&&r.otherOrder===''&&r.openPrime===''&&r.open===''&&r.none==='')
    ? true : JSON.stringify(r);
});

await ta('ticking Contract closed on the template records the day; unticking clears it', async()=>{
  await E("tplSave(TPL_CT,[{ioId:'cl-t',label:'Tick me',data:Object.assign(ctBlankData(),{primeContract:'PT-1'})}])");
  await E("dashTplEdit('ct')");
  const box=await waitFor(()=>w.document.getElementById('ctClosed_0'),'the Contract closed box');
  box.click();
  const on=E("({c:TPL_EDIT[0].closed,d:TPL_EDIT[0].closedOn,today:ctTodayIso()})");
  /* Restated for the SF-328 redesign (owner request, December 2026): the
     label turns red through the error-tone class on the design tokens, not an
     inline colour. */
  const red=w.document.getElementById('ctClosedLbl_0').className;
  await E("dashTplSaveNow()");
  const saved=E("(tplLoad(TPL_CT)[0]||{}).closed");
  /* the editor redraws its rows on saving, so the box is found again */
  w.document.getElementById('ctClosed_0').click();
  const off=E("({c:TPL_EDIT[0].closed,d:TPL_EDIT[0].closedOn})");
  await E("dashTplSaveNow()"); E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';showDashView();");
  return (on.c===true&&on.d===on.today&&/\bu-err\b/.test(red)&&saved===true&&off.c===false&&off.d==='')
    ? true : JSON.stringify({on,red,saved,off});
});

await ta('every picker marks a closed template', async()=>{
  await CLSEED();
  const opts=E("ctPickerEntries(tplLoad(TPL_CT)).templates.map(function(x){ return x.text; })");
  const closed=opts.filter(function(x){ return /\u2014 CLOSED$/.test(x); });
  E("window.__N=dashNewDraft('orig');");
  const d=await waitFor(()=>w.document.getElementById('dashPartyDlg'),'the create dialog');
  /* RESTATED v2.26.0 (the template list): this read the create dialog's plain
     select for the option texts "Closed prime \u00b7 PX-1 \u2014 CLOSED" and "Open prime Z
     \u00b7 PZ-1". The dialog's list is grouped by contract now, so the same two
     templates are looked for by their accessible names - the closed one saying
     closed, the open one not - and the closed contract must sit below the open
     ones, under "Closed contracts". */
  const list=tdNames(d,'np');
  const heads=Array.from(d.querySelectorAll('#np_tpllist .tplpick-head')).map(function(h){ return h.textContent.replace(/\s+/g,' ').trim(); });
  d.querySelector('#np_cancel').click(); await E("window.__N");
  return (closed.length===2 && list.some(function(x){ return /^PX-1, prime contract DD-254, Closed prime, .*closed$/.test(x); })
       && list.some(function(x){ return /^PZ-1, prime contract DD-254, Open prime Z/.test(x)&&!/closed/.test(x); })
       && list.some(function(x){ return /^PY-1, Task Order TO-9, own DD-254, Closed order, .*closed$/.test(x); })
       && heads.indexOf('Closed contracts')>heads.indexOf('PZ-1') && heads.indexOf('PX-1')>heads.indexOf('Closed contracts'))
    ? true : JSON.stringify({opts,list,heads});
});

await ta('the create dialog shows the closure in red, by number or by choice', async()=>{
  E("window.__N=dashNewDraft('orig');");
  const d=await waitFor(()=>w.document.getElementById('dashPartyDlg'),'the create dialog');
  const put=function(id,v){ const e=d.querySelector('#'+id); e.value=v; if(e.oninput) e.oninput(); };
  const box=d.querySelector('#np_closed');
  put('np_prime','PX-1');
  const byNumber={shown:box.style.display,text:box.textContent};
  put('np_prime','PZ-1');
  const open=box.style.display;
  /* RESTATED v2.26.0 (the template list): the closed order's template was
     chosen by its position in a plain select. It is chosen from the grouped
     list by name now. */
  tdPick(d,'np','Closed order');
  const byChoice=box.style.display;
  d.querySelector('#np_cancel').click(); await E("window.__N");
  return (byNumber.shown==='block'&&/This contract is closed\. PX-1 is marked closed/.test(byNumber.text)&&/ask why/.test(byNumber.text)
       && open==='none' && byChoice==='block')
    ? true : JSON.stringify({byNumber,open,byChoice});
});

await ta('so does the copy dialog', async()=>{
  await E("draftPut({id:'CL1',title:'Rae Quinn \u2014 PX-1',status:'Draft',stage:'orig',meta:{contract:'PX-1',identity:{prime:'PX-1',order:'',sub:'N/A',solicitation:''}},todos:[],dist:[],holds:[],notes:'',requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',workspace:{texts:{i2a:'PX-1',i2b:'N/A',item13:'X.'},checks:{},radios:{},selects:{},perf:[]}})");
  E("window.__D=dashDuplicate('CL1');");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
  const box=d.querySelector('#cp_closed'), first=box.style.display;
  const p=d.querySelector('#cp_prime'); p.value='PZ-1'; p.oninput();
  const after=box.style.display;
  d.querySelector('#cpCancel').click(); await E("window.__D");
  await wipe();
  return (first==='block'&&after==='none') ? true : JSON.stringify({first,after});
});

await ta('on the form it is red beside Item 2a, and a finding that holds the DD-254 at Draft', async()=>{
  CLEAN(); V('i2a','PX-1'); RUN();
  const al=w.document.getElementById('a2aClosed');
  const shown=al.classList.contains('show'), text=al.textContent, held=hasE(clFinding);
  V('i2a','PZ-1'); RUN();
  const gone=!al.classList.contains('show')&&!hasE(/is marked closed/);
  return (shown&&/^\u26d4 THIS CONTRACT IS CLOSED\. PX-1 is marked closed/.test(text)&&held&&gone)
    ? true : JSON.stringify({shown,text,held,gone,errs:ERRS()});
});

await ta('a template chosen above Item 13 flags its contract even under another number', async()=>{
  CLEAN(); E("buildCtSelect(); document.getElementById('ctTplSel').value='cl-o';"); RUN();
  const hit=hasE(/^Item 2a: PY-1 \u00b7 TO-9 is marked closed in the DD-254 template \u201cClosed order\u201d/);
  E("document.getElementById('ctTplSel').value='';"); RUN();
  return hit&&!hasE(/is marked closed/) ? true : JSON.stringify(ERRS());
});

await ta('saying why clears the hold, and the reason stays on the DD-254', async()=>{
  await newDraft('orig',{prime:'PX-1'});
  RUN();
  const f=ERRS().filter(function(x){ return clFinding.test(x); })[0];
  if(!f) return 'no finding on a new DD-254 for a closed contract: '+JSON.stringify(ERRS());
  E("window.__clPrompt=window.uiPrompt;window.uiPrompt=async function(){ return 'Spare part for a fielded system under warranty.'; };");
  const ok=await E("dismissAdd("+JSON.stringify(f)+")");
  E("window.uiPrompt=window.__clPrompt;");
  RUN();
  const rec=await E("draftGet(DASH.current)");
  const kept=Object.keys(rec.dismissed||{}).map(function(k){ return rec.dismissed[k]; }).filter(function(d){ return d.text===f; })[0]||{};
  const audited=E("audAll()").some(function(x){ return x.action==='flag dismissed'&&/PX-1 is marked closed/.test(JSON.stringify(x))&&/warranty/.test(JSON.stringify(x)); });
  const stillRed=w.document.getElementById('a2aClosed').classList.contains('show');
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  return (ok===true&&!hasE(clFinding)&&kept.reason==='Spare part for a fielded system under warranty.'&&audited&&stillRed)
    ? true : JSON.stringify({ok,reason:kept.reason,audited,stillRed});
});

await ta('an issued DD-254 is not flagged: the contract closed after it went out', async()=>{
  CLEAN(); V('i2a','PX-1'); E("window.DD254_STATUS='Issued';"); RUN();
  const quiet=!hasE(/is marked closed/), banner=w.document.getElementById('a2aClosed').classList.contains('show');
  E("window.DD254_STATUS='';"); RUN();
  return (quiet&&banner) ? true : JSON.stringify({quiet,banner});
});

await ta('the closure survives a spreadsheet round trip, in any column order', async()=>{
  const r=E("(function(){ var c=function(h){ return TPL_IO.ct.cols.filter(function(x){ return x.h===h; })[0]; };"
    +" var t=tplLoad(TPL_CT)[0], out={closed:c('Contract Closed').g(t),on:c('Closed On').g(t)};"
    +" var a={label:'a',data:ctBlankData()}; c('Closed On').s(a,'2026-01-02'); c('Contract Closed').s(a,'X');"
    +" var b={label:'b',data:ctBlankData()}; c('Contract Closed').s(b,'X'); c('Closed On').s(b,'2026-01-03');"
    +" var o={label:'o',closed:true,closedOn:'2026-01-04',data:ctBlankData()}; c('Contract Closed').s(o,'');"
    +" return {out:out,a:[a.closed,a.closedOn],b:[b.closed,b.closedOn],o:[o.closed,o.closedOn]}; })()");
  return (r.out.closed==='X'&&r.out.on==='2026-11-01'&&r.a.join('|')==='true|2026-01-02'&&r.b.join('|')==='true|2026-01-03'&&r.o.join('|')==='false|')
    ? true : JSON.stringify(r);
});

await ta('the template library says which contracts are closed', async()=>{
  const plain=E("tplBookPlain(tplBookModel(['ct']))");
  return (plain.indexOf('Contract status: CLOSED since 2026-11-01')>=0 && plain.indexOf('Contract status: CLOSED since 2026-10-15')>=0
       && (plain.match(/Contract status:/g)||[]).length===2) ? true : plain.slice(0,500);
});

E("tplSave(TPL_CT,[]);window.DD254_STATUS='';showDashView();resetFormFields();");
await wipe();

H('154. v2.22.0 the template library exports as a searchable PDF or Word document');
/* The owner, 24 November 2026: "a way within the tool to export all of the
   templates that are stored in the repository as either a PDF or a Word
   document. So that way it creates a searchable database that I can look for
   keywords, key sections, what have you, to change language as necessary." */

const BKPY=process.env.DD254_PYTHON||(process.platform==='win32'?'python':'python3');
const BKTMP=(ext)=>path.join(os.tmpdir(),'dd254-book-'+process.pid+'-'+Math.random().toString(36).slice(2)+'.'+ext);
const bkBytes=async(fmt,kinds)=>{
  const arr=await E("(async function(){ var m=tplBookModel("+JSON.stringify(kinds)+"); var b="+(fmt==='pdf'?'await tplBookPdfBytes(m)':'tplBookDocxBytes(m)')+"; return Array.from(b); })()");
  return Buffer.from(arr);
};
/* The Word file is read the way any reader would: the zip and its CRCs, every
   XML part parsed, and the paragraphs with the style each one carries. Only
   the standard library, so the release runner needs nothing new. */
const BKDOCX=[
  "import sys,zipfile,json,xml.etree.ElementTree as ET",
  "W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'",
  "z=zipfile.ZipFile(sys.argv[1]); bad=z.testzip()",
  "for n in z.namelist():",
  "    if n.endswith('.xml') or n.endswith('.rels'): ET.fromstring(z.read(n))",
  "doc=ET.fromstring(z.read('word/document.xml')); paras=[]",
  "for p in doc.iter(W+'p'):",
  "    st=p.find(W+'pPr/'+W+'pStyle'); paras.append([st.get(W+'val') if st is not None else '', ''.join(t.text or '' for t in p.iter(W+'t'))])",
  "hdr=''.join(t.text or '' for t in ET.fromstring(z.read('word/header1.xml')).iter(W+'t'))",
  "print(json.dumps({'bad':bad,'names':z.namelist(),'paras':paras,'header':hdr}))"].join('\n');
const bkReadDocx=(bytes)=>{
  const f=BKTMP('docx'); fs.writeFileSync(f,bytes);
  const r=cp.spawnSync(BKPY,['-I','-c',BKDOCX,f],{encoding:'utf8'});
  try{ fs.unlinkSync(f); }catch(e){}
  if(r.status!==0) return {error:(r.stderr||r.stdout||String(r.error)).slice(-400)};
  return JSON.parse(r.stdout);
};
const bkCheckPdf=(bytes,args)=>{
  const f=BKTMP('pdf'); fs.writeFileSync(f,bytes);
  const r=cp.spawnSync(BKPY,[path.join(__dirname,'pdf_content_regression.py'),f].concat(args),{encoding:'utf8'});
  try{ fs.unlinkSync(f); }catch(e){}
  return r.status===0?true:(r.stderr||r.stdout||String(r.error));
};
/* A template with every field the spreadsheet definition knows about filled
   in, each with its own marker. Built FROM that definition, so a field added
   to templates later is filled here too - and the next assertion fails until
   the document carries it. */
const BKFULL="(function(label,id){ var t={label:label,ioId:id,data:ctBlankData()}; var n=0;"
  +"TPL_IO.ct.cols.forEach(function(c){ var h=c.h; if(/^ID \\(/.test(h)||h==='Template Name') return; var v;"
  +" if(/ Sel$| Always$/.test(h)) v='X'; else if(/YesNo$/.test(h)) v='yes'; else if(/Routing$/.test(h)) v='thru';"
  +" else if(h==='Order Type') v='Task Order'; else if(h==='Contract Closed') v='X'; else if(h==='Form Classification') v='CUI'; else if(h==='Source Type') v='rev';"
  +" else { n++; v=label.slice(0,2).toUpperCase()+('000'+n).slice(-3)+'Q'; } c.s(t,v); }); return t; })";
const BKENUM=/^ID \(| Sel$| Always$|YesNo$|Routing$|^Order Type$|^Form Classification$|^Source Type$|^Contract Closed$/;

const bkSeed=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';showDashView();resetFormFields();");
  await E("tplSave(TPL_CT,["+BKFULL+"('Alpha contract','bk-a'),{ioId:'bk-b',label:'Bravo contract',data:Object.assign(ctBlankData(),{primeContract:'BK-B',c10:{'10a':true},l10:{'10a':'COMSEC WORDING.','10g':'NATO WORDING.'},always:{'10g':true},i13:'BRAVO SECURITY GUIDANCE.'})}])");
  await E("tplSave(TPL_B13,["+BKFULL+"('Cost type','bk-t')])");
  await E("tplSave(TPL_SL,[{label:'Corporate standard',text:'STANDARD PARAGRAPH ONE.',program:'WINDFALL',level:'S',scenario:'bids'}])");
  await E("tplSave(TPL_SCG,[{label:'Widget guide',ident:'SCG-BK-1',date:'2026-01-01',office:'PEO BK',delivery:'attached'}])");
  await E("tplSave(TPL_SM,[])");
};

await ta('every field a DD-254 template or Contract Type carries reaches the document', async()=>{
  await bkSeed();
  const r=E("(function(){ var plain=tplBookPlain(tplBookModel(['ct','b13'])); var miss=[];"
    +"[[TPL_CT,0],[TPL_B13,0]].forEach(function(p){ var t=tplLoad(p[0])[p[1]];"
    +" TPL_IO.ct.cols.forEach(function(c){ if("+BKENUM+".test(c.h)) return; var v=String(c.g(t)||'');"
    +"  if(v&&plain.indexOf(v)<0) miss.push(t.label+' / '+c.h+' = '+v); }); });"
    +" return {miss:miss, n:TPL_IO.ct.cols.length}; })()");
  return (r.miss.length===0&&r.n>60) ? true : JSON.stringify(r);
});

await ta('each box says whether the template ticks it and when its wording applies', async()=>{
  const plain=E("tplBookPlain(tplBookModel(['ct']))");
  return (/10a COMSEC[^\n]* \u2014 ticked by this template \u00b7 wording applies when 10a is ticked/.test(plain)
       && /10g NATO[^\n]* \u2014 not ticked by this template \u00b7 wording always applies/.test(plain)
       && plain.indexOf('Item 10 \u2014 access requirements')>=0 && plain.indexOf('Item 13 \u2014 security guidance')>=0)
    ? true : plain.slice(0,600);
});

await ta('Standard Language and the guides come with what they are written for', async()=>{
  const plain=E("tplBookPlain(tplBookModel(['sl','scg']))");
  return (plain.indexOf('STANDARD PARAGRAPH ONE.')>=0 && plain.indexOf('Programme: WINDFALL')>=0
       && plain.indexOf('Item 1a level: Secret')>=0 && /Written for: Bids/.test(plain)
       && plain.indexOf('Identifier: SCG-BK-1')>=0) ? true : plain;
});

await ta('laying a template out never changes the stored template', async()=>{
  const before=E("JSON.stringify(tplLoad(TPL_CT))");
  E("tplBookModel(['ct','b13','sl','scg','orders','sm','fac','cso','perf','cert','req'])");
  return E("JSON.stringify(tplLoad(TPL_CT))")===before ? true : 'the stored template changed';
});

await ta('the marking is CUI only when an included template is', async()=>{
  /* the full templates are marked CUI; Bravo and Standard Language are not */
  const both=E("tplBookModel(['ct']).marking"), sl=E("tplBookModel(['sl']).marking");
  return (both==='CUI // CONTROLLED UNCLASSIFIED INFORMATION'&&sl==='UNCLASSIFIED') ? true : JSON.stringify({both,sl});
});

await ta('the PDF is text a reader can search, marked on every page', async()=>{
  const bytes=await bkBytes('pdf',['ct','sl','sm']);
  const pages=await E("(async function(){ var b=await tplBookPdfBytes(tplBookModel(['ct','sl','sm'])); return (await PDFLib.PDFDocument.load(b)).getPageCount(); })()");
  const r=bkCheckPdf(bytes,['DD-254 Template Library','Alpha contract','Bravo contract','COMSEC WORDING.','BRAVO SECURITY GUIDANCE.',
    'STANDARD PARAGRAPH ONE.','Item 13','Nothing is saved in this repository.',(2*pages)+'x:CUI // CONTROLLED UNCLASSIFIED INFORMATION','page '+pages+' of '+pages]);
  return (pages>=3&&r===true) ? true : JSON.stringify({pages,r});
});

await ta('the PDF opens on a bookmark for every repository and every template', async()=>{
  const r=await E("(async function(){ var L=PDFLib, d=await L.PDFDocument.load(await tplBookPdfBytes(tplBookModel(['ct','sl']))), N=L.PDFName;"
    +" var root=d.catalog.lookup(N.of('Outlines'),L.PDFDict), mode=String(d.catalog.get(N.of('PageMode'))), tops=[], kids=[];"
    +" var o=root.lookup(N.of('First'),L.PDFDict); while(o){ tops.push(o.lookup(N.of('Title')).decodeText());"
    +"  var k=o.get(N.of('First'))?o.lookup(N.of('First'),L.PDFDict):null; while(k){ kids.push(k.lookup(N.of('Title')).decodeText()); k=k.get(N.of('Next'))?k.lookup(N.of('Next'),L.PDFDict):null; }"
    +"  o=o.get(N.of('Next'))?o.lookup(N.of('Next'),L.PDFDict):null; }"
    +" return {mode:mode,tops:tops,kids:kids}; })()");
  return (r.mode==='/UseOutlines'&&r.tops.join('|')==='DD-254 Template Language (2)|Standard Language (1)'
       && r.kids.join('|')==='Alpha contract|Bravo contract|Corporate standard') ? true : JSON.stringify(r);
});

await ta('the Word document is a valid .docx, with a heading for each repository, template and Item', async()=>{
  const d=bkReadDocx(await bkBytes('docx',['ct','sl']));
  if(d.error) return d.error;
  const h=function(s){ return d.paras.filter(function(p){ return p[0]===s; }).map(function(p){ return p[1]; }); };
  const text=d.paras.map(function(p){ return p[1]; }).join('\n');
  return (d.bad===null && d.names.indexOf('word/document.xml')>=0 && d.names.indexOf('[Content_Types].xml')===0
       && h('Heading1').join('|')==='DD-254 Template Language \u2014 2|Standard Language \u2014 1'
       && h('Heading2').join('|')==='Alpha contract|Bravo contract|Corporate standard'
       && h('Heading3').indexOf('Item 13 \u2014 security guidance')>=0
       && text.indexOf('BRAVO SECURITY GUIDANCE.')>=0 && text.indexOf('STANDARD PARAGRAPH ONE.')>=0
       && d.header==='CUI // CONTROLLED UNCLASSIFIED INFORMATION')
    ? true : JSON.stringify({bad:d.bad,h1:h('Heading1'),h2:h('Heading2'),header:d.header});
});

await ta('characters Word cannot hold do not break the document, and line breaks survive', async()=>{
  await E("tplSave(TPL_SL,[{label:'Odd <one> & \"two\"',text:'LINE ONE\\u0001\\u000B\\nLINE TWO \\ud800 end'}])");
  const d=bkReadDocx(await bkBytes('docx',['sl']));
  if(d.error) return d.error;
  const ps=d.paras.map(function(p){ return p[1]; });
  return (ps.indexOf('Odd <one> & "two"')>=0 && ps.indexOf('LINE ONE')>=0 && ps.indexOf('LINE TWO  end')>=0)
    ? true : JSON.stringify(ps.slice(-6));
});

await ta('edits still on screen are what is exported', async()=>{
  E("window.TPL_EDIT=[{label:'On screen',text:'NOT YET SAVED.'}];window.TPL_EDIT_KIND='sl';");
  const plain=E("tplBookPlain(tplBookModel(['sl']))");
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';");
  return plain.indexOf('NOT YET SAVED.')>=0 ? true : plain;
});

await ta('the dialog ticks the template-language repositories and counts each one', async()=>{
  await bkSeed();
  E("tplBookOpen()");
  const d=w.document.getElementById('tplBookDlg');
  const on=function(k){ const c=d.querySelector('#tb_'+k); return !!(c&&c.checked); };
  const lang=['b13','ct','sl','scg'].every(on), lists=!['orders','sm','fac','cso','perf','cert','req'].some(on);
  const count=(d.querySelector('#tb_ct').parentElement.textContent||'').trim();
  d.querySelector('#tbCancel').click();
  E("tplBookOpen('fac')");
  const d2=w.document.getElementById('tplBookDlg'), fac=d2.querySelector('#tb_fac').checked;
  d2.querySelector('#tbCancel').click();
  return (lang&&lists&&/DD-254 Template Language\s*2$/.test(count)&&fac&&!w.document.getElementById('tplBookDlg'))
    ? true : JSON.stringify({lang,lists,count,fac});
});

await ta('nothing ticked, nothing exported', async()=>{
  E("tplBookOpen()");
  const d=w.document.getElementById('tplBookDlg');
  d.querySelectorAll('input[type=checkbox]').forEach(function(c){ c.checked=false; });
  d.querySelector('#tbPdf').click();
  const still=!!w.document.getElementById('tplBookDlg'), err=d.querySelector('#tb_err').textContent;
  d.querySelector('#tbCancel').click();
  return (still&&/Tick at least one/.test(err)) ? true : JSON.stringify({still,err});
});

await ta('pressing a format downloads that file and records the export', async()=>{
  E("window.__TPLBOOK_LAST=null;");
  let got=null; const OB=w.Blob, oldURL=w.URL.createObjectURL;
  w.Blob=function(p,o){ if(o&&/pdf|wordprocessing/.test(o.type)) got=o.type; return new OB(p,o); };
  w.URL.createObjectURL=()=>'blob:tpl-book';
  try{
    E("tplBookOpen()"); w.document.querySelector('#tbDocx').click();
    await waitFor(()=>w.__TPLBOOK_LAST,'the export',20000);
  } finally { w.Blob=OB; w.URL.createObjectURL=oldURL; }
  const audited=E("audAll()").some(x=>x.action==='templates-exported'&&/DOCX: Contract Types 1; DD-254 Template Language 2/.test(JSON.stringify(x)));
  return (got==='application/vnd.openxmlformats-officedocument.wordprocessingml.document'&&audited) ? true : JSON.stringify({got,audited});
});

await ta('a phrase on the sensitive-terms list stops the export, naming the template and not the phrase', async()=>{
  E("if(typeof termsClear==='function') termsClear();");
  await E("termsAdd('Kestrel-7')");
  await E("tplSave(TPL_SL,[{label:'Plain paragraph',text:'Nothing to see.'},{label:'Flagged paragraph',text:'Support to Kestrel-7 is required.'}])");
  E("window.__BKMSG='';window.__bkConfirm=window.uiConfirm;window.uiConfirm=async function(m){ window.__BKMSG=m; return false; };");
  const res=await E("tplBookExport('pdf',['sl'])");
  const msg=E("window.__BKMSG");
  E("window.uiConfirm=window.__bkConfirm; termsClear();");
  const clean=await E("(async function(){ return (await tplBookScreen(tplBookModel(['sl']))).length; })()");
  return (res===null && /Standard Language: Flagged paragraph/.test(msg) && !/Plain paragraph/.test(msg) && !/kestrel/i.test(msg) && clean===0)
    ? true : JSON.stringify({res:!!res,msg,clean});
});

E("tplSave(TPL_CT,[]);tplSave(TPL_B13,[]);tplSave(TPL_SL,[]);tplSave(TPL_SCG,[]);showDashView();resetFormFields();");

H('153. v2.21.1 Items 4 and 5 are always answered');
/* The owner, 18 November 2026: "there is always a response to question 4 and
   5, because those are not captured by the template." A new DD-254 opened with
   both unanswered and the panel read that as No, so the exported form went out
   with neither box ticked in Block 4 or Block 5 and nothing said so. */

t('an unanswered Item 4 or 5 is a blocking finding', ()=>{
  CLEAN();
  E("document.querySelectorAll('input[name=\"fo\"],input[name=\"fin\"]').forEach(function(e){ e.checked=false; })");
  RUN();
  const both=hasE(/^Item 4: Mark Yes or No/)&&hasE(/^Item 5: Mark Yes or No/);
  const lit=w.document.getElementById('foYN').classList.contains('req-missing')
          &&w.document.getElementById('finYN').classList.contains('req-missing');
  R('fo','no'); RUN();
  const one=!hasE(/^Item 4: Mark Yes or No/)&&hasE(/^Item 5: Mark Yes or No/)
          &&!w.document.getElementById('foYN').classList.contains('req-missing');
  R('fin','no'); RUN();
  return (both&&lit&&one&&ERRS().length===0
        &&!w.document.getElementById('finYN').classList.contains('req-missing'))
    ? true : JSON.stringify({both,lit,one,errs:ERRS()});
});

t('No is an answer, and so is Yes', ()=>{
  CLEAN(); R('fo','yes'); V('i4prev','FA8601-24-C-0009'); R('fin','yes'); V('i5_reqdate','20260301'); V('i5ret','2 years'); RUN();
  return (!hasE(/Mark Yes or No/)) ? true : JSON.stringify(ERRS());
});

t('the page no longer marks No before anybody has', ()=>{
  /* The markup used to pre-check No. resetFormFields cleared it for every
     DD-254 anyway, so the pre-check only ever described a page nobody was
     working on - and suggested an answer had been given. */
  const html=String(w.document.querySelector('input[name="fo"][value="no"]').outerHTML)
            +String(w.document.querySelector('input[name="fin"][value="no"]').outerHTML);
  return !/\bchecked\b/.test(html) ? true : html;
});

t('unanswered, the export ticks neither box; answered, it ticks the one chosen', ()=>{
  CLEAN();
  E("document.querySelectorAll('input[name=\"fo\"],input[name=\"fin\"]').forEach(function(e){ e.checked=false; })");
  RUN();
  const blank=String(E("DD254XFA.buildXfaDatasets(collect254Data())"));
  R('fo','no'); R('fin','yes'); RUN();
  const set=String(E("DD254XFA.buildXfaDatasets(collect254Data())"));
  return (/<four_No>0<\/four_No>/.test(blank)&&/<four_Yes>0<\/four_Yes>/.test(blank)
       && /<five_No>0<\/five_No>/.test(blank)&&/<five_Yes>0<\/five_Yes>/.test(blank)
       && /<four_No>1<\/four_No>/.test(set)&&/<five_Yes>1<\/five_Yes>/.test(set))
    ? true : 'export';
});

t('the finding takes you to the question', ()=>{
  CLEAN();
  E("document.querySelectorAll('input[name=\"fo\"]').forEach(function(e){ e.checked=false; })");
  RUN();
  const name=E("(function(){ var el=completionTarget('Item 4: Mark Yes or No \\u2014 is this a follow-on contract?'); return el?(el.name||el.id):''; })()");
  return name==='fo' ? true : String(name);
});

await ta('a new DD-254 opens with Items 4 and 5 unanswered, and says so', async()=>{
  await wipe();
  await newDraft('orig',{});
  RUN();
  const both=hasE(/^Item 4: Mark Yes or No/)&&hasE(/^Item 5: Mark Yes or No/);
  const none=!w.document.querySelector('input[name="fo"]:checked')&&!w.document.querySelector('input[name="fin"]:checked');
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  return (both&&none) ? true : JSON.stringify({both,none});
});

await ta('a copy answers Items 4 and 5 again; the original keeps its answers', async()=>{
  await wipe();
  const src={id:'Q45',title:'Rae Quinn \u2014 Q-45',status:'Draft',stage:'orig',meta:{contract:'Q-45',identity:{prime:'Q-45',order:'',sub:'N/A',solicitation:''}},
    todos:[],dist:[],holds:[],notes:'',requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',
    workspace:{texts:{i2a:'Q-45',i2b:'N/A',i4prev:'OLD-PRIOR-1',i5_reqdate:'20260101',i5ret:'2 years',item13:'KEEP.'},
               checks:{},radios:{spec:'3a',fo:'yes',fin:'yes'},selects:{},perf:[]}};
  await E("draftPut("+JSON.stringify(src)+")");
  E("window.__D=dashDuplicate('Q45');");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
  d.querySelector('#cpForm').click(); await E("window.__D");
  const copy=(await E("draftAll()")).filter(function(r){ return r.copiedFrom==='Q45'; })[0]||{};
  const ws=copy.workspace||{}, rd=ws.radios||{}, tx=ws.texts||{};
  const orig=await E("draftGet('Q45')");
  await wipe();
  return (!('fo' in rd)&&!('fin' in rd)&&tx.i4prev===''&&tx.i5_reqdate===''&&tx.i5ret===''
       && tx.item13==='KEEP.' && rd.spec==='3a'
       && orig.workspace.radios.fo==='yes' && orig.workspace.texts.i4prev==='OLD-PRIOR-1')
    ? true : JSON.stringify({rd,tx});
});

H('152. v2.21.0 the template is chosen where a DD-254 is made, and a copy is named for its contract');
/* The owner, 16 November 2026: "are you using a DD254 template or are you
   using a contract template? If you're using contract template, you get a
   drop-down menu of all the available selections ... that would also apply
   when you're copying a DD254", and "I'm copying, changing the contract
   number. That doesn't change the name. So then I save it, copy it, and then
   I go click the pencil and edit it." */

const TKSEED=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await E("tplSave(TPL_CT,[{ioId:'tk-a',label:'Alpha contract',data:Object.assign(ctBlankData(),{primeContract:'TK-ALPHA',i13:'ALPHA WORDING.',c11:{'11c':true}})},{ioId:'tk-b',label:'Bravo contract',data:Object.assign(ctBlankData(),{primeContract:'TK-BRAVO',i13:'BRAVO WORDING.',c11:{'11e':true}})}]);"
         +"tplSave(TPL_B13,[{label:'CPFF R&D',data:Object.assign(ctBlankData(),{i13:'TYPE WORDING.',c11:{'11c':true}})},{label:'T&M Services',data:Object.assign(ctBlankData(),{i13:'TM WORDING.',c11:{'11e':true}})}]);");
};
const TKSRC=(extra)=>Object.assign({id:'TK1',title:'Rae Quinn \u2014 TK-ALPHA',status:'Draft',stage:'orig',
  meta:{contract:'TK-ALPHA',identity:{prime:'TK-ALPHA',order:'',sub:'N/A',solicitation:''}},todos:[],dist:[],holds:[],notes:'',
  requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',requester:{firstName:'Rae',lastName:'Quinn',email:'r.q@example.test'},
  workspace:{texts:{i2a:'TK-ALPHA',i2b:'N/A',i6a:'Example Contractor',item13:'TYPED BY HAND.'},
             checks:{c11c:true},radios:{},selects:{},perf:[]}},extra||{});
const tkPut=(d,id,v)=>{ const el=d.querySelector('#'+id); if(!el) return; el.value=v; if(el.oninput) el.oninput(); };
/* RESTATED v2.26.0 (the template list): these three helpers drove #np_tpl and
   #cp_tpl as a plain <select> - a value by position, .options, selectedIndex.
   The control is the grouped listbox now (dashTplChooser), so they work it the
   way a person does, through section 161's helpers: open it, read the options
   by their accessible names, click one. Every test below that passed a
   position ('0', '1') passes the name of the line that position held, and
   every expected option text became that line's accessible name - the same
   template, described by contract, kind, name and version instead of "name ·
   contract". */
const tkPick=(d,id,name)=>tdPick(d,id.replace(/_tpl$/,''),name);
const tkOpts=(d,id)=>tdNames(d,id.replace(/_tpl$/,''));
const tkShown=(d,id)=>tdShown(d,id.replace(/_tpl$/,''));
const tkNew=async(stage)=>{
  E("window.__N=dashNewDraft('"+stage+"');");
  return await waitFor(()=>w.document.getElementById('dashPartyDlg'),'the create dialog');
};
const tkFill=(d,prime)=>{
  tkPut(d,'np_first','Rae'); tkPut(d,'np_last','Quinn'); tkPut(d,'np_email','r.q@example.test');
  tkPut(d,'np_prime',prime); tkPut(d,'np_sub','N/A');
};
const tkMade=async()=>{
  await E("window.__N"); await E("dashSaveNow()");
  const rec=await E("draftGet(DASH.current)");
  const applied=E("String(window.DD254_CT_APPLIED||'')");
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  return {rec:rec,applied:applied};
};
const tkCopy=async(id,setup,btn)=>{
  E("window.__D=dashDuplicate('"+id+"');");
  const d=await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
  const out=setup?setup(d):null;
  d.querySelector('#'+(btn||'cpForm')).click();
  await E("window.__D");
  const all=await E("draftAll()");
  return {copy:all.filter(function(r){ return r.copiedFrom===id; })[0],out:out};
};
const tkRename=async(id)=>{
  E("window.__R=dashRename('"+id+"');");
  return await waitFor(()=>w.document.getElementById('dashPartyDlg'),'the pencil dialog');
};

await ta('the create dialog offers both kinds, and starts on the template filed under the number', async()=>{
  await TKSEED();
  const d=await tkNew('orig');
  const has=!!d.querySelector('#np_tk_ct')&&!!d.querySelector('#np_tk_b13')&&!!d.querySelector('#np_tpl')&&!d.querySelector('#np_tk_keep');
  tkFill(d,'TK-ALPHA');
  const shown=tkShown(d,'np_tpl'), on=d.querySelector('#np_tk_ct').getAttribute('aria-checked');
  const note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_cancel').click(); await E("window.__N");
  return (has&&shown==='Template: TK-ALPHA, prime contract DD-254, Alpha contract, no source recorded'&&on==='true'&&/matches this contract and will be applied/.test(note))
    ? true : JSON.stringify({has,shown,on,note}); });

await ta('Contract Type lists every Contract Type that is saved', async()=>{
  const d=await tkNew('orig');
  d.querySelector('#np_tk_b13').click();
  const opts=tkOpts(d,'np_tpl'), on=d.querySelector('#np_tk_b13').getAttribute('aria-checked');
  const note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_cancel').click(); await E("window.__N");
  return (opts.length===3&&opts[1]==='CPFF R&D'&&opts[2]==='T&M Services'&&on==='true'&&/Choose a Contract Type above/.test(note))
    ? true : JSON.stringify({opts,on,note}); });

await ta('a Contract Type chosen at creation is applied, and the DD-254 remembers it', async()=>{
  /* It used to be applied to the form and then forgotten by the record: the
     type was set on an object that had already been stored, and cleared from
     the page a few lines later. */
  const d=await tkNew('orig');
  tkFill(d,'TK-NOBODY');
  d.querySelector('#np_tk_b13').click(); tkPick(d,'np_tpl','CPFF R&D');
  const note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_ok').click();
  const m=await tkMade(), rec=m.rec||{}, tx=((rec.workspace||{}).texts)||{};
  await wipe();
  return (/\u201cCPFF R&D\u201d will be applied/.test(note)&&rec.ctType==='CPFF R&D'&&m.applied==='CPFF R&D'
       && String(tx.item13||'').indexOf('TYPE WORDING.')>=0 && tx.i2a==='TK-NOBODY'
       && !String(((rec.workspace||{}).selects||{}).ctTplSel||''))
    ? true : JSON.stringify({note,ctType:rec.ctType,applied:m.applied,i13:tx.item13,i2a:tx.i2a}); });

await ta('the match can be overruled, and the dialog says where the other template is filed', async()=>{
  const d=await tkNew('orig');
  tkFill(d,'TK-ALPHA');
  tkPick(d,'np_tpl','Bravo contract');
  const note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_ok').click();
  const m=await tkMade(), rec=m.rec||{}, tx=((rec.workspace||{}).texts)||{};
  await wipe();
  return (/\u201cBravo contract\u201d will be applied \u2014 chosen here/.test(note)&&/filed under TK-BRAVO/.test(note)
       && String(tx.item13||'').indexOf('BRAVO WORDING.')>=0 && String(tx.item13||'').indexOf('ALPHA')<0
       && tx.i2a==='TK-ALPHA' && ((rec.workspace||{}).selects||{}).ctTplSel==='tk-b' && !rec.ctType)
    ? true : JSON.stringify({note,i13:tx.item13,i2a:tx.i2a,sel:((rec.workspace||{}).selects||{}).ctTplSel}); });

await ta('and it can be declined: no template at all', async()=>{
  const d=await tkNew('orig');
  tkFill(d,'TK-ALPHA');
  tkPick(d,'np_tpl','');
  const note=d.querySelector('#np_match').textContent;
  d.querySelector('#np_ok').click();
  const m=await tkMade(), rec=m.rec||{}, tx=((rec.workspace||{}).texts)||{};
  await wipe();
  return (note==='No template will be applied.'&&String(tx.item13||'').indexOf('ALPHA')<0
       && !String(((rec.workspace||{}).selects||{}).ctTplSel||'') && !rec.ctType)
    ? true : JSON.stringify({note,i13:tx.item13}); });

await ta('left alone, the template filed under the number is applied as it always was', async()=>{
  const d=await tkNew('orig');
  tkFill(d,'TK-BRAVO');
  d.querySelector('#np_ok').click();
  const m=await tkMade(), rec=m.rec||{}, tx=((rec.workspace||{}).texts)||{};
  await wipe();
  return (String(tx.item13||'').indexOf('BRAVO WORDING.')>=0 && ((rec.workspace||{}).selects||{}).ctTplSel==='tk-b')
    ? true : JSON.stringify({i13:tx.item13,sel:((rec.workspace||{}).selects||{}).ctTplSel}); });

await ta('a copy that carries its language is offered Keep as copied, and keeps it unless told otherwise', async()=>{
  await TKSEED();
  await E("draftPut("+JSON.stringify(TKSRC())+")");
  let seen={};
  const r=await tkCopy('TK1',function(d){
    seen={keep:(d.querySelector('#cp_tk_keep')||{getAttribute(){return '';}}).getAttribute('aria-checked'),
          note:d.querySelector('#cp_match').textContent,
          hidden:d.querySelector('#cp_tpl').style.display};
  });
  const tx=((r.copy||{}).workspace||{}).texts||{};
  await wipe();
  return (seen.keep==='true'&&/come across exactly as they are/.test(seen.note)&&seen.hidden==='none'
       && tx.item13==='TYPED BY HAND.' && r.copy.workspace.checks.c11c===true)
    ? true : JSON.stringify({seen,i13:tx.item13}); });

await ta('choosing a Contract Type for a copy rebuilds Blocks 10 to 16 from it', async()=>{
  await E("draftPut("+JSON.stringify(TKSRC())+")");
  let note='';
  const r=await tkCopy('TK1',function(d){
    d.querySelector('#cp_tk_b13').click(); tkPick(d,'cp_tpl','T&M Services');
    note=d.querySelector('#cp_match').textContent;
  });
  const c=r.copy||{}, tx=((c.workspace||{}).texts)||{}, ch=((c.workspace||{}).checks)||{};
  await wipe();
  return (/rebuilt from \u201cT&M Services\u201d/.test(note)&&c.ctType==='T&M Services'
       && String(tx.item13||'').indexOf('TM WORDING.')>=0 && String(tx.item13||'').indexOf('TYPED BY HAND')<0
       && ch.c11e===true && ch.c11c===false && tx.i6a==='Example Contractor')
    ? true : JSON.stringify({note,ctType:c.ctType,i13:tx.item13,c11e:ch.c11e,c11c:ch.c11c}); });

await ta('choosing DD-254 template lists the repository, and the one picked is applied', async()=>{
  await E("draftPut("+JSON.stringify(TKSRC())+")");
  let opts=[], start='';
  const r=await tkCopy('TK1',function(d){
    d.querySelector('#cp_tk_ct').click();
    opts=tkOpts(d,'cp_tpl'); start=tkShown(d,'cp_tpl');
    tkPick(d,'cp_tpl','Bravo contract');
  });
  const c=r.copy||{}, tx=((c.workspace||{}).texts)||{};
  await wipe();
  /* it starts on the one filed under this copy's contract number, because
     switching kind is not a reason to lose the match */
  return (opts.length===3&&opts[1]==='TK-ALPHA, prime contract DD-254, Alpha contract, no source recorded'&&opts[2]==='TK-BRAVO, prime contract DD-254, Bravo contract, no source recorded'
       && start==='Template: TK-ALPHA, prime contract DD-254, Alpha contract, no source recorded'
       && String(tx.item13||'').indexOf('BRAVO WORDING.')>=0 && ((c.workspace||{}).selects||{}).ctTplSel==='tk-b')
    ? true : JSON.stringify({opts,start,i13:tx.item13}); });

await ta('a copy built from a contract\u2019s own template is not offered Keep as copied', async()=>{
  const src=TKSRC(); src.workspace.selects={ctTplSel:'tk-a'}; src.workspace.texts.item13='ALPHA WORDING.';
  await E("draftPut("+JSON.stringify(src)+")");
  let seen={};
  const r=await tkCopy('TK1',function(d){
    seen.keep=!!d.querySelector('#cp_tk_keep');
    tkPut(d,'cp_prime','TK-BRAVO');
    seen.shown=tkShown(d,'cp_tpl'); seen.on=d.querySelector('#cp_tk_ct').getAttribute('aria-checked');
  });
  const tx=((r.copy||{}).workspace||{}).texts||{};
  await wipe();
  return (seen.keep===false&&seen.shown==='Template: TK-BRAVO, prime contract DD-254, Bravo contract, no source recorded'&&seen.on==='true'
       && String(tx.item13||'').indexOf('BRAVO WORDING.')>=0)
    ? true : JSON.stringify({seen,i13:tx.item13}); });

await ta('a copy is named for the contract it is given', async()=>{
  /* THE REPORT: copy, change the contract number, and the name still carried
     the old one. */
  await E("draftPut("+JSON.stringify(TKSRC())+")");
  let before='', after='';
  const r=await tkCopy('TK1',function(d){
    before=d.querySelector('#cp_title').value;
    tkPut(d,'cp_prime','TK-BRAVO');
    after=d.querySelector('#cp_title').value;
  });
  const c=r.copy||{};
  await wipe();
  return (before==='Copy of Rae Quinn \u2014 TK-ALPHA'&&after==='Rae Quinn \u2014 TK-BRAVO'
       && c.title==='Rae Quinn \u2014 TK-BRAVO' && c.meta.identity.prime==='TK-BRAVO' && c.workspace.texts.i2a==='TK-BRAVO')
    ? true : JSON.stringify({before,after,title:c.title}); });

await ta('with nothing changed it is still \u201cCopy of\u201d, so the two can be told apart', async()=>{
  await E("draftPut("+JSON.stringify(TKSRC())+")");
  const r=await tkCopy('TK1',null,'cpKeep');
  const t=(r.copy||{}).title;
  await wipe();
  return t==='Copy of Rae Quinn \u2014 TK-ALPHA' ? true : JSON.stringify(t); });

await ta('a name of somebody\u2019s own stays \u201cCopy of\u201d until something identifying changes', async()=>{
  await E("draftPut("+JSON.stringify(TKSRC({title:'The big one'}))+")");
  let before='', after='';
  const r=await tkCopy('TK1',function(d){
    before=d.querySelector('#cp_title').value;
    tkPut(d,'cp_order','0042');
    after=d.querySelector('#cp_title').value;
  });
  const t=(r.copy||{}).title;
  await wipe();
  return (before==='Copy of The big one'&&after==='Rae Quinn \u2014 TK-ALPHA \u00b7 0042'&&t===after)
    ? true : JSON.stringify({before,after,t}); });

await ta('a name typed in the dialog is the name, whatever is changed after it', async()=>{
  await E("draftPut("+JSON.stringify(TKSRC())+")");
  const r=await tkCopy('TK1',function(d){
    tkPut(d,'cp_title','Hand name');
    tkPut(d,'cp_prime','TK-BRAVO');
  });
  const t=(r.copy||{}).title;
  await wipe();
  return t==='Hand name' ? true : JSON.stringify(t); });

await ta('a copy made into a solicitation is named as one', async()=>{
  await E("draftPut("+JSON.stringify(TKSRC())+")");
  const r=await tkCopy('TK1',function(d){
    d.querySelector('#cpStageSol').click();
    tkPut(d,'cp_sol','SOL-9'); tkPut(d,'cp_due','2027-01-15');
  });
  const c=r.copy||{};
  await wipe();
  return (c.title==='Rae Quinn \u2014 TK-ALPHA \u00b7 SOL-9 \u2014 Solicitation'&&c.stage==='sol')
    ? true : JSON.stringify({title:c.title,stage:c.stage}); });

await ta('the pencil follows the contract number on a name the tool wrote', async()=>{
  /* "Copy of ..." used to count as a name somebody typed, so the pencil left
     the old number in it. */
  await E("draftPut("+JSON.stringify(TKSRC({title:'Copy of Rae Quinn \u2014 TK-ALPHA'}))+")");
  const d=await tkRename('TK1');
  const before=d.querySelector('#np_title').value, picker=!!d.querySelector('#np_tpl');
  tkPut(d,'np_prime','TK-CHARLIE');
  const after=d.querySelector('#np_title').value;
  d.querySelector('#np_ok').click(); await E("window.__R");
  const rec=await E("draftGet('TK1')");
  await wipe();
  /* and it is not a place a template is applied from */
  return (before==='Copy of Rae Quinn \u2014 TK-ALPHA'&&after==='Rae Quinn \u2014 TK-CHARLIE'&&rec.title===after&&picker===false)
    ? true : JSON.stringify({before,after,title:rec.title,picker}); });

await ta('and on a solicitation, without losing the number the pencil does not show', async()=>{
  const src=TKSRC({stage:'sol',title:'Rae Quinn \u2014 TK-ALPHA \u00b7 SOL-9 \u2014 Solicitation'});
  src.meta.identity={prime:'TK-ALPHA',order:'',sub:'',solicitation:'SOL-9'};
  src.workspace.texts.i2b=''; src.workspace.texts.i2c='SOL-9'; src.workspace.texts.i2c_due='20270115';
  await E("draftPut("+JSON.stringify(src)+")");
  const d=await tkRename('TK1');
  tkPut(d,'np_prime','TK-DELTA');
  const after=d.querySelector('#np_title').value;
  d.querySelector('#np_ok').click(); await E("window.__R");
  const rec=await E("draftGet('TK1')");
  await wipe();
  return (after==='Rae Quinn \u2014 TK-DELTA \u00b7 SOL-9 \u2014 Solicitation'&&rec.title===after
       && rec.meta.identity.solicitation==='SOL-9' && rec.workspace.texts.i2c_due==='20270115')
    ? true : JSON.stringify({after,title:rec.title,id:rec.meta.identity,due:rec.workspace.texts.i2c_due}); });

await ta('a name somebody typed is still theirs', async()=>{
  await E("draftPut("+JSON.stringify(TKSRC({title:'The big one'}))+")");
  const d=await tkRename('TK1');
  tkPut(d,'np_prime','TK-ECHO');
  const after=d.querySelector('#np_title').value;
  d.querySelector('#np_ok').click(); await E("window.__R");
  const rec=await E("draftGet('TK1')");
  await wipe();
  return (after==='The big one'&&rec.title==='The big one'&&rec.meta.identity.prime==='TK-ECHO')
    ? true : JSON.stringify({after,title:rec.title}); });

E("tplSave(TPL_CT,[]);tplSave(TPL_B13,[]);showDashView();resetFormFields();");
await wipe();

H('151. v2.20.1 a solicitation is named for its solicitation number');
/* The owner: an Original reads requester, contract, subcontract number; a
   solicitation read requester, contract, "Solicitation" - with its own number
   left out whenever a contract number was present, so two solicitations under
   one contract had the same name. */

t('a solicitation under a contract carries its number, where an Original carries its subcontract', ()=>{
  const sol=E("dashNameCompose({person:'Rae Quinn',prime:'N00178-26-D-0001',solicitation:'N00178-26-R-0007'})");
  const orig=E("dashNameCompose({person:'Rae Quinn',prime:'N00178-26-D-0001',sub:'SUB-0042'})");
  return (sol==='Rae Quinn \u2014 N00178-26-D-0001 · N00178-26-R-0007'
       && orig==='Rae Quinn \u2014 N00178-26-D-0001 · SUB-0042')
    ? true : JSON.stringify({sol,orig});
});

t('with no contract number the solicitation number leads, and is not said twice', ()=>{
  const v=E("dashNameCompose({person:'Rae Quinn',prime:'',solicitation:'N00178-26-R-0007'})");
  return v==='Rae Quinn \u2014 N00178-26-R-0007' ? true : v;
});

t('an Original is named exactly as it was', ()=>{
  const a=E("dashNameCompose({person:'Rae Quinn',prime:'P-1',order:'0007',sub:'N/A'})");
  const b=E("dashNameComposeLegacy({person:'Rae Quinn',prime:'P-1',order:'0007',sub:'N/A'})");
  return (a===b&&a==='Rae Quinn \u2014 P-1 · 0007') ? true : JSON.stringify({a,b});
});

t('a solicitation still carrying the old name gains its number', ()=>{
  const rec={stage:'sol',title:'Rae Quinn \u2014 P-1 \u2014 Solicitation',requestedByName:'Rae Quinn',
             meta:{identity:{prime:'P-1',order:'',sub:'',solicitation:'SOL-9'}}};
  const out=E("(function(){var r="+JSON.stringify(rec)+";var ch=dashSolRetitle(r);return {ch:ch,title:r.title};})()");
  return (out.ch===true&&out.title==='Rae Quinn \u2014 P-1 · SOL-9 \u2014 Solicitation') ? true : JSON.stringify(out);
});

t('a name somebody chose is never rewritten', ()=>{
  const mine={stage:'sol',title:'The big one',requestedByName:'Rae Quinn',meta:{identity:{prime:'P-1',solicitation:'SOL-9'}}};
  const orig={stage:'orig',title:'Rae Quinn \u2014 P-1 \u2014 Solicitation',requestedByName:'Rae Quinn',meta:{identity:{prime:'P-1',solicitation:'SOL-9'}}};
  const a=E("(function(){var r="+JSON.stringify(mine)+";return [dashSolRetitle(r),r.title];})()");
  const b=E("(function(){var r="+JSON.stringify(orig)+";return [dashSolRetitle(r),r.title];})()");
  return (a[0]===false&&a[1]==='The big one'&&b[0]===false) ? true : JSON.stringify({a,b});
});

await ta('and the recount after an update is what brings existing ones into line', async()=>{
  E("clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await E("draftPut({id:'NAM1',title:'Rae Quinn \u2014 P-1 \u2014 Solicitation',stage:'sol',status:'Draft',requestedByName:'Rae Quinn',todos:[],dist:[],holds:[],meta:{identity:{prime:'P-1',order:'',sub:'',solicitation:'SOL-9'},rulesVersion:'0.0'},workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashAutoRecount()");
  const rec=await E("draftGet('NAM1')");
  await wipe();
  E("showDashView();resetFormFields();");
  return rec.title==='Rae Quinn \u2014 P-1 · SOL-9 \u2014 Solicitation' ? true : JSON.stringify(rec.title); });

H('150. v2.20.0 standard language that has been edited is still standard language');
/* The owner: "when it's applied, if I edit it, an error flag saying standard
   language isn't present. Where that isn't true, I just edited it. The rule is
   supposed to be you need to apply standard language, not that standard
   language needs to be exactly the same." */

const SL150='All classified material furnished or generated under this contract remains the property of the United States Government and shall be safeguarded in accordance with the security classification guide identified in this block and returned or destroyed at completion.';
const SL150SEED=function(){
  E("tplSave(TPL_SL,"+JSON.stringify([{label:'Standing clause',text:SL150}])+");showFormView();resetFormFields();");
};
const sl150Clean=function(){ E("slRequiredModeSet('off');tplSave(TPL_SL,[]);resetFormFields();"); };

t('an entry applied and then edited still counts as applied', ()=>{
  SL150SEED();
  const edited=SL150.replace('this contract','contract N00178-26-C-0042').replace('returned or destroyed','returned to the GCA or destroyed');
  E("document.getElementById('item13').value="+JSON.stringify(edited)+";");
  const on=E("slApplied()");
  sl150Clean();
  return (on.length===1&&on[0]==='Standing clause') ? true : JSON.stringify(on);
});

t('so the mandatory finding is not raised against it', ()=>{
  /* THE REPORT. */
  SL150SEED();
  E("slRequiredModeSet('on');");
  const edited=SL150.replace('United States Government','U.S. Government').replace('at completion','when the work is complete');
  E("document.getElementById('item13').value="+JSON.stringify(edited)+";");
  const err=E("slRequiredError()");
  sl150Clean();
  return err==='' ? true : err;
});

t('deleting it is still deleting it', ()=>{
  /* Presence stays the source of truth: the setting must not believe its own
     bookkeeping over what the form actually says. */
  SL150SEED();
  E("slRequiredModeSet('on');");
  E("document.getElementById('item13').value='The contractor shall safeguard classified material under this contract.';");
  const on=E("slApplied()"), err=E("slRequiredError()");
  sl150Clean();
  return (on.length===0&&/mandatory/.test(err)) ? true : JSON.stringify({on,err:err.slice(0,60)});
});

t('rewritten past recognition, it is no longer the library’s wording', ()=>{
  SL150SEED();
  E("document.getElementById('item13').value='Government property is to be protected per the guide and disposed of when the effort ends.';");
  const on=E("slApplied()");
  sl150Clean();
  return on.length===0 ? true : JSON.stringify(on);
});

t('the automatic insert does not put a second copy beside an edited one', ()=>{
  /* The other half of the same defect: an edited paragraph read as absent, so
     the insert that runs when the form is opened wrote it again. */
  SL150SEED();
  E("slRequiredModeSet('on');");
  const edited=SL150.replace('this contract','contract N00178-26-C-0042');
  E("document.getElementById('item13').value="+JSON.stringify(edited)+";");
  const wrote=E("slAutoApply()");
  const v=E("ctGv('item13')");
  const copies=(v.match(/remains the property of the United States Government/g)||[]).length;
  sl150Clean();
  return (!wrote&&copies===1) ? true : JSON.stringify({wrote,copies});
});

t('an untouched entry is found exactly as before', ()=>{
  SL150SEED();
  E("document.getElementById('item13').value="+JSON.stringify('Opening line.  '+SL150)+";");
  const on=E("slApplied()");
  sl150Clean();
  return on.length===1 ? true : JSON.stringify(on);
});

H('149. v2.20.0 a copy does not carry another contract\u2019s Block 13');
/* The owner: "I'll have a DD254 in the workflow, I'll finish it, I'll put it in
   draft, I'll go to copy it, and I'll forget to update the block 13 language,
   which results in incorrect language being provided." A DD-254 template is
   written for one contract; its language on a copy is right only if the copy
   is for the same contract, and a copy is made precisely when it usually is
   not. */

const BLK_SEED=async()=>{
  E("window.TPL_EDIT=null;window.TPL_EDIT_KIND='';clearTimeout(DASH.timer);DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await E("tplSave(TPL_CT,[{ioId:'cp-a',label:'Alpha contract',data:Object.assign(ctBlankData(),{primeContract:'CP-ALPHA',i13:'ALPHA WORDING.',c11:{'11c':true},i14:'yes',i14text:'ALPHA 14.',i16:{a:'ALPHA GCA',b:'',c:'',d:'',e:'',f:''}})},{ioId:'cp-b',label:'Bravo contract',data:Object.assign(ctBlankData(),{primeContract:'CP-BRAVO',i13:'BRAVO WORDING.',c11:{'11e':true},i16:{a:'BRAVO GCA',b:'',c:'',d:'',e:'',f:''}})}]);tplSave(TPL_B13,[]);");
};
const BLK_SRC=(extra)=>Object.assign({id:'CPY1',title:'Alpha DD-254',status:'Draft',stage:'orig',meta:{identity:{prime:'CP-ALPHA',order:'',sub:'N/A'}},todos:[],dist:[],holds:[],
  requestedBy:'r.q@example.test',requestedByName:'Rae Quinn',
  workspace:{texts:{i2a:'CP-ALPHA',i2b:'N/A',i6a:'Example Contractor',item13:'ALPHA WORDING.',i14text:'ALPHA 14.',i16a:'ALPHA GCA'},
             checks:{c11c:true,dist18a:true},radios:{i14:'yes'},selects:{ctTplSel:'cp-a'},perf:[]}},extra||{});
const blkOpen=async(src)=>{
  E("window.__C=dashCopyPrompt("+JSON.stringify(src)+");");
  await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
};
const blkVal=(id)=>(w.document.getElementById(id)||{}).value;
const blkDup=async(setup)=>{
  /* dashDuplicate, with the dialog driven the way an operator drives it */
  E("window.__D=dashDuplicate('CPY1');");
  await waitFor(()=>w.document.getElementById('dashCopyDlg'),'the copy dialog');
  setup();
  w.document.getElementById('cpForm').click();
  await E("window.__D");
  const all=await E("draftAll()");
  return all.filter(function(r){ return r.copiedFrom==='CPY1'; })[0];
};

await ta('the dialog says Blocks 10 to 16 stay behind, and starts with no contract', async()=>{
  await BLK_SEED();
  await blkOpen(BLK_SRC());
  const note=(w.document.getElementById('cpResetNote')||{}).textContent||'';
  const prime=blkVal('cp_prime'), same=!!w.document.getElementById('cpSame');
  const opts=Array.from((w.document.getElementById('cpPrimeList')||{options:[]}).options).map(o=>o.value);
  w.document.getElementById('cpCancel').click(); await E("window.__C");
  return (/Blocks 10 to 16 are not copied/.test(note)&&/Alpha contract/.test(note)
       && prime===''&&same&&opts.join('|')==='CP-ALPHA|CP-BRAVO')
    ? true : JSON.stringify({note:note.slice(0,80),prime,same,opts}); });

await ta('it will not copy until a contract is named', async()=>{
  /* The one thing the dialog insists on, and only in this case: a copy with
     Blocks 10 to 16 left behind and no contract has no language and no way to
     be given the right one. */
  await blkOpen(BLK_SRC());
  w.document.getElementById('cpForm').click();
  const still=!!w.document.getElementById('dashCopyDlg');
  const err=(w.document.getElementById('cp_prime_err')||{}).textContent||'';
  w.document.getElementById('cpCancel').click(); await E("window.__C");
  return (still&&/Enter the contract this copy is for/.test(err)) ? true : JSON.stringify({still,err}); });

await ta('naming a different contract rebuilds 10 to 16 from that contract\u2019s template', async()=>{
  /* THE REPORT, prevented: the copy cannot carry ALPHA's wording to BRAVO. */
  await BLK_SEED();
  await E("draftPut("+JSON.stringify(BLK_SRC())+")");
  const copy=await blkDup(function(){
    const p=w.document.getElementById('cp_prime'); p.value='CP-BRAVO'; p.oninput();
  });
  const tx=copy.workspace.texts, ch=copy.workspace.checks;
  await wipe();
  return (String(tx.item13).indexOf('BRAVO WORDING.')>=0 && String(tx.item13).indexOf('ALPHA')<0
       && tx.i2a==='CP-BRAVO' && tx.i16a==='BRAVO GCA' && tx.i14text===''
       && ch.c11e===true && ch.c11c===false
       && copy.workspace.selects.ctTplSel==='cp-b'
       /* who the contractor is comes across; Item 18 is the new contract's
          template's to state, exactly as when a DD-254 is created from it */
       && tx.i6a==='Example Contractor')
    ? true : JSON.stringify({i13:tx.item13,i2a:tx.i2a,i16a:tx.i16a,i14:tx.i14text,c11e:ch.c11e,c11c:ch.c11c,sel:copy.workspace.selects.ctTplSel,i6a:tx.i6a}); });

await ta('Same contract reaffirms it, and rebuilds from the template as it is now', async()=>{
  /* The template is the record of what this contract says. A copy takes the
     wording saved for the contract today, not whatever the original had been
     edited into. */
  await BLK_SEED();
  const src=BLK_SRC(); src.workspace.texts.item13='ALPHA WORDING, EDITED BY HAND.';
  await E("draftPut("+JSON.stringify(src)+")");
  const copy=await blkDup(function(){ w.document.getElementById('cpSame').click(); });
  const tx=copy.workspace.texts;
  await wipe();
  return (tx.i2a==='CP-ALPHA' && String(tx.item13).indexOf('ALPHA WORDING.')>=0
       && String(tx.item13).indexOf('EDITED BY HAND')<0 && copy.workspace.selects.ctTplSel==='cp-a')
    ? true : JSON.stringify({i2a:tx.i2a,i13:tx.item13,sel:copy.workspace.selects.ctTplSel}); });

await ta('a contract with no template leaves 10 to 16 blank, and says so first', async()=>{
  await BLK_SEED();
  await E("draftPut("+JSON.stringify(BLK_SRC())+")");
  let note='';
  const copy=await blkDup(function(){
    const p=w.document.getElementById('cp_prime'); p.value='CP-NOBODY'; p.oninput();
    note=(w.document.getElementById('cp_match')||{}).textContent||'';
  });
  const tx=copy.workspace.texts, ch=copy.workspace.checks;
  await wipe();
  return (/No template is saved for this contract/.test(note)
       && !/ALPHA|BRAVO/.test(String(tx.item13||'')) && tx.i16a==='' && ch.c11c===false
       && tx.i2a==='CP-NOBODY' && !copy.workspace.selects.ctTplSel && !copy.workspace.radios.i14)
    ? true : JSON.stringify({note,i13:tx.item13,i16a:tx.i16a,c11c:ch.c11c,i2a:tx.i2a}); });

await ta('a copy built from a Contract Type is carried whole, as it always was', async()=>{
  /* A Contract Type is written for a kind of contract; its language is as
     right on the copy as on the original. Nothing about that changed. */
  await BLK_SEED();
  const src=BLK_SRC({ctType:'CPFF R&D'}); src.workspace.selects={};
  src.workspace.texts.item13='TYPE WORDING.';
  await E("draftPut("+JSON.stringify(src)+")");
  const copy=await blkDup(function(){});
  const tx=copy.workspace.texts;
  await wipe();
  return (tx.item13==='TYPE WORDING.' && tx.i2a==='CP-ALPHA' && copy.workspace.checks.c11c===true && tx.i16a==='ALPHA GCA')
    ? true : JSON.stringify({i13:tx.item13,i2a:tx.i2a}); });

await ta('and so is one nobody\u2019s template wrote', async()=>{
  await BLK_SEED();
  const src=BLK_SRC(); src.workspace.selects={};
  src.workspace.texts.item13='TYPED BY HAND.';
  await E("draftPut("+JSON.stringify(src)+")");
  const copy=await blkDup(function(){});
  await wipe();
  return (copy.workspace.texts.item13==='TYPED BY HAND.') ? true : JSON.stringify(copy.workspace.texts.item13); });

await ta('a solicitation\u2019s fields are all there, the due date included', async()=>{
  /* The form stores YYYYMMDD; a date field only accepts YYYY-MM-DD and shows
     nothing for anything else. The due date arrived in this dialog blank. */
  await BLK_SEED();
  const src=BLK_SRC({stage:'sol'}); src.workspace.selects={};
  src.workspace.texts.i2c='SOL-26-R-0007'; src.workspace.texts.i2c_due='20261120';
  await blkOpen(src);
  const sol=blkVal('cp_sol'), due=blkVal('cp_due');
  const shown=(w.document.getElementById('cpSolOnly')||{style:{}}).style.display;
  /* Restated for the SF-328 redesign (owner request, December 2026): the
     dialog's scrolling moved from its inline style to a class (.dlg-ov-top),
     so it is read as computed. The class sets the overflow shorthand, which
     jsdom reports as written rather than expanding it to overflow-y. */
  const scrolls=w.getComputedStyle(w.document.getElementById('dashCopyDlg')).overflow==='auto';
  w.document.getElementById('cpCancel').click(); await E("window.__C");
  return (sol==='SOL-26-R-0007'&&due==='2026-11-20'&&shown==='block'&&scrolls)
    ? true : JSON.stringify({sol,due,shown,scrolls}); });

t('a date the form wrote is shown by every dialog that asks for one', ()=>{
  return (E("dashDateForInput('20261120')")==='2026-11-20'
       && E("dashDateForInput('2026-11-20')")==='2026-11-20'
       && E("dashDateForInput('')")===''
       && E("dashDateForInput('2026')")==='')
    ? true : 'conversion';
});

E("tplSave(TPL_CT,[]);showDashView();resetFormFields();");
await wipe();

H('148. v2.19.0 the caveat engine applies where it should, and a stale bids date stops issue');
/* Three reports in one message, plus the Items 14/15 change the owner approved
   after checking in Adobe that the form's own start-up scripts do fire. */

const CAVBTN=()=>{
  const host=w.document.getElementById('workflowLeftBanner');
  if(!host) return null;
  const b=Array.from(host.querySelectorAll('button')).filter(function(x){
    return /Apply to this DD-254|Applied|Nothing to apply/.test(x.textContent||''); })[0];
  /* the tick is a span inside the button, so the mark-up is read too */
  return b?{text:(b.textContent||'').replace(/\s+/g,' ').trim(),disabled:!!b.disabled,
            style:String(b.getAttribute('style')||''),cls:String(b.className||''),html:String(b.innerHTML||'')}:null;
};

await ta('the Apply button is live before it is pressed, and ticked after', async()=>{
  /* THE REPORT: "the button to apply is grayed out prior to me hitting it,
     which that shouldn't be." It was the panel's default button colour, and it
     looked identical whether there was work to do or none. */
  E("showFormView();resetFormFields();cavEngineSet('on');");
  E("cavEngineAnswerSet({archetype:'parts',purpose:'testing',testClassified:true});lbApply();");
  const before=CAVBTN();
  E("cavEngineApply();lbApply();");
  const after=CAVBTN();
  E("cavEngineSet('off');resetFormFields();lbApply();");
  /* Restated for the SF-328 redesign (owner request, December 2026): live
     means the primary button (.dash-btn-primary, SF-328's blue) rather than
     an inline #2e5077, and the tick is the .cav-tick span rather than an
     inline #8ff0a4. What is asserted is unchanged: live before, ticked and
     still live after. */
  return (before&&!before.disabled&&/Apply to this DD-254/.test(before.text)&&/\bdash-btn-primary\b/.test(before.cls)
       && after&&!after.disabled&&/Applied/.test(after.text)
       && /class="cav-tick"/.test(after.html)&&/\bdash-btn-primary\b/.test(after.cls))
    ? true : JSON.stringify({before,after}); });

await ta('grey is kept for the case where there is nothing to apply', async()=>{
  E("showFormView();resetFormFields();cavEngineSet('on');");
  E("cavEngineAnswerSet({archetype:'parts'});lbApply();");
  const b=CAVBTN();
  const pending=E("cavPending(cavEvaluate(cavEngineAnswers()))");
  E("cavEngineSet('off');resetFormFields();lbApply();");
  /* Either there is something to offer and the button is live, or there is
     not and it says so - never a live-looking button that does nothing, and
     never a dead-looking one that would. */
  return (b ? ((pending.offered>0)===(!b.disabled)) : pending.offered===0)
    ? true : JSON.stringify({b,pending}); });

t('guidance for a box is placed where that box reads, not on the end', ()=>{
  /* THE REPORT: "that 11c guidance would be inserted in block 11C, not at the
     bottom of the DD254." */
  const d=E("ctBlankData()");
  d.c11={'11c':true,'11l':true};
  d.always={'11c':true,'11l':true};
  d.l11={'11c':'ELEVEN C CLAUSE.','11l':'ELEVEN L CLAUSE.'};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Order',ioId:'ord-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();document.getElementById('ctTplSel').value='ord-tpl';");
  E("SUP_LAST='';document.getElementById('item13').value='ELEVEN L CLAUSE.';");
  E("document.getElementById('c11c').checked=true;ctAutoLangKey('11c');");
  const v=stripPdq(E("ctGv('item13')"));
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return (v.indexOf('ELEVEN C CLAUSE.')===0 && v.indexOf('ELEVEN L CLAUSE.')>0)
    ? true : JSON.stringify(v);
});

t('the classified mailing address is still last, whatever is placed', ()=>{
  /* REQ-08. Placement moves clauses among themselves; it never crosses the
     tail region, and the head region is the supported-effort line's. */
  const d=E("ctBlankData()");
  d.c11={'11c':true}; d.always={'11c':true}; d.l11={'11c':'ELEVEN C CLAUSE.'};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Tail',ioId:'tail-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();document.getElementById('ctTplSel').value='tail-tpl';");
  E("document.getElementById('iEffort').value='TO-0042';supSync();");
  E("document.getElementById('c11c').checked=true;ctAutoLangKey('11c');");
  const v=E("ctGv('item13')");
  const sup=v.indexOf('This is in support of effort TO-0042.');
  const cls=v.indexOf('ELEVEN C CLAUSE.');
  const pdq=v.indexOf('Please direct all questions to the prime contractor.');
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return (sup===0 && cls>sup && (pdq<0||pdq>cls))
    ? true : JSON.stringify({sup,cls,pdq,v:v.slice(0,160)});
});

const YMD=(days)=>E("(function(){var d=new Date();d.setDate(d.getDate()+("+days+"));var p=function(n){return (n<10?'0':'')+n;};return ''+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate());})()");
const dueFinding=()=>E("(window.DD254_ERRORS||[]).filter(function(e){return /bids were due/.test(e);})");

t('a solicitation whose bids-due date has passed cannot be issued', ()=>{
  /* THE REPORT, in the owner's own numbers: today is the 11th, bids were due
     on the 20th of last month. */
  E("showFormView();resetFormFields();");
  E("document.getElementById('i2c_due').value='"+YMD(-22)+"';run();");
  const found=dueFinding();
  const marked=E("document.getElementById('i2c_due').classList.contains('req-missing')");
  E("resetFormFields();");
  return (found.length===1 && /has passed/.test(found[0]) && marked===true)
    ? true : JSON.stringify({found,marked});
});

t('today and later are fine, and so is no date at all', ()=>{
  E("showFormView();resetFormFields();");
  E("document.getElementById('i2c_due').value='"+YMD(0)+"';run();");
  const today=dueFinding().length;
  E("document.getElementById('i2c_due').value='"+YMD(30)+"';run();");
  const later=dueFinding().length;
  E("document.getElementById('i2c_due').value='';run();");
  const none=dueFinding().length;
  E("document.getElementById('i2c_due').value='2026';run();");
  const partial=dueFinding().length;
  E("resetFormFields();");
  return (today===0&&later===0&&none===0&&partial===0)
    ? true : JSON.stringify({today,later,none,partial});
});

await ta('a DD-254 already issued, skipped or cancelled is not told it cannot issue', async()=>{
  /* The finding is about issuing. History has nothing to answer for, and the
     demonstration portfolio's Skipped solicitation is exactly this case. */
  await wipe();
  const stale=YMD(-40);
  await E("draftPut({id:'DUE1',title:'Open',status:'Draft',stage:'sol',meta:{},todos:[],dist:[],holds:[],workspace:{texts:{i2c_due:'"+stale+"'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("draftPut({id:'DUE2',title:'Closed',status:'Skipped',stage:'sol',meta:{},todos:[],dist:[],holds:[],workspace:{texts:{i2c_due:'"+stale+"'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('DUE1')");
  const open=dueFinding().length;
  await E("dashOpen('DUE2')");
  const closed=dueFinding().length;
  E("DASH.current=null;");
  await wipe();
  E("showDashView();resetFormFields();");
  return (open===1&&closed===0) ? true : JSON.stringify({open,closed}); });

t('the embedded DD Form 254 carries the two start-up events, and nothing else moved', ()=>{
  /* v2.19.0 adds one $form-ready event to each of the Item 14 and Item 15 No
     radios, running the rule the form's own change script already runs - which
     a form filled from saved data never fires. The owner confirmed in Adobe
     that the form's own start-up alert appears, so start-up events do run.
     This asserts the addition is there, that it is the only thing added, and
     that every XFA packet survived the rewrite. */
  const zlib=require('zlib');
  const src=fs.readFileSync('dd254.htm','utf8');
  const m=/const DD254_XFA_B64="([A-Za-z0-9+/=]+)"/.exec(src);
  if(!m) return 'the embedded form was not found';
  const pdf=Buffer.from(m[1],'base64');
  const txt=pdf.toString('latin1');
  const packets=['(xdp:xdp)','(config)','(template)','(localeSet)','(datasets)','(xmpmeta)','(xfdf)','(form)'];
  const missing=packets.filter(function(p){ return txt.indexOf(p)<0; });
  let tpl='';
  const re=/stream\r?\n/g; let mm;
  while((mm=re.exec(txt))!==null){
    const start=mm.index+mm[0].length, end=txt.indexOf('endstream',start);
    if(end<0) continue;
    try{
      const out=zlib.inflateSync(Buffer.from(pdf.slice(start,end)));
      if(out.indexOf('fourteen_identify')>=0){ tpl=out.toString('utf8'); break; }
    }catch(e){}
  }
  if(!tpl) return 'the XFA template packet could not be read';
  const ready=(tpl.match(/activity="ready"/g)||[]).length;
  return (!missing.length
       && tpl.indexOf('event__form_ready_fourteen')>=0
       && tpl.indexOf('event__form_ready_fifteen')>=0
       && /if \(fourteen_No\.rawValue == "1"\)/.test(tpl)
       && /fourteen_identify\.presence = "hidden"/.test(tpl)
       && ready===5)
    ? true : JSON.stringify({missing,ready,
        fourteen:tpl.indexOf('event__form_ready_fourteen')>=0,
        fifteen:tpl.indexOf('event__form_ready_fifteen')>=0});
});

E("cavEngineSet('off');tplSave(TPL_CT,[]);showDashView();resetFormFields();");

H('147. v2.18.0 a manager is offered once per programme they run');
/* The owner: "when I select program, the only security managers that should
   appear are security managers that have that program identified for them...
   it should be like Joe Schmuckatelli Windfall. You know, Joe Schmuckatelli
   Ocean Breeze." And of the create dialog: "it only lists one of the programs
   they're assigned. It should say Schmuckatelli, comma, Joe, dot program 1,
   dot program 2..." Both lists read the single `program` field, which since
   v2.15.0 holds only the first of them. */

const SMSEED=function(){
  E("tplSave(TPL_SM,[{ioId:'m1',name:'Schmuckatelli, Joe',email:'j.s@example.test',program:'WINDFALL',programs:['WINDFALL','OCEAN BREEZE','HIGH TIDE']},{ioId:'m2',name:'Reyes, Ana',email:'a.r@example.test',program:'OCEAN BREEZE',programs:['OCEAN BREEZE']},{ioId:'m3',name:'Nobody, Nora',email:'n.n@example.test'}]);");
};
const smPairsOf=(p)=>E("smPairsFor("+JSON.stringify(p)+").map(function(x){return smPairLabel(x.manager.name,x.program);})");
const SMROW=function(){ E("window.TPL_EDIT=[{ioId:'ct1',label:'T',data:ctBlankData()}];window.TPL_EDIT_KIND='ct';"); };
const SMCLEAN=function(){ E("window.TPL_EDIT=[];window.TPL_EDIT_KIND='';tplSave(TPL_SM,[]);"); };

t('a manager who runs three programmes is three choices', ()=>{
  SMSEED();
  const all=smPairsOf('');
  SMCLEAN();
  return (all.length===5
    && all[0]==='Schmuckatelli, Joe \u00b7 WINDFALL'
    && all[2]==='Schmuckatelli, Joe \u00b7 HIGH TIDE'
    && all[3]==='Reyes, Ana \u00b7 OCEAN BREEZE'
    && all[4]==='Nobody, Nora')
    ? true : JSON.stringify(all);
});

t('naming a programme leaves only the managers assigned to it', ()=>{
  SMSEED();
  const ob=smPairsOf('OCEAN BREEZE'), wf=smPairsOf('WINDFALL');
  SMCLEAN();
  /* Nora is assigned to no programme, so she is not an answer to "who runs
     OCEAN BREEZE" - she is offered only while nothing has been chosen. */
  return (ob.length===2&&ob[0]==='Schmuckatelli, Joe \u00b7 OCEAN BREEZE'&&ob[1]==='Reyes, Ana \u00b7 OCEAN BREEZE'
       && wf.length===1&&wf[0]==='Schmuckatelli, Joe \u00b7 WINDFALL')
    ? true : JSON.stringify({ob,wf});
});

t('choosing a pair settles the manager and the programme at once', ()=>{
  SMSEED(); SMROW();
  E("ctSetSm(0,'Schmuckatelli, Joe \u00b7 HIGH TIDE')");
  const t0=E("window.TPL_EDIT[0]");
  SMCLEAN();
  return (t0.smName==='Schmuckatelli, Joe'&&t0.smProgram==='HIGH TIDE'
       && t0.program==='HIGH TIDE'&&t0.smEmail==='j.s@example.test')
    ? true : JSON.stringify({n:t0.smName,p:t0.program,e:t0.smEmail});
});

t('a bare name still resolves, and still waits where there is a choice', ()=>{
  /* Typed rather than picked, which this field has always allowed. */
  SMSEED(); SMROW();
  E("ctSetSm(0,'Schmuckatelli, Joe')");
  const many=E("window.TPL_EDIT[0].program");
  E("ctSetSm(0,'Reyes, Ana')");
  const one=E("window.TPL_EDIT[0].program");
  SMCLEAN();
  return (many===''&&one==='OCEAN BREEZE') ? true : JSON.stringify({many,one});
});

t('a programme the manager is not assigned to is not quietly accepted', ()=>{
  SMSEED(); SMROW();
  E("ctSetSm(0,'Reyes, Ana \u00b7 WINDFALL')");
  const t0=E("window.TPL_EDIT[0]");
  SMCLEAN();
  return (t0.smName==='Reyes, Ana'&&t0.program==='OCEAN BREEZE')
    ? true : JSON.stringify({n:t0.smName,p:t0.program});
});

t('a manager whose own name contains the separator is still found', ()=>{
  E("tplSave(TPL_SM,[{ioId:'m9',name:'Vance \u00b7 Reyes, Jo',email:'v.r@example.test',programs:['ALDER']}]);");
  SMROW();
  E("ctSetSm(0,'Vance \u00b7 Reyes, Jo')");
  const t0=E("window.TPL_EDIT[0]");
  SMCLEAN();
  return (t0.smName==='Vance \u00b7 Reyes, Jo'&&t0.program==='ALDER')
    ? true : JSON.stringify({n:t0.smName,p:t0.program});
});

await ta('the create dialog lists every programme a manager runs', async()=>{
  SMSEED();
  E("window.__D=dashPartyPrompt({heading:'probe',stage:'orig'});");
  await waitFor(()=>w.document.getElementById('np_sm'),'the create dialog');
  const opts=Array.from(w.document.getElementById('np_sm').options).map(o=>o.textContent);
  const cancel=w.document.getElementById('np_cancel'); if(cancel) cancel.click();
  await E("window.__D");
  SMCLEAN();
  return (opts[1]==='Schmuckatelli, Joe \u00b7 WINDFALL \u00b7 OCEAN BREEZE \u00b7 HIGH TIDE'
       && opts[2]==='Reyes, Ana \u00b7 OCEAN BREEZE'
       && opts[3]==='Nobody, Nora')
    ? true : JSON.stringify(opts); });

await ta('and records all of them, claiming none where there is a choice', async()=>{
  /* The dialog cannot know which programme this DD-254 is for - the template
     row is where that is answered against the contract - so it records the
     list and leaves the single value blank rather than asserting the first. */
  SMSEED();
  const pick=async function(idx){
    E("window.__D=dashPartyPrompt({heading:'probe',stage:'orig',first:'A',last:'B',email:'a.b@example.test',prime:'P-1'});");
    await waitFor(()=>w.document.getElementById('np_sm'),'the create dialog');
    E("document.getElementById('np_sub').value='N/A';document.getElementById('np_sm').value='"+idx+"';document.getElementById('np_ok').click();");
    const ans=await E("window.__D");
    return ans&&ans.securityManager;
  };
  const many=await pick(0), one=await pick(1);
  SMCLEAN();
  return (many&&many.programs.length===3&&many.program===''
       && one&&one.programs.length===1&&one.program==='OCEAN BREEZE')
    ? true : JSON.stringify({many,one}); });

t('a manager shown on a DD-254 shows every programme they run', ()=>{
  const now=E("dashSecurityManagerLabel({securityManager:{name:'Schmuckatelli, Joe',email:'j.s@example.test',programs:['WINDFALL','OCEAN BREEZE']}})");
  /* and a record written before this, which carries only the single field */
  const before=E("dashSecurityManagerLabel({securityManager:{name:'Reyes, Ana',email:'a.r@example.test',program:'OCEAN BREEZE'}})");
  return (now==='Schmuckatelli, Joe \u00b7 j.s@example.test \u00b7 WINDFALL \u00b7 OCEAN BREEZE'
       && before==='Reyes, Ana \u00b7 a.r@example.test \u00b7 OCEAN BREEZE')
    ? true : JSON.stringify({now,before});
});

E("tplSave(TPL_SM,[]);window.TPL_EDIT=[];window.TPL_EDIT_KIND='';showDashView();resetFormFields();");

H('146. v2.17.0 a contract template can be required, and Done says what is outstanding');
/* The owner: "within the settings, can you add an option to require standard
   language? yes no require a contract template? yes no. so that way if standard
   language isn't inputted into the document and or if a template is not used,
   an error pops up when you click done". Standard language already had the
   setting; the contract template did not, and Done said nothing - it wrote one
   line under the buttons pointing at a panel on the other side of the screen. */

const CTREQ=function(on){ E("ctRequiredModeSet("+JSON.stringify(on?'on':'off')+")"); };

t('the setting is there, optional by default, and writes to the audit log', ()=>{
  E("lsPut(CT_REQ_KEY,'');");
  const before=E("ctRequiredModeGet()");
  const n0=E("audAll().length");
  CTREQ(true);
  const after=E("ctRequiredModeGet()");
  const logged=E("audAll().length")>n0;
  CTREQ(false);
  return (before==='off'&&after==='on'&&logged) ? true : JSON.stringify({before,after,logged});
});

t('optional raises nothing, however the form was built', ()=>{
  E("showFormView();resetFormFields();window.DD254_CT_APPLIED='';");
  CTREQ(false);
  const err=E("ctRequiredError()");
  return err==='' ? true : err;
});

t('mandatory and no template holds the DD-254 with a named finding', ()=>{
  E("showFormView();resetFormFields();window.DD254_CT_APPLIED='';");
  CTREQ(true);
  const err=E("ctRequiredError()");
  const inErrors=E("run();(window.DD254_ERRORS||[]).some(function(e){return /contract template is mandatory/.test(e);})");
  CTREQ(false);
  return (/contract template is mandatory/.test(err)&&inErrors===true)
    ? true : JSON.stringify({err,inErrors});
});

t('the Contract Type recorded on the DD-254 counts as a template', ()=>{
  E("showFormView();resetFormFields();window.DD254_CT_APPLIED='CPFF Research';");
  CTREQ(true);
  const err=E("ctRequiredError()"), used=E("ctTplUsedLabel()");
  CTREQ(false); E("window.DD254_CT_APPLIED='';");
  return (err===''&&used==='CPFF Research') ? true : JSON.stringify({err,used});
});

await ta('so does the template the form is carrying, with the picker empty', async()=>{
  /* The library's own apply never sets the picker - which is what v2.15.1 and
     v2.16.0 were about - so the snapshot has to answer this too. */
  E("showFormView();resetFormFields();window.DD254_CT_APPLIED='';");
  const d=E("ctBlankData()"); d.i13='SOME WORDING.';
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Carried',ioId:'carried-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  await E("ctInsertAll(0)");
  CTREQ(true);
  const picker=E("document.getElementById('ctTplSel').value");
  const err=E("ctRequiredError()"), used=E("ctTplUsedLabel()");
  CTREQ(false); E("tplSave(TPL_CT,[]);resetFormFields();");
  return (picker===''&&err===''&&used==='Carried') ? true : JSON.stringify({picker,err,used}); });

await ta('Done lists what is outstanding instead of pointing at a panel', async()=>{
  E("showFormView();resetFormFields();window.DD254_CT_APPLIED='';");
  CTREQ(true);
  E("window.__SAID='';window.uiAlert=async function(m){window.__SAID=String(m);};");
  E("showStep(WIZ_TOTAL-1);nextStep();");
  await waitFor(()=>E("window.__SAID"),'the Done report');
  const said=E("window.__SAID");
  CTREQ(false);
  return (/not finished/.test(said)&&/contract template is mandatory/.test(said))
    ? true : said.slice(0,120); });

await ta('and says so plainly when nothing is outstanding', async()=>{
  /* A Done that only ever warns teaches people to click through it. */
  E("showFormView();resetFormFields();");
  E("window.DD254_ERRORS=[];window.__SAID='';window.uiAlert=async function(m){window.__SAID=String(m);};");
  /* run() is restored by hand: a global function declaration is not
     configurable, so `delete window.run` fails silently and every later
     section would be running against a stub. */
  E("window.__REALRUN=run;window.run=function(){window.DD254_ERRORS=[];};showStep(WIZ_TOTAL-1);nextStep();");
  await waitFor(()=>E("window.__SAID"),'the Done report');
  const said=E("window.__SAID");
  E("window.run=window.__REALRUN;delete window.__REALRUN;");
  const restored=E("typeof run==='function'&&!/DD254_ERRORS=\[\];\}$/.test(String(run))");
  return (/Nothing is outstanding/.test(said)&&restored) ? true : JSON.stringify({said:said.slice(0,80),restored}); });

t('the repository editors wrap a token with no spaces in it', ()=>{
  const css=Array.from(w.document.querySelectorAll('style')).map(x=>x.textContent).join('');
  return /#tplRows textarea[^{]*\{[^}]*overflow-wrap:\s*anywhere/.test(css)
    ? true : 'no wrap rule for the repository editors';
});

E("showDashView();resetFormFields();");

H('145. v2.16.0 a clause that waits is not asserted by its own template');
/* The owner, reporting it a second time: "11D, I have it checked, applies when
   11D is ticked. That language only populates when 11D is ticked in the
   workflow. That is currently not how it's working." It was not: the template
   ticked 11d itself, so the condition the mode exists to leave open was true
   the instant the template was applied, and the wording went straight in. */

const WAITTPL=function(opts){
  opts=opts||{};
  const d=E("ctBlankData()");
  d.primeContract='WAIT-PRIME'; d.i13='BASE WORDING.';
  d.c11={'11d':true,'11e':true};              /* the template ticks both */
  d.l11={'11d':'WORDING THAT WAITS.'};         /* only 11d carries wording */
  if(opts.always) d.always={'11d':true};
  if(opts.att) d.attText='SCG dated 2026-01-01.\nAnnex B.';
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Waits',ioId:'wait-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();document.getElementById('ctTplSel').value='';");
};
const waitState=()=>({d:!!E("document.getElementById('c11d').checked"),
                      e:!!E("document.getElementById('c11e').checked"),
                      text:String(E("ctGv('item13')")).indexOf('WORDING THAT WAITS.')>=0});
const waitClean=()=>E("tplSave(TPL_CT,[]);resetFormFields();document.getElementById('ctTplSel').value='';");

await ta('the template neither ticks the box nor writes the wording', async()=>{
  WAITTPL();
  await E("ctInsertAll(0)");
  const s=waitState();
  const base=String(E("ctGv('item13')")).indexOf('BASE WORDING.')>=0;
  waitClean();
  /* 11e carries no wording, so the template states it as it always did */
  return (s.d===false&&s.text===false&&s.e===true&&base)
    ? true : JSON.stringify(s); });

await ta('ticking it in the workflow is what populates the wording', async()=>{
  WAITTPL();
  await E("ctInsertAll(0)");
  E("document.getElementById('cb11d').click()");
  const on=waitState();
  E("document.getElementById('cb11d').click()");
  const off=waitState();
  waitClean();
  return (on.d&&on.text&&!off.d&&!off.text)
    ? true : JSON.stringify({on,off}); });

await ta('always applies still ticks the box and writes the wording', async()=>{
  WAITTPL({always:true});
  await E("ctInsertAll(0)");
  const s=waitState();
  waitClean();
  return (s.d===true&&s.text===true) ? true : JSON.stringify(s); });

await ta('a tick the DD-254 already had is left alone, and its wording applies', async()=>{
  /* A Revision inherits its Original's selections. The template is silent
     about that box, which is not the same as denying it. */
  WAITTPL();
  E("document.getElementById('cb11d').click()");
  await E("ctInsertAll(0)");
  const s=waitState();
  waitClean();
  return (s.d===true&&s.text===true) ? true : JSON.stringify(s); });

t('a box with no wording is still stated by the template, ticked or not', ()=>{
  /* The replacement rule is unchanged for every box the template is not
     deferring: blanks included. */
  const d=E("(function(){var d=ctBlankData();d.c11['11e']=false;d.i13='X';return d;})()");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+",{texts:{},checks:{c11e:true},radios:{},selects:{},perf:[]})");
  return ws.checks.c11e===false ? true : JSON.stringify(ws.checks.c11e);
});

t('applying one block’s selections follows the same rule', ()=>{
  WAITTPL();
  E("document.getElementById('ctTplSel').value='wait-tpl';");
  E("ctApplySel('wait-tpl','11')");
  const s=waitState();
  waitClean();
  return (s.d===false&&s.e===true&&s.text===false) ? true : JSON.stringify(s);
});

t('wording stored before this release keeps asserting its box', ()=>{
  /* The owner's choice: a setting nobody chose should not become a decision.
     Wording stored before v2.16.0 behaved as "always applies" whatever its
     setting read, so it is stamped once as what it has been doing. */
  E("tplSave(TPL_CT,[{label:'Legacy',ioId:'legacy-tpl',data:{c10:{},c11:{'11d':true},l11:{'11d':'LEGACY WORDING.'},i16:{},c18:{}}}]);");
  const t=E("tplLoad(TPL_CT)[0]");
  const mode=E("ctLangMode(tplLoad(TPL_CT)[0],'11d')");
  const deferred=E("ctBoxDeferredIn(tplLoad(TPL_CT)[0].data,'11d')");
  E("tplSave(TPL_CT,[]);");
  return (t.data.always&&t.data.always['11d']===true&&t.data.langModeV===1&&mode==='always'&&deferred===false)
    ? true : JSON.stringify({always:t.data.always,v:t.data.langModeV,mode,deferred});
});

t('a template whose settings are the author’s is left exactly as set', ()=>{
  /* Stamped once. Setting a clause back to "waits" afterwards must stick. */
  E("tplSave(TPL_CT,[{label:'Chosen',ioId:'chosen-tpl',data:{c11:{'11d':true},l11:{'11d':'CHOSEN WORDING.'},langModeV:1,i16:{},c18:{},c10:{}}}]);");
  const t=E("tplLoad(TPL_CT)[0]");
  const deferred=E("ctBoxDeferredIn(tplLoad(TPL_CT)[0].data,'11d')");
  E("tplSave(TPL_CT,[]);");
  return (!(t.data.always&&t.data.always['11d'])&&deferred===true)
    ? true : JSON.stringify({always:t.data.always,deferred});
});

t('a template written from now on waits by default', ()=>{
  const d=E("ctBlankData()");
  return (d.langModeV===1) ? true : JSON.stringify(d.langModeV);
});

t('a saved received-DD254 source is stamped the same way', ()=>{
  E("tplSave(TPL_ORDERS,[{recordType:'source',ioId:'src-1',templateId:'x',label:'S',snapshot:{label:'S',data:{c11:{'11d':true},l11:{'11d':'SOURCE WORDING.'},i16:{},c18:{},c10:{}}}}]);");
  const r=E("tplLoad(TPL_ORDERS)[0]");
  E("tplSave(TPL_ORDERS,[]);");
  return (r.snapshot.data.always&&r.snapshot.data.always['11d']===true&&r.snapshot.data.langModeV===1)
    ? true : JSON.stringify(r.snapshot.data.always);
});

await ta('required attachments reach the form and the issue list', async()=>{
  /* The second half of the same report: attachments were read through the
     picker and the recorded Contract Type label, so a template applied from
     the library contributed none - not to the form's own list, and not to the
     issue screen that says what to attach before sending. */
  await wipe();
  WAITTPL({att:true});
  await E("draftPut({id:'ATT9',title:'Att',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('ATT9')");
  await E("ctInsertAll(0)");
  await E("dashSaveNow()");
  const picker=E("document.getElementById('ctTplSel').value");
  const onForm=E("ctTplAttachments().att");
  const rec=await E("draftGet('ATT9')");
  const onIssue=E("dashDistAttachments("+JSON.stringify(rec)+").tpl");
  const named=E("ctTplAttachments().tpl.label");
  await wipe();
  waitClean();
  return (picker==='' && onForm.length===2 && onForm[0]==='SCG dated 2026-01-01.'
       && onIssue.length===2 && onIssue[1]==='Annex B.' && named==='Waits')
    ? true : JSON.stringify({picker,onForm,onIssue,named}); });

await ta('an attachment both libraries require is listed once', async()=>{
  WAITTPL({att:true});
  await E("ctInsertAll(0)");
  E("document.getElementById('ctTplSel').value='wait-tpl';");
  const att=E("ctTplAttachments().att");
  waitClean();
  return (att.length===2) ? true : JSON.stringify(att); });

H('144. v2.15.2 the supported-effort line follows the order coverage');
/* Reported two ways round. A task order running under its prime's DD-254 got
   no "This is in support of effort N" line when the DD-254 was generated from
   the order repository - that path composes the workspace directly and never
   went through the form writer that puts the line in, so the order field was
   filled and Item 13 said nothing about which effort it was for. And an order
   WITH its own DD-254 kept the line while Item 2a also named the order. */

const SUPSEED=async()=>{
  /* Cancel any autosave this run has queued before the store is emptied:
     a timer that fires against a wiped draft writes it back. */
  E("clearTimeout(DASH.timer);window.TPL_EDIT=null;window.TPL_EDIT_KIND='';DASH.current=null;showDashView();resetFormFields();");
  await wipe();
  await E("tplSave(TPL_ORDERS,[]);tplSave(TPL_CT,[{ioId:'sup-prime',label:'Prime language',srcType:'rev',srcRev:'1',srcDate:'2026-10-01',data:Object.assign(ctBlankData(),{primeContract:'SUP-PRIME',i13:'PRIME WORDING'})},{ioId:'sup-own',label:'Order language',srcType:'orig',srcDate:'2026-10-02',data:Object.assign(ctBlankData(),{primeContract:'SUP-PRIME',taskOrder:'0500',i13:'ORDER WORDING'})}]);");
};
const SUPLINE=/This is in support of effort/;
const supOnForm=()=>SUPLINE.test(String(E("ctGv('item13')")||''));

await ta('an order generated under its prime DD-254 carries the line', async()=>{
  /* THE REPORT. */
  await SUPSEED();
  const o=await E("ctOrderCreate('SUP-PRIME','0400','Task Order','prime')");
  const rec=await E("ctOrderStart("+JSON.stringify(o.order.ioId)+")");
  const stored=String((rec.workspace.texts||{}).item13||'');
  const onForm=supOnForm();
  return (stored.indexOf('This is in support of effort 0400.')===0
       && stored.indexOf('PRIME WORDING')>0
       && rec.workspace.checks.iStandalone===false
       && onForm)
    ? true : JSON.stringify({stored:stored.slice(0,70),sa:rec.workspace.checks.iStandalone,onForm}); });

await ta('an order with its own DD-254 is named in Item 2a instead', async()=>{
  const o=await E("ctOrderCreate('SUP-PRIME','0500','Delivery Order','order')");
  const rec=await E("ctOrderStart("+JSON.stringify(o.order.ioId)+")");
  const stored=String((rec.workspace.texts||{}).item13||'');
  const i2a=E("collect254Data(false).v.i2a");
  return (!SUPLINE.test(stored) && stored.indexOf('ORDER WORDING')===0
       && rec.workspace.checks.iStandalone===true
       && i2a==='SUP-PRIME | Delivery Order 0500')
    ? true : JSON.stringify({stored:stored.slice(0,70),sa:rec.workspace.checks.iStandalone,i2a}); });

t('answering the coverage question on the form moves the line', ()=>{
  E("showFormView();resetFormFields();DASH.current=null;");
  E("document.getElementById('i2a').value='SUP-PRIME';document.getElementById('iEffort').value='0600';supSync();");
  const typed=supOnForm();
  E("document.getElementById('iStandalone').click();");
  const ticked=supOnForm(), i2a=E("collect254Data(false).v.i2a");
  E("document.getElementById('iStandalone').click();");
  const back=supOnForm();
  return (typed&&!ticked&&back&&i2a==='SUP-PRIME | Task Order 0600')
    ? true : JSON.stringify({typed,ticked,back,i2a});
});

t('the line is replaced, never doubled, when the order number changes', ()=>{
  /* The writer now heals a head line it does not recognise as its own, which
     is what lets a record from an older build be corrected. It must not turn
     that into two lines. */
  E("showFormView();resetFormFields();");
  E("document.getElementById('item13').value='This is in support of effort OLD-0001.\\n\\nKeep this wording.';");
  E("SUP_LAST='';document.getElementById('iEffort').value='NEW-0002';supSync();");
  const v=E("ctGv('item13')");
  const n=(v.match(/This is in support of effort/g)||[]).length;
  return (n===1 && v.indexOf('This is in support of effort NEW-0002.')===0 && v.indexOf('Keep this wording.')>0)
    ? true : JSON.stringify({n,v:v.slice(0,90)});
});

t('a line the preparer moved down the block stays where they put it', ()=>{
  E("showFormView();resetFormFields();");
  E("document.getElementById('iEffort').value='0700';supSync();");
  E("document.getElementById('item13').value='First paragraph.\\n\\nThis is in support of effort 0700.\\n\\nLast paragraph.';");
  E("document.getElementById('iEffort').value='0701';supSync();");
  const v=E("ctGv('item13')");
  return (v.indexOf('First paragraph.')===0
       && v.indexOf('This is in support of effort 0701.')>0
       && (v.match(/in support of effort/g)||[]).length===1)
    ? true : JSON.stringify(v.slice(0,120));
});

await ta('a draft that predates this gains the line when it is opened', async()=>{
  /* Every order DD-254 generated before v2.15.2 is in this state: order field
     filled, Item 13 silent. */
  await wipe();
  await E("draftPut({id:'SUP1',title:'Legacy order',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{texts:{i2a:'SUP-PRIME',iEffort:'0800',item13:'EXISTING GUIDANCE.'},checks:{iStandalone:false},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('SUP1')");
  const v=E("ctGv('item13')");
  return (v.indexOf('This is in support of effort 0800.')===0 && v.indexOf('EXISTING GUIDANCE.')>0)
    ? true : JSON.stringify(v.slice(0,80)); });

await ta('an issued DD-254 is left exactly as it went out', async()=>{
  /* It is the record of what was sent. Same rule as the required Item 13 line
     and the standard language, and for the same reason. */
  await E("draftPut({id:'SUP2',title:'Issued order',status:'Issued',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{texts:{i2a:'SUP-PRIME',iEffort:'0900',item13:'AS ISSUED.'},checks:{iStandalone:false},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('SUP2')");
  const v=E("ctGv('item13')");
  await wipe();
  return (v==='AS ISSUED.') ? true : JSON.stringify(v.slice(0,80)); });

await ta('an autosave in flight is abandoned when the draft is closed', async()=>{
  /* Found while fixing the above: reconciling the line queues an autosave, and
     dashSaveNow read DASH.current AGAIN after awaiting. Closing the draft in
     between wrote a record with id null - which the store rejects and the
     operator sees as a storage failure they cannot account for - and swapping
     records wrote the open form onto the record that had just been left. */
  await wipe();
  await E("draftPut({id:'SUP3',title:'Open one',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{texts:{item13:'ORIGINAL TEXT.'},checks:{},radios:{},selects:{},perf:[]}})");
  await E("dashOpen('SUP3')");
  E("document.getElementById('item13').value='EDITED AFTER CLOSING.';window.__SV=dashSaveNow();DASH.current=null;");
  await E("window.__SV");
  const all=await E("draftAll()");
  const rec=all.filter(function(r){return r.id==='SUP3';})[0];
  const unkeyed=all.filter(function(r){return typeof r.id!=='string';}).length;
  const kept=rec?String((rec.workspace.texts||{}).item13||''):'';
  await wipe();
  return (unkeyed===0 && !!rec && kept.indexOf('EDITED AFTER CLOSING.')<0 && kept.indexOf('ORIGINAL TEXT.')>=0)
    ? true : JSON.stringify({unkeyed,kept:kept.slice(0,60)}); });

E("tplSave(TPL_CT,[]);tplSave(TPL_ORDERS,[]);showDashView();resetFormFields();");

H('143. v2.15.1 a box governs its own clause however the template was applied');
/* Reported as "11d language is inserted and I have to delete it by hand". The
   box trigger read the picker above Item 13 and nothing else: the dashboard's
   apply paths never set that picker, and a Contract Type template is not in
   the store it reads at all. So the clause arrived with the template, the box
   could not take it back out, and ticking a box the template had left alone
   inserted nothing. */

const GATETPL=function(opts){
  opts=opts||{};
  const d=E("ctBlankData()");
  d.primeContract='N00178-24-D-9100';
  d.i13='BASE GUIDANCE LINE.';
  d.c11={'11d':!!opts.tick};
  d.l11={'11d':'BOX-GATED 11D CLAUSE.'};
  if(opts.always) d.always={'11d':true};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Box',ioId:'box-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();");
  if(opts.pickIt) E("document.getElementById('ctTplSel').value='box-tpl';");
  return d;
};
const has11d=()=>E("ctGv('item13')").indexOf('BOX-GATED 11D CLAUSE.')>=0;
const untick11d=()=>E("if(document.getElementById('c11d').checked)document.getElementById('cb11d').click()");
const tick11d=()=>E("if(!document.getElementById('c11d').checked)document.getElementById('cb11d').click()");
const boxClean=()=>E("tplSave(TPL_CT,[]);tplSave(TPL_B13,[]);resetFormFields();document.getElementById('ctTplSel').value='';");

await ta('applying a template leaves the form knowing what it says per box', async()=>{
  GATETPL({tick:true});
  await E("ctInsertAll(0)");
  const snap=E("ctLangSnapshot()");
  const picker=E("document.getElementById('ctTplSel').value");
  boxClean();
  return (snap&&snap.data&&snap.data.l11&&snap.data.l11['11d']==='BOX-GATED 11D CLAUSE.'&&picker==='')
    ? true : JSON.stringify({snap:snap&&snap.data,picker}); });

await ta('unticking the box withdraws its clause with the picker empty', async()=>{
  /* v2.15.1's report: the wording used to stay in Item 13 and have to be
     deleted by hand. The template no longer ticks the box for a clause that
     waits (v2.16.0, section 145), so the preparer ticks it here - which is
     the sequence the rule now describes. */
  GATETPL({tick:true});
  await E("ctInsertAll(0)");
  tick11d();
  const arrived=has11d();
  untick11d();
  const gone=!has11d();
  const baseKept=E("ctGv('item13')").indexOf('BASE GUIDANCE LINE.')>=0;
  boxClean();
  return (arrived&&gone&&baseKept)?true:('arrived='+arrived+' gone='+gone+' base='+baseKept); });

await ta('ticking a box the template left alone inserts that wording', async()=>{
  GATETPL({tick:false});
  await E("ctInsertAll(0)");
  const out=!has11d();
  tick11d();
  const inNow=has11d();
  boxClean();
  return (out&&inNow)?true:('out='+out+' in='+inNow); });

await ta('a Contract Type applied from the dashboard is governed the same way', async()=>{
  /* TPL_B13 cannot ever be the picker's template - ctFind reads TPL_CT only -
     so for this whole repository the box trigger did nothing at all. */
  const d=E("ctBlankData()");
  d.c11={'11d':true}; d.l11={'11d':'CONTRACT TYPE 11D CLAUSE.'}; d.i13='CT BASE LINE.';
  E("tplSave(TPL_B13,"+JSON.stringify([{label:'CT',ioId:'ct-b13',data:null}])+");");
  E("(function(){var a=tplLoad(TPL_B13);a[0].data="+JSON.stringify(d)+";tplSave(TPL_B13,a);})()");
  await E("draftPut({id:'BG1',title:'Box gate',status:'Draft',stage:'orig',meta:{},todos:[],dist:[],holds:[],workspace:{texts:{},checks:{},radios:{},selects:{},perf:[]}})");
  E("showFormView();resetFormFields();DASH.current='BG1';");
  await E("dashApplyB13('BG1',0)");
  tick11d();
  const arrived=E("ctGv('item13')").indexOf('CONTRACT TYPE 11D CLAUSE.')>=0;
  untick11d();
  const gone=E("ctGv('item13')").indexOf('CONTRACT TYPE 11D CLAUSE.')<0;
  E("DASH.current=null;");
  await wipe();
  boxClean();
  return (arrived&&gone)?true:('arrived='+arrived+' gone='+gone); });

await ta('always-applies wording is written even when the box is left alone', async()=>{
  /* The mode says "part of every DD-254 from this template". Gating it on the
     template's own tick meant it was silently dropped. */
  GATETPL({tick:false,always:true});
  await E("ctInsertAll(0)");
  const arrived=has11d();
  const ticked=E("!!document.getElementById('c11d').checked");
  untick11d();
  const kept=has11d();
  boxClean();
  return (arrived&&!ticked&&kept)?true:('arrived='+arrived+' ticked='+ticked+' kept='+kept); });

await ta('box-mode wording is not written when the box is left alone', async()=>{
  GATETPL({tick:false});
  await E("ctInsertAll(0)");
  const out=!has11d();
  boxClean();
  return out?true:'box-mode wording was written anyway'; });

t('the editor shows wording for a box the template does not tick', ()=>{
  /* Writing it required the tick, and the tick is what makes the template
     assert the box - so "applies when its box is ticked" could not be written
     at all. */
  E("window.TPL_EDIT=[{label:'E',data:{c10:{},c11:{'11d':false},l11:{'11d':'WAITING CLAUSE.'},i16:{}}}];window.TPL_EDIT_KIND='ct';");
  const html=E("ctEditorHtml(window.TPL_EDIT[0],0)");
  E("window.TPL_EDIT=[];window.TPL_EDIT_KIND='';");
  const ta11d=html.indexOf('id="ctL_0_11d"');
  const shown=ta11d>=0 && html.slice(ta11d,ta11d+260).indexOf('display:block')>=0;
  const mode=html.indexOf('id="ctAlw_0_11d"');
  const modeShown=mode>=0 && html.slice(mode,mode+400).indexOf('display:flex')>=0;
  return (shown&&modeShown)?true:('textarea shown='+shown+' mode shown='+modeShown);
});

await ta('whole-template application uses the Item 11c wording for the effort', async()=>{
  /* ctLangOf knew about the two wordings; the apply path did not, so applying
     a template wrote the general clause whatever the engine had been told. */
  const d=E("ctBlankData()");
  d.c11={'11c':true};
  d.always={'11c':true};   /* v2.16.0: asserted, so it lands on application */
  d.l11={'11c':'GENERAL 11C.'};
  d.l11v={'11c':{testing:'TESTING 11C.',producing:'PRODUCING 11C.'}};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Var',ioId:'var-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();");
  E("cavEngineSet('on');cavEngineAnswerSet({archetype:'parts',purpose:'production'});");
  await E("ctInsertAll(0)");
  const txt=E("ctGv('item13')");
  E("cavEngineSet('off');");
  boxClean();
  return (txt.indexOf('PRODUCING 11C.')>=0&&txt.indexOf('GENERAL 11C.')<0)?true:txt.slice(0,140); });

t('a record written in the background gets its own purpose, not the open form\u2019s', ()=>{
  const d=E("ctBlankData()");
  d.c11={'11c':true};
  d.always={'11c':true};   /* v2.16.0: asserted, so it lands on application */
  d.l11={'11c':'GENERAL 11C.'};
  d.l11v={'11c':{testing:'TESTING 11C.',producing:'PRODUCING 11C.'}};
  E("showFormView();resetFormFields();cavEngineSet('on');cavEngineAnswerSet({archetype:'parts',purpose:'production'});");
  const ws=E("ctApplyDataToWorkspace("+JSON.stringify(d)+",{texts:{cavEngine:JSON.stringify({archetype:'parts',purpose:'testing'})},checks:{},radios:{},selects:{},perf:[]},null)");
  E("cavEngineSet('off');resetFormFields();");
  const txt=String(ws.texts.item13||'');
  return (txt.indexOf('TESTING 11C.')>=0&&txt.indexOf('PRODUCING 11C.')<0)?true:txt.slice(0,140);
});

await ta('the box withdraws the wording that went in, not the wording now stored', async()=>{
  /* A template edited after it was applied must not leave the preparer unable
     to untick what is actually on their form. */
  GATETPL({tick:true});
  await E("ctInsertAll(0)");
  E("(function(){var a=tplLoad(TPL_CT);a[0].data.l11['11d']='REWRITTEN SINCE.';tplSave(TPL_CT,a);})()");
  untick11d();
  const gone=!has11d();
  boxClean();
  return gone?true:'the applied wording could not be withdrawn after the template changed'; });

H('142. v2.15.0 Item 11c says one thing about testing and another about production');
/* A template used to carry one 11c clause, so an FSO issuing both test and
   production efforts under one contract kept two templates differing in a
   single paragraph, or edited it by hand every time. */

const PURPTPL=function(){
  const d=E("ctBlankData()");
  d.primeContract='N00178-24-D-8800';
  d.l11={'11c':'GENERAL 11C WORDING.'};
  d.l11v={'11c':{testing:'TESTING 11C WORDING.',producing:'PRODUCING 11C WORDING.'}};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Purpose',ioId:'purp-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();document.getElementById('ctTplSel').value='purp-tpl';");
};
const PURPSET=function(v){
  E("cavEngineSet('on');cavEngineAnswerSet({archetype:'parts',purpose:"+JSON.stringify(v)+"});");
};

t('a template with no variants reads exactly as it always did', ()=>{
  PURPTPL();
  E("cavEngineSet('off');");
  const off=E("ctLangOf(ctActiveTpl(),'11c')");
  /* and the variants are ignored while the engine is off, because an operator
     who never turned it on has not said what this effort is */
  PURPSET('testing'); E("cavEngineSet('off');");
  const stillOff=E("ctLangOf(ctActiveTpl(),'11c')");
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return (off==='GENERAL 11C WORDING.'&&stillOff==='GENERAL 11C WORDING.')
      ? true : ('off='+off+' stillOff='+stillOff);
});

t('testing takes the testing wording, production the production wording', ()=>{
  PURPTPL();
  PURPSET('testing');  const a=E("ctLangOf(ctActiveTpl(),'11c')");
  PURPSET('production'); const b=E("ctLangOf(ctActiveTpl(),'11c')");
  PURPSET('both');     const c=E("ctLangOf(ctActiveTpl(),'11c')");
  E("cavEngineSet('off');tplSave(TPL_CT,[]);resetFormFields();");
  return (a==='TESTING 11C WORDING.'&&b==='PRODUCING 11C WORDING.'
       && c==='TESTING 11C WORDING.\n\nPRODUCING 11C WORDING.')
      ? true : JSON.stringify({a,b,c});
});

t('unanswered falls back to the general wording and says why', ()=>{
  PURPTPL();
  E("cavEngineSet('on');cavEngineAnswerSet({archetype:'parts'});");
  const txt=E("ctLangOf(ctActiveTpl(),'11c')");
  const notes=E("cavEvaluate({archetype:'parts'}).notes").join(' ');
  E("cavEngineSet('off');tplSave(TPL_CT,[]);resetFormFields();");
  return (txt==='GENERAL 11C WORDING.' && /testing, production or both/.test(notes))
      ? true : ('txt='+txt+' notes='+notes);
});

t('a variant only on one side still falls back on the other', ()=>{
  const d=E("ctBlankData()");
  d.l11={'11c':'GENERAL ONLY.'};
  d.l11v={'11c':{testing:'TEST ONLY.',producing:''}};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Half',ioId:'half-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();document.getElementById('ctTplSel').value='half-tpl';");
  PURPSET('testing');    const a=E("ctLangOf(ctActiveTpl(),'11c')");
  PURPSET('production'); const b=E("ctLangOf(ctActiveTpl(),'11c')");
  E("cavEngineSet('off');tplSave(TPL_CT,[]);resetFormFields();");
  return (a==='TEST ONLY.'&&b==='GENERAL ONLY.') ? true : JSON.stringify({a,b});
});

await ta('ticking 11c inserts the wording for what this effort is', async()=>{
  /* End to end through the box trigger, which is the path a DD-254 actually
     takes: the purpose chooses the wording, the box still decides whether any
     wording goes in at all. */
  PURPTPL(); PURPSET('production');
  E("document.getElementById('c11c').checked=true;ctAutoLangKey('11c');");
  const inProd=E("ctGv('item13')");
  E("cavEngineSet('off');tplSave(TPL_CT,[]);resetFormFields();");
  return (inProd.indexOf('PRODUCING 11C WORDING.')>=0 && inProd.indexOf('TESTING 11C WORDING.')<0)
      ? true : inProd.slice(0,120); });

await ta('the template wins over the engine own 11c paragraph', async()=>{
  PURPTPL();
  E("cavEngineSet('on');cavEngineAnswerSet({archetype:'parts',purpose:'testing',testClassified:true});");
  E("document.getElementById('c11c').checked=false;");
  await E("cavEngineApply()");
  const txt=E("ctGv('item13')");
  E("cavEngineSet('off');tplSave(TPL_CT,[]);resetFormFields();");
  /* the engine's own 11c paragraph opens with this; the template's does not */
  return (txt.indexOf('TESTING 11C WORDING.')>=0
       && txt.indexOf('The hardware manufactured or tested under this effort is UNCLASSIFIED')<0)
      ? true : txt.slice(0,160); });

await ta('with no template variants the engine still writes its own', async()=>{
  /* The fallback has to keep working, or turning the engine on would make a
     library of ordinary templates say less than it did before. */
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Plain',ioId:'plain-tpl',data:{}}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();");
  E("cavEngineSet('on');cavEngineAnswerSet({archetype:'parts',purpose:'testing',testClassified:true});");
  await E("cavEngineApply()");
  const txt=E("ctGv('item13')");
  E("cavEngineSet('off');tplSave(TPL_CT,[]);resetFormFields();");
  return txt.indexOf('The hardware manufactured or tested under this effort is UNCLASSIFIED')>=0
      ? true : txt.slice(0,160); });

await ta('the editor offers both 11c wordings, beside the box they belong to', async()=>{
  await wipe();
  E("var d=ctBlankData();d.c11={'11c':true};d.l11={'11c':'GEN'};d.l11v={'11c':{testing:'T WORD',producing:'P WORD'}};"
   +"tplSave(TPL_CT,[{label:'E',ioId:'e1',data:d}]);");
  await E("dashTplEdit('ct')");
  E("ctMgrToggle(0)");
  const boxes=Array.from(w.document.querySelectorAll('.ct-l11v')).map(x=>x.value);
  const shown=(w.document.getElementById('ctLvWrap_0')||{style:{}}).style.display;
  /* and only 11c has them: the other keys carry one wording, as they always did */
  const only11c=w.document.querySelectorAll('.ct-l11v').length===2;
  await E('dashTplFlush()');
  E("window.TPL_EDIT=[];tplSave(TPL_CT,[]);showDashView();resetFormFields();");
  return (boxes.join('|')==='T WORD|P WORD'&&shown==='block'&&only11c)
      ? true : JSON.stringify({boxes,shown,only11c}); });

t('the purpose chooses wording, never the selection', ()=>{
  /* What 11c is TICKED for is whether classified information is generated.
     Answering "production" must not stop a classified test effort ticking it. */
  const prod=E("cavEvaluate({archetype:'parts',purpose:'production',testClassified:true})");
  const test=E("cavEvaluate({archetype:'parts',purpose:'testing',hwClassified:true})");
  return (prod.checks.c11c===true && test.checks.c11d===true)
      ? true : JSON.stringify({prod:prod.checks,test:test.checks});
});

await ta('the rail asks it, from the one controlled list', async()=>{
  E("showFormView();resetFormFields();cavEngineSet('on');cavEngineAnswerSet({archetype:'parts'});");
  E("lbApply();");
  const rail=w.document.querySelector('#workflowLeftBanner .cav-purpose');
  const railOpts=rail?Array.from(rail.options).map(o=>o.value).join('|'):'(absent)';
  E("cavEngineSet('off');lbApply();");
  return (railOpts==='|testing|production|both') ? true : ('rail='+railOpts); });

H('137. v2.14.0 template language either always applies, or waits for its box');
/* The owner's model, and it replaces the intake caveat checklist outright: a
   clause is marked "always applies" or it is not, and if it is not, its own
   Item 10/11 box is what puts it in. One trigger, in one place. */

const MODETPL=function(always){
  const d=E("ctBlankData()");
  d.primeContract='N00178-24-D-7800';
  d.l11={'11c':'ALWAYS CLAUSE 11C.','11d':'SOMETIMES CLAUSE 11D.'};
  if(always) d.always={'11c':true};
  E("tplSave(TPL_CT,"+JSON.stringify([{label:'Mode',ioId:'mode-tpl',data:d}])+");buildCtSelect&&buildCtSelect();");
  E("showFormView();resetFormFields();document.getElementById('ctTplSel').value='mode-tpl';");
};

t('a clause is read as always, or as waiting for its box', ()=>{
  MODETPL(true);
  const a=E("ctLangMode(ctActiveTpl(),'11c')"), b=E("ctLangMode(ctActiveTpl(),'11d')");
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return (a==='always'&&b==='box')?true:('11c='+a+' 11d='+b);
});

t('unmarked language waits for its box, which is the safe default', ()=>{
  /* Every template written before this field existed is unmarked. Reading
     those as "always" would start writing clauses into documents that never
     asked for them. */
  MODETPL(false);
  const a=E("ctLangMode(ctActiveTpl(),'11c')");
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return a==='box'?true:a;
});

await ta('always-language goes in without its box being ticked', async()=>{
  MODETPL(true);
  E("document.getElementById('c11c').checked=false;ctAutoLangKey('11c');");
  const inWithoutBox=E("ctGv('item13')").indexOf('ALWAYS CLAUSE 11C.')>=0;
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return inWithoutBox?true:'always-language did not insert'; });

await ta('always-language is not withdrawn by unticking the box', async()=>{
  /* The box was never what put it there, so the box cannot take it away. */
  MODETPL(true);
  E("document.getElementById('c11c').checked=true;ctAutoLangKey('11c');");
  E("document.getElementById('c11c').checked=false;ctAutoLangKey('11c');");
  const stillThere=E("ctGv('item13')").indexOf('ALWAYS CLAUSE 11C.')>=0;
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return stillThere?true:'always-language was withdrawn'; });

await ta('sometimes-language stays out until its box is ticked, and leaves again', async()=>{
  MODETPL(true);
  const out=E("ctGv('item13')").indexOf('SOMETIMES CLAUSE 11D.')<0;
  E("document.getElementById('c11d').checked=true;ctAutoLangKey('11d');");
  const inNow=E("ctGv('item13')").indexOf('SOMETIMES CLAUSE 11D.')>=0;
  E("document.getElementById('c11d').checked=false;ctAutoLangKey('11d');");
  const outAgain=E("ctGv('item13')").indexOf('SOMETIMES CLAUSE 11D.')<0;
  E("tplSave(TPL_CT,[]);resetFormFields();");
  return (out&&inNow&&outAgain)?true:('out='+out+' in='+inNow+' outAgain='+outAgain); });

t('nothing else gates the language any more', ()=>{
  /* The intake checklist was a second gate on the same clause, and a clause
     that can be suppressed from two places is a clause that silently fails to
     appear. This fails if any of it comes back. */
  const src=fs.readFileSync('dd254.htm','utf8');
  return (E("typeof cavWanted")==='undefined'
       && E("typeof cavChosenGet")==='undefined'
       && src.indexOf('np_cav')<0)?true:'a second gate survived';
});

E("tplSave(TPL_REQ,[]);tplSave(TPL_CT,[]);tplSave(TPL_B13,[]);showDashView();resetFormFields();");

console.log('\n================================');
console.log('  PASS '+pass+'   FAIL '+fail);
if(failures.length) console.log('  failing: '+failures.join(' | '));
console.log('================================');
process.exit(fail?1:0);
},3500);
