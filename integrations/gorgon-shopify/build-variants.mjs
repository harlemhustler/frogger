import fs from 'node:fs';
const dir=new URL('./',import.meta.url),file=new URL('gorgon-frogger-drive.js',dir);
const core=fs.readFileSync(new URL('color-variants/variants-core.mjs',dir),'utf8').replace(/^export /gm,'');
const browser=fs.readFileSync(new URL('color-variants/variants-browser.mjs',dir),'utf8').replace(/^import .*;\n/,'').replace(/^export /gm,'');
const block='  // BEGIN RECOVERED VARIANTS\n'+core+'\n'+browser+'  // END RECOVERED VARIANTS';
const source=fs.readFileSync(file,'utf8'),built=source.replace(/  \/\/ BEGIN RECOVERED VARIANTS[\s\S]*?  \/\/ END RECOVERED VARIANTS/,block);
if(process.argv.includes('--check')){if(source!==built)throw Error('Embedded Variants differs from recovered owning source; run node build-variants.mjs');}else fs.writeFileSync(file,built);
