// Tested server adapter. npm install sharp
import sharp from "sharp";
import {prepareSelection,renderVariant,variantFilename,validateColors,DEFAULT_COLORS} from "./variants-core.mjs";
export async function* generateVariants({bytes,name},colors=DEFAULT_COLORS,selection={}) {
 validateColors(colors);
 const encoder=sharp(bytes,{limitInputPixels:24e6,failOn:"error"});
 const meta=await encoder.metadata();
 if(!["png","jpeg","webp"].includes(meta.format)||(meta.pages??1)>1)throw new Error("Expected a static PNG, JPEG or WebP.");
 const {data,info}=await encoder.rotate().toColourspace("srgb").ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const plan=prepareSelection(data,info.width,info.height,selection);
 for(const color of colors){
  const rgba=renderVariant(plan,color.hex);
  const bytes=await sharp(Buffer.from(rgba.buffer,rgba.byteOffset,rgba.byteLength),{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
  yield {name:variantFilename(name,color),type:"image/png",bytes,width:info.width,height:info.height};
 }
}
