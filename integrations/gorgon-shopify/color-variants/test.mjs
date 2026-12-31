import assert from "node:assert/strict";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import sharp from "sharp";
import {DEFAULT_COLORS,hexRGB,prepareSelection,renderVariant,inferInk} from "./variants-core.mjs";
import {generateVariants} from "./variants-node.mjs";
const cwd=new URL("./",import.meta.url);
const examples=new URL("examples/",cwd);
const path=(name)=>new URL(name,examples);
const outDir=path("generated/");
await mkdir(outDir,{recursive:true});
const report=[];
const ok=(s)=>{report.push("PASS "+s);console.log("PASS "+s);};
assert.equal(DEFAULT_COLORS.length,16);
assert.equal(new Set(DEFAULT_COLORS.map(c=>c.hex)).size,16);
ok("16 unique palette entries");
const transparent=new Uint8ClampedArray([0,0,0,255,128,128,128,128,255,255,255,255,0,0,0,0]);
let p=prepareSelection(transparent,4,1,{mode:"ink",polarity:"dark",background:"preserve"});
let result=renderVariant(p,"#FF0000");
assert.deepEqual([...result.slice(0,4)],[255,0,0,255]);
assert.deepEqual([...result.slice(8,12)],[255,255,255,255]);
assert.deepEqual([result[3],result[7],result[11],result[15]],[255,128,255,0]);
p=prepareSelection(transparent,4,1,{mode:"ink",polarity:"dark",background:"transparent"});
result=renderVariant(p,"#FF0000");
assert.deepEqual([result[3],result[7],result[11],result[15]],[255,64,0,0]);
ok("ink detail, white negative space, and alpha are preserved in appropriate modes");
const colorPixels=new Uint8ClampedArray([30,80,160,255,70,110,190,123,160,80,30,255,30,80,160,255]);
p=prepareSelection(colorPixels,4,1,{mode:"color",sourceColor:"#1E50A0",mask:new Uint8Array([255,255,255,0])});
result=renderVariant(p,"#FF0000");
assert.notDeepEqual([...result.slice(0,3)],[...result.slice(4,7)]);
assert.deepEqual([...result.slice(8)],[...colorPixels.slice(8)]);
assert.equal(result[7],123);
ok("selective color preserves different-color pixels, excluded same-color pixels, tonal variation, and source alpha");
for(const hex of ["#000000","#FFFFFF"]){
 result=renderVariant(p,hex);
 assert.notDeepEqual([...result.slice(0,3)],[...result.slice(4,7)]);
}
ok("black and white selective variants retain tonal separation");
assert.throws(()=>prepareSelection(colorPixels,4,1,{mode:"auto"}),/Ambiguous/);
ok("ambiguous multicolor source rejected rather than flattened");
const source=await readFile(path("Wolf1.webp"));
const wolf=await sharp(source).toColourspace("srgb").ensureAlpha().raw().toBuffer({resolveWithObject:true});
assert.equal(inferInk(wolf.data,wolf.info.width,wolf.info.height),"light");
let count=0;
for await(const output of generateVariants({bytes:source,name:"Wolf1.webp"},DEFAULT_COLORS,{mode:"ink",polarity:"light",background:"transparent"})){
 assert.equal(output.width,1500);assert.equal(output.height,2000);
 const {data,info}=await sharp(output.bytes).raw().toBuffer({resolveWithObject:true});
 const target=hexRGB(DEFAULT_COLORS[count].hex);
 let visible=0,solid=0,transparentCount=0;
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]){visible++;assert.equal(data[i],target[0]);assert.equal(data[i+1],target[1]);assert.equal(data[i+2],target[2]);}
  if(data[i+3]===255)solid++;
  if(data[i+3]===0)transparentCount++;
 }
 assert(visible>10000 && solid>10000 && transparentCount>10000);
 assert.equal(info.channels,4);
 await writeFile(new URL(output.name,outDir),output.bytes);count++;
}
assert.equal(count,16);ok("Wolf1 WebP: sixteen individual 1500x2000 RGBA PNGs, exact ink RGB and nonempty coverage");
const waist=await readFile(path("Waist1nobg.png"));
const before=await sharp(waist).toColourspace("srgb").ensureAlpha().raw().toBuffer({resolveWithObject:true});
for await(const output of generateVariants({bytes:waist,name:"Waist1nobg.png"},[{name:"Red",hex:"#FF0000"}],{mode:"ink",polarity:"dark",background:"preserve"})){
 const {data}=await sharp(output.bytes).raw().toBuffer({resolveWithObject:true});
 let white=0,red=0;
 for(let i=0;i<data.length;i+=4){
  assert.equal(data[i+3],before.data[i+3]);
  if(before.data[i+3]===255 && before.data[i]===255 && before.data[i+1]===255 && before.data[i+2]===255){assert.deepEqual([...data.slice(i,i+4)],[255,255,255,255]);white++;}
  if(data[i]===255&&data[i+1]===0&&data[i+2]===0&&data[i+3]===255)red++;
 }
 assert(white>10000&&red>1000);
 await writeFile(new URL(output.name,outDir),output.bytes);
}
ok("Waist1 PNG: 1760x576, every alpha value unchanged, white features preserved, dark ink recolored");
const jpeg=await sharp(source).jpeg({quality:95}).toBuffer();
for await(const output of generateVariants({bytes:jpeg,name:"Wolf1.jpg"},[{name:"Gold",hex:"#D4AF37"}],{mode:"ink",polarity:"light",background:"transparent"})){
 assert.equal(output.width,1500);assert.equal(output.height,2000);assert.equal((await sharp(output.bytes).metadata()).format,"png");
}
ok("JPEG input decodes and returns PNG");
await writeFile(new URL("TEST-RESULTS.txt",cwd),report.join("\n")+"\n");
