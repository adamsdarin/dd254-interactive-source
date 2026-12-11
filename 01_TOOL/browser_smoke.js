const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const { pathToFileURL } = require('url');
const WebSocketImpl = globalThis.WebSocket || require('ws');

const buildArg = process.argv[2];
if (!buildArg) {
  console.error('usage: node browser_smoke.js DD254_Interactive_vNNN.HTM');
  process.exit(2);
}
const build = path.resolve(buildArg);
if (!fs.existsSync(build)) throw new Error('build not found: ' + build);

const chromeCandidates = process.platform === 'win32' ? [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
] : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
/* An explicit path lets CI name the browser it installed, and lets this
   harness be pointed at a deliberately broken one to prove its own
   diagnostics actually report a failure to start. */
const chrome = process.env.DD254_BROWSER_PATH || chromeCandidates.find(fs.existsSync);
if (!chrome) throw new Error('Chrome or Edge was not found');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'dd254-browser-'));
/* A hosted runner gives Chrome no usable user namespace and a small /dev/shm,
   and it refuses to start. The sandbox is only dropped where the environment
   says so -- a local run keeps it, because there the browser is the operator's
   own and the protection is worth having. */
const ciBrowser = process.env.DD254_BROWSER_CI === '1';
const chromeArgs = [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', '--user-data-dir=' + profile,
  '--allow-file-access-from-files'
];
if (ciBrowser) chromeArgs.push('--no-sandbox', '--disable-dev-shm-usage');
chromeArgs.push(pathToFileURL(build).href);
const child = cp.spawn(chrome, chromeArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
/* Chrome's own complaint is the only thing that says WHY it would not start.
   It used to be captured and thrown away, so a browser that refused to launch
   reported nothing but "timeout waiting for Chrome DevTools port" -- which is
   the symptom, never the cause. */
let chromeStderr = '';
let chromeExit = null;
child.stderr.on('data', function (buf) { chromeStderr += String(buf); });
child.on('error', function (err) { chromeStderr += 'spawn failed: ' + err.message; chromeExit = chromeExit || 'spawn error'; });
child.on('exit', function (code, signal) { chromeExit = signal ? 'signal ' + signal : 'code ' + code; });
/* Called when a wait gives up, not when it starts. It used to be evaluated as
   the wait's label, before Chrome had written a byte, so every timeout read
   "chrome said nothing" whatever Chrome had said by then. */
function browserDiagnostics() {
  const lines = chromeStderr.trim().split(/\r?\n/).slice(-12);
  const tail = lines.join('\n    ');
  return '\n  browser: ' + chrome
       + '\n  sandbox dropped for CI: ' + (ciBrowser ? 'yes' : 'no')
       + '\n  chrome process: ' + (chromeExit ? 'exited, ' + chromeExit : 'still running')
       + (chromeStderr.trim() ? '\n  chrome said:\n    ' + tail : '\n  chrome said nothing');
}

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
/* `label` may be a function, so that what it reports is read at the moment of
   failure. An error marked `fatal` ends the wait at once instead of being
   retried until the time runs out. */
async function waitFor(fn, ms, label) {
  const stop = Date.now() + ms;
  const name = () => (typeof label === 'function' ? label() : label);
  let last;
  while (Date.now() < stop) {
    try { const value = await fn(); if (value) return value; } catch (err) {
      if (err && err.fatal) throw new Error(err.message + ' while waiting for ' + name());
      last = err;
    }
    await pause(100);
  }
  throw new Error('timeout after ' + (ms / 1000) + 's waiting for ' + name() + (last ? ': ' + last.message : ''));
}
const fatal = msg => Object.assign(new Error(msg), { fatal: true });

class CDP {
  constructor(url) {
    this.next = 1; this.pending = new Map(); this.events = [];
    this.opened = new Promise((resolve, reject) => {
      this.ws = new WebSocketImpl(url);
      this.ws.onopen = resolve;
      this.ws.onerror = () => reject(new Error('DevTools WebSocket failed'));
      this.ws.onmessage = event => {
        const msg = JSON.parse(event.data);
        if (msg.id) {
          const p = this.pending.get(msg.id); if (!p) return;
          this.pending.delete(msg.id);
          if (msg.error) p.reject(new Error(msg.error.message)); else p.resolve(msg.result);
        } else this.events.push(msg);
      };
    });
  }
  async send(method, params = {}) {
    await this.opened;
    const id = this.next++;
    const answer = new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
    this.ws.send(JSON.stringify({ id, method, params }));
    return answer;
  }
  close() { if (this.ws) this.ws.close(); }
}

(async () => {
  let cdp;
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    /* A cold start on a hosted runner can take longer than 15s; a Chrome that
       has already exited will never open the port, so that ends the wait. */
    const port = await waitFor(() => {
      if (fs.existsSync(portFile)) return Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0]);
      if (chromeExit) throw fatal('Chrome exited (' + chromeExit + ') before opening DevTools');
      return 0;
    }, 60000, () => 'Chrome DevTools port' + browserDiagnostics());
    const target = await waitFor(async () => {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      return list.find(x => x.type === 'page');
    }, 15000, 'DD-254 page target');
    cdp = new CDP(target.webSocketDebuggerUrl);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');

    await waitFor(async () => {
      const r = await cdp.send('Runtime.evaluate', {
        expression: "document.readyState==='complete' && typeof settingsOpen==='function'",
        returnByValue: true
      });
      return r.result.value;
    }, 20000, 'DD-254 scripts');

    const expression = `(async function(){
      const byText=(root,rx)=>Array.from(root.querySelectorAll('button')).find(b=>rx.test(b.textContent));
      /* The template editor saves 600ms after the last input or change event
         inside it, and that save writes whatever the editor holds when the
         timer fires. This script also writes libraries directly with tplSave().
         Call this before leaving an editor by a shortcut, and before writing a
         library behind an open editor, so that a save still waiting cannot land
         on top of what the script writes next. dashTplLeave() is the
         application's own way out of the editor: it saves and it cancels the
         timer. */
      const editorSettle=async function(where){
        await dashTplLeave();
        if(TPL_TOUCH_T||TPL_DIRTY||TPL_SAVE_PENDING) throw new Error('a template editor save was still pending when '+where);
      };
      const manage=byText(document,/^Manage/); if(!manage) return {error:'Manage button missing'};
      manage.click();
      const settings=byText(document.getElementById('dashManageMenu'),/Settings/);
      if(!settings) return {error:'Settings menu item missing'}; settings.click();
      /* settingsOpen() is async and an inline onclick cannot await it, so the panel
         is still empty on the next synchronous line. Poll rather than assume. */
      for(let i=0;i<150&&!document.getElementById('settingsView').querySelector('button');i++) await new Promise(r=>setTimeout(r,20));
      let button=byText(document.getElementById('settingsView'),/Dark/); if(!button) return {error:'Dark setting missing'}; button.click();
      button=byText(document.getElementById('settingsView'),/One page/); if(!button) return {error:'One-page setting missing'}; button.click();
      button=byText(document.getElementById('settingsView'),/Sections per item/); if(!button) return {error:'Sections setting missing'}; button.click();
      const settingsOk=document.documentElement.getAttribute('data-theme')==='dark'
        && WIZ_VIEW==='scroll' && b13ViewGet()==='sections';
      byText(document.getElementById('settingsView'),/Back to dashboard/).click();

      const exportButtons=Array.from(document.querySelectorAll('button'));
      const exportUiOk=exportButtons.filter(b=>/Export Official DD-254/.test(b.textContent)).length===1
        && exportButtons.every(b=>!/Flattened PDF/.test(b.textContent));

      showFormView(); resetFormFields(); b13SelectionReset(); run();
      const item17Labels=Array.from(document.querySelectorAll('#step6 label .sub-ltr')).map(e=>e.textContent.trim());
      const signingUiOk=!document.getElementById('i17i')
        && !item17Labels.includes('17h') && !item17Labels.includes('17i')
        && /Items 17h Signature and 17i Date Signed are completed in the generated dynamic PDF/.test(document.getElementById('step6').textContent);
      const signingXml=DD254XFA.buildXfaDatasets(collect254Data());
      const signingBase=Uint8Array.from(atob(DD254_XFA_B64),ch=>ch.charCodeAt(0));
      const signingPdf=await DD254XFA.injectXfaDatasets(PDFLib,signingBase,signingXml);
      const signingExportOk=/<signedDate><\\/signedDate>/.test(signingXml) && signingPdf.length>10000;
      window.__validationInjected=false;
      const phone=document.getElementById('i16e');
      phone.value='<img id="live-validation-injection-probe" src=x onerror="window.__validationInjected=true">1';
      run();
      const validationSafe=!document.getElementById('live-validation-injection-probe')
        && window.__validationInjected===false
        && document.getElementById('warnsPanel').textContent.includes('<img id="live-validation-injection-probe"');
      phone.value=''; run();
      const advisoryUiOk=!!document.getElementById('accessAdvisorBox')
        && !!document.getElementById('item11AdvisorBox')
        && !/ADVISORY PROTOTYPE/.test(document.body.textContent)
        && Object.keys(VALIDATION_ALERT_REFERENCES).every(function(id){
          const el=document.getElementById(id);
          return !!el && el.querySelectorAll('.alert-authority').length===1;
        });
      const tile=document.getElementById('cb10f'); tile.click();
      const box=document.getElementById('b13s_10f');
      if(!box) return {error:'10f section did not appear after tile click',settingsOk};
      box.value='LIVE SAP SENTINEL 195'; box.dispatchEvent(new Event('input',{bubbles:true}));
      const inserted=document.getElementById('item13').value.includes('LIVE SAP SENTINEL 195');
      tile.click();
      const removed=!document.getElementById('item13').value.includes('LIVE SAP SENTINEL 195');
      const undo=byText(document.getElementById('b13Undo'),/Put back/);
      const undoOffered=!!undo; if(undo) undo.click();
      const restored=document.getElementById('c10f').checked
        && document.getElementById('item13').value.includes('LIVE SAP SENTINEL 195');

      const d18=document.getElementById('dist18f'), d18t=document.getElementById('dist18fOther');
      d18.checked=true; dist18fToggle(true); d18t.value='live18f@example.mil';
      d18.checked=false; dist18fToggle(false);
      const block18fOk=d18t.value==='' && !document.getElementById('dist18fRev').classList.contains('show')
        && dashDistEmails({workspace:{checks:{dist18f:false},texts:{dist18fOther:'hidden@example.mil'}}}).other18f.length===0;
      /* A genuinely CUI-MARKED record. Item 10j says the CONTRACT involves CUI,
         which is a different fact and must mark neither the form nor the subject. */
      const cuiRecord={id:'live-cui',title:'Live CUI',requestedBy:'req@gov.mil',workspace:{checks:{},selects:{clsSel:'CUI'},texts:{i6fsoEmail:'fso@example.mil'}}};
      const contractCuiRecord={id:'live-contract-cui',title:'Live Contract CUI',requestedBy:'req@gov.mil',workspace:{checks:{c10j:true},selects:{},texts:{i6fsoEmail:'fso@example.mil'}}};
      const plainRecord={id:'live-plain',title:'Live Plain',requestedBy:'req@gov.mil',workspace:{checks:{},selects:{},texts:{i6fsoEmail:'fso@example.mil'}}};
      const groups=dashIssueMailGroups([plainRecord,cuiRecord]);
      const contractGroups=dashIssueMailGroups([plainRecord,contractCuiRecord]);
      const issuanceDetail={cls:dashClsOf(cuiRecord),subject:dashIssueMail(cuiRecord).subject,
        groups:groups.length,cuiGroups:groups.filter(g=>g.mail.cui).length,
        contractCls:dashClsOf(contractCuiRecord),contractSubject:dashIssueMail(contractCuiRecord).subject,
        contractGroups:contractGroups.length};
      const issuanceSafetyOk=issuanceDetail.cls==='CUI' && /^\\(CUI\\)\\(CUI\\)\\(CUI\\)/.test(issuanceDetail.subject)
        && groups.length===2 && groups.filter(g=>g.mail.cui).length===1
        && issuanceDetail.contractCls==='UNCLASSIFIED'
        && !/\\(CUI\\)/.test(issuanceDetail.contractSubject)
        && contractGroups.length===1;
      /* Resolved by for=, not closest(): these inputs are SIBLINGS of their
         labels, so closest('label') is null for every one and the check this
         replaced was vacuously true - it passed whether the asterisks existed
         or not. labelsFound stops that being possible again. Items 16/17 carry
         asterisks because the FORM requires them, while REQ does not gate a
         draft on fields the GCA and certifying official complete after handover. */
      const starred=['i16a','i16b','i16c','i17a','i17b','i17c','i17d','i17f'];
      const unstarred=['i16d','i16e','i16f','i17e','i17g'];
      const labFor=id=>document.querySelector('label[for="'+id+'"]');
      const labelsFound=starred.concat(unstarred).every(id=>!!labFor(id));
      const hasStar=id=>{const lab=labFor(id);return !!(lab&&lab.querySelector('.req'));};
      const preparerCueOk=labelsFound && starred.every(hasStar) && unstarred.every(id=>!hasStar(id))
        && starred.every(id=>{const el=document.getElementById(id);return el&&!el.classList.contains('req-missing');});

      for(let i=0;i<100&&!window.TDB_READY;i++) await new Promise(r=>setTimeout(r,20));
      await tplSave(TPL_CSO,[{label:'Browser save baseline'}]);
      await dashTplEdit('cso');
      window.TPL_EDIT[0].label='Browser durable save 195'; dashTplTouch();
      const savePromise=dashTplSaveNow();
      const showedSaving=/Saving/.test(document.getElementById('tplSaveState').textContent);
      const saveOk=await savePromise;
      const durable=(TDB.db&&!TDB.useLS)?(await tdbGet(TPL_CSO)):lsTplRead(TPL_CSO);
      const stored=(durable||[])[0]||{};
      const templateSaveOk=showedSaving && saveOk && /Saved/.test(document.getElementById('tplSaveState').textContent)
        && stored.label==='Browser durable save 195';
      /* A facility names the official who certifies Item 17 for it. Checked in a
         real browser because the dropdown is rendered markup and the fill crosses
         from the template editor to the form. */
      await tplSave(TPL_CERT,[{label:'Live certifier',name:'Doe, John Q',title:'FSO',address:'1 Main St',cage:'1ABC2',phone:'555-0100',email:'jdoe@acme.com'}]);
      await tplSave(TPL_FAC,[{label:'Live plant',text:'Acme, 1 Main St',cage:'1ABC2'}]);
      window.TPL_EDIT=null; window.TPL_EDIT_KIND='';
      await dashTplEdit('fac');
      const certSel=Array.from(document.querySelectorAll('#tplView select'))
        .filter(x=>/dashTplFacCert/.test(x.getAttribute('onchange')||''));
      certSel[0].value='Live certifier';
      certSel[0].dispatchEvent(new Event('change',{bubbles:true}));
      const linked=(tplLoad(TPL_FAC)[0]||{}).certLabel==='Live certifier';
      /* The change event above also started the editor's save timer, and
         showFormView() only swaps the view: it cancels nothing. The timer used
         to stay armed and fire 600ms later into whichever step had been reached.
         On a hosted runner that was the await of the DD-254 Template Language
         seed further down: the previous step's two templates went back over
         the seed, no order 0021 was created, and the run failed there with
         "Cannot read properties of undefined (reading 'ioId')" (release run
         48115093562, first attempt). */
      await editorSettle('the Facility editor was left');
      showFormView(); resetFormFields(); buildTplSelects();
      applyFacTplFromSearch({value:'1ABC2'});
      const fv=id=>(document.getElementById(id)||{}).value;
      const facCertDetail={sels:certSel.length,linked:linked,i6b:fv('i6b'),i17a:fv('i17a'),i17f:fv('i17f'),i17g:fv('i17g')};
      const facCertLinkOk=certSel.length===1 && linked && fv('i6b')==='1ABC2'
        && fv('i17a')==='Doe, John Q' && fv('i17f')==='555-0100' && fv('i17g')==='jdoe@acme.com';
      await tplSave(TPL_CERT,[]); await tplSave(TPL_FAC,[]);
      /* Back to the form view the later checkbox and export checks run in. */
      showFormView(); resetFormFields();
      await draftPut({id:'live-note-a',title:'A',workspace:{},notes:'old A'});
      await draftPut({id:'live-note-b',title:'B',workspace:{},notes:'old B'});
      dashNotesInput('live-note-a','First quick note');dashNotesInput('live-note-b','Second quick note');
      await dashNotesFlush();
      const notesOk=(await draftGet('live-note-a')).notes==='First quick note'
        && (await draftGet('live-note-b')).notes==='Second quick note';
      await tplSave(TPL_SM,[{name:'Live program manager',email:'manager@example.test',program:'EXAMPLE'}]);
      showFormView();resetFormFields();window.CURRENT_REQUESTOR_EMAIL='req@example.test';
      distSmRender();const smPick=document.getElementById('distSmPick');smPick.selectedIndex=1;
      byText(document.getElementById('step7'),/^Add to CC$/).click();
      document.getElementById('i6fsoEmail').value='facility@example.test';addPerf();
      const pf=perfFields(document.querySelector('#perfBlocks > div[id^="perf-"]'));pf.email.value='location@example.test';run();
      /* v2.11.0: the Item 6 facility FSO is derived by the tool, so copying it
         is a setting and it starts off - on neither line until the office asks
         for it, on CC once it does. The Item 18 manager is not a setting at
         all: "Add to CC" is this operator's decision about this DD-254, and a
         global preference that could discard it would make the button they
         just clicked do nothing. */
      const mail=emailDistSets();
      distRolesSet(['fsoPrime']); const mailOn=emailDistSets(); distRolesSet([]);
      const managerDropdownOk=mail.to.includes('location@example.test')&&mail.to.includes('req@example.test')
        &&!mail.to.includes('facility@example.test')&&!mail.cc.includes('facility@example.test')
        &&mailOn.cc.includes('facility@example.test')&&!mailOn.to.includes('facility@example.test')
        &&mail.cc.includes('manager@example.test')&&mailOn.cc.includes('manager@example.test')
        &&document.getElementById('distSmList').textContent.includes('Live program manager');
      document.getElementById('dist18f').checked=true;document.getElementById('dist18fOther').value='stale@example.test';
      document.getElementById('i14yes').checked=true;document.getElementById('i16a').value='STALE';
      ctApplyWsToForm(ctApplyDataToWorkspace(ctBlankData(),null,{label:'Blank template'}));run();
      /* v2.15.0: Item 18f is deliberately exempt from whole-template
         replacement - it is an instruction to send somebody a copy, not a
         property of the work, so a template that does not tick it has no
         opinion rather than a negative one. Everything else here still
         replaces, blanks included, which is what this assertion is for. */
      const templateReplaceOk=document.getElementById('dist18f').checked&&fv('dist18fOther')==='stale@example.test'
        &&!document.getElementById('i14yes').checked&&fv('i16a')==='';
      /* v2.15.1/v2.16.0: an Item 10/11 box governs its own template
         wording, and a clause marked "applies when its box is ticked" is one
         the template does not answer for - it neither ticks that box nor
         writes the wording until the preparer ticks it in the workflow. 11d
         here is marked always applies and is asserted; 11e waits. The picker
         above Item 13 is deliberately left empty, which is the state every
         dashboard apply path leaves it in. */
      showFormView();resetFormFields();
      const gateD=ctBlankData();
      gateD.c11={'11d':true,'11e':true};
      gateD.l11={'11d':'BROWSER ASSERTED CLAUSE 11D.','11e':'BROWSER WAITING CLAUSE 11E.'};
      gateD.always={'11d':true};
      gateD.attText=['Browser SCG.','Browser annex.'].join(String.fromCharCode(10));
      ctApplyWsToForm(ctApplyDataToWorkspace(gateD,null,{label:'Box gate'}));run();
      const b13Now=()=>String(ctGv('item13')||'');
      const gateAsserted=b13Now().includes('BROWSER ASSERTED CLAUSE 11D.')
        &&document.getElementById('c11d').checked;
      const gateWaiting=!b13Now().includes('BROWSER WAITING CLAUSE 11E.')
        &&!document.getElementById('c11e').checked;
      document.getElementById('cb11e').click();
      const gateCameOnTick=b13Now().includes('BROWSER WAITING CLAUSE 11E.');
      document.getElementById('cb11e').click();
      const gateWentOnUntick=!b13Now().includes('BROWSER WAITING CLAUSE 11E.');
      document.getElementById('cb11d').click();
      const gateAssertedStays=b13Now().includes('BROWSER ASSERTED CLAUSE 11D.');
      /* and what the same template requires attached reaches the form's own
         list even though the picker was never pointed at it */
      const attFromApplied=ctTplAttachments().att;
      const boxGateOk=gateAsserted&&gateWaiting&&gateCameOnTick&&gateWentOnUntick&&gateAssertedStays
        &&attFromApplied.length===2&&attFromApplied[0]==='Browser SCG.';
      showFormView();resetFormFields();
      /* v2.15.2: a task order running under its prime's DD-254 is named in
         Item 13, because the form has no field for the order; one with a
         DD-254 of its own is named in Item 2a instead, and Item 13 does not
         repeat it. Driven through the box's own handler, which is what a
         preparer clicks. */
      document.getElementById('i2a').value='SMOKE-PRIME';
      document.getElementById('iEffort').value='0042';supSync();
      const supUnder=String(ctGv('item13')||'').indexOf('This is in support of effort 0042.')===0;
      document.getElementById('iStandalone').click();
      const supOwn=!/This is in support of effort/.test(String(ctGv('item13')||''))
        && collect254Data(false).v.i2a==='SMOKE-PRIME | Task Order 0042';
      document.getElementById('iStandalone').click();
      const supBack=String(ctGv('item13')||'').indexOf('This is in support of effort 0042.')===0;
      const supLineOk=supUnder&&supOwn&&supBack;
      showFormView();resetFormFields();
      /* v2.18.0: a manager who runs several programmes is offered once per
         programme, and naming a programme narrows the list to the managers
         assigned to it. Driven in the browser because the create dialog's
         option text is what the owner reported. */
      await tplSave(TPL_SM,[{ioId:'p1',name:'Pairs, Pat',email:'p.p@example.test',program:'ALPHA',programs:['ALPHA','BETA']},
                            {ioId:'p2',name:'Solo, Sam',email:'s.s@example.test',programs:['BETA']}]);
      const pairAll=smPairsFor('').map(function(x){ return smPairLabel(x.manager.name,x.program); });
      const pairBeta=smPairsFor('BETA').map(function(x){ return smPairLabel(x.manager.name,x.program); });
      const dlgP=dashPartyPrompt({heading:'smoke',stage:'orig'});
      let smOptText=[];
      for(let i=0;i<100&&!document.getElementById('np_sm');i++) await new Promise(function(r){setTimeout(r,20);});
      const smSelEl=document.getElementById('np_sm');
      if(smSelEl) smOptText=Array.from(smSelEl.options).map(function(o){ return o.textContent; });
      const cancelEl=document.getElementById('np_cancel'); if(cancelEl) cancelEl.click();
      await dlgP;
      await tplSave(TPL_SM,[]);
      const smPairsOk=pairAll.length===3&&pairAll[0]==='Pairs, Pat \u00b7 ALPHA'&&pairAll[1]==='Pairs, Pat \u00b7 BETA'
        &&pairBeta.length===2&&pairBeta[0]==='Pairs, Pat \u00b7 BETA'
        &&smOptText[1]==='Pairs, Pat \u00b7 ALPHA \u00b7 BETA';
      /* v2.21.0: the create dialog asks which template the DD-254 is built
         from - a DD-254 template or a Contract Type - and lists what is saved
         under each. Driven in the browser because it is a control the owner
         presses. The libraries are put back as they were found. */
      /* RESTATED v2.26.0: this drove a plain select (selectedIndex, .options,
         value by position). The control is the grouped listbox now, so it is
         driven as one, in a real browser, where focus and layout are real:
         the superseded Original is not listed, a typed order that follows its
         prime lands on its own line, the arrow keys and Enter work the list
         without submitting or closing the dialog, and Contract Type still
         lists what is saved. */
      const tkCtWas=tplLoad(TPL_CT), tkB13Was=tplLoad(TPL_B13), tkOrdWas=tplLoad(TPL_ORDERS);
      await tplSave(TPL_CT,[{ioId:'smk-o',label:'Smoke Alpha original',srcType:'orig',srcDate:'2025-01-01',data:Object.assign(ctBlankData(),{primeContract:'SMK-ALPHA',i13:'SMOKE OLD.'})},
        {ioId:'smk-a',label:'Smoke Alpha',srcType:'rev',srcRev:'1',srcDate:'2026-01-01',data:Object.assign(ctBlankData(),{primeContract:'SMK-ALPHA',i13:'SMOKE ALPHA.'})}]);
      await tplSave(TPL_ORDERS,[{recordType:'order',ioId:'smk-ord',label:'SMK-ALPHA 0005',primeContract:'SMK-ALPHA',number:'0005',orderType:'Task Order',coverageMode:'prime',sourceMode:'review'}]);
      await tplSave(TPL_B13,[{label:'Smoke Type',data:Object.assign(ctBlankData(),{i13:'SMOKE TYPE.'})}]);
      const dlgT=dashPartyPrompt({heading:'smoke',stage:'orig'});
      for(let i=0;i<100&&!document.getElementById('np_tplbtn');i++) await new Promise(function(r){setTimeout(r,20);});
      let tkAuto='',tkFollow='',tkNames=[],tkTypes=[],tkNote=''; const tkKeys={};
      const tkPrime=document.getElementById('np_prime'), tkOrder=document.getElementById('np_order'), tkBtn=document.getElementById('np_tplbtn');
      if(tkPrime&&tkOrder&&tkBtn){
        const tkQ=document.getElementById('np_tplq'), tkList=document.getElementById('np_tpllist');
        const tkLabels=function(){ return Array.from(tkList.querySelectorAll('[role=option]')).map(function(o){ return o.getAttribute('aria-label'); }); };
        const tkKey=function(k){ tkQ.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true})); };
        tkPrime.value='SMK-ALPHA'; tkPrime.oninput();
        tkAuto=tkBtn.getAttribute('aria-label')||'';
        tkOrder.value='0005'; tkOrder.oninput();
        tkFollow=tkBtn.getAttribute('aria-label')||'';
        tkBtn.click();
        tkNames=tkLabels();
        tkKeys.focus=(document.activeElement===tkQ);
        tkKeys.visible=tkList.getBoundingClientRect().height>0;
        tkKey('ArrowUp');
        const tkActId=tkQ.getAttribute('aria-activedescendant');
        tkKeys.act=tkActId?(document.getElementById(tkActId).getAttribute('aria-label')||''):'';
        tkKey('Enter');
        tkKeys.after=tkBtn.getAttribute('aria-label')||'';
        tkKeys.dialog=!!document.getElementById('dashPartyDlg');
        tkKeys.closed=(tkBtn.getAttribute('aria-expanded')==='false');
        tkKeys.back=(document.activeElement===tkBtn);
        document.getElementById('np_tk_b13').click();
        tkBtn.click();
        tkTypes=tkLabels();
        const tkType=Array.from(tkList.querySelectorAll('[role=option]')).filter(function(o){ return o.getAttribute('aria-label')==='Smoke Type'; })[0];
        if(tkType) tkType.click();
        tkNote=document.getElementById('np_match').textContent;
      }
      const tkCancel=document.getElementById('np_cancel'); if(tkCancel) tkCancel.click();
      await dlgT;
      await tplSave(TPL_CT,tkCtWas); await tplSave(TPL_B13,tkB13Was); await tplSave(TPL_ORDERS,tkOrdWas);
      const tplChooserOk=/^Template: SMK-ALPHA, prime contract DD-254, Smoke Alpha, version 2, Government Revision 1/.test(tkAuto)
        &&/^Template: SMK-ALPHA, Task Order 0005, follows prime contract, uses Smoke Alpha/.test(tkFollow)
        &&tkNames.length===3&&!tkNames.some(function(n){ return /Smoke Alpha original/.test(n); })
        &&tkKeys.focus&&tkKeys.visible&&/prime contract DD-254, Smoke Alpha/.test(tkKeys.act)&&/prime contract DD-254, Smoke Alpha/.test(tkKeys.after)
        &&tkKeys.dialog&&tkKeys.closed&&tkKeys.back
        &&tkTypes.length===2&&tkTypes[1]==='Smoke Type'
        &&/Smoke Type/.test(tkNote)&&/will be applied/.test(tkNote);
      /* v2.17.0: the two policies an organisation can require, and the Done
         button that now says what is outstanding instead of pointing at a
         panel on the other side of the screen. */
      showFormView();resetFormFields();window.DD254_CT_APPLIED='';
      const ctReqWas=ctRequiredModeGet();
      ctRequiredModeSet('on');
      const reqRaised=/contract template is mandatory/.test(ctRequiredError());
      run();
      const reqInErrors=(window.DD254_ERRORS||[]).some(function(e){ return /contract template is mandatory/.test(e); });
      let doneSaid='';
      const realAlert=window.uiAlert;
      window.uiAlert=async function(m){ doneSaid=String(m); };
      showStep(WIZ_TOTAL-1); nextStep();
      await new Promise(function(r){ setTimeout(r,60); });
      window.uiAlert=realAlert;
      ctRequiredModeSet(ctReqWas);
      const reqSettingsOk=reqRaised&&reqInErrors&&/not finished/.test(doneSaid)
        &&/contract template is mandatory/.test(doneSaid);
      showFormView();resetFormFields();
      await tplSave(TPL_CT,[]);window.TPL_EDIT_KIND='';window.TPL_EDIT=null;
      document.getElementById('i2a').value='EXAMPLE-PRIME';document.getElementById('item13').value='EXAMPLE reusable language';
      document.getElementById('i3a_date').value='20261001';document.querySelector('input[name="spec"][value="3a"]').checked=true;
      const oldPrompt=uiPrompt;uiPrompt=async()=> 'Browser saved language';
      document.getElementById('ctSaveFormBtn').click();
      for(let i=0;i<100&&!tplLoad(TPL_CT).length;i++)await new Promise(r=>setTimeout(r,20));
      await TPL_WRITE;uiPrompt=oldPrompt;
      const saved=tplLoad(TPL_CT)[0];
      const workflowSaveOk=!!saved&&saved.label==='Browser saved language'&&saved.data.primeContract==='EXAMPLE-PRIME'
        &&saved.data.i13==='EXAMPLE reusable language'&&saved.srcType==='orig'&&saved.srcDate==='2026-10-01'&&/Saved/.test(document.getElementById('ctSaveFormState').textContent);
      const copy=JSON.parse(JSON.stringify(saved));copy.label='Different duplicate name';copy.ioId=ioNewId();
      await tplSave(TPL_CT,[saved,copy]);await dashTplEdit('ct');
      const sort=document.getElementById('ctRepoSort');sort.value='newest';sort.dispatchEvent(new Event('change',{bubbles:true}));
      const filter=document.getElementById('ctRepoPrime');filter.value='EXAMPLE-PRIME';filter.dispatchEvent(new Event('change',{bubbles:true}));
      const warning=document.querySelector('.ct-dup-warning');byText(warning,/Compare/).click();
      const repoOrganizationOk=TPL_DIRTY===false&&tplLoad(TPL_CT)[0].ioId===saved.ioId
        &&document.querySelectorAll('#tplRows .tpl-row').length===2
        &&document.querySelectorAll('.ct-group-heading').length===1
        &&/Duplicate prime contract.*order number/.test(warning.textContent)&&!!document.querySelector('.ct-dup-compare');
      /* The DD-254 Template Language editor is open here and still holds the
         two templates of the step above. Nothing may be waiting to save them
         while the library is replaced behind it. */
      await editorSettle('the order templates were seeded');
      await tplSave(TPL_ORDERS,[]);
      await tplSave(TPL_CT,[{ioId:'native-prime',label:'Native prime source',srcType:'rev',srcRev:'2',srcDate:'2026-09-15',data:Object.assign(ctBlankData(),{primeContract:'NATIVE-PRIME',i13:'Native prime language'})},{ioId:'native-own',label:'Native own source',srcType:'orig',srcDate:'2026-09-20',data:Object.assign(ctBlankData(),{primeContract:'NATIVE-PRIME',taskOrder:'0021',i13:'Native own language'})}]);
      await dashTplEdit('ct');
      byText(document.querySelector('#tplRows'),/Add task order/).click();
      const creationCoverageOk=document.getElementById('ctNewOrderMode').options.length===2;
      document.getElementById('ctNewOrderMode').value='prime';document.getElementById('ctNewOrderNumber').value='0001';document.getElementById('ctNewOrderType').value='BPA';
      await ctOrderAddSubmit(document.querySelector('#ctOrderPanel button'));
      const nativeOrder=ctOrderRows().find(o=>o.number==='0001');
      const orderCreateOk=!!nativeOrder&&nativeOrder.sourceMode==='prime'&&document.querySelectorAll('.ct-order-row').length===2;
      const savedCoverageOk=creationCoverageOk&&nativeOrder.coverageMode==='prime'&&!document.getElementById('ctNewOrderMode')&&!Array.from(document.querySelectorAll('.ct-order-row button')).some(b=>/^Use (prime|task-order-specific) DD254$/.test(b.textContent));
      const coverageGuardOk=(await ctOrderBind(nativeOrder.ioId,'order','native-own'))===false;
      ctOrderSourcePanel(nativeOrder.ioId,'order');
      const reviewCoverageOk=/Select prime DD254/.test(document.getElementById('ctOrderPanel').textContent)&&!Array.from(document.getElementById('ctOrderSourceChoice').options).some(o=>o.value==='native-own');
      ctOrderPanelClose();
      await ctOrderStart(nativeOrder.ioId);
      const orderStartOk=document.getElementById('i2a').value==='NATIVE-PRIME'&&document.getElementById('iEffort').value==='0001'&&document.getElementById('iOrderType').value==='BPA'&&!document.getElementById('iStandalone').checked&&document.getElementById('item13').value.includes('Native prime language')&&document.getElementById('ctSourceBanner').textContent.includes('Revision 2');
      await dashTplEdit('ct');const nativeOwn=ctOrderRows().find(o=>o.number==='0021');
      await ctOrderStart(nativeOwn.ioId);
      const orderOwnOk=document.getElementById('item13').value.includes('Native own language')&&collectWorkspace().ctSource.sourceMode==='order';
      const orderRecordCopy=JSON.parse(JSON.stringify(nativeOrder));orderRecordCopy.ioId='independent-copy';
      const orderDuplicateOk=tplPackPlan('orders',[orderRecordCopy],'','').add.length===0;
      await tplSave(TPL_ORDERS,[]);DASH.current=null;

      await tplSave(TPL_CT,[]);await tplSave(TPL_SM,[]);window.TPL_EDIT=null;window.TPL_EDIT_KIND='';
      showFormView();resetFormFields();window.CURRENT_REQUESTOR_EMAIL='';
      return {version:document.getElementById('toolVer').textContent,release:(document.getElementById('releaseVer')||{}).textContent||'',settingsOk,exportUiOk,signingUiOk,signingExportOk,validationSafe,
        advisoryUiOk,inserted,removed,undoOffered,restored,block18fOk,issuanceSafetyOk,issuanceDetail,preparerCueOk,templateSaveOk,facCertLinkOk,facCertDetail,notesOk,managerDropdownOk,templateReplaceOk,boxGateOk,supLineOk,reqSettingsOk,smPairsOk,tplChooserOk,workflowSaveOk,repoOrganizationOk,orderCreateOk,savedCoverageOk,coverageGuardOk,reviewCoverageOk,orderStartOk,orderOwnOk,orderDuplicateOk};
    })()`;
    const result = await cdp.send('Runtime.evaluate', {
      expression, awaitPromise: true, returnByValue: true
    });
    if (result.exceptionDetails) throw new Error(
      (result.exceptionDetails.exception && result.exceptionDetails.exception.description)
      || result.exceptionDetails.text || 'browser evaluation failed');
    const value = result.result.value;

    /* Every other check above drives a tile with element.click() — a script
       call, not a real click, so it never touches a checkbox's own native
       default action. That default action is exactly what broke: a real
       mouse press landing on the small checkbox glyph inside a tile toggled
       it via the browser default AND via the tile's onclick handler reading
       .checked and flipping it, netting zero change with no feedback. This
       needs a genuinely trusted click, which only Input.dispatchMouseEvent
       (not .click() or dispatchEvent) produces, aimed at the checkbox's own
       screen coordinates. */
    await cdp.send('Runtime.evaluate', {
      expression: `(function(){
        wizSetView('scroll'); run();
        const cb=document.getElementById('c11h');
        cb.checked=false; document.getElementById('cb11h').classList.remove('on'); S.c['11h']=false;
        cb.scrollIntoView({block:'center'});
      })()`
    });
    const rectResult = await cdp.send('Runtime.evaluate', {
      expression: `(function(){ const r=document.getElementById('c11h').getBoundingClientRect();
        return {x:r.left+r.width/2, y:r.top+r.height/2, w:r.width, h:r.height}; })()`,
      returnByValue: true
    });
    const rect = rectResult.result.value;
    if (!rect || !(rect.w > 0 && rect.h > 0)) throw new Error('c11h checkbox has no visible box to click: ' + JSON.stringify(rect));
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    const afterClick = await cdp.send('Runtime.evaluate', {
      expression: `document.getElementById('c11h').checked`, returnByValue: true
    });
    value.checkboxGlyphClickWorks = afterClick.result.value === true;

    /* Exercise a real download, including notes entered immediately beforehand.
       Reading the file on disk catches blocked/empty downloads that Blob mocks miss. */
    const downloadDir = path.join(profile, 'downloads');
    fs.mkdirSync(downloadDir);
    await cdp.send('Browser.setDownloadBehavior', {behavior:'allow',downloadPath:downloadDir});
    const startBackup = await cdp.send('Runtime.evaluate', {
      expression: `(async function(){
        DASH.current=null; document.body.classList.add('dash-mode'); await dashRenderCards('live-note-a');
        const note=document.getElementById('notesIn_live-note-a');
        if(!note) throw new Error('Dashboard note input missing');
        note.value='REAL DOWNLOAD latest note'; note.dispatchEvent(new Event('input',{bubbles:true}));
        const button=Array.from(document.querySelectorAll('button')).find(b=>/Full Backup \\(\\.json\\)/.test(b.textContent));
        if(!button) throw new Error('Full Backup button missing');
        button.click(); return true;
      })()`,awaitPromise:true,returnByValue:true
    });
    if(startBackup.exceptionDetails) throw new Error('Backup UI failed: '+JSON.stringify(startBackup.exceptionDetails));
    const downloaded = await waitFor(() => fs.readdirSync(downloadDir).find(n=>/^DD254_Full_Backup_.*\.json$/.test(n)), 15000, 'full backup download');
    const payload = JSON.parse(fs.readFileSync(path.join(downloadDir,downloaded),'utf8'));
    value.backupDownloadOk = payload.tool==='DD254 Full Backup'
      && payload.drafts.some(r=>r.id==='live-note-a'&&r.notes==='REAL DOWNLOAD latest note')
      && payload.drafts.some(r=>r.id==='live-note-b'&&r.notes==='Second quick note');
    await waitFor(async()=>{
      const r=await cdp.send('Runtime.evaluate',{expression:`(function(){
        const msg=Array.from(document.querySelectorAll('.ui-modal-msg')).find(e=>/Did the Full Backup file finish/.test(e.textContent));
        if(!msg) return false;
        Array.from(msg.parentElement.querySelectorAll('button')).find(b=>b.textContent==='OK').click();return true;
      })()`,returnByValue:true});return r.result.value;
    },5000,'backup save confirmation');




    async function completionEval(expression){const r=await cdp.send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
    await completionEval(`(()=>{resetFormFields();showFormView();showStep(1);const vals={i6a:'EXAMPLE contractor\\n10 Example Road',i6b:'1ABC5',i6c:'EXAMPLE security office',i6fsoEmail:'fso@example.test'};Object.entries(vals).forEach(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));});run();document.getElementById('completionReuse6').click();})()`);
    value.completionReuseOk=await completionEval(`(()=>{const p=collectWorkspace().perf;return p.length===1&&p[0].cage==='1ABC5'&&p[0].cso==='EXAMPLE security office'&&p[0].email==='fso@example.test';})()`);
    async function completionShot(name,selector){if(!process.env.DD254_CAPTURE_DIR)return;const rect=await completionEval(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:Math.max(0,r.left+scrollX),y:Math.max(0,r.top+scrollY),width:r.width,height:r.height,scale:1};})()`);const shot=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:rect});fs.writeFileSync(path.join(process.env.DD254_CAPTURE_DIR,name),Buffer.from(shot.data,'base64'));}
    await completionShot('completion-reuse.png','#perfBlocks');
    await completionEval(`(()=>{document.getElementById('cb10a').click();document.getElementById('cb11b').click();TPL_EDITS['10a']='Reference 10a:\\nEXAMPLE saved contract language A';TPL_EDITS['11b']='Reference 11b:\\nEXAMPLE saved contract language B';document.getElementById('item13').value='Existing preparer text. [INSERT APPLICABLE AUTHORITY]';run();showStep(5);document.getElementById('completionPrompt').click();})()`);
    value.completionPromptOk=await completionEval(`window.getSelection().toString()==='[INSERT APPLICABLE AUTHORITY]'`);
    await completionShot('completion-item13.png','#step5');
    await completionEval(`document.getElementById('completionInsert').click()`);
    await waitFor(()=>completionEval(`!!document.querySelector('.ui-modal-ov .pbtn-primary')`),5000,'combined template preview');
    await completionShot('completion-preview.png','.ui-modal-msg');
    await completionEval(`document.querySelector('.ui-modal-ov .pbtn-primary').click()`);
    value.completionInsertOk=await waitFor(()=>completionEval(`b13Text().includes('Existing preparer text.')&&b13SectionGet('10a').includes('EXAMPLE saved contract language A')&&b13SectionGet('11b').includes('EXAMPLE saved contract language B')&&completionTemplates().length===0`),5000,'two preserved template insertions');
    await completionEval(`document.querySelector('#errorsPanel .completion-jump').click()`);
    value.completionJumpOk=await completionEval(`document.activeElement.id==='fcl1a'&&WIZ_STEP===0`);
    await completionShot('completion-inline.png','#step0');

    const exceptions = cdp.events.filter(x => x.method === 'Runtime.exceptionThrown');
    /* The rendered header, not the source, must name the release in the filename:
       v1.14.0 shipped a header announcing v1.12.0. */
    const fileRelease = (path.basename(build).match(/_v(\d+(?:\.\d+)+)(?:_DEMO)?\.HTM$/i) || [])[1];
    value.releaseOk = !!fileRelease && value.release === 'DD254 Interactive v' + fileRelease;
    const ok = value && /^Tool v\d+\.\d+$/.test(value.version || '') && value.releaseOk && value.settingsOk && value.exportUiOk
      && value.signingUiOk && value.signingExportOk && value.validationSafe && value.advisoryUiOk && value.inserted && value.removed && value.undoOffered
      && value.restored && value.block18fOk && value.issuanceSafetyOk && value.preparerCueOk && value.templateSaveOk && value.facCertLinkOk
      && value.completionReuseOk && value.completionPromptOk && value.completionInsertOk && value.completionJumpOk
      && value.notesOk && value.checkboxGlyphClickWorks && value.backupDownloadOk && exceptions.length === 0;
    if(!(value.managerDropdownOk&&value.templateReplaceOk&&value.boxGateOk&&value.supLineOk&&value.reqSettingsOk&&value.smPairsOk&&value.tplChooserOk&&value.workflowSaveOk&&value.repoOrganizationOk&&value.orderCreateOk&&value.savedCoverageOk&&value.coverageGuardOk&&value.reviewCoverageOk&&value.orderStartOk&&value.orderOwnOk&&value.orderDuplicateOk))throw new Error('recipient/template browser assertions failed: '+JSON.stringify(value));
    if (!ok) throw new Error('live assertions failed: ' + JSON.stringify({ value, exceptions: exceptions.map(e=>e.params.exceptionDetails) }));
    console.log('LIVE BROWSER: PASS ' + JSON.stringify(value));
  } finally {
    if (cdp) cdp.close();
    child.kill();
    await pause(250);
    /* This is the exact mkdtemp result above, never a caller-provided path. */
    if (path.dirname(profile) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('dd254-browser-')) {
      try{fs.rmSync(profile, { recursive: true, force: true, maxRetries:10, retryDelay:200 });}
      catch(err){console.warn('Temporary browser profile is still locked: '+profile);}
    }
  }
})().catch(err => { console.error('LIVE BROWSER: FAIL ' + err.stack); process.exit(1); });
