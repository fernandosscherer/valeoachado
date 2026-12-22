const search = document.querySelector('#q');
const list = document.querySelector('#list');
const more = document.querySelector('#more');
const status = document.querySelector('#catalog-status');
let offset = Number(list.dataset.initialCount || 0);
let requestId = 0;
let searchTimer;

async function refresh({ reset = true, background = false } = {}) {
  const id = ++requestId;
  const query = new URLSearchParams({offset: reset ? 0 : offset, q: search.value});
  if (!background) more.disabled = true;

  try {
    const response = await fetch('/api/achados?' + query);
    if (!response.ok) throw new Error('Catálogo indisponível');
    const products = await response.json();
    if (id !== requestId) return;

    const template = document.createElement('template');
    template.innerHTML = products.map(renderCard).join('');
    const hasMore = response.headers.get('X-More') === 'true';

    if (reset) {
      if (background && (list.contains(document.activeElement) ||
          (document.activeElement === more && !hasMore))) return;
      if (list.innerHTML !== template.innerHTML) list.replaceChildren(template.content);
      offset = 0;
    } else {
      list.append(template.content);
    }

    offset += products.length;
    more.hidden = !hasMore;
    more.textContent = 'Carregar mais';
    status.textContent = offset === 0 ? 'Nenhum produto encontrado.' : '';
  } catch {
    if (id !== requestId || background) return;
    if (reset) list.replaceChildren();
    more.hidden = false;
    more.textContent = 'Tentar novamente';
    status.textContent = offset ? 'Não foi possível carregar mais produtos.' : 'Erro ao carregar.';
  } finally {
    if (id === requestId && !background) more.disabled = false;
  }
}

more.addEventListener('click', () => refresh({reset: offset === 0}));
search.addEventListener('input', () => {
  requestId++;
  offset = 0;
  more.hidden = true;
  status.textContent = 'Buscando…';
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => refresh(), 220);
});

search.hidden = false;
if (list.hasAttribute('data-initial-count')) {
  more.hidden = list.dataset.hasMore !== 'true';
} else {
  status.textContent = 'Carregando…';
  refresh();
}

setInterval(() => {
  if (!document.hidden && offset <= 20 && !search.value && !more.disabled &&
      !list.contains(document.activeElement)) refresh({background: true});
}, 60_000);
