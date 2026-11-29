import test from 'node:test';
import assert from 'node:assert/strict';
import {exportGarden,importGarden,accountGarden} from '../server/account.mjs';
import {nameKey} from '../server/auth.mjs';
import '../dist/layout.js';

const token='d'.repeat(64);
const encoder=new TextEncoder();
const sha256=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(text)))).map(byte=>byte.toString(16).padStart(2,'0')).join('');

function bucket(){
  const map=new Map();let rev=0;
  return {
    map,
    get:async key=>{
      const entry=map.get(key);
      return entry?{httpEtag:entry.httpEtag,json:async()=>JSON.parse(entry.value)}:null;
    },
    put:async(key,value,options={})=>{
      const old=map.get(key),condition=options&&options.onlyIf;
      if(condition&&condition.has('If-None-Match')&&old)return null;
      if(condition&&condition.has('If-Match')&&old?.httpEtag!==condition.get('If-Match'))return null;
      const entry={httpEtag:'"'+(++rev).toString(16).padStart(32,'0')+'"',value};
      map.set(key,entry);
      return entry;
    },
    delete:async key=>{map.delete(key)}
  };
}
async function fixture(){
  const store=bucket(),env={BUCKET:store};
  const user={id:'flora-alice',name:'阿荔'};
  await store.put(await nameKey(user.name),JSON.stringify({user}));
  await store.put('auth/sessions/'+await sha256(token),JSON.stringify({user,until:Date.now()+3600000}));
  const request=(path,{method='GET',body,origin='https://test',headers={}}={})=>new Request('https://test'+path,{
    method,
    headers:{Cookie:'__Host-flora_session='+token,...(origin?{Origin:origin}:{}),...(body?{'content-type':'application/json'}:{}),...headers},
    body:body?JSON.stringify(body):undefined
  });
  const call=(path,options)=>path==='/api/account/export'?exportGarden(request(path,options),env)
    :path==='/api/account/import'?importGarden(request(path,options),env)
    :accountGarden(request(path,options),env);
  return {store,env,user,call,request};
}
const plant=(uid,overrides={})=>({
  uid,latin:'Bellis perennis',name:'雏菊',date:'2026-04-02',form:'flower',size:'small',zone:'sill',slot:0,
  photo:'data:image/jpeg;base64,AAAA',...overrides
});
const emptyDesign=()=>globalThis.GardenLayout.empty();

test('export requires a session and returns a portable garden file',async()=>{
  const {call,user}=await fixture();
  const created=await call('/api/account',{method:'PUT',body:{owner:user.id,version:'new',records:[plant('u1')],design:emptyDesign()}});
  assert.equal(created.status,200);
  const anonymous=await exportGarden(new Request('https://test/api/account/export'),{BUCKET:(await fixture()).store});
  assert.equal(anonymous.status,401);
  const response=await call('/api/account/export');
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-disposition')||'',/attachment/);
  const payload=await response.json();
  assert.equal(payload.format,'flora-garden');
  assert.equal(payload.user.name,user.name);
  assert.equal(payload.garden.records.length,1);
  assert.equal(payload.garden.records[0].uid,'u1');
  assert.equal((await exportGarden(new Request('https://test/api/account/export',{method:'POST'}),{})).status,405);
});

test('import merges by uid, adds new records and keeps the newer version',async()=>{
  const {call,user}=await fixture();
  const first=await call('/api/account',{method:'PUT',body:{owner:user.id,version:'new',records:[plant('u1')],design:emptyDesign()}});
  assert.equal(first.status,200);
  const incoming={records:[plant('u1',{slot:1,name:'雏菊（新）'}),plant('u2',{uid:'u2',slot:2,name:'薄荷',latin:'Mentha canadensis'})],design:{...emptyDesign(),scene:'courtyard'}};
  const response=await call('/api/account/import',{method:'POST',body:{garden:incoming}});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.equal(body.records,2);
  const read=await (await call('/api/account')).json();
  assert.equal(read.records.length,2);
  assert.deepEqual(read.records.map(record=>record.uid),['u1','u2']);
  assert.equal(read.records[0].name,'雏菊（新）');
  assert.equal(read.records[1].latin,'Mentha canadensis');
});

test('import adopts the scene when the target garden is still empty',async()=>{
  const {call}=await fixture();
  const incoming={records:[plant('u1')],design:{...emptyDesign(),scene:'terrace',weather:'rain'}};
  const response=await call('/api/account/import',{method:'POST',body:{garden:incoming}});
  assert.equal(response.status,200);
  const read=await (await call('/api/account')).json();
  assert.equal(read.design.scene,'terrace');
  assert.equal(read.design.weather,'rain');
});

test('import rejects malformed, foreign and oversized requests',async()=>{
  const {call,request,env}=await fixture();
  const noRecords=await call('/api/account/import',{method:'POST',body:{garden:{records:'nope'}}});
  assert.equal(noRecords.status,400);
  const notJson=new Request('https://test/api/account/import',{method:'POST',headers:{Cookie:'__Host-flora_session='+token,Origin:'https://test','content-type':'text/plain'},body:'{}'});
  assert.equal((await importGarden(notJson,env)).status,415);
  assert.equal((await importGarden(new Request('https://test/api/account/import',{method:'POST',headers:{Cookie:'__Host-flora_session='+token,Origin:'https://evil.test','content-type':'application/json'},body:JSON.stringify({garden:{records:[]}}) }),env)).status,403);
  const large=request('/api/account/import',{method:'POST',body:{garden:{records:[]}}});
  large.headers.set('content-length',String(17*1024*1024));
  assert.equal((await importGarden(large,env)).status,413);
});
