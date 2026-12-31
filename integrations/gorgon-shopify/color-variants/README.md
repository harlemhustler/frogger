# Frogger Variants — implementation handoff for Gorgon
## Provenance and verification status
The implementation that produced the earlier DoobyUsGear variants was executed in the Color Variants chat, not recovered from a version-controlled source file. The original Wolf1 source and exported Wolf1_Color_Variants.zip were recovered from the user's Library and inspected. The ZIP contains all 16 named PNGs; their fully opaque foreground RGB values exactly match the default palette exported in variants-core.mjs. On the red variant, all 3,000,000 output alpha samples from this new implementation match the historical output exactly (0 differing alpha samples). Earlier Waist1 REDO, Cuff, Pocket, Demon, Cute and Koala runs used grayscale-based color blending rather than alpha-only recoloring.

The saved frogger_starter.zip (FROGGER starter v0.1, archived Nov 12 2026) was also inspected:
- frogger_starter/app.py: FastAPI POST /api/jobs; actions organize, remove-background, duplicate, thumbnail, compress. No variants action.
- frogger_starter/static/app.js: multipart files/action, dispatches gorgon:bot-event with job results.
- frogger_starter/requirements.txt: fastapi, uvicorn[standard], python-multipart, pillow, rembg[cpu].
- frogger_starter/README.md: standalone MVP; output/<job_id>/<variant>/; browser CustomEvent integration.
The active Gorgon repository, current branch, commit and live integration code were not available to inspect. Do not claim the starter is the deployed code. No existing committed variants function was verified. This package is a new, locally tested replacement implementation, NOT a patch applied to Gorgon. No credentials or model weights are included.

## Why the existing alpha-only approach fails
Alpha specifies opacity, not the selected material or artwork. If a source image has alpha=255 everywhere, replacing every RGB value with the requested color and retaining alpha produces a solid rectangle. Even a transparent PNG may contain opaque white features, shaded lines, internal holes or many colors. Alpha alone cannot identify which pixels to recolor.

Historical Wolf1 (white ink on black, converted to transparent PNG):
```python
im = Image.open(source).convert("L")
out = Image.new("RGBA", im.size, "#" + hex_value)
out.putalpha(im)
```
For dark ink on a white matte use 255 minus luminance; multiply artwork coverage by any original alpha. Black/white matte removal is appropriate only for art designed that way. The former Waist1 approach was normalized grayscale luminance L and RGB = target*(1-L)+255*L, composited over white using original alpha. That preserves linework but bakes an opaque matte. The replacement provides both explicit matte removal and source-alpha-preserving modes.

## Files to hand to the integrator
- variants-core.mjs — dependency-free RGBA8 processor, selection, palette and filename helpers; share between browser and Node.
- variants-browser.mjs — browser Blob/File input and per-color PNG File output; uses createImageBitmap, Canvas 2D, ImageData and canvas.toBlob. Implementation supplied; browser runtime not tested here.
- variants-node.mjs — tested Node server-side adapter; uses sharp 0.35.6. No external service, AI model, GPU, weights, credentials or API key. Use this if browser device memory/performance or decoder support is a concern.
- test.mjs / TEST-RESULTS.txt — reproducible regression tests.
- examples/ — source art and actual individual generated PNG files. The preview contact sheet is not an input or chain output.
- preview.mjs — optional contact sheet generator.

Suggested placement (NOT verified repository paths): put the two browser files next to the existing Gorgon/Frogger image operation implementation, or core + Node adapter within its backend module. Do not replace the existing picker, chain, progress bar, or persistence functions.

## Input and output contract
One static PNG / JPEG / WebP image per call, plus one or more colors [{name, hex}] where hex is #RRGGBB. Source can be fully opaque or transparent; max 24 megapixels (adjust responsibly if device memory requires). Optional selection object determines target color/region and background handling. Original pixel dimensions after EXIF orientation are retained. All output is static sRGB RGBA8 PNG; filenames are sourceStem_Color_Name.png. Output is an independent File (browser) or {name,type,bytes,width,height} (server), one per selected color, in selection order. No ZIP is returned by the operation itself; the delivered ZIP is only a developer handoff package.

## Choose the correct target
- **auto**: accepts high-contrast neutral artwork with nearly white or black perimeter, or transparent near-uniform black/white ink. Infers ink polarity; rejects ambiguous colored or mixed-transparent art instead of destroying it. Defaults to preserving source alpha and matte.
- **ink**: explicit polarity "dark" for black artwork; "light" for white artwork. Intended grayscale artwork only. L normalized from weighted RGB. Coverage = 1-L or L. Set background:
  - "preserve" (default): RGB = target*coverage + original monochrome matte*(1-coverage); preserve original alpha, including white details on dark-ink designs.
  - "transparent": set RGB to requested solid color and alpha to coverage × original alpha; appropriate for flattened mono logos where the matte is intended to be removed. White on black becomes white on transparency unless composited explicitly.
  - "white" or "black": composite ink coverage × original alpha onto specified solid background, for historical merchandise workflow.
- **color**: sourceColor is a sampled original #RRGGBB color, NOT the new color. RGB → HSL; for chromatic source, match hue distance around circular hue with smooth tolerance; require minimal saturation. Neutral source uses saturation and lightness proximity. Optional mask clips this selection to a spatial region. Each selected pixel's original relative lightness maps to a target-color shade, not flat RGB. Blending uses weight and never alters original alpha. Unselected decoded pixels are not changed. Black/white in this mode reserve tonal headroom (reference anchors #262626/#D9D9D9) so texture doesn't collapse; use ink mode for exact solid #000000 or #FFFFFF graphic ink.
- **region**: explicit spatial mask (Uint8Array, width*height bytes, 0 outside, 255 inside, intermediate values feathered). SourceColor anchors the tone transform; hue matching is bypassed. The mask determines which material is changed. Use for selective robes, fabric, or same-color objects in different regions; sourceColor should represent the selected material's midtone. Alpha remains intact.

Important: if input is only image + destination colors, arbitrary semantic intent is underdetermined. Two objects may share a color, and a white logo and white background may look identical. Do not assume that a model exists or infer what user meant. If the existing pipeline knows this is grayscale logo artwork, use explicit ink settings or auto. For general artwork, pass a target swatch or existing selection mask in the operation settings. Mask generation or a semantic segmentation model is outside this handoff; there is no hidden model dependency. Auto is a heuristic and can misclassify high-contrast grayscale photographs; explicit selection is recommended when source type is known. Color matching may miss strong desaturated highlights, deep shadows, or other hues inside one material; for those use region mode. Neither color matching nor grayscale matting can reconstruct lost image detail. Image encoding strips source metadata, and browser canvas may round RGB values at semitransparent pixels when premultiplying/unpremultiplying. Actual source alpha is retained in selective / preserve modes. Inputs must be static; server adapter rejects animation, browser caller should reject animated inputs upstream.

## Browser integration (proposed, no control rebuild)
```js
import { generateVariants } from './variants-browser.mjs';
import { DEFAULT_COLORS } from './variants-core.mjs';

// Existing selectedColor objects may be mapped to {name, hex} as needed.
// Dark logo on white background, preserving whites and existing opacity:
const selection = {mode: 'ink', polarity: 'dark', background: 'preserve'};

// For the historical Wolf1 output use:
// {mode:'ink', polarity:'light', background:'transparent'}
// For arbitrary multicolor: {mode:'color', sourceColor:'#1E50A0', mask}
// For a known monochrome batch: {mode:'auto',background:'transparent'}
// (only if the workflow explicitly wants matte removal).
for await (const generatedFile of generateVariants(sourceFile, selectedColors, selection)) {
  // Feed generatedFile into YOUR existing output collection/save/chain.
  // Increment YOUR existing progress count exactly once per yielded file.
}
// Await existing completion/chain logic as before.
```
This adapter targets current browsers supporting ES modules, async generators, createImageBitmap, File, ImageData and canvas.toBlob (modern Chrome/Edge/Firefox/Safari). Feature-detect createImageBitmap and Canvas 2D; use the server adapter if unavailable. No cross-origin URL required (use existing File/Blob). Process sources sequentially; each source is decoded once, then output individually. Large batches can require a Worker or server; not performance-tested on mobile. Browser runtime was not available in the local test environment; browser adapter was syntax-checked, not end-to-end verified.

## Server use (tested Node adapter)
Install dependencies: npm install (Node >=20.9, tested Node 24.24.0, sharp 0.35.6).
```js
import {generateVariants} from './variants-node.mjs';
for await (const output of generateVariants(
  {bytes: inputBuffer, name: sourceFilename},
  selectedColors,
  {mode:'color', sourceColor:'#1E50A0'}
)) {
  // output = {name, type:'image/png', bytes:Buffer, width, height}
  // Forward each file to the existing save/chain implementation.
}
```
If the actual app uses HTTP, a thin transport adapter could accept POST /api/variants with multipart image (one), colors (JSON array), selection (JSON object), optional mask (raw width*height bytes, validated after decode). For each output, return binary image/png plus filename via the existing per-file delivery mechanism, or expose the async iterator through the existing job API as individual stored file handles. Do not send base64 into the chain if its current contract is File/Blob; reconstruct File from binary if required. No independent endpoint has been installed or tested in Gorgon. Existing FastAPI starter is not a Node API; the browser adapter avoids changing it. The transport should enforce upload-size, pixel-count and output-count limits, safely sanitize filenames (helper does this), and handle selection errors as per-file failures, not as successful solid rectangles.

## Tests
```sh
npm install
npm test
npm run preview
```
The test suite verifies exact foreground RGB for each of 16 generated Wolf1 variants, correct dimensions, nonzero solid and transparent artwork, source alpha retention and white facial details on Waist1, PNG/JPEG/WebP decoding, color-region isolation, and tone retention for black/white variants. Synthetic pixel tests cover same-color excluded areas, differently colored unaffected pixels, feathered alpha and ambiguous input rejection. Historical Wolf1 red alpha comparison: exact match across all 3,000,000 pixels (separate inspection against saved ZIP). The examples are actual outputs from variants-node.mjs, not a generative mock-up.
