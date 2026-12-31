import {prepareSelection,renderVariant,variantFilename,validateColors,DEFAULT_COLORS} from "./variants-core.mjs";
// Each yield is one PNG File. The existing caller owns progress, save, and chain.
export async function* generateVariants(sourceFile,colors=DEFAULT_COLORS,selection={}) {
 validateColors(colors);
 // use browser decoder for PNG/JPEG/WebP (static inputs only).
 const bitmap=await createImageBitmap(sourceFile,{imageOrientation:"from-image"});
 let canvas;
 try {
  const {width,height}=bitmap;
  if(width*height>16e6)throw new Error("Image exceeds 16 megapixels");
  canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true,colorSpace:"srgb"});
  if(!ctx)throw new Error("Canvas unavailable");
  ctx.drawImage(bitmap,0,0);
  const plan=prepareSelection(ctx.getImageData(0,0,width,height).data,width,height,selection);
  for(const color of colors){
   ctx.putImageData(new ImageData(renderVariant(plan,color.hex),width,height),0,0);
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG encoding failed")),"image/png"));
   yield new File([blob],variantFilename(sourceFile.name??"image",color),{type:"image/png"});
  }
 } finally {bitmap.close();if(canvas)canvas.width=canvas.height=0;}
}
