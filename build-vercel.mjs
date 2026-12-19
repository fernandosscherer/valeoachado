import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {catalog} from './api/achados.js'
const source=readFileSync('worker/index.js','utf8')
const html=JSON.parse(source.split('\n')[0].slice('const page='.length,-1))
if(!html.includes('/api/achados')) throw Error('Página inválida')
mkdirSync('public',{recursive:true})
writeFileSync('public/index.html',html)
console.log('Produtos:',catalog.length)
