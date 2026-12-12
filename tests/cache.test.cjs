const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('activation deletes only older caches belonging to this app and scope', async () => {
  const scope = 'https://example.test/app/';
  const handlers = {};
  const deleted = [];
  let names;
  const self = {registration:{scope}, clients:{claim:async()=>{}},
    addEventListener:(name, run)=>{ handlers[name] = run; }};
  const caches = {keys:async()=>names, delete:async name=>deleted.push(name)};
  const context = vm.createContext({URL,self,caches});
  vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../sw.js'),'utf8'), context);
  const [prefix, active] = vm.runInContext('[CACHE_PREFIX, CACHE]',context);
  const old = prefix + 'v0';
  names = ['another-app-v1', prefix.replace(scope,'https://example.test/other/')+'v0', old, active];
  let result;
  handlers.activate({waitUntil:p=>{result=p;}});
  await result;
  assert.deepEqual(deleted,[old]);
});
