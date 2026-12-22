import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {catalog, PAGE_SIZE} from './api/achados.js'
import {renderCard} from './render-card.js'

const source = readFileSync('worker/index.js', 'utf8')
const html = JSON.parse(source.split('\n')[0].slice('const page='.length, -1))
const emptyCatalog = '<div id=list><!-- catalog --></div>'
if (!html.includes(emptyCatalog) || !html.includes('</footer>')) {
  throw new Error('Modelo da página inválido')
}

const initialProducts = catalog.slice(0, PAGE_SIZE)
const cards = initialProducts.map(renderCard).join('')
const analytics = readFileSync('analytics.html', 'utf8')
const page = html
  .replace(emptyCatalog, () => `<div id="list" data-initial-count="${initialProducts.length}" data-has-more="${catalog.length > PAGE_SIZE}">${cards}</div>`)
  .replace('</footer>', () => analytics + '</footer>')

mkdirSync('public', {recursive: true})
writeFileSync('public/index.html', page)
copyFileSync('social-preview.png', 'public/social-preview.png')
console.log('Produtos:', catalog.length)
