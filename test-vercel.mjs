import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import handler, {catalog, PAGE_SIZE} from './api/achados.js'
import {renderCard} from './render-card.js'

function search(term) {
  const request = {method: 'GET', url: '/api/achados?' + new URLSearchParams({q: term})}
  const response = {
    setHeader() {},
    status(code) {
      assert.equal(code, 200)
      return this
    },
    json: products => products
  }
  return handler(request, response).map(product => product.numero)
}

for (const term of ['003', '#003', '3']) assert.deepEqual(search(term), [3])
for (const term of ['013', '#013', '13']) assert.deepEqual(search(term), [13])
assert.deepEqual(search('CéraVe'), [12])
assert.deepEqual(search('#999999'), [])
assert.equal(search('').length, Math.min(catalog.length, PAGE_SIZE))

const html = readFileSync('public/index.html', 'utf8')
assert.equal((html.split('<script>')[0].match(/<article data-product-id=/g) || []).length, Math.min(catalog.length, PAGE_SIZE))
assert.match(html, /og:image.+social-preview\.png/)
assert.match(renderCard({...catalog[0], imagem: null}), /Sem foto/)
const unavailable = renderCard({...catalog[0], link: null})
assert.match(unavailable, /Link indisponível/)
assert.doesNotMatch(unavailable, /data-affiliate/)
assert.match(renderCard({...catalog[0], produto: '<Ideal & barato>'}), /&lt;Ideal &amp; barato&gt;/)

const analytics = readFileSync('analytics.html', 'utf8').split('<script>')[1].split('</script>')[0]
const preferenceKey = 'valeoachado-analytics'
const preferences = new Map()
const storage = {getItem: key => preferences.get(key), setItem: (key, value) => preferences.set(key, value)}

function openTab() {
  const buttons = {}
  const windowEvents = {}
  const documentEvents = {}
  const tags = []
  const window = {addEventListener: (name, callback) => { windowEvents[name] = callback }}
  const location = {hostname: 'valeoachado.vercel.app', reload() { this.reloaded = true }}
  const document = {
    getElementById(id) {
      return buttons[id] ||= {addEventListener: (_, action) => { buttons[id].click = action }}
    },
    addEventListener: (name, callback) => { documentEvents[name] = callback },
    createElement: () => ({}),
    head: {append: tag => tags.push(tag)}
  }
  runInNewContext(analytics, {location, window, document, localStorage: storage})
  return {buttons, window, windowEvents, documentEvents, tags, location}
}

function clickBuy(tab, position) {
  const link = {dataset: {affiliate: position}, closest: () => ({dataset: {productId: '13'}})}
  tab.documentEvents.click({type: 'click', target: {closest: () => link}})
}

const first = openTab()
clickBuy(first, 'buy_button')
assert.equal(first.tags.length, 0)
assert.equal(first.window.dataLayer, undefined)

first.buttons['analytics-allow'].click()
clickBuy(first, 'buy_button')
clickBuy(first, 'product_title')
assert.equal(first.tags.length, 1)
const events = () => first.window.dataLayer.filter(command => command[0] === 'event')
assert.equal(events().length, 2)
assert.equal(events()[0][1], 'affiliate_click')
assert.equal(events()[0][2].product_id, '13')
assert.equal(events()[1][2].link_position, 'product_title')

const second = openTab()
assert.equal(second.tags.length, 1)
second.buttons['analytics-deny'].click()
first.windowEvents.storage({storageArea: storage, key: preferenceKey})
clickBuy(first, 'buy_button')
assert.equal(events().length, 2)
assert.equal(first.window['ga-disable-G-DSRGQ3XLP0'], true)
assert.equal(second.window['ga-disable-G-DSRGQ3XLP0'], true)
assert.equal(openTab().tags.length, 0)

first.buttons['analytics-allow'].click()
assert.equal(first.location.reloaded, true)
assert.equal(openTab().tags.length, 1)
console.log('Busca exata, catálogo estático, cliques afiliados e consentimento entre abas: OK')

const searchInput = {value: '', addEventListener() {}}
const pagination = {addEventListener() {}}
const catalogStatus = {}
const firstCard = {}
const initialMarkup = renderCard(catalog[0])
let replacements = 0
let finishRequest
let timer
const list = {
  dataset: {initialCount: '1', hasMore: 'false'},
  innerHTML: initialMarkup,
  hasAttribute: () => true,
  contains: element => element === firstCard,
  replaceChildren: () => { replacements++ }
}
const view = {
  activeElement: searchInput,
  querySelector: id => ({'#q': searchInput, '#list': list, '#more': pagination, '#catalog-status': catalogStatus})[id],
  createElement: () => ({content: {}})
}

runInNewContext(readFileSync('catalog-client.js', 'utf8'), {
  document: view,
  URLSearchParams,
  renderCard,
  fetch: () => new Promise(resolve => { finishRequest = resolve }),
  setInterval: callback => { timer = callback }
})
assert.equal(finishRequest, undefined, 'o primeiro carregamento usa o HTML estático')
timer()
view.activeElement = firstCard
finishRequest({ok: true, json: async () => [{...catalog[0], descricao: 'Atualizado'}], headers: {get: () => 'false'}})
await new Promise(setImmediate)
assert.equal(replacements, 0, 'a atualização preserva o card que recebeu foco durante a requisição')

view.activeElement = searchInput
timer()
finishRequest({ok: true, json: async () => [catalog[0]], headers: {get: () => 'false'}})
await new Promise(setImmediate)
assert.equal(replacements, 0, 'dados iguais preservam o DOM')

timer()
finishRequest({ok: true, json: async () => [{...catalog[0], descricao: 'Atualizado'}], headers: {get: () => 'false'}})
await new Promise(setImmediate)
assert.equal(replacements, 1, 'novos dados atualizam o catálogo quando não há card focado')
console.log('Atualização em segundo plano e preservação de foco: OK')
