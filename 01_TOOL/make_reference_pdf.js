/* Builds 02_DOCS/DD254_Reference_Guide.pdf - a reference guide, NOT the form.

   Run from 01_TOOL:   node make_reference_pdf.js          build
                       node make_reference_pdf.js --check  build, then verify

   Everything in it is derived, so it cannot drift from the tool:
     - the Block 10/11 guidance comes from the rule catalog's own extractor
       (02_DOCS/make_rule_catalog.py), which reads it out of the tool;
     - the advisory questionnaire is the tool's cavEvaluate, run here for every
       combination of answers and embedded as a lookup table, so the PDF's
       script is a table lookup rather than a second copy of the logic;
     - the authority section is 02_DOCS/reference_authority.json, which records
       the library release and locator behind every quotation.

   The interactive parts need Adobe Acrobat or Reader with JavaScript enabled.
   Every word of them is also printed in full on the pages that follow, so the
   guide is complete in a viewer where scripts do not run.

   pdf-lib is the copy embedded in the tool, loaded through jsdom - the same
   one the export uses, and the only one there is. */
const fs=require('fs'), path=require('path'), cp=require('child_process'), vm=require('vm'), zlib=require('zlib');
const {JSDOM,VirtualConsole}=require('jsdom');
const SRC='dd254.htm';
const OUT=path.join('..','02_DOCS','DD254_Reference_Guide.pdf');
const CHECK=process.argv.indexOf('--check')>=0;
const AUTH=JSON.parse(fs.readFileSync(path.join('..','02_DOCS','reference_authority.json'),'utf8'));
const html=fs.readFileSync(SRC,'utf8');

/* ---- content: the catalog's extractor, not a second one ------------------ */
const py=['import importlib.util,json,pathlib,sys',
  "spec=importlib.util.spec_from_file_location('rc',str(pathlib.Path('..')/'02_DOCS'/'make_rule_catalog.py'))",
  'm=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)',
  "src=pathlib.Path('dd254.htm').read_text(encoding='utf-8')",
  "sys.stdout.reconfigure(encoding='utf-8')",
  "print(json.dumps({'boxes':m.boxes(src),'messages':m.messages(src)}))"].join('\n');
const cat=JSON.parse(cp.execFileSync('python',['-c',py],{encoding:'utf8',maxBuffer:1<<26}));
const BOXES=cat.boxes.filter(function(b){ return /^1[01]/.test(b.id); });
const literals=function(bucket){
  const out=[], re=new RegExp(bucket+"\\.push\\(\\s*'((?:[^'\\\\]|\\\\.)*)'\\s*\\)",'g'); let m;
  while((m=re.exec(html))!==null){
    out.push(m[1].replace(/\\'/g,"'").replace(/\\n/g,' ')
      .replace(/\\u([0-9a-fA-F]{4})/g,function(_,h){ return String.fromCharCode(parseInt(h,16)); }));
  }
  return out;
};
const BLOCKING=literals('errors').concat(cat.messages.must||[]);
const ADVISORIES=cat.messages.warns||[];

/* Standard PDF fonts speak Windows-1252 and nothing else. */
const CP1252='€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
function ansi(s){
  return String(s==null?'':s).replace(/→/g,'->').replace(/≥/g,'>=').replace(/≤/g,'<=')
    .replace(/[✓✔]/g,'*').replace(/ /g,' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA1-\xFF]/g,function(c){ return CP1252.indexOf(c)>=0?c:'?'; });
}
/* One key per set of answers. Used here to build the table and embedded
   verbatim in the PDF to read it, so the two cannot disagree. */
const KEYFN="function ddKey(a){return [a.archetype||'',a.purpose||'',a.site||'',a.hwClassified?1:0,a.testClassified?1:0,a.comsec?1:0,a.comsecCustody?1:0,a.opsec?1:0].join('|');}";
const ddKey=vm.runInNewContext(KEYFN+';ddKey');
function compose(out){
  const set=Object.keys(out.checks||{}).filter(function(k){ return out.checks[k]; })
    .map(function(k){ return k.replace(/^c/,''); });
  let s='Would tick: '+(set.length?set.join(', '):'nothing yet');
  if((out.notes||[]).length) s+='\r\rWhy:\r- '+out.notes.join('\r- ');
  if((out.text||[]).length) s+='\r\rWording the tool would write into Item 13:\r'+out.text.join('\r\r');
  s=ansi(s);
  return s.length>3000?(s.slice(0,2940)+'\r... continued in Part 4.'):s;
}

const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'http://localhost/',
  virtualConsole:new VirtualConsole(),
  beforeParse(win){
    try{ Object.defineProperty(win,'crypto',{value:require('crypto').webcrypto,configurable:true}); }catch(e){}
    win.TextEncoder=TextEncoder; win.TextDecoder=TextDecoder;
  }});
const w=dom.window;

setTimeout(function(){ build().then(function(){ dom.window.close(); },
  function(e){ console.error('FAILED: '+(e&&e.stack||e)); dom.window.close(); process.exitCode=1; }); },1500);

async function build(){
  const L=w.PDFLib, PDFName=L.PDFName, PDFString=L.PDFString, PDFHexString=L.PDFHexString, rgb=L.rgb;
  const release=w.eval('RELEASE_VERSION'), tool=w.eval('TOOL_VERSION');
  const ARCH=w.eval('CAV_ARCHETYPES'), PURP=w.eval('CAV_PURPOSES');
  const sha=require('crypto').createHash('sha256').update(fs.readFileSync(SRC)).digest('hex');

  /* ---- the questionnaire, for every combination of answers -------------- */
  const K={}, R=[], seen={}, notes=[], wording=[];
  const bools=[0,1];
  ARCH.forEach(function(ar){ [''].concat(PURP.map(function(p){ return p[0]; })).forEach(function(pu){
    ['government','contractor'].forEach(function(si){
      bools.forEach(function(h){ bools.forEach(function(t){ bools.forEach(function(c){ bools.forEach(function(cu){ bools.forEach(function(o){
        const a={archetype:ar[0],purpose:pu,site:si,hwClassified:!!h,testClassified:!!t,comsec:!!c,comsecCustody:!!cu,opsec:!!o};
        const out=w.cavEvaluate(a), s=compose(out);
        if(!(s in seen)){ seen[s]=R.length; R.push(s); }
        K[ddKey(a)]=seen[s];
        (out.notes||[]).forEach(function(n){ if(notes.indexOf(n)<0) notes.push(n); });
        (out.text||[]).forEach(function(n){ if(wording.indexOf(n)<0) wording.push(n); });
      }); }); }); }); });
    }); }); });

  const doc=await L.PDFDocument.create();
  doc.setTitle('DD Form 254 Reference Guide'); doc.setSubject('Guidance for Blocks 10 to 15 of the DD Form 254. Not the form.');
  doc.setProducer('DD254 Interactive '+release); doc.setCreator('make_reference_pdf.js');
  const F={r:await doc.embedFont(L.StandardFonts.Helvetica), b:await doc.embedFont(L.StandardFonts.HelveticaBold),
           i:await doc.embedFont(L.StandardFonts.HelveticaOblique)};
  const INK=rgb(.13,.16,.2), MUTE=rgb(.35,.41,.5), NAVY=rgb(.09,.26,.49), RULE=rgb(.78,.82,.86);
  const LEFT=54, WIDTH=504;
  let page=null, y=0;
  /* pdf-lib checks its arguments against the PAGE's Array, so arrays handed to
     it are made in the page's realm rather than this one's. */
  const newPage=function(){ page=doc.addPage(w.Array.of(612,792)); y=738; return page; };
  const wrap=function(text,font,size,width){
    const lines=[];
    ansi(text).split(/\r?\n/).forEach(function(par){
      let line='';
      par.split(/\s+/).filter(Boolean).forEach(function(word){
        const next=line?line+' '+word:word;
        if(font.widthOfTextAtSize(next,size)<=width||!line) line=next; else { lines.push(line); line=word; }
      });
      lines.push(line);
    });
    return lines;
  };
  const para=function(text,o){
    o=o||{}; const font=o.font||F.r, size=o.size||9.5, indent=o.indent||0;
    wrap(text,font,size,WIDTH-indent).forEach(function(line){
      if(y<70) newPage();
      if(line) page.drawText(line,{x:LEFT+indent,y:y,size:size,font:font,color:o.color||INK});
      y-=size*1.36;
    });
    y-=(o.gap==null?4:o.gap);
  };
  const bullet=function(lead,text){
    if(y<70) newPage();
    page.drawText('-',{x:LEFT+6,y:y,size:9.5,font:F.r,color:MUTE});
    if(lead){ page.drawText(lead,{x:LEFT+16,y:y,size:8,font:F.b,color:NAVY}); }
    const off=lead?(F.b.widthOfTextAtSize(lead,8)+5):0;
    const first=wrap(text,F.r,9.5,WIDTH-16-off);
    /* the first line sits beside its label; the rest take the full width */
    page.drawText(first[0]||'',{x:LEFT+16+off,y:y,size:9.5,font:F.r,color:INK}); y-=9.5*1.36;
    if(first.length>1) para(first.slice(1).join(' '),{indent:16,gap:1}); else y-=1;
  };
  const head=function(text,size,need){
    if(y<(need||110)) newPage();
    y-=6; para(text,{font:F.b,size:size||13,color:NAVY,gap:3});
  };
  /* a hairline rectangle rather than drawLine, whose start and end points are
     checked against the page realm's Object */
  const rule=function(){ page.drawRectangle({x:LEFT,y:y+4,width:WIDTH,height:.6,color:RULE}); y-=8; };

  /* three pages held back for the cover and the two interactive pages, which
     need to know where everything else landed */
  const pCover=newPage(), pFinder=newPage(), pAdvisory=newPage();

  /* ---- Part 1 ----------------------------------------------------------- */
  newPage(); const partPage={1:doc.getPageCount()};
  head('Part 1 - Blocks 10 and 11, box by box',16);
  para('What each box means, what ticking it obliges elsewhere on the form, and what it does not mean. Taken from DD254 Interactive, which states these beside each box.',{color:MUTE});
  rule();
  const boxPage={};
  BOXES.forEach(function(b){
    head(b.label,11.5,96); boxPage[b.id]=doc.getPageCount();
    if(b.desc) para(b.desc,{font:F.i,color:MUTE,gap:3});
    b.claims.forEach(function(c){ bullet(c.kind==='REQUIREMENT'?'REQUIRED':'NOTE',c.text); });
    if(!b.claims.length) para('Nothing further is stated for this box.',{color:MUTE});
    y-=4;
  });

  /* ---- Part 2 ----------------------------------------------------------- */
  newPage(); partPage[2]=doc.getPageCount();
  head('Part 2 - What Items 13, 14 and 15 must say',16);
  para('Two kinds of entry. "From a box" is wording a ticked Block 10 or 11 box calls for. "The tool will not issue without" is a finding DD254 Interactive raises and holds the DD-254 at Draft for.',{color:MUTE});
  ['13','14','15'].forEach(function(n){
    const re=new RegExp('Item '+n+'\\b');
    head('Item '+n,12.5,100); rule();
    const from=[];
    BOXES.forEach(function(b){ b.claims.forEach(function(c){ if(re.test(c.text)) from.push([b.id,c.text]); }); });
    para('From a box',{font:F.b,size:9.5,gap:2});
    if(from.length) from.forEach(function(f){ bullet(f[0],f[1]); }); else para('No box calls for wording in this item.',{color:MUTE});
    const block=BLOCKING.filter(function(m){ return re.test(m); });
    y-=3; para('The tool will not issue without',{font:F.b,size:9.5,gap:2});
    if(block.length) block.forEach(function(m){ bullet('',m); }); else para('No blocking finding names this item.',{color:MUTE});
  });

  /* ---- Part 3 ----------------------------------------------------------- */
  newPage(); partPage[3]=doc.getPageCount();
  head('Part 3 - DCSA\'s authority to inspect and enforce',16);
  para(AUTH.notice,{font:F.i,size:8.5,color:rgb(.48,.29,0)});
  para(AUTH.framing,{color:MUTE});
  rule();
  AUTH.points.forEach(function(p){
    head(p.heading,11,120);
    para(p.text,{gap:3});
    para('“'+p.quote+'”',{font:F.i,indent:14,color:MUTE,gap:3});
    para(p.cite+'  (page '+p.page+' of the library copy)',{font:F.b,size:8.5,color:NAVY,gap:7});
  });
  para('Source: '+AUTH.document+'. Library release '+AUTH.release_id+', retrieved '+AUTH.retrieved+'.',{size:8.5,color:MUTE});

  /* ---- Part 4 ----------------------------------------------------------- */
  newPage(); partPage[4]=doc.getPageCount();
  head('Part 4 - The advisory piece',16);
  para('The questionnaire on page 3 asks what is being bought and works out which Block 10 and 11 boxes that implies. It advises; it does not decide. These are the reasons it can give and the wording it can propose.',{color:MUTE});
  head('Reasons the questionnaire gives',12,100); rule();
  notes.forEach(function(n){ bullet('',n); });
  head('Wording it can propose for Item 13',12,100); rule();
  wording.forEach(function(n){ para(n,{gap:6}); });
  head('Advisories the tool raises while a DD-254 is being prepared',12,100); rule();
  para('Reported, never blocking.',{color:MUTE});
  ADVISORIES.forEach(function(n){ bullet('',n); });

  /* ---- provenance ------------------------------------------------------- */
  head('Where this guide comes from',12,150); rule();
  para('Generated from DD254 Interactive v'+release+' (Tool '+tool+'), build SHA-256 '+sha+'. Parts 1, 2 and 4 are read out of that build and say what it says. Part 3 is assembled from library release '+AUTH.release_id+'. This guide is not the DD Form 254, holds no data, and is not a substitute for the regulation, the form\'s instructions or your GCA.',{size:8.5,color:MUTE});

  /* ---- the interactive pages ------------------------------------------- */
  const form=doc.getForm();
  const act=function(js){ return doc.context.obj({Type:'Action',S:'JavaScript',JS:PDFHexString.fromText(js)}); };
  const button=function(name,label,pg,x,yy,wd,ht,js,tip){
    const b=form.createButton(name);
    b.addToPage(label,pg,{x:x,y:yy,width:wd,height:ht,font:F.b,textColor:NAVY,backgroundColor:rgb(.93,.95,.98),borderColor:rgb(.6,.66,.72),borderWidth:1});
    if(typeof b.setFontSize==='function') b.setFontSize(8.5);
    b.acroField.getWidgets()[0].dict.set(PDFName.of('A'),act(js));
    if(tip) b.acroField.dict.set(PDFName.of('TU'),PDFHexString.fromText(ansi(tip)));
  };
  const panel=function(name,pg,x,yy,wd,ht,text){
    const t=form.createTextField(name);
    t.enableMultiline(); t.enableReadOnly(); t.setText(ansi(text));
    t.addToPage(pg,{x:x,y:yy,width:wd,height:ht,font:F.r,borderColor:rgb(.6,.66,.72),borderWidth:1,backgroundColor:rgb(1,1,1),textColor:INK});
    t.setFontSize(8.5);
  };
  const tick=function(name,pg,x,yy,label){
    const c=form.createCheckBox(name);
    c.addToPage(pg,{x:x,y:yy,width:11,height:11,borderWidth:1,borderColor:rgb(.4,.46,.54)});
    c.acroField.getWidgets()[0].dict.set(PDFName.of('A'),act('ddCalc(this);'));
    pg.drawText(ansi(label),{x:x+17,y:yy+2,size:9.5,font:F.r,color:INK});
  };
  const title=function(pg,t,sub){
    pg.drawText(t,{x:LEFT,y:724,size:16,font:F.b,color:NAVY});
    wrap(sub,F.r,9.5,WIDTH).forEach(function(line,i){ pg.drawText(line,{x:LEFT,y:704-i*13,size:9.5,font:F.r,color:MUTE}); });
  };

  /* block finder */
  title(pFinder,'Block finder','Press a box to read what it means. Rest the pointer on one for a one-line reminder. Needs Adobe Acrobat or Reader; if nothing happens, every entry is printed in full from page '+partPage[1]+'.');
  const B={};
  BOXES.forEach(function(b,i){
    const col=i%7, row=Math.floor(i/7);
    let body=ansi(b.label)+(b.desc?'\r'+ansi(b.desc):'')+'\r';
    b.claims.forEach(function(c){ body+='\r'+(c.kind==='REQUIREMENT'?'REQUIRED: ':'NOTE: ')+ansi(c.text); });
    if(body.length>2300) body=body.slice(0,2260)+'\r...';
    B[b.id]=body+'\r\rFull entry: page '+boxPage[b.id]+'.';
    button('box_'+b.id,b.id.replace(/^(\d+)e([12])$/,'$1e($2)'),pFinder,LEFT+col*72.6,650-row*28,68,22,"ddShow(this,'"+b.id+"');",b.label+(b.desc?' - '+b.desc:''));
  });
  pFinder.drawText('Guidance',{x:LEFT,y:530,size:10.5,font:F.b,color:INK});
  panel('ref_panel',pFinder,LEFT,80,WIDTH,442,'Press a box above.');

  /* advisory questionnaire */
  title(pAdvisory,'Advisory questionnaire','Say what is being bought and this works out which boxes that implies, and why. It advises; nothing here fills in a form. Needs Adobe Acrobat or Reader; the reasons and wording are printed in full from page '+partPage[4]+'.');
  const lbl=function(t,yy){ pAdvisory.drawText(t,{x:LEFT,y:yy,size:9.5,font:F.b,color:INK}); };
  lbl('What is being bought?',668);
  ARCH.forEach(function(a,i){ button('arch_'+a[0],a[1],pAdvisory,LEFT+i*172,640,164,22,"ddSet(this,'archetype','"+a[0]+"');",''); });
  lbl('This effort is (components only)',620);
  [['','Not said']].concat(PURP).forEach(function(p,i){ button('purp_'+(p[0]||'none'),p[1],pAdvisory,LEFT+i*128,592,120,22,"ddSet(this,'purpose','"+p[0]+"');",''); });
  lbl('Where the work is performed (services only)',572);
  button('site_government','At Government or customer sites',pAdvisory,LEFT,544,248,22,"ddSet(this,'site','government');",'');
  button('site_contractor','At the contractor facility',pAdvisory,LEFT+256,544,248,22,"ddSet(this,'site','contractor');",'');
  tick('q_hw',pAdvisory,LEFT,520,'The hardware itself is classified');
  tick('q_test',pAdvisory,LEFT+256,520,'The testing or the data it produces is classified');
  tick('q_comsec',pAdvisory,LEFT,502,'COMSEC access is required');
  tick('q_custody',pAdvisory,LEFT+256,502,'Keying material or CCI is held at the contractor facility');
  tick('q_opsec',pAdvisory,LEFT,484,'A programme OPSEC plan or CIL applies');
  button('adv_reset','Start again',pAdvisory,LEFT+408,478,96,18,'ddReset(this);','');
  panel('adv_state',pAdvisory,LEFT,446,WIDTH,26,'');
  panel('adv_panel',pAdvisory,LEFT,80,WIDTH,358,'Choose what is being bought to begin.');

  /* cover */
  let cy=690;
  const cv=function(t,o){ o=o||{}; wrap(t,o.font||F.r,o.size||10.5,WIDTH).forEach(function(line){ pCover.drawText(line,{x:LEFT,y:cy,size:o.size||10.5,font:o.font||F.r,color:o.color||INK}); cy-=(o.size||10.5)*1.42; }); cy-=(o.gap==null?8:o.gap); };
  cv('DD Form 254 Reference Guide',{font:F.b,size:24,color:NAVY,gap:2});
  cv('Blocks 10 to 15: what the boxes mean, what the form must say, and who may check.',{size:12,color:MUTE,gap:18});
  cv('This is a guide. It is not the DD Form 254, it is not a substitute for it, and nothing typed or pressed in it is stored or sent anywhere.',{font:F.b});
  cv('Interactive pages',{font:F.b,size:12,color:NAVY,gap:3});
  cv('Page 2 - Block finder. Press any Block 10 or 11 box to read its guidance.',{gap:2});
  cv('Page 3 - Advisory questionnaire. Say what is being bought; see which boxes that implies and why.',{gap:10});
  cv('These two pages need Adobe Acrobat or Adobe Reader on a computer, with JavaScript allowed. In a web browser, on a phone or in another PDF viewer the buttons do nothing - which is why everything they show is also printed in full below.',{size:9.5,color:MUTE});
  cv('Printed in full',{font:F.b,size:12,color:NAVY,gap:3});
  cv('Part 1 - Blocks 10 and 11, box by box ............ page '+partPage[1],{gap:2});
  cv('Part 2 - What Items 13, 14 and 15 must say ........ page '+partPage[2],{gap:2});
  cv('Part 3 - DCSA\'s authority to inspect and enforce . page '+partPage[3],{gap:2});
  cv('Part 4 - The advisory piece ....................... page '+partPage[4],{gap:14});
  cv('Part 3 is AI-generated: it was assembled by an AI assistant from an approved DCSA Library release, not by a security professional, and may be wrong, incomplete or out of date. Verify every point against the source it cites and consult your FSO, ISR, GCA or counsel before acting.',{font:F.i,size:8.5,color:rgb(.48,.29,0)});
  cv('Generated from DD254 Interactive v'+release+' (Tool '+tool+'). Part 3 from library release '+AUTH.release_id+'.',{size:8.5,color:MUTE});

  /* footers */
  const total=doc.getPageCount();
  doc.getPages().forEach(function(pg,i){
    pg.drawText('DD Form 254 Reference Guide - not the form - generated from DD254 Interactive v'+release,{x:LEFT,y:40,size:7.5,font:F.r,color:MUTE});
    const n='page '+(i+1)+' of '+total;
    pg.drawText(n,{x:LEFT+WIDTH-F.r.widthOfTextAtSize(n,7.5),y:40,size:7.5,font:F.r,color:MUTE});
  });

  /* ---- the script: a table lookup, ES3 so any Acrobat runs it ----------- */
  const AL={}, PL={'':'not said'};
  ARCH.forEach(function(a){ AL[a[0]]=a[1]; }); PURP.forEach(function(p){ PL[p[0]]=p[1]; });
  const data=JSON.stringify({B:B,K:K,R:R,AL:AL,PL:PL})
    .replace(/[\u0080-￿]/g,function(c){ return '\\u'+('0000'+c.charCodeAt(0).toString(16)).slice(-4); });
  const script='var DD='+data+';DD.S={archetype:"",purpose:"",site:"government"};\n'+KEYFN+'\n'
   +'function ddShow(doc,k){try{var f=doc.getField("ref_panel");if(f&&DD.B[k]){f.value=DD.B[k];}}catch(e){}}\n'
   +'function ddOn(doc,n){try{var f=doc.getField(n);return !!f&&String(f.value)!="Off";}catch(e){return false;}}\n'
   +'function ddCalc(doc){try{var S=DD.S,st=doc.getField("adv_state"),out=doc.getField("adv_panel");\n'
   +' if(st){st.value="Buying: "+(DD.AL[S.archetype]||"not chosen")+"   |   Effort: "+(DD.PL[S.purpose]||"not said")+"   |   Performed: "+(S.site=="contractor"?"at the contractor facility":"at Government or customer sites");}\n'
   +' if(!out){return;} if(!S.archetype){out.value="Choose what is being bought to begin.";return;}\n'
   +' var a={archetype:S.archetype,purpose:S.purpose,site:S.site,hwClassified:ddOn(doc,"q_hw"),testClassified:ddOn(doc,"q_test"),comsec:ddOn(doc,"q_comsec"),comsecCustody:ddOn(doc,"q_custody"),opsec:ddOn(doc,"q_opsec")};\n'
   +' var i=DD.K[ddKey(a)];out.value=(i==null)?"No result for these answers.":DD.R[i];}catch(e){}}\n'
   +'function ddSet(doc,k,v){DD.S[k]=v;ddCalc(doc);}\n'
   +'function ddReset(doc){try{DD.S={archetype:"",purpose:"",site:"government"};var n=["q_hw","q_test","q_comsec","q_custody","q_opsec"];for(var i=0;i<n.length;i++){var f=doc.getField(n[i]);if(f){f.value="Off";}}ddCalc(doc);}catch(e){}}\n'
   +'try{ddCalc(this);}catch(e){}\n';
  const jsRef=doc.context.register(doc.context.flateStream(script,{}));
  const names=doc.context.obj({Names:w.Array.of(PDFString.of('ddref'),doc.context.obj({Type:'Action',S:'JavaScript',JS:jsRef}))});
  doc.catalog.set(PDFName.of('Names'),doc.context.obj({JavaScript:names}));
  form.acroForm.dict.set(PDFName.of('NeedAppearances'),L.PDFBool.True);

  const bytes=await doc.save();
  fs.writeFileSync(OUT,Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength));
  console.log('wrote '+OUT+'  '+bytes.byteLength+' bytes, '+total+' pages');
  console.log('boxes '+BOXES.length+', answer sets '+Object.keys(K).length+' -> '+R.length+' distinct results, authority points '+AUTH.points.length);
  if(CHECK) await check(L,bytes,B,ARCH,PURP);
}

/* Reads the script back OUT OF THE SAVED FILE and drives it the way Acrobat
   would, against the tool's own answer for every combination. Adobe cannot be
   run here; this is the part of its behaviour that can be proved without it. */
async function check(L,bytes,B,ARCH,PURP){
  const d=await L.PDFDocument.load(bytes), N=L.PDFName;
  const arr=d.catalog.lookup(N.of('Names'),L.PDFDict).lookup(N.of('JavaScript'),L.PDFDict).lookup(N.of('Names'),L.PDFArray);
  const st=arr.lookup(1,L.PDFDict).lookup(N.of('JS'));
  const raw=st.contents||st.getContents();
  const script=zlib.inflateSync(Buffer.from(raw.buffer,raw.byteOffset,raw.byteLength)).toString('latin1');
  const fields={};
  const sandbox={getField:function(n){ return fields[n]||(fields[n]={value:'Off'}); }};
  vm.createContext(sandbox); vm.runInContext(script,sandbox);
  let bad=0, n=0;
  Object.keys(B).forEach(function(k){
    sandbox.ddShow(sandbox,k); n++;
    if(fields.ref_panel.value!==B[k]||fields.ref_panel.value.indexOf('Full entry: page')<0){ bad++; console.log('  box '+k+' did not show its entry'); }
  });
  const names=d.getForm().getFields().map(function(f){ return f.getName(); });
  Object.keys(B).forEach(function(k){ if(names.indexOf('box_'+k)<0){ bad++; console.log('  no button for '+k); } });
  ['ref_panel','adv_panel','adv_state','q_hw','q_test','q_comsec','q_custody','q_opsec','adv_reset'].forEach(function(f){
    if(names.indexOf(f)<0){ bad++; console.log('  missing field '+f); } });
  let combos=0;
  ARCH.forEach(function(ar){ [''].concat(PURP.map(function(p){ return p[0]; })).forEach(function(pu){ ['government','contractor'].forEach(function(si){
    for(let m=0;m<32;m++){
      const a={archetype:ar[0],purpose:pu,site:si,hwClassified:!!(m&1),testClassified:!!(m&2),comsec:!!(m&4),comsecCustody:!!(m&8),opsec:!!(m&16)};
      sandbox.ddReset(sandbox);
      fields.q_hw.value=a.hwClassified?'Yes':'Off'; fields.q_test.value=a.testClassified?'Yes':'Off';
      fields.q_comsec.value=a.comsec?'Yes':'Off'; fields.q_custody.value=a.comsecCustody?'Yes':'Off'; fields.q_opsec.value=a.opsec?'Yes':'Off';
      sandbox.ddSet(sandbox,'purpose',pu); sandbox.ddSet(sandbox,'site',si); sandbox.ddSet(sandbox,'archetype',ar[0]);
      combos++;
      if(fields.adv_panel.value!==compose(w.cavEvaluate(a))){ bad++; if(bad<6) console.log('  answers '+JSON.stringify(a)+' disagree with the tool'); }
    }
  }); }); });
  sandbox.ddReset(sandbox);
  if(fields.adv_panel.value!=='Choose what is being bought to begin.'){ bad++; console.log('  reset did not clear the result'); }
  console.log('CHECK: '+n+' boxes, '+combos+' answer sets, '+names.length+' fields - '+(bad?('FAIL ('+bad+')'):'PASS'));
  if(bad) process.exitCode=1;
}
