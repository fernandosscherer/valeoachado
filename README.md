# Vale o Achado

## Vercel

A página é gerada por npm run build a partir do HTML do Worker versionado. A função GET /api/achados usa data/produtos.json, busca q e offset em lotes de 20. Não exige D1 nem token. A versão Vercel não aceita POST. Para alterar layout, edite build.py ou base.html e execute python3 build.py antes do build. Versione também worker/index.js.

Na Vercel, o primeiro lote já vem no HTML. O mesmo `render-card.js` monta os resultados de busca no navegador. A prévia de compartilhamento usa `social-preview.png`. A tag de `analytics.html` mede `affiliate_click` no título ou botão de compra após o aceite, com o número do achado e a posição do link.

Valide alterações com `python3 build.py`, `npm run build`, `node test.mjs` e `node test-vercel.mjs`.

## Atualização pelo Muse

Após confirmar a publicação, sincronize main e edite somente data/produtos.json. Use o primeiro item como exemplo. Mantenha o número exclusivo e permanente, preço inteiro em centavos, data ISO com fuso, imagem HTTPS do anúncio e URL do vídeo. Preserve o link de afiliado completo. Use null se o link estiver pendente. Rode npm run build e confira o diff antes de commit e push. Confira o deploy e a busca pelo número. Não grave tokens no Git.

## Cloudflare

O caminho anterior permanece separado. api.js e test.mjs são do Worker com D1 e MUSE_TOKEN. Os dados do D1 não são sincronizados com o JSON.
