// Run manually with sharp installed. Source artwork stays intact and is excluded from the public build.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const sharp = createRequire(import.meta.url)('sharp');
await mkdir('public/media', {recursive: true});
for (const [src, dst, width, quality] of [
  ['IMG/logo.png','rabbit',104,95],
  ['IMG/invisible-room-logo.png','room-icon',120,90],
  ['IMG/invisible-room-kv.png','room',1440,88],
  ['exhibitions/tgs-2026/cover.jpg','tgs-2026',640,87],
  ['exhibitions/booom-indiefair-2025/cover.jpg','tankaiwan-2025',640,87],
]) {
  await sharp('public/'+src).rotate().resize({width,withoutEnlargement:true})
    .webp({quality,effort:5}).toFile('public/media/'+dst+'.webp');
}
await sharp('public/IMG/logo.png').resize(64,64,{fit:'contain',background:'#fff'}).png().toFile('public/media/favicon.png');
for (const [source, id] of [['invisible-room-kv','invisible-room'],['FightWithKeys','fight-with-keys'],['KeyHero','key-hero']]) {
  await sharp('public/IMG/'+source+'.png').resize(1200,630,{fit:'contain',background:'#fff',kernel:source==='invisible-room-kv'?'lanczos3':'nearest'})
    .jpeg({quality:90}).toFile('public/media/'+id+'-share.jpg');
}

for (const app of ['3533210','2309550','1807150']) {
  for (let n=1; n<=4; n++) {
    const path = 'public/media/' + app + '/' + n;
    await sharp(path+'.jpg').resize({width:1440,withoutEnlargement:true}).webp({quality:88}).toFile(path+'.webp');
    await sharp(path+'.jpg').resize({width:320,withoutEnlargement:true}).webp({quality:80}).toFile(path+'-thumb.webp');
  }
}
