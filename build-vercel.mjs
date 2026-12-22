import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {catalog} from './api/achados.js'
const source=readFileSync('worker/index.js','utf8')
const html=JSON.parse(source.split('\n')[0].slice('const page='.length,-1))
if(!html.includes('/api/achados')) throw Error('Página inválida')
const analytics = readFileSync('analytics.html', 'utf8')
if (!html.includes('</footer>')) throw Error('Rodapé ausente')
const page = html.replace('</footer>', analytics + '</footer>')
mkdirSync('public',{recursive:true})
writeFileSync('public/index.html', page)
console.log('Produtos:',catalog.length)
