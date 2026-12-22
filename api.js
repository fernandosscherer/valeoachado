function valid(s,domains){
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&domains.some(d=>u.hostname===d||u.hostname.endsWith('.'+d))}catch{return false}
}
export default {async fetch(req,env){
const path=new URL(req.url).pathname
if(path==='/')return new Response(page,{headers:{'Content-Type':'text/html;charset=utf-8'}})
if(path!='/api/achados')return new Response(null,{status:404})
const db=env.DB
if(req.method==='POST'){
if(!env.MUSE_TOKEN||req.headers.get('authorization')!=='Bearer '+env.MUSE_TOKEN)return new Response(null,{status:401})
let p=await req.json().catch(()=>null)
if(!p||p.status!=='publicado'||!Number.isSafeInteger(p.numero)||p.numero<1||!Number.isSafeInteger(p.centavos)||p.centavos<1||
![p.produto,p.descricao].every(s=>typeof s==='string'&&s.trim()&&s.length<=180)||
!valid(p.link,['mercadolivre.com.br','mercadolivre.com','mercadolibre.com','meli.la'])||
!valid(p.video,['instagram.com','youtube.com','youtu.be','tiktok.com'])||
(p.imagem&&!valid(p.imagem,['mlstatic.com']))||!(Date.parse(p.publicado)<=Date.now()))return Response.json({erro:'Confira os dados da publicação'},{status:422})
const {numero,produto,descricao,centavos,link,imagem,video}=p
const publicado=new Date(p.publicado).toISOString()
await init(db)
await db.prepare('INSERT INTO achados VALUES(?,?,?) ON CONFLICT(numero) DO UPDATE SET data=excluded.data, item=excluded.item WHERE excluded.data>=achados.data').bind(numero,publicado,JSON.stringify({numero,produto,descricao,centavos,link,imagem,video,publicado})).run()
return Response.json({numero})
}
if(req.method!=='GET')return new Response(null,{status:405})
await init(db)
const params=new URL(req.url).searchParams
const offset=Math.max(0,parseInt(params.get('offset'),10)||0)
const term=(params.get('q')||'').trim().slice(0,100)
const number=/^#?\d+$/.test(term)?Number(term.replace(/^#/,'')):null
const demo={numero:1,produto:'Air Fryer Mondial 4 L',descricao:'2–3 pessoas · Foto ilustrativa',centavos:24291,publicado:'2026-12-19T12:00:00Z',video:'https://www.instagram.com/valeoachado.dicas/reel/DhI6eQPyMOy/',imagem:'https://lojawebcontinental.vtexassets.com/arquivos/ids/3043658-160-160?aspect=true&height=160&v=638193281520430000&width=160'}
const normalize=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let field="lower(json_extract(item,'$.produto')||' '||json_extract(item,'$.descricao'))"
for(const c of 'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ')field="replace("+field+",'"+c+"','"+normalize(c)+"')"
const search=number!==null?' WHERE numero = ?':term?' WHERE instr('+field+',?)':''
const values=number!==null?[Number.isSafeInteger(number)?number:0]:term?[normalize(term)]:[]
const rows=await db.prepare('SELECT item FROM achados'+search+' ORDER BY data DESC,numero DESC LIMIT 21 OFFSET ?').bind(...values,offset).all()
const items=rows.results.map(r=>JSON.parse(r.item))
if(items.length<=20&&(number!==null?number===demo.numero:normalize(demo.produto+' '+demo.descricao).includes(normalize(term)))){
const found=await db.prepare("SELECT numero FROM achados WHERE numero=1 OR item LIKE '%/DhI6eQPyMOy/%' LIMIT 1").all()
if(!found.results.length)items.push(demo)
}
return Response.json(items.slice(0,20),{headers:{'Cache-Control':'no-store','X-More':String(items.length>20)}})
}}
async function init(db){
await db.prepare('CREATE TABLE IF NOT EXISTS achados(numero INTEGER PRIMARY KEY,data TEXT,item TEXT)').run()
await db.prepare('CREATE INDEX IF NOT EXISTS recentes ON achados(data DESC,numero DESC)').run()
}
