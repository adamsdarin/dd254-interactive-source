/* Builds 02_DOCS/DD254_Reference_Guide.pdf - a reference guide, NOT the form.

   Run from 01_TOOL:   node make_reference_pdf.js           build, prove, write
                       node make_reference_pdf.js --quick   fewer random states;
                                                            proves, never writes

   Version 2. What the guide does, and where each part comes from:

     - Block 10 and 11 boxes that can be ticked and that obey the tool's
       cross-check rules. A change that would break a rule is blocked before
       it can be made - the box is read-only, the dropdown does not offer the
       choice - and the guide says why. The rules are ported by hand
       (ddH / ddQ in RUNTIME below) and proved against the tool's buildPanel()
       on every build.
     - The same for what the tool's advisors call a POTENTIAL CONTRADICTION:
       the tool only reports those, the guide blocks them (the owner's
       choice, 2026-11-16). The guide therefore never holds a selection that
       breaks a rule or that an advisor contradicts.
     - The tool's Access Eligibility Advisor and Item 11 Performance Advisor.
       These are NOT rewritten: the bodies of buildAccessAdvisor() and
       buildItem11Advisor() are lifted out of the tool and run inside the PDF
       against a small stand-in for `document`. Their findings are compared
       with the tool's on every build.
     - Per-box guidance through the rule catalog's own extractor
       (02_DOCS/make_rule_catalog.py), and DCSA's authority from
       02_DOCS/reference_authority.json.

   The PDF is written ONLY when every check passes. The checks read the script
   back out of the saved bytes and drive it the way Acrobat would. What they
   cannot prove is behaviour inside Adobe itself - see check().

   To look at a build without Adobe, set DD_REF_PREVIEW to a .pdf path outside
   the repository: the build is copied there, with a second "_in_use" copy
   showing what the pages should hold part-way through a session.

   The interactive pages need Adobe Acrobat or Reader with JavaScript enabled.
   What they say is also printed in full, so the guide is complete in a viewer
   where scripts do not run.

   pdf-lib is the copy embedded in the tool, loaded through jsdom - the same
   one the export uses, and the only one there is. This file only READS the
   tool. */
const fs=require('fs'), path=require('path'), cp=require('child_process'), vm=require('vm'), zlib=require('zlib');
const {JSDOM,VirtualConsole}=require('jsdom');
const SRC='dd254.htm';
const OUT=path.join('..','02_DOCS','DD254_Reference_Guide.pdf');
const QUICK=process.argv.indexOf('--quick')>=0;
const N_STATES=QUICK?400:2500, N_SEQ=QUICK?8:40, N_STEPS=QUICK?60:110;
const AUTH=JSON.parse(fs.readFileSync(path.join('..','02_DOCS','reference_authority.json'),'utf8'));
const html=fs.readFileSync(SRC,'utf8');

/* What the guide puts in place of the form's Item 13, which it does not hold.
   It must not satisfy the advisors' Item 13 tests, so that they state the
   requirement. The check gives the tool the same text. */
const I13_STANDIN='(Item 13 is written on the form, not in this guide.)';

/* What the guide sets when a box is ticked. 10c, 10f, 11i and 11j are what the
   tool itself sets at the moment of ticking; 11h and 10e1 are the guide's own
   extension - the tool reports those two as errors to correct instead. */
const IMPLY={'10c':['c10b'],'11h':['c10a'],'10f':['i14','i15'],'10e1':['i15'],'11i':['i14'],'11j':['i14']};
const IMPLY_EXT={'11h':1,'10e1':1};

/* ---- content: the catalog's extractor, not a second one ------------------ */
const py=['import importlib.util,json,pathlib,sys',
  "spec=importlib.util.spec_from_file_location('rc',str(pathlib.Path('..')/'02_DOCS'/'make_rule_catalog.py'))",
  'm=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)',
  "src=pathlib.Path('dd254.htm').read_text(encoding='utf-8')",
  "sys.stdout.reconfigure(encoding='utf-8')",
  "print(json.dumps({'boxes':m.boxes(src),'messages':m.messages(src)}))"].join('\n');
const cat=JSON.parse(cp.execFileSync('python',['-c',py],{encoding:'utf8',maxBuffer:1<<26}));
const BOXES=cat.boxes.filter(function(b){ return /^1[01]/.test(b.id); });
const KEYS=BOXES.map(function(b){ return b.id; });
const literals=function(bucket){
  const out=[], re=new RegExp(bucket+"\\.push\\(\\s*'((?:[^'\\\\]|\\\\.)*)'\\s*\\)",'g'); let m;
  while((m=re.exec(html))!==null){
    out.push(m[1].replace(/\\'/g,"'").replace(/\\n/g,' ')
      .replace(/\\u([0-9a-fA-F]{4})/g,function(_,h){ return String.fromCharCode(parseInt(h,16)); }));
  }
  return out;
};
const BLOCKING=literals('errors').concat(cat.messages.must||[]);

/* Standard PDF fonts speak Windows-1252 and nothing else. */
const CP1252='€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
function ansi(s){
  return String(s==null?'':s).replace(/→/g,'->').replace(/≥/g,'>=').replace(/≤/g,'<=')
    .replace(/[✓✔]/g,'*').replace(/ /g,' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA1-\xFF]/g,function(c){ return CP1252.indexOf(c)>=0?c:'?'; });
}
/* What a dropdown shows. Plain ASCII, so that the string Acrobat hands back
   is the string in the script's table whatever encoding it travelled in. */
function face(s){
  return ansi(s).replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();
}
const disp=function(k){ return k.replace(/^(\d+)e([12])$/,'$1e($2)'); };
const clone=function(x){ return JSON.parse(JSON.stringify(x)); };
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

/* Splits JavaScript source into code, strings and comments, so that keywords
   can be changed, and syntax screened, in the code alone. It does not know
   regular-expression literals; the sources it is used on have none that
   contain a quote. */
function segments(src){
  const out=[]; let i=0, start=0;
  const push=function(end,kind){ if(end>start) out.push({kind:kind,text:src.slice(start,end)}); start=end; };
  while(i<src.length){
    const c=src[i], n=src[i+1];
    if(c==="'"||c==='"'){
      push(i,'code'); let j=i+1;
      while(j<src.length&&src[j]!==c){ if(src[j]==='\\') j++; j++; }
      i=j+1; push(i,'str');
    } else if(c==='/'&&n==='/'){
      push(i,'code'); let j=src.indexOf('\n',i); if(j<0) j=src.length; i=j; push(i,'com');
    } else if(c==='/'&&n==='*'){
      push(i,'code'); let j=src.indexOf('*/',i+2); j=j<0?src.length:j+2; i=j; push(i,'com');
    } else i++;
  }
  push(src.length,'code');
  return out;
}
/* the code with every string emptied and every comment dropped */
const codeOnly=function(src){ return segments(src).map(function(s){ return s.kind==='code'?s.text:(s.kind==='str'?"''":' '); }).join(''); };
/* Lifts one of the tool's advisor functions: everything up to the line where
   it stores its findings, made to return them instead. */
function lift(fn,marker,name){
  const src=fn.toString(), open=src.indexOf('{'), cut=src.indexOf(marker);
  if(open<0||cut<0) throw new Error(name+': the tool no longer stores its findings at "'+marker+'" - the advisor has changed shape; re-read it before rebuilding the guide');
  const body=src.slice(open+1,cut);
  if(!/\bfindings\s*=\s*\[\]/.test(codeOnly(body))) throw new Error(name+': no "findings" list in the lifted body');
  const out=segments(body).map(function(s){ return s.kind==='code'?s.text.replace(/\b(?:const|let)(\s)/g,'var$1'):s.text; }).join('');
  return 'function '+name+'(document,S){'+out+'\nreturn findings;\n}';
}
/* Acrobat's engine is old. Anything newer than ES5 in the embedded script is
   refused here, because Node would run it without complaint. */
function screen(script){
  const code=codeOnly(script), bad=[];
  [[/=>/,'arrow function'],[/`/,'template literal'],[/\?\./,'optional chaining'],[/\.\.\./,'spread'],
   [/\b(?:const|let|class|async|await|yield|import|export)\b/,'ES6 keyword'],
   [/\.(?:includes|find|findIndex|startsWith|endsWith|padStart|padEnd|repeat|entries|values|fill|flat|flatMap|map|reduce|keys)\s*\(/,'method not polyfilled'],
   [/\bObject\.(?:assign|entries|values)\b/,'ES6 Object method'],
   [/\bfor\s*\([^)]*\bof\b/,'for-of'],[/,\s*[}\]]/,'trailing comma']
  ].forEach(function(t){ const m=t[0].exec(code); if(m) bad.push(t[1]+' near "'+code.slice(Math.max(0,m.index-30),m.index+30).replace(/\s+/g,' ')+'"'); });
  if(/[^\x00-\x7e]/.test(script)) bad.push('non-ASCII character in the script');
  return bad;
}

/* ==========================================================================
   The part of the embedded script that is written here. Kept as a real
   function so that it is checked as code; only its body is embedded. ES5 at
   most, `var` only, ASCII only (\u escapes in strings).
   ========================================================================== */
function RUNTIME(){
if(!Array.prototype.forEach){Array.prototype.forEach=function(f){var i;for(i=0;i<this.length;i++){f(this[i],i,this);}};}
if(!Array.prototype.filter){Array.prototype.filter=function(f){var r=[],i;for(i=0;i<this.length;i++){if(f(this[i],i,this)){r.push(this[i]);}}return r;};}
if(!Array.prototype.some){Array.prototype.some=function(f){var i;for(i=0;i<this.length;i++){if(f(this[i],i,this)){return true;}}return false;};}
if(!Array.prototype.indexOf){Array.prototype.indexOf=function(x){var i;for(i=0;i<this.length;i++){if(this[i]===x){return i;}}return -1;};}
if(!Array.from){Array.from=function(a){var r=[],i;for(i=0;i<a.length;i++){r.push(a[i]);}return r;};}
if(!String.prototype.trim){String.prototype.trim=function(){return this.replace(/^\s+|\s+$/g,'');};}

var ddBusy=false, ddLast=null, ddErrs=0, ddVisNow={}, ddGreyNow={}, ddItemsNow={}, ddSrc={}, ddLines={}, ddPart={}, ddNudge=false;

function ddLvl(x){return x==='C'?1:(x==='S'?2:(x==='TS'?3:0));}
function ddIsLvl(x){return x==='C'||x==='S'||x==='TS';}
function ddSel(list,c){var r=[],i;for(i=0;i<list.length;i++){if(c[list[i]]){r.push(list[i]);}}return r;}
function ddBlank(s){return String(s==null?'':s).replace(/^\s+|\s+$/g,'')==='';}

/* The rules the tool reports as blocking errors between boxes and Items 1a,
   1b, 14 and 15. Each is [test(c,v), message(c)]; the messages are the
   tool's, and the build compares them with the tool's own. */
var ddH=[
 [function(c,v){return ddIsLvl(v.sfg1b)&&ddLvl(v.sfg1b)>ddLvl(v.fcl1a);},function(){return 'Item 1b: Safeguarding exceeds FCL level — prohibited';}],
 [function(c,v){return !!c['11a']&&ddIsLvl(v.sfg1b);},function(){return 'Item 1b: Must be None/N/A when 11a is checked';}],
 [function(c,v){return !!(c['11b']||c['11c']||c['11d'])&&(v.sfg1b==='NONE'||v.sfg1b==='NA');},function(){return 'Item 1b: Must be set to classification level (not None/N/A) when 11b/c/d is checked';}],
 [function(c){return !!c['10c']&&!c['10b'];},function(){return 'Item 10: 10c (CNWDI) requires 10b (Restricted Data)';}],
 [function(c,v){return !!c['10f']&&v.i14==='no';},function(){return 'Item 14: Must be YES because 10f (SAP) is checked';}],
 [function(c,v){return !!c['10f']&&v.i15==='no';},function(){return 'Item 15: Must be completed because 10f (SAP) is checked';}],
 [function(c,v){return !!c['10e1']&&v.i15==='no';},function(){return 'Item 15: Must identify Senior Intelligence Officer because 10e1 (SCI) is checked';}],
 [function(c,v){return !!c['11i']&&v.i14==='no';},function(){return 'Item 14: Must be YES because 11i (TEMPEST) is checked';}],
 [function(c,v){return !!c['11j']&&v.i14==='no';},function(){return 'Item 14: Must be YES because 11j (OPSEC) is checked';}],
 [function(c){return !!c['11h']&&!c['10a'];},function(){return 'Item 10a: Must be checked when 11h (COMSEC Account) is checked';}],
 [function(c){return !!c['11a']&&ddSel(DD.X11a,c).length>0;},function(c){return 'Item 11a: PROHIBITED combination with '+ddSel(DD.X11a,c).join(', ');}],
 [function(c){return !!c['11b']&&ddSel(DD.X11b,c).length>0;},function(c){return 'Item 11b: PROHIBITED combination with '+ddSel(DD.X11b,c).join(', ');}],
 [function(c){return !!c['11c']&&!!(c['11a']||c['11b']);},function(){return 'Item 11c: PROHIBITED combination with 11a/11b';}],
 [function(c){return !!c['11d']&&!!(c['11a']||c['11b']);},function(){return 'Item 11d: PROHIBITED combination with 11a/11b';}]
];
/* What the tool reports as a requirement of the selection without refusing
   it. Each is [kind, test(c,v,st), message]; 'must' is an error in the tool,
   'note' a warning. */
var ddQ=[
 ['must',function(c,v){return !v.fcl1a;},'Item 1a: FCL level is required'],
 ['must',function(c,v){return !v.sfg1b;},'Item 1b: Safeguarding level is required'],
 ['must',function(c,v){return !!c['10k']&&ddBlank(v.i10k);},'Item 10k: "Other" is checked — the specify field must identify the type of information'],
 ['must',function(c,v){return !!c['11m']&&ddBlank(v.i11m);},'Item 11m: "Other" is checked — the specify field must describe the requirement'],
 ['must',function(c,v){return v.i14==='yes';},'Item 14: marked YES — the additional security requirements must be described.'],
 ['must',function(c,v){return v.i15==='yes';},'Item 15: marked YES — the inspection and review responsibility must be described.'],
 ['note',function(c){return !!c['11a'];},'Item 11a: Ensure Item 8a identifies where contractor will access classified info'],
 ['note',function(c){return !!c['11e']&&!!c['11c'];},'11e + 11c: Recommend using 11m instead of 11e; must explain in Item 13 if both kept'],
 ['note',function(c){return !!c['11e']&&!!c['11d'];},'11e + 11d: Recommend using 11m instead of 11e; must explain in Item 13 if both kept'],
 ['note',function(c){return !!c['11e']&&!!c['11b'];},'11e + 11b: Not recommended; must explain in Item 13 if both kept'],
 ['note',function(c){return !!c['11l']&&!c['10j'];},'Item 11l: Should only be checked when Item 10j is also checked'],
 ['note',function(c,v){return !!c['10j']||!!c['11l']||!ddBlank(v.cuiCtrlBy)||!ddBlank(v.cuiCat)||!ddBlank(v.cuiPoc);},'This contract involves CUI (Item 10j/11l, a CUI designation, a distribution statement or an LDC). Item 13 must carry the GCA’s CUI protection guidance. The form marking stays UNCLASSIFIED unless the content of this form is itself CUI — naming CUI categories does not make the form CUI.'],
 ['note',function(c){return !!c['11f'];},'Item 11f: Ensure Item 13 identifies U.S. activity, city, and country of overseas performance'],
 ['note',function(c,v,st){return !!c['11f']&&!st.d18;},'Item 18d: Should be checked for overseas access (11f)'],
 ['note',function(c){return !!c['10g'];},'10g NATO: Item 13 must note NATO access briefing/debriefing is required'],
 ['note',function(c){return !!c['10a']&&!c['11h']&&!c['11a'];},'10a COMSEC: If accountable COMSEC at contractor facility, also check 11h. If ONLY at govt facility, 11h is not needed — confirm which applies.']
];
function ddNarr(k){return 'Item '+k+': '+DD.N[k]+' is checked — Item 13 needs a "Ref. '+k+':" paragraph';}
function ddHard(st){var out=[],i;for(i=0;i<ddH.length;i++){if(ddH[i][0](st.c,st.v)){out.push(ddH[i][1](st.c));}}return out;}
function ddStated(st){
  var out=[],i,k;
  for(i=0;i<ddQ.length;i++){if(ddQ[i][1](st.c,st.v,st)){out.push([ddQ[i][0],ddQ[i][2]]);}}
  for(i=0;i<DD.B.length;i++){k=DD.B[i];if(st.c[k]){out.push(['note',ddNarr(k)]);}}
  return out;
}
function ddCopy(st){
  var r={c:{},v:{},d18:st.d18},k;
  for(k in st.c){if(st.c.hasOwnProperty(k)){r.c[k]=st.c[k];}}
  for(k in st.v){if(st.v.hasOwnProperty(k)){r.v[k]=st.v[k];}}
  return r;
}
/* Applies what ticking k sets. Returns what it changed. */
function ddImply(st,k){
  var imp=DD.I[k],done=[],i,t;
  if(!imp){return done;}
  for(i=0;i<imp.length;i++){
    t=imp[i];
    if(t.charAt(0)==='c'){if(!st.c[t.substring(1)]){st.c[t.substring(1)]=true;done.push(t);}}
    else if(st.v[t]!=='yes'){st.v[t]='yes';done.push(t);}
  }
  return done;
}
function ddTick(st,k){var r=ddCopy(st);r.c[k]=true;ddImply(r,k);return r;}

/* ---- reading the PDF's fields ------------------------------------------- */
function ddCode(id,shown){
  var o=DD.O[id],i,s=String(shown==null?'':shown);
  for(i=0;i<o.length;i++){if(o[i][1]===s){return o[i][0];}}
  for(i=0;i<o.length;i++){if(o[i][1].trim()===s.trim()){return o[i][0];}}
  return o[0][0];
}
function ddFace(id,code){
  var o=DD.O[id],i;
  for(i=0;i<o.length;i++){if(o[i][0]===code){return o[i][1];}}
  return o[0][1];
}
function ddOn(doc,name){
  var f=doc.getField(name);
  if(!f){return false;}
  try{return !!f.isBoxChecked(0);}catch(e){return String(f.value)!=='Off';}
}
function ddSetBox(doc,name,on){
  var f=doc.getField(name);
  if(!f){return;}
  try{f.checkThisBox(0,!!on);}catch(e){f.value=on?'Yes':'Off';}
}
/* The state of the guide. oid/oval stand for a field whose new value has not
   been committed yet (a dropdown or text field inside its own validation). */
function ddRead(doc,oid,oval){
  var st={c:{},v:{},d18:false},i,k,id,f,x;
  for(i=0;i<DD.B.length;i++){k=DD.B[i];st.c[k]=ddOn(doc,'c'+k);}
  st.d18=ddOn(doc,'dist18d');
  for(i=0;i<DD.F.length;i++){
    id=DD.F[i];
    if(id===oid){x=oval;}else{f=doc.getField(id);x=f?f.value:'';}
    st.v[id]=DD.O[id]?ddCode(id,x):String(x==null?'':x);
  }
  return st;
}

/* ---- the stand-in for the tool's document ------------------------------- */
function ddDom(st){
  var els={},ra=[],rb=[],i;
  function row(key){return {style:{display:''},getAttribute:function(){return key;}};}
  for(i=0;i<DD.RA.length;i++){ra.push(row(DD.RA[i]));}
  for(i=0;i<DD.RB.length;i++){rb.push(row(DD.RB[i]));}
  function el(id){
    var e=els[id],k;
    if(!e){
      e={style:{display:''},value:'',checked:false};
      k=id.substring(1);
      if(id.charAt(0)==='c'&&DD.N[k]!==undefined){e.checked=!!st.c[k];}
      else if(id==='dist18d'){e.checked=!!st.d18;}
      else if(id==='item13'){e.value=DD.I13;}
      else if(st.v[id]!==undefined){e.value=st.v[id];}
      els[id]=e;
    }
    return e;
  }
  return {
    getElementById:el,
    querySelectorAll:function(q){
      if(q==='.adv-cat-row[data-adv-for]'){return ra;}
      if(q==='.adv11-q[data-adv11-for]'){return rb;}
      if(q==='#perfBlocks > div[id^="perf-"]'){return [{querySelectorAll:function(){return [{value:'x'}];}}];}
      throw new Error('the advisor asked for "'+q+'", which the guide does not have');
    },
    querySelector:function(q){
      if(q==='input[name="i14"]:checked'){return {value:st.v.i14};}
      throw new Error('the advisor asked for "'+q+'", which the guide does not have');
    },
    shown:function(ctrl){
      var t=ctrl.charAt(0),r;
      if(t==='A'){r=ra[parseInt(ctrl.substring(1),10)];}
      else if(t==='B'){r=rb[parseInt(ctrl.substring(1),10)];}
      else{r=els[ctrl.substring(1)];}
      return !r||r.style.display!=='none';
    }
  };
}
/* Runs the tool's two advisors. show says which questions the tool would be
   showing: the advisors themselves set that, exactly as they do in the tool. */
function ddAdvise(st){
  var dom=ddDom(st),S={i15:st.v.i15},acc=ddAccess(dom,S),i11=ddItem11(dom,S),show={},n,cs,i,ok;
  for(n in DD.V){
    if(DD.V.hasOwnProperty(n)){
      cs=DD.V[n];ok=true;
      for(i=0;i<cs.length;i++){if(!dom.shown(cs[i])){ok=false;}}
      show[n]=ok;
    }
  }
  return {acc:acc,i11:i11,show:show};
}
/* What the advisors call a potential contradiction in a state, each as
   "Advisor - <title>\n<what is required> Authority: <source>". which names
   the one advisor a change can touch ('acc' or 'i11'); without it both run. */
function ddConfl(st,which){
  var dom=ddDom(st),S={i15:st.v.i15},a=[],out=[],seen={},i,m;
  if(which!=='i11'){a=a.concat(ddAccess(dom,S));}
  if(which!=='acc'){a=a.concat(ddItem11(dom,S));}
  for(i=0;i<a.length;i++){
    if(a[i].kind==='conflict'){
      m='Advisor - '+a[i].title+'\n'+a[i].text+' Authority: '+a[i].source;
      if(!seen[m]){seen[m]=1;out.push(m);}
    }
  }
  return out;
}
/* Why a state may not stand: the cross-check rules it breaks or, when it
   breaks none, what the advisors call a potential contradiction in it.
   Empty when it may stand. The guide never holds a state that may not. */
function ddWhy(st,which){var r=ddHard(st);return r.length?r:ddConfl(st,which);}
function ddShort(m){var i=m.indexOf('\n');return i<0?m:m.substring(0,i);}
function ddFull(m){return m.replace('\n',': ');}
function ddLine(m){return (m.indexOf('Advisor - ')===0?'  ':'  Rule: ')+ddFull(m);}
function ddJoin(list){var r=[],i;for(i=0;i<list.length;i++){r.push(ddFull(list[i]));}return r.join(' / ');}
function ddName(id){return DD.L[id]||DD.Q[id]||id;}
function ddFaces(id){var o=DD.O[id],r=[],i;for(i=0;i<o.length;i++){r.push(o[i][1]);}return r;}

/* ---- text ---------------------------------------------------------------- */
function ddCw(ch){var n=ch.charCodeAt(0);if(n>=32&&n<=126){return DD.W.a[n-32];}return DD.W.x[n]||600;}
function ddTw(s){var t=0,i;for(i=0;i<s.length;i++){t+=ddCw(s.charAt(i));}return t;}
/* Wraps to a width in points. A read-only field does not scroll, so the
   script wraps the text itself and pages it. */
function ddWrap(text,width,size){
  var out=[],pars=String(text).split('\n'),i,j,p,lead,pre,cont,words,line,lw,ww,sp=ddCw(' ')*size/1000;
  for(i=0;i<pars.length;i++){
    p=pars[i];lead=0;
    while(lead<p.length&&p.charAt(lead)===' '){lead++;}
    pre=p.substring(0,lead);cont=pre+(lead?'      ':'');
    words=p.substring(lead).split(' ');line='';lw=0;
    for(j=0;j<words.length;j++){
      if(words[j]===''){continue;}
      ww=ddTw(words[j])*size/1000;
      if(line===''){line=pre+words[j];lw=lead*sp+ww;}
      else if(lw+sp+ww<=width){line+=' '+words[j];lw+=sp+ww;}
      else{out.push(line);line=cont+words[j];lw=cont.length*sp+ww;}
    }
    out.push(line);
  }
  return out;
}
/* Splits wrapped text into the parts a panel shows one at a time. Blocks -
   a finding, a section - are separated by a blank line and are kept whole
   unless one is longer than the panel. */
function ddSplit(text,width,size,n){
  var blocks=String(text).split('\n\n'),parts=[],cur=[],i,j,ls;
  for(i=0;i<blocks.length;i++){
    ls=ddWrap(blocks[i],width,size);
    /* a block that fits in a part of its own, but not in what is left of
       this one, starts the next part; a longer one simply carries on */
    if(cur.length&&ls.length<=n&&cur.length+1+ls.length>n){parts.push(cur);cur=[];}
    if(cur.length>=n){parts.push(cur);cur=[];}
    if(cur.length){cur.push('');}
    for(j=0;j<ls.length;j++){
      if(cur.length>=n){parts.push(cur);cur=[];}
      cur.push(ls[j]);
    }
  }
  if(cur.length||!parts.length){parts.push(cur);}
  return parts;
}
function ddDraw(doc,p){
  var parts=ddLines[p]||[[]],at=ddPart[p]||0,f;
  if(at>=parts.length){at=parts.length-1;}
  if(at<0){at=0;}
  ddPart[p]=at;
  f=doc.getField(p);if(f){f.value=parts[at].join('\r');}
  f=doc.getField('pg_'+p);if(f){f.value='part '+(at+1)+' of '+parts.length;}
}
function ddPut(doc,p,text){
  var g=DD.P[p];
  if(ddSrc[p]!==text){ddSrc[p]=text;ddLines[p]=ddSplit(text,g.w,g.s,g.n);ddPart[p]=0;}
  ddDraw(doc,p);
}
function ddPage(doc,p,dir){try{ddPart[p]=(ddPart[p]||0)+dir;ddDraw(doc,p);}catch(e){ddFail(doc,e);}}

var ddKind={conflict:'POTENTIAL CONTRADICTION',hold:'ACCESS / WORK-START HOLD',evidence:'EVIDENCE OR CLARIFICATION',info:'INFORMATION'};
var ddChip=[['conflict','Potential contradiction'],['hold','Access hold'],['evidence','Evidence / clarification'],['info','Information']];
function ddFindText(head,list,full){
  var n={},i,f,t=[],chips=[];
  for(i=0;i<list.length;i++){n[list[i].kind]=(n[list[i].kind]||0)+1;}
  for(i=0;i<ddChip.length;i++){if(n[ddChip[i][0]]){chips.push(ddChip[i][1]+': '+n[ddChip[i][0]]);}}
  t.push(head+' — '+list.length+' finding'+(list.length===1?'':'s')+(chips.length?'   ['+chips.join(' | ')+']':''));
  t.push('Advisory only in the tool, where it never blocks. This guide blocks a potential contradiction before it can be selected.');
  for(i=0;i<list.length;i++){
    f=list[i];
    if(full){t.push('');t.push(ddKind[f.kind]||'ADVISORY');t.push(f.title);t.push(f.text);t.push('Authority: '+f.source);}
    else{t.push((i+1)+'. '+(ddKind[f.kind]||'ADVISORY')+': '+f.title);}
  }
  return t.join('\n');
}
function ddWhat(t){return t.charAt(0)==='c'?(DD.N[t.substring(1)]+' ticked'):(DD.L[t]+' set to Yes');}
/* What cannot be changed now, found by trying each change: unticked boxes
   that cannot be ticked (grey), ticked ones that cannot be unticked (lock),
   and dropdown choices that cannot be made (off). A question the advisor is
   not showing is left alone: nobody can change it. */
function ddScan(st,show){
  var s={grey:{},lock:{},off:{}},i,j,k,r,bad,id,o;
  for(i=0;i<DD.B.length;i++){
    k=DD.B[i];
    if(st.c[k]){r=ddCopy(st);r.c[k]=false;bad=ddWhy(r);if(bad.length){s.lock[k]=bad;}}
    else{bad=ddWhy(ddTick(st,k));if(bad.length){s.grey[k]=bad;}}
  }
  for(i=0;i<DD.F.length;i++){
    id=DD.F[i];o=DD.O[id];
    if(!o||show[id]===false){continue;}
    for(j=0;j<o.length;j++){
      if(o[j][0]!==st.v[id]){
        r=ddCopy(st);r.v[id]=o[j][0];bad=ddWhy(r,DD.A[id]);
        if(bad.length){if(!s.off[id]){s.off[id]={};}s.off[id][o[j][0]]=bad;}
      }
    }
  }
  return s;
}
/* The choices the dropdowns are not offering now, and why. which is 'acc' or
   'i11' for an advisor's questions, '' for Items 1a, 1b, 14 and 15. */
function ddOffText(scan,which,full){
  var t=[],i,j,k,id,o,b,why;
  for(i=0;i<DD.F.length;i++){
    id=DD.F[i];o=DD.O[id];b=scan.off[id];
    if(!o||!b||(DD.A[id]||'')!==which){continue;}
    for(j=0;j<o.length;j++){
      why=b[o[j][0]];
      if(why){for(k=0;k<why.length;k++){t.push('  '+ddName(id)+' "'+o[j][1]+'": '+(full?ddFull(why[k]):ddShort(why[k])));}}
    }
  }
  return t;
}
function ddOffBlock(lines){return lines.length?('\n\nNOT OFFERED NOW (the advisor would call it a potential contradiction)\n'+lines.join('\n')):'';}
function ddCrossText(st,scan){
  var t=[],q=ddStated(st),i,j,k,b,any=false,off=ddOffText(scan,'',false);
  if(ddLast){
    t.push('JUST NOW');t.push(ddLast.what);
    if(ddLast.rules){for(i=0;i<ddLast.rules.length;i++){t.push(ddLine(ddLast.rules[i]));}}
    if(ddLast.more){for(i=0;i<ddLast.more.length;i++){t.push(ddLast.more[i]);}}
  }else{
    t.push('Start with Items 1a and 1b, then tick what the contract requires. A box, or a choice in a dropdown, that would break a cross-check rule or that the advisors would call a potential contradiction is blocked: the box turns grey and cannot be changed, the choice is not offered, and the reason is given here and in the box\'s tool tip. Press ? beside a box to read its guidance and, if it is blocked, why.');
  }
  t.push('');t.push('WHAT THIS SELECTION REQUIRES');
  for(i=0;i<q.length;i++){if(q[i][0]==='must'){t.push('  MUST  '+q[i][1]);any=true;}}
  for(i=0;i<q.length;i++){if(q[i][0]!=='must'){t.push('  NOTE  '+q[i][1]);any=true;}}
  if(!any){t.push('  Nothing.');}
  any=false;
  for(i=0;i<DD.B.length;i++){
    k=DD.B[i];
    if(scan.lock[k]){
      if(!any){t.push('');t.push('LOCKED NOW (ticked, cannot be unticked)');any=true;}
      for(j=0;j<scan.lock[k].length;j++){t.push('  '+DD.D[k]+': '+ddShort(scan.lock[k][j]));}
    }
  }
  any=false;
  for(i=0;i<DD.B.length;i++){
    k=DD.B[i];
    if(scan.grey[k]){
      if(!any){t.push('');t.push('BLOCKED NOW (grey, cannot be ticked)');any=true;}
      for(j=0;j<scan.grey[k].length;j++){t.push('  '+DD.D[k]+': '+ddShort(scan.grey[k][j]));}
    }
  }
  if(off.length){
    t.push('');t.push('NOT OFFERED NOW');
    for(i=0;i<off.length;i++){t.push(off[i]);}
  }
  if(ddLast&&ddLast.box){
    k=ddLast.box;b=scan.grey[k]||scan.lock[k];
    if(b){
      t.push('');t.push('WHY '+DD.D[k]+' IS '+(scan.grey[k]?'BLOCKED':'LOCKED')+' NOW');
      for(j=0;j<b.length;j++){t.push(ddLine(b[j]));}
    }
    t.push('');t.push('ABOUT '+DD.D[k]);t.push(DD.E[k]);
  }
  return t.join('\n');
}
function ddSetVis(doc,n,on){var f=doc.getField(n);if(f){f.display=on?display.visible:display.hidden;}}
function ddShown(id,st){return st.v[id]===''?'not set':ddFace(id,st.v[id]);}
/* What the advisor pages are reading from page 2, said on those pages. An
   advisor compares a level with Item 1a only once Item 1a is set - in the
   tool as here - so a blank Item 1a is said outright rather than left to
   look like agreement. */
function ddCtx(st,which){
  var t,any=false,i;
  if(which==='i11'){return 'Read from page 2 — Item 1b: '+ddShown('sfg1b',st)+' | Item 14: '+ddShown('i14',st)+' | Item 18d: '+(st.d18?'ticked':'not ticked');}
  t='Read from page 2 — Item 1a: '+ddShown('fcl1a',st)+' | Item 1b: '+ddShown('sfg1b',st);
  for(i=0;i<DD.B.length;i++){if(DD.B[i].substring(0,2)==='10'&&st.c[DD.B[i]]){any=true;}}
  if(any&&st.v.fcl1a===''){t+='\nItem 1a is not set, so no level here can be compared with it. Set it on page 2. Item 1a: FCL level is required';}
  return t;
}
function ddSay(m){
  try{
    if(typeof app!=='undefined'&&app&&app.alert){app.alert({cMsg:m,cTitle:'DD Form 254 Reference Guide',nIcon:1,nType:0});}
  }catch(e){}
}
function ddAlert(what,rules){var r=[],i;for(i=0;i<rules.length;i++){r.push(ddFull(rules[i]));}ddSay(what+'\n\n'+r.join('\n\n'));}
/* Brings every page into line with a state. tell is true when a person has
   just changed something. skip names a dropdown that is in the middle of its
   own change: its list is not touched then, and need not be, because what a
   dropdown offers does not depend on its own value. */
function ddRefresh(doc,st,tell,skip){
  var adv=ddAdvise(st),scan=ddScan(st,adv.show),n,i,j,k,g,f,id,o,off,list,key,lvl=false;
  for(n in adv.show){
    if(adv.show.hasOwnProperty(n)&&ddVisNow[n]!==adv.show[n]){
      ddVisNow[n]=adv.show[n];ddSetVis(doc,n,adv.show[n]);ddSetVis(doc,'lbl_'+n,adv.show[n]);
    }
  }
  /* A box that cannot be changed now is blocked: grey, read-only, and its
     tool tip says why. */
  for(i=0;i<DD.B.length;i++){
    k=DD.B[i];
    g=scan.grey[k]?('Blocked. '+ddJoin(scan.grey[k])):(scan.lock[k]?('Locked: it cannot be unticked now. '+ddJoin(scan.lock[k])):'');
    if(ddGreyNow[k]!==g){
      ddGreyNow[k]=g;f=doc.getField('c'+k);
      if(f){
        try{f.fillColor=g?color.ltGray:color.white;}catch(e){}
        try{f.readonly=(g!=='');}catch(e2){}
        try{f.userName=g?g:DD.T[k];}catch(e3){}
      }
    }
  }
  /* A dropdown offers only the choices that may be made now. Setting its
     list can move its selection, so its value is put back. Where a viewer
     will not change a list, the choice is still refused when it is made. */
  for(i=0;i<DD.F.length;i++){
    id=DD.F[i];o=DD.O[id];
    if(!o||adv.show[id]===false||id===skip){continue;}
    off=scan.off[id]||{};list=[];
    for(j=0;j<o.length;j++){if(!off[o[j][0]]){list.push(o[j][1]);}}
    key=list.join('\n');
    if(ddItemsNow[id]!==key){
      f=doc.getField(id);
      if(f){try{f.setItems(list);f.value=ddFace(id,st.v[id]);ddItemsNow[id]=key;}catch(e4){}}
    }
  }
  ddPut(doc,'p_cross',ddCrossText(st,scan));
  ddPut(doc,'p_accsum',ddCtx(st,'acc')+'\n'+ddFindText('Advisory summary',adv.acc,false)+'\nEach finding in full, with its authority: next page.'+ddOffBlock(ddOffText(scan,'acc',false)));
  ddPut(doc,'p_accfull',ddCtx(st,'acc')+'\n\n'+ddFindText('Advisory summary',adv.acc,true)+ddOffBlock(ddOffText(scan,'acc',true)));
  ddPut(doc,'p_i11',ddCtx(st,'i11')+'\n\n'+ddFindText('Item 11 advisory',adv.i11,true)+ddOffBlock(ddOffText(scan,'i11',true)));
  for(i=0;i<DD.LV.length;i++){if(st.v[DD.LV[i]]!==''){lvl=true;}}
  if(st.v.fcl1a!==''){ddNudge=false;}
  if(tell&&lvl&&st.v.fcl1a===''&&!ddNudge){
    ddNudge=true;
    ddSay('Item 1a (page 2) is not set, so the advisor cannot compare a category level with the clearance the contract requires. It will not report a level that is too high until Item 1a is set.\n\nItem 1a: FCL level is required');
  }
}
function ddFail(doc,e){
  ddErrs++;
  try{var f=doc.getField('p_cross');if(f){f.value='The guide stopped on an error and may be out of step. Close and reopen it.\r'+e;}}catch(x){}
}

/* ---- what the fields call --------------------------------------------------
   A checkbox has already changed when its action runs; a refused change is
   put back. A dropdown or text field is still holding its old value while it
   is validated; a refused change is rejected with event.rc. Setting a field
   from here can start that field's own action, so everything is guarded.

   A change that may not be made is blocked before it can be (see ddRefresh:
   the box is read-only, the choice is not in the list), so these handlers
   refuse only as a backstop - for a viewer that lets a blocked box be
   clicked or will not shorten a list - and for text, which cannot be
   blocked ahead of time. */
function ddClick(doc,k){
  var st,on,cand,before,done,bad,more,i,names;
  if(ddBusy){return;}
  ddBusy=true;
  try{
    st=ddRead(doc);on=st.c[k];cand=ddCopy(st);before=[];done=[];
    if(on){before=ddHard(cand);done=ddImply(cand,k);}
    bad=ddWhy(cand);
    if(bad.length){
      ddSetBox(doc,'c'+k,!on);st.c[k]=!on;
      ddLast={box:k,refused:true,what:'REFUSED: '+DD.N[k]+' was not '+(on?'ticked':'unticked')+'. Why:',rules:bad,more:['Change what it names first, then try again.']};
      ddRefresh(doc,st);
      ddAlert(DD.N[k]+' was not '+(on?'ticked':'unticked')+'.',bad);
    }else{
      more=[];
      if(done.length){
        names=[];
        for(i=0;i<done.length;i++){
          names.push(ddWhat(done[i]));
          if(done[i].charAt(0)==='c'){ddSetBox(doc,done[i],true);}else{doc.getField(done[i]).value=ddFace(done[i],'yes');}
        }
        more.push('The guide also set: '+names.join('; ')+'. Why:');
        for(i=0;i<before.length;i++){more.push('  Rule: '+before[i]);}
        if(DD.IX[k]){more.push('In the tool this shows as an error to correct; the guide sets it for you.');}
      }
      ddLast={box:k,refused:false,what:(on?'Ticked ':'Unticked ')+DD.N[k]+'.',more:more};
      ddRefresh(doc,cand,true);
    }
  }catch(e){ddFail(doc,e);}
  ddBusy=false;
}
function ddPick(doc,ev,id){
  var cur,cand,bad;
  if(ddBusy){return;}
  ddBusy=true;
  try{
    cur=ddRead(doc);cand=ddRead(doc,id,ev.value);bad=ddWhy(cand);
    if(bad.length){
      ev.rc=false;
      ddLast={refused:true,what:'REFUSED: '+ddName(id)+' stays "'+ddFace(id,cur.v[id])+'" and was not changed to "'+ddFace(id,cand.v[id])+'". Why:',rules:bad,more:['Change what it names first, then try again.']};
      ddRefresh(doc,cur,false,id);
      ddAlert(ddName(id)+' was not changed to "'+ddFace(id,cand.v[id])+'".',bad);
    }else{
      if(DD.L[id]){ddLast={refused:false,what:DD.L[id]+' set to "'+ddFace(id,cand.v[id])+'".'};}
      ddRefresh(doc,cand,true,id);
    }
  }catch(e){ddFail(doc,e);}
  ddBusy=false;
}
function ddType(doc,ev,id){
  var cand,bad;
  if(ddBusy){return;}
  ddBusy=true;
  try{
    cand=ddRead(doc,id,ev.value);bad=ddWhy(cand);
    if(bad.length){
      ev.rc=false;
      ddLast={refused:true,what:'REFUSED: '+ddName(id)+' was not changed. Why:',rules:bad,more:['Change what it names first, then try again.']};
      ddRefresh(doc,ddRead(doc));
      ddAlert(ddName(id)+' was not changed.',bad);
    }else{
      if(DD.L[id]){ddLast={refused:false,what:DD.L[id]+' changed.'};}
      ddRefresh(doc,cand,true);
    }
  }catch(e){ddFail(doc,e);}
  ddBusy=false;
}
function ddDist(doc){
  var st,bad;
  if(ddBusy){return;}
  ddBusy=true;
  try{
    st=ddRead(doc);bad=ddWhy(st);
    if(bad.length){
      ddSetBox(doc,'dist18d',!st.d18);st.d18=!st.d18;
      ddLast={refused:true,what:'REFUSED: Item 18d was not '+(st.d18?'unticked':'ticked')+'. Why:',rules:bad,more:['Change what it names first, then try again.']};
      ddRefresh(doc,st);
      ddAlert('Item 18d was not '+(st.d18?'unticked':'ticked')+'.',bad);
    }else{
      ddLast={refused:false,what:(st.d18?'Ticked':'Unticked')+' Item 18d.'};
      ddRefresh(doc,st,true);
    }
  }catch(e){ddFail(doc,e);}
  ddBusy=false;
}
function ddAbout(doc,k){
  if(ddBusy){return;}
  ddBusy=true;
  try{ddLast={box:k,refused:false,what:'Showing the guidance for '+DD.N[k]+'. Nothing was changed.'};ddRefresh(doc,ddRead(doc));}catch(e){ddFail(doc,e);}
  ddBusy=false;
}
function ddReset(doc){
  var i,id,f;
  ddBusy=true;
  try{
    for(i=0;i<DD.B.length;i++){ddSetBox(doc,'c'+DD.B[i],false);}
    ddSetBox(doc,'dist18d',false);
    for(i=0;i<DD.F.length;i++){
      id=DD.F[i];f=doc.getField(id);
      if(f){
        if(DD.O[id]){try{f.setItems(ddFaces(id));}catch(e2){}f.value=DD.O[id][0][1];}
        else{f.value='';}
      }
    }
    ddItemsNow={};ddNudge=false;
    ddLast={refused:false,what:'Started again: every box cleared and every answer reset.'};
    ddRefresh(doc,ddRead(doc));
  }catch(e){ddFail(doc,e);}
  ddBusy=false;
}
/* On opening. A copy saved in a viewer that does not run scripts could hold a
   selection that may not stand; that is cleared rather than left to confuse.
   What each dropdown offers is set afresh: a saved copy keeps its lists as
   they were when it was saved. */
function ddInit(doc){
  var st,broken=false;
  ddBusy=true;
  try{
    ddVisNow={};ddGreyNow={};ddItemsNow={};ddSrc={};ddLast=null;ddNudge=false;
    st=ddRead(doc);
    if(ddWhy(st).length){broken=true;}else{ddRefresh(doc,st);}
  }catch(e){ddFail(doc,e);}
  ddBusy=false;
  if(broken){ddReset(doc);}
}
}
/* ========================================================================== */

const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'http://localhost/',
  virtualConsole:new VirtualConsole(),
  beforeParse(win){
    try{ Object.defineProperty(win,'crypto',{value:require('crypto').webcrypto,configurable:true}); }catch(e){}
    win.TextEncoder=TextEncoder; win.TextDecoder=TextDecoder;
  }});
const w=dom.window, d=w.document;

setTimeout(function(){ build().then(function(){ dom.window.close(); },
  function(e){ console.error('FAILED: '+(e&&e.stack||e)); dom.window.close(); process.exitCode=1; }); },1500);

/* ---- the tool, read and driven ------------------------------------------- */
function readTool(){
  const T={};
  const need=function(id){ const e=d.getElementById(id); if(!e) throw new Error('the tool has no #'+id+' any more'); return e; };
  T.S=w.eval('S');
  T.I13=w.eval('I13_ITEMS');
  T.NAME={};
  KEYS.forEach(function(k){
    need('c'+k);
    if(!T.I13[k]) throw new Error('I13_ITEMS has no '+k);
    T.NAME[k]=T.I13[k].name;
    if(/[^\x20-\x7e]/.test(T.NAME[k])) throw new Error('box name is not plain ASCII: '+T.NAME[k]);
  });
  T.X11a=clone(w.eval('excl11a')); T.X11b=clone(w.eval('excl11b'));
  const options=function(id){
    const e=need(id); if(e.tagName!=='SELECT') throw new Error('#'+id+' is not a dropdown in the tool');
    const o=Array.from(e.options).map(function(x){ return [x.value,face(x.textContent)]; });
    o.forEach(function(p,i){ if(/[^\x20-\x7e]/.test(p[1])) throw new Error(id+': option is not plain ASCII');
      if(o.findIndex(function(q){ return q[1]===p[1]; })!==i) throw new Error(id+': two options read the same'); });
    return o;
  };
  T.OPT={fcl1a:options('fcl1a'),sfg1b:options('sfg1b'),i14:[['no','No'],['yes','Yes']],i15:[['no','No'],['yes','Yes']]};
  ['i14yes','i14no','i15yes','i15no','dist18d','item13'].forEach(need);
  T.TEXT=['i10k','i11m','cuiCtrlBy','cuiCat','cuiPoc']; T.TEXT.forEach(need);

  /* the advisors' own questions, read out of the tool's page */
  const boxA=need('accessAdvisorBox'), boxB=need('item11AdvisorBox');
  T.rowsA=Array.from(d.querySelectorAll('.adv-cat-row[data-adv-for]'));
  T.rowsB=Array.from(d.querySelectorAll('.adv11-q[data-adv11-for]'));
  const labelOf=function(id){
    const lab=d.querySelector('label[for="'+id+'"]'); if(!lab) throw new Error('no label for #'+id);
    let t=''; lab.childNodes.forEach(function(n){ if(n.nodeType===3) t+=n.textContent; });
    return t.replace(/\s+/g,' ').trim();
  };
  const ctrl=function(el,box){
    const out=[];
    for(let p=el;p&&p!==box;p=p.parentElement){
      const a=T.rowsA.indexOf(p), b=T.rowsB.indexOf(p);
      if(a>=0) out.push('A'+a); else if(b>=0) out.push('B'+b); else if(p.id&&p!==el) out.push('#'+p.id);
    }
    return out;
  };
  T.ADV=[];
  const addSel=function(box,which){ Array.from(box.querySelectorAll('select')).forEach(function(s){
    if(!s.id) throw new Error('an advisor dropdown has no id');
    T.OPT[s.id]=options(s.id);
    T.ADV.push({name:s.id,el:s,box:box,which:which,select:true,label:labelOf(s.id),ctrl:ctrl(s,box)});
  }); };
  addSel(boxA,'acc');
  T.rowsA.forEach(function(r){ if(!boxA.contains(r)) throw new Error('an advisor row sits outside the Access Eligibility Advisor');
    if(!r.querySelector('select')) T.ADV.push({name:'row_'+r.getAttribute('data-adv-for'),el:r,box:boxA,which:'acc',select:false,label:r.textContent.replace(/\s+/g,' ').trim(),ctrl:ctrl(r,boxA)}); });
  addSel(boxB,'i11');
  T.rowsB.forEach(function(r){ if(!boxB.contains(r)) throw new Error('an advisor row sits outside the Item 11 Performance Advisor'); });
  T.shown=function(a){ for(let p=a.el;p&&p!==a.box;p=p.parentElement){ if(p.style&&p.style.display==='none') return false; } return true; };

  /* every field of the guide that holds a value, in one order */
  T.FIELDS=['fcl1a','sfg1b','i14','i15'].concat(T.TEXT).concat(T.ADV.filter(function(a){ return a.select; }).map(function(a){ return a.name; }));
  T.blank=function(){ const st={c:{},v:{},d18:false}; KEYS.forEach(function(k){ st.c[k]=false; });
    T.FIELDS.forEach(function(id){ st.v[id]=T.OPT[id]?T.OPT[id][0][0]:''; }); return st; };

  /* Item 8 is treated as filled in, so that 11a turns on its question. */
  w.addPerf();
  const blk=d.querySelector('#perfBlocks > div[id^="perf-"]'), loc=blk&&w.perfFields(blk).loc;
  if(!loc) throw new Error('could not add an Item 8 location to the tool');
  loc.value='(location)';

  T.apply=function(st,item13){
    KEYS.forEach(function(k){ d.getElementById('c'+k).checked=!!st.c[k]; T.S.c[k]=!!st.c[k]; });
    T.FIELDS.forEach(function(id){ if(id!=='i14'&&id!=='i15') d.getElementById(id).value=st.v[id]; });
    T.S.fcl=st.v.fcl1a; T.S.sfg=st.v.sfg1b; T.S.i14=st.v.i14; T.S.i15=st.v.i15;
    d.getElementById('i14yes').checked=st.v.i14==='yes'; d.getElementById('i14no').checked=st.v.i14!=='yes';
    d.getElementById('i15yes').checked=st.v.i15==='yes'; d.getElementById('i15no').checked=st.v.i15!=='yes';
    d.getElementById('dist18d').checked=!!st.d18;
    d.getElementById('item13').value=item13;
    if(String(d.getElementById('item13').value)!==item13) throw new Error('Item 13 in the tool did not take the text it was given');
  };
  /* buildPanel(), not run(): run() also writes sections into Item 13. */
  T.panel=function(st){ T.apply(st,''); w.buildPanel(); return {E:clone(w.DD254_ERRORS),W:clone(w.DD254_WARNS)}; };
  T.advise=function(st){
    T.apply(st,I13_STANDIN); w.buildAccessAdvisor(); w.buildItem11Advisor();
    const show={}; T.ADV.forEach(function(a){ show[a.name]=T.shown(a); });
    return {acc:clone(w.DD254_ACCESS_ADVISORIES),i11:clone(w.DD254_ITEM11_ADVISORIES),show:show};
  };

  /* how the advisors' questions fall into groups, found by asking the tool */
  const base=T.advise(T.blank());
  T.BASE=base;
  T.ADV.forEach(function(a){
    a.always=base.show[a.name];
    a.group=a.which==='i11'?'q11':(!a.select?'fixed':(a.always?'snap':(a.ctrl.some(function(c){ return c[0]==='A'; })?'level':'q10')));
    if(a.which==='i11'&&a.always) throw new Error(a.name+' is shown with nothing ticked; the guide expects every Item 11 question to belong to a box');
    if(!a.select&&a.always) throw new Error(a.name+' is shown with nothing ticked; the guide expects it to belong to a box');
  });
  T.one=function(k){ const st=T.blank(); st.c[k]=true; (IMPLY[k]||[]).forEach(function(t){ if(t[0]==='c') st.c[t.slice(1)]=true; else st.v[t]='yes'; }); return st; };
  T.ONE={};
  KEYS.forEach(function(k){
    const st=T.blank(); st.c[k]=true; const r=T.advise(st);
    T.ADV.forEach(function(a){ if(r.show[a.name]&&!a.always&&!a.owner) a.owner=k; });
    T.ONE[k]=T.advise(T.one(k));
  });
  T.ADV.forEach(function(a){ if(!a.always&&!a.owner) throw new Error('no single box makes the tool show '+a.name); });
  T.HIDE=T.ADV.filter(function(a){ return !a.always; });
  T.LV=T.ADV.filter(function(a){ return a.group==='level'; }).map(function(a){ return a.name; });
  if(!T.LV.length) throw new Error('the Access Eligibility Advisor has no per-category level dropdowns any more');
  /* each box's tool tip, which the script puts back when a box is unblocked */
  T.TIP={}; BOXES.forEach(function(b){ T.TIP[b.id]=ansi(b.label+(b.desc?' - '+b.desc:'')); });
  return T;
}

function makeScript(T,extra){
  const DD=Object.assign({B:KEYS,N:T.NAME,D:{},F:T.FIELDS,O:T.OPT,I:IMPLY,IX:IMPLY_EXT,X11a:T.X11a,X11b:T.X11b,I13:I13_STANDIN,
    RA:T.rowsA.map(function(r){ return r.getAttribute('data-adv-for'); }),
    RB:T.rowsB.map(function(r){ return r.getAttribute('data-adv11-for'); }),
    T:T.TIP,LV:T.LV,
    V:{},L:{fcl1a:'Item 1a',sfg1b:'Item 1b',i14:'Item 14',i15:'Item 15',i10k:'The 10k specify field',i11m:'The 11m specify field',
            cuiCtrlBy:'CUI Controlled By',cuiCat:'CUI Category',cuiPoc:'CUI point of contact'},
    A:{},Q:{},E:{},P:{},W:{a:[],x:{}}},extra||{});
  KEYS.forEach(function(k){ DD.D[k]=disp(k); });
  /* each advisor question: which advisor reads it, and what it asks */
  T.ADV.forEach(function(a){ if(a.select){ DD.A[a.name]=a.which; DD.Q[a.name]=a.label; } });
  T.HIDE.forEach(function(a){ DD.V[a.name]=a.ctrl; });
  const body=RUNTIME.toString();
  const script='var DD='+JSON.stringify(DD)+';\n'
    +lift(w.buildAccessAdvisor,'window.DD254_ACCESS_ADVISORIES=','ddAccess')+'\n'
    +lift(w.buildItem11Advisor,'window.DD254_ITEM11_ADVISORIES=','ddItem11')+'\n'
    +body.slice(body.indexOf('{')+1,body.lastIndexOf('}'))+'\n'
    +'try{ddInit(this);}catch(e){}\n';
  return script.replace(/[^\x00-\x7e]/g,function(c){ return '\\u'+('0000'+c.charCodeAt(0).toString(16)).slice(-4); });
}

async function build(){
  const L=w.PDFLib, PDFName=L.PDFName, PDFString=L.PDFString, PDFHexString=L.PDFHexString, rgb=L.rgb;
  const release=w.eval('RELEASE_VERSION'), tool=w.eval('TOOL_VERSION');
  const sha=require('crypto').createHash('sha256').update(fs.readFileSync(SRC)).digest('hex');
  const T=readTool();
  const NAME=T.NAME;

  /* The rules as the script holds them, for the printed part. A first copy of
     the script, without the layout it does not need, is run to read them. */
  const pre={}; vm.createContext(pre); vm.runInContext(makeScript(T).replace(/try\{ddInit\(this\);\}catch\(e\)\{\}\s*$/,''),pre);
  const allOn={}; KEYS.forEach(function(k){ allOn[k]=true; });
  const RULES_HARD=Array.from(pre.ddH).map(function(r){ return r[1](allOn); });
  const RULES_STATED=Array.from(pre.ddQ).map(function(r){ return [r[0],r[2]]; });
  /* What the advisors call a potential contradiction, by title, for the
     printed part. One title is put together from the category's name; if the
     tool words another that way, say so rather than print a short list. */
  const advSrc=w.buildAccessAdvisor.toString()+w.buildItem11Advisor.toString();
  const CONFLICTS=[]; advSrc.replace(/\badd\('conflict','((?:[^'\\]|\\.)*)',/g,function(_,t){ const s=t.replace(/\\'/g,"'"); if(CONFLICTS.indexOf(s)<0) CONFLICTS.push(s); });
  const computed=(advSrc.match(/\badd\('conflict',(?!')/g)||[]).length;
  if(computed!==1||advSrc.indexOf("add('conflict',req.name+' exceeds Item 1a'")<0) throw new Error('the advisors word '+computed+' potential contradiction(s) without a fixed title, where Part 4 expects only "<category> exceeds Item 1a"');
  CONFLICTS.unshift('<category> exceeds Item 1a - a ticked category\'s level, or its fixed minimum, is above Item 1a');
  const RULES_SET=Object.keys(IMPLY).map(function(k){
    const st=T.blank(); st.c[k]=true;
    return {k:k,sets:IMPLY[k].map(function(t){ return t[0]==='c'?('ticks '+NAME[t.slice(1)]):('sets Item '+t.slice(1)+' to Yes'); }),why:clone(pre.ddHard(st)),ext:!!IMPLY_EXT[k]};
  });

  const doc=await L.PDFDocument.create({updateMetadata:false});
  doc.setTitle('DD Form 254 Reference Guide'); doc.setSubject('Guidance for Blocks 10 to 15 of the DD Form 254. Not the form.');
  doc.setProducer('DD254 Interactive '+release); doc.setCreator('make_reference_pdf.js');
  const F={r:await doc.embedFont(L.StandardFonts.Helvetica), b:await doc.embedFont(L.StandardFonts.HelveticaBold),
           i:await doc.embedFont(L.StandardFonts.HelveticaOblique)};
  const INK=rgb(.13,.16,.2), MUTE=rgb(.35,.41,.5), NAVY=rgb(.09,.26,.49), RULE=rgb(.78,.82,.86), EDGE=rgb(.5,.56,.63), AMBER=rgb(.48,.29,0);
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
  const KIND={conflict:'POTENTIAL CONTRADICTION',hold:'ACCESS / WORK-START HOLD',evidence:'EVIDENCE OR CLARIFICATION',info:'INFORMATION'};
  const finding=function(f){
    if(y<100) newPage();
    para(KIND[f.kind]+' - '+f.title,{font:F.b,size:8.5,color:NAVY,indent:10,gap:1});
    para(f.text,{size:9,indent:10,gap:1});
    para('Authority: '+f.source,{size:8,color:MUTE,indent:10,gap:5});
  };

  /* five pages held back for the cover and the interactive pages, which need
     to know where everything else landed */
  const pCover=newPage(), pBlocks=newPage(), pAcc=newPage(), pAccFull=newPage(), pI11=newPage();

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
  para(AUTH.notice,{font:F.i,size:8.5,color:AMBER});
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
  head('Part 4 - The cross-check rules',16);
  para('The rules page 2 enforces, in the words DD254 Interactive uses when it reports them. Each build of this guide compares these, state by state, with what that build of the tool reports.',{color:MUTE});
  head('A change is blocked when it would leave one of these true',12,100); rule();
  RULES_HARD.forEach(function(m){ bullet('',m); });
  para('A box that cannot be changed is blocked: it turns grey and does not respond, and its tool tip says why. That covers a box that cannot be ticked and a ticked box another depends on, which cannot be unticked. The prohibited combinations are blocked in either order: with 11a ticked, 11b is blocked, and with 11b ticked, so is 11a. Items 1a, 1b, 14 and 15 offer only the choices that break no rule; the panel lists the ones not offered and why.',{color:MUTE,gap:6});
  head('A change is also blocked when the advisors would call it a potential contradiction',12,100); rule();
  para('In the tool the two advisors report a potential contradiction and never block. In this guide a box, a dropdown choice or an advisor answer that would bring one is blocked in the same way, and the reason carries the advisor\'s own wording and authority. By title:',{color:MUTE,gap:3});
  CONFLICTS.forEach(function(t){ bullet('',t); });
  para('So some boxes wait for something else: 11b, 11c, 11d and 11h for a safeguarding level in Item 1b, 11l for 10j and one of 11a to 11d, 11m for its specify field. Set what the reason names, and the box is released.',{color:MUTE,gap:6});
  head('Ticking a box also sets',12,100); rule();
  RULES_SET.forEach(function(r){ bullet(disp(r.k),'Ticking '+NAME[r.k]+' '+r.sets.join(' and ')+'. '+r.why.join(' ')+(r.ext?' (The tool reports this as an error to correct; the guide sets it for you.)':'')); });
  head('Stated as a requirement of the selection, not refused',12,100); rule();
  RULES_STATED.forEach(function(r){ bullet(r[0]==='must'?'MUST':'NOTE',r[1]); });
  bullet('NOTE','Every ticked box: Item 13 needs a "Ref." paragraph for it, for example "Ref. 10a:".');
  para('MUST is a finding the tool holds a DD-254 at Draft for. NOTE is one it reports without holding anything.',{color:MUTE,gap:6});
  head('Where this guide differs from the tool',12,110); rule();
  para('The tool lets a prohibited pair be ticked in some orders and then reports the error; this guide blocks the box. The tool reports 11h without 10a, and 10e(1) with Item 15 at No, as errors to correct; this guide ticks 10a and sets Item 15 to Yes. The guide does not hold Item 8 or Item 13, so it treats both as filled in and states what each must carry rather than checking it. The advisors never block in the tool; this guide blocks what they would call a potential contradiction, and leaves their other findings - holds, evidence, information - as advice. It says so when a category level is recorded while Item 1a is still blank, because neither advisor compares a level with a blank Item 1a.');

  /* ---- Part 5 ----------------------------------------------------------- */
  newPage(); partPage[5]=doc.getPageCount();
  head('Part 5 - What the advisors ask for, box by box',16);
  para('What DD254 Interactive\'s Access Eligibility Advisor and Item 11 Performance Advisor report when one box is ticked and none of their questions has been answered. Pages 3 to 5 run the same advisors against what you tick and answer. Their findings are advisory: in the tool they never block. In this guide the ones headed POTENTIAL CONTRADICTION are blocked before they can be selected (Part 4), so they are listed here for the printed record and do not come up on pages 3 to 5.',{color:MUTE});
  const fkey=function(f){ return JSON.stringify(f); };
  const baseAcc=T.BASE.acc.map(fkey), baseI11=T.BASE.i11.map(fkey);
  const k10=KEYS.filter(function(k){ return /^10/.test(k); }), k11=KEYS.filter(function(k){ return /^11/.test(k); });
  const common=T.ONE[k10[0]].acc.filter(function(f){ return k10.every(function(k){ return T.ONE[k].acc.map(fkey).indexOf(fkey(f))>=0; }); });
  const commonKeys=common.map(fkey);
  head('Any Block 10 box',11.5,110); rule();
  para('The Access Eligibility Advisor reports these whichever Block 10 box is ticked, until its verification snapshot is filled in.',{color:MUTE,gap:3});
  common.forEach(finding);
  KEYS.forEach(function(k){
    const one=T.ONE[k];
    const acc=one.acc.filter(function(f){ return baseAcc.indexOf(fkey(f))<0&&(/^11/.test(k)||commonKeys.indexOf(fkey(f))<0); });
    const i11=one.i11.filter(function(f){ return baseI11.indexOf(fkey(f))<0; });
    const asks=T.HIDE.filter(function(a){ return a.owner===k&&a.select; });
    head(NAME[k],11.5,110); rule();
    if(IMPLY[k]) para('Ticking it '+RULES_SET.filter(function(r){ return r.k===k; })[0].sets.join(' and ')+'.',{color:MUTE,gap:3});
    /* a sub-heading is not left alone at the foot of a page */
    const sub=function(t){ if(y<140) newPage(); para(t,{font:F.b,size:9,gap:2}); };
    if(asks.length){ sub('The advisor asks'); asks.forEach(function(a){ bullet('',a.label); }); y-=2; }
    if(acc.length){ sub('Access Eligibility Advisor'); acc.forEach(finding); }
    if(i11.length){ sub('Item 11 Performance Advisor'); i11.forEach(finding); }
    if(!acc.length&&!i11.length) para('Nothing beyond what any Block 10 box brings.',{color:MUTE});
  });

  /* ---- provenance ------------------------------------------------------- */
  head('Where this guide comes from',12,150); rule();
  para('Generated from DD254 Interactive v'+release+' (Tool '+tool+'), build SHA-256 '+sha+'. Parts 1, 2, 4 and 5 and the interactive pages are read out of that build and say what it says; the two advisors are that build\'s own code. Part 3 is assembled from library release '+AUTH.release_id+'. This guide is not the DD Form 254, holds no data, and is not a substitute for the regulation, the form\'s instructions or your GCA.',{size:8.5,color:MUTE});

  /* ---- the interactive pages ------------------------------------------- */
  const form=doc.getForm();
  const act=function(js){ return doc.context.obj({Type:'Action',S:'JavaScript',JS:PDFHexString.fromText(js)}); };
  const tip=function(field,t){ if(t) field.acroField.dict.set(PDFName.of('TU'),PDFHexString.fromText(ansi(t))); };
  const txt=function(pg,s,x,yy,size,font,color,max){
    if(max&&(font||F.r).widthOfTextAtSize(ansi(s),size)>max) throw new Error('does not fit in '+max+' points: '+s);
    pg.drawText(ansi(s),{x:x,y:yy,size:size,font:font||F.r,color:color||INK});
  };
  const button=function(name,label,pg,x,yy,wd,ht,js,t){
    const b=form.createButton(name);
    b.addToPage(label,pg,{x:x,y:yy,width:wd,height:ht,font:F.b,textColor:NAVY,backgroundColor:rgb(.93,.95,.98),borderColor:EDGE,borderWidth:1});
    b.setFontSize(7.5);
    b.acroField.getWidgets()[0].dict.set(PDFName.of('A'),act(js));
    tip(b,t);
  };
  const PANELS={};
  const panel=function(name,pg,x,yy,wd,ht,text){
    const t=form.createTextField(name);
    t.enableMultiline(); t.enableReadOnly(); t.setText(ansi(text));
    t.addToPage(pg,{x:x,y:yy,width:wd,height:ht,font:F.r,borderColor:EDGE,borderWidth:1,backgroundColor:rgb(1,1,1),textColor:INK});
    t.setFontSize(8.5);
    /* conservative: Acrobat's own margins and line height are not ours to know */
    PANELS[name]={w:wd-14,s:8.5,n:Math.floor((ht-8)/(8.5*1.25))};
  };
  const pager=function(name,pg,yy){
    const s=form.createTextField('pg_'+name); s.enableReadOnly(); s.setText('part 1 of 1');
    s.addToPage(pg,{x:LEFT+WIDTH-172,y:yy,width:62,height:12,font:F.r,borderWidth:0,textColor:MUTE}); s.setFontSize(7.5);
    button('prev_'+name,'Previous',pg,LEFT+WIDTH-106,yy,54,12,"ddPage(this,'"+name+"',-1);",'Show the previous part of this panel');
    button('next_'+name,'Next',pg,LEFT+WIDTH-48,yy,48,12,"ddPage(this,'"+name+"',1);",'Show the next part of this panel');
  };
  const tick=function(name,pg,x,yy,js,t){
    const c=form.createCheckBox(name);
    c.addToPage(pg,{x:x,y:yy,width:10,height:10,borderWidth:1,borderColor:EDGE,backgroundColor:rgb(1,1,1)});
    c.acroField.getWidgets()[0].dict.set(PDFName.of('A'),act(js));
    tip(c,t);
  };
  const dropWidth=function(id){ return Math.ceil(Math.max.apply(null,T.OPT[id].map(function(o){ return F.r.widthOfTextAtSize(o[1],8); })))+26; };
  const drop=function(id,pg,x,yy,wd,t){
    const o=T.OPT[id], dd=form.createDropdown(id);
    if(dropWidth(id)>wd+8) throw new Error('dropdown '+id+' is too narrow for its options');
    dd.setOptions(w.Array.from(o.map(function(p){ return p[1]; }))); dd.select(o[0][1]);
    dd.addToPage(pg,{x:x,y:yy,width:wd,height:13,font:F.r,textColor:INK,backgroundColor:rgb(1,1,1),borderColor:EDGE,borderWidth:1});
    dd.setFontSize(7.5);
    dd.acroField.setFlagTo(L.AcroChoiceFlags.CommitOnSelChange,true);
    dd.acroField.dict.set(PDFName.of('AA'),doc.context.obj({V:act("ddPick(this,event,'"+id+"');")}));
    tip(dd,t);
  };
  const input=function(id,pg,x,yy,wd,t){
    const f=form.createTextField(id);
    f.addToPage(pg,{x:x,y:yy,width:wd,height:13,font:F.r,textColor:INK,backgroundColor:rgb(1,1,1),borderColor:EDGE,borderWidth:1});
    f.setFontSize(8);
    f.acroField.dict.set(PDFName.of('AA'),doc.context.obj({V:act("ddType(this,event,'"+id+"');")}));
    tip(f,t);
  };
  /* A question the script hides is a field, label and all: static page text
     cannot be hidden. Returns the height it took. */
  const label=function(name,pg,text,x,yTop,wd){
    const lines=wrap(text,F.r,8,wd-6), ht=lines.length>1?lines.length*9.6+3:12;
    const f=form.createTextField(name); f.enableReadOnly(); if(lines.length>1) f.enableMultiline();
    f.setText(ansi(text));
    f.addToPage(pg,{x:x,y:yTop-ht,width:wd,height:ht,font:F.r,borderWidth:0,textColor:INK}); f.setFontSize(8);
    return ht;
  };
  const title=function(pg,t,sub){
    pg.drawText(t,{x:LEFT,y:724,size:16,font:F.b,color:NAVY});
    let yy=707; wrap(sub,F.r,9,WIDTH).forEach(function(line){ pg.drawText(line,{x:LEFT,y:yy,size:9,font:F.r,color:MUTE}); yy-=11.5; });
    return yy-3;
  };
  const section=function(pg,t,yy,note){
    pg.drawRectangle({x:LEFT,y:yy+9,width:WIDTH,height:.6,color:RULE});
    txt(pg,t,LEFT,yy-1,8.5,F.b,NAVY);
    if(note) txt(pg,note,LEFT+F.b.widthOfTextAtSize(ansi(t),8.5)+8,yy-1,7.5,F.i,MUTE);
    return yy-14;
  };
  const NEEDS='Needs Adobe Acrobat or Reader on a computer, with JavaScript allowed.';
  const boxTip=T.TIP;

  /* page 2: the boxes */
  let by=title(pBlocks,'Blocks 10 and 11 - tick and cross-check','Set Items 1a and 1b, then tick what the contract requires. A box or a choice that would break a cross-check rule, or that the advisors would call a potential contradiction, is blocked: the box turns grey, the choice is not offered, and the panel and the tool tip say why. Press ? to read a box\'s guidance. '+NEEDS+' The rules are printed in Part 4, page '+partPage[4]+'.');
  let tx=LEFT;
  [['fcl1a','Item 1a - FCL required',128,'Item 1a: the facility clearance level the contract requires.'],
   ['sfg1b','Item 1b - safeguarding required',136,'Item 1b: the level of safeguarding required at the contractor facility. It cannot exceed Item 1a.'],
   ['i14','Item 14 - additional requirements',120,'Item 14: are security requirements beyond the NISPOM established for this contract?'],
   ['i15','Item 15 - other inspections',106,'Item 15: are elements of this contract outside the inspection responsibility of the cognizant security office?']
  ].forEach(function(t){ txt(pBlocks,t[1],tx,by-7,7.5,F.r,INK,t[2]+3); drop(t[0],pBlocks,tx,by-24,t[2],t[3]); tx+=t[2]+14/3; });
  by-=40;
  const colX=[LEFT,LEFT+256], ROW=14.5;
  txt(pBlocks,'Block 10 - this contract will require access to',colX[0],by,8.5,F.b,NAVY);
  txt(pBlocks,'Block 11 - in performing this contract, the contractor will',colX[1],by,8.5,F.b,NAVY);
  by-=16;
  [k10,k11].forEach(function(list,ci){ list.forEach(function(k,ri){
    const yy=by-ri*ROW;
    tick('c'+k,pBlocks,colX[ci],yy,"ddClick(this,'"+k+"');",boxTip[k]);
    txt(pBlocks,NAME[k],colX[ci]+15,yy+2,8,F.r,INK,216);
    button('q_'+k,'?',pBlocks,colX[ci]+234,yy-.5,12,11,"ddAbout(this,'"+k+"');",'Read the guidance for '+disp(k)+' without ticking it');
  }); });
  if(k10.length>12||k11.length>13) throw new Error('page 2 is laid out for twelve Block 10 boxes and thirteen Block 11 boxes');
  const r12=by-12*ROW, r13=by-13*ROW;
  txt(pBlocks,'10k specify',colX[0]+15,r12+2,8,F.r,MUTE); input('i10k',pBlocks,colX[0]+62,r12-1.5,172,'What 10k "Other" is - the tool prints this beside 10k.');
  tick('dist18d',pBlocks,colX[0],r13,'ddDist(this);','Item 18d: distribution to the U.S. activity responsible for overseas security administration - required if 11f is ticked.');
  txt(pBlocks,'18d distribution (overseas security administration)',colX[0]+15,r13+2,8,F.r,INK,232);
  txt(pBlocks,'11m specify',colX[1]+15,r13+2,8,F.r,MUTE); input('i11m',pBlocks,colX[1]+62,r13-1.5,172,'What 11m "Other" is - the tool prints this beside 11m.');
  by=r13-20;
  txt(pBlocks,'Cross-check and guidance',LEFT,by+2,10,F.b,INK);
  button('dd_reset','Start again',pBlocks,LEFT+140,by,60,12,'ddReset(this);','Clear every box and every answer on pages 2 to 5');
  pager('p_cross',pBlocks,by);
  panel('p_cross',pBlocks,LEFT,80,WIDTH,by-6-80,'This page works in Adobe Acrobat or Adobe Reader on a computer, with JavaScript allowed. Here, nothing will happen when a box is ticked. The rules it enforces are printed in Part 4, and each box\'s guidance in Part 1.');

  /* page 3: the Access Eligibility Advisor */
  const hideName=function(a){ const o=disp(a.owner); return (a.label.indexOf(o)===0||a.label.indexOf(a.owner)===0)?a.label:(o+' - '+a.label); };
  let ay=title(pAcc,'Access Eligibility Advisor','The tool\'s own advisor. It compares Items 1a and 1b and the boxes ticked on page 2 with a verification snapshot, and states what is required. An answer it would call a potential contradiction is not offered, and the panel says why; its other findings are advice. A question appears when its box is ticked. '+NEEDS+' Printed in Part 5, page '+partPage[5]+'.');
  ay=section(pAcc,'Verification snapshot',ay);
  const grid=function(pg,list,yTop,cols,each){
    const gap=9, cw=(WIDTH-gap*(cols-1))/cols;
    list.forEach(function(a,i){ each(a,LEFT+(i%cols)*(cw+gap),yTop-Math.floor(i/cols)*27,cw); });
    return yTop-Math.ceil(list.length/cols)*27;
  };
  ay=grid(pAcc,T.ADV.filter(function(a){ return a.group==='snap'; }),ay,3,function(a,x,yy,cw){ txt(pAcc,a.label,x,yy-7,7.5,F.r,MUTE); drop(a.name,pAcc,x,yy-23,cw,a.label); });
  ay=section(pAcc,'Classification level for each ticked Item 10 category',ay-8,'a row appears when its box is ticked');
  T.ADV.filter(function(a){ return a.group==='fixed'; }).forEach(function(a){ ay-=label(a.name,pAcc,a.label,LEFT,ay+3,WIDTH); });
  ay-=2;
  ay=grid(pAcc,T.ADV.filter(function(a){ return a.group==='level'; }),ay,3,function(a,x,yy,cw){ label('lbl_'+a.name,pAcc,a.label,x,yy+3,cw); drop(a.name,pAcc,x,yy-23,cw,a.label); });
  ay=section(pAcc,'Questions for the ticked categories',ay-8,'a question appears when its box is ticked');
  const rows=function(pg,list,yTop){
    let yy=yTop;
    /* one width for the answers, so they line up; a dropdown with a long
       option keeps its own */
    const usual=Math.max.apply(null,list.map(function(a){ return dropWidth(a.name); }).filter(function(n){ return n<=150; }).concat([60]));
    list.forEach(function(a){
      const dw=Math.max(dropWidth(a.name),usual), ht=label('lbl_'+a.name,pg,hideName(a),LEFT,yy+3,WIDTH-dw-8);
      drop(a.name,pg,LEFT+WIDTH-dw,yy+3-13,dw,a.label);
      yy-=Math.max(ht,13)+3;
    });
    return yy;
  };
  ay=rows(pAcc,T.ADV.filter(function(a){ return a.group==='q10'; }),ay);
  ay=section(pAcc,'CUI designation block',ay-8,'read by the advisor when 10j is ticked; not a box on the form');
  [['cuiCtrlBy','Controlled By'],['cuiCat','CUI Category'],['cuiPoc','Point of contact']].forEach(function(c,i){
    const cw=(WIDTH-18)/3, x=LEFT+i*(cw+9);
    txt(pAcc,c[1],x,ay-7,7.5,F.r,MUTE); input(c[0],pAcc,x,ay-23,cw,'CUI designation block: '+c[1]);
  });
  ay-=42;
  txt(pAcc,'Findings in brief',LEFT,ay+2,10,F.b,INK); pager('p_accsum',pAcc,ay);
  if(ay-6-80<70) throw new Error('page 3 has no room left for its findings panel');
  panel('p_accsum',pAcc,LEFT,80,WIDTH,ay-6-80,'This page works in Adobe Acrobat or Adobe Reader on a computer, with JavaScript allowed. What the advisor reports for each box is printed in Part 5.');

  /* page 4: its findings in full */
  const fy=title(pAccFull,'Access Eligibility Advisor - findings in full','Each finding as the tool gives it: its kind, what it is, what is required, and the authority. It follows what is ticked on page 2 and answered on page 3. '+NEEDS);
  txt(pAccFull,'Findings',LEFT,fy-10,10,F.b,INK); pager('p_accfull',pAccFull,fy-12);
  panel('p_accfull',pAccFull,LEFT,80,WIDTH,fy-18-80,'This page works in Adobe Acrobat or Adobe Reader on a computer, with JavaScript allowed. What the advisor reports for each box is printed in Part 5.');

  /* page 5: the Item 11 Performance Advisor */
  let iy=title(pI11,'Item 11 Performance Advisor','The tool\'s own advisor. It checks every Block 11 box ticked on page 2 against Items 1b, 10, 14 and 18d and the evidence questions below, and states what is required. An answer it would call a potential contradiction is not offered, and the panel says why; its other findings are advice. A question appears when its box is ticked. '+NEEDS+' Printed in Part 5, page '+partPage[5]+'.');
  iy=section(pI11,'Evidence snapshot for the ticked Item 11 blocks',iy);
  iy=rows(pI11,T.ADV.filter(function(a){ return a.group==='q11'; }),iy);
  iy-=12;
  txt(pI11,'Findings',LEFT,iy+2,10,F.b,INK); pager('p_i11',pI11,iy);
  if(iy-6-80<120) throw new Error('page 5 has no room left for its findings panel');
  panel('p_i11',pI11,LEFT,80,WIDTH,iy-6-80,'This page works in Adobe Acrobat or Adobe Reader on a computer, with JavaScript allowed. What the advisor reports for each box is printed in Part 5.');

  /* cover */
  let cy=690;
  const cv=function(t,o){ o=o||{}; wrap(t,o.font||F.r,o.size||10.5,WIDTH).forEach(function(line){ pCover.drawText(line,{x:LEFT,y:cy,size:o.size||10.5,font:o.font||F.r,color:o.color||INK}); cy-=(o.size||10.5)*1.42; }); cy-=(o.gap==null?8:o.gap); };
  cv('DD Form 254 Reference Guide',{font:F.b,size:24,color:NAVY,gap:2});
  cv('Blocks 10 to 15: what the boxes mean, which may be ticked together, what the form must say, and who may check.',{size:12,color:MUTE,gap:18});
  cv('This is a guide. It is not the DD Form 254, it is not a substitute for it, and nothing ticked or typed in it is stored or sent anywhere.',{font:F.b});
  cv('Interactive pages',{font:F.b,size:12,color:NAVY,gap:3});
  cv('Page 2 - Blocks 10 and 11. Tick boxes; a box or a choice that conflicts with the selection is blocked, and the reason is given.',{gap:2});
  cv('Pages 3 and 4 - Access Eligibility Advisor. The tool\'s advisor: its questions and what is required. An answer that contradicts the selection is not offered.',{gap:2});
  cv('Page 5 - Item 11 Performance Advisor. The tool\'s advisor for the Block 11 boxes.',{gap:10});
  cv('These pages need Adobe Acrobat or Adobe Reader on a computer, with JavaScript allowed. In a web browser, on a phone or in another PDF viewer the boxes can be ticked but nothing checks them - which is why the rules and the advisors\' findings are also printed below.',{size:9.5,color:MUTE});
  cv('Printed in full',{font:F.b,size:12,color:NAVY,gap:3});
  [['Part 1 - Blocks 10 and 11, box by box',1],['Part 2 - What Items 13, 14 and 15 must say',2],['Part 3 - DCSA\'s authority to inspect and enforce',3],
   ['Part 4 - The cross-check rules',4],['Part 5 - What the advisors ask for, box by box',5]].forEach(function(p,i,all){
    const dots=Math.max(3,Math.floor((330-F.r.widthOfTextAtSize(p[0],10.5))/F.r.widthOfTextAtSize('.',10.5)));
    cv(p[0]+' '+new Array(dots+1).join('.')+' page '+partPage[p[1]],{gap:i===all.length-1?14:2});
  });
  cv('Part 3 is AI-generated: it was assembled by an AI assistant from an approved DCSA Library release, not by a security professional, and may be wrong, incomplete or out of date. Verify every point against the source it cites and consult your FSO, ISR, GCA or counsel before acting.',{font:F.i,size:8.5,color:AMBER});
  cv('Generated from DD254 Interactive v'+release+' (Tool '+tool+'). Part 3 from library release '+AUTH.release_id+'.',{size:8.5,color:MUTE});

  /* footers */
  const total=doc.getPageCount();
  doc.getPages().forEach(function(pg,i){
    pg.drawText('DD Form 254 Reference Guide - not the form - generated from DD254 Interactive v'+release,{x:LEFT,y:40,size:7.5,font:F.r,color:MUTE});
    const n='page '+(i+1)+' of '+total;
    pg.drawText(n,{x:LEFT+WIDTH-F.r.widthOfTextAtSize(n,7.5),y:40,size:7.5,font:F.r,color:MUTE});
  });

  /* ---- the script ------------------------------------------------------- */
  const E={};
  BOXES.forEach(function(b){
    let s=ansi(b.label)+(b.desc?'\n'+ansi(b.desc):'');
    b.claims.forEach(function(c){ s+='\n  '+(c.kind==='REQUIREMENT'?'REQUIRED: ':'NOTE: ')+ansi(c.text).replace(/\s+/g,' '); });
    if(!b.claims.length) s+='\n  Nothing further is stated for this box.';
    E[b.id]=s+'\nFull entry: Part 1, page '+boxPage[b.id]+'.';
  });
  const first=makeScript(T,{E:E,P:PANELS});
  /* widths for every character the script can put in a panel */
  const W={a:[],x:{}};
  for(let c=32;c<=126;c++) W.a.push(Math.round(F.r.widthOfTextAtSize(String.fromCharCode(c),1000)));
  first.replace(/\\u([0-9a-f]{4})/g,function(_,h){ const c=String.fromCharCode(parseInt(h,16));
    if(ansi(c)!==c) throw new Error('the script holds U+'+h+', which the PDF\'s font cannot show');
    W.x[c.charCodeAt(0)]=Math.round(F.r.widthOfTextAtSize(c,1000)); });
  const script=makeScript(T,{E:E,P:PANELS,W:W});
  const jsRef=doc.context.register(doc.context.flateStream(script,{}));
  const names=doc.context.obj({Names:w.Array.of(PDFString.of('ddref'),doc.context.obj({Type:'Action',S:'JavaScript',JS:jsRef}))});
  doc.catalog.set(PDFName.of('Names'),doc.context.obj({JavaScript:names}));
  form.acroForm.dict.set(PDFName.of('NeedAppearances'),L.PDFBool.True);

  const bytes=await doc.save();
  console.log('built '+bytes.byteLength+' bytes, '+total+' pages, script '+script.length+' characters; checking against the tool ('+N_STATES+' states, '+N_SEQ+' x '+N_STEPS+' clicks)...');
  const failed=await check(L,bytes,T,F,script);
  if(failed){ console.log('NOT WRITTEN: '+failed+' check'+(failed===1?'':'s')+' failed. '+OUT+' is unchanged.'); process.exitCode=1; return; }
  if(process.env.DD_REF_PREVIEW){ fs.writeFileSync(process.env.DD_REF_PREVIEW,Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength)); console.log('preview copy written to '+process.env.DD_REF_PREVIEW); }
  if(QUICK){ console.log('--quick: checks passed on the reduced run; '+OUT+' is not written by a quick run.'); return; }
  const buf=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  fs.writeFileSync(OUT,buf);
  console.log('wrote '+OUT+'  '+bytes.byteLength+' bytes, '+total+' pages, sha256 '+require('crypto').createHash('sha256').update(buf).digest('hex'));
}

/* Reads the script back OUT OF THE SAVED BYTES and drives it the way Acrobat
   would, against the tool, before anything is written. Returns the number of
   failures.

   What this cannot prove, because Adobe cannot be run here: that a blocked
   box looks and behaves blocked, that a dropdown's list really shortens
   (setItems) and keeps its value, that a refused choice snaps back, that a
   hidden question disappears, the hover tool tips, how the panels page, and
   how long a click takes. Those need the file opened in Acrobat or Reader.
   The owner confirmed on 2026-11-16 that the previous build's blocked boxes
   and alerts work there; the shortened lists are new since. */
async function check(L,bytes,T,F,built){
  const N=L.PDFName, R=mulberry(20261116);
  /* From v3.1.0 the tool watches its own page with MutationObservers. Their
     records are handed over only when the running script lets go, which a
     browser does after every click and these loops never did: against v3.2.0
     each buildPanel() left about 500 KB waiting and the full run took Node
     past its 4 GB heap. One pause per state or step hands them over. A
     resolved promise is enough, and it lets none of the tool's timers run,
     so the tool is driven exactly as it was before. */
  const breathe=function(){ return Promise.resolve(); };
  let nbad=0; const seen={};
  const bad=function(m){ nbad++; const k=m.slice(0,60); seen[k]=(seen[k]||0)+1; if(seen[k]<=3) console.log('  FAIL '+m); };
  const same=function(a,b){ return JSON.stringify(a)===JSON.stringify(b); };
  const sorted=function(a){ return a.slice().sort(); };
  const pick=function(a){ return a[Math.floor(R()*a.length)]; };

  /* -- the file itself ----------------------------------------------------- */
  const pdf=await L.PDFDocument.load(bytes);
  const arr=pdf.catalog.lookup(N.of('Names'),L.PDFDict).lookup(N.of('JavaScript'),L.PDFDict).lookup(N.of('Names'),L.PDFArray);
  const st0=arr.lookup(1,L.PDFDict).lookup(N.of('JS'));
  const raw=st0.contents||st0.getContents();
  const script=zlib.inflateSync(Buffer.from(raw.buffer,raw.byteOffset,raw.byteLength)).toString('latin1');
  if(script!==built) bad('the script read back from the file is not the script that was put in');
  screen(script).forEach(function(m){ bad('script is not safe for Acrobat: '+m); });
  /* the wording of the advisors' summary lines is retyped in the script; it
     must still be the tool's */
  const toolSrc=w.buildAccessAdvisor.toString()+w.buildItem11Advisor.toString();
  ["'POTENTIAL CONTRADICTION'","'ACCESS / WORK-START HOLD'","'EVIDENCE OR CLARIFICATION'","'INFORMATION'","'Advisory summary — '","'Item 11 advisory — '",
   "'Advisory only — never blocks'","'Potential contradiction'","'Access hold'","'Evidence / clarification'","'Information'","'Authority: '"].forEach(function(lit){
    if(toolSrc.indexOf(lit)<0) bad('the tool no longer words its advisory summary with '+lit);
  });

  const defs={}, jsOf=function(dict,key){ const a=dict.lookup(N.of(key)); if(!a) return ''; const js=a.lookup(N.of('JS')); return js&&js.decodeText?js.decodeText():''; };
  pdf.getForm().getFields().forEach(function(f){
    const n=f.getName(), fd=f.acroField.dict, wd=f.acroField.getWidgets()[0].dict, D={name:n};
    const aa=fd.lookup(N.of('AA')), validate=aa?jsOf(aa,'V'):'';
    if(f instanceof L.PDFCheckBox){ D.type='check'; D.def='Off'; D.js=jsOf(wd,'A'); }
    else if(f instanceof L.PDFDropdown){ D.type='combo'; D.opts=Array.from(f.getOptions()); D.def=f.getSelected()[0]; D.js=validate;
      if(!f.acroField.hasFlag(L.AcroChoiceFlags.CommitOnSelChange)) bad('dropdown '+n+' does not commit on selection'); }
    else if(f instanceof L.PDFTextField){ D.type='text'; D.def=f.getText()||''; D.js=validate; D.ro=f.isReadOnly(); D.multi=f.isMultiline(); }
    else if(f instanceof L.PDFButton){ D.type='button'; D.def=''; D.js=jsOf(wd,'A'); }
    else bad('unexpected kind of field: '+n);
    const tu=fd.lookup(N.of('TU'));
    D.tip=!!tu; D.tu=tu&&tu.decodeText?tu.decodeText():'';
    defs[n]=D;
  });
  const want=function(n,type,js){ const D=defs[n]; if(!D){ bad('the file has no field '+n); return; } if(D.type!==type) bad(n+' is a '+D.type+', not a '+type); if(js&&D.js!==js) bad(n+' runs "'+D.js+'", not "'+js+'"'); };
  KEYS.forEach(function(k){ want('c'+k,'check',"ddClick(this,'"+k+"');"); if(defs['c'+k]&&!defs['c'+k].tip) bad('box '+k+' has no tool tip'); want('q_'+k,'button',"ddAbout(this,'"+k+"');"); });
  want('dist18d','check','ddDist(this);'); want('dd_reset','button','ddReset(this);');
  T.FIELDS.forEach(function(id){ if(T.OPT[id]){ want(id,'combo',"ddPick(this,event,'"+id+"');");
      if(defs[id]&&!same(defs[id].opts,T.OPT[id].map(function(o){ return o[1]; }))) bad('dropdown '+id+' does not offer the tool\'s options');
      if(defs[id]&&defs[id].def!==T.OPT[id][0][1]) bad('dropdown '+id+' does not start on its first option'); }
    else want(id,'text',"ddType(this,event,'"+id+"');"); });
  ['p_cross','p_accsum','p_accfull','p_i11'].forEach(function(p){ want(p,'text'); if(defs[p]&&(!defs[p].ro||!defs[p].multi)) bad('panel '+p+' is not a read-only multi-line field');
    want('pg_'+p,'text'); want('prev_'+p,'button',"ddPage(this,'"+p+"',-1);"); want('next_'+p,'button',"ddPage(this,'"+p+"',1);"); });
  T.HIDE.forEach(function(a){ if(a.select){ want('lbl_'+a.name,'text'); } else want(a.name,'text'); });

  /* -- a stand-in for Acrobat, over the file's real fields ------------------ */
  /* noset stands for a viewer that will not change a dropdown's list: there
     the script's own refusal, when the choice is made, is all there is. */
  const acrobat=function(old,noset){
    const fields={}, alerts=[], oops=[];
    Object.keys(defs).forEach(function(n){
      const D=defs[n]; let val=D.def;
      const f={name:n,type:D.type,display:0,fillColor:null,readonly:!!D.ro,userName:D.tu,items:D.opts?D.opts.slice():null,
        isBoxChecked:function(){ if(D.type!=='check') throw new Error(n+' is not a checkbox'); return val!=='Off'; },
        checkThisBox:function(i,b){ if(D.type!=='check') throw new Error(n+' is not a checkbox'); val=b?'Yes':'Off'; },
        /* what Acrobat does: the list is replaced and the selection moves to its first entry */
        setItems:function(a){
          if(D.type!=='combo') throw new Error(n+' is not a dropdown');
          if(noset) throw new Error('this viewer does not change a list');
          if(f.busy) oops.push(n+' had its list changed in the middle of its own change');
          const list=Array.prototype.slice.call(a).map(String);
          if(!list.length) oops.push(n+' was given an empty list');
          list.forEach(function(x){ if(D.opts.indexOf(x)<0) oops.push(n+' was offered "'+x+'", which is not one of its options'); });
          f.items=list; val=list.length?list[0]:''; }};
      Object.defineProperty(f,'value',{get:function(){ return val; },set:function(x){ x=String(x);
        if(D.type==='combo'&&f.items.indexOf(x)<0) oops.push(n+' was set to "'+x+'", which its list does not hold');
        if(f.busy) oops.push(n+' was set in the middle of its own change');
        if(D.type==='check'&&x!=='Yes'&&x!=='Off') oops.push(n+' was set to "'+x+'"');
        val=x; }});
      fields[n]=f;
    });
    const sb={getField:function(n){ if(!fields[n]){ if(!/^lbl_row_/.test(n)) oops.push('the script asked for a field the file does not have: '+n); return null; } return fields[n]; },
      display:{visible:0,hidden:1,noPrint:2,noView:3},color:{white:['G',1],ltGray:['G',.75]},
      app:{alert:function(o){ alerts.push(typeof o==='string'?o:o.cMsg); return 1; }}};
    vm.createContext(sb);
    /* an engine without the newer built-ins, to prove the script's own stand-ins for them */
    if(old) vm.runInContext('delete Array.from;delete String.prototype.trim;delete Array.prototype.forEach;delete Array.prototype.filter;delete Array.prototype.some;delete Array.prototype.indexOf;delete Array.prototype.map;delete Array.prototype.find;delete Array.prototype.includes;delete String.prototype.includes;',sb);
    vm.runInContext(script,sb);
    return {sb:sb,fields:fields,alerts:alerts,oops:oops,old:!!old,noset:!!noset};
  };
  const faceOf=function(id,code){ return T.OPT[id].filter(function(o){ return o[0]===code; })[0][1]; };
  /* sets the fields as a file would hold them: every list whole again */
  const put=function(X,st){
    Object.keys(defs).forEach(function(n){ if(defs[n].type==='combo') X.fields[n].items=defs[n].opts.slice(); });
    vm.runInContext('ddItemsNow={};',X.sb);
    KEYS.forEach(function(k){ X.fields['c'+k].checkThisBox(0,st.c[k]); });
    X.fields.dist18d.checkThisBox(0,st.d18);
    T.FIELDS.forEach(function(id){ X.fields[id].value=T.OPT[id]?faceOf(id,st.v[id]):st.v[id]; });
  };
  const read=function(X){ return clone(X.sb.ddRead(X.sb)); };
  const random=function(p){
    const st={c:{},v:{},d18:R()<.5};
    KEYS.forEach(function(k){ st.c[k]=R()<p; });
    T.FIELDS.forEach(function(id){ st.v[id]=T.OPT[id]?pick(T.OPT[id])[0]:pick(['','','   ','text']); });
    return st;
  };
  const A=acrobat(false,false), OLD=acrobat(true,false), NOSET=acrobat(false,true);
  if(A.sb.ddErrs||OLD.sb.ddErrs||NOSET.sb.ddErrs) bad('the script stopped on an error while opening');
  if(!same(read(A),T.blank())) bad('the guide does not open on an empty selection');
  if(A.sb.ddWhy(T.blank()).length) bad('an empty selection is one the guide would refuse: '+JSON.stringify(clone(A.sb.ddWhy(T.blank()))));
  if(A.fields.p_cross.value.indexOf('Start with Items 1a and 1b')!==0) bad('the cross-check panel does not open on its instructions');

  const guideMsgs=function(sb,st){
    const q=clone(sb.ddStated(st));
    return {H:clone(sb.ddHard(st)),M:q.filter(function(x){ return x[0]==='must'; }).map(function(x){ return x[1]; }),
            W:q.filter(function(x){ return x[0]!=='must'; }).map(function(x){ return x[1]; })};
  };
  /* the one place the guide rewords the tool: it does not hold Item 13, so
     "has no matching narrative" becomes a plain statement of what is needed */
  const reword=function(m){ return m.replace(' is checked but Item 13 has no matching narrative — add a "Ref. ',' is checked — Item 13 needs a "Ref. '); };
  /* findings the tool raises that have nothing to do with the selection: what
     it says of a form with nothing on it, less what the guide accounts for */
  const t0=T.panel(T.blank()), g0=guideMsgs(A.sb,T.blank());
  const otherE=t0.E.filter(function(m){ return g0.H.concat(g0.M).indexOf(m)<0; }), otherW=t0.W.map(reword).filter(function(m){ return g0.W.indexOf(m)<0; });
  const toolMsgs=function(st){ const t=T.panel(st);
    return {E:t.E.filter(function(m){ return otherE.indexOf(m)<0; }),W:t.W.map(reword).filter(function(m){ return otherW.indexOf(m)<0; })}; };
  /* the tool's blocking cross-check errors for a state: its errors, less the
     unrelated ones and the stated requirements the guide accounts for */
  const toolHard=function(st){ const t=toolMsgs(st), m=guideMsgs(A.sb,st).M.slice();
    return t.E.filter(function(x){ const i=m.indexOf(x); if(i>=0){ m.splice(i,1); return false; } return true; }); };

  /* -- 1, 2, 4: box rules, advisor findings and visible questions ----------- */
  const hitH=Array.from(A.sb.ddH).map(function(){ return 0; }), hitQ=Array.from(A.sb.ddQ).map(function(){ return 0; }), titles={};
  let nconf=0;
  const lineFits=function(p,line){ const g=A.sb.DD.P[p]; return F.r.widthOfTextAtSize(line,g.s)<=g.w+.6||line.replace(/^ +/,'').indexOf(' ')<0; };
  for(let i=0;i<N_STATES;i++){
    await breathe();
    const st=random(pick([.08,.2,.35,.6])), X=(i%5===4)?OLD:A;
    put(X,st);
    const back=read(X);
    if(!same(back,st)){ bad('the script reads the fields back differently from what was set'); continue; }
    const g=guideMsgs(X.sb,back), t=toolMsgs(st);
    if(!same(sorted(g.H.concat(g.M)),sorted(t.E))) bad('box rules disagree with the tool for '+JSON.stringify(st.c)+' 1a='+st.v.fcl1a+' 1b='+st.v.sfg1b+' 14='+st.v.i14+' 15='+st.v.i15+'\n       guide: '+JSON.stringify(sorted(g.H.concat(g.M)))+'\n       tool:  '+JSON.stringify(sorted(t.E)));
    if(!same(sorted(g.W),sorted(t.W))) bad('stated requirements disagree with the tool\n       guide: '+JSON.stringify(sorted(g.W))+'\n       tool:  '+JSON.stringify(sorted(t.W)));
    for(let j=0;j<hitH.length;j++) if(X.sb.ddH[j][0](back.c,back.v)) hitH[j]++;
    for(let j=0;j<hitQ.length;j++) if(X.sb.ddQ[j][1](back.c,back.v,back)) hitQ[j]++;

    const ga=clone(X.sb.ddAdvise(back)), ta=T.advise(st);
    if(!same(ga.acc,ta.acc)) bad('Access Eligibility Advisor disagrees with the tool for '+JSON.stringify(st)+'\n       guide: '+JSON.stringify(ga.acc.map(function(f){ return f.title; }))+'\n       tool:  '+JSON.stringify(ta.acc.map(function(f){ return f.title; })));
    if(!same(ga.i11,ta.i11)) bad('Item 11 Performance Advisor disagrees with the tool for '+JSON.stringify(st)+'\n       guide: '+JSON.stringify(ga.i11.map(function(f){ return f.title; }))+'\n       tool:  '+JSON.stringify(ta.i11.map(function(f){ return f.title; })));
    ta.acc.concat(ta.i11).forEach(function(f){ titles[f.title]=1; });
    /* what the guide blocks for: the tool's potential contradictions, each
       with its text and authority, and the same whichever way they are asked for */
    const tc=[]; ta.acc.concat(ta.i11).forEach(function(f){ if(f.kind==='conflict'){ const m='Advisor - '+f.title+'\n'+f.text+' Authority: '+f.source; if(tc.indexOf(m)<0) tc.push(m); } });
    const gc=clone(X.sb.ddConfl(back)), gc2=clone(X.sb.ddConfl(back,'acc')).concat(clone(X.sb.ddConfl(back,'i11')));
    if(!same(gc,tc)) bad('the contradictions the guide blocks for are not the tool\'s for '+JSON.stringify(st));
    if(!same(sorted(gc),sorted(gc2.filter(function(m,j){ return gc2.indexOf(m)===j; })))) bad('one advisor at a time does not give the contradictions that both give together');
    if(tc.length) nconf++;
    X.sb.ddRefresh(X.sb,back);
    T.HIDE.forEach(function(a){
      const on=ta.show[a.name];
      if(ga.show[a.name]!==on) bad('the guide '+(on?'hides':'shows')+' '+a.name+' where the tool '+(on?'shows':'hides')+' it');
      if((X.fields[a.name].display===0)!==on) bad('field '+a.name+' is '+(on?'hidden':'shown')+' where the tool '+(on?'shows':'hides')+' it');
      if(a.select&&(X.fields['lbl_'+a.name].display===0)!==on) bad('the label of '+a.name+' is not hidden and shown with it');
    });
    T.ADV.filter(function(a){ return a.always; }).forEach(function(a){ if(!ta.show[a.name]) bad('the tool hid '+a.name+', which the guide always shows'); });
    if((X.sb.ddSrc.p_accfull.match(/\nAuthority: /g)||[]).length!==ta.acc.length) bad('the access findings panel does not list every finding');
    if((X.sb.ddSrc.p_i11.match(/\nAuthority: /g)||[]).length!==ta.i11.length) bad('the Item 11 findings panel does not list every finding');
    if(i%10===0) ['p_cross','p_accsum','p_accfull','p_i11'].forEach(function(p){
      const parts=clone(X.sb.ddLines[p]), n=X.sb.DD.P[p].n, src=X.sb.ddSrc[p];
      parts.forEach(function(part,pi){
        part.forEach(function(line){ if(!lineFits(p,line)) bad('a line in '+p+' is wider than the panel: '+line); });
        if(part.length>n) bad(p+' has a part with more lines than fit');
        if(pi&&part[0]==='') bad(p+' has a part that begins with a blank line');
        /* space is not wasted: a part ends short only because the block that
           opens the next one would not have fitted in what was left */
        if(pi){ const gap=part.indexOf(''), opens=gap<0?part.length:gap, before=parts[pi-1].length;
          if(before<n&&before+1+opens<=n) bad(p+' leaves room at the end of a part that the next block would have fitted in'); }
      });
      /* nothing is lost in the paging: the words of every part are the words of the text */
      if(parts.map(function(part){ return part.join(' '); }).join(' ').replace(/\s+/g,' ').trim()!==src.replace(/\s+/g,' ').trim()) bad(p+' does not hold all of its text across its parts');
      /* a finding is not split between parts when it would fit in one */
      if(p==='p_accfull'||p==='p_i11') src.split('\n\n').forEach(function(block){
        const ls=clone(X.sb.ddWrap(block,X.sb.DD.P[p].w,X.sb.DD.P[p].s));
        if(ls.length<=n&&!parts.some(function(part){ return part.join('\n').indexOf(ls.join('\n'))>=0; })) bad(p+' splits a finding between two parts');
      });
      if(String(X.fields[p].value)!==parts[0].join('\r')) bad(p+' does not show its first part');
    });
  }
  hitH.forEach(function(n,j){ if(!n) bad('rule never exercised: '+A.sb.ddH[j][1]({})); });
  hitQ.forEach(function(n,j){ if(!n) bad('stated requirement never exercised: '+A.sb.ddQ[j][2]); });
  /* every finding the advisors word as a fixed title must have come up */
  const fixed=[]; toolSrc.replace(/\badd\('(?:conflict|hold|evidence|info)','((?:[^'\\]|\\.)*)',/g,function(_,t){ fixed.push(t); });
  const unseen=fixed.filter(function(t){ return !titles[t]; });
  if(!QUICK) unseen.forEach(function(t){ bad('an advisor finding never came up in the random states: '+t); });

  /* The guide holds neither Item 13 nor Item 8. The tool is given the same
     stand-ins above, so agreeing with it does not show that they do their
     job: the advisors must state the Item 13 requirement, and the questions
     that depend on Items 8 and 13 must follow their answers. */
  const finds=function(set,which,title){
    const st=T.blank(); Object.keys(set).forEach(function(k){ if(k in st.c) st.c[k]=set[k]; else st.v[k]=set[k]; });
    return clone(A.sb.ddAdvise(st))[which].some(function(f){ return f.title===title; });
  };
  const T13='Explain the combined 11c / 11d selection in Item 13', T11M='11m authority or Item 13 explanation is not documented', T8='Complete and verify the Item 8 access locations';
  if(!finds({'11c':true,'11d':true,sfg1b:'S',fcl1a:'S'},'acc',T13)) bad('with 11c and 11d ticked the advisor does not ask for the Item 13 explanation - the stand-in for Item 13 satisfies its test');
  if(!finds({'11m':true,i11m:'x'},'i11',T11M)) bad('with 11m ticked and its question unanswered the advisor does not ask for the authority');
  if(finds({'11m':true,i11m:'x',adv11mAuthority:'yes'},'i11',T11M)) bad('answering the 11m question does not clear its finding - Item 13 is not being treated as present');
  if(!finds({'11a':true},'i11',T8)) bad('with 11a ticked and its question unanswered the advisor does not ask for the Item 8 locations');
  if(finds({'11a':true,adv11aLocation:'yes'},'i11',T8)) bad('answering the 11a question does not clear its finding - Item 8 is not being treated as present');

  /* -- 3: enforcement, through the handlers the fields call -----------------
     The guide never holds a selection that breaks a rule or that an advisor
     calls a potential contradiction. Whatever would bring one is blocked
     before it can be done, and refused if it is done all the same. */
  const implied=function(st,k){ const r=clone(st); (IMPLY[k]||[]).forEach(function(t){ if(t[0]==='c') r.c[t.slice(1)]=true; else r.v[t]='yes'; }); return r; };
  const short=function(m){ return m.split('\n')[0]; }, full=function(m){ return m.replace('\n',': '); };
  /* the tool's own verdict on a state: its blocking cross-check errors or,
     with none, what its advisors call a potential contradiction - worded as
     the guide words a reason */
  const toolWhy=function(st){
    const h=toolHard(st); if(h.length) return h;
    const a=T.advise(st), out=[];
    a.acc.concat(a.i11).forEach(function(f){ if(f.kind==='conflict'){ const m='Advisor - '+f.title+'\n'+f.text+' Authority: '+f.source; if(out.indexOf(m)<0) out.push(m); } });
    return out;
  };
  const guideWhy=function(X){ return function(st){ return clone(X.sb.ddWhy(st)); }; };
  const ruleIds=['fcl1a','sfg1b','i14','i15'], advIds=T.FIELDS.filter(function(id){ return ruleIds.indexOf(id)<0&&T.TEXT.indexOf(id)<0; });
  const advWhich={}; T.ADV.forEach(function(a){ if(a.select) advWhich[a.name]=a.which; });
  const isShown=function(X,id){ return X.fields[id].display===0; };
  /* where a dropdown's page says what it is not offering: briefly on page 2, in full on the advisors' pages */
  const pageOf=function(id){ return ruleIds.indexOf(id)>=0?'p_cross':(advWhich[id]==='acc'?'p_accfull':'p_i11'); };
  const saysWhy=function(X,id,shown,m){ return X.sb.ddSrc[pageOf(id)].indexOf('"'+shown+'": '+(pageOf(id)==='p_cross'?short(m):full(m)))>=0; };
  const offered={}, ticked={};
  /* What the pages show is what may be changed. A box is blocked - grey,
     read-only, its tool tip saying why - exactly when changing it may not be
     done. A dropdown that is showing offers exactly the choices that may be
     made, still shows its value, and its page says why each of the others is
     not offered. why is the script's own test or, for a sample, the tool's. */
  const lookOk=function(X,st,where,why){
    KEYS.forEach(function(k){
      const c2=clone(st); c2.c[k]=!st.c[k];
      const rules=why(st.c[k]?c2:implied(c2,k)), want=rules.length>0, f=X.fields['c'+k];
      if(want!==same(f.fillColor,X.sb.color.ltGray)) bad(where+': box '+k+' is '+(want?'not ':'')+'grey but changing it would '+(want?'':'not ')+'be refused');
      if(f.readonly!==want) bad(where+': box '+k+' is '+(want?'not ':'')+'blocked but changing it would '+(want?'':'not ')+'be refused');
      if(want){
        if(String(f.userName).indexOf(st.c[k]?'Locked: ':'Blocked. ')!==0) bad(where+': box '+k+' does not say in its tool tip that it is '+(st.c[k]?'locked':'blocked'));
        rules.forEach(function(m){
          if(String(f.userName).indexOf(full(m))<0) bad(where+': blocked box '+k+' does not give its reason in its tool tip');
          if(X.sb.ddSrc.p_cross.indexOf('  '+disp(k)+': '+short(m))<0) bad(where+': the panel does not list blocked box '+k+' with its reason');
        });
      } else if(f.userName!==defs['c'+k].tu) bad(where+': box '+k+' is not blocked but does not carry its own tool tip');
    });
    T.FIELDS.forEach(function(id){
      if(!T.OPT[id]||!isShown(X,id)) return;
      const may=[];
      T.OPT[id].forEach(function(o){
        let rules=[];
        if(o[0]!==st.v[id]){ const c2=clone(st); c2.v[id]=o[0]; rules=why(c2); }
        if(!rules.length){ may.push(o[1]); offered[id+'/'+o[0]]=1; }
        else rules.forEach(function(m){ if(!saysWhy(X,id,o[1],m)) bad(where+': '+id+' may not be set to "'+o[1]+'" and its page does not say why'); });
      });
      if(!same(X.fields[id].items,X.noset?defs[id].opts:may)) bad(where+': '+id+' offers '+JSON.stringify(X.fields[id].items)+' where '+JSON.stringify(may)+' may be chosen');
      if(X.fields[id].value!==faceOf(id,st.v[id])) bad(where+': '+id+' no longer shows its value');
    });
  };
  const click=function(X,k){   /* what Acrobat does: a read-only box ignores the click; otherwise the box changes, then its action runs */
    const pre=read(X), f=X.fields['c'+k], n=X.alerts.length, cand=clone(pre); cand.c[k]=!pre.c[k];
    const whole=cand.c[k]?implied(cand,k):cand;
    if(f.readonly) return {pre:pre,post:read(X),cand:whole,msgs:[],refused:true,blocked:true,tip:String(f.userName),rules:[]};
    f.checkThisBox(0,!f.isBoxChecked(0));
    X.sb.ddClick(X.sb,k);
    const post=read(X); KEYS.forEach(function(b){ if(post.c[b]) ticked[b]=1; });
    return {pre:pre,post:post,cand:whole,msgs:X.alerts.slice(n),refused:!!(X.sb.ddLast&&X.sb.ddLast.refused),blocked:false,rules:X.sb.ddLast&&X.sb.ddLast.rules?clone(X.sb.ddLast.rules):[]};
  };
  const choose=function(X,id,code){   /* a choice the list does not hold cannot be made; otherwise the field is validated before it changes */
    const pre=read(X), shown=T.OPT[id]?faceOf(id,code):code, ev={value:shown,rc:true}, n=X.alerts.length, cand=clone(pre); cand.v[id]=code;
    if(T.OPT[id]&&X.fields[id].items.indexOf(shown)<0) return {pre:pre,post:read(X),cand:cand,msgs:[],refused:true,blocked:true,off:id,face:shown,rules:[]};
    /* while a field is being validated it must be left alone: Acrobat is in the middle of changing it */
    X.fields[id].busy=true;
    if(T.OPT[id]) X.sb.ddPick(X.sb,ev,id); else X.sb.ddType(X.sb,ev,id);
    X.fields[id].busy=false;
    if(ev.rc!==false) X.fields[id].value=shown;
    return {pre:pre,post:read(X),cand:cand,msgs:X.alerts.slice(n),refused:ev.rc===false,blocked:false,rules:(ev.rc===false&&X.sb.ddLast&&X.sb.ddLast.rules)?clone(X.sb.ddLast.rules):[]};
  };
  const dist=function(X){
    const pre=read(X), f=X.fields.dist18d, n=X.alerts.length, cand=clone(pre); cand.d18=!pre.d18;
    f.checkThisBox(0,!f.isBoxChecked(0)); X.sb.ddDist(X.sb);
    const ref=!!(X.sb.ddLast&&X.sb.ddLast.refused);
    return {pre:pre,post:read(X),cand:cand,msgs:X.alerts.slice(n),refused:ref,blocked:false,rules:ref?clone(X.sb.ddLast.rules):[]};
  };
  /* Every step is judged by the tool: what it would report for the state the
     step asks for decides whether the step must go through. X.nudged
     follows, independently, whether the guide has already said that Item 1a
     is blank while a category level is recorded. */
  const judge=function(X,r,what){
    const why=toolWhy(r.cand), said=r.msgs.join('\n');
    if(why.length){
      if(!r.refused||!same(r.post,r.pre)) bad(what+' should have been blocked or refused: the tool reports '+JSON.stringify(why.map(short)));
      else if(r.off) why.forEach(function(m){ if(!saysWhy(X,r.off,r.face,m)) bad(what+' is not offered but its page does not say why'); });
      else if(r.blocked) why.forEach(function(m){
        if(r.tip.indexOf(full(m))<0) bad(what+' is blocked but its tool tip does not give the reason');
        if(X.sb.ddSrc.p_cross.indexOf(short(m))<0) bad(what+' is blocked but the panel does not give the reason'); });
      else if(!same(sorted(r.rules),sorted(why))) bad(what+' was refused for '+JSON.stringify(r.rules.map(short))+' but the tool reports '+JSON.stringify(why.map(short)));
      else { if(r.msgs.length!==1) bad(what+' was refused with '+r.msgs.length+' alerts, not one');
        r.rules.forEach(function(m){ if(X.sb.ddSrc.p_cross.indexOf(full(m))<0||said.indexOf(full(m))<0) bad(what+' was refused but the reason is not given'); }); }
    } else if(r.blocked) bad(what+' is blocked but the tool would allow it');
    else if(r.refused||!same(r.post,r.cand)) bad(what+' should have gone through but the guide '+(r.refused?'refused it':'ended somewhere else'));
    else {
      const nudge=r.post.v.fcl1a===''&&!X.nudged&&T.LV.some(function(id){ return r.post.v[id]!==''; });
      if(nudge){ X.nudged=true; if(said.indexOf('Item 1a (page 2) is not set')<0) bad(what+' recorded a level with Item 1a blank and the guide did not say so'); }
      if(r.msgs.length!==(nudge?1:0)) bad(what+' raised '+r.msgs.length+' alert(s) where '+(nudge?1:0)+' were due');
    }
    if(r.post.v.fcl1a!=='') X.nudged=false;
    if(X.sb.ddWhy(r.post).length) bad(what+' left the guide in a state that may not stand');
    const blank1a=r.post.v.fcl1a===''&&KEYS.some(function(k){ return /^10/.test(k)&&r.post.c[k]; });
    ['p_accsum','p_accfull'].forEach(function(p){ if(blank1a!==(X.sb.ddSrc[p].indexOf('Item 1a is not set')>=0)) bad(what+': '+p+' is wrong about whether Item 1a is set'); });
    lookOk(X,r.post,what,guideWhy(X));
  };
  let refusals=0, blocks=0, nudges=0, steps=0;
  for(let s=0;s<N_SEQ;s++){
    const X=(s%4===3)?OLD:((s%4===2)?NOSET:A); X.sb.ddReset(X.sb); X.nudged=false;
    if(!same(read(X),T.blank())) bad('Start again did not clear the guide');
    lookOk(X,read(X),'after Start again',guideWhy(X));
    const deep=Math.floor(R()*N_STEPS);
    for(let i=0;i<N_STEPS;i++){
      await breathe();
      const u=R(); let r, what; steps++;
      /* half the sequences begin as a preparer would, with Items 1a and 1b */
      if(s%2===0&&i<2){ const id=i?'sfg1b':'fcl1a', code=pick(['C','S','TS']); r=choose(X,id,code); what='setting '+id+' to "'+code+'"'; }
      else if(u<.52){ const k=pick(KEYS); r=click(X,k); what='clicking '+k+' from '+JSON.stringify(r.pre.c); }
      else if(u<.70){ const id=pick(ruleIds), code=pick(T.OPT[id])[0]; r=choose(X,id,code); what='setting '+id+' to "'+code+'"'; }
      else if(u<.76){ const id=pick(T.TEXT); r=choose(X,id,pick(['','text','  '])); what='typing in '+id; }
      else if(u<.96){ const id=pick(advIds.filter(function(a){ return isShown(X,a); })), code=pick(T.OPT[id])[0]; r=choose(X,id,code); what='answering '+id+' with "'+code+'"'; }
      else { r=dist(X); what='clicking 18d'; }
      if(r.blocked) blocks++; else if(r.refused) refusals++; else nudges+=r.msgs.length;
      judge(X,r,what);
      /* once in each sequence, everything the pages block is judged by the tool itself */
      if(i===deep) lookOk(X,r.post,what+' (judged by the tool)',toolWhy);
    }
    /* no dead end: whatever was reached, every box can be unticked again, in some order */
    for(let again=true;again;){
      again=false;
      KEYS.forEach(function(k){
        if(read(X).c[k]&&!X.fields['c'+k].readonly){ const r=click(X,k); steps++; judge(X,r,'clearing '+k); if(!r.post.c[k]) again=true; }
      });
    }
    const left=KEYS.filter(function(k){ return read(X).c[k]; });
    if(left.length) bad('a dead end: '+left.join(', ')+' cannot be unticked, whatever the order');
  }

  /* named cases, each from an empty guide */
  const fresh=function(X){ X=X||A; X.sb.ddReset(X.sb); X.nudged=false; return X; };
  const expect=function(what,ok){ if(!ok) bad('named case: '+what); };
  const lists=function(id,code){ return A.fields[id].items.indexOf(faceOf(id,code))>=0; };
  const level=function(a,b){ fresh(); choose(A,'fcl1a',a); choose(A,'sfg1b',b); };
  let r;
  /* the cross-check rules */
  fresh(); click(A,'11a'); r=click(A,'11k'); expect('11k is blocked once 11a is ticked, and its tool tip says why',r.blocked&&!r.post.c['11k']&&A.fields.c11k.readonly===true&&r.tip.indexOf('Blocked. ')===0&&r.tip.indexOf('Item 11a: PROHIBITED combination with 11k')>=0);
  expect('the panel lists the blocked boxes',A.sb.ddSrc.p_cross.indexOf('BLOCKED NOW')>=0&&A.sb.ddSrc.p_cross.indexOf('  11k: Item 11a: PROHIBITED combination with 11k')>=0);
  /* the backstop: were a blocked box clicked all the same, its action still refuses */
  A.fields.c11k.checkThisBox(0,true); A.sb.ddClick(A.sb,'11k'); expect('a blocked box that is clicked anyway is put back',!read(A).c['11k']&&A.sb.ddLast.refused);
  click(A,'11a'); expect('unticking 11a unblocks 11k and gives it its tool tip back',A.fields.c11k.readonly===false&&A.fields.c11k.userName===defs.c11k.tu&&same(A.fields.c11k.fillColor,A.sb.color.white));
  level('S','S'); click(A,'11b'); r=click(A,'11a'); expect('11a is blocked once 11b is ticked (the other order)',r.blocked&&!r.post.c['11a']&&r.tip.indexOf('Item 11b: PROHIBITED combination with 11a')>=0);
  level('S','S'); click(A,'11c'); r=click(A,'11a'); expect('11a is blocked once 11c is ticked',r.blocked&&r.tip.indexOf('Item 11c: PROHIBITED combination with 11a/11b')>=0);
  fresh(); r=click(A,'10c'); expect('ticking 10c ticks 10b',!r.refused&&r.post.c['10c']&&r.post.c['10b']);
  r=click(A,'10b'); expect('10b is locked under 10c, and its tool tip says why',r.blocked&&r.post.c['10b']&&r.tip.indexOf('Locked: ')===0&&r.tip.indexOf('Item 10: 10c (CNWDI) requires 10b (Restricted Data)')>=0&&A.sb.ddSrc.p_cross.indexOf('LOCKED NOW')>=0);
  A.fields.c10b.checkThisBox(0,false); A.sb.ddClick(A.sb,'10b'); expect('a locked box that is unticked anyway is put back',read(A).c['10b']&&A.sb.ddLast.refused);
  click(A,'10c'); r=click(A,'10b'); expect('10b can be unticked once 10c is',!r.refused&&!r.post.c['10b']);
  fresh(); r=click(A,'10f'); expect('ticking 10f sets Items 14 and 15 to Yes',r.post.c['10f']&&r.post.v.i14==='yes'&&r.post.v.i15==='yes'&&A.fields.i14.value==='Yes');
  r=choose(A,'i14','no'); expect('Item 14 does not offer No under 10f, and the panel says why',r.blocked&&r.post.v.i14==='yes'&&same(A.fields.i14.items,['Yes'])&&A.sb.ddSrc.p_cross.indexOf('  Item 14 "No": Item 14: Must be YES because 10f (SAP) is checked')>=0);
  r=choose(A,'i15','no'); expect('Item 15 does not offer No under 10f',r.blocked&&r.post.v.i15==='yes');
  click(A,'10f'); expect('and both offer No again once 10f is unticked',lists('i14','no')&&lists('i15','no'));
  fresh(); r=click(A,'10e1'); expect('ticking 10e(1) sets Item 15 to Yes',r.post.c['10e1']&&r.post.v.i15==='yes'&&r.post.v.i14==='no');
  fresh(); r=click(A,'11i'); expect('ticking 11i sets Item 14 to Yes',r.post.v.i14==='yes');
  fresh(); r=click(A,'11j'); expect('ticking 11j sets Item 14 to Yes',r.post.v.i14==='yes');
  level('S','S'); r=click(A,'11h'); expect('ticking 11h ticks 10a',r.post.c['11h']&&r.post.c['10a']);
  r=click(A,'10a'); expect('10a is locked under 11h',r.blocked&&r.post.c['10a']&&r.tip.indexOf('Item 10a: Must be checked when 11h (COMSEC Account) is checked')>=0);
  fresh(); r=choose(A,'sfg1b','S'); expect('Item 1b does not offer a level above a blank Item 1a',r.blocked&&r.post.v.sfg1b===''&&!lists('sfg1b','C'));
  choose(A,'fcl1a','S'); r=choose(A,'sfg1b','TS'); expect('Item 1b does not offer more than Item 1a',r.blocked&&lists('sfg1b','S'));
  r=choose(A,'sfg1b','S'); expect('Item 1b may equal Item 1a',!r.refused&&r.post.v.sfg1b==='S');
  r=choose(A,'fcl1a','C'); expect('Item 1a does not offer less than Item 1b, and the panel says why',r.blocked&&r.post.v.fcl1a==='S'&&A.sb.ddSrc.p_cross.indexOf('NOT OFFERED NOW')>=0);
  r=click(A,'11a'); expect('11a is blocked while Item 1b is a level',r.blocked&&r.tip.indexOf('Item 1b: Must be None/N/A when 11a is checked')>=0);
  choose(A,'sfg1b','NONE'); r=click(A,'11a'); expect('11a goes through once Item 1b is None',!r.refused&&r.post.c['11a']);
  r=choose(A,'sfg1b','S'); expect('Item 1b does not offer a level under 11a',r.blocked&&r.post.v.sfg1b==='NONE');
  fresh(); choose(A,'sfg1b','NA'); r=click(A,'11c'); expect('11c is blocked while Item 1b is N/A',r.blocked);

  /* what the advisors call a potential contradiction is blocked the same way */
  fresh(); choose(A,'fcl1a','C'); r=click(A,'10c');
  expect('CNWDI is blocked under a Confidential Item 1a, with the advisor\'s finding and its authority (the owner\'s case)',r.blocked&&!r.post.c['10c']&&r.tip.indexOf('Blocked. Advisor - ')===0&&/CNWDI.* exceeds Item 1a: /.test(r.tip)&&r.tip.indexOf(' Authority: ')>0);
  click(A,'10a'); r=choose(A,'advLvl10a','S');
  expect('a category level above Item 1a is not offered, and the advisor\'s page says why',r.blocked&&r.post.v.advLvl10a===''&&!lists('advLvl10a','S')&&lists('advLvl10a','C')&&A.sb.ddSrc.p_accfull.indexOf('NOT OFFERED NOW')>=0&&A.sb.ddSrc.p_accfull.indexOf('Advisor - 10a COMSEC exceeds Item 1a: ')>=0&&A.sb.ddSrc.p_accsum.indexOf('Advisor - 10a COMSEC exceeds Item 1a')>=0);
  choose(A,'fcl1a','S'); r=choose(A,'advLvl10a','S'); expect('and is offered once Item 1a allows it',!r.refused&&r.post.v.advLvl10a==='S');
  r=choose(A,'fcl1a','C'); expect('Item 1a then does not offer less than the recorded level',r.blocked&&r.post.v.fcl1a==='S'&&A.sb.ddSrc.p_cross.indexOf('  Item 1a "'+faceOf('fcl1a','C')+'": Advisor - 10a COMSEC exceeds Item 1a')>=0);
  /* a viewer that will not shorten a list: the choice is refused when it is made */
  fresh(NOSET); choose(NOSET,'fcl1a','C'); click(NOSET,'10a'); r=choose(NOSET,'advLvl10a','S');
  expect('where a list cannot be shortened the choice is refused, with one alert giving the finding and its authority',!r.blocked&&r.refused&&r.post.v.advLvl10a===''&&r.msgs.length===1&&r.msgs[0].indexOf('Advisor - 10a COMSEC exceeds Item 1a: ')>=0&&r.msgs[0].indexOf(' Authority: ')>0&&same(NOSET.fields.advLvl10a.items,defs.advLvl10a.opts));
  /* a blank Item 1a is said, once */
  fresh(); click(A,'10c'); r=choose(A,'advLvl10b','S');
  expect('recording a level with Item 1a blank is said, on the page and in an alert',r.msgs.length===1&&r.msgs[0].indexOf('Item 1a (page 2) is not set')>=0&&A.sb.ddSrc.p_accsum.indexOf('Item 1a is not set')>=0&&A.sb.ddSrc.p_accsum.indexOf('Item 1a: not set')>=0);
  r=choose(A,'advLvl10b','TS'); expect('and is not said a second time',!r.refused&&r.msgs.length===0);
  r=choose(A,'fcl1a','S'); expect('Item 1a then offers nothing below the recorded level',r.blocked&&!lists('fcl1a','C')&&!lists('fcl1a','S')&&lists('fcl1a','TS'));
  r=choose(A,'fcl1a','TS'); expect('and takes a level that covers it',!r.refused&&A.sb.ddSrc.p_accsum.indexOf('Item 1a: '+faceOf('fcl1a','TS'))>=0&&A.sb.ddSrc.p_accsum.indexOf('Item 1a is not set')<0);
  /* the boxes Part 4 says wait for something else */
  fresh(); ['11b','11c','11d','11h'].forEach(function(k){ const b=click(A,k); expect(k+' is blocked until Item 1b holds a level',b.blocked&&b.tip.indexOf('Blocked. Advisor - ')===0&&b.tip.indexOf('Item 1b')>0); });
  level('S','S'); ['11b','11c','11d','11h'].forEach(function(k){ expect(k+' is released once Item 1b holds a level',A.fields['c'+k].readonly===false); });
  click(A,'11b'); r=choose(A,'sfg1b',''); expect('Item 1b cannot go back to blank under 11b',r.blocked&&r.post.v.sfg1b==='S');
  fresh(); r=click(A,'11l'); expect('11l is blocked until 10j and one of 11a to 11d are ticked',r.blocked&&r.tip.indexOf('10j')>0);
  click(A,'10j'); expect('10j alone does not release 11l',A.fields.c11l.readonly===true);
  click(A,'11a'); r=click(A,'11l'); expect('11l goes through with 10j and 11a',!r.refused&&r.post.c['11l']);
  r=click(A,'10j'); expect('10j is then locked under 11l',r.blocked&&r.post.c['10j']&&r.tip.indexOf('Locked: ')===0);
  r=click(A,'11a'); expect('and so is the one of 11a to 11d it rests on',r.blocked&&r.post.c['11a']);
  click(A,'11l'); r=click(A,'10j'); expect('both are released when 11l is unticked',!r.refused&&!r.post.c['10j']);
  fresh(); r=click(A,'11m'); expect('11m is blocked until its specify field is filled in',r.blocked&&r.tip.indexOf('specify')>0);
  choose(A,'i11m','a requirement'); r=click(A,'11m'); expect('11m goes through once it is',!r.refused&&r.post.c['11m']);
  r=choose(A,'i11m',''); expect('the specify field cannot then be emptied: refused, with one alert giving the finding',r.refused&&!r.blocked&&r.post.v.i11m==='a requirement'&&r.msgs.length===1&&r.msgs[0].indexOf('Advisor - ')>0);

  fresh(); A.sb.ddAbout(A.sb,'11b'); expect('? on a blocked box says why it is blocked, with the authority',A.sb.ddSrc.p_cross.indexOf('WHY 11b IS BLOCKED NOW')>=0&&A.sb.ddSrc.p_cross.indexOf(' Authority: ')>0&&A.sb.ddSrc.p_cross.indexOf('ABOUT 11b')>=0);
  fresh(); A.sb.ddAbout(A.sb,'10f'); expect('? shows a box\'s guidance without ticking it',!read(A).c['10f']&&A.sb.ddSrc.p_cross.indexOf('ABOUT 10f')>=0&&A.sb.ddSrc.p_cross.indexOf('Full entry: Part 1, page ')>=0);
  A.sb.ddPage(A.sb,'p_cross',1); expect('a long panel pages forward',/^part 2 of \d+$/.test(A.fields.pg_p_cross.value)&&A.fields.p_cross.value.length>0);
  A.sb.ddPage(A.sb,'p_cross',-1); A.sb.ddPage(A.sb,'p_cross',-1); expect('and stops at its first part',/^part 1 of /.test(A.fields.pg_p_cross.value));
  /* a copy saved in a viewer without scripts, holding what may not stand */
  fresh(); A.fields.c11a.checkThisBox(0,true); A.fields.c11b.checkThisBox(0,true); A.sb.ddInit(A.sb);
  expect('opening on a selection that breaks a rule clears it',same(read(A),T.blank()));
  fresh(); A.fields.c11l.checkThisBox(0,true); A.sb.ddInit(A.sb);
  expect('opening on a selection the advisor contradicts clears it',same(read(A),T.blank()));
  /* a saved copy keeps its lists as they were when it was saved; opening sets them afresh */
  level('S','S'); click(A,'10a'); const keep=read(A);
  A.fields.fcl1a.items=[faceOf('fcl1a','S')]; A.fields.advLvl10a.items=[faceOf('advLvl10a','')]; A.sb.ddInit(A.sb);
  expect('opening a saved copy keeps its selection',same(read(A),keep));
  lookOk(A,keep,'a saved copy, reopened',toolWhy);
  /* a dropdown is never altered in the middle of its own change - not even
     when the script does not know what its list holds, the one time it
     would otherwise set it */
  level('S','S'); vm.runInContext('ddItemsNow={};',A.sb); r=choose(A,'fcl1a','TS');
  expect('a dropdown is left alone during its own change',!r.refused&&r.post.v.fcl1a==='TS');
  lookOk(A,read(A),'after a change made with the lists unknown',guideWhy(A));

  /* what the tool does at the moment of ticking, through its own handlers and
     run() - last, because run() writes sections into the tool's Item 13 */
  try{
    const on=function(id){ return d.getElementById(id).checked; }, start=function(){ T.apply(T.blank(),''); };
    start(); w.tgl11('11a');
    const dis=KEYS.filter(function(k){ const e=d.getElementById('cb'+k); return e&&e.classList.contains('dis'); });
    fresh(); click(A,'11a');
    expect('with 11a ticked the tool greys its own list ('+dis.join(', ')+')',same(dis,T.X11a));
    dis.forEach(function(k){ expect('the guide greys and blocks '+k+' under 11a as the tool does',same(A.fields['c'+k].fillColor,A.sb.color.ltGray)&&A.fields['c'+k].readonly===true); });
    start(); w.check10c(); expect('the tool ticks 10b with 10c',on('c10c')&&on('c10b'));
    start(); w.check10f(); expect('the tool sets Items 14 and 15 to Yes with 10f',on('c10f')&&on('i14yes')&&on('i15yes'));
    start(); w.tgl11('11i'); expect('the tool sets Item 14 to Yes with 11i',on('c11i')&&on('i14yes'));
    start(); w.tgl11('11j'); expect('the tool sets Item 14 to Yes with 11j',on('c11j')&&on('i14yes'));
    start(); w.tgl11('11h'); expect('the tool does not tick 10a with 11h (that is the guide\'s extension)',on('c11h')&&!on('c10a'));
    start(); w.tglCb('10e1'); w.run(); expect('the tool does not set Item 15 with 10e(1) (that is the guide\'s extension)',on('c10e1')&&!on('i15yes'));
  }catch(e){ bad('the tool\'s own tick handlers could not be run: '+(e&&e.stack||e)); }

  [A,OLD,NOSET].forEach(function(X){
    if(X.sb.ddErrs) bad('the script stopped on an error '+X.sb.ddErrs+' time(s)'+(X.old?' (older engine)':'')+(X.noset?' (a viewer that will not change a list)':''));
    X.oops.slice(0,5).forEach(function(m){ bad(m); });
  });
  /* nothing is blocked for good by accident: every box was ticked at some
     point, and the choices no reachable selection was ever offered are named */
  const never=KEYS.filter(function(k){ return !ticked[k]; });
  if(!QUICK) never.forEach(function(k){ bad('box '+k+' was never ticked in '+steps+' steps: it may be blocked whatever is selected'); });
  const closed=[]; T.FIELDS.forEach(function(id){ if(T.OPT[id]) T.OPT[id].forEach(function(o){ if(!offered[id+'/'+o[0]]) closed.push(id+' "'+o[1]+'"'); }); });

  /* For a person to look at, never part of the proof: a copy of the guide as
     it should stand in Acrobat part-way through a session, with the script's
     results written into the fields. Set DD_REF_PREVIEW to a .pdf path. */
  if(process.env.DD_REF_PREVIEW&&!nbad){
    fresh(); choose(A,'fcl1a','TS'); choose(A,'sfg1b','S');
    ['10a','10e1','10f','11c','11d','11f','11h'].forEach(function(k){ click(A,k); });
    choose(A,'advActualFcl','S'); choose(A,'advFclStatus','interim'); choose(A,'adv11cScg','yes'); choose(A,'i14','no');
    const form=pdf.getForm();
    Object.keys(defs).forEach(function(n){
      const D=defs[n], f=A.fields[n];
      if(D.type==='check'){
        if(f.readonly) try{ form.getCheckBox(n).acroField.getWidgets()[0].getOrCreateAppearanceCharacteristics().setBackgroundColor(w.Array.of(.75,.75,.75)); }catch(e){}
        if(f.value!=='Off') form.getCheckBox(n).check(); else { form.getCheckBox(n).check(); form.getCheckBox(n).uncheck(); }
      }
      else if(D.type==='combo'){ form.getDropdown(n).setOptions(w.Array.from(f.items)); form.getDropdown(n).select(f.value); }
      else if(D.type==='text') form.getTextField(n).setText(String(f.value).replace(/\r/g,'\n'));
      if(f.display===1) form.getField(n).acroField.getWidgets()[0].dict.set(N.of('F'),L.PDFNumber.of(6));
    });
    const shot=await pdf.save(), at=process.env.DD_REF_PREVIEW.replace(/\.pdf$/i,'')+'_in_use.pdf';
    fs.writeFileSync(at,Buffer.from(shot.buffer,shot.byteOffset,shot.byteLength));
    console.log('in-use copy for a person to look at: '+at);
  }
  console.log('CHECK  '+N_STATES+' random states: box rules, both advisors and the visible questions against the tool'
    +'\n       '+nconf+' of those states held a potential contradiction, and the guide named the same ones as the tool'
    +'\n       '+steps+' clicks and changes: '+blocks+' on something blocked, '+refusals+' refused when made, '+nudges+' blank-Item-1a notices, each judged by the tool'
    +'\n       '+N_SEQ+' full pages of blocking judged by the tool itself; no dead end; every box ticked at some point: '+(never.length?'NO':'yes')
    +'\n       choices never offered in any selection reached: '+(closed.length?closed.join(', '):'none')
    +'\n       '+fixed.length+' fixed advisor findings, '+(fixed.length-unseen.length)+' seen; '+Object.keys(titles).length+' distinct findings in all'
    +'\n       '+Object.keys(defs).length+' fields; '+hitH.length+' refusing rules, '+hitQ.length+' stated requirements'
    +'\n       '+(nbad?('FAIL ('+nbad+')'):'PASS'));
  return nbad;
}
