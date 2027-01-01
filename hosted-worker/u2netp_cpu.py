"""Small CPU-only U2NetP inference adapter. No matting/JIT packages or network calls.
Uses the model preprocessing and mask contract implemented by rembg (MIT).
"""
import os
from io import BytesIO
from pathlib import Path
from threading import Timer
import numpy as np
import onnxruntime as ort
from PIL import Image

def processor_factory():
    root=Path(os.environ.get('U2NET_HOME',str(Path.home()/'.rembg')))
    candidates=[root/'models/u2netp/u2netp.onnx',root/'u2netp.onnx']
    model=next((path for path in candidates if path.is_file()),None)
    if model is None:raise RuntimeError('The baked background model is missing')
    options=ort.SessionOptions();options.enable_cpu_mem_arena=False;options.enable_mem_pattern=False;options.intra_op_num_threads=1;options.inter_op_num_threads=1
    session=ort.InferenceSession(str(model),sess_options=options,providers=['CPUExecutionProvider'])
    name=session.get_inputs()[0].name
    def process(data):
        with Image.open(BytesIO(data)) as image:
            original=image.convert('RGBA')
            rgb=np.asarray(original.convert('RGB').resize((320,320),Image.Resampling.LANCZOS))
            normalized=rgb/max(float(rgb.max()),1e-6)
            normalized=(normalized-np.array([.485,.456,.406]))/np.array([.229,.224,.225])
            inputs=np.expand_dims(normalized.transpose(2,0,1),0).astype(np.float32)
            run_options=ort.RunOptions();timer=Timer(240,lambda:setattr(run_options,'terminate',True));timer.daemon=True;timer.start()
            try:values=session.run(None,{name:inputs},run_options=run_options)[0][:,0,:,:]
            finally:timer.cancel()
            low,high=float(values.min()),float(values.max())
            mask=np.zeros_like(values) if high==low else (values-low)/(high-low)
            mask=Image.fromarray((np.squeeze(mask)*255).astype('uint8')).resize(original.size,Image.Resampling.LANCZOS)
            output=Image.composite(original,Image.new('RGBA',original.size,(0,0,0,0)),mask)
            stream=BytesIO();output.save(stream,format='PNG');return stream.getvalue()
    return process
