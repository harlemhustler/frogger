"""Hosted background removal; original bytes are never modified."""
import base64
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps
from u2netp_cpu import processor_factory
_processor=None

def ensure_processor():
    global _processor
    if _processor is None:_processor=processor_factory()
    return _processor

def remove_background(payload, processor=None):
    global _processor
    files=payload.get('files')
    if not isinstance(files,list) or not 1<=len(files)<=20:raise ValueError('Choose1 to20 images')
    outputs=[];names=set();total=0;output_total=0
    for item in files:
        name=item.get('name') if isinstance(item,dict) else None
        if not isinstance(name,str) or not name or len(name)>160 or name.startswith('.') or any(c in name for c in '/\\:\x00') or any(ord(c)<32 for c in name):raise ValueError('Invalid filename')
        if Path(name).suffix.lower() not in {'.png','.jpg','.jpeg','.webp'}:raise ValueError('Use PNG,JPEG or WebP')
        data=base64.b64decode(item.get('data',''),validate=True);total+=len(data)
        if not data or total>8*1024*1024:raise ValueError('Upload exceeds8MiB')
        with Image.open(BytesIO(data)) as image:
            if image.width*image.height>20_000_000:raise ValueError('Image exceeds20megapixels')
            normalized=ImageOps.exif_transpose(image).convert('RGBA');width,height=normalized.size
            encoded=BytesIO();normalized.save(encoded,format='PNG')
        if processor is None:
            processor=ensure_processor()
        result=processor(encoded.getvalue())
        with Image.open(BytesIO(result)) as image:
            if image.size!=(width,height):raise ValueError('Output dimensions changed')
            output=BytesIO();image.convert('RGBA').save(output,format='PNG')
        output_total+=len(output.getvalue())
        if output_total>32*1024*1024:raise ValueError('Output exceeds32MiB')
        stem=Path(name).stem;filename=stem+'_nobg.png';counter=2
        while filename.casefold() in names:filename=stem+'_'+str(counter)+'_nobg.png';counter+=1
        names.add(filename.casefold());outputs.append({'path':'No Background/'+filename,'data':base64.b64encode(output.getvalue()).decode('ascii')})
    return {'status':'completed','kind':'background','outputFiles':outputs}
