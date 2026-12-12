'use strict';
// Build the downloadable demo exclusively from reviewed fictional examples.
const fs=require('node:fs'),path=require('node:path');
const read=(name,encoding='utf8')=>fs.readFileSync(path.join(__dirname,'..','public',name),encoding);
const svg=name=>'data:image/svg+xml;base64,'+read(name,'base64');
const css=read('market.css').replace(/url\((fonts\/[^)]+)\)/g,(_,p)=>'url(data:font/woff2;base64,'+read(p,'base64')+')');
const js=read('market.js').replace('src="logo.svg"','src="'+svg('logo.svg')+'"')
  .replace('(!inline?', '(false?');
let html=read('market.html').replace('href="favicon.svg"','href="'+svg('favicon.svg')+'"')
  .replace('<link rel="stylesheet" href="market.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="market-match.js"></script>',()=>'<script>'+read('market-match.js')+'</script>')
  .replace('<script src="market-example.js"></script>',()=>'<script>'+read('market-example.js')+'\n'+read('market-fixtures.js')+'</script>')
  .replace('<script src="market.js"></script>',()=>'<script>'+js+'</script>');
const dir=path.join(__dirname,'..','demo');
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'K-delu-demo.html'),html);
