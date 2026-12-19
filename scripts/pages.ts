import {mkdir,writeFile,readFile,copyFile,cp} from 'node:fs/promises';
import {DEFAULT_GAMES} from '../src/data/defaultGames';
import {metadata,pathFor} from '../src/utils/routes';

// GitHub Pages needs a real document for each shared URL.
const template = await readFile('dist/index.html','utf8');
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
for(const game of DEFAULT_GAMES) {
  const meta=metadata(game.id,'zh');
  let html=template.replace(/<title>.*?<\/title>/,'<title>'+escape(meta.title)+'</title>')
    .replace(/(name="description" content=")[^"]*"/,'$1'+escape(meta.description)+'"')
    .replace(/(rel="canonical" href=")[^"]*"/,'$1'+meta.url+'"');
  for(const key of ['title','description','image','url'] as const) {
    html=html.replace(new RegExp('(property="og:'+key+'" content=")[^"]*"'),'$1'+escape(meta[key])+'"');
  }
  const dir='dist'+pathFor(game.id);
  await mkdir(dir,{recursive:true});
  await writeFile(dir+'index.html',html);
}
await cp('public','dist',{recursive:true,filter:src=>{
  const file=src.replaceAll('\\','/');
  return !/\/IMG\/(invisible-room-(kv|logo)\.png|long-wait\.jpg|jiudengle\.jpg)$/.test(file)
    && !/\/media\/\d+\/\d+\.jpg$/.test(file);
}});
await copyFile('CNAME','dist/CNAME');
await writeFile('dist/.nojekyll','');
