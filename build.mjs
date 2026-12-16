import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const source = path => readFile(path,'utf8')
const font = async path => 'data:font/woff2;base64,'+(await readFile('node_modules/'+path)).toString('base64')
const still = async name => 'data:image/webp;base64,'+(await readFile('src/'+name+'.webp')).toString('base64')
const {outputFiles:[bundle]}=await build({
  entryPoints:['src/game.js'],bundle:true,minify:true,format:'iife',target:'es2020',write:false,legalComments:'none'
})
const notices=await Promise.all(['three','@fontsource-variable/nunito','@fontsource/noto-sans-tc'].map(async name=>name+'\n'+await source('node_modules/'+name+'/LICENSE')))
const style=(await source('src/game.css'))
  .replace('nunito.woff2',await font('@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2'))
  .replace('islands.woff2',await font('@fontsource/noto-sans-tc/files/noto-sans-tc-chinese-traditional-900-normal.woff2'))
  .replace('wide.webp',await still('wide'))
  .replace('tall.webp',await still('tall'))
const html=(await source('src/template.html'))
  .replace('/* STYLES */',()=>style)
  .replace('/* GAME */',()=>bundle.text.replace(/<\/script/gi,'<\\/script'))
  .replace('<!-- LICENSES -->',()=> '<!--\n'+notices.join('\n')+'\n-->')
await writeFile('index.html',html)
console.log('Built standalone index.html ('+Math.round(Buffer.byteLength(html)/1024)+' KiB)')

