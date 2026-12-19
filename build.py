import json
s=open('base.html').read().replace('<main>', '''<style>
header{padding:26px 0 54px}header svg{width:54px;height:54px}h1{font-size:34px}main{width:min(540px,92%)}input{width:100%;padding:19px;border-radius:16px;border:1px solid #cadbd8;font:inherit;box-shadow:0 5px 15px #072a3410}section{text-align:left}article{background:white;border:1px solid #dde5e2;border-radius:19px;padding:19px;margin-bottom:15px}article p{line-height:1.45;color:#405956}article b{font-size:23px}article a{background:#ffc400;margin:15px 0 0;font-size:16px}small{font-size:13px}h2{font-size:22px;margin-bottom:8px}h3{margin:10px 0;font-size:20px}section>p{font-size:14px;line-height:1.5}nav{display:flex;justify-content:center;gap:10px}nav a,nav a:first-child{background:none;padding:0;border:none;font-size:0;gap:0}nav a:after{display:none}article img{float:right;width:28%;aspect-ratio:1;object-fit:contain;margin:0 0 10px 14px}article a{clear:both}#list{margin:22px 0}strong{color:#00685e}
</style><main><input type=search id=q placeholder="Buscar por produto ou número do vídeo" aria-label="Buscar achado">
<section><h2>Achados dos vídeos</h2><p>Links de afiliado · Posso receber comissão pelas compras. Confira o preço atual no Mercado Livre.</p><div id=list aria-live=polite>Carregando…</div></section><nav>''').replace('<details>', '</nav><details>')
s=s.replace('Instagram</a>', 'Instagram</a>').replace('<a href=', '<a href=')
s+='''<script>
const q=document.querySelector('#q'),list=document.querySelector('#list')
let items=[]
function draw(){
const norm=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()
const term=norm(q.value.trim()).replace(/^#0*/,'')
list.replaceChildren()
for(const p of items){
if(!norm([p.numero,p.produto,p.descricao].join(' ')).includes(term))continue
const card=document.createElement('article')
function add(tag,t){let e=document.createElement(tag);e.textContent=t;card.append(e);return e}
if(p.imagem){const img=add('img','');img.alt=p.produto;img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();img.src=p.imagem}
add('strong','ACHADO #'+String(p.numero).padStart(3,'0'))
add('h3',p.produto);add('p',p.descricao)
add('b',(p.centavos/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}))
add('small',(p.video.includes('/DhI6eQPyMOy/')?' no Pix':'')+' · Preço de '+new Date(p.publicado).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}))
if(p.video.includes('/DhI6eQPyMOy/')){
add('strong',' · Super Achado · 9,2/10')
}
if(p.link){
const a=add('a','Ver no Mercado Livre');a.href=p.link;a.rel='sponsored noopener';a.target='_blank'
}else add('p','Link de afiliado em breve.')
const v=add('a','Assistir ao vídeo');v.href=p.video;v.target='_blank';v.rel='noopener'
if(p.link)v.style.background='#eef6f5'
list.append(card)
}
if(!list.children.length)list.textContent=items.length?'Nenhum resultado. Tente outro nome ou número.':'O primeiro achado ainda não foi publicado.'
}
q.oninput=draw
async function refresh(){try{let r=await fetch('/api/achados');if(!r.ok)throw Error();items=await r.json();draw()}catch{list.textContent='Não foi possível carregar os produtos. Tente novamente em instantes.'}}
refresh();setInterval(refresh,60000)
</script>'''
open('worker/index.js','w').write('const page='+json.dumps(s)+';\n'+open('api.js').read())
