import {stripTypeScriptTypes} from 'node:module'
import fs from 'node:fs'
import crypto from 'node:crypto'
const src=['world','state','ui','controls'].map(n=>fs.readFileSync('src/'+n+'.ts','utf8')).join('\n')
fs.copyFileSync('src/index.html','dist/index.html')
fs.writeFileSync('dist/game.js',"'use strict';\n"+stripTypeScriptTypes(src))
const cache=['./',...fs.readdirSync('dist').filter(x=>x!=='sw.js').map(n=>'./'+n)]
const ver=crypto.createHash('sha256')
for(let file of cache.slice(1))ver.update(fs.readFileSync('dist/'+file))
fs.writeFileSync('dist/sw.js',"const VERSION='ekumi-"+ver.digest('hex').slice(0,12)+"',FILES="+JSON.stringify(cache)+";\n"+fs.readFileSync('src/sw.js','utf8'))

