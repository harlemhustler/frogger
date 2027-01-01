from pathlib import Path
import sys,base64
from io import BytesIO
import numpy as np
from PIL import Image,ImageOps
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'hosted-worker'))
from u2netp_cpu import processor_factory
from rembg import new_session,remove
source=Path(__file__).resolve().parents[1]/'verification/variants-20261231/handoff/examples/Wolf1.webp'
with Image.open(source) as image:
    normalized=ImageOps.exif_transpose(image).convert('RGBA');stream=BytesIO();normalized.save(stream,format='PNG')
data=stream.getvalue();actual=Image.open(BytesIO(processor_factory()(data))).convert('RGBA');expected=Image.open(BytesIO(remove(data,session=new_session('u2netp')))).convert('RGBA')
changed=int(np.count_nonzero(np.asarray(actual)!=np.asarray(expected)))
assert changed==0,str(changed)+' channel values differ'
print('PASS direct CPU adapter matches rembg pixel-for-pixel across all RGBA channels')
