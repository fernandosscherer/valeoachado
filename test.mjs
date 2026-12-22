import w from './worker/index.js'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
let db=new DatabaseSync(':memory:')
let env={MUSE_TOKEN:'test',DB:{prepare(sql){let s=db.prepare(sql);return {run:()=>s.run(),bind:(...a)=>({all:()=>({results:s.all(...a)}),run:()=>s.run(...a)}),all:()=>({results:s.all()})}}}}
let p={status:'publicado',numero:1,centavos:1990,produto:'Teste',descricao:'Teste',video:'https://youtube.com/shorts/test',link:'https://meli.la/test',publicado:'2026-01-01T12:00:00Z'}
function call(data,key='test'){return w.fetch(new Request('https://example.org/api/achados',{method:data?'POST':'GET',headers:{authorization:'Bearer '+key},body:JSON.stringify(data)}),env)}
assert.equal((await (await call()).json())[0].centavos,24291)
assert.equal((await call(p,'bad')).status,401)
assert.equal((await call({...p,status:'rascunho'})).status,422)
assert.equal((await call({...p,link:'https://example.org'})).status,422)
await call(p);await call(p);delete p.status;p.publicado=new Date(p.publicado).toISOString();assert.deepEqual(await (await call()).json(),[p])
console.log('OK')
for(let numero=2;numero<=26;numero++)await call({...p,status:'publicado',numero,produto:'Café'})
const get=s=>w.fetch(new Request('https://example.org/api/achados?'+s),env)
assert.equal((await (await get('')).json()).length,20)
assert.equal((await (await get('offset=20')).json()).length,6)
assert.equal((await (await get('q=cafe&offset=20')).json()).length,5)
assert.deepEqual((await (await get('q=%23003')).json()).map(item=>item.numero),[3])
assert.deepEqual((await (await get('q=003')).json()).map(item=>item.numero),[3])
