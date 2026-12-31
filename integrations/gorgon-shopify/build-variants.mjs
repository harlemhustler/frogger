import fs from 'node:fs';
const read=url=>fs.readFileSync(url,'utf8').replace(/\r\n/g,'\n');
const dir=new URL('./',import.meta.url),file=new URL('gorgon-frogger-drive.js',dir);
const core=read(new URL('color-variants/variants-core.mjs',dir)).replace(/^export /gm,'');
const browser=read(new URL('color-variants/variants-browser.mjs',dir)).replace(/^import .*;\n/,'').replace(/^export /gm,'');
const block='  // BEGIN RECOVERED VARIANTS\n'+core+'\n'+browser+'  // END RECOVERED VARIANTS';
const source=read(file),built=source.replace(/  \/\/ BEGIN RECOVERED VARIANTS[\s\S]*?  \/\/ END RECOVERED VARIANTS/,block);
if(process.argv.includes('--check')){if(source!==built)throw Error('Embedded Variants differs from recovered owning source; run node build-variants.mjs');}else fs.writeFileSync(file,built);
