const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const loader = source.slice(source.indexOf('async function loadFile(file)'), source.indexOf('async function loadSample()'));

function setup(...candidates) {
  const previous = {name:'previous'};
  const played = [];
  const revoked = [];
  const toasts = [];
  const state = {source:'photo',image:'existing photo',video:null};
  const context = vm.createContext({
    state, activeVideoURL:'blob:previous', video:previous, mediaRequest:0,
    URL:{createObjectURL:f=>'blob:'+f.name,revokeObjectURL:u=>revoked.push(u)},
    createVideo:()=>candidates.shift(),
    releaseVideo:(el,url)=>{played.push(el);revoked.push(url);},
    toast:t=>toasts.push(t), setSource:kind=>{state.source=kind;},
    applyGridSize:()=>{}, restartReveal:()=>{}, clearActiveVideo:()=>{}
  });
  vm.runInContext(loader,context);
  return {load:context.loadFile,context,state,played,revoked,toasts,previous};
}

test('a failed decode does not replace prior media or falsely report success',async()=>{
  const invalid = {play:async()=>{throw new Error('bad data');}};
  const h = setup(invalid);
  await h.load({type:'video/mp4',name:'bad'});
  assert.equal(h.state.image,'existing photo');
  assert.equal(h.context.video,h.previous);
  assert.deepEqual(h.revoked,['blob:bad']);
  assert.match(h.toasts[0],/could not play/);
});

test('a valid video replaces the prior source only after it can play',async()=>{
  const good = {videoWidth:32,videoHeight:32,play:async()=>{}};
  const h = setup(good);
  const file = {type:'video/webm',name:'good'};
  await h.load(file);
  assert.equal(h.state.video,file);
  assert.equal(h.context.video,good);
  assert.deepEqual(h.revoked,['blob:previous']);
});

test('a late success cannot replace the newer selection',async()=>{
  let ready;
  const slow = {videoWidth:32,videoHeight:32,play:()=>new Promise(resolve=>{ready=resolve;})};
  const fast = {videoWidth:32,videoHeight:32,play:async()=>{}};
  const h = setup(slow,fast);
  const older = h.load({type:'video/webm',name:'slow'});
  const newer = {type:'video/webm',name:'fast'};
  await h.load(newer);
  ready(); await older;
  assert.equal(h.state.video,newer);
  assert.equal(h.toasts.length,1);
  assert.deepEqual(h.revoked,['blob:previous','blob:slow']);
});
