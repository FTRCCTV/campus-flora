import test from 'node:test';
import assert from 'node:assert/strict';
import {nameKey} from '../server/auth.mjs';
import {duelApi,duelStream} from '../server/duel.mjs';
import '../dist/layout.js';
import '../dist/profile.js';
import '../dist/duel-rules.js';

const encoder=new TextEncoder();
const sha256=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(text)))).map(byte=>byte.toString(16).padStart(2,'0')).join('');
const tokens={alice:'a'.repeat(64),bob:'b'.repeat(64)};
const edge={id:'edge-1',sender:'alice',recipient:'bob',accepted:1};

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
  const store=bucket();
  const env={BUCKET:store,DB:{prepare:()=>({bind:()=>({first:async()=>edge})})}};
  for(const name of ['alice','bob']){
    const user={id:name,name};
    await store.put(await nameKey(name),JSON.stringify({user}));
    await store.put('auth/sessions/'+await sha256(tokens[name]),JSON.stringify({user,until:Date.now()+3600000}));
  }
  const call=(who,body,params='friend=edge-1')=>{
    const url='https://test/api/duel?'+params;
    const headers={Origin:'https://test',Cookie:'__Host-flora_session='+tokens[who],...(body?{'content-type':'application/json'}:{})};
    return duelApi(new Request(url,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined}),env);
  };
  return {store,env,call};
}
const json=async response=>response.json();
const withClock=async(run)=>{
  const real=Date.now;let offset=0;
  Date.now=()=>real()+offset;
  try{return await run(ms=>{offset=ms})}finally{Date.now=real}
};

test('a live room exposes a per-turn deadline and hides the future plan',async()=>{
  await withClock(async shift=>{
    const {call}=await fixture();
    const invited=await json(await call('alice',{action:'invite',match:null,rev:0}));
    assert.equal(invited.room.status,'waiting');
    assert.ok(invited.room.deadline>Date.now());
    assert.equal(invited.room.reason,null);
    const joined=await json(await call('bob',{action:'join',match:invited.room.match,rev:invited.room.rev}));
    assert.equal(joined.room.status,'playing');
    assert.equal(joined.room.seat,1);
    assert.ok(!('plan' in joined.room.board));
    const before=joined.room.deadline;
    shift(5000);
    const passed=await json(await call('alice',{action:'play',match:joined.room.match,rev:joined.room.rev,key:null,cell:1}));
    assert.equal(passed.room.status,'playing');
    assert.equal(passed.room.board.turn,1);
    assert.ok(passed.room.deadline>before);
  });
});

test('the player who lets the turn clock run out loses',async()=>{
  await withClock(async shift=>{
    const {call}=await fixture();
    const invited=await json(await call('alice',{action:'invite',match:null,rev:0}));
    const joined=await json(await call('bob',{action:'join',match:invited.room.match,rev:invited.room.rev}));
    const passed=await json(await call('alice',{action:'play',match:joined.room.match,rev:joined.room.rev,key:null,cell:1}));
    const mover=passed.room.board.turn;
    shift(61000);
    const settled=await json(await call('bob'));
    assert.equal(settled.room.status,'done');
    assert.equal(settled.room.reason,'timeout');
    assert.equal(settled.room.board.winner,1-mover);
    assert.equal(settled.room.deadline,null);
    assert.match(settled.room.board.last.join(''),/超时判负/);
    assert.ok(settled.room.rev>passed.room.rev);
  });
});

test('an invitation nobody answers expires instead of hanging forever',async()=>{
  await withClock(async shift=>{
    const {call}=await fixture();
    const invited=await json(await call('alice',{action:'invite',match:null,rev:0}));
    shift(601000);
    const settled=await json(await call('alice'));
    assert.equal(settled.room.status,'done');
    assert.equal(settled.room.reason,'expired');
    assert.match(settled.room.board.last.join(''),/过期/);
  });
});

test('rooms written before the clock existed get one on first read',async()=>{
  await withClock(async shift=>{
    const {store,call}=await fixture();
    const legacy={match:'m-legacy',rev:3,players:['alice','bob'],decks:[null,null],status:'waiting',board:globalThis.ButterflyDuel.create()};
    await store.put('duel/rooms/v1/edge-1.json',JSON.stringify(legacy));
    const viewed=await json(await call('alice'));
    assert.equal(viewed.room.status,'waiting');
    assert.ok(Number.isFinite(viewed.room.deadline));
    assert.ok(viewed.room.deadline>Date.now());
    // 期限被持久化，下一次读不再重写（rev 不变）。
    const again=await json(await call('alice'));
    assert.equal(again.room.rev,viewed.room.rev);
    shift(viewed.room.deadline-Date.now()+1500);
    const expired=await json(await call('alice'));
    assert.equal(expired.room.reason,'expired');
  });
});

test('the push stream sends the room as a server-sent event and settles timeouts',async()=>{
  await withClock(async shift=>{
    const {call,env}=await fixture();
    const invited=await json(await call('alice',{action:'invite',match:null,rev:0}));
    const joined=await json(await call('bob',{action:'join',match:invited.room.match,rev:invited.room.rev}));
    const stream=await duelStream(new Request('https://test/api/duel/stream?friend=edge-1',{headers:{Cookie:'__Host-flora_session='+tokens.alice}}),{...env,DUEL_STREAM_MS:'600',DUEL_STREAM_TICK_MS:'120'});
    assert.equal(stream.status,200);
    assert.match(stream.headers.get('content-type'),/text\/event-stream/);
    const reader=stream.body.getReader();
    const decoder=new TextDecoder();
    let buffer='';
    for(let index=0;index<4&&!buffer.includes('data: ');index++){
      const chunk=await reader.read();
      if(chunk.done)break;
      buffer+=decoder.decode(chunk.value,{stream:true});
    }
    await reader.cancel().catch(()=>{});
    const payload=buffer.split('\n').find(line=>line.startsWith('data: '));
    assert.ok(payload,'no data frame received');
    const event=JSON.parse(payload.slice(6));
    assert.equal(event.room.match,joined.room.match);
    assert.equal(event.room.status,'playing');
    assert.ok(!('plan' in event.room.board));
  });
});
