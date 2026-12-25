import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync('web/'+f,'utf8')
writeFileSync('i-tank.html',read('index.html').replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]+>/g,'').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>').replace(/<script src="config.js".*<\/script>/,()=>'<script>\n'+read('config.js')+'\n'+read('game.mjs').replaceAll('export ','')+'\n'+read('app.mjs').replace(/^import .*\n/,'')+'\n</script>'))
