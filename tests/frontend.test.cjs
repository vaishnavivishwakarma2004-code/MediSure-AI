/* Run with Node.js 18+: node tests/frontend.test.cjs. No packages required.
   Unit checks only; these do not replace browser interaction or visual testing. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=path.join(__dirname,'..','web','js');
const memory=new Map();
const sandbox={localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},FormData:class{append(){}},fetch:()=>{throw Error('Unexpected backend call');},document:{},setTimeout,URL,Image:class{},console,addEventListener(){}};
sandbox.window=sandbox;
const context=vm.createContext(sandbox);
for(const name of fs.readdirSync(source).filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync(path.join(source,name),'utf8'),{filename:name});
for(const name of ['demo-data.js','store.js','api-service.js','ui.js','uploads.js'])vm.runInContext(fs.readFileSync(path.join(source,name),'utf8'),context);
async function run(){
  assert.equal(context.MediStore.history().length,6);
  const unknown=context.MediDemo.create();
  assert.equal(unknown.status,'Unable to identify');
  assert.equal(unknown.generic,'Not available');
  assert.equal(context.MediDemo.create('sample').name,'Dolo 650');
  assert.ok(context.MediStore.add(unknown));
  assert.equal(context.MediStore.history().length,7);
  assert.ok(context.MediStore.remove(unknown.id));
  assert.equal(context.MediStore.history().length,6);
  context.MediStore.write('history',[]);
  assert.equal(context.MediStore.history().length,0);
  memory.set('mediscan.v2.history','invalid json');
  assert.equal(context.MediStore.history().length,6);
  context.MediUploads.validate({name:'front.PNG',type:'image/png',size:10*1024*1024});
  for(const file of [{name:'bad.svg',type:'image/svg+xml',size:10},{name:'big.jpg',type:'image/jpeg',size:10*1024*1024+1},{name:'empty.png',type:'image/png',size:0},{name:'wrong.txt',type:'image/png',size:20}])assert.throws(()=>context.MediUploads.validate(file));
  assert.equal(context.MediUI.escape('<img onerror="x">'),'&lt;img onerror=&quot;x&quot;&gt;');
  await assert.rejects(()=>context.MediAPI.getResult('sample-1'),/Backend connection is unavailable/);
  const pages=fs.readdirSync(path.join(source,'..')).filter(f=>f.endsWith('.html'));
  assert.equal(pages.length,11);
  for(const page of pages){const html=fs.readFileSync(path.join(source,'..',page),'utf8');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,`${page}: duplicate IDs`);for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){if(!m[1].startsWith('#')&&!m[1].includes('://'))assert.ok(fs.existsSync(path.join(source,'..',m[1].split('?')[0])),`${page}: missing ${m[1]}`);}}
  console.log('PASS: JavaScript syntax, 11-page references/IDs, sample scenarios, history persistence/deletion/corrupt storage, upload boundaries, text escaping, disabled backend.');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
