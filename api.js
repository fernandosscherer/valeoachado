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
const rows=await db.prepare('SELECT item FROM achados ORDER BY data DESC,numero DESC').all()
const items=rows.results.map(r=>JSON.parse(r.item)); if(!items.some(i=>i.numero===1||i.video.includes('/DhI6eQPyMOy/')))items.push({numero:1,produto:'Air Fryer Mondial 4 L',descricao:'Para preparar frango crocante em porções para duas ou três pessoas.',centavos:24291,publicado:'2026-12-19T12:00:00Z',video:'https://www.instagram.com/valeoachado.dicas/reel/DhI6eQPyMOy/'});return Response.json(items,{headers:{'Cache-Control':'no-store'}})
}}
function init(db){return db.prepare('CREATE TABLE IF NOT EXISTS achados(numero INTEGER PRIMARY KEY,data TEXT,item TEXT)').run()}
