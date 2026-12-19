const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const store=new Map(),nodes=new Map();const dataNodes=[];
class Elem{
 constructor(id){this.id=id;this.value='';this.dataset={};this.style={};this.listeners={};this.disabled=false;this.checked=false}
 addEventListener(k,f){this.listeners[k]=f} click(){this.onclick?.()} replaceChildren(){this.innerHTML=''}
 set innerHTML(t){this.html=t;for(const m of t.matchAll(/<(input|textarea|select|button|div|span|p|section|nav)[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)(?=<|$)/g)){const x=new Elem(m[2]),tag=m[0];x.value=(tag.match(/\bvalue="([^"]*)"/)||[])[1]||'';nodes.set(x.id,x)}if(this.id==='progress'){dataNodes.length=0;for(const m of t.matchAll(/data-go="([^"]+)"/g)){const e=new Elem();e.dataset.go=m[1];dataNodes.push(e)}}}
 get innerHTML(){return this.html||''}
}
for(const id of ['screen','progress','toast','saveStatus','homeLink','reset'])nodes.set(id,new Elem(id));
const ctx=vm.createContext({document:{getElementById:id=>nodes.get(id),querySelectorAll:s=>s==='[data-go]'?dataNodes:[],createElement:()=>new Elem(),body:{append(){}}},navigator:{},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},window:{scrollTo(){}},confirm:()=>true,URL,Blob,AbortController,console,setTimeout:()=>0,clearTimeout(){}});
for(const f of ['seed.js','engine.js','webllm-adapter.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
assert.match(nodes.get('screen').innerHTML,/Find your stage/);
run("go('discover');setEvent(state.events.find(e=>e.name.includes('IWINETC')));go('draft');Object.assign(state.draft,{title:'Tasting room visitors',abstract:'Fictional practice idea',aud:'Winery owners',format:'Talk',duration:'20'});$('reviewNow').onclick()");
assert.equal(run('state.page'),'review');assert.equal(run('state.original.title'),'Tasting room visitors');
run("$('startInterview').onclick()");
assert.equal(run('state.interview.questions.length'),5);assert.equal(run('state.interview.industry'),'wine');
for(let i=0;i<5;i++){run("$('answerStatus').value='own';$('answerNote').value='Fictional concrete example "+i+"';$('answerSource').value='';$('nextQ').onclick()")}
assert.equal(run('state.page'),'refine');assert.equal(run('Object.keys(state.answers).length'),5);
run("$('applyNotes').onclick()");
assert.match(run('state.draft.evidence'),/Fictional concrete example/);
assert.equal(run('eligibleAI()'),false);
run("state.draft.abstract='Revised fictional practice';$('compareNow').onclick()");
assert.equal(run('state.page'),'compare');assert.equal(run('state.original.abstract'),'Fictional practice idea');
assert.match(nodes.get('screen').innerHTML,/Revised fictional practice/);
run("state.ratings.before.evidence={rating:'1',note:'fixture'};state.ratings.after.evidence={rating:'2',note:'fixture'}");
assert.match(run('deltaHTML()'),/1 → 2 \(\+1\)/);
assert.equal(run("preflight({ruleSource:'https://example.org/cfp',title:'long',titleLimit:'2'}).find(x=>x.field==='title').status"),'conflict');
assert.equal(run("preflight({})[0].status"),'unknown');
for(const [industry,word] of [['Wine & wine tourism','wine'],['Gastronomy, hospitality & travel','gastro'],['Coaching, HR & L&D','hr'],['Marketing & PR','marketing'],['Event management','events']]){assert.equal(run("interviewQuestions({industryMode:"+JSON.stringify(industry)+",title:'general case'}).industry"),word);assert.equal(run("interviewQuestions({industryMode:"+JSON.stringify(industry)+",title:'general case'}).questions.length"),5)}
assert.equal(run("JSON.parse(localStorage.getItem(KEY)).page"),'compare');
run("go('home');$('demo').onclick()");assert.equal(run('state.demo'),true);assert.equal(run('state.page'),'draft');
console.log('PASS: mocked DOM full journey, five industries, source preflight, baseline preserved, rating delta, demo, policy gate, persistence.');
