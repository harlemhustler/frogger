import assert from 'node:assert/strict';
import {DEFAULT_COLORS,prepareSelection,renderVariant} from './variants-core.mjs';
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

assert.doesNotThrow(()=>prepareSelection(new Uint8ClampedArray([85,0,85,3]),1,1,{mode:'ink',polarity:'dark'}));
assert.throws(()=>prepareSelection(new Uint8ClampedArray([255,0,0,255]),1,1,{mode:'ink',polarity:'dark'}),/grayscale/);
console.log('PASS alpha-aware Canvas quantization guard still rejects opaque multicolor ink');
