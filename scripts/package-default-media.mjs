import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Run after changing default images. Store the optimized bytes in Git so a
// release never depends on the developer's ignored upload directory.
const defaults = JSON.parse(await readFile('src/shared/defaults.json', 'utf8'));
const paths = [...new Set(JSON.stringify(defaults).match(/\/demo-uploads\/[^"\s]+/g))];
const media = {};
for (const path of paths) {
  const bytes = await sharp(`public${path}`).resize({width:960,height:960,fit:'inside',withoutEnlargement:true}).webp({quality:78}).toBuffer();
  media[path] = `data:image/webp;base64,${bytes.toString('base64')}`;
}
await writeFile('src/shared/default-media.json', JSON.stringify(media) + '\n');
console.log(`Packaged ${paths.length} default images.`);
