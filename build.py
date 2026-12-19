import json
s=open('base.html').read().replace('<main>', '''<style>
header{padding:26px 0 54px}header svg{width:54px;height:54px}h1{font-size:34px}main{width:min(540px,92%)}input{width:100%;padding:19px;border-radius:16px;border:1px solid #cadbd8;font:inherit;box-shadow:0 5px 15px #072a3410}section{text-align:left}article{background:white;border:1px solid #dde5e2;border-radius:19px;padding:19px;margin-bottom:15px}article p{line-height:1.45;color:#405956}article b{font-size:23px}article a{background:#ffc400;margin:15px 0 0;font-size:16px}small{font-size:13px}h2{font-size:22px;margin-bottom:8px}h3{margin:10px 0;font-size:20px}section>p{font-size:14px;line-height:1.5}nav{display:flex;justify-content:center;gap:10px}nav a,nav a:first-child{background:none;padding:0;border:none;font-size:0;gap:0}nav a:after{display:none}article img{float:right;width:28%;aspect-ratio:1;object-fit:contain;margin:0 0 10px 14px}article a{clear:both}#list{margin:22px 0}strong{color:#00685e}
header{padding:15px 0 37px}header svg{width:38px;height:38px}h1{font-size:28px;margin:2px}header p{font-size:14px}input{position:sticky;top:5px;z-index:2;background:white;padding:14px}
#list{background:white;border-radius:16px;margin:14px 0;overflow:hidden}
article{display:grid;grid-template-columns:66px minmax(0,1fr) 42px;gap:10px;align-items:center;margin:0;padding:10px;border:0;border-bottom:1px solid #e5ecea;border-radius:0}
article img{width:66px;height:66px;float:none;margin:0;object-fit:contain}
article a,article a:first-child{display:block;box-shadow:none;background:none;border:none;border-radius:8px;padding:0;margin:0;font-size:15px;min-width:0}
article a:after{display:none}article a:hover{transform:none;box-shadow:none}article:hover{background:#f3faf8}
article span,article b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:22px;font-size:15px}
article span{font-weight:400;color:#47615f;font-size:13px}article b{color:#00685e}article small{font-size:11px;color:#47615f;font-weight:400}
article .go{background:#ffc400;line-height:42px;text-align:center;font-size:18px;border-radius:50%}
.thumb{position:relative;text-align:center}.thumb em{position:absolute;bottom:0;left:0;background:#0b3c49;color:white;padding:2px 5px;font: bold 10px Arial;border-radius:5px}
#more{border:none;border-radius:10px;padding:13px;width:100%;background:#0b3c49;color:white;cursor:pointer;font-weight:bold}
@media(max-width:380px){article{grid-template-columns:54px minmax(0,1fr) 38px;gap:6px;padding:8px}article img{width:54px;height:54px}article b{font-size:13px}}
article{grid-template-columns:66px minmax(0,1fr);row-gap:6px}
.actions{grid-column:2;display:flex;gap:7px}
article .actions .action{display:flex;justify-content:center;align-items:center;gap:5px;flex:1;height:38px;border-radius:10px;font:700 14px Arial;white-space:nowrap;border:0;background:#ffc400;color:#072a34}
article .actions .reel{background:#0b3c49;color:white}
.actions .action:hover{filter:brightness(.95)}
article .actions button.action:disabled{background:#f9e6a3;color:#675219;cursor:not-allowed}
.actions svg{width:16px;height:16px}
@media(max-width:380px){article{grid-template-columns:54px minmax(0,1fr)}.actions{grid-column:1/-1}}
@media(min-width:570px){article{grid-template-columns:66px minmax(0,1fr) 114px}.actions{grid-column:3;flex-direction:column;gap:5px}article .actions .action{flex:auto;height:34px}}
</style><main><input type=search id=q placeholder="Buscar por produto ou número do vídeo" aria-label="Buscar achado">
<section><h2>Achados dos vídeos</h2><p>Links de afiliado · Posso receber comissão pelas compras. Confira o preço atual no Mercado Livre.</p><div id=list aria-live=polite>Carregando…</div><button id=more hidden>Carregar mais</button></section><nav>''').replace('<details>', '</nav><details>')
s=s.replace('Instagram</a>', 'Instagram</a>').replace('<a href=', '<a href=')
s+='''<script>
const q=document.querySelector('#q'),list=document.querySelector('#list')
const more=document.querySelector('#more')
let offset=0,seq=0,timer
function render(p){
const card=document.createElement('article')
function el(parent,tag,text=''){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
const pic=el(card,'a');pic.className='thumb';pic.href=p.video;pic.ariaLabel='Assistir ao vídeo de '+p.produto
const demo=p.video.includes('/DhI6eQPyMOy/')
const img=el(pic,'img');img.alt=demo?'Foto ilustrativa':p.produto;img.loading='lazy';img.referrerPolicy='no-referrer'
if(p.imagem)img.src=p.imagem
el(pic,'em','#'+String(p.numero).padStart(3,'0'))
const data=el(card,'a');data.href=p.link||p.video;data.rel='sponsored noopener'
el(data,'span',p.produto).style.cssText='font-size:15px;font-weight:750;color:#0b3c49'
el(data,'span',p.descricao)
const price=el(data,'b',(p.centavos/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+(demo?' Pix':''))
el(price,'small',' · '+new Date(p.publicado).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo',year:'2-digit',month:'2-digit',day:'2-digit'}))
data.title=p.produto+' · '+p.descricao
if(demo) data.title+=' · 9,2 de 10 · Super Achado';
const actions=el(card,'div');actions.className='actions'
const buy=el(actions,p.link?'a':'button','Comprar');buy.className='action'
if(p.link){buy.href=p.link;buy.target='_blank';buy.rel='sponsored noopener';buy.ariaLabel='Comprar '+p.produto+' no Mercado Livre'}
else{buy.disabled=true;buy.title='Comprar · link de afiliado pendente';buy.textContent='Comprar';buy.ariaLabel='Comprar em breve';buy.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>')}
const insta=new URL(p.video).hostname.endsWith('instagram.com')
const reel=el(actions,'a',insta?'Ver Reel':'Ver vídeo');reel.className='action reel';reel.href=p.video;reel.target='_blank';reel.rel='noopener';reel.ariaLabel=(insta?'Ver no Instagram: ':'Assistir ao vídeo: ')+p.produto
if(insta)reel.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.6"/><circle cx="18" cy="6" r=".6"/></svg>')
list.append(card)
}
async function refresh(reset=true){
const id=++seq
more.disabled=true
try{
const r=await fetch('/api/achados?offset='+(reset?0:offset)+'&q='+encodeURIComponent(q.value))
if(!r.ok)throw Error()
const rows=await r.json()
if(id!==seq)return
if(reset){list.replaceChildren();offset=0}
rows.forEach(render);offset+=rows.length
if(!offset)list.textContent='Nenhum produto encontrado.'
more.hidden=r.headers.get('X-More')!=='true'
more.textContent='Carregar mais'
}catch{if(id===seq){more.hidden=false;more.textContent='Tentar novamente';if(!offset)list.textContent='Erro ao carregar.'}}
finally{if(id===seq)more.disabled=false}
}
more.onclick=()=>refresh(offset===0)
q.oninput=()=>{seq++;offset=0;more.hidden=true;clearTimeout(timer);timer=setTimeout(()=>refresh(),220)}
refresh();setInterval(()=>{if(!document.hidden&&offset<=20&&!q.value&&!more.disabled)refresh()},60000)
</script>'''
open('worker/index.js','w').write('const page='+json.dumps(s)+';\n'+open('api.js').read())
