const fs=require('fs'),cp=require('child_process')
const bin=fs.existsSync('node_modules/.bin/esbuild')?'node_modules/.bin/esbuild':'node_modules/@esbuild/darwin-arm64/bin/esbuild'
const code=cp.execFileSync(bin,['main.js','--bundle','--minify','--legal-comments=inline'],{maxBuffer:5000000}).toString()
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=> '/*'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'*/\n'+code))
