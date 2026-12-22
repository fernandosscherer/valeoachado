export function renderCard(product) {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const name = escape(product.produto);
  const description = escape(product.descricao);
  const number = String(product.numero).padStart(3, '0');
  const video = escape(product.video);
  const affiliate = product.link ? escape(product.link) : '';
  const instagram = new URL(product.video).hostname.endsWith('instagram.com');
  const demo = product.video.includes('/DhI6eQPyMOy/');
  const price = (product.centavos / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
  const date = new Date(product.publicado).toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo', year: '2-digit', month: '2-digit', day: '2-digit'
  });
  const instagramIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.6"/><circle cx="18" cy="6" r=".6"/></svg>';
  const photo = product.imagem
    ? `<img src="${escape(product.imagem)}" alt="${demo ? 'Foto ilustrativa' : ''}" width="66" height="66" loading="lazy" referrerpolicy="no-referrer">`
    : '<span class="photo-placeholder" aria-hidden="true">Sem foto</span>';

  return `<article data-product-id="${product.numero}">
    <a class="thumb" href="${video}" aria-label="Assistir ao vídeo de ${name}">${photo}<em>#${number}</em></a>
    <a class="product" href="${affiliate || video}" ${affiliate ? 'rel="sponsored" data-affiliate="product_title"' : ''} title="${name} · ${description}${demo ? ' · 9,2 de 10 · Super Achado' : ''}">
      <span class="product-name">${name}</span><span>${description}</span>
      <b>${price}${demo ? ' Pix' : ''}<small> · ${date}</small></b>
    </a>
    <div class="actions">
      <a class="action reel" href="${video}" target="_blank" rel="noopener" aria-label="${instagram ? 'Ver no Instagram' : 'Assistir ao vídeo'}: ${name}">${instagram ? instagramIcon + 'Ver Reel' : 'Ver vídeo'}</a>
      ${affiliate
        ? `<a class="action" data-affiliate="buy_button" href="${affiliate}" target="_blank" rel="sponsored noopener" aria-label="Comprar ${name} no Mercado Livre">Comprar</a>`
        : '<span class="action unavailable">Link indisponível</span>'}
    </div>
  </article>`;
}
