// Pure RGBA processing. No DOM, dependencies, credentials, or model assets.
export const DEFAULT_COLORS = Object.freeze([
 ["Baby Blue","#89CFF0"],["Black","#000000"],["Burnt Brown","#8B5A2B"],
 ["Burnt Orange","#EB9F34"],["Deep Moss Green","#4B6F44"],["Deep Purple","#6A4E82"],
 ["Gold","#D4AF37"],["Grey","#808080"],["Lavender","#B59BC0"],
 ["Navy Blue","#000080"],["Pink","#FFC0CB"],["Red","#FF0000"],
 ["Soft Olive","#A8C57E"],["Teal","#008080"],["White","#FFFFFF"],["Yellow","#FFFF00"]
].map(([name,hex])=>Object.freeze({name,hex})));
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
export function hexRGB(hex) {
 if(typeof hex!=="string" || !/^#[0-9a-f]{6}$/i.test(hex)) throw new TypeError("Expected #RRGGBB");
 return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
}
const lum=(r,g,b)=>(299*r+587*g+114*b)/255000;
function hsl(r,g,b) {
 r/=255;g/=255;b/=255;
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 if(!d) return [0,0,l];
 const s=d/(1-Math.abs(2*l-1));
 let h=max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4;
 return [((h*60+360)%360),s,l];
}
const smooth=(v)=>{v=clamp(v);return v*v*(3-2*v);};
const within=(d,full,fade)=>1-smooth((d-full)/Math.max(fade,1e-6));
function validate(rgba,w,h) {
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>24e6 ||
    !(rgba instanceof Uint8Array||rgba instanceof Uint8ClampedArray)||rgba.length!==4*w*h)
   throw new RangeError("Expected RGBA8 and dimensions up to 24 megapixels");
}
// Conservative helper for opaque, high-contrast grayscale graphics only.
// It cannot infer semantic intent; ambiguous art must use explicit selection.
export function inferInk(rgba,w,h) {
 validate(rgba,w,h);
 let visible=0,neutral=0,extreme=0,black=0,white=0,edge=0,edgeBlack=0,edgeWhite=0,transparent=0;
 for(let p=0;p<w*h;p++){
  let i=p*4,a=rgba[i+3]; if(a!==255)transparent++; if(!a)continue;
  let r=rgba[i],g=rgba[i+1],b=rgba[i+2],l=lum(r,g,b);
  visible++; if(Math.max(r,g,b)-Math.min(r,g,b)<=12)neutral++;
  if(l<=.08){black++;extreme++;} if(l>=.92){white++;extreme++;}
  let x=p%w,y=Math.floor(p/w);
  if(x===0||x===w-1||y===0||y===h-1){edge++;if(l<=.08)edgeBlack++;if(l>=.92)edgeWhite++;}
 }
 if(!visible||neutral/visible<.99||extreme/visible<.8)throw new Error("Ambiguous source: specify target color or region mask.");
 if(transparent){
  if(black/visible>.95)return "dark";
  if(white/visible>.95)return "light";
  throw new Error("Transparent mixed-tone art: specify ink polarity or region.");
 }
 if(Math.min(black,white)/visible<.005)throw new Error("No distinct ink and matte found.");
 if(edgeWhite/edge>.95)return "dark";
 if(edgeBlack/edge>.95)return "light";
 throw new Error("Ambiguous matte: specify ink polarity or target color.");
}
// Prepare immutable selection and tone information once per source.
// mask: width*height bytes, 0 outside, 255 inside, feathered values allowed.
export function prepareSelection(rgba,width,height,options={}) {
 validate(rgba,width,height);
 const source=new Uint8ClampedArray(rgba);
 const {mask}=options;
 if(mask!=null && (!(mask instanceof Uint8Array||mask instanceof Uint8ClampedArray)||mask.length!==width*height))
   throw new TypeError("Mask must be one byte per source pixel");
 const mode=options.mode??"auto";
 if(!["auto","ink","color","region"].includes(mode))throw new Error("Unknown selection mode");
 if(mode==="auto"&&mask)throw new Error("Use explicit selection mode with a mask");
 const m=mode==="auto"?"ink":mode;
 const polarity=mode==="auto"?inferInk(source,width,height):options.polarity;
 const background=options.background??"preserve";
 if(m==="ink"&&!["dark","light"].includes(polarity))throw new Error("Ink polarity required");
 if(!["preserve","transparent","white","black"].includes(background))throw new Error("Invalid background");
 if(m!=="ink"&&background!=="preserve")throw new Error("Only ink mode can change the matte");
 if(m==="ink"&&mask)throw new Error("Use region or color mode for a spatial mask; ink mode processes the full design.");
 if(m==="region"&&!mask)throw new Error("Region requires a spatial mask");
 const ref=m==="ink"?null:hsl(...hexRGB(options.sourceColor));
 const hueTolerance=options.hueTolerance??20,hueFeather=options.hueFeather??14;
 if(!Number.isFinite(hueTolerance)||hueTolerance<0||hueTolerance>180||!Number.isFinite(hueFeather)||hueFeather<0||hueFeather>180)throw new Error("Invalid hue tolerance");
 const weights=new Float32Array(width*height), tones=m==="ink"?null:new Float32Array(width*height);
 let selected=0;
 for(let p=0;p<weights.length;p++){
  const i=p*4,r=source[i],g=source[i+1],b=source[i+2],a=source[i+3];
  if(!a)continue;
  if(m==="ink"){
   // Canvas unpremultiplication has up to one 8-bit quantum of channel spread at low alpha.
   if(Math.max(r,g,b)-Math.min(r,g,b)>24+255/a)throw new Error("Ink mode is for grayscale art; use color or region for multicolor images.");
   const l=lum(r,g,b);
   weights[p]=polarity==="dark"?1-l:l;
  }else{
   const [h,s,l]=hsl(r,g,b); tones[p]=l;
   let weight=1;
   if(m==="color"){
    if(ref[1]<.15) {
     // Neutral target: limit saturation and lightness proximity.
     weight=within(s,.12,.15)*within(Math.abs(l-ref[2]),.15,.20);
    }else{
     const dh=Math.min(Math.abs(h-ref[0]),360-Math.abs(h-ref[0]));
     weight=within(dh,hueTolerance,hueFeather)*smooth((s-.07)/.15);
    }
   }
   weights[p]=weight*(mask?mask[p]/255:1);
  }
  if(weights[p]>.001)selected++;
 }
 if(!selected)throw new Error("Selection is empty; check target color or mask.");
 return {source,width,height,mode:m,polarity,background,weights,tones,referenceLightness:ref?.[2]};
}
// Darker/lighter pixels become shades of the target swatch. Black/white need
// headroom, otherwise one half of the tonal range collapses into a flat fill.
function shade(target,l,ref) {
 const anchor=target.every(v=>v===0)?[38,38,38]:target.every(v=>v===255)?[217,217,217]:target;
 if(l<ref) {const t=ref>0?l/ref:1;return anchor.map(v=>v*t);}
 const t=ref<1?(l-ref)/(1-ref):0;
 return anchor.map(v=>v+(255-v)*t);
}
export function renderVariant(plan,hex) {
 const target=hexRGB(hex),{source,weights,tones,mode,background,polarity,referenceLightness}=plan;
 const out=new Uint8ClampedArray(source);
 for(let p=0;p<weights.length;p++){
  const i=p*4,w=weights[p],a=source[i+3]/255;
  if(mode==="ink"){
   if(background==="transparent"){
    out[i]=target[0];out[i+1]=target[1];out[i+2]=target[2];out[i+3]=Math.round(255*w*a);
   }else if(background==="preserve"){
    const matte=polarity==="dark"?255:0;
    for(let k=0;k<3;k++)out[i+k]=Math.round(target[k]*w+matte*(1-w));
    // The original geometric alpha is untouched.
   }else{
    const matte=background==="white"?255:0;
    for(let k=0;k<3;k++)out[i+k]=Math.round(target[k]*w*a+matte*(1-w*a));
    out[i+3]=255;
   }
  }else if(w>0){
   const color=shade(target,tones[p],referenceLightness);
   for(let k=0;k<3;k++)out[i+k]=Math.round(source[i+k]*(1-w)+color[k]*w);
   // Never replace or bake the original alpha for selective recoloring.
  }
 }
 return out;
}
export function variantFilename(sourceName,color) {
 const stem=String(sourceName).split(/[\\/]/).pop().replace(/\.[^.]+$/,"").replace(/[^a-zA-Z0-9_-]+/g,"_")||"image";
 const name=String(color.name??color.hex).trim().replace(/[^a-zA-Z0-9_-]+/g,"_")||"Color";
 return stem+"_"+name+".png";
}
export function validateColors(colors) {
 if(!Array.isArray(colors)||!colors.length)throw new TypeError("Select at least one color");
 for(const c of colors)hexRGB(c.hex);
 const names=colors.map(c=>variantFilename("image",c).toLowerCase());
 if(new Set(names).size!==names.length)throw new Error("Duplicate color filenames");
}
