const fs=require('fs'),cp=require('child_process')
const bin=fs.existsSync('node_modules/.bin/esbuild')?'node_modules/.bin/esbuild':'node_modules/@esbuild/darwin-arm64/bin/esbuild'
const code=cp.execFileSync(bin,['main.js','--bundle','--minify','--legal-comments=inline'],{maxBuffer:5000000}).toString()
const html=fs.readFileSync('shell.html','utf8').replace('/*bundle*/',()=> '/*'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'*/\n'+code)
fs.writeFileSync('index.html',html)
if(process.argv.includes('--standalone')){
 const media=fs.readFileSync('media.js','utf8')+'\n'+fs.readFileSync('wallpapers.js','utf8')
 fs.writeFileSync('standalone.html',html.replace('<script src="wallpapers.js"></script>','').replace('<script src="media.js"></script>',()=>'<script>'+media+'</script>'))
}
