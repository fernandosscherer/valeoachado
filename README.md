# Vale o Achado

Catálogo dos vídeos de @valeoachado.dicas. O exemplo #001 usa o [Reel da Mondial](https://www.instagram.com/valeoachado.dicas/reel/DhI6eQPyMOy/) e aguarda o link de afiliado.

## Desenvolvimento

Use Python 3 e Node 24. Execute `python3 build.py && node test.mjs && bash scripts/build.sh`. O Worker em dist/server/index.js precisa de um banco Cloudflare D1 vinculado como DB e de MUSE_TOKEN como segredo no servidor. Não inclua chaves no repositório.

## Publicação

Configure o agente para enviar POST /api/achados com Authorization Bearer e o segredo, Content-Type application/json e os campos de test.mjs após confirmar a publicação. Substitua os dados de teste por valores reais. GET /api/achados lista os produtos. O número identifica o cartão. Envie o mesmo vídeo e número 1 com link de afiliado para substituir a prévia. O preço do exemplo é o da legenda em 19/12/2026. A conexão ao Muse depende de configuração externa.
