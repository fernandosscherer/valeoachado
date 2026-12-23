import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(process.cwd()+'/data/produtos.json','utf8'))
const ids=new Set()
function safe(value,domains){
  const u=new URL(value)
  return u.protocol==='https:' && !u.username && !u.password && !u.port &&
    domains.some(d=>u.hostname===d||u.hostname.endsWith('.'+d))
}
for(const p of catalog){
  if(!Number.isSafeInteger(p.numero)||p.numero<1||ids.has(p.numero)||
    ![p.produto,p.descricao].every(v=>typeof v==='string'&&v.trim())||
    !Number.isSafeInteger(p.centavos)||p.centavos<1||!Number.isFinite(Date.parse(p.publicado))||
    !safe(p.video,['instagram.com','youtube.com','youtu.be','tiktok.com'])||
    (p.link&&!safe(p.link,['mercadolivre.com.br','mercadolivre.com','mercadolibre.com','meli.la']))||
    (p.imagem&&!safe(p.imagem,['mlstatic.com','vtexassets.com','raw.githubusercontent.com'])))
    throw Error('Verifique o achado '+p.numero)
  ids.add(p.numero)
}
catalog.sort((a,b)=>Date.parse(b.publicado)-Date.parse(a.publicado)||b.numero-a.numero)
export {catalog}
export const PAGE_SIZE = 20
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const keys=catalog.map(p=>norm([p.produto,p.descricao].join(' ')))
export default function handler(req,res){
  if(req.method!=='GET') {res.setHeader('Allow','GET');return res.status(405).end()}
  const query=new URL(req.url,'https://localhost').searchParams
  const term=norm((query.get('q')||'').trim().slice(0,100))
  const offset=Math.max(0,parseInt(query.get('offset'),10)||0)
  const number = /^#?\d+$/.test(term) ? Number(term.replace(/^#/, '')) : null
  const items = number !== null
    ? catalog.filter(product => product.numero === number)
    : term ? catalog.filter((_, i) => keys[i].includes(term)) : catalog
  res.setHeader('X-More',String(items.length>offset+PAGE_SIZE))
  res.setHeader('Cache-Control','no-cache')
  return res.status(200).json(items.slice(offset,offset+PAGE_SIZE))
}
