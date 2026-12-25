import json
s=open('base.html').read().replace('<main>', '''<style>
header{padding:26px 0 54px}header svg{width:54px;height:54px}h1{font-size:34px}main{width:min(540px,92%)}input{width:100%;padding:19px;border-radius:16px;border:1px solid #cadbd8;font:inherit;box-shadow:0 5px 15px #072a3410}section{text-align:left}article{background:white;border:1px solid #dde5e2;border-radius:19px;padding:19px;margin-bottom:15px}article p{line-height:1.45;color:#405956}article b{font-size:23px}article a{background:#ffc400;margin:15px 0 0;font-size:16px}small{font-size:13px}h2{font-size:22px;margin-bottom:8px}h3{margin:10px 0;font-size:20px}section>p{font-size:14px;line-height:1.5}nav{display:flex;justify-content:center;gap:10px}nav a,nav a:first-child{background:none;padding:0;border:none;font-size:0;gap:0}nav{flex-wrap:wrap}nav a:after{display:none}nav a.selfcomp-channel{gap:8px;padding-right:12px;background:#fff;font-size:14px}article img{float:right;width:28%;aspect-ratio:1;object-fit:contain;margin:0 0 10px 14px}article a{clear:both}#list{margin:22px 0}strong{color:#00685e}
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
article .actions .action{display:flex;justify-content:center;align-items:center;gap:5px;flex:1;height:38px;border-radius:10px;font:700 14px Arial;white-space:nowrap;border:0;background:#087943;color:white}
article .actions .reel{background:#ffc400;color:#072a34}
.actions .action:hover{filter:brightness(.95)}
article .actions .unavailable{background:#e8eeec;color:#415d62;font-size:12px;text-align:center}
article .product-name{font-size:15px;font-weight:750;color:#0b3c49;white-space:normal;overflow-wrap:anywhere;line-height:1.3}
article .photo-placeholder{display:grid;place-items:center;min-height:54px;border-radius:8px;background:#eef2f0;color:#415d62;font-size:11px}
#catalog-status:empty{margin:0}
.actions svg{width:16px;height:16px}
@media(max-width:380px){article{grid-template-columns:54px minmax(0,1fr)}.actions{grid-column:1/-1}}
@media(min-width:570px){article{grid-template-columns:66px minmax(0,1fr) 114px}.actions{grid-column:3;flex-direction:column;gap:5px}article .actions .action{flex:auto;height:34px}}
</style><main><input type=search id=q hidden placeholder="Buscar por produto ou número do vídeo" aria-label="Buscar achado">
<section><h2>Achados dos vídeos</h2><p>Links de afiliado · Posso receber comissão pelas compras. Confira o preço atual no Mercado Livre.</p><p id=catalog-status role=status></p><div id=list><!-- catalog --></div><button id=more hidden>Carregar mais</button></section><nav>''').replace('<details>', '</nav><details>')
renderer=open('render-card.js').read().replace('export function renderCard', 'function renderCard', 1)
client=open('catalog-client.js').read()
s=s.replace('</main></html>', '</main><script>\n'+renderer+'\n'+client+'</script></body></html>')
open('worker/index.js','w').write('const page='+json.dumps(s)+';\n'+open('api.js').read())
